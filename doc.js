/* 404, coming soon, legal and insights pages. Shared engine: core.js.
   The ?topic= value is cleaned and only ever set with textContent, never innerHTML. */
(() => {
'use strict';
const { $, $$, clamp, reduce, hasG, still, over, navState, Film } = BZ;
const dark = document.body.dataset.over === '1', top = $('.stage, .wall-hero');

/* nav colour over the coloured opening, and the reading bar */
const bar = $('#read');
const onScroll = () => { over.hero = dark && top && scrollY < top.offsetHeight - 50 ? 1 : 0; if (bar) { const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${clamp(scrollY / (h || 1))})`; } navState(); };
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* contents list follows the section being read */
const links = $$('.toc a'), secs = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
if (secs.length) { const mark = () => { let k = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .35) k = i; }); if (links[k].classList.contains('on')) return; links.forEach((a, i) => { a.classList.toggle('on', i === k); i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); }; addEventListener('scroll', mark, { passive: true }); mark(); }

/* 404: the zero falls over once the frames are in; the button stands it up again */
if (document.body.dataset.film === 'fall') {
  const f = new Film($('#film'), [{ dir: 'fall', n: 36 }, { dir: 'fall-m', n: 36 }]), s = { p: 0 }; f.load();
  const go = (p, d, ease, then) => hasG && gsap.to(s, { p, duration: d, ease, overwrite: true, onUpdate: () => f.at(s.p), onComplete: then });
  const fall = () => go(1, 2.1, 'none');
  if (still) f.at(1); else { const t0 = performance.now(), wait = setInterval(() => { if (f.ok.every(Boolean) || performance.now() - t0 > 6000) { clearInterval(wait); setTimeout(fall, 500); } }, 120); }
  const again = () => still ? f.at(s.p = s.p ? 0 : 1) : go(0, .8, 'power2.inOut', () => gsap.delayedCall(.7, fall));
  $('#again').addEventListener('click', again); $('#film').addEventListener('click', again);
}

/* coming soon: the lid follows the pointer, and breathes when nobody moves */
if (document.body.dataset.film === 'open') {
  const topic = (new URLSearchParams(location.search).get('topic') || '').replace(/[^A-Za-z0-9 &/+.,'()\-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 48);
  const what = topic ? `your ${topic} work` : 'your next build';
  if (topic) { $('#csTopic').textContent = topic; document.title = `${topic} showcase, coming soon — Bazozo`; $('#csLede').textContent = `We are building a public showcase of our ${topic} work. You can see it before it opens, in a private walkthrough.`; }
  const msg = `Hi Bazozo, I'd like a private look at ${what}.`; $('#csWa').href = 'https://wa.me/917347500770?text=' + encodeURIComponent(msg); $('#csMail').href = `mailto:hello@bazozo.in?subject=${encodeURIComponent('Private look' + (topic ? ': ' + topic : ''))}&body=${encodeURIComponent(msg)}`;
  const same = document.referrer && new URL(document.referrer).origin === location.origin; $('#csBack').addEventListener('click', e => { if (same && history.length > 1) { e.preventDefault(); history.back(); } });
  const N = 27, f = new Film($('#film'), [{ dir: 'open', n: N }, { dir: 'open', n: N }]); f.load(); let want = .8, now = 0, moved = -1e9;
  if (still) f.at(1); else { addEventListener('pointermove', e => { want = clamp(e.clientX / innerWidth * 1.15); moved = performance.now(); }, { passive: true }); gsap.ticker.add(() => { const t = performance.now(); if (t - moved > 2500) want = .72 + .28 * Math.sin(t / 1500); now += (want - now) * .07; f.at(now); }); }
}

/* every project: drifting wall, search, type tabs that follow the page, pages that scroll inside their card */
if ($('.wall')) {
  const cols = $$('.wall i'), sp = [22, -16, 26, -20], hero = $('.wall-hero'), bar2 = $('.lib-bar');
  const draw = t => cols.forEach((c, i) => { const h = c.offsetWidth * 1700 / 460, y = (t * sp[i] + scrollY * (i % 2 ? -.3 : .3)) % h; c.style.setProperty('--y', `${(y > 0 ? y - h : y).toFixed(1)}px`); });
  draw(9); if (!still && hasG) gsap.ticker.add(t => { if (scrollY < hero.offsetHeight) draw(t + 9); });
  const lib = $('.lib'), none = $('#none'), tabsA = $$('.lib-tabs a'), S = $$('.lib section').map(s => ({ s, n: $('[data-n]', s), li: $$('li', s).map(l => ({ l, t: (l.textContent + ' ' + $('h2', s).textContent).toLowerCase() })) }));
  const total = S.map(x => x.li.length), smooth = !still;
  $('#find').addEventListener('input', e => { const q = e.target.value.trim().toLowerCase().split(/\s+/).filter(Boolean).map(w => { const b = w.length > 3 ? w.replace(/s$/, '') : w, x = b.replace(/[^a-z0-9]/g, m => '\\' + m); return new RegExp('(^|[^a-z0-9])' + x + (w.length > 3 && b.length < 4 ? 's?([^a-z0-9]|$)' : '')); }); let all = 0; S.forEach((x, i) => { let k = 0; x.li.forEach(o => { const ok = q.every(w => w.test(o.t)); o.l.hidden = !ok; k += ok; }); x.s.hidden = !k; x.n.textContent = k; tabsA[i].hidden = !k; all += k; }); lib.classList.toggle('found', !!q.length); none.hidden = all > 0; none.textContent = all ? '' : 'Nothing with those words yet. Ask us and we will build it.'; if (scrollY > hero.offsetHeight) scrollTo({ top: hero.offsetHeight, behavior: 'instant' }); mark2(); });
  let on = -1; const mark2 = () => { bar2.style.setProperty('--stuck', scrollY > hero.offsetHeight - 60 ? 1 : 0); let k = -1; S.forEach((x, i) => { if (!x.s.hidden && x.s.getBoundingClientRect().top < innerHeight * .4) k = i; }); if (k === on) return; on = k; tabsA.forEach((a, i) => { a.classList.toggle('on', i === k); i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); if (k >= 0) { const a = tabsA[k], p = a.parentNode; p.scrollTo({ left: a.offsetLeft - p.offsetLeft - 60, behavior: smooth ? 'smooth' : 'auto' }); } };
  addEventListener('scroll', mark2, { passive: true }); mark2();
  if (matchMedia('(hover:hover)').matches && !still) $$('.pv:not(.fit)').forEach(v => { const im = $('img', v); if (!im) return; const a = v.closest('a'); a.addEventListener('pointerenter', () => { const d = Math.max(0, im.clientHeight - v.clientHeight); im.style.transition = `transform ${clamp(d / 170, 1.5, 9)}s linear`; im.style.transform = `translateY(${-d}px)`; }); a.addEventListener('pointerleave', () => { im.style.transition = ''; im.style.transform = ''; }); });
  if (!still) { const io = new IntersectionObserver(es => { let k = 0; es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.animate([{ transform: 'translateY(60px) scale(.94)' }, { transform: 'none' }], { duration: 800, delay: 60 * (k++ % 4), easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }); }); }, { rootMargin: '0px 0px 6% 0px' }); $$('.lib li').forEach(l => io.observe(l)); }
}
})();
