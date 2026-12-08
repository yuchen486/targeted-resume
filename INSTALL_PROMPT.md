# AI-native 一键安装与多端互联提示词（中英双语 · 复制给任何 Agent）

与 [README.md](README.md) 顶部的一键复制代码块逐字同步。支持本地桌面/编程 Agent（WorkBuddy、Qoder、Codex、Claude Code、Antigravity、Cursor、Windsurf 等）及云端常驻容器部署（对接 Muse、小豆、Dots、Coze、Dify 等在线 Agent，详见 [docs/multi-agent-connect.md](docs/multi-agent-connect.md)）。

## 中文一键安装提示词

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

## English One-Click Install Prompt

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

## 暂停、回滚与卸载 / Pause, Rollback & Uninstall

- 暂停 / 恢复收录：对 Agent 说「停止收录」（执行 `node scripts/growth.mjs pause`）或「恢复收录」（执行 `node scripts/growth.mjs resume`）。
- 删除单条记录：说「删掉那条 ×××」，Agent 执行 `node scripts/growth.mjs revert --id <ID>` 按合并前快照原子回滚。
- 解除跨目录锚点：删除 `~/.targeted-resume-workspace`。
- 卸载环境与全部清除：删除工作区 `.conda/`、`.cache/`，或删除整个工作区目录及已挂载宿主技能目录中的 `targeted-resume/`。
