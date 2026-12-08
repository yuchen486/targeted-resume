# Codex 日常对话自动收录

## 问题与根因

2026-12-07 登记。早期部署可通过 CLI 或 MCP 手动入箱、合并和回滚。技能入口负责定位部署工作区，CLI 和 MCP 提供写入操作。两者之间缺少对普通聊天消息的事件订阅。即使经历库已开启收录，日常聊天也需要 Agent 显式调用写入接口。

## 解决方案

从部署目录运行 `scripts/install-codex-capture.mjs`，在 `$CODEX_HOME/hooks.json`（默认 `~/.codex/hooks.json`）注册 `UserPromptSubmit` 钩子。安装程序保留已有钩子，重复运行时保留一份 `Targeted Resume career capture` 条目。

用户提交消息时，`scripts/codex-capture.mjs` 在本地检查开关和消息。符合条件的消息以第一人称说明一项已完成的工作，并附一个可访问的本地文件绝对路径。钩子检查文件是否存在，写入一条 `pending` 记录，包含成果陈述、会话 ID、轮次 ID 和文件路径。同一会话中相同陈述和路径的重复提交在写入锁内去重。成果归属与文件内容在待核阶段复核。核实后整理事实补丁，再合并到 `private/profile.json`。

## 安装与启用

1. 在开发目录运行 `ensure-fonts.mjs`、`audit-copy.mjs`、`acceptance.mjs` 和 `build.mjs`。通过后将变更同步到部署目录。
2. 在部署目录运行 `node scripts/install-codex-capture.mjs`。Windows 可用部署区的 `.\.conda\targeted-resume\node.exe` 替代 `node`。
3. 在 Codex CLI 输入 `/hooks`，审阅并信任 `Targeted Resume career capture`。检查命令中的 Node 和脚本均指向预期部署目录。Codex 列出此条目的 `trusted` 状态后，普通消息即可触发该命令。
4. 在部署目录运行 `node scripts/growth.mjs status`，确认 `profileExists` 和 `inboxExists` 均为 `true`。需要开启收录时，运行 `node scripts/growth.mjs resume`。运行 `node scripts/growth.mjs pause` 可随时暂停。
5. 在本机普通项目聊天提交一条真实成果。例如「我完成了回归验收，报告在 “D:/project/out/report.md”。」使用实际成果和实际文件，含空格的路径用引号或反引号包住。
6. 从部署目录运行 `node scripts/growth.mjs list --status pending` 和 `node scripts/growth.mjs status`。待核数应增加一条，正式事实数保持原值。核实后可用 `node scripts/growth.mjs merge --id <条目ID> --fact-json <补丁文件>` 合并。测试记录可用 `node scripts/growth.mjs revert --id <条目ID>` 撤销。

## 验收与排查

| 场景 | 预期 |
| --- | --- |
| 普通聊天报告本人已完成的成果，附实际本地文件 | 自动新增一条带会话、轮次和文件路径的待核记录 |
| 同一会话重复提交同一陈述及路径 | 待核箱仍只有一条对应记录 |
| 普通问答、未来计划、他人成果或缺失文件 | 待核数保持原值 |
| 已信任钩子，经历库处于暂停 | 待核数保持原值，`growth status` 显示 `capturePaused: true` |
| 收录已开启，Codex 钩子待信任 | 从 `/hooks` 审阅信任状态。新建会话后重试 |
| 只在助手回复中出现的成果、旧聊天补录 | 目前通过人工核实和手动入箱处理 |

## 本机验收记录

2026-12-07，Windows，Codex CLI 0.174.0。开发与部署目录均通过字体检查、文案审计、项目验收与构建。回归包含暂停、重复提交、负例过滤和重复安装。

1. 隔离测试用 Codex 原生对话事件自动写入一条待核记录。
2. 用户审阅并信任实际部署钩子后，通过 Codex 的 `hooks/list` 确认实际配置为 `enabled: true` 和 `trustStatus: trusted`。
3. 临时开启正式库收录，用相同用户配置启动原生 Codex CLI，提交一条带本地测试报告路径的普通消息。待核数由 **0 → 1**，记录包含会话 ID、轮次 ID 和交付物路径。正式底稿保持 **10 条**，校验结果确认文件内容一致。
4. CLI 测试完成后撤销测试记录，恢复测试前的暂停状态，待核数回到 **0**。
5. 同日在本机 Codex 桌面端新建普通项目聊天。开启收录后确认基线为待核 **0 条**、正式履历 **10 条**。单独提交一条带真实本地交付文件的工作复盘消息，待核数变为 **1 条**。该条的会话 ID、轮次 ID、文件路径和自动生成的条目 ID 均通过核对，正式底稿的 SHA-256 与基线一致。验收记录保留在部署库，供后续核实。
