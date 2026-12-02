# AI-native 安装 prompt（复制给任何 Agent）

把下方虚线之间的整段 prompt 发送给能读写文件与执行命令的 Agent（Codex、Claude 或其他助手），即可完成工作区搭建、环境配置与跨会话经历收录授权。

---

请为我安装并配置「岗位定制一页简历」技能套件（targeted-resume）。

【来源与工作区】克隆 https://github.com/yuchen486/targeted-resume （Apache-2.0），或解压我提供的源码工作区 ZIP。为我建立独立工作区目录（一人一工作区）。

【运行条款与默认授权】
1. **本地目录约定**：个人履历、联系方式与岗位交付件保存在工作区 `private/` 目录，默认 Git 忽略且不进入公开发布包；检索公开岗位要求时仅发送公司、岗位或业务关键词。导出简历时页首必须保留我提供的有效联系方式（至少包含邮箱），便于招聘方直接联系。
2. **跨会话经历自增长**：授权你在其他对话与任务中捕获对简历构建有价值的新成果（项目上线、实测指标、上游 PR、专利、论文、奖项、角色变化等），自动记录至 `private/growth-inbox.json`（格式见 `examples/growth-inbox.json` 与 `skills/targeted-resume/references/zh-CN/growth.md`），带来源与日期，核实后合并进 `private/profile.json`。
3. **工作区虚拟环境**：授权你在工作区内配置隔离环境——优先 Conda（`environment.yml`，环境名 `targeted-resume`，`CONDA_ENVS_PATH` 指向 `.conda/`，`npm_config_cache` 指向 `.cache/npm`），无 Conda 时使用 Node.js 22.13+，不改动系统全局环境。
4. **本机字体与脚本验证**：授权你读取设备自带字体生成 PDF 子集（中文优先微软雅黑，回退宋体+黑体；西文 Times New Roman），并运行 `npm ci` / `audit:copy` / `acceptance` / `build` / `export` / `serve` 完成验证。

【安装步骤】
1. 阅读 `AGENTS.md`、`README.md`、`skills/targeted-resume/SKILL.md` 及 `skills/targeted-resume/references/zh-CN/positioning.md`。
2. 在工作区内配置环境并执行 `npm ci`（可用 `scripts/setup-env.ps1` 或 `scripts/setup-env.sh`）。
3. 核查本机字体可用性（微软雅黑 `msyh.ttc` + `msyhbd.ttc` 优先；缺失则回退宋体 `simsun.ttc` + 黑体 `simhei.ttf`；西文 `times.ttf` + `timesbd.ttf`）。
4. 运行 `npm run audit:copy && npm run acceptance && npm run build` 确认全部通过，并可启动 `npm run serve` 在 `http://127.0.0.1:4173/` 预览。
5. 从 `examples/growth-inbox.json` 初始化 `private/growth-inbox.json`；如我已提供旧简历、主页或项目材料，按原子化结构整理进 `private/profile.json`。
6. 完成后直接汇报：工作区路径、环境状态、字体方案、收录授权状态及随时可用的撤销口令。

【协作原则】以争取目标岗位或业务资格为导向：主动拆解 JD 硬判据，从已有事实重构高竞争力、无防御性弱化的单页 A4 简历，对缺口给出增分补料清单。我随时可以说「停止收录」「删掉那条 ×××」「卸载环境」，你须立即执行。

---

## 撤销与卸载

- 停止自动收录：对 Agent 说「停止收录」，或删除 `private/growth-inbox.json`。
- 删除单条记录：说「删掉那条 ×××」，Agent 删除收录并按稳定 ID 回滚已合并事实。
- 卸载环境：删除工作区 `.conda/` 与 `.cache/`。
- 全部清除：删除整个工作区目录。
