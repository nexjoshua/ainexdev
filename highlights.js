/* =========================================================
   highlights.js — AI booking agent demo (#bkSim) + MK Sushi 3D stage (#mkStage)
   Load AFTER site.js.
   ========================================================= */

/* ---------- AI booking agent: pick a reply, see how it is routed ----------
   ROUTES order = the order the agent checks them. Edit REPLIES to change the demo. */
try {
(() => {
  'use strict';
  const root = document.getElementById('bkSim');
  if (!root) return;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const thread = document.getElementById('bkThread'), status = document.getElementById('bkStatus');
  const btns = Array.from(root.querySelectorAll('.bk-replies button'));
  const routes = Array.from(root.querySelectorAll('.bk-routes li'));

  const OPEN = { c: 'ai', h: 'Hey Sam, thanks for the aircon quote request. Want to lock in a quick call with our technician?' };
  const REPLIES = {
    book: { route: 'book', say: 'yeah tomorrow arvo', out: [
      { c: 'ai', h: "Easy, let's lock it in. Tomorrow arvo I've got 1:00, 2:30 or 4:00. Which suits?" },
      { c: 'me', h: '2:30' },
      { c: 'ai', h: "Done, you're booked for 2:30 pm tomorrow." },
      { c: 'sys', h: 'Booked in the calendar · agent and follow-ups off' }],
      s: 'He named a time, so the agent offers real openings and books the slot in the chat.' },
    price: { route: 'price', say: 'how much roughly?', out: [
      { c: 'ai', h: 'Depends on the system and your home, so our technician gives you a proper price. Want me to find a time for a quick call?' },
      { c: 'sys is-quiet', h: 'Yes: book it · No: one objection, then stop' }],
      s: 'No price is quoted. The agent offers the call instead.' },
    question: { route: 'question', say: 'do you do ducted as well?', out: [
      { c: 'ai', h: 'Yep, split and ducted. Want to grab a quick call so our technician can talk you through it?' },
      { c: 'sys is-quiet', h: 'Yes: book it · No: one objection, then stop' }],
      s: 'A short answer from the knowledge base, then an offer to book.' },
    human: { route: 'human', say: 'can someone call me', out: [
      { c: 'ai', h: 'No worries, someone from the team will reach out.' },
      { c: 'sys', h: 'Client notified · agent goes silent' }],
      s: 'One handoff message, then silence while the client is notified.' },
    stop: { route: 'stop', say: 'not interested', out: [
      { c: 'sys is-quiet', h: 'Conversation closed · nothing more is sent' }],
      s: 'A no is checked first, so nobody who says no gets pushed.' },
  };

  let timers = [], started = false;
  const later = (fn, t) => { RM ? fn() : timers.push(setTimeout(fn, t)); };
  const add = m => { const t = thread.querySelector('.typing'); if (t) t.remove(); const d = document.createElement('div'); d.className = 'cs3-msg ' + m.c; d.textContent = m.h; thread.appendChild(d); };
  const typing = () => { const d = document.createElement('div'); d.className = 'cs3-msg ai typing'; d.innerHTML = '<i></i><i></i><i></i>'; thread.appendChild(d); };

  const run = key => {
    started = true;
    timers.forEach(clearTimeout); timers = [];
    const r = REPLIES[key], hit = routes.findIndex(li => li.dataset.k === r.route);
    btns.forEach(b => { const on = b.dataset.r === key; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
    routes.forEach(li => li.classList.remove('is-check', 'is-pass', 'is-hit'));
    thread.innerHTML = ''; status.textContent = '';
    add(OPEN);
    later(() => add({ c: 'me', h: r.say }), 500);
    // checked top to bottom, first match wins
    const t0 = 950, step = 170;
    for (let i = 0; i <= hit; i++) {
      later(() => routes[i].classList.add('is-check'), t0 + i * step);
      later(() => { routes[i].classList.remove('is-check'); routes[i].classList.add(i === hit ? 'is-hit' : 'is-pass'); }, t0 + (i + 1) * step);
    }
    let t = t0 + (hit + 1) * step + 150;
    later(() => { status.textContent = r.s; }, t);
    r.out.forEach(m => {
      if (m.c === 'ai' && !RM) { later(typing, t); t += 850; }
      later(() => add(m), t); t += m.c === 'ai' ? 900 : 650;
    });
  };
  btns.forEach(b => b.addEventListener('click', () => run(b.dataset.r)));
  add(OPEN);
  if ('IntersectionObserver' in window && !RM) {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); if (!started) run('book'); } }, { threshold: .35 });
    io.observe(root);
  } else run('book');
})();
} catch (e) { console.error('[highlights] booking agent demo failed:', e); }

