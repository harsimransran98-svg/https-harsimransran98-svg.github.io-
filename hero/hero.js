/* Homepage opening: the visitor's own business name, drawn live as five finished websites.
   One WebGL2 canvas, only the world on show is drawn. The typed name is only ever used through
   textContent, setAttribute, input values and canvas fillText, never innerHTML. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const box = $('#start'), cv = $('#world'); if (!box || !cv) return;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, io = t => t * t * (3 - 2 * t);

/* ---------- the five worlds ---------- */
const WORLDS = [
 { id: 'wealth', what: 'wealth firm', sample: 'Fjord Capital', say: 'Twenty years. You stay in the boat.', url: 'work/fjordcapital.html', font: 'Gloock', src: 'work/fjord/gloock.woff2', w: '400', bg: '#e4eedd', ink: '#2b1150', paper: '#e4eedd' },
 { id: 'law', what: 'law firm', sample: 'Stonebridge', say: 'The small print, in plain English.', url: 'work/stonebridgelaw.html', font: 'League Gothic', src: 'work/stonebridge/league-gothic.woff2', w: '400', up: true, bg: '#ffc3d2', ink: '#07352a', paper: '#ffc3d2' },
 { id: 'clinic', what: 'clinic', sample: 'Halcyon', say: 'Point to where it hurts.', url: 'work/halcyonhealth.html', font: 'Bricolage Grotesque', src: 'work/halcyon/bricolage.woff2', w: '800', range: '200 800', bg: '#ffa968', ink: '#071f66', paper: '#fff5e8' },
 { id: 'solar', what: 'solar company', sample: 'Solstice', say: 'Catch the sun. Keep it for the evening.', url: 'work/solsticeenergy.html', font: 'Gabarito', src: 'hero/gabarito.woff2', w: '800', bg: '#b9c6ff', ink: '#1b1f73', paper: '#fff6d8' },
 { id: 'fashion', what: 'fashion label', sample: 'Verano', say: 'Three dresses. That is the whole summer.', url: 'work/veranostudio.html', font: 'Anybody', src: 'hero/anybody.woff2', w: '850', st: '130%', bg: '#ffc800', ink: '#2a0d2e', paper: '#ffe48a' }];

