const NS = 'http://www.w3.org/2000/svg', svg = document.getElementById('flow-art'), log = document.getElementById('flow-log'), root = document.getElementById('flow');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (n, a, p = svg) => { const e = document.createElementNS(NS, n); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); p.append(e); return e; };
const P = { in: [95, 130], ai: [305, 130], kb: [215, 310], mem: [395, 310], act: [515, 130], out: [725, 130] };
const S = [
  { n: { in: 'Facebook', ai: 'AI agent', kb: 'Price list', mem: 'Memory', act: 'Calendar', out: 'Reply sent' }, t: ['"Hi, do you have a slot on Saturday?"', 'The agent works out that this is a booking request.', 'It checks the service list for the right details.', 'It remembers what this person asked before.', 'Saturday 10:00 is open, so it holds the slot.', '"Yes, 10:00 on Saturday is yours. See you then!"'] },
  { n: { in: 'Missed call', ai: 'Voice agent', kb: 'Services', mem: 'Call notes', act: 'CRM', out: 'Text sent' }, t: ['A call comes in after closing time.', 'The voice agent picks up and asks how it can help.', 'It answers from your services and opening hours.', 'It writes down the name, number and need.', 'A new lead lands in your CRM pipeline.', 'The caller gets a text with a booking link.'] },
  { n: { in: 'Slack', ai: 'RAG agent', kb: 'Your docs', mem: 'History', act: 'Source check', out: 'Answer' }, t: ['"What is our refund policy for events?"', 'The agent turns the question into a search.', 'It finds the right pages in your own documents.', 'It keeps the thread, so follow-ups make sense.', 'It checks the answer against the source page.', 'A clear answer, with the document linked.'] },
];
const paths = {}; [['in', 'ai'], ['ai', 'kb'], ['ai', 'mem'], ['ai', 'act'], ['act', 'out']].forEach(([a, b]) => { const [x1, y1] = P[a], [x2, y2] = P[b]; paths[a + b] = el('path', { d: y1 === y2 ? `M${x1} ${y1}L${x2} ${y2}` : `M${x1} ${y1}C${x1} ${y1 + 100} ${x2} ${y2 - 100} ${x2} ${y2}`, fill: 'none', stroke: '#6f86ef', 'stroke-width': 3, 'stroke-dasharray': y1 === y2 ? '' : '5 7' }); });
const nodes = Object.fromEntries(Object.entries(P).map(([k, [x, y]]) => { const g = el('g', { class: 'node' }); el('rect', { x: x - 72, y: y - 32, width: 144, height: 64, rx: 10 }, g); const t = el('text', { x, y: y + 6 }, g); return [k, { g, t }]; }));
const box = el('g', { opacity: 0 }); el('rect', { x: -15, y: -15, width: 30, height: 30, rx: 4, fill: '#d9a866', stroke: '#07123d', 'stroke-width': 3 }, box); el('rect', { x: -4, y: -15, width: 8, height: 30, fill: '#ffd21f' }, box);
let cur = 0, run = 0;
const wait = (ms) => new Promise((r) => setTimeout(r, still ? 60 : ms));
const label = () => Object.entries(S[cur].n).forEach(([k, v]) => { nodes[k].t.textContent = v; });
const note = (text, last) => { const li = document.createElement('li'); li.textContent = text; if (last) li.className = 'last'; log.append(li); };
const move = (key, rev) => new Promise((done) => { const p = paths[key], len = p.getTotalLength(), t0 = performance.now(), ms = still ? 1 : 620; const f = (now) => { const u = Math.min(1, (now - t0) / ms), e = u * u * (3 - 2 * u), q = p.getPointAtLength(len * (rev ? 1 - e : e)); box.setAttribute('transform', `translate(${q.x} ${q.y - 46})`); if (u < 1) requestAnimationFrame(f); else done(); }; requestAnimationFrame(f); });
const lit = (k) => { Object.values(nodes).forEach((n) => n.g.classList.remove('on')); if (k) nodes[k].g.classList.add('on'); };
const go = async () => {
  const id = ++run, ok = () => id === run; log.replaceChildren(); label(); const t = S[cur].t; box.setAttribute('opacity', 1); box.setAttribute('transform', `translate(${P.in[0]} ${P.in[1] - 46})`);
  const plan = [[null, 'in', 0], ['inai', 'ai', 1], ['aikb', 'kb', 2], ['aikb', 'ai', null, 1], ['aimem', 'mem', 3], ['aimem', 'ai', null, 1], ['aiact', 'act', 4], ['actout', 'out', 5]];
  for (const [path, node, line, rev] of plan) { if (path) await move(path, rev); if (!ok()) return; lit(node); if (line !== null) { note(t[line], line === 5); await wait(850); if (!ok()) return; } }
};
const btns = [...root.querySelectorAll('.flow-bar button:not(.go)')];
btns.forEach((b) => b.addEventListener('click', () => { cur = +b.value; btns.forEach((x) => x.setAttribute('aria-pressed', x === b)); go(); }));
root.querySelector('.go').addEventListener('click', go); label(); note('Press "Send it through" to start.');
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); if (!still) go(); } }, { threshold: .5 }).observe(root);
