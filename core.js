/* Shared engine for the homepage and the service pages: smooth scroll, nav, frame films, contact message.
   Text is only ever set with textContent, never innerHTML, so typed or loaded text can't inject markup. */
const BZ = (() => {
'use strict';
/* never run inside someone else's frame (GitHub Pages can't send X-Frame-Options) */
if (window.top !== window.self) { try { window.top.location.replace(window.self.location.href); } catch { document.documentElement.style.display = 'none'; } }
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const mk = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), seg = (t, a, b) => clamp((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;
const io = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, out = k => 1 - Math.pow(1 - k, 3);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(pointer: fine)').matches;
const hasG = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined', still = reduce || !hasG;
if (still) document.documentElement.classList.add('still');
if (hasG) gsap.registerPlugin(ScrollTrigger);

/* ---------- homepage: the parts below the screen sleep at first (film.css) and wake one by one while the browser is idle,
   so a slow phone never has to lay out the whole page in one go ---------- */
const asleep = new Map((document.body.classList.contains('home') ? $$('main > section:not(#start), .foot') : []).map(s => [s, []]));
const rouse = s => { const jobs = asleep.get(s); if (!jobs) return; asleep.delete(s); s.classList.add('up'); jobs.forEach(f => f()); if (!asleep.size && hasG) ScrollTrigger.refresh(); };
const wakeAll = () => { if (!asleep.size) return; [...asleep.keys()].forEach(rouse); lenis?.resize(); };
/* runs now, or as soon as the section around this element is awake */
const wake = (el, fn) => { const s = el.closest('main > section, .foot'); asleep.has(s) ? asleep.get(s).push(fn) : fn(); };
if (asleep.size) { const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 400 }) : f => setTimeout(f, 50), next = () => { const s = asleep.keys().next().value; if (s) { rouse(s); requestAnimationFrame(() => idle(next)); } }, begin = () => scrollY > 10 || location.hash.length > 1 ? wakeAll() : idle(next); document.readyState === 'complete' ? setTimeout(begin) : addEventListener('load', () => setTimeout(begin)); }

/* ---------- basics ---------- */
$('#year').textContent = String(new Date().getFullYear());
let lenis = null;
if (!still && typeof Lenis !== 'undefined') { lenis = new Lenis({ lerp: .1 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
const burger = $('#burger'), menu = $('#menu'); let open = false;
function setMenu(v) { if (open === v) return; open = v; $$('main, .foot').forEach(x => { x.inert = v; }); burger.setAttribute('aria-expanded', String(v)); burger.setAttribute('aria-label', v ? 'Close menu' : 'Open menu'); if (v) { menu.hidden = false; menu.getBoundingClientRect(); menu.classList.add('open'); lenis?.stop(); burger.closest('.nav').classList.remove('over'); } else { menu.classList.remove('open'); lenis?.start(); setTimeout(() => { if (!open) menu.hidden = true; }, 700); navState(); } }
burger.addEventListener('click', () => setMenu(!open)); addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); wakeAll(); setMenu(false); if (a.getAttribute('href') === '#top') { lenis ? lenis.scrollTo(0) : scrollTo(0, 0); return; } lenis ? lenis.scrollTo(t, { offset: 0, duration: 1.4 }) : t.scrollIntoView(); }));
$$('.btn').forEach(b => b.addEventListener('pointerenter', e => { const r = b.getBoundingClientRect(); b.style.setProperty('--x', e.clientX - r.left + 'px'); b.style.setProperty('--y', e.clientY - r.top + 'px'); }));

/* nav: hides on the way down, turns white over films */
const nav = $('.nav'); let lastY = scrollY; const over = {};
function navState() { const y = scrollY, r = ($('.contact') || $('.foot')).getBoundingClientRect(), dark = Object.values(over).some(Boolean) || r.top < 40; nav.classList.toggle('over', !!dark && !open); nav.classList.toggle('solid', !dark && y > innerHeight * .4 && !inTrack()); }
const tracks = $$('.track'); const inTrack = () => tracks.some(t => { const r = t.getBoundingClientRect(); return r.top < 40 && r.bottom > 40; });
addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - lastY) > 4) { nav.classList.toggle('hide', y > lastY && y > innerHeight && !open); lastY = y; } navState(); }, { passive: true });

