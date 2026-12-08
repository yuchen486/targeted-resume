# 本地多 Agent 纯轻链接互通与钩子安装

## 1. 纯轻链接挂载（`scripts/link-agents.mjs`）

普通部署目录运行 `scripts/setup-env.ps1` / `setup-env.sh` 在验收通过后自动执行 `node scripts/link-agents.mjs`：

- 向 `~/.targeted-resume-workspace` 写入部署工作区绝对路径。
- 向本机已安装的宿主目录写入 `<= 12` 行的纯轻链接 `SKILL.md` 转发桩（指向 `<WORKSPACE>/skills/targeted-resume/SKILL.md`），宿主目录零冗余副本、永不漂移：
  - 通用 / OpenAI Codex / Antigravity / Copilot / OpenHands：`~/.agents/skills/targeted-resume/`
  - Claude Code：`~/.claude/skills/targeted-resume/`
  - WorkBuddy / Qoder / Qwen Code / Cursor / Windsurf / Trae：各自 `~/.<host>/skills/targeted-resume/`
- 生成 `private/mcp-config.json`（本地 `stdio` MCP）。
- **开发/部署隔离**：开发检出目录放置 `.targeted-resume-development`（或传 `--skip-link` / `-SkipLink`）自动跳过挂载并拦截钩子安装。

## 2. 本地自进化钩子（`scripts/install-capture-hooks.mjs`）

```bash
# Codex（已实测）安装并一键跑通自进化闭环自检
node scripts/install-capture-hooks.mjs --host codex --verify

# Claude Code（可选）或双宿主一次性安装并自检
node scripts/install-capture-hooks.mjs --host claude --verify
node scripts/install-capture-hooks.mjs --host all --verify
```

完整排查与实测记录见 [docs/codex-automatic-capture.md](../../../../docs/codex-automatic-capture.md)。
