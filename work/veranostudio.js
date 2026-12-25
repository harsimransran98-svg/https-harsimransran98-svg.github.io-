/* Verano Studio: a fitting room drawn from photo cut-outs, with real mirror maths. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, tallQ = matchMedia('(max-width:900px), (max-aspect-ratio:1/1)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, seg = (p, a, b) => clamp((p - a) / (b - a)), io = t => t * t * (3 - 2 * t), out = t => 1 - Math.pow(1 - t, 3);
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const usd = n => '$' + n.toLocaleString('en-US');

/* figures: [width, centre x] at 1400 px tall */
const M = {"a-back":[513,222],"a-ear":[429,234],"a-hip":[428,190],"a-stepr":[418,200],"a-walk":[413,184],"a-stepl":[427,229],"s-side":[407,187],"s-hip":[611,252],"s-stepl":[536,244],"s-chest":[379,202],"s-back":[458,252],"p-stepr":[325,147],"p-side":[315,151],"p-hip":[568,228],"p-walk":[483,259],"p-back":[888,423]};
const pics = {}, src = k => `verano/s/${k}${tallQ.matches ? '-m' : ''}.webp`;
const load = k => pics[k] || (pics[k] = (() => { const i = new Image(); i.decoding = 'async'; i.onload = () => { i.ok = true; dirty = true; }; i.src = src(k); return i; })());
let dirty = true;

/* ---------- the room ---------- */
const room = $('#room'), cv = $('#c'), g = cv.getContext('2d'), wall = $('#wall'), hello = $('#hello'), fin = $('#fin'), caps = $$('.cap');
let W = 0, H = 0, D = 1, tall = false, wallW = 1, wallH = 1, L = {};
const size = () => {
  const r = cv.getBoundingClientRect(); W = r.width; H = r.height; tall = tallQ.matches; D = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(W * D); cv.height = Math.round(H * D);
  L = tall ? { mx: .66, hw: .36, mz: .95, hero: H * .74 / 1.76, room: Math.min(H * .60 / 1.76, W / 1.75), end: Math.min(H * .60 / 1.76, W / 1.72), by: .775, byEnd: .95, gap: .54 } : { mx: 1.28, hw: .47, mz: .8, hero: H * .9 / 1.76, room: H * .72 / 1.76, end: H * .6 / 1.76, by: .9, byEnd: .955, gap: .66 };
  wall.style.fontSize = ''; const fs = parseFloat(getComputedStyle(wall.parentNode).fontSize), w0 = wall.offsetWidth; wall.style.fontSize = Math.min(fs * W * .965 / w0, H * .62) + 'px'; wallW = wall.offsetWidth; wallH = wall.offsetHeight; dirty = true;
};
const cam = { cx: 0, x: 0, y: 1.05, z: -5, f: 1, by: 0 };
/* screen height of the floor rises with distance, so feet further back sit higher */
const PT = (x, y, z) => { const s = cam.f / Math.max(.4, z - cam.z), hy = cam.by - cam.y * cam.S; return [cam.cx + (x - cam.x) * s, hy + (cam.y - y) * s, s]; };

const HGT = 1.76;
const drawFig = (k, x, z, flip, bob = 0, alpha = 1) => { const im = load(k); if (!im.ok) return; const [w, ax] = M[k], [sx, sy, s] = PT(x, bob, z), h = HGT * s, r = h / 1400; g.save(); g.globalAlpha = alpha; g.translate(sx, sy); if (flip) g.scale(-1, 1); g.drawImage(im, -ax * r, -h, w * r, h); g.restore(); };
const shadow = (x, z, a = 1) => { const [sx, sy, s] = PT(x, 0, z); g.save(); g.translate(sx, sy - .015 * s); g.scale(1, .2); for (const [r, o] of [[.62, .2], [.26, .42]]) { const q = g.createRadialGradient(0, 0, 0, 0, 0, r * s); q.addColorStop(0, `rgba(96,58,0,${o * a})`); q.addColorStop(1, 'rgba(96,58,0,0)'); g.fillStyle = q; g.fillRect(-r * s, -r * s, r * 2 * s, r * 2 * s); } g.restore(); };
const poly = a => { g.beginPath(); a.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); };
const tube = (a, b, w, c = ['#f4f5f6', '#a9afb5', '#6d747b']) => { const A = PT(...a), B = PT(...b), lw = w * (A[2] + B[2]) / 2; g.lineCap = 'round'; c.slice().reverse().forEach((col, i) => { g.strokeStyle = col; g.lineWidth = lw * [1, .72, .3][i]; g.beginPath(); g.moveTo(A[0] - lw * .1 * i, A[1]); g.lineTo(B[0] - lw * .1 * i, B[1]); g.stroke(); }); };

