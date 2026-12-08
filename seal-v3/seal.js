// The Moments row and its full-screen view.
(function () {
  const $ = (s, el = document) => el.querySelector(s);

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

})();
