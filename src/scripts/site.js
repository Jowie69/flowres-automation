import profile from '../data/profile.json';
import { localAnswer } from './answers.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/* header */
const head = $('#head'), menu = $('.menu'); let lastY = scrollY;
const solidFrom = () => (document.body.classList.contains('home') ? ($('#hero')?.offsetHeight ?? 400) - 90 : 60);
const onScroll = () => { const y = scrollY; head.classList.toggle('solid', y > solidFrom()); head.classList.toggle('away', y > lastY + 2 && y > 500 && !head.classList.contains('open')); if (Math.abs(y - lastY) > 2) lastY = y; };
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const setMenu = (on) => { head.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); menu.textContent = on ? 'Close' : 'Menu'; document.body.style.overflow = on ? 'hidden' : ''; };
menu.addEventListener('click', () => setMenu(!head.classList.contains('open')));
$$('#nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

/* headings that unpack: their letter width follows the scroll */
const stretch = $$('[data-stretch]');
if (!still && stretch.length) {
  const run = () => stretch.forEach((el) => { const r = el.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50) return; el.style.setProperty('--w', (66 + 50 * clamp((innerHeight - r.top) / (innerHeight * .55))).toFixed(1)); });
  addEventListener('scroll', () => requestAnimationFrame(run), { passive: true }); run();
}
const big = $('#bigname');
if (big && !still) { const ls = [...big.children]; big.parentElement.addEventListener('pointermove', (e) => ls.forEach((l) => { const r = l.getBoundingClientRect(); l.style.setProperty('--lw', 100 - 38 * clamp(1 - Math.abs(e.clientX - r.left - r.width / 2) / 260)); })); big.parentElement.addEventListener('pointerleave', () => ls.forEach((l) => l.style.removeProperty('--lw'))); }

const drift = $('[data-drift]');
if (drift && !still) addEventListener('pointermove', (e) => { drift.style.transform = `translate(${((e.clientX / innerWidth - .5) * -26).toFixed(1)}px, ${((e.clientY / innerHeight - .5) * -18).toFixed(1)}px)`; }, { passive: true });

/* videos load and play only while visible */
const vio = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting: on }) => { if (on && !still) v.play().catch(() => {}); else v.pause(); }), { rootMargin: '80px' });
$$('video[data-lazy]').forEach((v) => vio.observe(v));

/* route progress */
const route = $('#route');
if (route) { const run = () => { const r = route.getBoundingClientRect(); route.style.setProperty('--p', still ? 1 : clamp((innerHeight * .82 - r.top) / (r.height + innerHeight * .3)).toFixed(4)); route.style.setProperty('--len', r.height); }; addEventListener('scroll', () => requestAnimationFrame(run), { passive: true }); addEventListener('resize', run); run(); }

/* Calendly, loaded only when asked for */
let cal;
const loadCal = () => (cal ??= new Promise((ok, no) => { const c = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'https://assets.calendly.com/assets/external/widget.css' }); const s = Object.assign(document.createElement('script'), { src: 'https://assets.calendly.com/assets/external/widget.js', onload: ok, onerror: no }); document.head.append(c, s); }));
document.addEventListener('click', async (e) => {
  const a = e.target.closest('[data-calendly]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault();
  try { await loadCal(); window.Calendly.initPopupWidget({ url: `${profile.calendly}?hide_gdpr_banner=1&primary_color=0a3cff` }); } catch { window.open(profile.calendly, '_blank', 'noopener'); }
});

/* previews */
const dlg = $('#box-dialog'), body = $('#dlg-body');
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-shot],[data-drive]'); if (!b) return;
  $('#dlg-title').textContent = b.dataset.title; body.replaceChildren();
  if (b.dataset.drive) body.append(Object.assign(document.createElement('iframe'), { src: `https://drive.google.com/file/d/${b.dataset.drive}/preview`, allow: 'autoplay; fullscreen', allowFullscreen: true, title: b.dataset.title }));
  else body.append(Object.assign(document.createElement('img'), { src: b.dataset.shot, alt: b.dataset.title }));
  if (b.dataset.about) body.append(Object.assign(document.createElement('p'), { className: 'cap', textContent: b.dataset.about }));
  dlg.showModal();
});
$('[data-dlg-close]').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener('close', () => body.replaceChildren());

