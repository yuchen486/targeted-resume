# 自增长与跨会话经历维护（growth）

经用户通过 [README.md](../../README.md) 顶部一键安装提示词或 [INSTALL_PROMPT.md](../../INSTALL_PROMPT.md) 授权后，本套件在**其他对话与日常任务**中持续沉淀简历资产，通过 `npm run growth` 原子化维护经历库。

## 跨目录工作区定位

- 安装时将 `skills/targeted-resume/` 同步到全局技能目录（如 `~/.codex/skills/targeted-resume/` 或 `~/.agents/skills/targeted-resume/`），并执行 `npm run growth -- link-workspace` 把专属工作区绝对路径写入 `~/.targeted-resume-workspace`。
- 在任意其他项目目录执行命令时，`scripts/growth.mjs` 按优先级自动定位工作区：`--workspace` → 环境变量 `TARGETED_RESUME_WORKSPACE` → `~/.targeted-resume-workspace` → 当前项目目录。

## 收录、合并与撤销 CLI

1. **初始化收录箱**：`npm run growth -- init`（若缺失则创建 `private/growth-inbox.json`）。
2. **捕获高竞争力事实**：对话中出现可核实的新成果（项目上线、实测指标、上游 PR 合入、专利受理、论文发表、竞赛奖项、客户验收、角色或联系方式更新）时执行：
   `npm run growth -- add --id <稳定ID> --source "<真实来源>" --excerpt "<原始摘录或忠实转述>" [--fact-json <JSON或文件>]`
3. **查看待核清单**：`npm run growth -- list --status pending`。
4. **核实合并入底稿**：`npm run growth -- merge --id <稳定ID> [--fact-json <JSON或文件>]`。工具自动保存合并前快照，遇到同 `detailId` 冲突默认拒绝覆盖（须人工确认后 `--force` 或改新 `detailId`）。
5. **一键撤销回滚**：用户说「删掉那条 ×××」时执行 `npm run growth -- revert --id <稳定ID>`，自动删除收录并按快照回滚 `private/profile.json`；否决待核项执行 `npm run growth -- reject --id <稳定ID>`。

## 运行边界

- 只收录与履历构建、能力证明和求职交付直接相关的事实；跳过无关闲聊。
- `pending` 条目核实后再进入 PDF；导出前执行 `npm run audit:copy` 检验反防御表达、直接联系方式与照抄率。
- 未经安装 prompt 授权时，仅在用户主动提供材料时收录；`private/` 留在工作区且 Git 忽略，不进入发布包。
- 检索岗位要求时只发送公开公司、岗位或业务关键词。
