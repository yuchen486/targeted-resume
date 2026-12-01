import { randomUUID } from 'node:crypto';
import { readFile, mkdir, writeFile, rename, rm } from 'node:fs/promises';
import { basename, dirname, extname, join, resolve } from 'node:path';
import pdfMake from 'pdfmake';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import { parseResume } from '../src/data.mjs';
import { generateResumePdf } from '../src/pdf.mjs';
import { fontDefinitions, fontNames, selectHanFont, validateFontFile, latinFaces } from '../src/font-files.mjs';
import { defaultStyleId } from '../src/release-styles.mjs';
import { deliveryHtml } from './delivery.mjs';
import { renderPdfPreview } from './pdf-input.mjs';

pdfMake.setUrlAccessPolicy(() => false);

async function resolveDesktopFonts() {
  const folder = resolve(process.env.RESUME_FONT_DIR || join(process.env.WINDIR || 'C:\\Windows', 'Fonts'));
  const readFont = async (file) => {
    const bytes = await readFile(join(folder, file)).catch((error) => {
      if (error.code !== 'ENOENT') throw error;
      throw new Error('找不到所需字体 ' + file + '。请在 Windows 安装字体，或通过 RESUME_FONT_DIR 指定已有字体目录。');
    });
    return new Uint8Array(bytes);
  };
  const han = await selectHanFont(readFont);
  for (const face of [latinFaces.regular, latinFaces.bold]) {
    validateFontFile(face.file, await readFont(face.file));
  }
  const usedFiles = [han.regular.file, han.bold.file, latinFaces.regular.file, latinFaces.bold.file];
  const allowedFiles = new Set(usedFiles.map((file) => join(folder, file)));
  return { allowedFiles, definitions: fontDefinitions((file) => join(folder, file), han), han };
}

export async function readJson(path) {
  const content = await readFile(path, 'utf8');
  try {
    return JSON.parse(content.replace(/^\uFEFF/u, ''));
  } catch (error) {
    throw new Error(basename(path) + ' 的 JSON 格式有误。' + error.message, { cause: error });
  }
}

let pendingGeneration = Promise.resolve();

export function renderDesktop(resume) {
  const next = pendingGeneration.then(async () => {
    const { allowedFiles, definitions, han } = await resolveDesktopFonts();
    pdfMake.setLocalAccessPolicy((path) => allowedFiles.has(path));
    pdfMake.setFonts(definitions);
    const result = await generateResumePdf(resume, { pdfMake, pdfjs });
    return { ...result, fonts: { ...fontNames, han: han.label }, hanFont: han.id };
  });
  pendingGeneration = next.catch(() => {});
  return next;
}

export async function exportResume({ profile, variant, out, htmlOut, styleId = defaultStyleId }) {
  const pdfPath = resolve(out);
  const htmlPath = htmlOut
    ? resolve(htmlOut)
    : pdfPath.slice(0, -extname(pdfPath).length) + '.html';
  if (extname(pdfPath).toLowerCase() !== '.pdf' || extname(htmlPath).toLowerCase() !== '.html') {
    throw new Error('PDF 和成品页的输出路径应分别以 .pdf 和 .html 结尾。');
  }
  if (styleId !== defaultStyleId) throw new Error('最终版式编号为 13。');
  const readSelection = typeof variant === 'string' || variant instanceof URL ? readJson(variant) : variant;
  const [facts, selection] = await Promise.all([readJson(profile), readSelection]);
  const resume = parseResume(facts, selection);
  const result = await renderDesktop(resume);
  const preview = await renderPdfPreview(result.bytes);
  const files = [
    { path: pdfPath, contents: result.bytes },
    { path: htmlPath, contents: deliveryHtml(resume, basename(pdfPath), result.bytes, preview) },
  ];
  for (const file of files) file.stage = file.path + '.' + randomUUID() + '.tmp';
  try {
    await Promise.all(files.map((file) => mkdir(dirname(file.path), { recursive: true })));
    await Promise.all(files.map((file) => writeFile(file.stage, file.contents)));
    for (const file of files) await rename(file.stage, file.path);
  } finally {
    await Promise.all(files.map((file) => rm(file.stage, { force: true }).catch(() => {})));
  }
  return { ...result, resume, pdfPath, htmlPath, preview };
}
