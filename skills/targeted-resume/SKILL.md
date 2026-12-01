---
name: targeted-resume
description: Convert notes, documents, screenshots, scans or a verified profile into a tailored single-page A4 résumé in a dedicated workspace. Use for job applications and other résumé scenarios that need evidence-linked rewriting, PDF and offline HTML.
---

# 岗位定制一页简历 / Targeted résumé

打开专属工作区，确认同目录有 `package.json`、`examples/profile.json` 与 `scripts/export.mjs`。Codex 必须同时加载 `no-negative-echo`，安装位置和来源见工作区 README。按用户使用的语言读取 [中文流程](references/zh-CN/workflow.md) 或 [English workflow](references/en/workflow.md)。运行和导出命令均在项目根目录执行。

用户经 README 置顶安装 prompt（[INSTALL_PROMPT.md](../../INSTALL_PROMPT.md)）授权后，同时遵循 [自增长契约](references/zh-CN/growth.md) / [growth contract](references/en/growth.md)：在其他对话中自动收录简历相关事实到 `private/growth-inbox.json`，并可为用户配置工作区虚拟环境（优先 Conda，`scripts/setup-env.ps1` / `setup-env.sh`）。按 JD 写简历，不逼用户按 JD 提供信息。
