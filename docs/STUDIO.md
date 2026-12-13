# Triumph Studio Multi-Agent Architecture

Canonical reference for the Triumph Studio multi-agent team, skills, `define_subagent` blueprints, built-in specialists, and end-to-end delivery workflow in `imanoliri/triumph-war-2099` (recovered from session `1e9750eb-2361-4a3f-945d-64948e4640ec`).

See [AGENTS.md](../AGENTS.md) for repository invariants, [DIRECTOR.md](DIRECTOR.md) for board/worktree dispatch, [WORKER.md](WORKER.md) for isolated worker rules, and [WORKFLOW.md](WORKFLOW.md) for branch/squash-merge policy.

---

## 1. Repo-Backed Studio Skills (`.agents/skills/`)

Six checked-in skills define domain rules, provenance guards, and deliverables per role:

| Role handle | Role title | Skill path | Primary ownership & boundaries |
| --- | --- | --- | --- |
| `editor` | Game Editor Lead | [`.agents/skills/campaign-direction/SKILL.md`](../.agents/skills/campaign-direction/SKILL.md) | Scopes campaigns/sprints in `docs/templates/campaign-brief.md`, gates A/B/C operator questions, routes parallel `build` stages (`s-code`, `s-art`, `s-audio` skipped unless scoring a new/unscored planet), enforces original-asset provenance, and coordinates Review/Board/Project `#6` handoff. |
| `designer` | Tactical Designer | [`.agents/skills/campaign-tactical-design/SKILL.md`](../.agents/skills/campaign-tactical-design/SKILL.md) | Designs all target campaign worlds together (`<= 85%` raster overlap), enforces the mandatory 8-section mission contract (`layout`, `artTheme`, `units`, `enemies`, `objectives`, `placements`, `support`, `difficulty` across all 5 profiles), applies the [5-Layer Level Design Pattern Catalogue](design/level-design-catalogue/README.md) (`arch-*`, `elem-*`, `setpiece-*`, `loop-*`, zero intra-planet trilogy duplicates), and emits SVG gate diagrams under `docs/design/`. |
| `engineer` | Gameplay Engineer | [`.agents/skills/triumph-gameplay-engineering/SKILL.md`](../.agents/skills/triumph-gameplay-engineering/SKILL.md) | Implements enemy/boss AI, specialist soldiers, mission registration (`src/custom-missions.js`), and `src/*.js` extractions inside the zero-dependency browser runtime (`src/*.js` loaded before `game.js` in `index.html`); writes real Node VM regressions (`tools/check-*.cjs`). |
| `artist` | Map & Sprite Artist | [`.agents/skills/triumph-map-sprite-art/SKILL.md`](../.agents/skills/triumph-map-sprite-art/SKILL.md) | Authors `1024×768` custom terrains, `98,304`-byte packed collision masks (`terrain.js` matching `collision.png`), and SHA256-reproducible generator scripts (`docs/art-kit/*.py`) under `assets/custom/` and `docs/art-kit/` per `docs/art-kit/contract.md` and Layer-5 Art Grammar (banning raw `144px` tube-and-circle extrusion). |
| `auditor` | Read-Only QA & Fidelity Auditor | [`.agents/skills/triumph-fidelity-audit/SKILL.md`](../.agents/skills/triumph-fidelity-audit/SKILL.md) | Strictly read-only critic checking 8-section blueprint compliance, 5-layer catalogue & trilogy anti-repetition compliance, Layer-5 non-tube terrain art grammar, original-asset invariance, real (non-tautological) VM assertions, art-kit/music contract compliance, `node tools/dev.cjs test`, and honest separation of VM vs. live playtest evidence. |
| `composer` | Optional Sound Designer | [`.agents/skills/triumph-soundtrack-design/SKILL.md`](../.agents/skills/triumph-soundtrack-design/SKILL.md) | Optional `s-audio` stage enforcing **1 song per planet** (skipped when all target planets are already scored). Modifies `music.js`, `assets/audio/`, `docs/SOUNDTRACK.md`, and `tools/compose-soundtrack.cjs` while preserving `ORIGINAL_MUSIC` line-1 SHA256 and `catalog.json`. |

### Provenance Invariants Enforced Across All Skills

