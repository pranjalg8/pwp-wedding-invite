// The full-screen invitation. No library: everything that moves is here or in utsav.css.
// Everything on this page is public. Never add keys, guest names or phone numbers.
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, body = document.body;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rand = (a, b) => a + Math.random() * (b - a);

/* Each URL supplies its name order, wedding schedule and illustrated ceremony card. */
const q = new URLSearchParams(location.search);
const card = window.UTSAV_CARD;
const groom = window.UTSAV_ORDER === 'pranjal';
const oneDay = card !== 'both';
let hi = false;

const WORDS = {
  date: oneDay ? ['15 February 2027', '15 फ़रवरी 2027'] : ['14 – 15 February 2027', '14 – 15 फ़रवरी 2027'],
  days: oneDay ? ['Monday', 'सोमवार'] : ['Sunday & Monday', 'रविवार एवं सोमवार'],
  copied: ['Address copied', 'पता कॉपी हो गया'],
  notCopied: ['Could not copy. Please select the address above.', 'पता कॉपी नहीं हुआ। कृपया ऊपर दिए पते को चुनें।'],
  name: ['Please enter your name.', 'कृपया अपना नाम लिखें।'],
  phone: ['Please enter a valid phone number.', 'कृपया सही फ़ोन नंबर लिखें।'],
  choose: ['Please choose whether you can join us.', 'कृपया बताइए कि आप आ पाएँगे या नहीं।'],
  countBad: ['Please enter between 1 and 99 guests.', 'कृपया 1 से 99 के बीच संख्या लिखें।'],
  sending: ['Sending…', 'भेजा जा रहा है…'],
  failed: ['Your reply was not sent. Please try again or message us directly.', 'उत्तर भेजा नहीं गया। कृपया फिर कोशिश करें या हमें संदेश भेजें।'],
  play: ['Play music', 'संगीत चलाएँ'], pause: ['Pause music', 'संगीत रोकें'],
};
const say = (k) => WORDS[k][+hi];
const line = (en, h) => `data-en="${en}" data-hi="${h}"`;

if (oneDay) { $('[data-day="14"]').remove(); $('[data-dress="sangeet"]').remove(); $('#days').hidden = true; $('#r-days').value = '15'; }
if (card === 'baraat') { $('[data-event="holi"]').remove(); $('[data-dress="holi"]').remove(); }
$('#pair').classList.toggle('groom-first', groom);
$('#hosts').innerHTML = groom
  ? `<p><strong ${line('With special invitation from', 'विशेष आमंत्रण')}></strong><span ${line('Puru Gupta', 'पुरु गुप्ता')}></span></p>
     <p><strong ${line('With warm regards', 'विनीत')}></strong><span ${line('Shri&nbsp;Bihari&nbsp;Lal, Shri&nbsp;Amar&nbsp;Chandra, Shri&nbsp;Dinesh&nbsp;Chandra and&nbsp;the&nbsp;entire&nbsp;family', 'श्री बिहारी लाल, श्री अमर चन्द्र, श्री दिनेश चन्द्र एवं समस्त गुप्ता परिवार')}></span></p>`
  : `<p><strong ${line('With special invitation from', 'विशेष आमंत्रण')}></strong><span ${line('Diana and Abhinav Deep Sinha', 'डीयाना एवं अभिनव दीप सिन्हा')}></span></p>
     <p><strong ${line('With warm regards', 'विनीत')}></strong><span class="family-greetings">
       <span ${line('Smt. Lata &amp; Sh. Bishwa Ranjan Sinha', 'श्रीमती लता एवं श्री बिश्व रंजन सिन्हा')}></span>
       <span ${line('Smt. Renu &amp; Sh. Prakash Kumar Sinha', 'श्रीमती रेणु एवं श्री प्रकाश कुमार सिन्हा')}></span>
       <span ${line('Smt. Rita &amp; Sh. Bijay Ranjan Sinha', 'श्रीमती रीता एवं श्री बिजय रंजन सिन्हा')}></span>
       <span ${line('Entire Sinha &amp; Verma Family', 'समस्त सिन्हा एवं वर्मा परिवार')}></span>
     </span></p>`;
$('#signoff').innerHTML = `<p ${line('With best compliments from', 'सादर शुभेच्छु')}></p><strong ${groom ? line('The Gupta Family', 'गुप्ता परिवार') : line('The Sinha &amp; Verma Families', 'सिन्हा एवं वर्मा परिवार')}></strong><p class="welcome" ${line(groom ? '' : 'Awaiting to welcome you', 'आपके स्वागत की प्रतीक्षा में')}></p>${groom ? '' : `<p ${line('(No gifts please)', '(कृपया उपहार न लाएँ)')}></p>`}`;

