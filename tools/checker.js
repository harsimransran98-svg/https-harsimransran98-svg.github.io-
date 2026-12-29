/* Chrome extension 2027 checker. Runs only in the visitor's browser: nothing is uploaded or stored.
   Everything from the manifest is shown with textContent, never innerHTML. */
(() => {
'use strict';
const { $, $$, mk, still, hasG } = BZ;

/* ---------- reading the file ---------- */
/* swaps comments for spaces (same length, so line numbers stay right); text in quotes is left alone */
function plainJson(s) {
  let out = '', i = 0, had = false;
  while (i < s.length) {
    if (s[i] === '"') { let j = i + 1; while (j < s.length && s[j] !== '"' && s[j] !== '\n') j += s[j] === '\\' ? 2 : 1; out += s.slice(i, j + 1); i = j + 1; }
    else if (s[i] === '/' && (s[i + 1] === '/' || s[i + 1] === '*')) { had = true; const line = s[i + 1] === '/', e = s.indexOf(line ? '\n' : '*/', i + 2), j = e < 0 ? s.length : line ? e : e + 2; out += s.slice(i, j).replace(/[^\n]/g, ' '); i = j; }
    else out += s[i++];
  }
  return { text: out, had };
}
function read(raw) {
  const src = raw.replace(/^\uFEFF/, ''); if (!src.trim()) return {};
  const { text, had } = plainJson(src);
  try { const m = JSON.parse(text); if (!m || typeof m !== 'object' || Array.isArray(m)) return { err: 'This is not a manifest. It should start with { and end with }.' }; if (!['manifest_version', 'permissions', 'background', 'content_scripts', 'action', 'browser_action'].some(k => k in m)) return { err: 'This looks like another JSON file. Look for manifest.json in the main folder of the extension.' }; return { m, had }; }
  catch (e) { const at = /position (\d+)/.exec(e.message), n = at ? text.slice(0, +at[1]).split('\n').length : /unexpected end/i.test(e.message) ? text.trimEnd().split('\n').length : 0; return { err: n ? `The text breaks at line ${n} or just above it. Look for a missing or extra comma, quote or bracket.` : 'The text is not complete. Check that you copied the whole file.' }; }
}

/* ---------- the rules ---------- */
const list = v => Array.isArray(v) ? v.filter(x => typeof x === 'string') : [], obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : null;
const isHost = p => /^(<all_urls>$|(\*|https?|wss?|ftp|file):\/\/)/.test(p), isWide = p => /^(<all_urls>$|(\*|https?):\/\/\*\/)/.test(p);
const short = a => a.slice(0, 4).map(x => x.length > 40 ? x.slice(0, 39) + '…' : x).join(', ') + (a.length > 4 ? ` and ${a.length - 4} more` : '');
const WHY = { tabs: 'page addresses and titles', history: 'browsing history', cookies: 'cookies', webRequest: 'web traffic', debugger: 'full control of a tab', management: 'other extensions', proxy: 'the internet connection', privacy: 'privacy settings', nativeMessaging: 'programs on the computer', clipboardRead: 'the clipboard', downloads: 'downloads', bookmarks: 'bookmarks', topSites: 'most visited sites', browsingData: 'deleting browsing data', desktopCapture: 'the screen', tabCapture: 'the screen of a tab', pageCapture: 'saved pages', geolocation: 'location', identity: 'sign-in', 'identity.email': 'the e-mail address', contentSettings: 'site settings', userScripts: 'user scripts' };
const PERSONAL = ['history', 'cookies', 'webRequest', 'clipboardRead', 'geolocation', 'identity.email', 'bookmarks', 'topSites', 'desktopCapture', 'tabCapture', 'pageCapture'];

/* lvl: stop = blocks an update or the extension itself, fix = likely trouble, look = worth a look */
function check(raw, a) {
  const r = read(raw), f = [], add = (lvl, t, d) => f.push({ lvl, t, d });
  let m = r.m, sees = [];
  if (m) {
    const v = m.manifest_version, v3 = v === 3, perms = list(m.permissions), opt = list(m.optional_permissions), hosts = [...list(m.host_permissions), ...perms.filter(isHost)], scripts = Array.isArray(m.content_scripts) ? m.content_scripts.filter(obj) : [], cs = scripts.flatMap(c => list(c.matches));
    if (v === 2) add('stop', 'It is still on Manifest V2', 'Google removed all remaining Manifest V2 extensions from the store on August 31, 2026, and current Chrome no longer runs them. Move it to Manifest V3 first.');
    else if (!v3) add('stop', 'The manifest version is missing or wrong', 'Set "manifest_version": 3, as a number without quotes.');
    if (r.had) add('fix', 'There are comments in the file', 'Remove every // and /* */ comment before you upload. The store expects plain JSON.');
    /* basics */
    const msg = s => typeof s === 'string' && /__MSG_\w+__/.test(s);
    if (typeof m.name !== 'string' || !m.name.trim()) add('stop', 'The name is missing', 'Add a "name" of up to 75 characters.');
    else if (!msg(m.name) && m.name.length > 75) add('stop', 'The name is too long', `It has ${m.name.length} characters. The limit is 75.`);
    const ver = m.version, parts = typeof ver === 'string' && /^\d+(\.\d+){0,3}$/.test(ver) ? ver.split('.') : null;
    if (ver == null) add('stop', 'The version number is missing', 'Add one, for example "version": "1.0.0". Raise it with every update.');
    else if (!parts || parts.some(x => +x > 65535 || (x.length > 1 && x[0] === '0')) || parts.every(x => +x === 0)) add('stop', 'The version number is not valid', 'Use one to four numbers with dots, such as 2.4.1. No letters, no leading zeros, and nothing above 65535.');
    if (typeof m.description !== 'string' || !m.description.trim()) add('stop', 'The description is missing', 'The store rejects a blank description. Add one of up to 132 characters.');
    else if (!msg(m.description) && m.description.length > 132) add('stop', 'The description is too long', `It has ${m.description.length} characters. The limit is 132.`);
    if ([m.name, m.description].some(msg) && !m.default_locale) add('stop', 'The default language is missing', 'The name or description is translated, so the file also needs "default_locale", for example "en".');
    if (!obj(m.icons) || !m.icons['128']) add('fix', 'There is no 128 × 128 icon', 'Add one under "icons". The store and the install window use it.');
    /* Manifest V2 leftovers and settings Chrome refuses */
    if (v3) {
      const old = ['browser_action', 'page_action'].filter(k => k in m); if (old.length) add('stop', 'The toolbar button uses the old setting', `Replace ${old.join(' and ')} with "action". The button does not work without it.`);
      const bg = obj(m.background);
      if (bg && !bg.service_worker) add('stop', 'The background code uses the old setting', 'Chrome needs "background": { "service_worker": "…" }. The code usually has to change too, because it no longer runs all the time.');
      const lost = perms.filter(isHost); if (lost.length) add('stop', 'Website access is in the wrong place', `Move ${short(lost)} from "permissions" to "host_permissions". Chrome ignores it where it is now.`);
      if (perms.includes('webRequestBlocking')) add('stop', 'It asks for webRequestBlocking', 'This now works only for extensions a company installs by policy. Use declarativeNetRequest instead.');
      if (Array.isArray(m.web_accessible_resources) && m.web_accessible_resources.some(x => typeof x === 'string')) add('stop', 'Shared files use the old list', 'Each entry in "web_accessible_resources" now needs its own "resources" and "matches".');
      const csp = m.content_security_policy;
      if (typeof csp === 'string') add('stop', 'The security policy uses the old form', 'It has to be an object with "extension_pages" inside.');
      else if (obj(csp) && typeof csp.extension_pages === 'string') {
        const bad = [], local = [];
        csp.extension_pages.split(';').map(d => d.trim().split(/\s+/)).filter(d => /^(script-src(-elem)?|object-src|worker-src)$/i.test(d[0])).forEach(d => d.slice(1).forEach(s => { if (/^'(self|none|wasm-unsafe-eval)'$/i.test(s)) return; (/^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(s) ? local : bad).push(s); }));
        if (bad.length) add('stop', 'The security policy allows outside code', `Remove ${short([...new Set(bad)])}. Chrome refuses to install an extension with these.`);
        if (local.length) add('fix', 'A test address is still in the security policy', `Remove ${short([...new Set(local)])} before you upload.`);
      }
    }
    /* what a reviewer looks at first */
    const wide = [...new Set([...hosts, ...cs].filter(isWide))];
    if (wide.length) add('fix', 'It can read every website', `${short(wide)} asks for access to all sites. Google says this makes reviews longer. List only the sites you need, or use activeTab.`);
    const strong = [...new Set(perms)].filter(p => Object.hasOwn(WHY, p));
    if (strong.length) add('look', `${strong.length === 1 ? 'One permission needs' : strong.length + ' permissions need'} a good reason`, `${strong.slice(0, 7).map(p => `${p} (${WHY[p]})`).join(', ')}${strong.length > 7 ? ` and ${strong.length - 7} more` : ''}. Remove any you do not use, and explain the rest in the dashboard.`);
    if (perms.includes('activeTab') && hosts.some(isWide)) add('look', 'activeTab is not needed here', 'It already has access to all sites. Keeping activeTab and dropping the wide access is the better trade, if your feature allows it.');
    sees = [...new Set([...perms, ...opt])].filter(p => PERSONAL.includes(p));
  }
  /* the answers */
  if (a.remote === 'yes') add('stop', 'It runs code from a server', 'Manifest V3 does not allow this. Put every script inside the extension and fetch only data.');
  if (a.remote === '?') add('look', 'Check for code from a server', 'Search your code for eval(, new Function( and script tags with a web address. None of them may run outside code.');
  if (a.data === 'yes' && a.told === 'no') add('stop', 'People are not told about their data', 'Since August 1, 2026 this is enforced: show clearly what you collect and get consent before you start.');
  if (a.data !== 'no' && a.told === '?') add('look', 'Check how people are told about their data', 'Install your own extension fresh. You should see what it collects before it collects anything.');
  if (a.data === '?') add('fix', 'Find out what data leaves the device', 'The January form asks this directly, and a wrong answer breaks the rules. Ask your developer for a list of every server it contacts.');
  if (a.data === 'no' && sees.length) add('fix', 'Check your “no data” answer', `It asks for ${short(sees)}. If any of that is sent anywhere, you cannot tick “I do not collect any user data”.`);
  if (a.link === 'no') add('stop', 'A privacy policy page is missing', 'Once the new form is mandatory, every update needs a public link to one, even if you collect nothing.');
  if (a.how === 'v1') add('stop', 'Your release script uses the old API', 'Move it to v2 before April 6, 2027. If you need more time, add acknowledgeDeprecation=true to each request. That works only until June 30.');
  if (a.how === '?') add('fix', 'Find out how your updates are sent', 'Search your release setup for “chromewebstore/v1.1”. If you find it, the April and June dates apply to you.');
  const rank = { stop: 0, fix: 1, look: 2 }; f.sort((x, y) => rank[x.lvl] - rank[y.lvl]);

  /* the four dates */
  const has = !!m, D = [
    a.data === 'yes' && a.told === 'no' ? ['bad', 'Not met. Tell people about their data.'] : a.data === 'no' ? sees.length ? ['mind', 'Check your “no data” answer.'] : ['ok', 'Nothing to show, as you collect no data.'] : a.data === 'yes' && a.told === 'yes' ? ['ok', 'You tell people. Collect only what you need.'] : a.data || a.told ? ['mind', a.data === '?' || a.told === '?' ? 'Find out first. See the list.' : 'Answer both data questions.'] : ['', 'Answer the data questions'],
    a.link === 'no' ? ['bad', 'You need a privacy policy page.'] : a.link === 'yes' && a.data === 'no' && !sees.length ? ['ok', 'Ready. Tick “I do not collect any user data”.'] : a.link === 'yes' && a.data === 'yes' ? ['ok', 'Page ready. Pick each type of data you collect.'] : a.link && a.data ? ['mind', 'Page ready. Be sure about your data first.'] : ['', 'Answer the data and privacy questions'],
    a.how === 'v1' ? ['bad', 'Your releases will be refused.'] : a.how === '?' ? ['mind', 'Find out how your updates are sent.'] : a.how ? ['ok', a.how === 'hand' ? 'Does not affect you. You upload by hand.' : 'Does not affect you. You are on v2.'] : ['', 'Answer how updates reach the store'],
    a.how === 'v1' ? ['bad', 'Your releases stop for good.'] : a.how === '?' ? ['mind', 'Find out how your updates are sent.'] : a.how ? ['ok', 'Does not affect you.'] : ['', 'Answer how updates reach the store']];
  return { f, D, err: r.err, has };
}

/* ---------- showing it ---------- */
const src = $('#src'), err = $('#err'), form = $('#form'), out = $('#out'), card = $('.card', out), KEYS = ['how', 'data', 'told', 'link', 'remote'];
const day = 864e5, now = new Date(), today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
const until = (y, mo, d) => { const n = Math.round((Date.UTC(y, mo - 1, d) - today) / day); return n > 1 ? `${n} days left` : n === 1 ? 'Tomorrow' : n === 0 ? 'Today' : 'In force'; };
const WHEN = [['aug', 'August 1, 2026', until(2026, 8, 1)], ['jan', 'January 2027', today < Date.UTC(2027, 0, 1) ? 'Next month' : 'Started'], ['apr', 'April 6, 2027', until(2027, 4, 6)], ['jun', 'June 30, 2027', until(2027, 6, 30)]];
if (today < Date.UTC(2026, 11, 1)) WHEN[1][2] = 'Coming';
const rows = WHEN.map(([k, d, w]) => { const li = mk('li'), t = mk('div'); t.append(mk('b', '', d), mk('span', 'left', w)); const s = mk('p'); li.append(t, s); $('#dates').append(li); const pad = $(`[data-pad="${k}"]`); pad.append(mk('span', 'tag', w)); return { li, s, pad }; });
const HEAD = { stop: 'Must be fixed', fix: 'Can cause trouble', look: 'Worth a look' };
let last = '', result = null;

function answers() { const a = {}; KEYS.forEach(k => { a[k] = form.elements[k].value || ''; }); if (a.data === 'no') a.told = 'yes'; return a; }
function run() {
  const a = answers(); $('[data-q="told"]').hidden = a.data === 'no';
  const c = result = check(src.value, a), n = KEYS.filter(k => a[k]).length, stop = c.f.filter(x => x.lvl === 'stop').length, fix = c.f.filter(x => x.lvl === 'fix').length, any = c.has || n > 0, full = c.has && n === KEYS.length;
  err.textContent = c.err || ''; $('#clear').hidden = !src.value; src.setAttribute('aria-invalid', String(!!c.err));
  const rest = [!c.has && 'add the manifest', n < KEYS.length && `answer ${KEYS.length - n} more question${KEYS.length - n > 1 ? 's' : ''}`].filter(Boolean).join(' and ');
  $('#outT').textContent = !any ? 'Your result appears here' : stop ? `Not ready: ${stop} thing${stop > 1 ? 's' : ''} to fix` : fix ? `Nearly: ${fix} thing${fix > 1 ? 's' : ''} to check` : full ? 'Looks ready' : 'Nothing wrong so far';
  $('#outP').textContent = !any ? 'Add the manifest or answer a question to begin.' : full ? 'Based on your manifest and answers. We did not read your code.' : `For the full result, ${rest}.`;
  card.dataset.s = !any ? '' : stop ? 'bad' : fix ? 'mind' : full ? 'ok' : '';
  c.D.forEach(([s, t], i) => { rows[i].li.dataset.s = rows[i].pad.dataset.s = s; rows[i].s.textContent = t; });
  const key = JSON.stringify(c.f); $('#acts').hidden = $('#tiny').hidden = !c.f.length;
  if (key === last) return; last = key;
  const seen = new Set($$('#found h4').map(h => h.textContent)), box = document.createDocumentFragment(), fresh = [];
  ['stop', 'fix', 'look'].forEach(l => { const g = c.f.filter(x => x.lvl === l); if (!g.length) return; const s = mk('div', 'grp ' + l), ul = mk('ul'); s.append(mk('h3', '', HEAD[l]), ul); g.forEach(x => { const li = mk('li'); li.append(mk('h4', '', x.t), mk('p', '', x.d)); ul.append(li); if (!seen.has(x.t)) fresh.push(li); }); box.append(s); });
  $('#found').replaceChildren(box);
  if (!still && fresh.length) gsap.from(fresh, { y: 14, opacity: 0, duration: .45, stagger: .04, ease: 'power3.out', clearProps: 'all' });
  $('#wa').href = 'https://wa.me/917347500770?text=' + encodeURIComponent('Hi Bazozo, I ran the 2027 extension check. It found:\n' + c.f.slice(0, 14).map(x => '- ' + x.t).join('\n') + '\nCan you help?');
  if (hasG) { clearTimeout(run.t); run.t = setTimeout(() => ScrollTrigger.refresh(), 300); }
}

let wait; src.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(run, 250); });
form.addEventListener('change', e => { if (e.target.type === 'radio') run(); }); form.addEventListener('submit', e => e.preventDefault());
const put = t => { src.value = t; src.scrollTop = 0; run(); };
async function take(f) {
  if (!f) return;
  if (/\.(zip|crx)$/i.test(f.name)) { err.textContent = 'That is the whole package. Open it and choose the file manifest.json inside.'; return; }
  if (f.size > 3e5) { err.textContent = 'That file is too big to be a manifest. Choose manifest.json.'; return; }
  try { put(await f.text()); } catch { err.textContent = 'This file could not be read. Paste the text instead.'; }
}
const file = $('#file'), drop = $('#drop'); $('#pick').addEventListener('click', () => file.click()); file.addEventListener('change', () => { take(file.files[0]); file.value = ''; });
/* dropping a file anywhere on the page works, and never makes the browser open it instead */
let deep = 0; const files = e => [...(e.dataTransfer?.types || [])].includes('Files');
addEventListener('dragenter', e => { if (files(e)) { deep++; drop.classList.add('over'); } }); addEventListener('dragleave', e => { if (files(e) && --deep <= 0) { deep = 0; drop.classList.remove('over'); } });
addEventListener('dragover', e => { if (files(e)) e.preventDefault(); }); addEventListener('drop', e => { if (!files(e)) return; e.preventDefault(); deep = 0; drop.classList.remove('over'); take(e.dataTransfer.files[0]); });
$('#clear').addEventListener('click', () => { put(''); src.focus(); });
$('#demo').addEventListener('click', () => put(JSON.stringify({ manifest_version: 3, name: 'Example Price Watcher', version: '2.4.1', description: 'Watches product prices and tells you when they drop.', icons: { 48: 'icon48.png', 128: 'icon128.png' }, browser_action: { default_popup: 'popup.html' }, background: { scripts: ['background.js'] }, permissions: ['storage', 'tabs', 'cookies', 'https://shop.example.com/*'], content_scripts: [{ matches: ['<all_urls>'], js: ['content.js'] }] }, null, 2)));
const copy = $('#copy'); copy.addEventListener('click', async () => {
  const t = 'Chrome extension check for 2027\n\n' + ['stop', 'fix', 'look'].map(l => { const g = result.f.filter(x => x.lvl === l); return g.length ? HEAD[l].toUpperCase() + '\n' + g.map(x => `- ${x.t}. ${x.d}`).join('\n') + '\n' : ''; }).filter(Boolean).join('\n') + '\nMade with bazozo.in/tools/chrome-extension-checker.html\n';
  let ok = true; try { await navigator.clipboard.writeText(t); } catch { ok = false; } copy.textContent = ok ? 'Copied' : 'Copying is blocked here'; setTimeout(() => { copy.textContent = 'Copy the fix list'; }, 1800);
});
run();

/* ---------- the pads: they land one by one, then lean with the scroll ---------- */
if (!still) {
  const pads = $$('.pad'); gsap.from(pads, { y: -90, rotation: i => [-26, 18, -16, 22][i], opacity: 0, duration: .9, stagger: .09, ease: 'back.out(1.5)', delay: .15 });
  gsap.matchMedia().add('(min-width:901px)', () => { gsap.to('.pads', { yPercent: 12, rotation: 2.5, ease: 'none', scrollTrigger: { trigger: '.ck-hero', start: 'top top', end: 'bottom top', scrub: 1 } }); });
}
})();