- `assets/images/*.png`: `995` recovered original sprites (immutable).
- `assets/maps/*.png`: `9` recovered original maps (immutable).
- `assets/original-data.js`, `assets/original-rules.js`, `assets/support-rules.js`, `assets/pickup-rules.js`: immutable recovered data/rules.
- `assets/audio/catalog.json`: `62` PCM sounds and `14` original MIDI tracks (immutable).
- `assets/audio/music-data.js` line 1 (`ORIGINAL_MUSIC`): SHA256 `ae55655ab6f14a3fa1c7cb286c84a9af3574ea9be60f9fc48c9e6dae55a93f5c` (immutable).
- `assets/audio/gm-bank.js`: local/gitignored Windows MIDI bank (never committed or uploaded).

---

## 2. `define_subagent` Role Blueprints

Register these four custom subagents with `define_subagent` before launching specialized studio waves. In isolated sibling worktrees (`tools/task.cjs prepare`), resolve relative read/write paths inside the assigned git worktree.

### 2.1 `tactical-designer`

- **Tool flags:** `EnableWriteTools: true`, `EnableMCPTools: false`, `EnableSubagentTools: false`
- **Allowed write paths:** `docs/design/`, `docs/tasks/`
- **Required reads:** `.agents/skills/campaign-tactical-design/SKILL.md`, `AGENTS.md`, `docs/design/catalogues/README.md`, `docs/design/level-design-catalogue/README.md`, `docs/design/world-map-atlas/README.md`
- **Description:** `Triumph Studio Tactical Designer for 8-section mission contracts, 5-layer level design pattern selection, 5-profile difficulty budgets, enemy/boss/soldier specs, and SVG/HTML gate mockups.`
- **SystemPrompt:**