/* ---------- language ---------- */
function paint() {
  root.lang = hi ? 'hi' : 'en';
  $$('[data-en]').forEach((n) => { n.textContent = n.dataset[hi ? 'hi' : 'en']; });
  $$('[data-label-hi]').forEach((n) => { n.dataset.labelEn ??= n.getAttribute('aria-label'); n.setAttribute('aria-label', n.dataset[hi ? 'labelHi' : 'labelEn']); });
  const names = hi ? ['परिधि', 'प्रांजल'] : ['Paridhi', 'Pranjal']; if (groom) names.reverse();
  $$('.n1').forEach((n) => { n.textContent = names[0]; }); $$('.n2').forEach((n) => { n.textContent = names[1]; });
  $$('.join').forEach((n) => { n.textContent = hi ? 'संग' : '&'; });
  $$('[data-date]').forEach((n) => { n.textContent = say('date'); }); $('[data-days]').textContent = say('days');
  $('[data-num]').textContent = oneDay ? '15' : '14 – 15';
  const b = $('#lang'); b.textContent = hi ? 'English' : 'हिंदी'; b.lang = hi ? 'en' : 'hi'; b.setAttribute('aria-label', hi ? 'Read in English' : 'हिंदी में पढ़ें');
  document.title = `${names.join(hi ? ' संग ' : ' & ')} · ${hi ? 'विवाह निमंत्रण' : 'Wedding invitation'}`;
  $('#reply-status').textContent = $('#copy-status').textContent = '';
  paintMusic();
}
$('#lang').onclick = () => { hi = !hi; paint(); };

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
hi = location.hash === '#reply-hi';
const openingTarget = location.hash === '#venue' ? $('#venue')
  : location.hash === '#baraat-varmala' ? $('[data-event="baraat-varmala"]') : null;
function unlock() {
  body.classList.remove('locked');
  invite.inert = false;
  if (openingTarget) openingTarget.scrollIntoView({ block: openingTarget.id === 'venue' ? 'start' : 'center', behavior: 'instant' });
}
function openGate() {
  if (opened) return; opened = true;
  playSong(); note.hidden = false; roll();
  if (calm) { gate.classList.add('gone'); body.classList.add('opened'); unlock(); return; }
  gate.classList.add('open'); setTimeout(dust, 260);
  setTimeout(() => body.classList.add('opened'), 1500);
  setTimeout(unlock, 2700); setTimeout(() => { gate.classList.add('gone'); }, 3100);
}
const isReply = () => ['#reply', '#reply-hi'].includes(location.hash);
if (location.hash && !isReply()) history.replaceState(null, '', location.pathname + location.search);
history.scrollRestoration = 'manual'; scrollTo(0, 0);
body.classList.add('locked'); invite.inert = true;
$('#wax').onclick = openGate; $('#env').addEventListener('click', openGate);
if (!isReply()) $('#wax').focus({ preventScroll: true });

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
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { $('#post').classList.add('risen'); o.disconnect(); } }, { rootMargin: '0px 0px -30% 0px' }).observe($('#post'));

/* ---------- slow movement with the scroll ---------- */
const scene = $('#scene'), title = $('#title'), mono = $('#mono');
let ticking = false;
function onScroll() {
  ticking = false; const vh = innerHeight, y = scrollY, k = clamp(y / vh, 0, 1.2);
  const seen = y < $('.hero').offsetHeight; if (seen !== heroSeen) { heroSeen = seen; roll(); }
  if (calm) return;
  if (seen) { scene.style.transform = `translateY(${-k * 5}%)`; title.style.transform = `translateY(${-k * 70}px)`; title.style.opacity = clamp(1 - k * 1.5, 0, 1); }
  const m = mono.parentElement.getBoundingClientRect(); if (m.top < vh && m.bottom > 0) { const p = clamp((vh * .95 - m.top) / (vh * .62), 0, 1), e = 1 - (1 - p) ** 2; mono.style.transform = `scale(${.45 + .55 * e})`; mono.style.opacity = .1 + .9 * e; }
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
const first = card === 'both' ? '2027-02-14T12:00:00+05:30' : card === '15feb' ? '2027-02-15T10:00:00+05:30' : groom ? '2027-02-15T17:00:00+05:30' : '2027-02-15T19:00:00+05:30';
function tick() {
  const s = Math.max(0, Math.floor((new Date(first) - Date.now()) / 1000));
  for (const [id, v] of [['d', s / 86400 | 0], ['h', (s % 86400) / 3600 | 0], ['m', (s % 3600) / 60 | 0], ['s', s % 60]]) {
    const n = $('#cd-' + id); if (n.textContent === String(v)) continue; n.textContent = v; n.classList.remove('tk'); void n.offsetWidth; n.classList.add('tk');
  }
}
{ const z = (d) => new Date(d).toISOString().replace(/[-:]|\.\d+/g, '');
  $('#addcal').href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: `${groom ? 'Pranjal & Paridhi' : 'Paridhi & Pranjal'}: the wedding`, dates: `${z(first)}/${z('2027-02-15T23:59:00+05:30')}`, location: 'Royal Pepper Hotels & Resorts, 87 Milestone, Jaipur–Delhi Expressway, Kathuwas, Haryana' }); }