const mirror = (side, off, figs) => { /* side -1 left, 1 right */
  const mx = side * (L.mx + off * 3.2), mz = L.mz, th = side * -.52, u = [Math.cos(th), Math.sin(th)], n = [-side * Math.abs(Math.sin(th)), -Math.cos(th)];
  const y0 = .09, y1 = 2.12, a = [mx - u[0] * L.hw, mz - u[1] * L.hw], b = [mx + u[0] * L.hw, mz + u[1] * L.hw];
  if (off > .98) return; const q = [PT(a[0], y0, a[1]), PT(b[0], y0, b[1]), PT(b[0], y1, b[1]), PT(a[0], y1, a[1])];
  for (const e of [a, b]) tube([e[0] + n[0] * .3, .02, e[1] + n[1] * .3], [e[0] - n[0] * .3, .02, e[1] - n[1] * .3], .035);
  poly(q); const gr = g.createLinearGradient(q[3][0], q[3][1], q[1][0], q[1][1]); gr.addColorStop(0, '#fff3b8'); gr.addColorStop(.42, '#ffd94a'); gr.addColorStop(1, '#eeb200'); g.fillStyle = gr; g.fill();
  g.save(); poly(q); g.clip();
  const rf = figs.map(f => { const d = (f.x - mx) * n[0] + (f.z - mz) * n[1]; return d > .02 ? { ...f, x: f.x - 2 * d * n[0], z: f.z - 2 * d * n[1] } : null; }).filter(Boolean).sort((i, j) => j.z - i.z);
  for (const f of rf) { shadow(f.x, f.z, .7); drawFig(f.r, f.x, f.z, f.rf, f.bob); }
  g.globalCompositeOperation = 'soft-light'; const sh = g.createLinearGradient(q[3][0], q[3][1], q[1][0], q[1][1]); for (const [o, v] of [[0, .5], [.3, .5], [.302, .05], [.4, .05], [.402, .4], [.46, .4], [.462, 0], [1, 0]]) sh.addColorStop(o, `rgba(255,255,255,${v})`); g.fillStyle = sh; poly(q); g.fill(); g.restore();
  const c = [[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]]; for (let i = 0; i < 4; i++) tube(c[i], c[(i + 1) % 4], .05); for (const e of [a, b]) tube([e[0], .02, e[1]], [e[0], y0, e[1]], .05);
};
const HG = [[-1.7, 2.62, 1.5, .1], [-.95, 2.75, 2.2, -.25], [-.38, 2.5, 1.2, .18], [.35, 2.72, 2, -.1], [.92, 2.52, 1.3, .28], [1.62, 2.7, 1.9, -.16]];
const hanger = (x, y, z, r) => { const [sx, sy, s] = PT(x, y, z); g.save(); g.translate(sx, sy); g.rotate(r); g.scale(s, s); g.strokeStyle = '#14120c'; g.lineWidth = .013; g.lineJoin = g.lineCap = 'round'; g.beginPath(); g.moveTo(0, .02); g.lineTo(-.22, .13); g.quadraticCurveTo(-.25, .16, -.2, .16); g.lineTo(.2, .16); g.quadraticCurveTo(.25, .16, .22, .13); g.closePath(); g.moveTo(0, .02); g.lineTo(0, -.03); g.arc(0, -.065, .035, Math.PI / 2, -Math.PI, true); g.stroke(); g.restore(); };

