// The table tennis court: the name in 3D letters, a playable rally, and the serve in the contact section.
import * as THREE from 'three';
import { glyphs, upm } from './data.js';

const C = { plum: '#17081C', cloth: '#4E1D58', cream: '#FBE9E4', coral: '#FF5C6C', wine: '#A3213F', peach: '#FFD9B8' };
const G = 34, R = 0.44, BAT_Z = 8.6, V = THREE.Vector3;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));

function glyphShapes(ch, size) {
  const k = size / upm, path = new THREE.ShapePath();
  for (const c of glyphs[ch].d) {
    const n = c.slice(1).map((v) => v * k);
    if (c[0] === 'M') path.moveTo(n[0], n[1]);
    if (c[0] === 'L') path.lineTo(n[0], n[1]);
    if (c[0] === 'Q') path.quadraticCurveTo(...n);
    if (c[0] === 'C') path.bezierCurveTo(...n);
  }
  return path.toShapes();
}

export function studio(renderer) {
  // Soft boxes that give the balls and letters their reflections.
  const s = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer);
  s.background = new THREE.Color('#2a0f33');
  const box = (color, power, w, h, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: 2 }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  box('#fff1e8', 7, 9, 5, 0, 9, 3); box('#ff5c6c', 5, 3, 9, -10, 1, 1); box('#ffd9b8', 4, 3, 7, 10, 3, 3); box('#fff1e8', 1.6, 12, 3, 0, 2, 12);
  const t = pm.fromScene(s, 0.03).texture; pm.dispose(); return t;
}

export class Court {
  constructor(env, { phone, tall, still, onScore, onTick }) {
    Object.assign(this, { phone, tall, still, onScore, onTick });
    this.scene = new THREE.Scene(); this.scene.environment = env; this.scene.environmentIntensity = 0.55;
    this.cam = new THREE.PerspectiveCamera(32, 1, 0.1, 160);
    this.rally = 0; this.best = 0; this.paused = still; this.user = -1e9; this.t = 0;
    this.want = new V(0, 1.7, BAT_Z); this.tableW = tall ? 11 : 27; this.tableL = 27;
    this.lights(); this.table(); this.letters(); this.batAndBall();
    this.serve(0.6);
  }

  lights() {
    const key = new THREE.DirectionalLight('#fff0e4', 3.1); key.position.set(-9, 19, 13); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.04; key.shadow.radius = 5;
    Object.assign(key.shadow.camera, { left: -24, right: 24, top: 20, bottom: -20, near: 1, far: 60 });
    const rim = new THREE.DirectionalLight(C.coral, 2.2); rim.position.set(14, 7, -16);
    const rim2 = new THREE.DirectionalLight(C.coral, 1.4); rim2.position.set(-15, 4, -14);
    this.scene.add(key, rim, rim2, new THREE.HemisphereLight('#ffd9b8', '#3a1244', 0.7));
  }

