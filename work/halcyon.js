/* Halcyon Health: one figure, 94 slices, drawn live in a single WebGL call. Body shape: MakeHuman base data (CC0), adult types averaged. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, tallQ = matchMedia('(max-width:900px), (max-aspect-ratio:1/1)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, io = t => t * t * (3 - 2 * t);
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

/* ---------- places on the body: [x, y, z], turn, height in view ---------- */
const Z = {
 Head: { at: [0, 92, 3], yaw: .5, see: 46, who: 'A headache doctor, 50 minutes, $240.', what: 'With an eye and neck check in the same room.', feel: ['It presses, like a tight hat', 'It throbs on one side', 'It comes with blurry eyes'] },
 Throat: { at: [0, 84.5, 1], yaw: .45, see: 46, who: 'An ear, nose and throat doctor, 40 minutes, $220.', what: 'With a quick look by camera, while you watch the screen.', feel: ['It hurts to swallow', 'My voice keeps going', 'Something feels stuck'] },
 Shoulder: { at: [12, 78, 0], yaw: -.35, see: 56, who: 'A shoulder specialist, 50 minutes, $260.', what: 'With an ultrasound scan on the spot if it helps.', feel: ['I can\u2019t reach a high shelf', 'It wakes me at night', 'It started at the gym'] },
 Chest: { at: [2, 73, 3], yaw: -.4, see: 60, who: 'A heart doctor, 50 minutes, $290.', what: 'With a heart trace recorded while you talk.', feel: ['It skips or jumps', 'I am out of breath on stairs', 'It runs in my family'] },
 Stomach: { at: [0, 60, 3], yaw: .4, see: 60, who: 'A stomach and gut doctor, 50 minutes, $250.', what: 'With blood tests taken before you leave.', feel: ['It burns after meals', 'It swells by evening', 'It cramps without warning'] },
 Back: { at: [0, 60, -3], yaw: 2.62, see: 64, who: 'A back and spine doctor, 50 minutes, $260.', what: 'With a physiotherapist in the room from the start.', feel: ['It locks when I bend', 'It runs down one leg', 'It aches at my desk'] },
 Hand: { at: [19, 50, 6], yaw: -.3, see: 60, who: 'A hand specialist, 40 minutes, $230.', what: 'With an X-ray one floor up if you need it.', feel: ['My fingers go numb', 'It is stiff in the morning', 'I drop things'] },
 Knee: { at: [9.3, 28, 1], yaw: -.45, see: 60, who: 'A knee specialist, 50 minutes, $260.', what: 'With a scan the same day, and you see the pictures.', feel: ['It clicks on the stairs', 'It swells after a run', 'It gives way'] } };
const NAMES = Object.keys(Z); let pick = 'Knee', feelN = 0, slotN = 1;