/* ---------- MK Sushi: the screen tips up as you scroll, cut-outs move at their own depth ---------- */
try {
(() => {
  'use strict';
  const stage = document.getElementById('mkStage');
  const G = window.gsap;
  if (!stage || !G || !window.ScrollTrigger || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rig = stage.querySelector('.mk-rig'), look = stage.querySelector('.mk-look'), plate = stage.querySelector('.mk-plate img');
  G.fromTo(rig, { rotationX: 34, y: 70, scale: .9 }, { rotationX: 0, y: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: stage, start: 'top 95%', end: 'top 22%', scrub: .6 } });
  G.fromTo(plate, { rotation: -38, scale: .72 }, { rotation: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: stage, start: 'top 80%', end: 'top 12%', scrub: .8 } });
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const ry = G.quickTo(look, 'rotationY', { duration: 1.1, ease: 'power3.out' }), rx = G.quickTo(look, 'rotationX', { duration: 1.1, ease: 'power3.out' });
    stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - .5) * 9); rx(-((e.clientY - r.top) / r.height - .5) * 6); });
    stage.addEventListener('pointerleave', () => { ry(0); rx(0); });
  }
})();
} catch (e) { console.error('[highlights] MK Sushi stage failed:', e); }

/* ---------- Shefer Air: one lead, before (push a call) vs after (collect details) ----------
   Edit PATHS to change the demo. Each event: t = ms from start. */
