# 自生长自进化与原子回退契约（`self-evolution`）

## 核心原则：先自进化，长歪随时回退

自进化不再把用户卡在「先入待核箱、再人工审批合并」的流程里。经用户首次安装授权后，日常捕获的可核实成果**默认直接原子写入 `private/profile.json`**，并在演化账本 `private/growth-inbox.json` 自动保存修改前的 `previousSnapshot` 与完整来源 `provenance`。如果某条成果收录偏差或「长歪了」，用户只需说一句「撤回刚才那条」或「删掉那条 ×××」，执行 `growth.mjs revert --last` 或 `growth.mjs revert --id <ID>` 即可无损恢复原状。

## 四层跨宿主自进化能力

| 层级 | 触发机制 | 适用宿主与默认行为 |
| --- | --- | --- |
| **L1 本地原生事件钩子** | `UserPromptSubmit` 钩子自动识别真实项目工作区中的第一人称已完成成果（含本地文件、公开 `https://` 链接或当前工作区上下文），直接调用 `evolveGrowthEntry` 写入 `profile.json` | **OpenAI Codex**（已实测）与 **Claude Code**（支持安装）；执行 `node scripts/install-capture-hooks.mjs --host codex\|claude\|all --verify` 一键安装并跑通自检 |
| **L2 MCP + 宿主持久指令 / 记忆** | 宿主加载 MCP `initialize.instructions` 或用户一次性保存持久规则，自然对话中直接调用 `growth_manage(action="evolve", ifAbsent=true, skipIfPaused=true, project=..., harness=..., model=...)` | Muse、Coze / Dify、支持持久记忆的 ChatGPT Dots 与豆包桌面端 |
| **L3 MCP + 当次会话规则** | 在会话首条发送策略卡（或通过 `prompts/get("career-capture-policy")` 拉取），当前会话自然成果自动调用 `growth_manage(action="evolve")` | ChatGPT Dots（会话级兼容） |
| **L4 显式 CLI / MCP / REST** | 随时调用 `node scripts/growth.mjs evolve` / `growth_manage` / `POST /api/v1/growth` | 全部本地与在线宿主（支持 `--pending` 显式暂存待核） |

## 首次安装必跑的自进化闭环自检

首次部署时，安装 Agent 必须验证本宿主自进化链路真实可用：

1. 本地 Codex / Claude Code：执行 `node scripts/install-capture-hooks.mjs --host <宿主> --verify`（自动在隔离沙箱跑通 `UserPromptSubmit -> evolve -> 校验 provenance -> revert --last 还原`）。
2. 所有宿主通用闭环自检（部署目录存在 `profile.json` 或初始化后）：
   ```bash
   node scripts/growth.mjs evolve --id install-smoke-check --project targeted-resume --harness "<当前Harness全称>" --model "<当前模型全称>" --source "install-smoke-check" --excerpt "完成安装并打通自进化链路"
   node scripts/growth.mjs revert --id install-smoke-check
   ```
3. 自检通过后直接回报：**自进化链路已打通**（附生效方式与「停止收录 / 恢复收录 / 撤回刚才那条」口令）。

## 控制与回退口令

- **撤回刚收录的条目**：`node scripts/growth.mjs revert --last`（或按 ID `revert --id <ID>`）
- **暂停 / 恢复自进化**：`node scripts/growth.mjs pause` / `node scripts/growth.mjs resume`
- **查看演化历史与溯源**：`node scripts/growth.mjs list --status evolved`
- **运行边界**：继续拦截疑问句、未来计划、无关闲聊、凭据与隐私数据；`private/` 保持本地与 Git 忽略。
