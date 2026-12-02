# 岗位定制一页简历｜执行入口

先读 [PROJECT_BRIEF.md](PROJECT_BRIEF.md) 和 [README.md](README.md)。针对求职、实习、业务合作或科研申报运行项目时，先读 [Agent 技能](skills/targeted-resume/SKILL.md) 及其 [定位与防回潮规范](skills/targeted-resume/references/zh-CN/positioning.md)。

- **以争取资格为目标，清除防御性表达**：事实准确是底线，岗位竞争力是目标。简历正文、岗位版 JSON 与对外说明禁用自曝短板（如“数据限制/样本不足/仅为原型”）、被动降级动词（如“参与过一些/在指导下尝试/有所涉猎”）和姿态性免责垫话；页首必须保留用户提供的有效直接联系方式（至少含邮箱），不得擅自移除。所有岗位版导出前必须通过 `npm run audit:copy`（同步校验联系方式完备与非逐字照抄底稿）。
- **拆解目标硬判据，重构多视角履历**：先检索公开岗位要求或业务痛点（博查优先，其次用户指定检索工具、内置搜索或提供的 JD），提炼 3–5 条硬判据，再从 `private/profile.json` 与 `private/growth-inbox.json` 泛化选材。同一底稿面向不同岗位须重构 `headline`、`highlight.factId`、条目顺序、动词焦点以及技能/概览行的 `subtitle`，严禁照抄底稿；缺指标时用五维硬证据（现场约束、技术机制、可核实交付物、外部背书、交接复用）支撑，并在私有证据中给出增分补料清单。
- **持续维护原子化经历库**：每条改写回溯 `factId` / `detailId`。经 README 置顶一键安装提示词或 [INSTALL_PROMPT.md](INSTALL_PROMPT.md) 授权后，通过 `npm run growth -- init|link-workspace|add|list|merge|revert` 跨会话维护 `private/growth-inbox.json` 与 `private/profile.json`（保留稳定 ID、快照可回滚、支持 `~/.targeted-resume-workspace` 跨目录定位）。
- **纯 Agent / CLI 驱动与独立成品交付**：解析、反防御审计、经历维护与 A4 PDF/HTML 导出全部由终端和脚本（`npm run audit:copy` / `npm run growth` / `npm run export` / `scripts/desktop.mjs`）提供，不外显浏览器端导入页。静态输出仅包含独立单页成品预览 HTML（带右下角悬浮下载按钮）与对应 PDF。
- **13 号版式固定规格**：A4 单页、纯黑白、展开唯一重点履历，支持 `auto` / `standard` / `compact` 密度档。中文字体优先设备微软雅黑、其次宋体+黑体、跨平台自动回退仓库 SIL OFL 开源字体 Noto Sans CJK SC；西文优先 Times New Roman、回退 Liberation Serif。
- **工作区隔离与公开边界**：一人一独立工作区，依赖与缓存装进 `.conda/`、`.cache/`（`scripts/setup-env.ps1` / `setup-env.sh`），个人档案与产物留在 Git 忽略的 `private/`。对外静态包携带虚构样例与经本人同意公开的真实案例（`examples/yuxuan-miao/`）。自 v1.1.0 起采用 Apache-2.0（含专利授权，见 LICENSE 与 NOTICE；v1.0.0 及更早按 MIT 继续有效），保留上游许可和字体署名。
- **完整验收与交付**：Codex 须同时加载 `no-negative-echo`。检查 `npm run audit:copy`、PDF 实际页数、A4 尺寸、阅读顺序、纯黑绘制、字体嵌入及溢出精简重试；验证虚构岗位与真实案例的中英文多岗位样例。在已授权范围内连续完成实现、测试和交付，汇报已观察结果与剩余验证条件。
