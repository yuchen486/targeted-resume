# Build a Career Fact Store & Targeted One-Page Résumé with Agents

Read [Positioning & competitive writing rules](positioning.md) and [Schema & CLI quick reference](schema.md) first, then run these five steps to build a verified profile, inspect live job listings, tailor a competitive variant, and export verified single-page output (compatible with Codex, Claude Code, Cursor, Antigravity, and other CLI-capable agents).

1. **Initialize the profile from conversations, workspaces, or documents.**
   - **Conversation & workspace bootstrap**: When the user starts with a short prompt (e.g., "Build a sourced career profile from our past conversations and projects") or points to local workspaces, review host-accessible local/cloud conversation transcripts, project READMEs, commits, and delivery artifacts to cross-check education, concrete individual contributions, and verified outcomes.
   - **Document & scan intake**: Read pasted notes, Markdown, v1 JSON, DOCX, PDFs, PNG/JPEG images, and phone photos. Run `node scripts/inspect-pdf.mjs --input <path>` for PDFs (`--scan` for scans, `--image-page <number>` for 300 DPI page checks into `private/.intake/`).
   - **Conflict handling**: Log conflicting or unconfirmed details (such as institution updates or pending award credentials) in private `evidence.md`, and move forward immediately with verified facts.
2. **Maintain an atomic, reusable fact store.** Update `private/profile.json` following `examples/yuxuan-miao/profile.json`, `docs/cases/codex-math-tutor/artifacts/profile.json`, and [schema.md](schema.md), folding in verified items from `private/growth-inbox.json`. Preserve stable `factId` / `detailId` keys and source provenance. **Always keep at least one direct contact channel in the header (email first, plus phone or portfolio links as provided)** so every exported résumé is actionable.
3. **Search public roles and verify live job listings.** Prefer Bocha (`bocha-web-search`) when configured; fall back in order to a user-selected search skill/MCP, host web search, or the supplied JD. Send only public company, role, city, or domain keywords. Once candidate listings are found, **verify the live original job post** (application deadline, interview/trial-lesson format, hard qualifications vs. preferred items, and real-time employer details rather than search snippets alone) and distill 3–5 concrete hiring criteria.
4. **Tailor a competitive variant and evidence log.** Write `variant.json` and `evidence.md` under `private/<target>/<language>/`:
   - Pick the single highest-leverage `highlight.factId` answering criterion #1 and place it first, pairing 1–3 sourced metrics via `highlight.detailIds` and `highlight.caption`, or five-evidence proof when metrics are absent.
   - Link every bullet to `factId` and `detailId` and rewrite for the target role's angle instead of copying raw profile prose. Tailor fact-grounded `title`, `subtitle`, or `badge` overrides on supporting entries.
   - Record listing URLs, verification dates, criteria mapping, high-leverage missing materials to prepare before applying, and unresolved fields in `evidence.md`. PDFs include verified facts only.
5. **Audit copy, export, and verify single-page A4.**
   - Run `node scripts/audit-copy.mjs --profile private/profile.json --variant <variant.json>` to enforce direct contact info, competitive direct phrasing, and non-verbatim tailoring.
   - Run `node scripts/export.mjs --profile private/profile.json --variant <variant.json> --out <resume.pdf>`. On `PDF_OVERFLOW`, trim low-priority phrasing or adjust `layoutDensity` (`auto`, `standard`, `compact`) while keeping `private/profile.json` intact.
   - Verify single-page layout, embedded font subsets, and standalone HTML download; clean up temporary images in `private/.intake/`.

## Monochrome Single-Page A4 Specification (`mono-highlight-a4`)

Single portrait A4 page, pure black ink (`#000000`), embedding font subsets automatically by platform priority: Microsoft YaHei first for Chinese, falling back to SimSun + SimHei headings, then bundled SIL OFL Noto Sans CJK SC on non-Windows hosts; Times New Roman first for Latin text and numerals, falling back to bundled SIL OFL Liberation Serif. Expand one featured experience and keep one high-density summary plus an optional proof link per supporting entry.
