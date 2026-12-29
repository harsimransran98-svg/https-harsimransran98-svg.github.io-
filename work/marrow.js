/* Marrow Studio: one arm, turned by the scroll. The skin is worked out on the graphics chip;
   the ink spreads by plain diffusion (a blur that grows with the square root of the years), and the tool measures what is left of each letter. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, tallQ = matchMedia('(max-width:900px), (max-aspect-ratio:1/1)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, io = t => t * t * (3 - 2 * t), seg = (p, a, b) => clamp((p - a) / (b - a));
const NOW = new Date().getFullYear(), ARM = 45, STEP = 2.3, SPAN = 1.05;            /* half the arm in mm, turn between tattoos, reach of one tattoo (radians) */
const spread = y => .1 * Math.sqrt(Math.max(0, y));                                  /* how far ink has crept, in mm */
const fade = y => 1 - .24 * clamp(y / 50);

/* ---------- shaders ---------- */
const SV = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;
const H = `#version 300 es
precision highp float;precision highp sampler2D;
`;
/* the skin, baked once into two tiles that repeat */
const BAKE = `${H}layout(location=0) out vec4 a;layout(location=1) out vec4 b;
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec3 vo(vec2 p,vec2 n,float s){p*=n;vec2 i=floor(p),f=p-i;float d=9.,e=9.,k=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,n),o=h2(c+s);vec2 r=g+.12+.76*o-f;float l=dot(r,r);if(l<d){e=d;d=l;k=o.x;}else if(l<e)e=l;}return vec3(sqrt(d),sqrt(e),k);}
float vn(vec2 p,float n,float s){p*=n;vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h2(mod(i,n)+s).x,h2(mod(i+vec2(1,0),n)+s).x,f.x),mix(h2(mod(i+vec2(0,1),n)+s).x,h2(mod(i+1.,n)+s).x,f.x),f.y);}
float fb(vec2 p,float n,float s){return vn(p,n,s)*.5+vn(p,n*2.,s+7.)*.25+vn(p,n*4.,s+13.)*.125+vn(p,n*8.,s+19.)*.0625;}
vec2 wp(vec2 p){return p+.007*vec2(fb(p,8.,3.)-.45,fb(p,8.,31.)-.45);}
float micro(vec2 p){p=wp(p);vec3 v=vo(p,vec2(78.,96.),1.),w=vo(p,vec2(190.,170.),5.);float f=smoothstep(0.,.34,v.y-v.x),g=smoothstep(0.,.4,w.y-w.x);return f*.62+g*.22+(1.-v.x)*.16*f-.8*smoothstep(.2,.05,v.x)*step(.86,v.z);}
float wr(vec2 p){p=wp(wp(p));vec3 v=vo(p+vec2(0.,.03*fb(p,5.,9.)),vec2(46.,17.),21.),w=vo(p,vec2(70.,34.),27.);return smoothstep(0.,.3,v.y-v.x)*.7+smoothstep(0.,.3,w.y-w.x)*.4;}
void main(){vec2 p=gl_FragCoord.xy/1024.,e=vec2(1./1024.,0.);float m=micro(p),w=wr(p);
vec2 nm=vec2(micro(p+e)-micro(p-e),micro(p+e.yx)-micro(p-e.yx)),nw=vec2(wr(p+e)-wr(p-e),wr(p+e.yx)-wr(p-e.yx));
a=vec4(nm*.9+.5,nw*.9+.5);vec3 s=vo(p,vec2(23.,23.),41.);float fr=smoothstep(.2+.16*fract(s.z*17.),.03,s.x+.12*(vn(p,120.,3.)-.5))*step(.5,s.z);b=vec4(clamp(m,0.,1.),fb(p,5.,51.)*1.05,fr,fb(p,22.,61.)*1.05);}`;
const BLUR = `${H}uniform sampler2D T;uniform vec2 d;uniform float s;out vec4 o;void main(){vec2 z=vec2(textureSize(T,0)),u=gl_FragCoord.xy/z;float a=0.,w=0.;float st=max(1.,s*3./14.);for(int i=-14;i<=14;i++){float x=float(i)*st,g=exp(-.5*x*x/max(s*s,.02));a+=g*texture(T,u+d*x/z).r;w+=g;}o=vec4(a/w,0.,0.,1.);}`;
const SHOW = `${H}uniform vec2 res;uniform float cy,R,cam,dpr,age,oil;uniform vec2 lamp;uniform vec3 tone,bg;uniform sampler2D N,M,Ia,Ib,Oa,Ob,Ra,Rb;uniform vec4 pa,pb;uniform vec2 ia,ib;out vec4 o;
/* pa = angle, how much is inked, how fresh, strength */
vec3 ink(sampler2D I,sampler2D O,sampler2D W,vec4 q,float th,float x,float n){float v=(th-q.x)/${SPAN.toFixed(3)};if(abs(v)>.995)return vec3(0.);vec2 u=vec2(x,v*.5+.5);float r=smoothstep(0.,.016,q.y*1.02-textureLod(O,u,0.).r);float k=texture(I,u).r;
return vec3(k*r*q.w*(.86+.28*n),texture(W,u).r*(1.-r),(textureLod(W,u,4.5).r+textureLod(W,u,6.).r)*r*q.z);}
void main(){vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);float X=p.x/res.x,s=X-.5;
float r=R*(1.+.07*cos((X-.16)*4.4)-.09*smoothstep(.45,1.1,X)),c=cy-R*.05*sin(X*3.+.5),dr=R*(-.308*sin((X-.16)*4.4)-.12*smoothstep(.45,.8,X))/res.x;
float d=(p.y-c)/r,e=1./r;vec3 back=bg*(1.-.10*smoothstep(1.,2.2,abs(d))+.03*(1.-X));float sh=exp(-max(0.,d-1.)*5.)*step(0.,d);back*=1.-.2*sh;
if(abs(d)>=1.+e){o=vec4(back,1.);return;}float D=clamp(d,-.9995,.9995),a=asin(D),th=a+cam;vec2 q=vec2(p.x,th*R)/dpr;
float nz=sqrt(1.-D*D);vec2 uv=q/540.;vec4 t2=texture(M,uv),big=texture(M,q.yx/2100.+.31),fk=texture(M,q/1330.+vec2(.2,.6));
vec4 n0=texture(N,uv)-.5,n1=texture(N,uv,2.2)-.5,n2=texture(N,uv,3.6)-.5;float wa=.25+1.5*age;
vec2 ms=n0.xy*.62+n0.zw*wa*.8,mg=n1.xy*.8+n1.zw*wa,mr=n2.xy*1.3+n2.zw*wa;
/* slow swell of muscle and tendon */
vec2 sw=vec2(sin(q.x*.006+q.y*.004)*.05+sin(q.x*.013-q.y*.009+1.)*.035,sin(q.y*.011+q.x*.003+2.)*.07+sin(q.y*.023-q.x*.005)*.04);
vec3 B=vec3(-dr*nz-dr*D*.0+sw.x,D,nz);B.y+=sw.y*nz;
vec3 Ns=normalize(B-vec3(ms.x,ms.y*nz,0.)),Ng=normalize(B-vec3(mg.x,mg.y*nz,0.)),Nr=normalize(B-vec3(mr.x,mr.y*nz,0.));
vec3 L=normalize(vec3(-.55+lamp.x,-.72+lamp.y,.62)),V=vec3(0.,0.,1.),F=normalize(vec3(.5,.75,.35));
vec3 w=vec3(.42,.17,.09),nl=vec3(dot(Nr,L),dot(Ng,L),dot(Ns,L)*.6+dot(Ng,L)*.4),df=max((nl+w)/(1.+w),0.);df=df*df*(1.7-.7*df);
/* colour */
float bl=big.g-.5,mo=t2.a-.5;vec3 al=tone*(1.+vec3(.10,.22,.26)*(-bl)+vec3(.05,.10,.10)*mo);float mel=dot(tone,vec3(.33));al*=mix(vec3(1.),vec3(.70,.55,.46),fk.b*(.25+.75*age)*smoothstep(.10,.42,mel)*.85);al*=.86+.17*t2.r;
vec3 k=(ink(Ia,Oa,Ra,pa,th,X,t2.a)+ink(Ib,Ob,Rb,pb,th,X,t2.a))*smoothstep(.995,.95,abs(D));
al=mix(al,al*vec3(1.04,.62,.60)+vec3(.05,0.,0.)*mel,clamp(k.z*.55,0.,.6));
al=mix(al,mix(al*.35,vec3(.13,.05,.62),.62),k.y*.72);
float ab=k.x*3.6;al*=exp(-ab*vec3(1.12,.93,.80));al+=vec3(.010,.016,.020)*min(1.,ab);
vec3 amb=mix(vec3(.40,.25,.27),vec3(.44,.38,.45),.5-.5*B.y)*(.55+.45*nz);
vec3 col=al*(df*vec3(1.42,1.30,1.17)*1.5+amb*.95+max(dot(Ng,F),0.)*vec3(.20,.17,.34)*.7);
vec3 h=normalize(L+V);float nh=max(dot(Ns,h),0.),nh2=max(dot(normalize(mix(Ns,Ng,.6)),h),0.),fr=.04+.5*pow(1.-max(dot(Ng,V),0.),4.);
float sp=pow(nh,30.)*.17+pow(nh2,9.)*.12;sp*=(.6+.6*t2.r)*(oil+k.z*.8)*(1.-.5*min(1.,ab));col+=sp*vec3(1.,.96,.92)*step(0.,dot(B,L)+.2)*.9;col+=fr*pow(1.-nz,2.)*bg*.30*(.4+.6*max(0.,-B.y+.4));
col*=1.-.35*smoothstep(.86,1.,abs(D))*step(0.,D);col=1.-exp(-col*1.32);col=pow(col,vec3(1./2.2));col=mix(col,back,smoothstep(1.-e,1.+e,abs(d)));
col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;o=vec4(col,1.);}`;

