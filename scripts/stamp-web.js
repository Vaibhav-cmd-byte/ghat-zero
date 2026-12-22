// Marks a web deploy with its version, so a page never mixes old and new files.
// Used by .github/workflows/pages.yml: node scripts/stamp-web.js <commit> <run number>
const fs = require('fs');
const path = require('path');

const [commit, run] = process.argv.slice(2);
if (!commit || !run) throw Error('Usage: node scripts/stamp-web.js <commit> <run number>');
const version = commit.slice(0, 7);

const edit = (file, change) => {
  const full = path.join(__dirname, '..', 'www', file);
  const before = fs.readFileSync(full, 'utf8');
  const after = change(before);
  if (after === before) throw Error(`Nothing to stamp in ${file}`);
  fs.writeFileSync(full, after);
};

// a new cache name makes the service worker fetch everything again
edit('sw.js', (s) => s.replace("'ghat-dev'", `'ghat-${version}-${run}'`));
// js/main.js becomes js/main.js?v=abc1234
edit('index.html', (s) =>
  s.replace(
    /((?:src|href)="|from"\.\/)((?:js|css|assets\/models)\/[^"?]+\.(?:js|css))"/g,
    `$1$2?v=${version}"`,
  ),
);