try {
(() => {
  'use strict';
  const root = document.getElementById('sfSim');
  if (!root) return;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = root) => r.querySelector(s);
  const $$ = (s, r = root) => Array.from(r.querySelectorAll(s));
  const browser = $('.cs3-browser'), page = $('[data-sf-page]'), thread = $('#sfThread');
  const steps = $$('#sfSteps li'), tagsEl = $('#sfTags'), status = $('#sfStatus');
  const toggles = $$('.cs2-toggle button'), replay = $('#sfReplay'), btnTxt = $('[data-sf-btn]');

  const PAGES = {
    before: `<span class="cs3-pill">Step 2 · Booking page (old)</span>
      <strong class="cs3-h">Book a call with our team.</strong>
      <div class="cs3-cal"><span class="cs3-days"><b>Mon</b><b class="is-on">Tue</b><b>Wed</b><b>Thu</b><b>Fri</b></span>
      <span class="cs3-slots"><b>9:00</b><b>10:00</b><b>11:30</b><b>2:00</b></span></div>
      <span class="cs3-left">Sam didn't want a call, so he closed the tab</span>`,
    after: `<span class="cs3-pill">Step 2 · Confirmation page</span>
      <strong class="cs3-h">Thanks Sam, your details are on their way.</strong>
      <span class="cs3-sub">Our tech will be in touch shortly to finalise your quote. No call to book.</span>
      <span class="cs3-pre"><i>✓ Split system</i><i>✓ House</i><i>✓ 2–4 weeks</i><i>✓ 4220</i> saved in GHL</span>
      <span class="cs3-done">✓ Lead captured · one conversion counted</span>`
  };
  const START = [
    { t: 0, step: 1, view: 'lp', status: 'Sam taps a Meta ad and lands on the quote page.' },
    { t: 1300, step: 2, status: 'He enters postcode 4220. It is inside the service area, so the quiz opens.' },
    { t: 2600, step: 3, tags: ['Split system', 'House', '2–4 weeks', '4220'], status: 'The quiz posts to a GHL webhook and creates his contact with every answer.' },
  ];
  const PATHS = {
    before: [...START,
      { t: 4000, step: 4, view: 'left', status: 'Old flow: straight to a calendar. Sam wanted a quote, not a call, so he leaves.' },
      { t: 5400, step: 5, msg: { c: 'sys is-bad', h: 'Team SMS: "New lead! Give them a call ASAP"' }, status: 'The team gets pressured to call, even though they follow up differently.' },
      { t: 6800, step: 6, typing: true },
      { t: 7800, msg: { c: 'ai', h: 'Hi Sam! Want to lock in a quick call? Grab a time here: <u>booking link</u>' }, status: 'The old agent was built to chase a booked call.' },
      { t: 9200, msg: { c: 'me', h: 'can you just send me a quote?' } },
      { t: 10000, typing: true },
      { t: 11000, msg: { c: 'ai', h: "Best way is a quick call! Here's the link again: <u>booking link</u>" } },
      { t: 12000, msg: { c: 'sys is-bad', h: 'No job details collected · lead goes cold' }, status: 'Every branch pointed at booking, so the technician gets nothing to quote from.' },
    ],
    after: [...START,
      { t: 4000, step: 4, view: 'booked', status: 'New flow: a clear confirmation page. No calendar, and the conversion is counted once.' },
      { t: 5400, step: 5, msg: { c: 'sys', h: 'Team SMS: "New lead: Sam · 04•• ••• •12" · push alert sent' }, status: 'The team gets a simple summary with his name and number. No call pressure.' },
      { t: 6800, step: 6, typing: true, status: 'The rebuilt agent collects the job details, one question at a time.' },
      { t: 7800, msg: { c: 'ai', h: "Hi Sam, thanks for your quote request! How many rooms are you looking to cool?" } },
      { t: 9000, msg: { c: 'me', h: '3 bedrooms and the lounge' }, tags: ['Split system', 'House', '2–4 weeks', '4220', '4 rooms'] },
      { t: 9600, typing: true },
      { t: 10600, msg: { c: 'ai', h: 'Got it. Is this a new install, or replacing an old system?' } },
      { t: 11800, msg: { c: 'me', h: 'replacing an old one' }, tags: ['Split system', 'House', '2–4 weeks', '4220', '4 rooms', 'Replacement'] },
      { t: 12400, typing: true },
      { t: 13400, msg: { c: 'ai', h: "Thanks! What's the property address, so our tech can finalise your quote?" } },
      { t: 14600, msg: { c: 'me', h: '12 Pacific Pde, Tweed Heads' }, tags: ['Split system', 'House', '2–4 weeks', '4220', '4 rooms', 'Replacement', 'Address'] },
      { t: 15400, ok: true, step: 6, msg: { c: 'sys', h: 'Details handed to the technician · no call pushed' }, status: 'The technician gets a lead with the job details ready to quote.' },
    ],
  };

  let path = root.dataset.path || 'after', timers = [], typingEl = null, started = false;
  const clear = () => { timers.forEach(clearTimeout); timers = []; };
  const dropTyping = () => { if (typingEl) { typingEl.remove(); typingEl = null; } };
  const addMsg = ({ c, h }) => {
    dropTyping();
    const d = document.createElement('div'); d.className = 'cs3-msg ' + c; d.innerHTML = h; thread.appendChild(d);
    while (thread.children.length > 6) thread.firstElementChild.remove();
  };
  const setTags = list => { tagsEl.innerHTML = list.map(t => `<span class="cs3-tag is-ok">${t}</span>`).join(''); };
  const apply = e => {
    if (e.view) browser.dataset.view = e.view;
    if (e.status) status.textContent = e.status;
    if (e.tags) setTags(e.tags);
    if (e.step) steps.forEach(li => {
      const n = +li.dataset.s;
      if (n < e.step) { li.classList.remove('is-on'); li.classList.add('is-done'); }
      if (n === e.step) { li.classList.add('is-on'); li.classList.toggle('is-ok', !!e.ok); }
    });
    if (e.typing && !RM) { dropTyping(); typingEl = document.createElement('div'); typingEl.className = 'cs3-msg ai typing'; typingEl.innerHTML = '<i></i><i></i><i></i>'; thread.appendChild(typingEl); }
    if (e.msg) addMsg(e.msg);
  };
  const reset = () => {
    clear(); dropTyping();
    page.innerHTML = PAGES[path];
    btnTxt.textContent = path === 'after' ? 'Send my details →' : 'Book my call →';
    thread.innerHTML = '<div class="cs3-msg sys is-quiet">No messages yet</div>';
    steps.forEach(li => { li.className = ''; });
    // in the old flow, the confirmation step did not exist
    steps[3].querySelector('strong').textContent = path === 'after' ? 'Confirmation page' : 'Calendar (old)';
    tagsEl.innerHTML = '';
  };
  const run = () => {
    reset(); started = true;
    const evs = PATHS[path];
    if (RM) { thread.innerHTML = ''; evs.forEach(apply); return; }
    evs.forEach(e => timers.push(setTimeout(() => { if (e === evs[0]) thread.innerHTML = ''; apply(e); }, e.t)));
  };

  toggles.forEach(b => b.addEventListener('click', () => {
    path = b.dataset.path; root.dataset.path = path;
    toggles.forEach(x => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
    run();
  }));
  replay.addEventListener('click', run);
  reset(); apply(PATHS[path][0]);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !started) run(); }, { threshold: .35 }).observe(root);
  } else run();
})();
} catch (e) { console.error('[highlights] Shefer Air demo failed:', e); }
