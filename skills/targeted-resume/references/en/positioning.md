# Role Positioning, Career Maintenance, and Anti-Defensive Writing

A résumé exists to win the next gate—screening, interview, technical collaboration, admission, or funding. Factual accuracy is the floor; role competitiveness is the goal.

## 1. Decode Target Criteria and Converge Selection

Before writing `variant.json`, run three convergence steps:

1. **Extract 3–5 hiring criteria**: Derive the concrete decision signals from the official listing, public role benchmarks, or business brief (such as end-to-end delivery under real constraints, protocol/systems engineering depth, quantitative verification or publications, and cross-team execution).
2. **Map the fact store by fit**: Align entries from `private/profile.json` and `private/growth-inbox.json` against those criteria (`direct match` → `strong transferable match` → `high-leverage gap`). Never leave the page thin or stall waiting for JD-formatted inputs.
3. **Select one highest-leverage highlight (`highlight.factId`)**: Place the single strongest proof of criterion #1 at the top of the A4 page with concrete actions, mechanisms, deliverables, and 1–3 sourced metrics when available. Assign each supporting entry a distinct criterion with one high-density summary, tailoring `subtitle`, `badge`, and `bullets` to the role.

## 2. Maintain a Living, Multi-Angle Fact Store

Treat `private/profile.json` as an evolving career asset rather than a one-off draft:

- **Store atomic `details`**: Split major projects and roles into reusable `detailId` facets (`summary`, `architecture`, `delivery`, domain angles, and sourced `metric` entries) while preserving stable IDs.
- **Capture compounding upgrades**: Record merged upstream PRs, patent filings, accepted papers, live deployments, client sign-offs, and new benchmarks in `private/growth-inbox.json` and fold verified upgrades into `private/profile.json`.
- **Never copy-paste raw profile prose across roles**: Different target roles from the same profile must differentiate `headline`, `highlight.factId`, ordering, action-verb focus, and tailored skill/overview `subtitle` lines.

## 3. Five-Evidence Framework Without Metrics

When verified numbers are absent, build strong credibility from five verifiable dimensions instead of weakening the claim:

1. **Operational constraints**: Name the real stakeholder, workflow bottleneck, or deployment boundary (offline kiosk, capped API budget, industrial solver API, multi-source alignment).
2. **Engineering mechanism**: Specify the architecture, protocol, deterministic solver, or verification loop.
3. **Inspectable deliverables**: Point to live apps, merged upstream PR numbers, accepted patent filings, published papers, or reproducible repositories.
4. **External validation**: Cite national/provincial awards, commissioning organizations, upstream co-author credits, or client acceptance.
5. **Handoff and reuse**: Highlight regression tests, documentation, zero-dependency packaging, or reusable skills.

In private `evidence.md`, add an **Upgrade Checklist** naming the 2–3 missing facts (latency, adoption scale, client outcome) that would raise the candidate's competitiveness fastest.

## 4. Anti-Regression Rules Against Defensive Phrasing

Apply these rules to every `variant.json`, summary, and deliverable, and enforce them with `npm run audit:copy` before export:

| Rule | Disallowed pattern | Direct replacement |
| --- | --- | --- |
| **No self-sabotage** | Mentioning "data limitations", "limited sample", "preliminary prototype", "known limitations", or "not yet deployed" inside résumé bullets | State the verified scope, baseline comparison, and delivered capability |
| **No passive downgrades** | Opening with "helped a bit", "assisted slightly", "tried to", "some exposure to", "may help", or "basic familiarity" | Use accurate ownership verbs for the segment actually delivered: Led, Architected, Implemented, Shipped, Merged, Verified, Reduced |
| **No meta-disclaimers** | Adding "not fabricated", "for reference only", "disclaimer", or apologetic hedging | Drop self-certifying prose; keep traceability in `factId`/`detailId` and private `evidence.md` |
| **No process narration** | Padding deliverables with "I have organized..." or "due to limited materials..." | Output the tailored artifacts, fit mapping, and upgrade checklist directly |
| **Keep direct contact info** | Stripping the candidate's email or phone in the name of privacy, leaving the résumé uncontactable | Always include at least one direct contact channel in the header (email first, plus phone, GitHub, or portfolio as supplied) so recruiters can reach the candidate immediately |
| **Separate contracts from hedging** | Writing storage or licensing terms as anxious warnings | State operational rules neutrally (`private/` stays local and Git-ignored; code is Apache-2.0) |
