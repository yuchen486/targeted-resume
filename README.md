# 岗位定制一页简历

> ## AI-native 安装入口
>
> **把 [INSTALL_PROMPT.md](INSTALL_PROMPT.md) 里的整段 prompt 发送给任意 Agent（Codex / Claude / 其他助手），即可一步完成工作区初始化、隔离环境搭建与跨会话经历收录授权。**
>
> - **持续维护经历资产**：在其他对话与项目中自动捕获高价值交付、实测指标、上游 PR、专利与论文到 `private/growth-inbox.json`，核实后按稳定 ID 并入 `private/profile.json`（带来源与日期，随时可撤销）。
> - **工作区隔离环境**：优先使用 Conda 将依赖与缓存装进工作区 `.conda/` 与 `.cache/`，不污染系统环境。
> - **本地目录约定**：个人底稿与生成件保存在工作区 `private/`（Git 忽略、不进入公开发布包）。详见 [INSTALL_PROMPT.md](INSTALL_PROMPT.md) 与 [自增长契约](skills/targeted-resume/references/zh-CN/growth.md)。

一个人维护一个独立工作区。把旧简历、聊天记录、项目文档、个人主页、扫描件和目标岗位交给 Agent：它会沉淀原子化的可复用事实库，拆解目标岗位的录用硬判据，按岗位重构高竞争力、无防御性弱化的叙事，并交付带右下角下载按钮的独立预览页与一页 A4 PDF。

仓库内置一套经本人同意公开的真实多岗位案例：[缪雨轩 · 前沿部署与 AI Agent / AI4S 科学计算](examples/yuxuan-miao/EVIDENCE.md)，演示如何基于**同一份事实底稿**生成两类定位截然不同的中英文简历（共 4 份单页 A4 PDF 与独立预览页）。所有生成与校验均由终端与脚本完成，不外显浏览器导入页；虚构样例用于默认首页预览与验收基线。

**在线成品（GitHub Pages）**：<https://yuchen486.github.io/targeted-resume/> · 真实案例独立预览与 PDF：[前沿部署与 Agent 中文页](https://yuchen486.github.io/targeted-resume/yuxuan-miao-zh-CN.html)（[PDF](https://yuchen486.github.io/targeted-resume/yuxuan-miao-zh-CN.pdf)） / [English](https://yuchen486.github.io/targeted-resume/yuxuan-miao-en.html)（[PDF](https://yuchen486.github.io/targeted-resume/yuxuan-miao-en.pdf)） · [AI4S 与交互仿真 中文页](https://yuchen486.github.io/targeted-resume/yuxuan-miao-ai4s-zh-CN.html)（[PDF](https://yuchen486.github.io/targeted-resume/yuxuan-miao-ai4s-zh-CN.pdf)） / [English](https://yuchen486.github.io/targeted-resume/yuxuan-miao-ai4s-en.html)（[PDF](https://yuchen486.github.io/targeted-resume/yuxuan-miao-ai4s-en.pdf)）

## 首次使用

