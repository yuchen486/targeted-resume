# 验收记录

2026-12-04，Windows。Node.js `v24.16.0`（工作区本地缓存 `.cache/npm`）。版式编号为 13「重点项目与成果」。项目版本 `v1.3.0`（Apache-2.0），AI 协作代理包含 OpenAI Codex 与 Antigravity / Google DeepMind。

| 检查模块 | 实测结果 |
| --- | --- |
| 反防御、联系方式与照抄率审计（`node scripts/audit-copy.mjs`） | 全部 8 份公开岗位版 JSON（4 份虚构样例 + 4 份缪雨轩双岗位真实样例）零告警通过：无自我拆台/免责套话/被动降级表述，底稿均含直接联系邮箱，岗位版均按目标视角重构；审计器准确拦截注入的防御句式、缺失直接联系方式底稿与 `>= 80%` 逐字照抄。 |
| 全仓文档净室审计（`repoDocsCleanRoomAudit`） | 扫描根级说明文档、多端互联指南及 `docs/cases/codex-math-tutor/` 全部归档文件，确认零过程自述块、零历史废弃特性反向回声、零防御性免责尾巴，同时完整保留 OpenAI Codex 署名。 |
| 跨会话经历维护与并发原子锁（`growthCliLifecycle` + `concurrentAtomicGrowthLock`） | 实测通过 `init`、`link-workspace`、`status`、`add`、`list`、`merge`、同 `detailId` 冲突保护、`pause`（暂停期间阻断自动 `add`）、`resume`、`reject`、`revert` 快照回滚，以及 8 路并发 `addGrowthEntry` 互斥锁零丢包测试。 |
| 本地多 Agent 智能挂载器（`multiAgentHarnessLinker`） | 在沙箱主目录验证 `link-agents.mjs` 智能探测已装宿主（WorkBuddy、Qoder、Codex、Claude Code 与通用 `.agents`）精准挂载轻链接、未安装宿主自动跳过、`--all` 全量挂载 9 类宿主、`--status` 一致性巡检及 `mcp-config.json` 生成。 |
| 云端常驻网关与在线 Agent 协议（`agentServerRestOpenApiAndMcp`） | 实测拉起 `agent-server.mjs`，验证 `/healthz` 存活探针、未带 Token `401` 拦截、`/openapi.json`（OpenAPI 3.1.0）、`/.well-known/agent-skill.md`（覆盖 Muse、小豆、Dots、WorkBuddy、Qoder）、`POST /mcp`（`initialize`、`tools/list`、`tools/call` 驱动单页导出）及免 Header 的 HMAC 短期签名 PDF 直链下载与篡改签名 `403` 拦截。 |
| Agent 检索入口与安装提示词同步（`agentEntrypointsAndPromptParity`） | 校验 `package.json` 与 `skills/targeted-resume/delivery.json` 版本一致（`1.3.0`）；10 个技能文件非空且登记入 `sourceFiles`；`llms.txt` 构建至 `dist/llms.txt`；`README.md` 与 `INSTALL_PROMPT.md` 中英双语安装提示词代码块逐字一致。 |
| 中英文虚构与双真实案例单页 A4 交付 | 4 份虚构样例与缪雨轩 4 份跨赛道中英文真实样张全部通过 A4 单页、阅读顺序、纯黑绘制（`#000000`）、字体子集嵌入及离线 HTML 内嵌 PDF 字节一致校验；郭雨辰案例完整保留从 161 个历史对话建档到兼职数学教师单页 A4 交付链。 |
| 条目精准覆写、密度与混合 PDF | 通过 `variant.sections[].entries[]` 有底稿支撑的 `title`/`subtitle`/`badge` 覆写、无指标重点置顶、自动重点选取、`standard`/`compact` 密度选档、`PDF_OVERFLOW` 超页诊断及文本/扫描混合 PDF 300 DPI 提取。 |
| 跨平台字体优先级与自愈兜底 | 中文按微软雅黑 → 宋体+黑体 → SIL OFL `NotoSansCJKsc-Regular/Bold` 自动回退，西文按 Times New Roman → `LiberationSerif-Regular/Bold` 回退，均通过单页纯黑子集嵌入验证；`ensure-fonts.mjs` 支持轻量解压环境自动核验与补齐开源字体。 |
| 静态构建与发布归档包 | `node scripts/build.mjs` 构建 `dist/`（29 个静态文件，含 `llms.txt`）；`node scripts/release.mjs` 生成 `v1.3.0` 源码工作区 ZIP（72 个文件，约 145 KB）与静态站 ZIP（29 个文件）及 `SHA256SUMS.txt`，逐字节解压核对通过，无 `private/` 或 `.env` 残留。 |

