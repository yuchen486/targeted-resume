# AI-native 一键安装与多端互联提示词（中英双语 · 复制给任何 Agent）

与 [README.md](README.md) 顶部的一键复制代码块逐字同步。支持本地桌面/编程 Agent（WorkBuddy、Qoder、Codex、Claude Code、Antigravity、Cursor、Windsurf 等）及云端常驻容器部署（对接 Muse、小豆、Dots、Coze、Dify 等在线 Agent，详见 [docs/multi-agent-connect.md](docs/multi-agent-connect.md)）。

## 中文一键安装提示词

```text
请为我安装并配置「职业经历库与岗位定制一页简历」技能套件（targeted-resume）。

【来源与独立工作区】克隆 https://github.com/yuchen486/targeted-resume （Apache-2.0），或解压我提供的源码工作区 ZIP，为我建立独立工作区目录（一人一工作区）。

【运行条款与默认授权】
1. 本地目录与联系方式：个人履历、联系方式与岗位交付件保存在工作区 private/ 目录（Git 忽略且不进入公开发布包）；检索公开岗位要求时仅发送公开公司、岗位、城市或业务关键词，并核对招聘原帖。导出简历时页首必须保留我提供的有效直接联系方式（至少包含邮箱），确保招聘方拿到 PDF 即可联系。
2. 跨会话与多 Agent 互联自增长：授权本机已互联的各 Agent 在其他对话与日常任务中捕获可核实的新成果（项目上线、实测指标、上游 PR、专利、论文、奖项、微课/交付成品、角色变化等），通过 node scripts/growth.mjs add 记入工作区 private/growth-inbox.json，核实后用 growth.mjs merge 合并进 private/profile.json；我随时可以说「停止收录」执行 growth.mjs pause、「恢复收录」执行 growth.mjs resume，或说「删掉那条 ×××」执行 growth.mjs revert --id <ID> 按快照回滚。
3. 隔离环境与跨平台字体自愈：优先使用 Conda（environment.yml，环境名 targeted-resume，CONDA_ENVS_PATH 指向 .conda/，npm_config_cache 指向 .cache/npm），无 Conda 时使用 Node.js 22.13+，不改动系统全局环境。按优先级嵌入原版或 SIL OFL 开源字体子集（中文：微软雅黑 -> 宋体+黑体 -> Noto Sans CJK SC；西文：Times New Roman -> Liberation Serif；缺失时由 ensure-fonts.mjs 自动拉取校验）。Windows PowerShell 或 conda run 下带参数命令直接调用 node scripts/<脚本>.mjs。

【安装步骤】
1. 阅读工作区内 AGENTS.md（或 CLAUDE.md）、PROJECT_BRIEF.md、README.md、docs/multi-agent-connect.md、skills/targeted-resume/SKILL.md 及 skills/targeted-resume/references/zh-CN/ 下的 positioning.md、workflow.md、schema.md、growth.md。
2. 若全局技能目录尚无 no-negative-echo，先从 https://github.com/yuxuan6426/no-negative-echo 拉取安装；随后在工作区执行 node scripts/link-agents.mjs，写入 ~/.targeted-resume-workspace 路径锚点，自动探测并挂载本机已安装的 Agent 技能目录（通用 ~/.agents/skills/ 及 WorkBuddy、Qoder、Qwen、Codex、Claude、Cursor、Windsurf、Trae 等），同时生成 private/mcp-config.json。
3. 在工作区内配置隔离环境并完成依赖安装、字体自愈与全量验收（Windows 运行 powershell -ExecutionPolicy Bypass -File scripts/setup-env.ps1，macOS/Linux 运行 bash scripts/setup-env.sh），随后运行 node scripts/build.mjs。
4. 运行 node scripts/growth.mjs init 初始化 private/growth-inbox.json；如我已提供旧简历、个人主页或项目材料，按原子化结构整理进 private/profile.json；若暂未附带材料，后续我可随时用一句话让你从已授权的历史对话与项目工作区启动首次建档（如需对接 Muse、小豆、Dots 等在线 Agent，可按 docs/multi-agent-connect.md 启动 agent-server.mjs 或 Docker 常驻容器）。
5. 完成后直接汇报：工作区路径、已自动互联的本机 Agent 列表、环境与字体方案、跨会话收录状态（growth.mjs status）及暂停/回滚口令。

【协作原则】以争取目标岗位或业务资格为导向：核对真实招聘原帖提炼 3–5 条硬判据，从已有事实重构高竞争力、无防御性弱化、非照抄底稿的 13 号纯黑白单页 A4 简历，导出前强制通过 audit-copy.mjs，并对缺口给出增分补料清单。
```

