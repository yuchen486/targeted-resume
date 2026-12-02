import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const repoRoot = fileURLToPath(new URL('../', import.meta.url));
const defaultPointerFile = join(homedir(), '.targeted-resume-workspace');

const defaultInbox = () => ({
  schemaVersion: 1,
  kind: 'growth-inbox',
  notes: '跨会话自动收录箱：其他对话/任务中对简历构建有用的信息先记入 intakeLog（原始摘录+来源+日期），核实后合并进 private/profile.json。保留来源与日期，支持按稳定 ID 审计与回滚。',
  facts: [],
  intakeLog: [],
});

async function readJsonOrDefault(path, fallback) {
  try {
    const raw = await readFile(path, 'utf8');
    return JSON.parse(raw.replace(/^\uFEFF/u, ''));
  } catch (error) {
    if (error.code === 'ENOENT' && fallback !== undefined) return fallback();
    throw error;
  }
}

async function writeJson(path, value) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, JSON.stringify(value, null, 2) + '\n', 'utf8');
}

export async function resolveWorkspaceRoot({ workspace, pointerFile = defaultPointerFile } = {}) {
  if (workspace) return resolve(workspace);
  if (process.env.TARGETED_RESUME_WORKSPACE) return resolve(process.env.TARGETED_RESUME_WORKSPACE);
  try {
    const saved = (await readFile(pointerFile, 'utf8')).trim();
    if (saved) return resolve(saved);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  return resolve(repoRoot);
}

export async function linkWorkspace({ workspace = repoRoot, pointerFile = defaultPointerFile } = {}) {
  const target = resolve(workspace);
  await mkdir(dirname(pointerFile), { recursive: true });
  await writeFile(pointerFile, target + '\n', 'utf8');
  return { workspace: target, pointerFile };
}

export async function initGrowthInbox({ inboxPath }) {
  const existing = await readJsonOrDefault(inboxPath, () => undefined);
  if (existing) return { inboxPath, created: false, inbox: existing };
  const inbox = defaultInbox();
  await writeJson(inboxPath, inbox);
  return { inboxPath, created: true, inbox };
}

export async function addGrowthEntry({
  inboxPath,
  id,
  source,
  excerpt,
  capturedAt = new Date().toISOString().slice(0, 10),
  factPatch,
}) {
  if (!id?.trim()) throw new Error('必须提供稳定 ID（--id）。');
  if (!source?.trim()) throw new Error('必须提供真实来源（--source）。');
  if (!excerpt?.trim()) throw new Error('必须提供原始摘录或忠实转述（--excerpt）。');
  const inbox = await readJsonOrDefault(inboxPath, defaultInbox);
  if (!Array.isArray(inbox.intakeLog)) inbox.intakeLog = [];
  const entry = {
    id: id.trim(),
    capturedAt,
    source: source.trim(),
    excerpt: excerpt.trim(),
    status: 'pending',
    ...(factPatch !== undefined ? { factPatch } : {}),
  };
  inbox.intakeLog.push(entry);
  await writeJson(inboxPath, inbox);
  return entry;
}

export async function listGrowthEntries({ inboxPath, status }) {
  const inbox = await readJsonOrDefault(inboxPath, defaultInbox);
  const items = Array.isArray(inbox.intakeLog) ? inbox.intakeLog : [];
  return status ? items.filter((item) => item.status === status) : items;
}

export async function mergeGrowthEntry({ inboxPath, profilePath, id, factPatch, force = false }) {
  if (!id?.trim()) throw new Error('必须指定要合并的条目 ID（--id）。');
  const inbox = await readJsonOrDefault(inboxPath, defaultInbox);
  const entry = (inbox.intakeLog ?? []).findLast((item) => item.id === id.trim() && item.status === 'pending');
  if (!entry) throw new Error(`未找到待核条目「${id}」。`);
  const patch = factPatch ?? entry.factPatch;
  if (!patch || typeof patch !== 'object' || !patch.id) {
    throw new Error(`条目「${id}」缺少结构化事实补丁（请通过 --fact-json 或收录时 factPatch 提供含 id 的事实对象）。`);
  }

  const profile = await readJsonOrDefault(profilePath);
  if (!Array.isArray(profile.facts)) profile.facts = [];
  const existingIndex = profile.facts.findIndex((item) => item.id === patch.id);
  const previousSnapshot = existingIndex >= 0 ? structuredClone(profile.facts[existingIndex]) : null;

  if (existingIndex >= 0 && !force) {
    const existing = profile.facts[existingIndex];
    const incomingDetails = Array.isArray(patch.details) ? patch.details : [];
    const existingDetails = Array.isArray(existing.details) ? existing.details : [];
    const conflict = incomingDetails.find((detail) => existingDetails.some((cur) => cur.id === detail.id));
    if (conflict) {
      throw new Error(`事实「${patch.id}」的要点「${conflict.id}」已存在，请确认冲突后再用 --force 合并或更换新 detailId。`);
    }
    const merged = {
      ...existing,
      ...patch,
      details: [...existingDetails, ...incomingDetails],
    };
    profile.facts[existingIndex] = merged;
  } else if (existingIndex >= 0) {
    profile.facts[existingIndex] = patch;
  } else {
    profile.facts.push(patch);
  }

  entry.status = 'merged';
  entry.mergedAt = new Date().toISOString().slice(0, 10);
  entry.mergedFactId = patch.id;
  entry.previousSnapshot = previousSnapshot;
  await Promise.all([writeJson(profilePath, profile), writeJson(inboxPath, inbox)]);
  return { entry, mergedFactId: patch.id };
}

export async function revertGrowthEntry({ inboxPath, profilePath, id }) {
  if (!id?.trim()) throw new Error('必须指定要撤销的条目 ID（--id）。');
  const inbox = await readJsonOrDefault(inboxPath, defaultInbox);
  const index = (inbox.intakeLog ?? []).findLastIndex((item) => item.id === id.trim());
  if (index === -1) throw new Error(`未找到收录条目「${id}」。`);
  const [removed] = inbox.intakeLog.splice(index, 1);

  if (removed.status === 'merged' && removed.mergedFactId && profilePath) {
    const profile = await readJsonOrDefault(profilePath);
    const factIndex = (profile.facts ?? []).findIndex((item) => item.id === removed.mergedFactId);
    if (removed.previousSnapshot === null) {
      if (factIndex >= 0) profile.facts.splice(factIndex, 1);
    } else if (factIndex >= 0) {
      profile.facts[factIndex] = removed.previousSnapshot;
    } else {
      profile.facts.push(removed.previousSnapshot);
    }
    await writeJson(profilePath, profile);
  }
  await writeJson(inboxPath, inbox);
  return removed;
}

export async function rejectGrowthEntry({ inboxPath, id }) {
  if (!id?.trim()) throw new Error('必须指定要否决的条目 ID（--id）。');
  const inbox = await readJsonOrDefault(inboxPath, defaultInbox);
  const entry = (inbox.intakeLog ?? []).findLast((item) => item.id === id.trim());
  if (!entry) throw new Error(`未找到收录条目「${id}」。`);
  entry.status = 'rejected';
  await writeJson(inboxPath, inbox);
  return entry;
}

async function parseFactJson(value) {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (trimmed.startsWith('{')) return JSON.parse(trimmed);
  return readJsonOrDefault(resolve(trimmed));
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  try {
    const { values, positionals } = parseArgs({
      allowPositionals: true,
      options: {
        workspace: { type: 'string' },
        inbox: { type: 'string' },
        profile: { type: 'string' },
        pointer: { type: 'string' },
        id: { type: 'string' },
        source: { type: 'string' },
        excerpt: { type: 'string' },
        status: { type: 'string' },
        'fact-json': { type: 'string' },
        force: { type: 'boolean', default: false },
        help: { type: 'boolean', short: 'h' },
      },
    });
    const command = positionals[0];
    if (values.help || !command) {
      console.log([
        'npm run growth -- init [--workspace <目录>]',
        'npm run growth -- link-workspace [--workspace <目录>] [--pointer <路径>]',
        'npm run growth -- add --id <ID> --source <来源> --excerpt <摘录> [--fact-json <JSON或文件路径>]',
        'npm run growth -- list [--status pending|merged|rejected]',
        'npm run growth -- merge --id <ID> [--fact-json <JSON或文件路径>] [--force]',
        'npm run growth -- revert --id <ID>',
        'npm run growth -- reject --id <ID>',
      ].join('\n'));
      process.exitCode = values.help ? 0 : 1;
    } else {
      const workspace = await resolveWorkspaceRoot({ workspace: values.workspace, pointerFile: values.pointer });
      const inboxPath = resolve(values.inbox || join(workspace, 'private', 'growth-inbox.json'));
      const profilePath = resolve(values.profile || join(workspace, 'private', 'profile.json'));
      if (command === 'init') {
        const res = await initGrowthInbox({ inboxPath });
        console.log((res.created ? '已初始化  ' : '已存在  ') + res.inboxPath);
      } else if (command === 'link-workspace') {
        const res = await linkWorkspace({ workspace: values.workspace || repoRoot, pointerFile: values.pointer });
        console.log('已记录工作区锚点  ' + res.workspace + ' -> ' + res.pointerFile);
      } else if (command === 'add') {
        const factPatch = await parseFactJson(values['fact-json']);
        const entry = await addGrowthEntry({
          inboxPath,
          id: values.id,
          source: values.source,
          excerpt: values.excerpt,
          factPatch,
        });
        console.log(`已收录  ${entry.id} (${entry.status}) · ${entry.capturedAt}`);
      } else if (command === 'list') {
        const items = await listGrowthEntries({ inboxPath, status: values.status });
        if (!items.length) console.log('暂无收录条目。');
        for (const item of items) {
          console.log(`[${item.status}] ${item.id} · ${item.capturedAt} · ${item.source} — ${item.excerpt}`);
        }
      } else if (command === 'merge') {
        const factPatch = await parseFactJson(values['fact-json']);
        const res = await mergeGrowthEntry({ inboxPath, profilePath, id: values.id, factPatch, force: values.force });
        console.log(`已合并  ${res.entry.id} -> ${profilePath} (factId=${res.mergedFactId})`);
      } else if (command === 'revert') {
        const removed = await revertGrowthEntry({ inboxPath, profilePath, id: values.id });
        console.log(`已撤销  ${removed.id} (原状态=${removed.status})`);
      } else if (command === 'reject') {
        const entry = await rejectGrowthEntry({ inboxPath, id: values.id });
        console.log(`已否决  ${entry.id}`);
      } else {
        throw new Error('未知子命令：' + command);
      }
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
