# v1 JSON Schema & CLI Quick Reference (For Agents)

Validation lives in `src/data.mjs` (schema & referential integrity) and `scripts/audit-copy.mjs` (anti-defensive phrasing, direct contact check, and verbatim-copy gate). Follow this exact contract when writing `private/profile.json` and `private/<target>/<lang>/variant.json`.

## 1. `profile.json` (Atomic Career Fact Store)

- `schemaVersion`: Must be number `1`.
- `basics`:
  - `name` (required): Localized object `{ "zh-CN": "...", "en": "..." }`.
  - `byline`, `location` (optional): Localized object `{ "zh-CN": "...", "en": "..." }`.
  - `contacts` (at least one direct channel required for export): Array of `{ "label": { "zh-CN": "...", "en": "..." }, "value": "...", "url": "..." }` where `url` uses `mailto:`, `tel:`, `https:`, or `http:`. `audit-copy.mjs` requires at least one email (`mailto:` or `@`) or phone (`tel:` or 6+ digits).
- `facts` (required non-empty array):
  - `id` (required unique string): Stable identifier across sessions.
  - `section` (required enum): One of `experience`, `projects`, `education`, `skills`, `activities`, `awards`, `credentials`, `publications`, `overview`.
  - `title` (required localized object); `subtitle`, `location`, `badge` (optional localized objects); `date` (optional plain string, e.g. `"2025.09 - 2026.06"`).
  - `link` (optional): `{ "label": { "zh-CN": "...", "en": "..." }, "url": "https://..." }` (`http:` or `https:` only).
  - `details` (optional array): Reusable facets with stable `id`:
    - `id` (required unique string), `text` (required localized object).
    - `metric` (optional): `{ "value": { "zh-CN": "...", "en": "..." }, "label": { "zh-CN": "...", "en": "..." } }`, required when referenced in `variant.highlight.detailIds`.

## 2. `variant.json` (Role-Targeted Variant)

- `schemaVersion`: Must be number `1`.
- `language`: `"zh-CN"` or `"en"`.
- `layoutDensity` (optional): `"auto"` (default), `"standard"`, or `"compact"`; throws `PDF_OVERFLOW` if single-page A4 is exceeded.
- `target`: `{ "role": "...", "company": "..." }` (`role` required, `company` optional).
- `headline`, `edition` (optional plain strings): Role-specific header positioning.
- `highlight` (recommended):
  - `factId`: Must appear in `sections`; automatically promoted to the first entry of the first section with full `bullets` expanded.
  - `detailIds` (optional array, max **3** distinct IDs): Each referenced `detailId` **must define `metric`** in `profile.json`; pass `[]` or omit when proving impact via the five-evidence framework without numbers.
  - `caption` (optional plain string): Context caption for the metric bar.
- `sections` (required non-empty array):
  - `type`: One of the nine section enums above (unique per variant); optional `title` override.
  - `entries` (required non-empty array):
    - `factId`: References `profile.facts[].id` (unique per variant; `fact.section` must equal `section.type`, except `type: "overview"` which accepts facts from any section).
    - `bullets` (optional array): `{ "detailId": "...", "text": "tailored single-language string" }`. Non-featured entries keep at most **1** concise summary bullet on export.
    - `title`, `subtitle`, `badge` (optional plain-string overrides): Allowed only when the underlying `fact` has supporting `details` or `subtitle` (or `badge` for badge overrides).

## 3. `audit:copy` Gate Rules

Every variant must pass with zero findings before export:
1. **Direct contact present**: `profile.basics.contacts` includes a valid email or phone.
2. **Zero defensive phrasing**: Rejects self-sabotage (`data limitations`, `limited sample`, `preliminary prototype`, `not yet deployed`), meta-disclaimers (`not fabricated`, `for reference only`, `disclaimer`), and passive downgrades (`helped a bit`, `tried to`, `some exposure to`, `basic familiarity with`).
3. **Tailored rewriting**: When total bullets `>= 3`, normalized verbatim matches against raw `fact.details[].text[language]` must stay `< 80%`, and distinct `target.role` variants in the same language must differ in selection or phrasing.

## 4. Shell-Safe CLI Reference

Run from the workspace root (prefer `node scripts/<name>.mjs` on Windows PowerShell / `conda run` so `--` is never stripped):

```bash
# 1. Workspace pointer & cross-session growth lifecycle
node scripts/growth.mjs link-workspace
node scripts/growth.mjs init
node scripts/growth.mjs status
node scripts/growth.mjs add --id <id> --source "<source>" --excerpt "<excerpt>" [--fact-json <json-or-file>]
node scripts/growth.mjs list --status pending
node scripts/growth.mjs merge --id <id> [--fact-json <json-or-file>]
node scripts/growth.mjs pause          # "stop capturing"
node scripts/growth.mjs resume         # "resume capturing"
node scripts/growth.mjs revert --id <id>

# 2. PDF / scan intake inspection
node scripts/inspect-pdf.mjs --input <path.pdf> [--scan] [--image-page <page>]

# 3. Copy audit & single-page A4 export
node scripts/audit-copy.mjs --profile private/profile.json --variant private/<role>/<lang>/variant.json
node scripts/export.mjs --profile private/profile.json --variant private/<role>/<lang>/variant.json --out private/<role>/<lang>/resume.pdf

# 4. Repository acceptance, static build & release archives
node scripts/acceptance.mjs
node scripts/build.mjs
node scripts/release.mjs
```
