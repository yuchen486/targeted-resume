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

- 事实与岗位版分离：`profile.json` 维护稳定 ID 原子事实，`variant.json` 面向目标岗位重构选材与改写，每条 bullet 回溯 `factId` / `detailId`，并按需覆写有底稿支撑的 `title` / `subtitle` / `badge`（字段规则见 `skills/targeted-resume/references/zh-CN/schema.md`）。
- 版式固定 13 号：A4 单页、纯黑白、按平台优先级嵌入字体子集（中文微软雅黑 → 宋体+黑体 → SIL OFL Noto Sans CJK SC；西文 Times New Roman → Liberation Serif）。
- 改动代码、数据契约、Agent 入口（`README.md`、`INSTALL_PROMPT.md`、`llms.txt`、`skills/targeted-resume/delivery.json`）或样例后，必须通过 `node scripts/audit-copy.mjs`、`node scripts/acceptance.mjs` 与 `node scripts/build.mjs`；新增公开打包文件须登记到 `scripts/public-files.mjs`。
- 依赖安装在工作区虚拟环境（优先 Conda，`environment.yml`）与本地 `.cache/`。

## 提交流程

1. Fork 或创建分支开发，保持改动清晰可回退。
2. 运行 `npm run audit:copy && npm run acceptance && npm run build`，确认全部通过。
3. 同步更新受影响的文档、技能 references 与 `VERIFICATION.md`。
4. 提交 PR，说明改动点与实测验证结果。
