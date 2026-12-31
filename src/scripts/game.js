// Night Shift: a 30-second catching game drawn entirely in code.
const cv = document.getElementById('game'), g = cv.getContext('2d'), over = document.getElementById('over'), T = document.getElementById('over-t'), Q = document.getElementById('over-p'), cta = document.getElementById('game-cta'), goB = document.getElementById('game-go');
let W = 0, H = 0, S = 1, on = false, raf = 0, last = 0, box, items, bits, score, lives, time, combo, spawn, keys = {}, shake = 0, clouds = [];
let best = 0; try { best = +localStorage.getItem('night-best') || 0; } catch {}
const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); S = Math.max(.72, Math.min(1.15, W / 1000)); clouds = Array.from({ length: 6 }, (_, i) => ({ x: (i / 6) * W, y: H * (.08 + (i * 37 % 40) / 100), s: .6 + (i % 3) * .35 })); if (!on) scene(0); };
const rr = (x, y, w, h, r, f, s = 'rgba(225,245,250,.75)', lw = 2) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = lw; g.stroke(); } };
const dot = (x, y, r, f, s) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = f; g.fill(); if (s) { g.strokeStyle = s; g.lineWidth = 3; g.stroke(); } };
const pane = (glow) => { g.shadowColor = glow; g.shadowBlur = 18; rr(-29, -29, 58, 58, 13, 'rgba(28,103,121,.9)', glow); g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.moveTo(-28, -16); g.quadraticCurveTo(-27, -28, -16, -28); g.lineTo(12, -28); g.lineTo(-28, 12); g.fill(); };
const LUME = '#8ff5d6', ICE = '#eaf1f3', RED = '#ff4d3d';
const KIND = {
  web() { pane(LUME); rr(-17, -13, 34, 26, 4, null, ICE, 3); g.fillStyle = ICE; g.fillRect(-17, -8, 34, 3); g.fillStyle = LUME; g.fillRect(-11, 0, 9, 8); },
  reel() { pane(LUME); rr(-11, -18, 22, 36, 5, null, ICE, 3); g.beginPath(); g.moveTo(-4, -7); g.lineTo(7, 0); g.lineTo(-4, 7); g.fillStyle = LUME; g.fill(); },
  node() { pane(LUME); g.strokeStyle = ICE; g.lineWidth = 3; g.beginPath(); g.moveTo(-14, 9); g.lineTo(0, -10); g.lineTo(14, 9); g.stroke(); dot(-14, 9, 6, ICE); dot(14, 9, 6, ICE); dot(0, -10, 7, LUME); },
  pad() { pane(LUME); rr(-19, -11, 38, 22, 11, null, ICE, 3); g.fillStyle = LUME; g.fillRect(-12, -1.500, 10, 3); g.fillRect(-8.500, -5, 3, 10); dot(9, 0, 3.500, LUME); },
  chat() { pane(LUME); rr(-17, -14, 34, 23, 7, null, ICE, 3); [-8, 0, 8].forEach((x) => dot(x, -2.500, 2.600, LUME)); },
  bug() { g.strokeStyle = RED; g.lineWidth = 3; g.shadowColor = RED; g.shadowBlur = 14; for (const s of [-1, 1]) for (const y of [-9, 2, 13]) { g.beginPath(); g.moveTo(0, y); g.lineTo(s * 25, y + (y - 2) * .5); g.stroke(); } g.beginPath(); g.ellipse(0, 3, 15, 20, 0, 0, 7); g.fillStyle = '#3a0d0b'; g.fill(); g.stroke(); dot(0, -17, 9, '#3a0d0b', RED); g.shadowBlur = 0; dot(-4, -19, 2.500, RED); dot(4, -19, 2.500, RED); },
};
const GOOD = ['web', 'reel', 'node', 'pad', 'chat'];
const scene = (t) => {
  g.save(); if (shake > 0) g.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#050b0f'); sky.addColorStop(.6, '#0d333e'); sky.addColorStop(1, '#2a7f90'); g.fillStyle = sky; g.fillRect(-20, -20, W + 40, H + 40);
  for (let i = 0; i < 70; i++) { const x = (i * 97.3) % W, y = (i * 53.7) % (H * .62); g.globalAlpha = .25 + .5 * Math.abs(Math.sin(t * .8 + i)); g.fillStyle = ICE; g.fillRect(x, y, i % 9 ? 1.500 : 2.600, i % 9 ? 1.500 : 2.600); } g.globalAlpha = 1;
  dot(W * .82, H * .2, 30 * S, '#dfe9ec'); dot(W * .82 + 11 * S, H * .2 - 7 * S, 27 * S, '#091c22');
  // Mayon, the volcano over Bicol
  const mx = W * .5, base = H - 50 * S; g.beginPath(); g.moveTo(mx - W * .46, base); g.quadraticCurveTo(mx - W * .1, H * .66, mx - 18 * S, H * .33); g.lineTo(mx + 18 * S, H * .33); g.quadraticCurveTo(mx + W * .1, H * .66, mx + W * .46, base); const mt = g.createLinearGradient(0, H * .33, 0, base); mt.addColorStop(0, '#12303a'); mt.addColorStop(1, '#081a20'); g.fillStyle = mt; g.fill(); g.fillStyle = 'rgba(255,122,61,.8)'; g.fillRect(mx - 16 * S, H * .33 - 1.500, 32 * S, 3);
  clouds.forEach((c) => { const x = ((c.x + t * 9 * c.s) % (W + 300)) - 150; g.fillStyle = 'rgba(150,200,212,.07)'; g.beginPath(); g.ellipse(x, H * .5 + c.y * .5, 130 * c.s, 12 * c.s, 0, 0, 7); g.fill(); });
  g.fillStyle = '#050d11'; g.fillRect(-20, base, W + 40, 80 * S); g.fillStyle = 'rgba(143,245,214,.5)'; g.fillRect(-20, base, W + 40, 1.500); g.restore();
};
const drawBox = () => { const b = box; g.save(); g.translate(b.x, H - 30 * S); g.scale(S, S); g.rotate(b.v * .00022); g.scale(1 + b.sq * .1, 1 - b.sq * .16);
  const m = g.createLinearGradient(0, -72, 0, 0); m.addColorStop(0, '#8ea3ab'); m.addColorStop(.35, '#4a626c'); m.addColorStop(1, '#1d2e35'); rr(-44, -62, 88, 60, 19, m, 'rgba(230,246,250,.5)'); rr(-35, -48, 70, 32, 13, '#04090b', null); g.shadowColor = LUME; g.shadowBlur = 12; g.fillStyle = LUME; const lx = Math.max(-6, Math.min(6, b.v * .01)); for (const s of [-1, 1]) { g.beginPath(); g.roundRect(s * 15 - 5 + lx, -41, 10, 18, 5); g.fill(); } g.shadowBlur = 0;
  rr(-62, -78, 124, 11, 5, '#c5d1d5', null); g.fillStyle = LUME; g.fillRect(-52, -68, 104, 2); g.fillStyle = '#6d8089'; g.fillRect(-48, -68, 8, 14); g.fillRect(40, -68, 8, 14); g.restore(); };
