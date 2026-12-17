// What moves on the jharokha page: petals, the shutters over the date, the countdown, a small painted picture for
// each function, the dress arches, the stack of photos, the letter in its envelope, and the music.
// The RSVP, the personal links, the languages and the programme itself stay in ../seal-v3/app.js, unchanged.
// No library: plain browser features only, so the page stays a few small files.
(function () {
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const C = window.INVITE || {};
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const word = (k) => {
    const S = window.STRINGS;
    return (S && ((S[root.lang === 'hi' ? 'hi' : 'en'] || {})[k] || S.en[k])) || '';
  };
  const rnd = (a, b) => a + Math.random() * (b - a);

  // ---- petals
  const BLOOM = ['#c2185b', '#d6336c', '#e86a92', '#b0124f'];
  const petals = $('#petals');
  if (petals && !calm) {
    const fall = () => petals.style.setProperty('--fall', Math.round(petals.offsetHeight * 1.12) + 'px');
    for (let i = 0; i < 14; i++) {
      const p = document.createElement('i');
      p.className = 'jh-petal';
      const d = rnd(8, 15);
      p.style.cssText = `--x:${rnd(2, 96).toFixed(1)}%;--s:${rnd(8, 14).toFixed(0)}px;--d:${d.toFixed(1)}s;--delay:${(-rnd(0, d)).toFixed(1)}s;--sway:${rnd(-46, 46).toFixed(0)}px;--c:${BLOOM[i % BLOOM.length]}`;
      petals.appendChild(p);
    }
    fall();
    window.addEventListener('resize', fall, { passive: true });
    $('.jh-hero-art').addEventListener('load', fall);
    // Nothing drifts while the jharokha is off the screen.
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => petals.classList.toggle('is-paused', !e.isIntersecting)).observe(petals);
  }
  const burst = (host) => {
    if (calm) return;
    const colours = BLOOM.concat(['#e8921a', '#f6b73c']);
    for (let i = 0; i < 28; i++) {
      const p = document.createElement('i');
      p.className = 'jh-burst';
      const a = rnd(0, Math.PI * 2), r = rnd(90, 230);
      p.style.cssText = `--s:${rnd(8, 15).toFixed(0)}px;--dx:${(Math.cos(a) * r).toFixed(0)}px;--dy:${(Math.sin(a) * r - 40).toFixed(0)}px;--rot:${rnd(-300, 300).toFixed(0)}deg;--c:${colours[i % colours.length]};animation-delay:${rnd(0, 0.18).toFixed(2)}s`;
      host.appendChild(p);
      p.addEventListener('animationend', () => p.remove());
    }
  };

  // ---- the countdown to the first function. A one-day card counts down to its own: 15 Feb, or the Baraat for a
  // card that starts there. app.js says which card the page is showing with a "pwp:card" event. The time is read on
  // every tick, because the planner's schedule can arrive after the card is known.
  const count = $('#countdown');
  const ONE_DAY = '2027-02-15';
  let card = root.dataset.card || '';
  const startAt = () => {
    if (card !== 'day2' && card !== 'wedding') return new Date(C.start || '').getTime();
    const day = (C.days || []).find((d) => d.date === ONE_DAY);
    const first = card === 'wedding' && day ? (day.functions || []).find((f) => f.key !== 'haldi') : null;
    const m = /^(\d{1,2}):(\d{2})/.exec((first && first.start) || '');
    return new Date(`${ONE_DAY}T${m ? m[1].padStart(2, '0') + ':' + m[2] : '00:00'}:00+05:30`).getTime();
  };
  let ticking = 0;
  const tick = () => {
    const left = startAt() - Date.now();
    if (!(left > 0)) {
      count.hidden = true;
      clearInterval(ticking);
      return;
    }
    const s = Math.floor(left / 1000);
    $('#cd-d').textContent = Math.floor(s / 86400);
    $('#cd-h').textContent = Math.floor((s % 86400) / 3600);
    $('#cd-m').textContent = Math.floor((s % 3600) / 60);
    $('#cd-s').textContent = s % 60;
  };
  const showCount = () => {
    if (!count || !Number.isFinite(startAt()) || startAt() <= Date.now() || root.classList.contains('after-wedding')) return;
    count.hidden = false;
    tick();
    ticking = setInterval(tick, 1000);
  };
  document.addEventListener('pwp:card', (e) => {
    card = e.detail || '';
    if (ticking) tick();
  });

  // ---- the date behind the shutters: slide them apart, or press the button
  const win = $('#reveal');
  if (win && !calm) {
    root.classList.add('jh-shut');
    let opened = false;
    const open = () => {
      if (opened) return;
      opened = true;
      win.classList.remove('is-dragging');
      win.classList.add('is-open');
      win.style.setProperty('--p', '1');
      $('#reveal-act').hidden = true;
      burst(win);
      showCount();
    };
    $('#reveal-btn').addEventListener('click', open);
    let from = null;
    const amount = (e) => Math.min(1, Math.max(0, (Math.abs(e.clientX - from.x) / win.offsetWidth) * 2.2));
    win.addEventListener('pointerdown', (e) => {
      if (opened) return;
      from = { x: e.clientX, y: e.clientY, moved: false };
    });
    win.addEventListener('pointermove', (e) => {
      if (!from || opened) return;
      const dx = Math.abs(e.clientX - from.x), dy = Math.abs(e.clientY - from.y);
      if (!from.moved && dx < 8) return;
      if (!from.moved && dy > dx) return void (from = null); // an up-and-down drag is the page scrolling
      if (!from.moved) {
        from.moved = true;
        win.classList.add('is-dragging');
        try { win.setPointerCapture(e.pointerId); } catch {}
      }
      win.style.setProperty('--p', amount(e).toFixed(3));
    });
    const drop = (e) => {
      if (!from || opened) return;
      const far = from.moved ? amount(e) : 0;
      from = null;
      win.classList.remove('is-dragging');
      if (far > 0.3) open();
      else win.style.setProperty('--p', '0');
    };
    win.addEventListener('pointerup', drop);
    win.addEventListener('pointercancel', drop);
  } else showCount();

  // ---- a small painted picture for each function, by its planner key. Flat filled shapes in the card art's own
  // colours, so they sit with the painted pieces instead of looking drawn on in pen.
  const ICONS = {
    tilak: '<ellipse cx="24" cy="36" rx="18" ry="5" fill="#b08532"/><ellipse cx="24" cy="34.5" rx="15" ry="3.4" fill="#f3c04b"/><path d="M14 27h20c0 5-4 8-10 8s-10-3-10-8Z" fill="#932043"/><path d="M14 27h20v2H14Z" fill="#b08532"/><path d="M24 8c5 6 6 11 0 17c-6-6-5-11 0-17Z" fill="#e8921a"/><path d="M24 15c2.300 3 2.600 5.500 0 8.500c-2.600-3-2.300-5.500 0-8.500Z" fill="#f3c04b"/>',
    sagai: '<path fill-rule="evenodd" d="M18 19a10.500 10.500 0 1 0 .01 0ZM18 23a6.500 6.500 0 1 1-.01 0Z" fill="#b08532"/><path fill-rule="evenodd" d="M30 19a10.500 10.500 0 1 0 .01 0ZM30 23a6.500 6.500 0 1 1-.01 0Z" fill="#f3c04b"/><path d="M18 8l5.500 5.500L18 19l-5.500-5.500Z" fill="#c2185b"/><path d="M18 8l5.500 5.500h-11Z" fill="#e58aa6"/>',
    sangeet: '<path fill-rule="evenodd" d="M18 19a10.500 10.500 0 1 0 .01 0ZM18 23a6.500 6.500 0 1 1-.01 0Z" fill="#b08532"/><path fill-rule="evenodd" d="M30 19a10.500 10.500 0 1 0 .01 0ZM30 23a6.500 6.500 0 1 1-.01 0Z" fill="#f3c04b"/><path d="M18 8l5.500 5.500L18 19l-5.500-5.500Z" fill="#c2185b"/><path d="M18 8l5.500 5.500h-11Z" fill="#e58aa6"/>',
    haldi: '<path d="M24 44c-9 0-13-4-14-9c7-1 12 2 14 9Z" fill="#4f7a52"/><path d="M24 44c9 0 13-4 14-9c-7-1-12 2-14 9Z" fill="#4f7a52"/><circle cx="34.5" cy="22" r="6" fill="#e8921a"/><circle cx="31.4" cy="29.4" r="6" fill="#e8921a"/><circle cx="24" cy="32.5" r="6" fill="#e8921a"/><circle cx="16.6" cy="29.4" r="6" fill="#e8921a"/><circle cx="13.5" cy="22" r="6" fill="#e8921a"/><circle cx="16.6" cy="14.6" r="6" fill="#e8921a"/><circle cx="24" cy="11.5" r="6" fill="#e8921a"/><circle cx="31.4" cy="14.6" r="6" fill="#e8921a"/><circle cx="29.2" cy="24.1" r="4.2" fill="#f3c04b"/><circle cx="26.1" cy="27.2" r="4.2" fill="#f3c04b"/><circle cx="21.9" cy="27.2" r="4.2" fill="#f3c04b"/><circle cx="18.8" cy="24.1" r="4.2" fill="#f3c04b"/><circle cx="18.8" cy="19.9" r="4.2" fill="#f3c04b"/><circle cx="21.9" cy="16.8" r="4.2" fill="#f3c04b"/><circle cx="26.1" cy="16.8" r="4.2" fill="#f3c04b"/><circle cx="29.2" cy="19.9" r="4.2" fill="#f3c04b"/><circle cx="24" cy="22" r="3.6" fill="#c9650f"/>',
    baraat: '<path d="M12 15h24v20H12Z" fill="#932043"/><path d="M12 15l4 10l-4 10ZM20 15l4 10l4-10ZM20 35l4-10l4 10ZM36 15l-4 10l4 10ZM16 25l4-10l-8 0ZM16 25l4 10l-8 0ZM32 25l-4-10l8 0ZM32 25l-4 10l8 0Z" fill="#c2185b"/><path d="M12 13h24v3H12ZM12 34h24v3H12Z" fill="#b08532"/><ellipse cx="12" cy="25" rx="4.500" ry="12" fill="#f3c04b"/><ellipse cx="12" cy="25" rx="2.200" ry="7" fill="#b08532"/><ellipse cx="36" cy="25" rx="4.500" ry="12" fill="#f3c04b"/><ellipse cx="36" cy="25" rx="2.200" ry="7" fill="#b08532"/><path d="M8 12c8-9 24-9 32 0l-2.200 2c-7-7.500-20.600-7.500-27.600 0Z" fill="#e8921a"/>',
    jaymala: '<circle cx="9" cy="9" r="4.3" fill="#e8921a"/><circle cx="9.7" cy="16.4" r="3.6" fill="#c2185b"/><circle cx="11.9" cy="23.1" r="4.3" fill="#e8921a"/><circle cx="15.2" cy="28.4" r="3.6" fill="#c2185b"/><circle cx="19.4" cy="31.8" r="4.3" fill="#e8921a"/><circle cx="24" cy="33" r="3.6" fill="#c2185b"/><circle cx="28.6" cy="31.8" r="4.3" fill="#e8921a"/><circle cx="32.8" cy="28.4" r="3.6" fill="#c2185b"/><circle cx="36.1" cy="23.1" r="4.3" fill="#e8921a"/><circle cx="38.3" cy="16.4" r="3.6" fill="#c2185b"/><circle cx="39" cy="9" r="4.3" fill="#e8921a"/><path d="M24 36l3.500 8h-7Z" fill="#b08532"/><circle cx="24" cy="33" r="4.6" fill="#f3c04b"/>',
    mandap_cheekat: '<path d="M24 20c-5-1-9-4-10-9c5 0 9 3 10 9ZM24 20c5-1 9-4 10-9c-5 0-9 3-10 9ZM24 20c-3-4-3-9 0-13c3 4 3 9 0 13Z" fill="#4f7a52"/><circle cx="24" cy="14.5" r="5" fill="#e8921a"/><path d="M17 20h14v3H17Z" fill="#b08532"/><path d="M18 23c-8 4-7 19 6 19s14-15 6-19Z" fill="#932043"/><path d="M12.600 30h22.800v3.600H12.600Z" fill="#f3c04b"/>',
    lotus: '<path d="M6 38c6-3 30-3 36 0c-6 4-30 4-36 0Z" fill="#4f7a52"/><path d="M24 37c-10 0-16-6-17-15c9 1 15 6 17 15ZM24 37c10 0 16-6 17-15c-9 1-15 6-17 15Z" fill="#e58aa6"/><path d="M24 37c-7-3-11-10-9-19c7 4 10 10 9 19ZM24 37c7-3 11-10 9-19c-7 4-10 10-9 19Z" fill="#c2185b"/><path d="M24 37c-6-6-7-15 0-25c7 10 6 19 0 25Z" fill="#932043"/>',
  };
  ICONS.shaadi = ICONS.baraat;
  ICONS.mehndi = ICONS.lotus;
  const programme = $('#programme');
  const keyOf = (name) => {
    const S = window.STRINGS || {};
    for (const day of C.days || [])
      for (const f of day.functions || []) {
        if ([f.name, S.fn && S.fn[f.key], S.fnEn && S.fnEn[f.key]].includes(name)) return f.key;
      }
    return '';
  };
  const decorate = () => {
    programme.querySelectorAll('.pfn').forEach((li) => {
      if ($('.jh-ico', li)) return;
      const h = $('h4', li);
      const ico = document.createElement('span');
      ico.className = 'jh-ico';
      ico.setAttribute('aria-hidden', 'true');
      ico.innerHTML = `<svg viewBox="0 0 48 48" focusable="false">${ICONS[keyOf(h ? h.textContent : '')] || ICONS.lotus}</svg>`;
      li.insertBefore(ico, li.firstChild);
    });
  };
  if (programme && 'MutationObserver' in window) {
    new MutationObserver(decorate).observe(programme, { childList: true });
    decorate();
  }

  // ---- what to wear: dots under the arches, one for each theme this household sees
  const themes = $('#themes'), dots = $('#dress-dots');
  if (themes && dots) {
    const cards = () => [...themes.querySelectorAll('.theme')];
    const mark = () => {
      const mid = themes.scrollLeft + themes.clientWidth / 2;
      let best = 0, gap = Infinity;
      cards().forEach((c, i) => {
        const g = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
        if (g < gap) { gap = g; best = i; }
      });
      [...dots.children].forEach((d, i) => d.setAttribute('aria-current', i === best ? 'true' : 'false'));
    };
    const build = () => {
      const list = cards();
      dots.innerHTML = '';
      dots.hidden = $('#dress-hint').hidden = list.length < 2;
      list.forEach((c) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', ($('h3', c) || c).textContent);
        b.addEventListener('click', () => themes.scrollTo({ left: c.offsetLeft - (themes.clientWidth - c.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }));
        dots.appendChild(b);
      });
      mark();
    };
    new MutationObserver(build).observe(themes, { childList: true });
    themes.addEventListener('scroll', mark, { passive: true });
    build();
  }

  // ---- the photos: swipe the top print away and it goes to the back of the stack
  const stack = $('#stack');
  if (stack) {
    const TILT = [-3, 2.5, -1.5, 3.5, -2.5];
    const lay = () =>
      [...stack.children].forEach((li, i) => {
        li.style.zIndex = String(stack.children.length - i);
        li.style.setProperty('--r', (i === 0 ? 0 : TILT[i % TILT.length]) + 'deg');
        li.style.setProperty('--tx', '0px');
        li.style.setProperty('--ty', Math.min(i, 3) * 5 + 'px');
        li.style.opacity = '1';
      });
    let busy = false;
    const next = (dir = 1) => {
      if (busy || stack.children.length < 2) return;
      busy = true;
      const top = stack.firstElementChild;
      top.classList.remove('is-dragging');
      top.style.setProperty('--tx', dir * 130 + '%');
      top.style.setProperty('--r', dir * 16 + 'deg');
      top.style.opacity = '0';
      setTimeout(() => {
        stack.appendChild(top);
        lay();
        busy = false;
      }, calm ? 0 : 300);
    };
    lay();
    // One print needs no "next": the button and the grab cursor are for a stack of two or more.
    const many = stack.children.length > 1;
    $('#stack-next').parentElement.hidden = !many;
    stack.classList.toggle('is-one', !many);
    $('#stack-next').addEventListener('click', () => next(1));
    let from = null;
    stack.addEventListener('pointerdown', (e) => {
      if (busy || !many || e.target.closest('li') !== stack.firstElementChild) return;
      from = { x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
    });
    stack.addEventListener('pointermove', (e) => {
      if (!from) return;
      const dx = e.clientX - from.x, dy = e.clientY - from.y;
      if (!from.moved && Math.abs(dx) < 8) return;
      if (!from.moved && Math.abs(dy) > Math.abs(dx)) return void (from = null);
      const top = stack.firstElementChild;
      if (!from.moved) {
        from.moved = true;
        top.classList.add('is-dragging');
        try { stack.setPointerCapture(from.id); } catch {}
      }
      top.style.setProperty('--tx', dx + 'px');
      top.style.setProperty('--r', dx / 18 + 'deg');
    });
    const drop = (e) => {
      if (!from) return;
      const dx = from.moved ? e.clientX - from.x : 0;
      from = null;
      const top = stack.firstElementChild;
      top.classList.remove('is-dragging');
      if (Math.abs(dx) > 70) next(dx > 0 ? 1 : -1);
      else lay();
    };
    stack.addEventListener('pointerup', drop);
    stack.addEventListener('pointercancel', drop);
  }

  // ---- the letter rises out of its envelope when the reply comes into view
  const post = $('#post');
  if (post) {
    if (calm || !('IntersectionObserver' in window)) post.classList.add('in');
    else {
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        post.classList.add('in');
        io.disconnect();
      }, { rootMargin: '0px 0px -12% 0px' });
      io.observe(post);
    }
    // Anyone who jumps straight to a field (the RSVP link, a keyboard) gets the letter at once.
    post.addEventListener('focusin', () => post.classList.add('in'));
  }

  // ---- copy the venue's address
  const copyBtn = $('#copy-address');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const text = `${$('#venue h3').textContent}, ${$('#address').textContent}`;
      let ok = false;
      try {
        // Some browsers never answer when the page may not use the clipboard, so the wait is capped.
        await Promise.race([navigator.clipboard.writeText(text), new Promise((_, no) => setTimeout(no, 1500))]);
        ok = true;
      } catch {}
      $('#copy-msg').textContent = word(ok ? 'jh_copied' : 'jh_copy_failed');
    });
  }

  // ---- music. It plays only while the page is in front: it stops when the tab is hidden, the phone is locked or the
  // page is closed, and comes back only if it was on. The file is named by data-track on <audio id="music">; with none
  // set, the stand-in from tune.js (tanpura, santoor, swarmandal) is made here in the browser.
  const btn = $('#music-btn'), audio = $('#music');
  const track = audio && (audio.dataset.track || '').trim();
  const Ctx = window.JHTune && (window.AudioContext || window.webkitAudioContext);
  let ctx = null, master = null, timer = 0, on = false;
  const tune = () => {
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    const piece = window.JHTune.make(ctx);
    piece.out.connect(master);
    piece.schedule(ctx.currentTime + 1.5);
    // The notes are laid down a second or two ahead; while the page is paused the clock stands still, so nothing piles up.
    timer = setInterval(() => {
      if (ctx.state === 'running') piece.schedule(ctx.currentTime + 1.5);
    }, 300);
  };
  const paint = () => {
    if (!btn) return;
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', word(on ? 'jh_music_off' : 'jh_music_on'));
  };
  const sound = (go) => {
    if (track) {
      if (go) audio.play().catch(() => { on = false; paint(); });
      else audio.pause();
      return;
    }
    if (!ctx) {
      if (!go) return;
      ctx = new Ctx();
      tune();
    }
    if (go) {
      ctx.resume().catch(() => {});
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0.9, ctx.currentTime, 0.6);
    } else {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(0, ctx.currentTime);
      ctx.suspend().catch(() => {});
    }
  };
  const music = (go) => {
    on = go;
    try { sound(go); } catch { on = false; }
    paint();
  };
  if (btn && (track || Ctx)) {
    if (track) audio.src = track;
    btn.hidden = false;
    paint();
    btn.addEventListener('click', () => music(!on));
    // Hidden, locked or closed: silent. `on` keeps what the guest chose, so it returns only if it was playing.
    document.addEventListener('visibilitychange', () => {
      if (!on) return;
      try { sound(!document.hidden); } catch {}
    });
    window.addEventListener('pagehide', () => { try { sound(false); } catch {} });
    document.addEventListener('freeze', () => { try { sound(false); } catch {} });
    new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ['lang'] });
  }

  // The envelope's tap: the music starts inside it. If the tap came before this file loaded, the music stays off
  // until the guest presses the button (a phone would refuse the sound anyway).
  window.JH = {
    opened() {
      if (btn && !btn.hidden && !on) music(true);
    },
  };
})();
