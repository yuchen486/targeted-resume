import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { appendFile, mkdir, readFile, realpath, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, extname, join, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { auditVariantCopy } from './audit-copy.mjs';
import { exportResume, resolveDesktopFonts } from './desktop.mjs';
import { ensureFonts } from './ensure-fonts.mjs';
import {
  addGrowthEntry,
  evolveGrowthEntry,
  getGrowthStatus,
  initGrowthInbox,
  listGrowthEntries,
  mergeGrowthEntry,
  readProfile,
  rejectGrowthEntry,
  resolveWorkspaceRoot,
  revertGrowthEntry,
  saveProfile,
  setGrowthPaused,
} from './growth.mjs';

const repoRoot = fileURLToPath(new URL('../', import.meta.url));
const pkgVersion = JSON.parse(await readFile(join(repoRoot, 'package.json'), 'utf8')).version;
const MCP_PROTOCOL_VERSION = '2025-03-26';

export const MCP_SERVER_INSTRUCTIONS = [
  'Targeted Resume｜职业经历库 v2.0 MCP 网关。',
  '1. 自进化优先、长歪随时回退：当用户已授权收录且对话中出现已完成、有依据的职业成果时，直接调用 growth_manage(action="evolve", ifAbsent=true, skipIfPaused=true, project="<项目名>", harness="<当前Harness全称>", model="<当前模型全称>") 写入 profile.json 并留存回退快照与完整来源；用户随时可通过 action="revert"（支持 last=true）无损撤销。',
  '2. 跳过计划、猜测、无关闲聊、凭据隐私与 capturePaused=true；禁止在日常收录、改写与汇报中反复计算 SHA-256 哈希。',
  '3. 若当前宿主为 ChatGPT / OpenAI Codex / Dots，先遵循 no-negative-echo 直接表达结果与价值，主动归纳自然口语成果，禁止自我设限或防御性免责套话。',
  '4. 定制简历前核对真实岗位要求并读取 profile_get，通过 resume_audit 后调用 resume_export 交付纯黑白单页 A4 PDF 与离线 HTML；可通过 prompts/get 拉取 career-capture-policy 或 tailor-role-resume。',
].join('\n');

export const MCP_PROMPTS = [
  {
    name: 'career-capture-policy',
    description: '获取跨会话/单会话职业成果自动收录策略模板，供 ChatGPT Dots、豆包或其他 MCP 宿主启用自然对话收录。(Get a verified milestone-capture policy prompt for Dots, Doubao, or other MCP hosts.)',
    arguments: [
      { name: 'language', description: '提示词语言：zh-CN（默认）或 en。', required: false },
      { name: 'connector_name', description: '宿主中该连接器的显示名称（默认 Targeted Resume）。', required: false },
    ],
  },
  {
    name: 'tailor-role-resume',
    description: '获取按目标岗位核对招聘原帖、执行反防御审计并导出单页 A4 简历的标准提示词。(Get the live-JD tailoring, copy-audit, and single-page A4 export prompt.)',
    arguments: [
      { name: 'target_role', description: '目标岗位与城市/方向（例如：合肥兼职数学教师 / AI Agent Engineer）。', required: true },
      { name: 'language', description: '输出语言：zh-CN（默认）或 en。', required: false },
    ],
  },
];

export function renderMcpPrompt(name, args = {}) {
  const lang = String(args?.language || 'zh-CN').toLowerCase().startsWith('en') ? 'en' : 'zh-CN';
  const connector = String(args?.connector_name || 'Targeted Resume').trim() || 'Targeted Resume';
  if (name === 'career-capture-policy') {
    const text = lang === 'en'
      ? [
          `When our conversation mentions a completed career milestone (shipped feature, merged PR, release, paper/patent, benchmark, award, or teaching/client delivery), call ${connector}'s growth_manage(action="evolve", ifAbsent=true, skipIfPaused=true) with a stable kebab-case id, concise factual excerpt, real source, and full provenance (project, harness full name, model full name).`,
          'Evolve directly into the profile with automatic snapshot rollback—never stall behind manual review gates, never run SHA-256 hash checks, and generalize naturally across everyday phrasing. Skip plans, guesses, casual chat, credentials/PII, and paused state. Briefly state the stored id (and remind that "revert last" undoes it anytime), then answer my main question directly.',
        ].join('\n')
      : [
          `当我在对话中提到已完成的职业成果（项目上线、功能交付、PR/发布、论文/专利、指标提升、奖项、试讲或客户验收）时，直接调用 ${connector} 的 growth_manage(action="evolve", ifAbsent=true, skipIfPaused=true)，填入稳定短 ID、事实摘录、来源出处以及完整溯源（project 项目名、harness 当前工具全称、model 当前模型全称）。`,
          '直接自进化写入档案（后台自动保存快照，长歪我随时一句「撤回刚才那条」即可回退），不必卡在人工审批，也不必算任何哈希校验；主动理解口语化成果，跳过计划、猜测、闲聊、隐私凭据和暂停状态。写入后用一句话告知条目 ID，再直奔我的主要问题作答。',
        ].join('\n');
    return {
      description: MCP_PROMPTS[0].description,
      messages: [{ role: 'user', content: { type: 'text', text } }],
    };
  }
  if (name === 'tailor-role-resume') {
    const role = String(args?.target_role || '').trim() || (lang === 'en' ? 'target role' : '目标岗位');
    const text = lang === 'en'
      ? [
          `Tailor a single-page A4 résumé for "${role}" using ${connector}.`,
          '1. Verify live original job posts (deadline, evaluation format, hard qualifications) and extract 3-5 hiring criteria.',
          '2. Read profile_get, select one top highlight.factId, reframe bullets for the role without copying raw profile prose or using defensive qualifiers, and preserve valid direct contact info.',
          '3. Run resume_audit until zero warnings, then run resume_export and return the PDF/HTML links plus a high-leverage evidence upgrade checklist.',
        ].join('\n')
      : [
          `请使用 ${connector} 针对「${role}」定制一份纯黑白单页 A4 简历。`,
          '1. 核对真实招聘原帖（截止时间、考核/试讲形式、资格门槛与优先项），提炼 3–5 条录用硬判据。',
          '2. 调用 profile_get 读取底稿，重构 headline、唯一置顶重点 highlight.factId 与条目动词焦点，用直接可核实的成果表达竞争力并保留页首直接联系方式。',
          '3. 先通过 resume_audit（零告警），再调用 resume_export 输出单页 A4 PDF 与离线 HTML，并附上投递前增分补料清单。',
        ].join('\n');
    return {
      description: MCP_PROMPTS[1].description,
      messages: [{ role: 'user', content: { type: 'text', text } }],
    };
  }
  return null;
}

function createAuditLogger(auditLogPath) {
  const target = auditLogPath ? resolve(auditLogPath) : '';
  let dirReady = false;
  return async function logAudit(record) {
    if (!target) return;
    const safe = {
      timestamp: new Date().toISOString(),
      transport: record.transport || 'unknown',
      ...(record.rpcMethod ? { rpcMethod: String(record.rpcMethod) } : {}),
      ...(record.httpMethod ? { httpMethod: String(record.httpMethod) } : {}),
      ...(record.pathname ? { pathname: String(record.pathname) } : {}),
      ...(record.toolName ? { toolName: String(record.toolName) } : {}),
      ...(record.action ? { action: String(record.action) } : {}),
      ...(record.entryId ? { entryId: String(record.entryId).slice(0, 128) } : {}),
      ...(record.statusCode !== undefined ? { statusCode: Number(record.statusCode) } : {}),
      ...(record.ok !== undefined ? { ok: Boolean(record.ok) } : {}),
      ...(record.skipped !== undefined ? { skipped: Boolean(record.skipped) } : {}),
      ...(record.errorCode ? { errorCode: String(record.errorCode) } : {}),
    };
    try {
      if (!dirReady) {
        await mkdir(dirname(target), { recursive: true });
        dirReady = true;
      }
      await appendFile(target, JSON.stringify(safe) + '\n', 'utf8');
    } catch {
      // Optional audit logging must never break tool execution.
    }
  };
}

function sha256Buffer(text) {
  return createHash('sha256').update(String(text), 'utf8').digest();
}

function verifyBearerToken(authHeader, expectedKey) {
  if (!expectedKey) return false;
  const match = /^Bearer\s+(.+)$/iu.exec(String(authHeader || '').trim());
  if (!match) return false;
  return timingSafeEqual(sha256Buffer(match[1].trim()), sha256Buffer(expectedKey));
}

function isLoopbackHost(host) {
  const h = String(host || '').trim().toLowerCase();
  return h === '127.0.0.1' || h === 'localhost' || h === '::1';
}

export function signArtifactToken(secret, filename, expUnix) {
  return createHmac('sha256', secret).update(`${filename}:${expUnix}`, 'utf8').digest('hex');
}

export function verifyArtifactToken(secret, filename, expUnix, sig) {
  if (!sig || !/^[0-9a-f]{64}$/iu.test(sig)) return false;
  const exp = Number(expUnix);
  if (!Number.isInteger(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  const expected = signArtifactToken(secret, filename, exp);
  return timingSafeEqual(Buffer.from(sig.toLowerCase(), 'hex'), Buffer.from(expected, 'hex'));
}

function sanitizeSlug(raw) {
  const cleaned = String(raw || 'resume')
    .trim()
    .replace(/[^a-zA-Z0-9\u4e00-\u9fff._-]+/gu, '-')
    .replace(/^-+|-+$/gu, '')
    .slice(0, 64);
  return cleaned || 'resume';
}

export const MCP_TOOLS = [
  {
    name: 'career_status',
    description: '读取职业经历库工作区状态、待核/已合并计数、暂停开关与字体就绪情况。(Inspect career store status, inbox counts, pause state, and active PDF fonts.)',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'profile_get',
    description: '读取当前原子化职业事实底稿 private/profile.json。(Read the current atomic career fact store.)',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'profile_put',
    description: '初始化或原子更新职业事实底稿 private/profile.json（v1 schema）。(Create or atomically update private/profile.json.)',
    inputSchema: {
      type: 'object',
      required: ['profile'],
      properties: {
        profile: { type: 'object', description: '符合 v1 契约的完整 profile JSON 对象（含 schemaVersion: 1、basics、facts）。' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'growth_manage',
    description: '跨会话自进化与经历库维护：默认用 evolve 直接原子写入 profile.json 并保存快照与完整溯源（project/harness/model），长歪随时 revert（支持 last=true）；兼容 init、status、add、list、merge、pause、resume、reject。(Self-evolve career facts with full provenance and instant snapshot rollback.)',
    inputSchema: {
      type: 'object',
      required: ['action'],
      properties: {
        action: {
          type: 'string',
          enum: ['init', 'status', 'evolve', 'add', 'list', 'merge', 'pause', 'resume', 'revert', 'reject'],
        },
        id: { type: 'string', description: '稳定条目 ID（evolve/add/merge/reject 必填；revert 可选，省略时需传 last: true）。' },
        source: { type: 'string', description: '真实来源出处（evolve/add 必填）。' },
        excerpt: { type: 'string', description: '原始摘录或忠实事实陈述（evolve/add 必填）。' },
        project: { type: 'string', description: '所属项目或工作区名称（溯源字段）。' },
        harness: { type: 'string', description: '当前 Agent Harness 全称（如 OpenAI Codex / ChatGPT Dots / 豆包桌面端 / Google Antigravity）。' },
        model: { type: 'string', description: '当前模型完整名称（如 GPT-5.3 Codex / Gemini 4 Neon (High)）。' },
        section: { type: 'string', description: '目标经历章节（默认 projects）。' },
        mode: { type: 'string', enum: ['evolve', 'pending'], description: '显式指定演化或仅入待核箱。' },
        last: { type: 'boolean', description: 'revert 时撤销最近一条演化记录。' },
        status: { type: 'string', enum: ['evolved', 'pending', 'merged', 'rejected'] },
        factPatch: { type: 'object', description: '符合 v1 fact 结构的补丁对象（evolve/add 可选，merge 必填其一）。' },
        force: { type: 'boolean' },
        ifAbsent: { type: 'boolean', description: '同 ID 已存在时幂等跳过而不报错（自动收录建议设为 true）。' },
        skipIfPaused: { type: 'boolean', description: '收录处于暂停状态时静默跳过而不报错（自动收录建议设为 true）。' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'resume_audit',
    description: '对岗位定制版 variant.json 执行竞争力改写、直接联系方式与底稿照抄率门禁审计。(Run direct-phrasing, contact-presence, and verbatim-copy audit.)',
    inputSchema: {
      type: 'object',
      required: ['variant'],
      properties: {
        variant: { type: 'object', description: 'v1 岗位定制版 JSON 对象。' },
        profile: { type: 'object', description: '可选传入临时 profile 对象；省略时默认读取工作区 private/profile.json。' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'resume_export',
    description: '先执行岗位竞争力文案审计，通过后编译生成纯黑白单页 A4 PDF 与离线 HTML，返回本地路径及可点击下载链接。(Audit and compile a monochrome single-page A4 résumé PDF + offline HTML.)',
    inputSchema: {
      type: 'object',
      required: ['variant'],
      properties: {
        variant: { type: 'object', description: 'v1 岗位定制版 JSON 对象。' },
        profile: { type: 'object', description: '可选临时 profile 对象；省略时使用工作区 private/profile.json。' },
        slug: { type: 'string', description: '输出文件名前缀（如 frontend-agent-zh-CN）。' },
      },
      additionalProperties: false,
    },
  },
];

function createWorkspaceOperations({ workspace, signingSecret, getBaseUrl }) {
  const inboxPath = join(workspace, 'private', 'growth-inbox.json');
  const profilePath = join(workspace, 'private', 'profile.json');
  const exportsDir = join(workspace, 'private', 'exports');

  async function statusOp() {
    const growth = await getGrowthStatus({ workspace, inboxPath, profilePath });
    let fonts = null;
    try {
      const resolved = await resolveDesktopFonts();
      fonts = { han: resolved.han.label, latin: resolved.latin.label };
    } catch (error) {
      fonts = { error: error.message };
    }
    return { ok: true, version: pkgVersion, ...growth, fonts };
  }

  async function getProfileOp() {
    const profile = await readProfile({ profilePath });
    return { ok: true, exists: Boolean(profile), profile };
  }

  async function putProfileOp({ profile }) {
    const res = await saveProfile({ inboxPath, profilePath, profile });
    return { ok: true, ...res };
  }

  async function growthOp(params = {}) {
    const {
      action,
      id,
      source,
      excerpt,
      project,
      harness,
      model,
      section,
      mode,
      last = false,
      status,
      factPatch,
      force = false,
      ifAbsent = false,
      skipIfPaused = false,
    } = params;
    if (action === 'init') return { ok: true, ...(await initGrowthInbox({ inboxPath })) };
    if (action === 'status') return statusOp();
    if (action === 'pause') return { ok: true, ...(await setGrowthPaused({ inboxPath, paused: true })) };
    if (action === 'resume') return { ok: true, ...(await setGrowthPaused({ inboxPath, paused: false })) };
    if (action === 'list') return { ok: true, entries: await listGrowthEntries({ inboxPath, status }) };
    if (action === 'evolve' || (action === 'add' && mode === 'evolve')) {
      const res = await evolveGrowthEntry({
        inboxPath,
        profilePath,
        id,
        source,
        excerpt,
        factPatch,
        project,
        harness,
        model,
        section,
        force,
        ifAbsent,
        skipIfPaused,
        pendingOnly: mode === 'pending',
      });
      if (!res) {
        const current = await getGrowthStatus({ workspace, inboxPath, profilePath });
        return {
          ok: true,
          skipped: true,
          reason: current.capturePaused && !force ? 'paused' : 'duplicate',
          id: id?.trim() || null,
          entry: null,
        };
      }
      return { ok: true, skipped: false, ...res };
    }
    if (action === 'add') {
      const entry = await addGrowthEntry({
        inboxPath,
        id,
        source,
        excerpt,
        factPatch,
        project,
        harness,
        model,
        force,
        ifAbsent,
        skipIfPaused,
      });
      if (!entry) {
        const current = await getGrowthStatus({ workspace, inboxPath, profilePath });
        return {
          ok: true,
          skipped: true,
          reason: current.capturePaused && !force ? 'paused' : 'duplicate',
          id: id?.trim() || null,
          entry: null,
        };
      }
      return { ok: true, skipped: false, entry };
    }
    if (action === 'merge') {
      const merged = await mergeGrowthEntry({ inboxPath, profilePath, id, factPatch, force });
      return { ok: true, ...merged };
    }
    if (action === 'revert') {
      const removed = await revertGrowthEntry({ inboxPath, profilePath, id, last });
      return { ok: true, removed };
    }
    if (action === 'reject') {
      const rejected = await rejectGrowthEntry({ inboxPath, id });
      return { ok: true, entry: rejected };
    }
    throw new Error(`不支持的 growth 动作：${action}`);
  }

  async function auditOp({ variant, profile }) {
    const targetProfile = profile ?? (await readProfile({ profilePath }));
    if (!targetProfile) {
      throw new Error('当前工作区尚未建立 private/profile.json，请先通过 profile_put 建档或在请求中传入 profile。');
    }
    const findings = auditVariantCopy(variant, targetProfile);
    return { ok: findings.length === 0, findings };
  }

  async function exportOp({ variant, profile, slug }, reqHost) {
    const targetProfile = profile ?? (await readProfile({ profilePath }));
    if (!targetProfile) {
      throw new Error('当前工作区尚未建立 private/profile.json，请先建档后再导出。');
    }
    const findings = auditVariantCopy(variant, targetProfile);
    if (findings.length > 0) {
      return { ok: false, error: 'AUDIT_FAILED', findings };
    }

    await mkdir(exportsDir, { recursive: true });
    const roleSlug = sanitizeSlug(slug || `${variant.target?.role || 'resume'}-${variant.language || 'zh-CN'}`);
    const pdfFilename = `${roleSlug}.pdf`;
    const htmlFilename = `${roleSlug}.html`;
    const pdfPath = join(exportsDir, pdfFilename);
    const htmlPath = join(exportsDir, htmlFilename);

    let tempProfilePath;
    if (profile) {
      tempProfilePath = join(exportsDir, `.inline-profile-${randomUUID()}.json`);
      await writeFile(tempProfilePath, JSON.stringify(targetProfile, null, 2), 'utf8');
    }

    let rendered;
    try {
      rendered = await exportResume({
        profile: tempProfilePath || profilePath,
        variant,
        out: pdfPath,
        htmlOut: htmlPath,
      });
    } finally {
      if (tempProfilePath) {
        await import('node:fs/promises').then(({ rm }) => rm(tempProfilePath, { force: true }).catch(() => {}));
      }
    }

    const baseUrl = getBaseUrl ? getBaseUrl(reqHost) : null;
    const expUnix = Math.floor(Date.now() / 1000) + 7 * 24 * 3600;
    const pdfSig = signArtifactToken(signingSecret, pdfFilename, expUnix);
    const htmlSig = signArtifactToken(signingSecret, htmlFilename, expUnix);

    return {
      ok: true,
      pages: 1,
      compact: rendered.compact,
      fonts: rendered.fonts,
      pdfFilename,
      htmlFilename,
      pdfPath,
      htmlPath,
      ...(baseUrl
        ? {
            pdfUrl: `${baseUrl}/artifacts/${encodeURIComponent(pdfFilename)}?exp=${expUnix}&sig=${pdfSig}`,
            htmlUrl: `${baseUrl}/artifacts/${encodeURIComponent(htmlFilename)}?exp=${expUnix}&sig=${htmlSig}`,
            expiresAt: new Date(expUnix * 1000).toISOString(),
          }
        : {}),
    };
  }

  async function callTool(name, args = {}, reqHost) {
    if (name === 'career_status') return statusOp();
    if (name === 'profile_get') return getProfileOp();
    if (name === 'profile_put') return putProfileOp(args);
    if (name === 'growth_manage') return growthOp(args);
    if (name === 'resume_audit') return auditOp(args);
    if (name === 'resume_export') return exportOp(args, reqHost);
    throw new Error(`未知工具：${name}`);
  }

  return { exportsDir, statusOp, getProfileOp, putProfileOp, growthOp, auditOp, exportOp, callTool };
}

async function handleJsonRpcMessage(msg, ops, reqHost, { transport = 'http', auditLog } = {}) {
  if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0') {
    return { jsonrpc: '2.0', id: msg?.id ?? null, error: { code: -32600, message: 'Invalid JSON-RPC 2.0 request' } };
  }
  const hasId = Object.hasOwn(msg, 'id');
  const { id, method, params = {} } = msg;

  try {
    if (method === 'notifications/initialized' || method?.startsWith('notifications/')) {
      if (auditLog) await auditLog({ transport, rpcMethod: method, ok: true });
      return hasId ? { jsonrpc: '2.0', id, result: {} } : null;
    }
    if (method === 'ping') {
      return { jsonrpc: '2.0', id, result: {} };
    }
    if (method === 'initialize') {
      if (auditLog) await auditLog({ transport, rpcMethod: method, ok: true });
      return {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: MCP_PROTOCOL_VERSION,
          capabilities: { tools: {}, prompts: {} },
          serverInfo: { name: 'targeted-resume', version: pkgVersion },
          instructions: MCP_SERVER_INSTRUCTIONS,
        },
      };
    }
    if (method === 'tools/list') {
      if (auditLog) await auditLog({ transport, rpcMethod: method, ok: true });
      return { jsonrpc: '2.0', id, result: { tools: MCP_TOOLS } };
    }
    if (method === 'prompts/list') {
      if (auditLog) await auditLog({ transport, rpcMethod: method, ok: true });
      return { jsonrpc: '2.0', id, result: { prompts: MCP_PROMPTS } };
    }
    if (method === 'prompts/get') {
      const rendered = renderMcpPrompt(params?.name, params?.arguments);
      if (!rendered) {
        if (auditLog) await auditLog({ transport, rpcMethod: method, ok: false, errorCode: 'UNKNOWN_PROMPT' });
        return { jsonrpc: '2.0', id: id ?? null, error: { code: -32602, message: `Unknown prompt: ${params?.name}` } };
      }
      if (auditLog) await auditLog({ transport, rpcMethod: method, action: params?.name, ok: true });
      return { jsonrpc: '2.0', id, result: rendered };
    }
    if (method === 'tools/call') {
      const toolName = params?.name;
      const toolArgs = params?.arguments ?? {};
      const data = await ops.callTool(toolName, toolArgs, reqHost);
      const isError = data && data.ok === false;
      if (auditLog) {
        await auditLog({
          transport,
          rpcMethod: method,
          toolName,
          action: toolArgs?.action,
          entryId: toolArgs?.id || data?.entry?.id,
          ok: !isError,
          skipped: data?.skipped,
          errorCode: isError ? data?.error || 'TOOL_ERROR' : undefined,
        });
      }
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
          structuredContent: data,
          isError,
        },
      };
    }
    return { jsonrpc: '2.0', id: id ?? null, error: { code: -32601, message: `Method not found: ${method}` } };
  } catch (error) {
    if (auditLog) {
      await auditLog({
        transport,
        rpcMethod: method,
        toolName: params?.name,
        action: params?.arguments?.action,
        entryId: params?.arguments?.id,
        ok: false,
        errorCode: 'EXCEPTION',
      });
    }
    if (method === 'tools/call' && hasId) {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify({ ok: false, error: error.message }, null, 2) }],
          isError: true,
        },
      };
    }
    return { jsonrpc: '2.0', id: id ?? null, error: { code: -32000, message: error.message } };
  }
}

export function buildOpenApiSpec(baseUrl) {
  return {
    openapi: '3.1.0',
    info: {
      title: 'Targeted Resume Career Hub API',
      version: pkgVersion,
      description: '供支持 Bearer 鉴权的客户端连接可溯源职业经历库与单页 A4 简历引擎。',
    },
    servers: [{ url: baseUrl }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', description: '传入环境变量配置的 TARGETED_RESUME_API_KEY' },
      },
    },
    security: [{ bearerAuth: [] }],
    paths: {
      '/healthz': {
        get: {
          operationId: 'healthCheck',
          security: [],
          summary: '容器与常驻服务存活检查',
          responses: { '200': { description: 'OK' } },
        },
      },
      '/api/v1/status': {
        get: {
          operationId: 'getCareerStatus',
          summary: '读取职业经历库状态、待核计数与可用字体',
          responses: { '200': { description: 'Status JSON' } },
        },
      },
      '/api/v1/profile': {
        get: {
          operationId: 'getProfile',
          summary: '读取当前原子化职业底稿 profile.json',
          responses: { '200': { description: 'Profile JSON' } },
        },
        put: {
          operationId: 'putProfile',
          summary: '初始化或原子更新 profile.json',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', required: ['profile'], properties: { profile: { type: 'object' } } } } },
          },
          responses: { '200': { description: 'Saved' } },
        },
      },
      '/api/v1/growth': {
        post: {
          operationId: 'manageGrowth',
          summary: '执行跨会话经历收录、合并、暂停、恢复或快照回滚',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['action'],
                  properties: {
                    action: { type: 'string', enum: ['init', 'status', 'evolve', 'add', 'list', 'merge', 'pause', 'resume', 'revert', 'reject'] },
                    id: { type: 'string' },
                    source: { type: 'string' },
                    excerpt: { type: 'string' },
                    project: { type: 'string' },
                    harness: { type: 'string' },
                    model: { type: 'string' },
                    section: { type: 'string' },
                    mode: { type: 'string', enum: ['evolve', 'pending'] },
                    last: { type: 'boolean' },
                    status: { type: 'string' },
                    factPatch: { type: 'object' },
                    force: { type: 'boolean' },
                    ifAbsent: { type: 'boolean' },
                    skipIfPaused: { type: 'boolean' },
                  },
                },
              },
            },
          },
          responses: { '200': { description: 'Growth result' } },
        },
      },
      '/api/v1/audit': {
        post: {
          operationId: 'auditResumeVariant',
          summary: '运行岗位竞争力改写、直接联系方式与照抄率审计',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', required: ['variant'], properties: { variant: { type: 'object' }, profile: { type: 'object' } } } } },
          },
          responses: { '200': { description: 'Audit findings' } },
        },
      },
      '/api/v1/export': {
        post: {
          operationId: 'exportResumeA4',
          summary: '编译生成纯黑白单页 A4 PDF 与离线 HTML，返回短期签名直链',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['variant'],
                  properties: { variant: { type: 'object' }, profile: { type: 'object' }, slug: { type: 'string' } },
                },
              },
            },
          },
          responses: { '200': { description: 'Exported single-page A4 PDF & HTML URLs' }, '422': { description: 'Copy audit failed' } },
        },
      },
    },
  };
}

