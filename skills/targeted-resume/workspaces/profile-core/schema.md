# v1 数据契约与核心命令速查

所有结构校验位于 `src/data.mjs`，文案门禁位于 `scripts/audit-copy.mjs`。编写 `private/profile.json` 与 `private/<目标>/<语言>/variant.json` 时遵循本契约。

## 1. `profile.json`（原子化事实底稿）

- `schemaVersion`：固定为数字 `1`。
- `basics`：
  - `name`（必填）：`{ "zh-CN": "...", "en": "..." }`；`byline`、`location`（可选双语对象）。
  - `contacts`（导出简历时至少含一项邮箱或电话）：`[{ label, value, url? }]`，`url` 协议仅限 `mailto:`、`tel:`、`https:`、`http:`。
- `facts`（必填非空数组）：每项含唯一 `id`、`section`（`experience` / `projects` / `education` / `skills` / `activities` / `awards` / `credentials` / `publications` / `overview`）、双语 `title`，可选 `subtitle`、`location`、`badge`、`date`、`link`、`provenance` 与 `details[]`。
  - `details[]`：每项含唯一 `id`、双语 `text`，可选 `metric: { value, label }` 与 `provenance`。
  - `provenance`（可选私有溯源元数据，不渲染至 PDF）：`{ project, harness, model, capturedAt, source }`，详见 [溯源规范](../self-evolution/provenance.md)。

## 2. `variant.json`（岗位定制版）

- `schemaVersion: 1`、`language: "zh-CN" | "en"`、`layoutDensity: "auto" | "standard" | "compact"`。
- `target: { role, company? }`、`headline?`、`edition?`。
- `highlight: { factId, detailIds?, caption? }`：`factId` 须存在于 `sections` 中，渲染时自动置顶展开全部 `bullets`；`detailIds` 最多 3 项且对应底稿 `detail` 须含 `metric`。
- `sections[]`：`type` 不可重复；每个 `entries[]` 引用 `factId`，除置顶重点外配角条目默认浓缩为第 1 条高密度结论；支持有底稿支撑的 `title` / `subtitle` / `badge` 覆写。

## 3. `audit-copy.mjs` 门禁规则

1. **直接联系方式完备**：底稿至少保留一项有效邮箱或电话。
2. **表达直述有力**：拦截自曝短板、免责套话与被动降级动词。
3. **非逐字照抄**：当岗位版 `bullets >= 3` 时，与底稿对应语言 `detail.text` 完全一致比例须 `< 80%`。

## 4. 常用 CLI 速查（Windows PowerShell / conda run 直接调用 `node scripts/...`）

```bash
node scripts/growth.mjs evolve --id <ID> --project "<项目>" --harness "<Harness全称>" --model "<模型全称>" --source "<来源>" --excerpt "<成果>"
node scripts/growth.mjs revert --last            # 撤销最近一条自进化记录
node scripts/growth.mjs revert --id <ID>         # 按 ID 回退指定记录
node scripts/growth.mjs pause | resume | status
node scripts/audit-copy.mjs --profile private/profile.json --variant private/<role>/variant.json
node scripts/export.mjs --profile private/profile.json --variant private/<role>/variant.json --out private/<role>/resume.pdf
node scripts/sync-indexes.mjs                    # 同步更新全部子工作区 INDEX.md
```
