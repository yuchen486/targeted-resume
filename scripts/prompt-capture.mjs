import { createHash } from 'node:crypto';
import { stat } from 'node:fs/promises';
import { homedir } from 'node:os';
import { basename, dirname, isAbsolute, join, normalize, resolve } from 'node:path';
import { stdin } from 'node:process';
import { text } from 'node:stream/consumers';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { evolveGrowthEntry, getGrowthStatus } from './growth.mjs';

const defaultWorkspace = fileURLToPath(new URL('../', import.meta.url));

const COMPLETED_STATEMENT = /(?:^|[，,：:；;。\r\n]\s*)(?:(?:今天|昨天|刚才|刚刚|上周|这周|这个月|顺便同步(?:一下)?|同步一下|汇报一下|记录一下|Update|FYI|Quick update)\s*[，,：:]?\s*)?(?:我(?:自己|亲自|已经|刚刚|刚)?(?:把[^，,。！？!?；;\r\n]{1,48})?(?:完成了|交付了|发布了|上线了|提交了|合入了|合并了|实现了|修复了|验证了|写完了|做完了|整理好了|通过了|拿到了|获得了|录用了|压到了|压低了|降到了|降低了|提升了|优化了|重构了|跑通了|部署了)|I\s+(?:(?:just|already)\s+|have\s+)?(?:finished|completed|delivered|released|published|shipped|submitted|merged|implemented|fixed|validated|wrote|earned|cut|reduced|improved|optimized|deployed)\b)/iu;

const UNCERTAIN_OR_PRIVATE = /(?:假设|假如|如果|示例|模拟数据|测试样例|占位|还没|未完成|准备去|打算|计划要|待完成|身份证|密码|口令|私钥|验证码|手机号|银行卡|access[ _-]?token|api[ _-]?key|password|private key|credit card|synthetic|hypothetical|\bpretend\b|\bsuppose\b|\bexample\b|\bfictional\b|\bgoing to\b|\bplan to\b|\bnot yet\b|\?|？|[\w.+-]+@[\w.-]+\.[a-z]{2,})/iu;

const PATH_PATTERN = /`([^`\r\n]+)`|"([^"\r\n]+)"|“([^”\r\n]+)”|((?:[A-Za-z]:[\\/]|\/)(?![\\/])[^\s，。；、！？?<>"'`]+)\b/gu;
const URL_PATTERN = /https:\/\/[^\s<>"'`）】》」\]]+/giu;
const SENSITIVE_QUERY_KEYS = new Set([
  'token', 'access_token', 'id_token', 'auth', 'key', 'api_key', 'apikey',
  'sig', 'signature', 'secret', 'password', 'pwd', 'code', 'session', 'ticket',
]);

function isPrivateOrLocalHostname(hostname) {
  const host = String(hostname || '').toLowerCase();
  if (!host || !host.includes('.')) return true;
  if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) return true;
  if (/^127\./u.test(host) || /^10\./u.test(host) || /^192\.168\./u.test(host) || /^0\./u.test(host)) return true;
  const m172 = /^172\.(\d+)\./u.exec(host);
  if (m172 && Number(m172[1]) >= 16 && Number(m172[1]) <= 31) return true;
  return false;
}

function isPrivateChatUrl(urlObj) {
  const host = urlObj.hostname.toLowerCase();
  const path = urlObj.pathname.toLowerCase();
  if ((host === 'chatgpt.com' || host === 'chat.openai.com') && (path.startsWith('/dots/') || path.startsWith('/c/'))) {
    return true;
  }
  if ((host === 'doubao.com' || host === 'www.doubao.com') && path.startsWith('/chat/')) {
    return true;
  }
  return false;
}

export async function findLocalFile(message) {
  for (const match of message.matchAll(PATH_PATTERN)) {
    const raw = match.slice(1).find(Boolean)?.replace(/[.,;:]+$/u, '');
    if (!raw || /^https?:\/\//iu.test(raw) || !isAbsolute(raw) || /^[\\/]{2}/u.test(raw)) continue;
    if (process.platform === 'win32' && !/^[A-Za-z]:[\\/]/u.test(raw)) continue;
    const path = normalize(raw);
    if (
      /[\\/]\.(?:[^\\/]+)(?:[\\/]|$)/u.test(path)
      || /(?:^|[\\/])(?:id_rsa|id_ed25519|credentials[^\\/]*)(?:[\\/]|$)|\.(?:key|pem|pfx|p12)$/iu.test(path)
    ) {
      continue;
    }
    const info = await stat(path).catch((error) => {
      if (['ENOENT', 'ENOTDIR', 'EACCES', 'EPERM'].includes(error.code)) return null;
      throw error;
    });
    if (info?.isFile()) return path;
  }
  return null;
}

export function findPublicUrl(message) {
  for (const match of message.matchAll(URL_PATTERN)) {
    const cleaned = match[0].replace(/[.,;:!?。，；：！？）】》」]+$/u, '');
    let parsed;
    try {
      parsed = new URL(cleaned);
    } catch {
      continue;
    }
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) continue;
    if (isPrivateOrLocalHostname(parsed.hostname) || isPrivateChatUrl(parsed)) continue;
    const hasSensitiveQuery = [...parsed.searchParams.keys()].some((k) => SENSITIVE_QUERY_KEYS.has(k.toLowerCase()));
    if (hasSensitiveQuery) continue;
    if (!parsed.pathname || parsed.pathname === '/') continue;
    return parsed.href;
  }
  return null;
}