const cv = $('#gl'); let gl, P = {}, skinA, skinB, fbo, W = 0, Hh = 0, dpr = 1, Rpx = 0, tall = false, dirty = true, quality = 1;
const prog = fs => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, SV], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); } return { p, u }; };
const tex = (w, h, int, fmt, min, wrap, data = null) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, int, w, h, 0, fmt, gl.UNSIGNED_BYTE, data); par(min, wrap); return t; };
const par = (min, wrap) => { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); };
const init = () => { gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return false; P = { bake: prog(BAKE), blur: prog(BLUR), show: prog(SHOW) }; gl.bindVertexArray(gl.createVertexArray()); fbo = gl.createFramebuffer(); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
 skinA = tex(1024, 1024, gl.RGBA8, gl.RGBA, gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT); skinB = tex(1024, 1024, gl.RGBA8, gl.RGBA, gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT);
 gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, skinA, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, skinB, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.viewport(0, 0, 1024, 1024); gl.useProgram(P.bake.p); gl.drawArrays(gl.TRIANGLES, 0, 3);
 gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, null, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0]); const an = gl.getExtension('EXT_texture_filter_anisotropic'); for (const t of [skinA, skinB]) { gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); } gl.bindFramebuffer(gl.FRAMEBUFFER, null); return true; };

/* ---------- the pen: draws ink and, beside it, the order the needle goes in ---------- */
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: false }); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.lineCap = x.lineJoin = 'round'; return x; };
class Pen {
 constructor(w, h, total) { this.w = w; this.h = h; this.total = total; this.n = 0; this.tr = []; if (total) { this.a = mk(w, h); this.b = mk(w, h); } }
 step(l, x, y) { this.n += l; if (this.total) this.tr.push(this.n / this.total, x, y); }
 col() { const v = Math.round(clamp(this.n / this.total) * 250); return `rgb(${v},${v},${v})`; }
 line(p, w, ink = 1) { if (p.length < 2) return; for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i]; this.step(Math.hypot(x1 - x0, y1 - y0), x1, y1); if (!this.total) continue; const W = typeof w === 'function' ? w(i / (p.length - 1)) : w; for (const [c, s, t] of [[this.b, this.col(), W + 3], [this.a, null, W]]) { if (!s) c.globalAlpha = ink; c.strokeStyle = s || '#fff'; c.lineWidth = Math.max(.3, t); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.globalAlpha = 1; } } }
 area(p, v, ink = 1, quick) { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (v) this.step(l * (quick || .8), p[0][0], p[0][1]); if (!this.total) return; for (const [c, s] of v ? [[this.b, this.col()], [this.a, '#fff']] : [[this.a, '#000']]) { c.globalAlpha = c === this.a ? ink : 1; c.fillStyle = s; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); if (c === this.b) { c.strokeStyle = s; c.lineWidth = 3; c.stroke(); } c.globalAlpha = 1; } }
 dot(x, y, r, ink = 1) { this.step(r * 1.2, x, y); if (!this.total) return; for (const [c, s, R] of [[this.b, this.col(), r + 1.5], [this.a, '#fff', r]]) { c.globalAlpha = c === this.a ? ink : 1; c.fillStyle = s; c.beginPath(); c.arc(x, y, R, 0, 6.3); c.fill(); c.globalAlpha = 1; } }
 at(t) { const a = this.tr; let lo = 0, hi = a.length / 3 - 1; while (lo < hi) { const m = lo + hi >> 1; a[m * 3] < t ? lo = m + 1 : hi = m; } return [a[lo * 3 + 1], a[lo * 3 + 2]]; }
}
const draw = (w, h, f) => { const c = new Pen(w, h, 0); f(c); const p = new Pen(w, h, c.n); f(p); return p; };
const rnd = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296);
const bez = (a, b, c, d, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; return [0, 1].map(j => a[j] * k[0] + b[j] * k[1] + c[j] * k[2] + d[j] * k[3]); });

