# Targeted Resume｜职业经历库

> 从对话建档、按岗定制单页 A4 简历、全生态 Agent 互联

[![CI](https://github.com/yuchen486/targeted-resume/actions/workflows/ci.yml/badge.svg)](https://github.com/yuchen486/targeted-resume/actions/workflows/ci.yml)

[产品官网](https://yuchen486.github.io/targeted-resume/) · [版本发布 (Releases)](https://github.com/yuchen486/targeted-resume/releases) · [一键安装](#ai-native-一键安装提示词) · [真实案例](#真实案例与在线样张) · [本地与云端互联](#本地互联与云端常驻) · [AI 检索入口](#面向-agent-的检索与执行入口) · [llms.txt](llms.txt) · [Apache-2.0](LICENSE)

---

在本地桌面或编程 Agent（**WorkBuddy、Qoder、Codex、Claude Code、Antigravity、Cursor** 等）以及云端常驻接入的在线 Agent（**Muse、豆包、Dots、Coze、Dify** 等）中，用一句短指令即可启动：「根据已有的对话和项目，帮我建立一份有来源的职业档案。」

- **用已有记录启动建档**：Agent 从宿主经授权可访问的本地与云端对话、项目仓库或旧简历/扫描件中抽取并交叉核对原子职业事实，写入 `private/profile.json`，多源口径差异记入私有 `evidence.md`。
- **让真实岗位决定简历写什么**：配置博查检索后按公开岗位关键词核对招聘原帖（截止日期、试讲/考核形式、资格门槛），把录用硬判据映射到可核实经历，通过 `audit:copy` 竞争力改写与直接联系方式门禁，输出 `mono-highlight-a4` 纯黑白单页 A4 PDF 与离线预览页。[博查 Web Search 开放平台](https://open.bochaai.com/) · [博查技能页](https://clawhub.ai/Iuriak/bocha-web-search)
- **一次部署，本地多端互通、云端长周期存活**：本地挂载 `<= 12` 行的纯轻链接转发桩与 `stdio` MCP，多端以跨进程文件锁共享同一经历库；云端运行 `docker compose up -d`（`agent-server.mjs`）提供 Bearer REST、OpenAPI 3.1、Streamable MCP 与短期签名下载直链。[全生态 Agent 互联指南](docs/multi-agent-connect.md)

## 真实案例与在线样张

| 案例 | 底稿与场景 | 在线预览与 PDF | 来源对照 |
| --- | --- | --- | --- |
| **郭雨辰 · 兼职数学教师** | OpenAI Codex 从 161 个历史对话沉淀 **14 条经历 / 23 个事实要点**，核对合肥与南京教培招聘原帖试讲要求，置顶 12 页微课与配音成品 | [完整对话截图与单页成品](docs/cases/codex-math-tutor/README.md) | [案例说明](docs/cases/codex-math-tutor/README.md) |
| **缪雨轩 · 前沿部署 / AI Agent** | 同一 `profile.json` 面向前沿部署与 AI Agent 岗位重构置顶重点与工程指标 | [中文页](https://yuchen486.github.io/targeted-resume/yuxuan-miao-zh-CN.html)（[PDF](https://yuchen486.github.io/targeted-resume/yuxuan-miao-zh-CN.pdf)） · [English](https://yuchen486.github.io/targeted-resume/yuxuan-miao-en.html)（[PDF](https://yuchen486.github.io/targeted-resume/yuxuan-miao-en.pdf)） | [EVIDENCE.md](examples/yuxuan-miao/EVIDENCE.md) |
| **缪雨轩 · AI4S 科学计算仿真** | 同一 `profile.json` 面向科学计算与物理仿真岗位跨赛道重构叙事 | [中文页](https://yuchen486.github.io/targeted-resume/yuxuan-miao-ai4s-zh-CN.html)（[PDF](https://yuchen486.github.io/targeted-resume/yuxuan-miao-ai4s-zh-CN.pdf)） · [English](https://yuchen486.github.io/targeted-resume/yuxuan-miao-ai4s-en.html)（[PDF](https://yuchen486.github.io/targeted-resume/yuxuan-miao-ai4s-en.pdf)） | [EVIDENCE.md](examples/yuxuan-miao/EVIDENCE.md) |
| **默认虚构基线** | 仓库内置双岗位虚构样例，用于离线工作台演示与自动化回归验收 | [在线样张](https://yuchen486.github.io/targeted-resume/sample-resume.html)（[PDF](https://yuchen486.github.io/targeted-resume/sample-resume.pdf)） | [REWRITE_EVIDENCE.md](examples/REWRITE_EVIDENCE.md) |

## AI-native 一键安装提示词

复制下方代码块发给任意具备文件读写与终端执行能力的 Agent（WorkBuddy / Qoder / Codex / Claude Code / Cursor / Antigravity 等），即可完成独立工作区搭建、本机纯轻链接互联、字体校验与经历收录配置（独立副本见 [INSTALL_PROMPT.md](INSTALL_PROMPT.md)）：

```text
请为我安装并配置「Targeted Resume｜职业经历库」技能套件（targeted-resume）。

【来源与独立工作区】克隆 https://github.com/yuchen486/targeted-resume （Apache-2.0），或解压我提供的源码工作区 ZIP，为我建立独立工作区目录（一人一工作区）。

【运行条款与默认授权】
1. 本地目录与联系方式：个人履历、联系方式与岗位交付件保存在工作区 private/ 目录（Git 忽略）；检索公开岗位要求时仅发送公开公司、岗位、城市或业务关键词，并核对招聘原帖。导出简历时页首必须保留我提供的有效直接联系方式（至少包含邮箱），确保招聘方拿到 PDF 即可联系。
2. 跨会话经历收录：将有来源的已完成成果用 node scripts/growth.mjs add 记入工作区 private/growth-inbox.json，核实后再用 growth.mjs merge 合并进 private/profile.json。本地 Codex（已实测）与 Claude Code（可选）可安装对话钩子，根据消息和本机交付文件或公开链接自动生成待核条目；在线宿主（Muse/豆包/Dots 等）按 docs/multi-agent-connect.md 的策略卡或 MCP 内置提示词 career-capture-policy 启用收录。可随时说「停止收录」执行 growth.mjs pause、「恢复收录」执行 growth.mjs resume，或说「删掉那条 ×××」执行 growth.mjs revert --id <ID> 按快照回滚。
3. 隔离环境与跨平台字体自愈：优先使用 Conda（environment.yml，环境名 targeted-resume，CONDA_ENVS_PATH 指向 .conda/，npm_config_cache 指向 .cache/npm），无 Conda 时使用 Node.js 22.13+。按优先级嵌入原版或 SIL OFL 开源字体子集（中文：微软雅黑 -> 宋体+黑体 -> Noto Sans CJK SC；西文：Times New Roman -> Liberation Serif；缺失时由 ensure-fonts.mjs 自动拉取校验）。Windows PowerShell 或 conda run 下带参数命令直接调用 node scripts/<脚本>.mjs。

【安装步骤】
1. 阅读工作区内 AGENTS.md（或 CLAUDE.md）、PROJECT_BRIEF.md、README.md 及完整版技能总索引 skills/targeted-resume/SKILL.md，按其目录路由加载对应中文分册与 docs/multi-agent-connect.md。
2. 若全局技能目录尚无 no-negative-echo，先从 https://github.com/yuxuan6426/no-negative-echo 拉取安装。
3. 在部署工作区内完成隔离环境搭建、依赖安装、字体自愈、全量验收与纯轻链接挂载（Windows 运行 powershell -ExecutionPolicy Bypass -File scripts/setup-env.ps1，macOS/Linux 运行 bash scripts/setup-env.sh；开发目录放置 .targeted-resume-development 或传 --skip-link 自动跳过全局挂载，普通部署目录验收通过后自动运行 link-agents.mjs，Codex 共用 ~/.agents/skills/），随后运行 node scripts/build.mjs。
4. 在部署目录运行 node scripts/growth.mjs init 初始化 private/growth-inbox.json，并将已提供的简历或项目材料整理进 private/profile.json。使用 Codex 时运行 node scripts/install-capture-hooks.mjs --host codex（兼容 install-codex-capture.mjs）并在 /hooks 审阅信任；使用 Claude Code 可选 --host claude（或 --host all）后本机自验。若需对接 Muse、豆包、Dots 等在线 Agent，按 docs/multi-agent-connect.md 配置连接器与策略卡。
5. 完成后直接汇报：工作区路径、已自动互联的本机 Agent 列表、环境与字体方案、跨会话收录状态（growth.mjs status）及暂停/回滚口令。

【协作原则】以争取目标岗位或业务资格为导向：核对真实招聘原帖提炼 3–5 条硬判据，从已有事实重构高竞争力、直述有力、非照抄底稿的纯黑白单页 A4 简历（mono-highlight-a4），导出前通过 audit-copy.mjs，并对缺口给出增分补料清单。
```

<details>
<summary><strong>English One-Click Install Prompt (Click to expand & copy)</strong></summary>

```text
Please install and configure the "Targeted Resume" career fact store and role-targeted single-page résumé suite (targeted-resume) for me.

[Source & Dedicated Workspace] Clone https://github.com/yuchen486/targeted-resume (Apache-2.0) or unpack my workspace archive into a dedicated workspace folder (one workspace per user).

[Operating Terms & Default Consent]
1. Local Storage & Direct Contact: Keep my career facts, contact details, and generated applications in private/ (Git-ignored). Send only public company, role, city, or domain keywords when researching job openings, and verify live original job posts. Always keep my valid direct contact info (at least email) in exported résumé headers so recruiters can reach me immediately.
2. Cross-Session Career Growth: Record sourced, completed milestones in private/growth-inbox.json with node scripts/growth.mjs add, then merge verified items into private/profile.json. Local Codex (field-verified) and Claude Code (optional) can install a prompt capture hook that creates pending entries from qualifying messages with an existing local deliverable or clean public https:// URL. Online hosts (Muse, Doubao, Dots) use the policy cards in docs/multi-agent-connect.md or the MCP prompt career-capture-policy. I can say "stop capturing" (growth.mjs pause), "resume capturing" (growth.mjs resume), or "delete that item" (growth.mjs revert --id <ID>) anytime.
3. Isolated Environment & Font Auto-Healing: Prefer Conda inside the workspace (.conda/ and .cache/ via environment.yml); fall back to Node.js 22.13+ with workspace-local npm cache. Embed font subsets by priority (Chinese: Microsoft YaHei -> SimSun+SimHei -> SIL OFL Noto Sans CJK SC; Latin: Times New Roman -> Liberation Serif; auto-fetched via ensure-fonts.mjs when absent). Invoke node scripts/<name>.mjs directly when passing CLI flags on Windows PowerShell or conda run.

[Setup Steps]
1. Read AGENTS.md (or CLAUDE.md), PROJECT_BRIEF.md, README.md, and the full workspace skill hub skills/targeted-resume/SKILL.md, then load the required English references and docs/multi-agent-connect.md from its directory map.
2. Install no-negative-echo from https://github.com/yuxuan6426/no-negative-echo into your global skills directory if absent.
3. Run scripts/setup-env.ps1 (Windows) or scripts/setup-env.sh (macOS/Linux) to set up the isolated environment, verify fonts, run acceptance checks, and mount thin forwarding skill links plus private/mcp-config.json (automatically skipped if .targeted-resume-development or --skip-link is present; Codex shares ~/.agents/skills/), then run node scripts/build.mjs.
4. From the deployment workspace, run node scripts/growth.mjs init and organize any supplied résumé or project materials into private/profile.json. For Codex, run node scripts/install-capture-hooks.mjs --host codex (or install-codex-capture.mjs) and review/trust it in /hooks; for Claude Code, optionally run --host claude (or --host all) and verify locally. Configure online agents such as Muse, Doubao, and Dots per docs/multi-agent-connect.md.
5. Report the workspace path, connected local agents, environment/font selection, active growth status (growth.mjs status), and pause/rollback commands.

[Principle] Optimize for winning interviews and qualifications: verify live job listings to decode 3-5 hard hiring criteria, tailor competitive direct bullets without copying raw profile prose, pass audit-copy.mjs before export, and deliver a monochrome single-page A4 résumé (mono-highlight-a4) plus a high-leverage upgrade checklist.
```

</details>

## 本地互联与云端常驻

### 三类自然语言指令

- **首次建档**：「根据本项目和我们的历史对话，帮我建立一份有来源的个人职业档案。」（支持附带旧简历、README、DOCX、PDF 或扫描件）
- **找岗定制**：「使用 `$targeted-resume` 帮我在合肥或南京找一份教培机构的兼职数学教师（或附上目标 JD），核对招聘原帖要求后生成一页简历。」
- **收录控制**：日常新成果进入 `private/growth-inbox.json` 待核，核实后再并入底稿；随时可说「停止收录」「恢复收录」或「删掉那条 ×××」。

### 部署模式与能力分层

| 模式 | 覆盖宿主 | 核心机制 | 接入入口 |
| --- | --- | --- | --- |
| **本地多 Agent 互联** | WorkBuddy、Qoder、Qwen Code、Codex / Antigravity / Copilot（`~/.agents/skills/`）、Claude Code、Cursor / Windsurf / Trae | `scripts/setup-env.*` 验收通过后自动执行 `link-agents.mjs`（开发目录放 `.targeted-resume-development` 自动跳过），写入 `<= 12` 行纯轻链接转发桩 + `private/mcp-config.json`（`stdio` MCP） | [多端互联指南](docs/multi-agent-connect.md#一-本地模式一次部署多-agent-实时互联) |
| **本地对话自动收录** | OpenAI Codex（已实测）、Claude Code（可选） | `UserPromptSubmit` 钩子筛选第一人称已完成成果 + 本机存在文件或干净公开 `https://` 链接，锁内指纹去重写入待核箱 | [本地对话钩子指南](docs/codex-automatic-capture.md) |
| **云端常驻与在线连接器** | Muse、豆包桌面端、ChatGPT Dots（Secure MCP Tunnel）、Coze、Dify、ChatGPT Actions | `docker compose up -d` 或 `agent-server.mjs` 提供 Bearer REST、OpenAPI 3.1、Streamable HTTP MCP（含 `initialize.instructions`、`prompts`、`--audit-log` 脱敏日志）与 HMAC 短期签名直链 | [在线平台接入与策略卡](docs/multi-agent-connect.md#三-在线平台接入方式与即贴策略卡) |

## 面向 Agent 的检索与执行入口

| 入口文件 / 端点 | 职责与读取时机 |
| --- | --- |
| [`llms.txt`](llms.txt) / `GET /.well-known/agent-skill.md` | 仓库、静态站（[`/llms.txt`](https://yuchen486.github.io/targeted-resume/llms.txt)）及云端实例的机器可读总索引 |
| [`skills/targeted-resume/SKILL.md`](skills/targeted-resume/SKILL.md) | 工作区完整版技能总索引与分册路由枢纽，配套 [`agents/openai.yaml`](skills/targeted-resume/agents/openai.yaml) 与 [`delivery.json`](skills/targeted-resume/delivery.json) |
| [`AGENTS.md`](AGENTS.md) / [`CLAUDE.md`](CLAUDE.md) / [`.cursor/rules/`](.cursor/rules/targeted-resume.mdc) | 各类编程与桌面 Agent 进入工作区时自动加载的执行契约 |
| [`PROJECT_BRIEF.md`](PROJECT_BRIEF.md) | 架构接续摘要、核心不变量与三分支晋级基线 |
| [`references/{zh-CN,en}/positioning.md`](skills/targeted-resume/references/zh-CN/positioning.md) | 硬判据拆解、唯一重点置顶、五维硬证据法与竞争力改写门禁 |
| [`references/{zh-CN,en}/workflow.md`](skills/targeted-resume/references/zh-CN/workflow.md) | 对话/材料建档、核对招聘原帖、改写审计到单页导出的五步流程 |
| [`references/{zh-CN,en}/schema.md`](skills/targeted-resume/references/zh-CN/schema.md) | `profile.json` / `variant.json` v1 数据契约与 CLI/MCP 速查 |
| [`references/{zh-CN,en}/growth.md`](skills/targeted-resume/references/zh-CN/growth.md) | 跨目录寻址、并发原子锁、L1–L4 四层收录边界与快照回滚 |
| [`docs/multi-agent-connect.md`](docs/multi-agent-connect.md) | 本地多端挂载、云端部署及 Dots / 豆包即贴策略卡 |
| [`docs/field-testing/`](docs/field-testing/agent-integration-field-report-2026-12-08.md) / [`VERIFICATION.md`](VERIFICATION.md) | 跨宿主实测记录、修复状态与自动化回归明细 |

## 环境与常用命令

```powershell
# Windows（macOS / Linux 运行 bash scripts/setup-env.sh）
powershell -ExecutionPolicy Bypass -File scripts/setup-env.ps1
```

已有独立 Node.js 22.13+ 环境可直接调用 `node scripts/<脚本>.mjs`（Windows PowerShell 或 `conda run` 传参时直接调用 `node scripts/...` 避免 `--` 被壳层吞掉）。字体按平台优先级自动嵌入子集：中文优先微软雅黑 → 宋体+黑体 → SIL OFL `Noto Sans CJK SC`；西文优先 Times New Roman → `Liberation Serif`（缺失时由 `ensure-fonts.mjs` 自动补齐校验）。

| 场景 | 命令 | 说明 |
| --- | --- | --- |
| **本机多 Agent 挂载** | `node scripts/link-agents.mjs [--all] [--status] [--print-mcp]` | 探测本机已装 Agent 写入纯轻链接并生成 `private/mcp-config.json` |
| **本地对话捕获钩子** | `node scripts/install-capture-hooks.mjs --host codex\|claude\|all` | 幂等安装 `UserPromptSubmit` 钩子，开发目录自动拦截 |
| **常驻与 MCP 网关** | `node scripts/agent-server.mjs [--stdio \| --host 0.0.0.0 --port 4180] [--audit-log <文件>]` | 启动本地 `stdio` MCP 或云端 REST / OpenAPI 3.1 / Streamable MCP 服务 |
| **跨会话经历维护** | `node scripts/growth.mjs <init\|status\|add\|list\|merge\|pause\|resume\|revert\|reject>` | 跨进程文件锁维护 `private/growth-inbox.json` 与 `private/profile.json` |
| **竞争力文案审计** | `node scripts/audit-copy.mjs [--profile <底稿> --variant <岗位版>]` | 校验直接联系方式完备、直述有力及非高比例照抄底稿（`< 80%`） |
| **单页导出与核验** | `node scripts/export.mjs --profile <底稿> --variant <岗位版> --out <简历.pdf>` | 输出 `mono-highlight-a4` 单页 A4 PDF 与离线 HTML；扫描件配合 `inspect-pdf.mjs` |
| **验收、预览与发版** | `node scripts/acceptance.mjs` · `npm run serve` · `npm run package:release` | 跑全套自动化验收、本地预览或生成源码/静态发布 ZIP 与 `SHA256SUMS.txt` |

### 工作区核心目录

| 位置 | 作用 |
| --- | --- |
| `private/`（Git 忽略） | 个人原子底稿 `profile.json`、待核箱 `growth-inbox.json`、私有 `evidence.md` 及岗位导出成品 |
| `skills/targeted-resume/` | 完整版技能总索引 `SKILL.md`、`agents/openai.yaml`、`delivery.json` 及中英文规范分册 |
| `scripts/` 与 `src/` | CLI 工具、MCP/HTTP 网关、本地捕获钩子、`mono-highlight-a4` 排版与字体解析引擎 |
| `docs/cases/` 与 `examples/` | 经授权公开的郭雨辰与缪雨轩真实案例、虚构基线样例及来源对照文档 |
| `Dockerfile` / `docker-compose.yml` | 零新增依赖云端长周期常驻容器配置（挂载持久化卷与 `/healthz` 探针） |

## 共同作者与维护者

- **[yuchen486（郭雨辰）](https://github.com/yuchen486)**：项目发起者与共同维护者，负责整体架构、纯黑白单页 A4 排版与字体回退引擎、AI-native 安装入口、从历史对话建档与招聘原帖核验工作流及[兼职数学教师真实案例](docs/cases/codex-math-tutor/README.md)。
- **[yuxuan6426（缪雨轩 · Yuxuan Miao）](https://github.com/yuxuan6426)**：共同维护者，负责竞争力文案与照抄率审计（`audit:copy`）、跨会话经历 CLI（`growth`）、多岗位条目覆写、跨平台字体自愈、纯轻链接与全生态 Agent 互联架构（`link-agents` / `agent-server` / `llms.txt` / `schema.md`）及[跨赛道双岗位真实案例](examples/yuxuan-miao/EVIDENCE.md)（[个人主页](https://www.yuxuan.wiki/)）。
- **[Monica-423（何亦婷）](https://github.com/Monica-423)**：共同维护者，负责 Codex 日常对话自动收录钩子（`UserPromptSubmit`）、开发/部署工作区隔离守卫（`.targeted-resume-development`）、Streamable HTTP MCP 兼容修复以及 Codex / 豆包 / ChatGPT Dots 跨宿主集成实测与[实测报告](docs/field-testing/agent-integration-field-report-2026-12-08.md)。
- **AI 协作代理**：OpenAI Codex 与 Antigravity / Google DeepMind。

## 许可与贡献

本项目采用 **Apache License 2.0**（含明示专利授权），再分发请保留 [LICENSE](LICENSE) 与 [NOTICE](NOTICE)。三分支开发晋级（`develop` → `staging` → `main`）与提交流程见 [CONTRIBUTING.md](CONTRIBUTING.md)，第三方许可见 [THIRD_PARTY.md](THIRD_PARTY.md)。
