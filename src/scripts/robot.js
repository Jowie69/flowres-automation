// Jowie's robot, built and lit in code. It watches the pointer, waves, thinks and talks along with the chat.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const mountRobot = (cv) => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let r; try { r = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); } catch { return null; }
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 50); cam.position.set(0, .12, 9.2); cam.lookAt(0, .02, 0);
  const pm = new THREE.PMREMGenerator(r); sc.environment = pm.fromScene(new RoomEnvironment(), .04).texture; sc.environmentIntensity = .72;
  const key = new THREE.DirectionalLight('#e8f6ff', 2.4); key.position.set(-3, 4, 5); const rim = new THREE.DirectionalLight('#39d5e6', 3); rim.position.set(4, 1.500, -3); sc.add(key, rim);
  const M = (color, metalness, roughness, x = {}) => new THREE.MeshPhysicalMaterial({ color, metalness, roughness, ...x });
  const steel = M('#3b525e', .82, .36, { clearcoat: .5, clearcoatRoughness: .3 }), titan = M('#b9c6cb', .95, .27), dark = M('#0a1216', .5, .5), glass = M('#03080a', .1, .08, { clearcoat: 1, clearcoatRoughness: .04 }), lume = new THREE.MeshBasicMaterial({ color: '#8ff5d6', toneMapped: false }), hot = new THREE.MeshBasicMaterial({ color: '#ff7a3d', toneMapped: false });
  const mesh = (g, m, p, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };
  const warp = (g, f) => { const a = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); f(v); a.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; };
  const bot = new THREE.Group(), head = new THREE.Group(), body = new THREE.Group(); sc.add(bot); bot.add(body, head); head.position.y = .66; body.position.y = -.5;

  // head: a helmet with a narrower jaw, a brow plate and a swept fin
  mesh(warp(new RoundedBoxGeometry(1.56, 1.1, 1.2, 8, .3), (v) => { v.x *= 1 - .17 * Math.max(0, -v.y / .55); v.z *= 1 - .1 * Math.max(0, -v.y / .55); }), steel, head);
  const bend = (v) => { v.z -= v.x * v.x * .2; };
  mesh(warp(new RoundedBoxGeometry(1.34, .56, .24, 10, .12), bend), titan, head, 0, 0, .54).scale.set(1.035, 1.09, 1);
  mesh(warp(new RoundedBoxGeometry(1.3, .52, .28, 10, .12), bend), glass, head, 0, 0, .56);
  mesh(warp(new RoundedBoxGeometry(1.3, .13, .3, 8, .05), (v) => { bend(v); v.y -= .1 * (1 - Math.abs(v.x) / .65); }), steel, head, 0, .335, .58);
  mesh(new RoundedBoxGeometry(.2, .1, 1.1, 4, .045), titan, head, 0, .555, -.02);
  mesh(new RoundedBoxGeometry(.52, .09, .16, 4, .04), titan, head, 0, -.42, .5);
  for (const s of [-1, 1]) { const e = mesh(new THREE.CylinderGeometry(.235, .235, .17, 36), titan, head, s * .8, .02, 0); e.rotation.z = Math.PI / 2; for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; mesh(new THREE.BoxGeometry(.05, .13, .05), dark, e, Math.cos(a) * .235, 0, Math.sin(a) * .235); } const ring = mesh(new THREE.TorusGeometry(.12, .022, 10, 32), lume, head, s * .892, .02, 0); ring.rotation.y = Math.PI / 2; }
  const fin = mesh(warp(new RoundedBoxGeometry(.07, .62, .3, 4, .03), (v) => { v.z -= (v.y + .31) * .42; v.z *= 1 - .3 * (v.y + .31); }), titan, head, .62, .72, -.12); fin.rotation.z = -.1; const tip = mesh(new THREE.SphereGeometry(.05, 16, 12), hot, fin, 0, .32, -.2);

  // the face is a small screen
  const fc = document.createElement('canvas'); fc.width = 320; fc.height = 128; const f = fc.getContext('2d'), ft = new THREE.CanvasTexture(fc); ft.colorSpace = THREE.SRGBColorSpace;
  const face = mesh(warp(new THREE.PlaneGeometry(1.2, .48, 24, 1), bend), new THREE.MeshBasicMaterial({ map: ft, transparent: true, toneMapped: false }), head, 0, -.01, .712);

  // body: wide shoulders, narrow waist, a watch dial in the chest
  mesh(new THREE.CylinderGeometry(.17, .2, .26, 24), dark, body, 0, .53, 0);
  mesh(warp(new RoundedBoxGeometry(1.2, .82, .74, 8, .2), (v) => { const k = Math.max(0, .41 - v.y) / .82; v.x *= 1 - .4 * k; v.z *= 1 - .22 * k; }), steel, body, 0, .04, 0);
  mesh(warp(new RoundedBoxGeometry(.98, .3, .2, 6, .08), (v) => { v.x *= 1 + v.y * .5; }), titan, body, 0, .27, .29);
  const dial = new THREE.Group(); dial.position.set(0, .02, .375); body.add(dial); const bez = mesh(new THREE.CylinderGeometry(.215, .23, .08, 40), titan, dial); bez.rotation.x = Math.PI / 2; mesh(new THREE.CircleGeometry(.175, 40), glass, dial, 0, 0, .045);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283, k = mesh(new THREE.PlaneGeometry(.018, i % 3 ? .03 : .055), lume, dial, Math.sin(a) * .14, Math.cos(a) * .14, .05); k.rotation.z = -a; }
  const hand = new THREE.Group(); hand.position.z = .055; dial.add(hand); mesh(new THREE.PlaneGeometry(.016, .15), hot, hand, 0, .055, 0); mesh(new THREE.CircleGeometry(.02, 16), hot, hand);
  const arm = (s) => { const g = new THREE.Group(); g.position.set(s * .7, .27, 0); body.add(g); const pad = mesh(new THREE.SphereGeometry(.225, 28, 20), titan, g); pad.scale.set(1, .92, 1.05); mesh(new THREE.CapsuleGeometry(.09, .16, 6, 16), dark, g, s * .05, -.24, 0); const fo = new THREE.Group(); fo.position.set(s * .07, -.36, 0); g.add(fo); mesh(new THREE.CapsuleGeometry(.135, .2, 6, 20), steel, fo, 0, -.17, .02); const cuff = mesh(new THREE.TorusGeometry(.125, .026, 10, 28), lume, fo, 0, -.31, .02); cuff.rotation.x = Math.PI / 2; const h = mesh(new RoundedBoxGeometry(.2, .2, .22, 5, .08), titan, fo, 0, -.43, .02); mesh(new RoundedBoxGeometry(.07, .13, .08, 4, .03), titan, h, -s * .11, .02, .08); return { g, fo }; };
  const L = arm(-1), R = arm(1);
  mesh(new THREE.CylinderGeometry(.27, .17, .16, 32), dark, body, 0, -.44, 0); mesh(new THREE.TorusGeometry(.16, .03, 12, 36), lume, body, 0, -.53, 0).rotation.x = Math.PI / 2;
  const gc = document.createElement('canvas'); gc.width = gc.height = 64; const gx = gc.getContext('2d'), gr = gx.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(143,245,214,.85)'); gr.addColorStop(1, 'rgba(143,245,214,0)'); gx.fillStyle = gr; gx.fillRect(0, 0, 64, 64);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(gc), blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); glow.scale.set(1.1, .34, 1); glow.position.y = -.64; body.add(glow);

  let mood = 'idle', since = 0, wave = 0, blink = 2.5, mx = 0, my = 0, on = true, last = 0, raf = 0, yaw = 0, pitch = 0;
  const bar = (x, y, w, h, tilt = 0) => { f.save(); f.translate(x, y); f.rotate(tilt); f.beginPath(); f.roundRect(-w / 2, -h / 2, w, h, Math.min(w, h) / 2.2); f.fill(); f.restore(); };
  const drawFace = (t) => {
    f.clearRect(0, 0, 320, 128); f.fillStyle = f.strokeStyle = '#a8ffe4'; f.shadowColor = '#4fe9c0'; f.shadowBlur = 18; const lx = mx * 12, ly = my * 8;
    if (mood === 'think') { for (let i = 0; i < 3; i++) { const k = .5 + .5 * Math.sin(t * 7 - i * 1.1); f.globalAlpha = .3 + .7 * k; bar(110 + i * 50, 64 - k * 14, 24, 24); } f.globalAlpha = 1; return; }
    if (mood === 'happy' || wave > 0) { f.lineWidth = 15; f.lineCap = 'round'; for (const x of [98, 222]) { f.beginPath(); f.arc(x, 78, 25, Math.PI * 1.12, Math.PI * 1.88); f.stroke(); } return; }
    const k = blink < .14 ? Math.max(.08, Math.abs(blink - .07) / .07) : 1, talk = mood === 'talk' ? Math.sin(t * 17) * 5 : 0;
    bar(98 + lx, 60 + ly - talk * .3, 40, 56 * k + talk, -.13); bar(222 + lx, 60 + ly - talk * .3, 40, 56 * k + talk, .13);
    if (mood === 'talk') for (let i = 0; i < 5; i++) bar(136 + i * 12, 106, 6, 6 + 12 * Math.abs(Math.sin(t * 13 + i * 1.6)));
  };
  const size = () => { const b = cv.getBoundingClientRect(), w = cv.offsetWidth || b.width, h = cv.offsetHeight || b.height; if (!w) return; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  const frame = (now) => {
    const t = now / 1000, dt = Math.min(.05, t - last); last = t; since += dt; blink -= dt; if (blink < 0) blink = 2 + Math.random() * 3.5; wave = Math.max(0, wave - dt); if (mood === 'happy' && since > 2) mood = 'idle';
    const b = still ? 0 : Math.sin(t * 1.9); bot.position.y = .03 + b * .035; yaw += ((mood === 'think' ? Math.sin(t * 1.4) * .35 : mx * .62) - yaw) * .09; pitch += ((mood === 'think' ? -.14 : my * .3) - pitch) * .09;
    head.rotation.set(pitch, yaw, -yaw * .1 + (mood === 'talk' ? Math.sin(t * 5) * .03 : 0)); head.position.y = .66 + b * .012; body.rotation.y = yaw * .35; body.rotation.z = Math.sin(t * .95) * .02;
    const w = Math.min(1, wave * 2.2) * Math.min(1, (2.6 - wave) * 3 + .2); R.g.rotation.z += ((wave > 0 ? 2.35 * w : .12 + b * .03) - R.g.rotation.z) * .2; R.fo.rotation.z += ((wave > 0 ? Math.sin(t * 11) * .42 : 0) - R.fo.rotation.z) * .3; L.g.rotation.z = -.12 - b * .03; const typing = mood === 'think' ? 1 : 0; for (const [a, s] of [[L, 1], [R, -1]]) a.g.rotation.x += ((typing ? -.75 + Math.sin(t * 12 + s) * .1 : mood === 'talk' ? -.25 + Math.sin(t * 4 + s) * .16 : 0) - a.g.rotation.x) * .15;
    hand.rotation.z = mood === 'think' ? -t * 9 : -Math.floor(t) * (Math.PI / 30); glow.material.opacity = .6 + b * .2; tip.scale.setScalar(1 + Math.max(0, Math.sin(t * 3)) * .25);
    drawFace(t); ft.needsUpdate = true; r.render(sc, cam);
  };
  let odd = false, moved = 0; // half the frame rate while nothing is happening, to save battery
  const loop = (n) => { if (!on) return; odd = !odd; if (odd || mood !== 'idle' || wave > 0 || n - moved < 900) frame(n); if (!still) raf = requestAnimationFrame(loop); };
  size(); new ResizeObserver(() => { size(); if (still && last) frame(performance.now()); }).observe(cv);
  document.addEventListener('visibilitychange', () => { on = !document.hidden; if (on) ready.then(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }); });
  addEventListener('pointermove', (e) => { moved = performance.now(); const b = cv.getBoundingClientRect(); mx = Math.max(-1, Math.min(1, (e.clientX - b.left - b.width / 2) / (innerWidth * .5))); my = Math.max(-1, Math.min(1, (e.clientY - b.top - b.height * .35) / (innerHeight * .6))); }, { passive: true });
  // shaders compile in the background; the still picture stays up until the robot is ready
  const ready = r.compileAsync(sc, cam).then(() => { frame(performance.now()); raf = requestAnimationFrame(loop); });
  const set = (m) => { mood = m; since = 0; if (still) frame(performance.now()); };
  return { ready, mood: set, wave: () => { wave = 2.6; } };
};
