import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const EXT_DIR = path.join(ROOT, 'extension');
const ICONS_DIR = path.join(EXT_DIR, 'icons');
const DIST_DIR = path.join(ROOT, 'dist');
const RES_DIR = path.join(ROOT, 'android', 'app', 'src', 'main', 'res');

function readPngSize(filePath) {
  const buf = fs.readFileSync(filePath);
  assert.equal(buf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `Valid PNG header required: ${filePath}`);
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

fs.mkdirSync(ICONS_DIR, { recursive: true });
fs.mkdirSync(DIST_DIR, { recursive: true });

// 1. Copy core player UI script cleanly into extension/
const srcPlayerUi = path.join(ROOT, 'src', 'player_ui.js');
const extPlayerUi = path.join(EXT_DIR, 'player_ui.js');
fs.copyFileSync(srcPlayerUi, extPlayerUi);

// 2. Copy icon assets cleanly
const iconCopies = [
  [path.join(RES_DIR, 'mipmap-mdpi', 'ic_launcher_lucent.png'), path.join(ICONS_DIR, 'icon48.png'), 48],
  [path.join(RES_DIR, 'mipmap-xhdpi', 'ic_launcher_lucent.png'), path.join(ICONS_DIR, 'icon96.png'), 96],
  [path.join(RES_DIR, 'drawable-nodpi', 'brand_preview_lucent.png'), path.join(ICONS_DIR, 'icon128.png'), 128],
  [path.join(RES_DIR, 'mipmap-xxxhdpi', 'ic_launcher_lucent.png'), path.join(ICONS_DIR, 'icon192.png'), 192],
  [path.join(RES_DIR, 'drawable-nodpi', 'brand_preview_lucent.png'), path.join(ICONS_DIR, 'lucent.png'), 128],
];
for (const [src, dest, expectedPx] of iconCopies) {
  assert.ok(fs.existsSync(src), `Missing icon asset: ${src}`);
  fs.copyFileSync(src, dest);
  const sz = readPngSize(dest);
  assert.equal(sz.width, expectedPx, `${path.basename(dest)} width ${expectedPx}`);
  assert.equal(sz.height, expectedPx, `${path.basename(dest)} height ${expectedPx}`);
}
const spotifyIconPath = path.join(ICONS_DIR, 'spotify.png');
assert.ok(fs.existsSync(spotifyIconPath), `Missing spotify icon: ${spotifyIconPath}`);
const spotifyIconSz = readPngSize(spotifyIconPath);
assert.ok(spotifyIconSz.width >= 128 && spotifyIconSz.height >= 128, 'spotify.png must be at least 128x128');

// 3. Validate manifest.json, rules.json, and JS files
const manifest = JSON.parse(fs.readFileSync(path.join(EXT_DIR, 'manifest.json'), 'utf8'));
assert.equal(manifest.manifest_version, 3, 'manifest_version must be 3');
assert.ok(fs.existsSync(path.join(EXT_DIR, manifest.background.service_worker)), 'service_worker exists');
assert.ok(fs.existsSync(path.join(EXT_DIR, manifest.action.default_popup)), 'default_popup exists');
for (const cs of manifest.content_scripts || []) {
  for (const jsFile of cs.js || []) {
    assert.ok(fs.existsSync(path.join(EXT_DIR, jsFile)), `content script exists: ${jsFile}`);
  }
}
for (const iconRel of Object.values(manifest.icons || {})) {
  assert.ok(fs.existsSync(path.join(EXT_DIR, iconRel)), `manifest icon exists: ${iconRel}`);
}

const rules = JSON.parse(fs.readFileSync(path.join(EXT_DIR, 'rules.json'), 'utf8'));
assert.ok(Array.isArray(rules) && rules.length >= 5, 'rules.json must contain DNR blocking rules');
const ruleIds = new Set(rules.map((r) => r.id));
assert.equal(ruleIds.size, rules.length, 'DNR rule IDs must be unique');

for (const file of fs.readdirSync(EXT_DIR)) {
  if (!file.endsWith('.js')) continue;
  const full = path.join(EXT_DIR, file);
  execFileSync(process.execPath, ['--check', full], { stdio: 'inherit' });
  const text = fs.readFileSync(full, 'utf8');
  assert.equal(/\.innerHTML\s*=/.test(text), false, `${file} must not assign innerHTML`);
}

// 4. Create packable zip archive cleanly if PowerShell is on Windows
const zipPath = path.join(DIST_DIR, 'chordly-spotify-extension.zip');
if (process.platform === 'win32') {
  if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);
  execFileSync(
    'powershell',
    [
      '-NoProfile',
      '-Command',
      `Compress-Archive -Path "${EXT_DIR}\\*" -DestinationPath "${zipPath}" -Force`,
    ],
    { stdio: 'inherit' }
  );
  assert.ok(fs.existsSync(zipPath), 'zip bundle generated');
}

console.log('EXTENSION_BUILD_AND_VALIDATION_OK');
