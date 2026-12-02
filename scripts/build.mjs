import { lstat, mkdir, mkdtemp, realpath, rename, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { exportResume } from './desktop.mjs';
import { assertPublicTree, readPublicFile, staticFiles, staticInputs, writePublicFile } from './public-files.mjs';

const root = await realpath(fileURLToPath(new URL('../', import.meta.url)));
const dist = join(root, 'dist');
const cache = join(root, '.cache');
await mkdir(cache, { recursive: true });
if (await realpath(cache) !== cache) throw new Error('Workstation cache must be within the workspace.');
const stage = await mkdtemp(join(cache, 'static-'));
const next = join(stage, 'next');
const previous = join(stage, 'previous');
let keepRecovery = false;
try {
  await mkdir(next);
  for (const [target, source] of staticInputs) {
    await writePublicFile(next, target, await readPublicFile(root, source));
  }
  await exportResume({
    profile: join(next, 'examples/profile.json'),
    variant: join(next, 'examples/variants/data-analyst-zh-CN.json'),
    out: join(next, 'sample-resume.pdf'),
    htmlOut: join(next, 'index.html'),
  });
  for (const [role, prefix] of [['engineering', 'yuxuan-miao-'], ['ai4s-simulation', 'yuxuan-miao-ai4s-']]) {
    for (const language of ['zh-CN', 'en']) {
      await exportResume({
        profile: join(next, 'examples/yuxuan-miao/profile.json'),
        variant: join(next, 'examples/yuxuan-miao/variants/' + role + '-' + language + '.json'),
        out: join(next, prefix + language + '.pdf'),
        htmlOut: join(next, prefix + language + '.html'),
      });
    }
  }
  await assertPublicTree(next, staticFiles);

  const existing = await lstat(dist).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
  });
  if (existing && !existing.isDirectory()) throw new Error('dist must be a workspace directory.');
  if (existing) await rename(dist, previous);
  try {
    await rename(next, dist);
  } catch (error) {
    if (existing) {
      keepRecovery = true;
      await rename(previous, dist);
      keepRecovery = false;
    }
    throw error;
  }
  console.log('静态成品已构建至 dist/');
} finally {
  if (!keepRecovery && await realpath(stage) === stage) await rm(stage, { recursive: true });
}
