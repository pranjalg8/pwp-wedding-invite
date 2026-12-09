// The seal-v4 page (v3 with RSVP as its own screen): ../app.js without the map, countdown, descriptions and gallery. The RSVP sends the same answers.
(function () {
  const C = window.INVITE;
  const $ = (s, el = document) => el.querySelector(s);
  const el = (tag, attrs = {}, html = '') => {
    const n = document.createElement(tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (html) n.innerHTML = html;
    return n;
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  // ---- maps
  const q = (v) => encodeURIComponent(v.query);
  const mapsUrl = (v) => v.maps || `https://www.google.com/maps/search/?api=1&query=${q(v)}`;
  const main = C.venues.main;
  $('#map-main').href = mapsUrl(main);
  // ---- nav shadow
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('is-stuck', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // ---- motion: each part of a section rises in once as it scrolls into view. Without the script (or with reduced
  // motion asked for) nothing is ever hidden.
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io =
    !calm && 'IntersectionObserver' in window
      ? new IntersectionObserver(
          (entries) =>
            entries.forEach((e) => {
              if (!e.isIntersecting) return;
              e.target.classList.add('in');
              io.unobserve(e.target);
            }),
          { rootMargin: '0px 0px -8% 0px' },
        )
      : null;
  const watch = (nodes) => {
    if (!io) return;
    nodes.forEach((n) => io.observe(n));
  };
  if (io) {
    document.documentElement.classList.add('js-motion');
    // Stagger the parts of each section: heading, then text, then the rest.
    document.querySelectorAll('section').forEach((s) =>
      s.querySelectorAll('[data-rise]').forEach((n, i) => n.style.setProperty('--i', String(Math.min(i, 4)))),
    );
    watch(document.querySelectorAll('[data-rise]'));
  }

  // ---- calendar files (all-day events, since times are not fixed yet)
  const ymd = (d) => d.replace(/-/g, '');
  const nextDay = (d) => {
    const x = new Date(d + 'T00:00:00Z');
    x.setUTCDate(x.getUTCDate() + 1);
    return x.toISOString().slice(0, 10).replace(/-/g, '');
  };
  // A timed event once the planner shows the time (India time, written as UTC), otherwise an all-day event.
  const utc = (date, hhmm, addDays = 0) => {
    const x = new Date(`${date}T${hhmm}:00+05:30`);
    x.setUTCDate(x.getUTCDate() + addDays);
    return x.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  };
  const when = (e) => {
    if (!e.start) return [`DTSTART;VALUE=DATE:${ymd(e.date)}`, `DTEND;VALUE=DATE:${nextDay(e.date)}`];
    const endAt = e.end || `${String(Math.min(23, +e.start.slice(0, 2) + 2)).padStart(2, '0')}${e.start.slice(2)}`;
    return [`DTSTART:${utc(e.date, e.start)}`, `DTEND:${utc(e.date, endAt, endAt <= e.start ? 1 : 0)}`];
  };
  const ics = (events) => {
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pranjal and Paridhi//Wedding//EN', 'CALSCALE:GREGORIAN'];
    events.forEach((e, i) => {
      lines.push(
        'BEGIN:VEVENT',
        `UID:pp-wedding-${e.key}-${i}@invite`,
        `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
        ...when(e),
        `SUMMARY:${e.name} (Pranjal & Paridhi)`.replace(/([,;])/g, '\\$1'),
        `LOCATION:${venueOf(e).name}`.replace(/([,;])/g, '\\$1'),
        `DESCRIPTION:${e.time || e.part}.${e.start ? '' : ' Timing to be confirmed.'}`.replace(/([,;])/g, '\\$1'),
        'END:VEVENT',
      );
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  };
  const download = (name, text) => {
    const a = el('a', { href: URL.createObjectURL(new Blob([text], { type: 'text/calendar' })), download: name });
    document.body.appendChild(a);
    a.click();
    a.remove();
  };
  // With a personal link, the page shows only what that household is invited to. 'wedding' is 15 Feb from the Baraat.
  let kind = null;
  const shownFns = (day) => (kind === 'wedding' && day.date === '2027-02-15' ? day.functions.filter((f) => f.key === 'shaadi') : day.functions);
  const dayEvents = (day) => shownFns(day).map((f) => ({ ...f, date: day.date }));
  // A function's venue is a key into config.js (the built-in copy) or a venue object from the planner.
  const venueOf = (f) => (typeof f.venue === 'string' ? C.venues[f.venue] : f.venue) || C.venues.main;

  // ---- programme: every day the household is invited to, laid out like the programme page of the card
  const programme = $('#programme');
  // "11:00 am" alone means it starts then; "11:00 am to 1:00 pm" is a range.
  const timeLabel = (f) => (f.time ? (/ to /.test(f.time) ? f.time : `From ${f.time}`) : f.part);
  const dayParts = (date) => {
    const d = new Date(date + 'T12:00:00+05:30');
    return {
      num: d.getUTCDate(),
      weekday: d.toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'Asia/Kolkata' }),
      month: d.toLocaleDateString('en-GB', { month: 'short', timeZone: 'Asia/Kolkata' }),
    };
  };
  const renderProgramme = () => {
    programme.innerHTML = '';
    // A one-day card shows 15 Feb, plus any extra day the household is invited to (13 Feb at Shri Kanth).
    const days = kind === 'day2' || kind === 'wedding' ? C.days.filter((d) => d.date === '2027-02-15' || d.extra) : C.days;
    days.forEach((day, i) => {
      const p = dayParts(day.date);
      const fns = dayEvents(day);
      const places = [...new Set(fns.map((f) => venueOf(f).name))];
      const art = el('article', { class: 'pday', 'data-day': day.date, 'data-rise': '', style: `--i:${i}` });
      art.innerHTML = `<div class="pdate"><div class="roundel" aria-hidden="true"><b>${p.num}</b><small>${esc(p.month)}</small></div>
          <div><h3>${esc(p.weekday)}</h3><p class="pwhere">${places.some((n) => n !== C.venues.main.name && n !== 'Royal Pepper') ? places.map(esc).join(', ') : `${p.num} February 2027`}</p></div></div>
        <div><ol class="pfns">${fns
          .map(
            (f) => `<li class="pfn"><div class="ptime">${esc(timeLabel(f))}</div><h4>${esc(f.name)}</h4></li>`,
          )
          .join('')}</ol>
        <div class="prow"><button class="link" type="button">Add to calendar</button></div></div>`;
      $('button', art).addEventListener('click', () => download(`wedding-${day.date}.ics`, ics(fns)));
      programme.appendChild(art);
    });
    watch(programme.querySelectorAll('[data-rise]'));
  };
  renderProgramme();

  // The schedule lives in the planner. config.js keeps a copy, shown first and kept if the planner cannot be reached.
  if (C.scheduleEndpoint) {
    fetch(C.scheduleEndpoint)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j) => {
        let changed = false;
        for (const d of j.days || []) {
          const day = C.days.find((x) => x.date === d.date);
          if (day && Array.isArray(d.functions) && d.functions.length) {
            day.functions = d.functions;
            changed = true;
          }
        }
        if (changed) renderProgramme();
      })
      .catch(() => {});
  }

  // ---- stay: one line, and hotels only where we know which apply. The 13 Feb households (family) see Shri Kanth;
  // nobody else does, and nobody does without a personal link.
  const ROOM_ARRANGED = "Your room is arranged; we'll confirm it after your RSVP.";
  const ROOM_ASK = "Need a room? Tell us in the RSVP and we'll confirm it.";
  const showStay = (family, askRoom) => {
    $('#stay-line').textContent = askRoom ? ROOM_ASK : ROOM_ARRANGED;
    $('#venue-sk').hidden = !family;
    if (!family) return;
    const sk = C.venues.shrikanth;
    $('#venue-sk').innerHTML = `<h3 translate="no">${esc(sk.name)}</h3><p class="address">NH-48, Shalahwas, near Rewari, Haryana</p>
      <p class="sk-when">Family functions, 13 February</p>
      <a class="btn btn-solid" target="_blank" rel="noopener" href="${mapsUrl(sk)}">Open in Maps</a>`;
    $('#stay-grid').innerHTML = [C.venues.main, sk]
      .map((v) => `<li><span translate="no">${esc(v.name)}</span><a class="link" target="_blank" rel="noopener" aria-label="Map of ${esc(v.name)}" href="${mapsUrl(v)}">Map</a></li>`)
      .join('');
  };

  // ---- themes (a 15 Feb invite skips the Sangeet; wedding only skips the Haldi too)
  const renderThemes = () =>
    ($('#themes').innerHTML = C.themes
      .filter((t) => !((kind === 'day2' || kind === 'wedding') && t.name === 'Sangeet') && !(kind === 'wedding' && t.name === 'Haldi'))
      .map(
      (t, i) => `<article class="theme" data-rise style="--i:${i}"><div class="swatches" aria-hidden="true">${t.colours.map((c) => `<i style="background:${c}"></i>`).join('')}</div>
      <div><h3>${esc(t.name)}</h3><p>${esc(t.mood)}</p></div></article>`,
    )
    .join(''));
  renderThemes();
  watch(document.querySelectorAll('#themes [data-rise]'));

  // Narrow the schedule, themes and form to this household's card.
  const personalise = (k) => {
    kind = k;
    const oneDay = k === 'day2' || k === 'wedding';
    renderProgramme();
    renderThemes();
    watch(document.querySelectorAll('#themes [data-rise]'));
    $('#legend-15').textContent = k === 'wedding' ? 'Baraat, Varmala and Mandap, from 5 pm' : 'Haldi, Baraat, Varmala and Mandap';
    // Wedding-only guests are local and drive back: no rooms or stay options are offered to them.
    if (k === 'wedding') {
      $('section#stay').hidden = true;
      $('#nav-stay').hidden = true;
    }
    if (oneDay) {
      $('#hero-date').textContent = 'Monday, 15 February 2027';
      $('#foot-date').textContent = '15 February 2027';
    }
  };

  // ---- rsvp
  const form = $('#rsvp-form');
  const msg = $('#rsvp-msg');
  // The household's code comes from its personal link (?code=). It is also kept in a cookie for this site only, so the
  // page still knows the household when opened later without the link; a new link replaces it. Guests never see it.
  const COOKIE = 'pwp_code';
  // Name codes now end in 5 digits (up to 9 letters + 5 digits = 14); older 6 to 12 character codes still match.
  const VALID = /^[A-Z2-9]{6,14}$/;
  const cookiePath = location.pathname.replace(/[^/]*$/, '') || '/';
  const readCode = () => {
    try {
      const m = document.cookie.match(new RegExp('(?:^|; )' + COOKIE + '=([^;]*)'));
      return m ? decodeURIComponent(m[1]) : '';
    } catch {
      return '';
    }
  };
  const keepCode = (c) => {
    try {
      document.cookie = `${COOKIE}=${encodeURIComponent(c)}; Max-Age=31536000; Path=${cookiePath}; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
    } catch {
      /* cookies blocked: the link still works this visit */
    }
  };
  const params = new URLSearchParams(location.search);
  const fromLink = (params.get('code') || params.get('c') || '').trim().toUpperCase();
  if (VALID.test(fromLink)) keepCode(fromLink);
  const saved = readCode().toUpperCase();
  const code = VALID.test(fromLink) ? fromLink : VALID.test(saved) ? saved : '';
  $('#code').value = code;
  // Pranjal's friends get a plain room question instead of the arriving / leaving pickers (the planner says which).
  let askRoom = false;
  let roomNights = ['2027-02-14', '2027-02-15'];
  const dayFields = () => [...form.querySelectorAll('.day[data-day]')];
  const answerOf = (d) => (d.querySelector('input[type=radio]:checked') || {}).value;
  const isComing = (d) => !d.hidden && (answerOf(d) === 'yes' || answerOf(d) === 'maybe');
  // Extras come only after a yes (or a "not sure yet"): the head count under that day, then the travel plans. A guest
  // who declines sees only the cards, their name and Send.
  const sync = () => {
    dayFields().forEach((d) => { d.querySelector('.count').hidden = !isComing(d); });
    const coming = dayFields().filter(isComing);
    $('#travel').hidden = coming.length === 0;
    if (!askRoom) return;
    const room = $('#room');
    room.hidden = coming.length === 0;
    const need = (form.querySelector('input[name=room]:checked') || {}).value;
    $('#nights').hidden = need !== 'yes';
    const days = coming.map((d) => d.dataset.day).filter((d) => roomNights.includes(d));
    room.hidden = room.hidden || days.length === 0;
    const ticks = [...form.querySelectorAll('.tick[data-night]')];
    ticks.forEach((t) => {
      t.hidden = !days.includes(t.dataset.night);
      if (t.hidden) t.querySelector('input').checked = false;
    });
    // One possible night: saying yes means that night.
    const open = ticks.filter((t) => !t.hidden);
    if (open.length === 1 && need === 'yes') open[0].querySelector('input').checked = true;
    const alone = coming.length > 0 && coming.every((d) => +d.querySelector('input[type=number]').value === 1);
    $('#share-wrap').hidden = !alone;
  };
  form.addEventListener('change', sync);
  form.addEventListener('input', sync);
  form.addEventListener('click', (e) => {
    const b = e.target.closest('[data-step]');
    if (!b) return;
    const n = b.parentElement.querySelector('input');
    n.value = String(Math.min(+n.max || 20, Math.max(1, (+n.value || 1) + Number(b.dataset.step))));
    n.dispatchEvent(new Event('input', { bubbles: true }));
  });

  // ---- RSVP as its own screen: while the address ends in #rsvp only that section shows, with a line of date and
  // place above it. "Back to the invite" and Done go to the top of the page.
  const screen = () => {
    const on = location.hash === '#rsvp';
    const was = document.documentElement.classList.contains('rsvp-mode');
    document.documentElement.classList.toggle('rsvp-mode', on);
    if (on && !was) {
      window.scrollTo(0, 0);
      $('#rsvp-title').focus({ preventScroll: true });
    }
  };
  window.addEventListener('hashchange', screen);
  screen();

  // ---- their answer, day by day: after sending, and when the same link is opened again. The planner sends the last
  // saved reply with the lookup (saved); until it does, this device remembers the last one it sent.
  const STORE = 'pwp_rsvp_v4:';
  const remember = (c, a) => { try { localStorage.setItem(STORE + c, JSON.stringify(a)); } catch { /* private mode */ } };
  const recall = (c) => { try { return JSON.parse(localStorage.getItem(STORE + c) || 'null'); } catch { return null; } };
  const WORDS = { yes: 'Joyfully coming', no: "With love, can't make it", maybe: 'Not sure yet' };
  const short = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  const showDone = (a, fresh) => {
    const ul = $('#done-days');
    ul.textContent = '';
    const line = (head, rest) => {
      const li = el('li');
      li.appendChild(el('b')).textContent = head;
      li.appendChild(el('span')).textContent = rest;
      ul.appendChild(li);
    };
    for (const d of dayFields()) {
      const x = a.days && a.days[d.dataset.day];
      if (d.hidden || !x) continue;
      const day = d.querySelector('legend').firstChild.textContent.trim();
      line(day, WORDS[x.answer] + (x.answer !== 'no' && x.people ? ` · ${x.people} ${x.people === 1 ? 'person' : 'people'}` : ''));
    }
    if (a.room && a.room.need) line('Room', a.room.need === 'yes' ? (a.room.nights || []).map((n) => 'Night of ' + short(n)).join(', ') || 'Yes' : 'No room needed');
    if (a.arrive_on && a.leave_on) line('Travel', `Arriving ${short(a.arrive_on)}, leaving ${short(a.leave_on)}`);
    if (a.note) line('Note', a.note);
    $('#done-title').textContent = fresh ? (a.name ? `Thank you, ${a.name.split(' ')[0]}!` : 'Thank you!') : 'Your reply';
    $('#done-sub').textContent = fresh ? 'Your reply is with us.' : 'This is what you sent us. You can change it any time.';
    form.hidden = true;
    $('#rsvp-done').hidden = false;
    if (fresh) $('#done-title').focus({ preventScroll: true });
  };
  // Puts a saved answer back into the form, for "Change my answer".
  const fill = (a) => {
    if (a.name) form.name.value = a.name;
    for (const d of dayFields()) {
      const x = a.days && a.days[d.dataset.day];
      if (!x) continue;
      const r = d.querySelector(`input[type=radio][value="${x.answer}"]`);
      if (r) r.checked = true;
      if (x.answer !== 'no' && x.people) d.querySelector('input[type=number]').value = String(x.people);
    }
    if (a.room && a.room.need) {
      const r = form.querySelector(`input[name=room][value="${a.room.need}"]`);
      if (r) r.checked = true;
      form.querySelectorAll('input[name=night]').forEach((n) => { n.checked = (a.room.nights || []).includes(n.value); });
      form.share.checked = !!a.room.share;
    }
    if (a.arrive_on) form.arrive_on.value = a.arrive_on;
    if (a.leave_on) form.leave_on.value = a.leave_on;
    if (a.note) form.note.value = a.note;
    if (a.arrive_on || a.note) $('#travel').open = true;
    sync();
  };
  $('#done-change').addEventListener('click', () => {
    $('#rsvp-done').hidden = true;
    form.hidden = false;
    say('', '');
    const first = dayFields().find((d) => !d.hidden);
    (first ? first.querySelector('input:checked, input[type=radio]') : form.name).focus();
  });

  const say = (text, kind) => {
    msg.textContent = text;
    msg.className = 'form-msg ' + (kind || '');
  };
  // Problems show next to the question they belong to, and the first one gets the focus.
  let errN = 0;
  const clearErrs = () => {
    form.querySelectorAll('.field-err').forEach((n) => n.remove());
    form.querySelectorAll('[aria-invalid]').forEach((n) => {
      n.removeAttribute('aria-invalid');
      n.removeAttribute('aria-describedby');
    });
  };
  const fail = (host, input, text) => {
    const p = el('p', { class: 'field-err', id: `err-${++errN}` });
    p.textContent = text;
    host.appendChild(p);
    if (input) {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', p.id);
      input.focus({ preventScroll: true });
    }
    host.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    say('', '');
  };
  form.addEventListener('change', (e) => {
    if (e.target.getAttribute('aria-invalid')) clearErrs();
  });

  if (!C.rsvpEndpoint) say('RSVP opens soon. We will send your personal link when it does.', '');

  const NOT_FOUND = 'We could not open RSVP for this link. Please ask a family member to send your personal link again.';

  // With a personal link, ask the planner which days this household is invited to and how many it can bring, and
  // show only those days. Replies may still be closed; then the form says so.
  // The couple's photos: not on family links (13 Feb households). With a code they wait for the planner's answer, so a
  // family page neither shows nor downloads them; if the answer does not come, they stay off.
  // The main photo goes first; the story prints and the courtyard photo follow as soon as it is in (or after 2 s at
  // most); then seal.js starts the moments, at low priority, so they never hold up the photos above them.
  const setSrc = (n) => {
    if (n.dataset.srcset) n.srcset = n.dataset.srcset;
    if (n.dataset.src) n.src = n.dataset.src;
    n.removeAttribute('data-src');
    n.removeAttribute('data-srcset');
  };
  let photosOn = false;
  const showPhotos = () => {
    if (photosOn) return;
    photosOn = true;
    document.documentElement.classList.add('photos');
    const first = $('.us-main');
    setSrc(first);
    let restDone = false;
    const rest = () => {
      if (restDone) return;
      restDone = true;
      document.querySelectorAll('.couple [data-src], .couple [data-srcset]').forEach((n) => n.closest('.moments') || setSrc(n));
      document.dispatchEvent(new Event('pwp:photos')); // seal.js starts the moments now
    };
    if (first.complete) rest();
    else {
      first.addEventListener('load', rest, { once: true });
      first.addEventListener('error', rest, { once: true });
      setTimeout(rest, 2000);
    }
  };
  if (!code) showPhotos();

  const lookup = async (c) => {
    if (!C.rsvpEndpoint || !c) return;
    try {
      const ask = () => fetch(C.rsvpEndpoint + '?code=' + encodeURIComponent(c.toUpperCase()));
      // The head started this request already when the page opened with the same code.
      const early = window.PWP_LOOKUP;
      window.PWP_LOOKUP = null;
      const r = early && early.code === c.toUpperCase() ? await early.res.catch(ask) : await ask();
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return say(j.error || 'We could not check your link just now.', 'err');
      if (!j.open) return say(NOT_FOUND, 'err');
      if (!j.days.length) return say('We could not find your invitation days. Please tell a family member.', 'err');
      // Start from the whole household, so nobody is left out by accident. They can lower the number.
      askRoom = !!j.room;
      // 13 Feb belongs to the family. The planner gives it to no friend; this keeps it off their links regardless.
      const invited = askRoom ? j.days.filter((d) => d !== '2027-02-13') : j.days;
      const family = invited.includes('2027-02-13');
      const fmt = (d) => Number(d.slice(8));
      const shown = invited.filter((d) => /^2027-02-1[345]$/.test(d)).sort();
      if (shown.length) $('#rsvp-dates').textContent = (shown.length > 1 ? `${fmt(shown[0])} – ` : '') + `${fmt(shown[shown.length - 1])} February 2027`;
      showStay(family, askRoom);
      if (!family) showPhotos();
      if (Array.isArray(j.nights)) roomNights = j.nights;
      // Days off the printed cards (13 Feb at Shri Kanth) come only to households invited to them, with their functions.
      let added = false;
      for (const d of Array.isArray(j.extra) ? j.extra : []) {
        if (!d || !invited.includes(d.date) || !Array.isArray(d.functions) || !d.functions.length || C.days.some((x) => x.date === d.date)) continue;
        C.days.push({ date: d.date, functions: d.functions, extra: true });
        const legend = $('#legend-' + Number(d.date.slice(8)));
        if (legend) legend.textContent = d.functions.map((f) => f.name).join(', ');
        added = true;
      }
      C.days.sort((a, b) => a.date.localeCompare(b.date));
      if (j.kind) personalise(j.kind);
      else if (added) renderProgramme();
      // Wedding-only guests drive back the same night, so they never see the arriving / leaving pickers.
      $('#stay-dates').hidden = askRoom || j.kind === 'wedding';
      // With no dates to give, the folded part holds only the note.
      if ($('#stay-dates').hidden) $('#travel-title').textContent = 'A note for us';
      $('#room').hidden = true;
      dayFields().forEach((d) => {
        // A day off the cards is asked only when its functions came with it.
        d.hidden = !invited.includes(d.dataset.day) || !C.days.some((x) => x.date === d.dataset.day);
        const n = d.querySelector('input[type=number]');
        n.max = String(j.max);
        n.value = String(j.max);
      });
      sync();
      say('', '');
      const saved = j.saved || recall(c.toUpperCase());
      if (saved && saved.days) {
        fill(saved);
        showDone(saved, false);
      }
    } catch {
      say('We could not check your link just now. You can still send the form.', '');
    }
  };
  if (code) lookup(code);
  else if (C.rsvpEndpoint) {
    say('Please open the personal link we sent you to reply. It already knows who you are.', '');
    $('#rsvp-submit').disabled = true;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!C.rsvpEndpoint) return say('RSVP is not open yet. Please check back when we send your personal link.', 'err');
    if (!form.code.value.trim()) return say('Please open the personal link we sent you to reply.', 'err');
    clearErrs();
    const days = {};
    for (const d of dayFields()) {
      if (d.hidden) continue;
      const v = (d.querySelector('input[type=radio]:checked') || {}).value;
      if (!v) return fail(d, d.querySelector('input[type=radio]'), 'Please choose an answer for this day.');
      const n = d.querySelector('input[type=number]');
      const people = v === 'no' ? 0 : +n.value || 0;
      if (v !== 'no' && people < 1) return fail(d, n, 'Please tell us how many people are coming.');
      days[d.dataset.day] = { answer: v, people };
    }
    let room;
    if (askRoom && !$('#room').hidden) {
      const need = (form.querySelector('input[name=room]:checked') || {}).value;
      if (!need) return fail($('#room'), form.querySelector('input[name=room]'), 'Please tell us if you need a room.');
      const nights = [...form.querySelectorAll('.tick[data-night]:not([hidden]) input:checked')].map((i) => i.value);
      if (need === 'yes' && !nights.length) return fail($('#nights'), form.querySelector('.tick[data-night]:not([hidden]) input'), 'Please pick the nights you need a room.');
      room = { need, nights: need === 'yes' ? nights : [], share: need === 'yes' && !$('#share-wrap').hidden && form.share.checked };
    }
    if (!form.name.value.trim()) return fail($('#name-row'), form.name, 'Please tell us your name.');
    const arrive = askRoom ? '' : form.arrive_on.value, leave = askRoom ? '' : form.leave_on.value;
    if ((arrive && !leave) || (!arrive && leave)) { $('#travel').open = true; return fail($('#stay-dates'), arrive ? form.leave_on : form.arrive_on, 'Please pick both the arriving and the leaving day, or neither.'); }
    if (arrive && leave && leave <= arrive) { $('#travel').open = true; return fail($('#stay-dates'), form.leave_on, 'The leaving day has to be after the arriving day.'); }
    const body = {
      code: form.code.value.trim().toUpperCase(),
      name: form.name.value.trim(),
      days,
      arrive_on: arrive || null,
      leave_on: leave || null,
      room,
      travel: '',
      note: form.note.value.trim(),
      website: form.website.value,
    };
    const btn = $('#rsvp-submit');
    btn.disabled = true;
    say('Sending…', '');
    try {
      const r = await fetch(C.rsvpEndpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return say(j.error || 'Something went wrong. Please try again, or tell a family member.', 'err');
      if (j.open === false) return say(NOT_FOUND, 'err');
      const sent = { name: body.name, days: body.days, arrive_on: body.arrive_on, leave_on: body.leave_on, room: body.room || null, note: body.note, at: new Date().toISOString() };
      remember(body.code, sent);
      say('', '');
      showDone(sent, true);
    } catch {
      say('We could not send your RSVP. Please check your connection and try again, or tell a family member.', 'err');
    } finally {
      btn.disabled = false;
    }
  });
})();
