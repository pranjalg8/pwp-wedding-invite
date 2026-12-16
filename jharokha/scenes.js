// What moves on the jharokha page: petals, the shutters over the date, the countdown, a small picture for each
// function, the dress arches, the stack of photos, the letter in its envelope, and the music.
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

  // ---- the countdown to the first function
  const count = $('#countdown');
  const startAt = new Date(C.start || '').getTime();
  let ticking = 0;
  const tick = () => {
    const left = startAt - Date.now();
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
    if (!count || !Number.isFinite(startAt) || startAt <= Date.now() || root.classList.contains('after-wedding')) return;
    count.hidden = false;
    tick();
    ticking = setInterval(tick, 1000);
  };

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

  // ---- a small picture for each function, by its planner key
  const ICONS = {
    tilak: '<path d="M9 27h30"/><path d="M11 27c0 7 6 11 13 11s13-4 13-11"/><path class="jh-fill" d="M24 9c4 5 5 9 0 13c-5-4-4-8 0-13Z"/>',
    sangeet: '<circle cx="19" cy="29" r="9"/><circle cx="30" cy="29" r="9"/><path class="jh-fill" d="M19 11l4 4l-4 4l-4-4Z"/>',
    sagai: '<circle cx="19" cy="29" r="9"/><circle cx="30" cy="29" r="9"/><path class="jh-fill" d="M19 11l4 4l-4 4l-4-4Z"/>',
    haldi: '<circle class="jh-fill" cx="24" cy="24" r="4.5"/><circle cx="24" cy="13" r="5"/><circle cx="31.800" cy="16.200" r="5"/><circle cx="35" cy="24" r="5"/><circle cx="31.800" cy="31.800" r="5"/><circle cx="24" cy="35" r="5"/><circle cx="16.200" cy="31.800" r="5"/><circle cx="13" cy="24" r="5"/><circle cx="16.200" cy="16.200" r="5"/>',
    baraat: '<ellipse cx="13" cy="27" rx="4" ry="9"/><ellipse cx="35" cy="27" rx="4" ry="9"/><path d="M13 18h22M13 36h22"/><path d="M13 18l5.500 18l5.500-18l5.500 18l5.500-18"/><path d="M13 18c4-10 18-10 22 0"/>',
    jaymala: '<path d="M10 10c0 34 28 34 28 0"/><circle class="jh-fill" cx="24" cy="36" r="4"/><circle cx="12" cy="20" r="3"/><circle cx="16" cy="29" r="3"/><circle cx="32" cy="29" r="3"/><circle cx="36" cy="20" r="3"/>',
    mandap_cheekat: '<path d="M17 23c-6 5-4 15 7 15s13-10 7-15Z"/><path d="M17 23h14M19 19h10"/><circle class="jh-fill" cx="24" cy="13" r="4"/><path d="M19 19c-4-2-6-5-5-9c3 1 5 4 5 9ZM29 19c4-2 6-5 5-9c-3 1-5 4-5 9Z"/>',
    lotus: '<path d="M24 35c-6-5-7-12 0-20c7 8 6 15 0 20Z"/><path d="M24 35c-8-1-13-6-14-13c7 0 12 5 14 13ZM24 35c8-1 13-6 14-13c-7 0-12 5-14 13Z"/><path d="M12 38h24"/>',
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
    $('#stack-next').addEventListener('click', () => next(1));
    let from = null;
    stack.addEventListener('pointerdown', (e) => {
      if (busy || e.target.closest('li') !== stack.firstElementChild) return;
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
  // set, a soft stand-in (a drone and slow plucked notes) is made here in the browser.
  const btn = $('#music-btn'), audio = $('#music');
  const track = audio && (audio.dataset.track || '').trim();
  const Ctx = window.AudioContext || window.webkitAudioContext;
  let ctx = null, master = null, timer = 0, on = false;
  const tune = () => {
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    const soft = ctx.createBiquadFilter();
    soft.type = 'lowpass';
    soft.frequency.value = 850;
    soft.connect(master);
    // the drone: Sa, Pa and the upper Sa, each swelling slowly at its own pace
    [[130.81, 0.05], [196.0, 0.03], [261.63, 0.035]].forEach(([f, v], i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.value = f;
      g.gain.value = v;
      l.frequency.value = 0.09 + i * 0.04;
      lg.gain.value = v * 0.6;
      l.connect(lg).connect(g.gain);
      o.connect(g).connect(soft);
      o.start();
      l.start();
    });
    // the plucked notes, with a little echo
    const echo = ctx.createDelay(1), fb = ctx.createGain(), notes = ctx.createGain();
    echo.delayTime.value = 0.42;
    fb.gain.value = 0.28;
    notes.connect(master);
    notes.connect(echo);
    echo.connect(fb).connect(echo);
    echo.connect(master);
    const SCALE = [261.63, 293.66, 329.63, 369.99, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25]; // Sa Re Ga Ma(tivra) Pa Dha Ni Sa' Re' Ga'
    const REST = [0, 2, 4, 7]; // phrases come home to Sa, Ga, Pa or the upper Sa
    let at = 0, step = 2, n = 0;
    const pluck = (f, when, len) => {
      const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle';
      o2.type = 'sine';
      o.frequency.value = f;
      o2.frequency.value = f * 2;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(0.11, when + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, when + len);
      o.connect(g);
      o2.connect(g);
      g.connect(notes);
      o.start(when);
      o2.start(when);
      o.stop(when + len + 0.05);
      o2.stop(when + len + 0.05);
    };
    timer = setInterval(() => {
      if (ctx.state !== 'running') return;
      if (at < ctx.currentTime) at = ctx.currentTime + 0.1;
      while (at < ctx.currentTime + 1.2) {
        n++;
        const end = n % 8 === 0;
        step = end ? REST[Math.floor(rnd(0, REST.length))] : Math.max(0, Math.min(SCALE.length - 1, step + [-2, -1, -1, 1, 1, 2][Math.floor(rnd(0, 6))]));
        const len = end ? 3.2 : [0.9, 0.9, 1.4][Math.floor(rnd(0, 3))];
        pluck(SCALE[step], at, Math.max(1.8, len * 1.6));
        at += len * 0.62 + (end ? 1.2 : 0);
      }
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