/* she steps like stop motion: position glides, pose jumps */
const RIGHT = { a: [['a-stepr', 0], ['a-stepl', 1]], s: [['s-stepl', 1], ['s-side', 1]], p: [['p-walk', 0], ['p-stepr', 0]] }, BACK = { a: 'a-back', s: 's-back', p: 'p-back' }, FRONT = { a: 'a-hip', s: 's-hip', p: 'p-hip' };
const fig = (d, k, flip, x, z, bob = 0) => { const isB = k === BACK[d]; return { k, flip, x, z, bob, r: isB ? FRONT[d] : BACK[d], rf: !flip }; };
const depth = x => 1.75 * io(clamp((Math.abs(x) - .02) / (L.mx * .56)));
const walk = (d, x, dir) => { const st = tall ? .2 : .3, w = RIGHT[d], i = Math.floor((x + 9) / st), [k, f] = w[((i % w.length) + w.length) % w.length], ph = ((x + 9) / st) % 1; return fig(d, k, dir > 0 ? !!f : !f, x, depth(x), Math.abs(Math.sin(ph * Math.PI)) * .022); };
const pose = (d, p, a) => { let k = a[0]; for (const e of a) if (p >= e[0]) k = e; return fig(d, k[1], !!k[2], 0, 0); };
const cast = p => {
  const X = L.mx * 1.06, F = [];
  if (p < .27) F.push(pose('a', p, [[0, 'a-hip'], [.07, 'a-ear'], [.13, 'a-walk'], [.19, 'a-back'], [.235, 'a-stepr']]));
  else if (p < .355) F.push(walk('a', X * io(seg(p, .27, .355)), 1));
  else if (p < .44) F.push(walk('s', -X * (1 - io(seg(p, .365, .44))), 1));
  else if (p < .6) F.push(pose('s', p, [[.44, 's-side', 1], [.455, 's-hip'], [.51, 's-chest'], [.555, 's-back']]));
  else if (p < .675) F.push(walk('s', X * io(seg(p, .6, .675)), 1));
  else if (p < .755) F.push(walk('p', -X * (1 - io(seg(p, .685, .755))), 1));
  else F.push(pose('p', p, [[.755, 'p-walk'], [.77, 'p-hip'], [.81, 'p-back'], [.875, 'p-side'], [.89, 'p-hip']]));
  if (p > .865) { const t = out(seg(p, .865, .945)), G = L.gap, w = t < 1; const a = fig('a', w ? (Math.floor(t * 7) % 2 ? 'a-walk' : 'a-stepr') : 'a-stepr', false, -lerp(L.mx * 2.6, G, t), lerp(.5, -.1, t)), s = fig('s', w ? (Math.floor(t * 7) % 2 ? 's-side' : 's-stepl') : 's-stepl', false, lerp(L.mx * 2.6, G, t), lerp(.5, -.1, t)); F.push(a, s); }
  return F;
};
let mouse = 0, mx = 0, p = 0, capNow = '';
const draw = () => {
  const inn = out(seg(p, .06, .19)), leave = io(seg(p, .86, .93)), off = Math.max(1 - inn, leave), zo = io(seg(p, .05, .19)), ze = io(seg(p, .865, .95));
  const S = lerp(lerp(L.hero, L.room, zo), L.end, ze), dist = 5.2; cam.S = S; cam.f = S * dist; cam.z = -dist; cam.by = H * lerp(lerp(tall ? .86 : .985, L.by, zo), L.byEnd, ze); cam.cx = W * (tall ? .5 : lerp(lerp(.5, .6, zo), .68, ze)); cam.x = mx * .22 + Math.sin(p * 13) * .1 * zo * (1 - ze);
  g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
  const [wx, wy, ws] = PT(0, tall ? 1.52 : 1.12, 2.4), base = L.hero * 5.2 / 7.6; const k = ws / base; wall.style.transform = `translate(-50%, ${wy - wallH / 2}px) translateX(${wx - W / 2}px) scale(${k})`; wall.style.opacity = 1 - seg(p, .85, .885);
  const F = cast(p), items = [];
  if (off < 1) { HG.forEach(([x, y, z, r], i) => { const d = out(clamp(inn * 1.7 - i * .1)); items.push([z + 3, () => hanger(x * (tall ? .5 : 1), y + (tall ? .1 : 0) + (1 - d) * 1.6 + leave * 1.8, z, r + Math.sin(p * 40 + i) * .05 * (1 - d))]); }); items.push([L.mz, () => mirror(-1, off, F)], [L.mz, () => mirror(1, off, F)]); }
  for (const f of F) items.push([f.z, () => { shadow(f.x, f.z); drawFig(f.k, f.x, f.z, f.flip, f.bob); }]);
  items.sort((a, b) => b[0] - a[0]).forEach(i => i[1]());
};
const words = () => {
  if (still) { fin.style.opacity = 1; return; }
  const h = 1 - seg(p, .035, .07); hello.style.opacity = h; hello.style.visibility = h ? '' : 'hidden'; const e = seg(p, .915, .96); fin.style.opacity = e; fin.style.transform = `translateY(${(1 - out(e)) * 30}px)`;
  const c = p > .12 && p < .275 ? 'a' : p > .445 && p < .605 ? 's' : p > .76 && p < .862 ? 'p' : ''; if (c !== capNow) { capNow = c; caps.forEach(x => x.classList.toggle('on', x.dataset.c === c)); }
};

