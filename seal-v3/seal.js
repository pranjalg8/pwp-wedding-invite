// The Moments row and its full-screen view.
(function () {
  const $ = (s, el = document) => el.querySelector(s);

  // ---- moments: a sideways row in date order. The photos start once the photos above them are in, when the page is idle (and only
  // where the couple's photos are shown), so they are there before a guest scrolls to them; a tiny preview holds each frame meanwhile. A tap opens
  // the photo full screen (Esc, a tap or Close shuts it). Each photo is a plain link too.
  const MOMENTS = [[1050, 1400], [1050, 1400], [1050, 1400], [1050, 1400], [1050, 1400], [1400, 1050], [1050, 1400], [1050, 1400], [1050, 1400], [1050, 1400]]; // [width, height] of each full photo
  const PREVIEW = [["#5c4a3d", "data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAADwAQCdASoJAAwAA4BaJQBOgCFrZl4CVAAA/uo31XljcsuPmS3UDfjL2rARlwjy38ENNnDRbvL5G2TqJEIMmHZF4XBYAAAA"], ["#9b978b", "data:image/webp;base64,UklGRl4AAABXRUJQVlA4IFIAAAAQAgCdASoJAAwAA4BaJQBOgCPQTqiQW44AAPZ2hrWuGBSy7h1Kw16c8hxEjIXDUjOL0hbJWKuLvsSQcv2oW61yu1guVP14QMTPCoRUhRgFMKAA"], ["#5e5359", "data:image/webp;base64,UklGRlAAAABXRUJQVlA4IEQAAADQAQCdASoJAAwAA4BaJQBOgBuoj6c9RAD+Tn/NU95hk88ikxYilCzzW+FAFVcDD7OtWivsYaozUpc6o4cEqh/4iyPAAA=="], ["#857043", "data:image/webp;base64,UklGRmAAAABXRUJQVlA4IFQAAADwAQCdASoJAAwAA4BaJbACdADbIum2AAAA+ojel3LNRIePjFWu1lWq2ppKHkzD0dDUsU+hcw8A9kOwbdlYp8QQqqIkeqqe8ZY893XiaCbtNP0ysAA="], ["#7d7973", "data:image/webp;base64,UklGRlgAAABXRUJQVlA4IEwAAADwAQCdASoJAAwAA4BaJQBdgCLJ4oljsgAA9qgZgOjk4MO4rd1zs3iqJhd2DSIBiyP5wxUU9zi29ojP7AmEBuPyEMD0HxR41At+nQAA"], ["#9a8474", "data:image/webp;base64,UklGRloAAABXRUJQVlA4IE4AAADwAQCdASoMAAkAA4BaJQBOgCBX5QS58gAA4iyWbc8d6ms4rMuP7dx2LFukclVlveH30yiYt88DCFXv/XrWh2MH4R33vjKKNQTcFMS/AAA="], ["#9f8c7a", "data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAADwAQCdASoJAAwAA4BaJQBOgB6Mev3TMQAA/sjOBZ2vzSeyGPNCDy/olzq6FdtvzRjG4Tmg/rYZktsO/DRfvnOUUcjLvYAA"], ["#979494", "data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAAAQAgCdASoJAAwAA4BaJYwCdAD0nf83w/xAAP7yM8WUGRvDtrTGK6xfOLL/fcsKESH//ZWEcrlt/iW+6ceDyp30ld3NoyAA"], ["#9f8f90", "data:image/webp;base64,UklGRlQAAABXRUJQVlA4IEgAAADQAQCdASoJAAwAA4BaJYwCdADzfGncYAD+6JMl7yyI7d1ZiaGlOlwTIj384fFYH528K+20cb+uwBYEKJwoOgZddSSgfB+QAAA="], ["#806b58", "data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAACwAQCdASoJAAwAA4BaJQBOgButWSw4AP7ZpQP6OTh16BZxvJoZHbvDuDXWcQOiXtueN7vpQhAYlLY1wzbLIbBpkwkfVYAA"]]; // [average colour, tiny blurred preview] of each
  const box = $('#moments');
  if (box) {
    const row = $('.moments', box);
    const nn = (i) => String(i + 1).padStart(2, '0'); // taste-skill-ignore: file names
    row.innerHTML = MOMENTS.map(
      ([w, h], i) =>
        `<li><a href="moment-${nn(i)}.jpg" aria-label="Open photo ${i + 1} of ${MOMENTS.length}"><img data-src="moment-${nn(i)}-s.jpg" width="${w}" height="${h}" decoding="async" style="background:${PREVIEW[i][0]} url(${PREVIEW[i][1]}) center/cover" alt="Pranjal and Paridhi together" /></a></li>`,
    ).join('');
    box.hidden = false;
    let started = false;
    const fetchAll = () => row.querySelectorAll('img[data-src]').forEach((im) => { im.fetchPriority = 'low'; im.src = im.dataset.src; im.removeAttribute('data-src'); });
    // app.js sends pwp:photos once the main photo is in and the story prints and courtyard photo have started.
    const start = () => {
      if (started) return;
      started = true;
      if ('requestIdleCallback' in window) requestIdleCallback(fetchAll, { timeout: 1000 });
      else setTimeout(fetchAll, 1000);
    };
    document.addEventListener('pwp:photos', start);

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
