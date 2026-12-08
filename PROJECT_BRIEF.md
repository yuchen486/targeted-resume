# Targeted Resume｜职业经历库 · 项目接续

一句话启动职业建档：Agent 从宿主经授权可访问的历史对话和项目材料中抽取、交叉核对职业事实，也可接收补充文件或定向读取工作区。给出岗位方向后，Agent 优先通过博查检索公开岗位，核对招聘原帖，把录用硬判据映射到经历证据，经竞争力文案门禁后交付纯黑白单页 A4 PDF 与离线 HTML。

在本地，一次部署即可通过 `link-agents.mjs` 与 `stdio` MCP 让 **WorkBuddy、Qoder、Codex、Claude Code、Antigravity、Cursor** 等桌面/IDE Agent 并发安全地共享同一份经历库；在云端，一次容器部署（`agent-server.mjs` + Docker 持久化卷）即可长期常驻，通过 REST、OpenAPI 3.1、Streamable MCP 与短期签名成品直链服务 **Muse、豆包、Dots、Coze、Dify** 等在线 Agent。

- **多端互联与轻耦合路由入口**：仓库根提供 [AGENTS.md](AGENTS.md)、[CLAUDE.md](CLAUDE.md)、[.cursor/rules/targeted-resume.mdc](.cursor/rules/targeted-resume.mdc)、[llms.txt](llms.txt)、[docs/multi-agent-connect.md](docs/multi-agent-connect.md) 与 [README.md](README.md) 顶部一键安装提示词（同步保留 [INSTALL_PROMPT.md](INSTALL_PROMPT.md)）。`link-agents.mjs` 向本机各宿主写入 `<= 12` 行的纯轻链接转发桩，统一路由至工作区完整版 [`skills/targeted-resume/SKILL.md`](skills/targeted-resume/SKILL.md) 总索引，再按任务按需加载中英文分册、`docs/codex-automatic-capture.md` 与 `docs/field-testing/`。
- **技能、钩子与竞争力门禁**：同步启用 `no-negative-echo`，优先用博查（`bocha-web-search`）检索公开岗位并核对招聘原帖，按硬判据重构叙事，导出前强制零告警通过 `node scripts/audit-copy.mjs`。`growth.mjs` 使用本地日历日期、跨进程文件锁与原子替换；`agent-server.mjs` 提供 MCP `initialize.instructions`、`prompts`（`career-capture-policy`、`tailor-role-resume`）、幂等写入与可选脱敏调用日志；`prompt-capture.mjs` + `install-capture-hooks.mjs` 为 Codex（已实测）与 Claude Code（可选）提供本地事件收录钩子。
- **纯黑白单页 A4 版式与字体自愈**：采用 `mono-highlight-a4` 纵向单页版式，中文优先微软雅黑、其次宋体+黑体、跨平台自动回退 SIL OFL Noto Sans CJK SC，西文优先 Times New Roman、回退 Liberation Serif（由 `ensure-fonts.mjs` 自动拉取校验）。正文展开唯一置顶重点 `highlight.factId`，支持 `auto` / `standard` / `compact` 密度与有底稿支撑的条目覆写。
- **许可与双真实案例**：采用 Apache-2.0（含明示专利授权，见 [LICENSE](LICENSE) 与 [NOTICE](NOTICE)）。内置虚构基线与两套经本人授权的公开真实案例：[郭雨辰 · 从对话建档到兼职数学教师案例](docs/cases/codex-math-tutor/README.md)（OpenAI Codex 实测）与 [缪雨轩 · 前沿部署 AI Agent / AI4S 科学计算跨赛道样张](examples/yuxuan-miao/EVIDENCE.md)。
- **三分支验证与发布**：采用 `develop` → `staging` → `main` 三分支晋级与 GitHub Actions 自动 CI；改动后依次通过 `node scripts/ensure-fonts.mjs`、`node scripts/audit-copy.mjs`、`node scripts/acceptance.mjs`、`node scripts/build.mjs` 与 `node scripts/release.mjs`。验证记录见 [VERIFICATION.md](VERIFICATION.md)。
