const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
test('desktop can resize to keep review usable on smaller screens', () => {
  const window = JSON.parse(fs.readFileSync(path.join(root, 'src-tauri/tauri.conf.json'))).app.windows[0];
  assert.equal(window.resizable, true);
  assert.ok(window.width >= 760 && window.height <= 720);
  assert.ok(window.minWidth <= 400 && window.minHeight <= 540);
});
test('input and review share the main workspace; readiness does not split them', () => {
  const html = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8');
  const workspace = html.match(/<div class="workspace">([\s\S]*?)<\/div><!-- workspace -->/);
  assert.ok(workspace, 'one responsive workspace for explicit input and visible review');
  assert.match(workspace[1], /id="context"/);
  assert.match(workspace[1], /id="result"[^>]*readonly/);
  assert.match(workspace[1], /Ctrl\+C/);
  assert.doesNotMatch(workspace[1], /id="model-status"/);
  assert.doesNotMatch(html, /Start the local runtime, then retry the model check/);
});
