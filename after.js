// Two small things both pages share, kept out of app.js so they sit beside the other page changes:
//  * a "kindly reply by" line under the RSVP heading, until that day has passed;
//  * a thank-you page once the wedding is over: the RSVP form and countdown go, a thank-you takes their place.
// Dates come from config.js (replyBy, thanksFrom, thanksAlbum). Add ?after=1 to a link to preview the thank-you page.
// HINDI IS A DRAFT, like seal-v3/strings.js: family check before Hindi links go out.
// Plain script for the page, and a CommonJS module for node --test.
(function (root) {
  const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const MONTHS_HI = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
  const DAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const DAYS_HI = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];

  // "2027-01-31" -> its parts, read as a calendar day (no time zone drift).
  function dayParts(ymd) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd || '');
    if (!m) return null;
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    if (d.getUTCMonth() !== +m[2] - 1) return null;
    return { day: +m[3], month: +m[2] - 1, weekday: d.getUTCDay() };
  }

  // The reply-by day is still open until the end of that day in India.
  const endOfDayIst = (ymd) => new Date(`${ymd}T23:59:59+05:30`).getTime();

  // The line under the RSVP heading, or '' when there is no date or it has passed.
  function replyByLine(ymd, lang, now) {
    const p = dayParts(ymd);
    if (!p || now > endOfDayIst(ymd)) return '';
    if (lang === 'hi') return `कृपया ${DAYS_HI[p.weekday]}, ${p.day} ${MONTHS_HI[p.month]} तक उत्तर दें।`;
    return `Kindly reply by ${DAYS_EN[p.weekday]} ${p.day} ${MONTHS_EN[p.month]}.`;
  }

  function isAfter(iso, now) {
    const t = new Date(iso || '').getTime();
    return Number.isFinite(t) && now >= t;
  }

  const THANKS = {
    en: {
      title: 'Thank you',
      lead: 'For your blessings, your dancing and your company. You made these days what they were.',
      sign: 'With love, Pranjal & Paridhi',
      album: 'See the photos',
    },
    hi: {
      title: 'हार्दिक धन्यवाद',
      lead: 'आपके आशीर्वाद, स्नेह और साथ के लिए हृदय से आभार। आपने इन दिनों को यादगार बना दिया।',
      sign: 'सप्रेम, प्रांजल एवं परिधि',
      album: 'तस्वीरें देखें',
    },
  };
  const thanksText = (lang) => THANKS[lang === 'hi' ? 'hi' : 'en'];

  const api = { replyByLine, isAfter, thanksText, dayParts };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
    return;
  }
  root.PWP_AFTER = api;

  // ---- the page
  const C = root.INVITE || {};
  const doc = root.document;
  const now = () => Date.now();
  const lang = () => (doc.documentElement.lang === 'hi' ? 'hi' : 'en');
  const preview = /[?&]after=1(&|$)/.test(root.location.search);
  const over = preview || isAfter(C.thanksFrom, now());

  function renderReplyBy() {
    const lead = doc.querySelector('#rsvp .lead');
    if (!lead) return;
    let line = doc.getElementById('reply-by');
    const text = over ? '' : replyByLine(C.replyBy, lang(), now());
    if (!text) {
      if (line) line.remove();
      return;
    }
    if (!line) {
      line = doc.createElement('p');
      line.id = 'reply-by';
      line.className = 'reply-by';
      lead.insertAdjacentElement('afterend', line);
    }
    line.textContent = text;
  }

  function renderThanks() {
    if (!over) return;
    const t = thanksText(lang());
    doc.documentElement.classList.add('after-wedding');
    let sec = doc.getElementById('thanks');
    if (!sec) {
      sec = doc.createElement('section');
      sec.id = 'thanks';
      sec.className = 'section thanks';
      const main = doc.getElementById('main');
      if (main) main.insertBefore(sec, main.firstChild);
    }
    sec.innerHTML = '';
    const wrap = doc.createElement('div');
    wrap.className = 'wrap';
    const h = doc.createElement('h2');
    h.textContent = t.title;
    const p = doc.createElement('p');
    p.className = 'lead';
    p.textContent = t.lead;
    const s = doc.createElement('p');
    s.className = 'thanks-sign';
    s.textContent = t.sign;
    wrap.append(h, p, s);
    if (/^https:\/\//.test(C.thanksAlbum || '')) {
      const a = doc.createElement('a');
      a.className = 'btn btn-solid';
      a.href = C.thanksAlbum;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = t.album;
      wrap.append(a);
    }
    sec.append(wrap);
  }

  // After the wedding the form, the RSVP links and the countdown are hidden; nothing can be sent.
  const style = doc.createElement('style');
  style.textContent = [
    '.reply-by{font-weight:600;margin-top:.25em;text-align:center}',
    '.after-wedding #rsvp,.after-wedding .nav-rsvp,.after-wedding .hero-cta,.after-wedding #countdown{display:none!important}',
    '.thanks{text-align:center}.thanks .thanks-sign{font-style:italic;margin:1em 0}',
  ].join('');
  doc.head.appendChild(style);

  const render = () => {
    renderReplyBy();
    renderThanks();
  };
  render();
  // seal-v3 switches to Hindi after the personal link is looked up; follow it.
  new MutationObserver(render).observe(doc.documentElement, { attributes: true, attributeFilter: ['lang'] });
})(this);
