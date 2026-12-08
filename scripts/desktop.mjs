import { randomUUID } from 'node:crypto';
import { readFile, mkdir, writeFile, rename, rm } from 'node:fs/promises';
import { homedir } from 'node:os';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import pdfMake from 'pdfmake';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import { parseResume } from '../src/data.mjs';
import { generateResumePdf } from '../src/pdf.mjs';
import { fontDefinitions, selectHanFont, selectLatinFont } from '../src/font-files.mjs';
import { defaultStyleId } from '../src/release-styles.mjs';
import { deliveryHtml } from './delivery.mjs';
import { renderPdfPreview } from './pdf-input.mjs';

pdfMake.setUrlAccessPolicy(() => false);
const repoFontsDir = fileURLToPath(new URL('../assets/fonts', import.meta.url));

export function defaultFontSearchDirs() {
  const home = homedir();
  const candidates = [
    join(process.env.WINDIR || 'C:\\Windows', 'Fonts'),
    '/System/Library/Fonts/Supplemental',
    '/System/Library/Fonts',
    '/Library/Fonts',
    join(home, 'Library', 'Fonts'),
    '/usr/share/fonts/truetype/msttcorefonts',
    '/usr/share/fonts/truetype/liberation2',
    '/usr/share/fonts/truetype/liberation',
    '/usr/share/fonts/opentype/noto',
    '/usr/share/fonts/noto-cjk',
    '/usr/local/share/fonts',
    join(home, '.local', 'share', 'fonts'),
    repoFontsDir,
  ];
  return [...new Set(candidates.map((dir) => resolve(dir)))];
}

export async function resolveDesktopFonts() {
  const searchDirs = process.env.RESUME_FONT_DIR
    ? [resolve(process.env.RESUME_FONT_DIR)]
    : defaultFontSearchDirs();
  const resolvedPaths = new Map();
  const readFont = async (file) => {
    for (const folder of searchDirs) {
      const candidatePath = join(folder, file);
      const bytes = await readFile(candidatePath).catch((error) => {
        if (error.code !== 'ENOENT') throw error;
        return undefined;
      });
      if (bytes) {
        resolvedPaths.set(file, candidatePath);
        return new Uint8Array(bytes);
      }
    }
    throw new Error('找不到所需字体 ' + file + '。');
  };
  const han = await selectHanFont(readFont);
  const latin = await selectLatinFont(readFont);
  const usedFiles = [han.regular.file, han.bold.file, latin.regular.file, latin.bold.file];
  const allowedFiles = new Set(usedFiles.map((file) => resolvedPaths.get(file)));
  return {
    allowedFiles,
    definitions: fontDefinitions((file) => resolvedPaths.get(file), han, latin),
    han,
    latin,
  };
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
    const { allowedFiles, definitions, han, latin } = await resolveDesktopFonts();
    pdfMake.setLocalAccessPolicy((path) => allowedFiles.has(path));
    pdfMake.setFonts(definitions);
    const result = await generateResumePdf(resume, { pdfMake, pdfjs });
    return {
      ...result,
      fonts: { han: han.label, latin: latin.label },
      hanFont: han.id,
      latinFont: latin.id,
    };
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
  if (styleId !== defaultStyleId) throw new Error(`仅支持默认版式：${defaultStyleId}（纯黑白单页 A4）。`);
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
