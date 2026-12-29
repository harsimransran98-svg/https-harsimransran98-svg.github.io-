/* Solstice Energy: one ball of sunlight is the hero, the unit and the button. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, tallQ = matchMedia('(max-width:900px), (max-aspect-ratio:1/1)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, seg = (p, a, b) => clamp((p - a) / (b - a));
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const press = (e, v) => e.setAttribute('aria-pressed', v), money = n => '$' + Math.round(n).toLocaleString('en-US');

/* ---------- film: first picture now, the rest after the page has loaded ---------- */
const cv = $('#film'), g = cv.getContext('2d'), sets = {}; let at = -1, loaded = false;
const url = (k, i) => `solstice/${k}/f${String(i).padStart(3, '0')}.webp`, SIZE = { d: [130, 1600, 900], m: [100, 720, 1280] };
const kind = () => tallQ.matches ? 'm' : 'd';
const load = k => {
  const n = SIZE[k][0], s = sets[k] = sets[k] || { a: new Array(n), all: false }, get = (i, then) => { if (s.a[i]) return then && then(); const m = new Image(); m.decoding = 'async'; m.onload = () => { s.a[i] = m; at = -1; then && then(); }; m.onerror = () => then && then(); m.src = url(k, i); };
  if (!s.first) { s.first = true; get(0); }
  if (loaded && !s.all && !still) { s.all = true; const q = []; for (const st of [16, 8, 4, 2, 1]) for (let i = 0; i < n; i += st) if (!q.includes(i)) q.push(i); let j = 0; const next = () => { if (j < q.length) get(q[j++], next); }; for (let c = 0; c < 6; c++) next(); }
  return s.a;
};
const fit = () => { const { width: W, height: H } = cv, [, w, h] = SIZE[kind()], s = Math.max(W / w, H / h); return [s, (W - w * s) / 2, (H - h * s) / 2, w, h]; };
const show = p => { const k = kind(), a = load(k), i = Math.round(p * (a.length - 1)); if (i === at) return; let m = null; for (let d = 0; d < a.length && !m; d++) m = a[i - d] || a[i + d]; if (!m) return; at = i; const [s, x, y, w, h] = fit(); g.drawImage(m, x, y, w * s, h * s); };
addEventListener('load', () => { loaded = true; load(kind()); });

const run = $('#run'), h1 = $('#h1'), sub = $('#sub'), cap = $('#cap'), root = document.documentElement;
const CAP = [[0, ''], [.15, 'It lands on your roof.'], [.27, 'It rolls into your home.'], [.47, 'The battery keeps the rest.'], [.625, 'Then the sun sets.'], [.72, 'Your lights stay on.'], [.8, 'So does the kettle.'], [.87, 'And tomorrow\u2019s drive.'], [.95, 'All from this afternoon.']];
let p = 0, capN = 0;
const setCap = n => { capN = n; cap.replaceChildren(); CAP[n][1].split(' ').forEach((w, i, a) => { const s = make('span'), b = make('i', '', w); s.append(b); cap.append(s); if (i < a.length - 1) cap.append(' '); }); if (window.gsap && !still) gsap.from($$('i', cap), { yPercent: 115, duration: .6, stagger: .045, ease: 'expo.out' }); };
/* the full stop of the headline is the ball in the picture */
const setH1 = () => {
  const r = cv.getBoundingClientRect(), d = cv.width / r.width, [s, x, y, w, h] = fit(), tall = kind() === 'm', B = tall ? [.665, .523, .0925] : [.7017, .3745, .154], bx = (x + B[0] * w * s) / d, by = (y + B[1] * h * s) / d, br = B[2] * h * s / d;
  h1.style.fontSize = '100px'; const wd = h1.offsetWidth; let f;
  if (tall) { f = Math.min((r.width - 32) / wd * 100, (by - br - 90) / 1.72); h1.style.fontSize = f + 'px'; h1.style.left = '16px'; h1.style.top = Math.max(74, by - br - f * 1.74 - 8) + 'px'; }
  else { const pad = parseFloat(getComputedStyle(sub).left); f = Math.min((bx - br - pad) / (wd * 1.03) * 100, (by + br - 84) / 1.53); h1.style.fontSize = f + 'px'; h1.style.left = bx - br - f * .06 - wd * f / 100 + 'px'; h1.style.top = by + br - f * 1.5 + 'px'; }
};
const drawRun = () => { show(p); const o = 1 - seg(p, .025, .07); h1.style.opacity = sub.style.opacity = o; h1.style.visibility = sub.style.visibility = o ? '' : 'hidden'; h1.style.transform = `translateY(${(1 - o) * -60}px)`; let n = 0; CAP.forEach((c, i) => { if (p >= c[0]) n = i; }); if (n !== capN) setCap(n); cap.style.color = p > .585 ? 'var(--white)' : ''; };