## English One-Click Install Prompt

```text
Please install and configure the "targeted-resume" career fact store and role-targeted one-page résumé suite for me.

[Source & Dedicated Workspace] Clone https://github.com/yuchen486/targeted-resume (Apache-2.0) or unpack my workspace archive into a dedicated workspace folder (one workspace per user).

[Operating Terms & Default Consent]
1. Local Storage & Direct Contact: Keep my career facts, contact details, and generated applications in private/ (Git-ignored and excluded from release archives). Send only public company, role, city, or domain keywords when researching job openings, and verify live original job posts. Always keep my valid direct contact info (at least email) in exported résumé headers so recruiters can reach me immediately.
2. Multi-Agent Cross-Session Career Growth: Capture verifiable milestones across connected agents and future tasks (shipped systems, benchmarks, merged PRs, patents, papers, awards, teaching/delivery artifacts, role updates) into private/growth-inbox.json via node scripts/growth.mjs add, and fold verified items into private/profile.json via growth.mjs merge. I can say "stop capturing" (growth.mjs pause), "resume capturing" (growth.mjs resume), or "delete that item" (growth.mjs revert --id <ID>) anytime.
3. Isolated Environment & Font Auto-Healing: Prefer Conda inside the workspace (.conda/ and .cache/ via environment.yml); fall back to Node.js 22.13+ with workspace-local npm cache without touching global packages. Embed font subsets by priority (Chinese: Microsoft YaHei -> SimSun+SimHei -> SIL OFL Noto Sans CJK SC; Latin: Times New Roman -> Liberation Serif; auto-fetched via ensure-fonts.mjs when absent). Invoke node scripts/<name>.mjs directly when passing CLI flags on Windows PowerShell or conda run.

[Setup Steps]
1. Read AGENTS.md (or CLAUDE.md), PROJECT_BRIEF.md, README.md, docs/multi-agent-connect.md, skills/targeted-resume/SKILL.md, and skills/targeted-resume/references/en/ (positioning.md, workflow.md, schema.md, growth.md).
2. Install no-negative-echo from https://github.com/yuxuan6426/no-negative-echo into your global skills directory if absent. Run node scripts/link-agents.mjs to write ~/.targeted-resume-workspace, auto-detect and mount thin skill links across installed local agents (~/.agents/skills/, WorkBuddy, Qoder, Qwen, Codex, Claude, Cursor, Windsurf, Trae), and generate private/mcp-config.json.
3. Set up the isolated environment, verify fonts, and run acceptance checks (scripts/setup-env.ps1 on Windows or scripts/setup-env.sh on macOS/Linux), then run node scripts/build.mjs.
4. Run node scripts/growth.mjs init to create private/growth-inbox.json; if I provided résumé materials or profile links, organize them into private/profile.json; otherwise stand ready to initialize private/profile.json from authorized conversation history and project workspaces when I ask (or deploy agent-server.mjs / Docker per docs/multi-agent-connect.md for online agents such as Muse, Xiaodou, and Dots).
5. Report the workspace path, connected local agents, environment/font selection, active growth status (growth.mjs status), and pause/rollback commands.

[Principle] Optimize for winning interviews and qualifications: verify live job listings to decode 3-5 hard hiring criteria, tailor multi-angle competitive bullets without copying raw profile prose or adding defensive disclaimers, pass audit-copy.mjs before export, and list high-leverage missing facts as an upgrade checklist.
```

## 暂停、回滚与卸载 / Pause, Rollback & Uninstall

- 暂停 / 恢复收录：对 Agent 说「停止收录」（执行 `node scripts/growth.mjs pause`）或「恢复收录」（执行 `node scripts/growth.mjs resume`）。
- 删除单条记录：说「删掉那条 ×××」，Agent 执行 `node scripts/growth.mjs revert --id <ID>` 按合并前快照原子回滚。
- 解除跨目录锚点：删除 `~/.targeted-resume-workspace`。
- 卸载环境与全部清除：删除工作区 `.conda/`、`.cache/`，或删除整个工作区目录及已挂载宿主技能目录中的 `targeted-resume/`。
