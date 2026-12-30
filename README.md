<div align="center">

# Targeted Resume｜职业经历库

<p>
  <a href="https://yuchen486.github.io/targeted-resume/">产品官网</a> · <a href="https://github.com/yuchen486/targeted-resume/releases">版本发布 (Releases)</a> · <a href="#ai-native-一键安装提示词">一键安装</a> · <a href="#真实案例与在线样张">真实案例</a> · <a href="#子工作区与面向-agent-的检索入口">子工作区索引</a> · <a href="llms.txt">llms.txt</a>
</p>

<p>
  <a href="https://github.com/yuchen486/targeted-resume/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/yuchen486/targeted-resume/actions/workflows/ci.yml/badge.svg" /></a>
  <img alt="Mono Highlight A4" src="https://img.shields.io/badge/Output-Mono%20Highlight%20A4%20PDF%20%2B%20HTML-0F172A?style=flat-square" />
  <img alt="Cross-Harness" src="https://img.shields.io/badge/Harnesses-Codex%20%7C%20Antigravity%20%7C%20Claude%20Code%20%7C%20WorkBuddy-1E3A5F?style=flat-square" />
  <img alt="ASC 2.0 v2.2" src="https://img.shields.io/badge/ASC%202.0-v2.2%20Showcase-C2410C?style=flat-square" />
  <img alt="Apache-2.0" src="https://img.shields.io/badge/License-Apache--2.0-334155?style=flat-square" />
</p>

</div>

---

> **平时跟 AI 干活，履历自己长好；投什么岗，一页 A4 刚好拿去投。**

大多数人写简历的痛点不在文笔，而在**记忆断层与叙事失焦**：平时和 AI 一起落地了十几个项目、发了版、交付了课与文档，真到投递时却翻不出数据与出处；拿一份通用旧简历到处海投，既没对齐招聘原帖的硬判据，又容易塞进自曝短板或照抄底稿的套话；更烦的是，每次换个桌面或云端 Agent 都得重新喂一遍履历，还担心个人隐私与联系方式混进公开仓库。

**「Targeted Resume｜职业经历库」** 在本地桌面或编程 Agent（**WorkBuddy、Qoder、Codex、Claude Code、Antigravity、Cursor** 等）以及云端常驻在线 Agent（**Muse、豆包、Dots、Coze、Dify** 等）中打通了一条干净闭环：只需一句话启动「根据已有的对话和项目，帮我建立一份有来源的职业档案」，日常成果随协作自动沉淀并可随时一键撤回，投递时按真实岗位原帖硬判据导出纯黑白单页 A4 PDF 与离线 HTML。

## 为什么要用 Targeted Resume？你能直接获得的 5 个好处

