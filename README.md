# Axiom-Grid

**Engineering preview — explicit input, visible review, manual copy.**

Axiom-Grid contains several experimental systems, not one uniformly qualified
product. The focused desktop lets a user supply text explicitly and review a
model suggestion. It does not automatically capture or type into other apps.
There is no production-readiness, universal-app, accuracy, compliance or
whole-machine zero-egress certification for this release profile.

## Optional minimal VS Code prototype

For an explicit inline suggestion (including `// instruction` in JavaScript/TypeScript) in a **trusted local VS Code file**, see
[Axiom Grid Lite setup](extensions/vscode-lite/README.md). Its model-free VSIX
contains only the extension client, not this whole repository, a backend or model
weights. It requires an already configured local Axiom runtime and approved model.
Suggestions are previewed and accepted through the editor; this is not systemwide
typing or terminal execution. Real VS Code installation, coding usefulness and
target-device performance remain qualification steps, not established by mocks.

The [development runtime bundle gate](docs/DEVELOPMENT_RUNTIME_BUNDLES.md) builds
the focused runtime alongside the VSIX on hosted platforms. It is not an installer
or production release; executable artifact publication is disabled pending a
concrete dependency redistribution review.

See [review publication scope](docs/PUBLISHING_REVIEW.md) for the distinction
between archived local-validation verdicts and current GitHub publication/CI state.

## Release profiles and boundaries

| Profile | What exists | What is not established |
| --- | --- | --- |
| Focused desktop + `axiom-runtime` | Explicit-text preview, readiness check, authenticated runtime requests, discard/cancel signal, manual copy | Qualified native installers, real-model performance, cross-platform E2E, confirmed model termination, certified offline operation |
| Python document API (`make serve`) | Python Uvicorn API and extraction/grounding code | A Rust-enforced kernel boundary; complete parser isolation; production approval |
| Legal-v3 research | Source/intent/output bindings, local approvals, signed events and OOXML checks | External identity trust, independently complete approved-intent checking, independent real-time observation, legal correctness |
| Legacy Phantom | Experimental capture/injection/document-writing code | A supported automatic-typing release; excluded from the focused preview's capability promise |
| OpenBot adapter | Manually called signed-log SDK | Automatic interception of every real OpenBot action or a production integration |

**Only use on devices and tasks you are authorized to use.** Device-administration
permission does not grant permission for AI in an assessment. No covert deployment,
concealed assessment aid or bypass of institutional security policy is supported.

See [release qualification and retired certification tools](docs/RELEASE_QUALIFICATION.md)
for evidence requirements and the remaining native/model/distribution blockers.

## Review and validation commands

These commands test deliberately narrow behavior; passing them does not qualify a
native application or establish business traction. Run from the repository root.
Use Python 3.13, Node and Git on a POSIX development host. Install the selected
profile's pinned test dependencies (`requirements-assurance.lock`) into a disposable
virtual environment, not an existing production environment. This is not the full
project runtime or a supply-chain certification. JavaScript uses Node's built-in runner.

```bash
python -m pip install -r requirements-assurance.lock
python scripts/run_assurance_checks.py --document-service
# Or run the narrow suites directly:
python -m unittest discover -s tests/assurance -p 'test_*.py' -v
node --test phantom-overlay/tests/*.test.cjs
python scripts/check_authorized_preview.py
```

For native runtime validation on a properly equipped development host:

```bash
cargo test --manifest-path axiom-runtime/Cargo.toml --locked
cargo clippy --manifest-path axiom-runtime/Cargo.toml --locked --all-targets -- -D warnings
```

The focused Rust tests and lint, a compiled Linux desktop, and a real local-model
workflow were run on a disposable Debian 12 X11 worker on 29 December 2026. See
[native desktop validation](docs/DESKTOP_NATIVE_VALIDATION.md) for the exact scope,
fixed defects and remaining gaps. This is not target-device, installer, offline or
production qualification. A configured CI job is not a verified CI result.
The [earlier continuation verdict](docs/CONTINUATION_VERDICT.md) records historical
validation and unresolved gates, not this newer run.

## Focused preview requirements