/* ---------- figure ---------- */
const cv = $('#gl'), stage = $('#stage'); let gl = null, count = 0, U = {}, W = 0, H = 0, D = 1;
const VS = `#version 300 es
precision highp float;layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec4 q;
uniform mat4 vp;uniform float t,br,zg,pt,pg,born,pitch;uniform vec3 za;uniform vec2 zd;uniform float shadow;out vec3 vn,vw,vb;out float vd,vo,vs,vcap;
float sh(float u){return u/sqrt(1.+u*u);}
void main(){float y=q.x;vec3 w=vec3(p.x,p.y-y,p.z);vb=p;vcap=abs(n.y);vd=q.y;
float g=exp(-pow((y-74.)/10.,2.));w.xz=mix(w.xz,(w.xz-vec2(q.z,q.w))*(1.+.055*br*g)+vec2(q.z,q.w)*(1.+.02*br*g),1.);
float u=y-za.y,lo=y;float open=1.;float G=zg*11.,zw=5.5;lo+=G*sh(u/zw);open+=G/zw*pow(1.+u*u/zw/zw,-1.5);
float v=y-pt;lo+=pg*2.6*sh(v/4.);open+=pg*.65*pow(1.+v*v/16.,-1.5);w.xz+=(p.xz-q.zw)*pg*.10*exp(-v*v/26.);
lo+=br*.5*smoothstep(62.,80.,y);
float near=1.-smoothstep(5.,9.,abs(q.z-za.x)),dr=near*zg;float k=smoothstep(pitch*2.6,0.,abs(u));w.xz+=zd*dr*k*13.;vs=dr*(1.-smoothstep(pitch*.5,pitch*.6,abs(u)));
w.x+=sin(y*.09+t*.7)*.28;float r=fract(sin(y*12.9)*4375.5),a=clamp(born*1.9-r*.9,0.,1.);a=1.-pow(1.-a,4.);w.x+=(1.-a)*(r>.5?1.:-1.)*(70.+60.*r);
vec3 o=vec3(w.x,lo+w.y,w.z);vo=open;vn=n;vw=o;if(shadow>.5)o=vec3(o.x*1.03+lo*.10,.02,o.z*1.05-lo*.05);gl_Position=vp*vec4(o,1.);}`;
const FS = `#version 300 es
precision highp float;in vec3 vn,vw,vb;in float vd,vo,vs,vcap;uniform vec3 eye,za;uniform float t,zg;uniform vec2 yaw;uniform float shadow;out vec4 c;
void main(){vec3 n=normalize(vn),e=normalize(eye-vw);vec3 L=normalize(vec3(-.55*yaw.x-.62*yaw.y,.62,.62*yaw.x-.55*yaw.y));
float k=max(dot(n,L),0.),f=pow(1.-max(dot(n,e),0.),3.),up=n.y*.5+.5;
vec3 iv=vec3(1.,.955,.89),sd=vec3(.80,.56,.47),blue=vec3(.043,.255,.84);
vec3 col=iv*(mix(sd,vec3(1.),smoothstep(-.05,.75,k))*.80+.22*up);col+=f*vec3(1.,.62,.32)*.28;
float cap=smoothstep(.93,.99,vcap);float op=clamp((vo-1.)*.9,0.,1.);vec3 cc=mix(blue*.34,blue*(.78+.5*k),op);
float ln=vd*7.-t*.25*vs;float w=fwidth(ln)*1.2;float ring=1.-smoothstep(.07,.07+w,abs(fract(ln)-.5));cc=mix(cc,mix(cc,vec3(.62,.78,1.),.75),ring*op*(.35+.65*vs));cc=mix(cc,iv,smoothstep(.90,.93,vd)*.92);
col=mix(col,cc,cap);float ds=length((vb-za)*vec3(1.,1.3,1.));float ache=exp(-ds*ds/34.)*zg;float pu=.72+.28*sin(t*3.2);col=mix(col,vec3(1.,.27,.10)*(.85+.3*k),ache*pu*(cap>.5?.95:.55));
c=vec4(col,1.);}`;
const build = d => {
 const P = [], I = [], pitch = 100 / d.n, h = pitch * .70, bev = .17, prof = [[bev * 2.6, .5, 1, 0], [bev * 1.1, .5, .8, 1], [.05, .5 - bev * .55, .5, 1], [0, .5 - bev * 1.5, 0, 1], [0, -.5 + bev * 1.5, 0, 1], [.05, -.5 + bev * .55, -.5, 1], [bev * 1.1, -.5, -.8, 1], [bev * 2.6, -.5, -1, 0]];
 d.s.forEach((ls, i) => { const y = (i + .5) * pitch; ls.forEach(l => { const n = l.length / 2, X = [], cx = l.reduce((s, v, k) => s + (k % 2 ? 0 : v), 0) / n / 50, cz = l.reduce((s, v, k) => s + (k % 2 ? v : 0), 0) / n / 50; for (let k = 0; k < n; k++) { const a = (k + n - 1) % n, b = (k + 1) % n, tx = l[b * 2] - l[a * 2], tz = l[b * 2 + 1] - l[a * 2 + 1], m = Math.hypot(tx, tz) || 1; X.push([l[k * 2] / 50, l[k * 2 + 1] / 50, tz / m, -tx / m]); }
  const o = P.length / 10, R = prof.length; for (const [ins, yy, ny, nr] of prof) { const m = Math.hypot(ny, nr); for (const [x, z, nx, nz] of X) P.push(x - nx * ins, y + yy * h, z - nz * ins, nx * nr / m, ny / m, nz * nr / m, y, .93, cx, cz); }
  for (let r = 0; r < R - 1; r++) for (let k = 0; k < n; k++) { const a = o + r * n + k, b = o + r * n + (k + 1) % n; I.push(a, b, a + n, b, b + n, a + n); }
  for (const [r, s] of [[0, 1], [R - 1, -1]]) { const c0 = P.length / 10; P.push(cx, y + s * h / 2, cz, 0, s, 0, y, 0, cx, cz); const e0 = P.length / 10; for (let k = 0; k < n; k++) { const q = (o + r * n + k) * 10; P.push(P[q], P[q + 1], P[q + 2], 0, s, 0, y, .93, cx, cz); } for (let k = 0; k < n; k++) I.push(c0, e0 + k, e0 + (k + 1) % n); } }); });
 return [new Float32Array(P), new Uint32Array(I), pitch]; };
