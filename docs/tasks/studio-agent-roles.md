# Document Triumph Studio agent roles

- Ticket: TRI-109; state in [local board](../BOARD.md).
- Branch: `chore/studio-agent-roles`

## Goal and user-visible outcome

Create a canonical reference (`docs/STUDIO.md`) documenting every Triumph Studio agent role, skill file, `define_subagent` prompt/tool-flag blueprint, built-in specialist subagent (`image-generator`, `browser`), and end-to-end delivery workflow, and link it from `AGENTS.md` and `docs/DIRECTOR.md` so any future session recovers the exact multi-agent team without searching old chat transcripts.

## Acceptance criteria

- [x] `docs/STUDIO.md` documents all 6 `.agents/skills/` studio skills, all 4 `define_subagent` role definitions (`tactical-designer`, `gameplay-engineer`, `map-sprite-artist`, `fidelity-auditor`) with exact flags and prompts, plus `image-generator` and `browser` specialist roles.
- [x] `AGENTS.md` and `docs/DIRECTOR.md` reference `docs/STUDIO.md`.
- [x] `node tools/dev.cjs test` passes (`exit 0`) with zero original-asset drift.

## Scope and decisions

- User requested on 2026-12-12 that the multi-agent studio roles designed in the prior session (`1e9750eb-2361-4a3f-945d-64948e4640ec`) be permanently documented in the repository.
- Exclusions: No gameplay or UI code edits.

## Sessions

- [2026-12-12 / 001](../journal/2026-12-12-001-studio-agent-roles.md)
