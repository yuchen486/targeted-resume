# 自增长与跨会话经历维护（growth）

经用户通过 [INSTALL_PROMPT.md](../../INSTALL_PROMPT.md) 授权后，本套件在**其他对话与日常任务**中持续沉淀简历资产，让经历库随项目推进自动变强，投递新岗位时无需从零整理。

## 收录与合并契约

1. **捕获高竞争力事实**：当对话中出现可核实的新成果——项目上线、架构重构、实测性能指标、上游开源 PR 合入、专利受理、论文录用/发表、竞赛奖项、客户验收、新角色或联系方式更新——立即提取原子事实。
2. **落点**：写入本机工作区 `private/growth-inbox.json`（模板见 [examples/growth-inbox.json](../../examples/growth-inbox.json)）。首次使用时从模板复制；该文件被 Git 忽略。
3. **条目结构**（`intakeLog`）：
   - `id`：稳定 ID（新事实起新 ID，补充或升级已有经历沿用原 `factId` / `detailId`）
   - `capturedAt`：ISO 日期
   - `source`：真实来源（对话主题 / 文件名 / 仓库 PR / URL）
   - `excerpt`：原始摘录或忠实转述
   - `status`：`pending`（待核）→ `merged`（已合并入底稿）或 `rejected`（已否决）
4. **合并与升级**：核实后拆成可复用 `detailId` 并入 `private/profile.json`，原 `intakeLog` 标 `merged`。遇到口径冲突时保留双版并标 `pending`，不静默覆盖。
5. **审计与撤销**：每条记录保留来源与日期；用户说「删掉那条」即删除条目并回滚已合并事实。`private/` 仅留本机，不进入任何发布清单。

## 运行边界

- 只收录与履历构建、能力证明和求职交付直接相关的事实；跳过无关闲聊。
- `pending` 条目核实后再进入 PDF；导出前执行 `npm run audit:copy` 检验表达力度。
- 未经安装 prompt 授权时，仅在用户主动提供材料时收录。
- 检索岗位要求时只发送公开公司、岗位或业务关键词，不发送私人信息。
