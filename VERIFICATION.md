# 验收记录

2026-12-02，Windows。Node.js `v24.16.0`（工作区本地缓存 `.cache/npm` 安装依赖）。发布版式为 13「重点项目与成果」。项目版本 `v1.2.0`（Apache-2.0）。

| 检查 | 实测结果 |
| --- | --- |
| 反防御文案审计（`npm run audit:copy`） | 全部 8 份公开岗位版 JSON（4 份虚构样例 + 4 份缪雨轩双岗位真实样例）零告警通过，无自我拆台、免责套话或被动降级表述；验收脚本同时验证审计器可捕获注入的防御性弱化句式，并校验同底稿跨岗位的选材与改写差异。 |
| 中英文四份虚构样例 | `data-analyst`、`math-education` 各生成中英文版，全部通过 A4 单页标准档、阅读顺序、纯黑绘制（`#000000`）、字体子集嵌入及 HTML 内嵌 PDF 字节一致校验。 |
| 真实多岗位案例（缪雨轩） | 基于 `yuxuan.wiki` 公开档案扩充原子化 `profile.json`（含公开联系邮箱 `yuxuan6426@foxmail.com` 及 GitHub / 主页 / 作品集），同一份底稿生成两类定位截然不同的中英文简历共 4 份（`yuxuan-miao-{zh-CN,en}.pdf` 聚焦前沿部署 / AI Agent，重点为 EdgeInfer-Optimizer；`yuxuan-miao-ai4s-{zh-CN,en}.pdf` 聚焦 AI4S 科学计算与交互仿真，重点为热鉴 Thermal PDE Audit）。4 份全部通过标准档 A4 单页、纯黑绘制、字体嵌入、联系邮箱可抽取、HTML/PDF 字节一致及 300 DPI 视觉排版核查，临时扫描图已清理。 |
| 有底稿支撑的条目覆写 | 验收通过 `variant.sections[].entries[]` 可选 `title` / `subtitle` / `badge` 覆写（按岗位重排技能栈、论文行与标题），同时拒绝缺少底稿支撑的空事实覆写。 |
| 字体优先级与回退 | 中文优先微软雅黑（`MicrosoftYaHei` / `MicrosoftYaHei-Bold`）；`RESUME_FONT_DIR` 仅含 `simsun.ttc` + `simhei.ttf` + Times 时自动回退宋体+黑体，`simsun-fallback-zh-CN` 实测通过（嵌入 `SimHei` / `SimSun` / `TimesNewRomanPSMT` / `TimesNewRomanPS-BoldMT`）。 |
| 唯一重点、密度与混合 PDF | 显式重点置顶、旧 v1 自动选取、无指标重点、配角摘要收敛、`standard`/`compact` 显式选档、超页诊断（`PDF_OVERFLOW`）、长标题/长链接与文本/扫描混合 PDF 抽取全部通过。 |
| 公开检索与岗位判据 | 本机 `BOCHA_API_KEY` 实测可用，仅发送公开岗位词完成 FDE / AI Agent 与 AI4S 科学计算公开 JD 核对，来源登记在 `examples/yuxuan-miao/EVIDENCE.md`。 |
| 静态构建与发布包 | 已移除浏览器端导入页（`src/index.html`、`src/web.mjs`、`src/style.css` 及 `esbuild`），所有生成与审计收敛至 CLI/脚本；`npm run build -- --release` 生成 `dist/`（仅含默认成品页与四份缪雨轩独立预览 HTML + PDF）；`npm run package:release` 生成 `v1.2.0` 源码工作区 ZIP（58 个文件）、静态 ZIP（28 个文件）及 `SHA256SUMS.txt`，逐字节核对通过，无 `private/` 或 `.env` 残留。 |
| 许可 | 自 v1.1.0 起采用 Apache-2.0（含明示专利授权，见 `LICENSE` 与 `NOTICE`）；v1.0.0 及更早按 MIT 继续有效。 |

自动检查明细见 `out/acceptance/report.json`（17 项核心检查全部为 `true`，含 `realCaseMultiRoleDifferentiation`、`antiDefensiveCopyAudit`、`factGroundedEntryOverrides`、`hanFontPriorityFallback`）。跨操作系统环境按目标机器另行验证。
