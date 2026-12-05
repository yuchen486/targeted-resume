# v1 数据契约与 CLI 速查（Agent 专用）

所有校验逻辑位于 `src/data.mjs`（结构与引用）和 `scripts/audit-copy.mjs`（反防御、联系方式与照抄率门禁）。编写 `private/profile.json` 与 `private/<目标>/<语言>/variant.json` 时遵循以下精确契约。

## 1. `profile.json`（原子化事实底稿）

- `schemaVersion`：固定为数字 `1`。
- `basics`：
  - `name`（必填）：双语对象 `{ "zh-CN": "...", "en": "..." }`。
  - `byline`、`location`（可选）：双语对象 `{ "zh-CN": "...", "en": "..." }`。
  - `contacts`（导出简历时必填至少一项直接联系方式）：数组，每项含 `label`（双语对象）、`value`（非空字符串）及可选 `url`（协议仅限 `mailto:`、`tel:`、`https:`、`http:`）。`audit-copy.mjs` 要求至少存在一项邮箱（`mailto:` 或含 `@`）或电话（`tel:` 或 6 位以上号码）。
- `facts`（必填非空数组）：每项代表一段独立履历事实：
  - `id`（必填唯一字符串）：跨版本稳定保留。
  - `section`（必填枚举）：仅限 `experience`、`projects`、`education`、`skills`、`activities`、`awards`、`credentials`、`publications`、`overview` 九类之一。
  - `title`（必填双语对象）；`subtitle`、`location`、`badge`（可选双语对象）；`date`（可选单语字符串，如 `"2025.09 - 2026.06"`）。
  - `link`（可选）：`{ "label": { "zh-CN": "...", "en": "..." }, "url": "https://..." }`（仅限 `http:` / `https:`）。
  - `details`（可选数组）：按业务背景、工程机制、交付物、量化指标拆分稳定 `id`：
    - `id`（必填唯一字符串）、`text`（必填双语对象）。
    - `metric`（可选）：`{ "value": { "zh-CN": "...", "en": "..." }, "label": { "zh-CN": "...", "en": "..." } }`，供 `variant.highlight.detailIds` 引用。

## 2. `variant.json`（岗位定制版）

- `schemaVersion`：固定为数字 `1`。
- `language`：`"zh-CN"` 或 `"en"`。
- `layoutDensity`（可选）：`"auto"`（默认，超页自动紧凑）、`"standard"` 或 `"compact"`；显式选档超页时抛出 `PDF_OVERFLOW` 供按位置精简后重跑。
- `target`：`{ "role": "...", "company": "..." }`（`role` 必填，`company` 可选）。
- `headline`、`edition`（可选单语字符串）：按目标岗位重构顶栏定位，不与底稿或其他岗位雷同。
- `highlight`（推荐显式指定）：
  - `factId`：必须在 `sections` 选用的条目中存在，渲染时自动置顶到第一章节首条并完整展开其 `bullets`。
  - `detailIds`（可选数组，最多 **3 个**不重复 ID）：引用的每个 `detailId` 在底稿对应 `fact.details` 中**必须带有 `metric` 字段**；无量化指标时传 `[]` 或省略 `detailIds`，改用五维硬证据写 `bullets`。
  - `caption`（可选单语字符串）：指标组说明文字。
- `sections`（必填非空数组）：
  - `type`：同上九类枚举，同一 `type` 不可重复出现；`title` 可选覆写章节标题。
  - `entries`（必填非空数组）：
    - `factId`：引用底稿 `facts[].id`（同一 `factId` 不可重复选用；除 `type: "overview"` 可收纳任意 `section` 的事实外，其余章节要求 `fact.section === section.type`）。
    - `bullets`（可选数组）：每项 `{ "detailId": "...", "text": "按目标岗位重写的单语正文" }`。**注意**：除 `highlight.factId` 外，所有配角条目在导出时最多保留第 **1** 条 bullet（浓缩为一句高密度结论）。
    - `title`、`subtitle`、`badge`（可选单语覆写）：仅当底稿对应 `fact` 已有 `details` 或 `subtitle`（`badge` 覆写还可凭底稿已有 `badge`）支撑时允许覆写。

## 3. `audit:copy` 门禁规则

导出前必须零告警通过：
1. **直接联系方式完备**：`profile.basics.contacts` 至少含有效邮箱或电话。
2. **零防御性弱化**：`headline`、`edition`、`highlight.caption`、章节标题及条目 `title`/`subtitle`/`badge`/`bullets` 严禁命中自曝短板（如“数据限制/样本不足/仅为原型/未上线”）、免责套话（如“并非虚构/仅供参考/如有不妥”）和被动降级（如“参与过一些/在指导下尝试/有所涉猎/可能有助于”）。
3. **非逐字照抄**：当岗位版总 `bullets >= 3` 时，与底稿对应语言 `detail.text` 归一化后字面完全一致的比例必须 `< 80%`；同一底稿面向同语言不同 `target.role` 的岗位版签名不得雷同。

## 4. 跨平台与 PowerShell 安全命令速查

在工作区根目录执行（若使用工作区 Conda 环境，可将 `node` 替换为 `.conda/targeted-resume/node.exe` 或 `conda run --no-capture-output -n targeted-resume node`）：

```bash
# 1. 工作区锚点与经历收录生命周期
node scripts/growth.mjs link-workspace
node scripts/growth.mjs init
node scripts/growth.mjs status
node scripts/growth.mjs add --id <id> --source "<出处>" --excerpt "<摘录>" [--fact-json <JSON或文件>]
node scripts/growth.mjs list --status pending
node scripts/growth.mjs merge --id <id> [--fact-json <JSON或文件>]
node scripts/growth.mjs pause          # 用户说「停止收录」
node scripts/growth.mjs resume         # 用户说「恢复收录」
node scripts/growth.mjs revert --id <id>

# 2. PDF / 扫描件输入核验
node scripts/inspect-pdf.mjs --input <path.pdf> [--scan] [--image-page <页码>]

# 3. 岗位版反防御审计与单页 A4 导出
node scripts/audit-copy.mjs --profile private/profile.json --variant private/<role>/<lang>/variant.json
node scripts/export.mjs --profile private/profile.json --variant private/<role>/<lang>/variant.json --out private/<role>/<lang>/resume.pdf

# 4. 仓库级回归验收与构建打包
node scripts/acceptance.mjs
node scripts/build.mjs
node scripts/release.mjs
```
