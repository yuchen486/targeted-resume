# 本地日常对话自动收录钩子（Codex 已实测 · 支持可选 Claude Code）

## 问题与机制

早期部署仅提供 CLI 与 MCP 的显式写入接口，技能入口负责定位部署工作区，但普通聊天消息与待核收录箱之间缺少本地事件订阅。通过为支持 `UserPromptSubmit` 钩子的本地 Agent 注册轻量脚本，即可在日常对话提交时本地筛选可核实成果并原子入箱。

## 解决方案与通用引擎

套件提供共享捕获核心 `scripts/prompt-capture.mjs` 与统一安装器 `scripts/install-capture-hooks.mjs`（同时保留 `scripts/codex-capture.mjs` 与 `scripts/install-codex-capture.mjs` 向后兼容入口）：

- **高信噪比筛选条件**：
  1. 消息包含明确的第一人称已完成陈述（支持句首简短寒暄或上下文过渡，如「顺便同步一下，我刚合入了…」）；
  2. 同时附带至少一项**可核验证据**：**本机真实存在的绝对文件路径**（自动排除隐藏点目录与私钥/凭据文件）**或干净的公开 `https://` 链接**（如 GitHub PR/Release/Commit、arXiv、DOI、公开文档等；自动排除 `localhost`/内网 IP、含 `token`/`key`/`sig` 等凭据查询参数的链接，以及私有聊天链接）；
  3. 自动拦截疑问句（`?`/`？`）、未来计划/未完成表述、纯第三人称陈述、假设/模拟样例词、敏感凭据与个人隐私（邮箱、手机号、密码、私钥等），并检查 `profileExists && inboxExists && !capturePaused`。
- **幂等与安全边界**：按 `session_id + claim + evidence` 生成 SHA-256 稳定指纹，通过 `ifAbsent: true` 与 `skipIfPaused: true` 在跨进程文件锁内去重；仅写入 `pending` 待核记录（记录本地日历日期 `capturedAt`），绝不自动合并进 `private/profile.json`。
- **开发目录保护**：若当前目录存在 `.targeted-resume-development`，安装器会拒绝写入宿主配置，防止开发仓库覆盖个人部署目录。

## 安装与启用

### 1. OpenAI Codex（Windows CLI 与桌面端已实测通过）

1. 在开发目录通过 `ensure-fonts.mjs`、`audit-copy.mjs`、`acceptance.mjs` 和 `build.mjs` 后，同步到个人部署目录。
2. 在部署目录运行（两命令等效）：
   ```bash
   node scripts/install-capture-hooks.mjs --host codex
   # 兼容原命令：
   node scripts/install-codex-capture.mjs
   ```
   安装器以原子替换方式写入 `$CODEX_HOME/hooks.json`（默认 `~/.codex/hooks.json`），保留已有钩子并支持幂等重复运行。
3. 在 Codex CLI 输入 `/hooks`，审阅并信任 `Targeted Resume career capture`（核对命令中的 Node 与脚本路径指向预期部署目录）。状态变为 `trusted` 后即可生效。
4. 确认 `node scripts/growth.mjs status` 显示 `profileExists: true`、`inboxExists: true`、`capturePaused: false`（如需恢复运行 `growth.mjs resume`，随时暂停运行 `growth.mjs pause`）。

### 2. Claude Code（可选 · 启用后请本机自验）

Claude Code 使用兼容的 `UserPromptSubmit` 钩子格式（写入 `$CLAUDE_CONFIG_DIR/settings.json`，默认 `~/.claude/settings.json`，保留所有既有设置与其他钩子）：

```bash
# 仅安装 Claude Code 钩子
node scripts/install-capture-hooks.mjs --host claude

# 一次性为 Codex 与 Claude Code 安装
node scripts/install-capture-hooks.mjs --host all
```

> 说明：Claude Code 钩子复用同一经过回归测试的捕获核心，安装器已完成隔离环境自动化回归；真实本机 Claude Code 会话触发效果请在启用后用一条含本地交付文件或公开 PR 链接的测试消息自验，并用 `node scripts/growth.mjs revert --id <条目ID>` 清理测试记录。

## 验收与排查

| 场景 | 预期 |
| --- | --- |
| 普通聊天报告本人已完成成果，附本机存在文件绝对路径（如 `D:/project/out/report.md`） | 自动新增 1 条带会话、轮次（如有）和本地文件路径的 `pending` 记录 |
| 普通聊天报告本人已完成成果，附干净的公开 `https://` 链接（如 GitHub PR / Release / arXiv） | 自动新增 1 条带公开链接来源的 `pending` 记录 |
| 同一会话重复提交同一陈述及证据 | 待核箱仍只保留 1 条对应记录（锁内指纹去重） |
| 疑问句、未来计划、他人成果、缺失文件、内网/私有聊天/带密钥参数的链接 | 待核数保持原值 |
| 经历库处于暂停状态（`capturePaused: true`） | 待核数保持原值，`growth status` 显示 `capturePaused: true` |
| Codex 钩子刚安装尚未触发 | 在 Codex 输入 `/hooks` 确认状态为 `trusted` 后新建会话重试 |
| 仅出现在助手回复中的成果、旧聊天回溯 | 通过人工核实与 `growth.mjs add` / MCP 显式入箱处理 |

## 本机实测记录（Codex）

2026-12-07，Windows，Codex CLI 0.174.0。开发与部署目录均通过字体检查、文案审计、项目验收与构建。

1. 隔离测试用 Codex 原生对话事件自动写入一条待核记录。
2. 用户审阅并信任实际部署钩子后，通过 Codex 的 `hooks/list` 确认实际配置为 `enabled: true` 和 `trustStatus: trusted`。
3. 临时开启正式库收录，用相同用户配置启动原生 Codex CLI，提交一条带本地测试报告路径的普通消息。待核数由 **0 → 1**，记录包含会话 ID、轮次 ID 和交付物路径；正式底稿保持 **10 条**，校验一致。
4. 撤销 CLI 测试记录恢复基线后，同日在本机 Codex 桌面端新建普通项目聊天提交带真实本地交付文件的工作复盘消息，待核数由 **0 → 1**，会话 ID、轮次 ID、文件路径与条目 ID 全部核对通过，正式底稿 SHA-256 与基线一致。
