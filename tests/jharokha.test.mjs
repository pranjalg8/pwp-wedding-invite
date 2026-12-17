// The jharokha page (the draft with the envelope, the date shutters and music), read from its files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { STRINGS } = require('../seal-v3/strings.js');
const { EXTRA } = require('../jharokha/words.js');
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const html = read('../jharokha/index.html');
const live = read('../seal-v3/index.html');
const scenes = read('../jharokha/scenes.js');
const css = read('../jharokha/jharokha.css');

test('every label on the jharokha page exists, in English and in Hindi', () => {
  assert.deepEqual(Object.keys(EXTRA.hi).sort(), Object.keys(EXTRA.en).sort());
  for (const lang of ['en', 'hi']) for (const [k, v] of Object.entries(EXTRA[lang])) assert.ok(v && v.trim(), `empty ${lang} label ${k}`);
  const keys = [...html.matchAll(/data-t="([^"]+)"/g), ...scenes.matchAll(/'(jh_[a-z_]+)'/g)].map((m) => m[1]);
  assert.ok(keys.length > 40);
  for (const k of keys) assert.ok(k in STRINGS.en || k in EXTRA.en, `missing label ${k}`);
});
test('its own labels never replace one of the live page', () => {
  for (const k of Object.keys(EXTRA.en)) assert.ok(!(k in STRINGS.en), `${k} is already a live label`);
});
test('the reply form is the live one: same fields, same ids', () => {
  const form = (s) => s.match(/<form id="rsvp-form"[\s\S]*?<\/form>/)[0];
  const names = (s) => [...form(s).matchAll(/\b(?:name|id)="([^"]+)"/g)].map((m) => m[1]).sort();
  assert.deepEqual(names(html), names(live));
});
test('it runs the live scripts, so replies, personal links and languages work the same way', () => {
  for (const f of ['../config.js', '../seal-v3/mode.js', '../seal-v3/strings.js', '../seal-v3/app.js', '../after.js']) assert.ok(html.includes(`src="${f}?v=`), `${f} is not loaded`);
  for (const id of ['nav', 'map-main', 'lang-switch', 'programme', 'themes', 'venue-sk', 'rsvp-msg', 'rsvp-lead', 'rsvp-nolink', 'hero-date', 'foot-date']) assert.match(html, new RegExp(`id="${id}"`));
});
test('music never plays on a hidden page: it stops when the tab is hidden, the phone is locked or the page is closed', () => {
  assert.match(scenes, /visibilitychange/);
  assert.match(scenes, /pagehide/);
  assert.match(scenes, /document\.hidden/);
  assert.match(html, /<audio id="music"[^>]*preload="none"/);
  assert.doesNotMatch(html, /<audio[^>]*autoplay/);
});
test('the stand-in tune is made in the page: loaded before the scenes, no sound file, only the notes of Yaman', () => {
  const tune = readFileSync(new URL('../jharokha/tune.js', import.meta.url), 'utf8');
  assert.ok(html.indexOf('src="tune.js') > 0 && html.indexOf('src="tune.js') < html.indexOf('src="scenes.js'));
  assert.match(scenes, /window\.JHTune/);
  assert.doesNotMatch(tune, /fetch\(|https?:|\.mp3|\.wav|\.ogg|\.m4a/);
  const notes = [...tune.slice(tune.indexOf('const PHRASES'), tune.indexOf('const ORDER')).matchAll(/\['([^']*'?)', \d\]|\["([^"]*)", \d\]/g)].map((m) => m[1] || m[2]);
  assert.ok(notes.length > 40);
  for (const n of notes) assert.match(n, /^,?[SRGMPDN]'?$/, n);
});
test('no guest details, keys or outside scripts on the page', () => {
  assert.doesNotMatch(html + scenes, /<script[^>]+src="https?:/);
  assert.doesNotMatch(html, /\?code=[A-Z0-9]/);
});
test('people who ask for less motion get a still page', () => {
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(scenes, /prefers-reduced-motion: reduce/);
});
test('only the roka photos are on the page: the print and the framed one, no other pictures of the couple', () => {
  const photos = [...html.matchAll(/data-src="\.\.\/seal-v3\/([^"]+\.jpg)"/g)].map((m) => m[1]);
  assert.deepEqual(photos, ['us-main-800.jpg', 'us-second-900.jpg']);
  assert.doesNotMatch(html, /story-\d\.jpg/);
});

// ---- the designer review of 16 December: the nine fixes built on this page
test('English numerals are lining figures everywhere, so 14 and 15 never read as "I4" and "I5"', () => {
  assert.match(css, /body, body \*, body \*::before, body \*::after \{[^}]*font-variant-numeric: lining-nums !important;[^}]*font-feature-settings: 'lnum' 1[^}]*!important/);
  // the countdown keeps its figures in columns without losing the lining ones
  assert.match(css, /\.jh-count b \{ font-variant-numeric: tabular-nums lining-nums !important; \}/);
});
test('no polka dots: the envelope, the shutters and the wide-screen surround wear the jaali', () => {
  assert.doesNotMatch(css, /radial-gradient\(circle, transparent/);
  assert.match(css, /\.jh-sealed \.jh-envelope \{[^}]*var\(--jh-jaali\)/);
  assert.match(css, /\.jh-shutter-l \{[^}]*var\(--jh-jaali-wine\)/);
  assert.match(css, /\.jh-shutter-r \{[^}]*var\(--jh-jaali-wine\)/);
  assert.match(css, /body \{ background: var\(--paper\) var\(--jh-jaali-pale\)/);
  // "Tap the seal to open" sits on a plain panel, not on the pattern
  assert.match(css, /\.jh-env-open \{[^}]*background: var\(--panel\)/);
});
test('two frame shapes only: the scalloped arch and a ruled panel, with no pills, polaroids or circles as frames', () => {
  for (const sel of ['.jh-window-in', '.jh-dress .theme, .jh-dress .theme.plain']) assert.ok(new RegExp(sel.replace(/[.]/g, '\\.') + ' \\{[^}]*var\\(--jh-arch\\)').test(css), `${sel} is not the arch`);
  assert.doesNotMatch(css, /border-radius: 999px/);
  const round = [...css.matchAll(/^([^{}\n]+)\{[^}]*border-radius: 50%/gm)].map((m) => m[1].trim());
  // what stays round is a thing, not a frame: the ring on the seal, the shutter knobs, the swipe dots
  assert.deepEqual(round, ['.jh-env .seal::after', '.jh-shutter::after', '.jh-dots button::before']);
  assert.match(css, /#schedule \.roundel \{[^}]*border-radius: 4px/);
  assert.match(css, /\.jh-stack li \{[^}]*border-radius: 4px/);
});
test('every programme row starts from the left, and the function pictures are filled shapes, not line drawings', () => {
  assert.doesNotMatch(css, /nth-child\(even\)/);
  assert.doesNotMatch(css, /row-reverse|text-align: right/);
  const icons = scenes.slice(scenes.indexOf('const ICONS = {'), scenes.indexOf('ICONS.shaadi'));
  for (const k of ['tilak', 'sagai', 'sangeet', 'haldi', 'baraat', 'jaymala', 'mandap_cheekat', 'lotus']) assert.match(icons, new RegExp(`\\b${k}: '<`), `no picture for ${k}`);
  assert.doesNotMatch(icons, /stroke=|class="jh-fill"/);
  assert.ok((icons.match(/fill="#/g) || []).length > 30);
  assert.doesNotMatch(css, /\.jh-ico[^{]*\{[^}]*(border|box-shadow|background)/);
});
test('the music button is in the bar, not floating over the page, and the phone bar is slimmer', () => {
  const nav = html.match(/<header class="nav" id="nav">[\s\S]*?<\/header>/)[0];
  assert.match(nav, /<button class="jh-music" id="music-btn"/);
  assert.equal(html.match(/id="music-btn"/g).length, 1);
  assert.ok(nav.indexOf('id="music-btn"') > nav.indexOf('</nav>') && nav.indexOf('id="music-btn"') < nav.indexOf('id="lang-switch"'));
  const music = [...css.matchAll(/\.jh-music[^{]*\{[^}]*\}/g)].map((m) => m[0]).join('\n');
  assert.doesNotMatch(music, /position: fixed|bottom:|right:/);
  assert.match(css, /@media \(max-width: 699px\) \{\s*\.nav, \.nav\.is-stuck \{ padding-block: 0 env\(safe-area-inset-bottom\); \}\s*\.nav nav a \{ min-height: 44px; \}/);
  // the envelope still keeps the whole bar, the button with it, out of reach until it is opened
  assert.match(html, /\['#nav', '#top', '#main', 'footer'\]/);
});
test('the date window is filled: a lotus, the weekdays, a large date and the venue', () => {
  assert.match(html, /id="hero-date" data-t="date2">[^<]*<\/p>\s*<p class="jh-days" data-t="jh_weekdays">Sunday &amp; Monday<\/p>\s*<p class="jh-where"/);
  assert.equal(EXTRA.en.jh_weekdays, 'Sunday & Monday');
  // 14 and 15 February 2027 are a Sunday and a Monday
  assert.deepEqual(['2027-02-14', '2027-02-15'].map((d) => new Date(d + 'T12:00:00Z').getUTCDay()), [0, 1]);
  // a household invited for one day already has its weekday in the date, so the line is dropped for them
  assert.match(css, /#hero-date\[data-t='date1'\] \+ \.jh-days \{ display: none; \}/);
  assert.match(css, /\.jh-window-in::before, \.jh-dress \.theme::before \{[^}]*var\(--jh-lotus\)/);
  const size = (sel) => Number(css.match(new RegExp(sel + ' \\{ font: \\d+ clamp\\((\\d+)px'))[1]);
  assert.ok(size('\\.jh-when') >= 34, 'the date is still small');
  assert.ok(size('\\.jh-dress \\.theme h3') >= 40, 'the dress names are still small');
});
test('the lines people read are upright and at body size: no italics in this page\'s own styles but the hashtag', () => {
  const italic = [...css.matchAll(/^([^{}\n]+)\{[^}]*italic/gm)].map((m) => m[1].trim());
  assert.deepEqual(italic, ["html[lang='hi'] #story h2"]);
  assert.match(css, /#schedule \.pfn :is\(\.pblurb, \.dress\) \{ font-size: var\(--t-body\); font-style: normal;/);
});
test('Hindi headings get a decorative face of their own; every other Hindi line stays as it was', () => {
  assert.match(css, /html\[lang='hi'\] h2, html\[lang='hi'\] \.jh-dress \.theme h3 \{ font-family: 'Amita'/);
  assert.equal((css.match(/'Amita'/g) || []).length, 1);
  assert.match(html, /family=Amita/);
});
test('the monogram is on the seal and in the footer only', () => {
  assert.equal((html.match(/pp-seal\.webp/g) || []).length, 1);
  assert.match(html.match(/<button class="seal"[\s\S]*?<\/button>/)[0], /pp-seal\.webp/);
  const band = html.match(/<section class="[^"]*jh-invite[^"]*"[\s\S]*?<\/section>/)[0];
  assert.doesNotMatch(band, /<img|monogram"/);
  assert.match(band, /<svg class="jh-invite-motif"/);
  assert.match(css, /\.nav \.nav-mark \{ display: none; \}/);
  assert.match(html, /<img class="foot-logo"/);
});
test('a personal link is greeted by name: the planner\'s greeting has a place, hidden until it arrives and set as text', () => {
  assert.match(html, /<p class="jh-greet" id="hero-greet" translate="no" hidden><\/p>\s*<p class="jh-invite-line"/);
  assert.match(css, /\.jh-greet\[hidden\] \{ display: none; \}/);
  const app = read('../seal-v3/app.js');
  assert.match(app, /const hello = \$\('#hero-greet'\);\s*if \(hello && typeof j\.greeting === 'string' && j\.greeting\.trim\(\)\) \{\s*hello\.textContent = /);
  assert.doesNotMatch(app, /hello\.innerHTML/);
  assert.doesNotMatch(live, /id="hero-greet"/);
});
test('17 Dec: the families are named as on the printed card: grandparents, parents and hosts, no relatives\' list, no phone numbers', () => {
  const block = html.slice(html.indexOf('<div class="jh-family"'), html.indexOf('</section>', html.indexOf('<div class="jh-family"')));
  for (const k of ['jh_groom', 'jh_groom_gp', 'jh_groom_p', 'jh_with', 'jh_bride', 'jh_bride_gp', 'jh_bride_p', 'jh_hosts_label', 'jh_hosts']) {
    assert.match(block, new RegExp(`data-t="${k}"`), `${k} is not in the family block`);
    assert.ok(EXTRA.en[k] && EXTRA.hi[k], `${k} needs both languages`);
  }
  // the page's built-in English is the same wording as the label, so nothing jumps when the scripts start
  for (const k of ['jh_groom_gp', 'jh_groom_p', 'jh_bride_gp', 'jh_bride_p', 'jh_hosts']) assert.ok(block.includes(`>${EXTRA.en[k]}<`), `${k} differs from its label`);
  assert.match(html, /<p class="jh-invite-line"[^>]*>[^<]*<\/p>\s*<!--[^>]*-->\s*<div class="jh-family" id="family" data-rise>/);
  // the card's contact numbers and its uncles, aunts and cousins stay off the page
  assert.doesNotMatch(html + JSON.stringify(EXTRA), /\d{10}/);
  assert.doesNotMatch(JSON.stringify(EXTRA), /बुआ|मामा|मौसी|चाचा|दीदी|जीजा|संपर्क/);
  assert.doesNotMatch(live, /class="jh-family"/);
});
test('17 Dec: the opening screen shows the card\'s whole cover, with its dome and both peacocks, and the names fit its arch window', () => {
  // the dome art is its own pair of files, so the old page's cover stays as it was
  for (const f of ['../art/r24-dome-800.jpg', '../art/r24-dome-1400.jpg']) assert.ok(readFileSync(new URL(f, import.meta.url)).length > 50000, `${f} is missing`);
  assert.match(html, /<img class="jh-hero-art card-art" src="\.\.\/art\/r24-dome-800\.jpg" srcset="\.\.\/art\/r24-dome-800\.jpg 800w, \.\.\/art\/r24-dome-1400\.jpg 1400w"[^>]* width="800" height="1131"/);
  assert.match(html, /<link rel="preload" as="image" href="\.\.\/art\/r24-dome-800\.jpg"/);
  assert.match(html, /<img class="jh-env-card" src="\.\.\/art\/r24-dome-800\.jpg"/);
  assert.doesNotMatch(html, /r24-hero|r24-cover/);
  // the window is the middle half of the cover's width; the names stay narrower than it
  assert.match(css, /\.jh-hero-text \{ position: absolute; left: 26%; right: 26%; top: 46\.2%; bottom: 34\.8%;/);
  assert.match(css, /\.jh-hero h1 \{ font: 400 7cqw\/1\.2 var\(--script\)/);
  assert.doesNotMatch(live, /r24-dome/);
});