/* a snake in two loops. mm = pixels per millimetre; bold changes only the needle and how much is left out */
const snake = (P, cx, cy, len, mm, bold) => {
 const lw = (bold ? 1.05 : .2) * mm, N = 620, bw = len * .056, sp = [], loops = 3.25, r = len * .172;
 for (let i = 0; i <= N; i++) { const t = i / N, f = (t - .2) * loops * Math.PI * 2, k = Math.sqrt(Math.sin(Math.PI * clamp(t, .004, .985))); sp.push([cx + (t - .5) * len * .74 - Math.sin(f) * r * k * .95, cy + Math.cos(f) * r * k * 1.02 * (1 - .1 * t)]); }
 const nr = sp.map((p, i) => { const a = sp[Math.max(0, i - 1)], b = sp[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
 const s = [0]; for (let i = 1; i <= N; i++) s.push(s[i - 1] + Math.hypot(sp[i][0] - sp[i - 1][0], sp[i][1] - sp[i - 1][1]));
 const wd = i => { const t = i / N; return bw * Math.min(1, Math.pow(t * 2.6, .75) + .03) * (t > .93 ? lerp(1, .74, io(seg(t, .93, 1))) : 1); };
 const at = (i, q) => { i = clamp(i, 0, N); const j = Math.min(N - 1, Math.floor(i)), f = i - j, w = wd(i) * q; return [lerp(sp[j][0], sp[j + 1][0], f) + lerp(nr[j][0], nr[j + 1][0], f) * w, lerp(sp[j][1], sp[j + 1][1], f) + lerp(nr[j][1], nr[j + 1][1], f) * w]; };
 const pitch = (bold ? 6.2 : 2.1) * mm, fam = bold ? 1 : 3, K = 3;
 for (let i = 0; i < N; i += K) { const j = Math.min(N, i + K); P.area([at(i - 1, -1), at(j, -1), at(j, 1), at(i - 1, 1)], 0);
  if (i > 14 && i < N - 26) { for (const sg of [1, -1]) for (let m = -fam * 2; m <= fam * 2; m++) { const g = k => { let v = sg * ((s[k] / pitch) % 1) * 2 / fam + m / fam; return v; }; const a = g(i); let b = a + sg * (s[j] - s[i]) / pitch * 2 / fam; if (a < -.62 || a > .98 || b < -.62 || b > .98) continue; P.line([at(i, a), at(j, b)], lw * (bold ? .7 : 1)); }
   if (bold) { const c = Math.abs(((s[i] / pitch) % 1) - .5) * 2; if (c < .62) P.area([at(i - 1, -.34 * (1 - c)), at(j, -.34 * (1 - c)), at(j, .5 * (1 - c) + .1), at(i - 1, .5 * (1 - c) + .1)], 1, 1, .4); } }
  if (i % (bold ? 12 : 6) === 0 && i > 20) P.line([at(i, -.66), at(i + (bold ? 3 : 2), -1)], lw * (bold ? .7 : 1));
  P.line([at(i, -1), at(j, -1)], lw); P.line([at(i, 1), at(j, 1)], lw); if (i > 20) P.line([at(i, -.66), at(j, -.66)], lw * (bold ? .7 : 1)); }
 /* head */
 const h = sp[N], a = sp[N - 6], dx = h[0] - a[0], dy = h[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, z = bw * 1.45, hp = (x, y) => [h[0] + (ux * x - uy * y) * z, h[1] + (uy * x + ux * y) * z];
 const top = bez(hp(-.25, -.5), hp(.2, -1.05), hp(1.1, -.75), hp(1.85, -.12)), bot = bez(hp(1.85, -.12), hp(1.75, .45), hp(.5, .95), hp(-.25, .5)), all = top.concat(bot);
 P.area(all, 0); P.line(all, lw * 1.1); P.line(bez(hp(1.8, .08), hp(1.2, .3), hp(.7, .25), hp(.35, .42)), lw); P.line(bez(hp(1.3, -.5), hp(.9, -.35), hp(.5, -.4), hp(.1, -.62)), lw * .8);
 const ey = []; for (let i = 0; i <= 16; i++) ey.push(hp(.92 + Math.cos(i / 8 * Math.PI) * .17, -.17 + Math.sin(i / 8 * Math.PI) * .14)); bold ? P.area(ey, 1) : (P.line(ey, lw), P.line([hp(.92, -.3), hp(.92, -.04)], lw * 2)); P.dot(...hp(1.62, -.16), lw * .8);
 const tg = bez(hp(1.86, .02), hp(2.2, .12), hp(2.4, -.2), hp(2.65, -.02), 12); P.line(tg, lw); P.line(bez(hp(2.65, -.02), hp(2.8, .04), hp(2.9, -.12), hp(3.05, -.2), 8), lw); P.line(bez(hp(2.65, -.02), hp(2.8, .06), hp(2.9, .16), hp(3.05, .18), 8), lw);
};
const stip = (P, R, n, f, r) => { for (let i = 0; i < n; i++) { const q = f(R(), R()); if (q) P.dot(q[0], q[1], r * (.7 + .5 * R())); } };
/* a moth, one side drawn and the other mirrored */
const moth = (P, cx, cy, S, mm) => { const R = rnd(7), lw = .62 * mm, both = f => { for (const m of [-1, 1]) f((x, y) => [cx + x * S * m, cy + y * S]); };
 both(q => { const hw = bez(q(.05, .02), q(.5, -.05), q(.86, .3), q(.62, .56)).concat(bez(q(.62, .56), q(.5, .82), q(.16, .62), q(.05, .2))); P.area(hw, 0); P.line(hw, lw * 1.5);
  for (const [r, w] of [[.13, 1.5], [.085, 1]]) { const c = []; for (let i = 0; i <= 26; i++) c.push(q(.42 + Math.cos(i / 13 * Math.PI) * r, .36 + Math.sin(i / 13 * Math.PI) * r)); r < .1 ? P.area(c, 1) : P.line(c, lw * w); }
  for (let i = 0; i < 9; i++) { const t = i / 8, a = lerp(.1, 1.25, t); P.line([q(.42 + Math.cos(a) * .17, .36 + Math.sin(a) * .17), q(.42 + Math.cos(a) * .245, .36 + Math.sin(a) * .235)], lw * .8); }
  const fw = bez(q(.04, -.12), q(.34, -.62), q(.86, -.74), q(1.16, -.62)).concat(bez(q(1.16, -.62), q(1.2, -.3), q(1.02, .0), q(.86, .2))).concat(bez(q(.86, .2), q(.6, .02), q(.3, .06), q(.04, .06))); P.area(fw, 0); P.line(fw, lw * 1.6);
  for (let i = 0; i < 7; i++) { const t = i / 6, e = bez(q(1.16, -.62), q(1.2, -.3), q(1.02, 0), q(.86, .2), 6)[i], c = q(.34 + .1 * t, -.24 + .1 * t); P.line(bez(c, q(.6, lerp(-.5, -.02, t)), q(.8, lerp(-.52, .04, t)), e, 14), lw * .8); }
  for (const [d, w] of [[.06, 1.3], [.11, .8]]) P.line(bez(q(1.16 - d, -.6), q(1.2 - d * 1.1, -.3), q(1.02 - d, -.02), q(.86 - d * .7, .2 - d * .8)), lw * w);
  const c = []; for (let i = 0; i <= 26; i++) c.push(q(.66 + Math.cos(i / 13 * Math.PI) * .125, -.33 + Math.sin(i / 13 * Math.PI) * .125)); P.area(c, 0); P.line(c, lw * 1.5); P.area(c.map(z => [lerp(q(.66, -.33)[0], z[0], .56), lerp(q(.66, -.33)[1], z[1], .56)]), 1);
  stip(P, R, 210, (a, b) => { const t = a, u = b * b; return q(.06 + t * .5, lerp(-.12, -.52, Math.pow(t, .8)) * (1 - u * .8) + .03); }, lw * .52); stip(P, R, 120, (a, b) => q(.07 + a * .34, .06 + b * b * .34 + a * .05), lw * .5);
  P.line(bez(q(.03, -.33), q(.08, -.62), q(.24, -.74), q(.4, -.78)), lw); for (let i = 2; i < 15; i++) { const t = i / 16, u = 1 - t, x = 3 * u * u * t * .08 + 3 * u * t * t * .24 + t * t * t * .4 + .03 * u * u * u, y = -.33 * u * u * u - 3 * u * u * t * .62 - 3 * u * t * t * .74 - t * t * t * .78, k = .075 * Math.sin(t * 3); P.line([q(x, y), q(x - k * .5, y - k)], lw * .7); P.line([q(x, y), q(x + k, y + k * .2)], lw * .7); } });
 const e = (x, y, a, b) => Array.from({ length: 31 }, (_, i) => [cx + (x + Math.cos(i / 15 * Math.PI) * a) * S, cy + (y + Math.sin(i / 15 * Math.PI) * b) * S]); const ab = e(0, .32, .1, .38); P.area(ab, 0); P.line(ab, lw * 1.5); for (let i = 0; i < 7; i++) { const y = .1 + i * .085, w = .1 * Math.sqrt(Math.max(0, 1 - ((y - .32) / .38) ** 2)); P.line(bez([cx - w * S, cy + y * S], [cx - w * .4 * S, cy + (y + .04) * S], [cx + w * .4 * S, cy + (y + .04) * S], [cx + w * S, cy + y * S], 8), lw * 1.9); }
 const th = e(0, -.13, .125, .19); P.area(th, 0); P.area(th, 1); const hd = e(0, -.35, .07, .06); P.area(hd, 0); P.line(hd, lw * 1.5); };
/* a dagger lying along the arm */
const dagger = (P, cx, cy, S, mm) => { const R = rnd(3), lw = .66 * mm, q = (x, y) => [cx + x * S, cy + y * S]; const bl = [q(-.36, -.105), q(.86, -.075), q(1.32, 0), q(.86, .075), q(-.36, .105)]; const sub = p => p.flatMap((a, i) => i ? Array.from({ length: 14 }, (_, k) => [lerp(p[i - 1][0], a[0], (k + 1) / 14), lerp(p[i - 1][1], a[1], (k + 1) / 14)]) : [a]);
 P.line(sub(bl), lw * 1.6); P.line(sub([q(-.34, 0), q(1.3, 0)]), lw); P.area([q(-.34, .02), q(.8, .018), q(1.24, .004), q(.86, .066), q(-.34, .092)], 1); stip(P, R, 260, (a, b) => q(-.33 + a * a * .9, -.012 - b * .075), lw * .5);
 const g = [q(-.36, -.34), q(-.44, -.36), q(-.5, -.28), q(-.46, -.1), q(-.46, .1), q(-.5, .28), q(-.44, .36), q(-.36, .34), q(-.33, .1), q(-.33, -.1), q(-.36, -.34)]; P.area(g, 0); P.line(sub(g), lw * 1.6); const j = Array.from({ length: 25 }, (_, i) => q(-.405 + Math.cos(i / 12 * Math.PI) * .042, Math.sin(i / 12 * Math.PI) * .06)); P.area(j, 1);
 for (const m of [-1, 1]) P.line(bez(q(-.41, .12 * m), q(-.45, .2 * m), q(-.44, .27 * m), q(-.41, .31 * m), 8), lw);
 const gp = [q(-.5, -.075), q(-.95, -.095), q(-.95, .095), q(-.5, .075)]; P.line(sub([...gp, gp[0]]), lw * 1.5); for (let i = 0; i < 9; i++) { const x = -.53 - i * .049; P.area([q(x, -.082), q(x - .026, -.084), q(x - .058, .088), q(x - .032, .086)], 1); }
 const pm = Array.from({ length: 33 }, (_, i) => q(-1.04 + Math.cos(i / 16 * Math.PI) * .105, Math.sin(i / 16 * Math.PI) * .125)); P.area(pm, 0); P.line(pm, lw * 1.6); P.line(pm.map(z => [lerp(q(-1.04, 0)[0], z[0], .6), lerp(q(-1.04, 0)[1], z[1], .6)]), lw); P.dot(...q(-1.04, 0), lw * 2.4);
 for (const [x, y, s] of [[1.42, .09, 1], [1.5, .22, .7]]) { const d = bez(q(x, y - .09 * s), q(x + .06 * s, y + .02 * s), q(x + .035 * s, y + .06 * s), q(x, y + .06 * s), 10).concat(bez(q(x, y + .06 * s), q(x - .035 * s, y + .06 * s), q(x - .06 * s, y + .02 * s), q(x, y - .09 * s), 10)); P.area(d, 1); } };
/* a chrysanthemum, petal by petal from the outside in */
const mum = (P, cx, cy, S, mm) => { const R = rnd(11), lw = .6 * mm; for (let k = 0; k < 5; k++) { const a = -2.75 + k * .2 + (k > 2 ? 2.35 : 0), L = S * 1.42, W = S * .2, q = (x, y) => [cx + (Math.cos(a) * x - Math.sin(a) * y), cy + (Math.sin(a) * x + Math.cos(a) * y) * .92]; const lf = bez(q(S * .5, 0), q(S * .8, -W * 1.5), q(L * .9, -W), q(L, 0)).concat(bez(q(L, 0), q(L * .9, W), q(S * .8, W * 1.5), q(S * .5, 0))); P.area(lf, 0); P.line(lf, lw * 1.5); P.area(bez(q(S * .5, 0), q(S * .8, W * .3), q(L * .9, W * .1), q(L, 0)).concat(bez(q(L, 0), q(L * .9, W), q(S * .8, W * 1.5), q(S * .5, 0))), 1); }
 const rings = [[17, 1, .34], [16, .84, .33], [14, .67, .31], [12, .5, .28], [9, .33, .23], [6, .18, .15]]; rings.forEach(([n, r, w], ri) => { for (let i = 0; i < n; i++) { const a = (i + (ri % 2) * .5) / n * Math.PI * 2 + ri * .13, L = S * r * (1 + .06 * (R() - .5)), b = S * r * .2, w2 = S * w * .5 * (.6 + .5 * r) , cu = .1 * S * r, q = (x, y) => [cx + Math.cos(a) * x - Math.sin(a) * (y + cu * Math.pow(x / L, 2)), cy + (Math.sin(a) * x + Math.cos(a) * (y + cu * Math.pow(x / L, 2))) * .92]; const p = bez(q(b, 0), q(L * .5, -w2 * 1.0), q(L * .94, -w2 * .95), q(L, 0), 16).concat(bez(q(L, 0), q(L * .94, w2 * .95), q(L * .5, w2 * 1.0), q(b, 0), 16)); P.area(p, 0); P.line(p, lw * 1.35); const f = S * (rings[ri + 1] ? rings[ri + 1][1] : .04); if (L > f) { for (const m of [-1, 0, 1]) P.line([q(f * .88, m * w2 * .3), q(lerp(f, L, m ? .42 : .66), m * w2 * .3)], lw * .8); stip(P, R, ri < 4 ? 12 : 4, (u, v) => q(f * .92 + u * u * (L - f) * .5, (v - .5) * w2), lw * .55); } } }); };

/* ---------- lettering ---------- */
const FONT = 'Grenze, "Times New Roman", serif', letters = (P, rows, size, wt, x0, y0, lead, align) => { if (!P.total) { P.n = 1000; return; } const f = `${wt} ${size}px ${FONT}`; for (const c of [P.a, P.b]) { c.font = f; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; } const w = rows.map(r => P.a.measureText(r).width), sum = w.reduce((a, b) => a + b, 0); let done = 0; rows.forEach((r, i) => { const x = align === 'c' ? x0 - w[i] / 2 : x0, y = y0 + i * lead, a = done / sum, b = (done + w[i]) / sum; P.a.fillStyle = '#fff'; P.a.fillText(r, x, y); const g = P.b.createLinearGradient(x, y - size * .5, x + w[i], y - size * .5 + size * .12), v = t => { const c = Math.round(t * 250); return `rgb(${c},${c},${c})`; }; g.addColorStop(0, v(a)); g.addColorStop(1, v(b)); P.b.fillStyle = P.b.strokeStyle = g; P.b.lineWidth = 4; P.b.strokeText(r, x, y); P.b.fillText(r, x, y); const n = Math.max(24, Math.round(w[i] / 5)); for (let k = 0; k <= n; k++) { const t = k / n; P.tr.push(lerp(a, b, t), x + t * w[i], y - size * (.26 + .22 * Math.sin(k * 1.9) * Math.sin(k * .37 + 1))); } done += w[i]; }); };

/* ---------- the four tattoos on the arm ---------- */
const TONES = [['Porcelain', [.86, .60, .45]], ['Sand', [.72, .43, .285]], ['Honey', [.53, .275, .155]], ['Chestnut', [.345, .160, .088]], ['Umber', [.185, .083, .047]], ['Ebony', [.088, .042, .028]]];
const PIECES = { Moth: { f: moth, k: .40, y: 6, tone: 1, t: 'Six years on the arm. The rings stayed rings because we left a gap as wide as the line.' }, Dagger: { f: dagger, k: .33, y: 14, tone: 4, t: 'Fourteen years. One solid edge and one open edge, so it still shines on deep skin.' }, Chrysanthemum: { f: mum, k: .44, y: 21, tone: 2, t: 'Twenty-one years. Seventy-four petals and you can still count them.' } };
const st = [0, 1, 2, 3].map(i => ({ i, pen: null, raw: null, ord: null, blur: null, tmp: null, sig: -1, prog: i === 0 ? 0 : i === 2 ? 1 : 1, fresh: 0, key: '' }));
const tool = { word: 'Always', mm: 9, wt: 300, years: 0, tone: 2 }; let piece = 'Moth', dayOne = false;
const mmpx = () => Rpx / ARM;
const paint = i => { const s = st[i], w = Math.round(W * dpr), h = Math.round(Rpx * SPAN * 2 * dpr), mm = mmpx() * dpr, cx = w / 2, cy = h / 2; let f;
 if (i === 0) { const rows = tall ? ['Good at', 'twenty.', 'Good at', 'sixty.'] : ['Good at twenty.', 'Good at sixty.'], m = mk(8, 8); m.font = `600 100px ${FONT}`; const wd = Math.max(...rows.map(r => m.measureText(r).width)) / 100, sz = Math.min(w * (tall ? .8 : .8) / wd, h * (tall ? .24 : .4)), ld = sz * (tall ? .83 : .84); f = P => letters(P, rows, sz, 600, tall ? w * .08 : w * .05, cy - ld * (rows.length - 1) / 2 + sz * .27, ld, 'l'); }
 if (i === 1) f = P => { const L = tall ? Math.min(w * .86, h * .74) : Math.min(w * .42, h * 1.1), o = tall ? h * .21 : 0; snake(P, tall ? cx - w * .04 : w * .25, cy - o, L, mm, false); snake(P, tall ? cx - w * .04 : w * .715, cy + o, L, mm, true); };
 if (i === 2) { const p = PIECES[piece]; f = P => { const wide = piece === 'Dagger'; const S = Math.min(h * p.k * (wide ? 1.3 : 1), w * (wide ? .33 : piece === 'Moth' ? .36 : .31)); p.f(P, wide ? cx - S * .15 : cx, cy, S, mm); }; }
 if (i === 3) { const g = fit(); f = P => letters(P, [tool.word || ' '], g.size * dpr, tool.wt, cx, cy + g.size * dpr * .24, g.size * dpr * 1.2, 'c'); }
 s.pen = draw(w, h, f); for (const k of ['raw', 'ord', 'blur', 'tmp']) if (s[k]) gl.deleteTexture(s[k]); gl.activeTexture(gl.TEXTURE0);
 const up = (c, min) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, c.canvas); par(min, gl.CLAMP_TO_EDGE); return t; };
 s.raw = up(s.pen.a, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D); s.ord = up(s.pen.b, gl.LINEAR); s.blur = tex(w, h, gl.R8, gl.RED, gl.LINEAR, gl.CLAMP_TO_EDGE); s.tmp = tex(w, h, gl.R8, gl.RED, gl.LINEAR, gl.CLAMP_TO_EDGE); s.w = w; s.h = h; s.sig = -1; s.pen.a = s.pen.b = null; dirty = true; };
const FONTCAP = .63; /* capital height of the lettering, as part of its size */
const fit = () => { const m = mk(8, 8); m.font = `${tool.wt} 100px ${FONT}`; const wd = m.measureText(tool.word || ' ').width / 100, size = tool.mm * mmpx() / FONTCAP, max = Math.min(W * .9 / wd, Rpx * 1.5); return { size: Math.min(size, max), mm: Math.min(size, max) * FONTCAP / mmpx() }; };
const bleed = (s, years) => { const sig = spread(years) * mmpx() * dpr; if (Math.abs(sig - s.sig) < .03) return; s.sig = sig; gl.useProgram(P.blur.p); gl.viewport(0, 0, s.w, s.h); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(P.blur.u.T, 0); gl.uniform1f(P.blur.u.s, sig); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); for (const [src, dst, x, y] of [[s.raw, s.tmp, 1, 0], [s.tmp, s.blur, 0, 1]]) { gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, dst, 0); gl.bindTexture(gl.TEXTURE_2D, src); gl.uniform2f(P.blur.u.d, x, y); gl.drawArrays(gl.TRIANGLES, 0, 3); } gl.bindFramebuffer(gl.FRAMEBUFFER, null); };

