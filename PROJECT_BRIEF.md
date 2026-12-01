# 岗位定制一页简历 · 项目接续

本项目以独立工作区和可复用技能交付。Codex 负责读材料、整理事实、核对岗位、生成岗位版与证据记录。静态 HTML 与 PDF 在本地打开后可预览和下载。

- 以 [README.md](README.md) 为安装和目录约定的入口，置顶 AI-native 安装 prompt（[INSTALL_PROMPT.md](INSTALL_PROMPT.md)）：授权跨会话自动收录（growth 契约）与工作区虚拟环境安装（优先 Conda，`scripts/setup-env.*`）。Windows 本地原字体用于 PDF 子集嵌入。个人资料存放在 `private/`。
- 岗位流程由 [技能](skills/targeted-resume/SKILL.md)维护。Codex 使用 `no-negative-echo`。博查为可选首选，其他已配置的搜索工具或用户提供的资料可接续。按 JD 写简历，不逼用户按 JD 提供信息。
- 13 号版式固定单页 A4、纯黑白。中文优先微软雅黑、回退宋体+黑体，西文 Times New Roman。正文仅展开一项重点。岗位版可选择密度，事实与改写继续用 v1 ID 关联。
- 项目自 v1.1.0 起采用 Apache-2.0（含专利授权，LICENSE + NOTICE；v1.0.0 及更早按 MIT 继续有效）。
- 先跑 `npm run acceptance`，再构建静态站并用 `npm run package:release` 生成两份公开 ZIP。代码清单和静态清单控制分发范围。验证情况见 [VERIFICATION.md](VERIFICATION.md)。