let prog, pitch = 1;
const init = d => { gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return false; const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; }; prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog); const [v, i, pi] = build(d); pitch = pi; count = i.length; gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, i, gl.STATIC_DRAW); [[0, 3, 0], [1, 3, 12], [2, 4, 24]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 40, o); }); for (const n of ['vp', 't', 'br', 'zg', 'pt', 'pg', 'born', 'pitch', 'za', 'zd', 'eye', 'yaw', 'shadow']) U[n] = gl.getUniformLocation(prog, n); gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); return true; };

/* ---------- camera ---------- */
const FOV = 24 * Math.PI / 180, DIST = v => v / 2 / Math.tan(FOV / 2);
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
const cam = v => { const d = DIST(v.see), cy = Math.cos(v.yaw), sy = Math.sin(v.yaw), cp = Math.cos(v.tilt), sp = Math.sin(v.tilt), f = 1 / Math.tan(FOV / 2), A = W / H, n = d * .2, fr = d * 3, pr = new Float32Array([f / A, 0, 0, 0, 0, f, 0, 0, -v.sx, -v.sy, -(fr + n) / (fr - n), -1, 0, 0, -2 * fr * n / (fr - n), 0]); const rx = cy, rz = -sy, ux = -sy * sp, uy = cp, uz = -cy * sp, bx = sy * cp, by = sp, bz = cy * cp, ex = bx * d + v.tx, ey = v.ty + by * d, ez = bz * d; const vw = new Float32Array([rx, ux, bx, 0, 0, uy, by, 0, rz, uz, bz, 0, -(rx * ex + rz * ez), -(ux * ex + uy * ey + uz * ez), -(bx * ex + by * ey + bz * ez), 1]); return { m: mul(pr, vw), eye: [ex, ey, ez] }; };
const proj = (m, [x, y, z]) => { const w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w * .5 + .5, .5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w * .5]; };
/* one view for each block of words; sx, sy move the figure on the screen (-1..1) */
const views = () => { const T = tallQ.matches, z = Z[pick]; return T
 ? [{ ty: 63, see: 96, yaw: .3, tilt: .2, sx: 0, sy: -.33, zg: 0, za: Z.Head.at }, { ty: 91, see: 62, yaw: .6, tilt: .3, sx: 0, sy: .3, zg: 1, za: Z.Head.at }, { ty: 73, see: 78, yaw: -.45, tilt: .3, sx: 0, sy: .3, zg: 1, za: Z.Chest.at }, { ty: 28, tx: 5, see: 66, yaw: -.6, tilt: .3, sx: 0, sy: .3, zg: 1, za: Z.Knee.at }, { ty: lerp(z.at[1], 50, .3), tx: z.at[0] * .4, see: 140, yaw: z.yaw, tilt: .24, sx: 0, sy: .2, zg: 1, za: z.at }]
 : [{ ty: 66, see: 82, yaw: .3, tilt: .2, sx: 0, sy: -.03, zg: 0, za: Z.Head.at }, { ty: 91, see: 44, yaw: .55, tilt: .3, sx: -.46, sy: 0, zg: 1, za: Z.Head.at }, { ty: 73, see: 58, yaw: -.45, tilt: .3, sx: .46, sy: 0, zg: 1, za: Z.Chest.at }, { ty: 28, tx: 5, see: 50, yaw: -.6, tilt: .3, sx: -.36, sy: 0, zg: 1, za: Z.Knee.at }, { ty: lerp(z.at[1], 50, .45), tx: z.at[0] * .3, see: z.see * 1.36, yaw: z.yaw, tilt: .22, sx: -.54, sy: 0, zg: 1, za: z.at }]; };
