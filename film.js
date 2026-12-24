/* Homepage: scroll-driven product film. The shared engine lives in core.js. */
(() => {
'use strict';
const { $, $$, mk, clamp, seg, lerp, io, out, reduce, fine, hasG, still, lenis, over, navState, portrait, Film, moved, near, show, finder } = BZ;
Object.assign(over, { hero: 0, swatch: 0 });
const total = projects.length; $$('[data-total]').forEach(n => { n.textContent = String(total); });

/* ---------- frame films ---------- */
const fOpen = new Film($('#filmOpen'), [{ dir: 'burst2', n: 84 }, { dir: 'burst2-m', n: 56 }]);
const fDusk = new Film($('#filmDusk'), [{ dir: 'dusk2', n: 48 }, { dir: 'dusk2-m', n: 25 }]);
const fApart = new Film($('#filmApart'), [{ dir: 'apart', n: 60 }, { dir: 'apart-m', n: 44 }]);
fOpen.load(.36);
let pts = {}; ['apart', 'apart-m'].forEach(d => near($('#apart'), () => fetch(`images/film/${d}/pts.json`).then(r => r.json()).then(j => { pts[d] = j; draws.apart?.(lastP.apart || 0); }).catch(() => {})));
if (!still) fApart.onframe = () => draws.apart(lastP.apart || 0);
near($('#apart'), () => fApart.load()); moved.then(() => fDusk.load());

/* ---------- scenes: each takes 0..1 scroll progress ---------- */
const el = { copy: $('.hero-copy'), hint: $('.hint'), a: $('#lineA'), b: $('#lineB'), dusk: $('#filmDusk'), pin: $('.hero .pin') };
/* statement: split into words */
const wordsEl = $('.words'), words = []; [...wordsEl.childNodes].forEach(n => { const em = n.nodeName === 'EM'; n.textContent.split(/(\s+)/).filter(Boolean).forEach(t => { if (/^\s+$/.test(t)) { wordsEl.insertBefore(document.createTextNode(' '), n); return; } const s = mk(em ? 'em' : 'span', 'w', t); wordsEl.insertBefore(s, n); words.push(s); }); n.remove(); });
const bgs = $$('.bgs i'), scr = $$('.lap-screen img'), arts = $$('.sw-copy article'), chips = $$('.chips li'), pins = $$('.pins li'), cap = $$('.ap-copy p');
const lastP = {}, intro = { k: 0 }; let lower = 0;
/* phones: the opening picture starts below the buttons */
const room = () => { lower = portrait() ? clamp(el.copy.offsetTop + el.copy.offsetHeight + 14 - fOpen.y(.409), 0, 120) : 0; };
room(); addEventListener('resize', room); document.fonts?.ready.then(() => { room(); draws.hero(lastP.hero || 0); });
const draws = {
  hero(p) {
    const k = seg(p, .1, .165) ; show(el.copy, 1 - k, -50 * k, 14 * k); el.hint.style.opacity = 1 - seg(p, .01, .05);
    fOpen.shift(lower * (1 - io(seg(p, .06, .3)))); fOpen.at(Math.max(intro.k, seg(p, .04, .56))); const full = p > .558; el.dusk.style.opacity = full ? 1 : 0; fDusk.at(seg(p, .58, .97));
    const ai = seg(p, .55, .6), ao = seg(p, .67, .72); show(el.a, out(ai) * (1 - ao), 0, 22 * (1 - ai) + 18 * ao); if (ai > 0) el.a.style.transform = `scale(${lerp(1.25, 1, out(ai)) - .06 * ao})`;
    const b = seg(p, .75, .82); show(el.b, b, 46 * (1 - out(b)), 10 * (1 - b)); el.pin.style.setProperty('--shade', b.toFixed(2)); over.hero = p > .46 && p < 1;
  },
  say(p) { const n = words.length; words.forEach((w, i) => { const k = seg(p, .02 + i / n * .72, .02 + i / n * .72 + .12); if (w.k === k) return; w.k = k; const e = out(k); w.style.opacity = lerp(.08, 1, e).toFixed(3); w.style.filter = k < 1 ? `blur(${(9 * (1 - e)).toFixed(1)}px)` : 'none'; w.style.transform = `translate3d(${(18 * (1 - e)).toFixed(1)}px,0,0)`; }); },
  swatch(p) {
    const N = 4, u = p * (N - .25); over.swatch = p > 0 && p < 1 && u >= .82 ? 1 : 0;
    for (let i = 0; i < N; i++) {
      const c = i ? io(seg(u, i - .32, i + .06)) : 1, leave = i < N - 1 ? seg(u, i + .62, i + .8) : 0, enter = i ? seg(u, i - .06, i + .14) : 1;
      if (i) { bgs[i].style.clipPath = `inset(${(100 - c * 100).toFixed(2)}% 0 0 0)`; scr[i].style.clipPath = `inset(0 0 0 ${(100 - io(seg(u, i - .24, i + .1)) * 100).toFixed(2)}%)`; }
      show(arts[i], enter * (1 - leave), 60 * (1 - out(enter)) - 40 * leave, 12 * (1 - enter) + 12 * leave);
      const f = i ? seg(u, i - .2, i + .12) : seg(u, 0, .001) || 1, g = out(f); chips[i].style.transform = `translate3d(${i * 5 - 8}px,${lerp(-innerHeight * .75, i * 34 - 60, g).toFixed(1)}px,0) rotate(${lerp(-24, [-5, 3.5, -2, 5][i], g).toFixed(2)}deg)`;
    }
  },
  apart(p) {
    fApart.at(seg(p, .04, .9)); const P = pts[fApart.d.dir]; const r = P && P[fApart.last];
    pins.forEach((n, i) => { const o = seg(p, .4 + i * .03, .48 + i * .03); n.style.opacity = o; if (!r || !r[i]) { n.style.opacity = 0; return; } const q = fApart.pt(r[i][0], r[i][1]); if (q) n.style.transform = `translate(${Math.max(q[0], 34).toFixed(1)}px,${(q[1] - 4).toFixed(1)}px) translate(-50%,-100%)`; });
    cap.forEach((n, i) => { const a = .3 + i * .17, inn = seg(p, a, a + .05), ex = i < 3 ? seg(p, a + .13, a + .17) : 0; show(n, inn * (1 - ex), 24 * (1 - out(inn)) - 18 * ex, 8 * (1 - inn) + 8 * ex); pins[i].style.color = inn > .5 && ex < .5 ? 'var(--text)' : 'var(--soft)'; });
  }
};
const scenes = { hero: ['#hero', .0], say: ['#say', 1], swatch: ['#industries', 0], apart: ['#apart', .95] };
Object.entries(scenes).forEach(([n, [s, rest]]) => {
  const run = p => { lastP[n] = p; draws[n](p); };
  if (still) { run(rest); if (n === 'apart') { fApart.onframe = () => run(rest); fApart.load(); } return; }
  run(0); ScrollTrigger.create({ trigger: s, start: 'top top', end: 'bottom bottom', onUpdate: t => { run(t.progress); navState(); }, onRefresh: t => run(t.progress), onLeave: () => { if (over[n] !== undefined) over[n] = 0; navState(); } });
});
if (!still) {
  /* opening: the work bursts out of the laptop, once the first frames are in; then the scene leans with the pointer */
  if (scrollY < 10) { intro.k = .33; fOpen.at(.33); const need = Math.ceil(fOpen.d.n * .34), t0 = performance.now(), wait = setInterval(() => { const ready = fOpen.ok.slice(0, need).every(Boolean); if (!ready && performance.now() - t0 < 5000) return; clearInterval(wait); gsap.to(intro, { k: 0, duration: 1.7, ease: 'power3.out', onUpdate: () => draws.hero(lastP.hero || 0) }); }, 80); }
  if (fine) { const mx = gsap.quickTo('#filmOpen', 'x', { duration: 1.1, ease: 'power3' }), my = gsap.quickTo('#filmOpen', 'y', { duration: 1.1, ease: 'power3' }); $('#hero').addEventListener('pointermove', e => { const k = 1 - seg(lastP.hero || 0, 0, .3); mx((.5 - e.clientX / innerWidth) * 34 * k); my((.5 - e.clientY / innerHeight) * 18 * k); }); addEventListener('scroll', () => { if ((lastP.hero || 0) > .3) { mx(0); my(0); } }, { passive: true }); }
  const mm = gsap.matchMedia();
  mm.add('(min-width:761px)', () => { gsap.from('.phones img', { yPercent: i => 60 + i * 30, ease: 'none', scrollTrigger: { trigger: '.b-apps', start: 'top bottom', end: 'bottom 75%', scrub: 1 } }); gsap.from('.foot-word', { yPercent: 55, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: 1 } }); });
}

/* ---------- demo 1: messy text becomes a table ---------- */
(() => {
  const body = $('#extBody'), btn = $('#extRun'), rows = [['Omar', '2 chairs', '$1,840'], ['Grace', '1 desk', '$2,900'], ['Liam', '4 lamps', '$560'], ['Sofia', '1 sofa', '$4,300']], cells = [], lines = [];
  rows.forEach((r, i) => { if (i) { const l = mk('i', 'ext-line'); body.append(l); lines.push(l); } r.forEach((t, j) => { const c = mk('span', 'cell' + (j === 2 ? ' pay' : ''), t); body.append(c); cells.push([c, i, j]); }); });
  const mess = [[.03, 14, -5], [.4, 40, 4], [.71, 10, -3], [.12, 74, 6], [.55, 92, -7], [.3, 8, 3], [.74, 66, 8], [.05, 118, -4], [.36, 128, 7], [.62, 142, -4], [.18, 156, 5], [.44, 66, -6]]; let clean = false;
  const place = anim => { const W = body.clientWidth; cells.forEach(([c, i, j], k) => { const m = mess[k], v = clean ? { x: j === 2 ? W - 18 - c.offsetWidth : j ? W * .42 : 18, y: 12 + i * 47, rotation: 0 } : { x: Math.min(W - c.offsetWidth - 8, m[0] * W), y: m[1], rotation: m[2] }; if (hasG) anim ? gsap.to(c, { ...v, duration: .8, delay: k * .025, ease: clean ? 'expo.inOut' : 'expo.out' }) : gsap.set(c, v); }); lines.forEach((l, i) => { l.style.top = 47 * (i + 1) + 1 + 'px'; if (hasG) gsap.to(l, { scaleX: clean ? 1 : 0, duration: anim ? .7 : 0, delay: anim && clean ? .45 + i * .08 : 0, ease: 'expo.out' }); }); };
  btn.addEventListener('click', () => { clean = !clean; btn.textContent = clean ? 'Mess it up again' : 'Clean this up'; $('.ext-bar span').textContent = clean ? 'orders.xlsx' : 'orders.txt'; place(!reduce); });
  place(false); document.fonts?.ready.then(() => place(false)); addEventListener('resize', () => place(false));
})();
/* ---------- demo 2: booking slots ---------- */
(() => { const box = $('#slots'), msg = $('#slotMsg'); [['10:00'], ['10:30', 1], ['11:15'], ['12:00'], ['14:30', 1], ['15:15'], ['16:00', 1], ['17:30'], ['18:15']].forEach(([t, x]) => { const b = mk('button', null, t); b.type = 'button'; b.disabled = !!x; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => { $$('button', box).forEach(o => o.setAttribute('aria-pressed', String(o === b))); msg.textContent = `Booked for ${t}. No phone call needed.`; }); box.append(b); }); })();
(() => { const d = $('#introDlg'), v = $('#introVid'); $('#introOpen').addEventListener('click', () => { if (!d.showModal) { location.href = v.getAttribute('src'); return; } d.showModal(); lenis?.stop(); v.play().catch(() => {}); }); $('#introClose').addEventListener('click', () => d.close()); d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.addEventListener('close', () => { v.pause(); lenis?.start(); }); })();

