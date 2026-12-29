# Focused native desktop validation — 29 December 2026

**Verdict: a narrow Linux development workflow runs for real; production remains unqualified.**

Base: `f39d94b1e1a997ead852ce60818c23b47330ccf3` (1 November 2026).
Tested code: the layout and failed-Discard commits immediately preceding this evidence update. No runtime, VS Code,
document-service or legacy capture/injection implementation was changed. In-flight
draft PR #55's runtime/code-preview work was deliberately not duplicated.

## Observed stack

- Disposable Debian 12 x86-64 worker, 4 allocated vCPUs / 8 GiB RAM.
- Tauri development executable, Rust 1.88.0 root pin; WebKitGTK 2.50.6 / GTK 3.24.38.
- Actual X11 window under Xvfb 1200×1100 and Openbox. AT-SPI found native controls;
  keyboard events entered synthetic text and performed explicit Ctrl+A / Ctrl+C.
- `axiom-runtime` development executable and 52 Rust integration tests, Rust 1.98.1.
- Ollama 0.6.8, CPU execution, `qwen2.5:0.5b`, Q4_K_M, 494.03M parameters,
  inventory size 397,821,319 bytes. No model or backend binaries are distributed.
- Expected manifest digest, retrieved separately from the public registry before
  the model pull:
  `a8b0c51577010a279d933d14c2a8ab4b268079d44c5c8830c0a93900f1827c67`.
  The backend reported the matching name/digest and `size_vram=0`. This is reported
  identity consistency, not authenticated weights provenance or backend attestation.
- Native Unix file pairing was used; no token was placed in screenshots or run logs.
  No external API key was needed.

## Proven in the running app

1. Readiness enabled generation against the actual runtime and model.
2. Typed input: “Fix grammar, return one sentence only: She go to school every day.”
   Visible output: “She goes to school every day.”
3. Input and output were simultaneously visible without scrolling at the new
   880×700 client size. The old fixed 420×620 window hid review below the fold.
4. A separate synthetic clipboard sentinel remained unchanged by generation.
   Selecting the result and pressing Ctrl+A / Ctrl+C copied the exact suggestion.
5. Discard removed completed output while retaining input. Clear session emptied
   both displayed fields. Editing input invalidated an earlier preview.
6. Discard during an actual long model request suppressed subsequent output and
   showed cancellation-request wording; the conservative explicit recheck was required.
7. Stopping the test Ollama daemon caused real generation failure: no output,
   generation disabled, and (after the fix) Discard disabled. Retrying readiness
   while the backend was absent stayed closed. Restart + Retry check + Generate
   produced a new visible suggestion.
8. A 390-pixel-wide resized window stacked input above review. Scrolling is
   intentionally required at that width; simultaneous review is not claimed there.

Two defects have regression coverage: hidden default review/unresizable layout,
and an enabled empty Discard action after generation failure. The startup guidance
also no longer tells an already-ready user to start the runtime.

## Checks

From the repository root (native packages must already be installed):

```sh
cargo test --manifest-path axiom-runtime/Cargo.toml --locked
cargo fmt --manifest-path axiom-runtime/Cargo.toml --check
cargo clippy --manifest-path axiom-runtime/Cargo.toml --locked --all-targets -- -D warnings
cargo fmt --manifest-path phantom-overlay/src-tauri/Cargo.toml --check
cargo clippy --manifest-path phantom-overlay/src-tauri/Cargo.toml --locked --all-targets -- -D warnings
cargo build --manifest-path phantom-overlay/src-tauri/Cargo.toml --locked
node --test phantom-overlay/tests/*.test.cjs
node --check phantom-overlay/dist/app.js
python3 scripts/check_authorized_preview.py
git diff --check
```

Baseline: 52 runtime tests and 73 JavaScript tests passed, plus both Rust lint/format
checks and the native build. New regression cases failed before their fixes.
Head: 52 runtime tests and 76 JavaScript tests passed, plus the listed scoped gates.
One intermediate runtime suite failed because the demonstration already occupied
port 7437; stopping it restored the shutdown test's documented free-port precondition
and the full runtime suite passed. No shutdown-test or runtime code was changed.

The native scripted run used real controls and model output, not mocked frontend
IPC or a browser-only rendering. Its screenshots and JSON/command logs accompany
the review handoff. This document summarizes that local evidence; hosted CI status
must be read separately on the PR.

## Not proven

- Windows/macOS, Wayland, a physical customer device, native hotkeys or tray UX.
- Signed/release-optimized installers, installation/upgrade/uninstall or clean-host reproducibility.
- OS-enforced offline/zero-egress behavior, disconnected cold start, model authenticity,
  dependency/model redistribution clearance, retention/erasure or independent security review.
- Backend compute termination/resource release on cancellation or window close.
- Long-context/model quality, usefulness, sustained load, memory limits or performance SLA.
  A single warm grammar response is a demonstration, not a benchmark.
- Monorepo-wide Python/document/legal/legacy correctness; those are different profiles.

This run does not close issue #48, merge draft PRs #33/#55, qualify a release,
or establish customer demand. Bundling remains disabled.
