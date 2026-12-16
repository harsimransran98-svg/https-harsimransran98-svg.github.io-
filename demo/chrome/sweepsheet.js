/* SweepSheet demo: one click sweeps leads from three tabs into one sheet. All data is fictional.
   Everything is built with createElement/textContent (no innerHTML). */
(() => {
  'use strict';
  const { gsap, ScrollTrigger, MotionPathPlugin, Lenis } = window;
  gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);
  const $ = s => document.querySelector(s);
  const el = (t, c, txt) => { const n = document.createElement(t); if (c) n.className = c; if (txt != null) n.textContent = txt; return n; };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- fictional leads ---------- */
  const L = {
    1: { name: 'Aisha Rahman', company: 'Dunewell Logistics', email: 'aisha@dunewell.example', phone: '+971 50 214 7781', city: 'Dubai' },
    2: { name: 'Karan Mehta', company: 'Saffron Grid Foods', email: 'karan@saffrongrid.example', phone: '+91 98140 22631', city: 'Ludhiana' },
    3: { name: 'Omar Haddad', company: 'Bluekeel Marine', email: 'omar.h@bluekeel.example', phone: '+971 55 903 1146', city: 'Sharjah' },
    4: { name: 'Priya Nair', company: 'Tidepath Clinics', email: 'priya@tidepath.example', phone: '+971 52 618 0093', city: 'Abu Dhabi' },
    5: { name: 'Daniel Okafor', company: 'Copperline Studio', email: 'dan@copperline.example', phone: '+44 7700 900412', city: 'London' },
    6: { name: 'Meera Joshi', company: 'Northfold Realty', email: 'meera@northfold.example', phone: '+91 99880 41572', city: 'Chandigarh' },
    7: { name: 'Yusuf Al Amiri', company: 'Sandmark Auto', email: 'yusuf@sandmark.example', phone: '+971 56 377 2290', city: 'Dubai' },
    8: { name: 'Hannah Weiss', company: 'Brightkiln Ceramics', email: 'hannah@brightkiln.example', phone: '+49 151 2390 7714', city: 'Berlin' }
  };
  const TABS = [
    { name: 'Directory', url: 'tradedirectory.example/listings?city=dubai', title: 'Trade Directory · Featured suppliers', meta: '5 listings' },
    { name: 'Contact page', url: 'dunewell.example/contact · +3 more', title: 'Company contact pages', meta: '4 companies' },
    { name: 'Inbox', url: 'mail.example/inbox/enquiries', title: 'Enquiries', meta: '4 unread' }
  ];
  const COLS = ['name', 'company', 'email', 'phone', 'city'];

  /* a field span the sweep can find: data-lead + data-k */
  const F = (id, k) => { const s = el('span', 'f', L[id][k]); s.dataset.lead = id; s.dataset.k = k; return s; };
  const line = (...parts) => { const p = el('p'); parts.forEach(x => p.append(typeof x === 'string' ? document.createTextNode(x) : x)); return p; };
  const pages = [$('#p0'), $('#p1'), $('#p2')];
  pages.forEach((p, i) => { const h = el('div', 'pg-h'); h.append(el('b', null, TABS[i].title), el('span', null, TABS[i].meta)); p.append(h); });

  /* tab 0: directory cards (no emails here) */
  const cards = el('div', 'cards'); [1, 2, 3, 4, 7].forEach(id => { const c = el('article', 'lc'), h = el('h4'); h.append(F(id, 'company')); c.append(h, line('Contact: ', F(id, 'name')), line('Tel ', F(id, 'phone')), line(F(id, 'city'))); cards.append(c); }); pages[0].append(cards);
  /* tab 1: company contact pages */
  [[1, ['email']], [3, ['email']], [5, COLS], [6, COLS]].forEach(([id, ks]) => { const c = el('article', 'contact'), h = el('h4', null, L[id].company), dl = el('dl');
    const label = { name: 'Name', company: 'Company', email: 'Email', phone: 'Phone', city: 'Office' };
    ks.filter(k => k !== 'company').forEach(k => { const dd = el('dd'); dd.append(F(id, k)); dl.append(el('dt', null, label[k]), dd); });
    if (ks.includes('company')) { h.textContent = ''; h.append(F(id, 'company')); }
    c.append(h, dl); pages[1].append(c); });
  /* tab 2: enquiry emails */
  [[4, ['name', 'email']], [7, ['name', 'email']], [8, COLS], [2, ['name', 'email']]].forEach(([id, ks]) => { const m = el('article', 'mail'), av = el('span', 'av', L[id].name.split(' ').map(w => w[0]).join('').slice(0, 2)), b = el('div'), h = el('h4');
    h.append(ks.includes('name') ? F(id, 'name') : L[id].name, document.createTextNode(' · '), ks.includes('email') ? F(id, 'email') : '');
    const body = ks.length > 2 ? line('Hi, we are ', F(id, 'company'), ' in ', F(id, 'city'), '. Can you call me on ', F(id, 'phone'), '?') : line('Following up on our call about ' + L[id].company + '. Please send the quote here.');
    b.append(h, body); m.append(av, b); pages[2].append(m); });

  /* ---------- tabs ---------- */
  const tabBtns = [...document.querySelectorAll('.tab')], url = $('#url'); let cur = 0;
  const showTab = i => { cur = i; tabBtns.forEach((b, k) => { const on = k === i; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; pages[k].hidden = !on; }); url.textContent = TABS[i].url; };
  tabBtns.forEach((b, i) => { b.addEventListener('click', () => showTab(i)); b.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = (i + (e.key === 'ArrowRight' ? 1 : 2)) % 3; showTab(n); tabBtns[n].focus(); } }); });

  /* ---------- popup ---------- */
  const extBtn = $('#extBtn'), pop = $('#pop'), popList = $('#popList');
  TABS.forEach((t, i) => { const li = el('li'); li.append(document.createTextNode(t.name), el('span', null, pages[i].querySelectorAll('.f').length + ' fields')); popList.append(li); });
  const setPop = o => { pop.hidden = !o; extBtn.setAttribute('aria-expanded', String(o)); if (o) { extBtn.classList.add('used'); if (!reduced) gsap.fromTo(pop, { opacity: 0, scale: .9, y: -8 }, { opacity: 1, scale: 1, y: 0, duration: .45, ease: 'back.out(1.8)' }); $('#sweep').focus(); } };
  extBtn.addEventListener('click', () => setPop(pop.hidden));
  document.addEventListener('click', e => { if (!pop.hidden && !pop.contains(e.target) && !extBtn.contains(e.target)) setPop(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) { setPop(false); extBtn.focus(); } });

  /* ---------- sheet ---------- */
  const rowsEl = $('#rows'), sheetState = $('#sheetState'), csvBtn = $('#csv'), resetBtn = $('#reset'), sweepBtn = $('#sweep'), fly = $('#fly'), dedupe = $('#dedupe');
  let data = [], busy = false;
  const emptyRow = () => { rowsEl.textContent = ''; const tr = el('tr', 'empty'), td = el('td', null, 'Nothing here yet. Click the green SweepSheet icon, then Sweep.'); td.colSpan = 7; tr.append(td); rowsEl.append(tr); };
  emptyRow();
  function render(changedKey, isMerge) {
    rowsEl.textContent = '';
    data.forEach((r, i) => { const tr = el('tr'); if (r.key === changedKey) tr.className = isMerge ? 'new merged' : 'new'; tr.append(el('td', null, String(i + 1)));
      COLS.forEach(k => tr.append(el('td', null, r[k] || ''))); const td = el('td'); r.src.forEach(s => { td.append(el('span', 'src', s), document.createTextNode(' ')); }); tr.append(td); rowsEl.append(tr); });
    const last = rowsEl.querySelector('tr.new'); if (last) last.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
  }

  /* ---------- score ---------- */
  const S = { fields: 0, pastes: 0, dupes: 0 }, sF = $('#sFields'), sP = $('#sPastes'), sD = $('#sDupes'), sT = $('#sTime'), sM = $('#sManual');
  const paintScore = () => { sF.textContent = S.fields; sP.textContent = S.pastes; sD.textContent = S.dupes; };
  const SEC_PER_PASTE = 8; /* switch tab, select, copy, switch back, paste */

  /* ---------- the sweep ---------- */
  const wait = ms => new Promise(r => setTimeout(r, reduced ? 0 : ms));
  const sheetTarget = () => { const r = $('.sheet-scroll').getBoundingClientRect(); return { x: r.left + r.width * .5, y: r.top + 60 }; };
  function flyChip(span, delay) {
    if (reduced) return;
    const r = span.getBoundingClientRect(), t = sheetTarget(), c = el('span', 'chip', span.textContent); fly.append(c);
    const x0 = r.left, y0 = r.top, x1 = t.x - 40 + Math.random() * 80, y1 = t.y + Math.random() * 40, mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 120 - Math.random() * 80;
    gsap.fromTo(c, { x: x0, y: y0, scale: .6, opacity: 0 }, { motionPath: { path: [{ x: x0, y: y0 }, { x: mx, y: my }, { x: x1, y: y1 }], curviness: 1.4 }, scale: 1, opacity: 1, duration: .75, delay, ease: 'power2.in', onComplete: () => gsap.to(c, { opacity: 0, scale: .4, duration: .2, onComplete: () => c.remove() }) });
  }

  async function sweep() {
    if (busy) return; busy = true; sweepBtn.disabled = true; setPop(false); reset(true);
    const t0 = performance.now(), merge = dedupe.checked; sheetState.textContent = 'Sweeping…';
    for (let i = 0; i < 3; i++) {
      showTab(i); await wait(250);
      const spans = [...pages[i].querySelectorAll('.f')];
      spans.forEach((s, k) => { s.classList.add('hit'); flyChip(s, k * .05); });
      await wait(650 + spans.length * 50);
      /* group this tab's fields by lead, then add or merge rows one by one */
      const byLead = new Map(); spans.forEach(s => { const id = s.dataset.lead; if (!byLead.has(id)) byLead.set(id, {}); byLead.get(id)[s.dataset.k] = s.textContent; });
      for (const [id, rec] of byLead) {
        const key = merge ? 'L' + id : 'T' + i + 'L' + id; let row = data.find(r => r.key === key), isMerge = false;
        if (row) { isMerge = true; S.dupes++; COLS.forEach(k => { if (rec[k] && !row[k]) row[k] = rec[k]; }); row.src.push(TABS[i].name); }
        else { row = Object.assign({ key, src: [TABS[i].name] }, rec); data.push(row); }
        const n = Object.keys(rec).length; S.fields += n; S.pastes += n; paintScore(); render(key, isMerge); await wait(170);
      }
      spans.forEach(s => s.classList.replace('hit', 'gone'));
      const badge = $('#b' + i); badge.textContent = String(spans.length); badge.classList.add('on');
    }
    const secs = (performance.now() - t0) / 1000;
    sT.textContent = secs.toFixed(1) + ' s'; sM.textContent = Math.round(S.pastes * SEC_PER_PASTE / 60) + ' min';
    sheetState.textContent = data.length + ' leads · ' + S.fields + ' fields · ' + (merge ? S.dupes + ' duplicates merged' : 'duplicates kept');
    if (!reduced) gsap.fromTo('.score b', { scale: 1.35, color: '#B6F23A' }, { scale: 1, color: '', duration: .8, ease: 'elastic.out(1,.4)', stagger: .08 });
    csvBtn.disabled = resetBtn.disabled = false; sweepBtn.disabled = false; busy = false;
  }
  function reset(silent) {
    data = []; S.fields = S.pastes = S.dupes = 0; paintScore(); sT.textContent = '0 s'; sM.textContent = '0 min'; emptyRow();
    document.querySelectorAll('.f').forEach(s => s.classList.remove('hit', 'gone')); document.querySelectorAll('.badge').forEach(b => b.classList.remove('on'));
    csvBtn.disabled = resetBtn.disabled = true; if (!silent) { sheetState.textContent = 'Empty. Waiting for a sweep.'; showTab(0); extBtn.focus(); }
  }
  sweepBtn.addEventListener('click', sweep);
  resetBtn.addEventListener('click', () => reset(false));

  /* ---------- CSV download (with spreadsheet formula-injection guard) ---------- */
  const cell = v => { let s = String(v == null ? '' : v); if (/^[=@\-]/.test(s) || /^\+(?!\d)/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
  csvBtn.addEventListener('click', () => {
    const lines = [['Name', 'Company', 'Email', 'Phone', 'City', 'Source'].map(cell).join(',')].concat(data.map(r => COLS.map(k => cell(r[k])).concat(cell(r.src.join(' + '))).join(',')));
    const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }), a = el('a'); a.href = URL.createObjectURL(blob); a.download = 'sweepsheet-leads.csv'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  /* ---------- page motion ---------- */
  if (!reduced) {
    const lenis = new Lenis({ lerp: .1 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    gsap.from('h1 span', { yPercent: 60, opacity: 0, duration: .9, ease: 'expo.out', stagger: .12 });
    const hc = { v: 0 }; gsap.to(hc, { v: 437, duration: 1.6, ease: 'power3.out', onUpdate: () => { $('#heroCount').textContent = Math.round(hc.v); } });
    gsap.from('.cta-block > *', { y: 30, opacity: 0, stagger: .1, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '.cta-block', start: 'top 80%' } });
  }
  const mm = gsap.matchMedia();
  mm.add('(hover: hover) and (prefers-reduced-motion: no-preference)', () => {
    const on = [];
    document.querySelectorAll('.mag').forEach(b => { const s = b.querySelector('span'), mv = e => { const r = b.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; gsap.to(b, { x: x * .25, y: y * .35, duration: .45, ease: 'power3.out' }); if (s) gsap.to(s, { x: x * .1, duration: .45 }); }, lv = () => gsap.to([b, s].filter(Boolean), { x: 0, y: 0, duration: .8, ease: 'elastic.out(1,.32)' }); b.addEventListener('mousemove', mv); b.addEventListener('mouseleave', lv); on.push([b, mv, lv]); });
    return () => on.forEach(([b, mv, lv]) => { b.removeEventListener('mousemove', mv); b.removeEventListener('mouseleave', lv); });
  });
})();