/* ---------- work grid ---------- */
const grid = $('#grid'), fl = $('#filters'), more = $('#more'), PV = '20261224', filmsW = new Set(['theskyline', 'thecollection']); let active = 'all', query = '', shown = 12;
const name = c => c.key === 'video' ? 'Film and motion' : c.key === 'all' ? 'Everything' : c.label, key = p => p.cat === 'web' ? slugFor(p) : `${p.cat}/${slugFor(p)}`, href = p => p.url || (p.cat === 'web' ? `work/${slugFor(p)}.html` : `demo/${p.cat}/${slugFor(p)}.html`);
function card(p) {
  const a = mk('a', 'card'), s = mk('div', 'shot'); a.href = href(p); a.target = '_blank'; a.rel = 'noopener noreferrer'; const k = key(p);
  if (previewShots.has(k)) { const im = new Image(); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.width = 640; im.height = filmsW.has(k) ? 400 : 1000; if (filmsW.has(k)) im.className = 'film-still'; im.src = `images/preview/${k}${filmsW.has(k) ? '-film' : ''}.webp?v=${PV}`; s.append(im);
    if (fine && !filmsW.has(k)) { a.addEventListener('mouseenter', () => { const d = Math.max(0, im.clientHeight - s.clientHeight); im.style.transition = `transform ${clamp(d / 170, 2, 9)}s linear`; im.style.transform = `translateY(${-d}px)`; }); a.addEventListener('mouseleave', () => { im.style.transition = ''; im.style.transform = ''; }); }
  } else { s.append(mk('span', 'ph', p.title)); const c = videoPreviews[slugFor(p)]; if (c) { const v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.preload = 'none'; s.append(v); a.addEventListener('mouseenter', () => { if (!v.src) v.src = c.startsWith('demo/') ? c : 'https://videos.pexels.com/video-files/' + c; v.classList.add('on'); v.play().catch(() => {}); }); a.addEventListener('mouseleave', () => { v.pause(); v.classList.remove('on'); }); } }
  a.append(s, mk('h3', null, p.title), mk('p', null, p.desc || '')); return a;
}
const match = p => (active === 'all' || p.cat === active) && (!query || found.has(p));
let found = new Set(); const texts = projects.map(p => `${p.title} ${p.desc || ''} ${catMap[p.cat].label} ${findWords(p)}`.toLowerCase());
function render(from = 0) { const l = projects.filter(match), n = l.slice(from, shown).map(card); from ? grid.append(...n) : grid.replaceChildren(...n); $('#workCount').textContent = l.length ? `Showing ${Math.min(shown, l.length)} of ${l.length}` : ''; $('#empty').hidden = l.length > 0; more.parentElement.hidden = shown >= l.length; if (!still) { if (from || render.ready) gsap.from(n, { y: 40, opacity: 0, duration: .7, stagger: .03, ease: 'expo.out', clearProps: 'all' }); ScrollTrigger.refresh(); } render.ready = true; }
categories.forEach(c => { if (c.key !== 'all' && !projects.some(p => p.cat === c.key)) return; const b = mk('button', 'chip', name(c)); b.type = 'button'; b.setAttribute('aria-pressed', String(c.key === 'all')); b.addEventListener('click', () => { active = c.key; shown = 12; $$('.chip', fl).forEach(x => x.setAttribute('aria-pressed', String(x === b))); render(); }); fl.append(b); });
more.addEventListener('click', () => { const f = shown; shown += 12; render(f); }); let qt; $('#search').addEventListener('input', e => { clearTimeout(qt); qt = setTimeout(() => { query = e.target.value.trim().toLowerCase(); const h = query ? finder(query, texts) : []; found = new Set(projects.filter((_, i) => h[i])); shown = 12; render(); }, 150); }); render();
})();