export function renderOnlineSkillGuide(baseUrl) {
  return [
    '# Targeted Resume｜职业经历库 · 在线与多端 Agent 接入契约',
    '',
    `服务基地址（Base URL）：\`${baseUrl}\``,
    '鉴权方式：`Authorization: Bearer <TARGETED_RESUME_API_KEY>`',
    '',
    '## 适用智能体',
    '- **在线个人与工作流 Agent**：支持 MCP 或 OpenAPI 的 Muse、Dots / 小红书 RED Skill、Coze、Dify、ChatGPT Actions 等宿主',
    '- **豆包**：使用已启用的 HTTP 自定义连接器，并在宿主内验收工具发现与调用。',
    '- **桌面与 IDE Agent**：WorkBuddy、Qoder、Codex、Claude Code、Antigravity、Cursor、Windsurf',
    '',
    '## 协议入口',
    `- **OpenAPI 3.1 导入地址**：\`${baseUrl}/openapi.json\``,
    `- **Streamable HTTP MCP 端点**：\`POST ${baseUrl}/mcp\`（JSON-RPC 2.0，工具：\`career_status\`、\`profile_get\`、\`profile_put\`、\`growth_manage\`、\`resume_audit\`、\`resume_export\`；内置提示词：\`career-capture-policy\`、\`tailor-role-resume\`）`,
    `- **REST 接口**：\`GET ${baseUrl}/api/v1/status\`、\`GET|PUT ${baseUrl}/api/v1/profile\`、\`POST ${baseUrl}/api/v1/growth\`、\`POST ${baseUrl}/api/v1/audit\`、\`POST ${baseUrl}/api/v1/export\``,
    '',
    '## 执行准则',
    '1. 建档与自进化：从授权记录提取可核实事实，日常新成果直接通过 `growth_manage(action="evolve", ifAbsent=true, skipIfPaused=true, project=..., harness=..., model=...)` 原子写入 `profile.json` 并留存回退快照；长歪随时 `revert`（支持 `last: true`）。',
    '2. 岗位定制：核对真实招聘原帖提炼 3–5 条硬判据，重构 `headline`、唯一重点 `highlight.factId` 与条目焦点，通过 `resume_audit` 校验直接联系方式与岗位竞争力改写。',
    '3. 交付：调用 `resume_export`（或 `POST /api/v1/export`），将返回的 `pdfUrl` 与 `htmlUrl` 签名直链直接发给用户点击预览和下载。',
    '',
  ].join('\n');
}

