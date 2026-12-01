# 验收记录

2026-12-01，Windows。托管 Node.js 24.15.0。发布版式为 13「重点项目与成果」。

| 检查 | 实测结果 |
| --- | --- |
| 中英文四份虚构样例 | 两个岗位各生成中英文版。均为 A4 单页，阅读顺序、纯黑绘制、实际嵌入字体和 HTML 内嵌 PDF 字节通过。 |
| 真实案例（缪雨轩） | 经本人同意公开的中英文两版随首发开源。均为 A4 单页、标准档，重点为 EdgeInfer-Optimizer，三项实测指标（37.8%+ / 3.02× / 74.9%）在 PDF 文本中核对；姓名、字体嵌入、纯黑绘制与 HTML/PDF 字节一致通过；公开底稿不含邮箱或电话。 |
| 唯一重点与密度 | 验证显式重点移至正文第一项、旧 v1 自动选取、无指标重点、配角摘要收敛、无正文诊断。标准和紧凑显式选档可用，超页返回诊断。 |
| 浏览器 | 本轮用 Playwright Chromium 验证首页浮窗下载与 /import.html：真实案例区块、两个 PDF 下载链接与证据记录链接均返回 200，PDF 魔数正确；截图见 `out/acceptance/import-real-case.png`。此前 Chrome/Edge 158 的迁移与窄窗验证见历史记录。 |
| Windows 同机迁移 | 把工作区 ZIP 解到带中文和空格的独立目录，创建独立 Conda 环境，完成 `npm ci`、样例验收、静态构建和重新打包。 |
| 检索回退 | 在迁移目录仅使用虚构 JD 和已核实底稿，生成无量化数字的紧凑稿，并记录 JD 来源。其他搜索平台的实际接入取决于接收方配置。 |
| 公开文件 | 源码 ZIP 48 个文件、静态 ZIP 23 个文件，逐一核对展开字节；两份包均含 `examples/yuxuan-miao/` 四个公开文件，静态包另含两份真实案例 PDF；无任何 `private/` 或 `.env` 条目。加入清单外文件后打包拒绝的防护逻辑保留。 |
| 发布预检 | 项目版本为 `v1.0.0`。已首发开源至 `yuchen486/targeted-resume`（public，main 分支，55 个文件，提交 `5eeff94`）；标签 `v1.0.0` 与 Release 附件（源码 ZIP、静态 ZIP、SHA-256 清单）已发布并经 GitHub API 核对。 |
| GitHub Pages | 已启用，来源 `gh-pages` 分支根目录（24 个文件 = 静态清单 23 + `.nojekyll`），HTTPS 强制，API 状态 `built`。站点 <https://yuchen486.github.io/targeted-resume/>：curl 逐一比对 12 个线上文件与 `dist/` 字节（`import.html` 仅换行符 LF/CRLF 差异，内容一致）；Playwright Chromium 在线验证首页浮窗下载 blob 与 `sample-resume.pdf` SHA-256 一致，`/import.html` 组件就绪，真实案例中英文 PDF（220570 / 84184 字节）线上 SHA-256 与本地构建一致，证据与底稿链接 200；截图见 `out/acceptance/pages-import-real-case.png`。 |

自动检查记录见 `out/acceptance/report.json`（含 `realCaseConsentedPublicExample`）。跨操作系统和手机真机按接收环境另行验证。