# 第三方组件与字体许可

- **Readable Resume HTML**：单栏信息层级参考自上游 [5b0fecdf97e051228be3ed9c6db6211a89833af5](https://github.com/supertj/readable-resume-html/tree/5b0fecdf97e051228be3ed9c6db6211a89833af5)，随仓保留 [MIT 许可](third-party/readable-resume-html/LICENSE) 与原始文件。
- **pdfmake（MIT）与 PDF.js（Apache-2.0）**：分别用于单页 A4 PDF 生成以及 PDF 校验、文本抽取与预览图渲染；静态发布包同步附带对应许可证副本。
- **fflate（MIT）**：用于本地发布归档 ZIP 构建与逐字节解压复核。
- **平台与跨环境字体调度**：中文优先读取设备原版微软雅黑（Regular/Bold），其次宋体 SimSun（Regular）+ 黑体 SimHei（标题粗体），在无 Windows 字体的 macOS / Linux / 云端容器中自动回退 SIL OFL 开源字体 Noto Sans CJK SC（Regular/Bold，轻量源码包解压后由 `scripts/ensure-fonts.mjs` 按需补齐）；西文优先 Times New Roman（Regular/Bold），跨平台回退 SIL OFL 开源字体 Liberation Serif（Regular/Bold）。导出前校验 PostScript 字面名称与 OS/2 `fsType` 嵌入权限，成品 PDF 仅内嵌合规字体子集，发布包不分发商业操作系统原始字体文件。[Windows 字体分发与文档嵌入 FAQ](https://learn.microsoft.com/en-us/typography/fonts/font-faq)
- **项目自身许可**：自 v1.1.0 起采用 Apache-2.0（[LICENSE](LICENSE) + [NOTICE](NOTICE)，含明示专利授权）；v1.0.0 及更早版本按 MIT 发布并继续有效。

## 随仓开源字体与许可

- **Noto Sans CJK SC（Regular / Bold）**：取自 [Noto CJK 2.004](https://github.com/notofonts/noto-cjk/tree/Sans2.004/Sans/OTF/SimplifiedChinese)。[SIL OFL 1.1](assets/fonts/OFL-NotoSansCJK.txt)
- **Liberation Serif（Regular / Bold）**：取自 Debian [fonts-liberation2 2.1.5-1](https://packages.debian.org/bookworm/fonts-liberation2)。[上游仓库](https://github.com/liberationfonts/liberation-fonts) · [SIL OFL 1.1](assets/fonts/OFL-Liberation.txt)
- **Noto Serif SC**：取自 Noto CJK [985fa52c81c1d6692ccdd82bc3656e8fb932fd89](https://github.com/notofonts/noto-cjk/tree/985fa52c81c1d6692ccdd82bc3656e8fb932fd89)。[SIL OFL 1.1](assets/fonts/OFL-NotoSerifSC.txt)
- **Inter 4.001（66647c0bb）**：取自 [Google Fonts](https://github.com/google/fonts/tree/main/ofl/inter)。[Inter 主页](https://rsms.me/inter/) · [SIL OFL 1.1](assets/fonts/OFL-Inter.txt)
