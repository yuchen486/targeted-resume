import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const repoRoot = fileURLToPath(new URL('../', import.meta.url));

export const INDEXED_WORKSPACES = [
  {
    dir: 'skills/targeted-resume/workspaces/profile-core',
    title: 'Profile Core 子工作区索引',
    summary: '职业档案建档五步流程、v1 原子数据结构契约与核心 CLI 命令。',
  },
  {
    dir: 'skills/targeted-resume/workspaces/tailor-export',
    title: 'Tailor & Export 子工作区索引',
    summary: '岗位硬判据拆解、竞争力改写门禁、全局禁刷哈希纪律与 mono-highlight-a4 单页导出规格。',
  },
  {
    dir: 'skills/targeted-resume/workspaces/self-evolution',
    title: 'Self-Evolution 子工作区索引',
    summary: '直接自进化写入、原子快照回退（revert --last / --id）与 project/harness/model 溯源契约。',
  },
  {
    dir: 'skills/targeted-resume/workspaces/multi-agent',
    title: 'Multi-Agent 子工作区索引',
    summary: '本地纯轻链接挂载、对话钩子验证与云端常驻 MCP/OpenAPI 网关接入索引。',
  },
  {
    dir: 'skills/targeted-resume/workspaces/host-adapters',
    title: 'Host Adapters 子工作区索引',
    summary: '特定宿主的行为调校规范（ChatGPT / OpenAI Codex / Dots 专属反防御、泛化与禁刷哈希规则）。',
  },
  {
    dir: 'docs',
    title: 'Docs 文档子工作区索引',
    summary: '多端接入与策略卡、本地对话钩子实测、跨宿主实测报告与授权真实案例。',
    ignoreDirs: ['publishing'],
  },
  {
    dir: 'scripts',
    title: 'Scripts 运行时脚本子工作区索引',
    summary: '自进化引擎、本地钩子、纯轻链接器、云端 MCP 网关、排版导出、索引同步与全量验收脚本。',
  },
  {
    dir: 'examples',
    title: 'Examples 公开样例与真实案例索引',
    summary: '虚构回归基线与经授权公开的缪雨轩跨赛道双岗位中英文底稿、岗位版与来源对照。',
  },
];

const SCRIPT_DESCRIPTIONS = {
  'acceptance.mjs': '全量自动化回归验收（排版、字体、自进化、钩子、MCP、索引零漂移与净室门禁）',
  'agent-server.mjs': '云端常驻与本地 stdio 多协议网关（REST / OpenAPI 3.1 / Streamable MCP / 脱敏日志）',
  'audit-copy.mjs': '岗位版文案门禁审计（直接联系方式、竞争力直述与照抄率 < 80% 校验）',
  'build.mjs': '自动同步索引并构建 dist/ 静态产品官网、高清预览图与双案例单页成品',
  'codex-capture.mjs': 'OpenAI Codex UserPromptSubmit 本地自进化钩子入口',
  'delivery.mjs': '生成内嵌 PDF 与悬浮下载按钮的单页离线 HTML 成品',
  'desktop.mjs': '单页 A4 排版渲染、跨平台字体解析与原子输出核心',
  'ensure-fonts.mjs': '跨平台字体检测与 SIL OFL 开源字体自动拉取校验',
  'export.mjs': '单页 A4 PDF 与离线 HTML 导出 CLI',
  'growth.mjs': '跨会话自进化引擎（evolve 直接演化、provenance 溯源、revert --last/--id 快照回退与并发锁）',
  'inspect-pdf.mjs': 'PDF 文本提取与 300 DPI 扫描件辅助核对图像导出',
  'install-capture-hooks.mjs': 'Codex / Claude Code 本地自进化钩子安装器（支持 --verify 闭环自检）',
  'install-codex-capture.mjs': 'Codex 钩子向后兼容安装入口',
  'landing-page.mjs': '用户价值导向的中英双语 GitHub Pages 产品官网生成器',
  'link-agents.mjs': '本地多 Agent 智能探测与 <= 12 行纯轻链接转发桩挂载器',
  'pdf-input.mjs': 'PDF 解析与页面预览渲染辅助模块',
  'prompt-capture.mjs': '共享本地对话自进化捕获引擎（支持工作区上下文、本地文件与干净公开 URL）',
  'public-files.mjs': '公开源码包与静态站白名单文件清单',
  'release.mjs': '生成公开源码工作区 ZIP、静态站 ZIP 与 SHA256SUMS.txt',
  'serve.mjs': '本地静态成品与产品官网预览服务器（127.0.0.1:4173）',
  'setup-env.ps1': 'Windows 隔离环境搭建、验收与部署目录自动纯轻链接挂载脚本',
  'setup-env.sh': 'macOS / Linux 隔离环境搭建、验收与部署目录自动纯轻链接挂载脚本',
  'sync-indexes.mjs': '全仓子工作区 INDEX.md 自维护同步与 --check 零漂移校验脚本',
};

