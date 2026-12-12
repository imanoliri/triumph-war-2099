# Add unique soundtracks for all remaining planets and wire per-planet auto-selection

- Ticket: TRI-114; state in [local board](../BOARD.md).
- Branch: `feature/per-planet-soundtracks`

## Goal and user-visible outcome

Follow `.agents/skills/triumph-soundtrack-design/SKILL.md` (strict 1 song per planet) by composing 7 new distinct deterministic tracks (`industrial`, `mercenary`, `toxic-marsh`, `airless-moon`, `floating-habitats`, `abandoned`, `orbital-scrapyard`) in `tools/compose-soundtrack.cjs` + regenerating `ROYALTY_FREE_MUSIC` in `assets/audio/music-data.js` while keeping line 1 (`ORIGINAL_MUSIC`) byte-identical, wiring automatic per-planet track selection in `music.js`, `game.js`, `src/campaign-menu.js`, and `#music-track` in `index.html`, and updating `docs/SOUNDTRACK.md` and `tools/check-music.cjs`.

## Acceptance criteria

- [x] `tools/compose-soundtrack.cjs` keeps the 8 existing themes (`title`, `snow`, `maritime`, `capital`, `desert`, `jungle`, `volcanic`, `undercity`) and adds 7 distinct deterministic planet compositions (`industrial`, `mercenary`, `toxic-marsh`, `airless-moon`, `floating-habitats`, `abandoned`, `orbital-scrapyard`), regenerating `ROYALTY_FREE_MUSIC` in `assets/audio/music-data.js` while preserving line-1 `ORIGINAL_MUSIC` SHA256 (`ae55655ab6f14a3fa1c7cb286c84a9af3574ea9be60f9fc48c9e6dae55a93f5c`) and `assets/audio/catalog.json` (`62` sounds / `14` music).
- [x] `music.js` supports all 15 theme keys (`14..28`), planet/environment aliases (including planet display names), zero network APIs, and persistent manual overrides.
- [x] `game.js` (`loadCustomMission`) automatically selects the planet's theme track for custom planet missions while preserving original `s.rules.music` MIDI tracks for all 9 Khora Prime missions; `src/campaign-menu.js` previews planet tracks on Planet Hubs / Mission Briefings and `title` on the Star-Map.
- [x] `index.html` `#music-track` includes all 15 environment/planet options; `docs/SOUNDTRACK.md` documents all 15 themes and provenance.
- [x] `tools/check-music.cjs` and `node tools/dev.cjs test` pass (`exit 0`), and `fidelity-auditor` approves (`APPROVED`).

## Scope and decisions

- User asked on 2026-12-12: "Can you do music per planets too?"
- Exclusions: Never modify `ORIGINAL_MUSIC` line 1, `assets/audio/catalog.json`, `assets/images/*`, `assets/maps/*`, `assets/original-*`, or commit `assets/audio/gm-bank.js`.

## Sessions

- [2026-12-12 / 008](../journal/2026-12-12-008-per-planet-soundtracks.md)
