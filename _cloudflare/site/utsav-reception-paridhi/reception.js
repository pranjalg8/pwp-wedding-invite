// The full-screen invitation. No library: everything that moves is here or in utsav.css.
// Everything on this page is public. Never add keys, guest names or phone numbers.
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, body = document.body;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rand = (a, b) => a + Math.random() * (b - a);

const say = key => ({play:'Play music',pause:'Pause music',copied:'Address copied',notCopied:'Please select the address above to copy it.'})[key];
const line = en => 'data-label="'+en+'"';
$('#hosts').innerHTML = `<p><strong ${line('With special invitation from', 'विशेष आमंत्रण')}></strong><span ${line('Diana and Abhinav Deep Sinha', 'डीयाना एवं अभिनव दीप सिन्हा')}></span></p>
     <p><strong ${line('With warm regards', 'विनीत')}></strong><span class="family-greetings">
       <span ${line('Smt. Lata &amp; Sh. Bishwa Ranjan Sinha', 'श्रीमती लता एवं श्री बिश्व रंजन सिन्हा')}></span>
       <span ${line('Smt. Renu &amp; Sh. Prakash Kumar Sinha', 'श्रीमती रेणु एवं श्री प्रकाश कुमार सिन्हा')}></span>
       <span ${line('Smt. Rita &amp; Sh. Bijay Ranjan Sinha', 'श्रीमती रीता एवं श्री बिजय रंजन सिन्हा')}></span>
       <span ${line('Entire Sinha &amp; Verma Family', 'समस्त सिन्हा एवं वर्मा परिवार')}></span>
     </span></p>`;
document.querySelectorAll('#hosts [data-label]').forEach(el=>el.textContent=el.dataset.label);
/* ---------- music: starts with the seal, stops whenever the page is out of sight ---------- */
const song = $('#song'), note = $('#music'); let wanted = false, volTimer;
song.volume = .5;
function paintMusic() { const on = !song.paused; note.setAttribute('aria-pressed', on); note.setAttribute('aria-label', say(on ? 'pause' : 'play')); }
function playSong() { wanted = true; return song.play().catch(() => { wanted = false; paintMusic(); }); }
note.onclick = () => { if (song.paused) playSong(); else { wanted = false; song.pause(); } };
['play', 'playing', 'pause', 'error'].forEach((e) => song.addEventListener(e, paintMusic));
const film = $('#film'); let heroSeen = true;
film.addEventListener('playing', () => scene.classList.add('sky-moving'));
film.addEventListener('error', () => scene.classList.remove('sky-moving'));
const roll = () => { if (!calm && opened && heroSeen && !document.hidden) film.play().catch(() => {}); else film.pause(); };
const hush = () => { song.pause(); film.pause(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); else { if (wanted) song.play().catch(() => {}); roll(); } });
window.addEventListener('pagehide', hush); document.addEventListener('freeze', hush);
window.addEventListener('pageshow', (e) => { if (e.persisted) { if (wanted) song.play().catch(() => {}); roll(); } });

/* ---------- small canvas helper ---------- */
function brush(cv) {
  const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
  cv.width = r.width * d; cv.height = r.height * d; const c = cv.getContext('2d'); c.scale(d, d); return { c, w: r.width, h: r.height };
}
function animate(step) { let t0; const f = (t) => { t0 ??= t; if (step((t - t0) / 1000)) requestAnimationFrame(f); }; requestAnimationFrame(f); }