/* ---------- planner ---------- */
const CITY = { London: 2.6, Toronto: 3.2, Sydney: 4, Dubai: 4.7, Phoenix: 4.9 }, KW = .43, MAX = 24;
const USE = [['Lights', 1, 'M20 40h12M22 45h8M26 6a15 15 0 0 0-8 27v3h16v-3a15 15 0 0 0-8-27z'], ['Kettle', 1, 'M14 44h26l-3-26H17zM20 18c0-8 14-8 14 0M37 22c12-2 12 16 2 16M17 24L7 17'], ['Fridge', 1, 'M14 5h24v40H14zM14 20h24M20 11v4M20 26v7'], ['Laundry', 1, 'M9 6h34v40H9zM9 15h34M15 10.5h6M26 40a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM17 31c5-4 12 4 18-1'], ['Cooking', 2, 'M10 24h32v14a7 7 0 0 1-7 7H17a7 7 0 0 1-7-7zM4 26h6M42 26h6M20 17c-3-4 3-5 0-10M31 17c-3-4 3-5 0-10'], ['Hot water', 4, 'M26 5c10 13 15 19 15 26a15 15 0 0 1-30 0c0-7 5-13 15-26zM19 32a7 7 0 0 0 7 7'], ['Cooling', 10, 'M26 4v44M7 15l38 22M45 15L7 37M20 8l6 6 6-6M20 44l6-6 6 6'], ['Car, 40 miles', 12, 'M6 36V26l6-3 6-10h16l7 10 6 3v10zM6 30h40M15 41a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM37 41a4 4 0 1 0 0-8 4 4 0 0 0 0 8z']];
const S = { city: 'Phoenix', on: new Set([0, 1, 2, 4]), roof: Array.from({ length: MAX }, (_, i) => i % 6 > 0 && i % 6 < 5 && i < 18), rate: .3 };
const tiles = $('#tiles'), uses = $('#uses');
for (const c of Object.keys(CITY)) { const b = make('button', 'chip', c); b.type = 'button'; b.addEventListener('click', () => { S.city = c; plan(); }); $('#city').append(b); }
for (let i = 0; i < MAX; i++) { const b = make('button'); b.type = 'button'; b.setAttribute('aria-label', 'Panel space ' + (i + 1)); b.addEventListener('click', () => { S.roof[i] = !S.roof[i]; plan(); }); tiles.append(b); }
const NS = 'http://www.w3.org/2000/svg';
USE.forEach((u, i) => { const b = make('button', 'use'), s = document.createElementNS(NS, 'svg'), d = document.createElementNS(NS, 'path'), t = make('span'); s.setAttribute('viewBox', '0 0 52 52'); s.setAttribute('aria-hidden', 'true'); d.setAttribute('d', u[2]); s.append(d); t.append(make('b', '', u[0]), make('small', '', u[1] + (u[1] > 1 ? ' balls a day' : ' ball a day'))); b.type = 'button'; b.append(s, t); b.addEventListener('click', () => { S.on.has(i) ? S.on.delete(i) : S.on.add(i); plan(i); }); uses.append(b); });
const ORDER = [8, 9, 14, 15, 7, 10, 13, 16, 2, 3, 20, 21, 1, 4, 19, 22, 6, 11, 12, 17, 0, 5, 18, 23];
$('#more').addEventListener('click', () => { const i = ORDER.find(k => !S.roof[k]); if (i != null) S.roof[i] = true; plan(); }); $('#less').addEventListener('click', () => { const i = [...ORDER].reverse().find(k => S.roof[k]); if (i != null) S.roof[i] = false; plan(); });
$('#rate').addEventListener('input', e => { S.rate = +e.target.value; plan(); });
const plan = hit => {
  const n = S.roof.filter(Boolean).length, made = Math.round(n * KW * CITY[S.city]), need = [...S.on].reduce((a, i) => a + USE[i][1], 0), left = made - need;
  $$('button', $('#city')).forEach(b => press(b, b.textContent === S.city)); $$('button', tiles).forEach((b, i) => press(b, S.roof[i])); $('#cnt').textContent = n === 1 ? '1 panel' : n + ' panels';
  let pool = made; $$('.use', uses).forEach((b, i) => { const on = S.on.has(i); press(b, on); let ok = true; if (on) { ok = pool >= USE[i][1]; if (ok) pool -= USE[i][1]; } b.classList.toggle('short', on && !ok); });
  const per = KW * CITY[S.city], add = Math.ceil(-left / per), T = !n ? 'An empty roof catches nothing. Add a panel.' : left > 0 ? `${made} balls a day. ${left} to spare.` : left === 0 ? `${made} balls a day. Every one is used.` : n + add <= MAX ? `${made} balls a day. Add ${add} more ${add > 1 ? 'panels' : 'panel'} to run it all.` : `${made} balls a day. ${-left} short, so the grid helps out.`;
  if ($('#big').textContent !== T) $('#big').textContent = T;
  const price = n * KW * 2800 + 9500, save = Math.min(made, need) * 365 * S.rate, yrs = price / save;
  $('#rN').textContent = '$' + S.rate.toFixed(2); $('#rate').setAttribute('aria-valuetext', '$' + S.rate.toFixed(2)); $('#cost').textContent = !n || !need ? 'Add panels and switch something on to see the price.' : `${money(Math.round(price / 100) * 100)} fitted, with a battery. It saves about ${money(save)} a year` + (yrs <= 30 ? ` and pays for itself in ${Math.round(yrs)} years.` : '.');
  $('#eT').textContent = n ? `${n} ${n > 1 ? 'panels' : 'panel'} in ${S.city}. Shall we come and look?` : 'Shall we come and look?'; $('#done').textContent = '';
  jar(Math.max(0, left), hit);
};
$('#book').addEventListener('click', () => { $('#done').textContent = 'On a live site this sends your roof plan to the solar team. This is a concept, so nothing was sent.'; });