/* ---------- how long will a word last? measured on the letters themselves ---------- */
/* one letter is always measured about 60 pixels tall, so big words take no longer than small ones */
const measure = (word, mm, wt, quick) => { const PX = Math.min(9, 60 / mm), size = mm * PX / FONTCAP, m = mk(8, 8); m.font = `${wt} ${size}px ${FONT}`; const tw = m.measureText(word).width, pad = 14, w = Math.ceil(tw + pad * 2), h = Math.ceil(size * 1.15 + pad * 2), c = mk(w, h); c.font = m.font; c.fillStyle = '#fff'; c.fillText(word, pad, pad + size * .82); const d = c.getImageData(0, 0, w, h).data, src = new Float32Array(w * h); for (let i = 0; i < src.length; i++) src[i] = d[i * 4] / 255;
 const ends = [...word].map((_, i) => pad + m.measureText(word.slice(0, i + 1)).width);
 const gauss = s => { if (s < .3) return src; const r = Math.ceil(s * 3), k = []; let t = 0; for (let i = -r; i <= r; i++) t += k[i + r] = Math.exp(-.5 * i * i / s / s); const a = new Float32Array(w * h), b = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (let i = -r; i <= r; i++) { const X = x + i; if (X >= 0 && X < w) v += src[y * w + X] * k[i + r]; } a[y * w + x] = v / t; } for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (let i = -r; i <= r; i++) { const Y = y + i; if (Y >= 0 && Y < h) v += a[Y * w + x] * k[i + r]; } b[y * w + x] = v / t; } return b; };
 /* clear skin shut inside a letter */
 const holes = f => { const L = new Int32Array(w * h), q = new Int32Array(w * h), out = []; let id = 0; for (let i0 = 0; i0 < L.length; i0++) { if (L[i0] || f[i0] > .42) continue; id++; let a = 0, b = 0, sx = 0, sy = 0, edge = false; q[b++] = i0; L[i0] = id; while (a < b) { const i = q[a++], x = i % w, y = i / w | 0; sx += x; sy += y; if (!x || !y || x === w - 1 || y === h - 1) edge = true; if (x && !L[i - 1] && f[i - 1] <= .42) { L[i - 1] = id; q[b++] = i - 1; } if (x < w - 1 && !L[i + 1] && f[i + 1] <= .42) { L[i + 1] = id; q[b++] = i + 1; } if (y && !L[i - w] && f[i - w] <= .42) { L[i - w] = id; q[b++] = i - w; } if (y < h - 1 && !L[i + w] && f[i + w] <= .42) { L[i + w] = id; q[b++] = i + w; } } if (!edge) out.push({ x: sx / b, y: sy / b, a: b }); } return out; };
 const first = holes(src).filter(o => o.a > size * size * .0012), total = src.reduce((a, b) => a + (b > .42 ? 1 : 0), 0);
 const bad = y => { const f = gauss(spread(y) * PX); let n = 0; for (let i = 0; i < f.length; i++) if (src[i] > .5 && f[i] > .30) n++; if (n < total * .72) return { why: 'thin' }; const g = holes(f); for (const o of first) { let ok = false; for (const e of g) if (Math.hypot(e.x - o.x, e.y - o.y) < Math.sqrt(o.a) * .9 + 3 && e.a > o.a * .1) { ok = true; break; } if (!ok) return { why: 'fill', ch: word[Math.max(0, ends.findIndex(e => o.x < e))] }; } return null; };
 let hi = 60, r = bad(60); if (quick) return !r; if (!r) return { years: 60, why: null }; let lo = 0; while (hi - lo > 1) { const m2 = lo + hi >> 1, b = bad(m2); if (b) { hi = m2; r = b; } else lo = m2; } return { years: lo, ...r }; };

