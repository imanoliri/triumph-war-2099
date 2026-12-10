# 2026-12-10 / 002 — full-campaign-trilogies & autonomous decisions log

- Tasks: [TRI-103](../tasks/orbital-atlas-terrains.md), [TRI-104](../tasks/waves23-bosses-mk2.md), [TRI-105](../tasks/wave2-planet-trilogies.md), [TRI-106](../tasks/wave3-planet-trilogies.md)
- Date: 2026-12-10 (Europe/Berlin); session 002
- Starting commit: `1f2caa5bcce3382ae34a849f0c178e19109c2526`
- Ending implementation commit: `df52133855ede60ba03eec2dd51c145944f6ec4e`

## Summary

Completed the remaining autonomous development tickets requested by the user ("keep doing everything as you yourself recommend. Just write down the decisions you took, that's all. Just finish it up all by yourself") across isolated git worktrees, each independently audited by read-only `fidelity-auditor` before squash-merging into `main`:

1. **TRI-103 (`4489ce8`) — Orbital Scrapyard Atlas Terrains:** Built the 2 remaining Orbital Atlas maps (`orbital-boarding-zigzag` from `orbital-scrapyard-a`, `orbital-parallel-derelicts` from `orbital-scrapyard-c`), completing all 26 Atlas maps across all 13 non-Desert World Map Atlas planets (`tools/check-orbital-atlas-terrains.cjs` 2/2 SHA256 reproducible, 18px disk clearance).
2. **TRI-104 (`22333c2`) — 10 New Planet Bosses + 18 Mk-II Veteran Abilities:** Expanded `src/planet-bosses.js` to 13 total bosses and `src/campaign-soldiers.js` to all 27 specialists with `auto-plus-manual` (`KeyQ` / `#special-ability`) skills; added additive bullet attack tag forwarding (`...(b.attack||{})`) in `src/projectiles.js` and `game.js` plus live `markedUntil`/`weakpointUntil` (`+1` exposed damage) and drone `overclockUntil` acceleration.
3. **TRI-105 (`d0f96f7`) — Undercity + Wave-2 Playable M2/M3 Trilogies (10 Missions):** Wired M2 & M3 across `Undercity`, `Maritime`, `Capital`, `Industrial`, and `Mercenary Frontier` (`wave2Profiles` across all 5 difficulties, verified in `tools/check-wave2-campaign.cjs`).
4. **TRI-106 (`df52133`) — Wave-3 + Orbital Playable M2/M3 Trilogies (10 Missions):** Wired M2 & M3 across `Toxic Marsh`, `Airless Moon`, `Floating Habitats`, `Abandoned World`, and `Orbital Scrapyard` (`wave3Profiles` across all 5 difficulties, verified in `tools/check-wave3-campaign.cjs`).

## Autonomous Decisions Log

