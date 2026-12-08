import { lstat, mkdir, mkdtemp, readFile, realpath, rename, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { exportResume } from './desktop.mjs';
import { extractInstallPrompts, renderLandingPage } from './landing-page.mjs';
import { assertPublicTree, readPublicFile, staticFiles, staticInputs, writePublicFile } from './public-files.mjs';
import { syncAllIndexes } from './sync-indexes.mjs';

const root = await realpath(fileURLToPath(new URL('../', import.meta.url)));
await syncAllIndexes({ root });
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
  const baseline = await exportResume({
    profile: join(next, 'examples/profile.json'),
    variant: join(next, 'examples/variants/data-analyst-zh-CN.json'),
    out: join(next, 'sample-resume.pdf'),
    htmlOut: join(next, 'sample-resume.html'),
  });
  await writePublicFile(next, 'previews/sample-resume.png', baseline.preview);
  for (const [role, prefix] of [['engineering', 'yuxuan-miao-'], ['ai4s-simulation', 'yuxuan-miao-ai4s-']]) {
    for (const language of ['zh-CN', 'en']) {
      const rendered = await exportResume({
        profile: join(next, 'examples/yuxuan-miao/profile.json'),
        variant: join(next, 'examples/yuxuan-miao/variants/' + role + '-' + language + '.json'),
        out: join(next, prefix + language + '.pdf'),
        htmlOut: join(next, prefix + language + '.html'),
      });
      await writePublicFile(next, 'previews/' + prefix + language + '.png', rendered.preview);
    }
  }
  const pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
  const installPromptMd = await readFile(join(root, 'INSTALL_PROMPT.md'), 'utf8');
  const prompts = extractInstallPrompts(installPromptMd);
  const landingHtml = renderLandingPage({ version: pkg.version, prompts });
  await writePublicFile(next, 'index.html', Buffer.from(landingHtml, 'utf8'));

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
  console.log('静态成品与标杆产品页已构建至 dist/');
} finally {
  if (!keepRecovery && await realpath(stage) === stage) await rm(stage, { recursive: true });
}
