import { randomUUID } from 'node:crypto';
import { mkdir, rename, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateFontFile } from '../src/font-files.mjs';
import { resolveDesktopFonts } from './desktop.mjs';

const repoFontsDir = fileURLToPath(new URL('../assets/fonts', import.meta.url));
const fallbackFontFiles = [
  'NotoSansCJKsc-Regular.otf',
  'NotoSansCJKsc-Bold.otf',
  'LiberationSerif-Regular.ttf',
  'LiberationSerif-Bold.ttf',
];
const defaultFontBaseUrl = 'https://raw.githubusercontent.com/yuchen486/targeted-resume/main/assets/fonts';

export async function ensureFonts({
  quiet = false,
  targetDir = repoFontsDir,
  baseUrl = process.env.TARGETED_RESUME_FONT_BASE_URL || defaultFontBaseUrl,
  fetchImpl = globalThis.fetch,
} = {}) {
  try {
    const ready = await resolveDesktopFonts();
    if (!quiet) {
      console.log(`字体就绪  中文=${ready.han.label} · 西文=${ready.latin.label}`);
    }
    return { downloaded: [], fonts: { han: ready.han.label, latin: ready.latin.label } };
  } catch (initialError) {
    if (process.env.RESUME_FONT_DIR) throw initialError;
    if (typeof fetchImpl !== 'function') throw initialError;
  }

  const outDir = resolve(targetDir);
  await mkdir(outDir, { recursive: true });
  const cleanBase = String(baseUrl).replace(/\/+$/u, '');
  const downloaded = [];

  for (const file of fallbackFontFiles) {
    const dest = join(outDir, file);
    const stage = dest + '.' + randomUUID() + '.tmp';
    try {
      const response = await fetchImpl(`${cleanBase}/${encodeURIComponent(file)}`);
      if (!response.ok) {
        throw new Error(`拉取开源字体 ${file} 失败（HTTP ${response.status}）。`);
      }
      const bytes = new Uint8Array(await response.arrayBuffer());
      validateFontFile(file, bytes);
      await writeFile(stage, bytes);
      await rename(stage, dest);
      downloaded.push(file);
    } finally {
      await rm(stage, { force: true }).catch(() => {});
    }
  }

  const verified = await resolveDesktopFonts();
  if (!quiet) {
    console.log(`已补齐开源字体（${downloaded.length} 个文件）· 中文=${verified.han.label} · 西文=${verified.latin.label}`);
  }
  return { downloaded, fonts: { han: verified.han.label, latin: verified.latin.label } };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  try {
    await ensureFonts({ quiet: process.argv.includes('--quiet') });
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