/* ---------- the hem ---------- */
const DR = { a: { n: 'Agua', c: 420, hem: .19, o: ['a-hip', 'a-ear', 'a-walk', 'a-stepr', 'a-back', 'a-stepl'] }, s: { n: 'Sal', c: 390, hem: .175, o: ['s-hip', 's-chest', 's-side', 's-back', 's-stepl'] }, p: { n: 'Piedra', c: 480, hem: .072, o: ['p-hip', 'p-walk', 'p-stepr', 'p-back', 'p-side'] } }, SZ = ['XS', 'S', 'M', 'L', 'XL'], WD = [50, 72, 98, 124, 150];
const pick = { d: 'a', h: 168, s: 2, t: 0 }, figEl = $('#fig'), figI = $('#figI'), big = $('#big'), hem = $('#hem'), ds = $('#ds'), sz = $('#sz'), ht = $('#ht'), add = $('#add');
const SHO = .82; /* shoulder height as a share of body height */
const pic = () => { const o = DR[pick.d].o, k = o[((pick.t % o.length) + o.length) % o.length]; figI.src = src(k); const [w, ax] = M[k]; figI.style.transform = `translateX(${(figEl.clientWidth / 2) - ax / 1400 * figEl.clientHeight}px)`; };
const fitBig = () => { const t = big.cloneNode(true); t.removeAttribute('id'); t.style.cssText = `transition:none;visibility:hidden;font-size:100px;font-stretch:${WD[pick.s]}%`; big.parentNode.append(t); const w = t.offsetWidth; t.remove(); big.style.fontStretch = WD[pick.s] + '%'; big.style.fontSize = Math.min(9400 * $('#stage').clientWidth / 100 / w, innerHeight * .6) + 'px'; };
const say = () => {
  const d = DR[pick.d], len = (SHO - d.hem) * 176, up = Math.max(0, SHO * pick.h - len), f = up / pick.h, w = f > .275 ? 'just below the knee' : f > .2 ? 'at the middle of your calf' : f > .125 ? 'on the lower calf' : f > .06 ? 'just above the ankle' : f > .025 ? 'at the ankle' : 'on the floor';
  hem.style.bottom = `${f * 100}%`; $('#hemN').textContent = `${Math.round(up)} cm up`; const inch = Math.round(pick.h / 2.54); $('#htN').textContent = `${pick.h} cm, ${Math.floor(inch / 12)} ft ${inch % 12} in`; ht.setAttribute('aria-valuetext', `${pick.h} centimetres`);
  $('#say').textContent = f > .025 ? `On you, ${d.n} ends ${w}, ${Math.round(up)} cm (${(up / 2.54).toFixed(0)} in) off the floor.` : `On you, ${d.n} would touch the floor. Choose a shorter dress, or have it taken up.`;
  big.textContent = d.n; fitBig(); $$('button', ds).forEach((b, i) => b.setAttribute('aria-pressed', 'asp'[i] === pick.d)); $$('button', sz).forEach((b, i) => b.setAttribute('aria-pressed', i === pick.s)); add.textContent = `Add ${d.n}, size ${SZ[pick.s]}`;
};
for (const k of 'asp') { const b = make('button'); b.type = 'button'; b.append(make('b', '', DR[k].n), make('span', '', usd(DR[k].c))); b.addEventListener('click', () => choose(k)); ds.append(b); }
SZ.forEach((s, i) => { const b = make('button', '', s); b.type = 'button'; b.addEventListener('click', () => { pick.s = i; say(); }); sz.append(b); });
const G = window.gsap; const pop = () => { if (G && !still) G.fromTo(figEl, { scaleX: .93, scaleY: 1.03 }, { scaleX: 1, scaleY: 1, duration: .7, ease: 'elastic.out(1,.5)', transformOrigin: '50% 100%', overwrite: true }); };
const choose = k => { pick.d = k; pick.t = 0; DR[k].o.forEach(load); pic(); say(); pop(); }, turn = n => { pick.t += n; pic(); };
ht.addEventListener('input', () => { pick.h = +ht.value; say(); }); $('#tL').addEventListener('click', () => turn(-1)); $('#tR').addEventListener('click', () => turn(1));
figEl.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); turn(e.key === 'ArrowRight' ? 1 : -1); } });
let dx = null; figEl.addEventListener('pointerdown', e => { dx = e.clientX; figEl.setPointerCapture(e.pointerId); }); figEl.addEventListener('pointermove', e => { if (dx === null) return; const m = e.clientX - dx; if (Math.abs(m) > 46) { turn(m > 0 ? 1 : -1); dx = e.clientX; } }); for (const n of ['pointerup', 'pointercancel']) figEl.addEventListener(n, () => { dx = null; });

