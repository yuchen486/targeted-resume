# Self-Growth & Cross-Session Career Maintenance (`growth`)

After user authorization, local and online hosts maintain `private/growth-inbox.json` and `private/profile.json` atomically via `scripts/growth.mjs` or the MCP `growth_manage` tool. Because ordinary-chat capture depends on each host's execution model, the suite defines four explicit capture tiers.

## Four Cross-Session Capture Tiers

| Tier | Trigger Mechanism | Target Hosts & Verification | Recommended Setup |
| --- | --- | --- | --- |
| **L1 Local native prompt hook** | Host runs a local `UserPromptSubmit` hook on user prompts, filtering first-person completed milestones with an existing local file or clean public `https://` URL directly into `pending` | **OpenAI Codex** (field-verified on Windows CLI & Desktop); **Claude Code** (shared installer provided; verify locally after enabling) | Run `node scripts/install-capture-hooks.mjs --host codex` (or `claude` / `all`); see [local capture hooks guide](../../../../docs/codex-automatic-capture.md) |
| **L2 MCP + Persistent host instructions / memory** | Host honors MCP `initialize.instructions` or a one-time saved instruction/memory rule and calls `growth_manage(action="add", ifAbsent=true, skipIfPaused=true)` across chats | MCP/OpenAPI hosts with persistent instructions or memory (Muse, Coze/Dify bots, Dots/Doubao setups with persistent memory) | Copy the persistent policy card from [multi-agent-connect.md](../../../../docs/multi-agent-connect.md) or fetch MCP prompt `career-capture-policy` via `prompts/get` |
| **L3 MCP + Session rule** | User sends one capture rule at the start of a chat; subsequent natural milestone updates trigger `growth_manage(action="add")` while skipping plans | **ChatGPT Dots** (field-verified on 2026-12-08 DQ-1208-QA-N3/N4; verify cross-chat persistence per workspace memory settings) | Send the [Dots session rule card](../../../../docs/multi-agent-connect.md#3-chatgpt-dots) |
| **L4 Explicit CLI / MCP / REST call** | User or agent explicitly calls `growth.mjs add`, `growth_manage`, or `POST /api/v1/growth` | **All local and online hosts** (deterministic baseline) | Always available with `--if-absent` and `--skip-if-paused` idempotent flags |

## Cross-Workspace Discovery

- From the deployment workspace, run `node scripts/link-agents.mjs` to mount pure thin forwarding stubs into detected local hosts (`~/.agents/skills/targeted-resume/` shared by Codex/Antigravity/Copilot/OpenHands, `~/.claude/skills/`, WorkBuddy, Qoder, Qwen, Cursor, Windsurf, Trae) and write the absolute workspace path to `~/.targeted-resume-workspace`.
- Place an empty `.targeted-resume-development` marker in a development checkout to block accidental workspace registration, `setup-env.*` linking, and hook installation.
- `scripts/growth.mjs` resolves the workspace in order: `--workspace` → `TARGETED_RESUME_WORKSPACE` → `~/.targeted-resume-workspace` → current repository root.
- On Windows PowerShell or inside `conda run`, invoke `node <workspace>/scripts/growth.mjs ...` directly so `--` argument separators are never stripped by shell wrappers.

## Capture, Pause, Merge & Rollback CLI

1. **Initialize & inspect status**:
   - `node scripts/growth.mjs init` (creates `private/growth-inbox.json` with `capturePaused: false` if absent).
   - `node scripts/growth.mjs status` (reports workspace path, pause state, pending/merged/rejected counts, and profile fact count).
2. **Capture high-signal facts** (`capturedAt` records the local calendar date `YYYY-MM-DD`):
   `node scripts/growth.mjs add --id <stableId> --source "<source>" --excerpt "<excerpt>" [--fact-json <json-or-file>] [--if-absent] [--skip-if-paused]`
3. **List pending items**: `node scripts/growth.mjs list --status pending`.
4. **Verify and merge**: `node scripts/growth.mjs merge --id <stableId> [--fact-json <json-or-file>] [--force]`. Saves a pre-merge snapshot and blocks silent overwrites on `detailId` conflicts unless `--force` is specified.
5. **Pause & resume capture**:
   - On "stop capturing", run `node scripts/growth.mjs pause` (sets `capturePaused: true` so subsequent `growth add` calls are blocked or skipped when `skipIfPaused` is set).
   - On "resume capturing", run `node scripts/growth.mjs resume`.
6. **Atomic rollback**: On "delete that item", run `node scripts/growth.mjs revert --id <stableId>` to remove the entry and restore `private/profile.json` from its snapshot; run `node scripts/growth.mjs reject --id <stableId>` to dismiss unmerged pending entries.

## Operating Boundaries

- Capture only completed, verifiable facts relevant to career positioning or delivery proof; skip plans, guesses, unrelated chatter, and credentials/PII.
- Automated capture writes only to `pending` and never auto-merges into `private/profile.json`; run `node scripts/audit-copy.mjs` before export to enforce direct contact info, competitive direct phrasing, and non-verbatim rewriting.
- Without consent or while `capturePaused: true`, do not capture automatically across sessions; `private/` stays local and Git-ignored.
- Send only public company, role, city, or domain keywords when researching job listings.
