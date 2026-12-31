// Pack the Box: a 30-second catching game drawn entirely in code.
const cv = document.getElementById('game'), g = cv.getContext('2d'), over = document.getElementById('over'), T = document.getElementById('over-t'), Q = document.getElementById('over-p'), cta = document.getElementById('game-cta'), goB = document.getElementById('game-go');
let W = 0, H = 0, S = 1, on = false, raf = 0, last = 0, box, items, bits, score, lives, time, combo, spawn, keys = {}, shake = 0, clouds = [];
let best = 0; try { best = +localStorage.getItem('pack-best') || 0; } catch {}
const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); S = Math.max(.72, Math.min(1.15, W / 1000)); clouds = Array.from({ length: 6 }, (_, i) => ({ x: (i / 6) * W, y: H * (.08 + (i * 37 % 40) / 100), s: .6 + (i % 3) * .35 })); if (!on) scene(0); };
const rr = (x, y, w, h, r, f, s = '#07123d', lw = 3) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = lw; g.stroke(); } };
const dot = (x, y, r, f, s) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = f; g.fill(); if (s) { g.strokeStyle = s; g.lineWidth = 3; g.stroke(); } };
const KIND = {
  web() { rr(-28, -21, 56, 42, 5, '#fff'); g.fillStyle = '#0a3cff'; g.fillRect(-26, -19, 52, 9); g.fillStyle = '#ffd21f'; g.fillRect(-21, -4, 18, 18); g.fillStyle = '#c9d2ea'; g.fillRect(2, -4, 19, 5); g.fillRect(2, 5, 14, 5); },
  reel() { rr(-17, -29, 34, 58, 7, '#ff5a3c'); g.beginPath(); g.moveTo(-6, -9); g.lineTo(10, 0); g.lineTo(-6, 9); g.fillStyle = '#fff'; g.fill(); },
  node() { g.strokeStyle = '#07123d'; g.lineWidth = 4; g.beginPath(); g.moveTo(-18, 10); g.lineTo(0, -13); g.lineTo(18, 10); g.stroke(); rr(-29, 1, 21, 21, 5, '#fff'); rr(-11, -25, 22, 22, 5, '#0a3cff'); rr(8, 1, 21, 21, 5, '#ffd21f'); },
  pad() { rr(-30, -16, 60, 32, 16, '#ffd21f'); g.fillStyle = '#07123d'; g.fillRect(-21, -3, 15, 6); g.fillRect(-16.500, -7.500, 6, 15); dot(13, 3, 4, '#ff5a3c'); dot(20, -5, 4, '#0a3cff'); },
  chat() { g.beginPath(); g.roundRect(-26, -21, 52, 34, 11); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#07123d'; g.lineWidth = 3; g.stroke(); g.beginPath(); g.moveTo(-11, 12); g.lineTo(-15, 25); g.lineTo(3, 12); g.fill(); g.stroke(); [-12, 0, 12].forEach((x) => dot(x, -4, 3.500, '#07123d')); },
  bug() { g.strokeStyle = '#07123d'; g.lineWidth = 3.500; for (const s of [-1, 1]) for (const y of [-9, 2, 13]) { g.beginPath(); g.moveTo(0, y); g.lineTo(s * 26, y + (y - 2) * .5); g.stroke(); } g.beginPath(); g.ellipse(0, 3, 16, 21, 0, 0, 7); g.fillStyle = '#5b2a86'; g.fill(); g.stroke(); dot(0, -18, 10, '#5b2a86', '#07123d'); dot(-4, -20, 2.500, '#fff'); dot(4, -20, 2.500, '#fff'); g.beginPath(); g.moveTo(0, -8); g.lineTo(0, 24); g.stroke(); },
};
const GOOD = ['web', 'reel', 'node', 'pad', 'chat'];
const scene = (t) => {
  g.save(); if (shake > 0) g.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
  g.fillStyle = '#7fd0ff'; g.fillRect(-20, -20, W + 40, H + 40); dot(W * .84, H * .2, 42 * S, '#ffd21f');
  clouds.forEach((c) => { const x = ((c.x + t * 9 * c.s) % (W + 200)) - 100; g.fillStyle = '#fff'; [[0, 0, 26], [28, -10, 32], [62, 0, 24]].forEach(([a, b, r]) => { g.beginPath(); g.arc(x + a * c.s, c.y + b * c.s, r * c.s, 0, 7); g.fill(); }); });
  // Mayon, the volcano over Bicol
  const mx = W * .5, base = H - 54 * S; g.beginPath(); g.moveTo(mx - W * .46, base); g.quadraticCurveTo(mx - W * .1, H * .66, mx - 20 * S, H * .33); g.lineTo(mx + 20 * S, H * .33); g.quadraticCurveTo(mx + W * .1, H * .66, mx + W * .46, base); g.fillStyle = '#4f7fd8'; g.fill();
  g.beginPath(); g.moveTo(mx - 20 * S, H * .33); g.lineTo(mx + 20 * S, H * .33); g.lineTo(mx + 34 * S, H * .42); g.lineTo(mx + 12 * S, H * .4); g.lineTo(mx, H * .44); g.lineTo(mx - 14 * S, H * .4); g.lineTo(mx - 34 * S, H * .42); g.fillStyle = '#e9f3ff'; g.fill();
  g.fillStyle = '#1d9e6b'; g.fillRect(-20, base, W + 40, 80 * S); g.fillStyle = '#17865a'; g.fillRect(-20, base, W + 40, 8); g.restore();
};
const drawBox = () => { const b = box, w = 118 * S, h = 74 * S; g.save(); g.translate(b.x, H - 34 * S); g.rotate(b.v * .00028); g.scale(1 + b.sq * .16, 1 - b.sq * .2); g.strokeStyle = '#07123d'; g.lineWidth = 3; g.fillStyle = '#c4914e'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * w / 2, -h); g.lineTo(s * (w / 2 + 25 * S), -h - 16 * S); g.lineTo(s * (w / 2 + 8 * S), -h - 25 * S); g.lineTo(s * (w / 2 - 12 * S), -h); g.closePath(); g.fill(); g.stroke(); } rr(-w / 2, -h, w, h, 5, '#d9a866'); g.fillStyle = '#ffd21f'; g.fillRect(-9 * S, -h + 1.500, 18 * S, 24 * S); g.fillStyle = '#07123d'; g.textAlign = 'center'; g.font = `800 ${25 * S}px "Big Shoulders Stencil", sans-serif`; g.fillText('JOWIE', 0, -18 * S); g.restore(); };
const start = () => { box = { x: W / 2, tx: W / 2, v: 0, sq: 0 }; items = []; bits = []; score = 0; lives = 3; time = 30; combo = 0; spawn = .3; shake = 0; on = true; over.hidden = true; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); cv.focus({ preventScroll: true }); };
const end = () => { on = false; const record = score > best; best = Math.max(best, score); try { localStorage.setItem('pack-best', best); } catch {} T.textContent = `You packed ${score}`; Q.textContent = lives <= 0 ? 'Three bugs got in. It happens to every project once.' : record ? 'Box sealed. That is your best score so far.' : `Box sealed. Your best is ${best}.`; goB.textContent = 'Play again'; cta.hidden = false; over.hidden = false; };
const pop = (x, y, c, n = 12) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 80 + Math.random() * 190; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, l: .6, c }); } };
function loop(now) {
  if (!on) return; const dt = Math.min(.033, (now - last) / 1000); last = now; time -= dt; const lv = 1 + (30 - time) / 26;
  if (keys.ArrowLeft || keys.a) box.tx -= 900 * dt; if (keys.ArrowRight || keys.d) box.tx += 900 * dt; box.tx = Math.max(60 * S, Math.min(W - 60 * S, box.tx));
  const px = box.x; box.x += (box.tx - box.x) * Math.min(1, dt * 15); box.v = (box.x - px) / dt; box.sq *= .86; shake *= .88;
  spawn -= dt; if (spawn <= 0) { const bug = Math.random() < .2 + lv * .05; items.push({ k: bug ? 'bug' : GOOD[(Math.random() * 5) | 0], x: 50 + Math.random() * (W - 100), y: -40, v: (190 + Math.random() * 90) * lv * (H / 520), r: Math.random() * 6, w: (Math.random() - .5) * 3 }); spawn = .62 / lv; }
  scene(now / 1000); const top = H - 108 * S;
  items = items.filter((o) => { o.y += o.v * dt; o.r += o.w * dt; if (o.y > top && o.y < top + 46 * S && Math.abs(o.x - box.x) < 74 * S) { box.sq = 1; if (o.k === 'bug') { lives--; combo = 0; shake = 16; pop(o.x, top, '#5b2a86', 16); } else { combo++; score += combo > 4 ? 2 : 1; pop(o.x, top, combo > 4 ? '#ff5a3c' : '#ffd21f'); } return false; } g.save(); g.translate(o.x, o.y); g.rotate(o.k === 'bug' ? Math.sin(o.r * 5) * .2 : Math.sin(o.r) * .5); g.scale(S * 1.05, S * 1.05); KIND[o.k](); g.restore(); if (o.y > H + 40) { if (o.k !== 'bug') combo = 0; return false; } return true; });
  drawBox(); bits = bits.filter((b) => { b.l -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 620 * dt; g.fillStyle = b.c; g.globalAlpha = Math.max(0, b.l / .6); g.fillRect(b.x - 4, b.y - 4, 8, 8); g.globalAlpha = 1; return b.l > 0; });
  g.textAlign = 'left'; g.fillStyle = '#07123d'; g.font = `800 ${Math.max(22, 32 * S)}px Archivo, sans-serif`; g.fillText(`${score}`, 22, 46); g.textAlign = 'right'; g.fillText(`${Math.ceil(Math.max(0, time))}s`, W - 22, 46);
  for (let i = 0; i < 3; i++) { g.save(); g.translate(W / 2 - 34 + i * 34, 34); rr(-11, -11, 22, 22, 3, i < lives ? '#d9a866' : 'rgba(255,255,255,.45)'); g.restore(); }
  if (combo > 4) { g.textAlign = 'center'; g.fillStyle = '#ff5a3c'; g.fillText('Double points', W / 2, 88); }
  if (time <= 0 || lives <= 0) end(); else raf = requestAnimationFrame(loop);
}
const aim = (e) => { if (on) box.tx = e.clientX - cv.getBoundingClientRect().left; };
cv.addEventListener('pointermove', aim); cv.addEventListener('pointerdown', aim);
cv.addEventListener('keydown', (e) => { if (e.key.startsWith('Arrow') && on) e.preventDefault(); keys[e.key] = true; }); addEventListener('keyup', (e) => { keys[e.key] = false; });
goB.addEventListener('click', start); cta.addEventListener('click', () => { const n = document.querySelector('#brief [name=need]'); if (n) n.value = 'A game'; });
new IntersectionObserver(([e]) => { if (!e.isIntersecting && on) end(); }).observe(cv);
addEventListener('resize', size); size(); document.fonts.ready.then(size);