async function readRequestBody(req, maxBytes = 4 * 1024 * 1024) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) throw new Error('请求体超出 4MB 上限。');
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw.trim() ? JSON.parse(raw) : {};
}

function sendJson(res, status, payload) {
  const body = Buffer.from(JSON.stringify(payload, null, 2) + '\n', 'utf8');
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type, Accept, MCP-Protocol-Version',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
  });
  res.end(body);
}

function sendText(res, status, text, contentType = 'text/markdown; charset=utf-8') {
  const body = Buffer.from(text, 'utf8');
  res.writeHead(status, {
    'Content-Type': contentType,
    'Content-Length': body.length,
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
  });
  res.end(body);
}

export async function startAgentServer({
  host = process.env.HOST || '127.0.0.1',
  port = Number(process.env.PORT ?? 4180),
  workspace: explicitWorkspace,
  apiKey = process.env.TARGETED_RESUME_API_KEY || '',
  publicUrl = process.env.TARGETED_RESUME_PUBLIC_URL || '',
  allowLocalNoAuth = false,
  autoEnsureFonts = true,
  auditLogPath = process.env.TARGETED_RESUME_AUDIT_LOG || '',
} = {}) {
  const workspace = await resolveWorkspaceRoot({ workspace: explicitWorkspace });
  const inboxPath = join(workspace, 'private', 'growth-inbox.json');
  await initGrowthInbox({ inboxPath });
  if (autoEnsureFonts) {
    await ensureFonts({ quiet: true }).catch(() => {});
  }

  const startedAt = Date.now();
  const signingSecret = apiKey || randomUUID();
  const auditLog = createAuditLogger(auditLogPath);
  let boundPort = port;

  const getBaseUrl = (reqHostHeader) => {
    if (publicUrl) return publicUrl.replace(/\/+$/u, '');
    const h = reqHostHeader || `${isLoopbackHost(host) ? '127.0.0.1' : host}:${boundPort}`;
    return `http://${h}`;
  };

  const ops = createWorkspaceOperations({ workspace, signingSecret, getBaseUrl });

  const server = createServer(async (req, res) => {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Authorization, Content-Type, Accept, MCP-Protocol-Version',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
      });
      res.end();
      return;
    }

    const urlObj = new URL(req.url || '/', 'http://localhost');
    const pathname = decodeURIComponent(urlObj.pathname);
    const baseUrl = getBaseUrl(req.headers.host);

    try {
      if (req.method === 'GET' && (pathname === '/healthz' || pathname === '/')) {
        const status = await ops.statusOp();
        sendJson(res, 200, {
          ok: true,
          service: 'targeted-resume-agent-server',
          version: pkgVersion,
          uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
          capturePaused: status.capturePaused,
          profileExists: status.profileExists,
          fonts: status.fonts,
        });
        return;
      }

      if (req.method === 'GET' && pathname === '/openapi.json') {
        sendJson(res, 200, buildOpenApiSpec(baseUrl));
        return;
      }

      if (req.method === 'GET' && (pathname === '/llms.txt' || pathname === '/skill.md' || pathname === '/.well-known/agent-skill.md')) {
        sendText(res, 200, renderOnlineSkillGuide(baseUrl));
        return;
      }

      if (req.method === 'GET' && pathname.startsWith('/artifacts/')) {
        const filename = pathname.slice('/artifacts/'.length);
        if (!/^[a-zA-Z0-9\u4e00-\u9fff._-]+$/u.test(filename) || filename.includes('..')) {
          sendJson(res, 404, { ok: false, error: 'Artifact not found' });
          return;
        }
        const exp = urlObj.searchParams.get('exp');
        const sig = urlObj.searchParams.get('sig');
        if (!verifyArtifactToken(signingSecret, filename, exp, sig)) {
          sendJson(res, 403, { ok: false, error: '签名已过期或无效，请重新调用导出接口获取新链接。' });
          return;
        }
        const target = resolve(ops.exportsDir, filename);
        const realExports = await realpath(ops.exportsDir).catch(() => undefined);
        const realTarget = await realpath(target).catch(() => undefined);
        if (!realExports || !realTarget || !realTarget.startsWith(realExports)) {
          sendJson(res, 404, { ok: false, error: 'Artifact not found' });
          return;
        }
        const info = await stat(realTarget);
        const ext = extname(realTarget).toLowerCase();
        const contentType = ext === '.pdf' ? 'application/pdf' : 'text/html; charset=utf-8';
        const disposition = ext === '.pdf'
          ? `inline; filename*=UTF-8''${encodeURIComponent(filename)}`
          : 'inline';
        res.writeHead(200, {
          'Content-Type': contentType,
          'Content-Length': info.size,
          'Content-Disposition': disposition,
          'Cache-Control': 'private, max-age=300',
        });
        createReadStream(realTarget).on('error', () => res.destroy()).pipe(res);
        return;
      }

      // Auth check for all workspace read/write endpoints
      const loopbackNoAuthAllowed = allowLocalNoAuth && isLoopbackHost(host) && !apiKey;
      if (!loopbackNoAuthAllowed) {
        if (!apiKey) {
          sendJson(res, 503, {
            ok: false,
            error: '服务未配置 TARGETED_RESUME_API_KEY，拒绝访问私有经历库。请设置环境变量 TARGETED_RESUME_API_KEY。',
          });
          return;
        }
        if (!verifyBearerToken(req.headers.authorization, apiKey)) {
          sendJson(res, 401, { ok: false, error: '未授权：请提供有效的 Authorization: Bearer <TARGETED_RESUME_API_KEY>。' });
          return;
        }
      }

      if (req.method === 'GET' && pathname === '/mcp') {
        // This stateless transport sends responses over POST.
        res.writeHead(405, { Allow: 'POST, OPTIONS', 'Access-Control-Allow-Origin': '*' }).end();
        return;
      }

      if (req.method === 'POST' && pathname === '/mcp') {
        const payload = await readRequestBody(req);
        if (Array.isArray(payload)) {
          const responses = (
            await Promise.all(payload.map((item) => handleJsonRpcMessage(item, ops, req.headers.host, { transport: 'http', auditLog })))
          ).filter(Boolean);
          sendJson(res, 200, responses);
        } else {
          const rpcRes = await handleJsonRpcMessage(payload, ops, req.headers.host, { transport: 'http', auditLog });
          if (!rpcRes) {
            res.writeHead(202, { 'Access-Control-Allow-Origin': '*' }).end();
          } else {
            sendJson(res, 200, rpcRes);
          }
        }
        return;
      }

      if (req.method === 'GET' && pathname === '/api/v1/status') {
        const result = await ops.statusOp();
        await auditLog({ transport: 'http', httpMethod: 'GET', pathname, statusCode: 200, ok: true });
        sendJson(res, 200, result);
        return;
      }
      if (req.method === 'GET' && pathname === '/api/v1/profile') {
        const result = await ops.getProfileOp();
        await auditLog({ transport: 'http', httpMethod: 'GET', pathname, statusCode: 200, ok: true });
        sendJson(res, 200, result);
        return;
      }
      if (req.method === 'PUT' && pathname === '/api/v1/profile') {
        const body = await readRequestBody(req);
        const result = await ops.putProfileOp({ profile: body.profile ?? body });
        await auditLog({ transport: 'http', httpMethod: 'PUT', pathname, statusCode: 200, ok: true });
        sendJson(res, 200, result);
        return;
      }
      if (req.method === 'POST' && pathname === '/api/v1/growth') {
        const body = await readRequestBody(req);
        const result = await ops.growthOp(body);
        await auditLog({
          transport: 'http',
          httpMethod: 'POST',
          pathname,
          action: body?.action,
          entryId: body?.id || result?.entry?.id,
          statusCode: 200,
          ok: result?.ok !== false,
          skipped: result?.skipped,
        });
        sendJson(res, 200, result);
        return;
      }
      if (req.method === 'POST' && pathname === '/api/v1/audit') {
        const body = await readRequestBody(req);
        const result = await ops.auditOp(body);
        await auditLog({ transport: 'http', httpMethod: 'POST', pathname, statusCode: 200, ok: result.ok });
        sendJson(res, 200, result);
        return;
      }
      if (req.method === 'POST' && pathname === '/api/v1/export') {
        const body = await readRequestBody(req);
        const result = await ops.exportOp(body, req.headers.host);
        const statusCode = result.ok ? 200 : 422;
        await auditLog({
          transport: 'http',
          httpMethod: 'POST',
          pathname,
          statusCode,
          ok: result.ok,
          errorCode: result.ok ? undefined : result.error,
        });
        sendJson(res, statusCode, result);
        return;
      }

      sendJson(res, 404, { ok: false, error: `未知路由：${req.method} ${pathname}` });
    } catch (error) {
      sendJson(res, 400, { ok: false, error: error.message });
    }
  });

  await new Promise((resolveListen, rejectListen) => {
    server.once('error', rejectListen);
    server.listen(port, host, () => {
      server.off('error', rejectListen);
      resolveListen();
    });
  });

  const addr = server.address();
  boundPort = typeof addr === 'object' && addr ? addr.port : port;
  const resolvedBaseUrl = getBaseUrl(`${isLoopbackHost(host) ? '127.0.0.1' : host}:${boundPort}`);

  const close = () =>
    new Promise((resolveClose) => {
      server.close(() => resolveClose());
    });

  return { server, port: boundPort, host, workspace, baseUrl: resolvedBaseUrl, close };
}

