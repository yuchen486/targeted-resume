# 验收记录

2026-12-02，Windows。Node.js `v24.16.0`（工作区本地缓存 `.cache/npm` 安装依赖）。发布版式为 13「重点项目与成果」。项目版本 `v1.2.2`（Apache-2.0）。

| 检查 | 实测结果 |
| --- | --- |
| 反防御、联系方式与照抄率审计（`npm run audit:copy`） | 全部 8 份公开岗位版 JSON（4 份虚构样例 + 4 份缪雨轩双岗位真实样例）零告警通过：无自我拆台/免责套话/被动降级表述，底稿均含直接联系邮箱，岗位版均按目标视角重写而非整段照抄；验收同时验证审计器准确拦截注入的防御性句式、无直接联系方式底稿与高比例逐字照抄。 |
| 跨会话经历维护 CLI（`npm run growth`） | 实测通过 `init`、`link-workspace` / `resolveWorkspaceRoot`、`add`、`list`、`merge`、同 `detailId` 冲突保护、`reject` 与基于快照的 `revert` 原子回滚。 |
| 中英文四份虚构样例 | `data-analyst`、`math-education` 各生成中英文版，全部通过 A4 单页标准档、阅读顺序、纯黑绘制（`#000000`）、字体子集嵌入及 HTML 内嵌 PDF 字节一致校验。 |
| 真实多岗位案例（缪雨轩） | 基于 `yuxuan.wiki` 公开档案扩充原子化 `profile.json`（含公开联系邮箱 `yuxuan6426@foxmail.com` 及 GitHub / 主页 / 作品集），同一份底稿生成两类定位截然不同的中英文简历共 4 份（`yuxuan-miao-{zh-CN,en}.pdf` 聚焦前沿部署 / AI Agent，重点为 EdgeInfer-Optimizer；`yuxuan-miao-ai4s-{zh-CN,en}.pdf` 聚焦 AI4S 科学计算与交互仿真，重点为热鉴 Thermal PDE Audit）。4 份全部通过标准档 A4 单页、纯黑绘制、字体嵌入、联系邮箱可抽取、HTML/PDF 字节一致及 300 DPI 视觉排版核查，临时扫描图已清理。 |
| 有底稿支撑的条目覆写 | 验收通过 `variant.sections[].entries[]` 可选 `title` / `subtitle` / `badge` 覆写（按岗位重排技能栈、论文行与标题），同时拒绝缺少底稿支撑的空事实覆写。 |
| 字体优先级与跨平台开源兜底 | 中文优先微软雅黑（`MicrosoftYaHei` / `MicrosoftYaHei-Bold`）；`RESUME_FONT_DIR` 仅含 `simsun.ttc` + `simhei.ttf` + Times 时自动回退宋体+黑体（`simsun-fallback-zh-CN` 通过）；指向 `assets/fonts` 时自动回退 SIL OFL 开源字体 `NotoSansCJKsc-Regular/Bold` + `LiberationSerif/Bold`（`opensource-fallback-zh-CN` 通过，A4 单页纯黑嵌入）。 |
| 唯一重点、密度与混合 PDF | 显式重点置顶、旧 v1 自动选取、无指标重点、配角摘要收敛、`standard`/`compact` 显式选档、超页诊断（`PDF_OVERFLOW`）、长标题/长链接与文本/扫描混合 PDF 抽取全部通过。 |
| 公开检索与岗位判据 | 本机 `BOCHA_API_KEY` 实测可用，仅发送公开岗位词完成 FDE / AI Agent 与 AI4S 科学计算公开 JD 核对，来源登记在 `examples/yuxuan-miao/EVIDENCE.md`。 |
| 静态构建与发布包 | 已移除浏览器端导入页，所有生成与审计收敛至 CLI/脚本，并补齐 `CLAUDE.md` 与中英双语自包含安装提示词；`npm run build -- --release` 生成 `dist/`（仅含默认成品页与四份缪雨轩独立预览 HTML + PDF）；`npm run package:release` 生成 `v1.2.2` 源码工作区 ZIP（60 个文件）、静态 ZIP（28 个文件）及 `SHA256SUMS.txt`，逐字节核对通过，无 `private/` 或 `.env` 残留。 |
| 许可 | 自 v1.1.0 起采用 Apache-2.0（含明示专利授权，见 `LICENSE` 与 `NOTICE`）；v1.0.0 及更早按 MIT 继续有效。 |

自动检查明细见 `out/acceptance/report.json`（20 项核心检查全部为 `true`，含 `contactAndVerbatimAudit`、`growthCliLifecycle`、`openSourceFontFallback`、`realCaseMultiRoleDifferentiation`、`antiDefensiveCopyAudit`、`factGroundedEntryOverrides`、`hanFontPriorityFallback`）。真实 macOS / Linux 宿主按目标机器另行验证。
