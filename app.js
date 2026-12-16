/* ==========================================================================
   Amper · app logic (plain JavaScript, no libraries)
   1 Data  2 Saved state  3 Icons  4 Screens  5 Navigation  6 Actions  7 Start
   This is a course demo: the schedule, the bill and the payment are sample data.
   ========================================================================== */
(() => {
  'use strict';

  /* 1 · Data ---------------------------------------------------------------- */
  const GENERATORS = {
    aram: { owner: 'Aram', name: 'Aram’s generator', code: 'ERB-204', distance: '120 m' },
    sherwan: { owner: 'Sherwan', name: 'Sherwan’s generator', code: 'ERB-118', distance: '350 m' },
  };
  const SLOTS = [
    { start: '06:00', end: '10:00', source: 'grid', part: 'Morning' },
    { start: '10:00', end: '14:00', source: 'gen', part: 'Morning' },
    { start: '14:00', end: '18:00', source: 'grid', part: 'Afternoon' },
    { start: '18:00', end: '22:00', source: 'gen', part: 'Afternoon' },
  ];
  const SOURCE = { grid: 'Grid', gen: 'Generator', off: 'Off' };
  const GRID_BACK = '14:00';
  const BILL = '45,000 IQD';

  const toMin = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const toTime = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const tenBefore = (t) => toTime(toMin(t) - 10);

  /* One clock for the whole app (fix 1). It is 11:50 on 13 Nov. Paying takes the
     app to 11:58, so the receipt time never disagrees with the status bar. */
  const now = () => (state.paid ? '11:58' : '11:50');
  const timeLeft = () => {
    const m = toMin(GRID_BACK) - toMin(now());
    return `${Math.floor(m / 60)} h ${m % 60} min`;
  };
  const statusOf = (slot) => {
    if (toMin(slot.end) <= toMin(now())) return 'past';
    return toMin(slot.start) <= toMin(now()) ? 'now' : 'next';
  };

  /* 2 · Saved state --------------------------------------------------------- */
  const KEY = 'amper';
  const fresh = () => ({ joined: false, phone: '7501234567', generator: 'aram', reminders: [], paid: false });
  let state = load();

  function load() {
    const s = fresh();
    try {
      const saved = JSON.parse(localStorage.getItem(KEY)) || {};
      s.joined = saved.joined === true;
      s.paid = saved.paid === true;
      if (/^\d{10}$/.test(saved.phone)) s.phone = saved.phone;
      if (Object.hasOwn(GENERATORS, saved.generator)) s.generator = saved.generator;
      if (Array.isArray(saved.reminders)) s.reminders = SLOTS.map((x) => x.start).filter((t) => saved.reminders.includes(t));
    } catch { /* nothing saved, or storage is blocked: start fresh */ }
    return s;
  }
  function save(changes) {
    Object.assign(state, changes);
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage blocked: keep working in memory */ }
  }
  const gen = () => GENERATORS[state.generator];
  const niceNumber = (p) => p.replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3');

  /* Choices that only matter while a screen is open */
  let day = 'today';
  let slot = GRID_BACK;
  let method = 'wallet';
  let declined = false;

  /* 3 · Icons (Lucide, lucide.dev, ISC licence) ------------------------------ */
  const PATHS = {
    zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
    receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M14 8H8"/><path d="M16 12H8"/><path d="M13 16H8"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    card: '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/>',
    pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
  };
  const icon = (name, size = 22, stroke = 2) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name]}</svg>`;

  /* 4 · Screens --------------------------------------------------------------
     Each function returns the HTML of one screen. Names match the Figma file. */
  const appBar = (title) => `
    <header class="appbar">
      <button class="btn-icon" type="button" data-do="back" aria-label="Back">${icon('left')}</button>
      <h1 tabindex="-1">${title}</h1>
    </header>`;
  const primary = (label, action, extra = '') =>
    `<button class="btn btn--primary" type="button" data-do="${action}" ${extra}>${label}</button>`;
  const doneButton = (label) =>
    `<button class="btn btn--primary" type="button" disabled>${label} ${icon('check', 20, 2.5)}</button>`;
  const pill = (source) => `<span class="pill pill--${source}"><i></i>${SOURCE[source]}</span>`;
  const option = ({ name, value, title, detail, symbol, selected, bad }) => `
    <label class="option ${selected ? 'is-selected' : ''} ${bad ? 'is-declined' : ''}">
      <input type="radio" name="${name}" value="${value}" ${selected ? 'checked' : ''}>
      <span class="tile">${icon(symbol)}</span>
      <span class="txt"><b>${title}</b><span>${detail}</span></span>
      <span class="radio">${icon('check', 14, 3)}</span>
    </label>`;
  const toast = (title, message) => `
    <div class="toast">
      <span class="tick">${icon('check', 18, 3)}</span>
      <div class="txt"><b>${title}</b><span>${message}</span></div>
    </div>`;

  const screens = {
    /* T1 · 01 Join */
    join: () => ({
      title: 'Join',
      html: `
        <div class="content">
          <div class="logo"><i>${icon('zap', 20)}</i>amper</div>
          <section class="hero join-hero">
            <div class="pills">${pill('grid')}${pill('gen')}${pill('off')}</div>
            <div><p>Power you can plan around.</p><span class="bolt">${icon('zap', 28)}</span></div>
          </section>
          <div>
            <h1 class="title" tabindex="-1">Welcome to Amper</h1>
            <p class="lead">Join your neighborhood generator to see today’s power and pay your bill.</p>
          </div>
          <div>
            <label class="field-label" for="phone">Phone number</label>
            <div class="field">
              <b>+964</b>
              <input id="phone" type="tel" inputmode="tel" autocomplete="tel-national" maxlength="20"
                     value="${niceNumber(state.phone)}" aria-describedby="phone-error">
              ${icon('alert', 20)}
            </div>
            <p class="field-error" id="phone-error" role="alert"></p>
          </div>
          <fieldset class="group">
            <legend class="label">Choose your generator</legend>
            ${Object.entries(GENERATORS).map(([id, g]) => option({
              name: 'generator', value: id, title: g.name, detail: `${g.code} · ${g.distance} away`,
              symbol: 'zap', selected: id === state.generator,
            })).join('')}
          </fieldset>
        </div>
        <div class="actions actions--last">${primary('Join', 'join')}</div>`,
    }),

    /* T1 · 02 Home (root screen: no Back, fix 2) */
    home: () => ({
      title: 'Home', tab: 'home',
      html: `
        <header class="hello">
          <span class="avatar" aria-hidden="true">S</span>
          <h1 tabindex="-1"><small>Good morning,</small> Shilan</h1>
          <button class="btn-icon" type="button" data-go="schedule"
                  aria-label="Reminders, ${state.reminders.length ? `on for ${state.reminders.join(' and ')}` : 'none set'}">
            ${icon('bell', 20)}${state.reminders.length ? '<span class="dot"></span>' : ''}
          </button>
        </header>
        <div class="content">
          <section class="hero" aria-label="Power now">
            <div class="now-top">
              <span class="now-label"><i class="live"></i>POWER NOW</span>
              <span>Updated ${now()}</span>
            </div>
            <div class="now-main">
              <div><h2>Generator on</h2><p>Grid back at ${GRID_BACK} · in ${timeLeft()}</p></div>
              <span class="bolt">${icon('zap', 30)}</span>
            </div>
            <p class="sr-only">Today: grid 06:00 to 10:00, generator 10:00 to 14:00, grid 14:00 to 18:00, generator 18:00 to 22:00, power off 22:00 to 06:00.</p>
            <ul class="timeline" aria-hidden="true">
              ${SLOTS.map((s) => {
                const st = statusOf(s);
                return `<li class="is-${st}" style="--seg:var(--${st === 'past' ? 'grid-past' : s.source})">${st === 'now' ? 'Now' : s.start}</li>`;
              }).join('')}
              <li class="off" style="--seg:var(--off)">22:00</li>
            </ul>
          </section>
          <div class="info">
            <div class="card"><span class="tile">${icon('pin', 18)}</span>
              <div class="txt"><b>${gen().name}</b><span>${gen().code} · ${gen().distance}</span></div></div>
            <div class="card"><span class="tile">${icon('zap', 18)}</span>
              <div class="txt"><b>5 amps</b><span>Your plan</span></div></div>
          </div>
          <button class="card bill-card" type="button" data-go="bill">
            <span class="tile tile--brand">${icon('receipt')}</span>
            <span class="txt"><b>November bill</b><span>${BILL} · ${state.paid ? 'Paid 13 Nov' : 'Due 20 Nov'}</span></span>
            ${state.paid
              ? `<span class="pill pill--grid">${icon('check', 14, 3)}Paid</span>`
              : '<span class="pill pill--due">in 7 days</span>'}
            ${icon('right', 18)}
          </button>
        </div>
        <div class="actions">${primary('See today’s schedule', 'go-schedule')}</div>`,
    }),

    /* T1 · 03 Schedule, 03b Reminder set, Tomorrow */
    schedule: () => ({
      title: 'Today’s power', tab: 'schedule',
      html: `
        ${appBar('Today’s power')}
        <div class="content">
          <div class="slot" id="banner" aria-live="polite"><div></div></div>
          <div class="switch-day" role="group" aria-label="Day">
            <button type="button" data-day="today">Today</button>
            <button type="button" data-day="tomorrow">Tomorrow</button>
          </div>
          <div id="day" style="display:contents"></div>
        </div>
        <div class="actions" id="schedule-actions"></div>`,
      after: drawDay,
    }),

    /* T2 · 04 Bill */
    bill: () => {
      const payments = [
        ...(state.paid ? [['November', 'Paid 13 Nov · Mobile wallet', BILL]] : []),
        ['October', 'Paid 12 Oct · Mobile wallet', BILL],
        ['September', 'Paid 14 Sep · Cash', '40,500 IQD'],
      ];
      return {
        title: 'Bill', tab: 'bill',
        html: `
          ${appBar('Bill')}
          <div class="content">
            <section class="hero">
              <div class="bill-top">
                <h2>NOVEMBER 2026</h2>
                ${state.paid
                  ? `<span class="pill pill--grid">${icon('check', 14, 3)}Paid</span>`
                  : '<span class="pill pill--due-hero">Due in 7 days</span>'}
              </div>
              <p class="bill-sum">${BILL}</p>
              <p>5 amps × 9,000 IQD per amp</p>
              <p class="bill-place">${icon('pin', 16)}${gen().name} · ${gen().code}</p>
            </section>
            <section class="group">
              <h2 class="label">Past payments</h2>
              <ul class="group">
                ${payments.map(([month, detail, sum]) => `
                  <li class="card pay-row">
                    <span class="tile tile--done">${icon('check', 18, 2.5)}</span>
                    <div class="txt"><b>${month}</b><span>${detail}</span></div>
                    <strong>${sum}</strong>
                  </li>`).join('')}
              </ul>
            </section>
          </div>
          <div class="actions">${state.paid ? doneButton('Paid') : primary(`Pay ${BILL}`, 'go-pay')}</div>`,
      };
    },

    /* T2 · 05 Pay and 05c Card declined */
    pay: () => ({
      title: declined ? 'Card declined' : 'Pay bill', tab: 'bill',
      html: `
        ${appBar('Pay bill')}
        <div class="content">
          <p class="amount">You’re paying <strong>${BILL}</strong> November bill · ${gen().name}</p>
          <fieldset class="group">
            <legend class="label">Pay with</legend>
            ${option({
              name: 'method', value: 'wallet', symbol: 'wallet', title: 'Mobile wallet',
              detail: `0${state.phone.slice(0, 3)} ••• ${state.phone.slice(6)} · Last used`, selected: method === 'wallet',
            })}
            ${option({
              name: 'method', value: 'card', symbol: 'card', title: 'Debit card',
              detail: 'Visa •••• 4417', selected: method === 'card', bad: declined,
            })}
          </fieldset>
          <div id="pay-note"></div>
        </div>
        <div class="actions" id="pay-actions"></div>`,
      after: drawPayState,
    }),

    /* T2 · 05b Paying */
    paying: () => ({
      title: 'Paying',
      html: `
        <div class="content paying">
          <div class="loader" aria-hidden="true"><i></i><i></i><i></i></div>
          <div role="status">
            <h1 tabindex="-1">Paying ${BILL}…</h1>
            <p>Talking to your ${method === 'card' ? 'bank' : 'wallet'}. Please keep the app open.</p>
          </div>
        </div>`,
      after: () => later(finishPayment, 1800),
    }),

    /* T2 · 06 Receipt */
    receipt: () => ({
      title: 'Receipt', tab: 'bill',
      html: `
        ${appBar('Receipt')}
        <div class="content">
          <div class="slot" id="banner" aria-live="polite"><div></div></div>
          <div class="celebrate" aria-hidden="true">
            <div class="confetti">
              ${[ // x, y, width, height, turn, colour
                [-102, -30, 10, 10, -20, 'brand'], [-76, 26, 8, 8, 0, 'navy'], [72, -38, 12, 6, -30, 'brand-edge'],
                [94, 20, 8, 8, 0, 'brand'], [-118, 8, 6, 12, 20, 'brand-edge'], [112, -12, 6, 6, 0, 'navy'],
                [-138, -22, 7, 7, 45, 'navy'], [134, 6, 10, 6, 35, 'brand'],
              ].map(([x, y, w, h, r, c]) =>
                `<i style="--x:${x}px;--y:${y}px;--w:${w}px;--h:${h}px;--r:${r}deg;--c:var(--${c})"></i>`).join('')}
            </div>
            <div class="badge">${icon('check', 48, 3)}</div>
          </div>
          <div class="center">
            <h2 class="title">Payment done!</h2>
            <p class="lead">Your receipt is saved in Past payments.</p>
          </div>
          <dl class="card receipt">
            <div><dt>Amount</dt><dd>${BILL}</dd></div>
            <div><dt>Paid with</dt><dd>Mobile wallet</dd></div>
            <div><dt>Date</dt><dd>13 Nov · ${now()}</dd></div>
            <div><dt>Reference</dt><dd>AMP-1113-0412</dd></div>
          </dl>
        </div>
        <div class="actions">${primary('Back to Home', 'receipt-home')}</div>`,
      after: () => later(() => openBanner(`Paid · ${BILL}`, `${gen().name} has been notified.`), 100),
    }),

    /* Profile */
    profile: () => ({
      title: 'Profile', tab: 'profile',
      html: `
        ${appBar('Profile')}
        <div class="content">
          <section class="card me">
            <span class="avatar" aria-hidden="true">S</span>
            <div><h2>Shilan</h2><p>+964 ${niceNumber(state.phone)}</p></div>
          </section>
          <section class="card facts" aria-label="Your plan">
            <div><span class="tile">${icon('pin')}</span><div class="txt"><b>${gen().name}</b><span>${gen().code} · ${gen().distance} away</span></div></div>
            <div><span class="tile">${icon('zap')}</span><div class="txt"><b>5 amps</b><span>Your plan</span></div></div>
          </section>
          <label class="card toggle">
            <input type="checkbox" role="switch" id="grid-reminder" ${state.reminders.includes(GRID_BACK) ? 'checked' : ''}>
            <span class="txt"><b>Remind me 10 minutes before grid power</b><span>Next grid power: ${GRID_BACK} today</span></span>
            <span class="state"><span class="track"></span><span id="grid-reminder-text" aria-hidden="true">${state.reminders.includes(GRID_BACK) ? 'On' : 'Off'}</span></span>
          </label>
          <button class="btn-text" type="button" data-do="reset">Reset demo data</button>
        </div>`,
    }),
  };

  /* Parts of a screen that change while it is open -------------------------- */
  const $ = (selector) => document.querySelector(selector);

  function openBanner(title, message) {
    const banner = $('#banner');
    if (!banner) return;
    banner.firstElementChild.innerHTML = toast(title, message);
    banner.classList.add('is-open');
    banner.parentElement.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function closeBanner() {
    const banner = $('#banner');
    banner.classList.remove('is-open');
    banner.firstElementChild.innerHTML = '';
  }

  function drawDay() {
    const today = day === 'today';
    const heading = today ? 'Today’s power' : 'Tomorrow’s power';
    $('.appbar h1').textContent = heading;
    document.title = `${heading} · Amper`;
    document.querySelectorAll('[data-day]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.day === day));

    if (!today) {
      $('#day').innerHTML = `
        <section class="empty">
          <i>${icon('calendar', 40)}</i>
          <h2>No schedule yet</h2>
          <p>${gen().owner} usually shares tomorrow’s schedule after 22:00. We’ll let you know.</p>
        </section>`;
      $('#schedule-actions').innerHTML = primary('Back to today', 'today');
      return;
    }
    $('#day').innerHTML = `
      <div class="rows" role="radiogroup" aria-label="Choose a time">
        ${['Morning', 'Afternoon'].map((part) => `
          <section class="group">
            <h2 class="label">${part}</h2>
            ${SLOTS.filter((s) => s.part === part).map((s) => `
              <label class="row is-${statusOf(s)}" data-slot="${s.start}">
                <input type="radio" name="slot" value="${s.start}">
                <span class="bar ${s.source}"></span>
                <span class="txt"><b>${s.start} – ${s.end}</b><span class="detail"></span></span>
                ${pill(s.source)}
                <span class="bell">${icon('bell', 20)}</span>
              </label>`).join('')}
          </section>`).join('')}
      </div>`;
    drawSelection();
  }

  /* Updates the rows and the button in place, so the border can animate */
  function drawSelection() {
    SLOTS.forEach((s) => {
      const row = $(`[data-slot="${s.start}"]`);
      const status = statusOf(s);
      const selected = s.start === slot;
      const on = state.reminders.includes(s.start);
      row.classList.toggle('is-selected', selected);
      row.querySelector('input').checked = selected;
      row.querySelector('.bell').hidden = status !== 'next' || !(selected || on);
      row.querySelector('.detail').textContent =
        status === 'past' ? 'Finished'
          : status === 'now' ? `Now · ${timeLeft()} left`
            : on ? `Reminder on · ${tenBefore(s.start)}`
              : selected ? 'Remind me 10 min before' : '4 hours';
    });
    const status = statusOf(SLOTS.find((s) => s.start === slot));
    const on = state.reminders.includes(slot);
    $('#schedule-actions').innerHTML =
      status !== 'next' ? `<button class="btn btn--primary" type="button" disabled>${status === 'past' ? 'Already finished' : 'Already on now'}</button>`
        : on ? `${doneButton('Reminder on')}<button class="btn-text" type="button" data-do="cancel-reminder">Cancel reminder</button>`
          : primary(`Remind me at ${slot}`, 'remind');
  }

  function drawPayState() {
    document.querySelectorAll('.option').forEach((card) => {
      const input = card.querySelector('input');
      const selected = input.value === method;
      input.checked = selected;
      card.classList.toggle('is-selected', selected);
      card.classList.toggle('is-declined', declined && input.value === 'card');
    });
    $('#pay-note').innerHTML = declined
      ? `<div class="alert" role="alert">${icon('alert', 24)}
           <div class="txt"><b>Card declined</b><span>Your bank said no. Use your mobile wallet or try another card.</span></div></div>`
      : `<p class="secure">${icon('lock', 16)}Paid securely. Your receipt is saved automatically.</p>`;
    $('#pay-actions').innerHTML = declined ? primary('Pay with mobile wallet', 'pay-wallet') : primary('Confirm payment', 'confirm');
    if (declined) $('#pay-note').scrollIntoView({ block: 'nearest' });
  }

  /* 5 · Navigation -----------------------------------------------------------
     Uses the browser history, so the phone's own Back button works too. */
  const TABS = [['home', 'Home', 'home'], ['schedule', 'Schedule', 'calendar'], ['bill', 'Bill', 'receipt'], ['profile', 'Profile', 'user']];
  let route = null;
  let depth = 0;
  let timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  /* Never show a screen that does not fit the saved data, e.g. Pay after paying */
  function allowed(name) {
    if (!state.joined) return 'join';
    if (!Object.hasOwn(screens, name) || name === 'join') return 'home';
    if (state.paid && (name === 'pay' || name === 'paying')) return 'bill';
    if (!state.paid && name === 'receipt') return 'bill';
    return name;
  }
  const routeInUrl = () => location.hash.replace('#/', '');

  function go(name, { replace = false, direction = 'forward' } = {}) {
    if (!replace) depth += 1;
    history[replace ? 'replaceState' : 'pushState']({ depth }, '', `#/${name}`);
    show(name, direction);
  }
  function back() {
    if (route === 'receipt') return go('home', { replace: true, direction: 'back' }); // never back into Pay
    if (depth > 0) return history.back();
    return go('home', { replace: true, direction: 'back' });
  }
  function show(name, direction) {
    timers.forEach(clearTimeout);
    timers = [];
    if (name !== route) {                                   // fresh choices each time a screen opens
      if (name === 'schedule') { day = 'today'; slot = GRID_BACK; }
      if (name === 'pay' && route !== 'paying') { method = 'wallet'; declined = false; }
    }
    route = name;
    const screen = screens[name]();
    $('#clock').textContent = now();
    $('#view').innerHTML = `<div class="screen is-${direction}" data-screen="${name}">${screen.html}</div>`;
    document.title = `${screen.title} · Amper`;
    $('#tabs').hidden = !screen.tab;
    $('#tabs').innerHTML = TABS.map(([id, label, symbol]) =>
      `<button type="button" data-go="${id}" ${id === screen.tab ? 'aria-current="page"' : ''}><span>${icon(symbol)}</span>${label}</button>`).join('');
    screen.after?.();
    if (direction !== 'first') $('#view h1').focus({ preventScroll: true });
  }
  window.addEventListener('popstate', (event) => {
    if (route === null) return;                             // still showing the skeleton
    const next = event.state?.depth ?? 0;
    const direction = next < depth ? 'back' : 'forward';
    depth = next;
    const wanted = routeInUrl();
    const name = wanted === 'paying' ? allowed('pay') : allowed(wanted);
    if (name !== wanted) history.replaceState({ depth }, '', `#/${name}`);
    show(name, direction);
  });

  /* 6 · Actions -------------------------------------------------------------- */
  function busy(button, label) {
    button.setAttribute('aria-busy', 'true');
    button.innerHTML = `<span class="spinner"></span>${label}`;
  }
  const announce = (text) => { $('#live').textContent = text; };

  function setPhoneError(show) {
    const field = $('.field');
    field.classList.toggle('is-error', show);
    $('#phone').setAttribute('aria-invalid', show);
    $('#phone-error').innerHTML = show ? `${icon('alert', 16)}<span>Enter your 10-digit phone number, e.g. 750&nbsp;123&nbsp;4567</span>` : '';
  }

  const actions = {
    back,
    join(button) {
      const phone = $('#phone').value.replace(/[\s-]/g, '');
      if (!/^\d{10}$/.test(phone)) {
        setPhoneError(true);
        $('#phone').focus();
        return;
      }
      const generator = $('[name="generator"]:checked').value;
      busy(button, 'Joining…');
      later(() => { save({ joined: true, phone, generator }); go('home', { replace: true }); }, 700);
    },
    'go-schedule': () => go('schedule'),
    'go-pay': () => go('pay'),
    today() { day = 'today'; drawDay(); $('[data-day="today"]').focus(); },
    remind(button) {
      const start = slot;
      busy(button, 'Saving…');
      later(() => {
        save({ reminders: [...new Set([...state.reminders, start])].sort() });
        if (day !== 'today') return;
        drawSelection();
        const what = SLOTS.find((s) => s.start === start).source === 'grid' ? 'grid power comes back' : 'the generator starts';
        openBanner(`Reminder set for ${start}`, `We’ll notify you at ${tenBefore(start)}, before ${what}.`);
        $(`[data-slot="${slot}"] input`).focus({ preventScroll: true });
      }, 600);
    },
    'cancel-reminder'() {
      save({ reminders: state.reminders.filter((t) => t !== slot) });
      closeBanner();
      drawSelection();
      announce(`Reminder for ${slot} cancelled`);
      $('#schedule-actions .btn').focus({ preventScroll: true });
    },
    confirm: () => go('paying', { replace: true }),
    'pay-wallet'() { method = 'wallet'; declined = false; go('paying', { replace: true }); },
    'receipt-home': () => go('home', { replace: true }),
    reset() {
      try { localStorage.removeItem(KEY); } catch { /* storage blocked */ }
      state = fresh();
      go('join', { replace: true, direction: 'back' });
    },
  };

  function finishPayment() {
    if (method === 'card') {
      declined = true;
      go('pay', { replace: true, direction: 'back' });
    } else {
      save({ paid: true });
      go('receipt', { replace: true });
    }
  }

  document.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || button.disabled || button.getAttribute('aria-busy') === 'true') return;
    if (button.dataset.go) {
      if (button.dataset.go !== route) go(button.dataset.go);
    } else if (button.dataset.day) {
      if (button.dataset.day === day) return;
      day = button.dataset.day;
      closeBanner();
      drawDay();
    } else if (button.dataset.do) {
      actions[button.dataset.do](button);
    }
  });

  document.addEventListener('change', (event) => {
    const { name, value, id, checked } = event.target;
    if (name === 'generator') {
      document.querySelectorAll('.option').forEach((card) => card.classList.toggle('is-selected', card.contains(event.target)));
    } else if (name === 'slot') {
      slot = value;
      closeBanner();
      drawSelection();
    } else if (name === 'method') {
      method = value;
      declined = false;
      drawPayState();
    } else if (id === 'grid-reminder') {
      const others = state.reminders.filter((t) => t !== GRID_BACK);
      save({ reminders: checked ? [...others, GRID_BACK].sort() : others });
      $('#grid-reminder-text').textContent = checked ? 'On' : 'Off';
    }
  });
  document.addEventListener('input', (event) => {
    if (event.target.id === 'phone') setPhoneError(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && event.target.id === 'phone') $('[data-do="join"]').click();
  });

  /* 7 · Start: the skeleton from index.html stays for about one second -------- */
  setTimeout(() => {
    depth = history.state?.depth ?? 0;
    const wanted = routeInUrl();
    const name = allowed(wanted === 'paying' ? 'pay' : wanted);
    history.replaceState({ depth }, '', `#/${name}`);
    show(name, 'first');
  }, 1000);
})();
