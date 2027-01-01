/* Accessibility page: a sample shop used in four ways, and a first look at the law. Text is only ever set with textContent. */
(() => {
'use strict';
const { $, $$, mk, still } = BZ, shop = $('#shop'), ears = $('#ears'), say = $('#say'), fixB = $('#fix'); let m = 'see', ok = false, timer = 0;
const SAY = {
  see: ['It looks tidy. Pale text, no labels, and a red dot that explains nothing. Now try it another way.', 'The same shop after the repair: labels, a clear price, and an error that says what to do.'],
  blur: ['The price, the field names and the button have almost disappeared. People with weak sight see pages like this every day.', 'Still blurred, and you can still read the price and press Pay.'],
  keys: ['The Tab key was pressed four times. Nothing shows where you are, so you cannot pay.', 'A blue outline shows each step: e-mail, card, pay. No mouse needed.'],
  ears: ['This is what a screen reader says out loud. Which button pays?', 'The same page, read aloud. Now it makes sense.'],
};
const READ = [['Image, I M G 4471 dot J P G.', 'Text, 240.', 'Edit, blank.', 'Edit, blank.', 'Button.', 'Link.'], ['Coffee for a year, one bag a month. 240 dollars.', 'E-mail. Edit.', 'Card number. Edit.', 'Error. This card number is too short. It needs 16 digits.', 'Pay 240 dollars. Button.', 'Use a gift card. Link.']];
function run() {
  clearInterval(timer); shop.dataset.m = m; shop.classList.toggle('ok', ok); say.textContent = SAY[m][+ok]; const K = $$('[data-k]', shop); K.forEach(k => k.classList.remove('at'));
  if (m === 'keys') { let i = 0; const go = () => { K.forEach((k, n) => k.classList.toggle('at', n === i % K.length)); i++; }; go(); if (!still) timer = setInterval(go, 1100); }
  if (m === 'ears') { ears.replaceChildren(...READ[+ok].map(t => mk('p', null, t))); const P = $$('p', ears); if (still) P.forEach(p => p.classList.add('now')); else { let i = 0; const go = () => { P.forEach((p, n) => p.classList.toggle('now', n === i % P.length)); i++; }; go(); timer = setInterval(go, 1300); } }
}
$$('#modes button').forEach((b, i, all) => b.addEventListener('click', () => { m = b.dataset.m; all.forEach(x => x.setAttribute('aria-pressed', String(x === b))); run(); }));
fixB.addEventListener('click', () => { ok = !ok; fixB.setAttribute('aria-pressed', String(ok)); run(); }); run();

const A = {}, H = $('#lawH'), P = $('#lawP');
function law() {
  const { who, size, money } = A; if (!who) return;
  if (who === 'biz') { H.textContent = 'Probably not as an online shop'; P.textContent = 'The European rules for online shops cover sales to consumers. If you only sell to companies, they most likely do not reach you. Large buyers and public bodies often ask for an accessible product in their contracts, so it can still decide a sale.'; return; }
  const us = ' In the US, any business that serves the public can be sued over its website, and there is no lower limit on size.';
  if (who === 'us') { H.textContent = 'In the US, yes, it can'; P.textContent = 'Courts have applied the Americans with Disabilities Act to the websites of businesses that serve the public, and size does not protect you. Online shops are sued most often. Repair the checkout first.'; return; }
  if (!size || !money) { H.textContent = 'Two more answers'; P.textContent = 'The European rules have an exception for very small service businesses, so size matters here.'; return; }
  const micro = size === 'small' && money === 'small';
  H.textContent = micro ? 'In the EU, you are probably exempt' : 'In the EU, it most likely applies'; P.textContent = (micro ? 'The European Accessibility Act leaves out service businesses with fewer than 10 people and no more than €2 million a year. Online selling counts as a service. The exception ends when you grow past either limit, and it does not cover some products, such as computers and e-readers.' : 'The European Accessibility Act covers online shops that sell to consumers in the EU, including shops based outside it. Your pages and checkout must be usable by people with disabilities, and you must explain in public how you meet the rules.') + (who === 'both' ? us : '');
}
$$('[data-q]').forEach(box => $$('button', box).forEach((b, i, all) => { b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => { A[box.dataset.q] = b.dataset.v; all.forEach(x => x.setAttribute('aria-pressed', String(x === b))); law(); }); }));
})();