/* ---------- jar: small ball physics ---------- */
const jc = $('#jar'), jg = jc.getContext('2d'); let W = 0, H = 0, R = 24, balls = [], want = 0, wait = 0, awake = 0, sprite = null;
const jarSize = () => { const r = jc.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; jc.width = W * d; jc.height = H * d; jg.setTransform(d, 0, 0, d, 0, 0); R = clamp(Math.sqrt(W * H * .0041), 16, 48); sprite = document.createElement('canvas'); const q = Math.ceil(R * 2 * d); sprite.width = sprite.height = q; const c = sprite.getContext('2d'), k = c.createRadialGradient(q * .34, q * .28, 0, q * .5, q * .5, q * .5); k.addColorStop(0, '#fff0a0'); k.addColorStop(.35, '#ffd23a'); k.addColorStop(.72, '#ffb515'); k.addColorStop(1, '#f0800a'); c.fillStyle = k; c.beginPath(); c.arc(q / 2, q / 2, q / 2 - .5, 0, 7); c.fill(); awake = 200; };
const jar = (n, hit) => { const live = balls.filter(b => !b.out); want = n; if (live.length > n) { const c = hit != null && uses.children[hit].getBoundingClientRect(), j = jc.getBoundingClientRect(), tx = c ? clamp(c.left + c.width / 2 - j.left, 0, W) : W / 2; live.sort((a, b) => a.y - b.y).slice(0, live.length - n).forEach((b, i) => { b.out = 1 + i * 2; b.tx = tx; }); } awake = 260; };
const step = () => {
  const live = balls.filter(b => !b.out); if (live.length < want && --wait <= 0) { balls.push({ x: W * (.3 + Math.random() * .4), y: -R, vx: (Math.random() - .5) * 5, vy: 3 }); wait = want - live.length > 14 ? 2 : 4; awake = 260; }
  for (const b of balls) { if (b.out) { if (--b.out <= 1) { b.out = 1.5; b.vy += .9; b.vx = lerp(b.vx, (b.tx - b.x) * .09, .2); if (!b.go) { b.go = true; b.vy = -13; } b.x += b.vx; b.y += b.vy; } continue; } b.vy += .55; b.vx *= .992; b.x += b.vx; b.y += b.vy; }
  balls = balls.filter(b => !(b.go && b.y > H + R * 2));
  const a = balls.filter(b => !b.go); for (let k = 0; k < 5; k++) { for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) { const p1 = a[i], p2 = a[j], dx = p2.x - p1.x, dy = p2.y - p1.y, m = dx * dx + dy * dy; if (m < 4 * R * R && m > .01) { const l = Math.sqrt(m), o = (2 * R - l) / 2, nx = dx / l, ny = dy / l; p1.x -= nx * o; p1.y -= ny * o; p2.x += nx * o; p2.y += ny * o; if (!k) { const v = (p2.vx - p1.vx) * nx + (p2.vy - p1.vy) * ny; if (v < 0) { const e = v * .62; p1.vx += nx * e; p1.vy += ny * e; p2.vx -= nx * e; p2.vy -= ny * e; } } } } for (const b of a) { if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx) * .4; } if (b.x > W - R) { b.x = W - R; b.vx = -Math.abs(b.vx) * .4; } if (b.y > H - R) { b.y = H - R; if (b.vy > 0) b.vy = b.vy > 2 ? -b.vy * .38 : 0; b.vx *= .94; } } }
};
const drawJar = () => { jg.clearRect(0, 0, W, H); for (const b of balls) jg.drawImage(sprite, b.x - R, b.y - R, R * 2, R * 2); };
jc.parentNode.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = jc.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; for (const b of balls) { const dx = b.x - x, dy = b.y - y, l = Math.hypot(dx, dy); if (l < R * 2.6 && l > 1) { b.vx += dx / l * 1.6; b.vy += dy / l * 1.6; awake = 200; } } });

