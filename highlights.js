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
