import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { inspectPdfPages } from './pdf-input.mjs';

try {
  const { values } = parseArgs({ options: {
    input: { type: 'string' },
    scan: { type: 'boolean', default: false },
    'image-page': { type: 'string', multiple: true, default: [] },
  } });
  if (!values.input) throw new Error('npm run inspect:pdf -- --input <PDF路径> [--scan] [--image-page <页码>]');
  const imagePages = values['image-page'].map(Number);
  if (imagePages.some((number) => !Number.isSafeInteger(number) || number < 1)) throw new Error('图像页码须为正整数。');
  const bytes = await readFile(values.input);
  const root = fileURLToPath(new URL('../private/.intake/', import.meta.url));
  await mkdir(root, { recursive: true });
  const folder = await mkdtemp(join(root, 'pdf-'));
  const pages = await inspectPdfPages(bytes, async (number, png) => {
    const file = join(folder, 'page-' + number + '.png');
    await writeFile(file, png);
    return file;
  }, { scan: values.scan, imagePages });
  const manifest = join(folder, 'pages.json');
  await writeFile(manifest, JSON.stringify({ source: values.input, pages }, null, 2) + '\n');
  console.log(manifest);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