const start = () => { box = { x: W / 2, tx: W / 2, v: 0, sq: 0 }; items = []; bits = []; score = 0; lives = 3; time = 30; combo = 0; spawn = .3; shake = 0; on = true; over.hidden = true; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); cv.focus({ preventScroll: true }); };
const end = () => { on = false; const record = score > best; best = Math.max(best, score); try { localStorage.setItem('night-best', best); } catch {} T.textContent = `You caught ${score}`; Q.textContent = lives <= 0 ? 'Three bugs got in. It happens to every project once.' : record ? 'Shift done. That is your best score so far.' : `Shift done. Your best is ${best}.`; goB.textContent = 'Play again'; cta.hidden = false; over.hidden = false; };
const pop = (x, y, c, n = 12) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 80 + Math.random() * 190; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, l: .6, c }); } };
function loop(now) {
  if (!on) return; const dt = Math.min(.033, (now - last) / 1000); last = now; time -= dt; const lv = 1 + (30 - time) / 26;
  if (keys.ArrowLeft || keys.a) box.tx -= 900 * dt; if (keys.ArrowRight || keys.d) box.tx += 900 * dt; box.tx = Math.max(60 * S, Math.min(W - 60 * S, box.tx));
  const px = box.x; box.x += (box.tx - box.x) * Math.min(1, dt * 15); box.v = (box.x - px) / dt; box.sq *= .86; shake *= .88;
  spawn -= dt; if (spawn <= 0) { const bug = Math.random() < .2 + lv * .05; items.push({ k: bug ? 'bug' : GOOD[(Math.random() * 5) | 0], x: 50 + Math.random() * (W - 100), y: -40, v: (190 + Math.random() * 90) * lv * (H / 520), r: Math.random() * 6, w: (Math.random() - .5) * 3 }); spawn = .62 / lv; }
  scene(now / 1000); const top = H - 108 * S;
  items = items.filter((o) => { o.y += o.v * dt; o.r += o.w * dt; if (o.y > top && o.y < top + 46 * S && Math.abs(o.x - box.x) < 74 * S) { box.sq = 1; if (o.k === 'bug') { lives--; combo = 0; shake = 16; pop(o.x, top, RED, 16); } else { combo++; score += combo > 4 ? 2 : 1; pop(o.x, top, combo > 4 ? '#ff7a3d' : LUME); } return false; } g.save(); g.translate(o.x, o.y); g.rotate(o.k === 'bug' ? Math.sin(o.r * 5) * .2 : Math.sin(o.r) * .5); g.scale(S * 1.05, S * 1.05); KIND[o.k](); g.restore(); if (o.y > H + 40) { if (o.k !== 'bug') combo = 0; return false; } return true; });
  drawBox(); bits = bits.filter((b) => { b.l -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 620 * dt; g.fillStyle = b.c; g.globalAlpha = Math.max(0, b.l / .6); g.fillRect(b.x - 4, b.y - 4, 8, 8); g.globalAlpha = 1; return b.l > 0; });
  g.textAlign = 'left'; g.fillStyle = ICE; g.font = `700 ${Math.max(22, 32 * S)}px 'Mona Sans', sans-serif`; g.fillText(`${score}`, 22, 46); g.textAlign = 'right'; g.fillText(`${Math.ceil(Math.max(0, time))}s`, W - 22, 46);
  for (let i = 0; i < 3; i++) { g.save(); g.translate(W / 2 - 34 + i * 34, 34); rr(-11, -11, 22, 22, 3, i < lives ? LUME : 'rgba(255,255,255,.08)', 'rgba(230,246,250,.5)', 1.5); g.restore(); }
  if (combo > 4) { g.textAlign = 'center'; g.fillStyle = '#ff7a3d'; g.fillText('Double points', W / 2, 88); }
  if (time <= 0 || lives <= 0) end(); else raf = requestAnimationFrame(loop);
}
const aim = (e) => { if (on) box.tx = e.clientX - cv.getBoundingClientRect().left; };
cv.addEventListener('pointermove', aim); cv.addEventListener('pointerdown', aim);
cv.addEventListener('keydown', (e) => { if (e.key.startsWith('Arrow') && on) e.preventDefault(); keys[e.key] = true; }); addEventListener('keyup', (e) => { keys[e.key] = false; });
goB.addEventListener('click', start); cta.addEventListener('click', () => dispatchEvent(new CustomEvent('jf-msg', { detail: { topic: 'a game', text: "Hi Jowie, I just played Night Shift on your site and I'd like a game for my brand. What would it take, and how much would it cost?" } })));
new IntersectionObserver(([e]) => { if (!e.isIntersecting && on) end(); }).observe(cv);
addEventListener('resize', size); size(); document.fonts.ready.then(size);
