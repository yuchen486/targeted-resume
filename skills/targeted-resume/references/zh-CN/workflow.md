# 用 Agent 构建岗位定制一页简历

先读 [定位与防回潮规范](positioning.md)，再按以下五步完成事实沉淀、岗位拆解、竞争力改写与导出验证（适用于 Codex、Claude Code、Cursor、Antigravity 等 Agent）。

1. **读材料并原子化沉淀事实。** 读取用户贴文、Markdown、v1 JSON、DOCX、文本 PDF、PNG/JPEG 与手机照片。用文档读取工具提取 DOCX 段落、表格和标题；对 PDF 运行 `npm run inspect:pdf -- --input <本地路径>`（扫描件加 `--scan`，混合 PDF 的可疑页用 `--image-page <页码>` 输出 300 DPI 图）。核对姓名、日期、联系方式、技术栈、数字、奖项、链接与角色。模糊或冲突字段写入私有 `evidence.md` 的待核表，直接用已核清部分推进。
2. **维护可复用的经历底稿。** 参照 `examples/profile.json` 和 `examples/yuxuan-miao/profile.json` 维护 `private/profile.json`，并吸纳 `private/growth-inbox.json` 中已核实的新增成果。新增或更新沿用稳定 ID，按业务痛点、技术机制、交付物、量化指标与外部背书拆成多个 `detailId`，记录原件出处（文件名、页码、章节或 URL）。**页首须保留至少一项可直接联系的联系方式（邮箱优先，按用户材料保留电话或主页链接）**，不得擅自移除。保留原文专名，通用内容忠实翻译；输出语言优先遵循用户要求，其次取主要材料语言。
3. **拆解目标岗位的录用硬判据。** 优先调用已配置的博查技能（`bocha-web-search`）；不可用时依次使用用户指定的检索技能/MCP、Codex 内置联网搜索。检索词只含公开公司、岗位或业务场景，不夹带私人信息。指定公司时优先核对官方招聘页，再结合用户提供的 JD，提炼 3–5 条录用硬判据；无公网来源时直接基于用户 JD 或场景要求推进。用户未指定目标时生成通用高匹配求职版。
4. **重构竞争力岗位版与证据对照。** 对照 `examples/yuxuan-miao/variants/`，在 `private/<目标>/<语言>/` 写 `variant.json` 与 `evidence.md`。按 [定位与防回潮规范](positioning.md) 执行：
   - 选出最能证明第 1 号硬判据的唯一 `highlight.factId`，排在正文首位；有已核实数字时配 1–3 项 `highlight.detailIds` 与 `highlight.caption`，无数字时用五维硬证据展开。
   - 每条 bullet 关联 `factId` 与 `detailId`，按岗位重构动词焦点与业务角度，不照抄底稿；支持按岗位在条目内覆写有底稿支撑的 `subtitle`、`badge` 与 `title`（例如不同岗位的技能栈与科研概览）。
   - 私有 `evidence.md` 记录目标判据、来源与查阅日期、事实映射、增分补料清单及待核字段；PDF 仅使用已核对内容。
5. **反防御审计、导出与单页核验。**
   - 先跑 `npm run audit:copy -- --profile private/profile.json --variant <variant.json>`，清除任何自我拆台、免责套话或被动降级表述。
   - 再跑 `npm run export -- --profile private/profile.json --variant <variant.json> --out <resume.pdf>`，输出同名独立 HTML 与 A4 单页 PDF。超页时按诊断位置精简低相关语句或调整 `layoutDensity`（`auto` / `standard` / `compact`），显式选档超页时保留选档并精简重跑，底稿保持完整。
   - 在 Chrome 或 Edge 打开成品页检查纸面排版与悬浮下载；交付 PDF、离线 HTML 与私有证据（含来源、增分补料建议与待核字段），复核后清理 `private/.intake/` 临时扫描图。

## 13 号版式固定规格

A4 单页、纯黑白、按平台优先级自动选字体：中文优先设备微软雅黑，其次宋体+黑体（标题黑体），跨平台或无 Windows 字体环境自动回退仓库 SIL OFL 开源字体 Noto Sans CJK SC；西文优先 Times New Roman，回退 Liberation Serif。正文仅展开唯一重点履历，其余条目各保留一条高密度摘要与可选证据链接。
