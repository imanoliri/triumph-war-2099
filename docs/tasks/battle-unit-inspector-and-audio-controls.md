# Add in-battle unit click inspector and louder music mix with Master/Music/SFX audio controls

- Ticket: TRI-116; state in [local board](../BOARD.md).
- Branch: `feature/battle-unit-inspector-and-audio-controls`

## Goal and user-visible outcome

1. Clicking any unit during battle (friendly soldier, specialist, Commander, combat drone, convoy crawler, enemy Krate bug/queen, custom enemy, Planet Bug Boss, or nest) clearly indicates what kind of unit it is on the battlefield canvas (`src/rendering.js`) and in a dedicated `#unit-inspector` card below the canvas (`index.html`, `style.css`, `game.js`), without altering `s` world state, `api.state()`, `#command-hint`, or `tools/check-input.cjs` baseline parity.
2. Raise default music loudness relative to SFX (`music.js`), add persistent Master / Music / SFX volume sliders (`musicVolume > sfxVolume` by default) plus Mute Music / Mute SFX toggles & Reset Defaults inside `#controls` (`index.html`, `style.css`), and scale `game.js` `sound()` / `tone()` by `effectiveSfxGain()`.

## Acceptance criteria

- [x] `src/orders.js` (`enemyAt`) widens click hit radius (`26px`) for Planet Bug Bosses; `src/input.js` tracks `inputState.inspected` cleanly across unit/commander/enemy/nest/empty clicks & mission resets without mutating `s` world state, `api.state()`, `#command-hint`, or Mission 1/3 baseline selection behavior (`tools/check-input.cjs` passes unchanged against `326b9491`).
- [x] `src/rendering.js` (`drawSelection`) draws a clear on-canvas inspection ring & floating floating status pill above the live `inputState.inspected` target (skipping dead/removed units cleanly).
- [x] `index.html`, `style.css`, and `game.js` add `#unit-inspector` below `#command-hint` displaying painted portrait (or icon), unit name, team/role pill, live HP/shield/charges/Mk-II readiness, tactical summary/counterplay (for troopers, commanders, vehicles, bugs, custom enemies, bosses, nests), and compact multi-unit squad summary when multiple units are selected.
- [x] `music.js`, `game.js`, `index.html`, and `style.css` raise base music levels, route sampled & oscillator notes through a `masterGain` node without breaking mock `AudioContext` compatibility, expose `getAudioSettings`, `setMasterVolume`, `setMusicVolume`, `setSfxVolume`, `setMusicMuted`, `setSfxMuted`, `resetAudioSettings`, `effectiveMusicGain`, `effectiveSfxGain`, and `bindAudioControls`, scale `sound()` / `tone()` in `game.js` by `effectiveSfxGain()`, and wire `#audio-master`, `#audio-music`, `#audio-sfx`, `#audio-mute-music`, `#audio-mute-sfx`, and `#audio-reset` inside `#controls`.
- [x] `tools/check-music.cjs` and new `tools/check-battle-inspector.cjs` (wired into `tools/dev.cjs`) pass, `node tools/check-input.cjs`, `node tools/check-project.cjs`, `node tools/check-recreation.cjs` pass, and immutable original assets stay untouched.

## Scope and decisions

- User requested on 2026-12-12:
  - "Also, when clicking on an enemy or friendly unit, I should get an indication of what kind of unit it is in the battle."
  - "Also, turn the music a little bit louder compared to the general volume, and we should have options of audio to do all of this too."
- Exclusions: Never modify `assets/images/*`, `assets/maps/*`, `assets/original-*`, `assets/audio/catalog.json`, or `ORIGINAL_MUSIC` line-1 SHA256. Never change `#command-hint`, `api.state()`, or `s` world state tested by `tools/check-input.cjs`.

## Sessions

- [2026-12-12 / 012](../journal/2026-12-12-012-battle-unit-inspector-and-audio-controls.md)