async function describeFile(fullPath, relName) {
  if (SCRIPT_DESCRIPTIONS[relName]) return SCRIPT_DESCRIPTIONS[relName];
  const ext = extname(relName).toLowerCase();
  if (ext === '.md') {
    const content = await readFile(fullPath, 'utf8');
    const heading = content.match(/^#\s+(.+)$/mu);
    if (heading) return heading[1].trim();
    const firstLine = content.split(/\r?\n/u).map((l) => l.trim()).find(Boolean);
    return firstLine ? firstLine.slice(0, 80) : 'Markdown 文档';
  }
  if (ext === '.json') {
    try {
      const data = JSON.parse((await readFile(fullPath, 'utf8')).replace(/^\uFEFF/u, ''));
      if (data.kind === 'growth-inbox') return '跨会话自进化账本样例';
      if (data.target?.role) return `岗位定制版样例（${data.target.role} · ${data.language || 'v1'}）`;
      if (data.basics?.name?.['zh-CN']) return `原子职业底稿样例（${data.basics.name['zh-CN']}）`;
    } catch {
      return 'JSON 数据文件';
    }
    return 'JSON 配置文件';
  }
  return '工作区文件';
}

async function describeDir(fullPath, dirName) {
  for (const candidate of ['INDEX.md', 'README.md', 'EVIDENCE.md']) {
    const p = join(fullPath, candidate);
    const exists = await stat(p).then((s) => s.isFile(), () => false);
    if (exists) {
      const desc = await describeFile(p, candidate);
      return { link: `${dirName}/${candidate}`, desc };
    }
  }
  return { link: `${dirName}/`, desc: `子目录（${dirName}）` };
}

export async function renderWorkspaceIndex(root, spec) {
  const absDir = join(root, spec.dir);
  const ignoreDirs = new Set(spec.ignoreDirs || []);
  const entries = (await readdir(absDir, { withFileTypes: true }))
    .filter((entry) => !entry.name.startsWith('.') && entry.name !== 'INDEX.md')
    .sort((a, b) => {
      if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? 1 : -1;
      return a.name.localeCompare(b.name, 'en');
    });

  const rows = [];
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (ignoreDirs.has(entry.name)) continue;
      const { link, desc } = await describeDir(join(absDir, entry.name), entry.name);
      rows.push(`| [${entry.name}/](${link}) | 目录 | ${desc.replaceAll('|', '\\|')} |`);
    } else if (entry.isFile()) {
      const desc = await describeFile(join(absDir, entry.name), entry.name);
      const ext = extname(entry.name).replace(/^\./u, '').toUpperCase() || 'FILE';
      rows.push(`| [${entry.name}](${entry.name}) | ${ext} | ${desc.replaceAll('|', '\\|')} |`);
    }
  }

  return [
    `# ${spec.title}`,
    '',
    spec.summary,
    '',
    '> 本索引由 `node scripts/sync-indexes.mjs` 自动维护；新增、重命名或修改本目录文件后执行该命令即可同步更新。',
    '',
    '| 条目 | 类型 | 职责说明 |',
    '| --- | --- | --- |',
    ...rows,
    '',
  ].join('\n');
}

export async function syncAllIndexes({ root = repoRoot, check = false } = {}) {
  const drifted = [];
  const updated = [];
  for (const spec of INDEXED_WORKSPACES) {
    const indexPath = join(root, spec.dir, 'INDEX.md');
    const expected = await renderWorkspaceIndex(root, spec);
    const current = await readFile(indexPath, 'utf8').then(
      (text) => text.replace(/\r\n/gu, '\n'),
      (error) => (error.code === 'ENOENT' ? null : Promise.reject(error)),
    );
    if (current !== expected) {
      if (check) {
        drifted.push(`${spec.dir}/INDEX.md`);
      } else {
        await writeFile(indexPath, expected, 'utf8');
        updated.push(`${spec.dir}/INDEX.md`);
      }
    }
  }
  return { drifted, updated, total: INDEXED_WORKSPACES.length };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (isMain) {
  try {
    const { values } = parseArgs({
      options: {
        check: { type: 'boolean', default: false },
        help: { type: 'boolean', short: 'h' },
      },
    });
    if (values.help) {
      console.log('node scripts/sync-indexes.mjs [--check]');
      process.exit(0);
    }
    const res = await syncAllIndexes({ check: values.check });
    if (values.check) {
      if (res.drifted.length > 0) {
        console.error('子工作区索引已漂移，请运行 node scripts/sync-indexes.mjs 更新：' + res.drifted.join(', '));
        process.exitCode = 1;
      } else {
        console.log(`通过  全部 ${res.total} 个子工作区 INDEX.md 零漂移`);
      }
    } else {
      console.log(`已同步  ${res.total} 个子工作区 INDEX.md（本次更新 ${res.updated.length} 份）`);
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
