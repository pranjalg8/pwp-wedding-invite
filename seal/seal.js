// Extras for the sealed-envelope page: Copy address on the venue cards, and the Shri Kanth card. The envelope itself
// has its own inline script in index.html, so it opens even if this file or ../app.js fails to load.
(function () {
  const C = window.INVITE || {};
  const $ = (s, el = document) => el.querySelector(s);

  // ---- copy address: the clipboard where allowed, an old-style copy for older in-app browsers, and otherwise the
  // address is selected on the page so it can be copied by hand.
  const legacyCopy = (text) =>
    new Promise((ok, fail) => {
      const t = document.createElement('textarea');
      t.readOnly = true;
      t.setAttribute('aria-hidden', 'true');
      t.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
      t.value = text;
      document.body.appendChild(t);
      t.select();
      t.setSelectionRange(0, text.length);
      let done = false;
      try { done = document.execCommand('copy'); } catch (e) {}
      t.remove();
      done ? ok() : fail();
    });
  const copyText = (text) =>
    navigator.clipboard && window.isSecureContext ? navigator.clipboard.writeText(text).catch(() => legacyCopy(text)) : legacyCopy(text);

  document.querySelectorAll('[data-copy]').forEach((b) => {
    const card = b.closest('.venue-text');
    const msg = $('.copy-msg', card);
    let timer;
    b.addEventListener('click', () => {
      clearTimeout(timer);
      copyText(b.dataset.copy)
        .then(() => {
          msg.textContent = 'Address copied';
          timer = setTimeout(() => (msg.textContent = ''), 3000);
        })
        .catch(() => {
          const r = document.createRange();
          r.selectNodeContents($('.address', card));
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(r);
          msg.textContent = 'The address is selected. Press and hold it to copy.';
        });
    });
  });

  // ---- Shri Kanth: its own card only when the household's programme has a day there. The programme is drawn by
  // ../app.js (and redrawn when the planner or a personal link changes it), so this follows what it shows.
  const sk = C.venues && C.venues.shrikanth;
  const card = $('#venue-sk');
  const programme = $('#programme');
  if (!sk || !card || !programme) return;
  const q = encodeURIComponent(sk.query);
  $('#map-sk').href = sk.maps || `https://www.google.com/maps/search/?api=1&query=${q}`;
  $('#dir-sk').href = `https://www.google.com/maps/dir/?api=1&destination=${q}${sk.place ? `&destination_place_id=${sk.place}` : ''}`;
  const sync = () => {
    const days = [...programme.querySelectorAll('.pday')].filter((d) =>
      [...d.querySelectorAll('.prow a')].some((a) => /shri\s*kanth/i.test(a.textContent)),
    );
    card.hidden = !days.length;
    $('#sk-when').textContent = days.map((d) => `${Number(d.dataset.day.slice(8))} February`).join(' and ');
  };
  sync();
  new MutationObserver(sync).observe(programme, { childList: true });
})();