const blocks = $$('[data-view]'), cur = { ty: 66, tx: 0, see: 82, yaw: .22, tilt: .05, sx: 0, sy: 0, zg: 0 }, za = [...Z.Head.at]; let zgNow = 0, born = still ? 1 : 0, pg = 0, pgT = 0, pt = 60, M = null, drag = 0, dragV = 0;
const where = () => { const m = innerHeight / 2, c = blocks.map(b => { const r = b.getBoundingClientRect(); return b.id === 'tool' ? r.top + innerHeight / 2 : r.top + r.height / 2; }); if (c[0] >= m) return 0; for (let i = 1; i < c.length; i++) if (c[i] >= m) return i - 1 + (m - c[i - 1]) / (c[i] - c[i - 1]); return c.length - 1; };
const target = () => { const v = views(), p = still ? Math.round(where()) : where(), i = Math.min(v.length - 2, Math.floor(p)), f = clamp((p - i - .22) / .56), e = io(f), a = v[i], b = v[i + 1], o = {}; for (const k of ['ty', 'tx', 'see', 'yaw', 'tilt', 'sx', 'sy']) o[k] = lerp(a[k] || 0, b[k] || 0, e); const same = a.za === b.za; o.zg = same ? lerp(a.zg, b.zg, e) : f < .5 ? a.zg * (1 - io(clamp(f * 2.4))) : b.zg * io(clamp((f - .58) * 2.4)); o.za = f < .5 ? a.za : b.za; o.p = p; return o; };
let swap = 1; const setPick = n => { if (n === pick) return; pick = n; swap = 0; };
const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.6e6 / (r.width * r.height))); W = cv.width = Math.round(r.width * d); H = cv.height = Math.round(r.height * d); D = d; };
const paint = (now, dt) => {
 const t = still ? 1.2 : now / 1000, o = target(), k = still ? 1 : 1 - Math.pow(.88, dt); for (const n of ['ty', 'tx', 'see', 'tilt', 'sx', 'sy', 'yaw']) cur[n] = lerp(cur[n], o[n], k);
 if (za[0] !== o.za[0] || za[1] !== o.za[1] || za[2] !== o.za[2]) { zgNow = lerp(zgNow, 0, still ? 1 : 1 - Math.pow(.72, dt)); if (zgNow < .03) { za[0] = o.za[0]; za[1] = o.za[1]; za[2] = o.za[2]; } } if (za[1] === o.za[1] && za[0] === o.za[0]) zgNow = lerp(zgNow, o.zg, still ? 1 : 1 - Math.pow(.9, dt));
 born = Math.min(1, born + dt / 110); pg = lerp(pg, pgT, 1 - Math.pow(.9, dt)); drag += dragV * dt; dragV *= Math.pow(.92, dt); if (!hand) drag = lerp(drag, 0, 1 - Math.pow(.985, dt));
 const yaw = cur.yaw + drag + (still ? 0 : Math.sin(t * .35) * .10), v = { ...cur, yaw }, c = cam(v); M = c.m; const front = Math.abs(za[2]) > 0 && za[2] < 0 ? Math.PI : 0;
 gl.viewport(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(U.vp, false, c.m); gl.uniform3fv(U.eye, c.eye); gl.uniform1f(U.t, t); gl.uniform1f(U.br, still ? 0 : Math.sin(t * 1.15)); gl.uniform1f(U.zg, zgNow); gl.uniform1f(U.pt, pt); gl.uniform1f(U.pg, pg); gl.uniform1f(U.born, born); gl.uniform1f(U.pitch, pitch); gl.uniform3fv(U.za, za); const da = yaw * .7 + front * .3; gl.uniform2f(U.zd, Math.sin(da), Math.cos(da)); gl.uniform2f(U.yaw, Math.cos(yaw), Math.sin(yaw)); gl.uniform1f(U.shadow, 0); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0);
};