/* ---------- the scroll: one turn of the arm ---------- */
const track = $('#track'), needle = $('#needle'), hero = $('#hero'), caps = $$('.cap'), low = $('#low'), shop = $('#shop'), toolB = $('#tool'), yearB = $('#year');
let cam = 0, camI = 0, story = 0, tone = [...TONES[2][1]], lamp = [0, 0], lampT = [0, 0], cy = 0, job = null, jobAt = 0, jobLen = 1, freshAt = 0;
const K = { t1: .07, a1: .17, y0: .20, y1: .49, t2: .56, a2: .65, t3: .77, a3: .86 };
const plan = p => { camI = io(seg(p, K.t1, K.a1)) + io(seg(p, K.t2, K.a2)) + io(seg(p, K.t3, K.a3)); story = Math.round(io(seg(p, K.y0, K.y1)) * 40); };
const show = (el, v) => { v = clamp(v); if (el._v === v) return; el._v = v; el.style.opacity = v; el.style.visibility = v > .01 ? 'visible' : 'hidden'; el.classList.toggle('on', v > .6); };
const yearsOf = i => i === 1 ? story : i === 2 ? (dayOne ? 0 : PIECES[piece].y) : i === 3 ? tool.years : 0;
const shape = x => { const X = x / W; return { r: Rpx * (1 + .07 * Math.cos((X - .16) * 4.4) - .09 * io(seg(X, .45, 1.1))), c: cy - Rpx * .05 * Math.sin(X * 3 + .5) }; };
const start = (i, sec) => { const s = st[i]; if (still || !s.pen) { s.prog = 1; s.fresh = .5; dirty = true; return; } s.prog = 0; s.fresh = 1; job = i; jobAt = performance.now(); jobLen = sec * 1000; dirty = true; };
const words = p => { show(hero, 1 - seg(p, .05, .10)); const s = seg(p, .15, .18) * (1 - seg(p, .555, .585)); show(low, s); const c = story < 9 ? 0 : story < 27 ? 1 : 2; caps.forEach((e, i) => { e.classList.toggle('on', i === c); }); yearB.textContent = NOW + story; show(shop, seg(p, .625, .655) * (1 - seg(p, .765, .795))); show(toolB, seg(p, .84, .87)); root.classList.toggle('late', p > .84); };
const render = () => { const l = tall ? [.43, .43, .385, .35] : [.455, .45, .45, .425], k = Math.min(2, Math.floor(camI)); cy = Hh * lerp(l[k], l[k + 1], camI - k); cam = camI * STEP;
 const near = [Math.floor(camI + 1e-4), Math.ceil(camI - 1e-4)]; if (near[0] === near[1]) near[1] = near[0] ? near[0] - 1 : 1; near.forEach(i => { if (st[i].raw) bleed(st[i], yearsOf(i)); });
 gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(P.show.p); const u = P.show.u, b = (n, t, k2) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u[k2], n); };
 b(0, skinA, 'N'); b(1, skinB, 'M'); near.forEach((i, j) => { const s = st[i], q = 'ab'[j]; b(2 + j * 3, s.blur, 'I' + q); b(3 + j * 3, s.ord, 'O' + q); b(4 + j * 3, s.raw, 'R' + q); const y = yearsOf(i); gl.uniform4f(u['p' + q], i * STEP, s.prog, s.fresh * Math.max(0, 1 - y / 1.5), fade(y)); });
 const age = lerp(yearsOf(near[0]), yearsOf(near[1]), near[1] > near[0] ? camI - near[0] : 0) / 60; gl.uniform2f(u.res, cv.width, cv.height); gl.uniform1f(u.cy, cy * dpr); gl.uniform1f(u.R, Rpx * dpr); gl.uniform1f(u.cam, cam); gl.uniform1f(u.dpr, dpr); gl.uniform1f(u.age, age); gl.uniform1f(u.oil, 1 - age * .5); gl.uniform2f(u.lamp, lamp[0], lamp[1]); gl.uniform3fv(u.tone, tone); gl.uniform3f(u.bg, .835, .795, .965); gl.drawArrays(gl.TRIANGLES, 0, 3); };
