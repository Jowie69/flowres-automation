import Lenis from 'lenis';
import profile from '../data/profile.json';
import { localAnswer } from './answers.js';
import { ask as askBot, reset } from './botpress.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), seg = (p, a, b) => clamp((p - a) / (b - a)), ease = (x) => x * x * (3 - 2 * x), out = (x) => 1 - (1 - x) ** 3, mix = (a, b, t) => a + (b - a) * t;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* smooth scrolling */
const lenis = still ? null : new Lenis({ lerp: .11, anchors: { offset: -90 }, autoRaf: false });
const goTo = (el) => (lenis ? lenis.scrollTo(el, { offset: -90 }) : el.scrollIntoView());

/* header */
const head = $('#head'), menu = $('.menu');
const setMenu = (on) => { head.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); menu.textContent = on ? 'Close' : 'Menu'; if (on) lenis?.stop(); else lenis?.start(); };
menu.addEventListener('click', () => setMenu(!head.classList.contains('open')));
$$('#nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

/* words rise into place */
const split = (el) => { const walk = (n) => { if (n.nodeType === 3) { const f = document.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach((w) => { if (!w.trim()) return f.append(w); const o = document.createElement('span'), i = document.createElement('span'); o.className = 'w'; i.textContent = w; o.append(i); f.append(o); }); n.replaceWith(f); } else [...n.childNodes].forEach(walk); }; [...el.childNodes].forEach(walk); return $$('.w > span', el); };
if (!still) {
  const rise = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); rise.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('[data-rise]').forEach((el) => { split(el).forEach((w, i) => w.style.setProperty('--i', i)); el.classList.add('rise'); rise.observe(el); });
}

/* scroll scenes: each one gets its own smoothed progress from 0 to 1 */
const scenes = [];
const scene = (el, from, to, run) => { if (el) scenes.push({ el, from, to, run, v: -1 }); };
const pinned = [(r) => -r.top, (r) => r.height - innerHeight], passing = (a, b) => [(r) => innerHeight * a - r.top, (r) => innerHeight * (a - b) + r.height];
const runScenes = () => scenes.forEach((s) => { const r = s.el.getBoundingClientRect(); if (s.v >= 0 && (r.bottom < -400 || r.top > innerHeight + 400)) return; const t = clamp(s.from(r) / Math.max(1, s.to(r))); const v = s.v < 0 || still ? t : s.v + (t - s.v) * .16; if (Math.abs(v - s.v) < .0002) return; s.v = v; s.run(v, r); });
const frame = (t) => { lenis?.raf(t); runScenes(); requestAnimationFrame(frame); };

/* glass walls */
let heroWall = null;
$$('canvas[data-wall]').forEach(async (cv) => { const { mount } = await import('./glass.js'); const w = mount(cv); if (!w) { cv.parentElement.style.backgroundImage = `url(${cv.dataset.wall})`; return; } if (cv.closest('#hero')) heroWall = w; else scene(cv.closest('.frame'), ...passing(.75, .55), (p) => w.set(ease(seg(p, .35, 1)))); });

/* home: opening */
const load = $('#load');
if (load) {
  let seen = false; try { seen = !!sessionStorage.getItem('jf-in'); sessionStorage.setItem('jf-in', '1'); } catch {}
  if (seen || still || scrollY > 60) load.remove();
  else { const n = $('#load-n'), t0 = performance.now(), ms = 900; const f = (t) => { const u = clamp((t - t0) / ms); n.textContent = String(Math.round(ease(u) * 100)).padStart(3, '0'); load.style.setProperty('--p', ease(u)); if (u < 1) return requestAnimationFrame(f); load.classList.add('go'); setTimeout(() => load.remove(), 900); }; requestAnimationFrame(f); }
}

