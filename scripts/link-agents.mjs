import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { linkWorkspace } from './growth.mjs';

const repoRoot = fileURLToPath(new URL('../', import.meta.url));
const SKILL_SLUG = 'targeted-resume';
const SKILL_DESCRIPTION = '构建与持续维护可溯源的个人职业经历库：从历史对话、工作区项目或旧简历建档，检索核对真实招聘原帖，按岗位硬判据生成 13 号纯黑白单页 A4 简历（PDF 与离线 HTML），并跨会话收录新成果。(Build and maintain a verified career fact store from conversation history, workspaces, or existing materials; verify live job listings, tailor single-page A4 résumés in PDF and offline HTML, and capture milestones across sessions.)';

export function buildAgentCatalog(home = homedir()) {
  const h = resolve(home);
  return [
    { id: 'universal-agents', label: 'Universal (.agents: Antigravity / Copilot / OpenHands)', hostRoot: join(h, '.agents'), skillRoot: join(h, '.agents', 'skills'), alwaysMount: true },
    { id: 'codex', label: 'OpenAI Codex', hostRoot: join(h, '.codex'), skillRoot: join(h, '.codex', 'skills'), alwaysMount: false },
    { id: 'claude-code', label: 'Claude Code', hostRoot: join(h, '.claude'), skillRoot: join(h, '.claude', 'skills'), alwaysMount: false },
    { id: 'workbuddy', label: 'Tencent WorkBuddy', hostRoot: join(h, '.workbuddy'), skillRoot: join(h, '.workbuddy', 'skills'), alwaysMount: false },
    { id: 'qoder', label: 'Alibaba Qoder / QoderWork', hostRoot: join(h, '.qoder'), skillRoot: join(h, '.qoder', 'skills'), alwaysMount: false },
    { id: 'qwen-code', label: 'Qwen Code', hostRoot: join(h, '.qwen'), skillRoot: join(h, '.qwen', 'skills'), alwaysMount: false },
    { id: 'cursor', label: 'Cursor', hostRoot: join(h, '.cursor'), skillRoot: join(h, '.cursor', 'skills'), alwaysMount: false },
    { id: 'windsurf', label: 'Windsurf', hostRoot: join(h, '.windsurf'), skillRoot: join(h, '.windsurf', 'skills'), alwaysMount: false },
    { id: 'trae', label: 'Trae', hostRoot: join(h, '.trae'), skillRoot: join(h, '.trae', 'skills'), alwaysMount: false },
  ];
}

export function renderForwardingSkill(workspaceRoot) {
  const norm = resolve(workspaceRoot).replace(/\\/gu, '/');
  return [
    '---',
    `name: ${SKILL_SLUG}`,
    `description: ${JSON.stringify(SKILL_DESCRIPTION)}`,
    'license: Apache-2.0',
    '---',
    '',
    '# 职业经历库与岗位定制一页简历 / Targeted Résumé',
    '',
    `1. 解析专属工作区 \`<WORKSPACE>\`（优先级：\`--workspace\` → \`TARGETED_RESUME_WORKSPACE\` → \`~/.targeted-resume-workspace\` → \`${norm}\`）。`,
    '2. 执行前先读取 `<WORKSPACE>/AGENTS.md` 与 `<WORKSPACE>/skills/targeted-resume/SKILL.md`，按语言加载 `<WORKSPACE>/skills/targeted-resume/references/{zh-CN,en}/` 下的 `positioning.md`、`workflow.md`、`schema.md` 与 `growth.md`，并启用 `no-negative-echo`。',
    '3. 所有经历维护、反防御审计与单页 A4 导出均读写同一工作区 `<WORKSPACE>/private/`（调用 `node <WORKSPACE>/scripts/growth.mjs`、`audit-copy.mjs`、`export.mjs`、`inspect-pdf.mjs`），实现本机多 Agent 资产实时互通。',
    '',
  ].join('\n');
}

export function renderOpenAiYaml() {
  return [
    'interface:',
    '  display_name: "Targeted Resume · 职业经历库"',
    '  short_description: "从对话与项目建档、核对岗位原帖定制单页 A4 简历，并跨会话收录成果"',
    '  default_prompt: "使用 $targeted-resume 根据已有的对话和项目帮我建立有来源的职业档案，或按目标岗位定制一页 A4 简历。"',
    '',
    'policy:',
    '  allow_implicit_invocation: true',
    '',
  ].join('\n');
}

export function buildStdioMcpConfig(workspaceRoot, nodeExec = process.execPath) {
  const ws = resolve(workspaceRoot);
  return {
    mcpServers: {
      'targeted-resume': {
        command: nodeExec,
        args: [join(ws, 'scripts', 'agent-server.mjs'), '--stdio'],
        env: {
          TARGETED_RESUME_WORKSPACE: ws,
        },
      },
    },
  };
}

