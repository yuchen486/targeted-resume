# 本地日常对话自进化钩子（Codex 已实测 · 支持可选 Claude Code）

## 机制与 v2.0 升级

通过为支持 `UserPromptSubmit` 钩子的本地 Agent（OpenAI Codex、Claude Code）注册轻量脚本，日常在项目对话中同步的真实已完成成果即可**直接原子进化写入 `private/profile.json`**，同时记录完整来源元数据 `provenance`（项目名、Harness 全称、模型全称、本地日期与证据来源）并在 `private/growth-inbox.json` 留存变更前快照，写偏了随时一键撤回（`growth.mjs revert --last`）。

## 共享捕获引擎与筛选范围

套件提供共享捕获核心 `scripts/prompt-capture.mjs` 与统一安装器 `scripts/install-capture-hooks.mjs`（保留 `scripts/codex-capture.mjs` 与 `scripts/install-codex-capture.mjs` 向后兼容入口）：

- **真实工作区成果即可触发捕获**：
  1. 消息包含第一人称或自然协作语境下的真实已完成陈述（如「我刚把 v2 发布上线了」「顺便同步一下，这版性能提了 3 倍」）；
  2. 具备以下任意一项可核验证据即可触发（按优先级识别）：
     - **本机真实存在的绝对文件路径**（自动排除隐藏点目录与私钥/凭据文件）；
     - **干净的公开 `https://` 链接**（如 GitHub PR / Release / Commit、arXiv、DOI、公开文档；自动排除 `localhost`/内网 IP、含 `token`/`key`/`sig` 等密钥参数的链接及私有聊天链接）；
     - **真实活跃项目工作区上下文（`event.cwd`）**：用户在真实项目目录中同步刚完成的里程碑时，即使消息里没手动贴绝对路径或 URL，也以当前项目目录名作为 `project` 与上下文来源触发进化入库；
  3. 自动拦截疑问句（`?`/`？`）、未来计划/未完成表述、纯第三人称陈述、假设/模拟样例词、敏感凭据与个人隐私（邮箱、手机号、密码、私钥等），并检查 `profileExists && inboxExists && !capturePaused`。若消息中显式给出不存在的本地路径或内网/带密钥链接，则直接拦截。
- **直接进化 + 快照回滚 + 幂等去重**：在跨进程文件锁内通过稳定指纹去重（`ifAbsent: true`、`skipIfPaused: true`），直接将结构化事实进化写入 `private/profile.json` 并附带 `provenance`（`project`、`harness`、`model`、`capturedAt`、`source`），同时把 `previousSnapshot` 存入 `private/growth-inbox.json`（状态 `evolved`）。日常进化与回退后直接核对命令回执即可，无需反复计算文件 SHA-256 哈希。
- **开发目录保护**：若当前目录存在 `.targeted-resume-development`，安装器拒绝写入宿主配置，防止开发仓库覆盖个人部署目录。

## 安装与首次打通自检

### 1. OpenAI Codex（Windows CLI 与桌面端已实测通过）

在部署目录运行以下命令安装钩子并当场跑通隔离沙箱自进化回环（`--verify`）：

```bash
node scripts/install-capture-hooks.mjs --host codex --verify
# 兼容原命令：
node scripts/install-codex-capture.mjs
```

1. 安装器以原子替换方式写入 `$CODEX_HOME/hooks.json`（默认 `~/.codex/hooks.json`），保留已有钩子并支持幂等重复运行。
2. `--verify` 会在临时隔离目录模拟一次真实的 `UserPromptSubmit` 事件 → 验证 `private/profile.json` 自动进化并写入 `provenance` → 执行 `revert --last` 验证无损恢复，确保首次安装即可确认自进化链路可用。
3. 在 Codex CLI 输入 `/hooks`，审阅并信任 `Targeted Resume career capture`（状态变为 `trusted` 后生效）。同时推荐读取 `skills/targeted-resume/workspaces/host-adapters/chatgpt-codex.md` 并启用 `no-negative-echo`。

### 2. Claude Code（可选 · 支持 `--verify` 自检）

Claude Code 使用兼容的 `UserPromptSubmit` 钩子格式（写入 `$CLAUDE_CONFIG_DIR/settings.json`，默认 `~/.claude/settings.json`，保留既有设置）：

```bash
# 仅安装并验证 Claude Code 钩子
node scripts/install-capture-hooks.mjs --host claude --verify

# 一次性为 Codex 与 Claude Code 安装并验证
node scripts/install-capture-hooks.mjs --host all --verify
```

## 验收与排查

| 场景 | 预期 |
| --- | --- |
| 普通聊天报告本人已完成成果，附本机存在文件、公开 `https://` 链接或位于真实项目工作区 | 直接原子进化写入 `private/profile.json` 并附带 `provenance`（项目 / Harness 全称 / 模型全称），`growth-inbox.json` 记为 `evolved` 且留存 `previousSnapshot` |
| 同一会话重复提交同一陈述及证据 | 锁内指纹去重，不重复写入 |
| 疑问句、未来计划、他人成果、不存在的显式路径、内网/带密钥链接 | 自动忽略，不写入 |
| 经历库处于暂停状态（`capturePaused: true`） | 自动跳过，`growth status` 显示 `capturePaused: true` |
| 觉得某条自动进化不合适 | 执行 `node scripts/growth.mjs revert --last` 或 `revert --id <ID>` 瞬间无损恢复 |
| Codex 钩子刚安装尚未触发 | 在 Codex 输入 `/hooks` 确认状态为 `trusted` 后新建会话重试 |
