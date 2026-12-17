// The seal-v3 page's labels and layout, read from the files (no browser needed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { STRINGS } = require('../seal-v3/strings.js');
const html = readFileSync(new URL('../seal-v3/index.html', import.meta.url), 'utf8');
const app = readFileSync(new URL('../seal-v3/app.js', import.meta.url), 'utf8');
const config = readFileSync(new URL('../config.js', import.meta.url), 'utf8');

test('every English label has a Hindi one, and no Hindi label is left over', () => {
  assert.deepEqual(Object.keys(STRINGS.hi).sort(), Object.keys(STRINGS.en).sort());
  for (const [k, v] of Object.entries(STRINGS.hi)) assert.ok(v && v.trim(), `empty Hindi label ${k}`);
});
test('every data-t on the page and every T() in app.js has a label', () => {
  const keys = [...html.matchAll(/data-t="([^"]+)"/g), ...app.matchAll(/\bT\('([^']+)'\)/g)].map((m) => m[1]);
  assert.ok(keys.length > 40);
  for (const k of keys) assert.ok(k in STRINGS.en, `missing label ${k}`);
});
test('no Stay section or Stay link on the page; the room question stays in the RSVP', () => {
  assert.doesNotMatch(html, /id="stay"|id="nav-stay"|stay-grid/);
  assert.match(html, /id="room"/);
});
test('a plain link replaces the form with one line', () => {
  assert.match(html, /id="rsvp-nolink"[^>]*hidden/);
  assert.match(app, /form\.hidden = true/);
});
test('the 13 Feb functions have the card name on Hindi pages', () => {
  assert.equal(STRINGS.fn.mandap_cheekat, 'मंडपाच्छादन एवं मातृकापूजन');
});
test('the village near Shri Kanth is spelled one way', () => {
  const all = html + app + config + JSON.stringify(STRINGS);
  assert.doesNotMatch(all, /Shalahwas|Shahlawas/);
});
test('Amita, the card names font, is loaded', () => {
  assert.match(html, /family=Amita/);
});
test('a hidden form or line really hides (the grid rule would otherwise win)', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.form\[hidden\]/);
  assert.match(css, /\.lead\[hidden\]/);
});
test('the main page also replaces the form on a plain link', () => {
  const rootHtml = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const rootApp = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(rootHtml, /id="rsvp-nolink"[^>]*hidden/);
  assert.match(rootApp, /form\.hidden = true/);
});

test('no moments section on any invite page', () => {
  const both = html + readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(both, /moments|id="photos"|seal\.js/i);
  assert.ok(!existsSync(new URL('../seal-v3/seal.js', import.meta.url)));
});

test('dress: only the Haldi shows colours; the Sangeet and the wedding have none', async () => {
  globalThis.window = {};
  await import('../config.js');
  const by = Object.fromEntries(window.INVITE.themes.map((t) => [t.name, t.colours]));
  assert.deepEqual(by.Sangeet, []);
  assert.deepEqual(by['The wedding'], []);
  assert.ok(by.Haldi.includes('#fff44f') && !by.Haldi.includes('#c96f0a'));
});