/* home: the changing word */
const swap = $('#swap');
if (swap && !still) {
  const words = JSON.parse(swap.dataset.words); let i = words.length - 1;
  const letters = (w) => { const s = document.createElement('span'); [...w].forEach((c) => { const l = document.createElement('i'); l.innerHTML = c === ' ' ? '&nbsp;' : c; s.append(l); }); return s; };
  (async () => { await wait(2600); for (;;) { if (document.hidden || scrollY > innerHeight) { await wait(800); continue; }
    const old = letters(words[i]); swap.replaceChildren(old); i = (i + 1) % words.length; const n = old.children.length;
    [...old.children].forEach((l, k) => l.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${60 + k * 9}px, ${-14 + Math.sin(k * 2) * 26}px) rotate(${10 + k * 4}deg)`, opacity: 0 }], { duration: 520, delay: (n - 1 - k) * 34, easing: 'cubic-bezier(.5,0,.9,.4)', fill: 'forwards' }));
    await wait(420 + n * 34); const nw = letters(words[i]); swap.replaceChildren(nw);
    [...nw.children].forEach((l, k) => l.animate([{ transform: 'translateY(.9em) rotate(14deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 620, delay: k * 30, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' }));
    await wait(words[i] === 'business' ? 3600 : 2300); } })();
}

/* home: tiles join into one picture */
const hero = $('#hero');
if (hero && !still) {
  const t = $('#hero-t'), f = $('#hero-f'), q = $('#hero-ask'), say = $('#hero-say');
  scene(hero, ...pinned, (p) => {
    const a = seg(p, .02, .42), b = ease(seg(p, .1, .72)); t.style.transform = `translateY(${-a * 90}px)`; t.style.opacity = 1 - a; q.style.transform = `translateY(${a * 70}px)`; q.style.opacity = 1 - a * 1.3; q.style.pointerEvents = a > .5 ? 'none' : '';
    const mid = innerHeight * .46 - (f.offsetTop + f.offsetHeight / 2); f.style.transform = `translateY(${mid * b}px) scale(${1 + .06 * b})`; heroWall?.set(ease(seg(p, .2, .8))); const c = out(seg(p, .62, .9)); say.style.opacity = c; say.style.transform = `translateY(${(1 - c) * 50}px)`;
  });
}

/* home: statement */
const sayIn = $('[data-words-in]');
if (sayIn && !still) { const ws = split(sayIn), n = ws.length; scene(sayIn, ...passing(.9, .55), (p) => ws.forEach((w, i) => { const u = out(seg(p * 1.15, i / n * .8, i / n * .8 + .2)); w.style.transform = `translateY(${(1 - u) * 105}%) rotate(${(1 - u) * 9}deg)`; })); }

/* home: too many people */
const pain = $('#pain');
if (pain && !still) {
  const L = $('#pain-l'), R = $('#pain-r'), so = $('#pain-so'), X = $('#cross'), pills = $$('#pills li'), px = $$('#px i'), rnd = px.map((_, i) => (Math.sin(i * 91.7) * 43758.5) % 1).map(Math.abs);
  let spots = []; const measure = () => { const ul = pills[0].parentElement; spots = pills.map((el) => [ul.offsetWidth / 2 - el.offsetLeft - el.offsetWidth / 2, ul.offsetHeight / 2 - el.offsetTop - el.offsetHeight / 2]); }; measure(); document.fonts.ready.then(measure); addEventListener('resize', measure);
  scene(pain, ...pinned, (p) => {
    const w = innerWidth, h = innerHeight, small = w < 760, a = ease(seg(p, .02, .3)), z = ease(seg(p, .66, .8)), iw = mix(w * (small ? .8 : .62), w - (small ? 24 : 60), a), ih = mix(h * .42, h - (small ? 150 : 210), a);
    X.style.width = `${iw}px`; X.style.height = `${ih}px`; X.style.opacity = 1 - z; const dx = iw / 2 - 26, dy = ih / 2 - 26;
    L.style.transform = `translate(${-dx}px, ${-dy}px)`; R.style.transform = `translate(calc(-100% + ${dx - (small ? 60 : 130) * a}px), calc(-100% + ${dy}px))`; L.style.opacity = R.style.opacity = 1 - z;
    pills.forEach((el, i) => { const u = out(seg(p, .2 + i * .028, .3 + i * .028)), [cx, cy] = spots[i]; el.style.transform = `translate(${cx * z}px, ${cy * z + (1 - u) * 40}px) scale(${mix(.5, 1, u) * (1 - z)})`; el.style.opacity = u * (1 - z); });
    px.forEach((el, i) => { el.style.opacity = seg(p, .7 + rnd[i] * .14, .76 + rnd[i] * .14) * (.45 + rnd[i] * .55); }); const s = out(seg(p, .8, .92)); so.style.opacity = s; so.style.transform = `translate(-50%, -50%) scale(${mix(.8, 1, s)})`;
  });
}

/* home: stacked sheets */
const sheets = $$('.sheet');
if (sheets.length && !still) scene($('#services'), ...passing(1, 0), () => { if (innerWidth < 860) return sheets.forEach((s) => { s.firstElementChild.style.transform = ''; }); const tops = sheets.map((s) => s.getBoundingClientRect().top); sheets.forEach((s, i) => { let d = 0; for (let k = i + 1; k < sheets.length; k++) d += 1 - seg(tops[k], 110 + k * 16, innerHeight * .95); s.firstElementChild.style.transform = `scale(${1 - d * .035})`; s.firstElementChild.style.setProperty('--dim', d * .3); }); });

/* home: steps on a wheel */
const wheel = $('#wheel');
if (wheel && !still) { const li = $$('li', wheel); scene($('#how'), ...pinned, (p) => { const st = parseFloat(getComputedStyle(wheel).getPropertyValue('--step')) || 26, a = -seg(p, .06, .94) * st * 3; wheel.style.setProperty('--turn', `${a}deg`); li.forEach((l, i) => l.classList.toggle('on', Math.abs(a + i * st) < st / 2)); }); }

/* footer name leans toward the pointer */
const big = $('#bigname');
if (big && !still) { const ls = [...big.children]; big.parentElement.addEventListener('pointermove', (e) => ls.forEach((l) => { const r = l.getBoundingClientRect(); l.style.setProperty('--lw', 75 + 45 * clamp(1 - Math.abs(e.clientX - r.left - r.width / 2) / 260)); })); big.parentElement.addEventListener('pointerleave', () => ls.forEach((l) => l.style.removeProperty('--lw'))); }

/* videos load and play only while visible */
const vio = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting: on }) => { if (on && !still) v.play().catch(() => {}); else v.pause(); }), { threshold: .45 });
$$('video[data-lazy]').forEach((v) => vio.observe(v));

/* the clock: Philippine time, and how far the visitor is from it */
const dial = $('#dial');
if (dial) {
  const hh = $('#hh'), mh = $('#mh'), sh = $('#sh'), say = $('#ph-time'), gap = $('#ph-gap'), diff = (480 + new Date().getTimezoneOffset()) / 60;
  gap.textContent = diff === 0 ? 'for Jowie, the same as yours' : `for Jowie, ${Math.abs(diff)} ${Math.abs(diff) === 1 ? 'hour' : 'hours'} ${diff > 0 ? 'ahead of' : 'behind'} you`;
  const set = () => { const d = new Date(Date.now() + 288e5), s = d.getUTCSeconds() + (still ? 0 : Math.floor(d.getUTCMilliseconds() / 166) / 6), m = d.getUTCMinutes() + s / 60, h = d.getUTCHours() + m / 60; hh.setAttribute('transform', `rotate(${h * 30})`); mh.setAttribute('transform', `rotate(${m * 6})`); sh.setAttribute('transform', `rotate(${s * 6})`); const t = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }); if (say.textContent !== t) say.textContent = t; };
  set(); let id = 0; new IntersectionObserver(([e]) => { clearInterval(id); if (e.isIntersecting) id = setInterval(set, still ? 1000 : 166); }).observe(dial);
}

/* Calendly, loaded only when asked for */
let cal;
const loadCal = () => (cal ??= new Promise((ok, no) => { const c = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'https://assets.calendly.com/assets/external/widget.css' }); const s = Object.assign(document.createElement('script'), { src: 'https://assets.calendly.com/assets/external/widget.js', onload: ok, onerror: no }); document.head.append(c, s); }));
document.addEventListener('click', async (e) => {
  const a = e.target.closest('[data-calendly]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault();
  try { await loadCal(); window.Calendly.initPopupWidget({ url: `${profile.calendly}?hide_gdpr_banner=1&background_color=0c171c&text_color=eaf1f3&primary_color=8ff5d6` }); } catch { window.open(profile.calendly, '_blank', 'noopener'); }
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

/* build your own package */
const list = $('#pack-list');
if (list) {
  const n = $('#pack-n'), items = $('#pack-items'), bar = $('#pack-bar'), picked = () => $$('input:checked', list).map((i) => i.value);
  list.addEventListener('change', () => { const p = picked(); n.textContent = p.length ? `${p.length} ${p.length === 1 ? 'skill' : 'skills'}, one person` : 'Nothing picked yet'; items.textContent = p.length ? p.join(', ') : 'Tap a tile to start.'; bar.classList.toggle('on', !!p.length); });
  $('#ship').addEventListener('click', () => { const p = picked(); if (p.length) brief.elements.need.value = p.join(', '); goTo(brief); setTimeout(() => brief.elements[p.length ? 'name' : 'need'].focus({ preventScroll: true }), 900); });
}

/* work filters */
const filters = $('.filters');
filters?.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $$('button', filters).forEach((x) => x.setAttribute('aria-pressed', x === b)); $$('[data-field]').forEach((c) => { c.hidden = b.value !== 'all' && c.dataset.field !== b.value; c.style.display = c.hidden ? 'none' : ''; }); });

/* the robot and its chat */
const data = JSON.parse($('#chat-data').textContent), bot = $('#bot'), chat = $('#chat'), log = $('#chat-log'), form = $('#chat-form'), input = $('#chat-in'), state = $('#chat-state'), hi = $('#bot-hi'), kbtn = $('#bot-btn');
let busy = false, robot = null, saved = []; try { saved = JSON.parse(sessionStorage.getItem('jf-log') || '[]'); } catch {}
const keep = (x) => { saved = [...saved, x].slice(-40); try { sessionStorage.setItem('jf-log', JSON.stringify(saved)); } catch {} };
const mood = (m) => robot?.mood(m);
const down = () => { log.scrollTop = log.scrollHeight; };
const ACTIONS = {
  book: ['Book a free call', profile.calendly], whatsapp: ['WhatsApp Jowie', profile.whatsapp], email: ['Email Jowie', `mailto:${profile.email}`], messenger: ['Messenger', profile.messenger],
  automation: ['See AI automation', '/ai-automation'], ugc: ['See AI UGC', '/ai-ugc'], web: ['See websites and systems', '/web-systems-games'], work: ['See all work', '/work'], game: ['Play the game', '/web-systems-games#play'],
};
const OLD = [[/^https?:\/\/flowres-automation\.vercel\.app\/?/i, '/ai-automation'], [/^https?:\/\/freelancer-jowie\.(vercel\.app|onrender\.com)\/?/i, '/work'], [/^https?:\/\/(www\.)?jowieflores\.tech\/?/i, '/']];
const link = (text, href) => { for (const [r, to] of OLD) if (r.test(href)) href = href.replace(r, to); if (!/^(https?:|mailto:|tel:|\/)/i.test(href)) return document.createTextNode(text); const a = Object.assign(document.createElement('a'), { textContent: text, href }); if (/calendly\.com/i.test(href)) a.dataset.calendly = ''; else if (/^http/i.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } return a; };
const inline = (el, s) => { const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\((\S+?)\)|(https?:\/\/[^\s)]+)|(?<![\w*])\*([^*\n]+)\*(?!\*)/g; let i = 0, m; while ((m = re.exec(s))) { el.append(s.slice(i, m.index)); i = re.lastIndex; if (m[1]) { const b = document.createElement('b'); inline(b, m[1]); el.append(b); } else if (m[2]) el.append(link(/^https?:/.test(m[2]) ? m[2].replace(/^https?:\/\/(www\.)?/, '') : m[2], m[3])); else if (m[4]) el.append(link(m[4].replace(/^https?:\/\/(www\.)?/, ''), m[4])); else el.append(Object.assign(document.createElement('em'), { textContent: m[5] })); } el.append(s.slice(i)); };
const rich = (el, text) => { let ul = null; text.replace(/\r/g, '').split('\n').map((l) => l.trim()).forEach((l) => { if (!l || /^-{3,}$/.test(l)) { ul = null; return; } const li = /^(?:[-*\u2022]|\d+\.)\s+(.*)/.exec(l); if (li) { if (!ul) { ul = document.createElement('ul'); el.append(ul); } const x = document.createElement('li'); inline(x, li[1]); ul.append(x); return; } ul = null; const h = /^#{1,6}\s+(.*)/.exec(l), p = document.createElement('p'); if (h) p.className = 'mh'; inline(p, h ? h[1] : l); el.append(p); }); };
const add = (who, text) => { const m = Object.assign(document.createElement('div'), { className: `msg ${who}` }); if (who === 'me') m.textContent = text; else rich(m, text); log.append(m); down(); return m; };
const buttons = (opts) => { if (!opts?.length) return; const d = Object.assign(document.createElement('div'), { className: 'acts' }); opts.slice(0, 6).forEach(({ label, value }) => { if (/^(https?:|mailto:|tel:|\/)/i.test(value)) return d.append(link(label, value)); const b = Object.assign(document.createElement('button'), { type: 'button', textContent: label }); b.addEventListener('click', () => send1(value || label)); d.append(b); }); log.append(d); down(); };
const show = (p) => {
  if (p.type === 'carousel') return p.items?.forEach((x) => show({ type: 'card', ...x })); if (p.type === 'bloc') return p.items?.forEach((x) => show({ type: x.type, ...x.payload }));
  if (p.type === 'card') { add('ai', `**${p.title ?? ''}**\n${p.subtitle ?? ''}`); return buttons(p.actions?.map((a) => ({ label: a.label, value: a.value }))); }
  if (p.type === 'image' && /^https:/.test(p.imageUrl)) { const m = add('ai', ''); m.append(Object.assign(document.createElement('img'), { src: p.imageUrl, alt: '' })); return; }
  const t = p.text ?? p.markdown ?? p.title ?? ''; if (t) add('ai', t); buttons(p.options);
};
const local = (q) => { const keys = [], text = localAnswer(q).replace(/\[\[\s*([a-z]+)\s*\]\]/gi, (_, k) => { keys.push(k); return ''; }).trim(); return { type: 'choice', text, options: keys.filter((k) => ACTIONS[k]).slice(0, 3).map((k) => ({ label: ACTIONS[k][0], value: ACTIONS[k][1] })) }; };
async function send1(q) {
  q = q.trim(); if (busy || !q) return; busy = true; $('.acts.first', log)?.remove(); add('me', q); keep({ me: q }); const w = Object.assign(document.createElement('div'), { className: 'msg ai wait' }); log.append(w); down(); mood('think'); state.textContent = 'Thinking it through';
  let got = 0; const reply = (p) => { got++; w.remove(); show(p); if (got === 1) { const mine = [...log.querySelectorAll('.me')].pop(); log.scrollTop = mine.offsetTop - log.offsetTop - 14; } keep({ p }); mood('talk'); state.textContent = 'Answering'; };
  try { for await (const p of askBot(q)) reply(p); if (!got) throw 0; } catch { reset(); if (!got) reply(local(q)); }
  w.remove(); state.textContent = 'Ready when you are'; setTimeout(() => mood('happy'), 900); busy = false;
}
const first = () => { add('ai', data.greeting); const d = Object.assign(document.createElement('div'), { className: 'acts first' }); data.suggestions.forEach((q) => { const b = Object.assign(document.createElement('button'), { type: 'button', textContent: q }); b.addEventListener('click', () => send1(q)); d.append(b); }); log.append(d); };
const openChat = (q) => {
  if (chat.hidden) { chat.hidden = false; hi.hidden = true; bot.classList.add('open'); kbtn.setAttribute('aria-expanded', 'true'); if (!log.children.length) { if (saved.length) saved.forEach((x) => (x.me ? add('me', x.me) : show(x.p))); else if (!q) first(); } down(); robot?.wave(); if (matchMedia('(max-width: 760px)').matches) lenis?.stop(); }
  if (q) send1(q); else if (matchMedia('(hover: hover)').matches) input.focus();
};
const closeChat = () => { chat.hidden = true; bot.classList.remove('open'); kbtn.setAttribute('aria-expanded', 'false'); lenis?.start(); kbtn.focus({ preventScroll: true }); };
document.addEventListener('click', (e) => { const a = e.target.closest('[data-ask]'); if (a) return openChat(a.dataset.ask); if (!e.target.closest('[data-chat-open]')) return; if (chat.hidden) openChat(); else closeChat(); });
$('[data-chat-close]').addEventListener('click', closeChat);
addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (!chat.hidden) closeChat(); if (head.classList.contains('open')) setMenu(false); });
form.addEventListener('submit', (e) => { e.preventDefault(); if (busy) return; const q = input.value; input.value = ''; send1(q); });
$('#ask')?.addEventListener('submit', (e) => { e.preventDefault(); const i = $('#ask-in'), q = i.value.trim(); i.value = ''; openChat(q || undefined); });
const wake = async () => { try { const { mountRobot } = await import('./robot.js'); robot = mountRobot($('#robot')); if (!robot) return; await robot.ready; bot.classList.add('live'); await wait(700); robot.wave(); let told = false; try { told = !!sessionStorage.getItem('jf-hi'); sessionStorage.setItem('jf-hi', '1'); } catch {} if (!told) { await wait(2600); const past = () => !hero || scrollY > hero.offsetHeight - innerHeight * .4; while (!past()) await wait(600); if (chat.hidden) { hi.hidden = false; robot.wave(); setTimeout(() => { hi.hidden = true; }, 7000); } } } catch {} };
const soon = () => ('requestIdleCallback' in window ? requestIdleCallback(wake, { timeout: 1500 }) : wake()); const later = () => setTimeout(soon, 2200); if (document.readyState === 'complete') later(); else addEventListener('load', later);

requestAnimationFrame(frame);
