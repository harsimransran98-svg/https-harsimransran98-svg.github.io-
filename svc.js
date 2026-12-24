/* Service pages: one frame film per page, plus that page's own demo. Shared engine: core.js.
   Text is only ever set with textContent. */
(() => {
'use strict';
const { $, $$, mk, clamp, seg, lerp, io, out, reduce, hasG, still, over, navState, portrait, Film, near, show } = BZ;
const page = document.body.dataset.film, dark = document.body.dataset.over === '1';

/* ---------- hero film ---------- */
const film = new Film($('#film'), [{ dir: page, n: 56 }, { dir: `${page}-m`, n: 40 }]), copy = $('.hero-copy'), hint = $('.hint'), cap = $('#cap'), vid = $('#endVid'), pin = $('.hero .pin'), names = $$('.names li');
film.load(.2);
let pts = null; if (names.length && !portrait()) fetch(`images/film/${page}/pts.json`).then(r => r.json()).then(j => { pts = j; draw(last); }).catch(() => {});
/* start and end of the film and of the caption, as shares of the scroll */
const T = { sweep: [.05, .82, .7], lineup: [.05, .8, .62], piece: [.05, .84, .72], reel: [.04, .78, .84], tower: [.04, .84, .74] }[page]; let last = 0;
/* phones: share of the frame where the object starts (opening) and ends (closing), and its top at the end */
const ED = { sweep: [.566, .533, .06], lineup: [.623, .741, .234], piece: [.509, .588, .253], tower: [.634, .633, .151] }[page]; let gap = [0, 0];
const room = () => { gap = ED && portrait() ? [clamp(copy.offsetTop + copy.offsetHeight + 16 - film.y(ED[0]), 0, 130), clamp(film.y(ED[1]) + 16 - cap.offsetTop, 0, Math.max(0, film.y(ED[2]) - 14))] : [0, 0]; draw(last); };
function draw(p) {
  last = p; const k = seg(p, .05, .13), c = seg(p, T[2], T[2] + .08);
  if (!still) { show(copy, 1 - k, -60 * k, 14 * k); hint.style.opacity = 1 - seg(p, .01, .04); }
  film.shift(gap[0] * (1 - io(seg(p, .05, .22))) - (still ? 0 : gap[1] * io(seg(p, T[2] - .14, T[2] + .04))));
  film.at(seg(p, T[0], T[1])); if (page === 'lineup') film.c.style.transform = portrait() ? 'none' : `scale(${lerp(.85, 1, io(seg(p, .05, .25))).toFixed(4)})`; if (!still) show(cap, c, 46 * (1 - out(c)), 10 * (1 - c));
  if (vid) film.c.style.opacity = lerp(.4, 1, k).toFixed(2);
  if (vid) { const on = p >= T[1] + .005; if (on && !vid.src) vid.src = vid.dataset.film; if (on) vid.play().catch(() => {}); else { vid.pause(); if (vid.src) vid.currentTime = 0; } vid.style.opacity = on && vid.readyState >= 2 ? 1 : 0; pin.style.setProperty('--shade', c.toFixed(2)); }
  names.forEach((n, i) => { const o = seg(p, .72 + i * .015, .79 + i * .015), r = pts && pts[film.last]?.[i], q = r && film.pt(r[0], r[1]); n.style.opacity = q ? o : 0; n.style.visibility = q && o > .01 ? 'visible' : 'hidden'; if (q) n.style.transform = `translate(${q[0].toFixed(1)}px,${(q[1] - 6).toFixed(1)}px) translate(-50%,-100%)`; });
  over.hero = dark && p < 1 ? 1 : 0;
}
vid?.addEventListener('loadeddata', () => draw(last));
room(); addEventListener('resize', room); document.fonts?.ready.then(room);
if (still) { draw(0); over.hero = dark ? 1 : 0; }
else ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom bottom', onUpdate: t => { draw(t.progress); navState(); }, onRefresh: t => { draw(t.progress); navState(); }, onLeave: () => { over.hero = 0; navState(); } });
if (still) addEventListener('scroll', () => { over.hero = dark && scrollY < innerHeight * .8 ? 1 : 0; navState(); }, { passive: true });
navState();

/* ---------- single choice groups ---------- */
const choose = (box, fn) => $$('button', box).forEach((b, i, all) => { b.setAttribute('aria-pressed', String(!i)); b.addEventListener('click', () => { all.forEach(x => x.setAttribute('aria-pressed', String(x === b))); fn(b); }); });
/* extensions: tap a sentence together */
const wa = $('#sentWa');
if (wa) {
  const link = () => { wa.href = 'https://wa.me/917347500770?text=' + encodeURIComponent(`Hi Bazozo, I need a browser extension that moves ${$('#sA').textContent} from ${$('#sB').textContent} into ${$('#sC').textContent}.`); }; link();
  $$('.builder .tap').forEach(box => choose(box, b => { const w = $('#' + box.dataset.out); w.textContent = b.textContent; if (!still) gsap.fromTo(w, { yPercent: 45, opacity: 0, filter: 'blur(10px)' }, { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: .55, ease: 'expo.out', clearProps: 'all' }); link(); }));
}
/* WordPress: each switch adds one block to the sample site */
$$('.tog button').forEach(b => b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); $$(`.mock [data-p="${b.dataset.t}"]`).forEach(n => n.classList.toggle('on', on)); }));
/* websites: a sample building where every window is a flat */
const units = $('#units');
if (units) {
  const F = [], no = $('#flNo'), meta = $('#flMeta'), hold = $('#flHold'), beds = [2, 3, 4, 3, 2, 3], size = { 2: 1180, 3: 1640, 4: 2310 }, face = ['east', 'corner', 'sea', 'sea', 'corner', 'west']; let sel = null, want = 0;
  for (let f = 14; f > 7; f--) for (let i = 0; i < 6; i++) F.push({ n: f * 100 + i + 1, b: beds[i], a: size[beds[i]] + (f - 8) * 5, v: face[i], s: (f * 5 + i * 3) % 7 < 3 ? 'sold' : 'free' });
  const pick = u => { sel = u; F.forEach(x => x.el.setAttribute('aria-pressed', String(x === u))); no.textContent = u.n; meta.textContent = `${u.b} bedrooms, ${u.a.toLocaleString('en-IN')} sq ft, ${u.v} ${u.v === 'corner' ? 'flat' : 'facing'}. ${u.s === 'held' ? 'Held for you for 48 hours.' : 'Available.'}`; hold.textContent = u.s === 'held' ? 'Let it go' : 'Hold this flat'; };
  const paint = u => { u.el.dataset.s = u.s; u.el.disabled = u.s === 'sold'; u.el.classList.toggle('dim', !!want && u.b !== want); u.el.setAttribute('aria-label', `Flat ${u.n}, ${u.b} bedrooms, ${u.s === 'sold' ? 'sold' : u.s === 'held' ? 'held' : 'available'}`); };
  F.forEach(u => { u.el = mk('button', null, u.n); u.el.type = 'button'; u.el.addEventListener('click', () => pick(u)); units.append(u.el); paint(u); });
  hold.addEventListener('click', () => { sel.s = sel.s === 'held' ? 'free' : 'held'; paint(sel); pick(sel); });
  choose($('#beds'), b => { want = +b.dataset.b; F.forEach(paint); if (want && sel.b !== want) pick(F.find(u => u.b === want && u.s !== 'sold')); });
  pick(F.find(u => u.s === 'free' && u.b === 3));
  if (!still) gsap.from(F.map(u => u.el), { scaleY: 0, transformOrigin: '50% 100%', duration: .5, stagger: { each: .018, from: 'end' }, ease: 'expo.out', clearProps: 'transform', scrollTrigger: { trigger: units, start: 'top 82%' } });
}
/* films: one cut, three shapes */
const cutTap = $('#cutTap'); if (cutTap) choose(cutTap, b => { $('#cut').dataset.r = b.dataset.r; });
/* apps: the card underneath shrinks as the next one covers it */
if (!still) { const A = $$('.stack article'); A.forEach((a, i) => { if (A[i + 1]) gsap.to(a, { scale: .93, ease: 'none', scrollTrigger: { trigger: A[i + 1], start: 'top bottom', end: 'top 12%', scrub: true } }); }); }

/* ---------- demos: all links are in the page; the script only folds and filters them ---------- */
const cards = $$('#demoGrid .card'), first = +$('#demoGrid').dataset.first, more = $('#moreBox'); let kind = '', all = cards.length <= first;
function fold() { const m = cards.filter(c => !kind || c.dataset.kind === kind); cards.forEach(c => { c.hidden = true; }); (all ? m : m.slice(0, first)).forEach(c => { c.hidden = false; }); more.hidden = all || m.length <= first; if (!more.hidden) $('#moreBtn').textContent = `Show all ${m.length}`; if (hasG && !still) ScrollTrigger.refresh(); }
$('#moreBtn').addEventListener('click', () => { all = true; fold(); });
$$('#kinds .chip').forEach(b => b.addEventListener('click', () => { kind = b.dataset.kind; all = cards.length <= first; $$('#kinds .chip').forEach(x => x.setAttribute('aria-pressed', String(x === b))); fold(); }));
fold();
})();