/* ---------- frame films ---------- */
const portrait = () => innerWidth / innerHeight < .85;
/* resolves on the visitor's first scroll, touch, key or pointer move */
const moved = new Promise(r => { if (scrollY > 10) r(); ['scroll', 'touchstart', 'pointermove', 'wheel', 'keydown'].forEach(e => addEventListener(e, () => r(), { once: true, passive: true })); });
class Film {
  constructor(canvas, dirs) { this.c = canvas; this.x = canvas.getContext('2d'); this.dirs = dirs; this.want = 0; this.set(); addEventListener('resize', () => { this.set(); this.fit(); }); wake(canvas, () => this.fit()); }
  set() { const d = this.dirs[portrait() ? 1 : 0]; if (this.d === d) return; this.d = d; this.bm?.forEach(b => b.close()); this.bm = new Map(); this.wip = new Set(); this.busy = this.busy || 0; this.last = -1; this.im = new Array(d.n); this.ok = new Array(d.n).fill(false); this.started && this.load(); }
  url(i) { return `${document.body.dataset.root || ''}images/film/${this.d.dir}/f${String(i + 1).padStart(3, '0')}.webp`; }
  /* coarse to fine, so a fast scroll always has a frame to show. With `head` (0..1) only the opening part and a coarse
     set load straight away; the rest waits for the visitor's first move, so the page itself comes first */
  load(head = this.head) {
    this.started = true; this.head = head; const d = this.d, q = [], seen = new Set(), add = i => { if (i < d.n && !seen.has(i)) { seen.add(i); q.push(i); } };
    if (head != null) { for (let i = 0; i < Math.ceil(d.n * head); i++) add(i); for (let i = 0; i < d.n; i += 8) add(i); }
    const first = head != null ? q.length : Infinity; for (const s of [16, 8, 4, 2, 1]) for (let i = 0; i < d.n; i += s) add(i);
    let k = 0, go = false; const next = () => { if (this.d !== d || k >= q.length || (k >= first && !go)) return; const i = q[k++]; fetch(this.url(i)).then(r => r.ok ? r.blob() : null).then(b => { if (b && this.d === d) { this.im[i] = b; this.ok[i] = true; this.pump(); } next(); }).catch(next); };
    const start = () => { for (let j = 0; j < 6; j++) next(); }; start(); if (head != null) moved.then(() => { go = true; start(); });
  }
  /* unpack the frames around the current one off the main thread, and let go of the far ones */
  pump() {
    const d = this.d, w = this.want; let near = -1, gap = Infinity;
    this.bm.forEach((b, i) => { if (Math.abs(i - w) > 12 && i !== this.last) { b.close(); this.bm.delete(i); } });
    if (this.busy >= 3) return;
    for (let i = 0; i < d.n; i++) { const g = Math.abs(i - w); if (this.ok[i] && !this.bm.has(i) && !this.wip.has(i) && g < gap) { near = i; gap = g; } }
    if (near < 0 || (gap > 8 && this.bm.size)) return;
    const wip = this.wip; wip.add(near); this.busy++;
    createImageBitmap(this.im[near]).then(b => { if (this.d === d) { this.bm.set(near, b); this.draw(); } else b.close(); }, () => { if (this.d === d) this.ok[near] = false; }).finally(() => { wip.delete(near); this.busy--; this.pump(); }); this.pump();
  }
  fit() { const r = this.c.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 1.75); this.W = this.c.clientWidth || r.width; this.H = this.c.clientHeight || r.height; this.c.width = Math.round(this.W * k); this.c.height = Math.round(this.H * k); this.last = -1; this.draw(); }
  at(p) { const i = Math.round(clamp(p) * (this.d.n - 1)); if (i !== this.want || this.last < 0) { this.want = i; this.draw(); this.pump(); } }
  draw() { let i = -1, gap = Infinity; this.bm.forEach((_, j) => { const g = Math.abs(j - this.want); if (g < gap) { i = j; gap = g; } }); if (i < 0 || i === this.last) return; this.last = i; const im = this.bm.get(i), w = this.c.width, h = this.c.height, s = Math.max(w / im.width, h / im.height), iw = im.width * s, ih = im.height * s; this.x.clearRect(0, 0, w, h); this.x.imageSmoothingQuality = 'high'; this.x.drawImage(im, (w - iw) / 2, (h - ih) / 2, iw, ih); this.onframe?.(); }
  /* phones: where a height in the 9:16 frame lands on screen, and a small move up or down so the picture clears the text */
  y(f) { const ih = Math.max(this.H, this.W * 16 / 9); return this.c.offsetTop + (this.H - ih) / 2 + f * ih; }
  shift(y) { this.c.style.translate = Math.abs(y) > .4 ? `0 ${y.toFixed(1)}px` : ''; }
  /* a point given in frame fractions, in css pixels */
  pt(fx, fy) { const im = this.bm.get(this.last); if (!im) return null; const s = Math.max(this.W / im.width, this.H / im.height), iw = im.width * s, ih = im.height * s; return [this.c.offsetLeft + (this.W - iw) / 2 + fx * iw, this.c.offsetTop + (this.H - ih) / 2 + fy * ih]; }
}
/* project search: whole word for short words first (car, not card), then the start of words */
const finder = (q, texts) => { const ws = q.toLowerCase().split(/\s+/).filter(Boolean).map(w => w.length > 3 ? w.replace(/s$/, '') : w); let hit = []; for (const exact of [true, false]) { const r = ws.map(w => new RegExp('(^|[^a-z0-9])' + w.replace(/[^a-z0-9]/g, m => (/[\w\s]/.test(m) ? '' : '\\') + m) + (exact && w.length < 4 ? 's?([^a-z0-9]|$)' : ''))); hit = texts.map(t => r.every(x => x.test(t))); if (hit.some(Boolean)) break; } return hit; };
const near = (el, fn, m = '150% 0px') => { const o = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { o.disconnect(); fn(); } }, { rootMargin: m }); o.observe(el); };
const show = (el, o, y = 0, blur = 0) => { el.style.opacity = o.toFixed(3); el.style.visibility = o < .01 ? 'hidden' : 'visible'; el.style.transform = y ? `translate3d(0,${y.toFixed(1)}px,0)` : 'none'; el.style.filter = blur > .1 ? `blur(${blur.toFixed(1)}px)` : 'none'; };
if (!still) {
  if ($('.hero-copy')) gsap.from('.hero-copy p, .hero-copy .cta', { y: 24, opacity: 0, duration: .9, stagger: .08, delay: .35, ease: 'expo.out', clearProps: 'all' });
  /* big headings slide in sideways with speed blur, once */
  $$('.h-big, .contact h2').forEach(h => wake(h, () => gsap.from(h, { x: () => Math.min(120, innerWidth * .08), opacity: 0, filter: 'blur(16px)', duration: 1, ease: 'expo.out', clearProps: 'filter,transform', scrollTrigger: { trigger: h, start: 'top 86%' } })));
}
/* ---------- films: play only while visible ---------- */
$$('video[data-src]').forEach(v => { if (v.closest('.grid')) return; new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; if (!reduce) v.play().catch(() => {}); } else v.pause(); }), { rootMargin: '100px' }).observe(v); });
$$('.qa details').forEach(d => d.addEventListener('toggle', () => hasG && ScrollTrigger.refresh()));

