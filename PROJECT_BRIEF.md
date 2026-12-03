# 职业经历库｜从对话建档、按岗出简历、跨会话收录 · 项目接续

一句话启动职业建档。Agent 从宿主经授权可访问的历史对话和项目材料中抽取、核对职业事实，也可接收补充文件或定向读取工作区。给出岗位方向后，Agent 通过已配置的博查检索公开岗位，核对招聘原帖，把录用硬判据映射到经历证据，再交付一页 A4 PDF 和离线 HTML。

宿主 Agent 可在日常对话中按授权调用 Skill 的 `growth` 收录入口，将可核实的新成果存入待核箱，核实后并入底稿。建档、岗位匹配和后续收录共用同一份可追溯的经历库。[兼职数学教师真实案例](docs/cases/codex-math-tutor/README.md)

- **入口与环境**：以 [README.md](README.md) 顶部一键复制安装提示词（同步保留 [INSTALL_PROMPT.md](INSTALL_PROMPT.md)）完成全局技能同步、工作区路径锚点（`~/.targeted-resume-workspace`）、跨会话经历 CLI（`npm run growth`）与工作区虚拟环境配置（优先 Conda，`scripts/setup-env.*`）。个人档案存放在 Git 忽略的 `private/`。
- **技能与防回潮体系**：流程由 [SKILL.md](skills/targeted-resume/SKILL.md) 与 [positioning.md](skills/targeted-resume/references/zh-CN/positioning.md) 维护。Codex 须同时加载 `no-negative-echo`，优先用博查核对公开岗位要求（其余搜索工具或用户 JD 可接续），按岗位硬判据重构叙事并运行 `npm run audit:copy` 阻断防御性弱化、缺失直接联系方式与整段照抄底稿。
- **数据契约与 13 号版式**：A4 单页、纯黑白，中文优先微软雅黑、其次宋体+黑体、跨平台自动回退开源 Noto Sans CJK SC，西文优先 Times New Roman、回退 Liberation Serif。正文展开唯一重点履历，支持 `auto` / `standard` / `compact` 密度，事实与改写用 v1 稳定 ID 关联，且支持按岗位覆写有底稿支撑的条目 `title` / `subtitle` / `badge`。
- **许可与案例**：自 v1.1.0 起采用 Apache-2.0（含专利授权，LICENSE + NOTICE；v1.0.0 及更早按 MIT 继续有效）。公开包内置虚构基线与经本人授权的缪雨轩真实多岗位案例（`examples/yuxuan-miao/`）。
- **验证与发布**：依次跑 `npm run audit:copy`、`npm run acceptance`、`npm run build -- --release` 与 `npm run package:release` 生成源码与静态两份公开 ZIP。验证记录见 [VERIFICATION.md](VERIFICATION.md)。
