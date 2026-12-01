# Self-growth & cross-session intake

After the user grants consent via the top-of-README install prompt, any agent with this skill installed should proactively capture résumé-relevant facts encountered in **other conversations or tasks** — no manual feeding required each time.

## Intake contract

1. **Trigger**: a verifiable new fact appears — project delivery, quantified result, award, role change, skill usage, publication, contact change.
2. **Destination**: append to `private/growth-inbox.json` in the workspace (template: [examples/growth-inbox.json](../../examples/growth-inbox.json)). Create it from the template on first use; the file is Git-ignored.
3. **Record shape** (`intakeLog` entries): stable `id` (reuse factId/detailId when updating), `capturedAt` (ISO date), `source` (conversation topic / file / URL — never invented), `excerpt` (verbatim or faithful paraphrase), `status`: `pending` → `merged` | `rejected`.
4. **Merge**: after verification, fold the fact into `private/profile.json` keeping stable IDs and source records; mark the log entry `merged`. On conflict keep both versions flagged pending — never silently overwrite.
5. **Audit & revocation**: every capture is traceable (source + date). "Delete that entry" removes it and rolls back any merged fact. Intake never changes the release manifest; `private/` is never published.

## Boundaries

- Capture only clearly résumé-relevant information; skip unrelated conversation content.
- Uncertain facts stay `pending` and never enter the PDF; PDFs use verified content only.
- Without install-prompt consent, fall back to explicit mode: capture only what the user actively provides.
- Job searches still send only public company/role terms — never send captured private information into search queries.

## The agent is a helper

Write the résumé to the JD; never force the user to supply information to fit the JD. Search the role requirements first, then generalize and converge selection from existing facts (including growth intake). When evidence is missing, offer fill-in suggestions; without quantified proof, use actions and deliverables supported by source material — avoid leaving the page empty.