/* ---------- venue ---------- */
$('#copy').onclick = async () => { let ok = true; try { await navigator.clipboard.writeText('Royal Pepper Hotels & Resorts, 87 Milestone, Jaipur–Delhi Expressway, Kathuwas, near Rewari, Haryana'); } catch { ok = false; } $('#copy-status').textContent = say(ok ? 'copied' : 'notCopied'); };

/* ---------- dress rack ---------- */
const rack = $('#rack'), looks = $$('.look'), nav = $('#rack-nav'), dots = $('.dots');
looks.forEach((l, i) => { dots.append(document.createElement('i'));
  if (!calm && l.dataset.dress !== 'holi') for (let k = 0; k < 7; k++) { const s = document.createElement('i'); s.className = 'spark'; s.style.cssText = `left:${rand(4, 92)}%;top:${rand(6, 84)}%;animation-delay:${rand(-2.4, 0)}s;scale:${rand(.5, 1.15)}`; $('.look-pic', l).append(s); } });
let at = 0; if (looks.length < 2) nav.hidden = true;
function hang() {
  const mid = rack.scrollLeft + rack.clientWidth / 2; let best = 1e9;
  looks.forEach((l, i) => { const o = (l.offsetLeft + l.offsetWidth / 2 - mid) / l.offsetWidth; if (Math.abs(o) < best) { best = Math.abs(o); at = i; }
    if (!calm) l.style.transform = `translateX(${clamp(o, -1, 1) * -4}%) rotateY(${clamp(o, -1, 1) * -24}deg) scale(${1 - Math.min(1, Math.abs(o)) * .1})`; });
  [...dots.children].forEach((d, i) => d.classList.toggle('on', i === at)); $$('button', nav).forEach((b) => { b.disabled = b.dataset.go < 0 ? at === 0 : at === looks.length - 1; });
}
const goLook = (i) => { const l = looks[clamp(i, 0, looks.length - 1)]; rack.scrollTo({ left: l.offsetLeft + l.offsetWidth / 2 - rack.clientWidth / 2, behavior: calm ? 'auto' : 'smooth' }); };
rack.addEventListener('scroll', () => requestAnimationFrame(hang), { passive: true }); addEventListener('resize', hang); hang();
nav.onclick = (e) => { const b = e.target.closest('button'); if (b) goLook(at + +b.dataset.go); };
rack.onkeydown = (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); goLook(at + (e.key === 'ArrowRight' ? 1 : -1)); } };

/* ---------- photo stack ---------- */
const stack = $('#stack'); let order = $$('figure', stack), busy = false;
function lay() { order.forEach((f, i) => { f.style.zIndex = 9 - i; f.style.transform = ['rotate(-2deg)', 'translate(12px,9px) rotate(4deg)', 'translate(-13px,14px) rotate(-6deg)'][i]; f.setAttribute('aria-hidden', i > 0); }); }
function nextPhoto(dir = 1) {
  if (busy) return; busy = true; const f = order[0]; f.style.transform = `translate(${dir * 118}%,-14px) rotate(${dir * 15}deg)`;
  setTimeout(() => { order.push(order.shift()); lay(); setTimeout(() => { busy = false; }, calm ? 0 : 400); }, calm ? 0 : 330);
}
lay(); $('#next-photo').onclick = () => nextPhoto(1);
let grab = null;
stack.addEventListener('pointerdown', (e) => { if (!busy && !e.button) grab = { x: e.clientX, f: order[0], dx: 0 }; });
addEventListener('pointermove', (e) => { if (!grab) return; grab.dx = e.clientX - grab.x; if (Math.abs(grab.dx) > 6) { grab.f.classList.add('drag'); grab.f.style.transform = `translate(${grab.dx}px,${-Math.abs(grab.dx) * .05}px) rotate(${grab.dx * .05 - 2}deg)`; } });
const letGo = () => { if (!grab) return; const { f, dx } = grab; grab = null; f.classList.remove('drag'); if (Math.abs(dx) > 60) nextPhoto(Math.sign(dx)); else lay(); };
addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo);

