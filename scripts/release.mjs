import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, realpath, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { unzipSync, zipSync } from 'fflate';
import { assertPublicTree, readPublicFile, sourceFiles, staticFiles, writePublicFile } from './public-files.mjs';

const root = await realpath(fileURLToPath(new URL('../', import.meta.url)));
const output = join(root, 'out', 'release');
await mkdir(output, { recursive: true });
if (await realpath(output) !== output) throw new Error('Release output must be within the workspace.');

const { version } = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
if (!/^\d+\.\d+\.\d+$/u.test(version)) throw new Error('Expected a stable release version.');
const tag = 'v' + version;
const folder = await mkdtemp(join(output, tag + '-'));
const source = join(folder, 'workspace');
await mkdir(source);
for (const file of sourceFiles) {
  await writePublicFile(source, file, await readPublicFile(root, file));
}

const sums = [];
for (const [name, tree, manifest] of [['workspace', source, sourceFiles], ['static', join(root, 'dist'), staticFiles]]) {
  await assertPublicTree(tree, manifest);
  const entries = Object.fromEntries(await Promise.all(
    [...manifest].sort().map(async (file) => [file, await readPublicFile(tree, file)]),
  ));
  const bytes = zipSync(entries);
  const extracted = unzipSync(bytes);
  if (Object.keys(extracted).length !== manifest.length ||
    manifest.some((file) => !extracted[file] || !entries[file].equals(extracted[file]))) {
    throw new Error('Release archive check failed: ' + name);
  }
  const filename = 'targeted-resume-' + name + '-' + tag + '.zip';
  await writeFile(join(folder, filename), bytes);
  sums.push(createHash('sha256').update(bytes).digest('hex') + '  ' + filename);
}
await writeFile(join(folder, 'SHA256SUMS.txt'), sums.join('\n') + '\n');
console.log(folder);