  table() {
    const g = (this.tableG = new THREE.Group()), w = this.tableW, l = this.tableL;
    const mesh = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m; };
    const cloth = new THREE.MeshPhysicalMaterial({ color: C.cloth, roughness: 0.95, envMapIntensity: 0.5 });
    const line = new THREE.MeshStandardMaterial({ color: C.cream, roughness: 0.6 });
    const top = mesh(new THREE.BoxGeometry(w, 0.5, l), cloth, 0, -0.26, 0); top.castShadow = true;
    const strip = (sx, sz, x, z) => mesh(new THREE.BoxGeometry(sx, 0.03, sz), line, x, 0, z);
    strip(0.2, l, -w / 2 + 0.1, 0); strip(0.2, l, w / 2 - 0.1, 0); this.mid = strip(0.07, l, 0, 0); strip(w, 0.2, 0, l / 2 - 0.1); strip(w, 0.2, 0, -l / 2 + 0.1);
    // Net: a real mesh texture, a cream tape and coral posts.
    const cv = document.createElement('canvas'); cv.width = cv.height = 32; const x = cv.getContext('2d');
    x.strokeStyle = C.cream; x.lineWidth = 3; x.strokeRect(0, 0, 32, 32);
    const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set((w + 1.6) * 4, 4.4); tex.anisotropy = 8;
    const net = mesh(new THREE.PlaneGeometry(w + 1.6, 1.1), new THREE.MeshStandardMaterial({ map: tex, alphaMap: tex, transparent: true, side: 2, opacity: 0.6 }), 0, 0.55, 0); net.castShadow = false;
    mesh(new THREE.BoxGeometry(w + 1.6, 0.16, 0.07), line, 0, 1.14, 0).castShadow = true;
    const post = new THREE.MeshStandardMaterial({ color: C.coral, roughness: 0.35 });
    for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.7, 20), post, s * (w / 2 + 0.8), 0.45, 0).castShadow = true;
    this.scene.add(g);
  }

  letters() {
    const rows = this.tall ? ['Abdul', 'Wahab', 'Siddiqi'] : ['Abdul Wahab', 'Siddiqi'], size = this.tall ? 4.1 : 5.1, lead = size * 0.86;
    this.name = new THREE.Group(); this.L = []; this.wall = 0;
    rows.forEach((row, r) => {
      let x = 0; const made = [];
      for (const ch of row) {
        if (ch === ' ') { x += size * 0.24; continue; }
        const geo = new THREE.ExtrudeGeometry(glyphShapes(ch, size), { depth: 0.9, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.07, bevelSegments: 3, curveSegments: 7 });
        const w = (glyphs[ch].w / upm) * size; geo.computeBoundingBox();
        const b = geo.boundingBox, cx = (b.min.x + b.max.x) / 2, cy = (b.min.y + b.max.y) / 2; geo.translate(-cx, -cy, -0.45);
        const face = new THREE.MeshStandardMaterial({ color: C.cream, roughness: 0.38, emissive: C.cream, emissiveIntensity: 0.3 }), side = new THREE.MeshStandardMaterial({ color: C.wine, roughness: 0.45 });
        const m = new THREE.Mesh(geo, [face, side]); m.castShadow = m.receiveShadow = true;
        made.push({ m, face, side, x: x + cx, y: cy, w: b.max.x - b.min.x, h: b.max.y - b.min.y }); x += w - size * 0.012;
      }
      this.wall = Math.max(this.wall, x);
      made.forEach((o) => {
        const home = new V(o.x - x / 2, o.y + (rows.length - 1 - r) * lead + size * 0.24, -9.4), i = this.L.length;
        const l = { ...o, home, lit: false, glow: 0, z: 0, vz: 0, rx: 0, vr: 0, ry: 0, vy: 0, out: new V(home.x * rand(0.7, 1.5) + rand(-3, 3), rand(-5, 9) + (r ? -3 : 4), rand(4, 22)), spin: new V(rand(-3, 3), rand(-3, 3), rand(-2, 2)), i };
        this.L.push(l); this.name.add(l.m); l.m.position.copy(home);
      });
    });
    this.top = (rows.length - 1) * lead + size * 0.95; this.scene.add(this.name);
  }

  batAndBall() {
    const outline = (r, handle) => {
      const s = new THREE.Shape(), a = 0.62;
      s.absarc(0, 0, r, -Math.PI / 2 + a, Math.PI * 1.5 - a, false);
      if (handle) { s.quadraticCurveTo(-0.36, -r * 1.02, -0.3, -r * 1.25); s.lineTo(-0.36, -r * 2.05); s.quadraticCurveTo(0, -r * 2.16, 0.36, -r * 2.05); s.lineTo(0.3, -r * 1.25); s.quadraticCurveTo(0.36, -r * 1.02, Math.sin(a) * r, -Math.cos(a) * r); }
      return s;
    };
    const ex = (shape, depth, mat, z) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 40 }); const m = new THREE.Mesh(g, mat); m.position.z = z; m.castShadow = true; return m; };
    const wood = new THREE.MeshPhysicalMaterial({ color: '#E8A67A', roughness: 0.4, clearcoat: 0.6 }), rubber = new THREE.MeshPhysicalMaterial({ color: C.coral, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.4 });
    this.bat = new THREE.Group(); this.batIn = new THREE.Group(); this.bat.add(this.batIn);
    this.batIn.add(ex(outline(1.5, true), 0.12, wood, -0.06), ex(outline(1.44), 0.07, rubber, 0.09), ex(outline(1.44), 0.07, rubber, -0.16));
    const grip = ex(new THREE.Shape([[-0.27, -1.85], [0.27, -1.85], [0.24, -3.0], [-0.24, -3.0]].map((p) => new THREE.Vector2(...p))), 0.34, wood, -0.17); this.batIn.add(grip);
    this.bat.position.copy(this.want); this.scene.add(this.bat); this.swing = 0;
    const mat = new THREE.MeshPhysicalMaterial({ color: C.peach, roughness: 0.32, clearcoat: 0.6, emissive: C.peach, emissiveIntensity: 0.12 });
    this.ball = new THREE.Mesh(new THREE.SphereGeometry(R, 40, 28), mat); this.ball.castShadow = true; this.scene.add(this.ball); this.squash = 0;
    this.trail = new THREE.InstancedMesh(new THREE.SphereGeometry(R, 14, 10), new THREE.MeshBasicMaterial({ color: C.coral, transparent: true, opacity: 0.2, depthWrite: false }), 16);
    this.trail.frustumCulled = false; this.past = Array.from({ length: 16 }, () => new V(0, -99, 0)); this.scene.add(this.trail); this.dummy = new THREE.Object3D();
  }

  // ---- rally: every stroke is a parabola with a known end, so the ball always arrives where it should.
  fly(to, T, then) {
    const p = this.ball.position.clone();
    this.seg = { p, v: new V((to.x - p.x) / T, (to.y - p.y + 0.5 * G * T * T) / T, (to.z - p.z) / T), t: 0, T, then };
  }
  serve(wait = 0.7) { this.seg = null; this.wait = wait; this.goal = null; }
  mine() { return this.t - this.user < 8; }
  pick(aimX) {
    const open = this.L.filter((l) => !l.lit); if (!open.length) return this.L[Math.floor(Math.random() * this.L.length)];
    if (aimX === undefined) return open[Math.floor(Math.random() * open.length)];
    return open.reduce((a, b) => (Math.abs(b.home.x - aimX) + b.i * 0.01 < Math.abs(a.home.x - aimX) + a.i * 0.01 ? b : a));
  }
  strike(aimX) {
    const l = this.pick(aimX); this.swing = 1; this.onTick?.(1);
    this.fly(new V(l.home.x + rand(-0.2, 0.2) * l.w, l.home.y + rand(-0.2, 0.2) * l.h, l.home.z + 1), 0.78, () => this.hitLetter(l));
  }
  hitLetter(l) {
    l.lit = true; l.vz = -17; l.vr = -7; l.vy = rand(-5, 5); this.onTick?.(1.5);
    if (!(this.party > 0) && this.L.every((q) => q.lit)) { this.party = 3.2; this.onScore?.(this.rally, this.best, true); }
    const reach = this.tall ? 3.6 : 6.4, x = clamp(l.home.x * 0.35 + rand(-1.5, 1.5), -reach, reach);
    this.fly(new V(x, R, rand(2.2, 4.4)), 0.78, () => {
      this.squash = 1; this.onTick?.(0.7);
      this.land = clamp(x + rand(-1.6, 1.6), this.low ? 0.5 : -reach, reach);
      this.fly(new V(this.land, 1.7, BAT_Z), 0.52, () => this.atBat());
    });
  }
  atBat() {
    if (!this.mine()) return this.strike();
    const d = this.ball.position.x - this.bat.position.x;
    if (Math.abs(d) < 2.05) {
      this.rally++; this.best = Math.max(this.best, this.rally); this.onScore?.(this.rally, this.best);
      return this.strike(this.ball.position.x * 0.5 + d * 6.5 + clamp(this.batV * 0.35, -5, 5));
    }
    this.rally = 0; this.onScore?.(0, this.best);
    const v = this.seg.v; v.y -= G * this.seg.T; this.seg = { p: this.ball.position.clone(), v: v.clone(), t: 0, T: 0.9, then: () => this.serve(0.5) };
  }
  aim(ndcX, ndcY) { // pointer in hero
    const d = new V(ndcX, ndcY, 0.5).unproject(this.cam).sub(this.cam.position), k = (BAT_Z - this.cam.position.z) / d.z;
    this.want.set(clamp(this.cam.position.x + d.x * k, -9, 9), clamp(this.cam.position.y + d.y * k, 1.75, 3.4), BAT_Z); this.user = this.t;
  }
  release() { this.user = -1e9; }

  play(dt) {
    if (this.party > 0) { this.party -= dt; if (this.party <= 0) { this.L.forEach((l) => (l.lit = false)); this.onScore?.(this.rally, this.best); } }
    const b = this.ball, wantX = this.mine() ? this.want.x : this.seg && this.land !== undefined ? this.land : 0, was = this.bat.position.x;
    this.bat.position.x = damp(was, wantX, this.mine() ? 22 : 6, dt); this.bat.position.y = damp(this.bat.position.y, this.mine() ? this.want.y : 1.7, 14, dt);
    this.batV = (this.bat.position.x - was) / Math.max(dt, 0.001);
    if (!this.seg) {
      b.position.set(this.bat.position.x, 2.4 + Math.abs(Math.sin(this.t * 5)) * 0.8, BAT_Z - 0.8);
      if ((this.wait -= dt) <= 0) this.strike(this.mine() ? this.bat.position.x : undefined);
    } else {
      const s = this.seg; s.t += dt; const t = Math.min(s.t, s.T);
      b.position.set(s.p.x + s.v.x * t, s.p.y + s.v.y * t - 0.5 * G * t * t, s.p.z + s.v.z * t);
      if (s.t >= s.T) { const f = s.then; f(); }
    }
  }

  // Contact: the ball is dribbled on the bat until the message is sent.
  send() { this.sent = 0.0001; this.swing = 1; this.onTick?.(1.2); }
  dribble(dt) {
    const bx = this.phone ? 2.6 : 4.4, bz = 4.6; this.bat.position.set(bx, 1.1 + Math.sin(this.t * 3.4) * 0.12, bz);
    if (this.sent) {
      this.sent += dt; const t = this.sent, a = 0.62;
      if (t < a) { const k = t / a; this.ball.position.set(bx, lerp(1.6, R, k) + Math.sin(k * Math.PI) * 2.4, lerp(bz, -4, k)); }
      else { const k = (t - a) / 0.8; this.ball.position.set(bx, R + Math.sin(Math.min(k, 1) * 2.2) * 3.4 - k * k * 2, -4 - k * 13); }
      if (t > 2.6) this.sent = 0;
    } else this.ball.position.set(bx, 1.6 + Math.abs(Math.sin(this.t * 3.4)) * 1.5, bz);
  }

  update(dt, mode, p) {
    this.t += dt;
    const contact = mode === 'contact';
    if (contact !== !!this.inContact) { // both scenes share one bat and ball, so remember where the rally was
      if (contact) this.kept = [this.bat.position.clone(), this.ball.position.clone()];
      else { this.bat.position.copy(this.kept[0]); this.ball.position.copy(this.kept[1]); }
      this.inContact = contact;
    }
    this.name.visible = !contact; const wide = this.fit > 1.1;
    if (contact) this.tableG.scale.set(this.phone ? 11 / this.tableW : 0.62 * (this.fit || 1) * (wide ? 3 : 1), 1, this.phone ? 0.62 : 1.12); else this.tableG.scale.set(this.tall ? 1.5 : 1, 1, this.tall ? 4 : 3);
    this.mid.visible = contact ? this.phone : !this.tall; this.bat.scale.setScalar(contact ? 0.86 : 1);
    if (contact) this.dribble(this.paused && !this.sent ? 0 : dt);
    else if (!this.paused && p < 0.5) this.play(dt);
    else if (this.paused && !this.seg) this.ball.position.set(this.bat.position.x + 2.4, R, 3);
    this.swing = damp(this.swing, 0, 9, dt); this.squash = damp(this.squash, 0, 14, dt);
    if (contact) this.batIn.rotation.set(-1.25 + this.swing * 1.3, 0, 0.5);
    else this.batIn.rotation.set(-0.28 - Math.sin(this.swing * Math.PI) * 0.75, clamp(-(this.batV || 0) * 0.02, -0.5, 0.5), clamp(this.bat.position.x * -0.05, -0.2, 0.2) + 1.15);
    this.ball.scale.set(1 + this.squash * 0.25, 1 - this.squash * 0.35, 1 + this.squash * 0.25);
    // letters: springs, colour, and the blast as the camera flies through
    const e = p * p;
    for (const l of this.L) {
      const n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n;
      for (let i = 0; i < n; i++) { l.vz += (-190 * l.z - 9 * l.vz) * h; l.z += l.vz * h; l.vr += (-150 * l.rx - 7 * l.vr) * h; l.rx += l.vr * h; l.vy += (-130 * l.ry - 6 * l.vy) * h; l.ry += l.vy * h; }
      const wave = this.party > 0 ? Math.sin(this.t * 9 - l.home.x * 0.5) * 0.45 * Math.min(1, this.party) : 0, idle = this.still ? 0 : Math.sin(this.t * 0.9 + l.i) * 0.05;
      l.m.position.set(l.home.x + l.out.x * e, l.home.y + wave + idle + l.out.y * e, l.home.z + l.z * 0.5 + l.out.z * e);
      l.m.rotation.set(l.rx * 0.6 + l.spin.x * e, l.ry * 0.35 + l.spin.y * e, l.spin.z * e);
      l.glow = damp(l.glow, l.lit ? 1 : 0, 10, dt);
      l.face.color.set(C.cream).lerp(this.hot ??= new THREE.Color(C.coral), l.glow); l.face.emissive.copy(l.face.color); l.side.color.set(C.wine).lerp(this.warm ??= new THREE.Color(C.peach), l.glow);
    }
    this.past.pop(); this.past.unshift(this.ball.position.clone());
    this.past.forEach((q, i) => { this.dummy.position.copy(q); this.dummy.scale.setScalar(contact || !this.seg ? 0.001 : 0.92 * (1 - i / 16)); this.dummy.updateMatrix(); this.trail.setMatrixAt(i, this.dummy.matrix); });
    this.trail.instanceMatrix.needsUpdate = true;
  }

  // room: the free band of the hero in pixels, so the name never runs into the words around it
  frame(mode, p, w, h, mx, my, room) {
    const c = this.cam, a = w / h; c.aspect = a; if (c.view) c.clearViewOffset();
    if (mode === 'contact') {
      // Side-on from above: the net stands upright on screen, bat on the left, the form on the right.
      const fit = this.phone ? 1.02 * Math.max(1, 1.25 / a) : Math.max(1, 1.62 / a); this.fit = fit; c.fov = 32; c.position.set(15.5 * fit, 21 * fit, 0); c.lookAt(0.6, 0, 0);
    } else {
      const t = Math.tan(THREE.MathUtils.degToRad(16)), d = Math.max((this.wall / (this.tall ? 0.9 : 0.86)) / (2 * t * a), (this.top + (this.tall ? 15 : 9)) / (2 * t)) - 9.4;
      c.fov = 32; const e = p * p * (3 - 2 * p);
      c.position.set(mx * 0.9 * (1 - e), lerp(this.tall ? 8.5 : 7.4, 6, e) + my * 0.5, lerp(d, -7, e));
      const ly = this.tall ? (a < 0.65 ? 0.6 : 2.8) : 2.3; this.look ??= new V(); this.look.set(0, lerp(ly, 5, e), lerp(-6, -40, e)); c.lookAt(this.look);
      if (room && e < 1) {
        const q = (this.probe ??= new V()), y = (py) => (0.5 - q.set(0, py, -8.9).project(c).y * 0.5) * h, free = Math.max(60, room.bottom - room.top); let top, bottom;
        for (let i = 0; ; i++) {
          c.updateProjectionMatrix(); c.updateMatrixWorld(); top = y(this.top + 0.3); bottom = y(-0.4);
          if (i === 4 || bottom - top <= free * 1.01) break;
          c.position.z += (c.position.z + 9.4) * ((bottom - top) / free - 1) * (1 - e); c.lookAt(this.look);
        }
        const shift = (top < room.top ? room.top - top : bottom > room.bottom ? Math.max(room.bottom - bottom, room.top - top) : 0) * (1 - e);
        if (shift) c.setViewOffset(w, h, 0, -shift, w, h);
      }
    }
    c.updateProjectionMatrix(); c.updateMatrixWorld();
  }
}
