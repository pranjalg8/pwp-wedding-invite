import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { replyByLine, isAfter, thanksText, dayParts } = require('../after.js');

const at = (iso) => new Date(iso).getTime();

test('reply-by line in English and Hindi, with the weekday', () => {
  const now = at('2026-12-11T10:00:00+05:30');
  assert.equal(replyByLine('2027-01-31', 'en', now), 'Kindly reply by Sunday 31 January.');
  assert.equal(replyByLine('2027-01-31', 'hi', now), 'कृपया रविवार, 31 जनवरी तक उत्तर दें।');
});
test('reply-by line stays all of that day in India, then goes', () => {
  assert.notEqual(replyByLine('2027-01-31', 'en', at('2027-01-31T23:30:00+05:30')), '');
  assert.equal(replyByLine('2027-01-31', 'en', at('2027-02-01T00:00:01+05:30')), '');
});
test('no date or a bad date: no line', () => {
  assert.equal(replyByLine('', 'en', 0), '');
  assert.equal(replyByLine('2027-02-31', 'en', 0), '');
  assert.equal(dayParts('31/01/2027'), null);
});
test('thank-you page only from thanksFrom', () => {
  const from = '2027-02-16T12:00:00+05:30';
  assert.equal(isAfter(from, at('2027-02-16T11:59:00+05:30')), false);
  assert.equal(isAfter(from, at('2027-02-16T12:00:00+05:30')), true);
  assert.equal(isAfter('', Date.now()), false);
});
test('thank-you text falls back to English', () => {
  assert.equal(thanksText('hi').title, 'हार्दिक धन्यवाद');
  assert.equal(thanksText('fr').title, 'Thank you');
});
test('config dates parse and are in order', () => {
  const g = {};
  new Function('window', require('node:fs').readFileSync(new URL('../config.js', import.meta.url), 'utf8'))(g);
  const C = g.INVITE;
  assert.ok(dayParts(C.replyBy));
  assert.ok(at(`${C.replyBy}T23:59:59+05:30`) < at(C.start));
  // 17 Dec: Pranjal set the reply-by date to 5 January
  assert.equal(replyByLine(C.replyBy, 'en', at('2026-12-17T17:00:00+05:30')), 'Kindly reply by Tuesday 5 January.');
  assert.equal(replyByLine(C.replyBy, 'hi', at('2026-12-17T17:00:00+05:30')), 'कृपया मंगलवार, 5 जनवरी तक उत्तर दें।');
  assert.ok(at(C.thanksFrom) > at('2027-02-15T23:59:59+05:30'));
});
