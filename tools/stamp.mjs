// Puts a version on each local script and stylesheet link in the invite pages: "app.js?v=1a2b3c4d", where the
// version is the start of the file's SHA-256. GitHub Pages lets browsers keep a file for 10 minutes, so without it a
// guest could get the new app.js with the old strings.js after an update and see no programme.
// Run `node tools/stamp.mjs` after changing any .js or .css file; `--check` only reports (the tests use it).
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PAGES = ['index.html', 'seal-v3/index.html', 'jharokha/index.html', 'utsav/index.html'];
// src="x.js" or href="x.css", optionally with ?v=…, never an http(s) or // address.
const LINK = /(\b(?:src|href)=")(?!https?:|\/\/)([^"?#]+\.(?:js|css))(?:\?v=[0-9a-f]*)?"/g;

const hashOf = (file) => createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 8);

export function stamp({ write = true } = {}) {
  const stale = [];
  for (const page of PAGES) {
    const path = join(root, page);
    const before = readFileSync(path, 'utf8');
    const after = before.replace(LINK, (_, attr, ref) => `${attr}${ref}?v=${hashOf(join(dirname(path), ref))}"`);
    if (after !== before) {
      stale.push(page);
      if (write) writeFileSync(path, after);
    }
  }
  return stale;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  const stale = stamp({ write: !check });
  if (check && stale.length) {
    console.error(`Script or stylesheet versions are out of date in ${stale.join(', ')}. Run: node tools/stamp.mjs`);
    process.exit(1);
  }
  console.log(stale.length ? `${check ? 'Stale' : 'Updated'}: ${stale.join(', ')}` : 'All versions up to date');
}