1. 克隆仓库或解压工作区 ZIP，在 Codex 中打开该目录。项目技能位于 [`skills/targeted-resume`](skills/targeted-resume/SKILL.md)；若需用 `$targeted-resume` 显式调用，将完整技能目录复制到工作区 `.agents/skills/targeted-resume/` 后开启新会话。[AGENTS.md](AGENTS.md) 同步提供入口。[Codex 技能加载说明](https://learn.chatgpt.com/docs/build-skills#where-codex-loads-local-skills)
2. **使用 Codex 时同步启用 `no-negative-echo`**（[安装说明](https://github.com/yuxuan6426/no-negative-echo/blob/main/INSTALL.md)）。检索公开岗位要求优先使用 [Bocha Web Search](https://clawhub.ai/Iuriak/bocha-web-search)（配置本机 `BOCHA_API_KEY`），也可接续其他检索技能、MCP、内置联网搜索或用户提供的 JD。
3. 在工作区专属环境中安装依赖：Windows 运行 `powershell -ExecutionPolicy Bypass -File scripts/setup-env.ps1`，macOS/Linux 运行 `bash scripts/setup-env.sh`（优先 Conda，回退 Node.js 22.13+，npm 缓存指向工作区 `.cache/npm`）。
4. 对 Agent 说明目标与材料，例如「使用 `$targeted-resume`，基于我的经历库和这份前沿部署工程师 JD 生成中文一页简历」。支持混合输入文本、Markdown、JSON、DOCX、PDF、PNG/JPEG 及公开个人档案。

## 环境和命令

```powershell
$env:CONDA_ENVS_PATH = Join-Path (Get-Location) '.conda'
$env:CONDA_PKGS_DIRS = Join-Path (Get-Location) '.cache/conda-pkgs'
$env:CONDA_REGISTER_ENVS = 'false'
$env:npm_config_cache = Join-Path (Get-Location) '.cache/npm'
conda env create --file environment.yml
conda run --no-capture-output -n targeted-resume npm.cmd ci
conda run --no-capture-output -n targeted-resume npm.cmd run audit:copy
conda run --no-capture-output -n targeted-resume npm.cmd run acceptance
conda run --no-capture-output -n targeted-resume npm.cmd run build -- --release
```

已有独立 Node.js 22.13+ 环境时可直接执行对应的 npm 命令。桌面导出按优先级读取设备原版字体：中文优先微软雅黑（`msyh.ttc`、`msyhbd.ttc`），缺失时自动回退宋体+黑体（`simsun.ttc`、`simhei.ttf`，标题使用黑体）；西文使用 `times.ttf`、`timesbd.ttf`。默认读取 Windows 字体目录，也可用 `RESUME_FONT_DIR` 指定合法取得的字体目录。

- **反防御文案审计** `npm run audit:copy`（或指定 `--profile <底稿> --variant <岗位版>`）：阻断自我拆台、免责套话、被动降级动词，并检查不同岗位的选材与改写差异。
- **直接导出成品** `npm run export -- --profile examples/yuxuan-miao/profile.json --variant examples/yuxuan-miao/variants/engineering-zh-CN.json --out out/resume.pdf`：静默生成单页 A4 PDF 与同名离线 HTML，也可在 Node 中调用 `scripts/desktop.mjs` 的 `exportResume()`。
- **本地成品预览** `npm run serve`，在 `http://127.0.0.1:4173/` 直接预览默认成品页，并通过 `/yuxuan-miao-zh-CN.html`、`/yuxuan-miao-en.html`、`/yuxuan-miao-ai4s-zh-CN.html`、`/yuxuan-miao-ai4s-en.html` 及对应 `.pdf` 查看真实多岗位成品。
- **扫描 PDF 提取** `npm run inspect:pdf -- --input <文件> --scan`（或 `--image-page <页码>`）：提取文本并输出 300 DPI 辅助核对图至 `private/.intake/`。
- **发布打包** 运行 `npm run package:release`，生成源码工作区 ZIP、静态站 ZIP 和 `SHA256SUMS.txt`；`private/` 与本机字体不进入发布包。更新线上预览时将重新构建的 `dist/` 推送至 `gh-pages` 分支（保留 `.nojekyll`）。

## 工作区目录

| 位置 | 内容 |
| --- | --- |
| `private/profile.json` | 个人原子化事实底稿，更新与扩充沿用稳定 ID |
| `private/growth-inbox.json` | 跨会话经历收录箱（授权后启用，模板见 `examples/growth-inbox.json`） |
| `private/<目标>/<语言>/` | 岗位版 JSON、私有证据与增分补料清单、PDF 及离线 HTML |
| `private/.intake/` | PDF 扫描核对中间件，复核后清理 |
| `.conda/`、`.cache/` | 工作区环境与可重建缓存 |
| `dist/`、`out/` | 静态站点构建、真实案例 PDF、验收报告及发布包 |
| `examples/yuxuan-miao/` | 经授权公开的缪雨轩底稿、双岗位中英文变体与来源记录 |

## 给 Agent 与维护者

从 [AGENTS.md](AGENTS.md) 进入，先读 [项目技能](skills/targeted-resume/SKILL.md) 与 [定位与防回潮规范](skills/targeted-resume/references/zh-CN/positioning.md)，按「事实原子化 → 目标硬判据拆解 → 多视角竞争力改写 → 反防御审计 → 单页导出验收」交付。

- **竞争力与反防御**：纸面只放匹配目标硬判据的强信号——具体动作、技术机制、可核实交付、外部背书与实测基线；禁用自曝局限、被动弱化动词与过程垫话，交付前跑 `npm run audit:copy`。
- **多岗位精准覆写**：v1 契约完全向后兼容，并在 `variant.sections[].entries[]` 支持有底稿支撑的可选 `title`、`subtitle` 与 `badge` 覆写，让同一份底稿能为不同岗位精准重排技能栈与概览行。
- **13 号版式与密度**：A4 单页、纯黑白、固定 13 号标题层级，中文优先微软雅黑、回退宋体+黑体，西文 Times New Roman。页首保留直接联系方式（邮箱优先，可选电话与作品主页），正文用 `highlight.factId` 指定唯一重点履历并置顶，配 1–3 项实测数字或五维硬证据展开；`layoutDensity` 支持 `auto`、`standard`、`compact`，显式选档超页时返回定位诊断以便精简重跑。
- **自增长维护**：授权后按 [growth 契约](skills/targeted-resume/references/zh-CN/growth.md) 持续沉淀新成果，每次投递复用最新实力。

[虚构底稿](examples/profile.json) · [岗位版样例](examples/variants/data-analyst-zh-CN.json) · [真实案例来源](examples/yuxuan-miao/EVIDENCE.md) · [验收记录](VERIFICATION.md) · [Apache-2.0 许可](LICENSE) · [NOTICE](NOTICE) · [贡献指南](CONTRIBUTING.md) · [第三方许可](THIRD_PARTY.md)

## 共同作者与维护者

- **[yuchen486](https://github.com/yuchen486)**：项目发起者，负责 v1.0.0–v1.1.0 整体架构、13 号单页 A4 排版与字体回退引擎、AI-native 安装入口及自增长契约。
- **[缪雨轩 · Yuxuan Miao (`yuxuan6426`)](https://github.com/yuxuan6426)**：共同维护者与真实多岗位案例作者，负责 v1.2.0 反防御改造、可执行文案审计（`audit:copy`）、多岗位精准覆写契约及纯 Agent / CLI 交付演进。
- **AI 协作代理**：OpenAI Codex（v1.0.0–v1.1.0 初始实现）与 Antigravity / Google DeepMind（v1.2.0 接手维护、防回潮规范与多岗位验收）。

## 许可

自 v1.1.0 起采用 **Apache License 2.0**（含明示专利授权），v1.0.0 及更早版本按 MIT 发布并继续有效。再分发请保留 [LICENSE](LICENSE) 与 [NOTICE](NOTICE)。贡献规范见 [CONTRIBUTING.md](CONTRIBUTING.md)。
