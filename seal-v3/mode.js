// How a personal link's page looks: its language and which photos it shows. Plain script for the page (window.pageMode),
// and a CommonJS module for node --test.
(function (root) {
  const LANGS = ['en', 'hi'];
  const PHOTOS = ['all', 'roka'];
  // lookup: null (no code on the link), 'error' (the planner could not be asked), or the planner's GET reply.
  function pageMode(lookup) {
    if (lookup === null || lookup === undefined) return { lang: 'en', photos: 'all' };
    if (lookup === 'error' || typeof lookup !== 'object') return { lang: 'en', photos: 'none' };
    const lang = LANGS.includes(lookup.lang) ? lookup.lang : 'en';
    const days = Array.isArray(lookup.days) ? lookup.days : [];
    if (!lookup.open || !days.length) return { lang, photos: 'none' };
    // 13 Feb households are family: no photos. Friends (asked about rooms) never count as family here.
    if (!lookup.room && days.includes('2027-02-13')) return { lang, photos: 'none' };
    return { lang, photos: PHOTOS.includes(lookup.photos) ? lookup.photos : 'all' };
  }
  // "17:00" -> "सायंकाल 5:00 बजे से", the way the card writes times.
  function hiTime(hhmm) {
    const m = /^(\d{1,2}):(\d{2})/.exec(hhmm || '');
    if (!m) return '';
    const h = +m[1];
    const part = h < 12 ? 'प्रातः' : h < 16 ? 'दोपहर' : h < 19 ? 'सायंकाल' : 'रात्रि';
    return `${part} ${h % 12 || 12}:${m[2]} बजे से`;
  }
  const api = { pageMode, hiTime };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(this);
