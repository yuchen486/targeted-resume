---
name: targeted-resume
description: Build and maintain a verified career fact store and generate competitive, role-targeted single-page A4 résumés (PDF and offline HTML) in a dedicated workspace. Use for job applications, internships, business pitches, research or program applications.
---

# 岗位定制一页简历 / Targeted Résumé

确认专属工作区位置（优先级：当前目录 -> `TARGETED_RESUME_WORKSPACE` -> `~/.targeted-resume-workspace`），核对同目录有 `package.json`、`scripts/export.mjs`、`scripts/audit-copy.mjs` 与 `scripts/growth.mjs`。所有运行、收录与导出命令均在工作区根目录执行（或通过 `--workspace` 指定）。

同步加载 `no-negative-echo`（若本机尚未安装，从 <https://github.com/yuxuan6426/no-negative-echo> 拉取至全局技能目录），并按用户语言读取以下三份规范后再动笔：
- 中文：[定位与防回潮规范](references/zh-CN/positioning.md) · [执行流程](references/zh-CN/workflow.md) · [自增长契约](references/zh-CN/growth.md)
- English: [Positioning & anti-defensive rules](references/en/positioning.md) · [Workflow](references/en/workflow.md) · [Growth contract](references/en/growth.md)

核心闭环：
1. 跨会话持续维护原子化经历库：用 `npm run growth -- add|list|merge|revert` 管理 `private/growth-inbox.json` 与 `private/profile.json`。
2. 结合目标岗位、业务场景或评审标准拆解 3–5 条硬判据，重构多视角竞争力文案，保留有效直接联系方式（至少含邮箱），不照抄底稿原文。
3. 导出前执行 `npm run audit:copy`（反防御、联系方式与照抄率门禁）与 `npm run export`（13 号单页 A4 PDF 与离线 HTML）。
