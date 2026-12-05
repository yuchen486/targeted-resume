# 用 Agent 构建职业经历库与岗位定制一页简历

先读 [定位与防回潮规范](positioning.md) 与 [数据契约与命令速查](schema.md)，再按以下五步完成事实建档、原帖核对、竞争力改写与导出验证（适用于 Codex、Claude Code、Cursor、Antigravity 等 Agent）。

1. **从对话、工作区或材料启动建档。**
   - **对话与工作区启动**：当用户用一句短指令要求建档（如「根据已有的对话和项目，帮我建立一份有来源的职业档案」）或指定项目目录时，遍历宿主经授权可访问的历史本地/云端对话文本、工作区 README、提交与交付记录，交叉核对教育背景、项目分工、具体动作与实测结果。
   - **文档与扫描件输入**：读取用户提供的贴文、Markdown、v1 JSON、DOCX、PDF、PNG/JPEG 与手机照片。对 PDF 运行 `node scripts/inspect-pdf.mjs --input <本地路径>`（扫描件加 `--scan`，混合 PDF 的可疑页加 `--image-page <页码>` 输出 300 DPI 图至 `private/.intake/`）。
   - **口径分流**：多来源口径不一致或待确认字段（如学籍阶段变更、未定稿奖项）如实记入 `private/evidence.md` 的待核表，主档先收录已核实部分继续推进。
2. **维护可复用的原子化底稿。** 参照 `examples/yuxuan-miao/profile.json`、`docs/cases/codex-math-tutor/artifacts/profile.json` 与 [schema.md](schema.md) 维护 `private/profile.json`，并吸纳 `private/growth-inbox.json` 中已核实的新成果。沿用稳定 `factId` / `detailId`，记录每条要点的真实来源（对话标题/ID、文件路径、页码或 URL）。**页首须保留至少一项可直接联系的方式（邮箱优先，按用户材料补充电话或主页链接）**，不得擅自删减。
3. **检索公开岗位并核对招聘原帖。** 优先调用已配置的博查技能（`bocha-web-search`）；不可用时依次使用用户指定的检索技能/MCP、宿主内置联网搜索或用户提供的 JD。检索词仅发送公开公司、岗位、城市或业务关键词，不夹带私人身份信息。定位目标岗位后，**必须打开或读取招聘原帖核对实时信息**（截止日期、试讲/考核结构、学历/证书硬门槛与优先项，区分搜索摘要与原帖正文），提炼 3–5 条录用硬判据；无公网目标时按用户给定 JD 或方向推进。
4. **重构竞争力岗位版与证据对照。** 对照 `examples/yuxuan-miao/variants/`，在 `private/<目标>/<语言>/` 写 `variant.json` 与 `evidence.md`：
   - 选出最能回应第 1 号硬判据（如核心工程指标或现场试讲要求）的唯一 `highlight.factId` 排在正文首位；有已核实指标时配 1–3 项 `highlight.detailIds` 与 `highlight.caption`，无数字时用五维硬证据展开。
   - 每条 bullet 关联 `factId` 与 `detailId`，按目标岗位重构动词焦点与业务角度，严禁整段照搬底稿；按需在条目内覆写有底稿支撑的 `title`、`subtitle` 与 `badge`。
   - 私有 `evidence.md` 记录目标岗位入口、原帖查阅日期、硬判据映射、投递前值得补齐的增分材料及待核字段；PDF 仅使用已核实事实。
5. **反防御审计、导出与单页核验。**
   - 先运行 `node scripts/audit-copy.mjs --profile private/profile.json --variant <variant.json>`（或 `npm run audit:copy -- ...`），确保联系方式完备、零防御性弱化且无高比例照抄底稿。
   - 再运行 `node scripts/export.mjs --profile private/profile.json --variant <variant.json> --out <resume.pdf>`，输出同名离线 HTML 与 A4 单页 PDF。超页时按 `PDF_OVERFLOW` 诊断位置精简次要语句或调整 `layoutDensity`（`auto` / `standard` / `compact`），保留底稿完整性。
   - 核验 PDF 单页排版、内嵌字体与离线页下载按钮；交付 PDF、离线 HTML 与私有证据说明，复核后清理 `private/.intake/` 临时图像。

## 13 号版式固定规格

A4 纵向单页、纯黑白（`#000000`），按平台优先级自动嵌入字体子集：中文优先设备微软雅黑，其次宋体+黑体（标题黑体），跨平台或无 Windows 字体环境自动回退仓库 SIL OFL 开源字体 Noto Sans CJK SC；西文优先 Times New Roman，回退 Liberation Serif。正文仅展开唯一重点履历，其余条目各保留一条高密度结论与可选证据链接。
