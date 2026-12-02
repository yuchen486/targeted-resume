# Self-Growth & Cross-Session Career Maintenance

Once authorized via the top-of-README install prompt or [INSTALL_PROMPT.md](../../INSTALL_PROMPT.md), agents continuously capture verified career upgrades across **other conversations and repos** using the atomic `npm run growth` CLI.

## Cross-Workspace Discovery

- During setup, sync `skills/targeted-resume/` to the host global skill directory (such as `~/.codex/skills/targeted-resume/` or `~/.agents/skills/targeted-resume/`) and run `npm run growth -- link-workspace` to save the absolute workspace path in `~/.targeted-resume-workspace`.
- `scripts/growth.mjs` resolves the workspace in order: `--workspace` → `TARGETED_RESUME_WORKSPACE` → `~/.targeted-resume-workspace` → current project root.

## Capture, Merge & Rollback CLI

1. **Initialize inbox**: `npm run growth -- init` (creates `private/growth-inbox.json` if absent).
2. **Capture high-signal facts**: When a verifiable milestone surfaces (shipped system, benchmark gain, merged upstream PR, patent filing, accepted paper, award, client sign-off, role or contact update), run:
   `npm run growth -- add --id <stableId> --source "<source>" --excerpt "<excerpt>" [--fact-json <json-or-file>]`
3. **Inspect pending items**: `npm run growth -- list --status pending`.
4. **Verify and merge**: `npm run growth -- merge --id <stableId> [--fact-json <json-or-file>]`. Snapshots the prior fact state before merging and blocks silent overwrites on `detailId` conflicts unless `--force` is explicit.
5. **Atomic rollback**: When the user asks to remove an item, run `npm run growth -- revert --id <stableId>` to delete the log entry and restore `private/profile.json` from its snapshot; use `reject` to dismiss unmerged pending entries.

## Operating Boundaries

- Capture only facts that strengthen career positioning or delivery proof; skip unrelated chatter.
- Verify `pending` items before they enter a PDF, and run `npm run audit:copy` before export to verify anti-defensive tone, direct contact info, and tailored rewriting.
- Without install-prompt consent, capture only materials explicitly provided by the user; `private/` stays local and Git-ignored.
- Send only public company, role, or domain keywords when researching job requirements.
