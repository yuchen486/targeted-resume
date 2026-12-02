# Build a Targeted One-Page Résumé with Codex

Read [Positioning & anti-defensive rules](positioning.md) first, then run these five steps to maintain career facts, decode role criteria, write a competitive variant, and verify output.

1. **Ingest materials and capture atomic facts.** Read pasted notes, Markdown, v1 JSON, DOCX, text PDFs, PNG/JPEG images, and phone photos. Extract DOCX paragraphs, tables, and headings; run `npm run inspect:pdf -- --input <path>` for PDFs (`--scan` for scans, `--image-page <number>` for 300 DPI page checks). Verify names, dates, contacts, technical stacks, metrics, awards, links, and roles. Log unclear or conflicting fields in private `evidence.md` and proceed with verified facts.
2. **Maintain a reusable fact store.** Update `private/profile.json` following `examples/profile.json` and `examples/yuxuan-miao/profile.json`, folding in verified upgrades from `private/growth-inbox.json`. Keep stable IDs, split key experiences into reusable `detailId` facets (problem, architecture, deliverable, metrics, external validation), and record source locations. **Always keep at least one direct contact method in the header (email first, plus phone or portfolio links as provided)** so every exported résumé is immediately actionable. Preserve proper names and translate supported content faithfully. Match the user's requested language or the primary source language.
3. **Decode target hiring criteria.** Use Bocha (`bocha-web-search`) when configured; fall back in order to a user-selected search skill/MCP, Codex web search, or the supplied JD/brief. Send only public company, role, or domain keywords. Check official listings first for named employers and distill 3–5 concrete decision criteria. Produce a strong general application if no specific target is provided.
4. **Tailor a competitive variant and evidence log.** Write `variant.json` and `evidence.md` under `private/<target>/<language>/`, following [positioning.md](positioning.md):
   - Pick the single highest-leverage `highlight.factId` for criterion #1 and place it first, pairing 1–3 sourced metrics via `highlight.detailIds` and `highlight.caption`, or five-evidence proof when metrics are absent.
   - Link every bullet to `factId` and `detailId` and rewrite for the target role's angle instead of copying raw profile prose. Tailor fact-grounded `subtitle`, `badge`, or `title` overrides on supporting entries (such as role-specific skill stacks or research lines).
   - Record target criteria, retrieval sources/dates, fact mapping, an upgrade checklist of high-leverage missing facts, and unresolved fields in `evidence.md`. PDFs use verified facts only.
5. **Audit copy, export, and verify single-page A4.**
   - Run `npm run audit:copy -- --profile private/profile.json --variant <variant.json>` to catch self-sabotaging, hedging, or passive-downgrade phrasing.
   - Run `npm run export -- --profile private/profile.json --variant <variant.json> --out <resume.pdf>`. On overflow, trim low-priority text at the reported location or select `layoutDensity` (`auto`, `standard`, `compact`), keeping explicit density choices on retry while preserving full facts in `private/profile.json`.
   - Inspect the rendered PDF and offline HTML preview (with floating download) in Chrome or Edge. Deliver PDF, offline HTML, and private evidence; clean up temporary scan images in `private/.intake/`.

## Style 13 Specification

Single portrait A4 page, pure black ink (`#000000`), using device fonts: Microsoft YaHei first for Chinese, falling back to SimSun with SimHei bold headings; Times New Roman for Latin text and numerals. Expand one featured experience and keep one high-density summary plus an optional proof link per supporting entry.
