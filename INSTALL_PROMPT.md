# Targeted Resume｜职业经历库 · AI-native 一键安装提示词（中英双语）

与 [README.md](README.md) 的一键复制代码块逐字同步。支持本地桌面/编程 Agent（WorkBuddy、Qoder、Codex、Claude Code、Antigravity、Cursor、Windsurf 等）及云端常驻容器部署（对接 Muse、豆包、Dots、Coze、Dify 等在线 Agent，详见 [docs/multi-agent-connect.md](docs/multi-agent-connect.md)）。

## 中文一键安装提示词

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

## English One-Click Install Prompt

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

## 暂停、撤回与卸载 / Pause, Rollback & Uninstall

- 撤回最近一次自动进化：对 Agent 说「撤回上一条进化」（执行 `node scripts/growth.mjs revert --last`）。
- 撤回指定条目：说「删掉那条 ×××」（执行 `node scripts/growth.mjs revert --id <ID>` 按快照原子恢复）。
- 暂停 / 恢复收录：说「停止收录」（`node scripts/growth.mjs pause`）或「恢复收录」（`node scripts/growth.mjs resume`）。
- 解除跨目录锚点：删除 `~/.targeted-resume-workspace`。
- 卸载环境与全部清除：删除工作区 `.conda/`、`.cache/`，或删除整个工作区目录及已挂载宿主技能目录中的 `targeted-resume/`。
