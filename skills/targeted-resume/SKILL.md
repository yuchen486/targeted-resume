---
name: targeted-resume
description: "Targeted Resume｜职业经历库：从对话与项目自动生长个人职业档案，核对真实招聘原帖定制纯黑白单页 A4 简历，支持全量来源溯源、随时回退及本地/云端多 Agent 共享。(Targeted Resume: self-evolving verified career store with full provenance and instant rollback, live job tailoring, and single-page monochrome A4 PDF/HTML delivery across local and cloud agents.)"
license: Apache-2.0
---

# Targeted Resume｜职业经历库 · 主技能轻路由（v2.0）

1. **定位工作区**：优先级 `--workspace` → `TARGETED_RESUME_WORKSPACE` → `~/.targeted-resume-workspace` → 当前仓库根；Windows 下直接运行 `node scripts/<脚本>.mjs`。
2. **强制配套纪律**：
   - 同步启用 `no-negative-echo`（<https://github.com/yuxuan6426/no-negative-echo>）；检索公开招聘优先调用 `bocha-web-search`。
   - **若当前宿主为 ChatGPT / OpenAI Codex / Dots**：先读 [ChatGPT / Codex 专属调校规范](workspaces/host-adapters/chatgpt-codex.md) 并强制按 `no-negative-echo` 执行（扩充泛化、直述结果、禁止机械收敛）。
   - **全局禁刷哈希**：日常建档、自进化、回退与汇报严禁对 `profile.json` / `growth-inbox.json` 反复计算 SHA-256 哈希。
   - **文件索引自维护**：在任一子工作区新增或改动文件后运行 `node scripts/sync-indexes.mjs` 同步 `INDEX.md`。
3. **按任务按需读取子工作区索引**（保持主入口轻盈，不预读无关重型分册）：

| 任务场景 | 子工作区索引 | 核心职责 |
| --- | --- | --- |
| 建档与数据结构 | [profile-core/INDEX.md](workspaces/profile-core/INDEX.md) | 历史对话/仓库/扫描件建档流程、v1 契约与 CLI 速查 |
| 找岗定制与导出 | [tailor-export/INDEX.md](workspaces/tailor-export/INDEX.md) | 招聘原帖硬判据、竞争力门禁与 `mono-highlight-a4` 单页规格 |
| 自进化、溯源与回退 | [self-evolution/INDEX.md](workspaces/self-evolution/INDEX.md) | 直接自进化（`growth evolve`）、`project/harness/model` 溯源与 `revert --last` |
| 多端互联与云端网关 | [multi-agent/INDEX.md](workspaces/multi-agent/INDEX.md) | 本地纯轻链接、对话钩子 `--verify` 与云端 MCP / 策略卡 |
| ChatGPT / Codex 适配 | [host-adapters/INDEX.md](workspaces/host-adapters/INDEX.md) | ChatGPT / Codex / Dots 反防御、泛化与禁刷哈希规范 |
