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

  // ---- moments: a sideways row in date order. Nothing is fetched until the row is about to come into view. A tap opens
  // the photo full screen (Esc, a tap or Close shuts it). Each photo is a plain link too.
  const MOMENTS = [[1050, 1400], [1050, 1400], [1050, 1400], [1050, 1400], [1050, 1400], [1050, 1400], [1400, 1050], [1048, 1400], [1050, 1400], [1050, 1400], [1050, 1400], [1050, 1400], [1050, 1400]]; // [width, height] of each full photo
  const box = $('#moments');
  if (box && 'IntersectionObserver' in window) {
    const row = $('.moments', box);
    const nn = (i) => String(i + 1).padStart(2, '0'); // taste-skill-ignore: file names
    row.innerHTML = MOMENTS.map(
      ([w, h], i) =>
        `<li><a href="moment-${nn(i)}.jpg" aria-label="Open photo ${i + 1} of ${MOMENTS.length}"><img data-src="moment-${nn(i)}-s.jpg" width="${w}" height="${h}" decoding="async" alt="Pranjal and Paridhi together" /></a></li>`,
    ).join('');
    box.hidden = false;
    const near = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        near.disconnect();
        row.querySelectorAll('img').forEach((im) => { im.loading = 'lazy'; im.src = im.dataset.src; });
      },
      { rootMargin: '300px 0px' },
    );
    near.observe(row);

    const dlg = document.createElement('dialog');
    if (dlg.showModal) {
      dlg.className = 'photo-view';
      dlg.setAttribute('aria-label', 'Photo of Pranjal and Paridhi');
      dlg.innerHTML = '<img alt="Pranjal and Paridhi together" /><button type="button" class="btn btn-solid">Close</button>';
      document.body.appendChild(dlg);
      dlg.addEventListener('click', () => dlg.close());
      dlg.addEventListener('close', () => document.documentElement.classList.remove('viewing'));
      row.addEventListener('click', (e) => {
        const a = e.target.closest('a');
        if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        const im = $('img', dlg);
        im.removeAttribute('src');
        im.src = a.href;
        document.documentElement.classList.add('viewing');
        dlg.showModal();
      });
    }
  }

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