/* ---------- pointing ---------- */
let hand = null; const bodyY = e => { if (!M) return null; const r = cv.getBoundingClientRect(), y = (e.clientY - r.top) / r.height, x = (e.clientX - r.left) / r.width; let b = null, bd = 9; for (let k = 2; k < 100; k += 2) { const q = proj(M, [0, k, 0]), d = Math.abs(q[1] - y); if (d < bd) { bd = d; b = [k, q[0]]; } } return b && Math.abs(b[1] - x) * r.width < r.height * .3 && bd < .05 ? b[0] : null; };
addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' && !hand) return; if (hand) { const dx = e.clientX - hand.x; hand.far += Math.abs(dx); hand.x = e.clientX; drag -= dx * .008; dragV = -dx * .003; } const y = e.target.closest && e.target.closest('.ask, .top') ? null : bodyY(e); pgT = y == null ? 0 : 1; if (y != null) pt = lerp(pt, y, pg < .1 ? 1 : .35); }, { passive: true });
const zoneEl = $('#zone'); zoneEl.addEventListener('pointerdown', e => { hand = { x: e.clientX, far: 0 }; }); addEventListener('pointerup', e => { if (!hand) return; const f = hand.far; hand = null; if (f < 9 && M && e.target === zoneEl) { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let b = null, bd = 1e9; const back = Math.cos(cur.yaw + drag) < 0; for (const n of NAMES) { if ((n === 'Back') !== back && (n === 'Back' || n === 'Stomach' || n === 'Chest')) continue; const [ax, ay, az] = Z[n].at, u = (ay - za[1]) / 5.5, q = proj(M, [ax, ay + zgNow * 11 * u / Math.sqrt(1 + u * u), az]), d = Math.hypot(q[0] * r.width - x, q[1] * r.height - y); if (d < bd) { bd = d; b = n; } } if (b) choose(b); } }); addEventListener('pointercancel', () => { hand = null; });

/* ---------- the visit ---------- */
const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']; const slots = () => { const o = []; const d = new Date(); for (let i = 1; o.length < 3; i++) { const e = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i); if (e.getDay()) o.push([i === 1 ? 'Tomorrow' : DAY[e.getDay()], ['8:40', '12:10', '17:30'][o.length]]); } return o; }, SL = slots();
const chips = NAMES.map(n => { const b = make('button', 'chip', n); b.type = 'button'; b.addEventListener('click', () => choose(n)); $('#zones').append(b); return b; });
const slotB = SL.map((s, i) => { const b = make('button', 'chip', s.join(' ')); b.type = 'button'; b.addEventListener('click', () => { slotN = i; tell(); }); $('#slots').append(b); return b; });
const tell = () => { chips.forEach((b, i) => b.setAttribute('aria-pressed', NAMES[i] === pick)); slotB.forEach((b, i) => b.setAttribute('aria-pressed', i === slotN)); const s = SL[slotN]; $('#sum').textContent = `${pick}, ${s[0] === 'Tomorrow' ? 'tomorrow' : s[0]} at ${s[1]}.`; };
const choose = n => { setPick(n); feelN = 0; const z = Z[n], f = $('#feel'); f.replaceChildren(...z.feel.map((w, i) => { const b = make('button', '', w); b.type = 'button'; b.setAttribute('aria-pressed', i === 0); b.addEventListener('click', () => { feelN = i; $$('button', f).forEach((x, k) => x.setAttribute('aria-pressed', k === i)); }); return b; })); $('#who').textContent = z.who; $('#what').textContent = z.what; tell(); if (window.gsap && !still && choose.ran) gsap.from([...f.children, '#who', '#what'], { x: 26, opacity: 0, duration: .5, stagger: .045, ease: 'expo.out', clearProps: 'all' }); choose.ran = true; };
choose(pick);

