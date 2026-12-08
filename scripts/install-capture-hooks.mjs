import { access, mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const defaultWorkspace = fileURLToPath(new URL('../', import.meta.url));
const HOOK_LABEL = 'Targeted Resume career capture';

function shellPath(path) {
  if (process.platform === 'win32') {
    return "'" + path.replaceAll("'", "''") + "'";
  }
  return "'" + path.replaceAll("'", "'\\''") + "'";
}

async function assertNotDevelopmentWorkspace(workspace) {
  const development = await access(join(workspace, '.targeted-resume-development')).then(
    () => true,
    (error) => {
      if (error.code === 'ENOENT') return false;
      throw error;
    },
  );
  if (development) {
    throw new Error('请从通过验收的部署目录安装本地对话收录钩子。');
  }
}

async function atomicWriteJson(filePath, data) {
  await mkdir(dirname(filePath), { recursive: true });
  const temporary = join(dirname(filePath), `.targeted-resume-${randomUUID()}.tmp`);
  try {
    await writeFile(temporary, JSON.stringify(data, null, 2) + '\n', { flag: 'wx' });
    await rename(temporary, filePath);
  } finally {
    await unlink(temporary).catch((error) => {
      if (error.code !== 'ENOENT') throw error;
    });
  }
}

function isManagedCaptureHandler(item) {
  if (!item || typeof item !== 'object') return false;
  if (item.statusMessage === HOOK_LABEL) return true;
  if (typeof item.command === 'string' && /(?:codex-capture|prompt-capture)\.mjs/u.test(item.command)) {
    return true;
  }
  return false;
}

export async function installCodexCaptureHook({
  workspace = defaultWorkspace,
  codexHome = resolve(process.env.CODEX_HOME || join(homedir(), '.codex')),
  nodeExec = process.execPath,
} = {}) {
  const ws = resolve(workspace);
  await assertNotDevelopmentWorkspace(ws);
  const captureFile = join(ws, 'scripts', 'codex-capture.mjs');
  await access(captureFile);

  const configFile = join(resolve(codexHome), 'hooks.json');
  const config = await readFile(configFile, 'utf8').then(
    (value) => JSON.parse(value.replace(/^\uFEFF/u, '')),
    (error) => {
      if (error.code === 'ENOENT') return {};
      throw error;
    },
  );
  config.hooks ??= {};
  const prior = config.hooks.UserPromptSubmit ?? [];
  if (!Array.isArray(prior)) throw new Error('现有 Codex UserPromptSubmit 钩子配置需要是数组。');

  const command = `${process.platform === 'win32' ? '& ' : ''}${shellPath(nodeExec)} ${shellPath(captureFile)}`;
  const handler = { type: 'command', command, timeout: 5, statusMessage: HOOK_LABEL };
  const previous = prior.flatMap((group) => (group.hooks ?? []).filter(isManagedCaptureHandler));
  if (previous.length === 1 && JSON.stringify(previous[0]) === JSON.stringify(handler)) {
    return { host: 'codex', configFile, changed: false };
  }
  const others = prior
    .map((group) => ({ ...group, hooks: (group.hooks ?? []).filter((item) => !isManagedCaptureHandler(item)) }))
    .filter((group) => group.hooks.length > 0);
  config.hooks.UserPromptSubmit = [...others, { hooks: [handler] }];
  await atomicWriteJson(configFile, config);
  return { host: 'codex', configFile, changed: true };
}

function posixDoubleQuote(path) {
  return '"' + path.replace(/\\/gu, '/').replaceAll('"', '\\"') + '"';
}

export async function installClaudeCaptureHook({
  workspace = defaultWorkspace,
  claudeDir = resolve(process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude')),
  nodeExec = process.execPath,
} = {}) {
  const ws = resolve(workspace);
  await assertNotDevelopmentWorkspace(ws);
  const captureFile = join(ws, 'scripts', 'prompt-capture.mjs');
  await access(captureFile);

  const configFile = join(resolve(claudeDir), 'settings.json');
  const config = await readFile(configFile, 'utf8').then(
    (value) => JSON.parse(value.replace(/^\uFEFF/u, '')),
    (error) => {
      if (error.code === 'ENOENT') return {};
      throw error;
    },
  );
  config.hooks ??= {};
  const prior = config.hooks.UserPromptSubmit ?? [];
  if (!Array.isArray(prior)) throw new Error('现有 Claude Code UserPromptSubmit 钩子配置需要是数组。');

  const command = `${posixDoubleQuote(nodeExec)} ${posixDoubleQuote(captureFile)} --host claude --workspace ${posixDoubleQuote(ws)}`;
  const handler = { type: 'command', command, timeout: 5 };
  const previous = prior.flatMap((group) => (group.hooks ?? []).filter(isManagedCaptureHandler));
  if (previous.length === 1 && JSON.stringify(previous[0]) === JSON.stringify(handler)) {
    return { host: 'claude', configFile, changed: false };
  }
  const others = prior
    .map((group) => ({ ...group, hooks: (group.hooks ?? []).filter((item) => !isManagedCaptureHandler(item)) }))
    .filter((group) => group.hooks.length > 0);
  config.hooks.UserPromptSubmit = [...others, { hooks: [handler] }];
  await atomicWriteJson(configFile, config);
  return { host: 'claude', configFile, changed: true };
}

export async function installCaptureHooks({
  host = 'codex',
  workspace = defaultWorkspace,
  codexHome,
  claudeDir,
  nodeExec = process.execPath,
} = {}) {
  const results = [];
  if (host === 'codex' || host === 'all') {
    results.push(await installCodexCaptureHook({ workspace, codexHome, nodeExec }));
  }
  if (host === 'claude' || host === 'all') {
    results.push(await installClaudeCaptureHook({ workspace, claudeDir, nodeExec }));
  }
  if (results.length === 0) {
    throw new Error(`不支持的宿主参数：${host}（可选 codex | claude | all）。`);
  }
  return results;
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  try {
    const { values } = parseArgs({
      options: {
        host: { type: 'string', default: 'codex' },
        workspace: { type: 'string' },
        'codex-home': { type: 'string' },
        'claude-dir': { type: 'string' },
        help: { type: 'boolean', short: 'h' },
      },
    });
    if (values.help) {
      console.log('node scripts/install-capture-hooks.mjs [--host codex|claude|all] [--workspace <部署目录>]');
      process.exit(0);
    }
    const results = await installCaptureHooks({
      host: values.host,
      workspace: values.workspace || defaultWorkspace,
      codexHome: values['codex-home'],
      claudeDir: values['claude-dir'],
    });
    for (const item of results) {
      console.log(`已安装 [${item.host}] ${item.configFile}`);
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
