# 第三方来源

- Readable Resume HTML 的单栏结构、信息顺序与排版作为实现的参考。上游固定在 [5b0fecdf97e051228be3ed9c6db6211a89833af5](https://github.com/supertj/readable-resume-html/tree/5b0fecdf97e051228be3ed9c6db6211a89833af5)，保留 Super Lede 的 [MIT 许可](third-party/readable-resume-html/LICENSE) 和源码。
- pdfmake（MIT）生成 PDF，PDF.js（Apache-2.0）用于 PDF 校验、文本抽取与预览图渲染。静态包包含两套许可。
- fflate（MIT）用于生成和复核本地发布 ZIP，其许可随 npm 依赖提供。
- 最终版式按平台优先级读取字体：中文优先使用者本机微软雅黑（Regular/Bold），其次宋体 SimSun（Regular）+ 黑体 SimHei（标题粗体），在无 Windows 字体的 macOS / Linux / 云端环境中自动回退 SIL OFL 开源字体 Noto Sans CJK SC（Regular/Bold）；西文优先 Times New Roman（Regular/Bold），跨平台回退 SIL OFL 开源字体 Liberation Serif（Regular/Bold）。构建检查字体的名称与嵌入许可（OS/2 fsType：Editable/Preview-Print/Installable 允许子集嵌入，Restricted 拒绝），成品 PDF 携带许可允许的字体子集，发布包不包含原始 Windows 字体文件。[Windows 字体分发与文档嵌入 FAQ](https://learn.microsoft.com/en-us/typography/fonts/font-faq)
- 项目自身许可：v1.1.0 起 Apache-2.0（LICENSE + NOTICE，含明示专利授权）；v1.0.0 及更早版本按 MIT 发布并继续有效。

## 版式评审阶段使用过的开源字体

- Noto Serif SC 取自 Noto CJK 的 [985fa52c81c1d6692ccdd82bc3656e8fb932fd89](https://github.com/notofonts/noto-cjk/tree/985fa52c81c1d6692ccdd82bc3656e8fb932fd89)，固定到常规字重 400 供 PDF 嵌入。[SIL OFL 1.1](assets/fonts/OFL-NotoSerifSC.txt)
- Liberation Serif Regular 和 Bold 取自 Debian 的 [fonts-liberation2 2.1.5-1](https://packages.debian.org/bookworm/fonts-liberation2)。[上游](https://github.com/liberationfonts/liberation-fonts) · [SIL OFL 1.1](assets/fonts/OFL-Liberation.txt)
- Noto Sans CJK SC Regular 和 Bold 取自 [Noto CJK 2.004](https://github.com/notofonts/noto-cjk/tree/Sans2.004/Sans/OTF/SimplifiedChinese)。[SIL OFL 1.1](assets/fonts/OFL-NotoSansCJK.txt)
- Inter 4.001（66647c0bb）取自 [Google Fonts](https://github.com/google/fonts/tree/main/ofl/inter)，用 FontTools 固定光学字号 14 和字重 400、700。[Inter](https://rsms.me/inter/) · [SIL OFL 1.1](assets/fonts/OFL-Inter.txt)