let nOn = 0, nx = 0, ny = 0; const hand = now => { const want = job !== null; nOn = lerp(nOn, want ? 1 : 0, want ? .16 : .07); if (nOn < .004 && !want) { needle.style.visibility = 'hidden'; return; } if (want) { const s = st[job], [x, y] = s.pen.at(s.prog), X = x / dpr, v = (y / s.h * 2 - 1) * SPAN + job * STEP - cam, g = shape(X); const ty = g.c + g.r * Math.sin(clamp(v, -1.5, 1.5)); nx = lerp(nx || X, X, .6); ny = lerp(ny || ty, ty, .6); } const o = (1 - nOn) * Hh * .9; needle.style.visibility = 'visible'; needle.style.transform = `translate3d(${(nx + o * .55).toFixed(1)}px,${(ny - o + (want ? Math.sin(now * .09) * 1.1 : 0)).toFixed(1)}px,0) rotate(33deg)`; };

/* ---------- the tool ---------- */
const word = $('#word'), size = $('#size'), yrs = $('#yrs'), verdict = $('#verdict'), sheet = $('#sheetW'); let mT = 0, last3 = null;
const say = () => { const f = fit(), r = last3 = measure(tool.word || ' ', f.mm, tool.wt), e = NOW + r.years, big = $('#until'); big.textContent = tool.word.trim() ? (r.why ? e : `${NOW + 60}+`) : '…'; verdict.textContent = !tool.word.trim() ? 'Type a word and we will age it.' : !r.why ? 'Still easy to read after sixty years. We would do this one.' : r.why === 'thin' ? 'After that the lines are too faint to read. Go heavier or bigger.' : `After that the “${r.ch}” fills in. Go bigger, or change the weight.`; $('#fix').hidden = !r.why || !tool.word.trim(); sheet.textContent = tool.word || 'Always'; $('#sheetT').textContent = `${Math.round(f.mm)} mm tall. Readable until ${r.why ? e : 'at least ' + (NOW + 60)}.`; };
const change = (redraw, sec) => { $('#sizeO').textContent = `${Math.round(fit().mm)} mm`; $('#yrsO').textContent = NOW + tool.years; size.setAttribute('aria-valuetext', `${tool.mm} millimetres`); yrs.setAttribute('aria-valuetext', `Year ${NOW + tool.years}`); if (redraw && ok) { paint(3); if (sec) start(3, sec); else st[3].prog = 1; } dirty = true; if (redraw) { clearTimeout(mT); mT = setTimeout(say, 220); } };
word.addEventListener('input', () => { tool.word = word.value.replace(/\s+/g, ' ').trimStart(); change(true); }); size.addEventListener('input', () => { tool.mm = +size.value; change(true); }); yrs.addEventListener('input', () => { tool.years = +yrs.value; change(false); });
$$('#wts button').forEach(b => b.addEventListener('click', () => { tool.wt = +b.dataset.w; $$('#wts button').forEach(o => o.setAttribute('aria-pressed', o === b)); change(true, 1.6); }));
$('#fix').addEventListener('click', () => { const t = tool.word || ' ', was = tool.wt, from = Math.max(4, Math.ceil(fit().mm)); let good = null, top = null;
 /* the smallest size that lasts sixty years: this weight first, then the others */
 for (const wt of [was, ...[300, 700, 100].filter(v => v !== was)]) { tool.wt = wt; tool.mm = +size.max; let a = from, b = Math.max(from, Math.floor(fit().mm)); if (!measure(t, b, wt, true)) { const y = measure(t, b, wt).years; if (!top || y > top.y) top = { y, mm: b, wt }; continue; } while (a < b) { const m = a + b >> 1; measure(t, m, wt, true) ? b = m : a = m + 1; } good = { mm: b, wt }; break; }
 const g = good || top; tool.mm = g.mm; tool.wt = g.wt; size.value = g.mm; $$('#wts button').forEach(o => o.setAttribute('aria-pressed', +o.dataset.w === g.wt)); change(true, 1.6); });
