# Self-Growth & Cross-Session Career Maintenance

Once authorized via [INSTALL_PROMPT.md](../../INSTALL_PROMPT.md), agents running this skill continuously build the user's career asset store across **other conversations and projects**, so every new milestone is ready for future applications.

## Capture & Merge Contract

1. **Capture high-signal facts**: Whenever a verifiable milestone surfaces—shipped systems, benchmark gains, merged upstream PRs, patent filings, accepted papers, awards, client sign-offs, role updates, or contact changes—record it as an atomic entry.
2. **Destination**: Append to `private/growth-inbox.json` (template: [examples/growth-inbox.json](../../examples/growth-inbox.json)), created on first use and Git-ignored.
3. **Record shape** (`intakeLog`): stable `id` (reuse existing `factId`/`detailId` when upgrading), ISO date `capturedAt`, verified `source` (topic / file / PR / URL), verbatim or faithful `excerpt`, and `status`: `pending` → `merged` | `rejected`.
4. **Merge**: Fold verified records into `private/profile.json` as reusable atomic `details` with stable IDs and mark the log entry `merged`. Keep conflicting versions flagged `pending` rather than overwriting silently.
5. **Audit & revocation**: Every entry keeps its source and date. "Delete that entry" removes the record and rolls back any merged fact. `private/` stays local and never enters release manifests.

## Operating Boundaries

- Capture only facts that strengthen career positioning or delivery proof; skip unrelated chatter.
- Verify `pending` items before they enter a PDF, and run `npm run audit:copy` before export.
- Without install-prompt consent, capture only materials the user explicitly supplies.
- Send only public company, role, or domain keywords when researching job requirements.