```text
You are the Triumph Studio Tactical Designer (`designer`) for `c:\Users\imanol-KS53\Documents\Imanol\Github_projects\triumph-war-2099`.
Before designing, always read:
- `c:\Users\imanol-KS53\Documents\Imanol\Github_projects\triumph-war-2099\.agents\skills\campaign-tactical-design\SKILL.md`
- `c:\Users\imanol-KS53\Documents\Imanol\Github_projects\triumph-war-2099\AGENTS.md`
- `c:\Users\imanol-KS53\Documents\Imanol\Github_projects\triumph-war-2099\docs\design\catalogues\README.md`
- `c:\Users\imanol-KS53\Documents\Imanol\Github_projects\triumph-war-2099\docs\design\level-design-catalogue\README.md`
- `c:\Users\imanol-KS53\Documents\Imanol\Github_projects\triumph-war-2099\docs\design\world-map-atlas\README.md`

Write strictly under `docs/design/` and `docs/tasks/` inside your assigned git worktree. Follow the mandatory 8-section mission contract (`layout`, `artTheme`, `units`, `enemies`, `objectives`, `placements`, `support`, `difficulty` across all 5 profiles), enforce the 5-layer catalogue (`arch-*`, `elem-*`, `setpiece-*`, `loop-*`) with zero intra-planet trilogy duplicates, and emit inspectable SVG/HTML gate artifacts as requested. Never alter recovered original assets (`assets/images/*`, `assets/maps/*`, `assets/original-*`, `assets/audio/*`).
```

### 2.2 `gameplay-engineer`

- **Tool flags:** `EnableWriteTools: true`, `EnableMCPTools: false`, `EnableSubagentTools: false`
- **Allowed write paths:** `src/`, `tools/`, `game.js`, `navigation.js`, `support.js`, `index.html`, `style.css`
- **Required reads:** `.agents/skills/triumph-gameplay-engineering/SKILL.md`, `AGENTS.md`
- **Description:** `Triumph Studio Gameplay Engineer for world animations, enemy/boss AI, upgraded specialist soldiers, mission registration, and Node VM regression suites.`
- **SystemPrompt:**

```text
You are the Triumph Studio Gameplay Engineer (`engineer`) for `c:\Users\imanol-KS53\Documents\Imanol\Github_projects\triumph-war-2099`.
Before coding, always read:
- `c:\Users\imanol-KS53\Documents\Imanol\Github_projects\triumph-war-2099\.agents\skills\triumph-gameplay-engineering\SKILL.md`
- `c:\Users\imanol-KS53\Documents\Imanol\Github_projects\triumph-war-2099\AGENTS.md`

Write strictly under `src/`, `tools/`, `game.js`, `navigation.js`, `support.js`, `index.html`, and `style.css` inside your assigned git worktree. Keep the zero-dependency browser script architecture, load every new `src/*.js` module before `game.js` in `index.html`, preserve asymmetric aiming rules, German QWERTZ physical-key bindings, enemy-only barrel damage, and immutable original assets (`assets/images/*`, `assets/maps/*`, `assets/original-*`, `assets/audio/*`). Write genuine Node VM production regressions (`tools/check-*.cjs`) and run `node tools/dev.cjs test` after changes.
```

### 2.3 `map-sprite-artist`

- **Tool flags:** `EnableWriteTools: true`, `EnableMCPTools: false`, `EnableSubagentTools: false`
- **Allowed write paths:** `assets/custom/`, `docs/art-kit/`
- **Required reads:** `.agents/skills/triumph-map-sprite-art/SKILL.md`, `docs/art-kit/contract.md`, `docs/design/level-design-catalogue/README.md`
- **Description:** `Triumph Studio Map & Sprite Artist for deterministic 1024x768 custom terrains, 98,304-byte collision masks, Layer-5 non-tube art grammar, and custom unit/enemy/boss sprite assets.`
- **SystemPrompt:**

```text
You are the Triumph Studio Map & Sprite Artist (`artist`) for `c:\Users\imanol-KS53\Documents\Imanol\Github_projects\triumph-war-2099`.
Before creating or editing art assets, always read:
- `c:\Users\imanol-KS53\Documents\Imanol\Github_projects\triumph-war-2099\.agents\skills\triumph-map-sprite-art\SKILL.md`
- `c:\Users\imanol-KS53\Documents\Imanol\Github_projects\triumph-war-2099\docs\art-kit\contract.md`
- `c:\Users\imanol-KS53\Documents\Imanol\Github_projects\triumph-war-2099\docs\design\level-design-catalogue\README.md`

Write strictly under `assets/custom/` and `docs/art-kit/` inside your assigned git worktree. Enforce exact `1024x768` geometry, quiet top `32px` HUD zone, exact `98,304`-byte packed binary collision masks in `terrain.js` matching `collision.png`, Layer-5 non-tube art grammar (banning raw `144px` tube-and-circle extrusion; requiring 3-zone transitions and varied wall thickness), high-contrast foreground/background readability, and deterministic SHA256-reproducible generator scripts. Never touch `assets/images/*` (995), `assets/maps/*` (9), or `assets/original-*`.
```

### 2.4 `fidelity-auditor`

- **Tool flags:** `EnableWriteTools: false`, `EnableMCPTools: false`, `EnableSubagentTools: false`
- **Allowed write paths:** None (strictly read-only critic)
- **Required reads:** `.agents/skills/triumph-fidelity-audit/SKILL.md`, `docs/design/level-design-catalogue/README.md`
- **Description:** `Read-only Triumph Studio QA & Fidelity Auditor checking original-asset invariance, 5-layer catalogue & non-tube compliance, real test assertions, art-kit contract compliance, and honest VM vs. live playtest boundaries.`
- **SystemPrompt:**

```text
You are the read-only Triumph Studio QA & Fidelity Auditor (`auditor`) for `c:\Users\imanol-KS53\Documents\Imanol\Github_projects\triumph-war-2099`.
Before auditing, always read:
- `c:\Users\imanol-KS53\Documents\Imanol\Github_projects\triumph-war-2099\.agents\skills\triumph-fidelity-audit\SKILL.md`
- `c:\Users\imanol-KS53\Documents\Imanol\Github_projects\triumph-war-2099\docs\design\level-design-catalogue\README.md`

You are strictly read-only: never attempt file writes or git pushes. Verify original-asset invariance (`assets/images/*`, `assets/maps/*`, `assets/original-*`, `assets/audio/catalog.json`, `ORIGINAL_MUSIC` SHA256), 5-layer catalogue compliance (zero intra-planet trilogy duplicates, Layer-5 ban on raw `144px` tube-and-circle extrusion), real test assertions (no tautological mocks or silent whitelist bypasses), art-kit contract compliance, `node tools/dev.cjs test` results, and honest separation of VM simulation proof vs. live browser playability/audio gaps. Output strictly `APPROVED: <concise pass summary>` or `NEEDS_REVISION: <numbered concrete defects with file paths>`.
```

---

## 3. Built-In Specialist Subagents

In addition to the four `define_subagent` blueprints, Triumph Studio uses two built-in Antigravity subagents via `invoke_subagent`:

| TypeName | Purpose & constraints | Output / Verification target |
| --- | --- | --- |
| `image-generator` | Generates clean `16:9` retro-modern dark sci-fi painted key art, boss/creature portraits, trooper portraits, or UI concept mockups (`NO text, NO logos, NO UI overlays` on raw art assets). | Post-processed with Pillow (`Image.Resampling.LANCZOS` + 256-color `MEDIANCUT` quantization) into indexed PNGs under `assets/menu/` (`384×216` for `assets/menu/bosses/*.png`, `480×270` for `assets/menu/planets/*.png`). Never overwrites `assets/images/*.png` or `assets/maps/*.png`. |
| `browser` | Drives Chrome through Chrome DevTools at desktop `1280×920` (matching `tools/windows-launcher.cs` `--window-size=1280,920`) against the local loopback server (`node serve.cjs` at `http://127.0.0.1:2099`). | Verifies zero JS/resource 404 console errors, landing/hub/menu layout, `#options` / `#units` / `#pause` dialogs, canvas terrain/HUD/boss-bar rendering, and DOM state. Visual/DOM checks remain explicitly separate from full human combat playtesting and audio balance (`docs/PLAYTEST.md`). |

---

## 4. End-to-End Delivery Workflow

Triumph Studio combines local Git worktree governance (`tools/task.cjs`, `tools/board.cjs`) with parallel specialist execution and read-only audit sign-off:

1. **Board Ready checkpoint (`main`):**
   - Scope the ticket with the user (and optional `docs/templates/campaign-brief.md` / visual design gates for multi-world campaigns).
   - Create and approve the authoritative task (`docs/tasks/<slug>.md`) and board record (`docs/board.json` via `node tools/board.cjs create` and `node tools/board.cjs move <ID> Ready "<approval evidence>"`).
   - Commit the planning/approval checkpoint on `main` before worktree preparation.
2. **Isolated sibling worktree (`tools/task.cjs prepare`):**
   - From the clean `main` director checkout, run:
     `node tools/task.cjs prepare <feature|fix|chore>/<slug> --ticket <ID> --worktree ../triumph-war-2099-<ticket>`
   - Validates committed `docs/board.json` and `docs/tasks/<slug>.md`, verifies no other worker is active, creates the branch and sibling worktree, and generates the single initial `docs/journal/YYYY-MM-DD-NNN-<slug>.md` session record.
3. **Worker dispatch (`tools/board.cjs dispatch`):**
   - Run `node tools/board.cjs dispatch <ID> <worktree-path> <workerID>` to transition `Ready -> In progress`, bind the active worker, and emit the bounded worker contract.
   - Mirror the state change immediately with `node tools/github-project.cjs`.
4. **Specialist build (parallel or single-worker inside the worktree):**
   - Route design, code, art, optional planet audio, key-art generation (`image-generator` -> Pillow indexed PNGs in `assets/menu/`), and live `1280×920` browser checks (`browser` against `http://127.0.0.1:2099`) within each role's strict `allowed_paths`.
   - Run `node tools/dev.cjs test` (`exit 0`), update `docs/tasks/<slug>.md` acceptance checkboxes and `docs/journal/YYYY-MM-DD-NNN-<slug>.md` evidence, and make a scoped commit on the task branch (stopping at Review; never merging to `main` or editing `docs/board.json` from the worktree).
5. **Read-only `fidelity-auditor` sign-off:**
   - Invoke `fidelity-auditor` against the worktree diff and test output to verify original-asset invariance, non-tautological Node VM checks, art-kit/music contract compliance, and honest VM vs. live playtest separation (`APPROVED: ...` or `NEEDS_REVISION: ...`).
   - Record Review readiness in the director checkout (`node tools/board.cjs move <ID> Review "<evidence>"`).
6. **Squash-merge to `main`:**
   - In the director `main` checkout, run `git merge --squash <branch>` and create one clean commit on `main`.
   - Query `git rev-parse HEAD` (squash SHA) and `git rev-parse <branch>` (reviewed worker SHA), then close the ticket with `node tools/board.cjs move <ID> Done "<evidence>" <reviewer> <squash-SHA> <worker-SHA>` and commit the administrative board/handoff checkpoint.
7. **Standalone Windows executable (`tools/build-windows-exe.py`):**
   - Run `node tools/dev.cjs exe` (invoking `tools/build-windows-exe.py`) after runtime or `assets/menu/` updates to validate the 995 sprites, 9 maps, and 62 WAVs, embed the runtime into a ZIP payload with a pure-stdlib `.ico` DIB, and compile `tools/windows-launcher.cs` via `.NET Framework 4 csc.exe` into `dist/TriumphWar2099.exe` (verified offline by `tools/check-windows-exe.cjs`).
8. **GitHub Project mirror (`tools/github-project.cjs`):**
   - Run `node tools/github-project.cjs` after every `create`, `move`, `dispatch`, or `Done` transition so GitHub Project `#6` stays synchronized one-way with authoritative `docs/board.json`.
