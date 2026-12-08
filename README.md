# 职业经历库｜从对话建档、按岗出简历、全生态 Agent 互联

在本地桌面或编程 Agent（**WorkBuddy、Qoder、Codex、Claude Code、Antigravity、Cursor** 等）以及云端常驻接入的在线 Agent（**Muse、小豆、Dots、Coze、Dify** 等）里，一句话就能开始：「根据已有的对话和项目，帮我建立一份有来源的职业档案。」

- **用已有记录启动建档。** Agent 从宿主经授权可访问的本地和云端对话、项目材料中提取并交叉核对职业事实。可以从一句短指令开始，也可以上传简历/扫描件或指定工作区聚焦某段经历，多源口径差异记入私有 `evidence.md`。
- **让真实岗位决定简历写什么。** 配置博查后，Agent 按公开岗位关键词检索，核对招聘原帖的截止日期、试讲/考核形式与资格要求，把录用硬判据映射到可核实经历，通过 `audit:copy` 反防御与照抄率门禁后导出 13 号纯黑白单页 A4 PDF 与离线预览页。[博查 Web Search 开放平台](https://open.bochaai.com/) · [博查技能页](https://clawhub.ai/Iuriak/bocha-web-search)
- **一次部署，本地多端互通、云端长周期存活。** 本地运行 `link-agents.mjs` 即可让本机多个 Agent 通过原子文件锁与 `stdio` MCP 共享同一份经历库；云端运行 `docker compose up -d`（`agent-server.mjs`）即可长期常驻，通过 Bearer REST、OpenAPI 3.1、Streamable MCP 与短期签名下载直链供具备对应连接器的在线智能体使用，日常新成果随时 `growth add/merge` 并支持暂停与快照回滚。[多端互联与云端部署指南](docs/multi-agent-connect.md)

## 真实案例与在线样张

- **从零对话建档到兼职数学教师简历（郭雨辰 · OpenAI Codex 实测）**：用两条短指令分别启动建档与岗位定制。首次建档从 161 个历史对话的可访问文本等材料中交叉核对出 **14 条经历、23 个事实要点**；岗位版核对合肥与南京教培招聘原帖的真实试讲要求，把 12 页《二次函数的图象与性质》微课和约 5 分 46 秒配音成品排在首位。[查看案例说明、完整对话截图与成品](docs/cases/codex-math-tutor/README.md)
- **同一底稿跨赛道双岗位中英文定制（缪雨轩）**：同一份 `profile.json` 按岗位硬判据重构出两类定位截然不同的单页 A4 简历（共 4 份中英文成品）：[前沿部署 / AI Agent · 中文页](https://yuchen486.github.io/targeted-resume/yuxuan-miao-zh-CN.html)（[PDF](https://yuchen486.github.io/targeted-resume/yuxuan-miao-zh-CN.pdf)） · [English](https://yuchen486.github.io/targeted-resume/yuxuan-miao-en.html)（[PDF](https://yuchen486.github.io/targeted-resume/yuxuan-miao-en.pdf)） ｜ [AI4S 科学计算仿真 · 中文页](https://yuchen486.github.io/targeted-resume/yuxuan-miao-ai4s-zh-CN.html)（[PDF](https://yuchen486.github.io/targeted-resume/yuxuan-miao-ai4s-zh-CN.pdf)） · [English](https://yuchen486.github.io/targeted-resume/yuxuan-miao-ai4s-en.html)（[PDF](https://yuchen486.github.io/targeted-resume/yuxuan-miao-ai4s-en.pdf)） · [案例来源对照](examples/yuxuan-miao/EVIDENCE.md) ｜ [默认虚构基线](https://yuchen486.github.io/targeted-resume/)

## AI-native 一键安装提示词（点击代码块右上角直接复制）

把下方代码块直接发给任意具备文件读写与终端执行能力的 Agent（WorkBuddy / Qoder / Codex / Claude Code / Cursor / Antigravity 等），单次粘贴即可启动独立工作区搭建、本机多 Agent 互联、字体自检与经历收录配置（独立副本见 [INSTALL_PROMPT.md](INSTALL_PROMPT.md)）：

```text
请为我安装并配置「职业经历库与岗位定制一页简历」技能套件（targeted-resume）。

【来源与独立工作区】克隆 https://github.com/yuchen486/targeted-resume （Apache-2.0），或解压我提供的源码工作区 ZIP，为我建立独立工作区目录（一人一工作区）。

【运行条款与默认授权】
1. 本地目录与联系方式：个人履历、联系方式与岗位交付件保存在工作区 private/ 目录（Git 忽略且不进入公开发布包）；检索公开岗位要求时仅发送公开公司、岗位、城市或业务关键词，并核对招聘原帖。导出简历时页首必须保留我提供的有效直接联系方式（至少包含邮箱），确保招聘方拿到 PDF 即可联系。
2. 跨会话经历收录：将有来源的已完成成果用 node scripts/growth.mjs add 记入工作区 private/growth-inbox.json，核实后再用 growth.mjs merge 合并进 private/profile.json。本地 Codex（已实测）与 Claude Code（可选）可安装对话钩子，根据消息和本机交付文件或公开链接自动生成待核条目；在线宿主（Muse/豆包/Dots 等）按 docs/multi-agent-connect.md 的策略卡或 MCP 内置提示词 career-capture-policy 启用收录。可随时说「停止收录」执行 growth.mjs pause、「恢复收录」执行 growth.mjs resume，或说「删掉那条 ×××」执行 growth.mjs revert --id <ID> 按快照回滚。
3. 隔离环境与跨平台字体自愈：优先使用 Conda（environment.yml，环境名 targeted-resume，CONDA_ENVS_PATH 指向 .conda/，npm_config_cache 指向 .cache/npm），无 Conda 时使用 Node.js 22.13+，不改动系统全局环境。按优先级嵌入原版或 SIL OFL 开源字体子集（中文：微软雅黑 -> 宋体+黑体 -> Noto Sans CJK SC；西文：Times New Roman -> Liberation Serif；缺失时由 ensure-fonts.mjs 自动拉取校验）。Windows PowerShell 或 conda run 下带参数命令直接调用 node scripts/<脚本>.mjs。

【安装步骤】
1. 阅读工作区内 AGENTS.md（或 CLAUDE.md）、PROJECT_BRIEF.md、README.md 及完整版技能总索引 skills/targeted-resume/SKILL.md，并按其目录路由加载对应中文分册与 docs/multi-agent-connect.md。
2. 若全局技能目录尚无 no-negative-echo，先从 https://github.com/yuxuan6426/no-negative-echo 拉取安装。
3. 在部署工作区内完成隔离环境搭建、依赖安装、字体自愈、全量验收与纯轻链接挂载（Windows 运行 powershell -ExecutionPolicy Bypass -File scripts/setup-env.ps1，macOS/Linux 运行 bash scripts/setup-env.sh；开发目录放置 .targeted-resume-development 或传 --skip-link 会自动跳过全局挂载，普通部署目录验收通过后自动运行 link-agents.mjs，Codex 共用 ~/.agents/skills/），随后运行 node scripts/build.mjs。
4. 在部署目录运行 node scripts/growth.mjs init 初始化 private/growth-inbox.json，并将已提供的简历或项目材料整理进 private/profile.json。使用 Codex 时运行 node scripts/install-capture-hooks.mjs --host codex（兼容 install-codex-capture.mjs）并在 /hooks 审阅信任；使用 Claude Code 可选 --host claude（或 --host all）后本机自验。若需对接 Muse、豆包、Dots 等在线 Agent，按 docs/multi-agent-connect.md 配置连接器与策略卡。
5. 完成后直接汇报：工作区路径、已自动互联的本机 Agent 列表、环境与字体方案、跨会话收录状态（growth.mjs status）及暂停/回滚口令。

【协作原则】以争取目标岗位或业务资格为导向：核对真实招聘原帖提炼 3–5 条硬判据，从已有事实重构高竞争力、无防御性弱化、非照抄底稿的 13 号纯黑白单页 A4 简历，导出前强制通过 audit-copy.mjs，并对缺口给出增分补料清单。
```

<details>
<summary><strong>English One-Click Install Prompt (Click to expand & copy)</strong></summary>

```text
Please install and configure the "targeted-resume" career fact store and role-targeted one-page résumé suite for me.

[Source & Dedicated Workspace] Clone https://github.com/yuchen486/targeted-resume (Apache-2.0) or unpack my workspace archive into a dedicated workspace folder (one workspace per user).

[Operating Terms & Default Consent]
1. Local Storage & Direct Contact: Keep my career facts, contact details, and generated applications in private/ (Git-ignored and excluded from release archives). Send only public company, role, city, or domain keywords when researching job openings, and verify live original job posts. Always keep my valid direct contact info (at least email) in exported résumé headers so recruiters can reach me immediately.
2. Cross-Session Career Growth: Record sourced, completed milestones in private/growth-inbox.json with node scripts/growth.mjs add, then merge verified items into private/profile.json. Local Codex (field-verified) and Claude Code (optional) can install a prompt capture hook that creates pending entries from qualifying messages with an existing local deliverable or clean public https:// URL. Online hosts (Muse, Doubao, Dots) use the policy cards in docs/multi-agent-connect.md or the MCP prompt career-capture-policy. I can say "stop capturing" (growth.mjs pause), "resume capturing" (growth.mjs resume), or "delete that item" (growth.mjs revert --id <ID>) anytime.
3. Isolated Environment & Font Auto-Healing: Prefer Conda inside the workspace (.conda/ and .cache/ via environment.yml); fall back to Node.js 22.13+ with workspace-local npm cache without touching global packages. Embed font subsets by priority (Chinese: Microsoft YaHei -> SimSun+SimHei -> SIL OFL Noto Sans CJK SC; Latin: Times New Roman -> Liberation Serif; auto-fetched via ensure-fonts.mjs when absent). Invoke node scripts/<name>.mjs directly when passing CLI flags on Windows PowerShell or conda run.

[Setup Steps]
1. Read AGENTS.md (or CLAUDE.md), PROJECT_BRIEF.md, README.md, and the full workspace skill hub skills/targeted-resume/SKILL.md, then load the required English references and docs/multi-agent-connect.md from its directory map.
2. Install no-negative-echo from https://github.com/yuxuan6426/no-negative-echo into your global skills directory if absent.
3. Run scripts/setup-env.ps1 (Windows) or scripts/setup-env.sh (macOS/Linux) to set up the isolated environment, verify fonts, run acceptance checks, and mount thin forwarding skill links plus private/mcp-config.json (automatically skipped if .targeted-resume-development or --skip-link is present; Codex shares ~/.agents/skills/), then run node scripts/build.mjs.
4. From the deployment workspace, run node scripts/growth.mjs init and organize any supplied résumé or project materials into private/profile.json. For Codex, run node scripts/install-capture-hooks.mjs --host codex (or install-codex-capture.mjs) and review/trust it in /hooks; for Claude Code, optionally run --host claude (or --host all) and verify locally. Configure online agents such as Muse, Doubao, and Dots per docs/multi-agent-connect.md.
5. Report the workspace path, connected local agents, environment/font selection, active growth status (growth.mjs status), and pause/rollback commands.

[Principle] Optimize for winning interviews and qualifications: verify live job listings to decode 3-5 hard hiring criteria, tailor multi-angle competitive bullets without copying raw profile prose or adding defensive disclaimers, pass audit-copy.mjs before export, and list high-leverage missing facts as an upgrade checklist.
```

</details>

---

## 首次使用、本地互联与云端常驻

1. **三类自然语言工作指令**
   - **首次建档**：「根据本项目和我们的历史对话，帮我建立一份有来源的个人职业档案。」（或附带旧简历、项目 README、DOCX、PDF、扫描件图片）
   - **找岗定制**：「使用 `$targeted-resume` 帮我在合肥或南京找一份教培机构的兼职数学教师（或附上目标 JD），核对招聘原帖要求后生成一页简历。」
   - **收录控制**：本地 Codex（已实测）与 Claude Code（可选）可安装[本地日常对话自动收录钩子](docs/codex-automatic-capture.md)，将附带本地文件或公开链接的已完成成果写入 `private/growth-inbox.json` 待核；在线宿主可按[多端互联指南](docs/multi-agent-connect.md)启用策略卡或 MCP `career-capture-policy` 提示词。随时可说「停止收录」「恢复收录」或「删掉那条 ×××」。
2. **本地多 Agent 一键互联（纯轻链接架构）**：部署目录运行 `scripts/setup-env.*` 验收通过后自动执行 `node scripts/link-agents.mjs`（开发目录放置 `.targeted-resume-development` 时自动跳过），向本机已装的 **WorkBuddy**（`~/.workbuddy/skills/`）、**Qoder**（`~/.qoder/skills/`）、**Qwen Code**（`~/.qwen/skills/`）、**Codex / Antigravity / Copilot**（`~/.agents/skills/`）、**Claude Code**（`~/.claude/skills/`）及 **Cursor / Windsurf / Trae** 写入 `<= 12` 行的纯轻链接转发桩，统一路由到工作区完整版 `skills/targeted-resume/SKILL.md`，并输出 `private/mcp-config.json`。
3. **云端常驻与在线连接器**：设置 `TARGETED_RESUME_API_KEY` 后运行 `docker compose up -d`（或 `node scripts/agent-server.mjs`，支持 `--audit-log` 脱敏调用日志），挂载 `./data/private` 持久化卷常驻运行，同时提供 `/openapi.json`（OpenAPI 3.1）、`POST /mcp`（Streamable HTTP MCP，含 `initialize.instructions` 与 `prompts`）、`/.well-known/agent-skill.md` 与短期 HMAC 签名成品下载直链。完整连接口令与 Dots/豆包策略卡见 [全生态 Agent 互联指南](docs/multi-agent-connect.md)。

## 面向 Agent 的检索与执行入口

| 入口文件 / 端点 | 用途与读取时机 |
| --- | --- |
| [`llms.txt`](llms.txt) / `GET /.well-known/agent-skill.md` | 仓库、静态站（[`/llms.txt`](https://yuchen486.github.io/targeted-resume/llms.txt)）及云端实例的机器可读总索引 |
| [`docs/multi-agent-connect.md`](docs/multi-agent-connect.md) | 本地 WorkBuddy / Qoder / IDE 互联及云端 Muse / 小豆 / Dots / OpenAPI / MCP 常驻配置 |
| [`AGENTS.md`](AGENTS.md) / [`CLAUDE.md`](CLAUDE.md) / [`.cursor/rules/`](.cursor/rules/targeted-resume.mdc) | 各类编程与桌面 Agent 进入工作区时自动加载的执行规则 |
| [`PROJECT_BRIEF.md`](PROJECT_BRIEF.md) | 架构接续摘要与核心不变量 |
| [`skills/targeted-resume/SKILL.md`](skills/targeted-resume/SKILL.md) | 全局技能主入口，配套 [`agents/openai.yaml`](skills/targeted-resume/agents/openai.yaml) 与 [`delivery.json`](skills/targeted-resume/delivery.json) |
| [`references/{zh-CN,en}/positioning.md`](skills/targeted-resume/references/zh-CN/positioning.md) | 硬判据拆解、唯一重点置顶、无数字五维硬证据法与反防御清理表 |
| [`references/{zh-CN,en}/workflow.md`](skills/targeted-resume/references/zh-CN/workflow.md) | 从对话/文档建档、核对招聘原帖到单页导出的五步标准流程 |
| [`references/{zh-CN,en}/schema.md`](skills/targeted-resume/references/zh-CN/schema.md) | `profile.json` / `variant.json` v1 字段规则、`audit:copy` 门禁阈值与 CLI / MCP 速查 |
| [`references/{zh-CN,en}/growth.md`](skills/targeted-resume/references/zh-CN/growth.md) | `~/.targeted-resume-workspace` 跨目录寻址、并发原子锁与 `growth` 生命周期协议 |

## 环境与 CLI 命令

```powershell
$env:CONDA_ENVS_PATH = Join-Path (Get-Location) '.conda'
$env:CONDA_PKGS_DIRS = Join-Path (Get-Location) '.cache/conda-pkgs'
$env:CONDA_REGISTER_ENVS = 'false'
$env:npm_config_cache = Join-Path (Get-Location) '.cache/npm'
powershell -ExecutionPolicy Bypass -File scripts/setup-env.ps1
```

macOS / Linux 直接运行 `bash scripts/setup-env.sh`；已有独立 Node.js 22.13+ 环境也可直接调用 `node scripts/<脚本>.mjs`（Windows PowerShell 或 `conda run` 传参时优先运行 `node scripts/<脚本>.mjs` 避免 `--` 被吞）。字体按平台优先级自动嵌入子集：中文优先微软雅黑（`msyh.ttc`、`msyhbd.ttc`），其次宋体+黑体（`simsun.ttc`、`simhei.ttf`），跨平台回退 SIL OFL `NotoSansCJKsc-Regular/Bold.otf`；西文优先 `times.ttf`/`timesbd.ttf`，跨平台回退 `LiberationSerif-Regular/Bold.ttf`（轻量源码包解压后由 `ensure-fonts.mjs` 按需自动补齐）。

- **本机多 Agent 互联挂载** `node scripts/link-agents.mjs [--all] [--status] [--print-mcp]`（或 `npm run link:agents`）：自动探测本机已装 Agent 挂载轻链接并生成 `private/mcp-config.json`。
- **云端常驻与 MCP 网关** `node scripts/agent-server.mjs [--stdio | --host 0.0.0.0 --port 4180]`（或 `npm run serve:agent` / `docker compose up -d`）：提供本地 `stdio` MCP 及云端 Bearer REST + OpenAPI 3.1 + Streamable MCP 服务。
- **跨会话经历维护 CLI** `node scripts/growth.mjs <init|link-workspace|status|add|list|merge|pause|resume|revert|reject>`：带跨进程文件锁维护 `private/growth-inbox.json` 与 `private/profile.json`。
- **反防御与改写审计** `node scripts/audit-copy.mjs [--profile <底稿> --variant <岗位版>]`：拦截自我拆台、免责套话、被动降级动词、缺失直接联系方式与高比例照抄底稿（`>= 80%`）。
- **单页导出与扫描核验** `node scripts/export.mjs --profile <底稿> --variant <岗位版> --out <输出.pdf>` 生成单页 A4 PDF 与离线 HTML；`node scripts/inspect-pdf.mjs --input <文件> [--scan]` 提取文本与 300 DPI 辅助核对图。
- **本地预览与发布打包** `npm run serve` 在 `http://127.0.0.1:4173/` 预览静态成品；`npm run package:release` 生成源码工作区 ZIP、静态站 ZIP 与 `SHA256SUMS.txt`。

## 工作区目录

| 位置 | 内容 |
| --- | --- |
| `private/profile.json` | 个人原子化事实底稿（Git 忽略），更新与扩充沿用稳定 `factId` / `detailId` |
| `private/growth-inbox.json` | 跨会话经历收录箱（含跨进程文件锁、`capturePaused` 开关与合并前快照） |
| `private/<目标>/<语言>/` 与 `private/exports/` | 本地岗位版、私有 `evidence.md` 及云端常驻网关生成的签名 PDF / HTML 产物 |
| `docs/multi-agent-connect.md` | 本地 WorkBuddy / Qoder 等互联及云端 Muse / 小豆 / Dots 常驻连接指南 |
| `docs/cases/codex-math-tutor/` | 经授权公开的郭雨辰真实案例：OpenAI Codex 从 161 个历史对话建档到兼职数学教师简历 |
| `examples/yuxuan-miao/` | 经授权公开的缪雨轩真实案例：同一底稿面向前沿部署 AI Agent 与 AI4S 科学计算的中英文双岗位样张 |
| `Dockerfile`、`docker-compose.yml` | 零新增依赖云端长生命周期常驻容器配置（挂载持久化卷与 `/healthz` 健康探针） |

[独立安装提示词](INSTALL_PROMPT.md) · [多端 Agent 互联指南](docs/multi-agent-connect.md) · [LLM 检索索引](llms.txt) · [郭雨辰对话建档案例](docs/cases/codex-math-tutor/README.md) · [缪雨轩跨赛道案例](examples/yuxuan-miao/EVIDENCE.md) · [v1 数据契约](skills/targeted-resume/references/zh-CN/schema.md) · [验收记录](VERIFICATION.md) · [Apache-2.0 许可](LICENSE) · [NOTICE](NOTICE) · [贡献指南](CONTRIBUTING.md) · [第三方许可](THIRD_PARTY.md)

## 共同作者与维护者

- **[yuchen486（郭雨辰）](https://github.com/yuchen486)**：项目发起者与共同维护者，负责整体架构、13 号单页 A4 排版与字体回退引擎、AI-native 安装入口、从历史对话建档与招聘原帖核验工作流及[兼职数学教师真实案例](docs/cases/codex-math-tutor/README.md)。
- **[yuxuan6426（缪雨轩 · Yuxuan Miao）](https://github.com/yuxuan6426)**：共同维护者，负责反防御文案与照抄率审计（`audit:copy`）、跨会话经历 CLI（`growth`）、多岗位条目覆写、跨平台字体自愈、本地/云端全生态 Agent 互联架构（`link-agents` / `agent-server` / `llms.txt` / `schema.md`）及[跨赛道双岗位真实案例](examples/yuxuan-miao/EVIDENCE.md)（[个人主页](https://www.yuxuan.wiki/)）。
- **AI 协作代理**：OpenAI Codex 与 Antigravity / Google DeepMind。

## 许可

自 v1.1.0 起采用 **Apache License 2.0**（含明示专利授权），v1.0.0 及更早版本按 MIT 发布并继续有效。再分发请保留 [LICENSE](LICENSE) 与 [NOTICE](NOTICE)。贡献规范见 [CONTRIBUTING.md](CONTRIBUTING.md)。
