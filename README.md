# 职业经历库｜从对话建档、按岗出简历、跨会话收录

在 Codex、Claude Code 或 Antigravity 里，一句话就能开始。「根据已有的对话和项目，帮我建立一份有来源的职业档案。」

- **用已有记录启动建档。** Agent 从宿主经授权可访问的本地和云端对话、项目材料中提取并交叉核对职业事实。可以从一句短指令开始，也可以上传材料或指定工作区，聚焦某段经历。
- **让真实岗位决定简历写什么。** 配置博查后，Agent 按公开岗位关键词检索，核对招聘原帖，再用可核实的经历回应试讲、技术能力或交付要求。通过 `audit:copy` 后导出一页 A4 PDF 与离线预览。[博查 Web Search](https://open.bochaai.com/)
- **平时做出的成果能进入下一份简历。** 经用户授权，宿主 Agent 在日常对话里发现上线、实测、合入、获奖等新成果时，可通过 Skill 的收录入口调用 `growth add`。核实后合并进经历库，支持暂停和按条回滚。

**真实案例｜从零建档到兼职数学教师简历。** 候选人用两条短指令分别启动建档和岗位定制。首次建档从 161 个历史对话的可访问文本等材料中整理出 **14 条经历、23 个事实要点**。岗位版围绕真实试讲要求，把 12 页数学微课和约 5 分 46 秒的讲解音频放在首位。[在 Git 工作区查看案例、聊天记录和成品](docs/cases/codex-math-tutor/README.md)

**在线样张（同一份底稿生成两类截然不同的岗位简历）**：[前沿部署 / AI Agent · 中文页](https://yuchen486.github.io/targeted-resume/yuxuan-miao-zh-CN.html)（[PDF](https://yuchen486.github.io/targeted-resume/yuxuan-miao-zh-CN.pdf)） · [English](https://yuchen486.github.io/targeted-resume/yuxuan-miao-en.html)（[PDF](https://yuchen486.github.io/targeted-resume/yuxuan-miao-en.pdf)） ｜ [AI4S 科学计算仿真 · 中文页](https://yuchen486.github.io/targeted-resume/yuxuan-miao-ai4s-zh-CN.html)（[PDF](https://yuchen486.github.io/targeted-resume/yuxuan-miao-ai4s-zh-CN.pdf)） · [English](https://yuchen486.github.io/targeted-resume/yuxuan-miao-ai4s-en.html)（[PDF](https://yuchen486.github.io/targeted-resume/yuxuan-miao-ai4s-en.pdf)） ｜ [默认虚构样例](https://yuchen486.github.io/targeted-resume/)

## AI-native 一键安装提示词（点击代码块右上角直接复制）

把下方代码块直接发给任意能读写文件与执行命令的 Agent（Codex / Claude Code / Cursor / Antigravity 等），单次粘贴即可完成独立工作区搭建、依赖技能拉取、全局技能同步、工作区路径锚点记录、隔离环境配置与跨会话经历自增长授权：

```text
请为我安装并配置「岗位定制一页简历」技能套件（targeted-resume）。

【来源与独立工作区】克隆 https://github.com/yuchen486/targeted-resume （Apache-2.0），或解压我提供的源码工作区 ZIP，为我建立独立工作区目录（一人一工作区）。

【运行条款与默认授权】
1. 本地目录与联系方式：个人履历、联系方式与岗位交付件保存在工作区 private/ 目录（Git 忽略且不进入公开发布包）；检索公开岗位要求时仅发送公开公司、岗位或业务关键词。导出简历时页首必须保留我提供的有效直接联系方式（至少包含邮箱），确保招聘方拿到 PDF 即可联系。
2. 跨会话经历自增长：授权你在其他对话与任务中捕获对简历构建有价值的新成果（项目上线、实测指标、上游 PR、专利、论文、奖项、角色变化等），通过 npm run growth -- add 记入工作区 private/growth-inbox.json，核实后用 npm run growth -- merge 合并进 private/profile.json；我随时可以说「停止收录」或「删掉那条 ×××」触发 npm run growth -- revert 回滚。
3. 工作区隔离环境：优先使用 Conda（environment.yml，环境名 targeted-resume，CONDA_ENVS_PATH 指向 .conda/，npm_config_cache 指向 .cache/npm），无 Conda 时使用 Node.js 22.13+，不改动系统全局环境。
4. 本机与跨平台字体：按优先级读取设备原版字体生成 PDF 子集（中文优先微软雅黑，其次宋体+黑体，跨平台/无 Windows 字体环境自动回退仓库 SIL OFL 开源字体 Noto Sans CJK SC；西文优先 Times New Roman，回退 Liberation Serif），并授权运行 npm ci / audit:copy / acceptance / build / export / growth / serve。

【安装步骤】
1. 阅读工作区内 AGENTS.md（或 CLAUDE.md）、README.md、skills/targeted-resume/SKILL.md 及 skills/targeted-resume/references/zh-CN/positioning.md。
2. 将 skills/targeted-resume/ 同步或链接到你的全局技能目录（如 ~/.codex/skills/targeted-resume/、~/.claude/skills/targeted-resume/ 或 ~/.agents/skills/targeted-resume/）；若全局技能目录尚无 no-negative-echo，同步从 https://github.com/yuxuan6426/no-negative-echo 拉取安装；随后在工作区运行 npm run growth -- link-workspace 把我的专属工作区绝对路径写入 ~/.targeted-resume-workspace，确保后续在任意项目对话中都能跨会话定位我的经历库。
3. 在工作区内配置隔离环境并执行 npm ci（Windows 可运行 scripts/setup-env.ps1，macOS/Linux 可运行 scripts/setup-env.sh）。
4. 运行 npm run audit:copy && npm run acceptance && npm run build 确认全部校验通过。
5. 运行 npm run growth -- init 初始化 private/growth-inbox.json；如我提供了旧简历、个人主页或项目材料，按原子化结构整理进 private/profile.json。
6. 完成后直接汇报：工作区路径、全局技能与路径锚点状态、环境与字体方案、收录授权已生效及撤销口令。

【协作原则】以争取目标岗位或业务资格为导向：拆解 JD 硬判据，从已有事实重构高竞争力、无防御性弱化、非照抄底稿的单页 A4 简历，导出前强制通过 npm run audit:copy，并对缺口给出增分补料清单。
```

<details>
<summary><strong>English One-Click Install Prompt (Click to expand & copy)</strong></summary>

```text
Please install and configure the "targeted-resume" skill suite for me.

[Source & Dedicated Workspace] Clone https://github.com/yuchen486/targeted-resume (Apache-2.0) or unpack my workspace archive into a dedicated workspace folder (one workspace per user).

[Operating Terms & Default Consent]
1. Local Storage & Direct Contact: Keep my career facts, contact details, and generated applications in private/ (Git-ignored and excluded from release archives). Send only public company, role, or domain keywords when researching job requirements. Always keep my valid direct contact info (at least email) in exported résumé headers so recruiters can reach me immediately.
2. Cross-Session Career Growth: Capture verifiable milestones from future conversations and tasks (shipped systems, benchmarks, merged PRs, patents, papers, awards, role updates) into private/growth-inbox.json via npm run growth -- add, and fold verified items into private/profile.json via npm run growth -- merge. I can say "stop capturing" or "delete that item" anytime to roll back via npm run growth -- revert.
3. Isolated Environment: Prefer Conda inside the workspace (.conda/ and .cache/ via environment.yml); fall back to Node.js 22.13+ with workspace-local npm cache without touching global packages.
4. Fonts & Verification: Embed subsets from local fonts first (Chinese: Microsoft YaHei -> SimSun+SimHei -> bundled SIL OFL Noto Sans CJK SC; Latin: Times New Roman -> bundled SIL OFL Liberation Serif), and run npm ci / audit:copy / acceptance / build / export / growth / serve.

[Setup Steps]
1. Read AGENTS.md (or CLAUDE.md), README.md, skills/targeted-resume/SKILL.md, and skills/targeted-resume/references/en/positioning.md.
2. Sync skills/targeted-resume/ into your global skills directory (~/.codex/skills/, ~/.claude/skills/, or ~/.agents/skills/). If no-negative-echo is not yet installed there, install it from https://github.com/yuxuan6426/no-negative-echo. Run npm run growth -- link-workspace to save my workspace path in ~/.targeted-resume-workspace.
3. Set up the workspace environment and run npm ci (scripts/setup-env.ps1 on Windows or scripts/setup-env.sh on macOS/Linux).
4. Run npm run audit:copy && npm run acceptance && npm run build and confirm all checks pass.
5. Run npm run growth -- init to create private/growth-inbox.json; if I provided existing résumé materials or profile links, organize them into private/profile.json.
6. Report the workspace path, global skill & pointer status, environment/font selection, active growth consent, and revocation commands.

[Principle] Optimize for winning interviews and qualifications: decode 3-5 hard hiring criteria from the JD, tailor multi-angle competitive bullets without copying raw profile prose or adding defensive disclaimers, pass npm run audit:copy before export, and list high-leverage missing facts as an upgrade checklist.
```

</details>

---

把旧简历、聊天记录、项目文档、个人主页、扫描件和目标岗位交给 Agent：它会沉淀原子化的可复用事实库，拆解目标岗位的录用硬判据，按岗位重构高竞争力、无防御性弱化的叙事，并交付带右下角下载按钮的独立预览页与一页 A4 PDF。

仓库内置经本人同意公开的真实多岗位案例：[缪雨轩 · 前沿部署与 AI Agent / AI4S 科学计算](examples/yuxuan-miao/EVIDENCE.md)，展示如何从同一份 `profile.json` 面向不同赛道产出高匹配中英文一页简历（共 4 份单页 A4 PDF 与独立预览页）。所有生成与校验均由终端与脚本完成，不外显浏览器导入页。

## 首次使用

1. 直接复制上方一键安装提示词发给 Codex / Claude Code / Antigravity，或手动克隆仓库后将 [`skills/targeted-resume`](skills/targeted-resume/SKILL.md) 同步到全局技能目录（`~/.codex/skills/`、`~/.claude/skills/` 或 `~/.agents/skills/`）并执行 `npm run growth -- link-workspace`。[AGENTS.md](AGENTS.md) 与 [CLAUDE.md](CLAUDE.md) 同步提供工作区入口。[Codex 技能加载说明](https://learn.chatgpt.com/docs/build-skills#where-codex-loads-local-skills)
2. **同步启用 [`no-negative-echo`](https://github.com/yuxuan6426/no-negative-echo)**（一键安装提示词会自动拉取）。检索公开岗位要求优先使用 [Bocha Web Search](https://clawhub.ai/Iuriak/bocha-web-search)（配置本机 `BOCHA_API_KEY`），也可接续其他检索技能、MCP、内置联网搜索或用户提供的 JD。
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

已有独立 Node.js 22.13+ 环境时可直接执行对应的 npm 命令。字体按设备与平台优先级自动选择：中文优先 Windows 微软雅黑（`msyh.ttc`、`msyhbd.ttc`），其次宋体+黑体（`simsun.ttc`、`simhei.ttf`），无 Windows 字体环境自动回退仓库 SIL OFL 开源字体 `NotoSansCJKsc-Regular.otf` + `NotoSansCJKsc-Bold.otf`；西文优先 `times.ttf`、`timesbd.ttf`，跨平台自动回退 `LiberationSerif-Regular.ttf` + `LiberationSerif-Bold.ttf`。也可用 `RESUME_FONT_DIR` 显式指定字体目录。

- **反防御与改写审计** `npm run audit:copy`（或指定 `--profile <底稿> --variant <岗位版>`）：阻断自我拆台、免责套话、被动降级动词、缺失直接联系方式与高比例逐字照抄底稿，并校验不同岗位的选材差异。
- **跨会话经历维护 CLI** `npm run growth -- <init|link-workspace|add|list|merge|revert|reject>`：原子化管理 `private/growth-inbox.json` 与 `private/profile.json`，支持跨目录工作区路径锚点（`~/.targeted-resume-workspace` / `TARGETED_RESUME_WORKSPACE`）、冲突保护与按稳定 ID 回滚。
- **直接导出成品** `npm run export -- --profile examples/yuxuan-miao/profile.json --variant examples/yuxuan-miao/variants/engineering-zh-CN.json --out out/resume.pdf`：静默生成单页 A4 PDF 与同名离线 HTML，也可在 Node 中调用 `scripts/desktop.mjs` 的 `exportResume()`。
- **本地成品预览** `npm run serve`，在 `http://127.0.0.1:4173/` 预览默认成品页，并通过 `/yuxuan-miao-zh-CN.html`、`/yuxuan-miao-en.html`、`/yuxuan-miao-ai4s-zh-CN.html`、`/yuxuan-miao-ai4s-en.html` 及对应 `.pdf` 查看真实多岗位成品。
- **扫描 PDF 提取** `npm run inspect:pdf -- --input <文件> --scan`（或 `--image-page <页码>`）：提取文本并输出 300 DPI 辅助核对图至 `private/.intake/`。
- **发布打包** 运行 `npm run package:release`，生成源码工作区 ZIP、静态站 ZIP 和 `SHA256SUMS.txt`；`private/` 与本机字体不进入发布包。更新线上预览时将重新构建的 `dist/` 推送至 `gh-pages` 分支（保留 `.nojekyll`）。

## 工作区目录

| 位置 | 内容 |
| --- | --- |
| `private/profile.json` | 个人原子化事实底稿，更新与扩充沿用稳定 ID |
| `private/growth-inbox.json` | 跨会话经历收录箱（通过 `npm run growth` 维护，模板见 `examples/growth-inbox.json`） |
| `private/<目标>/<语言>/` | 岗位版 JSON、私有证据与增分补料清单、PDF 及离线 HTML |
| `private/.intake/` | PDF 扫描核对中间件，复核后清理 |
| `.conda/`、`.cache/` | 工作区环境与可重建缓存 |
| `dist/`、`out/` | 静态成品构建、真实案例 PDF、验收报告及发布包 |
| `examples/yuxuan-miao/` | 经授权公开的缪雨轩底稿、双岗位中英文变体与来源记录 |

## 给 Agent 与维护者

从 [AGENTS.md](AGENTS.md) 或 [CLAUDE.md](CLAUDE.md) 进入，先读 [项目技能](skills/targeted-resume/SKILL.md) 与 [定位与防回潮规范](skills/targeted-resume/references/zh-CN/positioning.md)，按「事实原子化 → 目标硬判据拆解 → 多视角竞争力改写 → 反防御与照抄率审计 → 单页导出验收」交付。

- **竞争力与反防御**：纸面只放匹配目标硬判据的强信号——具体动作、技术机制、可核实交付、外部背书与实测基线；禁用自曝局限、被动弱化动词、过程垫话与照搬底稿原文，交付前跑 `npm run audit:copy`。
- **多岗位精准覆写**：v1 契约完全向后兼容，并在 `variant.sections[].entries[]` 支持有底稿支撑的可选 `title`、`subtitle` 与 `badge` 覆写，让同一份底稿能为不同岗位精准重排技能栈与概览行。
- **13 号版式与密度**：A4 单页、纯黑白、固定 13 号标题层级，中文优先微软雅黑、回退宋体+黑体及跨平台开源 Noto Sans CJK SC，西文优先 Times New Roman、回退 Liberation Serif。页首保留直接联系方式（邮箱优先，可选电话与作品主页），正文用 `highlight.factId` 指定唯一重点履历并置顶，配 1–3 项实测数字或五维硬证据展开；`layoutDensity` 支持 `auto`、`standard`、`compact`，显式选档超页时返回定位诊断以便精简重跑。
- **自增长维护**：授权后按 [growth 契约](skills/targeted-resume/references/zh-CN/growth.md) 通过 `npm run growth` 跨会话沉淀新成果，每次投递复用最新实力。

[独立安装提示词](INSTALL_PROMPT.md) · [虚构底稿](examples/profile.json) · [岗位版样例](examples/variants/data-analyst-zh-CN.json) · [真实案例来源](examples/yuxuan-miao/EVIDENCE.md) · [验收记录](VERIFICATION.md) · [Apache-2.0 许可](LICENSE) · [NOTICE](NOTICE) · [贡献指南](CONTRIBUTING.md) · [第三方许可](THIRD_PARTY.md)

## 共同作者与维护者

- **[yuchen486](https://github.com/yuchen486)**：项目发起者，负责 v1.0.0–v1.1.0 整体架构、13 号单页 A4 排版与字体回退引擎、AI-native 安装入口及自增长契约。
- **[yuxuan6426（缪雨轩 · Yuxuan Miao）](https://github.com/yuxuan6426)**：共同维护者与真实多岗位案例作者，负责 v1.2.x 反防御文案审计（`audit:copy`）、跨会话经历 CLI（`growth`）、多岗位精准覆写、跨平台开源字体兜底及纯 Agent / CLI 交付演进（[个人主页](https://www.yuxuan.wiki/)）。
- **AI 协作代理**：OpenAI Codex（v1.0.0–v1.1.0 实现）与 Antigravity / Google DeepMind（v1.2.x 维护迭代与多岗位验收）。

## 许可

自 v1.1.0 起采用 **Apache License 2.0**（含明示专利授权），v1.0.0 及更早版本按 MIT 发布并继续有效。再分发请保留 [LICENSE](LICENSE) 与 [NOTICE](NOTICE)。贡献规范见 [CONTRIBUTING.md](CONTRIBUTING.md)。