test('a Hindi / English switch sits at the top and remembers the pick', () => {
  const nav = html.slice(html.indexOf('<header class="nav"'), html.indexOf('</header>'));
  assert.match(nav, /<button class="nav-lang" type="button" id="lang-switch"[^>]*hidden>/);
  assert.match(app, /\$\('#lang-switch'\)\.addEventListener\('click'/);
  assert.match(app, /localStorage\.setItem\(LANG_KEY, next\)/);
  // the guest's own pick wins over the language the link was made in
  assert.match(app, /applyLang\(chosenLang\(\) \|\| mode\.lang\)/);
  // switching back to English redraws the programme and dress too
  assert.doesNotMatch(app, /if \(lang === 'hi'\) \{\s*renderProgramme/);
  const css = readFileSync(new URL('../seal-v3/seal.css', import.meta.url), 'utf8');
  assert.match(css, /\.nav-lang\[hidden\] \{ display: none; \}/);
});

test('review 12 Dec: Phoolon ki Holi, a line under every guest function, no repeated date under the day', async () => {
  const { STRINGS } = (await import('../seal-v3/strings.js')).default;
  assert.equal(STRINGS.fnEn.haldi, 'Phoolon ki Holi');
  assert.equal(STRINGS.fn.haldi, 'फूलों की होली');
  for (const k of ['tilak', 'sangeet', 'haldi', 'baraat', 'shaadi', 'jaymala']) {
    assert.ok(STRINGS.blurb.en[k] && STRINGS.blurb.hi[k], k);
  }
  const fs = await import('node:fs');
  const app = fs.readFileSync(new URL('../seal-v3/app.js', import.meta.url), 'utf8');
  assert.ok(!/February'\} 2027/.test(app));
  const cfg = fs.readFileSync(new URL('../config.js', import.meta.url), 'utf8');
  assert.ok(!/No dress code/.test(cfg));
});

test('every local script and stylesheet link carries the version of the file it loads', async () => {
  const { stamp } = await import('../tools/stamp.mjs');
  assert.deepEqual(stamp({ write: false }), [], 'run: node tools/stamp.mjs');
});

test('rooms 9 Dec: nights follow the days they are coming; no night picker, no share tick, never "arranged"', () => {
  const rootHtml = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const rootApp = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  for (const page of [html, rootHtml]) {
    assert.match(page, /<p class="lead room-line" id="room"[^>]*hidden><\/p>/);
    assert.doesNotMatch(page, /name="room"|name="night"|name="share"|Staying over/);
  }
  for (const lang of ['en', 'hi']) for (const k of ['room_two', 'room_14', 'room_15']) assert.ok(STRINGS[lang][k], `${lang}.${k}`);
  for (const text of [app, rootApp, JSON.stringify(STRINGS.en)]) assert.doesNotMatch(text, /room is arranged|happy to share/i);
  for (const js of [app, rootApp]) assert.match(js, /answerOf\(d\) === 'yes'\)\.map\(\(d\) => d\.dataset\.day\)\.filter\(\(d\) => roomNights\.includes\(d\)\)/);
});

test('the only photos of the couple on the invite are the roka ones', () => {
  const shown = [...html.matchAll(/data-src="([^"]+\.jpg)"/g)].map((m) => m[1]).filter((f) => !f.startsWith('../art/'));
  assert.deepEqual(shown, ['us-main-800.jpg', 'us-second-900.jpg']);
  assert.doesNotMatch(html, /story-\d\.jpg|polaroids/);
  for (const n of [1, 2, 3, 4]) assert.ok(!existsSync(new URL(`../seal-v3/story-${n}.jpg`, import.meta.url)));
});

test('17 Dec: no Jaymala row, as on the printed card; the planner still lists it, so the page leaves it out', async () => {
  const fs = await import('node:fs');
  const cfg = fs.readFileSync(new URL('../config.js', import.meta.url), 'utf8');
  assert.ok(!/key: 'jaymala'/.test(cfg), 'the built-in copy has no Jaymala row');
  assert.match(cfg, /hidden: \['jaymala'\]/);
  const app = fs.readFileSync(new URL('../seal-v3/app.js', import.meta.url), 'utf8');
  // the same filter the page runs on the planner's list
  const kept = new Function('C', `return ${app.match(/const kept = (\(fns\) => .*?);\n/)[1]}`);
  const live = [{ key: 'haldi' }, { key: 'shaadi' }, { key: 'jaymala' }];
  assert.deepEqual(kept({ hidden: ['jaymala'] })(live).map((f) => f.key), ['haldi', 'shaadi']);
  assert.deepEqual(kept({})(live).length, 3);
  assert.match(app, /const fns = Array\.isArray\(d\.functions\) \? kept\(d\.functions\) : \[\];/);
});

test('17 Dec: the reply form names 15 Feb without Jaymala (Pranjal kept "Baraat" for the evening)', async () => {
  const fs = await import('node:fs');
  const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
  for (const p of ['../seal-v3/strings.js', '../seal-v3/index.html', '../jharokha/index.html', '../baraat/index.html']) {
    assert.ok(!/fn15w?: '[^']*(Jaymala|जयमाला)|legend-15[^<]*>[^<]*Jaymala|og:description[^>]*Jaymala/.test(read(p)), p);
  }
  assert.match(read('../seal-v3/strings.js'), /fn15w: 'Baraat, from 5 pm'/);
});