/* ---------- the envelope ---------- */
const gate = $('#gate'), invite = $('#invite'); let opened = false;
function dust() {
  const { c, w, h } = brush($('#dust')), cx = w / 2, cy = h * .505, R = Math.hypot(w, h) * .56, end = 2.7;
  const ps = Array.from({ length: 460 }, () => ({ a: rand(0, Math.PI * 2), d: rand(0, .5), v: rand(.72, 1.08), s: rand(.6, 2.6), tw: rand(6, 15), g: rand(8, 60), c: ['#ffe9ae', '#f3c869', '#fff7dc', '#d99a3a', '#ff9dc0'][Math.random() * 5 | 0] }));
  animate((t) => {
    c.clearRect(0, 0, w, h); c.globalCompositeOperation = 'lighter';
    const ring = 1 - (1 - clamp(t / 1.35, 0, 1)) ** 2.2;
    if (t < 1.35) {
      const r = 40 + ring * R, g = c.createRadialGradient(cx, cy, Math.max(0, r - 46), cx, cy, r + 10);
      g.addColorStop(0, '#f3c86900'); g.addColorStop(.75, `rgba(255,214,130,${.42 * (1 - ring)})`); g.addColorStop(1, '#ffe9ae00');
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r + 10, 0, 7); c.fill();
    }
    for (const p of ps) {
      const u = clamp((t - p.d * .35) / 1.35, 0, 1), e = 1 - (1 - u) ** 2.6, r = 42 + e * R * p.v, life = clamp((end - t - p.d) / .9, 0, 1);
      if (!u || !life) continue;
      c.globalAlpha = life * (.35 + .65 * Math.abs(Math.sin(t * p.tw + p.a * 9))); c.fillStyle = p.c;
      c.beginPath(); c.arc(cx + Math.cos(p.a) * r, cy + Math.sin(p.a) * r + p.g * t * t * .5, p.s, 0, 7); c.fill();
    }
    c.globalAlpha = 1; return t < end;
  });
}
function unlock() { body.classList.remove('locked'); invite.inert = false; }
function openGate() {
  if (opened) return; opened = true;
  playSong(); note.hidden = false; roll();
  if (calm) { gate.classList.add('gone'); body.classList.add('opened'); unlock(); return; }
  gate.classList.add('open'); setTimeout(dust, 260);
  setTimeout(() => body.classList.add('opened'), 1500);
  setTimeout(unlock, 2700); setTimeout(() => { gate.classList.add('gone'); }, 3100);
}
if (location.hash) history.replaceState(null, '', location.pathname + location.search);
history.scrollRestoration = 'manual'; scrollTo(0, 0);
body.classList.add('locked'); invite.inert = true;
$('#wax').onclick = openGate; $('#env').addEventListener('click', openGate);
$('#wax').focus({ preventScroll: true });

/* ---------- torn paper, new on every visit ---------- */
function tear(depth) {
  const pts = []; let y = rand(3, depth);
  for (let x = 0; x < 100; x += rand(.7, 2.1)) { y = clamp(y + rand(-3.4, 3.4), 0, depth); pts.push([x, y]); }
  pts.push([100, rand(2, depth)]); return pts;
}
$$('.wine').forEach((s) => {
  const wrap = document.createElement('div'); wrap.className = 'torn'; const top = tear(9), bot = tear(9);
  // The pale fibre edge follows the tear, a little wider and rougher than the coloured side.
  const poly = (grow) => 'polygon(' + [...top.map(([x, y]) => `${x.toFixed(2)}% ${(y + (grow ? 0 : rand(1.6, 5))).toFixed(1)}px`),
    ...bot.slice().reverse().map(([x, y]) => `${x.toFixed(2)}% calc(100% - ${(y + (grow ? 0 : rand(1.6, 5))).toFixed(1)}px)`)].join() + ')';
  for (const g of [1, 0]) { const i = document.createElement('i'); i.style.clipPath = poly(g); wrap.append(i); }
  s.prepend(wrap);
});

/* ---------- arrive on scroll ---------- */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add(e.target.id === 'post' ? 'risen' : 'in'); io.unobserve(e.target); } }), { threshold: .18, rootMargin: '0px 0px -6% 0px' });
$$('.rv,.event,.peas').forEach((n) => io.observe(n));

