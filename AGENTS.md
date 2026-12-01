# 岗位定制一页简历｜执行入口

先读 [PROJECT_BRIEF.md](PROJECT_BRIEF.md) 和 [README.md](README.md)。针对用户求职材料运行项目时，再读 [Agent 技能](skills/targeted-resume/SKILL.md)。

- 保持静态 HTML、CSS 和 JavaScript 应用。静态首页和独立成品页展示一页简历及悬浮下载。桌面与手机共用 A4 生成器和检验逻辑，手机可在 /import.html 从 JSON 生成和下载 PDF。
- Codex 调用已安装的 no-negative-echo 与本项目技能。先整理事实，再按技能规定的顺序检索目标。事实与岗位版本分别保存在 JSON 中，每条改写回溯底稿事实。非量化描述结合实际可核实的范例。
- 一人一个独立工作区。所有依赖装进工作区虚拟环境（优先 Conda，`scripts/setup-env.ps1` / `setup-env.sh`），可重建缓存留在本地，不污染系统环境；个人档案与生成件留在 private/。
- 用户经 README 置顶安装 prompt（INSTALL_PROMPT.md）授权后，遵循 growth 契约在其他对话中自动收录简历相关事实到 private/growth-inbox.json（可审计、可撤销、永不公开），并可为用户配置工作区虚拟环境。
- 使用 13 号版式。展开唯一重点履历，支持标准或紧凑档。纸面为 A4 单页、纯黑白，中文字体优先设备微软雅黑、回退宋体+黑体，西文 Times New Roman。
- 按 JD 写简历，不逼用户按 JD 提供信息：先检索岗位要求，再从已有事实泛化收敛选材，缺料给可补全建议，避免无内容可写。Agent 是帮手不是上司更不是敌人。
- 检查 PDF 的实际页数、纸张尺寸、阅读顺序和文字嵌入。溢出时定位条目、精简并重试。对两个虚构岗位分别验证中英文四份样例。
- 保留上游许可和字体署名。项目自 v1.1.0 起采用 Apache-2.0（含专利授权，见 LICENSE 与 NOTICE；v1.0.0 及更早按 MIT 继续有效）。对外静态包携带虚构样例与经本人同意公开的真实案例（`examples/yuxuan-miao/`），其余真实留档放入 Git 忽略的私有目录。
- 在已授权范围内连续完成实现、测试和交付。发生可恢复问题时继续诊断。交付时说明已观察到的结果和仍缺少的验证条件。
