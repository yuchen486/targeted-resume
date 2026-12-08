---
name: targeted-resume
description: "构建与持续维护可溯源的个人职业经历库：从历史对话、工作区项目或旧简历建档，检索核对真实招聘原帖，按岗位硬判据生成 13 号纯黑白单页 A4 简历（PDF 与离线 HTML），支持本地多 Agent 共享与云端长周期常驻收录。(Build and maintain a verified career fact store from conversation history, workspaces, or existing materials; verify live job listings, tailor single-page A4 résumés in PDF and offline HTML, and sync milestones across local and cloud agents.)"
license: Apache-2.0
---

# 职业经历库与岗位定制一页简历 / Targeted Résumé

1. **定位专属工作区与多端网关**（优先级：`--workspace` → `TARGETED_RESUME_WORKSPACE` → `~/.targeted-resume-workspace` → 当前仓库根目录），核对目录包含 `package.json`、`scripts/growth.mjs`、`scripts/audit-copy.mjs`、`scripts/export.mjs`、`scripts/link-agents.mjs` 与 `scripts/agent-server.mjs`。Windows PowerShell 或 `conda run` 下直接调用 `node scripts/<脚本>.mjs ...`；云端或 MCP 宿主可直接调用 `career_status`、`profile_get`、`profile_put`、`growth_manage`、`resume_audit`、`resume_export` 工具。
2. **同步加载协作与语言规范**：加载 `no-negative-echo`（未安装时从 <https://github.com/yuxuan6426/no-negative-echo> 拉取至全局技能目录），并按输出语言读取对应规范后再动笔：
   - 中文：[定位与防回潮规范](references/zh-CN/positioning.md) · [执行流程](references/zh-CN/workflow.md) · [数据契约与命令速查](references/zh-CN/schema.md) · [自增长契约](references/zh-CN/growth.md)
   - English: [Positioning & anti-defensive rules](references/en/positioning.md) · [Workflow](references/en/workflow.md) · [Schema & CLI quick reference](references/en/schema.md) · [Growth contract](references/en/growth.md)

## 三环工作流

1. **从对话、工作区或材料建档**：支持一句短指令启动，从宿主经授权可访问的历史本地/云端对话、指定工作区仓库或补充文档/扫描件中抽取并交叉核对职业事实，写入 `private/profile.json`（保留稳定 `factId` / `detailId` 与至少一项有效邮箱或电话）；多源口径差异记入 `private/evidence.md`，用已核实事实推进。
2. **核对真实岗位原帖并按岗出简历**：优先调用博查（`bocha-web-search`，仅发送公开公司/岗位/地区关键词）定位岗位并核对招聘原帖的截止时间、试讲/考核形式与资格要求；提炼 3–5 条录用硬判据，重构唯一置顶重点 `highlight.factId` 与条目叙事，先通过 `node scripts/audit-copy.mjs`（或 `resume_audit`），再运行 `node scripts/export.mjs`（或 `resume_export`）生成 13 号纯黑白单页 A4 PDF 与离线 HTML。
3. **跨会话与多 Agent 共享收录**：本地运行 `node scripts/link-agents.mjs` 打通 WorkBuddy、Qoder、Codex、Claude、Antigravity、Cursor 等共享同一经历库，按宿主连接方式配置 `agent-server.mjs`；用 `growth.mjs add|list|merge|revert|reject|status|pause|resume` 维护增量事实，支持随时暂停恢复与按快照原子回滚。

## 宿主接入验收 / Host integration checks

接入 ChatGPT Dots 或豆包时，先读[多端接入指南](../../docs/multi-agent-connect.md)。Dots 的网页插件用 Secure MCP Tunnel 对接测试 stdio 上游。豆包桌面端用同机 HTTP 和 Bearer 测试凭据。以宿主工具回执验证只读调用，以隔离收录箱读回验证写入。普通聊天主动收录与历史会话读取各自复测。