/* ---------- slow movement with the scroll ---------- */
const scene = $('#scene'), title = $('#title'), mono = $('#mono'), palace = $('#palace'), palaceImg = $('img', palace);
let ticking = false;
function onScroll() {
  ticking = false; const vh = innerHeight, y = scrollY, k = clamp(y / vh, 0, 1.2);
  const seen = y < $('.hero').offsetHeight; if (seen !== heroSeen) { heroSeen = seen; roll(); }
  if (calm) return;
  if (seen) { scene.style.transform = `translateY(${-k * 5}%)`; title.style.transform = `translateY(${-k * 70}px)`; title.style.opacity = clamp(1 - k * 1.5, 0, 1); }
  const m = mono.parentElement.getBoundingClientRect(); if (m.top < vh && m.bottom > 0) { const p = clamp((vh * .95 - m.top) / (vh * .62), 0, 1), e = 1 - (1 - p) ** 2; mono.style.transform = `scale(${.45 + .55 * e})`; mono.style.opacity = .1 + .9 * e; }
  const r = palace.getBoundingClientRect(); if (r.top < vh && r.bottom > 0) palaceImg.style.transform = `translateY(${-clamp((vh - r.top) / (vh + r.height), 0, 1) * 10}%)`;
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true }); addEventListener('resize', onScroll); onScroll();

/* ---------- the date: tear the strip away ---------- */
const ticket = $('#ticket'), cover = $('.cover'), edge = $('.cover-edge'); let done = false;
{
  const cut = (ext) => 'polygon(' + Array.from({ length: 27 }, (_, i) => `calc(var(--x)*1% + ${(rand(0, 6) - ext).toFixed(1)}px) ${(i / 26 * 100).toFixed(1)}%`).join() + ',100% 100%,100% 0)';
  cover.style.clipPath = cut(0); edge.style.clipPath = cut(5);
}
function petals() {
  if (calm) return;
  const { c, w, h } = brush($('#confetti')), cols = ['#d81e68', '#ec4082', '#f08a1c', '#f3b42c', '#b3285f', '#f7a7c4'];
  const ps = Array.from({ length: 110 }, () => ({ x: w / 2 + rand(-w * .45, w * .45), y: rand(150, 270), vx: rand(-90, 90), vy: rand(-430, -140), s: rand(4, 9), r: rand(0, 6), vr: rand(-5, 5), f: rand(2, 6), c: cols[Math.random() * 6 | 0] }));
  let last = 0;
  animate((t) => {
    const dt = Math.min(.04, t - last); last = t; c.clearRect(0, 0, w, h);
    for (const p of ps) {
      p.vy += 420 * dt; p.vy = Math.min(p.vy, 130); p.vx *= .985; p.x += (p.vx + Math.sin(t * p.f + p.r) * 34) * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      c.save(); c.globalAlpha = clamp((4.6 - t) / 1.2, 0, 1); c.translate(p.x, p.y); c.rotate(p.r); c.scale(1, .35 + .65 * Math.abs(Math.sin(t * p.f)));
      c.fillStyle = p.c; c.beginPath(); c.moveTo(0, -p.s); c.quadraticCurveTo(p.s * 1.1, -p.s * .1, 0, p.s); c.quadraticCurveTo(-p.s * 1.1, -p.s * .1, 0, -p.s); c.fill(); c.restore();
    }
    return t < 4.6;
  });
}
function reveal() {
  if (done) return; done = true; ticket.style.removeProperty('--x'); ticket.classList.remove('drag'); ticket.classList.add('done'); $('#reveal').hidden = true;
  setTimeout(() => { $('#count').hidden = false; tick(); setInterval(tick, 1000); petals(); }, calm ? 0 : 750);
}
$('#reveal').onclick = () => { reveal(); };
let start = null;
ticket.addEventListener('pointerdown', (e) => { if (done || e.button) return; start = { x: e.clientX, y: e.clientY }; });
addEventListener('pointermove', (e) => {
  if (!start) return; const dx = e.clientX - start.x;
  if (!start.on) { if (Math.abs(dx) < 7) return; start.on = true; ticket.classList.add('drag'); ticket.setPointerCapture?.(e.pointerId); }
  const x = clamp(dx / ticket.offsetWidth * 100, 0, 100); start.at = x; ticket.style.setProperty('--x', x); if (x > 72) { start = null; reveal(); }
});
const drop = () => { if (!start) return; const x = start.at || 0; start = null; ticket.classList.remove('drag'); if (x > 34) reveal(); else ticket.style.setProperty('--x', 0); };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);