async function dirExists(path) {
  try {
    return (await stat(path)).isDirectory();
  } catch {
    return false;
  }
}

export async function detectAndMountAgents({
  home = homedir(),
  workspace = repoRoot,
  pointerFile,
  mountAll = false,
  writeMcpFile = true,
} = {}) {
  const ws = resolve(workspace);
  const pointer = await linkWorkspace({ workspace: ws, pointerFile });
  const catalog = buildAgentCatalog(home);
  const skillMarkdown = renderForwardingSkill(ws);
  const openAiYaml = renderOpenAiYaml();
  const mounted = [];
  const skipped = [];

  for (const item of catalog) {
    const shouldMount = item.alwaysMount || mountAll || await dirExists(item.hostRoot);
    if (!shouldMount) {
      skipped.push({ id: item.id, label: item.label, hostRoot: item.hostRoot });
      continue;
    }
    const targetDir = join(item.skillRoot, SKILL_SLUG);
    await mkdir(join(targetDir, 'agents'), { recursive: true });
    const existing = await readdir(targetDir, { withFileTypes: true });
    for (const entry of existing) {
      if (entry.name !== 'SKILL.md' && entry.name !== 'agents') {
        await rm(join(targetDir, entry.name), { recursive: true, force: true });
      }
    }
    const skillFile = join(targetDir, 'SKILL.md');
    const yamlFile = join(targetDir, 'agents', 'openai.yaml');
    await writeFile(skillFile, skillMarkdown, 'utf8');
    await writeFile(yamlFile, openAiYaml, 'utf8');
    mounted.push({ id: item.id, label: item.label, skillFile, yamlFile });
  }

  const mcpConfig = buildStdioMcpConfig(ws);
  let mcpConfigPath;
  if (writeMcpFile) {
    mcpConfigPath = join(ws, 'private', 'mcp-config.json');
    await mkdir(dirname(mcpConfigPath), { recursive: true });
    await writeFile(mcpConfigPath, JSON.stringify(mcpConfig, null, 2) + '\n', 'utf8');
  }

  return { workspace: ws, pointerFile: pointer.pointerFile, mounted, skipped, mcpConfigPath, mcpConfig };
}

export async function inspectMountedAgents({ home = homedir(), workspace = repoRoot } = {}) {
  const ws = resolve(workspace);
  const expectedSkill = renderForwardingSkill(ws).replace(/\r\n/gu, '\n');
  const catalog = buildAgentCatalog(home);
  const status = [];
  for (const item of catalog) {
    const skillFile = join(item.skillRoot, SKILL_SLUG, 'SKILL.md');
    const hostPresent = await dirExists(item.hostRoot);
    try {
      const content = (await readFile(skillFile, 'utf8')).replace(/\r\n/gu, '\n');
      status.push({
        id: item.id,
        label: item.label,
        hostPresent,
        mounted: true,
        aligned: content === expectedSkill,
        skillFile,
      });
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      status.push({
        id: item.id,
        label: item.label,
        hostPresent,
        mounted: false,
        aligned: false,
        skillFile,
      });
    }
  }
  return status;
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  try {
    const { values } = parseArgs({
      options: {
        home: { type: 'string' },
        workspace: { type: 'string' },
        pointer: { type: 'string' },
        all: { type: 'boolean', default: false },
        status: { type: 'boolean', default: false },
        'print-mcp': { type: 'boolean', default: false },
        help: { type: 'boolean', short: 'h' },
      },
    });
    if (values.help) {
      console.log([
        'node scripts/link-agents.mjs [--all] [--workspace <目录>] [--home <主目录>]',
        'node scripts/link-agents.mjs --status',
        'node scripts/link-agents.mjs --print-mcp',
      ].join('\n'));
      process.exit(0);
    }
    const workspace = values.workspace || repoRoot;
    if (values['print-mcp']) {
      console.log(JSON.stringify(buildStdioMcpConfig(workspace), null, 2));
    } else if (values.status) {
      const list = await inspectMountedAgents({ home: values.home, workspace });
      console.log(JSON.stringify(list, null, 2));
    } else {
      const res = await detectAndMountAgents({
        home: values.home,
        workspace,
        pointerFile: values.pointer,
        mountAll: values.all,
      });
      console.log(`工作区锚点  ${res.pointerFile} -> ${res.workspace}`);
      for (const item of res.mounted) {
        console.log(`已互联挂载  [${item.id}] ${item.skillFile}`);
      }
      if (res.mcpConfigPath) {
        console.log(`本地 MCP 配置片段已生成  ${res.mcpConfigPath}`);
      }
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
