# 贡献指南

欢迎任何人与任何 Agent 使用、修改、再分发本项目。

## 许可与授权

- 项目自 v1.1.0 起采用 **Apache License 2.0**（见 [LICENSE](LICENSE) 与 [NOTICE](NOTICE)）：允许商用、修改、再分发与私有使用，并附带**明示专利授权**；再分发时保留 LICENSE 与 NOTICE。
- v1.0.0 及更早版本按 MIT 发布，已发布版本继续有效；新贡献一律按 Apache-2.0 提交。
- 第三方组件保留各自许可（见 [THIRD_PARTY.md](THIRD_PARTY.md)）：上游 Readable Resume HTML 为 MIT，pdfmake 为 MIT，PDF.js 为 Apache-2.0，fflate 为 MIT。
- 贡献即表示同意按 Apache-2.0 授权你的提交（Apache-2.0 第 5 条）。

## 数据与隐私边界（贡献前必读）

- `private/` 与 `.env*` 永不入库。提交前确认没有真实姓名、联系方式、证件信息进入公开文件。
- 真实案例进入 `examples/` 必须有本人明确授权，并附来源记录（参照 `examples/yuxuan-miao/EVIDENCE.md`）。
- 自动收录（growth）只写本机 `private/`，不得改变发布清单。

## 开发约定

- 事实与岗位版分离：`profile.json` 存稳定 ID 事实，`variant.json` 只做选材与改写，每条 bullet 回溯 `factId`/`detailId`。
- 版式固定 13 号：A4 单页、纯黑白、设备字体（微软雅黑 → 宋体 → Times New Roman）。
- 改动渲染或数据契约后必须跑 `npm run acceptance`；新增公开文件必须显式加入 `scripts/public-files.mjs` 清单。
- 依赖只装进工作区虚拟环境（优先 Conda，`environment.yml`），不得要求全局安装。

## 提交流程

1. Fork 或分支开发，保持改动小而可回退。
2. 跑 `npm run acceptance` 与 `npm run build`，确认全部通过。
3. 更新受影响的文档（README / VERIFICATION / 技能 references）。
4. 提交 PR，说明动机、改动点与验证结果。