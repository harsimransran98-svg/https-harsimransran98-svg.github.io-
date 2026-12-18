/* PlotBook: plot inventory, sales and site-visit app for land developers. Concept build by Bazozo Studio.
   All people, phone numbers and projects are fictional. Data lives in this browser (localStorage).
   Every piece of UI is built with createElement / textContent: no innerHTML anywhere. */
(() => {
  'use strict';
  const KEY = 'plotbook-v1';
  const qs = new URLSearchParams(location.search);
  const $ = s => document.querySelector(s);
  const NS = 'http://www.w3.org/2000/svg';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = () => innerWidth >= 900;

  /* ---------- tiny DOM helpers ---------- */
  function h(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    if (attrs) for (const k in attrs) { const v = attrs[k]; if (v == null || v === false) continue; if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (k === 'style') n.style.cssText = v; else n.setAttribute(k, v === true ? '' : v); }
    kids.flat().forEach(c => { if (c == null || c === false) return; n.append(c.nodeType ? c : document.createTextNode(String(c))); });
    return n;
  }
  function s(tag, attrs, ...kids) { const n = document.createElementNS(NS, tag); if (attrs) for (const k in attrs) if (attrs[k] != null) { if (k === 'text') n.textContent = attrs[k]; else if (k.startsWith('on')) n.addEventListener(k.slice(2), attrs[k]); else n.setAttribute(k, attrs[k]); } kids.flat().forEach(c => c && n.append(c)); return n; }
  const ICONS = {
    map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14', home: 'M3 11 12 4l9 7v9h-6v-6H9v6H3z', layers: 'M12 3 2 8l10 5 10-5-10-5zM2 13l10 5 10-5M2 18l10 5 10-5',
    users: 'M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 20v-2a4 4 0 0 0-3-3.9M16 2.1a4 4 0 0 1 0 7.8', wallet: 'M3 7h18v13H3zM3 7l2-4h12l2 4M16 13h2',
    plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', fit: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', gps: 'M12 2v3M12 19v3M2 12h3M19 12h3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
    search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5', filter: 'M3 5h18l-7 8v6l-4 2v-8z', share: 'M4 12v8h16v-8M12 3v12M7 8l5-5 5 5', wa: 'M3 21l1.6-4.8A8.5 8.5 0 1 1 8 19.6L3 21z',
    clock: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', doc: 'M14 3H6v18h12V7zM14 3v4h4M9 13h6M9 17h6', lock: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4', cmp: 'M9 3H4v18h5M15 3h5v18h-5M12 2v20',
    print: 'M6 9V3h12v6M6 18H4v-7h16v7h-2M6 14h12v7H6z', walk: 'M13 4a2 2 0 1 0 0-.01M10 21l2-6 3 3v3M8 11l3-3 3 1 2 3M11 8l-1 5', qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2v2h-2zM18 14h2v2h-2z',
    rupee: 'M6 4h12M6 9h12M6 4c6 0 9 1 9 5s-3 5-9 5l8 7', phone: 'M5 3h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 12l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z', edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
    split: 'M12 3v18M4 5h16v14H4z', merge: 'M4 5h16v14H4zM9 12h6M12 9l3 3-3 3', upload: 'M12 16V4M7 9l5-5 5 5M4 16v4h16v-4', land: 'M3 20h18M5 20l4-8 4 4 3-5 4 9', sat: 'M4 14l6-6M7 17l10-10M14 20l6-6M3 9l6-6',
    check: 'M5 12l5 5 9-10', x: 'M6 6l12 12M18 6 6 18', cal: 'M4 6h16v14H4zM4 10h16M9 3v4M15 3v4', receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6', tag: 'M3 12V3h9l9 9-9 9zM8 8h.01'
  };
  const ico = (n, size) => s('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', width: size, height: size, 'aria-hidden': 'true' }, s('path', { d: ICONS[n] || '' }));

  /* ---------- seeded random ---------- */
  function rng(seed) { let t = seed >>> 0; return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
  const DAY = 864e5, now = () => Date.now();

  /* ---------- units & money ---------- */
  const UNITS = {
    sqyd: { label: 'Sq yd', sub: 'gaj', per: 9, dec: 0 }, sqft: { label: 'Sq ft', sub: 'square feet', per: 1, dec: 0 }, sqm: { label: 'Sq m', sub: 'square metres', per: 10.7639, dec: 1 },
    marla: { label: 'Marla', sub: '272.25 sq ft', per: 272.25, dec: 2 }, kanal: { label: 'Kanal', sub: '20 marla', per: 5445, dec: 3 }, acre: { label: 'Acre', sub: '43,560 sq ft', per: 43560, dec: 3 }
  };
  const CURR = { INR: { sym: '₹', rate: 1, name: 'Indian rupee' }, AED: { sym: 'AED ', rate: 1 / 22.7, name: 'UAE dirham' }, USD: { sym: '$', rate: 1 / 83.5, name: 'US dollar' }, GBP: { sym: '£', rate: 1 / 106, name: 'British pound' }, EUR: { sym: '€', rate: 1 / 90, name: 'Euro' }, CAD: { sym: 'C$', rate: 1 / 61, name: 'Canadian dollar' }, AUD: { sym: 'A$', rate: 1 / 55, name: 'Australian dollar' } };
  const cfg = () => (S && S.settings) || { unit: 'sqyd', currency: 'INR' };
  const U = () => UNITS[cfg().unit] || UNITS.sqyd, C = () => CURR[cfg().currency] || CURR.INR;
  const metric = () => cfg().unit === 'sqm';
  const len = ft => metric() ? (ft * .3048).toFixed(1).replace(/\.0$/, '') + ' m' : Math.round(ft) + ' ft';
  const lenN = ft => metric() ? +(ft * .3048).toFixed(1) : Math.round(ft);
  const area = sqft => { const u = U(), v = sqft / u.per; return v.toLocaleString('en-IN', { maximumFractionDigits: u.dec, minimumFractionDigits: 0 }) + ' ' + u.label.toLowerCase(); };
  function money(inr, full) {
    const c = C(), v = inr * c.rate;
    if (cfg().currency === 'INR' && !full) { if (v >= 1e7) return '₹' + (v / 1e7).toFixed(2).replace(/\.?0+$/, '') + ' Cr'; if (v >= 1e5) return '₹' + (v / 1e5).toFixed(1).replace(/\.0$/, '') + ' L'; return '₹' + Math.round(v).toLocaleString('en-IN'); }
    if (!full && v >= 1e6) return c.sym + (v / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M'; if (!full && v >= 1e4) return c.sym + (v / 1e3).toFixed(0) + 'K';
    return c.sym + Math.round(v).toLocaleString(cfg().currency === 'INR' ? 'en-IN' : 'en-US');
  }
  const ratePerUnit = rSqft => money(rSqft * U().per, true) + ' / ' + U().label.toLowerCase();
  const fmtDate = t => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const fmtShort = t => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const initials = n => (n || '?').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const maskPhone = p => p ? p.slice(0, 6) + ' ••• ' + p.slice(-2) : '';

  /* ---------- language (labels) ---------- */
  const L10N = { en: { home: 'Home', map: 'Map', projects: 'Projects', leads: 'Leads', money: 'Money' }, hi: { home: 'होम', map: 'नक्शा', projects: 'प्रोजेक्ट', leads: 'लीड्स', money: 'पैसा' }, pa: { home: 'ਹੋਮ', map: 'ਨਕਸ਼ਾ', projects: 'ਪ੍ਰੋਜੈਕਟ', leads: 'ਲੀਡਾਂ', money: 'ਪੈਸਾ' } };
  const t = k => (L10N[S.settings.lang] || L10N.en)[k] || L10N.en[k];

  /* ---------- seed data ---------- */
  const NAMES = ['Harpreet Kaur', 'Rajiv Malhotra', 'Simran Gill', 'Amit Verma', 'Gurpreet Sandhu', 'Neha Bansal', 'Vikram Sethi', 'Manpreet Dhillon', 'Rohit Kapoor', 'Anjali Mehra', 'Jaswinder Brar', 'Karan Arora', 'Pooja Chawla', 'Sandeep Grewal', 'Ritu Saini', 'Arjun Bedi', 'Navdeep Sidhu', 'Meenakshi Rao', 'Tarun Khanna', 'Kirandeep Virk', 'Deepak Jindal', 'Sukhjit Mann', 'Ishita Goyal', 'Balwinder Cheema'];
  const TEAM = [{ id: 'u1', name: 'Gurdeep Singh', role: 'owner' }, { id: 'u2', name: 'Aman Thakur', role: 'agent' }, { id: 'u3', name: 'Sonia Bhatia', role: 'agent' }, { id: 'u4', name: 'Pardeep Kumar', role: 'accountant' }];
  const ROLES = { owner: { label: 'Owner', desc: 'Sees everything: prices, cost, dues, team.' }, agent: { label: 'Sales agent', desc: 'Map, plots, holds, bookings and leads. No cost price or company accounts.' }, accountant: { label: 'Accountant', desc: 'Payments, receipts, dues and reminders.' } };
  const phoneFor = r => '+91 9' + String(Math.floor(r() * 9e8 + 1e8)).slice(0, 4) + ' ' + String(Math.floor(r() * 9e5 + 1e5));

  /* Build a project layout. Coordinates are in feet. Blocks sit in two columns either side of a central avenue;
     each block is two back-to-back rows of plots, the top row faces north (road above), the bottom row south. */
  function layout(cfg, seed) {
    const r = rng(seed), R = cfg.road, A = cfg.avenue, pw = cfg.pw, pd = cfg.pd, cols = cfg.cols, bw = cols * pw, bh = 2 * pd;
    const plots = [], roads = [], parks = [], labels = [];
    const W = R + bw + A + bw + R, rows = cfg.rows, Hh = R + rows * (bh + R);
    const avenueX = R + bw + A / 2;
    roads.push({ x: R + bw, y: 0, w: A, h: Hh, name: cfg.avenueName || 'Main avenue', v: true });
    for (let i = 0; i <= rows; i++) roads.push({ x: 0, y: i * (bh + R), w: W, h: R, name: i === 0 ? '' : (cfg.roadW ? cfg.roadW + ' ft road' : '') });
    roads.push({ x: 0, y: 0, w: R, h: Hh }); roads.push({ x: W - R, y: 0, w: R, h: Hh });
    let letter = 0;
    for (let row = 0; row < rows; row++) for (let col = 0; col < 2; col++) {
      const bx = col === 0 ? R : R + bw + A, by = R + row * (bh + R), blk = String.fromCharCode(65 + letter++);
      if (cfg.park && cfg.park[0] === row && cfg.park[1] === col) { parks.push({ x: bx, y: by, w: bw, h: bh, name: cfg.parkName || 'Central park' }); letter--; continue; }
      const slant = cfg.slant && row === rows - 1 && col === 1 ? cfg.slant : 0;
      for (let half = 0; half < 2; half++) for (let c = 0; c < cols; c++) {
        const x0 = bx + c * pw, x1 = x0 + pw, top = half === 0;
        let y0 = by + (top ? 0 : pd), y1 = y0 + pd, poly;
        if (!top && slant) { const cut0 = slant * (c / cols), cut1 = slant * ((c + 1) / cols); poly = [[x0, y0], [x1, y0], [x1, y1 - cut1], [x0, y1 - cut0]]; }
        else poly = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
        const n = half * cols + c + 1, corner = c === 0 || c === cols - 1;
        const parkFacing = cfg.park && ((top && cfg.park[0] === row - 1 && cfg.park[1] === col) || (!top && cfg.park[0] === row + 1 && cfg.park[1] === col));
        plots.push({ id: cfg.id + '-' + blk + n, no: blk + '-' + n, block: blk, poly, facing: top ? 'North' : 'South', corner, parkFacing: !!parkFacing, road: top ? (row === 0 ? cfg.road : cfg.road) : cfg.road, front: top ? [ (x0 + x1) / 2, by - R / 2 ] : [ (x0 + x1) / 2, by + bh + R / 2 ], rnd: r() });
      }
    }
    const boundary = [[0, 0], [W, 0], [W, Hh - (cfg.slant || 0)], [W - R - bw, Hh], [0, Hh]];
    if (!cfg.slant) boundary.splice(2, 2, [W, Hh]);
    return { plots, roads, parks, labels, bounds: [0, 0, W, Hh], boundary, gate: [avenueX, Hh], avenueX, R };
  }
  const polyArea = p => Math.abs(p.reduce((a, [x, y], i) => { const [x2, y2] = p[(i + 1) % p.length]; return a + x * y2 - x2 * y; }, 0) / 2);
  const sides = p => p.map(([x, y], i) => { const [x2, y2] = p[(i + 1) % p.length]; return Math.hypot(x2 - x, y2 - y); });
  const centroid = p => [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length];

  function makeSchedule(total, start, r, paidShare) {
    const sch = [{ due: start, amt: Math.round(total * .25), label: 'Booking (25%)' }]; const rest = total - sch[0].amt;
    for (let i = 1; i <= 6; i++) sch.push({ due: start + i * 90 * DAY, amt: Math.round(rest / 6), label: 'Instalment ' + i });
    let paid = 0; const target = total * paidShare; sch.forEach(x => { if (paid + x.amt <= target + 1) { x.paid = true; paid += x.amt; } });
    return sch;
  }
  function seed() {
    const r = rng(77);
    const PDEF = [
      { id: 'gm', name: 'Green Meadows Enclave', location: 'Kharar Road, Mohali', status: 'ongoing', rate: 4300, cfg: { cols: 8, rows: 3, pw: 30, pd: 60, road: 30, avenue: 40, park: [1, 0], slant: 26, avenueName: 'Meadows Avenue', roadW: 30 }, mix: { sold: .42, booked: .14, resale: .06, hold: .05 }, progress: [['Roads', 85], ['Sewer & water', 70], ['Electricity', 60], ['Boundary wall', 100], ['Park & gate', 40]], launched: 380 },
      { id: 'sf', name: 'Sunrise Farms Phase 1', location: 'Banur, Patiala district', status: 'planned', rate: 2100, cfg: { cols: 5, rows: 2, pw: 50, pd: 90, road: 40, avenue: 50, avenueName: 'Sunrise Drive', roadW: 40 }, mix: { sold: .0, booked: .08, resale: 0, hold: .1 }, progress: [['Demarcation', 100], ['Roads', 10], ['Electricity', 0], ['Boundary wall', 25]], launched: 40 },
      { id: 'ra', name: 'Royal Avenue', location: 'Sector 115, Landran', status: 'soldout', rate: 5200, cfg: { cols: 9, rows: 3, pw: 25, pd: 50, road: 30, avenue: 40, avenueName: 'Royal Boulevard', roadW: 30 }, mix: { sold: .78, booked: .08, resale: .12, hold: 0 }, progress: [['Roads', 100], ['Sewer & water', 100], ['Electricity', 100], ['Boundary wall', 100], ['Club house', 90]], launched: 900 }
    ];
    const projects = [], plots = {}, leads = [], receipts = [], activity = [];
    let nameI = 0; const nextName = () => NAMES[nameI++ % NAMES.length];
    PDEF.forEach((d, pi) => {
      const lay = layout(Object.assign({ id: d.id }, d.cfg), 11 + pi * 7);
      const parcels = [{ id: d.id + '-p1', khasra: 'Khasra ' + (110 + pi * 37) + '/' + (2 + pi) + ', ' + (111 + pi * 37) + '/1', sqft: polyArea(lay.boundary), seller: ['Bhupinder Singh & family', 'Jagir Kaur', 'Sohan Lal Trust'][pi], cost: Math.round(polyArea(lay.boundary) * d.rate * .34), date: now() - (d.launched + 120) * DAY, poly: lay.boundary }];
      projects.push({ id: d.id, name: d.name, location: d.location, status: d.status, rate: d.rate, cfg: d.cfg, geo: { roads: lay.roads, parks: lay.parks, bounds: lay.bounds, boundary: lay.boundary, gate: lay.gate, avenueX: lay.avenueX, R: lay.R }, parcels, progress: d.progress.map(([k, v]) => ({ k, v })), launched: now() - d.launched * DAY, nextBlock: String.fromCharCode(65 + lay.plots.reduce((m, p) => Math.max(m, p.block.charCodeAt(0) - 65), 0) + 1) });
      plots[d.id] = lay.plots.map(p => {
        const sq = polyArea(p.poly), prem = (p.corner ? 1.1 : 1) * (p.parkFacing ? 1.05 : 1), price = Math.round(sq * d.rate * prem / 1000) * 1000;
        let st = 'avail', acc = 0; for (const k of ['sold', 'booked', 'resale', 'hold']) { acc += d.mix[k]; if (p.rnd < acc) { st = k; break; } }
        const pl = { id: p.id, no: p.no, block: p.block, poly: p.poly, facing: p.facing, corner: p.corner, parkFacing: p.parkFacing, road: p.road, front: p.front, status: st, price, history: [{ t: now() - d.launched * DAY, e: 'Plot created in layout', by: 'Gurdeep Singh' }], docs: [] };
        if (st === 'hold') { const n = nextName(); pl.holdBy = n; pl.holdUntil = now() + (6 + r() * 40) * 3600e3; pl.history.push({ t: now() - 4 * 3600e3, e: 'Held 48 h for ' + n, by: 'Aman Thakur' }); leads.push({ id: 'l' + leads.length, name: n, phone: phoneFor(r), status: 'visited', plots: [pl.id], project: d.id, budget: price, agent: 'Aman Thakur', follow: now() + (r() * 2) * DAY, note: 'Liked the plot, discussing with family', created: now() - 2 * DAY }); }
        if (st === 'sold' || st === 'booked' || st === 'resale') {
          const n = nextName(), sold = now() - (20 + r() * (d.launched - 20)) * DAY, share = st === 'booked' ? .25 : (r() < .55 ? 1 : .4 + r() * .45);
          pl.owner = n; pl.phone = phoneFor(r); pl.agent = r() < .5 ? 'Aman Thakur' : 'Sonia Bhatia'; pl.soldAt = sold; pl.schedule = makeSchedule(price, sold, r, share);
          pl.history.push({ t: sold, e: (st === 'booked' ? 'Booked by ' : 'Sold to ') + n + ' · token ' + money(Math.round(price * .1)), by: pl.agent });
          pl.schedule.filter(x => x.paid).forEach((x, i) => receipts.push({ id: 'r' + receipts.length, plot: pl.id, project: d.id, who: n, amt: x.amt, t: x.due + i * 3600e3, mode: ['UPI', 'Cheque', 'Bank transfer', 'Cash'][Math.floor(r() * 4)] }));
          pl.docs = st === 'booked' ? [['Booking form', 'signed'], ['Allotment letter', 'pending']] : [['Allotment letter', 'issued'], ['Sale deed / registry', share >= 1 ? 'registered' : 'after full payment'], ['NOC & no-dues', share >= 1 ? 'issued' : 'pending']];
          if (st === 'resale') { pl.ask = Math.round(price * (1.18 + r() * .35) / 1000) * 1000; pl.history.push({ t: now() - (2 + r() * 20) * DAY, e: n + ' listed it for resale at ' + money(pl.ask), by: 'Sonia Bhatia' }); pl.schedule.forEach(x => x.paid = true); }
        }
        return pl;
      });
    });
    /* extra leads at different stages */
    [['new', 'Called from the site board QR', 1], ['negotiating', 'Wants 2 adjoining plots, asked for 5% off', 0], ['new', 'Instagram enquiry, budget around 45 L', 2], ['visited', 'Came with father, prefers corner plot', -1], ['lost', 'Bought elsewhere', -6], ['negotiating', 'NRI, needs video call walk-through', 3]].forEach(([st, note, f], i) => {
      const pid = ['gm', 'sf', 'gm', 'gm', 'ra', 'sf'][i], av = plots[pid].filter(p => p.status === 'avail');
      leads.push({ id: 'l' + leads.length, name: nextName(), phone: phoneFor(r), status: st, plots: av.slice(i, i + (i === 1 ? 2 : 1)).map(p => p.id), project: pid, budget: 3500000 + Math.round(r() * 60) * 100000, agent: i % 2 ? 'Sonia Bhatia' : 'Aman Thakur', follow: now() + f * DAY, note, created: now() - (3 + i * 2) * DAY });
    });
    activity.push({ t: now() - 3600e3, e: 'Sonia Bhatia held plot B-6 for a visitor' }, { t: now() - 5 * 3600e3, e: 'Pardeep Kumar recorded ' + money(612000) + ' from Rajiv Malhotra' }, { t: now() - 26 * 3600e3, e: 'Gurdeep Singh updated roads progress to 85%' });
    return { v: 1, settings: { unit: 'sqyd', currency: 'INR', company: 'Sandhu Land Developers', lang: 'en', setup: false, commission: 2 }, role: 'owner', visitor: false, projects, plots, leads, receipts, activity, team: TEAM };
  }

  /* ---------- state ---------- */
  let S;
  function load() { try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; } if (!S || S.v !== 1) S = seed(); expireHolds(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Storage is full: the uploaded layout image was not saved.'); } }
  function expireHolds() { Object.values(S.plots).flat().forEach(p => { if (p.status === 'hold' && p.holdUntil < now()) { p.status = 'avail'; p.history.push({ t: now(), e: 'Hold expired, back on sale', by: 'PlotBook' }); delete p.holdUntil; delete p.holdBy; } }); }
  const proj = id => S.projects.find(p => p.id === id);
  const plotsOf = id => S.plots[id] || [];
  const findPlot = id => { for (const k in S.plots) { const p = S.plots[k].find(x => x.id === id); if (p) return [p, proj(k)]; } return [null, null]; };
  const paid = p => (p.schedule || []).filter(x => x.paid).reduce((a, x) => a + x.amt, 0);
  const sqftOf = p => polyArea(p.poly);
  const can = what => { const r = S.role; if (S.visitor) return what === 'share'; return ({ cost: r === 'owner', money: r !== 'agent', leads: r !== 'accountant', sell: r !== 'accountant', pay: r !== 'agent', edit: r === 'owner', team: r === 'owner' })[what] ?? true; };
  const STAT = { avail: 'Available', booked: 'Booked', sold: 'Sold', resale: 'For resale', hold: 'On hold' };
  const SCOL = { avail: '#22C55E', booked: '#F5B82E', sold: '#EF4444', resale: '#A855F7', hold: '#64748B' };
  const log = e => { S.activity.unshift({ t: now(), e }); S.activity = S.activity.slice(0, 40); };
  const me = () => (S.team.find(u => u.role === S.role) || TEAM[0]).name;

  /* ---------- toast ---------- */
  let tt; function toast(msg) { const n = $('#toast'); n.textContent = msg; n.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => n.classList.remove('on'), 2600); }

  /* ---------- navigation ---------- */
  const VIEWS = [['home', 'home'], ['map', 'map'], ['projects', 'layers'], ['leads', 'users'], ['money', 'wallet']];
  let view = qs.get('view') === 'office' || (wide() && qs.get('view') !== 'site') ? 'home' : 'map', curProj = qs.get('p') && S === undefined ? null : null;
  function navAllowed(v) { if (v === 'leads') return can('leads'); if (v === 'money') return can('money'); return true; }
  function renderNav() {
    const nav = $('#nav'); nav.textContent = '';
    VIEWS.forEach(([v, i]) => { if (!navAllowed(v)) return; const b = h('button', { type: 'button', 'aria-current': view === v ? 'page' : null, onclick: () => go(v) }, ico(i), h('span', { text: t(v) }));
      if (v === 'leads') { const due = S.leads.filter(l => l.status !== 'lost' && l.status !== 'booked' && l.follow < now() + DAY).length; if (due) b.append(h('b', { class: 'badge', text: due })); }
      if (v === 'money') { const od = overdue().length; if (od) b.append(h('b', { class: 'badge', text: od })); }
      nav.append(b); });
    $('#coName').textContent = S.settings.company;
    $('#visBtn').setAttribute('aria-pressed', String(S.visitor));
  }
  function go(v, opts) { if (!navAllowed(v)) v = 'map'; view = v; closeSheet(); render(opts); }
  function render(opts) {
    renderNav(); const main = $('#main'); main.textContent = '';
    const fn = { home: vHome, map: vMap, projects: vProjects, leads: vLeads, money: vMoney }[view] || vMap;
    main.append(fn(opts || {}));
    if (!reduced && window.gsap && view !== 'map') gsap.from(main.querySelectorAll('.card, .kpi, .li'), { y: 14, opacity: 0, duration: .45, stagger: .025, ease: 'power3.out' });
  }

  /* ============================== MAP ============================== */
  let M = { vb: null, svg: null, wrap: null, sat: false, gps: false, sel: null, filter: { st: new Set(Object.keys(STAT)), q: '', minA: 0, corner: false, park: false }, showF: false, cmp: [] };
  function vMap(opts) {
    if (!curProj || !proj(curProj)) curProj = S.projects[0].id;
    const P = proj(curProj), root = h('div', { class: 'view map-view' });
    const wrap = h('div', { class: 'map-wrap' + (M.sat ? ' sat' : '') }); M.wrap = wrap;
    const svg = s('svg', { class: 'map', role: 'img', 'aria-label': 'Plot map of ' + P.name }); M.svg = svg; wrap.append(svg);
    const sel = h('select', { class: 'proj-sel', 'aria-label': 'Project', onchange: e => { curProj = e.target.value; M.sel = null; M.cmp = []; render(); } }, S.projects.map(p => h('option', { value: p.id, selected: p.id === curProj ? true : null, text: p.name })));
    const seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Map style' }, h('button', { type: 'button', 'aria-pressed': String(!M.sat), onclick: () => { M.sat = false; render(); } , text: 'Plan' }), h('button', { type: 'button', 'aria-pressed': String(M.sat), onclick: () => { M.sat = true; render(); }, text: 'Satellite' }));
    const q = h('input', { type: 'search', placeholder: can('cost') || !S.visitor ? 'Plot no. or owner name' : 'Plot number', value: M.filter.q, 'aria-label': 'Search plots', oninput: e => { M.filter.q = e.target.value; paintPlots(); const hit = plotsOf(curProj).filter(match); if (e.target.value && hit.length === 1) select(hit[0].id, true); } });
    const fb = h('button', { class: 'fbtn' + (M.showF ? ' on' : ''), type: 'button', 'aria-expanded': String(M.showF), onclick: () => { M.showF = !M.showF; render(); } }, ico('filter'), 'Filter');
    root.append(wrap, h('div', { class: 'mapbar' }, sel, seg), h('div', { class: 'search' }, ico('search'), q, fb));
    root.querySelector('.search > svg').setAttribute('class', 'sico');
    if (M.showF) root.append(filterPanel());
    if (M.sat) root.append(h('p', { class: 'satnote', text: 'Demo aerial · live app uses Google / Mapbox satellite tiles + GPS' }));
    /* legend with live counts (tap to show/hide a status) */
    const counts = {}; plotsOf(curProj).forEach(p => counts[p.status] = (counts[p.status] || 0) + 1);
    root.append(h('div', { class: 'legend', role: 'group', 'aria-label': 'Plot status filter' }, Object.keys(STAT).map(k => h('button', { type: 'button', 'aria-pressed': String(M.filter.st.has(k)), onclick: e => { M.filter.st.has(k) ? M.filter.st.delete(k) : M.filter.st.add(k); e.currentTarget.setAttribute('aria-pressed', String(M.filter.st.has(k))); paintPlots(); } }, h('i', { style: 'background:' + SCOL[k] }), STAT[k] + ' ', h('b', { text: counts[k] || 0 })))));
    root.append(h('div', { class: 'zoom' },
      h('button', { type: 'button', 'aria-label': 'Zoom in', onclick: () => zoomBy(1.6) }, ico('plus')), h('button', { type: 'button', 'aria-label': 'Zoom out', onclick: () => zoomBy(1 / 1.6) }, ico('minus')),
      h('button', { type: 'button', 'aria-label': 'Fit whole project', onclick: () => fit(true) }, ico('fit')),
      h('button', { class: 'gps-b' + (M.gps ? ' on' : ''), type: 'button', 'aria-pressed': String(M.gps), 'aria-label': 'Show my location', onclick: e => { M.gps = !M.gps; e.currentTarget.classList.toggle('on', M.gps); e.currentTarget.setAttribute('aria-pressed', String(M.gps)); drawMap(); toast(M.gps ? 'You are at the main gate (demo GPS)' : 'Location off'); } }, ico('gps'))));
    if (M.cmp.length) root.append(h('div', { class: 'tray' }, h('span', { text: M.cmp.length + ' plot' + (M.cmp.length > 1 ? 's' : '') + ' to compare' }), h('button', { type: 'button', onclick: openCompare, text: 'Compare' }), h('button', { class: 'x', type: 'button', 'aria-label': 'Clear compare', onclick: () => { M.cmp = []; render(); } }, ico('x', 18))));
    const needFit = !M.vb || M.vbProj !== curProj; requestAnimationFrame(() => { drawMap(); if (opts.select) select(opts.select, true); else if (needFit) fit(false); else applyVB(); if (opts.flash) flashPlots(opts.flash); });
    bindPanZoom(wrap);
    return root;
  }
  function filterPanel() {
    const f = M.filter, maxA = Math.max(...plotsOf(curProj).map(sqftOf)), u = U();
    const out = h('span', { class: 'num', text: f.minA ? 'from ' + area(f.minA) : 'any size' });
    return h('div', { class: 'filters' },
      h('label', { text: 'Plot type' }), h('div', { class: 'chips' },
        h('button', { class: 'chip', type: 'button', 'aria-pressed': String(f.corner), onclick: e => { f.corner = !f.corner; e.currentTarget.setAttribute('aria-pressed', String(f.corner)); paintPlots(); }, text: 'Corner' }),
        h('button', { class: 'chip', type: 'button', 'aria-pressed': String(f.park), onclick: e => { f.park = !f.park; e.currentTarget.setAttribute('aria-pressed', String(f.park)); paintPlots(); }, text: 'Park facing' }),
        ['North', 'South'].map(d => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(f.face === d), onclick: () => { f.face = f.face === d ? null : d; render(); }, text: d + ' facing' }))),
      h('label', { text: 'Minimum size (' + u.label.toLowerCase() + ')' }), h('div', { class: 'range' }, h('input', { type: 'range', min: 0, max: Math.ceil(maxA), step: 10, value: f.minA, 'aria-label': 'Minimum plot size', oninput: e => { f.minA = +e.target.value; out.textContent = f.minA ? 'from ' + area(f.minA) : 'any size'; paintPlots(); } }), out));
  }
  function match(p) {
    const f = M.filter; if (!f.st.has(p.status)) return false; if (f.corner && !p.corner) return false; if (f.park && !p.parkFacing) return false; if (f.face && p.facing !== f.face) return false; if (f.minA && sqftOf(p) < f.minA) return false;
    if (f.q) { const q = f.q.toLowerCase().trim(); const ownerHit = !S.visitor && p.owner && p.owner.toLowerCase().includes(q); if (!p.no.toLowerCase().includes(q) && !ownerHit) return false; }
    return true;
  }
  /* procedural aerial texture for the satellite view (demo only; a live build uses real map tiles) */
  const satCache = {};
  function satTexture(P) {
    if (satCache[P.id]) return satCache[P.id];
    const [, , W, Hh] = P.geo.bounds, pad = 200, sc = Math.min(1, 1500 / (W + 2 * pad)), cw = Math.round((W + 2 * pad) * sc), ch = Math.round((Hh + 2 * pad) * sc);
    const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const c = cv.getContext('2d'), r = rng(P.id.charCodeAt(0) * 31);
    c.fillStyle = '#6E7048'; c.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 26; i++) { c.save(); c.translate(r() * cw, r() * ch); c.rotate((r() - .5) * .3); c.fillStyle = ['#7C7A4E', '#5E6B3E', '#8B8256', '#68703F', '#9A8E62'][i % 5]; c.globalAlpha = .7; c.fillRect(-r() * 300, -r() * 200, 200 + r() * 400, 120 + r() * 260); c.restore(); }
    c.globalAlpha = 1; c.fillStyle = '#A8997A'; c.beginPath(); P.geo.boundary.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo']((x + pad) * sc, (y + pad) * sc)); c.closePath(); c.fill();
    const img = c.getImageData(0, 0, cw, ch), d = img.data; for (let i = 0; i < d.length; i += 4) { const n = (r() - .5) * 34; d[i] += n; d[i + 1] += n; d[i + 2] += n * .8; } c.putImageData(img, 0, 0);
    for (let i = 0; i < 260; i++) { const x = r() * cw, y = r() * ch, inside = x > pad * sc && x < (W + pad) * sc && y > pad * sc && y < (Hh + pad) * sc; if (inside && r() < .85) continue; c.fillStyle = 'rgba(' + (30 + r() * 20) + ',' + (60 + r() * 30) + ',30,.85)'; c.beginPath(); c.arc(x, y, 3 + r() * 9, 0, 7); c.fill(); }
    satCache[P.id] = { url: cv.toDataURL('image/jpeg', .8), x: -pad, y: -pad, w: W + 2 * pad, h: Hh + 2 * pad };
    return satCache[P.id];
  }
  function drawMap() {
    const P = proj(curProj), svg = M.svg; if (!svg) return; svg.textContent = '';
    svg.setAttribute('class', 'map' + (M.sat ? ' sat-on' : ''));
    const [, , W, Hh] = P.geo.bounds, g = s('g');
    if (M.sat) { const t = satTexture(P); g.append(s('image', { href: t.url, x: t.x, y: t.y, width: t.w, height: t.h, preserveAspectRatio: 'none' })); }
    else { for (let x = -400; x < W + 400; x += 50) g.append(s('line', { class: 'grid-l', x1: x, y1: -400, x2: x, y2: Hh + 400 })); for (let y = -400; y < Hh + 400; y += 50) g.append(s('line', { class: 'grid-l', x1: -400, y1: y, x2: W + 400, y2: y })); }
    (P.extraRoads || []).concat(P.geo.roads).forEach(r => { g.append(s('rect', { class: 'road', x: r.x, y: r.y, width: r.w, height: r.h })); });
    P.geo.roads.filter(r => r.v).forEach(r => { g.append(s('line', { class: 'road-l', x1: r.x + r.w / 2, y1: 0, x2: r.x + r.w / 2, y2: r.h })); g.append(s('text', { class: 'lbl-road', x: r.x + r.w / 2 + 4, y: r.h * .5, transform: 'rotate(-90 ' + (r.x + r.w / 2 + 4) + ' ' + r.h * .5 + ')', 'text-anchor': 'middle', text: r.name })); });
    P.geo.parks.forEach(pk => { g.append(s('rect', { class: 'park', x: pk.x, y: pk.y, width: pk.w, height: pk.h, rx: 8 })); g.append(s('text', { class: 'lbl-park', x: pk.x + pk.w / 2, y: pk.y + pk.h / 2, 'text-anchor': 'middle', 'dominant-baseline': 'central', text: '🌳 ' + pk.name })); });
    P.parcels.slice(1).forEach(pc => { g.append(s('polygon', { class: 'parcel', points: pc.poly.map(q => q.join(',')).join(' ') })); const [cx, cy] = [Math.min(...pc.poly.map(q => q[0])), Math.min(...pc.poly.map(q => q[1]))]; g.append(s('text', { class: 'parcel-l', x: cx + 6, y: cy - 8, text: 'Added land · ' + pc.khasra })); });
    g.append(s('polygon', { class: 'bound', points: P.geo.boundary.map(q => q.join(',')).join(' ') }));
    const pg = s('g', { class: 'plots' });
    plotsOf(curProj).forEach(p => { const el = s('polygon', { class: 'plot s-' + p.status + (p.isNew ? ' new' : ''), points: p.poly.map(q => q.join(',')).join(' '), 'data-id': p.id, tabindex: 0, role: 'button', 'aria-label': 'Plot ' + p.no + ', ' + STAT[p.status] + ', ' + area(sqftOf(p)) });
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(p.id); } }); pg.append(el);
      const [cx, cy] = centroid(p.poly), w = Math.min(...sides(p.poly)); pg.append(s('text', { class: 'pno', x: cx, y: cy - (w > 26 ? 6 : 0), 'font-size': Math.max(7, Math.min(14, w / 3.2)), text: p.no.split('-')[1] }));
      if (w > 26) pg.append(s('text', { class: 'psz', x: cx, y: cy + 8, text: Math.round(sqftOf(p) / U().per) + '' })); });
    g.append(pg);
    const [gx, gy] = P.geo.gate; g.append(s('rect', { class: 'gate', x: gx - 34, y: gy - 6, width: 68, height: 22, rx: 5 }), s('text', { class: 'gate-l', x: gx, y: gy + 5, text: 'MAIN GATE' }));
    if (M.gps) { if (M.sel) { const [sp] = findPlot(M.sel); if (sp && sp.front) { const pts = [[gx, gy], [gx, sp.front[1]], [sp.front[0], sp.front[1]]]; g.append(s('polyline', { class: 'route', points: pts.map(q => q.join(',')).join(' ') })); } }
      g.append(s('circle', { class: 'gps-ring', cx: gx, cy: gy - 24, r: 26 }), s('circle', { class: 'gps', cx: gx, cy: gy - 24, r: 7 })); }
    svg.append(g); M.vbProj = curProj; paintPlots(); applyVB();
  }
  function paintPlots() { if (!M.svg) return; const any = M.filter.q || M.filter.corner || M.filter.park || M.filter.face || M.filter.minA || M.filter.st.size < 5;
    M.svg.querySelectorAll('.plot').forEach(el => { const [p] = findPlot(el.dataset.id); if (!p) return; el.classList.toggle('dim', any && !match(p)); el.classList.toggle('sel', el.dataset.id === M.sel); el.classList.toggle('cmp', M.cmp.includes(el.dataset.id)); }); }
  function flashPlots(ids) { if (reduced || !window.gsap) return; ids.forEach((id, i) => { const el = M.svg && M.svg.querySelector('[data-id="' + CSS.escape(id) + '"]'); if (el) gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: .5, delay: i * .03 }); }); }
  /* viewBox pan / zoom */
  function applyVB() { if (!M.svg || !M.vb) return; const [x, y, w, hh] = M.vb; M.svg.setAttribute('viewBox', x + ' ' + y + ' ' + w + ' ' + hh); const P = proj(curProj), k = (P.geo.bounds[2] + 80) / w; M.svg.classList.toggle('z-lo', k < 1.5); M.svg.classList.toggle('z-mid', k >= 1.5 && k < 2.6); }
  function aspect() { const r = M.wrap.getBoundingClientRect(); return [r.width || 1, r.height || 1]; }
  function fit(anim) { const P = proj(curProj), [, , W, Hh] = P.geo.bounds, [cw, ch] = aspect(), top = 108, bot = 60, uh = Math.max(80, ch - top - bot), k = Math.min(cw / (W + 80), uh / (Hh + 80));
    const w = cw / k, hh = ch / k; setVB([W / 2 - w / 2, Hh / 2 - (top + uh / 2) / k, w, hh], anim); }
  function setVB(t, anim) { if (!anim || reduced || !window.gsap || !M.vb) { M.vb = t; applyVB(); return; } const o = { x: M.vb[0], y: M.vb[1], w: M.vb[2], h: M.vb[3] }; gsap.to(o, { x: t[0], y: t[1], w: t[2], h: t[3], duration: .7, ease: 'power3.inOut', onUpdate: () => { M.vb = [o.x, o.y, o.w, o.h]; applyVB(); } }); }
  function zoomBy(f, cx, cy) { if (!M.vb) return; const [x, y, w, hh] = M.vb, P = proj(curProj), maxW = (P.geo.bounds[2] + 600) * 1.5; let nw = Math.min(maxW, Math.max(60, w / f)); const k = nw / w, px = cx == null ? x + w / 2 : cx, py = cy == null ? y + hh / 2 : cy; setVB([px - (px - x) * k, py - (py - y) * k, nw, hh * k], cx == null); }
  function toMap(clientX, clientY) { const r = M.svg.getBoundingClientRect(), [x, y, w, hh] = M.vb; return [x + (clientX - r.left) / r.width * w, y + (clientY - r.top) / r.height * hh]; }
  function bindPanZoom(wrap) {
    const pts = new Map(); let start = null, moved = 0, pinch = null;
    wrap.addEventListener('pointerdown', e => { wrap.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; start = { t: now(), vb: M.vb.slice(), x: e.clientX, y: e.clientY, target: e.target };
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), vb: M.vb.slice(), mid: toMap((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) }; } });
    wrap.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2 && pinch) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), k = pinch.d / d, [x, y, w, hh] = pinch.vb, nw = Math.max(60, w * k), kk = nw / w; M.vb = [pinch.mid[0] - (pinch.mid[0] - x) * kk, pinch.mid[1] - (pinch.mid[1] - y) * kk, nw, hh * kk]; applyVB(); moved = 99; return; }
      if (pts.size === 1 && start) { const dx = e.clientX - start.x, dy = e.clientY - start.y; moved = Math.max(moved, Math.hypot(dx, dy)); if (moved > 5) { wrap.classList.add('drag'); const r = M.svg.getBoundingClientRect(), [x, y, w, hh] = start.vb; M.vb = [x - dx / r.width * w, y - dy / r.height * hh, w, hh]; applyVB(); } } });
    const end = e => { if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); wrap.classList.remove('drag'); if (pts.size < 2) pinch = null;
      if (pts.size === 0 && start && moved <= 5 && now() - start.t < 500) { const el = document.elementFromPoint(e.clientX, e.clientY); if (el && el.classList && el.classList.contains('plot')) select(el.dataset.id); }
      if (pts.size === 1) { const [p] = [...pts.values()]; start = { t: 0, vb: M.vb.slice(), x: p[0], y: p[1] }; } };
    wrap.addEventListener('pointerup', end); wrap.addEventListener('pointercancel', end);
    wrap.addEventListener('wheel', e => { e.preventDefault(); const [mx, my] = toMap(e.clientX, e.clientY); zoomBy(e.deltaY < 0 ? 1.18 : 1 / 1.18, mx, my); }, { passive: false });
  }
  function select(id, fromSearch) {
    const [p, P] = findPlot(id); if (!p) return; if (P.id !== curProj || view !== 'map') { curProj = P.id; view = 'map'; render({ select: id }); return; }
    M.sel = id; paintPlots(); if (M.gps) drawMap();
    const [cw, ch] = aspect(), [cx, cy] = centroid(p.poly), sz = Math.max(...sides(p.poly)) * (wide() ? 9 : 6), w = Math.max(sz, 160), hh = w * ch / cw;
    const fx = wide() ? .5 - 210 / cw : .5, fy = wide() ? .5 : .27;
    setVB([cx - w * fx, cy - hh * fy, w, hh], true);
    openPlot(id);
  }

  /* ============================== PLOT CARD ============================== */
  function sketch(p) {
    const xs = p.poly.map(q => q[0]), ys = p.poly.map(q => q[1]), minX = Math.min(...xs), minY = Math.min(...ys), w = Math.max(...xs) - minX, hh = Math.max(...ys) - minY, k = Math.min(86 / w, 62 / hh);
    const pts = p.poly.map(([x, y]) => [22 + (x - minX) * k + (86 - w * k) / 2, 27 + (y - minY) * k + (62 - hh * k) / 2]), sv = s('svg', { viewBox: '0 0 132 118', role: 'img', 'aria-label': 'Plot shape with side lengths' });
    sv.append(s('polygon', { class: 'sk-p', points: pts.map(q => q.join(',')).join(' ') }));
    const sl = sides(p.poly); pts.forEach((q, i) => { const n = pts[(i + 1) % pts.length], mx = (q[0] + n[0]) / 2, my = (q[1] + n[1]) / 2, horiz = Math.abs(n[1] - q[1]) < Math.abs(n[0] - q[0]);
      sv.append(s('text', { class: 'sk-t', x: horiz ? mx : (mx < 66 ? mx - 4 : mx + 4), y: horiz ? (my < 58 ? my - 5 : my + 12) : my + 3, 'text-anchor': horiz ? 'middle' : (mx < 66 ? 'end' : 'start'), text: lenN(sl[i]) })); });
    const roadTop = p.facing === 'North'; sv.append(s('text', { class: 'sk-t', x: 66, y: roadTop ? 9 : 115, 'text-anchor': 'middle', 'font-size': 8, opacity: .7, text: 'ROAD ' + len(p.road).toUpperCase() }));
    const sideL = sl.map(lenN);
    return h('div', { class: 'sketch' }, sv, h('ul', null, h('li', null, 'Front ', h('b', { text: len(sl[0]) })), h('li', null, 'Depth ', h('b', { text: len(sl[1]) + (Math.abs(sl[1] - sl[3]) > .5 ? ' / ' + len(sl[3]) : '') })), h('li', null, 'Back ', h('b', { text: len(sl[2]) })), h('li', null, 'Area ', h('b', { text: area(sqftOf(p)) })), h('li', { style: 'color:#6b7380', text: sideL.join(' × ') + (metric() ? ' m' : ' ft') + ' (all sides)' })));
  }
  function planText(p) { const b = Math.round(p.price * .25); return 'Pay ' + money(b) + ' now, then 6 quarterly instalments of ' + money(Math.round((p.price - b) / 6)) + '.'; }
  function openPlot(id) {
    const [p, P] = findPlot(id); if (!p) return; const body = h('div'), vis = S.visitor;
    body.append(h('div', { class: 's-head' }, h('div', null, h('h2', { id: 'sheetTitle', text: 'Plot ' + p.no }), h('p', { text: P.name + ' · Block ' + p.block })), h('span', { class: 'stat s-' + p.status, text: STAT[p.status] })));
    if (p.status === 'hold' && !vis) body.append(h('p', { class: 'note' }, ico('clock', 14), ' Held for ', h('b', { text: p.holdBy }), ' until ' + new Date(p.holdUntil).toLocaleString('en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' })));
    body.append(sketch(p));
    const tags = [p.facing + ' facing', p.corner ? 'Corner plot' : null, p.parkFacing ? 'Park facing' : null, len(p.road) + ' road'].filter(Boolean);
    body.append(h('div', { class: 'tags' }, tags.map(x => h('span', { class: 'tag', text: x }))));
    const showPrice = p.status === 'resale' ? p.ask : p.price;
    body.append(h('div', { class: 'price' }, h('div', null, h('small', { text: p.status === 'resale' ? 'Resale asking price' : (p.status === 'sold' || p.status === 'booked') && vis ? 'Sold' : 'Price' }), h('b', { class: 'num', text: (p.status === 'sold' || p.status === 'booked') && vis ? '—' : money(showPrice) })), h('span', null, ratePerUnit(showPrice / sqftOf(p)), h('br'), p.corner || p.parkFacing ? 'incl. ' + (p.corner ? '10% corner ' : '') + (p.parkFacing ? '5% park ' : '') + 'premium' : 'base rate')));
    if (p.status === 'avail' || p.status === 'hold') body.append(h('p', { class: 'note', text: planText(p) }));
    /* owner */
    body.append(h('h3', { class: 'sec' }, h('span', { text: 'Ownership' })));
    if (vis) body.append(h('div', { class: 'lock' }, ico('lock'), p.status === 'avail' || p.status === 'hold' ? 'Owned by the developer. Available to buy.' : p.status === 'resale' ? 'Owned by a buyer who is reselling. The sales team handles the transfer.' : 'Private: owner details are hidden in visitor mode.'));
    else if (!p.owner) body.append(h('div', { class: 'owner' }, h('span', { class: 'av', text: 'CO' }), h('div', null, h('b', { text: S.settings.company }), h('span', { text: 'Company stock' + (can('cost') ? ' · land cost ' + money(Math.round(sqftOf(p) * P.rate * .34)) : '') }))));
    else body.append(h('div', { class: 'owner' }, h('span', { class: 'av', text: initials(p.owner) }), h('div', null, h('b', { text: p.owner }), h('span', { text: (S.role === 'agent' ? maskPhone(p.phone) : p.phone) + ' · since ' + fmtDate(p.soldAt) })), h('a', { class: 'ibtn', href: 'tel:' + (p.phone || '').replace(/\s/g, ''), 'aria-label': 'Call owner' }, ico('phone'))));
    if (p.status === 'resale' && !vis) body.append(h('p', { class: 'note', style: 'margin-top:8px', text: 'Bought at ' + money(p.price) + ' · asking ' + money(p.ask) + ' (+' + Math.round((p.ask / p.price - 1) * 100) + '%). Your commission on resale: ' + S.settings.commission + '% = ' + money(Math.round(p.ask * S.settings.commission / 100)) + '.' }));
    /* payments */
    if (p.schedule && !vis && can('money')) { const pd = paid(p), nx = p.schedule.find(x => !x.paid);
      body.append(h('h3', { class: 'sec' }, h('span', { text: 'Payments' }), h('span', { text: Math.round(pd / p.price * 100) + '% paid' })), h('div', { class: 'bar' }, h('i', { style: 'width:' + Math.min(100, pd / p.price * 100) + '%' })), h('div', { class: 'pay-l' }, h('span', { text: money(pd) + ' received' }), h('span', { class: nx && nx.due < now() ? 'due' : '', text: nx ? (nx.due < now() ? 'Overdue: ' : 'Next: ') + money(nx.amt) + ' · ' + fmtShort(nx.due) : 'Fully paid' }))); }
    /* documents */
    if (p.docs && p.docs.length && !vis) body.append(h('h3', { class: 'sec' }, h('span', { text: 'Documents' })), h('div', { class: 'docs' }, p.docs.map(([n, st]) => h('div', { class: 'doc' }, ico('doc'), n, h('span', { text: st })))));
    /* history */
    if (!vis) body.append(h('h3', { class: 'sec' }, h('span', { text: 'History' })), h('ul', { class: 'tl' }, p.history.slice().reverse().slice(0, 6).map(x => h('li', null, h('b', { text: x.e }), h('span', { text: fmtDate(x.t) + (x.by ? ' · ' + x.by : '') })))));
    body.append(actions(p, P));
    openSheet(body);
  }
  function actions(p, P) {
    const a = h('div', { class: 'acts' }), vis = S.visitor, st = p.status, B = (label, icon, fn, cls) => h('button', { class: 'btn ' + (cls || ''), type: 'button', onclick: fn }, icon ? ico(icon) : null, label);
    if (vis) {
      if (st === 'avail' || st === 'resale') a.append(B('I’m interested', 'phone', () => formEnquire(p), 'pri full'));
      if (st === 'hold') a.append(h('p', { class: 'note full', text: 'Someone is deciding on this plot. Ask the team for the next one.' }));
    } else {
      if (st === 'avail' && can('sell')) a.append(B('Book plot', 'check', () => formBook(p, P), 'pri'), B('Hold 48 h', 'clock', () => formHold(p)));
      if (st === 'hold' && can('sell')) a.append(B('Book now', 'check', () => formBook(p, P), 'pri'), B('Release hold', 'x', () => { p.status = 'avail'; p.history.push({ t: now(), e: 'Hold released', by: me() }); delete p.holdUntil; delete p.holdBy; commit('Hold released'); openPlot(p.id); }));
      if ((st === 'booked' || st === 'sold') && can('pay') && p.schedule && p.schedule.some(x => !x.paid)) a.append(B('Record payment', 'receipt', () => formPay(p), 'pri'));
      if (st === 'booked' && can('edit')) a.append(B('Cancel booking', 'x', () => { if (!confirm('Cancel this booking and put plot ' + p.no + ' back on sale?')) return; p.history.push({ t: now(), e: 'Booking cancelled by ' + me(), by: me() }); ['owner', 'phone', 'schedule', 'soldAt', 'agent'].forEach(k => delete p[k]); p.docs = []; p.status = 'avail'; commit('Booking cancelled'); openPlot(p.id); }, 'danger'));
      if (st === 'sold' && can('sell')) a.append(B('List for resale', 'tag', () => formResale(p)));
      if (st === 'resale' && can('sell')) a.append(B('Resale sold', 'check', () => formTransfer(p), 'pri'), B('Withdraw resale', 'x', () => { p.status = 'sold'; delete p.ask; p.history.push({ t: now(), e: 'Resale listing withdrawn', by: me() }); commit('Resale withdrawn'); openPlot(p.id); }));
    }
    a.append(B('WhatsApp', 'wa', () => shareWA(p, P), 'wa'), B(M.cmp.includes(p.id) ? 'In compare' : 'Compare', 'cmp', () => { if (!M.cmp.includes(p.id)) { if (M.cmp.length >= 3) M.cmp.shift(); M.cmp.push(p.id); } closeSheet(); render(); toast('Added to compare (' + M.cmp.length + '/3)'); }));
    a.append(B('Brochure PDF', 'print', () => brochure(p, P)), B(M.gps && M.sel === p.id ? 'Route shown' : 'Walk me there', 'walk', () => { M.gps = true; M.sel = p.id; closeSheet(); render({ select: p.id }); const d = Math.round((Math.abs(P.geo.gate[1] - p.front[1]) + Math.abs(P.geo.gate[0] - p.front[0])) * .3048); setTimeout(() => toast('About ' + d + ' m from the main gate · ' + Math.max(1, Math.round(d / 80)) + ' min walk'), 700); }));
    if (!vis && can('edit') && (st === 'avail')) { a.append(B('Split plot', 'split', () => splitPlot(p, P)), B('Merge with next', 'merge', () => mergePlot(p, P)), B('Edit price', 'edit', () => formPrice(p), 'full')); }
    return a;
  }
  /* ---------- plot actions ---------- */
  function commit(msg) { if (msg) log(me() + ': ' + msg); save(); render(); if (msg) toast(msg); }
  function formHold(p) {
    const f = h('form', { class: 'form' }), name = h('input', { required: true, autocomplete: 'name', placeholder: 'Visitor name' }), ph = h('input', { required: true, type: 'tel', inputmode: 'tel', placeholder: '+91 98xxx xxxxx', pattern: '[0-9+ ]{8,16}' });
    f.append(h('h2', { id: 'sheetTitle', text: 'Hold plot ' + p.no + ' for 48 hours' }), h('p', { class: 'note', text: 'The plot shows grey for everyone else until the hold ends, then goes back on sale by itself. The visitor is added to your leads.' }), h('label', null, 'Visitor name', name), h('label', null, 'Phone', ph), h('button', { class: 'btn pri', type: 'submit' }, ico('clock'), 'Hold for 48 hours'));
    f.addEventListener('submit', e => { e.preventDefault(); p.status = 'hold'; p.holdBy = name.value.trim(); p.holdUntil = now() + 48 * 3600e3; p.history.push({ t: now(), e: 'Held 48 h for ' + p.holdBy, by: me() }); addLead(p.holdBy, ph.value.trim(), [p.id], 'visited', 'Held plot ' + p.no); commit('Plot ' + p.no + ' held for 48 h'); openPlot(p.id); });
    openSheet(f); name.focus();
  }
  function formBook(p, P) {
    const f = h('form', { class: 'form' }), name = h('input', { required: true, placeholder: 'Buyer full name', value: p.holdBy || '' }), ph = h('input', { required: true, type: 'tel', inputmode: 'tel', placeholder: '+91 98xxx xxxxx', pattern: '[0-9+ ]{8,16}' }), tok = h('input', { required: true, type: 'number', min: 1, value: Math.round(p.price * .1 * C().rate) });
    const plan = h('select', null, h('option', { value: 'q', text: '25% booking + 6 quarterly instalments' }), h('option', { value: 'full', text: 'Full payment within 30 days' }));
    const ag = h('select', null, S.team.filter(u => u.role !== 'accountant').map(u => h('option', { text: u.name, selected: u.name === me() ? true : null })));
    f.append(h('h2', { id: 'sheetTitle', text: 'Book plot ' + p.no }), h('p', { class: 'note', text: area(sqftOf(p)) + ' · ' + money(p.price) + ' · ' + P.name }), h('label', null, 'Buyer name', name), h('label', null, 'Phone', ph), h('div', { class: 'row2' }, h('label', null, 'Token received (' + C().sym.trim() + ')', tok), h('label', null, 'Sold by', ag)), h('label', null, 'Payment plan', plan), h('button', { class: 'btn pri', type: 'submit' }, ico('check'), 'Confirm booking'));
    f.addEventListener('submit', e => { e.preventDefault(); const amt = Math.max(1, Math.round(+tok.value / C().rate));
      p.status = 'booked'; p.owner = name.value.trim(); p.phone = ph.value.trim(); p.agent = ag.value; p.soldAt = now(); delete p.holdUntil; delete p.holdBy;
      p.schedule = plan.value === 'full' ? [{ due: now(), amt, label: 'Token', paid: true }, { due: now() + 30 * DAY, amt: p.price - amt, label: 'Balance' }] : (() => { const sch = makeSchedule(p.price, now(), Math.random, 0); sch[0] = { due: now(), amt, label: 'Token', paid: true }; sch.splice(1, 0, { due: now() + 15 * DAY, amt: Math.max(0, Math.round(p.price * .25) - amt), label: 'Booking balance' }); return sch.filter(x => x.amt > 0); })();
      p.docs = [['Booking form', 'signed'], ['Allotment letter', 'pending']]; p.history.push({ t: now(), e: 'Booked by ' + p.owner + ' · token ' + money(amt), by: p.agent });
      S.receipts.unshift({ id: 'r' + now(), plot: p.id, project: P.id, who: p.owner, amt, t: now(), mode: 'UPI' });
      const ld = S.leads.find(l => l.name.toLowerCase() === p.owner.toLowerCase()); if (ld) ld.status = 'booked'; else addLead(p.owner, p.phone, [p.id], 'booked', 'Booked plot ' + p.no);
      commit('Plot ' + p.no + ' booked for ' + p.owner); openPlot(p.id); if (!reduced && window.gsap) gsap.fromTo('.sheet .stat', { scale: 1.6 }, { scale: 1, duration: .7, ease: 'elastic.out(1,.4)' }); });
    openSheet(f); name.focus();
  }
  function formPay(p) {
    const nx = p.schedule.find(x => !x.paid), f = h('form', { class: 'form' }), amt = h('input', { type: 'number', min: 1, required: true, value: Math.round(nx.amt * C().rate) }), mode = h('select', null, ['UPI', 'Bank transfer', 'Cheque', 'Cash'].map(m => h('option', { text: m })));
    f.append(h('h2', { id: 'sheetTitle', text: 'Record payment · ' + p.no }), h('p', { class: 'note', text: p.owner + ' · ' + nx.label + ' due ' + fmtDate(nx.due) }), h('div', { class: 'row2' }, h('label', null, 'Amount (' + C().sym.trim() + ')', amt), h('label', null, 'Mode', mode)), h('button', { class: 'btn pri', type: 'submit' }, ico('receipt'), 'Save & create receipt'));
    f.addEventListener('submit', e => { e.preventDefault(); let left = Math.round(+amt.value / C().rate); const got = left;
      for (const x of p.schedule) { if (x.paid || left <= 0) continue; if (left >= x.amt - 1) { left -= x.amt; x.paid = true; } else { x.amt -= left; p.schedule.splice(p.schedule.indexOf(x), 0, { due: now(), amt: left, label: 'Part payment', paid: true }); left = 0; } }
      S.receipts.unshift({ id: 'r' + now(), plot: p.id, project: findPlot(p.id)[1].id, who: p.owner, amt: got, t: now(), mode: mode.value }); p.history.push({ t: now(), e: 'Received ' + money(got) + ' by ' + mode.value, by: me() });
      if (p.schedule.every(x => x.paid)) { p.status = 'sold'; p.docs = [['Allotment letter', 'issued'], ['Sale deed / registry', 'ready to register'], ['NOC & no-dues', 'issued']]; p.history.push({ t: now(), e: 'Fully paid · registry can be done', by: 'PlotBook' }); }
      else if (p.status === 'booked' && paid(p) >= p.price * .25) { p.status = 'sold'; p.docs = [['Allotment letter', 'issued'], ['Sale deed / registry', 'after full payment'], ['NOC & no-dues', 'pending']]; }
      commit('Receipt saved: ' + money(got)); openPlot(p.id); });
    openSheet(f); amt.focus();
  }
  function formResale(p) {
    const f = h('form', { class: 'form' }), ask = h('input', { type: 'number', min: 1, required: true, value: Math.round(p.price * 1.25 * C().rate) });
    f.append(h('h2', { id: 'sheetTitle', text: 'List ' + p.no + ' for resale' }), h('p', { class: 'note', text: p.owner + ' bought it for ' + money(p.price) + '. It will show purple on the map and visitors can enquire. You earn ' + S.settings.commission + '% when it sells.' }), h('label', null, 'Asking price (' + C().sym.trim() + ')', ask), h('button', { class: 'btn pri', type: 'submit' }, ico('tag'), 'List for resale'));
    f.addEventListener('submit', e => { e.preventDefault(); p.ask = Math.round(+ask.value / C().rate); p.status = 'resale'; p.history.push({ t: now(), e: p.owner + ' listed it for resale at ' + money(p.ask), by: me() }); commit('Listed for resale'); openPlot(p.id); });
    openSheet(f); ask.focus();
  }
  function formTransfer(p) {
    const f = h('form', { class: 'form' }), name = h('input', { required: true, placeholder: 'New owner full name' }), ph = h('input', { required: true, type: 'tel', placeholder: '+91 98xxx xxxxx', pattern: '[0-9+ ]{8,16}' }), pr = h('input', { type: 'number', min: 1, required: true, value: Math.round(p.ask * C().rate) });
    f.append(h('h2', { id: 'sheetTitle', text: 'Transfer ' + p.no + ' to new owner' }), h('label', null, 'New owner', name), h('label', null, 'Phone', ph), h('label', null, 'Final sale price (' + C().sym.trim() + ')', pr), h('button', { class: 'btn pri', type: 'submit' }, ico('check'), 'Transfer ownership'));
    f.addEventListener('submit', e => { e.preventDefault(); const sale = Math.round(+pr.value / C().rate), com = Math.round(sale * S.settings.commission / 100), old = p.owner;
      p.history.push({ t: now(), e: 'Resold by ' + old + ' to ' + name.value.trim() + ' for ' + money(sale) + ' · transfer fee + ' + S.settings.commission + '% commission ' + money(com), by: me() });
      p.owner = name.value.trim(); p.phone = ph.value.trim(); p.soldAt = now(); p.status = 'sold'; delete p.ask; p.docs = [['Transfer deed', 'signed'], ['Fresh allotment letter', 'issued'], ['NOC from previous owner', 'issued']];
      S.receipts.unshift({ id: 'r' + now(), plot: p.id, project: findPlot(p.id)[1].id, who: 'Commission · ' + old, amt: com, t: now(), mode: 'Commission' }); commit('Ownership transferred to ' + p.owner); openPlot(p.id); });
    openSheet(f); name.focus();
  }
  function formPrice(p) {
    const f = h('form', { class: 'form' }), pr = h('input', { type: 'number', min: 1, required: true, value: Math.round(p.price * C().rate) });
    f.append(h('h2', { id: 'sheetTitle', text: 'Edit price · ' + p.no }), h('label', null, 'Total price (' + C().sym.trim() + ')', pr), h('button', { class: 'btn pri', type: 'submit' }, ico('check'), 'Save price'));
    f.addEventListener('submit', e => { e.preventDefault(); const old = p.price; p.price = Math.round(+pr.value / C().rate); p.history.push({ t: now(), e: 'Price changed ' + money(old) + ' → ' + money(p.price), by: me() }); commit('Price updated'); openPlot(p.id); });
    openSheet(f); pr.focus();
  }
  function formEnquire(p) {
    const f = h('form', { class: 'form' }), name = h('input', { required: true, autocomplete: 'name', placeholder: 'Your name' }), ph = h('input', { required: true, type: 'tel', autocomplete: 'tel', placeholder: 'Your phone number', pattern: '[0-9+ ]{8,16}' });
    f.append(h('h2', { id: 'sheetTitle', text: 'Interested in plot ' + p.no + '?' }), h('p', { class: 'note', text: 'Leave your number and the sales team will call you with the price sheet and site visit timing.' }), h('label', null, 'Name', name), h('label', null, 'Phone', ph), h('button', { class: 'btn pri', type: 'submit' }, ico('phone'), 'Request a call back'));
    f.addEventListener('submit', e => { e.preventDefault(); addLead(name.value.trim(), ph.value.trim(), [p.id], 'new', 'Enquired from visitor mode on plot ' + p.no); save(); closeSheet(); toast('Thank you! The sales team will call you shortly.'); });
    openSheet(f); name.focus();
  }
  function addLead(name, phone, plots, status, note) { const [p, P] = findPlot(plots[0]); S.leads.unshift({ id: 'l' + now(), name, phone, status, plots, project: P ? P.id : S.projects[0].id, budget: p ? p.price : 0, agent: S.role === 'agent' ? me() : 'Aman Thakur', follow: now() + DAY, note, created: now() }); }
  function splitPlot(p, P) {
    const [a, b, c, d] = p.poly; if (p.poly.length !== 4) return toast('Only four-sided plots can be split'); if (!confirm('Split plot ' + p.no + ' into two equal plots?')) return;
    const m1 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m2 = [(d[0] + c[0]) / 2, (d[1] + c[1]) / 2], list = plotsOf(P.id), i = list.indexOf(p);
    const mk = (poly, suf) => Object.assign({}, p, { id: p.id + suf, no: p.no + suf.toUpperCase(), poly, corner: suf === 'a' ? p.corner && list.indexOf(p) % 1 === 0 : p.corner, price: Math.round(p.price / 2 / 1000) * 1000, history: p.history.concat([{ t: now(), e: 'Created by splitting ' + p.no, by: me() }]), isNew: true });
    list.splice(i, 1, mk([a, m1, m2, d], 'a'), mk([m1, b, c, m2], 'b')); commit('Plot ' + p.no + ' split into ' + p.no + 'A and ' + p.no + 'B'); closeSheet(); setTimeout(() => list.forEach(x => delete x.isNew), 2000);
  }
  function mergePlot(p, P) {
    const list = plotsOf(P.id), i = list.indexOf(p), n = list[i + 1];
    if (!n || n.block !== p.block || n.facing !== p.facing || n.status !== 'avail' || Math.abs(n.poly[0][0] - p.poly[1][0]) > .5) return toast('The next plot in the row must be available to merge');
    if (!confirm('Merge ' + p.no + ' and ' + n.no + ' into one plot?')) return;
    const m = Object.assign({}, p, { id: p.id + 'm', no: p.no + '+' + n.no.split('-')[1], poly: [p.poly[0], n.poly[1], n.poly[2], p.poly[3]], price: p.price + n.price, corner: p.corner || n.corner, history: p.history.concat([{ t: now(), e: 'Merged ' + p.no + ' and ' + n.no, by: me() }]), isNew: true });
    list.splice(i, 2, m); commit('Merged into plot ' + m.no); closeSheet(); setTimeout(() => delete m.isNew, 2000);
  }
  function shareWA(p, P) {
    const url = 'https://bazozo.in/work/plotbook-app.html?p=' + P.id + '&plot=' + encodeURIComponent(p.id) + '&visitor=1';
    const price = p.status === 'resale' ? 'Resale ask ' + money(p.ask) : p.status === 'avail' || p.status === 'hold' ? money(p.price) : 'Sold';
    const msg = 'Plot ' + p.no + ' · ' + P.name + ', ' + P.location + '\n' + area(sqftOf(p)) + ' (' + sides(p.poly).slice(0, 2).map(len).join(' × ') + ') · ' + p.facing + ' facing' + (p.corner ? ' · corner' : '') + (p.parkFacing ? ' · park facing' : '') + '\n' + price + ' · ' + STAT[p.status] + '\nSee it on the map: ' + url;
    window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  }
  function brochure(p, P) {
    const pr = $('#print'); pr.textContent = '';
    pr.append(h('h1', { text: 'Plot ' + p.no + ' · ' + P.name }), h('p', { text: P.location + ' · ' + S.settings.company }), h('p', { text: 'Size: ' + area(sqftOf(p)) + ' · ' + sides(p.poly).map(len).join(' × ') }), h('p', { text: p.facing + ' facing · ' + len(p.road) + ' road' + (p.corner ? ' · corner plot' : '') + (p.parkFacing ? ' · park facing' : '') }),
      h('p', { text: 'Price: ' + money(p.status === 'resale' ? p.ask : p.price, true) + ' (' + ratePerUnit((p.status === 'resale' ? p.ask : p.price) / sqftOf(p)) + ')' }), h('p', { text: planText(p) }), sketch(p), h('p', { text: 'Generated by PlotBook on ' + fmtDate(now()) + '. Prices subject to change.' }));
    setTimeout(() => print(), 50);
  }
  function openCompare() {
    const list = M.cmp.map(id => findPlot(id)[0]).filter(Boolean); if (!list.length) return;
    const best = (fn, hi) => { const v = list.map(fn); const b = hi ? Math.max(...v) : Math.min(...v); return x => fn(x) === b && list.length > 1; };
    const bigA = best(sqftOf, true), cheap = best(x => x.price / sqftOf(x), false);
    const rows = [['Plot', x => h('b', { text: x.no })], ['Status', x => STAT[x.status]], ['Size', x => h('span', { class: bigA(x) ? 'best' : '', text: area(sqftOf(x)) })], ['Sides', x => sides(x.poly).slice(0, 2).map(len).join(' × ')], ['Facing', x => x.facing], ['Type', x => [x.corner && 'Corner', x.parkFacing && 'Park'].filter(Boolean).join(', ') || 'Regular'], ['Rate', x => h('span', { class: cheap(x) ? 'best' : '', text: ratePerUnit((x.status === 'resale' ? x.ask : x.price) / sqftOf(x)) })], ['Price', x => money(x.status === 'resale' ? x.ask : x.price)]];
    const tb = h('table', { class: 'cmp-t' }, h('tbody', null, rows.map(([k, fn]) => h('tr', null, h('th', { scope: 'row', text: k }), list.map(x => h('td', null, fn(x)))))));
    openSheet(h('div', null, h('div', { class: 's-head' }, h('div', null, h('h2', { id: 'sheetTitle', text: 'Compare plots' }), h('p', { text: 'Green = best value in that row' }))), tb, h('div', { class: 'acts' }, h('button', { class: 'btn', type: 'button', onclick: () => { M.cmp = []; closeSheet(); render(); }, text: 'Clear compare' }), h('button', { class: 'btn pri', type: 'button', onclick: () => { closeSheet(); select(list[0].id); }, text: 'Open first plot' }))));
  }

  /* ============================== HOME (dashboard) ============================== */
  const allPlots = () => Object.values(S.plots).flat();
  function overdue() { const o = []; for (const k in S.plots) S.plots[k].forEach(p => (p.schedule || []).forEach(x => { if (!x.paid && x.due < now()) o.push({ p, x, P: proj(k) }); })); return o.sort((a, b) => a.x.due - b.x.due); }
  function vHome() {
    const v = h('div', { class: 'view' }), inn = h('div', { class: 'view-in' }); v.append(inn);
    const all = allPlots(), sold = all.filter(p => ['sold', 'booked', 'resale'].includes(p.status)), stock = all.filter(p => p.status === 'avail' || p.status === 'hold');
    const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0); const coll = S.receipts.filter(r => r.t >= monthStart.getTime()).reduce((a, r) => a + r.amt, 0);
    inn.append(h('div', { class: 'h-row' }, h('div', null, h('h2', { text: 'Good ' + (new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening') + ', ' + me().split(' ')[0] }), h('p', { text: S.visitor ? 'Visitor mode is on: private numbers are hidden.' : ROLES[S.role].label + ' view · ' + S.projects.length + ' projects' })), h('span', { class: 'role-pill', text: S.visitor ? 'Visitor mode' : ROLES[S.role].label })));
    const K = (label, val, sub, hi) => h('div', { class: 'kpi' + (hi ? ' hi' : '') }, h('small', { text: label }), h('b', { text: val }), h('span', { text: sub }));
    const kp = h('div', { class: 'kpis' }, K('Plots', all.length, stock.length + ' available'), K('Sold', Math.round(sold.length / all.length * 100) + '%', sold.length + ' plots booked or sold', true));
    if (!S.visitor && can('money')) kp.append(K('Unsold stock value', money(stock.reduce((a, p) => a + p.price, 0)), 'at current prices'), K('Collected this month', money(coll), overdue().length + ' payments overdue'));
    else if (!S.visitor) kp.append(K('Holds active', all.filter(p => p.status === 'hold').length, 'expire in 48 h'), K('Leads to call', S.leads.filter(l => l.follow < now() + DAY && !['lost', 'booked'].includes(l.status)).length, 'today'));
    inn.append(kp);
    /* projects */
    const pc = h('div', { class: 'card' }, h('h3', { class: 'sec', style: 'margin-top:0' }, h('span', { text: 'Projects' }), h('span', { text: 'tap to open map' })), h('div', { class: 'bars' }, S.projects.map(P => { const ps = plotsOf(P.id), c = k => ps.filter(p => p.status === k).length;
      return h('div', { style: 'cursor:pointer', role: 'button', tabindex: 0, onclick: () => { curProj = P.id; go('map'); }, onkeydown: e => { if (e.key === 'Enter') { curProj = P.id; go('map'); } } }, h('span', { text: P.name }), h('div', { class: 'stack', style: 'margin:0' }, ['sold', 'booked', 'resale', 'hold', 'avail'].map(k => h('i', { style: 'width:' + c(k) / ps.length * 100 + '%;background:' + SCOL[k], title: STAT[k] + ': ' + c(k) }))), h('b', { text: c('avail') + ' left' })); })));
    const grid = h('div', { class: 'cards-2' }); grid.append(pc);
    if (!S.visitor) {
      const fu = S.leads.filter(l => !['lost', 'booked'].includes(l.status)).sort((a, b) => a.follow - b.follow).slice(0, 4);
      if (can('leads')) grid.append(h('div', { class: 'card' }, h('h3', { class: 'sec', style: 'margin-top:0' }, h('span', { text: 'Follow-ups' }), h('span', { text: 'next 4' })), fu.map(l => h('div', { class: 'li', style: 'box-shadow:none;background:var(--card-2);cursor:pointer', onclick: () => openLead(l.id) }, h('span', { class: 'av', text: initials(l.name) }), h('div', { class: 'mid' }, h('b', { text: l.name }), h('span', { text: l.note })), h('div', { class: 'end' }, h('b', { class: l.follow < now() ? 'due' : '', text: l.follow < now() ? 'Overdue' : fmtShort(l.follow) }))))));
      const holds = all.filter(p => p.status === 'hold');
      grid.append(h('div', { class: 'card' }, h('h3', { class: 'sec', style: 'margin-top:0' }, h('span', { text: 'Plots on hold' }), h('span', { text: holds.length })), holds.length ? holds.slice(0, 4).map(p => h('div', { class: 'li', style: 'box-shadow:none;background:var(--card-2);cursor:pointer', onclick: () => select(p.id) }, h('span', { class: 'av', text: p.no.split('-')[0] }), h('div', { class: 'mid' }, h('b', { text: 'Plot ' + p.no + ' · ' + p.holdBy }), h('span', { text: findPlot(p.id)[1].name })), h('div', { class: 'end' }, h('b', { text: Math.max(0, Math.round((p.holdUntil - now()) / 3600e3)) + ' h left' })))) : h('p', { class: 'empty', text: 'No plots on hold' })));
      if (can('team')) { const tm = S.team.filter(u => u.role === 'agent').map(u => { const ps = all.filter(p => p.agent === u.name && p.soldAt && p.soldAt > now() - 90 * DAY); return { u, n: ps.length, v: ps.reduce((a, p) => a + p.price, 0) }; });
        grid.append(h('div', { class: 'card' }, h('h3', { class: 'sec', style: 'margin-top:0' }, h('span', { text: 'Team · last 90 days' }), h('span', { text: 'commission 1%' })), tm.map(x => h('div', { class: 'li', style: 'box-shadow:none;background:var(--card-2)' }, h('span', { class: 'av', text: initials(x.u.name) }), h('div', { class: 'mid' }, h('b', { text: x.u.name }), h('span', { text: x.n + ' plots sold · ' + money(x.v) })), h('div', { class: 'end' }, h('b', { text: money(Math.round(x.v * .01)) }), h('span', { text: 'earned' })))))); }
      grid.append(h('div', { class: 'card' }, h('h3', { class: 'sec', style: 'margin-top:0' }, h('span', { text: 'Activity' })), h('ul', { class: 'tl' }, S.activity.slice(0, 6).map(a => h('li', null, h('b', { text: a.e }), h('span', { text: new Date(a.t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) }))))));
    }
    inn.append(grid);
    return v;
  }

  /* ============================== PROJECTS ============================== */
  const PH = [['#7A5C3A', '#C9A36A'], ['#4E6B3A', '#9CC07A'], ['#5A5E66', '#A9B0BA'], ['#6B4E3A', '#D59A62']];
  function vProjects() {
    const v = h('div', { class: 'view' }), inn = h('div', { class: 'view-in' }); v.append(inn);
    inn.append(h('div', { class: 'h-row' }, h('div', null, h('h2', { text: 'Projects' }), h('p', { text: 'Ongoing, planned and sold-out layouts' })), !S.visitor && can('edit') ? h('button', { class: 'btn pri sm', type: 'button', onclick: wizard }, ico('plus'), 'New project') : null));
    const grid = h('div', { class: 'cards-2' });
    S.projects.forEach(P => { const ps = plotsOf(P.id), c = k => ps.filter(p => p.status === k).length, total = P.parcels.reduce((a, x) => a + x.sqft, 0);
      const card = h('article', { class: 'card' }, h('div', { class: 'pc-h' }, h('div', null, h('h3', { text: P.name }), h('p', { text: P.location + ' · ' + area(total) + ' · ' + ps.length + ' plots' })), h('span', { class: 'pstat ' + P.status, text: { ongoing: 'Ongoing', planned: 'Plotted · not started', soldout: 'Sold out' }[P.status] || P.status })),
        h('div', { class: 'stack' }, ['sold', 'booked', 'resale', 'hold', 'avail'].map(k => h('i', { style: 'width:' + c(k) / ps.length * 100 + '%;background:' + SCOL[k] }))),
        h('div', { class: 'counts' }, ['avail', 'hold', 'booked', 'sold', 'resale'].map(k => h('span', null, h('i', { style: 'background:' + SCOL[k] }), STAT[k] + ' ', h('b', { text: c(k) })))));
      if (P.progress.length) card.append(h('h3', { class: 'sec' }, h('span', { text: 'Development progress' })), h('div', { class: 'prog' }, P.progress.map(x => h('div', null, h('span', { text: x.k }), h('div', { class: 'bar' }, h('i', { style: 'width:' + x.v + '%;background:' + (x.v >= 100 ? 'var(--s-avail)' : 'var(--accent)') })), h('b', { text: x.v + '%' })))),
        h('div', { class: 'photos', 'aria-label': 'Site photos' }, P.progress.slice(0, 4).map((x, i) => h('div', { class: 'ph', style: 'background:linear-gradient(135deg,' + PH[i % 4][0] + ',' + PH[i % 4][1] + ')', text: '📷 ' + x.k + ' · ' + fmtShort(now() - (i * 9 + 3) * DAY) }))));
      if (!S.visitor && can('cost')) card.append(h('h3', { class: 'sec' }, h('span', { text: 'Land parcels' }), h('span', { text: P.parcels.length })), ...P.parcels.map(pc => h('div', { class: 'doc' }, ico('land'), h('div', null, h('b', { text: pc.khasra }), h('div', { style: 'font-size:12px;color:var(--dim)', text: area(pc.sqft) + ' · from ' + pc.seller + ' · ' + fmtDate(pc.date) })), h('span', { text: money(pc.cost) }))));
      card.append(h('div', { class: 'pc-acts' }, h('button', { class: 'btn sm pri', type: 'button', onclick: () => { curProj = P.id; go('map'); } }, ico('map'), 'Open map'), h('button', { class: 'btn sm', type: 'button', onclick: () => qrSheet(P) }, ico('qr'), 'Site QR'),
        !S.visitor && can('edit') ? h('button', { class: 'btn sm', type: 'button', onclick: () => formLand(P) }, ico('land'), 'Add land') : null, !S.visitor && can('edit') ? h('button', { class: 'btn sm', type: 'button', onclick: () => formProgress(P) }, ico('edit'), 'Update progress') : null, !S.visitor && can('edit') ? h('button', { class: 'btn sm', type: 'button', onclick: () => csvImport(P) }, ico('upload'), 'Import CSV') : null));
      grid.append(card); });
    inn.append(grid);
    return v;
  }
  function qrSheet(P) {
    const url = 'https://bazozo.in/work/plotbook-app.html?p=' + P.id + '&visitor=1', box = h('div', { class: 'qr' });
    if (window.qrcode) { const q = qrcode(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount(), sv = s('svg', { viewBox: '0 0 ' + (n + 8) + ' ' + (n + 8), role: 'img', 'aria-label': 'QR code for ' + P.name }); sv.append(s('rect', { width: n + 8, height: n + 8, fill: '#fff' }));
      let d = ''; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + (c + 4) + ' ' + (r + 4) + 'h1v1h-1z'; sv.append(s('path', { d, fill: '#0E1712' })); box.append(sv); }
    else box.append(h('p', { style: 'color:#000', text: url }));
    openSheet(h('div', null, h('div', { class: 's-head' }, h('div', null, h('h2', { id: 'sheetTitle', text: 'Site board QR' }), h('p', { text: P.name }))), box, h('p', { class: 'note', style: 'margin-top:12px', text: 'Print this on the site board. Visitors scan it and see the live plot map on their own phone in visitor mode: what is available, sizes and prices. No owner details are shown.' }), h('div', { class: 'acts' }, h('button', { class: 'btn pri', type: 'button', onclick: () => { const pr = $('#print'); pr.textContent = ''; pr.append(h('h1', { text: P.name }), h('p', { text: 'Scan to see available plots' }), box.cloneNode(true)); setTimeout(() => print(), 50); } }, ico('print'), 'Print board'), h('button', { class: 'btn', type: 'button', onclick: () => { S.visitor = true; save(); curProj = P.id; go('map'); toast('This is what visitors see'); } }, ico('map'), 'Preview'))));
  }
  function formProgress(P) {
    const f = h('form', { class: 'form' }), ins = P.progress.map(x => h('input', { type: 'range', min: 0, max: 100, step: 5, value: x.v, 'aria-label': x.k }));
    f.append(h('h2', { id: 'sheetTitle', text: 'Development progress' }), h('p', { class: 'note', text: P.name + ': buyers see this on the project page. Add a dated photo from the site with each update.' }), P.progress.map((x, i) => { const o = h('b', { text: x.v + '%' }); ins[i].addEventListener('input', () => o.textContent = ins[i].value + '%'); return h('label', null, h('span', { style: 'display:flex;justify-content:space-between' }, x.k, o), ins[i]); }), h('label', null, 'Site photo (optional)', h('input', { type: 'file', accept: 'image/*', capture: 'environment' })), h('button', { class: 'btn pri', type: 'submit' }, ico('check'), 'Save progress'));
    f.addEventListener('submit', e => { e.preventDefault(); P.progress.forEach((x, i) => x.v = +ins[i].value); if (P.progress.every(x => x.v >= 100) && P.status === 'planned') P.status = 'ongoing'; closeSheet(); commit('Progress updated for ' + P.name); });
    openSheet(f);
  }
  /* add a newly bought parcel of land to an existing project: it is drawn next to the layout, plotted and put on sale */
  function formLand(P) {
    const f = h('form', { class: 'form' }), kh = h('input', { required: true, placeholder: 'e.g. Khasra 214/3', value: 'Khasra ' + (200 + P.parcels.length * 7) + '/' + (1 + P.parcels.length) });
    const seller = h('input', { required: true, placeholder: 'Seller name' }), cost = h('input', { type: 'number', min: 1, required: true, placeholder: 'Purchase cost' }), cols = h('input', { type: 'number', min: 2, max: 14, value: 6 }), pw = h('input', { type: 'number', min: 10, value: lenN(P.cfg.pw) }), pd = h('input', { type: 'number', min: 20, value: lenN(P.cfg.pd) });
    const prev = h('p', { class: 'note' }), upd = () => { const sq = (+cols.value) * (+pw.value) * 2 * (+pd.value) * (metric() ? 10.7639 : 1); prev.textContent = 'Adds ' + (+cols.value * 2) + ' new plots (' + area(sq / (+cols.value * 2)) + ' each) on the east side of ' + P.name + ', with a road around them.'; };
    [cols, pw, pd].forEach(x => x.addEventListener('input', upd)); upd();
    f.append(h('h2', { id: 'sheetTitle', text: 'Add land to ' + P.name }), h('p', { class: 'note', text: 'New land you bought next to this project. Record the purchase, then PlotBook draws it on the map, cuts it into plots and puts them on sale.' }), h('label', null, 'Land record (khasra / khewat / survey no.)', kh), h('div', { class: 'row2' }, h('label', null, 'Bought from', seller), h('label', null, 'Cost (' + C().sym.trim() + ')', cost)), h('label', null, 'Upload registry / sale deed', h('input', { type: 'file', accept: 'image/*,application/pdf' })),
      h('h3', { class: 'sec' }, h('span', { text: 'Cut into plots' })), h('div', { class: 'row3' }, h('label', null, 'Plots per row', cols), h('label', null, 'Width (' + (metric() ? 'm' : 'ft') + ')', pw), h('label', null, 'Depth (' + (metric() ? 'm' : 'ft') + ')', pd)), prev, h('button', { class: 'btn pri', type: 'submit' }, ico('land'), 'Add land & create plots'));
    f.addEventListener('submit', e => { e.preventDefault(); const k = metric() ? 1 / .3048 : 1, n = Math.max(2, Math.min(14, +cols.value)), w = +pw.value * k, d = +pd.value * k, R = P.geo.R, [, , W] = P.geo.bounds, x0 = W, bw = n * w, bh = 2 * d, y0 = R;
      const blk = P.nextBlock || 'Z', list = plotsOf(P.id), newIds = [];
      for (let half = 0; half < 2; half++) for (let c = 0; c < n; c++) { const x = x0 + c * w, y = y0 + half * d, id = P.id + '-' + blk + (half * n + c + 1) + '-' + now().toString(36);
        list.push({ id, no: blk + '-' + (half * n + c + 1), block: blk, poly: [[x, y], [x + w, y], [x + w, y + d], [x, y + d]], facing: half ? 'South' : 'North', corner: c === 0 || c === n - 1, parkFacing: false, road: R, front: half ? [x + w / 2, y0 + bh + R / 2] : [x + w / 2, R / 2], status: 'avail', price: Math.round(w * d * P.rate / 1000) * 1000, history: [{ t: now(), e: 'Created on newly added land ' + kh.value, by: me() }], docs: [], isNew: true }); newIds.push(id); }
      const parcelPoly = [[x0, 0], [x0 + bw + R, 0], [x0 + bw + R, y0 + bh + R], [x0, y0 + bh + R]];
      P.geo.roads.push({ x: x0, y: 0, w: bw + R, h: R }, { x: x0, y: y0 + bh, w: bw + R, h: R }, { x: x0 + bw, y: 0, w: R, h: y0 + bh + R });
      P.geo.bounds = [0, 0, x0 + bw + R, P.geo.bounds[3]]; P.geo.boundary = P.geo.boundary.map(q => q.slice()); const ne = P.geo.boundary.findIndex(q => q[0] === W && q[1] === 0); if (ne >= 0) P.geo.boundary.splice(ne, 1, [x0 + bw + R, 0], [x0 + bw + R, y0 + bh + R], [W, y0 + bh + R]);
      P.parcels.push({ id: P.id + '-p' + (P.parcels.length + 1), khasra: kh.value.trim(), sqft: (bw + R) * (bh + 2 * R), seller: seller.value.trim(), cost: Math.round(+cost.value / C().rate), date: now(), poly: parcelPoly });
      P.nextBlock = String.fromCharCode(blk.charCodeAt(0) + 1); delete satCache[P.id];
      closeSheet(); curProj = P.id; log(me() + ': added ' + kh.value + ' to ' + P.name + ' (' + newIds.length + ' plots)'); save(); view = 'map'; M.vb = null; render({ flash: newIds }); toast(newIds.length + ' new plots added on the new land'); setTimeout(() => { list.forEach(x => delete x.isNew); save(); }, 2500); });
    openSheet(f); seller.focus();
  }
  function csvImport(P) {
    const file = h('input', { type: 'file', accept: '.csv,text/csv' }), out = h('p', { class: 'note', text: 'Columns: plot, status, price. Status is one of available, hold, booked, sold, resale. Price in ' + C().name + 's.' });
    const sample = () => { const rows = ['plot,status,price'].concat(plotsOf(P.id).slice(0, 6).map(p => [p.no, p.status === 'avail' ? 'available' : p.status, Math.round(p.price * C().rate)].join(','))); const a = h('a', { href: URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv' })), download: 'plotbook-' + P.id + '-sample.csv' }); document.body.append(a); a.click(); a.remove(); };
    file.addEventListener('change', () => { const fl = file.files[0]; if (!fl) return; if (fl.size > 2e6) { out.textContent = 'File too large (2 MB max).'; return; } const rd = new FileReader(); rd.onload = () => {
      const MAP = { available: 'avail', avail: 'avail', hold: 'hold', booked: 'booked', sold: 'sold', resale: 'resale' }; let n = 0, bad = 0;
      String(rd.result).split(/\r?\n/).slice(1).forEach(line => { const [no, st, pr] = line.split(',').map(x => (x || '').trim()); if (!no) return; const p = plotsOf(P.id).find(x => x.no.toLowerCase() === no.toLowerCase()); if (!p) { bad++; return; }
        const nst = MAP[(st || '').toLowerCase()]; if (nst && nst !== p.status && (nst === 'avail' || nst === 'hold')) { p.status = nst; if (nst === 'hold') { p.holdBy = 'Imported'; p.holdUntil = now() + 48 * 3600e3; } } const v = +pr; if (v > 0) p.price = Math.round(v / C().rate); n++; });
      out.textContent = 'Updated ' + n + ' plots' + (bad ? ', ' + bad + ' plot numbers not found' : '') + '.'; save(); log(me() + ': imported CSV for ' + P.name + ' (' + n + ' plots)'); }; rd.readAsText(fl); });
    openSheet(h('div', { class: 'form' }, h('h2', { id: 'sheetTitle', text: 'Import from Excel / CSV' }), h('p', { class: 'note', text: 'Update prices and availability for ' + P.name + ' in bulk. Save your Excel sheet as CSV and upload it here.' }), h('label', null, 'CSV file', file), out, h('button', { class: 'btn', type: 'button', onclick: sample }, ico('doc'), 'Download sample CSV')));
  }
  /* new project wizard: details, cut into plots with live preview, optional layout image */
  function wizard() {
    const st = { name: '', loc: '', status: 'planned', cols: 6, rows: 2, pw: lenN(30), pd: lenN(60), road: lenN(30), park: true, rate: Math.round(3000 * U().per * C().rate), img: null };
    const f = h('form', { class: 'form' }), prev = s('svg', { viewBox: '0 0 300 200', style: 'width:100%;height:170px;background:var(--paper);border-radius:12px' }), info = h('p', { class: 'note' });
    const I = (k, attrs) => { const n = h('input', Object.assign({ value: st[k] }, attrs)); n.addEventListener('input', () => { st[k] = attrs.type === 'number' ? +n.value : n.value; draw(); }); return n; };
    const draw = () => { const k = metric() ? 1 / .3048 : 1, lay = layout({ id: 'x', cols: Math.max(2, Math.min(14, st.cols)), rows: Math.max(1, Math.min(5, st.rows)), pw: st.pw * k, pd: st.pd * k, road: st.road * k, avenue: st.road * k * 1.3, park: st.park && st.rows > 1 ? [0, 0] : null }, 3);
      const [, , W, Hh] = lay.bounds, sc = Math.min(290 / W, 190 / Hh); prev.textContent = ''; const g = s('g', { transform: 'translate(' + (150 - W * sc / 2) + ' ' + (100 - Hh * sc / 2) + ') scale(' + sc + ')' });
      lay.roads.forEach(r => g.append(s('rect', { x: r.x, y: r.y, width: r.w, height: r.h, fill: '#D9D2BF' }))); lay.parks.forEach(p => g.append(s('rect', { x: p.x, y: p.y, width: p.w, height: p.h, fill: '#BFD8A6' }))); lay.plots.forEach(p => g.append(s('polygon', { points: p.poly.map(q => q.join(',')).join(' '), fill: '#9FE3B5', stroke: '#1F2A24', 'stroke-width': 1 / sc, 'vector-effect': 'non-scaling-stroke' })));
      prev.append(g); info.textContent = lay.plots.length + ' plots · ' + area(polyArea(lay.plots[0].poly)) + ' each · total land about ' + area(W * Hh) + ' · stock value ' + money(lay.plots.length * polyArea(lay.plots[0].poly) * (st.rate / C().rate) / U().per); st._lay = lay; };
    const img = h('input', { type: 'file', accept: 'image/*' }); img.addEventListener('change', () => { const fl = img.files[0]; if (!fl) return; if (fl.size > 1.5e6) { toast('Layout image is over 1.5 MB: it will show now but not be saved in this demo'); } const rd = new FileReader(); rd.onload = () => { st.img = rd.result; toast('Layout image attached'); }; rd.readAsDataURL(fl); });
    const status = h('select', { onchange: e => st.status = e.target.value }, h('option', { value: 'planned', text: 'Plotted · not started' }), h('option', { value: 'ongoing', text: 'Ongoing development' }));
    const park = h('input', { type: 'checkbox', checked: true }); park.addEventListener('change', () => { st.park = park.checked; draw(); });
    f.append(h('h2', { id: 'sheetTitle', text: 'New project' }), h('label', null, 'Project name', I('name', { required: true, placeholder: 'e.g. Sunrise Farms Phase 2' })), h('label', null, 'Location', I('loc', { required: true, placeholder: 'Village / road / district' })), h('label', null, 'Stage', status),
      h('label', null, 'Layout plan (photo or scan, optional)', img), h('h3', { class: 'sec' }, h('span', { text: 'Cut the land into plots' })), h('div', { class: 'row3' }, h('label', null, 'Plots per row', I('cols', { type: 'number', min: 2, max: 14 })), h('label', null, 'Block rows', I('rows', { type: 'number', min: 1, max: 5 })), h('label', null, 'Road (' + (metric() ? 'm' : 'ft') + ')', I('road', { type: 'number', min: 10 }))),
      h('div', { class: 'row3' }, h('label', null, 'Plot width', I('pw', { type: 'number', min: 10 })), h('label', null, 'Plot depth', I('pd', { type: 'number', min: 20 })), h('label', null, 'Rate / ' + U().label.toLowerCase(), I('rate', { type: 'number', min: 1 }))), h('label', { style: 'display:flex;gap:8px;align-items:center' }, park, 'Leave the first block as a park'), prev, info, h('button', { class: 'btn pri', type: 'submit' }, ico('check'), 'Create project & map'));
    f.addEventListener('submit', e => { e.preventDefault(); draw(); const id = 'p' + now().toString(36), k = metric() ? 1 / .3048 : 1, rateSqft = st.rate / C().rate / U().per;
      const lay = layout({ id, cols: Math.max(2, Math.min(14, st.cols)), rows: Math.max(1, Math.min(5, st.rows)), pw: st.pw * k, pd: st.pd * k, road: st.road * k, avenue: st.road * k * 1.3, park: st.park && st.rows > 1 ? [0, 0] : null, avenueName: 'Main avenue', roadW: st.road }, 5);
      S.projects.push({ id, name: st.name.trim(), location: st.loc.trim(), status: st.status, rate: rateSqft, cfg: { pw: st.pw * k, pd: st.pd * k }, geo: { roads: lay.roads, parks: lay.parks, bounds: lay.bounds, boundary: lay.boundary, gate: lay.gate, avenueX: lay.avenueX, R: lay.R }, parcels: [{ id: id + '-p1', khasra: 'Main parcel', sqft: polyArea(lay.boundary), seller: '—', cost: 0, date: now(), poly: lay.boundary }], progress: [{ k: 'Demarcation', v: 100 }, { k: 'Roads', v: 0 }, { k: 'Electricity', v: 0 }, { k: 'Boundary wall', v: 0 }], launched: now(), nextBlock: String.fromCharCode(65 + lay.plots.reduce((m, p) => Math.max(m, p.block.charCodeAt(0) - 65), 0) + 1) });
      S.plots[id] = lay.plots.map(p => ({ id: p.id, no: p.no, block: p.block, poly: p.poly, facing: p.facing, corner: p.corner, parkFacing: p.parkFacing, road: p.road, front: p.front, status: 'avail', price: Math.round(polyArea(p.poly) * rateSqft * (p.corner ? 1.1 : 1) / 1000) * 1000, history: [{ t: now(), e: 'Plot created in new layout', by: me() }], docs: [] }));
      log(me() + ': created project ' + st.name + ' with ' + lay.plots.length + ' plots'); save(); closeSheet(); curProj = id; view = 'map'; M.vb = null; render({ flash: S.plots[id].map(p => p.id) }); toast(st.name + ' created with ' + lay.plots.length + ' plots'); });
    draw(); openSheet(f);
  }

  /* ============================== LEADS ============================== */
  let leadF = 'open';
  function vLeads() {
    const v = h('div', { class: 'view' }), inn = h('div', { class: 'view-in' }); v.append(inn);
    const LS = { open: 'Open', new: 'New', visited: 'Visited', negotiating: 'Negotiating', booked: 'Booked', lost: 'Lost' };
    inn.append(h('div', { class: 'h-row' }, h('div', null, h('h2', { text: 'Leads' }), h('p', { text: 'Every visitor, enquiry and follow-up' })), h('button', { class: 'btn pri sm', type: 'button', onclick: () => formLead() }, ico('plus'), 'Add lead')));
    inn.append(h('div', { class: 'tabs2', role: 'group', 'aria-label': 'Lead status' }, Object.keys(LS).map(k => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(leadF === k), onclick: () => { leadF = k; render(); } }, LS[k] + ' ', h('b', { text: S.leads.filter(l => k === 'open' ? !['lost', 'booked'].includes(l.status) : l.status === k).length })))));
    const list = S.leads.filter(l => leadF === 'open' ? !['lost', 'booked'].includes(l.status) : l.status === leadF).sort((a, b) => a.follow - b.follow);
    if (!list.length) inn.append(h('p', { class: 'empty', text: 'No leads here.' }));
    const grid = h('div', { class: 'cards-2' });
    list.forEach(l => grid.append(h('div', { class: 'li', style: 'cursor:pointer;margin:0', role: 'button', tabindex: 0, onclick: () => openLead(l.id), onkeydown: e => { if (e.key === 'Enter') openLead(l.id); } }, h('span', { class: 'av', text: initials(l.name) }), h('div', { class: 'mid' }, h('b', { text: l.name }), h('span', { text: (proj(l.project) || {}).name + ' · ' + l.plots.map(id => (findPlot(id)[0] || {}).no).filter(Boolean).join(', ') })), h('div', { class: 'end' }, h('span', { class: 'lst ' + l.status, text: l.status }), h('b', { class: l.follow < now() && !['lost', 'booked'].includes(l.status) ? 'due' : '', style: 'font-size:12px;margin-top:4px', text: ['lost', 'booked'].includes(l.status) ? '' : l.follow < now() ? 'Call today' : fmtShort(l.follow) })))));
    inn.append(grid);
    return v;
  }
  function openLead(id) {
    const l = S.leads.find(x => x.id === id); if (!l) return; const body = h('div'), wa = (l.phone || '').replace(/[^0-9]/g, '');
    body.append(h('div', { class: 's-head' }, h('div', null, h('h2', { id: 'sheetTitle', text: l.name }), h('p', { text: l.phone + ' · added ' + fmtDate(l.created) })), h('span', { class: 'lst ' + l.status, text: l.status })),
      h('dl', { class: 'kv' }, h('div', null, h('dt', { text: 'Budget' }), h('dd', { text: money(l.budget) })), h('div', null, h('dt', { text: 'Agent' }), h('dd', { text: l.agent })), h('div', { class: 'wide' }, h('dt', { text: 'Note' }), h('dd', { style: 'font-weight:500', text: l.note }))),
      h('h3', { class: 'sec' }, h('span', { text: 'Plots shown' })), h('div', { class: 'tags' }, l.plots.map(pid => { const [p] = findPlot(pid); return p ? h('button', { class: 'chip', type: 'button', onclick: () => { closeSheet(); select(pid); } }, h('i', { style: 'background:' + SCOL[p.status] }), p.no) : null; })),
      h('h3', { class: 'sec' }, h('span', { text: 'Stage' })), h('div', { class: 'tags' }, ['new', 'visited', 'negotiating', 'booked', 'lost'].map(k => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(l.status === k), onclick: () => { l.status = k; save(); openLead(l.id); renderNav(); if (view === 'leads') render(); }, text: k }))),
      h('h3', { class: 'sec' }, h('span', { text: 'Next follow-up' }), h('span', { text: fmtDate(l.follow) })), h('div', { class: 'tags' }, [['Tomorrow', 1], ['In 3 days', 3], ['Next week', 7]].map(([n, d]) => h('button', { class: 'chip', type: 'button', onclick: () => { l.follow = now() + d * DAY; save(); toast('Follow-up set: ' + fmtShort(l.follow)); openLead(l.id); if (view === 'leads') render(); renderNav(); }, text: n }))),
      h('div', { class: 'acts' }, h('a', { class: 'btn pri', href: 'tel:' + (l.phone || '').replace(/\s/g, '') }, ico('phone'), 'Call'), h('a', { class: 'btn wa', href: 'https://wa.me/' + wa + '?text=' + encodeURIComponent('Hello ' + l.name.split(' ')[0] + ', this is ' + me() + ' from ' + S.settings.company + '. Following up on your plot visit.'), target: '_blank', rel: 'noopener' }, ico('wa'), 'WhatsApp')));
    openSheet(body);
  }
  function formLead() {
    const f = h('form', { class: 'form' }), name = h('input', { required: true, placeholder: 'Full name' }), ph = h('input', { required: true, type: 'tel', placeholder: '+91 98xxx xxxxx', pattern: '[0-9+ ]{8,16}' }), pj = h('select', null, S.projects.map(P => h('option', { value: P.id, text: P.name }))), note = h('textarea', { placeholder: 'What are they looking for?' });
    f.append(h('h2', { id: 'sheetTitle', text: 'New lead' }), h('label', null, 'Name', name), h('label', null, 'Phone', ph), h('label', null, 'Interested in', pj), h('label', null, 'Note', note), h('button', { class: 'btn pri', type: 'submit' }, ico('check'), 'Save lead'));
    f.addEventListener('submit', e => { e.preventDefault(); const av = plotsOf(pj.value).find(p => p.status === 'avail'); S.leads.unshift({ id: 'l' + now(), name: name.value.trim(), phone: ph.value.trim(), status: 'new', plots: av ? [av.id] : [], project: pj.value, budget: av ? av.price : 0, agent: me(), follow: now() + DAY, note: note.value.trim() || 'New enquiry', created: now() }); closeSheet(); leadF = 'open'; commit('Lead saved'); });
    openSheet(f); name.focus();
  }

  /* ============================== MONEY ============================== */
  let moneyTab = 'dues';
  function vMoney() {
    const v = h('div', { class: 'view' }), inn = h('div', { class: 'view-in' }); v.append(inn);
    const all = allPlots(), soldP = all.filter(p => p.schedule), value = soldP.reduce((a, p) => a + p.price, 0), got = soldP.reduce((a, p) => a + paid(p), 0), od = overdue(), odAmt = od.reduce((a, o) => a + o.x.amt, 0);
    const resale = all.filter(p => p.status === 'resale'), com = S.receipts.filter(r => r.mode === 'Commission').reduce((a, r) => a + r.amt, 0);
    inn.append(h('div', { class: 'h-row' }, h('div', null, h('h2', { text: 'Money' }), h('p', { text: 'Collections, dues, receipts and resale' }))));
    const K = (l, val, sub, hi) => h('div', { class: 'kpi' + (hi ? ' hi' : '') }, h('small', { text: l }), h('b', { text: val }), h('span', { text: sub }));
    inn.append(h('div', { class: 'kpis' }, K('Sales value', money(value), soldP.length + ' plots'), K('Received', money(got), Math.round(got / value * 100) + '% collected', true), K('Still to collect', money(value - got), 'on payment plans'), K('Overdue', money(odAmt), od.length + ' instalments')));
    inn.append(h('div', { class: 'tabs2' }, [['dues', 'Overdue & upcoming'], ['receipts', 'Receipts'], ['resale', 'Resale (' + resale.length + ')']].map(([k, l]) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(moneyTab === k), onclick: () => { moneyTab = k; render(); }, text: l }))));
    const grid = h('div', { class: 'cards-2' });
    if (moneyTab === 'dues') { const up = []; for (const k in S.plots) S.plots[k].forEach(p => { const nx = (p.schedule || []).find(x => !x.paid); if (nx) up.push({ p, x: nx, P: proj(k) }); }); up.sort((a, b) => a.x.due - b.x.due);
      up.slice(0, 24).forEach(({ p, x, P }) => { const late = x.due < now(), msg = 'Dear ' + p.owner.split(' ')[0] + ', a gentle reminder that ' + money(x.amt, true) + ' (' + x.label + ') for plot ' + p.no + ', ' + P.name + (late ? ' was due on ' : ' is due on ') + fmtDate(x.due) + '. Thank you. ' + S.settings.company;
        grid.append(h('div', { class: 'li', style: 'margin:0' }, h('span', { class: 'av', text: p.no.split('-')[0] }), h('div', { class: 'mid' }, h('b', { text: p.owner + ' · ' + p.no }), h('span', { text: P.name + ' · ' + x.label })), h('div', { class: 'end' }, h('b', { text: money(x.amt) }), h('span', { class: late ? 'due' : '', text: (late ? 'Overdue · ' : '') + fmtShort(x.due) })),
          h('a', { class: 'ibtn', href: 'https://wa.me/' + (p.phone || '').replace(/[^0-9]/g, '') + '?text=' + encodeURIComponent(msg), target: '_blank', rel: 'noopener', 'aria-label': 'Send WhatsApp reminder to ' + p.owner, title: 'Send reminder' }, ico('wa')), h('button', { class: 'ibtn', type: 'button', 'aria-label': 'Record payment from ' + p.owner, title: 'Record payment', onclick: () => formPay(p) }, ico('receipt')))); }); }
    if (moneyTab === 'receipts') S.receipts.slice().sort((a, b) => b.t - a.t).slice(0, 30).forEach(r => { const [p] = findPlot(r.plot); grid.append(h('div', { class: 'li', style: 'margin:0' }, h('span', { class: 'av' }, ico('receipt', 18)), h('div', { class: 'mid' }, h('b', { text: r.who }), h('span', { text: (p ? 'Plot ' + p.no + ' · ' : '') + r.mode + ' · ' + fmtDate(r.t) })), h('div', { class: 'end' }, h('b', { class: 'ok', text: '+' + money(r.amt) }), h('span', { text: '#' + String(r.id).slice(-5).toUpperCase() })))); });
    if (moneyTab === 'resale') { inn.append(h('p', { class: 'note', style: 'margin-bottom:10px', text: 'Buyers reselling through you. You earn ' + S.settings.commission + '% commission plus the transfer fee. Earned so far: ' + money(com) + '.' }));
      resale.forEach(p => grid.append(h('div', { class: 'li', style: 'margin:0;cursor:pointer', onclick: () => select(p.id) }, h('span', { class: 'av', style: 'color:#C084FC', text: p.no.split('-')[0] }), h('div', { class: 'mid' }, h('b', { text: 'Plot ' + p.no + ' · ' + p.owner }), h('span', { text: findPlot(p.id)[1].name + ' · bought ' + money(p.price) })), h('div', { class: 'end' }, h('b', { text: money(p.ask) }), h('span', { class: 'ok', text: '+' + Math.round((p.ask / p.price - 1) * 100) + '% · fee ' + money(Math.round(p.ask * S.settings.commission / 100)) }))))); }
    inn.append(grid);
    return v;
  }

  /* ============================== SHEET ============================== */
  let lastFocus = null;
  function openSheet(content) { const sh = $('#sheet'), b = $('#sheetBody'); lastFocus = lastFocus || document.activeElement; b.textContent = ''; b.append(content); b.scrollTop = 0; sh.hidden = false; $('#scrim').hidden = false; requestAnimationFrame(() => { sh.classList.add('on'); $('#scrim').classList.add('on'); }); if (!content.querySelector('input,select')) $('#sheetClose').focus({ preventScroll: true }); }
  function closeSheet() { const sh = $('#sheet'); if (sh.hidden) return; sh.classList.remove('on'); $('#scrim').classList.remove('on'); setTimeout(() => { if (!sh.classList.contains('on')) { sh.hidden = true; $('#scrim').hidden = true; } }, 450);
    if (M.sel && view === 'map') { M.sel = null; paintPlots(); if (M.gps) drawMap(); } if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true }); lastFocus = null; }
  $('#sheetClose').addEventListener('click', closeSheet); $('#scrim').addEventListener('click', closeSheet);
  addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
  /* swipe the sheet down to close (phones) */
  (() => { let y0 = null; const sh = $('#sheet'); sh.addEventListener('touchstart', e => { if ($('#sheetBody').scrollTop <= 0) y0 = e.touches[0].clientY; }, { passive: true }); sh.addEventListener('touchmove', e => { if (y0 == null) return; const dy = e.touches[0].clientY - y0; if (dy > 0 && !wide()) sh.style.transform = 'translateY(' + dy + 'px)'; }, { passive: true }); sh.addEventListener('touchend', e => { if (y0 == null) return; const dy = e.changedTouches[0].clientY - y0; sh.style.transform = ''; y0 = null; if (dy > 110) closeSheet(); }); })();

  /* ============================== SETTINGS & ONBOARDING ============================== */
  function unitPicker(onPick) { return h('div', { class: 'unitg', role: 'group', 'aria-label': 'Area unit' }, Object.entries(UNITS).map(([k, u]) => h('button', { type: 'button', 'aria-pressed': String(S.settings.unit === k), onclick: e => { S.settings.unit = k; e.currentTarget.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); onPick && onPick(); } }, h('b', { text: u.label }), h('span', { text: u.sub })))); }
  function currPicker() { return h('select', { 'aria-label': 'Currency', onchange: e => { S.settings.currency = e.target.value; } }, Object.entries(CURR).map(([k, c]) => h('option', { value: k, selected: S.settings.currency === k ? true : null, text: c.sym.trim() + '  ' + c.name + ' (' + k + ')' }))); }
  function rolePicker(after) { return h('div', { class: 'opt', role: 'group', 'aria-label': 'Who uses this phone' }, Object.entries(ROLES).map(([k, r]) => h('button', { type: 'button', 'aria-pressed': String(S.role === k), onclick: e => { S.role = k; e.currentTarget.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); after && after(); } }, h('div', null, h('b', { text: r.label }), h('span', { text: r.desc })), h('i')))); }
  function onboarding() {
    const o = $('#onb'), inn = h('div', { class: 'onb-in' }), co = h('input', { value: S.settings.company, 'aria-label': 'Company name', style: 'width:100%' });
    inn.append(h('div', { class: 'mark' }, s('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.2 }, s('path', { d: 'M3 4h7v7H3zM14 4h7v4h-7zM14 12h7v8h-7zM3 15h7v5H3z' }))),
      h('h1', null, 'Every plot, ', h('em', { text: 'one tap' }), ' away.'), h('p', { text: 'Set up PlotBook in 20 seconds. You can change all of this later in Settings.' }),
      h('p', { class: 'step-l', text: '1 · Company name' }), h('div', { class: 'form' }, co),
      h('p', { class: 'step-l', text: '2 · How do you measure land?' }), unitPicker(),
      h('p', { class: 'step-l', text: '3 · Currency' }), h('div', { class: 'form' }, currPicker()),
      h('p', { class: 'step-l', text: '4 · Who is using this phone?' }), rolePicker(),
      h('button', { class: 'btn pri', type: 'button', style: 'width:100%;margin-top:22px;height:52px', onclick: () => { S.settings.company = co.value.trim() || S.settings.company; S.settings.setup = true; save(); if (!reduced && window.gsap) gsap.to(o, { opacity: 0, y: -30, duration: .45, ease: 'power2.in', onComplete: () => { o.hidden = true; o.style.cssText = ''; } }); else o.hidden = true; render(); } }, 'Open my projects ', ico('map')),
      h('p', { style: 'margin-top:14px;font-size:12px;color:var(--faint);text-align:center', text: 'Demo: sample projects and people are fictional. Nothing leaves this browser.' }));
    o.textContent = ''; o.append(inn); o.hidden = false; if (!reduced && window.gsap) gsap.from(inn.children, { y: 18, opacity: 0, stagger: .05, duration: .5, ease: 'power3.out' });
  }
  function settings() {
    const co = h('input', { value: S.settings.company }), com = h('input', { type: 'number', min: 0, max: 10, step: .5, value: S.settings.commission }), lang = h('select', null, [['en', 'English'], ['hi', 'हिन्दी (Hindi)'], ['pa', 'ਪੰਜਾਬੀ (Punjabi)']].map(([k, n]) => h('option', { value: k, selected: S.settings.lang === k ? true : null, text: n })));
    const f = h('form', { class: 'form' }, h('h2', { id: 'sheetTitle', text: 'Settings' }), h('label', null, 'Company name', co), h('label', null, 'Area unit'), unitPicker(), h('label', null, 'Currency', currPicker()), h('label', null, 'Language', lang), h('label', null, 'Resale commission (%)', com), h('label', null, 'Signed in as'), rolePicker(),
      h('button', { class: 'btn pri', type: 'submit' }, ico('check'), 'Save'), h('button', { class: 'btn danger', type: 'button', onclick: () => { if (!confirm('Reset the demo to the sample projects?')) return; localStorage.removeItem(KEY); load(); S.settings.setup = true; save(); closeSheet(); M.vb = null; render(); toast('Demo data reset'); } }, 'Reset demo data'));
    f.addEventListener('submit', e => { e.preventDefault(); S.settings.company = co.value.trim() || S.settings.company; S.settings.commission = Math.max(0, +com.value || 0); S.settings.lang = lang.value; if (!navAllowed(view)) view = 'map'; save(); closeSheet(); render(); toast('Settings saved'); });
    openSheet(f);
  }
  $('#setBtn').addEventListener('click', settings);
  $('#visBtn').addEventListener('click', () => { S.visitor = !S.visitor; save(); if (!navAllowed(view)) view = 'map'; closeSheet(); render(); toast(S.visitor ? 'Visitor mode on: owner names, numbers and dues are hidden' : 'Visitor mode off'); });

  /* ============================== boot ============================== */
  load();
  if (qs.get('visitor') === '1') S.visitor = true;
  if (qs.get('role') && ROLES[qs.get('role')]) S.role = qs.get('role');
  if (qs.get('p') && proj(qs.get('p'))) { curProj = qs.get('p'); view = 'map'; }
  const skipSetup = qs.get('setup') === 'skip';
  save();
  render(qs.get('plot') ? { select: qs.get('plot') } : {});
  if (!S.settings.setup && !skipSetup) onboarding();
  /* stay in sync with the other screen of the showcase (same browser, same data) */
  addEventListener('storage', e => { if (e.key !== KEY || !e.newValue) return; const keepSel = M.sel; load(); const sheetOpen = !$('#sheet').hidden; if (!$('#onb').hidden && S.settings.setup) $('#onb').hidden = true; render(); if (keepSel && sheetOpen && view === 'map') { M.sel = keepSel; paintPlots(); openPlot(keepSel); } });
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (view === 'map') applyVB(); }, 120); });
  setInterval(() => { const before = JSON.stringify(allPlots().map(p => p.status)); expireHolds(); if (JSON.stringify(allPlots().map(p => p.status)) !== before) { save(); render(); } }, 60000);
})();