/* ---------- the reply ----------
   The same reply service, and the same fields, as the invitations in next/. On this computer nothing is sent. */
const RSVP = 'https://1bf7lx4i1b.execute-api.us-west-2.amazonaws.com/prod/wedding/reply';
const local = ['localhost', '127.0.0.1', '[::1]', ''].includes(location.hostname);
const form = $('#letter'), f = form.elements, more = $('#more'), post = $('#post'), status = $('#reply-status');
const coming = () => f.attendance.value === 'yes';
function sync() { more.hidden = more.disabled = !coming(); const n = f.count.valueAsNumber; $$('[data-step]').forEach((b) => { b.disabled = b.dataset.step < 0 ? n <= 1 : n >= 99; }); }
form.addEventListener('input', () => { status.textContent = ''; sync(); });
$$('[data-step]').forEach((b) => { b.onclick = () => { f.count.value = clamp((f.count.valueAsNumber || 1) + +b.dataset.step, 1, 99); sync(); }; });
addEventListener('pageshow', sync); sync();
form.onsubmit = async (e) => {
  e.preventDefault(); const name = f.name.value.trim(), phone = f.phone.value.trim(), n = f.count.valueAsNumber;
  const validPhone = /^[0-9+(). -]{1,25}$/.test(phone) && /[0-9]/.test(phone);
  const bad = !name ? ['name', f.name] : !validPhone ? ['phone', f.phone] : !f.attendance.value ? ['choose', f.attendance[0]] : coming() && !(Number.isInteger(n) && n >= 1 && n <= 99) ? ['countBad', f.count] : null;
  if (bad) { status.textContent = say(bad[0]); bad[1].focus(); return; }
  const reply = { name, card, order: groom ? 'pranjal' : 'paridhi', answer: coming() ? (oneDay ? '15' : f.answer.value) : 'no', headcount: coming() ? n : 0, phone, ...(coming() ? { arrivalDate: f.arrivalDate.value, arrivalTime: f.arrivalTime.value } : {}) };
  const send = $('button[type=submit]', form); send.disabled = true; status.textContent = say('sending');
  try {
    if (local) { window.lastReply = reply; if (q.has('fail')) throw Error('test'); } else {
      const r = await fetch(RSVP, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(reply) }); if (!r.ok) throw Error(r.status);
    }
    status.textContent = ''; seal();
  } catch { status.textContent = say('failed'); } finally { send.disabled = false; }
};
function seal() {
  // The letter slides back in, the flap closes and the wax is pressed on.
  form.style.height = form.offsetHeight + 'px'; void form.offsetHeight; form.inert = true; post.classList.add('sentoff'); form.style.height = '84px';
  if (!calm) post.scrollIntoView({ behavior: 'smooth', block: 'center' });
  setTimeout(() => { $('#sent').hidden = false; $('#sent').focus({ preventScroll: true }); post.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); }, calm ? 0 : 2350);
}
$('#again').onclick = () => { form.reset(); if (oneDay) f.answer.value = '15'; sync(); form.inert = false; form.style.height = ''; post.classList.remove('sentoff'); $('#sent').hidden = true; f.name.focus(); };

paint();

// An RSVP link goes straight to the letter, without pressing the seal or starting music.
function showReply() {
  if (!isReply()) return;
  if (location.hash === '#reply-hi' && !hi) { hi = true; paint(); }
  if (!opened) {
    opened = true;
    gate.classList.add('gone');
    body.classList.add('opened');
    body.classList.remove('locked');
    invite.inert = false;
    note.hidden = false;
  }
  const section = $('#reply');
  post.classList.add('risen');
  $$('.rv', section).forEach(el => el.classList.add('in'));
  const align = () => section.scrollIntoView({behavior:'instant'});
  align();
  // Web fonts and the reception illustration can change the height above the form.
  // Stop correcting immediately when the guest interacts.
  const pending = new AbortController();
  const stop = () => pending.abort();
  for (const type of ['pointerdown','touchstart','wheel','keydown','hashchange'])
    addEventListener(type, stop, {once:true, passive:true, signal:pending.signal});
  const ready = [document.fonts.ready];
  const ensemble = $('.ensemble');
  if (ensemble) ready.push(ensemble.decode());
  Promise.allSettled(ready).then(() => requestAnimationFrame(() => {
    if (!pending.signal.aborted && isReply()) align();
    stop();
  }));
}
addEventListener('hashchange', showReply);
showReply();
})();