/* ---------- run ---------- */
let lenis = null; if (!still && window.Lenis) { lenis = new Lenis({ lerp: .11 }); window.__lenis = lenis; }
const head = () => { const s = [...$$('main > section'), $('.foot')].reverse().find(e => { const r = e.getBoundingClientRect(); return r.top <= 40 && r.bottom > 40; }); root.classList.toggle('dark', s === run && p > .585); root.classList.toggle('past', !!s && s !== run); root.classList.toggle('last', !!s && s.id === 'end'); root.classList.toggle('here', !!s && s.id === 'plan'); };
const seen = e => { const r = e.getBoundingClientRect(); return r.bottom > -100 && r.top < innerHeight + 100; };
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); const y = t.getBoundingClientRect().top + scrollY; lenis ? lenis.scrollTo(y, { duration: 1.6 }) : scrollTo(0, y); if (a.className === 'skip') { t.tabIndex = -1; t.focus({ preventScroll: true }); } }));
addEventListener('scroll', head, { passive: true });
let last = 0; const frame = t => {
  if (lenis) lenis.raf(t);
  if (seen(run)) { const r = run.getBoundingClientRect(), to = still ? 0 : clamp(-r.top / (r.height - innerHeight)), n = Math.abs(to - p) < .0004 ? to : lerp(p, to, .22); if (n !== p || at < 0) { p = n; drawRun(); head(); } }
  if (awake > 0 && seen(jc)) { if (still) { for (let i = 0; i < 400; i++) step(); awake = 1; } const k = Math.min(3, Math.round((t - last) / 16.7) || 1); for (let i = 0; i < k; i++) step(); awake--; drawJar(); }
  last = t; requestAnimationFrame(frame);
};
const all = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); at = -1; setH1(); jarSize(); drawRun(); }; let rz, rw = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(all, 120); });
all(); plan(); head(); requestAnimationFrame(frame); if (document.fonts) { document.fonts.ready.then(all); document.fonts.load('800 100px Gabarito').then(all, () => {}); document.fonts.addEventListener('loadingdone', all); }
if (!still && window.gsap && window.ScrollTrigger && window.MotionPathPlugin) { gsap.registerPlugin(ScrollTrigger, MotionPathPlugin); const mm = gsap.matchMedia();
  mm.add('(min-width:901px) and (min-aspect-ratio:1/1)', () => {
    const road = $('#road'), pts = () => { const l = $('#rail'), L = l.getTotalLength(), w = road.clientWidth / 1200, h = road.clientHeight / 760; return Array.from({ length: 60 }, (_, i) => { const q = l.getPointAtLength(L * i / 59); return { x: q.x * w, y: q.y * h - 36 }; }); };
    gsap.to('#roll', { motionPath: { path: pts(), curviness: 1 }, ease: 'none', scrollTrigger: { trigger: road, start: 'top 72%', end: 'bottom 55%', scrub: 1 } });
    $$('.road li').forEach(l => gsap.from(l, { y: 40, opacity: 0, duration: .8, ease: 'expo.out', scrollTrigger: { trigger: l, start: 'top 84%' } })); gsap.from('.sun', { y: -500, duration: 1.3, ease: 'bounce.out', scrollTrigger: { trigger: '.end', start: 'top 45%' }, clearProps: 'transform' }); });
  mm.add('(max-width:900px), (max-aspect-ratio:1/1)', () => { gsap.to('#roll', { y: () => $('#road').clientHeight - 40, ease: 'none', scrollTrigger: { trigger: '#road', start: 'top 60%', end: 'bottom 60%', scrub: 1, invalidateOnRefresh: true } }); }); }
})();
