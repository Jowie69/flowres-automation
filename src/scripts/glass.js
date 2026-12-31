// The glass wall: one shader draws every tile. Each tile bends the picture of Jowie's work behind it,
// changes shape over time, wakes up near the pointer, and joins its neighbours into one clear picture on scroll.
const VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
const FS = `#version 300 es
precision highp float; out vec4 o;
uniform vec2 uRes, uGrid, uMouse; uniform float uT, uP, uIn, uAsp, uOver; uniform sampler2D uTex;
float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
mat2 rot(float k){ k = mod(k, 4.); return k < .5 ? mat2(1,0,0,1) : k < 1.5 ? mat2(0,1,-1,0) : k < 2.5 ? mat2(-1,0,0,-1) : mat2(0,-1,1,0); }
float bx(vec2 q, vec2 b, float r){ vec2 d = abs(q) - b + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }
float shape(vec2 q, float k){
  float b = bx(q, vec2(.965), .06);
  if (k < 1.) return b;
  if (k < 2.) return length(q) - .965;
  if (k < 3.) return max(b, length(q - vec2(-.965)) - 1.93);
  if (k < 4.) return max(b, 1. - length(q - vec2(.965)));
  if (k < 5.) return max(b, (q.x + q.y) * .7071);
  if (k < 6.) return max(max(length(q - vec2(-.965)) - 1.93, length(q - vec2(.965)) - 1.93), b);
  if (k < 7.) return q.y > 0. ? length(q) - .965 : bx(q, vec2(.965), .06);
  return (abs(q.x) + abs(q.y)) * .7071 - .68;
}
float form(vec2 q, vec2 id, float e){ float r = h1(id + e * 1.7); return shape(rot(floor(h1(id * 1.3 + e) * 4.)) * q, floor(r * 8.)); }
vec3 pic(vec2 uv, float lod){ float a = uRes.x / uRes.y; vec2 s = a > uAsp ? vec2(1., uAsp / a) : vec2(a / uAsp, 1.); uv = (uv - .5) * s * .94 + .5 + vec2(sin(uT * .07) * .02, 0.); return textureLod(uTex, vec2(uv.x, 1. - uv.y), lod).rgb; }
void main(){
  vec2 px = gl_FragCoord.xy, cell = uRes / uGrid, g = px / cell, id = floor(g), q = fract(g) * 2. - 1.;
  float seed = h1(id + 3.1), per = 5. + seed * 6., ph = uT / per + seed * 9., e = floor(ph), t = smoothstep(.82, 1., fract(ph));
  t = t * t * (3. - 2. * t);
  float w = 2.4 / cell.y;
  #define D(v) mix(mix(form(v, id, e), form(v, id, e + 1.), t), bx(v, vec2(1.02), .001), uP)
  float d = D(q), eps = .02; vec2 n = vec2(D(q + vec2(eps, 0.)) - d, D(q + vec2(0., eps)) - d) / eps;
  float born = smoothstep(0., 1., uIn * 1.9 - (id.x / uGrid.x) * .55 - h1(id + 8.) * .35); d += (1. - born) * 1.9;
  float bev = mix(.3, .02, uP), h = clamp(-d / bev, 0., 1.), slope = (1. - h) * (1. - h) * (1. - uP);
  float near = exp(-dot((px - uMouse) / cell.y, (px - uMouse) / cell.y) * .42) * uOver;
  float kind = h1(id + floor(e * .5) * 2.3 + 1.9), clear = clamp(uP + near, 0., 1.);
  vec2 c = (id + .5 + q * .5 * mix(.72, 1., uP)) / uGrid; float lod = 0.; vec2 off = -n * slope * .12;
  float rib = 0.;
  if (kind > .3 && kind < .56) { float f = fract(q.x * 4.5) - .5; off.x += f * .085 * (1. - clear); rib = (1. - clear) * f; lod = 1.8 * (1. - clear); }
  else if (kind >= .56 && kind < .72) lod = 4.6 * (1. - clear);
  c += off * vec2(uGrid.y / uGrid.x, 1.) * 1.6;
  vec3 col = vec3(pic(c + n * slope * .006, lod).r, pic(c, lod).g, pic(c - n * slope * .006, lod).b);
  float l = dot(col, vec3(.3, .59, .11));
  vec3 petrol = mix(vec3(.016, .055, .072), mix(vec3(.05, .27, .33), vec3(.5, .69, .74), smoothstep(.45, 1., l)), smoothstep(.0, .9, l));
  float tone = kind < .3 ? .55 : .88; tone *= 1. - clear; col = mix(col * mix(.8, .96, uP), petrol, tone);
  if (kind >= .72) {
    vec3 s = kind < .87 ? mix(vec3(.03, .16, .2), vec3(.06, .36, .43), q.y * .5 + .5) : kind < .945 ? mix(vec3(.3, .38, .41), vec3(.6, .68, .71), q.y * .5 + .5) : vec3(.56, .96, .84);
    col = mix(s, col, clear);
  }
  vec2 ld = normalize((uMouse - px) * uOver + vec2(-.5, .9) * cell.y * 2.); vec3 N = normalize(vec3(n * slope * 2.2, 1.));
  float spec = pow(max(dot(N, normalize(vec3(ld, .75))), 0.), 22.), rim = smoothstep(.1, 0., -d) * (1. - uP);
  col += spec * .38 * (1. - uP) + rim * (.1 + .3 * max(dot(n, ld), 0.)) * vec3(.8, .95, 1.) + rib * .09;
  col += near * rim * vec3(.35, .95, .78) * .9;
  col *= 1. + (q.y * .06) * (1. - uP);
  float a = 1. - smoothstep(-w, w * .4, d); a *= mix(.97, 1., uP);
  o = vec4(col * a, a);
}`;
export const mount = (cv, { onReady } = {}) => {
  const gl = cv.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(['uRes', 'uGrid', 'uMouse', 'uT', 'uP', 'uIn', 'uAsp', 'uOver'].map((k) => [k, gl.getUniformLocation(pr, k)]));
  const S = { p: 0, q: 0, qTo: 0, fold: 0, next: null, on: false, ready: false, born: 0, over: 0, overTo: 0, m: [0, 0], mt: [0, 0], t0: performance.now() }; let W = 0, H = 0, dpr = 1, raf = 0;
  const size = () => { const r = cv.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 1.75); W = Math.max(1, Math.round(r.width * dpr)); H = Math.max(1, Math.round(r.height * dpr)); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } gl.viewport(0, 0, W, H); gl.uniform2f(U.uRes, W, H); const st = getComputedStyle(cv); gl.uniform2f(U.uGrid, +st.getPropertyValue('--cols') || 12, +st.getPropertyValue('--rows') || 3); if (still) draw(performance.now()); };
  const paint = (src) => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); gl.uniform1f(U.uAsp, src.width / src.height); };
  const draw = (now) => {
    const dt = Math.min(60, now - (S.last || now));
    if (S.ready) S.born = still ? 1 : Math.min(1, S.born + dt / 1500); S.last = now; S.over += (S.overTo - S.over) * .08; S.m[0] += (S.mt[0] - S.m[0]) * .13; S.m[1] += (S.mt[1] - S.m[1]) * .13;
    gl.uniform1f(U.uT, still ? 4 : (now - S.t0) / 1000); if (S.next) { S.fold = still ? 1 : Math.min(1, S.fold + dt / 420); if (S.fold === 1) { paint(S.next); S.next = null; S.q = still ? S.qTo : 0; } } else S.fold = Math.max(0, S.fold - dt / 700); if (!S.next && S.fold < .35) S.q += (S.qTo - S.q) * (still ? 1 : .055);
    const e = S.fold * S.fold * (3 - 2 * S.fold); gl.uniform1f(U.uP, Math.max(S.p, S.q)); gl.uniform1f(U.uIn, S.born * (1 - e)); gl.uniform1f(U.uOver, S.over); gl.uniform2f(U.uMouse, S.m[0] * dpr, H - S.m[1] * dpr);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (S.ready) gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const tick = (now) => { if (!S.on) return; draw(now); if (!still) raf = requestAnimationFrame(tick); };
  const img = new Image(); img.src = innerWidth < 700 ? cv.dataset.wall.replace('.webp', '-m.webp') : cv.dataset.wall;
  img.decode().then(() => { gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); paint(img); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT); S.ready = true; size(); cv.classList.add('ready'); onReady?.(); if (still) draw(0); }).catch(() => {});
  new IntersectionObserver(([e]) => { const was = S.on; S.on = e.isIntersecting; if (S.on && !was) { cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); } }).observe(cv);
  new ResizeObserver(size).observe(cv); size();
  cv.parentElement.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); S.mt = [e.clientX - r.left, e.clientY - r.top]; if (!S.overTo) { S.overTo = 1; S.m = [...S.mt]; } }, { passive: true });
  cv.parentElement.addEventListener('pointerleave', () => { S.overTo = 0; });
  return { aspect: () => W / H, swap: (src) => { S.next = src || img; S.qTo = src ? 1 : 0; if (still) { S.last = 0; draw(0); draw(0); } }, set: (p) => { S.p = p; if (still) draw(0); } };
};
