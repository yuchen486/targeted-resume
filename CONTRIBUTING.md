# 贡献指南

欢迎开发者与 Agent 使用、扩展和再分发本项目。

## 许可

- 自 v1.1.0 起采用 **Apache License 2.0**（见 [LICENSE](LICENSE) 与 [NOTICE](NOTICE)），包含明示专利授权；再分发请保留 LICENSE 与 NOTICE。
- v1.0.0 及更早版本按 MIT 发布并继续有效；新提交按 Apache-2.0 授权（Apache-2.0 第 5 条）。
- 第三方组件许可见 [THIRD_PARTY.md](THIRD_PARTY.md)：Readable Resume HTML（MIT）、pdfmake（MIT）、PDF.js（Apache-2.0）、fflate（MIT）。

## 目录与清单

- `private/` 与 `.env*` 保持本地与 Git 忽略，不进入公开发布包。
- 新增公开真实案例须经本人同意并附来源记录（参照 `examples/yuxuan-miao/EVIDENCE.md` 或 `docs/cases/codex-math-tutor/README.md`）；简历成品须保留直接联系方式（如公开邮箱）。
- 自动收录（growth）仅写入本机 `private/`，不改动发布清单。

## 开发约定

- 事实与岗位版分离：`profile.json` 维护稳定 ID 原子事实（可带可选 `provenance` 来源对象，绝不渲染到招聘方 PDF），`variant.json` 面向目标岗位重构选材与改写，每条 bullet 回溯 `factId` / `detailId`，并按需覆写有底稿支撑的 `title` / `subtitle` / `badge`（字段规则见 `skills/targeted-resume/workspaces/profile-core/schema.md`）。
- 轻主干 + 分域子工作区 + 自动索引：重型规则按域拆分在 `skills/targeted-resume/workspaces/` 五大子工作区。任何时候新增、重命名或修改文件，必须运行 `node scripts/sync-indexes.mjs` 刷新全部 `INDEX.md`。
- 版式规格固定为 `mono-highlight-a4`：A4 纵向单页、纯黑白、按平台优先级嵌入字体子集（中文微软雅黑 → 宋体+黑体 → SIL OFL Noto Sans CJK SC；西文 Times New Roman → Liberation Serif）。
- 改动代码、数据契约、Agent 入口（`README.md`、`INSTALL_PROMPT.md`、`llms.txt`、`skills/targeted-resume/delivery.json`）或样例后，必须通过 `node scripts/sync-indexes.mjs --check`、`node scripts/audit-copy.mjs`、`node scripts/acceptance.mjs` 与 `node scripts/build.mjs`；新增公开打包文件须登记到 `scripts/public-files.mjs`。
- 依赖安装在工作区虚拟环境（优先 Conda，`environment.yml`）与本地 `.cache/`。

## 分支维护与发布晋级（GitFlow 三分支）

本项目采用三分支维护模型，清晰区分日常开发、跨宿主测试与用户生产部署：

| 分支 | 定位 | 准入与流转规则 |
| --- | --- | --- |
| **`main`** | **稳定版 / 部署版** | 面向最终用户一键安装与生产部署；仅接受来自 `staging`（或紧急热修复）且通过全量验收的合入。负责打版本标签（如 `v1.3.1`）、发布 GitHub Release 与同步 `gh-pages` 静态站。 |
| **`staging`** | **预发布测试版** | 用于跨宿主集成验收（Codex / Claude Code / ChatGPT Dots / 豆包等）、回归复测与预发布验证。由 `develop` 汇入候选变更，全部自动化与真机测试通过后再合入 `main`。 |
| **`develop`** | **开发版（日常主干）** | 日常功能迭代、脚本优化与文档维护的默认开发分支。功能/修复分支（`feat/*`、`fix/*`、`docs/*`）从 `develop` 切出并合回 `develop`。 |

- **开发与部署目录隔离**：在 `develop` / `staging` 开发检出目录根部可放置空文件 `.targeted-resume-development`（或运行 `setup-env` 时传入 `--skip-link` / `-SkipLink`），防止开发验收覆盖个人已部署的 `~/.targeted-resume-workspace` 与宿主全局技能链接。
- **自动化门禁**：`.github/workflows/ci.yml` 在 `develop`、`staging`、`main` 的推送与 PR 上自动执行字体自检、反防御文案审计、全量验收与静态构建。

## 提交流程

1. 从 `develop` 切出功能或修复分支（如 `feat/...`、`fix/...`），保持改动清晰可回退。
2. 运行 `node scripts/sync-indexes.mjs --check`、`node scripts/ensure-fonts.mjs`、`node scripts/audit-copy.mjs`、`node scripts/acceptance.mjs` 与 `node scripts/build.mjs`，确认全部通过。
3. 同步更新受影响的文档、技能 references 与 `VERIFICATION.md`。
4. 提交 PR 至 `develop`；需要集成测试时由 `develop` 推进至 `staging`；确认无阻塞问题后由 `staging` 合并至 `main` 并打版本 Tag 发布。
