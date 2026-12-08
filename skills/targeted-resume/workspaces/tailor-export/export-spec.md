# 单页 A4 版式规格（`mono-highlight-a4`）与字体自愈

- **版面固定规格**：A4 纵向单页（210mm × 297mm）、纯黑绘制（`#000000`），唯一重点履历置顶展开，配角条目保持高密度单行结论与可选链接。
- **密度选档（`layoutDensity`）**：
  - `auto`（默认）：标准字号与行距优先，内容偏密时自动切换紧凑档。
  - `standard` / `compact`：显式锁定排版密度；超出一页时抛出 `PDF_OVERFLOW` 并指示精简次要语句，绝不静默截断或溢出第二页。
- **跨平台字体优先级与自愈**：
  - 中文：微软雅黑（`msyh.ttc` / `msyhbd.ttc`）→ 宋体+黑体（`simsun.ttc` / `simhei.ttf`）→ SIL OFL `Noto Sans CJK SC`。
  - 西文：Times New Roman（`times.ttf` / `timesbd.ttf`）→ SIL OFL `Liberation Serif`。
  - 运行 `node scripts/ensure-fonts.mjs` 可在无商业字体环境自动补齐并校验开源字体子集。
- **双成品字节一致**：`node scripts/export.mjs` 同步生成单页 A4 PDF 与同名离线 HTML 预览页（内嵌高清预览与右下角悬浮 PDF 下载按钮，点击下载的 PDF 与原文件逐字节一致）。
