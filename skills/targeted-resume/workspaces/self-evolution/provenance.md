# 履历来源溯源规范（Provenance）

每条由自进化写入或人工收录的经历，均记录结构化 `provenance` 对象，回答清楚「这段履历来自哪个项目、在哪个 Harness、由哪个模型、何时收录」：

```json
{
  "project": "targeted-resume",
  "harness": "Google Antigravity",
  "model": "Gemini 4 Neon (High)",
  "capturedAt": "2026-12-08",
  "source": "项目工作区 targeted-resume · 本地交付物 D:/targeted-resume/README.md"
}
```

## 字段约定

| 字段 | 必填/推荐 | 填写规则 |
| --- | --- | --- |
| `project` | 推荐必填 | 所属项目名或工作区目录名（如 `targeted-resume`、`edgeinfer-optimizer`）。 |
| `harness` | 推荐必填 | **Harness 完整名称**（如 `OpenAI Codex`、`Google Antigravity`、`Claude Code`、`ChatGPT Dots`、`豆包桌面端`、`Tencent WorkBuddy`、`Alibaba Qoder`、`Cursor`），避免只写模糊缩写。 |
| `model` | 推荐必填 | **模型完整名称**（如 `GPT-5.3 Codex`、`Gemini 4 Neon (High)`、`Claude Sonnet 4.6`）；本地钩子若宿主未在事件中上报模型名则记录环境变量或 `未上报模型`。 |
| `capturedAt` | 自动生成 | 本地时区日历日期 `YYYY-MM-DD`（由 `formatLocalDate()` 生成）。 |
| `source` | 必填 | 具体证据或会话出处（本地文件路径、公开 `https://` 链接、项目工作区或对话 ID）。 |

## 隐私与导出隔离

- `provenance` 仅存储在 `private/profile.json`（对应 `fact` 或 `detail`）与 `private/growth-inbox.json` 演化账本中，用于回溯与审计。
- `src/data.mjs` 与 `src/pdf.mjs` 在渲染简历 PDF 与离线 HTML 时自动忽略 `provenance`，不会将内部工具或模型名印到求职简历纸面上。