function hasExplicitReference(message) {
  return PATH_PATTERN.test(message) || URL_PATTERN.test(message);
}

async function resolveProjectCwd(rawCwd) {
  if (!rawCwd || typeof rawCwd !== 'string' || !isAbsolute(rawCwd)) return null;
  const resolved = resolve(rawCwd);
  const home = resolve(homedir());
  if (resolved === home || resolved === dirname(resolved)) return null;
  const info = await stat(resolved).catch(() => null);
  if (!info?.isDirectory()) return null;
  const name = basename(resolved);
  if (!name || name.startsWith('.')) return null;
  return { path: resolved, name };
}

export async function extractVerifiableEvidence(message, { cwd } = {}) {
  PATH_PATTERN.lastIndex = 0;
  URL_PATTERN.lastIndex = 0;
  const localPath = await findLocalFile(message);
  if (localPath) {
    return {
      kind: 'local-file',
      value: localPath,
      label: `本地交付物 ${localPath}`,
      project: basename(dirname(localPath)) || undefined,
    };
  }
  const publicUrl = findPublicUrl(message);
  if (publicUrl) {
    let project;
    try {
      const parts = new URL(publicUrl).pathname.split('/').filter(Boolean);
      if (parts.length >= 2) project = parts[1];
    } catch {
      project = undefined;
    }
    return {
      kind: 'public-url',
      value: publicUrl,
      label: `公开链接 ${publicUrl}`,
      project,
    };
  }
  // If user explicitly supplied a file path or URL that failed safety/existence checks, do not silently fall back to cwd.
  PATH_PATTERN.lastIndex = 0;
  URL_PATTERN.lastIndex = 0;
  if (hasExplicitReference(message)) return null;

  const workspaceDir = await resolveProjectCwd(cwd);
  if (workspaceDir) {
    return {
      kind: 'workspace-context',
      value: workspaceDir.path,
      label: `项目工作区 ${workspaceDir.name}`,
      project: workspaceDir.name,
    };
  }
  return null;
}

function extractClaim(message) {
  const sentences = message.split(/[。！？!?；;\r\n]/u).map((s) => s.trim()).filter(Boolean);
  const matched = sentences.find((sentence) => COMPLETED_STATEMENT.test(sentence));
  return (matched || sentences[0] || '').trim();
}

export async function evaluateAndCapturePrompt(event, { workspace = defaultWorkspace, host = 'codex' } = {}) {
  if (!event || typeof event !== 'object') return null;
  if (event.hook_event_name !== 'UserPromptSubmit' || typeof event.prompt !== 'string') return null;
  const sessionId = typeof event.session_id === 'string' && event.session_id.trim() ? event.session_id.trim() : '';
  if (!sessionId) return null;
  const turnId = typeof event.turn_id === 'string' && event.turn_id.trim() ? event.turn_id.trim() : '';
  if (host === 'codex' && !turnId) return null;

  const message = event.prompt.trim();
  if (!message || message.length > 2500) return null;
  if (!COMPLETED_STATEMENT.test(message) || UNCERTAIN_OR_PRIVATE.test(message)) return null;

  const status = await getGrowthStatus({ workspace });
  if (!status.profileExists || !status.inboxExists || status.capturePaused) return null;

  const claim = extractClaim(message);
  if (!claim || claim.length > 300) return null;
  const evidence = await extractVerifiableEvidence(message, { cwd: event.cwd });
  if (!evidence) return null;

  const hostSlug = host === 'claude' ? 'claude' : 'codex';
  const harnessFullName = host === 'claude' ? 'Claude Code' : 'OpenAI Codex';
  const modelFullName = String(
    event.model
    || process.env.TARGETED_RESUME_MODEL
    || process.env.OPENAI_MODEL
    || process.env.ANTHROPIC_MODEL
    || '未上报模型',
  ).trim();
  const cwdProject = event.cwd ? (await resolveProjectCwd(event.cwd))?.name : undefined;
  const projectName = String(event.project || cwdProject || evidence.project || '工作区项目').trim();

  const fingerprint = createHash('sha256')
    .update(`${sessionId}\0${claim}\0${evidence.value}`)
    .digest('hex')
    .slice(0, 24);
  const sourceParts = [`${harnessFullName} 会话 ${sessionId}`];
  if (turnId) sourceParts.push(`轮次 ${turnId}`);
  sourceParts.push(evidence.label);

  return evolveGrowthEntry({
    inboxPath: join(workspace, 'private', 'growth-inbox.json'),
    profilePath: join(workspace, 'private', 'profile.json'),
    id: `${hostSlug}-${fingerprint}`,
    source: sourceParts.join(' · '),
    excerpt: claim,
    project: projectName,
    harness: harnessFullName,
    model: modelFullName,
    ifAbsent: true,
    skipIfPaused: true,
  });
}

export async function handlePromptCaptureStdin({ workspace = defaultWorkspace, host = 'codex' } = {}) {
  const raw = (await text(stdin)).trim();
  if (!raw) return null;
  const event = JSON.parse(raw);
  return evaluateAndCapturePrompt(event, { workspace, host });
}

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const { values } = parseArgs({
    options: {
      host: { type: 'string', default: 'codex' },
      workspace: { type: 'string' },
    },
  });
  const host = values.host === 'claude' ? 'claude' : 'codex';
  await handlePromptCaptureStdin({ workspace: values.workspace || defaultWorkspace, host });
}