/* ---------- the bag ---------- */
const bag = $('#bag'), list = $('#bagL'), items = [];
const paint = () => { list.replaceChildren(...items.map((it, i) => { const li = make('li'), im = new Image(), t = make('div'), rm = make('button', '', 'Remove'); im.src = `verano/s/${DR[it.d].o[0]}-m.webp`; im.alt = ''; rm.type = 'button'; rm.setAttribute('aria-label', `Remove ${DR[it.d].n}, size ${it.s}`); rm.addEventListener('click', () => { items.splice(i, 1); paint(); }); t.append(make('b', '', DR[it.d].n), make('span', '', `Size ${it.s}`), rm); li.append(im, t, make('span', '', usd(DR[it.d].c))); return li; })); $('#bagN').textContent = items.length; $('#bagE').hidden = items.length > 0; $('#bagF').hidden = !items.length; $('#bagT').textContent = usd(items.reduce((s, i) => s + DR[i.d].c, 0)); $('#paid').textContent = ''; };
const openBag = () => { if (!bag.open) bag.showModal(); lenis && lenis.stop(); };
$('#bagB').addEventListener('click', openBag); $('#bagX').addEventListener('click', () => bag.close()); bag.addEventListener('click', e => { if (e.target === bag) bag.close(); }); bag.addEventListener('close', () => lenis && lenis.start());
add.addEventListener('click', () => { items.push({ d: pick.d, s: SZ[pick.s] }); paint(); openBag(); }); $('#pay').addEventListener('click', () => { $('#paid').textContent = 'On a live store this opens your payment page. This is a concept, so nothing was charged.'; });

