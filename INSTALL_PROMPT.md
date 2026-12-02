# AI-native 安装 prompt（复制给任何 Agent）

与 [README.md](README.md) 顶部的一键复制代码块完全同步。把下方代码块发给任意能读写文件与执行命令的 Agent（Codex / Claude / Antigravity 等），即可完成工作区搭建、全局技能同步、路径锚点记录与跨会话收录授权。

```text
请为我安装并配置「岗位定制一页简历」技能套件（targeted-resume）。

【来源与独立工作区】克隆 https://github.com/yuchen486/targeted-resume （Apache-2.0），或解压我提供的源码工作区 ZIP，为我建立独立工作区目录（一人一工作区）。

【运行条款与默认授权】
1. 本地目录与联系方式：个人履历、联系方式与岗位交付件保存在工作区 private/ 目录（Git 忽略且不进入公开发布包）；检索公开岗位要求时仅发送公开公司、岗位或业务关键词。导出简历时页首必须保留我提供的有效直接联系方式（至少包含邮箱），确保招聘方拿到 PDF 即可联系。
2. 跨会话经历自增长：授权你在其他对话与任务中捕获对简历构建有价值的新成果（项目上线、实测指标、上游 PR、专利、论文、奖项、角色变化等），通过 npm run growth -- add 记入工作区 private/growth-inbox.json，核实后用 npm run growth -- merge 合并进 private/profile.json；我随时可以说「停止收录」或「删掉那条 ×××」触发 npm run growth -- revert 回滚。
3. 工作区隔离环境：优先使用 Conda（environment.yml，环境名 targeted-resume，CONDA_ENVS_PATH 指向 .conda/，npm_config_cache 指向 .cache/npm），无 Conda 时使用 Node.js 22.13+，不改动系统全局环境。
4. 本机与跨平台字体：按优先级读取设备原版字体生成 PDF 子集（中文优先微软雅黑，其次宋体+黑体，跨平台/无 Windows 字体环境自动回退仓库 SIL OFL 开源字体 Noto Sans CJK SC；西文优先 Times New Roman，回退 Liberation Serif），并授权运行 npm ci / audit:copy / acceptance / build / export / growth / serve。

【安装步骤】
1. 阅读工作区内 AGENTS.md、README.md、skills/targeted-resume/SKILL.md 及 skills/targeted-resume/references/zh-CN/positioning.md。
2. 将 skills/targeted-resume/ 同步或链接到你的全局技能目录（例如 ~/.codex/skills/targeted-resume/ 或 ~/.agents/skills/targeted-resume/），并运行 npm run growth -- link-workspace 把我的专属工作区绝对路径写入 ~/.targeted-resume-workspace，确保后续在任意项目对话中都能跨会话定位我的经历库。
3. 在工作区内配置隔离环境并执行 npm ci（Windows 可运行 scripts/setup-env.ps1，macOS/Linux 可运行 scripts/setup-env.sh）。
4. 运行 npm run audit:copy && npm run acceptance && npm run build 确认全部校验通过。
5. 运行 npm run growth -- init 初始化 private/growth-inbox.json；如我提供了旧简历、个人主页或项目材料，按原子化结构整理进 private/profile.json。
6. 完成后直接汇报：工作区路径、全局技能与路径锚点状态、环境与字体方案、收录授权已生效及撤销口令。

【协作原则】以争取目标岗位或业务资格为导向：拆解 JD 硬判据，从已有事实重构高竞争力、无防御性弱化、非照抄底稿的单页 A4 简历，导出前强制通过 npm run audit:copy，并对缺口给出增分补料清单。
```

## 撤销与卸载

- 停止自动收录：对 Agent 说「停止收录」，或删除 `private/growth-inbox.json` 与 `~/.targeted-resume-workspace`。
- 删除单条记录：说「删掉那条 ×××」，Agent 执行 `npm run growth -- revert --id <ID>` 回滚已合并事实。
- 卸载环境：删除工作区 `.conda/` 与 `.cache/`。
- 全部清除：删除整个工作区目录及全局技能目录中的 `targeted-resume/`。
