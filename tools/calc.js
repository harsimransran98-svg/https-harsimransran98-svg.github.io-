// No-show cost calculator. All maths runs locally; nothing is sent anywhere.
// Output is written with textContent only (no innerHTML).
(() => {
  const $ = id => document.getElementById(id);
  const ins = { val: $('val'), ns: $('ns'), wk: $('wk'), rc: $('rc') };
  let cur = 'USD';
  const shown = { year: 0, month: 0, chairs: 0, back: 0 };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof window.gsap !== 'undefined';

  const money = v => new Intl.NumberFormat('en-US', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(Math.round(v));
  const int = v => new Intl.NumberFormat('en-US').format(Math.round(v));
  const fill = el => el.style.setProperty('--p', ((el.value - el.min) / (el.max - el.min) * 100) + '%');

  function paint() {
    $('year').textContent = money(shown.year);
    $('month').textContent = money(shown.month);
    $('chairs').textContent = int(shown.chairs);
    $('back').textContent = money(shown.back);
  }

  function update() {
    const val = +ins.val.value, ns = +ins.ns.value, wk = +ins.wk.value, rc = +ins.rc.value;
    Object.values(ins).forEach(fill);
    $('valO').textContent = money(val);
    $('nsO').textContent = ns;
    $('wkO').textContent = wk;
    $('rcO').textContent = rc + '%';
    const chairs = ns * wk, year = chairs * val, target = { year, month: year / 12, chairs, back: year * rc / 100 };
    $('barI').style.width = rc + '%';
    if (hasGsap && !reduce) gsap.to(shown, { ...target, duration: .6, ease: 'power3.out', overwrite: true, onUpdate: paint });
    else { Object.assign(shown, target); paint(); }

    const msg = `Hi Bazozo, I used your no-show calculator. No-shows cost my clinic about ${money(year)} a year (${ns} a week at ${money(val)}). I'd like to see how a booking app with deposits, reminders and a waitlist would work for us.`;
    $('wa').href = 'https://wa.me/917347500770?text=' + encodeURIComponent(msg);
    $('mail').href = 'mailto:hello@bazozo.in?subject=' + encodeURIComponent('No-show calculator') + '&body=' + encodeURIComponent(msg);
  }

  Object.values(ins).forEach(el => el.addEventListener('input', update));
  $('cur').addEventListener('click', e => {
    const b = e.target.closest('button[data-c]'); if (!b) return;
    cur = b.dataset.c;
    $('cur').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    update();
  });
  update();

  if (!hasGsap || reduce) return;
  // smooth scroll
  if (window.Lenis) { const lenis = new Lenis({ lerp: .1 }); const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();
  mm.add({ desk: '(min-width: 861px)', mob: '(max-width: 860px)' }, ctx => {
    const y = ctx.conditions.desk ? 40 : 20;
    gsap.from('.hero > *', { y, opacity: 0, duration: .9, stagger: .08, ease: 'power3.out' });
    gsap.from('.inputs, .result', { y, opacity: 0, duration: .9, stagger: .12, delay: .25, ease: 'power3.out' });
    gsap.utils.toArray('.fixes li, .cta').forEach(el => gsap.from(el, { y, opacity: 0, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
    if (ctx.conditions.desk) {   // magnetic buttons, desktop only
      document.querySelectorAll('.btn').forEach(btn => {
        const mx = gsap.quickTo(btn, 'x', { duration: .4, ease: 'power3' }), my = gsap.quickTo(btn, 'y', { duration: .4, ease: 'power3' });
        btn.addEventListener('mousemove', e => { const r = btn.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * .25); my((e.clientY - r.top - r.height / 2) * .35); });
        btn.addEventListener('mouseleave', () => { mx(0); my(0); });
      });
    }
  });
})();
