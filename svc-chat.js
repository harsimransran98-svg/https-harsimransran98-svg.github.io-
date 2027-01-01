/* ChatGPT page: a sample conversation with and without a connection, and the rules for what it may do. Text is only ever set with textContent. */
(() => {
'use strict';
const { $, $$, mk, still } = BZ, chat = $('#chat'), conn = $('#conn'), asks = $('#asks'); let on = false, cur = 0, T = [];
const Q = [
  { q: 'Where is order 4471?', no: 'I cannot see your orders. Please check with the shop, or look for a tracking e-mail.', t: ['Looked up order 4471', 'Asked the courier for its position'], a: 'It left the warehouse yesterday and arrives on Thursday before 1 pm.', c: [['Order', '4471'], ['Items', '2'], ['Status', 'On its way']] },
  { q: 'Can we send 200 blue mugs by Friday?', no: 'That depends on your stock and your delivery times, and I do not have those.', t: ['Checked stock for “blue mug”', 'Checked the delivery calendar'], a: 'You can send 140 by Friday. The other 60 arrive from the supplier on Monday.', c: [['In stock', '140'], ['Arriving Monday', '60'], ['Last pick-up', 'Thursday 4 pm']] },
  { q: 'Who has not paid us this month?', no: 'I do not have your invoices. You could open your accounting software and filter by “overdue”.', t: ['Read overdue invoices'], a: 'Three customers, $8,240 in total. The oldest is 19 days late. Should I write the reminders for you to check?', c: [['Harbour Cafe', '$4,100'], ['Field & Sons', '$2,900'], ['Studio Nine', '$1,240']] },
];
function play() {
  T.forEach(clearTimeout); T = []; const s = Q[cur], L = [mk('p', 'ch-u', s.q)]; $('#chS').textContent = on ? 'Connected to: orders, stock, invoices' : 'Not connected';
  if (on) { s.t.forEach(x => L.push(mk('p', 'ch-t', x))); L.push(mk('p', 'ch-a', s.a)); const d = mk('dl', 'ch-c'); s.c.forEach(([a, b]) => d.append(mk('dt', null, a), mk('dd', null, b))); L.push(d); } else L.push(mk('p', 'ch-a', s.no));
  if (still) { chat.replaceChildren(...L); return; }
  chat.replaceChildren(); L.forEach((n, i) => T.push(setTimeout(() => { chat.append(n); gsap.from(n, { y: 16, opacity: 0, duration: .5, ease: 'expo.out', clearProps: 'all' }); }, i * 520)));
}
Q.forEach((s, i) => { const b = mk('button', null, s.q); b.type = 'button'; b.setAttribute('aria-pressed', String(!i)); b.addEventListener('click', () => { cur = i; $$('button', asks).forEach(x => x.setAttribute('aria-pressed', String(x === b))); play(); }); asks.append(b); });
conn.addEventListener('click', () => { on = !on; conn.setAttribute('aria-pressed', String(on)); play(); }); play();

const R = [['refund', 'Give a refund', 1], ['addr', 'Change a delivery address', 2]], V = ['Never', 'Ask a person first', 'Allowed'], S = {}, out = $('#permP');
const W = { refund: ['It says that it cannot give refunds, and passes the message to your team.', 'It prepares the refund and waits. Nothing is paid until someone on your team presses yes.', 'It refunds the order at once and writes that in the log.'], addr: ['It does not touch the address.', 'It fills in the new address and waits for your team to confirm it.', 'It changes the address at once, because the order has not left yet.'] };
const tell = () => { out.textContent = `${W.refund[S.refund]} ${W.addr[S.addr]}`; };
R.forEach(([k, name, d]) => { S[k] = d; const f = mk('fieldset'), l = mk('legend', null, name), box = mk('div', 'tap'); V.forEach((v, i) => { const b = mk('button', null, v); b.type = 'button'; b.setAttribute('aria-pressed', String(i === d)); b.addEventListener('click', () => { S[k] = i; $$('button', box).forEach(x => x.setAttribute('aria-pressed', String(x === b))); tell(); }); box.append(b); }); f.append(l, box); $('#perm').append(f); }); tell();
})();
