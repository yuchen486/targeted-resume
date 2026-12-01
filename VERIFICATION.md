# 验收记录

2026-12-01，Windows。托管 Node.js 24.15.0。发布版式为 13「重点项目与成果」。项目版本 v1.1.0（Apache-2.0）。

| 检查 | 实测结果 |
| --- | --- |
| 中英文四份虚构样例 | 两个岗位各生成中英文版。均为 A4 单页，阅读顺序、纯黑绘制、实际嵌入字体和 HTML 内嵌 PDF 字节通过。 |
| 真实案例（缪雨轩） | 经本人同意公开的中英文两版随首发开源。均为 A4 单页、标准档，重点为 EdgeInfer-Optimizer，三项实测指标（37.8%+ / 3.02× / 74.9%）在 PDF 文本中核对；姓名、字体嵌入、纯黑绘制与 HTML/PDF 字节一致通过；公开底稿不含邮箱或电话。 |
| 字体优先级与回退 | 中文优先微软雅黑；RESUME_FONT_DIR 仅含 simsun.ttc + simhei.ttf + Times 时自动回退宋体（标题黑体），验收新增 simsun-fallback-zh-CN 用例通过（嵌入 SimSun / SimHei / TimesNewRomanPSMT / TimesNewRomanPS-BoldMT）。fsType 许可判断按 OS/2 规范修正：Editable(8)/Preview-Print(0x100) 允许，Restricted(2) 拒绝。浏览器端实测：/import.html 选宋体+黑体+Times 四文件，状态提示「字体已就绪：SimSun + Times New Roman」，生成 83613 字节 PDF 通过 A4 单页校验，嵌入字体与桌面回退一致。 |
| 唯一重点与密度 | 验证显式重点移至正文第一项、旧 v1 自动选取、无指标重点、配角摘要收敛、无正文诊断。标准和紧凑显式选档可用，超页返回诊断。 |
| 浏览器 | Playwright Chromium 验证 /import.html：PDF 组件就绪、真实案例中英文 PDF 与 growth 模板、Apache NOTICE 均 200；宋体路径浏览器内生成成功（见上）。此前 Chrome/Edge 158 的迁移与窄窗验证见历史记录。 |
| Windows 同机迁移 | 把工作区 ZIP 解到带中文和空格的独立目录，创建独立 Conda 环境，完成 `npm ci`、样例验收、静态构建和重新打包。 |
| 检索回退 | 在迁移目录仅使用虚构 JD 和已核实底稿，生成无量化数字的紧凑稿，并记录 JD 来源。其他搜索平台的实际接入取决于接收方配置。 |
| 公开文件 | v1.1.0 源码 ZIP 56 个文件、静态 ZIP 25 个文件，逐一核对展开字节；新增 INSTALL_PROMPT.md、NOTICE、CONTRIBUTING.md、growth 契约（中英）、growth-inbox 模板、setup-env.ps1/sh；无任何 `private/`、`.env` 或测试残留条目。 |
| 环境脚本 | setup-env.sh 通过 bash -n；setup-env.ps1 通过 PSParser 语法检查。两脚本只写工作区 .conda/.cache，优先 Conda、回退已有 Node 22.13+。未在干净机器实测完整安装流程。 |
| 许可 | LICENSE 换为 Apache-2.0 官方文本（202 行），新增 NOTICE；package.json license=Apache-2.0；README/AGENTS/CONTRIBUTING/THIRD_PARTY 同步声明 v1.0.0 及更早按 MIT 继续有效。 |
| 发布 | v1.1.0 已推送 main（f4d4a78）并打标签；Release 附源码 ZIP、静态 ZIP、SHA-256 清单（API 核对齐全）；GitHub 识别许可为 Apache-2.0；gh-pages 已更新（c357966），Pages 状态 built，线上 NOTICE / growth 模板 200，import.html 含宋体选项。 |

自动检查记录见 `out/acceptance/report.json`（含 `realCaseConsentedPublicExample`、`hanFontPriorityFallback`）。跨操作系统和手机真机按接收环境另行验证。