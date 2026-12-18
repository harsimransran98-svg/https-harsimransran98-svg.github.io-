/* PlotBook showcase — office laptop + site phone, synced live through localStorage. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const NS = 'http://www.w3.org/2000/svg';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'plotbook-v1';
  const PHONE = { w: 414, h: 868 }, LAPTOP = { w: 1400, h: 886 }, OVERLAP = 60;
  const stage = $('#stage'), phone = $('#phone'), laptop = $('#laptop');
  const phoneFrame = $('#phoneFrame'), laptopFrame = $('#laptopFrame'), chip = $('#syncChip');
  $('#year').textContent = new Date().getFullYear();
  const clock = () => { const d = new Date(); $('#clock').textContent = (d.getHours() % 12 || 12) + ':' + String(d.getMinutes()).padStart(2, '0'); };
  clock(); setInterval(clock, 20000);

  /* ---------- layout ---------- */
  const deskMQ = matchMedia('(min-width: 1000px)');
  function fit(dev, size, scale) {
    const sc = dev.querySelector('.scaler');
    sc.style.width = size.w * scale + 'px'; sc.style.height = size.h * scale + 'px';
    dev.querySelector('.frame').style.zoom = String(scale);
  }
  function layout() {
    if (!deskMQ.matches) { $$('.scaler, .frame').forEach(n => n.removeAttribute('style')); phone.style.marginLeft = ''; return; }
    const cs = getComputedStyle(stage);
    const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    const availH = Math.max(500, innerHeight - $('.head').offsetHeight - $('.intro').offsetHeight - padY - 40);
    const ps = Math.min(.82, availH * 1.04 / PHONE.h);
    const availW = stage.clientWidth - padX - (PHONE.w - OVERLAP) * ps;
    const ls = Math.min(availW / LAPTOP.w, (availH * .9) / LAPTOP.h, .8);
    fit(phone, PHONE, ps); fit(laptop, LAPTOP, ls);
    phone.style.marginLeft = -(OVERLAP * ps) + 'px';
  }

  /* ---------- mobile switch ---------- */
  $$('.switch button').forEach(b => b.addEventListener('click', () => {
    $$('.switch button').forEach(x => x.setAttribute('aria-selected', String(x === b)));
    phone.classList.toggle('on', b.dataset.dev === 'phone');
    laptop.classList.toggle('on', b.dataset.dev === 'laptop');
    const g = window.gsap; if (g && !reduced) g.from(b.dataset.dev === 'phone' ? phone : laptop, { opacity: 0, y: 16, duration: .4, clearProps: 'all' });
  }));

  /* ---------- sync: a dot travels from the device that changed to the other one ---------- */
  let flashT = 0;
  addEventListener('storage', e => {
    if (e.key !== KEY || !deskMQ.matches) return;
    chip.classList.add('flash'); clearTimeout(flashT); flashT = setTimeout(() => chip.classList.remove('flash'), 1300);
    travel(document.activeElement === phoneFrame);
  });
  function travel(fromPhone) {
    const g = window.gsap;
    if (!g || reduced || !window.MotionPathPlugin) return;
    const s = stage.getBoundingClientRect(), p = phone.querySelector('.screen').getBoundingClientRect(), l = laptop.querySelector('.screen').getBoundingClientRect();
    const a = { x: p.left - s.left + p.width * .5, y: p.top - s.top + p.height * .42 }, b = { x: l.left - s.left + l.width * .45, y: l.top - s.top + l.height * .3 };
    const [st, en] = fromPhone ? [a, b] : [b, a], mid = { x: (st.x + en.x) / 2, y: Math.min(st.y, en.y) - 110 };
    const path = $('#routePath'), dot = $('#routeDot');
    path.setAttribute('d', `M${st.x},${st.y} Q${mid.x},${mid.y} ${en.x},${en.y}`);
    g.killTweensOf([path, dot]);
    g.timeline()
      .set(dot, { x: 0, y: 0, opacity: 1 })
      .fromTo(path, { opacity: 0 }, { opacity: .8, duration: .2 })
      .to(dot, { duration: .9, ease: 'power2.inOut', motionPath: { path, align: path, alignOrigin: [.5, .5] } }, '<')
      .to([path, dot], { opacity: 0, duration: .35 });
  }

  /* ---------- reset (click twice) ---------- */
  const resetBtn = $('#resetBtn'), lbl = resetBtn.querySelector('.lbl');
  let armT = 0;
  const disarm = () => { resetBtn.classList.remove('armed'); lbl.textContent = 'Reset demo'; resetBtn.removeAttribute('aria-label'); };
  resetBtn.addEventListener('click', () => {
    if (!resetBtn.classList.contains('armed')) {
      resetBtn.classList.add('armed'); lbl.textContent = 'Click again to reset'; resetBtn.setAttribute('aria-label', 'Click again to reset the demo');
      armT = setTimeout(disarm, 3200); return;
    }
    clearTimeout(armT); disarm();
    try { localStorage.removeItem(KEY); } catch (e) { /* storage blocked */ }
    laptopFrame.src = 'plotbook-app.html?view=office&setup=skip&r=' + Date.now();
    phoneFrame.src = 'plotbook-app.html?view=site&r=' + Date.now();
  });

  /* ---------- magnetic buttons ---------- */
  if (matchMedia('(hover: hover)').matches && !reduced) $$('.mag').forEach(m => {
    m.addEventListener('mousemove', e => { const r = m.getBoundingClientRect(); m.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px, ${(e.clientY - r.top - r.height / 2) * .35}px)`; });
    m.addEventListener('mouseleave', () => { m.style.transform = ''; });
  });

  /* ---------- "how it works" plot map ---------- */
  const COL = { plan: '#CFC9B6', avail: '#22C55E', booked: '#F5B82E', sold: '#EF4444', resale: '#A855F7', hold: '#64748B' };
  const plots = [], newPlots = [];
  const rect = (g, x, y, w, hh) => { const r = document.createElementNS(NS, 'rect'); r.setAttribute('x', x); r.setAttribute('y', y); r.setAttribute('width', w); r.setAttribute('height', hh); r.setAttribute('rx', 2); r.setAttribute('fill', COL.plan); r.setAttribute('stroke', '#0E1712'); r.setAttribute('stroke-width', 1.4); g.append(r); return r; };
  const gP = $('#howPlots');
  [[18, 140], [168, 134]].forEach(([x0, wTot]) => {
    [22, 74, 156, 208].forEach(y => { for (let i = 0; i < 5; i++) plots.push(rect(gP, x0 + i * (wTot / 5), y, wTot / 5 - 2, 48)); });
  });
  const park = rect(gP, 18, 128, 126, 24); park.setAttribute('fill', '#9BD49A');
  const gN = $('#howNewPlots');
  [22, 74, 156, 208].forEach(y => { for (let i = 0; i < 2; i++) newPlots.push(rect(gN, 324 + i * 42, y, 40, 48)); });
  const seq = ['avail', 'booked', 'sold', 'avail', 'sold', 'booked', 'avail', 'sold', 'resale', 'avail', 'sold', 'sold', 'booked', 'avail', 'hold', 'sold', 'avail', 'booked', 'sold', 'avail', 'sold', 'avail', 'resale', 'booked', 'avail', 'sold', 'booked', 'avail', 'sold', 'avail', 'booked', 'sold', 'avail', 'sold', 'avail', 'booked', 'sold', 'avail', 'resale', 'sold'];
  const stages = [
    { cap: 'Day 1 · plotted', set: () => 'plan' },
    { cap: 'Launch · on sale', set: () => 'avail' },
    { cap: 'Month 3 · first bookings', set: i => (seq[i] === 'booked' || seq[i] === 'sold') && i % 3 ? 'booked' : 'avail' },
    { cap: 'Month 9 · selling fast', set: i => seq[i] === 'resale' ? 'sold' : seq[i] },
    { cap: 'Year 2 · resale market', set: i => seq[i] },
  ];
  const paint = k => { const st = stages[k]; plots.forEach((r, i) => r.setAttribute('fill', COL[st.set(i)])); $('#howCap').textContent = st.cap; };
  paint(1);

  /* ---------- motion ---------- */
  layout();
  addEventListener('resize', layout);
  addEventListener('load', layout);
  deskMQ.addEventListener('change', layout);
  const g = window.gsap;
  if (!g) return;
  if (window.ScrollTrigger) g.registerPlugin(window.ScrollTrigger);
  if (window.MotionPathPlugin) g.registerPlugin(window.MotionPathPlugin);
  const mm = g.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    if (window.Lenis) {
      const lenis = new window.Lenis({ duration: 1.05, smoothWheel: true });
      if (window.ScrollTrigger) lenis.on('scroll', window.ScrollTrigger.update);
      const tick = t => lenis.raf(t * 1000);
      g.ticker.add(tick); g.ticker.lagSmoothing(0);
    }
    if (!window.ScrollTrigger) return;
    g.from('.intro h1', { y: 30, opacity: 0, duration: .9, ease: 'power3.out' });
    g.from('.legend span', { y: 14, opacity: 0, duration: .5, stagger: .06, delay: .2, ease: 'back.out(2)' });
    g.from('.step', { y: 40, opacity: 0, rotation: 1.5, duration: .8, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.steps', start: 'top 85%' } });
    g.from('.ticks li', { x: -30, opacity: 0, duration: .6, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: '.ticks', start: 'top 85%' } });
    g.from('.bz-about > *', { y: 24, opacity: 0, duration: .7, stagger: .07, ease: 'power3.out', scrollTrigger: { trigger: '.bz-about', start: 'top 85%' } });
    /* scrubbed story: plots change status, a new parcel is bought, a pin walks to a plot */
    paint(0);
    const pin = $('#howPin'), last = { k: 0 };
    const tl = g.timeline({ scrollTrigger: { trigger: '.map-art', start: 'top 80%', end: 'bottom 25%', scrub: 1,
      onUpdate: self => { const k = Math.min(stages.length - 1, Math.floor(self.progress * 1.35 * stages.length)); if (k !== last.k) { last.k = k; paint(k); } } } });
    tl.fromTo(plots, { scale: .6, transformOrigin: '50% 50%', opacity: 0 }, { scale: 1, opacity: 1, stagger: .02, duration: .4 })
      .to('#howNew', { opacity: 1, duration: .3 }, '+=.6')
      .fromTo(newPlots, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, stagger: .05, duration: .3, onStart: () => newPlots.forEach(r => r.setAttribute('fill', COL.avail)) })
      .set(pin, { opacity: 1, x: 155, y: 292 })
      .to(pin, { duration: .8, ease: 'none', motionPath: { path: [{ x: 155, y: 292 }, { x: 155, y: 140 }, { x: 155, y: 64 }, { x: 196, y: 64 }] } });
  });
  mm.add('(min-width: 1000px) and (prefers-reduced-motion: no-preference)', () => {
    g.from('#laptop', { y: 60, opacity: 0, duration: 1.1, ease: 'power3.out', clearProps: 'transform,opacity' });
    g.from('#phone', { y: 90, x: 40, rotation: 4, opacity: 0, duration: 1.2, delay: .2, ease: 'power3.out', clearProps: 'transform,opacity' });
  });
})();