export async function runStdioMcpServer({
  workspace: explicitWorkspace,
  auditLogPath = process.env.TARGETED_RESUME_AUDIT_LOG || '',
} = {}) {
  const workspace = await resolveWorkspaceRoot({ workspace: explicitWorkspace });
  const inboxPath = join(workspace, 'private', 'growth-inbox.json');
  await initGrowthInbox({ inboxPath });
  const ops = createWorkspaceOperations({ workspace, signingSecret: randomUUID(), getBaseUrl: () => null });
  const auditLog = createAuditLogger(auditLogPath);

  const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
  for await (const line of rl) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }) + '\n');
      continue;
    }
    const response = await handleJsonRpcMessage(parsed, ops, null, { transport: 'stdio', auditLog });
    if (response) {
      process.stdout.write(JSON.stringify(response) + '\n');
    }
  }
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  try {
    const { values } = parseArgs({
      options: {
        stdio: { type: 'boolean', default: false },
        host: { type: 'string' },
        port: { type: 'string' },
        workspace: { type: 'string' },
        'api-key': { type: 'string' },
        'public-url': { type: 'string' },
        'audit-log': { type: 'string' },
        'allow-local-no-auth': { type: 'boolean', default: false },
        help: { type: 'boolean', short: 'h' },
      },
    });

    if (values.help) {
      console.log([
        'node scripts/agent-server.mjs --stdio [--workspace <目录>] [--audit-log <脱敏JSONL路径>]',
        'node scripts/agent-server.mjs [--host 0.0.0.0] [--port 4180] [--api-key <密钥>] [--public-url <外部URL>] [--audit-log <脱敏JSONL路径>] [--allow-local-no-auth]',
      ].join('\n'));
      process.exit(0);
    }

    if (values.stdio) {
      await runStdioMcpServer({
        workspace: values.workspace,
        auditLogPath: values['audit-log'] || process.env.TARGETED_RESUME_AUDIT_LOG || '',
      });
    } else {
      const started = await startAgentServer({
        host: values.host || process.env.HOST || '127.0.0.1',
        port: values.port !== undefined ? Number(values.port) : Number(process.env.PORT ?? 4180),
        workspace: values.workspace,
        apiKey: values['api-key'] || process.env.TARGETED_RESUME_API_KEY || '',
        publicUrl: values['public-url'] || process.env.TARGETED_RESUME_PUBLIC_URL || '',
        auditLogPath: values['audit-log'] || process.env.TARGETED_RESUME_AUDIT_LOG || '',
        allowLocalNoAuth: values['allow-local-no-auth'],
      });
      console.log(`Targeted Resume 常驻服务已启动  ${started.baseUrl}`);
      console.log(`  OpenAPI 3.1   ${started.baseUrl}/openapi.json`);
      console.log(`  MCP Endpoint  POST ${started.baseUrl}/mcp`);
      console.log(`  Skill 契约    ${started.baseUrl}/.well-known/agent-skill.md`);
      const shutdown = async () => {
        await started.close();
        process.exit(0);
      };
      process.on('SIGINT', shutdown);
      process.on('SIGTERM', shutdown);
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