// The first function on this card, India time.
const first = '2027-02-26T19:00:00+05:30';
function tick() {
  const s = Math.max(0, Math.floor((new Date(first) - Date.now()) / 1000));
  for (const [id, v] of [['d', s / 86400 | 0], ['h', (s % 86400) / 3600 | 0], ['m', (s % 3600) / 60 | 0], ['s', s % 60]]) {
    const n = $('#cd-' + id); if (n.textContent === String(v)) continue; n.textContent = v; n.classList.remove('tk'); void n.offsetWidth; n.classList.add('tk');
  }
}
{ const z = (d) => new Date(d).toISOString().replace(/[-:]|\.\d+/g, '');
  $('#addcal').href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: 'Paridhi & Pranjal · Wedding Reception', dates: `${z(first)}/${z('2027-02-26T21:30:00+05:30')}`, location: 'Calcutta Rowing Club, Banquet Hall, 15 Rabindra Sarovar, Kolkata 700029' }); }

/* ---------- venue ---------- */
$('#copy').onclick = async () => { let ok = true; try { await navigator.clipboard.writeText('Calcutta Rowing Club, Banquet Hall, 15 Rabindra Sarovar, Kolkata 700029'); } catch { ok = false; } $('#copy-status').textContent = say(ok ? 'copied' : 'notCopied'); };

io.observe($('#post'));
const form = $('#letter'), f = form.elements, more = $('#more'), post = $('#post'), status = $('#reply-status');
const coming = () => f.attendance.value === 'yes';
function sync() { more.hidden = more.disabled = !coming(); const n = f.count.valueAsNumber; $$('[data-step]').forEach((b) => { b.disabled = b.dataset.step < 0 ? n <= 1 : n >= 99; }); }
form.addEventListener('input', () => { status.textContent = ''; sync(); });
$$('[data-step]').forEach((b) => { b.onclick = () => { f.count.value = clamp((f.count.valueAsNumber || 1) + +b.dataset.step, 1, 99); sync(); }; });
addEventListener('pageshow', sync); sync();
form.onsubmit = async (e) => {
  e.preventDefault(); const name = f.name.value.trim(), n = f.count.valueAsNumber;
  const bad = !name ? ['name', f.name] : !f.attendance.value ? ['choose', f.attendance[0]] : coming() && !(Number.isInteger(n) && n >= 1 && n <= 99) ? ['countBad', f.count] : null;
  if (bad) { status.textContent = ({name:'Please enter your name.',choose:'Please select Yes or No.',countBad:'Please enter a number from 1 to 99.'})[bad[0]]; bad[1].focus(); return; }

  const reply = {name, answer:f.attendance.value, headcount:coming()?n:0};
  const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const button = $('button[type=submit]', form);
  if (button.disabled || form.inert) return;
  if (local) {
    window.lastReply = {...reply, card:'reception', order:'paridhi'};
    $('#sent p').textContent = 'Preview only — no reply was sent.';
  } else {
    button.disabled = true;
    status.textContent = 'Sending…';
    try {
      const result = await fetch('https://1bf7lx4i1b.execute-api.us-west-2.amazonaws.com/prod/wedding/reception', {
        method:'POST', headers:{'Content-Type':'application/json'},body:JSON.stringify(reply)
      });
      if (result.status !== 201 || (await result.json()).ok !== true) throw Error('Not confirmed');
      $('#sent p').textContent = 'We’ve received your reply.';
    } catch {
      status.textContent = 'We couldn’t confirm your reply. Please contact us.';
      button.disabled = false;
      return;
    }
  }
  status.textContent = '';
  seal();
};
function seal() {
  // The letter slides back in, the flap closes and the wax is pressed on.
  form.style.height = form.offsetHeight + 'px'; void form.offsetHeight; form.inert = true; post.classList.add('sentoff'); form.style.height = '84px';
  if (!calm) post.scrollIntoView({ behavior: 'smooth', block: 'center' });
  setTimeout(() => { $('#sent').hidden = false; $('#sent').focus({ preventScroll: true }); post.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); }, calm ? 0 : 2350);
}
$('#again').onclick = () => { form.reset(); $('button[type=submit]', form).disabled = false; delete window.lastReply; sync(); form.inert = false; form.style.height = ''; post.classList.remove('sentoff'); $('#sent').hidden = true; f.name.focus(); };

paintMusic();
})();