/* ---------- one word stays ---------- */
const cloth = $('#cloth'), sc = $$('.sc', cloth), TXT = ['Agua. Satin that catches the light in every fold.', '', 'Sal. Feathers at the cuff, plain everywhere else.', '', 'Piedra. Light enough to swing, heavy enough to hang.']; let scNow = 0;
const tiles = $('.tiles'), rows = $('.rows'), cols = [['#14120c', '#fffdf6'], ['#ffcf1a', '#14120c'], ['#2f8f92', '#fffdf6'], ['#cde8e4', '#14120c'], ['#fffdf6', '#2f8f92']];
for (let i = 0; i < 24; i++) { const t = make('i', '', 'VERANO'[i % 6]); const c = cols[(i * 2 + Math.floor(i / 6)) % 5]; t.style.background = c[0]; t.style.color = c[1]; t.style.fontStretch = [66, 150, 90, 120, 74, 135, 100][(i * 5) % 7] + '%'; tiles.append(t); }
[72, 90, 110, 130, 150].forEach(w => { const t = make('i', '', 'VERANO VERANO VERANO'); t.style.fontStretch = w + '%'; rows.append(t); });
const clothAt = q => { const i = Math.min(4, Math.floor(q * 5)), f = q * 5 - i; if (i !== scNow) { sc[scNow].classList.remove('on'); sc[i].classList.add('on'); scNow = i; if (TXT[i]) $('#cS').textContent = TXT[i]; } if (sc[i].dataset.k) sc[i].style.scale = 1.14 - f * .12; else $$('i', sc[i]).forEach((t, n) => { if (i === 3) t.style.transform = `translateX(${(n % 2 ? 1 : -1) * (f - .5) * 16}%)`; }); };

/* ---------- run ---------- */
let lenis = null; if (!still && window.Lenis) { lenis = new Lenis({ lerp: .12 }); window.__lenis = lenis; }
const prog = el => { const r = el.getBoundingClientRect(), l = r.height - innerHeight; return l > 0 ? clamp(-r.top / l) : 0; };
const near = el => { const r = el.getBoundingClientRect(); return r.bottom > -60 && r.top < innerHeight + 60; };
const go = el => { const y = el.getBoundingClientRect().top + scrollY; lenis ? lenis.scrollTo(y, { duration: 1.4 }) : scrollTo(0, y); };
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); go(t); if (a.className === 'skip') { t.tabIndex = -1; t.focus({ preventScroll: true }); } })); $$('[data-try]').forEach(b => b.addEventListener('click', () => { choose(b.dataset.try); go($('#fit')); }));
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mouse = e.clientX / innerWidth - .5; }, { passive: true });
const frame = t => { if (lenis) lenis.raf(t); if (near(room)) { const to = still ? 1 : prog(room), np = Math.abs(to - p) < .0004 ? to : lerp(p, to, still ? 1 : .22), nm = still ? 0 : lerp(mx, mouse, .06); if (dirty || np !== p || Math.abs(nm - mx) > .0006) { p = np; mx = nm; dirty = false; draw(); words(); } } if (!still && near(cloth)) clothAt(prog(cloth)); requestAnimationFrame(frame); };
const all = () => { size(); pic(); fitBig(); }; let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(all, 120); });
['a-hip', 'a-ear', 'a-walk', 'a-back', 'a-stepr', 'a-stepl'].forEach(load); all(); say(); paint(); requestAnimationFrame(frame);
addEventListener('load', () => Object.keys(M).forEach(load)); document.fonts && document.fonts.ready.then(all);
if (!still && G && window.ScrollTrigger) G.matchMedia().add('(min-width:901px)', () => { G.from('.ctl > *', { y: 46, opacity: 0, duration: .9, stagger: .06, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: '#fit', start: 'top 55%' } }); });
})();