1. **13/13 Atlas World Trilogy Completion (Including Orbital Scrapyard):** Even though Wave-1..3 initially built 24 maps (`Snow` through `Abandoned`), Orbital Scrapyard already had an M1 (`Derelict Relay Strike` on `orbital-scrapyard-b`) and two unused Atlas proposals (`orbital-scrapyard-a`, `orbital-scrapyard-c`). Decided to build those 2 maps and wire Orbital M2/M3 (`TRI-103` + `TRI-106`) so **all 13 World Map Atlas planets** have complete 3-mission arcs (`M1` Beachhead → `M2` Mk-II Veteran Assault → `M3` Planet Bug Boss), totaling **26 new M2/M3 missions**.
2. **Desert Campaign Scope Preservation:** Desert already comprises all **9 original recovered campaign missions** plus both **Beneath the Dunes** convoy rescue missions (`beneath-dunes` and `beneath-dunes-variant-b`), and has no World Map Atlas entry. Decided to keep Desert's existing mission catalog intact with its biome ambient animations from `TRI-098` rather than synthesizing duplicate desert layouts.
3. **Complete 27/27 Specialist Mk-II Coverage (`auto-plus-manual` via `KeyQ` / `#special-ability`):** Expanded `src/campaign-soldiers.js` beyond the original 9 Wave-1/showcase specialists to implement unique active/auto Mk-II abilities for all **18 remaining specialists** (`lockdown-volley`, `cluster-mortar`, `aegis-wall`, `overcharge-beam`, `siege-piercer`, `chain-overload`, `dual-barrage`, `execution-mark`, `weakpoint-tag`, `catalyst-surge`, `bulwark-stance`, `overclock-swarm`, `strafe-dash`, `siege-lock`, `napalm-sweep`, `field-overhaul`, `breaching-cluster`, `hull-crack-blast`) so every M2 and M3 mission showcases meaningful tactical squad upgrades.
4. **Live Debuff & Overclock Integration:** After `fidelity-auditor` flagged unconsumed status timers in initial `TRI-104`, decided to wire `markedUntil`/`weakpointUntil` directly into `game.js` `damage()` (`+1` exposed bonus damage on aliens) and `drone.overclockUntil` into `src/campaign-soldiers.js` (`cool <= 0.16` fire cadence & `1.35x` speed boost), plus immediate telegraph cleanup when `sky-sovereign` is grounded mid-leap.
5. **Jetpack Infantry Placement via `extraRoster` (M1 Roster Isolation):** Deployed `jetpack-infantry` strictly on `Airless Moon` and `Floating Habitats` M2 & M3 (`jetpacks` array + `extraRoster: ['jetpack-infantry']`), keeping M1 `worldRosters` completely untouched while making `jetpack-infantry` selectable in the Reinforcement Menu on those M2/M3 missions.
6. **Additive Projectile Tag Propagation:** Chose additive spread (`...(b.attack||{})`) in `src/projectiles.js` and `game.js` (`hitDamage` & boss loop) rather than mutating standard bullet schemas, guaranteeing byte-identical legacy bullet objects across original missions `1..9` (`check-input.cjs` & `check-rendering.cjs` pass unchanged).
7. **Boss & Counterplay Matrix across All 13 Trilogies:**
   - **Snow:** `cryo-matriarch` (110 HP) — shattered by `snow-sniper` (`piercing-cryo-rail`).
   - **Volcanic:** `magma-colossus` (130 HP) — quenched by `cooling-trooper` (`cryo-dome`) & cracked by `demolition-trooper` (`cluster-magma`).
   - **Jungle:** `apex-canopy-weaver` (100 HP) — revealed across canopy anchors by `recon` (`flare-decoy`) & sustained by `field-medic` (`overcharge-shield`).
   - **Undercity:** `chitin-stalker-queen` (115 HP) — cracked by `flamethrower-trooper` (`thermite-surge`) & `corner-ambusher` (`instant-setup`), summons `tether-hunter`.
   - **Maritime:** `abyssal-leviathan` (125 HP) — staggered by `suppressor` (`lockdown-volley`) & `grenadier` (`cluster-mortar`), summons `siege-spitter`.
   - **Capital:** `spire-overmind` (115 HP) — shattered by `laser-cannon` (`overcharge-beam`) while `shield-trooper` (`aegis-wall`) absorbs pulses, summons `echo-decoy`.
   - **Industrial:** `foundry-juggernaut` (135 HP) — sundered by `heavy-riveter` (`siege-piercer`) & `arc-technician` (`chain-overload`), summons `brace-beetle`.
   - **Mercenary:** `dune-dreadnought` (125 HP) — cracked by `bounty-hunter` (`execution-mark`) & `weapon-specialist` (`dual-barrage`), summons `brood-courier`.
   - **Toxic Marsh:** `mire-hydra` (120 HP) — membrane regen disrupted & exposed by `tracker` (`weakpoint-tag`) & `chemical-trooper` (`catalyst-surge`), summons `signal-moth`.
   - **Airless Moon:** `crater-tyrant` (130 HP) — core cracked by `drone-operator` (`overclock-swarm`), `jetpack-infantry` (`overboost-leap`), & `heavy-trooper` (`bulwark-stance`), summons `echo-decoy`.
   - **Floating Habitats:** `sky-sovereign` (110 HP) — grounded mid-leap across platform anchors by `platform-defender` (`siege-lock`), `mobile-skirmisher` (`strafe-dash`), & `jetpack-infantry` (`overboost-leap`), summons `signal-moth`.
   - **Abandoned World:** `ash-warden` (125 HP) — cinder carapace melted by `incendiary-trooper` (`napalm-sweep`) while `recovery-trooper` (`field-overhaul`) sustains the 7 HP robot, summons `brace-beetle`.
   - **Orbital Scrapyard:** `void-hull-behemoth` (130 HP) — breached by `mine-layer` (`breaching-cluster`) & `breacher` (`hull-crack-blast`), summons `brace-beetle` / `brood-courier`.
8. **Clean Test Filter Updates vs. Test Relaxation:** Updated pre-existing mission-count/non-budget filters in `check-harbor-watch.cjs`, `check-district-twelve.cjs`, `check-reinforcement-menu.cjs`, `check-difficulty-profiles.cjs`, and planet trooper checks (`airless-moon`, `floating-habitats`, `abandoned`, `orbital`) to reflect the newly shipped M2/M3 missions and `extraRoster` without relaxing any functional or baseline assertion.

## Verification

- **Full sequential test suite on clean `main` (`df52133`):** `node tools/dev.cjs test` exited `0` (Duration `13m28s`, `Syntax checked 133 scripts`, all 60 registered test scripts including `check-wave1-campaign.cjs`, `check-wave2-campaign.cjs`, `check-wave3-campaign.cjs`, `check-waves23-bosses-mk2.cjs`, `check-orbital-atlas-terrains.cjs`, `check-world-animations.cjs`, `check-custom-enemies.cjs`, `check-planet-bosses.cjs`, `check-campaign-soldiers.cjs`, `check-input.cjs`, `check-support.cjs`, `check-rendering.cjs`, `check-difficulty-profiles.cjs`, `check-director.cjs`, and `check-github-project.cjs`).
- **Live Browser & Audio Scope:** Live browser visual rendering, human playtest balance across all 26 M2/M3 missions, and audible audio playback remain unverified in automated VM checks (Chrome remote debugging `DevToolsActivePort` not active in environment).

## Next action

Run `node serve.cjs` and open `http://127.0.0.1:2099` in Chrome/Edge to play any of the 13 Planet Trilogies (`M1` → `M2` Mk-II → `M3` Bug Boss).
