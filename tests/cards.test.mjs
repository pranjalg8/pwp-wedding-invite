// The three cards on plain links: two days, 15 Feb only (/15feb/), and 15 Feb from the Baraat (/baraat/).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL(p, import.meta.url));
const app = read('../seal-v3/app.js').toString();
const scenes = read('../jharokha/scenes.js').toString();

test('a plain link shows the card it names, and a personal link ignores it', () => {
  // only the branch without a household code reads ?card=
  assert.match(app, /if \(code\) lookup\(code\);\s*else \{[^}]*const card = cardKind\(location\.search\);\s*if \(card\) personalise\(card\);/);
  assert.equal(app.match(/cardKind\(/g).length, 1);
});
test('a plain link never takes a reply, whichever card it shows', () => {
  assert.match(app, /if \(card\) personalise\(card\);\s*if \(C\.rsvpEndpoint\) \{\s*form\.hidden = true;/);
});
test('a household invited from the Baraat is asked for no room and no dates', () => {
  assert.match(app, /\$\('#stay-dates'\)\.hidden = askRoom \|\| j\.kind === 'wedding';/);
  // the room line follows the nights the planner allows, and the planner allows none from the Baraat
  assert.match(app, /if \(Array\.isArray\(j\.nights\)\) roomNights = j\.nights;/);
  assert.match(app, /room\.hidden = nights\.length === 0;/);
});
test('a one-day card says 15 February in the tab title too, and tells the page which card it is', () => {
  assert.match(app, /if \(oneDay\) \{[^}]*document\.title = document\.title\.replace\(/);
  const title = (t) => t.replace(/14\s*[–-]\s*15 February/, '15 February');
  assert.equal(title('Pranjal & Paridhi · 14–15 February 2027'), 'Pranjal & Paridhi · 15 February 2027');
  assert.match(app, /document\.dispatchEvent\(new CustomEvent\('pwp:card', \{ detail: k \}\)\)/);
});
test('the jharokha countdown follows the card: 15 Feb for a one-day card, the Baraat for a card that starts there', () => {
  assert.match(scenes, /document\.addEventListener\('pwp:card'/);
  // the same sum the page does, run here
  const body = scenes.match(/const startAt = \(\) => \{([\s\S]*?)\n  \};/)[1];
  const at = (card, C) => new Function('card', 'C', 'ONE_DAY', body)(card, C, '2027-02-15');
  const C = {
    start: '2027-02-14T00:00:00+05:30',
    days: [{ date: '2027-02-15', functions: [{ key: 'haldi', start: '10:00' }, { key: 'baraat', start: '17:00' }, { key: 'jaymala', start: '19:00' }] }],
  };
  const ist = (t) => new Date(t + 5.5 * 3600e3).toISOString().slice(0, 16);
  assert.equal(ist(at('', C)), '2027-02-14T00:00');
  assert.equal(ist(at('both', C)), '2027-02-14T00:00');
  assert.equal(ist(at('day2', C)), '2027-02-15T00:00');
  assert.equal(ist(at('wedding', C)), '2027-02-15T17:00');
  // a Baraat with no time yet, or a missing day, falls back to the start of 15 Feb
  assert.equal(ist(at('wedding', { ...C, days: [{ date: '2027-02-15', functions: [{ key: 'baraat' }] }] })), '2027-02-15T00:00');
  assert.equal(ist(at('wedding', { ...C, days: [] })), '2027-02-15T00:00');
  // a time moved in the planner moves the countdown
  assert.equal(ist(at('wedding', { ...C, days: [{ date: '2027-02-15', functions: [{ key: 'baraat', start: '6:30' }] }] })), '2027-02-15T06:30');
});
for (const [dir, card] of [['15feb', '15feb'], ['baraat', 'baraat']]) {
  test(`/${dir}/ carries a 15 February link preview and opens the invitation on its card`, () => {
    const html = read(`../${dir}/index.html`).toString();
    // nothing in it mentions 14 February or both days
    assert.doesNotMatch(html, /\b14\b|Sunday|og\.png/);
    assert.match(html, /<title>Pranjal &amp; Paridhi · 15 February 2027<\/title>/);
    assert.match(html, /property="og:description" content="Monday, 15 February 2027 · /);
    assert.match(html, /property="og:image" content="https:\/\/pranjalg8\.github\.io\/pwp-wedding-invite\/og-15feb\.png"/);
    assert.match(html, /<meta name="robots" content="noindex" \/>/);
    const to = `../jharokha/?card=${card}`;
    assert.ok(html.includes(`location.replace('${to}' + (location.search.length > 1 ? '&' + location.search.slice(1) : ''))`));
    assert.ok(html.includes(`<meta http-equiv="refresh" content="1; url=${to}" />`));
    assert.ok(html.includes(`<a href="${to}">Open the invitation</a>`));
    // no guest details, keys or outside scripts
    assert.doesNotMatch(html, /<script[^>]+src=|supabase|code=[A-Z2-9]{6}/);
  });
}
test('the one-day preview picture is the size chat apps expect', () => {
  const png = read('../og-15feb.png');
  assert.equal(png.toString('latin1', 1, 4), 'PNG');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
  assert.ok(png.length < 600_000);
});