$$('.tones').forEach(box => TONES.forEach(([n, c], i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', n + ' skin'); b.title = n; b.style.setProperty('--c', `rgb(${c.map(v => Math.round(Math.pow(1 - Math.exp(-v * 1.15), 1 / 2.2) * 255)).join(',')})`); b.setAttribute('aria-pressed', i === tool.tone); b.addEventListener('click', () => { tool.tone = i; $$('.tones button').forEach((o, j) => o.setAttribute('aria-pressed', j % TONES.length === i)); dirty = true; }); box.append(b); }));
const choose = n => { piece = n; dayOne = false; $('#day').setAttribute('aria-pressed', false); $$('#pcs button').forEach(b => b.setAttribute('aria-pressed', b.textContent === n)); $('#pcT').textContent = PIECES[n].t; if (ok && st[2].raw) { paint(2); start(2, 3.4); } };
Object.keys(PIECES).forEach(n => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.addEventListener('click', () => choose(n)); $('#pcs').append(b); });
$('#day').addEventListener('click', e => { dayOne = !dayOne; e.currentTarget.setAttribute('aria-pressed', dayOne); st[2].fresh = 1; dirty = true; });
$('#ask').addEventListener('submit', e => { e.preventDefault(); $('#sent').textContent = `“${tool.word || 'Always'}” would be on our wall tonight and we would write back within a day. This is a sample, so nothing was sent.`; });

/* ---------- running ---------- */
const lenis = window.Lenis && !still ? new Lenis({ lerp: .11 }) : null; window.__lenis = lenis; if (lenis && window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
const goTo = (h, soft) => { const y = h === '#tool' ? track.offsetTop + (track.offsetHeight - innerHeight) * .95 : h === '#top' ? 0 : $(h).getBoundingClientRect().top + scrollY; lenis && soft ? lenis.scrollTo(y, { duration: h === '#tool' ? 2.6 : 1.4 }) : scrollTo(0, y); };
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const h = a.getAttribute('href'); goTo(h, a.className !== 'skip'); if (a.className === 'skip') setTimeout(() => word.focus({ preventScroll: true }), 300); }));
const size2 = () => { tall = tallQ.matches; W = cv.clientWidth; Hh = cv.clientHeight; dpr = Math.min(devicePixelRatio || 1, tall ? 2 : 1.5) * quality; const mx = 2.6e6; if (W * Hh * dpr * dpr > mx) dpr = Math.sqrt(mx / (W * Hh)); cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); Rpx = Hh * (tall ? .275 : .33); [0, 1, 2, 3].forEach(paint); dirty = true; };
let ok = false, lastP = -1, prev = 0, slow = 16, seen = 0, inked = {};
const frame = now => { requestAnimationFrame(frame); if (lenis) lenis.raf(now); const raw = now - prev; prev = now; const r = track.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight)); if (r.bottom < 0 || document.hidden) return; if (p !== lastP) { plan(p); words(p); lastP = p; dirty = true; } if (!ok) return;
 for (const [i, sec] of [[2, 3.4], [3, 2]]) if (!inked[i] && camI > i - .3) { inked[i] = 1; start(i, sec); }
 if (job !== null && Math.abs(camI - job) > .6) { st[job].prog = 1; job = null; dirty = true; }
 if (job !== null) { const s = st[job]; s.prog = clamp((now - jobAt) / jobLen); dirty = true; if (s.prog >= 1) { job = null; } }
 for (const s of st) if (s.prog >= 1 && s.fresh > .42) { s.fresh = still ? .42 : Math.max(.42, s.fresh - raw * .00009); dirty = true; }
 const tt = TONES[camI > 1.5 && camI < 2.5 ? PIECES[piece].tone : tool.tone][1]; if (Math.abs(tone[0] - tt[0]) + Math.abs(tone[1] - tt[1]) > .002) { tone = tone.map((v, i) => still ? tt[i] : lerp(v, tt[i], .09)); dirty = true; }
 if (Math.hypot(lampT[0] - lamp[0], lampT[1] - lamp[1]) > .003) { lamp = lamp.map((v, i) => lerp(v, lampT[i], .08)); dirty = true; }
 if (!still) hand(now); if (!dirty) { seen = 0; return; } dirty = false; render();
 if (raw < 120 && job === null && seen++ > 40) { slow = lerp(slow, raw, .05); if (slow > 27 && quality > .55) { quality *= .8; slow = 16; seen = 0; const pr = st.map(s => s.prog); size2(); st.forEach((s, i) => s.prog = pr[i]); } } };
