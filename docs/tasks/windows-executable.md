# Add standalone single-file Windows executable launcher and builder

- Ticket: TRI-107; state in [local board](../BOARD.md).
- Branch: `work/tri-107-windows-exe`

## Goal and user-visible outcome

Provide a zero-dependency single-file Windows desktop executable (`dist\TriumphWar2099.exe`, built via `node tools/dev.cjs exe`) embedding the allowlisted web runtime and launching an isolated Edge/Chrome app-mode window backed by a loopback-only HTTP server.

## Acceptance criteria

- [x] Author `tools/windows-launcher.cs` (.NET Framework 4 `/target:winexe`, embedded `TriumphRuntime.zip`, `IPAddress.Loopback` server with `serve.cjs` allowlist parity, `--self-check`, `--serve-only`, Edge/Chrome `--app` launch with isolated `--user-data-dir`, and WinForms fallback dialog).
- [x] Author zero-dependency stdlib Python builder `tools/build-windows-exe.py` (including pure stdlib `.ico` DIB generation without Pillow) and wire `node tools/dev.cjs exe`.
- [x] Verify executable build, `--self-check`, byte-exact loopback serving across core/mission/terrain routes, and `404` allowlist enforcement in `tools/check-windows-exe.cjs` (registered in `tools/dev.cjs`), leaving live desktop GUI window click-through for operator playtest.

## Sessions

- [2026-12-10 / 002](../journal/2026-12-10-002-full-campaign-trilogies.md)

## Integration

Squash commit `0d9cb26b78b0569f542f0b52e3d1fb910c4d4647` after `fidelity-auditor` `APPROVED` (`21e0999`) and passing `check-windows-exe.cjs`, `check-tooling.cjs`, `check-project.cjs`, and `dev.cjs check`. Interactive desktop GUI window launch remains unverified in headless automation.
