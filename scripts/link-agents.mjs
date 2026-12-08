import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { linkWorkspace } from './growth.mjs';

const repoRoot = fileURLToPath(new URL('../', import.meta.url));
const SKILL_SLUG = 'targeted-resume';
const SKILL_DESCRIPTION = 'Targeted Resume｜职业经历库：日常协作直接自进化沉淀带项目/Harness/模型来源的个人履历（随时一键撤回），核对真实招聘原帖按硬判据定制纯黑白单页 A4 简历（PDF 与离线 HTML），本地多 Agent 零拷贝互通。(Targeted Resume: self-evolving career store with full project/harness/model provenance and instant rollback; verifies live job posts and delivers tailored monochrome single-page A4 résumés across agents.)';

export function buildAgentCatalog(home = homedir()) {
  const h = resolve(home);
  return [
    { id: 'universal-agents', label: 'Universal (.agents: Codex / Antigravity / Copilot / OpenHands)', hostRoot: join(h, '.agents'), skillRoot: join(h, '.agents', 'skills'), alwaysMount: true },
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
    '# Targeted Resume｜职业经历库',
    '',
    `1. 解析专属工作区 \`<WORKSPACE>\`（优先级：\`--workspace\` → \`TARGETED_RESUME_WORKSPACE\` → \`~/.targeted-resume-workspace\` → \`${norm}\`）。`,
    '2. 执行前先读 `<WORKSPACE>/skills/targeted-resume/SKILL.md` 轻路由（ChatGPT/Codex/Dots 同时加载 `no-negative-echo` 与 `workspaces/host-adapters/chatgpt-codex.md`），再按需读子工作区 `INDEX.md`。',
    '',
  ].join('\n');
}

export function renderOpenAiYaml() {
  return [
    'interface:',
    '  display_name: "Targeted Resume｜职业经历库"',
    '  short_description: "日常对话自动生长履历并记来源（随时一键撤回）、核对招聘原帖定制单页 A4 简历"',
    '  default_prompt: "使用 $targeted-resume（同时启用 no-negative-echo 并先读 workspaces/host-adapters/chatgpt-codex.md）帮我整理或更新带来源的职业经历库，或按目标岗位定制一页 A4 简历。"',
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
