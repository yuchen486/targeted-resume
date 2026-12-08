import { access, copyFile, mkdir, mkdtemp, readFile, rename, rm, unlink, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { initGrowthInbox, listGrowthEntries, readProfile, revertGrowthEntry } from './growth.mjs';

const defaultWorkspace = fileURLToPath(new URL('../', import.meta.url));
const HOOK_LABEL = 'Targeted Resume career capture';

function shellPath(path) {
  if (process.platform === 'win32') {
    return "'" + path.replaceAll("'", "''") + "'";
  }
  return "'" + path.replaceAll("'", "'\\''") + "'";
}

function posixDoubleQuote(path) {
  return '"' + path.replace(/\\/gu, '/').replaceAll('"', '\\"') + '"';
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

export async function verifyCaptureHookPipeline({
  host = 'codex',
  workspace = defaultWorkspace,
  nodeExec = process.execPath,
} = {}) {
  const ws = resolve(workspace);
  const sandbox = await mkdtemp(join(tmpdir(), 'tr-hook-verify-'));
  try {
    const scriptsDir = join(sandbox, 'scripts');
    const privateDir = join(sandbox, 'private');
    const projectDir = join(sandbox, 'demo-project');
    await mkdir(scriptsDir, { recursive: true });
    await mkdir(privateDir, { recursive: true });
    await mkdir(projectDir, { recursive: true });
    for (const name of ['growth.mjs', 'prompt-capture.mjs', 'codex-capture.mjs']) {
      await copyFile(join(ws, 'scripts', name), join(scriptsDir, name));
    }
    const baseProfile = {
      schemaVersion: 1,
      basics: {
        name: { 'zh-CN': '自检用户', en: 'Verify User' },
        contacts: [{ label: { 'zh-CN': '邮箱', en: 'Email' }, value: 'verify@example.com', url: 'mailto:verify@example.com' }],
      },
      facts: [],
    };
    const profilePath = join(privateDir, 'profile.json');
    const inboxPath = join(privateDir, 'growth-inbox.json');
    await writeFile(profilePath, JSON.stringify(baseProfile, null, 2) + '\n', 'utf8');
    await initGrowthInbox({ inboxPath });

    const targetHost = host === 'claude' ? 'claude' : 'codex';
    const args = targetHost === 'claude'
      ? [join(scriptsDir, 'prompt-capture.mjs'), '--host', 'claude', '--workspace', sandbox]
      : [join(scriptsDir, 'codex-capture.mjs')];
    const event = {
      hook_event_name: 'UserPromptSubmit',
      session_id: 'install-verify-session',
      ...(targetHost === 'codex' ? { turn_id: 'verify-turn-1' } : {}),
      cwd: projectDir,
      model: targetHost === 'claude' ? 'Claude Sonnet 4.6' : 'GPT-5.3 Codex',
      prompt: '我完成了版本发布并上线了新的核心模块。',
    };
    const res = spawnSync(nodeExec, args, { input: JSON.stringify(event), encoding: 'utf8' });
    if (res.status !== 0) {
      throw new Error(`钩子验证进程退出异常（${res.status}）：${res.stderr}`);
    }
    const evolved = await listGrowthEntries({ inboxPath, status: 'evolved' });
    if (evolved.length !== 1) {
      throw new Error(`钩子验证失败：预期写入 1 条 evolved 记录，实际 ${evolved.length} 条。`);
    }
    const afterProfile = await readProfile({ profilePath });
    if (!afterProfile?.facts?.length) {
      throw new Error('钩子验证失败：profile.json 未自动演化新增事实。');
    }
    const prov = evolved[0].provenance || {};
    if (prov.project !== 'demo-project' || !prov.harness || !prov.model) {
      throw new Error('钩子验证失败：溯源字段（project / harness / model）不完整。');
    }
    await revertGrowthEntry({ inboxPath, profilePath, last: true });
    const restored = await readProfile({ profilePath });
    if (restored.facts.length !== 0) {
      throw new Error('钩子验证失败：revert --last 未能无损还原 profile.json。');
    }
    return { ok: true, host: targetHost, provenance: prov };
  } finally {
    await rm(sandbox, { recursive: true, force: true }).catch(() => {});
  }
}

export async function installCaptureHooks({
  host = 'codex',
  workspace = defaultWorkspace,
  codexHome,
  claudeDir,
  verify = false,
  nodeExec = process.execPath,
} = {}) {
  const results = [];
  if (host === 'codex' || host === 'all') {
    const item = await installCodexCaptureHook({ workspace, codexHome, nodeExec });
    if (verify) item.verified = await verifyCaptureHookPipeline({ host: 'codex', workspace, nodeExec });
    results.push(item);
  }
  if (host === 'claude' || host === 'all') {
    const item = await installClaudeCaptureHook({ workspace, claudeDir, nodeExec });
    if (verify) item.verified = await verifyCaptureHookPipeline({ host: 'claude', workspace, nodeExec });
    results.push(item);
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
        verify: { type: 'boolean', default: false },
        help: { type: 'boolean', short: 'h' },
      },
    });
    if (values.help) {
      console.log('node scripts/install-capture-hooks.mjs [--host codex|claude|all] [--verify] [--workspace <部署目录>]');
      process.exit(0);
    }
    const results = await installCaptureHooks({
      host: values.host,
      workspace: values.workspace || defaultWorkspace,
      codexHome: values['codex-home'],
      claudeDir: values['claude-dir'],
      verify: values.verify,
    });
    for (const item of results) {
      console.log(`已安装 [${item.host}] ${item.configFile}`);
      if (item.verified?.ok) {
        const { project, harness, model } = item.verified.provenance;
        console.log(`自进化钩子链路已打通  [${item.host}] (${project} / ${harness} / ${model} -> evolve & revert 闭环通过)`);
      }
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