if (matchMedia('(hover:hover)').matches && !still) addEventListener('pointermove', e => { lampT = [(e.clientX / innerWidth - .5) * .9, (e.clientY / innerHeight - .5) * .6]; }, { passive: true });
const begin = () => { ok = init(); if (ok) { size2(); root.classList.add('wet'); } else root.classList.add('nogl'); choose('Moth'); change(false); say(); st[3].prog = st[2].prog = still ? 1 : 0; if (ok) { if (job !== null) job = null; if (scrollY < innerHeight * .4) setTimeout(() => start(0, 5.2), 500); else { st[0].prog = 1; } } requestAnimationFrame(frame); };
const fonts = document.fonts ? Promise.race([Promise.all([document.fonts.load('600 80px Grenze'), document.fonts.load('300 80px Grenze')]), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve(); fonts.then(begin, begin);
let rz, lw = innerWidth; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (!ok || (innerWidth === lw && tall)) return; lw = innerWidth; const pr = st.map(s => s.prog); size2(); st.forEach((s, i) => s.prog = pr[i]); }, 160); });
addEventListener('scroll', () => { root.classList.toggle('past', track.getBoundingClientRect().bottom < 90); }, { passive: true });
if (window.gsap && window.ScrollTrigger && !still) { gsap.registerPlugin(ScrollTrigger); if (window.MotionPathPlugin) gsap.registerPlugin(MotionPathPlugin); gsap.matchMedia().add('(min-width:1px)', () => { $$('.no li').forEach(l => gsap.fromTo($('i', l), { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: l, start: 'top 82%', end: 'top 46%', scrub: 1 } })); gsap.fromTo('#sheet', { rotate: -9, y: 90 }, { rotate: -2.5, y: 0, ease: 'none', scrollTrigger: { trigger: '#sheet', start: 'top bottom', end: 'top 45%', scrub: 1 } }); }); }
})();
