import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { pageMode, hiTime } = require('../seal-v3/mode.js');
const { STRINGS } = require('../seal-v3/strings.js');

const reply = (o = {}) => ({ open: true, days: ['2027-02-15'], max: 2, kind: 'day2', room: true, ...o });

test('no code: English with all photos, as today', () => {
  assert.deepEqual(pageMode(null), { lang: 'en', photos: 'all' });
});
test('a failed lookup: English, photos off', () => {
  assert.deepEqual(pageMode('error'), { lang: 'en', photos: 'none' });
});
test('a reply: lang and photos from it, defaulting to en and all', () => {
  assert.deepEqual(pageMode(reply()), { lang: 'en', photos: 'all' });
  assert.deepEqual(pageMode(reply({ lang: 'hi', photos: 'roka' })), { lang: 'hi', photos: 'roka' });
  assert.deepEqual(pageMode(reply({ photos: 'roka' })), { lang: 'en', photos: 'roka' });
});
test('an unknown lang or photos value falls back', () => {
  assert.deepEqual(pageMode(reply({ lang: 'fr', photos: 'some' })), { lang: 'en', photos: 'all' });
});
test('family households (13 Feb, no room question) get no photos', () => {
  assert.equal(pageMode(reply({ room: false, days: ['2027-02-13', '2027-02-14', '2027-02-15'], lang: 'hi' })).photos, 'none');
  // a friend with 13 Feb on the link still counts as a friend, as app.js already does
  assert.equal(pageMode(reply({ room: true, days: ['2027-02-13', '2027-02-15'] })).photos, 'all');
});
test('a closed or empty reply keeps photos off', () => {
  assert.equal(pageMode(reply({ open: false })).photos, 'none');
  assert.equal(pageMode(reply({ days: [] })).photos, 'none');
});
test('Hindi times follow the card: part of day, then "बजे से"', () => {
  assert.equal(hiTime('12:00'), 'दोपहर 12:00 बजे से');
  assert.equal(hiTime('17:00'), 'सायंकाल 5:00 बजे से');
  assert.equal(hiTime('10:00'), 'प्रातः 10:00 बजे से');
  assert.equal(hiTime('19:00'), 'रात्रि 7:00 बजे से');
  assert.equal(hiTime(''), '');
});
test('every English string has a Hindi draft', () => {
  assert.deepEqual(Object.keys(STRINGS.hi).sort(), Object.keys(STRINGS.en).sort());
});
test('Hindi names cover the planner keys still in use (mehndi, sagai, shaadi) and parts of the day', () => {
  for (const k of ['tilak', 'sangeet', 'haldi', 'baraat', 'jaymala', 'mehndi', 'sagai', 'shaadi']) assert.ok(STRINGS.fn[k], k);
  assert.equal(STRINGS.part.Daytime, 'दिन में');
  assert.ok(STRINGS.part.Evening);
});

test('a plain link can name a one-day card: 15feb is 15 Feb only, baraat is 15 Feb from the Baraat', () => {
  const { cardKind } = require('../seal-v3/mode.js');
  assert.equal(cardKind('?card=15feb'), 'day2');
  assert.equal(cardKind('?card=baraat'), 'wedding');
  assert.equal(cardKind('?x=1&card=BARAAT'), 'wedding');
  // the first card in the link counts (the short link pages put theirs first)
  assert.equal(cardKind('?card=15feb&card=baraat'), 'day2');
  for (const s of ['', '?', '?card=', '?card=both', '?card=day1', '?card=constructor', '?postcard=baraat', null, undefined]) assert.equal(cardKind(s), null, String(s));
});
