# 岗位定制一页简历

一个人用一个独立工作区。把聊天文字、旧简历、截图或扫描件和目标岗位交给 Codex。它会整理可复用的事实，按岗位选材，再交付独立预览页和一页 A4 PDF。打开成品页即可在右下角下载 PDF。

仓库随首发附带一个经本人同意公开的真实案例：[缪雨轩 · 端侧 AI / Agent 工具链](examples/yuxuan-miao/EVIDENCE.md)，含中英文岗位版 JSON 与来源记录；静态首页可直接下载其中英文 PDF。虚构样例仍用于默认演示与验收基线。

**在线预览（GitHub Pages）**：<https://yuchen486.github.io/targeted-resume/> 展示虚构样例成品页；工作台在 [/import.html](https://yuchen486.github.io/targeted-resume/import.html)，可直接下载真实案例 [中文版 PDF](https://yuchen486.github.io/targeted-resume/yuxuan-miao-zh-CN.pdf) 与 [English PDF](https://yuchen486.github.io/targeted-resume/yuxuan-miao-en.pdf)。

## 首次使用

1. 克隆项目或解压工作区 ZIP，在 Codex 中打开这个目录。项目技能在 [`skills/targeted-resume`](skills/targeted-resume/SKILL.md)。要通过 `$targeted-resume` 显式调用，将完整技能目录复制到工作区的 `.agents/skills/targeted-resume/` 后打开新会话。工作区中的 [AGENTS.md](AGENTS.md) 也提供技能入口。 [Codex 技能加载说明](https://learn.chatgpt.com/docs/build-skills#where-codex-loads-local-skills)
2. **使用 Codex 时，安装并调用 `no-negative-echo`。** 复用已安装的同源技能，或按[上游安装说明](https://github.com/yuxuan6426/no-negative-echo/blob/main/INSTALL.md)安装。[Bocha Web Search](https://clawhub.ai/Iuriak/bocha-web-search) 可选，配置本机 `BOCHA_API_KEY` 后优先使用。用户指定的检索技能或 MCP、Codex 内置联网搜索均可接续。缺少公网来源时，可用用户提供的 JD 和已核实材料出稿。
3. 用项目专属环境安装依赖。Windows 首选 Conda 和 PowerShell，在工作区根目录运行下方命令。构建和导出需要本机微软雅黑与 Times New Roman 的常规和粗体文件。
4. 在 Codex 说「使用 `$targeted-resume`，根据我附的旧简历和岗位说明生成中文数据分析实习简历」。可混合提供文本、Markdown、JSON、DOCX、PDF 与 PNG/JPEG。成品可以在 Chrome 或 Edge 离线打开。

## 环境和命令

```powershell
$env:CONDA_ENVS_PATH = Join-Path (Get-Location) '.conda'
$env:CONDA_PKGS_DIRS = Join-Path (Get-Location) '.cache/conda-pkgs'
$env:CONDA_REGISTER_ENVS = 'false'
$env:npm_config_cache = Join-Path (Get-Location) '.cache/npm'
conda env create --file environment.yml
conda run --no-capture-output -n targeted-resume npm.cmd ci
conda run --no-capture-output -n targeted-resume npm.cmd run build -- --release
conda run --no-capture-output -n targeted-resume npm.cmd run acceptance
```

环境已有时，从 `npm.cmd ci` 继续。已有独立的 Node.js 22.13+ 环境时，可直接运行相同的 npm 命令。桌面生成默认从 Windows 字体目录读取 `msyh.ttc`、`msyhbd.ttc`、`times.ttf`、`timesbd.ttf`，也可用 `RESUME_FONT_DIR` 指向已合法取得的字体目录。

- **直接出样例** `npm run export -- --profile examples/profile.json --variant examples/variants/data-analyst-zh-CN.json --out out/resume.pdf`。导出 PDF 和同名 HTML。
- **网页入口** `npm run serve`，首页 `http://127.0.0.1:4173/` 展示虚构简历。`/import.html` 接受两份 JSON 与四个本机字体文件，组件就绪后可离线生成。
- **扫描 PDF** `npm run inspect:pdf -- --input <文件> --scan`。按页提取并输出辅助核对图。`--image-page 2` 可单独生成指定页的图。
- **维护发布** 生成验收记录后运行 `npm run package:release`，得到源码工作区 ZIP、静态 ZIP 和 SHA-256 清单。公开包含虚构样例与经授权的真实案例（`examples/yuxuan-miao/`），Windows 原始字体在使用者设备上提供；`private/` 永不进入发布清单。更新线上预览时，把重新构建的 `dist/` 内容推送到 `gh-pages` 分支（保留 `.nojekyll`）。

## 工作区里的文件

| 位置 | 内容 |
| --- | --- |
| `private/profile.json` | 可复用事实底稿。更新事实时保留稳定 ID |
| `private/<目标>/<语言>/` | 岗位版、证据记录、PDF 与独立 HTML |
| `private/.intake/` | 用于核对的扫描中间件，核对后按本次任务清理 |
| `.conda/`、`.cache/` | 本机环境与可重建缓存 |
| `dist/`、`out/` | 虚构静态样例、真实案例 PDF、验收结果及发布包 |
| `examples/yuxuan-miao/` | 经本人同意公开的真实案例底稿、中英文岗位版与来源记录 |

换机时解包并重新创建环境，再导入需要保留的私有资料。迁移已生成的 PDF 和独立 HTML 只需复制这两个文件。

## 给 Agent 与维护者

从 [AGENTS.md](AGENTS.md) 进入，读取 [项目技能](skills/targeted-resume/SKILL.md)。按「材料与事实 → 目标与证据 → 岗位版 → 导出验收」完成任务。只对公网发送公开岗位检索条件，写出已使用的证据和待核内容。

- **版式** 固定 13 号。A4 单页、纯黑白、微软雅黑和 Times New Roman。用 `highlight.factId` 指定唯一重点并排在正文首位。经核验的 1–3 项数字可通过 `highlight.detailIds` 和 `highlight.caption` 显示成果与基线。无数字时展开已核实的行动和交付。其余履历各保留一条摘要和可选的证据链接。
- **密度** `layoutDensity` 支持 `auto`、`standard`、`compact`。旧文件默认 `auto`，先试标准再试紧凑。显式选档超页时保留选档并按诊断精简。可调整章节顺序、标题和选材。
- **兼容旧数据** 已有 v1 JSON 可直接读取。省略 `highlight` 时，选当前顺序第一项有已核实描述的履历。选中的履历须能通过原始材料或事实底稿核对。

[虚构底稿](examples/profile.json) · [岗位版样例](examples/variants/data-analyst-zh-CN.json) · [真实案例来源](examples/yuxuan-miao/EVIDENCE.md) · [验收记录](VERIFICATION.md) · [项目许可](LICENSE) · [第三方许可](THIRD_PARTY.md)