/* ---------- one breath ---------- */
const puff = $('#puff'), bars = Array.from({ length: 11 }, (_, i) => { const b = make('i'), u = (i - 5) / 5.5, w = Math.sqrt(1 - u * u) * 100; b.style.width = w + '%'; b.style.marginLeft = -w / 2 + '%'; puff.append(b); return b; }); let hold = 0, held = 0, out = 0, booked = false;
const shape = (a, blow) => bars.forEach((b, i) => { const u = i - 5, g = 1 + a * .3; b.style.transform = `translate(${blow * (i % 2 ? 1 : -1) * 120}vw, ${u * (112 + a * 48) * (1 + blow * .3)}%) scale(${g})`; }); shape(0, 0);
const word = s => { const e = $('#puffT'); if (e.textContent !== s) e.textContent = s; }, say = s => { $('#done').textContent = s; };
const press = () => { if (booked) { booked = false; out = 0; say('Hold the shape while you breathe in. Let go to breathe out.'); } hold = 1; }, free = () => { if (!hold) return; hold = 0; if (held > .8) { booked = true; out = .001; say(`Booked. ${$('#sum').textContent} This is a sample, so nothing was sent.`); } else say('A little longer. Hold until it is full, then let go.'); };
puff.addEventListener('pointerdown', e => { puff.setPointerCapture(e.pointerId); press(); }); puff.addEventListener('pointerup', free); puff.addEventListener('pointercancel', () => { hold = 0; }); puff.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(); } }); puff.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); free(); } }); puff.addEventListener('contextmenu', e => e.preventDefault());
puff.addEventListener('click', e => { if (e.detail === 0 && !hold && !booked) { held = 1; hold = 1; free(); } });
const breath = (now, dt) => { if (hold) held = Math.min(1, held + dt / 170); else held = Math.max(0, held - dt / (booked ? 60 : 40)); if (booked && out < 1) out = Math.min(1, out + dt / 95); const b = booked ? (out < .5 ? Math.pow(out * 2, 3) : Math.pow(1 - (out - .5) * 2, 3)) : 0; shape(io(held) + (hold || booked || still ? 0 : .05 + .05 * Math.sin(now / 900)), still ? 0 : b); word(hold ? held > .97 ? 'Let go' : 'Breathe in' : booked ? out < .5 ? '' : 'Booked' : 'Hold'); };

/* ---------- running ---------- */
const lenis = window.Lenis && !still ? new Lenis({ lerp: .11 }) : null; window.__lenis = lenis; if (lenis && window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); const y = t.getBoundingClientRect().top + scrollY; lenis ? lenis.scrollTo(y, { duration: 1.8 }) : scrollTo(0, y); if (a.className === 'skip') { t.tabIndex = -1; t.focus({ preventScroll: true }); } }));
const head = () => { const m = $('#tool').getBoundingClientRect().top; root.classList.toggle('here', m < innerHeight * .6); root.classList.toggle('past', m < innerHeight * .6 || (tallQ.matches && blocks[0].getBoundingClientRect().bottom < innerHeight * .5)); };
addEventListener('scroll', head, { passive: true }); let ready = false, last = 0; const seen = e => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
const frame = now => { if (lenis) lenis.raf(now); const dt = Math.min(3, (now - last) / 16.7 || 1); last = now; if (ready && seen(stage)) paint(now, dt); if (seen(puff)) breath(now, dt); requestAnimationFrame(frame); };
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (ready) size(); head(); }, 140); }); head(); requestAnimationFrame(frame);
fetch('halcyon/body.json').then(r => r.json()).then(d => { if (init(d)) { size(); ready = true; Object.assign(cur, target()); } }).catch(() => {});
if (window.gsap && window.ScrollTrigger && !still) { gsap.registerPlugin(ScrollTrigger); if (window.MotionPathPlugin) gsap.registerPlugin(MotionPathPlugin); const mm = gsap.matchMedia();
 mm.add('(min-width:901px) and (min-aspect-ratio:1/1)', () => { $$('.slabs li').forEach((l, i) => gsap.from(l, { x: i % 2 ? '70vw' : '-70vw', ease: 'power3.out', scrollTrigger: { trigger: '.slabs', start: `top ${88 - i * 9}%`, end: `top ${46 - i * 9}%`, scrub: 1 } })); });
 mm.add('(max-width:900px), (max-aspect-ratio:1/1)', () => { $$('.slabs li').forEach((l, i) => gsap.from(l, { x: i % 2 ? '60vw' : '-60vw', ease: 'power3.out', scrollTrigger: { trigger: l, start: 'top 100%', end: 'top 70%', scrub: 1 } })); }); }
})();
