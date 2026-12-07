/* Dark-mode space backdrop for the whole homepage (canvas #spaceBg, fixed behind every section).
   1. Glowing stars in the hero video's colours drift towards the viewer in 3D; scrolling speeds them up.
   2. In every section below the hero, the letters B·A·Z·O·Z·O fly out of deep space one by one as glowing,
      extruded letters and sweep past close to the camera.
   Plain 2D canvas (no WebGL library), so phones run it too. Light mode: hidden and stopped.
   Reduced motion: stars are drawn once, standing still; no flying letters. */
(function(){
  var cv = document.getElementById('spaceBg');
  if(!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d'), root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COLORS = ['#ffffff', '#ffffff', '#ffffff', '#ff7ad9', '#d66bff', '#9a86ff', '#6fb8ff', '#8ff0ff', '#ffd9a0'];
  var LETTER_COLORS = ['#ff5fcf', '#a879ff', '#5fb4ff', '#62f0ff', '#ff9e6b', '#c86bff'];
  var cfg = { stars:300, size:2.6 };
  var W = 0, H = 0, dpr = 1, F = 1, stars = [], sprites = {}, letters = [], letterSprites = null;
  var dtS = 1 / 60, running = false, raf = 0, last = 0, boost = 0, lastY = window.scrollY, lettersOn = false, nextLetter = 0, letterIdx = 0;

  /* responsive settings (CLAUDE.md: gsap.matchMedia) */
  function setCfg(mobile){ cfg.stars = mobile ? 140 : 300; cfg.size = mobile ? 2 : 2.6; seed(); }
  if(window.gsap && gsap.matchMedia){
    var mm = gsap.matchMedia();
    mm.add('(max-width: 899px)', function(){ setCfg(true); });
    mm.add('(min-width: 900px)', function(){ setCfg(false); });
  }

  function glow(color){
    if(sprites[color]) return sprites[color];
    var c = document.createElement('canvas'), s = 64, g;
    c.width = c.height = s; g = c.getContext('2d');
    var r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.12, 'rgba(255,255,255,.95)'); r.addColorStop(0.28, color); r.addColorStop(0.55, color + '44'); r.addColorStop(1, color + '00');
    g.fillStyle = r; g.fillRect(0, 0, s, s);
    return (sprites[color] = c);
  }
  function rnd(a, b){ return a + Math.random() * (b - a); }
  function star(s, far){
    s.x = rnd(-1.6, 1.6); s.y = rnd(-1.1, 1.1); s.z = far ? rnd(0.85, 1) : rnd(0.08, 1);
    s.v = rnd(0.012, 0.03); s.c = COLORS[(Math.random() * COLORS.length) | 0]; s.tw = rnd(0, 6.28); s.b = rnd(0.6, 1.25);
    return s;
  }
  function seed(){ stars = []; for(var i = 0; i < cfg.stars; i++) stars.push(star({}, false)); }

  /* one glowing extruded sprite per letter (drawn once, then only scaled) */
  /* each letter: a crisp extruded face sprite (drawn at 2x so close-ups stay sharp) + a soft halo sprite for extra glow */
  function buildLetters(){
    var out = {}, word = 'BAZO', fs = 520, C = 760, m = C / 2;
    for(var i = 0; i < word.length; i++){
      var ch = word[i], col = LETTER_COLORS[i % LETTER_COLORS.length];
      var c = document.createElement('canvas'), g = c.getContext('2d');
      c.width = c.height = C; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '800 ' + fs + "px 'Funnel Display', 'Arial Black', sans-serif";
      for(var d = 34; d > 0; d--){ g.fillStyle = col; g.globalAlpha = 0.22 + 0.55 * (1 - d / 34); g.fillText(ch, m + d * 0.9, m + 12 + d * 0.9); } /* extruded sides */
      g.globalAlpha = 1; g.fillStyle = 'rgba(8,4,20,.35)'; g.fillText(ch, m + 2, m + 14);
      g.shadowColor = col; g.shadowBlur = 70;
      var lg = g.createLinearGradient(0, m - fs * 0.45, 0, m + fs * 0.5); lg.addColorStop(0, '#ffffff'); lg.addColorStop(0.4, '#ffffff'); lg.addColorStop(1, col);
      g.fillStyle = lg; g.fillText(ch, m, m + 12);
      g.shadowBlur = 0; g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.8)'; g.strokeText(ch, m, m + 12);
      var h = document.createElement('canvas'), hg = h.getContext('2d');
      h.width = h.height = C; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.font = g.font;
      /* blur via shadow (works in every browser): the text itself is drawn off-canvas, only its shadow lands */
      hg.fillStyle = col; hg.shadowColor = col; hg.shadowOffsetX = C;
      hg.shadowBlur = 80; hg.fillText(ch, m - C, m + 12);
      hg.shadowBlur = 30; hg.fillText(ch, m - C, m + 12);
      out[ch] = { face:c, halo:h };
    }
    return out;
  }
  function spawnLetter(){
    var ch = 'BAZOZO'[letterIdx % 6], side = letterIdx % 2 ? 1 : -1;
    letterIdx++;
    letters.push({ ch:ch, t:0, dur:rnd(5.6, 6.6), x:side * rnd(0.05, 0.16), y:rnd(-0.12, 0.08), dx:side * rnd(0.02, 0.06), rot:rnd(-0.15, 0.15), spin:rnd(-0.2, 0.2), ry:side * rnd(0.45, 0.75),
      blink: Math.random() < 0.4 ? rnd(0.2, 0.55) : -1, ph:rnd(0, 6.28) });   /* ~40% flicker like neon once mid-flight */
  }

  function size(){
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    F = Math.max(W, H) * 0.5;
  }

  function frame(now){
    raf = 0;
    if(!running) return;
    var raw = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    dtS += (raw - dtS) * 0.2; var dt = dtS;                                 /* smoothed frame time: no stutter */
    var y = window.scrollY; boost += (Math.min(3, Math.abs(y - lastY) / 40) - boost) * 0.08; lastY = y;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    var cx = W / 2, cy = H / 2, i, s;
    for(i = 0; i < stars.length; i++){
      s = stars[i];
      if(!reduce) s.z -= s.v * (1 + boost * 4) * dt * 1.3;
      if(s.z < 0.05){ star(s, true); continue; }
      var px = cx + (s.x / s.z) * F, py = cy + (s.y / s.z) * F;
      if(px < -40 || px > W + 40 || py < -40 || py > H + 40){ star(s, true); continue; }
      var r = cfg.size * s.b * Math.min(6, 1 / s.z), a = Math.min(1, (1 - s.z) * 3) * (0.75 + 0.25 * Math.sin(now / 700 + s.tw));
      if(r < 0.4) continue;
      ctx.globalAlpha = a;
      ctx.drawImage(glow(s.c), px - r * 2, py - r * 2, r * 4, r * 4);
    }
    /* B·A·Z·O·Z·O */
    if(!reduce && letterSprites){
      if(lettersOn && now > nextLetter){ spawnLetter(); nextLetter = now + (letterIdx % 6 === 0 ? 3800 : 1400); }
      for(i = letters.length - 1; i >= 0; i--){
        var L = letters[i]; L.t += dt / L.dur;
        if(L.t >= 1){ letters.splice(i, 1); continue; }
        var e = L.t, z = 1 / (1 + 12 * e * e);                            /* steady approach: ~13x closer at the end */
        var lx = cx + ((L.x + L.dx * e) / z) * F * 0.9, ly = cy + (L.y / z) * F * 0.9;
        var sc = Math.min(4.2, 0.26 / z) * (Math.min(W, 1200) / 1200 + 0.3);
        sc = Math.max(0.05, sc - 10 / 260);                                 /* letters 10 px smaller on screen (sc 1 = 260 px tall) */
        var fi = Math.min(1, L.t * 3.5), fo = Math.min(1, (1 - L.t) * 12);
        var fade = fi * fi * (3 - 2 * fi) * fo * fo * (3 - 2 * fo);          /* eased in / out */
        if(L.blink > 0 && L.t > L.blink && L.t < L.blink + 0.14){              /* neon flicker */
          var k = (L.t - L.blink) / 0.14; fade *= (Math.sin(k * 40) > -0.2 ? 1 : 0.12) * (0.55 + 0.45 * Math.abs(Math.sin(k * 17))); }
        var pulse = 0.75 + 0.25 * Math.sin(now / 380 + L.ph);
        var turn = Math.cos(L.ry * (e - 0.4));                               /* fake Y rotation */
        var sp = letterSprites[L.ch], hw = sp.face.width / 2;
        ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
        ctx.translate(lx, ly); ctx.rotate(L.rot + L.spin * e); ctx.scale(sc * turn / 2, sc / 2);
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = fade * pulse;      /* glow halo */
        ctx.drawImage(sp.halo, -hw * 1.25, -hw * 1.25, hw * 2.5, hw * 2.5);
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = fade;            /* crisp face */
        ctx.drawImage(sp.face, -hw, -hw);
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if(!reduce) raf = requestAnimationFrame(frame);
  }

  function isDark(){ return root.getAttribute('data-theme') !== 'light'; }
  function start(){ if(running) return; running = true; size(); if(!stars.length) seed(); last = 0; raf = requestAnimationFrame(frame); }
  function stop(){ running = false; if(raf){ cancelAnimationFrame(raf); raf = 0; } ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); }

  window.addEventListener('resize', function(){ if(running){ size(); if(reduce) requestAnimationFrame(frame); } }, { passive:true });
  document.addEventListener('visibilitychange', function(){ if(document.hidden) stop(); else if(isDark()) start(); });
  new MutationObserver(function(){ isDark() ? start() : stop(); }).observe(root, { attributes:true, attributeFilter:['data-theme'] });

  /* letters fly in every section except the hero: on whenever the hero is scrolled out of view */
  var hero = document.querySelector('.hero');
  if(hero && 'IntersectionObserver' in window){
    new IntersectionObserver(function(es){ lettersOn = !es[0].isIntersecting; if(lettersOn && !nextLetter) nextLetter = performance.now() + 300; }).observe(hero);
  } else { lettersOn = true; }
  var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  fontsReady.then(function(){ letterSprites = buildLetters(); });

  if(!stars.length) seed();
  if(isDark()) start();
})();
