import { access, mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const workspace = fileURLToPath(new URL('../', import.meta.url));
const codexHome = resolve(process.env.CODEX_HOME || join(homedir(), '.codex'));
const configFile = join(codexHome, 'hooks.json');
const captureFile = fileURLToPath(new URL('./codex-capture.mjs', import.meta.url));
const label = 'Targeted Resume career capture';

function shellPath(path) {
  if (process.platform === 'win32') {
    return "'" + path.replaceAll("'", "''") + "'";
  }
  return "'" + path.replaceAll("'", "'\\''") + "'";
}

async function install() {
  const development = await access(join(workspace, '.targeted-resume-development')).then(() => true, error => {
    if (error.code === 'ENOENT') return false;
    throw error;
  });
  if (development) throw new Error('请从通过验收的部署目录安装 Codex 钩子。');
  await access(captureFile);
  const config = await readFile(configFile, 'utf8').then(value => JSON.parse(value.replace(/^\uFEFF/u, '')), error => {
    if (error.code === 'ENOENT') return {};
    throw error;
  });
  config.hooks ??= {};
  const prior = config.hooks.UserPromptSubmit ?? [];
  if (!Array.isArray(prior)) throw new Error('现有 UserPromptSubmit 钩子配置需要是数组。');
  const command = (process.platform === 'win32' ? '& ' : '') + shellPath(process.execPath) + ' ' + shellPath(captureFile);
  const handler = { type: 'command', command, timeout: 5, statusMessage: label };
  const previousHandler = prior.flatMap(group => (group.hooks ?? []).filter(item => item.statusMessage === label));
  if (previousHandler.length === 1 && JSON.stringify(previousHandler[0]) === JSON.stringify(handler)) {
    console.log('已安装 ' + configFile);
    return;
  }
  const others = prior.map(group => ({ ...group, hooks: (group.hooks ?? []).filter(item => item.statusMessage !== label) })).filter(group => group.hooks.length);
  config.hooks.UserPromptSubmit = [...others, { hooks: [handler] }];
  await mkdir(codexHome, { recursive: true });
  const temporary = join(codexHome, '.targeted-resume-' + randomUUID() + '.tmp');
  try {
    await writeFile(temporary, JSON.stringify(config, null, 2) + '\n', { flag: 'wx' });
    await rename(temporary, configFile);
  } finally {
    await unlink(temporary).catch(error => { if (error.code !== 'ENOENT') throw error; });
  }
  console.log('已安装 ' + configFile);
}

await install();
