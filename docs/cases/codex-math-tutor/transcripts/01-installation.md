# 安装岗位定制简历技能

原始聊天：`codex://threads/01a23ace-5b4c-72c3-aeb3-5c349f3db858`

下列内容按原回合收录。正文与原有链接保持原样，成品副本可从案例入口打开。

[返回案例入口](../README.md)

## 第 1 回合 · 2026-12-03 15:28:52（北京时间）

### 用户

> 请为我安装并配置「岗位定制一页简历」技能套件（targeted-resume）。
>
> 【来源与独立工作区】克隆 https://github.com/yuchen486/targeted-resume （Apache-2.0），或解压我提供的源码工作区 ZIP，为我建立独立工作区目录（一人一工作区 D:\targeted-resume ）。
>
> 【运行条款与默认授权】
> 1. 本地目录与联系方式：个人履历、联系方式与岗位交付件保存在工作区 private/ 目录（Git 忽略且不进入公开发布包）；检索公开岗位要求时仅发送公开公司、岗位或业务关键词。导出简历时页首必须保留我提供的有效直接联系方式（至少包含邮箱），确保招聘方拿到 PDF 即可联系。
> 2. 跨会话经历自增长：授权你在其他对话与任务中捕获对简历构建有价值的新成果（项目上线、实测指标、上游 PR、专利、论文、奖项、角色变化等），通过 npm run growth -- add 记入工作区 private/growth-inbox.json，核实后用 npm run growth -- merge 合并进 private/profile.json；我随时可以说「停止收录」或「删掉那条 ×××」触发 npm run growth -- revert 回滚。
> 3. 工作区隔离环境：优先使用 Conda（environment.yml，环境名 targeted-resume，CONDA_ENVS_PATH 指向 .conda/，npm_config_cache 指向 .cache/npm），无 Conda 时使用 Node.js 22.13+，不改动系统全局环境。
> 4. 本机与跨平台字体：按优先级读取设备原版字体生成 PDF 子集（中文优先微软雅黑，其次宋体+黑体，跨平台/无 Windows 字体环境自动回退仓库 SIL OFL 开源字体 Noto Sans CJK SC；西文优先 Times New Roman，回退 Liberation Serif），并授权运行 npm ci / audit:copy / acceptance / build / export / growth / serve。
>
> 【安装步骤】
> 1. 阅读工作区内 AGENTS.md（或 CLAUDE.md）、README.md、skills/targeted-resume/SKILL.md 及 skills/targeted-resume/references/zh-CN/positioning.md。
> 2. 将 skills/targeted-resume/ 同步或链接到你的全局技能目录（如 ~/.codex/skills/targeted-resume/、~/.claude/skills/targeted-resume/ 或 ~/.agents/skills/targeted-resume/）；若全局技能目录尚无 no-negative-echo，同步从 https://github.com/yuxuan6426/no-negative-echo 拉取安装；随后在工作区运行 npm run growth -- link-workspace 把我的专属工作区绝对路径写入 ~/.targeted-resume-workspace，确保后续在任意项目对话中都能跨会话定位我的经历库。
> 3. 在工作区内配置隔离环境并执行 npm ci（Windows 可运行 scripts/setup-env.ps1，macOS/Linux 可运行 scripts/setup-env.sh）。
> 4. 运行 npm run audit:copy && npm run acceptance && npm run build 确认全部校验通过。
> 5. 运行 npm run growth -- init 初始化 private/growth-inbox.json；如我提供了旧简历、个人主页或项目材料，按原子化结构整理进 private/profile.json。
> 6. 完成后直接汇报：工作区路径、全局技能与路径锚点状态、环境与字体方案、收录授权已生效及撤销口令。
>
> 【协作原则】以争取目标岗位或业务资格为导向：拆解 JD 硬判据，从已有事实重构高竞争力、无防御性弱化、非照抄底稿的单页 A4 简历，导出前强制通过 npm run audit:copy，并对缺口给出增分补料清单。

### Codex · 进度

> 我会先查验源码和安装脚本，并使用 skill-installer 技能核对全局安装流程。之后我会配置独立工作区，逐项验证环境、构建和经历库。

### Codex · 进度

> 源码已拉取，`D:\targeted-resume` 当前为空，`no-negative-echo` 已安装。我会核对安装脚本的写入范围，以及跨会话收录、停止和回滚的具体行为。

### Codex · 进度

> 我已按项目要求加载 `no-negative-echo`。源码确认了 `growth revert` 按条目 ID 回滚。我会同时保存一个本地收录开关，让「停止收录」在后续聊天中继续生效。

### Codex · 进度

> 专属 Conda 环境已创建，确认命令使用的是工作区内的 Node.js 24.22.3 和 npm 11.19.1。全局技能也已同步，接下来核对依赖安装结果和单页 PDF 验收。

### Codex · 进度

> 三项项目校验均已通过，收录箱已初始化，从其他目录也能找到专属工作区。我发现刚才的 PowerShell 包装层吞掉了 npm 的参数分隔符，正在复验 Windows 下带参数的收录和回滚命令。

### Codex · 最终答复

> 已安装并验证 **targeted-resume v1.2.2**，专属工作区为 `D:\targeted-resume`。
>
> - **全局技能与路径锚点**　已同步到 `~/.codex/skills/targeted-resume/`，复用了已安装的 `no-negative-echo`。`~/.targeted-resume-workspace` 已写入专属路径，并从另一目录验证了定位。
> - **隔离环境与验收**　Conda 环境位于 `.conda\targeted-resume`，使用 Node.js 24.22.3、npm 11.19.1，npm 缓存位于 `.cache\npm`。`npm ci`、`audit:copy`、`acceptance` 和 `build` 均通过。
> - **PDF 字体**　本机样张已验证嵌入微软雅黑和 Times New Roman 字体子集。宋体＋黑体回退及跨平台的 Noto Sans CJK SC＋Liberation Serif 回退均通过单页 A4 验收。
>
> **跨会话收录已启用。** 已将授权和撤销规则加入本机 Codex 全局配置，`private/.growth-consent` 状态为 `active`。已用样例验证收录、合并和回滚。说「停止收录」可暂停后续收录，说「删掉那条 ×××」可按对应条目回滚。
>
> 个人收录箱 `private/growth-inbox.json` 已初始化，目前为空。本次未收到个人履历或邮箱，`private/profile.json` 待有真实材料时建立。个人资料和交付件保存在 Git 忽略的 `private/`，个人 PDF 导出前会通过文案审计并核对页首的有效邮箱。
