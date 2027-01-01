/* Driftwood Films: a report page that comes off the film, and a small cutting room. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const src = k => 'drift/' + k + '.mp4';
/* ---------- opening film under the page ---------- */
const LINES = [['boat', 'He leaves at two in the morning now.'], ['net', 'Six hours of work.'], ['face', 'He has not told his son yet.']], vids = $$('#reel video'), sub = $('#sub'); let at = -1, tm = 0, lifted = false;
vids.forEach(v => { v.src = src(v.dataset.v); }); vids[0].classList.add('on');
function scene(n) { clearTimeout(tm); at = n % LINES.length; vids.forEach((v, i) => { v.classList.toggle('on', i === at); if (i !== at) v.pause(); }); const v = vids[at]; if (!still) { v.currentTime = 0; v.play().catch(() => {}); tm = setTimeout(() => scene(at + 1), 3900); } sub.textContent = LINES[at][1]; }
function film(on) { if (on === lifted) return; lifted = on; $('#again').hidden = !on; $('#sheet').inert = on; if (on) scene(0); else { clearTimeout(tm); sub.textContent = ''; } }
const open = $('#open'), sheet = $('#sheet'); let len;
const go = y => len ? len.scrollTo(y, { duration: 1.5 }) : scrollTo(0, y);
const span = () => open.offsetHeight - innerHeight;
if (still || !window.gsap) { const set = on => { sheet.style.visibility = on ? 'hidden' : ''; film(on); setTimeout(() => $(on ? '#again' : '#lift').focus({ preventScroll: true }), 60); }; $('#lift').addEventListener('click', () => set(true)); $('#again').addEventListener('click', () => set(false)); }
else { gsap.registerPlugin(ScrollTrigger); if (window.Lenis) { len = window.__lenis = new Lenis({ lerp: .11 }); gsap.ticker.add(t => len.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  gsap.matchMedia().add({ big: '(min-width:900px)', small: '(max-width:899px)' }, c => { gsap.timeline({ scrollTrigger: { trigger: open, start: 'top top', end: 'bottom bottom', scrub: 1, onUpdate: s => film(s.progress > .42) } }).to(sheet, { yPercent: -150, xPercent: c.conditions.big ? 26 : 8, rotation: c.conditions.big ? 13 : 7, ease: 'power1.in', duration: .62 }).to({}, { duration: .38 }); });
  $('#lift').addEventListener('click', () => go(span() * .8)); $('#again').addEventListener('click', () => go(0));
  $$('.rules li').forEach(n => gsap.from(n, { x: 50, ease: 'none', scrollTrigger: { trigger: n, start: 'top 98%', end: 'top 70%', scrub: 1 } }));
  vids[0].play().catch(() => {}); new IntersectionObserver(e => { if (!e[0].isIntersecting) { clearTimeout(tm); vids.forEach(v => v.pause()); } else if (lifted) scene(Math.max(at, 0)); else vids[0].play().catch(() => {}); }).observe(open); }
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (t && len) { e.preventDefault(); len.scrollTo(t); } }));
/* ---------- cutting room ---------- */
const slots = $$('#slots li'), pick = [null, null, null], screen = $('#screen'), v = $('video', screen), cs = $('#csub'), FACE = ['face', 'wait'], WIDE = ['boat', 'home', 'still']; let now = 0, run = 0;
const sel = i => { now = i; slots.forEach((s, n) => s.classList.toggle('now', n === i)); };
function put(i, k) { pick[i] = k; const m = $('img', slots[i]); m.src = 'drift/' + k + '.webp'; m.hidden = false; note(); }
function note() { const [a, b, c] = pick, f = pick.filter(k => FACE.includes(k)).length, w = pick.filter(k => WIDE.includes(k)).length, words = slots.map(s => $('input', s).value.trim()), long = words.findIndex(t => t.split(/\s+/).length > 9); let t, p;
  if (new Set(pick).size < 3) { t = 'You used one shot twice'; p = 'Viewers feel it straight away, even if they cannot say why. Swap one of them.'; }
  else if (long > -1) { t = 'Too much to read'; p = 'Shot ' + (long + 1) + ' has more than nine words. They will read and miss the picture.'; }
  else if (!f) { t = 'Where is the person?'; p = 'Beautiful, but it could be a holiday film. Show a face in the first ten seconds.'; }
  else if (w === 0) { t = 'We are lost'; p = 'We know who, but not where. One wide shot tells us we are at sea.'; }
  else if (FACE.includes(a)) { t = 'Strong, and a little risky'; p = 'You start on a face, so we ask who this is before anything else. Do not make us wait long for the answer.'; }
  else if (FACE.includes(c)) { t = 'This is how we would cut it'; p = 'Place first, then the work, then the person it belongs to. By the time we see the face, we care.'; }
  else { t = 'A good start'; p = 'The face is in the middle, so the last shot has to earn its place. Try ending on the person.'; } $('#nT').textContent = t; $('#nP').textContent = p; }
slots.forEach((s, i) => { s.addEventListener('click', () => sel(i)); $('input', s).addEventListener('focus', () => sel(i)); $('input', s).addEventListener('input', note); });
$$('#shots .shot').forEach(b => { b.setAttribute('aria-label', 'Use this shot: ' + b.textContent); b.addEventListener('click', () => { stop(); put(now, b.dataset.s); v.poster = 'drift/' + pick[0] + '.webp'; sel((now + 1) % 3); }); });
function stop() { run++; screen.classList.remove('run'); cs.textContent = ''; v.pause(); }
function play() { const id = ++run; screen.classList.add('run'); const one = i => { if (id !== run) return; if (i > 2) { stop(); v.removeAttribute('src'); v.load(); $('#play').textContent = 'Play it again'; return; } v.poster = 'drift/' + pick[i] + '.webp'; if (still) { v.removeAttribute('src'); v.load(); } else { v.src = src(pick[i]); v.play().catch(() => {}); } cs.textContent = $('input', slots[i]).value; setTimeout(() => one(i + 1), 3400); }; one(0); }
$('#play').addEventListener('click', play); ['boat', 'net', 'face'].forEach((k, i) => put(i, k)); sel(0); v.poster = 'drift/boat.webp';
document.documentElement.classList.add('ready');
})();
