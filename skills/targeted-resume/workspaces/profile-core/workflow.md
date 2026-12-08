# 建档与按岗定制五步执行流程

适用于所有具备文件读写与终端能力的 Agent（Codex、Claude Code、Cursor、Antigravity、WorkBuddy、Qoder 等）。若宿主为 ChatGPT / OpenAI Codex / Dots，先读 [ChatGPT / Codex 专属调校规范](../host-adapters/chatgpt-codex.md) 并加载 `no-negative-echo`。

1. **从对话、工作区或现有材料建档**
   - 从宿主经授权可访问的历史本地/云端对话、项目工作区 README、提交记录或用户提供的旧简历/DOCX/PDF/扫描件抽取并交叉核对职业事实。
   - PDF 扫描件或混合页执行 `node scripts/inspect-pdf.mjs --input <路径> [--scan]`（可疑页加 `--image-page <页码>` 输出 300 DPI 图至 `private/.intake/`）。
   - 多来源口径差异记入 `private/evidence.md` 的待核表，主档先收录已核实事实继续推进。
2. **维护原子化底稿（`private/profile.json`）**
   - 按 [v1 数据契约](schema.md) 保留稳定 `factId` / `detailId` 及结构化 `provenance`（项目、Harness 全称、模型全称、来源、日期）。
   - **页首必须保留至少一项有效直接联系方式**（邮箱优先，可补充电话或主页链接）。
3. **核对真实招聘原帖**
   - 优先调用 `bocha-web-search`（仅发送公开公司/岗位/城市/业务关键词），其次使用用户指定搜索或给定 JD。
   - 打开并核对招聘原帖的截止日期、试讲/考核结构、学历/证书硬门槛与优先项，提炼 **3–5 条录用硬判据**。
4. **重构竞争力岗位版（`variant.json` + `evidence.md`）**
   - 按 [岗位定位与竞争力改写规范](../tailor-export/positioning.md) 锁定唯一置顶重点 `highlight.factId`，重构 `headline`、条目顺序、动词焦点及有底稿支撑的 `title` / `subtitle` / `badge` 覆写，严禁整段照抄底稿。
   - 无量化指标时用五维硬证据支撑，并在私有 `evidence.md` 附投递前增分补料清单。
5. **过门禁并导出纯黑白单页 A4**
   - 先零告警通过 `node scripts/audit-copy.mjs --profile private/profile.json --variant <variant.json>`，再运行 `node scripts/export.mjs` 输出同名 PDF 与离线 HTML，确认单页版面与内嵌字体后清理 `private/.intake/` 临时图像。
