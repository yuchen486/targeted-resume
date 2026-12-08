# 自增长与跨会话经历维护（growth）

经用户授权后，本地与在线宿主均可通过 `scripts/growth.mjs` 或 MCP `growth_manage` 以原子锁安全维护 `private/growth-inbox.json` 与 `private/profile.json`。不同宿主在普通聊天中是否自动触发收录取决于宿主机制，项目按四层能力明确划分边界。

## 四层跨会话收录能力边界

| 层级 | 触发机制 | 适用宿主与实测状态 | 推荐配置 |
| --- | --- | --- | --- |
| **L1 本地原生事件钩子** | 宿主在用户提交消息时触发 `UserPromptSubmit` 本地脚本，筛选第一人称已完成成果 + 可核验本地文件或公开 `https://` 链接，直接写入待核箱 | **OpenAI Codex**（Windows CLI 与桌面端已实测通过）；**Claude Code**（提供同源安装入口，启用后按本机自验） | 运行 `node scripts/install-capture-hooks.mjs --host codex`（或 `claude` / `all`），详见 [本地对话自动收录指南](../../../../docs/codex-automatic-capture.md) |
| **L2 MCP + 宿主持久指令 / 记忆** | 宿主加载 MCP `initialize.instructions` 或用户一次性保存持久收录指令/记忆，新对话自动按规则调用 `growth_manage(action="add", ifAbsent=true, skipIfPaused=true)` | 支持持久系统指令或长期记忆的 MCP/OpenAPI 宿主（Muse、Coze/Dify 自定义智能体、支持持久记忆的 Dot/豆包配置） | 从 [多端互联指南](../../../../docs/multi-agent-connect.md) 复制持久策略卡，或通过 MCP `prompts/get` 拉取 `career-capture-policy` |
| **L3 MCP + 当次会话规则** | 在当前对话先发一次收录规则，后续自然语言成果消息自动触发 `growth_manage(action="add")` 并跳过计划 | **ChatGPT Dots**（2026-12-08 DQ-1208-QA-N3/N4 实测通过；跨新对话持久性需按账号记忆能力复测） | 发送 [Dots 会话规则卡](../../../../docs/multi-agent-connect.md#3-chatgpt-dots) |
| **L4 显式 CLI / MCP / REST 收录** | 用户或 Agent 显式执行 `growth.mjs add`、`growth_manage` 或 `POST /api/v1/growth` | **全部本地与在线宿主**（100% 确定性兜底） | 随时可用，支持 `--if-absent` 与 `--skip-if-paused` 幂等写入 |

## 跨目录工作区定位

- 部署目录完成验收与构建后运行 `node scripts/link-agents.mjs`，把纯轻链接转发桩挂载到本机已装宿主（Codex 与通用 Agent 共用 `~/.agents/skills/targeted-resume/`，Claude Code 用 `~/.claude/skills/`，WorkBuddy/Qoder/Qwen/Cursor/Windsurf/Trae 各自挂载）并将部署工作区绝对路径写入 `~/.targeted-resume-workspace`。
- 开发目录根部可放置空文件 `.targeted-resume-development`，自动拦截 `link-workspace`、`link-agents.mjs`、`setup-env.*` 挂载与钩子安装，避免覆盖个人运行工作区。
- 在任意其他项目目录执行命令时，`scripts/growth.mjs` 按优先级自动定位工作区：`--workspace` → 环境变量 `TARGETED_RESUME_WORKSPACE` → `~/.targeted-resume-workspace` → 当前仓库根目录。
- Windows PowerShell 或 `conda run` 环境下直接调用 `node <工作区>/scripts/growth.mjs ...`，避免 `npm run growth --` 的 `--` 被壳层吞掉。

## 收录、暂停、合并与回滚 CLI

1. **初始化与查看状态**：
   - `node scripts/growth.mjs init`（若缺失则创建 `private/growth-inbox.json`，默认 `capturePaused: false`）。
   - `node scripts/growth.mjs status`（查看工作区路径、暂停状态、待核/已合并计数与底稿条目数）。
2. **捕获高竞争力事实**（`capturedAt` 自动写入本地日历日期 `YYYY-MM-DD`）：
   `node scripts/growth.mjs add --id <稳定ID> --source "<真实来源>" --excerpt "<原始摘录或忠实转述>" [--fact-json <JSON或文件>] [--if-absent] [--skip-if-paused]`
3. **查看待核清单**：`node scripts/growth.mjs list --status pending`。
4. **核实合并入底稿**：`node scripts/growth.mjs merge --id <稳定ID> [--fact-json <JSON或文件>] [--force]`。自动保存合并前快照，遇到同 `detailId` 冲突默认拒绝覆盖（须确认后加 `--force` 或改用新 `detailId`）。
5. **暂停与恢复收录**：
   - 用户说「停止收录」时执行 `node scripts/growth.mjs pause`（持久化 `capturePaused: true`，后续 `growth add` 自动拦截或按 `skipIfPaused` 静默跳过）。
   - 用户说「恢复收录」时执行 `node scripts/growth.mjs resume`。
6. **一键撤销回滚**：用户说「删掉那条 ×××」时执行 `node scripts/growth.mjs revert --id <稳定ID>`，自动移除收录项并按快照原子回滚 `private/profile.json`；否决未合并项执行 `node scripts/growth.mjs reject --id <稳定ID>`。

## 运行边界

- 只收录与职业建档、能力证明和岗位交付直接相关的已完成、可核实事实；跳过计划、猜测、无关闲聊与敏感凭据/隐私数据。
- 自动收录只进入 `pending` 待核箱，不得自动合并进 `private/profile.json`；导出前必须执行 `node scripts/audit-copy.mjs` 校验直接联系方式、岗位竞争力改写与非照抄底稿。
- 未经授权或处于 `capturePaused: true` 时不主动跨会话收录；`private/` 留在本地工作区且 Git 忽略，不进入公开发布包。
- 检索岗位要求时只发送公开公司、岗位、地区或业务关键词。
