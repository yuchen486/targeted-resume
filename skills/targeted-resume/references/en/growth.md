# Self-Growth & Cross-Session Career Maintenance (`growth`)

After user authorization, hosts can maintain the career fact store atomically with `scripts/growth.mjs`. Whether ordinary conversation triggers capture depends on host behavior. Local Codex supports an optional [conversation capture hook](../../../../docs/codex-automatic-capture.md) that filters completed statements against accessible local deliverables and the capture switch before writing to the pending inbox. Validate other hosts through their own connection paths.

## Cross-Workspace Discovery

- During setup, sync `skills/targeted-resume/` to the host global skill directory (`~/.codex/skills/targeted-resume/`, `~/.claude/skills/targeted-resume/`, or `~/.agents/skills/targeted-resume/`) and run `node scripts/growth.mjs link-workspace` to record the absolute workspace path in `~/.targeted-resume-workspace`.
- `scripts/growth.mjs` resolves the workspace in order: `--workspace` → `TARGETED_RESUME_WORKSPACE` → `~/.targeted-resume-workspace` → current repository root.
- On Windows PowerShell or inside `conda run`, invoke `node <workspace>/scripts/growth.mjs ...` directly so `--` argument separators are never stripped by shell wrappers.

## Capture, Pause, Merge & Rollback CLI

1. **Initialize & inspect status**:
   - `node scripts/growth.mjs init` (creates `private/growth-inbox.json` with `capturePaused: false` if absent).
   - `node scripts/growth.mjs status` (reports workspace path, pause state, pending/merged/rejected counts, and profile fact count).
2. **Capture high-signal facts**: When a verifiable milestone surfaces (shipped system, benchmark gain, merged upstream PR, patent filing, accepted paper, award, teaching artifact, client sign-off, role or contact update), run:
   `node scripts/growth.mjs add --id <stableId> --source "<source>" --excerpt "<excerpt>" [--fact-json <json-or-file>]`
3. **List pending items**: `node scripts/growth.mjs list --status pending`.
4. **Verify and merge**: `node scripts/growth.mjs merge --id <stableId> [--fact-json <json-or-file>]`. Saves a pre-merge snapshot and blocks silent overwrites on `detailId` conflicts unless `--force` is specified.
5. **Pause & resume capture**:
   - On "stop capturing", run `node scripts/growth.mjs pause` (sets `capturePaused: true` and blocks subsequent `growth add` calls).
   - On "resume capturing", run `node scripts/growth.mjs resume`.
6. **Atomic rollback**: On "delete that item", run `node scripts/growth.mjs revert --id <stableId>` to remove the entry and restore `private/profile.json` from its snapshot; run `node scripts/growth.mjs reject --id <stableId>` to dismiss unmerged pending entries.

## Operating Boundaries

- Capture only verifiable facts relevant to career positioning or delivery proof; skip unrelated chatter.
- Verify `pending` items before they enter a PDF, and run `node scripts/audit-copy.mjs` before export to enforce anti-defensive tone, direct contact info, and non-verbatim rewriting.
- Without consent or while `capturePaused: true`, do not capture automatically across sessions; `private/` stays local and Git-ignored.
- Send only public company, role, city, or domain keywords when researching job listings.
