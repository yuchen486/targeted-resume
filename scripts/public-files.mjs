import { lstat, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

export const exampleFiles = [
  'examples/profile.json', 'examples/REWRITE_EVIDENCE.md', 'examples/growth-inbox.json',
  'examples/variants/data-analyst-zh-CN.json', 'examples/variants/data-analyst-en.json',
  'examples/variants/math-education-zh-CN.json', 'examples/variants/math-education-en.json',
];

// Real case published with the subject's consent; keep private/ out of every manifest.
export const realCaseFiles = [
  'examples/yuxuan-miao/profile.json', 'examples/yuxuan-miao/EVIDENCE.md',
  'examples/yuxuan-miao/variants/engineering-zh-CN.json', 'examples/yuxuan-miao/variants/engineering-en.json',
  'examples/yuxuan-miao/variants/ai4s-simulation-zh-CN.json', 'examples/yuxuan-miao/variants/ai4s-simulation-en.json',
];

export const staticInputs = new Map([
  ['llms.txt', 'llms.txt'],
  ['licenses/project.txt', 'LICENSE'],
  ['licenses/project-notice.txt', 'NOTICE'],
  ['licenses/readable-resume-html.txt', 'third-party/readable-resume-html/LICENSE'],
  ['licenses/pdfmake.txt', 'node_modules/pdfmake/LICENSE'],
  ['licenses/pdfjs.txt', 'node_modules/pdfjs-dist/LICENSE'],
  ...exampleFiles.map((file) => [file, file]),
  ...realCaseFiles.map((file) => [file, file]),
]);

export const staticFiles = [...staticInputs.keys(), 'index.html', 'sample-resume.html', 'sample-resume.pdf',
  'previews/sample-resume.png',
  'previews/yuxuan-miao-zh-CN.png', 'previews/yuxuan-miao-en.png',
  'previews/yuxuan-miao-ai4s-zh-CN.png', 'previews/yuxuan-miao-ai4s-en.png',
  'yuxuan-miao-zh-CN.pdf', 'yuxuan-miao-zh-CN.html',
  'yuxuan-miao-en.pdf', 'yuxuan-miao-en.html',
  'yuxuan-miao-ai4s-zh-CN.pdf', 'yuxuan-miao-ai4s-zh-CN.html',
  'yuxuan-miao-ai4s-en.pdf', 'yuxuan-miao-ai4s-en.html'];

const skill = 'skills/targeted-resume/';
export const sourceFiles = [
  '.cursor/rules/targeted-resume.mdc',
  '.dockerignore', '.gitignore', 'AGENTS.md', 'CLAUDE.md', 'CONTRIBUTING.md',
  'Dockerfile', 'INSTALL_PROMPT.md', 'LICENSE', 'NOTICE',
  'PROJECT_BRIEF.md', 'README.md', 'THIRD_PARTY.md', 'VERIFICATION.md',
  'docker-compose.yml', 'docs/INDEX.md', 'docs/multi-agent-connect.md', 'docs/codex-automatic-capture.md',
  'docs/field-testing/agent-integration-field-report-2026-12-08.md', 'llms.txt',
  'environment.yml', 'package.json', 'package-lock.json',
  'examples/INDEX.md',
  ...exampleFiles,
  ...realCaseFiles,
  ...['data.mjs', 'font-files.mjs', 'pdf.mjs', 'release-styles.mjs']
    .map((file) => 'src/' + file),
  'scripts/INDEX.md',
  ...['acceptance.mjs', 'agent-server.mjs', 'audit-copy.mjs', 'build.mjs', 'delivery.mjs',
    'desktop.mjs', 'ensure-fonts.mjs', 'export.mjs', 'growth.mjs', 'inspect-pdf.mjs',
    'codex-capture.mjs', 'install-capture-hooks.mjs', 'install-codex-capture.mjs',
    'landing-page.mjs', 'link-agents.mjs', 'pdf-input.mjs', 'prompt-capture.mjs',
    'public-files.mjs', 'release.mjs', 'serve.mjs', 'sync-indexes.mjs',
    'setup-env.ps1', 'setup-env.sh'].map((file) => 'scripts/' + file),
  ...['SKILL.md', 'agents/openai.yaml', 'delivery.json',
    'workspaces/profile-core/INDEX.md', 'workspaces/profile-core/workflow.md', 'workspaces/profile-core/schema.md',
    'workspaces/tailor-export/INDEX.md', 'workspaces/tailor-export/positioning.md', 'workspaces/tailor-export/export-spec.md',
    'workspaces/self-evolution/INDEX.md', 'workspaces/self-evolution/evolution.md', 'workspaces/self-evolution/provenance.md',
    'workspaces/multi-agent/INDEX.md', 'workspaces/multi-agent/local-hub.md', 'workspaces/multi-agent/cloud-gateway.md',
    'workspaces/host-adapters/INDEX.md', 'workspaces/host-adapters/chatgpt-codex.md',
    'references/zh-CN/positioning.md', 'references/en/positioning.md',
    'references/zh-CN/workflow.md', 'references/en/workflow.md',
    'references/zh-CN/schema.md', 'references/en/schema.md',
    'references/zh-CN/growth.md', 'references/en/growth.md'].map((file) => skill + file),
  ...['LICENSE', 'index.html', 'style.css'].map((file) => 'third-party/readable-resume-html/' + file),
  ...['OFL-Inter.txt', 'OFL-Liberation.txt', 'OFL-NotoSansCJK.txt', 'OFL-NotoSerifSC.txt'].map((file) => 'assets/fonts/' + file),
];

// Public manifests use project-relative slash-separated paths, never linked files.
export async function readPublicFile(root, file) {
  const parts = file.split('/');
  let path = root;
  if (parts.some((part) => !part || part === '.' || part === '..' || /[\\:]/u.test(part))) {
    throw new Error('Invalid public file path: ' + file);
  }
  for (const [index, part] of parts.entries()) {
    path = join(path, part);
    const stat = await lstat(path);
    if (index === parts.length - 1 ? !stat.isFile() : !stat.isDirectory()) {
      throw new Error('Unexpected public file type: ' + file);
    }
  }
  return readFile(path);
}

export async function writePublicFile(root, file, bytes) {
  const path = join(root, file);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, bytes);
}

export async function assertPublicTree(root, manifest) {
  const pending = new Set(manifest);
  async function walk(dir, prefix = '') {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const file = prefix + entry.name;
      if (entry.isDirectory() && manifest.some((name) => name.startsWith(file + '/'))) {
        await walk(join(dir, entry.name), file + '/');
      } else if (!entry.isFile() || !pending.delete(file)) {
        throw new Error('Unexpected release entry: ' + file);
      }
    }
  }
  if (!(await lstat(root)).isDirectory()) throw new Error('Invalid release root: ' + root);
  await walk(root);
  if (pending.size) throw new Error('Missing release files: ' + [...pending].join(', '));
}
