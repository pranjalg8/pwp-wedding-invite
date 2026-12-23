import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(join(root, f), 'utf8');
const html = read('utsav/index.html'), css = read('utsav/utsav.css'), js = read('utsav/utsav.js');
const live = read('next/invite-pwp-wedding/index.html');

test('every picture, sound and script the page names is there', () => {
  const refs = [...html.matchAll(/(?:src|href|poster)="(?!https?:|#)([^"?]+)/g), ...css.matchAll(/url\((?!["']?data:)([^)]+)\)/g), ...js.matchAll(/'(art\/[^']+)'/g)].map((m) => m[1]);
  assert.ok(refs.length > 25);
  for (const r of refs) assert.ok(existsSync(join(root, 'utsav', r)), r);
});

test('it stays light enough for a phone', () => {
  const size = readdirSync(join(root, 'utsav/art')).reduce((n, f) => n + statSync(join(root, 'utsav/art', f)).size, 0);
  assert.ok(size < 9e6, `${size} bytes`);
});

test('every English line has its Hindi', () => {
  for (const tag of (html + js).matchAll(/<[a-z0-9]+[^>]*data-en="[^"]*"[^>]*>/g)) assert.match(tag[0], /data-hi="[^"]+"/);
});

test('families, times and the reply service match the invitations guests already have', () => {
  for (const n of ['श्रीमती किसलय सिन्हा', 'श्रीमती सुषमा गुप्ता', 'श्रीमती आशा वर्मा', 'श्रीमती जमवती']) { assert.ok(html.includes(n)); assert.ok(live.includes(n)); }
  for (const t of ['12:00 noon', '6:00 pm', '10:00 am', '7:00 pm']) assert.ok(html.includes(t), t);
  assert.match(js, /'5:00 pm'/);
  const url = js.match(/const RSVP = '([^']+)'/)[1];
  assert.ok(live.includes(url));
  for (const k of ['name', 'card', 'order', 'answer', 'headcount', 'phone', 'arrivalDate', 'arrivalTime']) assert.match(js, new RegExp(`\\b${k}\\b`));
});

test('music and film stop when the phone is locked or the page is left', () => {
  assert.match(js, /visibilitychange'[^\n]*document\.hidden\) hush\(\)/);
  assert.match(js, /pagehide', hush/);
  assert.match(js, /hush = \(\) => \{ song\.pause\(\); film\.pause\(\); \}/);
});

test('it opens without JavaScript and respects less motion', () => {
  assert.match(css, /\.gate\{display:none\}\s*\.js \.gate\{display:block/);
  assert.match(css, /prefers-reduced-motion:reduce/);
});

test('nothing of the invitation that inspired it is used, and nothing private is here', () => {
  assert.doesNotMatch(html + css + js, /karishma|shubham|script\.google\.com/i);
  assert.doesNotMatch(html + js, /\b[6-9]\d{9}\b/);
});
