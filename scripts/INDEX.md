# Scripts 运行时脚本子工作区索引

自进化引擎、本地钩子、纯轻链接器、云端 MCP 网关、排版导出、索引同步与全量验收脚本。

> 本索引由 `node scripts/sync-indexes.mjs` 自动维护；新增、重命名或修改本目录文件后执行该命令即可同步更新。

| 条目 | 类型 | 职责说明 |
| --- | --- | --- |
| [acceptance.mjs](acceptance.mjs) | MJS | 全量自动化回归验收（排版、字体、自进化、钩子、MCP、索引零漂移与净室门禁） |
| [agent-server.mjs](agent-server.mjs) | MJS | 云端常驻与本地 stdio 多协议网关（REST / OpenAPI 3.1 / Streamable MCP / 脱敏日志） |
| [audit-copy.mjs](audit-copy.mjs) | MJS | 岗位版文案门禁审计（直接联系方式、竞争力直述与照抄率 < 80% 校验） |
| [build.mjs](build.mjs) | MJS | 自动同步索引并构建 dist/ 静态产品官网、高清预览图与双案例单页成品 |
| [codex-capture.mjs](codex-capture.mjs) | MJS | OpenAI Codex UserPromptSubmit 本地自进化钩子入口 |
| [delivery.mjs](delivery.mjs) | MJS | 生成内嵌 PDF 与悬浮下载按钮的单页离线 HTML 成品 |
| [desktop.mjs](desktop.mjs) | MJS | 单页 A4 排版渲染、跨平台字体解析与原子输出核心 |
| [ensure-fonts.mjs](ensure-fonts.mjs) | MJS | 跨平台字体检测与 SIL OFL 开源字体自动拉取校验 |
| [export.mjs](export.mjs) | MJS | 单页 A4 PDF 与离线 HTML 导出 CLI |
| [growth.mjs](growth.mjs) | MJS | 跨会话自进化引擎（evolve 直接演化、provenance 溯源、revert --last/--id 快照回退与并发锁） |
| [inspect-pdf.mjs](inspect-pdf.mjs) | MJS | PDF 文本提取与 300 DPI 扫描件辅助核对图像导出 |
| [install-capture-hooks.mjs](install-capture-hooks.mjs) | MJS | Codex / Claude Code 本地自进化钩子安装器（支持 --verify 闭环自检） |
| [install-codex-capture.mjs](install-codex-capture.mjs) | MJS | Codex 钩子向后兼容安装入口 |
| [landing-page.mjs](landing-page.mjs) | MJS | 用户价值导向的中英双语 GitHub Pages 产品官网生成器 |
| [link-agents.mjs](link-agents.mjs) | MJS | 本地多 Agent 智能探测与 <= 12 行纯轻链接转发桩挂载器 |
| [pdf-input.mjs](pdf-input.mjs) | MJS | PDF 解析与页面预览渲染辅助模块 |
| [prompt-capture.mjs](prompt-capture.mjs) | MJS | 共享本地对话自进化捕获引擎（支持工作区上下文、本地文件与干净公开 URL） |
| [public-files.mjs](public-files.mjs) | MJS | 公开源码包与静态站白名单文件清单 |
| [release.mjs](release.mjs) | MJS | 生成公开源码工作区 ZIP、静态站 ZIP 与 SHA256SUMS.txt |
| [serve.mjs](serve.mjs) | MJS | 本地静态成品与产品官网预览服务器（127.0.0.1:4173） |
| [setup-env.ps1](setup-env.ps1) | PS1 | Windows 隔离环境搭建、验收与部署目录自动纯轻链接挂载脚本 |
| [setup-env.sh](setup-env.sh) | SH | macOS / Linux 隔离环境搭建、验收与部署目录自动纯轻链接挂载脚本 |
| [sync-indexes.mjs](sync-indexes.mjs) | MJS | 全仓子工作区 INDEX.md 自维护同步与 --check 零漂移校验脚本 |
