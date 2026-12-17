// The seal-v3 page: ../app.js without the map, countdown, descriptions and gallery. The RSVP sends the same answers.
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
  // The page's language (mode.js decides it from the planner's answer); STRINGS come from strings.js.
  let lang = 'en';
  const T = (k) => (window.STRINGS && STRINGS[lang][k]) || STRINGS.en[k];
  let ready = false; // set once the programme, themes and venue exist, so a switch can redraw them
  const applyLang = (l) => {
    const was = lang;
    lang = l === 'hi' && window.STRINGS ? 'hi' : 'en';
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t]').forEach((n) => (n.textContent = T(n.dataset.t)));
    // The couple's names as Papa's card writes them: "प्रांजल संग परिधि", in Amita (loaded in index.html).
    document.querySelectorAll('.names').forEach((n) => {
      n.innerHTML = lang === 'hi' ? 'प्रांजल <span>संग</span> परिधि' : 'Pranjal <span>&amp;</span> Paridhi';
      n.classList.toggle('names-hi', lang === 'hi');
    });
    // The switch at the top offers the other language, named in that language.
    const sw = $('#lang-switch');
    if (sw) {
      sw.hidden = !window.STRINGS;
      sw.textContent = lang === 'hi' ? 'English' : 'हिंदी';
      sw.lang = lang === 'hi' ? 'en' : 'hi';
      sw.setAttribute('aria-label', lang === 'hi' ? 'Read in English' : 'हिंदी में पढ़ें');
    }
    if (!ready || (lang === was && lang !== 'hi')) return;
    renderProgramme();
    renderThemes();
    watch(document.querySelectorAll('#themes [data-rise]'));
    if (!$('#venue-sk').hidden) showVenueSk();
    // Days off the printed cards (13 Feb) name their functions in the legend of their RSVP row.
    C.days
      .filter((d) => d.extra)
      .forEach((d) => {
        const legend = $('#legend-' + Number(d.date.slice(8)));
        if (legend) legend.textContent = d.functions.map(fnName).join(lang === 'hi' ? ' एवं ' : ', ');
      });
  };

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
        `SUMMARY:${fnName(e)} (Pranjal & Paridhi)`.replace(/([,;])/g, '\\$1'),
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
  const shownFns = (day) => (kind === 'wedding' && day.date === '2027-02-15' ? day.functions.filter((f) => f.key !== 'haldi') : day.functions);
  // Functions the planner lists that the invite leaves out (config.js `hidden`).
  const kept = (fns) => fns.filter((f) => !(C.hidden || []).includes(f.key));
  const dayEvents = (day) => shownFns(day).map((f) => ({ ...f, date: day.date }));
  // A function's venue is a key into config.js (the built-in copy) or a venue object from the planner.
  const venueOf = (f) => (typeof f.venue === 'string' ? C.venues[f.venue] : f.venue) || C.venues.main;
  // A venue's name on a Hindi page (the two the family uses; any other venue keeps its own name).
  const VENUE_HI = { 'Shri Kanth Hotel': 'sk_name', 'Royal Pepper Hotels & Resorts': 'rp_name', 'Royal Pepper': 'rp_short' };
  const placeName = (n) => (lang === 'hi' && VENUE_HI[n] ? T(VENUE_HI[n]) : n);

  // ---- programme: every day the household is invited to, laid out like the programme page of the card
  const programme = $('#programme');
  // "11:00 am" alone means it starts then; "11:00 am to 1:00 pm" is a range.
  const timeLabel = (f) => {
    if (lang === 'hi') return hiTime(f.start) || STRINGS.part[f.part] || f.part;
    const time = enTime(f.time);
    return time ? (/ to /.test(time) ? time : `From ${time}`) : f.part;
  };
  const fnName = (f) => (lang === 'hi' ? STRINGS.fn[f.key] : STRINGS.fnEn[f.key]) || f.name;
  const fnBlurb = (f) => (STRINGS.blurb[lang] || STRINGS.blurb.en)[f.key] || '';
  const locale = () => (lang === 'hi' ? 'hi-IN' : 'en-GB');
  const dayParts = (date) => {
    const d = new Date(date + 'T12:00:00+05:30');
    return {
      num: d.getUTCDate(),
      weekday: d.toLocaleDateString(locale(), { weekday: 'long', timeZone: 'Asia/Kolkata' }),
      month: d.toLocaleDateString(locale(), { month: 'short', timeZone: 'Asia/Kolkata' }),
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
          <div><h3>${esc(p.weekday)}</h3>${places.some((n) => n !== C.venues.main.name && n !== 'Royal Pepper') ? `<p class="pwhere">${places.map((n) => esc(placeName(n))).join(', ')}</p>` : ''}</div></div>
        <div><ol class="pfns">${fns
          .map(
            (f) => `<li class="pfn"><div class="ptime">${esc(timeLabel(f))}</div><div><h4>${esc(fnName(f))}</h4>${fnBlurb(f) ? `<p class="pblurb">${esc(fnBlurb(f))}</p>` : ''}</div></li>`,
          )
          .join('')}</ol>
        <div class="prow"><button class="link" type="button">${esc(T('add_cal'))}</button></div></div>`;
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
          const fns = Array.isArray(d.functions) ? kept(d.functions) : [];
          if (day && fns.length) {
            day.functions = fns;
            changed = true;
          }
        }
        if (changed) renderProgramme();
      })
      .catch(() => {});
  }

  // ---- the 13 Feb venue: only the households invited that day (family) see Shri Kanth, and nobody does without a
  // personal link. There is no Stay section or room facts on the page (Pranjal, 7 Dec): rooms are asked only in the RSVP.
  const showVenueSk = () => {
    const sk = C.venues.shrikanth;
    $('#venue-sk').innerHTML = `<h3 translate="no">${esc(placeName(sk.name))}</h3><p class="address">${esc(T('sk_address'))}</p>
      <p class="sk-when">${esc(T('sk_when'))}</p>
      <a class="btn btn-solid" target="_blank" rel="noopener" href="${mapsUrl(sk)}">${esc(T('maps'))}</a>`;
  };
  const showFamilyVenue = (family) => {
    $('#venue-sk').hidden = !family;
    if (family) showVenueSk();
  };

  // ---- themes (a 15 Feb invite skips the Sangeet; wedding only skips the Haldi too)
  const themeText = (t, field) =>
    (lang === 'hi' ? STRINGS.theme && STRINGS.theme[t.name] && STRINGS.theme[t.name][field] : field === 'name' && t.title) || t[field];
  const renderThemes = () =>
    ($('#themes').innerHTML = C.themes
      .filter((t) => !((kind === 'day2' || kind === 'wedding') && t.name === 'Sangeet') && !(kind === 'wedding' && t.name === 'Haldi'))
      .map(
      (t, i) => `<article class="theme${t.colours && t.colours.length ? '' : ' plain'}" data-rise style="--i:${i}">${t.colours && t.colours.length ? `<div class="swatches" aria-hidden="true">${t.colours.map((c) => `<i style="background:${c}"></i>`).join('')}</div>` : ''}
      <div><h3>${esc(themeText(t, 'name'))}</h3><p>${esc(themeText(t, 'mood'))}</p></div></article>`,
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
    // data-t too, so switching language keeps this household's wording
    const set = (sel, key) => {
      const n = $(sel);
      n.dataset.t = key;
      n.textContent = T(key);
    };
    set('#legend-15', k === 'wedding' ? 'fn15w' : 'fn15');
    if (oneDay) {
      set('#hero-date', 'date1');
      set('#foot-date', 'date1');
      document.title = document.title.replace(/14\s*[–-]\s*15 February/, '15 February');
    }
    // Which card this is, for a page with scenes of its own (the jharokha page's countdown).
    document.documentElement.dataset.card = k;
    document.dispatchEvent(new CustomEvent('pwp:card', { detail: k }));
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
  const roomNightsNow = () => (askRoom ? dayFields().filter((d) => !d.hidden && answerOf(d) === 'yes').map((d) => d.dataset.day).filter((d) => roomNights.includes(d)) : []);
  const sync = () => {
    dayFields().forEach((d) => d.classList.toggle('is-off', answerOf(d) === 'no'));
    if (!askRoom) return;
    // Room nights follow attendance (9 Dec): a yes for a day keeps that night's room, even if they leave early.
    // "Not sure" keeps none until it turns into a yes. Nobody picks nights; we confirm once rooms are allotted.
    const nights = roomNightsNow();
    const room = $('#room');
    room.hidden = nights.length === 0;
    room.textContent = nights.length ? T(nights.length === 2 ? 'room_two' : nights[0] === '2027-02-14' ? 'room_14' : 'room_15') : '';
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

  if (!C.rsvpEndpoint) say(T('m_soon'), '');

  // With a personal link, ask the planner which days this household is invited to and how many it can bring, and
  // show only those days. Replies may still be closed; then the form says so.
  // The couple's photos: not on family links (13 Feb households). With a code they wait for the planner's answer, so a
  // family page neither shows nor downloads them; if the answer does not come, they stay off.
  // mode.photos: 'all' (couple photo, hashtag line, roka photo), 'roka' (the roka photo only) or 'none'.
  const showPhotos = (which = 'all') => {
    // Anyone shown no couple photo up top opens on the card's painting instead (see .card in seal.css).
    if (which !== 'all') {
      const art = $('.card-art');
      document.documentElement.classList.add('card');
      art.srcset = art.dataset.srcset;
      art.src = art.dataset.src;
    }
    if (which === 'none') return;
    document.documentElement.classList.add('photos');
    if (which === 'roka') document.documentElement.classList.add('photos-roka');
    document.querySelectorAll('[data-src], [data-srcset]').forEach((n) => {
      if (n.classList.contains('card-art')) return;
      if (which === 'roka' && !n.closest('.us-second-wrap')) return;
      if (n.dataset.srcset) n.srcset = n.dataset.srcset;
      if (n.dataset.src) n.src = n.dataset.src;
    });
  };
  if (!code) showPhotos(pageMode(null).photos);

  const lookup = async (c) => {
    if (!C.rsvpEndpoint || !c) return;
    try {
      const r = await fetch(C.rsvpEndpoint + '?code=' + encodeURIComponent(c.toUpperCase()));
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return say(j.error || T('m_check_failed'), 'err');
      const mode = pageMode(j);
      applyLang(chosenLang() || mode.lang);
      if (!j.open) return say(T('m_not_found'), 'err');
      if (!j.days.length) return say(T('m_no_days'), 'err');
      // Start from the whole household, so nobody is left out by accident. They can lower the number.
      askRoom = !!j.room;
      // 13 Feb belongs to the family. The planner gives it to no friend; this keeps it off their links regardless.
      const invited = askRoom ? j.days.filter((d) => d !== '2027-02-13') : j.days;
      const family = invited.includes('2027-02-13');
      showFamilyVenue(family);
      showPhotos(mode.photos);
      if (Array.isArray(j.nights)) roomNights = j.nights;
      // Days off the printed cards (13 Feb at Shri Kanth) come only to households invited to them, with their functions.
      let added = false;
      for (const d of Array.isArray(j.extra) ? j.extra : []) {
        if (!d || !invited.includes(d.date) || !Array.isArray(d.functions) || !d.functions.length || C.days.some((x) => x.date === d.date)) continue;
        C.days.push({ date: d.date, functions: d.functions, extra: true });
        const legend = $('#legend-' + Number(d.date.slice(8)));
        if (legend) legend.textContent = d.functions.map(fnName).join(lang === 'hi' ? ' एवं ' : ', ');
        added = true;
      }
      C.days.sort((a, b) => a.date.localeCompare(b.date));
      if (j.kind) personalise(j.kind);
      else if (added) renderProgramme();
      // The greeting comes from the planner ("Namaste Mohan ji", "Dear Kabir"); set as text, never as markup. Only a
      // page with a place for it (the jharokha page) shows it.
      const hello = $('#hero-greet');
      if (hello && typeof j.greeting === 'string' && j.greeting.trim()) {
        hello.textContent = j.greeting.trim().slice(0, 60) + ',';
        hello.hidden = false;
      }
      // Wedding-only guests drive back the same night, so they never see the arriving / leaving pickers.
      $('#stay-dates').hidden = askRoom || j.kind === 'wedding';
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
    } catch {
      say(T('m_check_later'), '');
    }
  };
  // ---- language switch: a guest's own pick wins over the language their link was made in, on this device.
  const LANG_KEY = 'pwp_lang';
  function chosenLang() {
    try {
      const v = localStorage.getItem(LANG_KEY);
      return v === 'en' || v === 'hi' ? v : '';
    } catch {
      return '';
    }
  }
  ready = true;
  applyLang(chosenLang() || 'en');
  $('#lang-switch').addEventListener('click', () => {
    const next = lang === 'hi' ? 'en' : 'hi';
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {}
    applyLang(next);
  });

  if (code) lookup(code);
  else {
    // A plain link shows the two-day card, or a one-day card when the link names one (mode.js). It can be shared
    // with anyone, so it never takes a reply: replies and rooms belong to a household's personal link.
    const card = cardKind(location.search);
    if (card) personalise(card);
    if (C.rsvpEndpoint) {
      form.hidden = true;
      $('#rsvp-lead').hidden = true;
      $('#rsvp-nolink').hidden = false;
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!C.rsvpEndpoint) return say(T('m_not_open'), 'err');
    if (!form.code.value.trim()) return say(T('no_link'), 'err');
    clearErrs();
    if (!form.name.value.trim()) return fail($('#name-row'), form.name, T('e_name'));
    const days = {};
    for (const d of dayFields()) {
      if (d.hidden) continue;
      const v = (d.querySelector('input[type=radio]:checked') || {}).value;
      if (!v) return fail(d, d.querySelector('input[type=radio]'), T('e_answer'));
      const n = d.querySelector('input[type=number]');
      const people = v === 'no' ? 0 : +n.value || 0;
      if (v !== 'no' && people < 1) return fail(d, n, T('e_people'));
      days[d.dataset.day] = { answer: v, people };
    }
    let room;
    if (askRoom) {
      // Sent so the reply stores the same nights whichever server version reads it; the server works them out too.
      const nights = roomNightsNow();
      room = { need: nights.length ? 'yes' : 'no', nights, share: false };
    }
    const arrive = askRoom ? '' : form.arrive_on.value, leave = askRoom ? '' : form.leave_on.value;
    if ((arrive && !leave) || (!arrive && leave)) return fail($('#stay-dates'), arrive ? form.leave_on : form.arrive_on, T('e_both_days'));
    if (arrive && leave && leave <= arrive) return fail($('#stay-dates'), form.leave_on, T('e_leave_after'));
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
    say(T('m_sending'), '');
    try {
      const r = await fetch(C.rsvpEndpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return say(j.error || T('m_failed'), 'err');
      if (j.open === false) return say(T('m_not_found'), 'err');
      say(T('m_thanks'), 'ok');
    } catch {
      say(T('m_offline'), 'err');
    } finally {
      btn.disabled = false;
    }
  });
})();