| 你正在被折磨的问题 | Targeted Resume 怎么解决 | 用了之后带来的实际好处 |
| :--- | :--- | :--- |
| **1. 成果散落几十个对话，写简历靠回忆** | 通过本地对话钩子或 MCP 执行 `growth.mjs evolve`，自动沉淀成果至 `private/profile.json`，记录**项目名、Harness 全称、模型全称与日期**（`provenance`）并保留快照 | **边干活边自生长，写歪了一句话撤回**：无需事事手工审批；随时说「撤回上一条进化」或「删掉那条 ×××」即可原子回退 |
| **2. 一份通稿海投撞墙，看不清录用硬判据** | 配置[博查 Web Search](https://open.bochaai.com/)（[技能页](https://clawhub.ai/Iuriak/bocha-web-search)）核对公开招聘原帖，提炼 3–5 条硬判据，经 `audit:copy` 竞争力改写与直接联系方式门禁校验 | **让真实岗位决定这一页写什么**：不照抄底稿、不出现防御性自曝套话，且页首始终保留有效直接联系方式 |
| **3. 排版跑版、跨平台缺字、导出成两页** | 内置 `mono-highlight-a4` 纯黑白单页排版引擎与跨平台字体子集自愈（`ensure-fonts.mjs`） | **一页 A4 刚好拿去投**：同步交付印刷级单页 PDF 与内嵌 PDF 下载按钮的离线 HTML 预览页 |
| **4. 换个 Agent 就要重喂履历、规则太重塞爆上下文** | 宿主侧仅挂 `<= 12` 行纯轻转发桩，主 `SKILL.md` 保持 23 行轻盈路由，重型规范拆入五大子工作区并由 `sync-indexes.mjs` 自动维护 `INDEX.md` | **本机多端与云端共享同一份经历库，常驻零负担**：针对 ChatGPT / Codex / Dots 内置专属反防御与禁刷哈希调校（强制联动 `no-negative-echo`） |
| **5. 担心个人履历与联系方式外泄** | 所有真实履历、联系方式与岗位交付严格隔离在 Git 忽略的 `private/` 目录，公开检索仅发送公开岗位关键词 | **一人一工作区，隐私边界清晰可控**：模板、引擎与公开脱敏样例可自由开源复用，个人数据永不入库 |

## AI-native 一键安装提示词

复制下方代码块发给任意具备文件读写与终端执行能力的 Agent（WorkBuddy / Qoder / Codex / Claude Code / Cursor / Antigravity 等），即可完成独立工作区搭建、多端纯轻链接互联、**并首次安装即实测打通自进化链路**（独立副本见 [INSTALL_PROMPT.md](INSTALL_PROMPT.md)）：

```text
请为我安装并配置「Targeted Resume｜职业经历库」技能套件（targeted-resume）。

【来源与独立工作区】克隆 https://github.com/yuchen486/targeted-resume （Apache-2.0），或解压我提供的源码工作区 ZIP，为我建立独立工作区目录（一人一工作区）。

【运行条款与默认授权】
1. 本地档案与直接联系方式：个人履历、联系方式与岗位交付件保存在工作区 private/ 目录（Git 忽略）；检索公开岗位时仅发送公开公司、岗位、城市或业务关键词，并核对招聘原帖。导出简历时页首必须保留我提供的有效直接联系方式（至少包含邮箱），确保招聘方拿到 PDF 即可联系。
2. 自生长自进化与随时一键回退：日常协作产生的真实成果直接通过 node scripts/growth.mjs evolve（或 MCP growth_manage action="evolve"）原子进化写入 private/profile.json，同时记录完整来源元数据 provenance（project 项目名、harness 宿主全称、model 模型全称、capturedAt 本地日期、source 来源说明）并在 private/growth-inbox.json 留存变更前快照；如进化方向不对，我随时可以说「撤回上一条进化」（growth.mjs revert --last）、「删掉那条 ×××」（growth.mjs revert --id <ID>）或「停止收录 / 恢复收录」（pause / resume）。仅在我显式要求先暂存时才使用 --pending。
3. 宿主泛化与反防御约定：全流程同步启用 no-negative-echo（https://github.com/yuxuan6426/no-negative-echo）；若当前宿主是 ChatGPT、OpenAI Codex 或 ChatGPT Dots，必须先读取 skills/targeted-resume/workspaces/host-adapters/chatgpt-codex.md 并强制启用 no-negative-echo，主动泛化理解口语与上下文成果，日常写入或回退后直接核对命令回执，禁止反复计算文件 SHA-256 哈希。
4. 隔离环境与字体自愈：优先使用 Conda（environment.yml，环境名 targeted-resume，CONDA_ENVS_PATH 指向 .conda/，npm_config_cache 指向 .cache/npm），无 Conda 时使用 Node.js 22.13+。自动按平台优先级嵌入字体子集（中文：微软雅黑 -> 宋体+黑体 -> Noto Sans CJK SC；西文：Times New Roman -> Liberation Serif；缺失时由 ensure-fonts.mjs 自动拉取校验）。Windows PowerShell 或 conda run 下带参数命令直接调用 node scripts/<脚本>.mjs。

【安装与自进化打通步骤】
1. 阅读工作区内 AGENTS.md（或 CLAUDE.md）、README.md 与轻量化总路由 skills/targeted-resume/SKILL.md，按其中五大子工作区 INDEX.md 按需加载所需分册（若宿主是 ChatGPT / Codex / Dots，先读 workspaces/host-adapters/chatgpt-codex.md）。
2. 若全局技能目录尚无 no-negative-echo，先从 https://github.com/yuxuan6426/no-negative-echo 拉取安装。
3. 在部署工作区内完成隔离环境搭建、依赖安装、字体自愈、全量验收与纯轻链接挂载（Windows 运行 powershell -ExecutionPolicy Bypass -File scripts/setup-env.ps1，macOS/Linux 运行 bash scripts/setup-env.sh；开发目录放 .targeted-resume-development 或传 --skip-link 自动跳过全局挂载，普通部署目录自动挂载至本机已装 Agent 并生成 private/mcp-config.json），随后运行 node scripts/build.mjs。
4. 初始化并实测打通自进化链路：
   - 运行 node scripts/growth.mjs init，并将我提供的旧简历、历史对话或项目成果整理进 private/profile.json（若尚无材料则建立基础框架）。
   - 本地 Codex / Claude Code 宿主运行 node scripts/install-capture-hooks.mjs --host codex --verify（Claude Code 用 --host claude --verify，双端用 --host all --verify；Codex 在 /hooks 信任后生效）；在线宿主（Muse / 豆包 / Dots 等）按 docs/multi-agent-connect.md 配置连接器与策略卡。
   - 执行一次实弹自进化回环演练：运行 node scripts/growth.mjs evolve --id install-smoke-check --project targeted-resume --harness "<你的当前宿主Harness全称>" --model "<你的当前模型全称>" --source "first-install-smoke" --excerpt "首次安装自进化连通校验"，确认已写入 private/profile.json 且带上 provenance 后，立即运行 node scripts/growth.mjs revert --id install-smoke-check 干净恢复。
5. 完成后直接汇报：工作区路径、已互通本机 Agent 列表、环境与字体方案、明确结论「自进化链路已打通」（附钩子/策略卡状态与实弹演练回执），以及随时撤回/暂停口令。

【协作原则】以争取目标岗位或业务资格为导向：核对真实招聘原帖提炼 3–5 条硬判据，从已有事实重构高竞争力、直述有力、非照抄底稿的纯黑白单页 A4 简历（mono-highlight-a4），导出前通过 audit-copy.mjs，并对缺口给出增分补料清单。
```

<details>
<summary><strong>English One-Click Install Prompt (Click to expand & copy)</strong></summary>

```text
Please install and configure the "Targeted Resume" self-evolving career fact store and role-targeted single-page résumé suite (targeted-resume) for me.

[Source & Dedicated Workspace] Clone https://github.com/yuchen486/targeted-resume (Apache-2.0) or unpack my workspace archive into a dedicated workspace folder (one workspace per user).

[Operating Terms & Default Consent]
1. Local Storage & Direct Contact: Keep my career facts, contact details, and generated applications in private/ (Git-ignored). Send only public company, role, city, or domain keywords when researching job openings, and verify live original job posts. Always keep my valid direct contact info (at least email) in exported résumé headers so recruiters can reach me immediately.
2. Direct Self-Evolution, Provenance & Instant Rollback: Record real completed milestones directly into private/profile.json via node scripts/growth.mjs evolve (or MCP growth_manage action="evolve"), storing structured provenance (project, full harness name, full model name, local capturedAt date, source) and saving previousSnapshot in private/growth-inbox.json for lossless rollback. I can say "undo last evolution" (growth.mjs revert --last), "delete that item" (growth.mjs revert --id <ID>), or "stop / resume capturing" (pause / resume) anytime. Only stage as pending when I explicitly pass --pending.
3. Anti-Defensive Writing & Host Adapter: Enable no-negative-echo (https://github.com/yuxuan6426/no-negative-echo) throughout. If the active host is ChatGPT, OpenAI Codex, or ChatGPT Dots, you MUST read skills/targeted-resume/workspaces/host-adapters/chatgpt-codex.md and enforce no-negative-echo, generalize naturally across everyday phrasing and workspace context, and never waste turns computing routine SHA-256 file hashes after profile or inbox updates.
4. Isolated Environment & Font Auto-Healing: Prefer Conda inside the workspace (.conda/ and .cache/ via environment.yml); fall back to Node.js 22.13+ with workspace-local npm cache. Embed font subsets by priority (Chinese: Microsoft YaHei -> SimSun+SimHei -> SIL OFL Noto Sans CJK SC; Latin: Times New Roman -> Liberation Serif; auto-fetched via ensure-fonts.mjs when absent). Invoke node scripts/<name>.mjs directly when passing CLI flags on Windows PowerShell or conda run.

[Setup & Self-Evolution Verification Steps]
1. Read AGENTS.md (or CLAUDE.md), README.md, and the lean router skills/targeted-resume/SKILL.md, then load only the needed sub-workspaces via their INDEX.md files (for ChatGPT / Codex / Dots, read workspaces/host-adapters/chatgpt-codex.md first).
2. Install no-negative-echo from https://github.com/yuxuan6426/no-negative-echo into your global skills directory if absent.
3. Run scripts/setup-env.ps1 (Windows) or scripts/setup-env.sh (macOS/Linux) to set up the isolated environment, verify fonts, run acceptance checks, and mount thin forwarding skill links plus private/mcp-config.json (automatically skipped if .targeted-resume-development or --skip-link is present), then run node scripts/build.mjs.
4. Initialize and verify the self-evolution pipeline live:
   - Run node scripts/growth.mjs init and organize any supplied résumé, conversations, or project milestones into private/profile.json.
   - For local Codex / Claude Code hosts, run node scripts/install-capture-hooks.mjs --host codex --verify (or --host claude --verify / --host all --verify; review and trust in Codex /hooks). For online hosts (Muse, Doubao, Dots), configure the connector and policy card per docs/multi-agent-connect.md.
   - Run a live smoke round-trip: execute node scripts/growth.mjs evolve --id install-smoke-check --project targeted-resume --harness "<Full Host Harness Name>" --model "<Full Model Name>" --source "first-install-smoke" --excerpt "First-install self-evolution check", confirm private/profile.json and provenance updated, then immediately run node scripts/growth.mjs revert --id install-smoke-check to restore cleanly.
5. Report the workspace path, connected local agents, environment/font selection, explicit confirmation "Self-evolution pipeline verified" (with hook/policy status and smoke round-trip result), and pause/rollback commands.

[Principle] Optimize for winning interviews and qualifications: verify live job listings to decode 3-5 hard hiring criteria, tailor competitive direct bullets without copying raw profile prose, pass audit-copy.mjs before export, and deliver a monochrome single-page A4 résumé (mono-highlight-a4) plus a high-leverage upgrade checklist.
```

</details>

## 真实案例与在线样张

| 案例 | 底稿与场景 | 在线预览与 PDF | 来源对照 |
| :--- | :--- | :--- | :--- |
| **郭雨辰 · 兼职数学教师** | OpenAI Codex 从 161 个历史对话沉淀 **14 条经历 / 23 个事实要点**，核对合肥与南京教培招聘原帖试讲要求，置顶 12 页微课与配音成品 | [完整对话截图与单页成品](docs/cases/codex-math-tutor/README.md) | [案例说明](docs/cases/codex-math-tutor/README.md) |
| **缪雨轩 · 前沿部署 / AI Agent** | 同一 `profile.json` 面向前沿部署与 AI Agent 岗位重构置顶重点与工程指标 | [中文页](https://yuchen486.github.io/targeted-resume/yuxuan-miao-zh-CN.html)（[PDF](https://yuchen486.github.io/targeted-resume/yuxuan-miao-zh-CN.pdf)） · [English](https://yuchen486.github.io/targeted-resume/yuxuan-miao-en.html)（[PDF](https://yuchen486.github.io/targeted-resume/yuxuan-miao-en.pdf)） | [EVIDENCE.md](examples/yuxuan-miao/EVIDENCE.md) |
| **缪雨轩 · AI4S 科学计算仿真** | 同一 `profile.json` 面向科学计算与物理仿真岗位跨赛道重构叙事 | [中文页](https://yuchen486.github.io/targeted-resume/yuxuan-miao-ai4s-zh-CN.html)（[PDF](https://yuchen486.github.io/targeted-resume/yuxuan-miao-ai4s-zh-CN.pdf)） · [English](https://yuchen486.github.io/targeted-resume/yuxuan-miao-ai4s-en.html)（[PDF](https://yuchen486.github.io/targeted-resume/yuxuan-miao-ai4s-en.pdf)） | [EVIDENCE.md](examples/yuxuan-miao/EVIDENCE.md) |
| **默认虚构基线** | 仓库内置双岗位虚构样例，用于离线工作台演示与自动化回归验收 | [在线样张](https://yuchen486.github.io/targeted-resume/sample-resume.html)（[PDF](https://yuchen486.github.io/targeted-resume/sample-resume.pdf)） | [REWRITE_EVIDENCE.md](examples/REWRITE_EVIDENCE.md) |

## 它到底是怎么运转的？（自生长与多端互通）

### 日常三句话就够了

1. **首次建档**：「根据本项目和我们的历史对话，帮我建立一份有来源的个人职业档案。」（支持附带旧简历、README、DOCX、PDF 或扫描件）
2. **按岗定制**：「使用 `$targeted-resume` 帮我在合肥或南京找一份教培机构的兼职数学教师（或附上目标 JD），核对招聘原帖要求后生成一页简历。」
3. **随时掌控自进化**：日常项目成果会自动进化写入 `private/profile.json` 并附带来源（项目 / Harness 全称 / 模型全称 / 日期）；觉得写偏了随时说「撤回上一条进化」「删掉那条 ×××」或「停止收录 / 恢复收录」。

### 部署模式与能力分层

| 模式 | 覆盖宿主 | 核心机制 | 接入入口 |
| :--- | :--- | :--- | :--- |
| **本地多 Agent 互联** | WorkBuddy、Qoder、Qwen Code、Codex / Antigravity / Copilot（`~/.agents/skills/`）、Claude Code、Cursor / Windsurf / Trae | `scripts/setup-env.*` 验收后自动挂载 `<= 12` 行纯轻链接与 `private/mcp-config.json`（`stdio` MCP），多端并发共享同一经历库 | [本地多端指南](skills/targeted-resume/workspaces/multi-agent/local-hub.md) |
| **本地对话自进化钩子** | OpenAI Codex（已实测）、Claude Code（可选） | `UserPromptSubmit` 钩子识别工作区真实已完成成果（支持项目上下文、本地文件或公开 `https://` 链接），直接进化入库并记 `provenance`，安装时支持 `--verify` 自检 | [本地对话钩子指南](docs/codex-automatic-capture.md) |
| **云端常驻与在线连接器** | Muse、豆包桌面端、ChatGPT Dots（Secure MCP Tunnel）、Coze、Dify、ChatGPT Actions | `docker compose up -d` 或 `agent-server.mjs` 提供 Bearer REST、OpenAPI 3.1、Streamable HTTP MCP（含 `evolve`/`revert` 与策略提示词）及短期签名下载直链 | [在线平台与策略卡](docs/multi-agent-connect.md) |

## 子工作区与面向 Agent 的检索入口

主技能 [`skills/targeted-resume/SKILL.md`](skills/targeted-resume/SKILL.md) 保持轻盈路由，重型规则拆入五大领域子工作区；每个子工作区及 `docs/`、`scripts/`、`examples/` 均配备由 `node scripts/sync-indexes.mjs` 自动维护的 `INDEX.md`。

| 子工作区 / 入口 | 文件索引 | 职责与读取时机 |
| :--- | :--- | :--- |
| **主技能总路由** | [`skills/targeted-resume/SKILL.md`](skills/targeted-resume/SKILL.md) | 23 行轻盈路由枢纽，配套 [`agents/openai.yaml`](skills/targeted-resume/agents/openai.yaml) 与 [`delivery.json`](skills/targeted-resume/delivery.json) |
| **建档与数据契约** | [`workspaces/profile-core/INDEX.md`](skills/targeted-resume/workspaces/profile-core/INDEX.md) | 对话/项目/材料建档五步流（`workflow.md`）与 `profile.json` / `variant.json` 契约（`schema.md`） |
| **按岗定制与单页导出** | [`workspaces/tailor-export/INDEX.md`](skills/targeted-resume/workspaces/tailor-export/INDEX.md) | 招聘原帖硬判据拆解、五维硬证据、反防御改写（`positioning.md`）与 `mono-highlight-a4` 导出规范（`export-spec.md`） |
| **自进化与来源追踪** | [`workspaces/self-evolution/INDEX.md`](skills/targeted-resume/workspaces/self-evolution/INDEX.md) | 直接进化写入、原子一键撤回（`evolution.md`）与项目/Harness/模型全称 `provenance` 规范（`provenance.md`） |
| **多端与云端互联** | [`workspaces/multi-agent/INDEX.md`](skills/targeted-resume/workspaces/multi-agent/INDEX.md) | 本机多 Agent 纯轻链接（`local-hub.md`）与云端常驻 MCP / REST 网关（`cloud-gateway.md`） |
| **ChatGPT / Codex 专属调校** | [`workspaces/host-adapters/INDEX.md`](skills/targeted-resume/workspaces/host-adapters/INDEX.md) | 面向 ChatGPT / OpenAI Codex / Dots 的强制 `no-negative-echo`、语义泛化与禁刷哈希规范（`chatgpt-codex.md`） |
| **文档、脚本与案例索引** | [`docs/INDEX.md`](docs/INDEX.md) · [`scripts/INDEX.md`](scripts/INDEX.md) · [`examples/INDEX.md`](examples/INDEX.md) | 仓库完整文档、CLI 脚本与双真实案例自动索引（机器总入口见 [`llms.txt`](llms.txt)） |

## 3 分钟快速开始与常用命令

```powershell
# Windows（macOS / Linux 运行 bash scripts/setup-env.sh）
powershell -ExecutionPolicy Bypass -File scripts/setup-env.ps1
```

已有独立 Node.js 22.13+ 环境可直接调用 `node scripts/<脚本>.mjs`（Windows PowerShell 或 `conda run` 下直接调用避免 `--` 参数分隔符被吞）。

| 场景 | 命令 | 说明 |
| :--- | :--- | :--- |
| **直接自进化与撤回** | `node scripts/growth.mjs evolve --id <ID> --project <项目> --harness "<Harness全称>" --model "<模型全称>" --source "<出处>" --excerpt "<成果>"` | 直接进化写入 `profile.json` 并留存快照；随时 `growth.mjs revert --last` 或 `revert --id <ID>` 原子回退 |
| **对话钩子安装与打通验证** | `node scripts/install-capture-hooks.mjs --host codex\|claude\|all --verify` | 幂等安装 `UserPromptSubmit` 钩子并在隔离沙箱端到端演练进化与回退 |
| **子工作区索引自同步** | `node scripts/sync-indexes.mjs [--check]` | 新增或改动文件后自动刷新全部 8 份 `INDEX.md`（`--check` 零漂移门禁） |
| **本机多 Agent 挂载** | `node scripts/link-agents.mjs [--all] [--status] [--print-mcp]` | 探测本机已装 Agent 写入纯轻链接并生成 `private/mcp-config.json` |
| **常驻与 MCP 网关** | `node scripts/agent-server.mjs [--stdio \| --host 0.0.0.0 --port 4180] [--audit-log <文件>]` | 启动本地 `stdio` MCP 或云端 REST / OpenAPI 3.1 / Streamable MCP 服务 |
| **文案审计与单页导出** | `node scripts/audit-copy.mjs` · `node scripts/export.mjs --profile ... --variant ... --out <简历.pdf>` | 校验直接联系方式、直述有力及非照抄底稿，输出 `mono-highlight-a4` 单页 PDF 与离线 HTML |
| **验收、预览与发版** | `node scripts/acceptance.mjs` · `npm run serve` · `npm run package:release` | 跑全套自动化验收、本地预览或生成发布 ZIP 与 `SHA256SUMS.txt` |

## 共同作者与维护者

- **[yuchen486（郭雨辰）](https://github.com/yuchen486)**：项目发起者与共同维护者，负责整体架构、纯黑白单页 A4 排版与字体回退引擎、AI-native 安装入口、从历史对话建档与招聘原帖核验工作流及[兼职数学教师真实案例](docs/cases/codex-math-tutor/README.md)。
- **[yuxuan6426（缪雨轩 · Yuxuan Miao）](https://github.com/yuxuan6426)**：共同维护者，负责竞争力文案审计（`audit:copy`）、自进化与来源追踪引擎（`growth`）、分域子工作区与自动索引架构（`sync-indexes`）、全生态 Agent 互联（`link-agents` / `agent-server` / `llms.txt`）及[跨赛道双岗位真实案例](examples/yuxuan-miao/EVIDENCE.md)（[个人主页](https://www.yuxuan.wiki/)）。
- **[Monica-423（何亦婷）](https://github.com/Monica-423)**：共同维护者，负责 Codex 日常对话自动收录钩子（`UserPromptSubmit`）、开发/部署工作区隔离守卫（`.targeted-resume-development`）、Streamable HTTP MCP 兼容修复以及 Codex / 豆包 / ChatGPT Dots 跨宿主集成实测与[实测报告](docs/field-testing/agent-integration-field-report-2026-12-08.md)。
- **AI 协作代理**：OpenAI Codex 与 Antigravity / Google DeepMind。

## ASC 2.0 生态与许可协议

本项目同时作为 **[生生 · Eve of RSI (ASC 2.0 v2.2)](https://github.com/yuxuan6426/eve-of-rsi)** 协议的旗舰独立细胞最佳实践案例（私有事实边界隔离 + 跨会话可撤回增长 + 无损历史压缩实测）。

本项目采用 **Apache License 2.0**（含明示专利授权），再分发请保留 [LICENSE](LICENSE) 与 [NOTICE](NOTICE)。三分支开发晋级（`develop` → `staging` → `main`）与提交流程见 [CONTRIBUTING.md](CONTRIBUTING.md)，第三方许可见 [THIRD_PARTY.md](THIRD_PARTY.md)。
