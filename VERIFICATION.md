# 验收记录

2026-12-04，Windows。Node.js `v24.16.0`（工作区本地缓存 `.cache/npm`）。版式编号为 13「重点项目与成果」。项目版本 `v1.3.0`（Apache-2.0），AI 协作代理包含 OpenAI Codex 与 Antigravity / Google DeepMind。

| 检查模块 | 实测结果 |
| --- | --- |
| 反防御、联系方式与照抄率审计（`node scripts/audit-copy.mjs`） | 全部 8 份公开岗位版 JSON（4 份虚构样例 + 4 份缪雨轩双岗位真实样例）零告警通过：无自我拆台/免责套话/被动降级表述，底稿均含直接联系邮箱，岗位版均按目标视角重构；审计器准确拦截注入的防御句式、缺失直接联系方式底稿与 `>= 80%` 逐字照抄。 |
| 全仓文档净室审计（`repoDocsCleanRoomAudit`） | 扫描根级说明文档、多端互联指南及 `docs/cases/codex-math-tutor/` 全部归档文件，确认零过程自述块、零历史废弃特性反向回声、零防御性免责尾巴，同时完整保留 OpenAI Codex 署名。 |
| 跨会话经历维护与并发原子锁（`growthCliLifecycle` + `concurrentAtomicGrowthLock`） | 实测通过 `init`、`link-workspace`、`status`、`add`、`list`、`merge`、同 `detailId` 冲突保护、`pause`（暂停期间阻断自动 `add`）、`resume`、`reject`、`revert` 快照回滚，以及 8 路并发 `addGrowthEntry` 互斥锁零丢包测试。 |
| 本地多 Agent 智能挂载器（`multiAgentHarnessLinker`） | 在沙箱主目录验证 `link-agents.mjs` 智能探测已装宿主（WorkBuddy、Qoder、Codex、Claude Code 与通用 `.agents`）精准挂载轻链接、未安装宿主自动跳过、`--all` 全量挂载 9 类宿主、`--status` 一致性巡检及 `mcp-config.json` 生成。 |
| 云端常驻网关与在线 Agent 协议（`agentServerRestOpenApiAndMcp`） | 实测拉起 `agent-server.mjs`，验证 `/healthz` 存活探针、未带 Token `401` 拦截、`/openapi.json`（OpenAPI 3.1.0）、`/.well-known/agent-skill.md`（覆盖 Muse、小豆、Dots、WorkBuddy、Qoder）、`POST /mcp`（`initialize`、`tools/list`、`tools/call` 驱动单页导出）及免 Header 的 HMAC 短期签名 PDF 直链下载与篡改签名 `403` 拦截。 |
| Agent 检索入口与安装提示词同步（`agentEntrypointsAndPromptParity`） | 校验 `package.json` 与 `skills/targeted-resume/delivery.json` 版本一致（`1.3.0`）；10 个技能文件非空且登记入 `sourceFiles`；`llms.txt` 构建至 `dist/llms.txt`；`README.md` 与 `INSTALL_PROMPT.md` 中英双语安装提示词代码块逐字一致。 |
| 中英文虚构与双真实案例单页 A4 交付 | 4 份虚构样例与缪雨轩 4 份跨赛道中英文真实样张全部通过 A4 单页、阅读顺序、纯黑绘制（`#000000`）、字体子集嵌入及离线 HTML 内嵌 PDF 字节一致校验；郭雨辰案例完整保留从 161 个历史对话建档到兼职数学教师单页 A4 交付链。 |
| 条目精准覆写、密度与混合 PDF | 通过 `variant.sections[].entries[]` 有底稿支撑的 `title`/`subtitle`/`badge` 覆写、无指标重点置顶、自动重点选取、`standard`/`compact` 密度选档、`PDF_OVERFLOW` 超页诊断及文本/扫描混合 PDF 300 DPI 提取。 |
| 跨平台字体优先级与自愈兜底 | 中文按微软雅黑 → 宋体+黑体 → SIL OFL `NotoSansCJKsc-Regular/Bold` 自动回退，西文按 Times New Roman → `LiberationSerif-Regular/Bold` 回退，均通过单页纯黑子集嵌入验证；`ensure-fonts.mjs` 支持轻量解压环境自动核验与补齐开源字体。 |
| 静态构建与发布归档包 | `node scripts/build.mjs` 构建 `dist/`（29 个静态文件，含 `llms.txt`）；`node scripts/release.mjs` 生成 `v1.3.0` 源码工作区 ZIP（72 个文件，约 145 KB）与静态站 ZIP（29 个文件）及 `SHA256SUMS.txt`，逐字节解压核对通过，无 `private/` 或 `.env` 残留。 |

自动验收明细见 `out/acceptance/report.json`（**25 项**核心检查全部为 `true`）。