/* brief */
const send = (via, text, note) => {
  if (via === 'email') location.href = `mailto:${profile.email}?subject=${encodeURIComponent('Project brief')}&body=${encodeURIComponent(text)}`;
  else window.open(`${profile.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  if (note) note.textContent = via === 'email' ? `Your email app should be open with the brief. If not, write to ${profile.email}.` : `WhatsApp should be open with the brief. If not, message ${profile.phoneDisplay}.`;
};
const brief = $('#brief');
brief?.addEventListener('submit', (e) => { e.preventDefault(); const d = new FormData(brief); const text = `Hi Jowie, I'm ${d.get('name')}.\n\nI need: ${d.get('need')}${d.get('details') ? `\n\n${d.get('details')}` : ''}`; send(e.submitter?.value ?? 'whatsapp', text, $('.note', brief)); });

/* pack your box */
const list = $('#pack-list');
if (list) {
  const ul = $('#crate-items'), n = $('#crate-n'), artEl = $('#crate-art');
  const picked = () => $$('input:checked', list).map((i) => i.value);
  const draw = () => { const p = picked(); n.textContent = p.length ? `${p.length} item${p.length > 1 ? 's' : ''}` : 'Empty'; ul.replaceChildren(...(p.length ? p.map((x) => Object.assign(document.createElement('li'), { textContent: x })) : [Object.assign(document.createElement('li'), { className: 'none', textContent: 'Nothing packed yet. Tick an item and it drops in here.' })])); };
  const bump = () => { artEl.classList.remove('bump'); void artEl.getBoundingClientRect(); artEl.classList.add('bump'); };
  list.addEventListener('change', (e) => {
    if (!e.target.checked || still) return draw();
    const a = e.target.closest('label').querySelector('b').getBoundingClientRect(), b = artEl.getBoundingClientRect(), f = Object.assign(document.createElement('div'), { className: 'fly', textContent: e.target.value }); document.body.append(f);
    const x = b.left + b.width / 2 - f.offsetWidth / 2, y = clamp(b.top + b.height * .35, -80, innerHeight + 80);
    f.animate([{ transform: `translate(${a.left}px,${a.top}px)` }, { transform: `translate(${(a.left + x) / 2}px,${Math.min(a.top, y) - 90}px) rotate(5deg)`, offset: .5 }, { transform: `translate(${x}px,${y}px) scale(.35) rotate(-8deg)` }], { duration: 620, easing: 'cubic-bezier(.4,.1,.5,1)' }).onfinish = () => { f.remove(); draw(); bump(); };
  });
  draw();
  $('#ship').addEventListener('click', () => { const p = picked(); if (p.length) brief.elements.need.value = p.join(', '); $('#contact').scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); setTimeout(() => brief.elements[p.length ? 'name' : 'need'].focus({ preventScroll: true }), 700); });
}

/* work filters */
const filters = $('.filters');
filters?.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $$('button', filters).forEach((x) => x.setAttribute('aria-pressed', x === b)); $$('[data-field]').forEach((c) => { c.hidden = b.value !== 'all' && c.dataset.field !== b.value; c.style.display = c.hidden ? 'none' : ''; }); });

