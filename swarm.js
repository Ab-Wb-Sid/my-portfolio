// 9,000 balls that fly from one shape to the next. All motion happens on the graphics card.
import * as THREE from 'three';

const W = 100, TAU = Math.PI * 2;
export const STAGES = ['burst', 'sun', 'browser', 'code', 'robot', 'globe', 'field', 'ball'];

// Paint a shape on a small canvas and read it back as points: [x, y, r, g, b].
function paint(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true }); draw(x);
  const d = x.getImageData(0, 0, w, h).data, out = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (j * w + i) * 4; if (d[k + 3] > 128) out.push([(i + 0.5 - w / 2) / h, (h / 2 - j - 0.5) / h, d[k], d[k + 1], d[k + 2]]); }
  return out;
}

export class Swarm {
  constructor(env, { count, still }) {
    const N = (this.N = count), H = (this.H = Math.ceil(N / W)), S = STAGES.length;
    this.still = still; this.pos = new Float32Array(W * H * S * 4); this.col = new Float32Array(W * H * S * 4);
    this.order = Array.from({ length: N }, (_, i) => i); let seed = 7; const rnd = (this.rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646);
    for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [this.order[i], this.order[j]] = [this.order[j], this.order[i]]; }
    this.shapes();
    const tex = (a) => { const t = new THREE.DataTexture(a, W, H * S, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; };
    this.u = {
      tPos: { value: tex(this.pos) }, tCol: { value: tex(this.col) }, uStage: { value: 0 }, uTime: { value: 0 }, uMouse: { value: new THREE.Vector3(99, 99, 0) }, uPush: { value: 1 },
      uOff: { value: Array.from({ length: S }, () => new THREE.Vector4(0, 0, 0, 1)) }, uRot: { value: Array.from({ length: S }, () => new THREE.Vector2()) }, uSwirl: { value: still ? 0 : 1 },
    };
    this.scene = new THREE.Scene(); this.scene.environment = env; this.scene.environmentIntensity = 0.55;
    const key = new THREE.DirectionalLight('#fff0e4', 2.6); key.position.set(-5, 8, 9); this.scene.add(key, new THREE.HemisphereLight('#ffe6d6', '#5a2060', 0.9));
    this.cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100); this.cam.position.z = 20; this.vh = 2 * 20 * Math.tan(THREE.MathUtils.degToRad(15));
    const g = new THREE.InstancedBufferGeometry(), ico = new THREE.IcosahedronGeometry(1, 1);
    // Share the corners between triangles: 42 points a ball instead of 240.
    const src = ico.attributes.position, seen = new Map(), verts = [], idx = [];
    for (let i = 0; i < src.count; i++) { const p = [src.getX(i), src.getY(i), src.getZ(i)], key = p.map((v) => Math.round(v * 1e4)).join(); if (!seen.has(key)) { seen.set(key, seen.size); verts.push(...p); } idx.push(seen.get(key)); }
    const at = new THREE.Float32BufferAttribute(verts, 3); g.setAttribute('position', at); g.setAttribute('normal', at); g.setIndex(idx); g.instanceCount = N;
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.42 });
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
uniform highp sampler2D tPos, tCol; uniform float uStage, uTime, uPush, uSwirl; uniform vec3 uMouse; uniform vec4 uOff[${S}]; uniform vec2 uRot[${S}]; varying vec3 vC;
float hash(float n){ return fract(sin(n * 78.233) * 43758.5453); }
void place(int s, out vec3 p, out float r, out vec3 c){
  ivec2 uv = ivec2(gl_InstanceID % ${W}, gl_InstanceID / ${W} + s * ${H}); vec4 d = texelFetch(tPos, uv, 0); p = d.xyz; r = d.w;
  if (s == 1) { float w = length(p.xy), k = uTime * (w > .57 ? -.12 : .07); p.xy = mat2(cos(k), sin(k), -sin(k), cos(k)) * p.xy; float v = sin(w * 34. - uTime * 1.6); p.z += v * .018; r *= 1. + v * .16; }
  if (s == 5) r *= .72 + .5 * smoothstep(-.2, 1., sin(p.y * 16. + sin(p.x * 7. + uTime * .5) * 1.6 - uTime * 1.1) );
  float a = uRot[s].x, b = uRot[s].y; p = vec3(p.x * cos(a) + p.z * sin(a), p.y, p.z * cos(a) - p.x * sin(a)); p = vec3(p.x, p.y * cos(b) - p.z * sin(b), p.y * sin(b) + p.z * cos(b));
  c = texelFetch(tCol, uv, 0).rgb; if (s == 5) c = mix(c * .22, c, smoothstep(-.3, .2, p.z));
  p = p * uOff[s].w + uOff[s].xyz; r *= uOff[s].w;
}`).replace('#include <begin_vertex>', `
  float id = float(gl_InstanceID), h1 = hash(id), h2 = hash(id + 9.1), h3 = hash(id + 3.7), st = clamp(uStage, 0., ${S - 1}.);
  int s0 = min(int(st), ${S - 2}); float f = st - float(s0); vec3 pa, pb, ca, cb; float ra, rb; place(s0, pa, ra, ca); place(s0 + 1, pb, rb, cb);
  float m = smoothstep(h1 * .5, h1 * .5 + .5, f), arc = sin(m * PI);
  vec3 q = mix(pa, pb, m) + arc * uSwirl * vec3(sin(h2 * 6.283 + m * 3.) * 2.6, cos(h3 * 6.283 + m * 2.) * 2., (h2 - .3) * 6.);
  float rr = mix(ra, rb, m) * (1. + arc * .5); q.y += sin(uTime * 1.3 + h1 * 40.) * rr * .35 * uSwirl;
  vec2 away = q.xy - uMouse.xy; float near = exp(-dot(away, away) * 1.5) * uPush; q.xy += normalize(away + .0001) * near * .55; q.z += near * (1.2 + h2 * 1.6);
  vC = mix(ca, cb, m); vec3 transformed = position * rr + q;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vC;').replace('#include <color_fragment>', 'diffuseColor.rgb = vC;');
    };
    this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; this.scene.add(this.mesh);
  }

  put(s, n, x, y, z, r, c) {
    const id = this.order[n], k = (((Math.floor(id / W) + s * this.H) * W) + (id % W)) * 4;
    this.pos.set([x, y, z, r], k); this.col.set([c.r, c.g, c.b, 1], k);
  }

  // Spread every ball over the painted pixels; extra balls become layers behind, so flat drawings gain thickness.
  solid(s, px, cell, depth, layers) {
    const N = this.N, P = px.length, c = new THREE.Color(), step = P * layers > N ? (P * layers) / N : 1;
    for (let n = 0; n < N; n++) {
      const i = Math.floor(n * step), q = px[Math.min(i, P * layers - 1) % P], layer = Math.floor(i / P) % layers, spare = i >= P * layers;
      c.setRGB(q[2] / 255, q[3] / 255, q[4] / 255, THREE.SRGBColorSpace); if (layer) c.multiplyScalar(0.62);
      this.put(s, n, q[0], q[1], depth(q) - layer * cell * 1.05, spare ? 0 : cell * 0.56, c);
    }
  }

  shapes() {
    const N = this.N, rnd = this.rnd, c = new THREE.Color();
    // 0 and 7: everything inside one ball
    for (const s of [0, 7]) for (let n = 0; n < N; n++) this.put(s, n, (rnd() - 0.5) * 0.4, (rnd() - 0.5) * 0.4, (rnd() - 0.5) * 0.4, 0, c.set('#FFD9B8'));
    // 1: a sun behind the photo, laid out like the seeds of a sunflower, with one thin ring around it
    const hot = new THREE.Color('#ff5c6c'), deep = new THREE.Color('#e23a5a'), pale = new THREE.Color('#ffd9b8'), ring = 420;
    for (let n = 0; n < N; n++) {
      const out = n < ring, r = out ? 0.6 : 0.545 * Math.sqrt((n - ring + 0.5) / (N - ring)), a = out ? (n / ring) * TAU : n * 2.399963;
      c.copy(deep).lerp(hot, Math.min(1, r * 2.4)); if (!out && r > 0.5) c.lerp(pale, (r - 0.5) * 16); if (out) c.copy(pale);
      this.put(1, n, Math.cos(a) * r, Math.sin(a) * r, -0.12, out ? 0.0034 : 0.0044 + r * 0.0036, c);
    }
    // 2: a browser window with a pointer in front
    const plum = '#2c1234', cream = '#fbe9e4', peach = '#ffd9b8', rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
    this.solid(2, paint(84, 64, (x) => {
      x.fillStyle = cream; rr(x, 2, 4, 76, 54, 5); x.fillStyle = plum; rr(x, 2, 4, 76, 10, 4); x.fillRect(2, 9, 76, 5);
      x.fillStyle = peach; for (const i of [0, 1, 2]) { x.beginPath(); x.arc(9.5 + i * 8, 9.5, 2.7, 0, TAU); x.fill(); }
      x.fillStyle = plum; rr(x, 9, 20, 30, 5, 1); rr(x, 9, 28, 24, 3, 1); rr(x, 9, 34, 27, 3, 1); x.fillStyle = '#c22b47'; rr(x, 9, 42, 16, 8, 3); x.fillStyle = '#e88f86'; rr(x, 44, 20, 28, 31, 3);
      x.fillStyle = '#17081c'; x.beginPath(); x.moveTo(54, 32); x.lineTo(54, 61); x.lineTo(61, 54); x.lineTo(66, 63.5); x.lineTo(71, 61); x.lineTo(66, 52); x.lineTo(75, 51); x.fill();
    }), 1 / 64, (q) => (q[2] === 0x17 && q[3] < 12 ? 0.16 : q[2] === 0xc2 ? 0.05 : 0), 2);
    // 3: code brackets
    this.solid(3, paint(100, 60, (x) => {
      x.lineWidth = 11; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = plum; x.beginPath(); x.moveTo(29, 13); x.lineTo(9, 30); x.lineTo(29, 47); x.moveTo(71, 13); x.lineTo(91, 30); x.lineTo(71, 47); x.stroke();
      x.strokeStyle = cream; x.beginPath(); x.moveTo(58, 7); x.lineTo(42, 53); x.stroke();
    }), 1 / 60, () => 0.08, 7);
    // 4: a robot
    this.solid(4, paint(66, 66, (x) => {
      x.fillStyle = plum; x.fillRect(31, 10, 4, 7); rr(x, 2, 30, 7, 16, 3); rr(x, 57, 30, 7, 16, 3); x.fillStyle = peach; x.beginPath(); x.arc(33, 6.5, 6, 0, TAU); x.fill();
      x.fillStyle = cream; rr(x, 9, 15, 48, 46, 12); x.fillStyle = plum; rr(x, 15, 23, 36, 19, 8); x.fillStyle = peach; for (const i of [24, 42]) { x.beginPath(); x.arc(i, 32.5, 4.2, 0, TAU); x.fill(); }
      x.fillStyle = '#c22b47'; rr(x, 23, 48, 20, 5, 2.5);
    }), 1 / 66, (q) => 0.12 - (q[0] * q[0] + q[1] * q[1]) * 0.35, 3);
    // 5: the skills globe
    const a = new THREE.Color('#ff5c6c'), b = new THREE.Color('#7a2b6a'), d = new THREE.Color('#ffd9b8');
    for (let n = 0; n < N; n++) {
      const y = 1 - (2 * (n + 0.5)) / N, r = Math.sqrt(1 - y * y), t = n * 2.399963, k = 0.5 + 0.5 * Math.sin(y * 7 + Math.cos(t * 1) * r * 3);
      c.copy(b).lerp(a, k * 0.9); if (rnd() > 0.95) c.copy(d); this.put(5, n, Math.cos(t) * r * 0.42, y * 0.42, Math.sin(t) * r * 0.42, 0.0052 * Math.sqrt(9000 / N), c);
    }
    // 6: quiet dust behind the project list
    for (let n = 0; n < N; n++) { const big = n < 70; this.put(6, n, (rnd() - 0.5) * 3.4, (rnd() - 0.5) * 2, -0.3 - rnd() * 1.6, big ? 0.004 + rnd() * rnd() * 0.034 : 0, c.set(big ? '#3d1746' : '#5a3560')); }
  }

  resize(w, h) { this.w = w; this.h = h; this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  // Pin a stage to an element's rectangle on screen, so shapes scroll and scale with the layout.
  pin(s, cx, cy, size) { const k = this.vh / this.h; this.u.uOff.value[s].set((cx - this.w / 2) * k, (this.h / 2 - cy) * k, 0, size * k); }
}
