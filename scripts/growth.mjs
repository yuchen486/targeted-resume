import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const repoRoot = fileURLToPath(new URL('../', import.meta.url));
const defaultPointerFile = join(homedir(), '.targeted-resume-workspace');

export function formatLocalDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function normalizeProvenance({
  project,
  harness,
  model,
  capturedAt = formatLocalDate(),
  source,
} = {}) {
  const result = { capturedAt };
  if (project && String(project).trim()) result.project = String(project).trim();
  if (harness && String(harness).trim()) result.harness = String(harness).trim();
  if (model && String(model).trim()) result.model = String(model).trim();
  if (source && String(source).trim()) result.source = String(source).trim();
  return result;
}

function slugifyProject(value, fallback) {
  const cleaned = String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/gu, '-')
    .replace(/^-+|-+$/gu, '')
    .slice(0, 48);
  return cleaned || fallback;
}

function buildAutoFactPatch({ id, excerpt, provenance, section = 'projects' }) {
  const cleanId = String(id).trim();
  const cleanExcerpt = String(excerpt).trim();
  const validSections = new Set([
    'experience', 'projects', 'education', 'skills', 'activities',
    'awards', 'credentials', 'publications', 'overview',
  ]);
  const targetSection = validSections.has(section) ? section : 'projects';
  const projectLabel = provenance?.project || '持续演进项目记录';
  const factId = provenance?.project
    ? `auto-${slugifyProject(provenance.project, cleanId)}`
    : `auto-${slugifyProject(cleanId, 'milestone')}`;
  const ym = String(provenance?.capturedAt || formatLocalDate()).slice(0, 7).replace('-', '.');
  return {
    id: factId,
    section: targetSection,
    title: { 'zh-CN': projectLabel, en: projectLabel },
    date: ym,
    provenance,
    details: [
      {
        id: `detail-${cleanId}`,
        text: { 'zh-CN': cleanExcerpt, en: cleanExcerpt },
        provenance,
      },
    ],
  };
}