/* Kahon */
const chat = $('#chat'), log = $('#chat-log'), form = $('#chat-form'), input = $('#chat-in'), kahon = $('.kahon'), hi = $('#kahon-hi'), kbtn = $('.kahon-btn');
const history = []; let busy = false, greeted = false;
const ACTIONS = {
  book: ['Book a free call', { href: profile.calendly, 'data-calendly': '' }], whatsapp: ['WhatsApp Jowie', { href: profile.whatsapp, target: '_blank', rel: 'noopener' }],
  email: ['Email Jowie', { href: `mailto:${profile.email}` }], messenger: ['Messenger', { href: profile.messenger, target: '_blank', rel: 'noopener' }],
  automation: ['See AI automation', { href: '/ai-automation' }], ugc: ['See AI UGC', { href: '/ai-ugc' }], web: ['See websites and systems', { href: '/web-systems-games' }], work: ['See all work', { href: '/work' }], game: ['Play the game', { href: '/web-systems-games#play' }],
};
const add = (text, who) => { const m = Object.assign(document.createElement('div'), { className: `msg ${who}`, textContent: text }); log.append(m); log.scrollTop = log.scrollHeight; return m; };
const acts = (keys) => { const good = keys.filter((k) => ACTIONS[k]); if (!good.length) return; const d = Object.assign(document.createElement('div'), { className: 'acts' }); good.slice(0, 3).forEach((k) => { const a = document.createElement('a'); a.textContent = ACTIONS[k][0]; Object.entries(ACTIONS[k][1]).forEach(([n, v]) => a.setAttribute(n, v)); d.append(a); }); log.append(d); log.scrollTop = log.scrollHeight; };
const asks = (qs) => { const d = Object.assign(document.createElement('div'), { className: 'acts ask' }); qs.forEach((q) => { const b = Object.assign(document.createElement('button'), { type: 'button', textContent: q }); b.addEventListener('click', () => { d.remove(); ask(q); }); d.append(b); }); log.append(d); };
const type = (el, text) => new Promise((done) => { if (still) { el.textContent = text; return done(); } let i = 0; const go = () => { i += 3; el.textContent = text.slice(0, i); log.scrollTop = log.scrollHeight; if (i < text.length) requestAnimationFrame(go); else done(); }; go(); });
const parse = (raw) => { const keys = []; const text = raw.replace(/\[\[\s*([a-z]+)\s*\]\]/gi, (_, k) => { keys.push(k.toLowerCase()); return ''; }).replace(/\*\*/g, '').trim(); return { text, keys }; };

async function ask(q) {
  if (busy || !q.trim()) return; busy = true; $('.acts.ask', log)?.remove();
  add(q, 'me'); history.push({ role: 'user', content: q }); const m = add('', 'bot'); m.classList.add('wait');
  let raw;
  try {
    const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-8) }), signal: AbortSignal.timeout(25000) });
    if (!r.ok) throw 0; raw = (await r.json()).reply; if (!raw) throw 0;
  } catch { raw = localAnswer(q); }
  const { text, keys } = parse(raw); m.classList.remove('wait'); history.push({ role: 'assistant', content: text });
  await type(m, text); acts(keys); busy = false;
}
const openChat = () => {
  chat.hidden = false; hi.hidden = true; kahon.classList.add('on'); kbtn.setAttribute('aria-expanded', 'true'); document.body.classList.add('shipped');
  if (!greeted) { greeted = true; add("Hi, I'm Kahon, Jowie's AI assistant. I can tell you what he builds, show you his work or help you book a call. What are you planning?", 'bot'); asks(['What can Jowie build for me?', 'How much does it cost?', 'How long does it take?', 'Book a call']); }
  if (matchMedia('(hover: hover)').matches) input.focus();
};
const closeChat = () => { chat.hidden = true; kahon.classList.remove('on'); kbtn.setAttribute('aria-expanded', 'false'); kbtn.focus({ preventScroll: true }); dispatchEvent(new Event('scroll')); };
document.addEventListener('click', (e) => { if (!e.target.closest('[data-chat-open]')) return; if (chat.hidden) openChat(); else closeChat(); });
$('[data-chat-close]').addEventListener('click', closeChat);
addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (!chat.hidden) closeChat(); if (head.classList.contains('open')) setMenu(false); });
form.addEventListener('submit', (e) => { e.preventDefault(); const q = input.value; input.value = ''; ask(q); });
let told = false; try { told = !!sessionStorage.getItem('kahon-hi'); } catch {}
if (!told) addEventListener('scroll', function f() { if (scrollY < innerHeight * 2.2) return; removeEventListener('scroll', f); if (!chat.hidden) return; hi.hidden = false; try { sessionStorage.setItem('kahon-hi', '1'); } catch {} setTimeout(() => { hi.hidden = true; }, 6000); }, { passive: true });
const pupils = $('.pupils'), eyes = $('.kahon-btn svg');
if (!still) addEventListener('pointermove', (e) => { const r = eyes.getBoundingClientRect(), a = Math.atan2(e.clientY - r.top - r.height * .6, e.clientX - r.left - r.width / 2); pupils.setAttribute('transform', `translate(${(Math.cos(a) * 2.6).toFixed(2)} ${(Math.sin(a) * 2.6).toFixed(2)})`); }, { passive: true });
