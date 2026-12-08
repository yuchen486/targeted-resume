---
name: targeted-resume
description: "Targeted Resume｜职业经历库：从历史对话、工作区项目或已有材料建档，核对真实招聘原帖，按岗位硬判据生成纯黑白单页 A4 简历（PDF 与离线 HTML），并支持本地多 Agent 共享与云端常驻收录。(Targeted Resume: build a verified career fact store from conversations, workspaces, or existing files; verify live job listings; tailor monochrome single-page A4 résumés in PDF and offline HTML; sync milestones across local and cloud agents.)"
license: Apache-2.0
---

# Targeted Resume｜职业经历库 · 完整技能总索引

各本地 Harness 目录（`~/.agents/skills/targeted-resume/SKILL.md` 等）中只保留 `<= 12` 行的纯轻链接转发桩；本文件是工作区内的权威技能路由枢纽，说明各子目录与专题文档的职责，执行时按当前任务按需加载对应分册。

## 1. 工作区寻址与配套能力

1. **解析专属工作区**（优先级：`--workspace` → `TARGETED_RESUME_WORKSPACE` → `~/.targeted-resume-workspace` → 当前仓库根目录），核对根目录含 `package.json` 与 `scripts/`。Windows PowerShell 或 `conda run` 传参时直接执行 `node scripts/<脚本>.mjs ...`。
2. **加载配套技能**：同步启用 `no-negative-echo`（未安装时从 <https://github.com/yuxuan6426/no-negative-echo> 拉取至全局技能目录）；检索公开招聘信息优先调用 `bocha-web-search`（仅发送公开公司/岗位/城市/业务关键词）。
3. **MCP / 云端调用**：已连接 `scripts/agent-server.mjs`（`--stdio` 或 HTTP `/mcp`）的宿主可直接调用 `career_status`、`profile_get`、`profile_put`、`growth_manage`、`resume_audit`、`resume_export`，并通过 `prompts/get` 读取 `career-capture-policy` 与 `tailor-role-resume`。

## 2. 工作区子目录与分册路由

按当前任务类型只读取所需分册（中文读 `references/zh-CN/`，英文读 `references/en/`）：

| 任务场景 | 应读文档 / 目录 | 核心作用与对应脚本 |
| --- | --- | --- |
| 岗位定位、硬判据拆解与竞争力改写 | [中文定位规范](references/zh-CN/positioning.md) · [English Positioning](references/en/positioning.md) | 提炼 3–5 条录用硬判据、置顶唯一重点、证据直述与改写门禁；配合 `scripts/audit-copy.mjs` |
| 从对话/文件建档到岗位定制全流程 | [中文执行流程](references/zh-CN/workflow.md) · [English Workflow](references/en/workflow.md) | 历史对话/仓库/旧简历建档、核对招聘原帖、五维证据改写与单页导出；配合 `scripts/export.mjs` |
| 数据结构字段与命令参数速查 | [中文数据契约](references/zh-CN/schema.md) · [English Schema](references/en/schema.md) | `profile.json` / `variant.json` v1 契约、字体回退、密度参数与 CLI/MCP 速查 |
| 跨会话收录、四层捕获边界与回滚 | [中文自增长契约](references/zh-CN/growth.md) · [English Growth](references/en/growth.md) | `growth.mjs` 生命周期、暂停恢复、快照回滚与 L1–L4 宿主收录能力分层 |
| 本地多 Agent 挂载与在线平台接入 | [多端互联与云端部署指南](../../docs/multi-agent-connect.md) | `scripts/link-agents.mjs`、`scripts/agent-server.mjs`、Dots 隧道与策略卡、豆包桌面端、Muse/Coze/Dify |
| 本地日常对话自动收录钩子 | [本地对话自动收录指南](../../docs/codex-automatic-capture.md) | `scripts/prompt-capture.mjs`、`scripts/install-capture-hooks.mjs`（Codex 已实测，支持可选 Claude Code） |
| 跨宿主实测证据与验收记录 | [跨 Agent 实测报告](../../docs/field-testing/agent-integration-field-report-2026-12-08.md) · [验收记录](../../VERIFICATION.md) | 宿主实测边界、修复状态与 `scripts/acceptance.mjs` 回归项 |
| 公开基线样例与授权真实案例 | `examples/` · `docs/cases/` | 虚构基线、郭雨辰从对话建档案例、缪雨轩双赛道中英文样张（只读参考） |
| 个人私有档案与导出成品 | `private/`（Git 忽略） | `profile.json`、`growth-inbox.json`、`evidence.md`、`exports/`（留在本地工作区，不进入公开仓库或发布包） |

## 3. 三环执行摘要

1. **建档（Build Profile）**：从经授权可访问的历史对话、工作区仓库或补充文档/扫描件抽取并交叉核对职业事实，写入 `private/profile.json`（保留稳定 `factId` / `detailId` 及至少一项有效邮箱或电话）；口径差异记入 `private/evidence.md`。
2. **按岗定制（Tailor & Export）**：检索并核对真实招聘原帖，重构 `headline`、`highlight.factId` 与条目叙事；先零告警通过 `node scripts/audit-copy.mjs`（或 `resume_audit`），再经 `node scripts/export.mjs`（或 `resume_export`）交付纯黑白单页 A4 PDF 与离线 HTML（`mono-highlight-a4`）。
3. **持续收录（Grow & Rollback）**：本地通过 `link-agents.mjs` 与可选对话钩子维护同一工作区，在线通过 `agent-server.mjs` 配合宿主策略卡或 `career-capture-policy` 提示词写入待核箱（`growth_manage` / `growth.mjs add`，默认 `ifAbsent` + `skipIfPaused`，不自动合并底稿）；支持随时 `pause`、`resume` 与按快照 `revert`。