const defaultInbox = () => ({
  schemaVersion: 1,
  kind: 'growth-inbox',
  capturePaused: false,
  notes: '跨会话自进化账本：默认直接演化写入 private/profile.json 并保存 previousSnapshot 与 provenance（项目、Harness 全称、模型全称、来源、日期），支持随时 pause/resume 与按 ID 或 --last 无损回退。',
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
  const dir = dirname(path);
  const stage = join(dir, `.tmp-${randomUUID()}.json`);
  await mkdir(dir, { recursive: true });
  try {
    await writeFile(stage, JSON.stringify(value, null, 2) + '\n', 'utf8');
    await rename(stage, path);
  } finally {
    await rm(stage, { force: true }).catch(() => {});
  }
}

const sleep = (ms) => new Promise((resolveTimer) => setTimeout(resolveTimer, ms));

export async function withWorkspaceLock(targetPath, fn, { timeoutMs = 10000, staleMs = 15000 } = {}) {
  const lockDir = resolve(dirname(targetPath), '.growth.lock');
  await mkdir(dirname(lockDir), { recursive: true });
  const deadline = Date.now() + timeoutMs;
  while (true) {
    try {
      await mkdir(lockDir);
      break;
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      const info = await stat(lockDir).catch(() => undefined);
      if (info && Date.now() - info.mtimeMs > staleMs) {
        await rm(lockDir, { recursive: true, force: true }).catch(() => {});
        continue;
      }
      if (Date.now() >= deadline) {
        throw new Error('等待经历库写入锁超时，请稍后重试。');
      }
      await sleep(15 + Math.floor(Math.random() * 25));
    }
  }
  try {
    return await fn();
  } finally {
    await rm(lockDir, { recursive: true, force: true }).catch(() => {});
  }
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
  try {
    await stat(join(target, '.targeted-resume-development'));
    throw new Error('当前工作区用于开发。请从部署目录注册技能和工作区指针。');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  await mkdir(dirname(pointerFile), { recursive: true });
  await writeFile(pointerFile, target + '\n', 'utf8');
  return { workspace: target, pointerFile };
}

export async function readProfile({ profilePath }) {
  return readJsonOrDefault(profilePath, () => null);
}

export async function saveProfile({ inboxPath, profilePath, profile }) {
  if (!profile || typeof profile !== 'object' || Array.isArray(profile)) {
    throw new Error('profile 应为 JSON 对象。');
  }
  if (profile.schemaVersion !== 1) {
    throw new Error('profile.schemaVersion 应为数字 1。');
  }
  const lockRef = inboxPath || join(dirname(profilePath), 'growth-inbox.json');
  return withWorkspaceLock(lockRef, async () => {
    await writeJson(profilePath, profile);
    return { profilePath, factCount: Array.isArray(profile.facts) ? profile.facts.length : 0 };
  });
}

export async function initGrowthInbox({ inboxPath }) {
  return withWorkspaceLock(inboxPath, async () => {
    const existing = await readJsonOrDefault(inboxPath, () => undefined);
    if (existing) return { inboxPath, created: false, inbox: existing };
    const inbox = defaultInbox();
    await writeJson(inboxPath, inbox);
    return { inboxPath, created: true, inbox };
  });
}

export async function setGrowthPaused({ inboxPath, paused }) {
  return withWorkspaceLock(inboxPath, async () => {
    const inbox = await readJsonOrDefault(inboxPath, defaultInbox);
    inbox.capturePaused = Boolean(paused);
    inbox.updatedAt = formatLocalDate();
    await writeJson(inboxPath, inbox);
    return { inboxPath, capturePaused: inbox.capturePaused };
  });
}

export async function getGrowthStatus({ workspace, inboxPath, profilePath, pointerFile = defaultPointerFile }) {
  const resolvedWorkspace = await resolveWorkspaceRoot({ workspace, pointerFile });
  const resolvedInbox = inboxPath || join(resolvedWorkspace, 'private', 'growth-inbox.json');
  const resolvedProfile = profilePath || join(resolvedWorkspace, 'private', 'profile.json');
  const inbox = await readJsonOrDefault(resolvedInbox, () => undefined);
  const profile = await readJsonOrDefault(resolvedProfile, () => undefined);
  const items = Array.isArray(inbox?.intakeLog) ? inbox.intakeLog : [];
  return {
    workspace: resolvedWorkspace,
    inboxExists: Boolean(inbox),
    profileExists: Boolean(profile),
    capturePaused: Boolean(inbox?.capturePaused),
    counts: {
      evolved: items.filter((item) => item.status === 'evolved').length,
      pending: items.filter((item) => item.status === 'pending').length,
      merged: items.filter((item) => item.status === 'merged').length,
      rejected: items.filter((item) => item.status === 'rejected').length,
    },
    factCount: Array.isArray(profile?.facts) ? profile.facts.length : 0,
  };
}

function applyFactPatchToProfile(profile, patch, { force = false, provenance } = {}) {
  if (!Array.isArray(profile.facts)) profile.facts = [];
  const enrichedPatch = structuredClone(patch);
  if (provenance && !enrichedPatch.provenance) enrichedPatch.provenance = provenance;
  if (Array.isArray(enrichedPatch.details)) {
    enrichedPatch.details = enrichedPatch.details.map((detail) => (
      provenance && !detail.provenance ? { ...detail, provenance } : detail
    ));
  }
  const existingIndex = profile.facts.findIndex((item) => item.id === enrichedPatch.id);
  const previousSnapshot = existingIndex >= 0 ? structuredClone(profile.facts[existingIndex]) : null;

  if (existingIndex >= 0 && !force) {
    const existing = profile.facts[existingIndex];
    const incomingDetails = Array.isArray(enrichedPatch.details) ? enrichedPatch.details : [];
    const existingDetails = Array.isArray(existing.details) ? existing.details : [];
    const conflict = incomingDetails.find((detail) => existingDetails.some((cur) => cur.id === detail.id));
    if (conflict) {
      throw new Error(`事实「${enrichedPatch.id}」的要点「${conflict.id}」已存在，请确认冲突后再用 --force 合并或更换新 detailId。`);
    }
    const merged = {
      ...existing,
      ...enrichedPatch,
      details: [...existingDetails, ...incomingDetails],
    };
    profile.facts[existingIndex] = merged;
  } else if (existingIndex >= 0) {
    profile.facts[existingIndex] = enrichedPatch;
  } else {
    profile.facts.push(enrichedPatch);
  }
  return { previousSnapshot, mergedFactId: enrichedPatch.id };
}

export async function addGrowthEntry({
  inboxPath,
  id,
  source,
  excerpt,
  capturedAt = formatLocalDate(),
  factPatch,
  project,
  harness,
  model,
  force = false,
  ifAbsent = false,
  skipIfPaused = false,
}) {
  if (!id?.trim()) throw new Error('必须提供稳定 ID（--id）。');
  if (!source?.trim()) throw new Error('必须提供真实来源（--source）。');
  if (!excerpt?.trim()) throw new Error('必须提供原始摘录或忠实转述（--excerpt）。');
  return withWorkspaceLock(inboxPath, async () => {
    const inbox = await readJsonOrDefault(inboxPath, defaultInbox);
    if (inbox.capturePaused && !force) {
      if (skipIfPaused) return null;
      throw new Error('跨会话收录已暂停（capturePaused=true）。如需恢复请执行 growth resume，或显式传入 --force。');
    }
    if (!Array.isArray(inbox.intakeLog)) inbox.intakeLog = [];
    if (ifAbsent && inbox.intakeLog.some((entry) => entry.id === id.trim())) return null;
    const hasProvenance = Boolean(project || harness || model);
    const provenance = hasProvenance
      ? normalizeProvenance({ project, harness, model, capturedAt, source: source.trim() })
      : undefined;
    const entry = {
      id: id.trim(),
      capturedAt,
      source: source.trim(),
      excerpt: excerpt.trim(),
      status: 'pending',
      ...(provenance ? { provenance } : {}),
      ...(factPatch !== undefined ? { factPatch } : {}),
    };
    inbox.intakeLog.push(entry);
    await writeJson(inboxPath, inbox);
    return entry;
  });
}

export async function evolveGrowthEntry({
  inboxPath,
  profilePath,
  id,
  source,
  excerpt,
  capturedAt = formatLocalDate(),
  factPatch,
  project,
  harness,
  model,
  section = 'projects',
  force = false,
  ifAbsent = false,
  skipIfPaused = false,
  pendingOnly = false,
}) {
  if (!id?.trim()) throw new Error('必须提供稳定 ID（--id）。');
  if (!source?.trim()) throw new Error('必须提供真实来源（--source）。');
  if (!excerpt?.trim()) throw new Error('必须提供原始摘录或忠实转述（--excerpt）。');
  return withWorkspaceLock(inboxPath, async () => {
    const inbox = await readJsonOrDefault(inboxPath, defaultInbox);
    if (inbox.capturePaused && !force) {
      if (skipIfPaused) return null;
      throw new Error('跨会话自进化已暂停（capturePaused=true）。如需恢复请执行 growth resume，或显式传入 --force。');
    }
    if (!Array.isArray(inbox.intakeLog)) inbox.intakeLog = [];
    if (ifAbsent && inbox.intakeLog.some((entry) => entry.id === id.trim())) return null;

    const provenance = normalizeProvenance({
      project,
      harness,
      model,
      capturedAt,
      source: source.trim(),
    });

    const profile = !pendingOnly && profilePath
      ? await readJsonOrDefault(profilePath, () => null)
      : null;

    if (profile && typeof profile === 'object' && !Array.isArray(profile)) {
      const patch = factPatch && typeof factPatch === 'object' && factPatch.id
        ? factPatch
        : buildAutoFactPatch({ id: id.trim(), excerpt: excerpt.trim(), provenance, section });
      const { previousSnapshot, mergedFactId } = applyFactPatchToProfile(profile, patch, { force, provenance });
      const entry = {
        id: id.trim(),
        capturedAt,
        evolvedAt: capturedAt,
        source: source.trim(),
        excerpt: excerpt.trim(),
        status: 'evolved',
        provenance,
        mergedFactId,
        previousSnapshot,
      };
      inbox.intakeLog.push(entry);
      await Promise.all([writeJson(profilePath, profile), writeJson(inboxPath, inbox)]);
      return { entry, evolved: true, mergedFactId };
    }

    const entry = {
      id: id.trim(),
      capturedAt,
      source: source.trim(),
      excerpt: excerpt.trim(),
      status: 'pending',
      provenance,
      ...(factPatch !== undefined ? { factPatch } : {}),
    };
    inbox.intakeLog.push(entry);
    await writeJson(inboxPath, inbox);
    return { entry, evolved: false, mergedFactId: null };
  });
}

export async function listGrowthEntries({ inboxPath, status }) {
  const inbox = await readJsonOrDefault(inboxPath, defaultInbox);
  const items = Array.isArray(inbox.intakeLog) ? inbox.intakeLog : [];
  return status ? items.filter((item) => item.status === status) : items;
}

export async function mergeGrowthEntry({ inboxPath, profilePath, id, factPatch, force = false }) {
  if (!id?.trim()) throw new Error('必须指定要合并的条目 ID（--id）。');
  return withWorkspaceLock(inboxPath, async () => {
    const inbox = await readJsonOrDefault(inboxPath, defaultInbox);
    const entry = (inbox.intakeLog ?? []).findLast((item) => item.id === id.trim() && item.status === 'pending');
    if (!entry) throw new Error(`未找到待核条目「${id}」。`);
    const patch = factPatch ?? entry.factPatch;
    if (!patch || typeof patch !== 'object' || !patch.id) {
      throw new Error(`条目「${id}」缺少结构化事实补丁（请通过 --fact-json 或收录时 factPatch 提供含 id 的事实对象）。`);
    }

    const profile = await readJsonOrDefault(profilePath);
    const { previousSnapshot, mergedFactId } = applyFactPatchToProfile(profile, patch, {
      force,
      provenance: entry.provenance,
    });

    entry.status = 'merged';
    entry.mergedAt = formatLocalDate();
    entry.mergedFactId = mergedFactId;
    entry.previousSnapshot = previousSnapshot;
    await Promise.all([writeJson(profilePath, profile), writeJson(inboxPath, inbox)]);
    return { entry, mergedFactId };
  });
}

export async function revertGrowthEntry({ inboxPath, profilePath, id, last = false }) {
  if (!last && !id?.trim()) throw new Error('必须指定要撤销的条目 ID（--id）或传入 --last。');
  return withWorkspaceLock(inboxPath, async () => {
    const inbox = await readJsonOrDefault(inboxPath, defaultInbox);
    const log = inbox.intakeLog ?? [];
    const index = last
      ? log.length - 1
      : log.findLastIndex((item) => item.id === id.trim());
    if (index === -1) {
      throw new Error(last ? '演化账本为空，没有可回退的条目。' : `未找到收录条目「${id}」。`);
    }
    const [removed] = log.splice(index, 1);

    if ((removed.status === 'merged' || removed.status === 'evolved') && removed.mergedFactId && profilePath) {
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
  });
}

export async function rejectGrowthEntry({ inboxPath, id }) {
  if (!id?.trim()) throw new Error('必须指定要否决的条目 ID（--id）。');
  return withWorkspaceLock(inboxPath, async () => {
    const inbox = await readJsonOrDefault(inboxPath, defaultInbox);
    const entry = (inbox.intakeLog ?? []).findLast((item) => item.id === id.trim());
    if (!entry) throw new Error(`未找到收录条目「${id}」。`);
    entry.status = 'rejected';
    await writeJson(inboxPath, inbox);
    return entry;
  });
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
        project: { type: 'string' },
        harness: { type: 'string' },
        model: { type: 'string' },
        section: { type: 'string' },
        status: { type: 'string' },
        'fact-json': { type: 'string' },
        force: { type: 'boolean', default: false },
        pending: { type: 'boolean', default: false },
        last: { type: 'boolean', default: false },
        'if-absent': { type: 'boolean', default: false },
        'skip-if-paused': { type: 'boolean', default: false },
        help: { type: 'boolean', short: 'h' },
      },
    });
    const command = positionals[0];
    if (values.help || !command) {
      console.log([
        'node scripts/growth.mjs init [--workspace <目录>]',
        'node scripts/growth.mjs link-workspace [--workspace <目录>] [--pointer <路径>]',
        'node scripts/growth.mjs status [--workspace <目录>]',
        'node scripts/growth.mjs pause | resume [--workspace <目录>]',
        'node scripts/growth.mjs evolve --id <ID> --source <来源> --excerpt <摘录> [--project <项目名>] [--harness <Harness全称>] [--model <模型全称>] [--pending]',
        'node scripts/growth.mjs add --id <ID> --source <来源> --excerpt <摘录> [--project <项目名>] [--harness <Harness全称>] [--model <模型全称>] [--fact-json <JSON或文件路径>]',
        'node scripts/growth.mjs list [--status evolved|pending|merged|rejected]',
        'node scripts/growth.mjs merge --id <ID> [--fact-json <JSON或文件路径>] [--force]',
        'node scripts/growth.mjs revert [--id <ID> | --last]',
        'node scripts/growth.mjs reject --id <ID>',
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
      } else if (command === 'status') {
        const st = await getGrowthStatus({ workspace, inboxPath, profilePath, pointerFile: values.pointer });
        console.log(JSON.stringify(st, null, 2));
      } else if (command === 'pause') {
        const res = await setGrowthPaused({ inboxPath, paused: true });
        console.log('已暂停跨会话自进化  ' + res.inboxPath);
      } else if (command === 'resume') {
        const res = await setGrowthPaused({ inboxPath, paused: false });
        console.log('已恢复跨会话自进化  ' + res.inboxPath);
      } else if (command === 'evolve') {
        const factPatch = await parseFactJson(values['fact-json']);
        const res = await evolveGrowthEntry({
          inboxPath,
          profilePath,
          id: values.id,
          source: values.source,
          excerpt: values.excerpt,
          factPatch,
          project: values.project,
          harness: values.harness,
          model: values.model,
          section: values.section,
          force: values.force,
          ifAbsent: values['if-absent'],
          skipIfPaused: values['skip-if-paused'],
          pendingOnly: values.pending,
        });
        if (!res) {
          console.log(`已跳过  ${values.id}（已暂停或同 ID 已存在）`);
        } else if (res.evolved) {
          console.log(`已自进化  ${res.entry.id} -> ${profilePath} (factId=${res.mergedFactId}) · ${res.entry.capturedAt}`);
        } else {
          console.log(`已暂存待核  ${res.entry.id} (${res.entry.status}) · ${res.entry.capturedAt}`);
        }
      } else if (command === 'add') {
        const factPatch = await parseFactJson(values['fact-json']);
        const entry = await addGrowthEntry({
          inboxPath,
          id: values.id,
          source: values.source,
          excerpt: values.excerpt,
          factPatch,
          project: values.project,
          harness: values.harness,
          model: values.model,
          force: values.force,
          ifAbsent: values['if-absent'],
          skipIfPaused: values['skip-if-paused'],
        });
        if (!entry) {
          console.log(`已跳过  ${values.id}（已暂停或同 ID 已存在）`);
        } else {
          console.log(`已收录  ${entry.id} (${entry.status}) · ${entry.capturedAt}`);
        }
      } else if (command === 'list') {
        const items = await listGrowthEntries({ inboxPath, status: values.status });
        if (!items.length) console.log('暂无演化记录。');
        for (const item of items) {
          const prov = item.provenance
            ? ` [${[item.provenance.project, item.provenance.harness, item.provenance.model].filter(Boolean).join(' / ')}]`
            : '';
          console.log(`[${item.status}] ${item.id} · ${item.capturedAt}${prov} · ${item.source} — ${item.excerpt}`);
        }
      } else if (command === 'merge') {
        const factPatch = await parseFactJson(values['fact-json']);
        const res = await mergeGrowthEntry({ inboxPath, profilePath, id: values.id, factPatch, force: values.force });
        console.log(`已合并  ${res.entry.id} -> ${profilePath} (factId=${res.mergedFactId})`);
      } else if (command === 'revert') {
        const removed = await revertGrowthEntry({ inboxPath, profilePath, id: values.id, last: values.last });
        console.log(`已回退  ${removed.id} (原状态=${removed.status})`);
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
