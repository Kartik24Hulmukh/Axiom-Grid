"use strict";
const byId = id => document.getElementById(id);
let generation = 0;
let pending = false;
let requestDiscarded = false;
let modelReady = false;
let readinessCheck = 0;
let cancelling = false;
function updateGenerate() {
  byId("generate").disabled = pending || cancelling || !modelReady;
  // A failed request has neither pending work nor a visible preview to discard.
  byId("cancel").disabled = cancelling || requestDiscarded
    || (!pending && byId("result").value === "");
}
async function checkReadiness() {
  const status = byId("model-status");
  const current = ++readinessCheck;
  modelReady = false;
  updateGenerate();
  if (!window.__TAURI__?.core?.invoke) { status.textContent = "Desktop runtime required."; return; }
  status.textContent = "Checking local model…";
  try {
    const info = await window.__TAURI__.core.invoke("model_readiness");
    if (current !== readinessCheck) return;
    const identityProtocol = info !== null && typeof info === "object"
      && info.identity_check_scope === "reported-only"
      && typeof info.expected_digest === "string" && /^[a-f0-9]{64}$/.test(info.expected_digest)
      && typeof info.configured_model === "string" && /^[!-~]{1,256}$/.test(info.configured_model);
    modelReady = identityProtocol && info.ready === true;
    const count = Array.isArray(info?.installed_models) ? info.installed_models.length : 0;
    status.textContent = !identityProtocol
      ? "Not ready: incompatible model identity protocol. Start the updated runtime with an approved model name and digest."
      : modelReady
        ? `Ready: ${info.configured_model} (${count} installed model${count === 1 ? "" : "s"}); reported identity matches configuration, not attestation.`
        : `Not ready: expected identity for ${info.configured_model} is not satisfied. Verify the approved name, digest and installed inventory, then retry.`;
    updateGenerate();
  } catch (error) {
    if (current !== readinessCheck) return;
    modelReady = false;
    status.textContent = `Not ready: ${String(error)}`;
    updateGenerate();
  }
}
byId("retry-model").addEventListener("click", checkReadiness);
checkReadiness();
byId("generate").addEventListener("click", async () => {
  if (pending || cancelling) return;
  const context = byId("context").value.trim();
  if (!context) { byId("status").textContent = "Add an instruction and text first."; return; }
  if (!window.__TAURI__?.core?.invoke) { byId("status").textContent = "Open this interface in the Axiom-Grid desktop app."; return; }
  if (!modelReady) { byId("status").textContent = "Wait for a successful local model readiness check."; return; }
  const current = ++generation;
  pending = true;
  requestDiscarded = false;
  updateGenerate();
  byId("cancel").disabled = false;
  byId("result").value = "";
  byId("status").textContent = "Generating a preview. No text will be inserted.";
  try {
    const text = await window.__TAURI__.core.invoke("trigger_materialize", { context });
    if (current !== generation) return;
    byId("result").value = text;
    byId("status").textContent = "Ready for your review. Nothing has been inserted.";
  } catch (error) {
    // A rejection makes this snapshot stale, even when its output was discarded.
    // Earlier probes cannot restore it; recovery requires a new explicit check.
    ++readinessCheck;
    modelReady = false;
    byId("model-status").textContent = "Readiness recheck required after the request failed. Retry the model check.";
    if (current === generation) byId("status").textContent = `Generation failed: ${String(error)}`;
  } finally {
    pending = false;
    updateGenerate();
  }
});
async function discardPreview(clearContext = false, inputChanged = false) {
  if (clearContext) {
    byId("context").value = "";
    byId("result").value = "";
  }
  if (cancelling || (pending && requestDiscarded)) return;
  const wasPending = pending;
  if (wasPending) requestDiscarded = true;
  const current = ++generation;
  const discarded = inputChanged ? "Input changed. Previous preview discarded." : "Discarded.";
  byId("result").value = "";
  byId("cancel").disabled = true;
  if (wasPending && window.__TAURI__?.core?.invoke) {
    cancelling = true;
    updateGenerate();
    byId("status").textContent = `${discarded} Requesting cancellation…`;
    try {
      const accepted = await window.__TAURI__.core.invoke("cancel_materialize");
      if (current === generation) {
        // The command acknowledges the bridge signal, not confirmed model termination.
        byId("status").textContent = accepted
          ? `${discarded} Cancellation requested. No result will be displayed.`
          : `${discarded} No active request acknowledged cancellation; generation may still finish.`;
      }
    } catch (error) {
      if (current === generation) byId("status").textContent = `${discarded} Cancellation could not be confirmed: ${String(error)}. Local generation may continue.`;
    } finally {
      cancelling = false;
      updateGenerate();
    }
  } else {
    byId("status").textContent = inputChanged
      ? `${discarded} Generate again to review the new input.`
      : wasPending ? "Discarded. Local generation may finish in the background." : "Preview discarded.";
  }
}
byId("cancel").addEventListener("click", () => discardPreview(false));
byId("clear-session").addEventListener("click", () => discardPreview(true));
byId("context").addEventListener("input", () => {
  // Only this explicit field is observed. Editing does not release request ownership.
  if (pending || byId("result").value !== "") return discardPreview(false, true);
});
