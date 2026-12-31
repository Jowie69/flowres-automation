// The 3D box in the hero: drops in, unpacks, floats, then packs itself up on scroll and ships to the corner as Kahon.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshStandardMaterial, MeshBasicMaterial, PlaneGeometry, BoxGeometry, SphereGeometry, CapsuleGeometry,
  CylinderGeometry, TubeGeometry, CatmullRomCurve3, ExtrudeGeometry, Shape, HemisphereLight, DirectionalLight, ShadowMaterial, CanvasTexture, TextureLoader, VideoTexture,
  InstancedMesh, Object3D, Vector3, Raycaster, Vector2, SRGBColorSpace, PCFSoftShadowMap, DoubleSide,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const hero = document.getElementById('hero');
const canvas = document.getElementById('scene');
const solo = new URLSearchParams(location.search).get('solo')?.split(','); // used only to render the still artwork in /art
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const back = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
const bounce = (t) => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; };

const W = 2.5, H = 1.75, D = 1.95;
const C = { blue: 0x0a3cff, ink: 0x07123d, kraft: '#d9a866', yellow: 0xffd21f, red: 0xff5a3c, white: 0xffffff };

async function start() {
  await Promise.all([document.fonts.load('800 80px "Big Shoulders Stencil"'), document.fonts.load('800 80px Archivo')]).catch(() => {});
  let renderer;
  try { renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { return fallback(); }
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, .1, 60);
  scene.add(new HemisphereLight(0xffffff, 0x3f63ff, 2.1));
  const sun = new DirectionalLight(0xfff3dc, 3.1);
  sun.position.set(-4.2, 6.6, 8.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -5, near: 1, far: 24 });
  scene.add(sun);

  const world = new Group(); scene.add(world);
  const floor = new Mesh(new PlaneGeometry(40, 40), new ShadowMaterial({ color: 0x020a4a, opacity: .42 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; world.add(floor);

  /* textures */
  const art = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };
  const card = (g, w, h, base = C.kraft) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < w * h / 260; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '90,55,15' : '255,235,200'},${Math.random() * .09})`; g.fillRect(Math.random() * w, Math.random() * h, 6 + Math.random() * 26, 1.4); } };
  const front = art(1280, 896, (g, w, h) => {
    card(g, w, h);
    g.fillStyle = '#ffd21f'; g.fillRect(w / 2 - 78, 0, 156, 190);
    for (let i = 0; i < 13; i++) { g.beginPath(); g.moveTo(w / 2 - 78 + i * 12, 190); g.lineTo(w / 2 - 72 + i * 12, 204); g.lineTo(w / 2 - 66 + i * 12, 190); g.fill(); }
    g.fillStyle = '#07123d'; g.font = '800 176px "Big Shoulders Stencil"'; g.textBaseline = 'alphabetic';
    g.fillText('JOWIE', 70, 470); g.fillText('FLORES', 70, 640);
    g.font = '800 62px "Big Shoulders Stencil"'; g.fillText('TOTAL PACKAGE', 74, 730); g.fillText('DAET, BICOL, PHILIPPINES', 74, 806);
    g.save(); g.translate(990, 480); g.rotate(-.05); g.fillStyle = '#fff'; g.fillRect(-200, -190, 420, 330);
    g.fillStyle = '#07123d'; g.font = '800 40px Archivo'; g.fillText('Ship to: you', -172, -128); g.font = '600 27px Archivo'; g.fillText('Websites, AI, video, games', -172, -84);
    let x = -172; while (x < 180) { const b = 3 + Math.random() * 11; g.fillRect(x, -50, b, 140); x += b + 3 + Math.random() * 9; } g.restore();
    const ic = (x) => { g.lineWidth = 11; g.strokeStyle = '#07123d'; g.beginPath(); g.moveTo(x, 800); g.lineTo(x, 716); g.moveTo(x - 25, 744); g.lineTo(x, 712); g.lineTo(x + 25, 744); g.stroke(); };
    ic(1010); ic(1080); g.fillRect(975, 812, 140, 11);
    g.beginPath(); g.moveTo(1160, 712); g.lineTo(1228, 712); g.lineTo(1219, 756); g.quadraticCurveTo(1194, 786, 1169, 756); g.fill(); g.fillRect(1189, 770, 10, 40); g.fillRect(1168, 806, 52, 11);
  });
  const side = art(896, 896, (g, w, h) => {
    card(g, w, h, '#cf9d5b'); g.fillStyle = '#07123d'; g.textAlign = 'center'; g.font = '800 130px "Big Shoulders Stencil"';
    g.fillText('AI  WEB', w / 2, 400); g.fillText('VIDEO', w / 2, 530); g.fillText('GAMES', w / 2, 660);
    g.lineWidth = 12; g.strokeStyle = '#07123d'; g.strokeRect(150, 260, w - 300, 450);
  });
  const plain = art(512, 512, (g, w, h) => card(g, w, h, '#d3a15f'));
  const load = new TextureLoader();
  const tex = (src) => { const t = load.load(src, () => { dirty = true; }); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };
  const mat = (color, o = {}) => new MeshStandardMaterial({ color, roughness: .62, ...o });
  const kraftM = (map) => new MeshStandardMaterial({ map, roughness: .92 });
  const cast = (m) => { m.traverse?.((x) => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } }); return m; };

  /* crate */
  const crate = new Group(); world.add(crate);
  const pl = kraftM(plain), T = .05;
  const inner = new MeshStandardMaterial({ map: plain, color: 0xb98a4c, roughness: .95 });
  const wall = (w, h, d, x, y, z, face, idx) => { const ms = Array(6).fill(inner); ms[2] = ms[3] = pl; ms[idx] = face; const m = new Mesh(new BoxGeometry(w, h, d), ms); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; crate.add(m); };
  wall(W, H, T, 0, H / 2, D / 2, kraftM(front), 4);
  wall(W, H, T, 0, H / 2, -D / 2, pl, 5);
  wall(T, H, D, W / 2, H / 2, 0, kraftM(side), 0);
  wall(T, H, D, -W / 2, H / 2, 0, kraftM(side), 1);
  const base = new Mesh(new BoxGeometry(W, T, D), inner); base.position.y = T / 2; crate.add(base);
  const L = D / 2 - .01;
  const flap = (w, d, px, pz, ox, oz, dy = 0) => { const g = new Group(); g.position.set(px, H + dy, pz); const m = new Mesh(new BoxGeometry(w, .035, d), pl); m.position.set(ox, 0, oz); m.castShadow = m.receiveShadow = true; g.add(m); crate.add(g); return g; };
  const fL = flap(L, D - .06, -W / 2, 0, L / 2, 0), fR = flap(L, D - .06, W / 2, 0, -L / 2, 0);
  const fF = flap(W, L, 0, D / 2, 0, -L / 2, .036), fB = flap(W, L, 0, -D / 2, 0, L / 2, .036);
  const tape = new Mesh(new BoxGeometry(W + .04, .014, .3), mat(C.yellow, { roughness: .35 })); tape.position.set(0, H + .066, 0); crate.add(tape);
  const pivotTape = new Group(); crate.add(pivotTape); pivotTape.position.x = -W / 2; pivotTape.add(tape); tape.position.x = W / 2;

  /* contents */
  const items = [];
  const put = (key, obj, home, out, rot, small) => { cast(obj); obj.userData.key = key; world.add(obj); items.push({ key, obj, home: new Vector3(...home), out: new Vector3(...out), small: new Vector3(...small), rot, hover: 0, seed: items.length * 1.7 }); return obj; };
  const slab = (w, h, map, frame = C.white) => { const g = new Group(); g.add(new Mesh(new RoundedBoxGeometry(w + .1, h + .24, .08, 3, .04), mat(frame, { roughness: .4 }))); const p = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map, toneMapped: false })); p.position.set(0, -.06, .043); g.add(p); [C.red, C.yellow, C.blue].forEach((c, i) => { const d = new Mesh(new SphereGeometry(.026, 12, 12), new MeshBasicMaterial({ color: c })); d.position.set(-w / 2 + .05 + i * .085, h / 2 + .055, .045); d.scale.z = .3; g.add(d); }); return g; };

  const vid = Object.assign(document.createElement('video'), { src: '/ugc/collagen.mp4', muted: true, loop: true, playsInline: true, preload: 'auto' });
  const poster = tex('/ugc/collagen.webp');
  const phone = new Group();
  phone.add(new Mesh(new RoundedBoxGeometry(.78, 1.48, .09, 4, .045), mat(C.ink, { roughness: .3 })));
  const screenM = new MeshBasicMaterial({ map: poster, toneMapped: false });
  const screen = new Mesh(new PlaneGeometry(.7, 1.244), screenM); screen.position.z = .047; phone.add(screen);
  if (!still) { vid.addEventListener('playing', () => { const t = new VideoTexture(vid); t.colorSpace = SRGBColorSpace; screenM.map = t; screenM.needsUpdate = true; }, { once: true }); vid.play().catch(() => {}); }

  const pad = new Group();
  const pm = mat(C.yellow, { roughness: .38 });
  const body = new Mesh(new CapsuleGeometry(.3, .62, 8, 24), pm); body.rotation.z = Math.PI / 2; body.scale.z = .62; pad.add(body);
  [-1, 1].forEach((s) => { const g = new Mesh(new CapsuleGeometry(.2, .3, 8, 20), pm); g.position.set(s * .5, -.24, 0); g.rotation.z = s * .38; g.scale.z = .85; pad.add(g); const st = new Mesh(new CylinderGeometry(.105, .12, .1, 24), mat(C.ink)); st.rotation.x = Math.PI / 2; st.position.set(s * .2, -.12, .2); pad.add(st); });
  const cross = mat(C.ink); [[.26, .085], [.085, .26]].forEach(([a, b]) => { const m = new Mesh(new BoxGeometry(a, b, .07), cross); m.position.set(-.43, .06, .19); pad.add(m); });
  [[0, .09, C.red], [.09, 0, C.blue], [0, -.09, C.white], [-.09, 0, 0x12b886]].forEach(([x, y, c]) => { const m = new Mesh(new SphereGeometry(.052, 16, 16), mat(c, { roughness: .3 })); m.position.set(.43 + x, .06 + y, .19); pad.add(m); });

  const nodes = new Group();
  const pts = [[-.72, .1, 0], [0, .42, 0], [.72, .02, 0], [.02, -.42, 0]];
  const nb = (i, c) => { const m = new Mesh(new RoundedBoxGeometry(.44, .44, .26, 4, .09), mat(c, { roughness: .4 })); m.position.set(...pts[i]); nodes.add(m); };
  nb(0, C.white); nb(1, C.red); nb(2, C.yellow); nb(3, C.white);
  const curve = (a, b) => new CatmullRomCurve3([new Vector3(...pts[a]), new Vector3((pts[a][0] + pts[b][0]) / 2, pts[a][1], 0), new Vector3((pts[a][0] + pts[b][0]) / 2, pts[b][1], 0), new Vector3(...pts[b])]);
  const curves = [curve(0, 1), curve(1, 2), curve(2, 3)];
  curves.forEach((c) => nodes.add(new Mesh(new TubeGeometry(c, 24, .028, 8), mat(C.ink))));
  const pulse = new Mesh(new BoxGeometry(.15, .15, .15), mat(C.kraft)); pulse.position.z = .2; nodes.add(pulse);

  const bubbleS = new Shape(); { const w = .62, h = .42, r = .17; bubbleS.moveTo(-w + r, -h); bubbleS.lineTo(-.18, -h); bubbleS.lineTo(-.3, -h - .24); bubbleS.lineTo(.08, -h); bubbleS.lineTo(w - r, -h); bubbleS.quadraticCurveTo(w, -h, w, -h + r); bubbleS.lineTo(w, h - r); bubbleS.quadraticCurveTo(w, h, w - r, h); bubbleS.lineTo(-w + r, h); bubbleS.quadraticCurveTo(-w, h, -w, h - r); bubbleS.lineTo(-w, -h + r); bubbleS.quadraticCurveTo(-w, -h, -w + r, -h); }
  const bubble = new Group(); const bm = new Mesh(new ExtrudeGeometry(bubbleS, { depth: .12, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 4 }), mat(C.red, { roughness: .4 })); bm.position.z = -.06; bubble.add(bm);
  const dots = [-.26, 0, .26].map((x) => { const m = new Mesh(new SphereGeometry(.075, 18, 18), mat(C.white, { roughness: .3 })); m.position.set(x, 0, .1); bubble.add(m); return m; });

  put('browser', slab(1.66, 1.05, tex('/shots/epiere-academy.webp')), [0, .75, -.35], [-1.72, 3.05, -.7], [.02, .42, .05], [-1.02, 3.35, -.6]);
  put('phone', phone, [.6, .8, .2], [.5, 3.42, .1], [-.05, -.2, -.07], [.78, 3.5, -.2]);
  put('dash', slab(1.42, .82, tex('/shots/bauan-msmcs.webp'), C.ink), [0, .65, .1], [1.92, 3.0, -.35], [.02, -.5, -.05], [1.3, 2.3, .2]);
  put('pad', pad, [-.5, .55, .3], [1.95, 1.5, .85], [-.35, -.45, .16], [1.3, .75, 1.35]);
  put('nodes', nodes, [.3, .5, .2], [-1.98, 1.42, .8], [-.05, .45, .06], [-1.25, 2.18, .7]);
  put('chat', bubble, [-.4, .9, 0], [-.62, 4.08, .1], [0, .25, .1], [-.12, 2.62, .5]);

  const N = 46, nuts = new InstancedMesh(new CapsuleGeometry(.045, .07, 4, 8), mat(0xffffff, { roughness: .8 }), N); nuts.castShadow = true; world.add(nuts);
  const o3 = new Object3D(), nut = Array.from({ length: N }, () => ({ a: Math.random() * 6.28, r: 1.6 + Math.random() * 2.1, h: 1.6 + Math.random() * 2.2, s: Math.random() * 6, d: Math.random() * .35 }));

  if (solo) { items.forEach((i) => { i.show = solo.includes(i.key); }); crate.visible = nuts.visible = floor.visible = false; }

  /* layout */
  let slow = 0, level = 0, vw = 1, vh = 1, phoneView = false, dirty = true, scale = 1, off = new Vector3(), corner = new Vector3();
  const size = () => {
    const r = canvas.getBoundingClientRect(); vw = r.width; vh = r.height; phoneView = vw < 821;
    renderer.setPixelRatio(level ? 1 : Math.min(devicePixelRatio, phoneView ? 1.6 : 1.75)); renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    const dist = phoneView ? 13.4 : 12.6;
    camera.position.set(0, 3.5, dist); camera.lookAt(0, 1.75, 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    const halfH = Math.tan((14 * Math.PI) / 180) * dist, halfW = halfH * camera.aspect;
    if (phoneView) { scale = clamp(halfW / 2.35, .5, 1); off.set(0, 1.75 - halfH + .35, 0); }
    else { scale = clamp(halfW / 5.95, .52, 1); off.set(halfW * .45, -.62, 0); }
    corner.set(halfW - (phoneView ? .42 : .4) * halfH / 3.1, 1.75 - halfH + .1 * halfH / 3, 0);
    dirty = true;
  };
  size(); addEventListener('resize', size);

  /* pointer */
  const ptr = new Vector2(9, 9), look = new Vector2(), ray = new Raycaster(); let hot = null, spin = 0, spinV = 0, drag = null;
  const stage = document.getElementById('stage');
  stage.addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); if (drag !== null) { spinV = (e.clientX - drag) * .006; drag = e.clientX; } });
  canvas.addEventListener('pointerdown', (e) => { drag = e.clientX; }); addEventListener('pointerup', () => { drag = null; });
  const go = { nodes: '/ai-automation', phone: '/ai-ugc', browser: '/web-systems-games', dash: '/web-systems-games#systems', pad: '/web-systems-games#play' };
  let downAt = 0; canvas.addEventListener('pointerdown', (e) => { downAt = e.clientX; });
  canvas.addEventListener('click', (e) => { if (Math.abs(e.clientX - downAt) > 6 || !hot) return; if (hot === 'chat') document.querySelector('[data-chat-open]')?.click(); else location.href = go[hot]; });
  const tags = [...document.querySelectorAll('.tag')].map((el) => ({ el, key: el.dataset.item }));
  tags.forEach(({ el, key }) => { el.addEventListener('pointerenter', () => { hot = key; }); });

  const heroA = document.getElementById('hero-a'), heroB = document.getElementById('hero-b'), h1 = document.getElementById('h1'), h2 = heroB.querySelector('h2');
  const t0 = performance.now(); let seen = true, last = t0, p = 0;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) requestAnimationFrame(tick); else { vid.pause(); if (e.boundingClientRect.bottom <= 0) document.body.classList.add('shipped'); } }).observe(hero);
  const v = new Vector3(), w0 = new Vector3();

  function tick(now) {
    if (!seen || document.hidden) return;
    requestAnimationFrame(tick);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (still && !dirty) return;
    dirty = false;
    if (vid.paused && !still && p < .5) vid.play().catch(() => {});
    const t = still ? 20 : Math.max(0, now - t0) / 1000, r = hero.getBoundingClientRect();
    const target = still ? 0 : clamp(-r.top / Math.max(1, r.height - innerHeight)); p += (target - p) * Math.min(1, dt * 9); if (Math.abs(target - p) < .0005) p = target;

    const drop = clamp(t / .95), rip = step(1.0, 1.3, t) * (1 - step(.62, .7, p)), open = back(clamp((t - 1.15) / .75)) * (1 - step(.46, .64, p)), ship = step(.76, .985, p);
    look.lerp(ptr.x > 5 ? w0 : ptr, .06); spinV *= .94; spin += spinV; if (drag === null) spin *= .985;

    world.scale.setScalar(scale);
    world.position.copy(off); world.rotation.y = 0;
    const settle = Math.exp(-Math.max(0, t - .36) * 6) * Math.sin(Math.max(0, t - .36) * 22) * .13 * (t < 2 ? 1 : 0);
    const thud = Math.sin(step(.6, .72, p) * Math.PI) * .07;
    crate.scale.set(1 + settle * .6 + thud * .5, 1 - settle - thud, 1 + settle * .6 + thud * .5);
    crate.position.set(0, mix(9, 0, bounce(drop)), 0);
    const yaw = -.5 + look.x * .16 + spin + Math.sin(t * .5) * .025;
    crate.rotation.set(0, yaw, mix(-.35, 0, drop));

    // shipping to the corner
    if (ship > 0) {
      const cx = (corner.x - off.x) / scale, cy = (corner.y - off.y) / scale;
      crate.position.set(mix(0, cx, ship), mix(0, cy, ship) + Math.sin(ship * Math.PI) * 2.1, mix(0, 1.2, ship));
      crate.scale.setScalar(mix(1, .24 / scale, ship)); crate.rotation.y = mix(yaw, .0 - Math.PI * 2, ship); crate.rotation.z = Math.sin(ship * Math.PI) * -.3;
    }
    floor.material.opacity = .42 * (1 - ship) * clamp(t * 2);
    document.body.classList.toggle('shipped', p > .975 || still);
    canvas.style.opacity = p > .985 ? 0 : 1;

    fF.rotation.x = 2.86 * open; fB.rotation.x = -2.2 * open; fR.rotation.z = -2.5 * open; fL.rotation.z = 2.5 * open;
    pivotTape.scale.x = Math.max(.001, 1 - rip); pivotTape.visible = rip < .99;

    // hover
    if (ptr.x < 5 && p < .1 && t > 3) { ray.setFromCamera(ptr, camera); const hit = ray.intersectObjects(items.map((i) => i.obj), true)[0]; let k = null; if (hit) { let o = hit.object; while (o && !o.userData.key) o = o.parent; k = o?.userData.key ?? null; } if (k || !document.querySelector('.tag:hover')) hot = k; canvas.style.cursor = k ? 'pointer' : 'grab'; }

    items.forEach((it, i) => {
      const inn = still ? 1 : back(clamp((t - 1.45 - i * .09) / 1.05)), outp = step(.06 + i * .045, .3 + i * .045, p), f = inn * (1 - outp);
      const dest = phoneView ? it.small : it.out;
      it.hover += ((hot === it.key ? 1 : 0) - it.hover) * Math.min(1, dt * 9);
      const arc = Math.sin(clamp(f) * Math.PI) * 1.5;
      v.copy(it.home).applyAxisAngle(w0.set(0, 1, 0), crate.rotation.y); w0.set(0, 0, 0);
      it.obj.position.set(mix(v.x, dest.x, f) + look.x * .1 * (i % 2 ? 1 : -1), mix(v.y, dest.y, f) + arc + Math.sin(t * 1.1 + it.seed) * .055 * f, mix(v.z, dest.z, f) + it.hover * .5);
      it.obj.rotation.set(it.rot[0] + Math.sin(t * .8 + it.seed) * .04 - look.y * .1, it.rot[1] + (1 - f) * 2.4 + look.x * .22, it.rot[2] + Math.cos(t * .7 + it.seed) * .03 + (1 - f) * 1.2);
      it.obj.scale.setScalar(clamp(f * 1.25, .001, 1) * (phoneView ? .74 : 1) * (1 + it.hover * .12));
      it.obj.visible = f > .02 && t > 1.3 && it.show !== false;
    });
    const seg = (t * .7) % 3, ci = Math.floor(seg); curves[ci].getPoint(seg - ci, pulse.position); pulse.position.z = .2; pulse.rotation.set(t, t * 1.3, 0);
    dots.forEach((d, i) => { d.position.y = Math.max(0, Math.sin(t * 4 - i * .7)) * .07; });

    nut.forEach((n, i) => {
      const u = clamp((t - 1.4 - n.d) / 1.15); const ang = n.a + u * .4, rad = n.r * u, y = Math.max(.05, H * .8 + n.h * 2.2 * u - 7.2 * u * u * (1 + n.h * .12));
      const land = u >= 1 || (y <= .05 && u > .3); const gone = step(.05, .4, p);
      o3.position.set(Math.cos(ang) * rad * (1 - gone), land ? .05 : y, Math.sin(ang) * rad * .75 * (1 - gone) + .3); o3.rotation.set(n.s + (land ? 1.57 : u * 9), n.s, u * 5); o3.scale.setScalar(t < 1.4 ? .001 : 1 - gone * .999); o3.updateMatrix(); nuts.setMatrixAt(i, o3.matrix);
    });
    nuts.instanceMatrix.needsUpdate = true;

    renderer.render(scene, camera);
    // slower phones and laptops: drop sharpness first, then shadows
    if (t > 1 && !still) { slow = dt > .034 ? slow + 1 : Math.max(0, slow - .5); if (slow > 24 && level < 2) { slow = 0; level++; if (level === 1) size(); else { sun.castShadow = false; floor.visible = false; } } }
    if (!hero.classList.contains('ready')) hero.classList.add('ready');

    // labels
    const show = step(2.6, 3.1, t) * (1 - step(.02, .09, p));
    tags.forEach(({ el, key }) => {
      const it = items.find((x) => x.key === key); it.obj.getWorldPosition(v); v.y -= ({ browser: .82, phone: .95, dash: .68, pad: .66, nodes: .82 }[key]) * scale * (phoneView ? .78 : 1); v.project(camera);
      const x = clamp((v.x * .5 + .5) * vw - el.offsetWidth / 2, 8, vw - el.offsetWidth - 14), y = (-v.y * .5 + .5) * vh - 12;
      el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; el.style.opacity = show; el.style.pointerEvents = show > .5 ? 'auto' : 'none'; el.style.visibility = show > .02 ? 'visible' : 'hidden';
    });

    // headline packs down as the box fills
    if (!still) {
      const wIn = t < 1.6 ? mix(62, 116, back(clamp((t - .15) / 1.2))) : 116; h1.style.setProperty('--w', mix(wIn, 62, step(.04, .3, p)).toFixed(1));
      const ha = 1 - step(.12, .3, p); heroA.style.opacity = ha; heroA.style.visibility = ha < .02 ? 'hidden' : 'visible'; heroA.style.transform = `translateY(${(-p * 140).toFixed(1)}px)`;
      const hb = step(.25, .38, p) * (1 - step(.84, .95, p)); heroB.style.opacity = hb; h2.style.setProperty('--w', mix(62, 116, step(.25, .55, p)).toFixed(1));
    }
  }
  requestAnimationFrame(tick);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = performance.now(); requestAnimationFrame(tick); } });
}

function fallback() {
  hero.style.height = '100svh'; canvas.replaceWith(Object.assign(new Image(), { src: '/hero-box.webp', alt: '', className: 'poster' })); document.body.classList.add('shipped');
  document.getElementById('hero-b').remove(); document.getElementById('tags').remove();
}

if (hero && canvas) start();
