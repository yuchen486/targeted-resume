# Targeted Resume｜职业经历库 · 项目接续

平时跟 AI 干活，履历自己长好；投什么岗，一页 A4 刚好拿去投。Agent 从宿主经授权可访问的历史对话、项目仓库或补充材料建立可溯源职业档案 `private/profile.json`；日常新成果通过本地对话钩子或 MCP 直接进化写入并记录来源（`project` / `harness` 全称 / `model` 全称 / 日期），写偏了随时一键回退；投递时核对真实招聘原帖硬判据，经竞争力文案门禁交付纯黑白单页 A4 PDF 与离线 HTML。

在本地，一次部署即可通过 `link-agents.mjs` 与 `stdio` MCP 让 **WorkBuddy、Qoder、Codex、Claude Code、Antigravity、Cursor** 等桌面/IDE Agent 并发安全地共享同一份经历库；在云端，一次容器部署（`agent-server.mjs` + Docker 持久化卷）即可长期常驻，服务 **Muse、豆包、Dots、Coze、Dify** 等在线 Agent。

- **轻盈主干 + 分域子工作区 + 自动维护索引**：主技能 [`skills/targeted-resume/SKILL.md`](skills/targeted-resume/SKILL.md) 保持 23 行轻盈路由，重型规则拆分到 `skills/targeted-resume/workspaces/` 五大独立子工作区（`profile-core`、`tailor-export`、`self-evolution`、`multi-agent`、`host-adapters`），旧版 `references/{zh-CN,en}/*.md` 保留为兼容转发桩。`scripts/sync-indexes.mjs` 自动维护全部 8 份 `INDEX.md`（`build.mjs` 自动同步，`acceptance.mjs` 与 CI 用 `--check` 门禁零漂移）。
- **直接自进化、完整来源与原子撤回**：`growth.mjs evolve`（及 MCP `growth_manage` `action="evolve"`）默认直接原子进化写入 `private/profile.json`，同时附加结构化 `provenance`（`project`、`harness`、`model`、`capturedAt`、`source`）并在 `private/growth-inbox.json` 留存 `previousSnapshot`；用户随时可执行 `growth.mjs revert --last` 或 `revert --id <ID>` 瞬间无损恢复。`prompt-capture.mjs` 放宽至真实工作区成果即可触发捕获，`install-capture-hooks.mjs --verify` 支持安装时端到端演练打通自进化链路。
- **ChatGPT / Codex 专属反防御与禁刷哈希约束**：针对 ChatGPT / OpenAI Codex / Dots 提供 [`workspaces/host-adapters/chatgpt-codex.md`](skills/targeted-resume/workspaces/host-adapters/chatgpt-codex.md)，强制联动 `no-negative-echo`、主动语义泛化，并全局禁止在日常档案/收录箱读写后反复计算文件 SHA-256 哈希（校验和仅限 `release.mjs` 发版使用）。
- **纯黑白单页 A4 版式与字体自愈**：采用 `mono-highlight-a4` 纵向单页版式，中文优先微软雅黑、其次宋体+黑体、跨平台自动回退 SIL OFL Noto Sans CJK SC，西文优先 Times New Roman、回退 Liberation Serif（由 `ensure-fonts.mjs` 自动拉取校验）。
- **许可、双真实案例与三分支晋级**：采用 Apache-2.0（含明示专利授权，见 [LICENSE](LICENSE) 与 [NOTICE](NOTICE)）。内置虚构基线与两套经本人授权的公开真实案例：[郭雨辰 · 兼职数学教师案例](docs/cases/codex-math-tutor/README.md) 与 [缪雨轩 · 跨赛道双岗位样张](examples/yuxuan-miao/EVIDENCE.md)。采用 `develop` → `staging` → `main` 三分支晋级与 GitHub Actions CI；改动后依次通过 `sync-indexes --check`、`ensure-fonts`、`audit-copy`、`acceptance`、`build` 与 `release`。验证记录见 [VERIFICATION.md](VERIFICATION.md)。