The intended route is Tauri → authenticated loopback `axiom-runtime` → Ollama.
Install/approve the backend and model separately. The visible UI accepts only the
text the user chooses to provide and does not insert results into another app.
`Clear session` clears the input/output shown in this window; it is not secure
memory erasure or proof that backend/OS logs retain nothing.

Ollama can support cloud models behind a localhost endpoint. Thus localhost alone
is not proof of local inference. Backend configuration, exact model/assets,
licenses, disconnected cold starts, external networking and cancellation resource
release still require qualification. No cloud fallback is authorized by an offline
promise. See [authorized preview](docs/AUTHORIZED_PREVIEW.md).

Windows currently requires an explicitly configured shared IPC token; automatic
protected file pairing is Unix-specific. Tokens must be provisioned privately; do
not paste them into chat, commit them, log them or reuse exposed credentials.

## Document API is a separate experimental surface

`make serve` starts `overlay.server:app` directly through Python/Uvicorn. It does
not automatically put parsing behind the Rust kernel. `/api/extract-document`
(and `/api/ask-document` when it delegates to it) now uses one captured-byte parse
with a validated full graph, reused for classification and the orchestrator. The
default is a killable POSIX child with bounded JSON results; explicit `thread`
mode is trusted-development-only and not killable. Unsupported process prerequisites
fail closed. See [parser boundary](docs/PARSER_BOUNDARY.md).

This is not an OS sandbox: the child retains user filesystem/network privileges.
Other routes, including legacy demo/figure/source behavior, are not qualified by
this change. Do not expose the whole service to untrusted/sensitive intake or infer
the desktop preview's narrower capability boundary applies to it. Returned identity
consistency is not a durable/resolvable click-to-source guarantee.

The opt-in `scripts/axiom-live-e2e.py` probes loopback HTTP contracts using synthetic
prompts. Its success is not backend-locality, native-UI, offline, usefulness or
production proof. Metadata reports must be consistent; inspect its explicit limits.

## Evidence and benchmark semantics

- Signatures authenticate particular bytes under a trusted key; they do not prove
  semantic correctness, legal adequacy, capture completeness or absence of traffic.
- The benchmark is an **ingestion/signing microbenchmark**, not an agent-task,
  citation-quality or production-load evaluation. Unmeasured quality is not 100%.
- Benchmark report verification must use a separately trusted public key and
  authenticate report content plus referenced evidence. A key embedded by the
  producer does not establish authorization.
- DSSE structural parsing is not authentication. Use a trusted signature verifier
  over DSSE pre-authentication encoding. Explicit unsigned wrapping (`signatures=[]`) is serialization,
  not a signed attestation. See [assurance API migration](docs/ASSURANCE_API_MIGRATION.md).
- The adapter's historical export is a JSON object despite its `.jsonl` filename;
  that legacy format is not a standardized receipt protocol or complete mediation.

See [claims register](CLAIMS.md). Registry labels/historical pass counts in
`STATUS.md` and archived documents are not current release qualification.

## What must happen before production claims

A named OS/hardware/model/workflow matrix, native build/install/uninstall evidence,
real-model E2E and failure tests, scope-specific security review, privacy/retention
and incident procedures, dependency/model license review, and independent
reproduction are still required. Commercial value additionally requires real
users, comparative outcomes, repeat purchases and viable support economics.

## License

Root source is MIT; consult `LICENSE`. Dependency, model, asset and service terms
are separate. No blanket distribution/license clearance is implied.

### Expected model identity

The focused native runtime now requires an independently approved `AXIOM_MODEL_DIGEST` alongside the exact model name. Readiness and every generation check reported identity; this is not backend/weights attestation. See [setup](QUICKSTART.md), [identity policy](docs/MODEL_IDENTITY_POLICY.md) and [qualification evidence and remaining blockers](docs/RELEASE_QUALIFICATION.md).

### Integration and target-device decisions

See the [pinned Storytold and shortlist review](docs/INTEGRATION_DECISIONS.md) before adding application, plugin or provider dependencies. No Craft suite was installed or enabled. The opt-in [device profile collector](docs/DEVICE_QUALIFICATION.md) gathers bounded facts to inform a named target profile; it does not test readiness, inference, native behavior or offline operation.
