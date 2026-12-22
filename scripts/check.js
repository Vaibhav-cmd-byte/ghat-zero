// Quick check before a build: every script parses, and index.html, sw.js and the files on disk agree.
// Run with: npm run check
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const WWW = path.join(__dirname, '..', 'www');
const read = (file) => fs.readFileSync(path.join(WWW, file), 'utf8');
const errors = [];

const walk = (dir) =>
  fs.readdirSync(path.join(WWW, dir), { withFileTypes: true }).flatMap((e) => {
    const file = path.posix.join(dir, e.name);
    return e.isDirectory() ? walk(file) : [file];
  });
const shipped = [...walk('js'), ...walk('css'), ...walk('assets/models')];

// 1. syntax. enemy-brain.js is the only ES module, the rest are classic scripts
for (const file of [...shipped.filter((f) => f.endsWith('.js')), 'sw.js']) {
  const type = file === 'js/bots/enemy-brain.js' ? 'module' : 'commonjs';
  try {
    execFileSync(process.execPath, [`--input-type=${type}`, '--check', '-'], {
      input: read(file),
      stdio: ['pipe', 'ignore', 'pipe'],
    });
  } catch (e) {
    errors.push(`${file} does not parse:\n${e.stderr}`);
  }
}

// 2. what the page loads
const html = read('index.html');
const loaded = [
  ...[...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]),
  ...[...html.matchAll(/from"\.\/([^"]+)"/g)].map((m) => m[1]),
  ...[...html.matchAll(/<link rel="[^"]+" href="([^"]+)"/g)].map((m) => m[1]),
];
for (const file of loaded)
  if (!fs.existsSync(path.join(WWW, file))) errors.push(`index.html loads ${file}, which does not exist`);
for (const file of shipped) if (!loaded.includes(file)) errors.push(`${file} is never loaded by index.html`);

// 3. what the service worker keeps for offline play
const list = read('sw.js').match(/const FILES = \[([\s\S]*?)\];/)[1];
const cached = [...list.matchAll(/'\.\/([^']*)'/g)].map((m) => m[1]);
for (const file of cached)
  if (file && !fs.existsSync(path.join(WWW, file))) errors.push(`sw.js caches ${file}, which does not exist`);
for (const file of loaded)
  if (!cached.includes(file))
    errors.push(`${file} is missing from FILES in sw.js, so offline play would break`);

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`OK: ${shipped.length} files, all parsed, loaded and cached for offline play`);
