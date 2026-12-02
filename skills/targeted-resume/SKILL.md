---
name: targeted-resume
description: Build and maintain a verified career fact store and generate competitive, role-targeted single-page A4 résumés (PDF and offline HTML) in a dedicated workspace. Use for job applications, internships, business pitches, research or program applications.
---

# 岗位定制一页简历 / Targeted Résumé

打开专属工作区，确认同目录有 `package.json`、`examples/profile.json`、`scripts/export.mjs` 与 `scripts/audit-copy.mjs`。运行和导出命令均在项目根目录执行。

Codex 必须同时加载 `no-negative-echo`，并按用户语言读取以下三份规范后再动笔：
- 中文：[定位与防回潮规范](references/zh-CN/positioning.md) · [执行流程](references/zh-CN/workflow.md) · [自增长契约](references/zh-CN/growth.md)
- English: [Positioning & anti-defensive rules](references/en/positioning.md) · [Workflow](references/en/workflow.md) · [Growth contract](references/en/growth.md)

核心目标：结合目标岗位、业务场景或评审标准，持续维护原子化事实底稿（`private/profile.json` + `private/growth-inbox.json`），产出高竞争力、强匹配、零防御性弱化的单页 A4 简历。所有改写回溯 `factId` / `detailId`，导出前执行 `npm run audit:copy` 与 `npm run export`。
