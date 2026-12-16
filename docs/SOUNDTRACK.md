# Local environment soundtrack (TRI-067, TRI-114 & Issue #42)

Controls → Soundtrack offers Auto, all fourteen recovered MIDI tracks and **forty-three** local compositions (`Title / Briefing`, fourteen slow base planet themes for Planet Hub & Mission 1, fourteen escalated `-m2` arrangements for Mission 2, and fourteen intense `-boss` arrangements for Mission 3 Boss battles). Auto preserves every original legacy mission's exact `ORIGINAL_RULES.maps[...].music` recovered MIDI assignment (Khora Prime Missions 1–9), keeps Khora Prime's custom desert rescue operations on `'desert'` and Aurelia's legacy scenarios (`Relay Breaker*`, `Last Convoy`, `Silent Return`) on `'capital'`, and selects each new planet trilogy's darker stage arrangement via `TriumphMusic.getMissionTrackKey(m)` (`<planet>` for M1, `<planet>-m2` at `beat * 0.84` for M2, and `<planet>-boss` at `beat * 0.72` with sub-octave/low-fifth dark harmonies and war drums for M3 Boss). In the Orbital Star-Map (`src/campaign-menu.js`), opening the Star-Map before first deployment selects `title`; entering a Planet Hub unlocks WebAudio and plays that planet's slow base composition (or `title` on Khora Prime); closing the overlay back to an active mission restores that mission's exact track if another world was previewed. Replaying restarts the active stage cleanly via isolated per-track `trackGain` teardown so zero notes overlap across transitions, and returning to the Planet Hub restores the slow base composition. Choosing a track in Controls → Soundtrack overrides automatic selection across restart, difficulty change, menu navigation and mission transition until Auto is selected; reloading the page restores Auto. Tactical mode and dialogs retain the existing independent music lifecycle.

## Authored provenance

The first eight compositions (`title`, `snow`, `maritime`, `capital`, `desert`, `jungle`, `volcanic`, `undercity`) were authored during TRI-067 recovery on 2026-10-09, and the seven remaining planet compositions (`industrial`, `mercenary`, `toxic-marsh`, `airless-moon`, `floating-habitats`, `abandoned`, `orbital-scrapyard`) were authored during TRI-114 on 2026-12-12. The complete deterministic composition source is `tools/compose-soundtrack.cjs`: explicit root pitches, tempos (`beat`), bass progressions, eight-note motifs, General MIDI program choices, drum grooves and local note construction. No downloaded MIDI, audio sample, melody reference, original-game research or third-party track was used. Prior unfinished new note arrays had no durable provenance and mismatched numeric/theme keys; they remain recoverable in local checkpoint `d15c41c` and are not retained as shipped new material. This provenance record makes no legal guarantee and grants no rights over recovered original game material.

| Theme / Planet | Handle | Root MIDI pitch | Lead program (zero based) | Loop seconds |
| --- | --- | --- | --- | --- |
| Title / Briefing (`title`) | 14 | 72 | 0 | 16 |
| Arctic / Snow (`Cryon`, `snow`) | 15 | 60 | 88 | 19.2 |
| Maritime / Harbor (`Pelagos`, `maritime`) | 16 | 65 | 10 | 16 |
| Capital / Urban (`Aurelia`, `capital`) | 17 | 62 | 62 | 16 |
| Desert (`Khora Prime`, `desert`) | 18 | 64 | 104 | 16 |
| Jungle (`Verdantia`, `jungle`) | 19 | 67 | 12 | 16 |
| Volcanic (`Ignis`, `volcanic`) | 20 | 57 | 81 | 12 |
| Undercity (`Umbra`, `undercity`) | 21 | 59 | 89 | 16 |
| Industrial (`Ferrum`, `industrial`) | 22 | 55 | 30 | 13.44 |
| Mercenary (`Vanguard`, `mercenary`) | 23 | 61 | 27 | 14.72 |
| Toxic Marsh (`Vex-Mire`, `toxic-marsh`) | 24 | 58 | 71 | 17.92 |
| Airless Moon (`Luna-IX`, `airless-moon`) | 25 | 66 | 98 | 20.48 |
| Floating Habitats (`Aetheris`, `floating-habitats`) | 26 | 69 | 80 | 15.36 |
| Abandoned (`Ashen`, `abandoned`) | 27 | 56 | 48 | 18.56 |
| Orbital Scrapyard (`Station-Sigma`, `orbital-scrapyard`) | 28 | 63 | 99 | 14.08 |

`node tools/compose-soundtrack.cjs` replaces only the appended `ROYALTY_FREE_MUSIC` matrix in `assets/audio/music-data.js`, preserving the recovered `ORIGINAL_MUSIC` first line. Do not run original asset recovery for this feature. The recovered first-line SHA256 (UTF-8, no trailing newline) remains `ae55655ab6f14a3fa1c7cb286c84a9af3574ea9be60f9fc48c9e6dae55a93f5c`.

Runtime playback uses the existing local WebAudio scheduler and oscillator fallback. A pre-existing machine-local MIDI bank may supply timbres, but it is not required, redistributed or uploaded. All notes ship locally; playback/composition adds no network calls. The existing original assignments and recovered fourteen tracks remain unchanged.

## API and verification

`TriumphMusic.select(handle)` sets the current mission assignment. `setOverride('auto' | handle)` sets the manual override; `bindSelector(element)` connects the change gesture. `getThemeTrack(theme)` and `getThemeTrackKey(theme)` accept case-insensitive theme, environment and planet display-name aliases (including `Cryon`, `Ignis`, `Verdantia`, `Aurelia`, `Pelagos`, `Umbra`, `Khora Prime`, `Ferrum`, `Vanguard`, `Vex-Mire`, `Luna-IX`, `Aetheris`, `Ashen`, and `Station-Sigma`). Numeric original handles (`0–13`) and their string selector values remain supported; numeric handles `14–28` address the fifteen local themes. Unknown handles fall back to original track 0, or the local title composition if recovered data is absent. `currentTrack()` exposes the selected handle and `override()` the override mode.

VM checks verify note bounds/order, all original assignments/handles, planet/environment aliases, actual game startup binding, custom planet mission auto-selection across all 14 worlds, original Mission 1–9 MIDI preservation, change callbacks, override persistence and Auto restoration, mute/gesture/scheduler lifecycle, no network API and deterministic source parity without writing production assets. Browser UI evidence is separate in [the TRI-067 playtest](playtests/2026-10-09-tri067-soundtrack.md). Audible musical quality, loop seams, output-device behavior and sample-bank timbre need human listening.