/* ---------- contact: answers write the message ---------- */
const picked = {}, preset = $('.contact')?.dataset.what; let budget = null;
const write = () => { const idea = $('#idea')?.value.trim(), m = [`Hi Bazozo, I'd like to talk about ${picked.what || preset || 'a project'}.`, picked.kind && `What I need: ${picked.kind}`, picked.when && `Timeline: ${picked.when}`, budget && `Budget: ${budget}`, idea && `My idea: ${idea}`].filter(Boolean).join('\n'); $('#sendWa').href = 'https://wa.me/917347500770?text=' + encodeURIComponent(m); $('#sendMail').href = `mailto:hello@bazozo.in?subject=${encodeURIComponent('Project enquiry')}&body=${encodeURIComponent(m)}`; if ($('#msgOut')) $('#msgOut').textContent = m; };
$$('.pick').forEach(g => $$('button', g).forEach(b => { b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; $$('button', g).forEach(x => x.setAttribute('aria-pressed', String(on && x === b))); picked[g.dataset.group] = on ? b.dataset.v : ''; write(); }); }));
/* budget: any currency, by slider or typed. Steps are rounded per currency, so they are guides, not exchange rates */
(() => {
  const n = $('#budN'), r = $('#budR'), x = $('#budX'), box = $('.bud'); if (!n) return;
  const C = { USD: ['$', 1], AED: ['AED', 3.67], SAR: ['SAR', 3.75], QAR: ['QAR', 3.64], GBP: ['£', .78], EUR: ['€', .9], CAD: ['C$', 1.38], AUD: ['A$', 1.5], INR: ['₹', 88] }, S = [500, 1000, 2000, 3000, 5000, 7500, 10000, 15000, 25000, 50000];
  const nice = v => { const p = 5 * 10 ** (Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; }, steps = () => S.map(v => cur === 'USD' ? v : nice(v * C[cur][1])), num = () => +n.value.replace(/\D/g, '') || 0, fmt = v => v.toLocaleString(cur === 'INR' ? 'en-IN' : 'en-US');
  const z = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return ''; } })(); let cur = /Dubai/.test(z) ? 'AED' : /Riyadh/.test(z) ? 'SAR' : /Qatar/.test(z) ? 'QAR' : /London|Belfast/.test(z) ? 'GBP' : /^Australia/.test(z) ? 'AUD' : /Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Montreal/.test(z) ? 'CAD' : /Paris|Berlin|Madrid|Rome|Amsterdam|Dublin|Brussels|Vienna|Lisbon/.test(z) ? 'EUR' : 'USD';
  const paint = () => { r.style.setProperty('--p', r.value / 9 * 100 + '%'); n.style.width = Math.max(3, n.value.length) + .6 + 'ch'; $('#budS').textContent = C[cur][0]; $$('.cur button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cur === cur))); };
  const set = () => { const v = num(); x.setAttribute('aria-pressed', 'false'); box.classList.add('on'); box.classList.remove('off'); budget = v ? `about ${cur} ${fmt(v)}${+r.value === 9 && v >= steps()[9] ? ' or more' : ''}` : null; r.setAttribute('aria-valuetext', `${cur} ${fmt(v)}`); paint(); write(); };
  const near = v => { const s = steps(); return s.reduce((b, q, i) => Math.abs(q - v) < Math.abs(s[b] - v) ? i : b, 0); };
  r.addEventListener('input', () => { n.value = fmt(steps()[r.value]); set(); });
  n.addEventListener('input', () => { const v = num(); n.value = v ? fmt(v) : ''; r.value = near(v); set(); });
  $$('.cur button').forEach(b => b.addEventListener('click', () => { cur = b.dataset.cur; n.value = fmt(steps()[r.value]); box.classList.contains('on') ? set() : paint(); }));
  x.addEventListener('click', () => { const on = x.getAttribute('aria-pressed') !== 'true'; if (!on) { set(); return; } x.setAttribute('aria-pressed', 'true'); box.classList.add('off'); budget = 'not sure yet, please advise'; write(); });
  $('#idea').addEventListener('input', write); n.value = fmt(steps()[3]); paint();
  $('#msgCopy').addEventListener('click', async e => { const b = e.currentTarget; let ok = true; try { await navigator.clipboard.writeText($('#msgOut').textContent); } catch { ok = false; } b.textContent = ok ? 'Copied' : 'Select the text above to copy'; setTimeout(() => { b.textContent = 'Copy message'; }, 1800); });
})();
if ($('#sendWa')) write();
$('#teardown')?.addEventListener('submit', e => { e.preventDefault(); const raw = $('#tdUrl').value.trim(); let u = null; try { u = new URL(/^https?:\/\//i.test(raw) ? raw : 'https://' + raw); if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(u.hostname)) u = null; } catch { u = null; } $('#tdErr').hidden = !!u; if (u) window.open('https://wa.me/917347500770?text=' + encodeURIComponent(`Hi Bazozo, I'd like the free website review for ${u.hostname}.`), '_blank', 'noopener'); });
return { $, $$, mk, clamp, seg, lerp, io, out, reduce, fine, hasG, still, lenis, over, navState, portrait, Film, moved, near, finder, show, wake };
})();
