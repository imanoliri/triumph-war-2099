# 2026-12-10 — Wave-1 Campaign Browser Inspection

- Scope: `custom-snow-glacier-fork-m2`, `custom-snow-ice-teeth-m3`, `custom-volcanic-quarry-trident-m3`, `custom-jungle-three-clearings-m3`, Controls `#world-animations`, `#special-ability`, and Units manual portraits (`field-medic`, `flamethrower-trooper`, `jetpack-infantry`).
- Server: `node serve.cjs` started cleanly on `http://127.0.0.1:2099` (and stopped after check).
- Status: **NOT RUN / BLOCKED**
  - The browser verifier failed to attach to Chrome (`DevToolsActivePort` missing under `AppData\Local\Google\Chrome\User Data\DevToolsActivePort`; `chrome://inspect/#remote-debugging` not enabled).
  - Consequently, live canvas rendering, ambient animation visual contrast, Boss HUD visual alignment, Mk-II combat feel, human difficulty calibration, and audible playback remain **unverified** in a real browser.

## Live playtest checklist for operator

1. Run `node serve.cjs` and open `http://127.0.0.1:2099`.
2. Open **Controls**: confirm `World & unit animations` is checked and toggles smoothly.
3. Launch **Snow M2 · Glacier Fork (Mk-II)**: exit tactical mode, confirm snow flurries + Mk-II soldier animations + `Special (Q)` / `KeyQ` triggers.
4. Launch **Snow M3 Boss · Three Ice Teeth**, **Volcanic M3 Boss · Quarry Trident**, and **Jungle M3 Boss · Three Clearings**: confirm terrain clarity, Top Boss HP/Phase bar below the 36px HUD, and telegraph readability.
5. Open **Units**: confirm `Field Medic`, `Flamethrower Trooper`, and `Jetpack Infantry` cards and portraits render cleanly.
