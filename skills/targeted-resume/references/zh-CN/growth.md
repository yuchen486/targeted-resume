# 自增长与跨会话经历维护（growth）

经用户通过 [README.md](../../../../README.md) 顶部一键安装提示词或 [INSTALL_PROMPT.md](../../../../INSTALL_PROMPT.md) 授权后，宿主 Agent 在**日常其他对话与项目任务**中持续沉淀可核实的职业成果，通过 `scripts/growth.mjs` 原子化维护经历库。

## 跨目录工作区定位

- 安装时将 `skills/targeted-resume/` 同步到宿主全局技能目录（如 `~/.codex/skills/targeted-resume/`、`~/.claude/skills/targeted-resume/` 或 `~/.agents/skills/targeted-resume/`），并执行 `node scripts/growth.mjs link-workspace` 把专属工作区绝对路径写入 `~/.targeted-resume-workspace`。
- 在任意其他项目目录执行命令时，`scripts/growth.mjs` 按优先级自动定位工作区：`--workspace` → 环境变量 `TARGETED_RESUME_WORKSPACE` → `~/.targeted-resume-workspace` → 当前仓库根目录。
- Windows PowerShell 或 `conda run` 环境下建议直接调用 `node <工作区>/scripts/growth.mjs ...`（或工作区 `.conda/targeted-resume` 内的 `node`），避免 `npm run growth --` 的 `--` 被壳层吞掉。

## 收录、暂停、合并与回滚 CLI

1. **初始化与查看状态**：
   - `node scripts/growth.mjs init`（若缺失则创建 `private/growth-inbox.json`，默认 `capturePaused: false`）。
   - `node scripts/growth.mjs status`（查看工作区路径、暂停状态、待核/已合并计数与底稿条目数）。
2. **捕获高竞争力事实**：日常对话中出现可核实的新成果（项目上线、实测指标、上游 PR 合入、专利受理、论文发表、竞赛奖项、教学微课成品、客户验收、角色或联系方式更新）时执行：
   `node scripts/growth.mjs add --id <稳定ID> --source "<真实来源>" --excerpt "<原始摘录或忠实转述>" [--fact-json <JSON或文件>]`
3. **查看待核清单**：`node scripts/growth.mjs list --status pending`。
4. **核实合并入底稿**：`node scripts/growth.mjs merge --id <稳定ID> [--fact-json <JSON或文件>]`。自动保存合并前快照，遇到同 `detailId` 冲突默认拒绝覆盖（须确认后加 `--force` 或改用新 `detailId`）。
5. **暂停与恢复收录**：
   - 用户说「停止收录」时执行 `node scripts/growth.mjs pause`（持久化 `capturePaused: true`，后续 `growth add` 自动拦截）。
   - 用户说「恢复收录」时执行 `node scripts/growth.mjs resume`。
6. **一键撤销回滚**：用户说「删掉那条 ×××」时执行 `node scripts/growth.mjs revert --id <稳定ID>`，自动移除收录项并按快照原子回滚 `private/profile.json`；否决未合并项执行 `node scripts/growth.mjs reject --id <稳定ID>`。

## 运行边界

- 只收录与职业建档、能力证明和岗位交付直接相关的可核实事实；跳过无关闲聊。
- `pending` 条目经核实合并后再进入简历 PDF；导出前必须执行 `node scripts/audit-copy.mjs` 校验反防御表达、直接联系方式与非照抄改写。
- 未经授权或处于 `capturePaused: true` 时不主动跨会话收录；`private/` 留在本地工作区且 Git 忽略，不进入公开发布包。
- 检索岗位要求时只发送公开公司、岗位、地区或业务关键词。
