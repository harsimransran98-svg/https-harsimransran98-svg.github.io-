/* Glasshouse: one clock drives the film, the sun finder and the colour of the page. */
(() => {
'use strict';
const LAB = {"d":{"living":[66,46.7],"kitchen":[74.5,19.2],"study":[60.3,22.3],"garden":[40.9,45.5],"bed":[26.9,60.4],"bath":[27.8,36.3],"guest":[27.3,19.3]},"m":{"living":[50.7,32.2],"kitchen":[19.7,22.5],"study":[23.2,38.4],"garden":[49.3,60.1],"bed":[65.8,75.5],"bath":[39,69],"guest":[19.8,75.5]}};
const SUNH = {"jun":{"living":[0,48,51,54,51,47,41,34,31,27,24,20,17,13,10,7,8,6,2,2,0,0,0,0,0,0,0,0,0,0,2,2,3,3,3,4,4,6,6,8,10,10,12,12,14,13,14,15,15,13,15,14,7,4,7,8,0,0,0],"kitchen":[0,27,28,33,34,38,43,48,49,39,38,31,22,20,16,8,4,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,1,1,1,1,0,0,0,0],"study":[0,11,11,15,19,18,14,9,4,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,3,6,10,11,14,14,0,0,0],"garden":[0,3,4,0,1,0,0,0,0,0,0,0,0,7,7,14,21,28,34,45,45,58,58,65,71,78,78,91,91,91,78,78,71,65,58,58,45,45,34,28,21,14,7,7,0,0,0,0,0,4,8,13,14,18,12,5,0,0,0],"bed":[0,0,0,0,0,0,4,6,9,12,15,14,15,16,15,16,14,10,9,6,6,5,5,4,4,3,2,2,0,0,0,0,0,0,0,0,0,5,5,8,11,14,19,24,28,33,35,40,47,49,49,48,43,39,33,24,0,0,0],"bath":[0,8,0,0,0,0,8,14,22,35,45,47,53,54,50,45,38,34,34,27,27,19,19,15,15,11,8,8,0,0,0,0,0,0,0,0,0,0,0,0,2,5,5,8,9,11,12,16,17,17,13,10,6,3,0,0,0,0,0],"guest":[0,21,21,16,11,6,3,3,0,0,3,7,7,13,13,14,11,10,9,7,7,5,5,3,3,3,2,2,0,0,0,0,0,0,0,0,0,5,5,5,7,9,14,19,19,24,27,31,36,37,35,34,34,30,28,28,0,0,0]},"dec":{"living":[0,0,0,0,0,0,0,0,0,0,87,86,86,79,67,59,44,34,31,26,25,25,23,23,23,23,24,29,29,28,24,21,24,24,21,17,14,15,16,13,20,33,41,52,66,72,69,0,0,0,0,0,0,0,0,0,0,0,0],"kitchen":[0,0,0,0,0,0,0,0,0,0,34,35,39,42,43,46,40,38,30,22,14,7,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6,8,8,0,0,0,0,0,0,0,0,0,0,0,0],"study":[0,0,0,0,0,0,0,0,0,0,16,18,18,17,10,6,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,2,3,2,1,0,0,1,6,3,0,0,0,0,0,0,0,0,0,0,0,0],"garden":[0,0,0,0,0,0,0,0,0,0,77,78,41,18,3,0,0,0,1,3,1,3,5,5,6,6,8,8,9,8,8,6,6,5,5,3,2,0,0,0,2,8,16,18,17,23,26,0,0,0,0,0,0,0,0,0,0,0,0],"bed":[0,0,0,0,0,0,0,0,0,0,45,46,40,36,31,27,18,15,11,19,17,29,23,21,30,29,31,35,33,30,29,25,32,25,30,34,32,37,40,46,54,59,55,56,50,48,44,0,0,0,0,0,0,0,0,0,0,0,0],"bath":[0,0,0,0,0,0,0,0,0,0,33,33,19,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1,0,3,8,9,8,6,6,2,0,0,0,0,0,0,0,0,0,0,0,0],"guest":[0,0,0,0,0,0,0,0,0,0,22,22,3,0,0,1,1,3,6,8,9,10,7,5,5,3,1,0,0,0,0,0,0,2,2,5,6,7,7,9,9,12,11,13,14,15,16,0,0,0,0,0,0,0,0,0,0,0,0]}};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, tallQ = matchMedia('(max-width:900px), (max-aspect-ratio:1/1)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, seg = (p, a, b) => clamp((p - a) / (b - a));
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const time = h => { let m = Math.round(h * 60 / 5) * 5, H = Math.floor(m / 60); m %= 60; return `${(H + 11) % 12 + 1}:${String(m).padStart(2, '0')} ${H < 12 ? 'am' : 'pm'}`; };
/* sun height over the site, then a sky colour for it */
const LAT = 34.45 * Math.PI / 180, elev = (h, dec) => { const d = dec * Math.PI / 180, H = (h - 12) * Math.PI / 12; return Math.asin(Math.sin(LAT) * Math.sin(d) + Math.cos(LAT) * Math.cos(d) * Math.cos(H)) * 180 / Math.PI; };
const SKY = [[-14, [24, 34, 66]], [-7, [58, 60, 104]], [-2, [176, 140, 160]], [4, [240, 205, 172]], [14, [237, 230, 214]], [35, [224, 235, 236]]];
const sky = el => { let i = 0; while (i < SKY.length - 2 && el > SKY[i + 1][0]) i++; const a = SKY[i], b = SKY[i + 1], t = clamp((el - a[0]) / (b[0] - a[0])); return `rgb(${a[1].map((v, k) => Math.round(lerp(v, b[1][k], t))).join()})`; }, ink = el => el < -4 ? '#fbf8f1' : '#22261f';

/* picture sequences: coarse first, then every frame */
class Film {
  constructor(cv) { this.cv = cv; this.g = cv.getContext('2d'); this.at = -1; this.set = {}; }
  size() { const r = this.cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); this.cv.width = Math.max(1, Math.round(r.width * d)); this.cv.height = Math.max(1, Math.round(r.height * d)); this.at = -1; }
  load(key, n, url) { if (this.set[key]) return this.set[key]; const a = this.set[key] = new Array(n), q = []; for (const s of [16, 8, 4, 2, 1]) for (let i = 0; i < n; i += s) if (!q.includes(i)) q.push(i); q.splice(1, 0, q.splice(q.indexOf(n - 1), 1)[0]); let k = 0; const next = () => { if (k >= q.length) return; const i = q[k++], m = new Image(); m.decoding = 'async'; m.onload = () => { a[i] = m; this.at = -1; next(); }; m.onerror = next; m.src = url(i); }; for (let j = 0; j < 6; j++) next(); return a; }
  near(a, i) { for (let d = 0; d < a.length; d++) { if (a[i - d]) return a[i - d]; if (a[i + d]) return a[i + d]; } return null; }
  put(m, al = 1) { const { width: W, height: H } = this.cv, s = Math.max(W / m.naturalWidth, H / m.naturalHeight), w = m.naturalWidth * s, h = m.naturalHeight * s; this.g.globalAlpha = al; this.g.drawImage(m, (W - w) / 2, (H - h) / 2, w, h); }
  draw(a, x, blend) { const i = Math.floor(x), f = x - i, k = blend ? x : Math.round(x); if (k === this.at) return; const m = this.near(a, blend ? i : Math.round(x)); if (!m) return; this.at = k; this.put(m); if (blend && f > .02 && a[i + 1] && a[i] === m) this.put(a[i + 1], f); }
}
const pad = i => String(i).padStart(3, '0');

/* ---------- the day ---------- */
const day = $('#day'), fD = new Film($('#cD')), hello = $('#hello'), late = $('#late'), sayE = $('#say'), dot = $('#dot'), now = $('#now'), track = $('.track'), root = document.documentElement;
const CLK = [[0, 6.95], [.2, 8.7], [.4, 9.8], [.68, 15.5], [.84, 16.95], [1, 19.3]], clock = t => { let i = 0; while (i < CLK.length - 2 && t > CLK[i + 1][0]) i++; return lerp(CLK[i][1], CLK[i + 1][1], clamp((t - CLK[i][0]) / (CLK[i + 1][0] - CLK[i][0]))); };
const SAY = [[0, 'Scroll and let the sun come up.'], [.08, 'The kitchen gets it first.'], [.23, 'Lift the roof and look in.'], [.4, 'A tree grows in the middle of the house.'], [.5, 'By noon the slats draw lines across the living room.'], [.6, 'Afternoon belongs to the bedroom.'], [.72, 'Roof back on.'], [.8, 'Evening comes in low from the west.'], [.93, 'Lamps on. Pool still warm.']];
let p = 0, sayN = 0, dayTall = tallQ.matches;
const dayFrames = () => { dayTall = tallQ.matches; return dayTall ? fD.load('m', 84, i => `glasshouse/m/f${pad(i)}.webp`) : fD.load('d', 110, i => `glasshouse/d/f${pad(i)}.webp`); };
const drawDay = () => {
  const a = dayFrames(); fD.draw(a, p * (a.length - 1));
  const h = clock(p), out = 1 - seg(p, .05, .11); hello.style.opacity = out; hello.style.transform = `translateY(${(1 - out) * -30}px)`; hello.style.visibility = out ? '' : 'hidden'; const l = seg(p, .925, .97); late.style.opacity = l; late.style.visibility = l ? 'visible' : 'hidden'; late.style.transform = `translateY(${(1 - l) * 24}px)`;
  let n = 0; SAY.forEach((s, i) => { if (p >= s[0]) n = i; }); if (n !== sayN) { sayN = n; sayE.textContent = SAY[n][1]; if (window.gsap && !still) gsap.fromTo(sayE, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'expo.out', overwrite: true }); }
  now.textContent = time(h); dot.style.transform = `translateX(${p * (track.clientWidth - dot.offsetWidth)}px)`; track.parentNode.classList.toggle('dark', elev(h, -12) < -3);
};

/* ---------- sun finder ---------- */
const NAME = { living: 'Living room', kitchen: 'Kitchen', study: 'Study', garden: 'Courtyard', bed: 'Main bedroom', bath: 'Bathroom', guest: 'Second bedroom' }, SHORT = { living: 'Living room', kitchen: 'Kitchen', study: 'Study', garden: 'Courtyard', bed: 'Bedroom', bath: 'Bath', guest: 'Bedroom 2' }, MIN = 5;
const S = { s: 'dec', h: 14.5, r: 'living' }, DEC = { jun: 23.44, dec: -23.44 }, sunE = $('#sun'), fP = new Film($('#cP')), hr = $('#hr'), hrN = $('#hrN'), ans = $('#ans'), tags = $('#tags'), bars = $('#bars');
const planFrames = s => tallQ.matches ? fP.load('m' + s, 27, i => `glasshouse/pm/${s}${pad(i)}.webp`) : fP.load(s, 27, i => `glasshouse/p/${s}${pad(i)}.webp`);
const lit = (s, r, h) => { const x = (h - 5) * 4, i = Math.floor(x), a = SUNH[s][r]; return lerp(a[i] || 0, a[i + 1] || 0, x - i); };
const spans = (s, r) => { const o = []; let a = null; SUNH[s][r].forEach((v, i) => { const h = 5 + i / 4; if (v >= MIN) { if (a === null) a = h; } else if (a !== null) { o.push([a, h]); a = null; } }); if (a !== null) o.push([a, 19.5]); return o.reduce((m, x) => { const l = m[m.length - 1]; if (l && x[0] - l[1] <= .5) l[1] = x[1]; else m.push([...x]); return m; }, []).filter(x => x[1] - x[0] >= .5); };
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
for (const k of Object.keys(NAME)) { const b = make('button', 'tag', SHORT[k]); b.type = 'button'; b.dataset.r = k; b.addEventListener('click', () => { S.r = k; paintSun(); }); tags.append(b); }
const place = () => { const t = tallQ.matches, L = LAB[t ? 'm' : 'd'], r = $('#plan').getBoundingClientRect(), iw = t ? 640 : 1440, ih = t ? 1138 : 810, s = Math.max(r.width / iw, r.height / ih); $$('.tag', tags).forEach(b => { const [x, y] = L[b.dataset.r]; b.style.left = (r.width - iw * s) / 2 + x / 100 * iw * s + 'px'; b.style.top = (r.height - ih * s) / 2 + y / 100 * ih * s + 'px'; }); };
const marks = {}; for (const [k, n] of [['jun', 'June'], ['dec', 'December']]) { const d = make('div'), sp = make('span'), m = make('em'); for (let i = 0; i < 52; i++) sp.append(make('s')); sp.append(m); d.append(make('b', '', n), sp); bars.append(d); marks[k] = { c: $$('s', sp), m }; }
const paintSun = () => {
  const el = elev(S.h, DEC[S.s]); sunE.style.setProperty('--sky', sky(el)); sunE.style.setProperty('--ink', ink(el)); hrN.textContent = time(S.h); hr.setAttribute('aria-valuetext', time(S.h));
  $$('.tag', tags).forEach(b => { b.classList.toggle('lit', lit(S.s, b.dataset.r, S.h) >= MIN); b.setAttribute('aria-pressed', b.dataset.r === S.r); }); $$('button', $('#sea')).forEach(b => b.setAttribute('aria-pressed', b.dataset.s === S.s));
  const sp = spans(S.s, S.r), tot = sp.reduce((a, x) => a + x[1] - x[0], 0), t = `${NAME[S.r]}, ${S.s === 'jun' ? 'June' : 'December'}: ` + (sp.length ? `direct sun from ${list(sp.map(x => `${time(x[0])} to ${time(x[1])}`))}. About ${Math.round(tot * 2) / 2} hours.` : 'no direct sun, soft light all day.'); if (ans.textContent !== t) ans.textContent = t;
  for (const s of ['jun', 'dec']) { marks[s].c.forEach((c, i) => c.classList.toggle('on', lit(s, S.r, 6 + (i + .5) / 4) >= MIN)); marks[s].m.style.left = `calc(${(S.h - 6) / 13 * 100}% - 1.5px)`; }
  head();
};
const drawSun = () => { const a = planFrames(S.s); fP.draw(a, clamp((S.h - 6) * 2, 0, 26), true); };
hr.addEventListener('input', () => { S.h = +hr.value; paintSun(); }); $$('button', $('#sea')).forEach(b => b.addEventListener('click', () => { S.s = b.dataset.s; fP.at = -1; paintSun(); }));

/* ---------- today against finished ---------- */
const cmp = $('#cmp'), cut = $('#cut'); cut.addEventListener('input', () => cmp.style.setProperty('--x', cut.value + '%'));

/* ---------- homes, visit ---------- */
const HOMES = [['Home 1', '3 beds', '2,130 sq ft, by the pool', '$2,480,000', 'Available'], ['Home 2', '3 beds', '2,130 sq ft, under the oaks', '$2,390,000', 'Reserved'], ['Home 3', '3 beds', '2,130 sq ft, hill side', '$2,560,000', 'Available'], ['Home 4', '3 beds', '2,130 sq ft, garden end', '$2,350,000', 'Available'], ['Home 5', '3 beds', '2,130 sq ft, orchard side', '$2,420,000', 'Sold'], ['Home 6', '3 beds', '2,130 sq ft, west view', '$2,640,000', 'Available']];
let home = 0, at = 2; const VH = [[7.6, 'Kitchen sun'], [12, 'Light at its highest'], [16.4, 'Sun in the bedroom'], [18.4, 'Lamps on']];
HOMES.forEach((h, i) => { const b = make('button'); b.type = 'button'; b.append(make('b', '', h[0]), make('span', '', h[1]), make('span', '', h[2]), make('span', '', h[3]), make('i', '', h[4])); if (h[4] !== 'Available') b.disabled = true; else b.addEventListener('click', () => { home = i; paintVisit(); go($('#visit')); }); $('#list').append(b); });
VH.forEach((v, i) => { const b = make('button'); b.type = 'button'; b.append(make('b', '', time(v[0])), make('span', '', v[1])); b.addEventListener('click', () => { at = i; paintVisit(); }); $('#hrs').append(b); });
const paintVisit = () => { const el = elev(VH[at][0], -12), v = $('#visit'); v.style.setProperty('--vs', sky(el)); v.style.setProperty('--vi', ink(el)); $$('button', $('#hrs')).forEach((b, i) => b.setAttribute('aria-pressed', i === at)); $$('#list button').forEach((b, i) => { if (!b.disabled) b.setAttribute('aria-pressed', i === home); }); $('#vS').textContent = `${HOMES[home][0]}, ${HOMES[home][3]}. We walk the plot with you at ${time(VH[at][0])}, when the light is right.`; $('#done').textContent = ''; head(); };
$('#book').addEventListener('click', () => { $('#done').textContent = `${HOMES[home][0]} at ${time(VH[at][0])}. On a live site this reaches your sales team. This is a concept, so nothing was sent.`; });

/* ---------- run ---------- */
let lenis = null; if (!still && window.Lenis) { lenis = new Lenis({ lerp: .11 }); window.__lenis = lenis; }
const head = () => { const y = 40, s = [...$$('main > section'), $('.foot')].find(e => { const r = e.getBoundingClientRect(); return r.top <= y && r.bottom > y; }); if (!s) return; const film = s === day; root.classList.toggle('solid', !film || (p > .2 && p < .8)); root.style.setProperty('--ink', film ? ink(elev(clock(p), -12)) : '#22261f'); };
const near = el => { const r = el.getBoundingClientRect(); return r.bottom > -300 && r.top < innerHeight + 700; }, prog = el => { const r = el.getBoundingClientRect(), l = r.height - innerHeight; return l > 0 ? clamp(-r.top / l) : 0; };
const go = el => { const y = el.getBoundingClientRect().top + scrollY; lenis ? lenis.scrollTo(y, { duration: 1.5 }) : scrollTo(0, y); };
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); go(t); if (a.className === 'skip') { t.tabIndex = -1; t.focus({ preventScroll: true }); } }));
addEventListener('scroll', head, { passive: true });
const frame = t => { if (lenis) lenis.raf(t); if (near(day)) { const to = still ? .02 : prog(day), np = Math.abs(to - p) < .0004 ? to : lerp(p, to, still ? 1 : .2); if (np !== p || fD.at < 0) { p = np; drawDay(); head(); } } if (near(sunE)) drawSun(); requestAnimationFrame(frame); };
const all = () => { fD.size(); fP.size(); place(); drawDay(); }; let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(all, 120); });
all(); paintSun(); paintVisit(); head(); requestAnimationFrame(frame); document.fonts && document.fonts.ready.then(all);
if (!still && window.gsap && window.ScrollTrigger) gsap.matchMedia().add('(min-width:901px)', () => { gsap.fromTo('#cmp', { '--x': '96%' }, { '--x': '46%', duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: '#cmp', start: 'top 60%' } }); gsap.from('.list button', { y: 40, opacity: 0, duration: .8, stagger: .06, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: '#list', start: 'top 82%' } }); });
})();