自动验收明细见 `out/acceptance/report.json`（**25 项**核心检查全部为 `true`）。

## 2026-12-07 Codex 自动收录验收

Windows 上使用 Codex CLI 0.174.0 验证受信任的 `UserPromptSubmit` 钩子。普通消息自动写出一条带来源的待核记录，计数为 0 → 1。撤销测试记录后恢复为 0，正式底稿校验通过。暂停、重复提交过滤和重复安装均通过回归。同日在本机 Codex 桌面新聊天提交普通工作消息，待核数从 0 增至 1，核对了会话、轮次、文件路径和自动条目 ID。正式底稿仍为 10 条，SHA-256 与基线一致。见 [问题、部署和验收步骤](docs/codex-automatic-capture.md)。

## 2026-12-08 豆包接入验收

| 验收项 | 结果 |
| --- | --- |
| 豆包网页实际入口 | 在 Edge 使用已登录账号核对。「插件 · 技能 · 伙伴」→「插件」→「添加」可进入，「新建自定义连接器」显示禁用。结果限于本次登录的网页界面。 |
| 对话反馈 | 两轮接入咨询给出了候选产品入口与填表建议。没有连接器配置提交或工具回执。 |
| 本机隔离实例 | 用虚构档案验证 Bearer 鉴权、`initialize`、`notifications/initialized`、`tools/list`、`career_status` 和 `growth_manage add`，并从测试收录箱读回带来源的待核条目。修复后，带鉴权的 `GET /mcp` 返回 `405`，预检允许 `MCP-Protocol-Version`，初始化通知的 `202` 响应也允许跨源读取。 |
| 豆包桌面端只读调用 | 通过。使用 HTTP 自定义连接器连接同机 `http://127.0.0.1:4181/mcp`，以测试 Bearer 密钥调用 `career_status`。用户提供的工具回执显示 `ok: true`、版本 `1.3.0`、待核 `0`。本机独立读回测试收录箱，确认待核、已合并、已拒绝均为 `0`，采集开启。 |
| 豆包桌面端写入与主动收录 | 待验收。使用隔离测试库，分别验证显式写入、日常消息触发自动收录；每项核对实际工具回执和收录箱中的待核条目。步骤见[接入指南](docs/multi-agent-connect.md#2-豆包网页豆包桌面端与开放平台)。 |

## 2026-12-08 Dots 接入验收

| 验收项 | 结果 |
| --- | --- |
| 自定义 MCP 接入 | 通过 Secure MCP Tunnel 关联隔离 stdio 上游；ChatGPT Dots 中能发现并选择 QA 插件。 |
| 只读工具调用 | 通过。career_status 回执为 ok=true、version=1.3.0、pending=0、profileExists=false、factCount=0。隧道 metrics 记录 1 次 HTTP 200 tools/call。 |
| 显式成果收录 | 通过。选中插件并明确要求 growth_manage add 后，测试条目写入 pending；工具回执与隔离收录箱读回一致。 |
| 普通消息默认触发 | 未触发。未选插件和手动选插件两组普通消息均未调用工具。 |
| 当前会话规则后触发 | 通过。当前 Dot 会话先收到一条明确策略后，普通成果消息触发 add，新增一条带来源的 pending 记录；未完成计划被跳过。 |
| 新 Dot 对话的持久策略 | 待验收。尚未保存长期指令，也未在新对话复测。 |

详细问题、工具回执、 metrics 计数、根因假设和修复验收条件见 [跨 Agent 实测报告](docs/field-testing/agent-integration-field-report-2026-12-08.md#3-chatgpt-dots)。

## 2026-12-08 分支集成回归

Windows，Node.js `v24.21.0`。`node scripts/ensure-fonts.mjs` 通过，中文使用 Microsoft YaHei，西文使用 Times New Roman。`node scripts/audit-copy.mjs` 的 8 份虚构与真实岗位版均零告警。`node scripts/acceptance.mjs` 的 27 项核心检查全部为 `true`，包括 Codex 对话钩子过滤、暂停、去重、重复安装、保留既有钩子、开发目录安装拦截、工作区注册边界及 MCP HTTP/CORS 回归。`node scripts/build.mjs` 成功生成 29 个静态文件。详细单项结果写入本机忽略目录 `out/acceptance/report.json`。

## 2026-12-08 v1.3.1 套件系统性调理与发布验收

Windows，Node.js `v24.16.0`。合并 `origin/docs/field-integration-findings` 至 `main` 后完成以下回归：

- `node scripts/ensure-fonts.mjs`：通过（中文 Microsoft YaHei，西文 Times New Roman）。
- `node scripts/audit-copy.mjs`：8 份虚构与真实岗位版均零告警通过。
- `node scripts/acceptance.mjs`：**29 项**核心检查全部为 `true`，新增覆盖：
  - 宿主纯轻链接 `SKILL.md` `<= 14` 行且路由至 `<WORKSPACE>/skills/targeted-resume/SKILL.md`；
  - `setup-env.ps1` / `setup-env.sh` 具备 `.targeted-resume-development` 开发标记自动跳过与 `--skip-link` 参数，同时保留普通部署目录一键挂载；
  - `growth.mjs` 本地日历日期 `formatLocalDate()`；
  - `prompt-capture.mjs` + `install-capture-hooks.mjs`（Codex 与可选 Claude Code 钩子安装幂等、保留既有配置、开发目录拦截、本机存在文件与公开 `https://` 链接证据识别、私有聊天/内网/带密钥参数链接拦截）；
  - `agent-server.mjs` 的 MCP `initialize.instructions`、`prompts/list` & `prompts/get`（`career-capture-policy`）、`growth_manage` 幂等与暂停安全（`ifAbsent`、`skipIfPaused`），以及 `--audit-log` 脱敏 JSONL 校验（确认零 API 密钥、零履历正文泄露）。
- `node scripts/build.mjs` & `node scripts/release.mjs`：构建 29 个静态文件；生成 `targeted-resume-workspace-v1.3.1.zip`（78 个文件，约 190 KB，无 `private/` 与原始测试日志残留）与 `targeted-resume-static-v1.3.1.zip`（29 个文件）及 `SHA256SUMS.txt`。

## 2026-12-08 v1.3.2 命名统一、视觉重构、语义版式与净室门禁验收

Windows，Node.js `v24.16.0`。在 `develop` 完成以下改动与回归：

- 统一全仓对外与技能展示名为 `Targeted Resume｜职业经历库`（技术标识保持 `targeted-resume`）；
- `src/release-styles.mjs` 与 `scripts/desktop.mjs` 将内部默认版式标识改为语义名 `mono-highlight-a4`，公开文档、技能总索引、`llms.txt` 与安装提示词全面清除「13 号」「Style 13」「小豆」及内部纠偏术语；
- 重构 `README.md` 顶部徽章、锚点快链与案例/AI 入口/CLI/目录对齐表格，并与 `INSTALL_PROMPT.md` 保持中英双语逐字同步；
- `node scripts/ensure-fonts.mjs`、`node scripts/audit-copy.mjs`（8 份样例零告警）、`node scripts/acceptance.mjs`（29 项核心检查 + 活跃公开文档旧术语防回流门禁与统一命名校验全通）、`node scripts/build.mjs`（29 个静态文件）与 `node scripts/release.mjs`（`v1.3.2` 源码与静态归档及 `SHA256SUMS.txt`）全部通过。

## 2026-12-08 v1.3.3 标杆产品官网、README 徽章净化与维护者补齐验收

Windows，Node.js `v24.16.0`。

- 在 `README.md` 去除不稳定第三方 `img.shields.io` 徽章（仅保留 GitHub 原生 CI 徽章与直链导航），正式补齐共同维护者 `Monica-423（何亦婷）`；
- 新增 `scripts/landing-page.mjs` 并接入 `scripts/build.mjs`，将 GitHub Pages 首页升级为中英双语切换、交互式四段技术链动画、真实高清双岗 A4 对比预览（带点击放大灯箱）与同步自 `INSTALL_PROMPT.md` 的一键复制安装台，原虚构基线样例迁至 `sample-resume.html`；
- `node scripts/ensure-fonts.mjs`、`node scripts/audit-copy.mjs`、`node scripts/acceptance.mjs`（含产品页、共同维护者与零 `img.shields.io` 校验）、`node scripts/build.mjs`（35 个静态文件，含 5 张高清预览图与 `sample-resume.html`）与 `node scripts/release.mjs`（`v1.3.3` 归档）全部通过，并完成本地浏览器渲染、双语切换、灯箱与交互实检。

## 2026-12-08 v2.0.0 直接自进化、来源追踪、子工作区自动索引与用户价值官网大版本验收

Windows，Node.js `v24.16.0`。

- **直接自进化 + 结构化来源 + 一键回退**：`scripts/growth.mjs` 新增 `evolve`（直接原子进化写入 `private/profile.json` 并在 `private/growth-inbox.json` 留存 `previousSnapshot` 与完整 `provenance`：`project`、`harness` 全称、`model` 全称、`capturedAt`、`source`）与 `revert --last`；`scripts/prompt-capture.mjs` 扩展至真实项目工作区上下文即可触发捕获；`scripts/install-capture-hooks.mjs` 新增 `--verify` 端到端隔离沙箱演练；`scripts/agent-server.mjs` 全面接入 MCP `evolve` / `revert(last: true)` 与来源字段。
- **轻主干 + 五大子工作区 + 自动维护索引**：主 `skills/targeted-resume/SKILL.md` 精简为 23 行路由，重型规则拆入五大子工作区，旧版 `references/{zh-CN,en}/*.md` 保留兼容转发桩；新增 `scripts/sync-indexes.mjs` 自动同步 8 份 `INDEX.md` 并接入 `build.mjs`、`acceptance.mjs` 与 GitHub Actions CI `--check` 零漂移门禁。
- **ChatGPT / OpenAI Codex / Dots 专属反防御调校**：新增 `skills/targeted-resume/workspaces/host-adapters/chatgpt-codex.md`，强制联动 `no-negative-echo`、主动语义泛化，并全局禁止日常读写后反复计算 SHA-256 文件哈希。
- **用户价值导向产品官网**：重写 `scripts/landing-page.mjs`，全面去除内部工程自述与检查计数噪音，以用户价值、四步自然对话体验台、双赛道真实 A4 预览灯箱、跨 AI 助手互通与 30 秒一键安装台为核心呈现。
- **全量回归与真机浏览器巡检**：通过 `node scripts/sync-indexes.mjs --check`、`node scripts/ensure-fonts.mjs`、`node scripts/audit-copy.mjs`、`node scripts/acceptance.mjs`（33 项核心检查全通）、`node scripts/build.mjs`（35 个静态文件）、`node scripts/release.mjs`（`v2.0.0` 源码/静态 ZIP 与 `SHA256SUMS.txt`）及本地浏览器视觉巡检。

## 2026-12-08 v2.0.1 多容器查询与窄屏手机深度适配验收

Windows，Node.js `v24.16.0`。

- **产品官网多容器与窄屏手机适配（`scripts/landing-page.mjs`）**：
  - 引入 `viewport-fit=cover`、`overflow-x: clip` 安全区适配，并对主容器及四大核心交互模块（`value-grid`、`exp-shell`、`case-card`、`story-card`、`baseline-card`、`install-shell`）全面启用 CSS `@container` 容器查询；
  - 窄屏顶部导航自动精简为单行防挤压顶栏（隐藏副标与 GitHub 文字保留图标），下方提供可横向轻滑动的快捷锚点导航条；
  - 四步体验台在窄容器内切换为横向可滑短胶囊 Tab（`01 建档` / `02 自进化` / `03 核对岗位` / `04 出 A4`），并在暗色对话卡片顶部保留完整步骤标题；
  - 安装台一键复制增加全宽触控按钮与 `textarea + execCommand('copy')` 移动端 WebView 兜底，灯箱升级 `dvh` 与安全区防遮挡。
- **离线 A4 预览页移动端适配（`scripts/delivery.mjs`）**：启用 `viewport-fit=cover`、`100dvh` 与窄屏底部全宽安全区下载栏，确保单页 A4 在手机浏览器中整页缩放不裁切。
- **自动化回归与四档视口真机巡检**：通过 `sync-indexes --check`、`ensure-fonts`、`audit-copy`、`acceptance`、`build`、`release` 及 `360×780`、`390×844`、`768×1024`、`1440×900` 四档视口零横向溢出真机巡检。
