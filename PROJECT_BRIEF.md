# 岗位定制一页简历 · 项目接续

本项目以独立工作区、可执行反防御审计和可复用技能交付，服务于持续维护个人经历资产并按目标岗位/业务场景产出高竞争力单页 A4 简历。静态 HTML 与 PDF 本地打开即可预览和下载。

- **入口与环境**：以 [README.md](README.md) 顶部一键复制安装提示词（同步保留 [INSTALL_PROMPT.md](INSTALL_PROMPT.md)）完成全局技能同步、工作区路径锚点（`~/.targeted-resume-workspace`）、跨会话经历 CLI（`npm run growth`）与工作区虚拟环境配置（优先 Conda，`scripts/setup-env.*`）。个人档案存放在 Git 忽略的 `private/`。
- **技能与防回潮体系**：流程由 [SKILL.md](skills/targeted-resume/SKILL.md) 与 [positioning.md](skills/targeted-resume/references/zh-CN/positioning.md) 维护。Codex 须同时加载 `no-negative-echo`，优先用博查核对公开岗位要求（其余搜索工具或用户 JD 可接续），按岗位硬判据重构叙事并运行 `npm run audit:copy` 阻断防御性弱化、缺失直接联系方式与整段照抄底稿。
- **数据契约与 13 号版式**：A4 单页、纯黑白，中文优先微软雅黑、其次宋体+黑体、跨平台自动回退开源 Noto Sans CJK SC，西文优先 Times New Roman、回退 Liberation Serif。正文展开唯一重点履历，支持 `auto` / `standard` / `compact` 密度，事实与改写用 v1 稳定 ID 关联，且支持按岗位覆写有底稿支撑的条目 `title` / `subtitle` / `badge`。
- **许可与案例**：自 v1.1.0 起采用 Apache-2.0（含专利授权，LICENSE + NOTICE；v1.0.0 及更早按 MIT 继续有效）。公开包内置虚构基线与经本人授权的缪雨轩真实多岗位案例（`examples/yuxuan-miao/`）。
- **验证与发布**：依次跑 `npm run audit:copy`、`npm run acceptance`、`npm run build -- --release` 与 `npm run package:release` 生成源码与静态两份公开 ZIP。验证记录见 [VERIFICATION.md](VERIFICATION.md)。