/* ---------- shaders ---------- */
const CUT = 'uniform vec3 cut;', SNIP = 'if(cut.z<1e5){vec2 qq=gl_FragCoord.xy-cut.xy;float th=atan(qq.y,qq.x);if(length(qq)>cut.z*(1.+.035*sin(th*5.+cut.z*.004)+.02*sin(th*11.-cut.z*.007)))discard;}';
const FULL = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,.99999,1.);}`;
const HEAD = `#version 300 es
precision highp float;precision highp sampler2D;uniform vec2 res,m;uniform float t,D,tall,hor,pass;uniform vec4 bx;uniform vec3 sun;uniform sampler2D T,P;out vec4 c;${CUT}
float nm(vec2 u){vec2 s=step(vec2(0.),u)*step(u,vec2(1.));return texture(T,u).a*s.x*s.y;}
float nl(vec2 u,float l){return textureLod(T,u,l).a;}
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
`;
/* law: a glass lens over folded pink paper; inside it the colours turn over */
const LAW = HEAD + `
vec3 page(vec2 u,float inn){float b=sin(u.x*3.1-u.y*2.6+t*.16);vec2 q=u+vec2(.0025*sin(u.y*7.+u.x*3.),.004*b);float l=1.+.055*cos(u.x*3.1-u.y*2.6+t*.16)-.08*smoothstep(.6,1.3,u.x*.7+(1.-u.y)*.6);
float n=nm(q),s=texture(P,q*res/D/vec2(1024.,512.)).a;float hush=smoothstep(.0,.35,nl(q,5.));s*=(1.-n)*(1.-.45*tall)*(1.-smoothstep(1.-110.*D/res.y,1.-60.*D/res.y,u.y));
vec3 pink=vec3(1.,.765,.824),green=vec3(.027,.208,.165),red=vec3(.878,.13,.185);
vec3 a=mix(pink*l,green,s*.36*(1.-.6*hush));a*=1.-.16*nl(q+vec2(-.004,.009),3.)*(1.-n);a=mix(a,green,n);
vec3 b2=mix(green*(.95+.4*l*.3),vec3(.16,.42,.35),s*.85);b2=mix(b2,vec3(1.,.80,.85),n);return mix(a,b2,inn);}
void main(){${SNIP}vec2 p=gl_FragCoord.xy,u=p/res;float R=(tall>.5?.23*res.x:.215*res.y)*(1.+.02*sin(t));vec2 q=p-m*res;float r=length(q)/R;vec3 col=page(u,0.);
vec2 so=vec2(.12,-.2)*R;col*=1.-.45*(1.-smoothstep(.72,1.32,length(q-so)/R));vec2 cd=(q-so*1.7)/R;col+=vec3(1.,.55,.6)*exp(-pow((length(cd)-.95)*8.,2.))*pow(max(dot(normalize(cd+1e-4),normalize(vec2(.5,-.86))),0.),4.)*.4;
float a=1.-smoothstep(R-1.2,R+.6,length(q));if(a>0.){vec2 n=q/max(length(q),1.);float e=smoothstep(.55,1.,r),z=.74*(1.+.42*e*e),ch=.035*e*z;vec2 o=m;vec3 g=vec3(page(o+q*(z-ch)/res,1.).r,page(o+q*z/res,1.).g,page(o+q*(z+ch)/res,1.).b);
float rm=smoothstep(.87,.99,r);vec2 rq=u-q/res*(r-.87)*4.4;g=mix(g,vec3(page(rq-n*R*.012/res,0.).r,page(rq,0.).g,page(rq+n*R*.012/res,0.).b)*1.05,rm*.9);
vec2 L=normalize(vec2(-.55,.83));float lit=max(dot(n,L),0.),bk=max(dot(n,-L),0.);g+=pow(lit,2.5)*smoothstep(.89,.95,r)*(1.-smoothstep(.965,1.,r))*.95;g+=vec3(1.,.75,.8)*pow(bk,4.)*smoothstep(.85,.95,r)*(1.-smoothstep(.95,.995,r))*.7;
vec2 d=q/R;float w=smoothstep(.0,.03,.30-abs(dot(d-L*.7,vec2(L.y,-L.x))))*smoothstep(0.,.05,.075-abs(length(d)-.76));g+=w*.2*smoothstep(.2,.9,lit);g+=.13*exp(-dot(d-L*.45,d-L*.45)*5.);g*=1.-.3*smoothstep(.72,.9,r)*(1.-smoothstep(.9,.97,r));col=mix(col,g,a);}
c=vec4(col+(h1(p+fract(t))-.5)*.02,1.);}`;
/* clinic: the name is cut into slices and woven through the figure; pass 1 draws the slices in front */
const CLINIC = HEAD + `
void main(){${SNIP}vec2 u=gl_FragCoord.xy/res;float bh=bx.w/11.;float y=(u.y-bx.y)/bh,i=floor(y),f=fract(y);float near=exp(-pow((u.y-m.y)/.07,2.));
float dx=(.0018*sin(i*2.1+t*.8)+near*.013*sin(i*2.4+t*1.3));float n=nm(u+vec2(dx,0.));float w=1.6*D/(bh*res.y);float gap=smoothstep(.03,.03+w,f)*(1.-smoothstep(.97-w,.97,f));n=smoothstep(.35,.65,n)*mix(1.,gap,.9);vec3 navy=vec3(.027,.122,.40);
if(pass>.5){if(n<.02||mod(i,3.)<.5)discard;c=vec4(navy,n);return;}
vec3 bg=mix(vec3(1.,.60,.30),vec3(1.,.74,.50),smoothstep(0.,1.,u.y));vec2 q=(u-vec2(.5,.62))*vec2(res.x/res.y,1.);bg=mix(bg,vec3(1.,.87,.70),.75*exp(-dot(q,q)*5.));
float rings=abs(fract(length(q)*9.-t*.10)-.5)*2.;bg+=.035*smoothstep(.92,1.,rings);c=vec4(mix(bg,navy,n),1.);}`;
/* solar: a rolling ball of sunlight throws the shadows of the letters */
const SOLAR = HEAD + `
void main(){${SNIP}vec2 p=gl_FragCoord.xy,u=p/res;float A=res.x/res.y;vec2 as=vec2(A,1.);float R=(tall>.5?.052:.082);vec2 b=m;vec2 d=(b-u)*as;float L=length(d);
vec3 g=mix(vec3(.60,.67,1.),vec3(.76,.81,1.),u.y);float gl=exp(-L*L*7.);g=mix(g,vec3(1.,.90,.58),gl*.85);g+=vec3(1.,.72,.25)*.32*exp(-L*3.2);
float sh=0.,j=h1(p)*.9;for(int k=0;k<30;k++){float s=(float(k)+j+.4)/30.;float q=s*.50;vec2 v=u+(b-u)*q;float o=nl(v,clamp(s*4.2,0.,4.));sh=max(sh,smoothstep(.35,.75,o)*(1.-s*s));}
float ct=1.-smoothstep(R*.6,R*1.9,length((u-b)*as-vec2(0.,-R*.75)));vec3 shade=vec3(.29,.30,.78);g=mix(g,shade,sh*.66*(1.-gl*.4));g=mix(g,shade,ct*.55);
float ex=(tall>.5?.010:.017),side=0.,dep=0.;for(int k=1;k<=14;k++){float s=float(k)/14.;float o=nm(u+vec2(0.,ex*s));if(o>side){side=o;dep=s;}}
vec2 e=vec2(1.5*D)/res;vec2 gr=vec2(nl(u+vec2(e.x*2.,0.),2.)-nl(u-vec2(e.x*2.,0.),2.),nl(u+vec2(0.,e.y*2.),2.)-nl(u-vec2(0.,e.y*2.),2.));float rim=dot(-gr,normalize(d+1e-4));
float top=nm(u);vec3 face=vec3(.95,.25,.105)*(.93+.45*exp(-L*2.6))+vec3(1.,.7,.3)*clamp(rim,0.,1.)*1.1+vec3(.10,.08,0.)*u.y;vec3 wall=vec3(.58,.07,.12)*(1.-.35*dep);wall+=vec3(.7,.3,.05)*exp(-L*4.)*step(b.y,u.y);
g=mix(g,wall,side);g=mix(g,face,top);
vec2 q=(u-b)*as/R;float r=length(q);float a=1.-smoothstep(1.-1.5/(R*res.y),1.,r);if(a>0.){vec3 n=vec3(q,sqrt(max(0.,1.-r*r)));float k=dot(n,normalize(vec3(-.45,.7,.6)));vec3 s=mix(vec3(1.,.50,.06),vec3(1.,.86,.20),smoothstep(-.35,.7,k));s+=vec3(1.,.95,.75)*pow(max(dot(n,normalize(vec3(-.35,.55,.95))),0.),60.);s+=vec3(1.,.95,.8)*.4*smoothstep(.90,.93,dot(n,normalize(vec3(-.5,.62,.62))));s=mix(s,vec3(.95,.38,.35),.45*smoothstep(.72,1.,r)*step(k,.2));s+=vec3(.25,.25,.5)*.5*smoothstep(-.2,-1.,n.y);g=mix(g,s,a);}
c=vec4(g+(h1(p+fract(t))-.5)*.02,1.);}`;
/* fashion: the name is printed on moving silk */
const SILK = HEAD + `
float hf(vec2 p){float s=t*.22;vec2 q=p+vec2(.42*sin(p.y*1.7+s*1.3),.30*cos(p.x*1.3-s));float a=sin(q.x*2.6+q.y*1.5+s*2.)*.5;a+=.27*sin(q.x*5.1-q.y*2.2-s*2.6+1.7*a);a+=.11*sin(q.x*9.7+q.y*6.2+s*3.4+2.4*a);vec2 k=p-(m*2.-1.)*vec2(res.x/res.y,1.);float r=length(k);a+=.20*exp(-r*r*2.6)*cos(r*6.-t*2.2);return a;}
void main(){${SNIP}vec2 px=gl_FragCoord.xy,u=px/res;vec2 p=(u*2.-1.)*vec2(res.x/res.y,1.);if(tall>.5)p*=1.35;float e=.012;float h=hf(p);vec2 g=vec2(hf(p+vec2(e,0.))-h,hf(p+vec2(0.,e))-h)/e;vec3 n=normalize(vec3(-g*.42,1.));
vec2 uv=u+n.xy*vec2(res.y/res.x,1.)*.020;float a=nm(uv);vec3 L=normalize(vec3(-.5,.65,.62));float k=dot(n,L);vec3 H=normalize(L+vec3(0.,0.,1.));vec3 T3=normalize(vec3(.86,.5,-(g.x*.86+g.y*.5)*-.42));float th=dot(T3,H),an=pow(sqrt(max(0.,1.-th*th)),46.);float sp=pow(max(dot(n,H),0.),70.);
vec3 deep=vec3(.80,.36,.0),mid=vec3(1.,.745,.0),hi=vec3(1.,.93,.50);vec3 col=mix(deep,mid,smoothstep(.12,.62,k));col=mix(col,hi,smoothstep(.62,.98,k)*.75);col+=vec3(1.,.92,.65)*(sp*.45+an*.10);col*=1.-.16*smoothstep(.15,-.9,h);
vec3 inkc=vec3(.165,.05,.18)*(.6+.75*smoothstep(.2,.95,k))+vec3(.95,.45,.55)*(sp*.45+an*.06);col=mix(col,inkc,a);float wv=sin(px.x*1.9/D)*sin(px.y*1.9/D);col*=1.+.018*wv;c=vec4(col+(h1(px)-.5)*.02,1.);}`;

const BODY_V = `#version 300 es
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
const BODY_F = `#version 300 es
precision highp float;in vec3 vn,vw,vb;in float vd,vo,vs,vcap;uniform vec3 eye,za;uniform float t,zg;uniform vec2 yaw;uniform float shadow;out vec4 c;${CUT}
void main(){${SNIP}vec3 n=normalize(vn),e=normalize(eye-vw);vec3 L=normalize(vec3(-.55*yaw.x-.62*yaw.y,.62,.62*yaw.x-.55*yaw.y));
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
const FOV = 24 * Math.PI / 180, DIST = v => v / 2 / Math.tan(FOV / 2);
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
const cam = v => { const d = DIST(v.see), cy = Math.cos(v.yaw), sy = Math.sin(v.yaw), cp = Math.cos(v.tilt), sp = Math.sin(v.tilt), f = 1 / Math.tan(FOV / 2), A = W / H, n = d * .2, fr = d * 3, pr = new Float32Array([f / A, 0, 0, 0, 0, f, 0, 0, -v.sx, -v.sy, -(fr + n) / (fr - n), -1, 0, 0, -2 * fr * n / (fr - n), 0]); const rx = cy, rz = -sy, ux = -sy * sp, uy = cp, uz = -cy * sp, bx = sy * cp, by = sp, bz = cy * cp, ex = bx * d + v.tx, ey = v.ty + by * d, ez = bz * d; const vw = new Float32Array([rx, ux, bx, 0, 0, uy, by, 0, rz, uz, bz, 0, -(rx * ex + rz * ez), -(ux * ex + uy * ey + uz * ez), -(bx * ex + by * ey + bz * ez), 1]); return { m: mul(pr, vw), eye: [ex, ey, ez] }; };

const mesh = () => ({ v: [], i: [] });
const boat = () => { const m = mesh(), grid = (U, V, f, kind, hatch) => { const o = m.v.length / 9, P = []; for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) P.push(f(i / U, j / V)); const at = (i, j) => P[clamp(j, 0, V) * (U + 1) + clamp(i, 0, U)]; for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { const a = at(i + 1, j), b = at(i - 1, j), c = at(i, j + 1), d = at(i, j - 1), u = a.map((q, k) => q - b[k]), w = c.map((q, k) => q - d[k]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1, p = at(i, j); m.v.push(...p, n[0] / l, n[1] / l, n[2] / l, hatch(p, i / U, j / V), kind, 0); if (i < U && j < V) { const q = o + j * (U + 1) + i; m.i.push(q, q + 1, q + U + 1, q + 1, q + U + 2, q + U + 1); } } };
 const hw = u => .74 * Math.pow(Math.sin(Math.PI * clamp(u * .86 + .10)), .62) * (1 - Math.pow(u, 7)), sheer = u => .55 + .42 * Math.pow(Math.abs(u - .42) * 1.7, 2), X = u => -2.6 + 5.4 * u;
 for (const s of [-1, 1]) grid(36, 10, (u, v) => { const a = v * Math.PI / 2; return [X(u) + (u - .35) * 1.15 * Math.pow(1 - v, 1.3) - .35, lerp(sheer(u), -.5, 1 - Math.cos(a)), s * hw(u) * Math.pow(Math.cos(a), .7)]; }, 5, (p, u, v) => v * 11);
 grid(36, 4, (u, v) => [X(u) + (u - .35) * 1.1 - .35, sheer(u) - .1, (v * 2 - 1) * hw(u) * .97], 2, p => p[0] * 3);
 grid(30, 1, (u, v) => { const a = u * 6.2832; return [.35 + .045 * Math.cos(a), .4 + 6.3 * v, .045 * Math.sin(a)]; }, 2, p => p[1] * 9);
 grid(18, 22, (u, v) => { const w = 1 - v, x = -2.25 * u * w * (1 + .10 * Math.sin(v * 3.1)); return [.28 + x, 1.72 + 4.73 * v + u * w * .12, .62 * Math.sin(Math.PI * Math.min(1, u * 1.05)) * Math.sin(Math.PI * (.12 + v * .85))]; }, 4, (p, u, v) => v * 13);
 grid(16, 20, (u, v) => { const w = 1 - v, bx = 2.62 - 2.2 * v, by = .95 + 4.6 * v; return [lerp(bx, .5, u * .92 * w + v), by + u * w * .25, .52 * Math.sin(Math.PI * u) * Math.sin(Math.PI * (.1 + v * .85))]; }, 4, (p, u, v) => v * 11 + .5);
 for (const [x, z, k] of [[-1.62, .16, .86], [-1.02, -.18, .78]]) { grid(14, 8, (u, v) => { const a = u * 6.2832, r = k * (.21 - .05 * v) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, v - .62) / .38, 2) * .86)); return [x + r * Math.cos(a), .55 + v * .72 * k, z + r * Math.sin(a)]; }, 6, p => p[1] * 9); grid(14, 8, (u, v) => { const a = u * 6.2832, b = v * Math.PI, r = .145 * k; return [x + r * Math.sin(b) * Math.cos(a), .55 + .87 * k - r * Math.cos(b), z + r * Math.sin(b) * Math.sin(a)]; }, 2, p => p[1] * 9); } return m; };
const seaMesh = () => { const m = mesh(), X = 230, Z = 250; for (let j = 0; j <= Z; j++) for (let i = 0; i <= X; i++) { m.v.push(i / X * 2 - 1, 0, j / Z, 0, 1, 0, 0, 0, 0); if (i < X && j < Z) { const o = j * (X + 1) + i; m.i.push(o, o + 1, o + X + 1, o + 1, o + X + 2, o + X + 1); } } return m; };
const WV = [[.92, .39, 15, 1], [.55, .83, 9.5, .62], [1, -.22, 6.2, .36], [-.35, .94, 3.9, .17], [.8, .6, 2.3, .075]].map(([x, z, l, a]) => { const d = Math.hypot(x, z), k = 6.2832 / l; return [x / d * k, z / d * k, Math.sqrt(9.8 * k) * .55, a]; });
const amp = r => .05 + 1.25 * Math.pow(r, 1.25), wave = (x, z, t, r) => { let h = 0; const A = amp(r); for (const [kx, kz, w, a] of WV) { const s = Math.sin(kx * x + kz * z - w * t) * .5 + .5; h += a * A * (Math.pow(s, 1 + r * .8) * 2 - 1 + r * .28); } return h; };
const GL = `const vec4 WV[5]=vec4[5](${WV.map(w => `vec4(${w.map(n => n.toFixed(6)).join(',')})`).join(',')});float wave(vec2 p,float t,float r){float h=0.,A=.05+1.25*pow(r,1.25);for(int i=0;i<5;i++){float s=sin(WV[i].x*p.x+WV[i].y*p.y-WV[i].z*t)*.5+.5;h+=WV[i].w*A*(pow(s,1.+r*.8)*2.-1.+r*.28);}return h;}uniform float far;float nearq(float d){return mix(.30,1.,smoothstep(.32,.94,d/far));}`;
const SEA_V = `#version 300 es
precision highp float;layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 q;uniform mat4 vp,model;uniform float t,rough,mode,grow,asp;uniform vec3 eye;out vec3 vw,vn;out vec3 vq;${GL}
void main(){vec3 w=p,N=n;vq=q;if(mode<.5){float d=1.2+92.*pow(1.-p.z,2.6);w=vec3(eye.x+p.x*(d*asp*.62+3.),0.,eye.z-d);float r=rough*(1.-.55*smoothstep(20.,70.,d));w.y=wave(w.xz,t,r)*nearq(d);float e=.12+.004*d;N=normalize(vec3(w.y-wave(w.xz+vec2(e,0.),t,r),e,w.y-wave(w.xz+vec2(0.,e),t,r)));w.y*=1.-smoothstep(50.,64.,d);vq=vec3(w.z,0.,w.y);}
else{w=(model*vec4(p+n*grow,1.)).xyz;N=mat3(model)*n;}
vw=w;vn=N;gl_Position=vp*vec4(w,1.);}`;
const INK = `vec3 PAPER=vec3(.894,.933,.867);vec3 iris(float x){vec3 a=vec3(.02,.33,.37),b=vec3(.17,.065,.33),c=vec3(.60,.06,.38);return x<.5?mix(a,b,smoothstep(0.,.42,x)):mix(b,c,smoothstep(.55,1.1,x));}
float eng(float c,float tone,float gap){float w=fwidth(c)*gap;float l=log2(max(w,1e-6));float a=fract(l),P=exp2(floor(l)+1.);float x=c/P,px=fwidth(x)*1.3;float d1=abs(fract(x)-.5)*2.,d2=abs(fract(x+.5)-.5)*2.;float t1=tone,t2=tone*(1.-a);float i1=1.-smoothstep(t1-px,t1+px,1.-d1),i2=1.-smoothstep(t2-px,t2+px,1.-d2);return max(i1*step(.012,t1),i2*step(.012,t2));}
float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`;
const SEA_F = `#version 300 es
precision highp float;in vec3 vw,vn;in vec3 vq;uniform vec3 eye;uniform float mode,rough,D,t,yr;uniform vec2 res;uniform vec3 sun;out vec4 c;${CUT}${INK}
void main(){${SNIP}vec2 u=gl_FragCoord.xy/res;vec3 n=normalize(vn),e=normalize(eye-vw);vec3 L=normalize(vec3(.55,.52,-.35));float ink=0.;vec3 col=iris(u.x);
if(mode<.5){float d=length(eye-vw);float s=n.z*1.25-n.x*.55+(1.-n.y)*.6*rough;float tone=.27+.10*rough+s*(1.05-.35*rough);tone+=.20*smoothstep(26.,60.,d);float gl=exp(-pow((u.x-sun.x)*res.x/res.y*5.2,2.));tone-=gl*(.17+.16*sin(vw.z*3.+vw.x*.7+t*1.6));float A=.05+1.25*pow(rough,1.25);float foam=smoothstep(.95,1.7,vq.z/A)*smoothstep(.25,.7,rough);tone=mix(tone,.03,foam);tone=clamp(tone,.05,.86);ink=eng(vw.z+vw.y*.9,tone,3.3*D);float x2=eng(vw.x*.8+vw.z*.45,clamp((tone-.55)*1.6,0.,.5),3.6*D);ink=max(ink,x2);}
else if(mode<1.5){if(!gl_FrontFacing)n=-n;if(n.y<0.)n=-n;float k=dot(n,normalize(vec3(.72,.42,.55)));float tone=clamp(.50-k*.62+.12*(1.-vq.z),.05,.8);tone*=mix(1.,.72,rough*.4);ink=eng(vq.x*1.7+n.x*.9,tone,3.*D);ink=max(ink,eng(vw.y*2.4+vw.x*.35,clamp((tone-.34)*1.25,0.,.5),3.2*D));ink*=.90;ink*=smoothstep(-.2,.5,vw.y);if(vw.y<.25)ink=max(ink,.0);}
else{if(!gl_FrontFacing)n=-n;float k=max(dot(n,normalize(vec3(.5,.6,.62))),0.);if(vq.y>2.5&&vq.y<3.5){c=vec4(mix(vec3(.66,.09,.40),vec3(.02,.42,.42),.5+.5*sin(vw.x*.35+t)),1.);if(vq.z>yr)discard;return;}
float sail=step(3.5,vq.y)*(1.-step(4.5,vq.y));float hull=step(4.5,vq.y)*(1.-step(5.5,vq.y)),coat=step(5.5,vq.y);float tone=sail>.5?clamp(.46-k*.42,.05,.5):clamp(.97-k*.42,.4,1.);if(hull>.5)tone=vq.x<1.5?.04:clamp(1.06-k*.62,.42,1.);if(coat>.5)tone=clamp(.62-k*.6,.05,.6);ink=eng(vq.x,tone,3.*D);col=sail>.5?vec3(.66,.09,.40):vec3(.14,.05,.27);c=vec4(mix(sail>.5?vec3(.975,.985,.95):PAPER,col,ink),1.);return;}
c=vec4(mix(PAPER,col,ink),1.);}`;

/* wealth: the sky is engraved line by line, and the name with it */
const SKY = HEAD.replace('float h1(', INK.replace('vec3 PAPER=', 'const vec3 PAPER=') + '\nfloat h1(') + `
void main(){${SNIP}vec2 u=gl_FragCoord.xy/res;float a=res.x/res.y;vec2 q=vec2((u.x-sun.x)*a,u.y-sun.y);float r=length(q),R=sun.z,th=atan(q.y,q.x);vec3 col=iris(u.x);
float cl=ns(vec2(u.x*a*1.7+t*.06,u.y*5.))*.6+ns(vec2(u.x*a*4.+t*.10,u.y*12.))*.4;float halo=smoothstep(.0,.30,nl(u,5.));float tone=.10+smoothstep(.42,.95,cl)*.42;tone=mix(tone,.05,halo*.9);tone=mix(tone,.05,smoothstep(.88,.94,u.y));
float yy=u.y+.012*(ns(vec2(u.x*a*1.3+t*.04,u.y*2.6))-.5)*2.+.06*R*q.y/(r+.05)*exp(-r*3.5);float cc=yy*res.y/D/8.,px=max(fwidth(cc)*1.2,1e-4),ln=1.-abs(fract(cc)-.5)*2.;float ink=1.-smoothstep(tone-px,tone+px,ln);
vec3 base=mix(PAPER,col,ink*.9);if(r<R*1.16)base=mix(base,PAPER,1.-smoothstep(R*1.04,R*1.16,r));if(r<R){float s=r/R,g=0.;for(int i=0;i<3;i++){float f=float(i);float z=s*15.+(1.6+.5*f)*sin(th*(9.+f*3.)+t*(.10+.05*f)*(i==1?-1.:1.))*s*(1.-s*.55)+f*.33;g=max(g,eng(z,.16+.05*(1.-s),2.6*D));}vec3 sc=mix(vec3(.72,.10,.36),vec3(.93,.45,.10),clamp(.5-q.y/R*.6+.3*sin(th*2.+t*.3),0.,1.));base=mix(PAPER+.05,sc,max(g,smoothstep(R*.965,R*.975,r)));}
vec2 o=vec2(.0045,-.0045*a);float n=nm(u),s1=0.;for(int i=1;i<=5;i++)s1=max(s1,nm(u-o*float(i)/5.));float hat=eng((u.x*a+u.y)*res.y/D/5.,.52,2.6*D);vec3 k2=mix(vec3(.17,.065,.33),vec3(.62,.05,.36),smoothstep(.15,.95,u.x));base=mix(base,mix(PAPER,k2,hat),s1*(1.-n));
float v=clamp((u.y-bx.y)/bx.w,0.,1.);float wob=.35*sin(u.x*a*16.+t*.5)+.25*sin(u.x*a*37.);float fill=eng(u.y*res.y/D/4.6+wob,mix(.97,.62,v),2.5*D);float edge=smoothstep(.45,.62,n)*(1.-smoothstep(.86,.97,nl(u,1.6)));base=mix(base,mix(PAPER,k2,max(fill,edge)),smoothstep(.4,.6,n));
c=vec4(base,1.);}`;

/* ---------- drawing ---------- */
let gl = null, W = 0, H = 0, D = 1, scale = 1, blank, small = null; const P = {}, names = {};
const start = (key, v, f) => { if (P[key]) return P[key]; const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, v), b = sh(gl.FRAGMENT_SHADER, f); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); return P[key] = { p, a, b, u: null }; };
const use = (key, set) => { const q = P[key]; if (!q.u) { if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) console.error(key, gl.getShaderInfoLog(q.a), gl.getShaderInfoLog(q.b), gl.getProgramInfoLog(q.p)); q.u = {}; for (let i = 0; i < gl.getProgramParameter(q.p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(q.p, i).name; q.u[n] = gl.getUniformLocation(q.p, n); } } gl.useProgram(q.p); for (const n in set) { const l = q.u[n], v = set[n]; if (!l) continue; if (typeof v === 'number') gl.uniform1f(l, v); else if (v.length === 16) gl.uniformMatrix4fv(l, false, v); else gl[`uniform${v.length}fv`](l, v); } return q.u; };
const vao = (v, i, attrs, stride) => { const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, i, gl.STATIC_DRAW); attrs.forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, stride, o); }); return [a, i.length]; };
const tris = m => { gl.bindVertexArray(m[0]); gl.drawElements(gl.TRIANGLES, m[1], gl.UNSIGNED_INT, 0); };
const texture = (c, old, wrap) => { const x = old || gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const w = wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); return x; };
const common = (x, y) => ({ cut: x, t: y });
const smallPrint = () => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.font = '500 11px Georgia, serif'; g.fillStyle = '#000'; const s = 'notwithstanding anything to the contrary herein, the party of the first part shall, save as otherwise provided in clause 14.2(b), indemnify and hold harmless the party of the second part from and against any and all losses, however so arising, '; for (let r = 0; r < 32; r++) { const l = (s + s + s).slice(r * 23 % s.length); g.fillText(l, 0, r * 16 + 12, 4000); } return c; };

/* what each world needs before it can be drawn */
let body = null, bodyAsked = false, pitch = 1, sea = null, boatM = null;
const ready = i => { const k = WORLDS[i].id;
 if (k === 'law') { start('law', FULL, LAW); if (!small) small = texture(smallPrint(), null, true); }
 if (k === 'clinic') { start('clinic', FULL, CLINIC); start('body', BODY_V, BODY_F); if (!bodyAsked) { bodyAsked = true; fetch('work/halcyon/body.json').then(r => r.json()).then(d => { const [v, ix, pi] = build(d); pitch = pi; body = vao(v, ix, [[0, 3, 0], [1, 3, 12], [2, 4, 24]], 40); born = still ? 1 : 0; if (still) once(); }).catch(() => {}); } }
 if (k === 'wealth') { start('sky', FULL, SKY); start('sea', SEA_V, SEA_F); if (!sea) { const f = m => vao(new Float32Array(m.v), new Uint32Array(m.i), [[0, 3, 0], [1, 3, 12], [2, 3, 24]], 36); sea = f(seaMesh()); boatM = f(boat()); } }
 if (k === 'solar') start('solar', FULL, SOLAR); if (k === 'fashion') start('silk', FULL, SILK); face(i); };

/* fonts, one file per world, all from this site */
const faces = {}; const face = i => faces[i] || (faces[i] = (() => { const w = WORLDS[i], d = { weight: w.range || w.w }; if (w.st) d.stretch = w.st; const f = new FontFace(w.font, `url(${w.src})`, d); return f.load().then(x => { document.fonts.add(x); if (names[i]) names[i].old = true; if (still) once(); }).catch(() => {}); })());

/* ---------- the name, as large as the free space allows ---------- */
const input = $('#bizName'), dock = $('#dock'), sayBox = $('#wsay'); let typed = '', tall = false, room = { x: 0, y: 0, w: 1, h: 1 };
const nameOf = i => typed || WORLDS[i].sample;
const measure = () => { const r = box.getBoundingClientRect(), d = dock.getBoundingClientRect(), s = sayBox.offsetHeight, w = r.width, top = 74, bottom = d.top - r.top - (s ? s + 14 : 0) - (tall ? 14 : 22), pad = tall ? 18 : Math.max(40, w * .06); room = { x: pad, y: top, w: w - pad * 2, h: Math.max(60, bottom - top) }; };
const splits = (a, n) => { if (n === 1) return [[a.join(' ')]]; const o = []; for (let k = 1; k <= a.length - n + 1; k++) splits(a.slice(k), n - 1).forEach(s => o.push([a.slice(0, k).join(' '), ...s])); return o; };
const pen = document.createElement('canvas');
const setName = i => { const w = WORLDS[i], q = names[i] || (names[i] = { tex: null, box: [0, 0, 1, 1], old: true }); if (!q.old && q.tex) return q;
 const kx = W / box.clientWidth, g = pen.getContext('2d'); pen.width = W; pen.height = H; const txt = w.up ? nameOf(i).toLocaleUpperCase() : nameOf(i), words = txt.split(/\s+/).filter(Boolean).slice(0, 6), F = s => `${w.w} ${s}px "${w.font}", Geist, system-ui, sans-serif`; g.font = F(100); const lh = w.up ? .94 : .9, m = s => g.measureText(s); let best = null;
 const rw = room.w * kx, rh = room.h * kx * (w.id === 'wealth' ? .80 : w.id === 'clinic' ? .74 : .90);
 for (let n = 1; n <= Math.min(tall ? 3 : 2, words.length); n++) for (const L of splits(words, n)) { const M = L.map(m), wd = Math.max(...M.map(o => o.actualBoundingBoxLeft + o.actualBoundingBoxRight)) / 100, as = M[0].actualBoundingBoxAscent / 100, de = Math.max(0, M[n - 1].actualBoundingBoxDescent) / 100, ht = as + de + (n - 1) * lh, s = Math.min(rw / wd, rh / ht); if (!best || s > best.s * 1.12) best = { s, L, as, ht, wd }; }
 if (!best) return q; const x0 = room.x * kx + rw / 2, free = room.h * kx - best.ht * best.s, top = room.y * kx + free * (w.id === 'clinic' ? .92 : w.id === 'wealth' ? .62 : .5); g.clearRect(0, 0, W, H); g.fillStyle = '#fff'; g.font = F(best.s); best.L.forEach((l, k) => { const o = m(l); g.fillText(l, x0 - (o.actualBoundingBoxRight - o.actualBoundingBoxLeft) / 2, top + best.as * best.s + k * lh * best.s); });
 q.tex = texture(pen, q.tex); q.old = false; const bw = best.wd * best.s; q.box = [(x0 - bw / 2) / W, 1 - (top + best.ht * best.s) / H, bw / W, best.ht * best.s / H]; return q; };
const redo = () => { Object.values(names).forEach(q => { q.old = true; }); if (still) once(); };

/* ---------- one frame of one world ---------- */
let born = 0, clock = 0; const M0 = { x: .7, y: .6, vx: 0 }, B = { x: 0, y: 0, p: 0, r: 0, yaw: .3, set: false }, ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
const world = (i, cut, dt) => { const k = WORLDS[i].id, n = setName(i), t = still ? 3 : clock, m = [M0.x, M0.y], base = { cut, res: [W, H], m, t, D, tall: tall ? 1 : 0, bx: n.box, pass: 0 };
 const bind = (u) => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, n.tex); if (u.T) gl.uniform1i(u.T, 0); if (u.P) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, small); gl.uniform1i(u.P, 1); gl.activeTexture(gl.TEXTURE0); } }, fill = (key, more) => { bind(use(key, { ...base, ...more })); gl.bindVertexArray(blank); gl.drawArrays(gl.TRIANGLES, 0, 3); };
 gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST);
 if (k === 'law') fill('law'); else if (k === 'solar') fill('solar'); else if (k === 'fashion') fill('silk');
 else if (k === 'clinic') { fill('clinic'); if (body) { gl.enable(gl.DEPTH_TEST); born = Math.min(1, born + dt / 80); const mid = n.box[1] + n.box[3] / 2, top = 1 - 70 / box.clientHeight, see = clamp(24 / Math.max(.05, top - mid), tall ? 84 : 66, tall ? 128 : 104), yaw = (still ? .3 : Math.sin(t * .4) * .35) + (m[0] - .5) * -.9, v = cam({ ty: 101 - (top - .5) * see, tx: 0, see, yaw, tilt: .16, sx: 0, sy: 0 }), y = 101 - (top - m[1]) * see; use('body', { cut, vp: v.m, eye: v.eye, t, br: still ? 0 : Math.sin(t * 1.15), zg: 0, pt: y, pg: still ? 0 : .5, born, pitch, za: [0, 92, 3], zd: [Math.sin(yaw * .7), Math.cos(yaw * .7)], yaw: [Math.cos(yaw), Math.sin(yaw)], shadow: 0 }); tris(body); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE); fill('clinic', { pass: 1 }); gl.disable(gl.BLEND); } }
 else { const hor = n.box[1] + n.box[3] * .035, sy = (hor - .5) * 2, rough = .34, dist = tall ? 36 : 31, tanV = tall ? .44 : .306, asp = W / H, sun = tall ? [.83, Math.min(.9, n.box[1] + n.box[3] * 1.02), .055] : [.86, Math.min(.84, n.box[1] + n.box[3] * .98), .085]; fill('sky', { hor, sun });
  const wide = dist * tanV * asp, want = (m[0] * 2 - 1) * wide * .92, k1 = still ? 1 : 1 - Math.pow(.985, dt), px = B.x; B.x = B.set ? lerp(B.x, want, k1) : want; const go = B.x - px; if (Math.abs(go) > .004) B.yaw = lerp(B.yaw, go > 0 ? .3 : Math.PI - .3, still ? 1 : 1 - Math.pow(.97, dt)); B.set = true;
  const eye = [0, 2.6 + wave(0, dist, t, rough) * .2, dist], f = 1 / tanV, ne = .5, fr = 260, pr = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, -sy, -(fr + ne) / (fr - ne), -1, 0, 0, -2 * fr * ne / (fr - ne), 0]), vw = new Float32Array(ID); vw[12] = -eye[0]; vw[13] = -eye[1]; vw[14] = -eye[2]; const vp = mul(pr, vw), x = B.x, a = wave(x + 1.9, 0, t, rough), b = wave(x - 1.9, 0, t, rough), l = wave(x, 1.1, t, rough), r = wave(x, -1.1, t, rough), e = still ? 1 : 1 - Math.pow(.85, dt); B.y = lerp(B.y, (a + b + l + r) / 4 + .12, e); B.p = lerp(B.p, clamp(Math.atan2(a - b, 3.8) * .7, -.2, .2), e); B.r = lerp(B.r, Math.atan2(l - r, 2.2) * .5 + .08, e);
  const S = tall ? 1.05 : 1.12, cy = Math.cos(B.yaw), s1 = Math.sin(B.yaw), cp = Math.cos(B.p), sp = Math.sin(B.p), cq = Math.cos(B.r), sq = Math.sin(B.r), mb = mul(mul(new Float32Array([cp, sp, 0, 0, -sp, cp, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), new Float32Array([cy, 0, -s1, 0, 0, 1, 0, 0, s1, 0, cy, 0, 0, 0, 0, 1])), new Float32Array([S, 0, 0, 0, 0, cq * S, -sq * S, 0, 0, sq * S, cq * S, 0, 0, 0, 0, 1])); mb[12] = x; mb[13] = B.y; mb[14] = 0;
  gl.enable(gl.DEPTH_TEST); const s = { cut, vp, t, rough, asp: asp * tanV / .306 * .62, eye, D, res: [W, H], sun, grow: 0, far: dist, yr: 0 }; use('sea', { ...s, mode: 0, model: ID }); tris(sea); use('sea', { mode: 2, model: mb }); tris(boatM); } };

/* ---------- moving between worlds ---------- */
let cur = 0, was = -1, wipe = 1, from = [.5, 0], auto = !still, next = 0, laps = 0; const chips = $$('#dock [data-w]');
const label = () => { const w = WORLDS[cur], n = nameOf(cur); box.dataset.world = w.id; box.style.setProperty('--w-ink', w.ink); box.style.setProperty('--w-bg', w.bg); box.style.setProperty('--w-paper', w.paper); $('#wLine').textContent = w.say; $('#wOpen').href = w.url; $('#wOpen').textContent = `Open the ${w.sample} demo`; cv.setAttribute('aria-label', `The name ${n} drawn large as the opening of a ${w.what} website.`); $('#madeT').textContent = typed ? `${typed}, as a ${w.what}.` : ''; chips.forEach(c => c.setAttribute('aria-pressed', String(+c.dataset.w === cur))); sayBox.style.fontFamily = `"${w.font}", Geist, sans-serif`; };
const go = (i, at) => { if (i === cur && was < 0) return; if (!gl) { cur = i; label(); flat(); return; } ready(i); was = cur; cur = i; wipe = still ? 1 : 0; from = at || [.5, .3]; if (WORLDS[i].id === 'clinic') born = still ? 1 : 0; B.set = false; label(); if (still) { was = -1; once(); } };
const stop = () => { auto = false; box.classList.remove('auto'); };
chips.forEach(c => c.addEventListener('click', () => { stop(); const r = c.getBoundingClientRect(), b = box.getBoundingClientRect(); go(+c.dataset.w, [(r.left + r.width / 2 - b.left) / b.width, 1 - (r.top + r.height / 2 - b.top) / b.height]); }));

/* ---------- typing ---------- */
const clean = s => s.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim().slice(0, 28);
input.addEventListener('focus', () => { stop(); box.classList.add('typing'); fitKeys(); }); input.addEventListener('blur', () => { box.classList.remove('typing'); fitKeys(); });
input.addEventListener('input', () => { typed = clean(input.value); label(); redo(); if (!gl) flat(); });
const openIt = on => { box.classList.toggle('open', on); $('#made').hidden = !on; $('#ask').hidden = on; if (on) { input.blur(); $('#mkThis').focus({ preventScroll: true }); if (gl && !still) { was = -1; pop = 1; } } else input.focus(); layout(); };
$('#nameForm').addEventListener('submit', e => { e.preventDefault(); stop(); if (!typed) { input.focus(); box.classList.remove('nudge'); void box.offsetWidth; box.classList.add('nudge'); return; } openIt(true); });
$('#rename').addEventListener('click', () => openIt(false));
/* carries the name and the chosen look into the message at the bottom of the page */
let wrote = ''; $('#mkThis').addEventListener('click', () => { const i = $('#idea'); if (!i || (i.value.trim() && i.value !== wrote)) return; wrote = `A website for ${typed}, in the style of your ${WORLDS[cur].sample} demo.`; i.value = wrote; i.dispatchEvent(new Event('input', { bubbles: true })); });
/* phones: keep the box above the keyboard so the name stays in sight */
const vv = window.visualViewport; const fitKeys = () => { const up = vv && box.classList.contains('typing') && tall ? Math.max(0, innerHeight - vv.height - vv.offsetTop) : 0; dock.style.translate = up > 80 ? `0 ${-up}px` : ''; layout(); }; vv?.addEventListener('resize', fitKeys);

/* ---------- running ---------- */
const mouse = { x: 0, y: 0, at: -1e9 }; box.addEventListener('pointermove', e => { const r = box.getBoundingClientRect(); if (e.target.closest('#dock')) return; mouse.x = (e.clientX - r.left) / r.width; mouse.y = 1 - (e.clientY - r.top) / r.height; mouse.at = performance.now(); }, { passive: true });
let pop = 0; const steer = (now, dt) => { const n = names[cur]?.box || [.1, .4, .8, .3], cx = n[0] + n[2] / 2, cy = n[1] + n[3] / 2, k = WORLDS[cur].id, t = still ? 1.1 : clock; let x = cx + n[2] * .43 * Math.sin(t * .42 + .9), y = cy + n[3] * .16 * Math.sin(t * .77); if (k === 'solar') { x = cx + (n[2] * .5 + .02) * Math.sin(t * .5 + 1.); y = cy + (n[3] * .5 + .05) * Math.cos(t * .5 + 1.); } if (k === 'wealth') x = .78 + .15 * Math.sin(t * .16 + 1.2);
 const free = now - mouse.at < 2600 && !still; if (free) { x = mouse.x; y = mouse.y; } const e = still ? 1 : 1 - Math.pow(free ? .90 : .965, dt); M0.x = lerp(M0.x, x, e); M0.y = lerp(M0.y, y, e); };
const size = () => { const r = box.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(1.7e6 / (r.width * r.height))) * scale; W = cv.width = Math.max(2, Math.round(r.width * d)); H = cv.height = Math.max(2, Math.round(r.height * d)); D = d; gl.viewport(0, 0, W, H); };
const layout = () => { tall = innerWidth <= 760 || innerWidth / innerHeight < .85; measure(); redo(); if (!gl) flat(); };
const draw = dt => { if (was >= 0 && wipe < 1) { world(was, [0, 0, 1e6], dt); const e = io(wipe) * Math.hypot(W, H) * 1.12; world(cur, [from[0] * W, from[1] * H, Math.max(1, e)], dt); } else world(cur, [0, 0, 1e6], dt); };
const once = () => { if (!gl || !still) return; requestAnimationFrame(() => { steer(0, 1); draw(1); }); };
let last = 0, slow = 0, seenN = 0; const frame = now => { requestAnimationFrame(frame); const r = box.getBoundingClientRect(); if (r.bottom < 0 || document.hidden) { last = now; return; } const raw = now - last; last = now; const dt = Math.min(3, raw / 16.7 || 1); clock += dt / 60;
 if (raw < 400 && seenN++ > 30) { slow = lerp(slow, raw, .04); if (slow > 34 && scale > .5) { scale *= .8; slow = 16; seenN = 0; size(); layout(); } }
 if (was >= 0) { wipe = Math.min(1, wipe + dt / 74); if (wipe >= 1) { if (names[was]?.tex) { gl.deleteTexture(names[was].tex); delete names[was]; } was = -1; } }
 if (pop > 0) { pop = Math.max(0, pop - dt / 50); cv.style.transform = `scale(${1 + .06 * io(pop)})`; }
 if (auto && r.top > -60) { if (!next) next = now + 5200; if (now > next - 2600) ready((cur + 1) % WORLDS.length); if (now > next) { next = now + 5600; if (++laps >= WORLDS.length) stop(); go((cur + 1) % WORLDS.length, [.5, .5]); } }
 steer(now, dt); draw(dt); };
/* no WebGL2: the same name on a plain sheet in each world's colours */
const flat = () => { box.classList.add('flat'); const e = $('#flatName'); e.hidden = false; e.textContent = nameOf(cur); };
const begin = () => { gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); label(); if (!gl) { layout(); return; } blank = gl.createVertexArray(); gl.depthFunc(gl.LEQUAL); size(); ready(0); layout(); if (still) { once(); return; } box.classList.toggle('auto', auto); requestAnimationFrame(t => { last = t; frame(t); }); };
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); stop(); gl = null; flat(); });
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (gl) size(); layout(); }, 120); }); document.fonts?.ready.then(() => layout()); window.ResizeObserver && new ResizeObserver(() => layout()).observe(dock);
if (window.gsap && window.ScrollTrigger && !still) gsap.matchMedia().add('(min-width:761px)', () => { gsap.to('#stage', { scale: .93, yPercent: 6, borderRadius: 44, ease: 'none', scrollTrigger: { trigger: box, start: 'top top', end: 'bottom top', scrub: true } }); });
begin();
})();
