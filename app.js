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
  const dirUrl = (v) => `https://www.google.com/maps/dir/?api=1&destination=${q(v)}${v.place ? `&destination_place_id=${v.place}` : ''}`;
  const embedUrl = (v) => v.embed || `https://www.google.com/maps?q=${q(v)}&output=embed`;

  const main = C.venues.main;
  $('#map-main').href = mapsUrl(main);
  $('#dir-main').href = dirUrl(main);
  $('#map-frame').src = embedUrl(main);

  // ---- countdown
  let start = new Date(C.start).getTime();
  const tick = () => {
    const ms = Math.max(0, start - Date.now());
    $('#cd-d').textContent = Math.floor(ms / 864e5);
    $('#cd-h').textContent = Math.floor((ms % 864e5) / 36e5);
    $('#cd-m').textContent = Math.floor((ms % 36e5) / 6e4);
  };
  tick();
  setInterval(tick, 30000);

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
        `DESCRIPTION:${e.time || e.part}. ${e.blurb}${e.start ? '' : ' Timing to be confirmed.'}`.replace(/([,;])/g, '\\$1'),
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
          <div><h3>${esc(p.weekday)}</h3><p class="pwhere">${p.num} February 2027</p></div></div>
        <div><ol class="pfns">${fns
          .map(
            (f) => `<li class="pfn"><div class="ptime">${esc(timeLabel(f))}</div><div><h4>${esc(f.name)}</h4>
              ${f.blurb ? `<p>${esc(f.blurb)}</p>` : ''}${f.dress ? `<p class="dress">Dress: ${esc(f.dress)}</p>` : ''}</div></li>`,
          )
          .join('')}</ol>
        <div class="prow">${places
          .map((n) => {
            const v = venueOf(fns.find((f) => venueOf(f).name === n));
            return `<a class="link" target="_blank" rel="noopener" href="${mapsUrl(v)}" translate="no">${esc(n)}</a>`;
          })
          .join('')}<button class="link" type="button">Add ${p.num} February to my calendar</button></div></div>`;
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
        if (changed) {
          renderProgramme();
          renderInvite();
        }
      })
      .catch(() => {});
  }

  // ---- stay
  $('#stay-grid').innerHTML = C.stay
    .map((s) => {
      const v = C.venues[s.key];
      return `<li class="stay" data-rise><h3 translate="no">${esc(s.name)}</h3><p class="tag">${esc(s.tag)}</p>
        <p>${esc(s.note)}</p>${s.lift ? '<div class="lift">Lift available</div>' : ''}
        <div class="prow"><a class="link" target="_blank" rel="noopener" href="${mapsUrl(v)}">Map</a><a class="link" target="_blank" rel="noopener" href="${dirUrl(v)}">Directions</a></div></li>`;
    })
    .join('');

  // ---- themes (a 15 Feb invite skips the Sangeet; wedding only skips the Haldi too)
  const renderThemes = () =>
    ($('#themes').innerHTML = C.themes
      .filter((t) => !((kind === 'day2' || kind === 'wedding') && t.name === 'Sangeet') && !(kind === 'wedding' && t.name === 'Haldi'))
      .map(
      (t, i) => `<article class="theme" data-rise style="--i:${i}"><div class="swatches" aria-hidden="true">${t.colours.map((c) => `<i style="background:${c}"></i>`).join('')}</div>
      <div><h3>${esc(t.name)}: ${esc(t.mood)}</h3><p class="when">${esc(t.when)}</p><p>${esc(t.text)}</p></div></article>`,
    )
    .join(''));
  renderThemes();
  watch(document.querySelectorAll('#stay-grid [data-rise], #themes [data-rise]'));

  // ---- the invitation's words, for the household's card (the two-day card until the link says otherwise)
  const renderInvite = () => {
    const w = (C.invitation || {})[kind || 'both'];
    if (!w) return;
    const day = C.days.find((d) => d.date === '2027-02-15');
    const shaadi = day && day.functions.find((f) => f.key === 'shaadi');
    const at = shaadi && shaadi.time && !/ to /.test(shaadi.time) ? `at ${shaadi.time}` : 'in the evening';
    $('#invite-text').textContent = w.text.replace('{time}', at);
    $('#invite-when').textContent = w.when;
  };
  renderInvite();

  // Narrow the schedule, themes and form to this household's card.
  const personalise = (k) => {
    kind = k;
    const oneDay = k === 'day2' || k === 'wedding';
    renderProgramme();
    renderThemes();
    renderInvite();
    watch(document.querySelectorAll('#themes [data-rise]'));
    if (k === 'day2') $('#stay-lead').textContent = 'We will arrange a room for the night of 15 February. Tell us in the RSVP if you need one.';
    $('#legend-15').textContent = k === 'wedding' ? 'Baraat, Varmala and Mandap, from 5:30 pm' : 'Haldi, Baraat, Varmala and Mandap';
    // Wedding-only guests are local and drive back: no rooms or stay options are offered to them.
    if (k === 'wedding') {
      $('section#stay').hidden = true;
      $('#nav-stay').hidden = true;
      document.querySelectorAll('.stay-fact').forEach((li) => (li.hidden = true));
    }
    if (oneDay) {
      $('#hero-date').textContent = 'Monday, 15 February 2027';
      $('#hero-intro').textContent = k === 'wedding' ? 'The wedding, from 5:30 pm, at' : 'The wedding day, at';
      $('#venue-when').innerHTML = k === 'wedding' ? '<span>Wedding</span> 15 February 2027, from 5:30 pm' : '<span>Wedding day</span> 15 February 2027';
      form.travel.placeholder = 'By car, on the afternoon of 15 Feb…';
      start = new Date('2027-02-15T00:00:00+05:30').getTime();
      tick();
    }
  };

  // ---- gallery (photos/manifest.json: { "photos": [{ "src": "photos/one.jpg", "alt": "…" }] })
  const gal = $('#gallery');
  // The section stays hidden until there are photos to show.
  fetch('photos/manifest.json')
    .then((r) => r.json())
    .then((m) => {
      if (!m.photos || !m.photos.length) return;
      // width and height reserve the space (4:5, as the frames are cropped) so the page does not jump as photos load.
      gal.innerHTML = m.photos
        .map((p) => `<figure><img loading="lazy" decoding="async" width="${+p.width || 800}" height="${+p.height || 1000}" src="${esc(p.src)}" alt="${esc(p.alt || 'Pranjal and Paridhi')}" /></figure>`)
        .join('');
      $('#photos').hidden = false;
      $('#nav-photos').hidden = false;
    })
    .catch(() => {});

  // ---- rsvp
  const form = $('#rsvp-form');
  const msg = $('#rsvp-msg');
  // The household's code comes from its personal link (?code=). It is also kept in a cookie for this site only, so the
  // page still knows the household when opened later without the link; a new link replaces it. Guests never see it.
  const COOKIE = 'pwp_code';
  const VALID = /^[A-Z2-9]{6,14}$/; // old codes are 6 to 12 characters, the harder new ones up to 14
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
  // ?card=both|day2|wedding previews a card for the family before links go out: the envelope, programme, stay and
  // dress for that card, with the reply form left closed. It shows nothing beyond what the public page shows.
  const preview = ['both', 'day2', 'wedding'].includes(params.get('card')) && !code ? params.get('card') : '';

  // ---- the envelope: a household opening its personal link first gets the card in an envelope, once per visit
  const opener = $('#opener');
  const seen = () => {
    try {
      return sessionStorage.getItem('pwp_opened') === '1';
    } catch {
      return false;
    }
  };
  if ((code && !seen()) || preview) {
    opener.hidden = false;
    document.documentElement.classList.add('is-sealed');
    const btn = $('#open-card');
    btn.focus({ preventScroll: true });
    let opened = false;
    const open = () => {
      if (opened) return;
      opened = true;
      try {
        sessionStorage.setItem('pwp_opened', '1');
      } catch {
        /* storage blocked: the envelope shows again next visit */
      }
      opener.classList.add('is-open');
      setTimeout(() => opener.classList.add('is-gone'), calm ? 0 : 1250);
      setTimeout(() => {
        opener.hidden = true;
        document.documentElement.classList.remove('is-sealed');
        document.documentElement.classList.add('is-revealed');
        $('.nav-mark').focus({ preventScroll: true });
      }, calm ? 250 : 1900);
    };
    btn.addEventListener('click', open);
    opener.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') open();
      if (e.key === 'Tab') {
        e.preventDefault();
        btn.focus();
      }
    });
  }
  // Pranjal's friends get a plain room question instead of the arriving / leaving pickers (the planner says which).
  let askRoom = false;
  let roomNights = ['2027-02-14', '2027-02-15'];
  const dayFields = () => [...form.querySelectorAll('.day[data-day]')];
  const answerOf = (d) => (d.querySelector('input[type=radio]:checked') || {}).value;
  const sync = () => {
    dayFields().forEach((d) => d.classList.toggle('is-off', answerOf(d) === 'no'));
    if (!askRoom) return;
    const coming = dayFields().filter((d) => !d.hidden && answerOf(d) !== 'no');
    const room = $('#room');
    // Nobody to put up if they can't come on any day; otherwise wait until at least one day is answered.
    room.hidden = coming.length === 0 || !dayFields().some((d) => !d.hidden && answerOf(d));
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
  const lookup = async (c) => {
    if (!C.rsvpEndpoint || !c) return;
    try {
      const r = await fetch(C.rsvpEndpoint + '?code=' + encodeURIComponent(c.toUpperCase()));
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return say(j.error || 'We could not check your link just now.', 'err');
      if (!j.open) return say(NOT_FOUND, 'err');
      if (!j.days.length) return say('We could not find your invitation days. Please tell a family member.', 'err');
      // Start from the whole household, so nobody is left out by accident. They can lower the number.
      askRoom = !!j.room;
      if (Array.isArray(j.nights)) roomNights = j.nights;
      // Days off the printed cards (13 Feb at Shri Kanth) come only to households invited to them, with their functions.
      let added = false;
      for (const d of Array.isArray(j.extra) ? j.extra : []) {
        if (!d || !Array.isArray(d.functions) || !d.functions.length || C.days.some((x) => x.date === d.date)) continue;
        C.days.push({ date: d.date, functions: d.functions, extra: true });
        const legend = $('#legend-' + Number(d.date.slice(8)));
        if (legend) legend.textContent = d.functions.map((f) => f.name).join(', ');
        added = true;
      }
      C.days.sort((a, b) => a.date.localeCompare(b.date));
      if (j.kind) personalise(j.kind);
      else if (added) renderProgramme();
      // Wedding-only guests have no stay, so they get no arriving / leaving pickers either.
      $('#stay-dates').hidden = askRoom || j.kind === 'wedding';
      $('#room').hidden = true;
      dayFields().forEach((d) => {
        // A day off the cards is asked only when its functions came with it.
        d.hidden = !j.days.includes(d.dataset.day) || !C.days.some((x) => x.date === d.dataset.day);
        const n = d.querySelector('input[type=number]');
        n.max = String(j.max);
        n.value = String(j.max);
      });
      sync();
      say('', '');
    } catch {
      say('We could not check your link just now. You can still send the form.', '');
    }
  };
  if (code) lookup(code);
  else if (preview) {
    personalise(preview);
    if (preview === 'wedding' || preview === 'day2') {
      form.querySelector('.day[data-day="2027-02-14"]').hidden = true;
      $('#stay-dates').hidden = true;
    }
    say('This is a preview of the ' + { both: 'two-day', day2: '15 February', wedding: 'wedding-only' }[preview] + ' card. Replies open from each family\'s personal link.', '');
    $('#rsvp-submit').disabled = true;
  } else if (C.rsvpEndpoint) {
    say('To reply, please open the personal link we sent you.', '');
    $('#rsvp-submit').disabled = true;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!C.rsvpEndpoint) return say('RSVP is not open yet. Please check back when we send your personal link.', 'err');
    if (!form.code.value.trim()) return say('Please open the personal link we sent you to reply.', 'err');
    clearErrs();
    if (!form.name.value.trim()) return fail($('#name-row'), form.name, 'Please tell us your name.');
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
    const arrive = askRoom ? '' : form.arrive_on.value, leave = askRoom ? '' : form.leave_on.value;
    if ((arrive && !leave) || (!arrive && leave)) return fail($('#stay-dates'), arrive ? form.leave_on : form.arrive_on, 'Please pick both the arriving and the leaving day, or neither.');
    if (arrive && leave && leave <= arrive) return fail($('#stay-dates'), form.leave_on, 'The leaving day has to be after the arriving day.');
    const body = {
      code: form.code.value.trim().toUpperCase(),
      name: form.name.value.trim(),
      days,
      arrive_on: arrive || null,
      leave_on: leave || null,
      room,
      travel: form.travel.value.trim(),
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
      say('Thank you, we have your RSVP. If your plans change, just send it again.', 'ok');
    } catch {
      say('We could not send your RSVP. Please check your connection and try again, or tell a family member.', 'err');
    } finally {
      btn.disabled = false;
    }
  });
})();
