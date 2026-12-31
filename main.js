import { projects, tech, soft } from './work.js';

const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const { gsap, ScrollTrigger, SplitText, Lenis } = window;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement; let phone = innerWidth < 761;
gsap.registerPlugin(ScrollTrigger, SplitText);

/* ---------- smooth scroll ---------- */
const lenis = still ? null : new Lenis({ lerp: 0.1, anchors: false });
if (lenis) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
let lastS = 0;
ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => { const y = s.scroll(); if (Math.abs(y - lastS) < 6) return; $('#nav').classList.toggle('away', y > lastS && y > 120); $('#nav').classList.toggle('bar', y > 120); lastS = y; } });
const go = (el) => { if (lenis) lenis.scrollTo(el, { offset: el.id === 'skills' ? innerWidth * 0.09 : 0, duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) }); else el.scrollIntoView(); };
const menu = (open) => { document.body.classList.toggle('open', open); $('#menuBtn').setAttribute('aria-expanded', open); $('#menuBtn').textContent = open ? 'Close' : 'Menu'; ['main', 'footer'].forEach((s) => ($(s).inert = open)); if (open) lenis?.stop(); else lenis?.start(); };
matchMedia('(min-width:761px)').addEventListener('change', () => menu(false));
for (const at of ['#links', '.yours']) { const d = document.createElement('div'); d.className = 'mob'; d.append(...$$('#social a').map((a) => a.cloneNode(true))); $(at).append(d); }
$('#menuBtn').onclick = () => menu(!document.body.classList.contains('open'));
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const el = document.getElementById(a.hash.slice(1)); if (!el) return;
  e.preventDefault(); menu(false); go(el); el.tabIndex = -1; el.focus({ preventScroll: true });
});

/* ---------- projects ---------- */
const list = $('#list');
list.innerHTML = projects.map((p, i) => `<a class="row" href="#${p.slug}"><span>_0${i + 1}.</span><div style="display:block;margin:0"><h3>${p.title}</h3><div>${p.tags.slice(0, 3).join('<i></i>')}</div></div></a>`).join('') + `<div id="peek" aria-hidden="true"><div>${projects.map((p) => `<img src="img/p${p.pic}.webp" alt="" loading="lazy">`).join('')}</div></div>`;
const peek = $('#peek'), card = $('#peek div'), pics = $$('#peek img');
const peekY = gsap.quickTo(peek, 'y', { duration: 0.8, ease: 'power3' }), tiltX = gsap.quickTo(card, 'rotationX', { duration: 0.6 }), tiltY = gsap.quickTo(card, 'rotationY', { duration: 0.6 });
let lastY = 0; const flat = gsap.delayedCall(0.12, () => tiltX(0)).pause();
list.addEventListener('pointermove', (e) => {
  const b = list.getBoundingClientRect(), y = Math.max(16, Math.min(innerHeight - peek.offsetHeight - 16, e.clientY - peek.offsetHeight / 2)) - b.top; peekY(y); // beside the pointer, always fully on screen
  tiltX(gsap.utils.clamp(-28, 28, (e.clientY - lastY) * -1.6)); tiltY(((e.clientX - b.left) / b.width - 0.5) * 26); lastY = e.clientY; flat.restart(true);
});
$$('.row').forEach((r, i) => { const on = () => { pics.forEach((m, k) => m.classList.toggle('on', k === i)); gsap.to(peek, { opacity: 1, duration: 0.3 }); }; r.addEventListener('pointerenter', on); r.addEventListener('focus', () => { on(); peekY(r.offsetTop + r.offsetHeight / 2 - peek.offsetHeight / 2); }); });
const hidePeek = () => { gsap.to(peek, { opacity: 0, duration: 0.3 }); tiltX(0); };
list.addEventListener('pointerleave', hidePeek); list.addEventListener('focusout', hidePeek);

const box = $('#case'); let from = null;
function openCase(p) {
  if (!$('main').inert) from = document.activeElement; gsap.killTweensOf(box); const n = projects.indexOf(p) + 1, next = projects[n % projects.length];
  box.innerHTML = `<div class="cw"><div class="bar"><button id="back">Back to projects</button><span>${p.live ? `<a href="${p.live}" target="_blank" rel="noreferrer">See it live</a>` : ''}<a href="${p.repo}" target="_blank" rel="noreferrer">Code on GitHub</a></span></div>
<h2 id="caseT">${p.title}</h2><p class="lead">${p.sub}</p>
<div class="facts"><div><h3>What it is</h3><p>${p.desc}</p></div><div><h3>What I did</h3><p>${p.role}</p></div><div><h3>${p.status}${p.year ? ' in ' + p.year : ''}</h3><p>${p.tags.join(', ')}</p></div></div>
<div class="shots" tabindex="0" aria-label="Screenshots">${Array.from({ length: p.shots }, (_, k) => `<img src="img/${p.pic}-${k + 1}.webp" alt="${p.title}, screenshot ${k + 1} of ${p.shots}">`).join('')}</div>
<div class="step"${p.shots < 2 ? ' hidden' : ''}><button data-d="-1">Previous</button><button data-d="1">Next</button></div>
<p style="margin-top:9vh">Next project</p><a href="#${next.slug}" style="text-decoration:none"><h2 style="margin-top:0">${next.title}</h2></a></div>`;
  box.hidden = false; box.scrollTop = 0; lenis?.stop(); document.body.style.overflow = 'hidden'; ['.skip', 'main', '#nav', '#social', 'footer'].forEach((s) => ($(s).inert = true)); $('#back').focus({ preventScroll: true });
  const s = $('.shots', box), step = (d) => { const w = s.firstElementChild.offsetWidth + 18; s.scrollTo({ left: (Math.round(s.scrollLeft / w) + d) * w, behavior: still ? 'auto' : 'smooth' }); };
  $$('.step button', box).forEach((b) => (b.onclick = () => step(+b.dataset.d))); s.onkeydown = (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); step(d); } };
  $('#back').onclick = closeCase;
  if (!still) { gsap.fromTo(box, { clipPath: `circle(0% at ${aim.x}px ${aim.y}px)` }, { clipPath: `circle(150% at ${aim.x}px ${aim.y}px)`, duration: 0.9, ease: 'power3.inOut', clearProps: 'clipPath' }); gsap.from($$('.cw > *', box), { y: 60, rotationX: -25, transformPerspective: 900, opacity: 0, duration: 0.8, stagger: 0.05, delay: 0.35, ease: 'power3.out', clearProps: 'transform,opacity' }); }
}
// The browser's Back button closes a project instead of leaving the site.
const mark = (how, state, url) => { try { history[how](state, '', url); } catch { /* some frames refuse this */ } };
function closeCase() { if (history.state?.project) history.back(); else { mark('replaceState', null, location.pathname + location.search); shut(); } }
addEventListener('popstate', () => { if ($('main').inert && !projects.some((q) => '#' + q.slug === location.hash)) shut(); });
function shut() {
  if (!$('main').inert) return; gsap.killTweensOf(box);
  const done = () => { box.hidden = true; box.innerHTML = ''; box.style.clipPath = ''; };
  document.body.style.overflow = ''; ['.skip', 'main', '#nav', '#social', 'footer'].forEach((s) => ($(s).inert = false)); lenis?.start(); from?.focus?.({ preventScroll: true });
  if (still) done(); else gsap.fromTo(box, { clipPath: `circle(150% at ${aim.x}px ${aim.y}px)` }, { clipPath: `circle(0% at ${aim.x}px ${aim.y}px)`, duration: 0.6, ease: 'power3.inOut', onComplete: done });
}
const aim = { x: innerWidth / 2, y: innerHeight / 2 };
addEventListener('pointerdown', (e) => { aim.x = e.clientX; aim.y = e.clientY; }, true);
document.addEventListener('click', (e) => { const p = projects.find((q) => '#' + q.slug === e.target.closest('a')?.hash); if (p) { e.preventDefault(); const inside = $('main').inert; mark(inside ? 'replaceState' : 'pushState', { project: inside ? history.state?.project : 1 }, '#' + p.slug); openCase(p); } });
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (!box.hidden) closeCase(); else if (document.body.classList.contains('open')) { menu(false); $('#menuBtn').focus(); } }
});
const fromHash = () => { const p = projects.find((q) => '#' + q.slug === location.hash); if (p) openCase(p); }; addEventListener('hashchange', fromHash);

/* ---------- words ---------- */
document.fonts.ready.then(() => {
  if (!still) $$('main h2').forEach((h) => {
    const s = new SplitText(h, { type: 'words,chars', aria: 'auto' });
    gsap.from(s.chars, { rotationX: -95, yPercent: 60, z: -140, opacity: 0, transformPerspective: 700, transformOrigin: '50% 100%', stagger: 0.035, ease: 'none', scrollTrigger: { trigger: h, start: 'top 98%', end: 'top 58%', scrub: 0.6 } });
  });
  ScrollTrigger.refresh(); fromHash();
});
ScrollTrigger.create({ trigger: '#services', start: 'top 40', end: 'bottom 40', toggleClass: { targets: '#nav', className: 'dark' } });
$$('#links a:not(.star)').forEach((a) => ScrollTrigger.create({ trigger: a.hash, start: 'top 50%', end: 'bottom 50%', onToggle: (t) => (t.isActive ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')) }));

if (!still) gsap.to('.hello,.intro,.score', { autoAlpha: 0, y: -50, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: '#home', start: 'top top', end: '+=38%', scrub: true } });

/* ---------- sound: a short click made on the spot, off until asked for ---------- */
let audio = null;
$('#snd').onclick = (e) => { audio = audio ? (audio.close(), null) : new (window.AudioContext || window.webkitAudioContext)(); e.target.textContent = audio ? 'Sound on' : 'Sound off'; e.target.setAttribute('aria-pressed', !!audio); };
const tick = (k) => { if (!audio || scrollY > innerHeight * 0.6 && !court?.sent) return; const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain(); o.frequency.setValueAtTime(1150 * k, t); o.frequency.exponentialRampToValueAtTime(620 * k, t + 0.05); g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.07); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.08); };

/* ---------- form ---------- */
$('#form').addEventListener('submit', async (e) => {
  e.preventDefault(); const f = e.target; if ($('.btn', f).getAttribute('aria-disabled') === 'true') return; const d = new FormData(f), out = $('#sent'), btn = $('.btn', f); btn.setAttribute('aria-disabled', 'true'); out.textContent = 'Sending…'; court?.send();
  try {
    const r = await fetch(f.action, { method: 'POST', body: d, headers: { Accept: 'application/json' } }); if (!r.ok) throw 0;
    out.textContent = 'Sent. I’ll reply by email.'; f.reset();
  } catch {
    const a = document.createElement('a'); a.href = `mailto:connect.abdulwahabsiddiqi@gmail.com?subject=${encodeURIComponent('Hello from ' + d.get('name'))}&body=${encodeURIComponent(d.get('message') + '\n\n' + d.get('name') + '\n' + d.get('email') + ' ' + d.get('phone'))}`; a.textContent = 'Send it by email instead';
    out.replaceChildren('The form couldn’t send your message. ', a, '.');
  }
  btn.removeAttribute('aria-disabled');
});

/* ---------- skills globe: buttons that ride on the ball globe ---------- */
const globe = $('#globe'), chips = [], set = tech; let softOn = false, away = 0, sel = -1, yaw = 0.4, pitch = 0.25, spin = 0, drag = null, moved = 0, over = false;
const spots = tech.map((_, i) => { const y = 0.93 * (1 - (2 * (i + 0.5)) / tech.length), r = Math.sqrt(1 - y * y), a = i * 2.399963; return { x: Math.cos(a) * r, y, z: Math.sin(a) * r }; });
set.forEach((s, i) => { const b = document.createElement('button'); b.className = 'chip'; b.setAttribute('aria-pressed', false); b.innerHTML = `<i><img src="icons/${s[1]}.svg" alt="" draggable="false"></i><span>${s[0]}</span>`; b.onclick = (e) => (!e.detail || moved < 7) && choose(i); b.onfocus = () => b.matches(':focus-visible') && choose(i, true); globe.append(b); chips.push(b); });
function choose(i, keep) {
  sel = sel === i && !keep ? -1 : i; chips.forEach((c, k) => c.setAttribute('aria-pressed', k === sel)); const s = set[sel], out = $('#picked');
  const used = s && (s[2] === 'all' ? [] : s[2].map((k) => projects.find((p) => p.slug === k)));
  out.innerHTML = !s ? '' : `<h3>${s[0]}</h3><p>${s[2] === 'all' ? 'Every project here.' : used.length ? 'Used in:' : s[3]}</p>${used.map((p) => `<a href="#${p.slug}">${p.title}</a>`).join('')}`;
  if (s && innerWidth <= 1000) out.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' });
}
// Non-technical skills are a plain list: the globe's balls drift off and the words take its place.
$('#soft').innerHTML = soft.map(([t, items]) => `<section><h3>${t}</h3><ul>${items.map((s) => `<li><b>${s[0]}</b><span>${s[1]}</span></li>`).join('')}</ul></section>`).join('');
const tab = (on) => {
  if (on === softOn) return; softOn = on; if (sel >= 0) choose(sel);
  $('#tTech').setAttribute('aria-pressed', !on); $('#tSoft').setAttribute('aria-pressed', on); $('#soft').hidden = !on; $('.globe').classList.toggle('words', on);
  $('#how').textContent = on ? 'What I bring besides code.' : 'Drag the globe to spin it. Pick a skill to see where I used it.';
  if (on && !still) gsap.from('#soft li', { x: 90, rotationY: -35, transformPerspective: 800, opacity: 0, duration: 0.7, stagger: 0.035, ease: 'power3.out', clearProps: 'transform,opacity' });
  ScrollTrigger.refresh();
};
$('#tTech').onclick = () => tab(false); $('#tSoft').onclick = () => tab(true);
globe.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; moved = 0; });
addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved += Math.abs(dx) + Math.abs(dy); if (moved > 6 && sel >= 0) choose(sel); yaw += dx * 0.006; spin = dx * 0.35; if (e.pointerType === 'mouse') pitch = gsap.utils.clamp(-0.9, 0.9, pitch + dy * 0.005); drag = { x: e.clientX, y: e.clientY }; });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => (drag = null));
globe.onpointerenter = () => (over = true); globe.onpointerleave = () => (over = false);

/* ---------- 3D ---------- */
let court = null, swarm = null, renderer = null;
let THREE, Court, studio, Swarm;
// The 3D code loads on its own, so the words, projects and form still work if it can't.
(async () => {
  try {
    [THREE, { Court, studio }, { Swarm }] = await Promise.all([import('three'), import('./court.js'), import('./swarm.js')]);
    renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: true, alpha: true, powerPreference: 'high-performance' });
    start();
  } catch (e) { console.error(e); root.classList.add('still-page'); root.classList.remove('has3d'); }
})();

function start() {
  renderer.setClearColor(0, 0); renderer.autoClear = false; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  let env = studio(renderer); const isTall = () => innerWidth < innerHeight * 1.1;
  const build = () => new Court(env, { phone, tall: isTall(), still, onTick: tick, onScore: (r, b, won) => { $('#rally').textContent = r; $('#best').textContent = b; $('#hint').textContent = won ? 'Every letter lit. Good game.' : 'Move your bat. Light every letter of my name.'; } });
  court = build(); let shape = phone + '|' + court.tall;
  const reshape = () => { // crossing a breakpoint (or turning a tablet) needs the other layout of the name and table
    phone = innerWidth < 761; const now = phone + '|' + isTall(); if (now === shape) return; shape = now;
    const old = court; court = build(); Object.assign(court, { paused: old.paused, rally: old.rally, best: old.best });
    old.scene.traverse((o) => { o.geometry?.dispose(); [o.material].flat().forEach((m) => { m?.map?.dispose(); m?.dispose(); }); if (o.isLight && o.shadow) o.shadow.dispose?.(); });
  };
  const gl = $('#gl');
  gl.addEventListener('webglcontextlost', () => root.classList.remove('has3d'));
  gl.addEventListener('webglcontextrestored', () => { env = studio(renderer); court.scene.environment = swarm.scene.environment = env; root.classList.add('has3d'); });
  swarm = new Swarm(env, { count: 9000, still });
  const pauses = $$('.pause'), label = () => pauses.forEach((b) => { b.textContent = court.paused ? 'Play' : 'Pause'; b.hidden = false; });
  label(); pauses.forEach((b) => (b.onclick = () => { court.paused = !court.paused; label(); }));
  $('.score').hidden = false;

  let w = 0, h = 0, dpr = 1, slow = 0; const mouse = { x: 0, y: 0, sx: 0, sy: 0, px: -999, py: -999 };
  const size = () => { w = $('#gl').clientWidth; h = $('#gl').clientHeight; dpr = Math.min(devicePixelRatio, phone ? 1.6 : 1.75); renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); swarm.resize(w, h); };
  size(); let lw = innerWidth; addEventListener('resize', () => { if (phone && innerWidth === lw) return; if (innerWidth !== lw) reshape(); lw = innerWidth; size(); });
  addEventListener('pointermove', (e) => { mouse.px = e.clientX; mouse.py = e.clientY; mouse.x = (e.clientX / w) * 2 - 1; mouse.y = 1 - (e.clientY / h) * 2; });
  const pin = $('.pin'); pin.addEventListener('pointermove', (e) => court.aim((e.clientX / w) * 2 - 1, 1 - (e.clientY / h) * 2)); pin.addEventListener('pointerleave', () => court.release());

  const me = $('.me'), photo = $('.me img'), slots = $$('.slot'), home = $('#home'), about = $('#about'), proj = $('#projects'), contact = $('#contact'), courtEl = $('#court'), u = swarm.u, v = new THREE.Vector3();
  const ease = (t) => { t = gsap.utils.clamp(0, 1, t); return t * t * (3 - 2 * t); };
  const vp = (x, y, ww, hh) => { renderer.setViewport(x, h - y - hh, ww, hh); };
  // The band between "Hello, I'm" and the introduction, where the 3D name has to fit
  const hello = $('.hello'), intro = $('.intro'), net = $('#net'), room = { top: 0, bottom: 0 }; let low = false;
  const measure = () => {
    low = innerHeight < 520; if (low || phone) hello.style.top = '';
    court.low = low; room.top = low || phone ? hello.offsetTop + hello.offsetHeight + (low ? 0 : 6) : 58 + hello.offsetHeight + 8;
    room.bottom = intro.offsetTop - (low ? 6 : phone ? Math.min(innerHeight * 0.12, 96) : 0);
  };
  measure(); document.fonts.ready.then(measure); addEventListener('resize', measure);
  let shown = 0, clock = 0;

  gsap.ticker.add((time, ms) => {
    const dt = Math.min(ms / 1000, 0.05), H = innerHeight; if (document.hidden || !box.hidden && shown > 40) return;
    // drop resolution if the device can't keep up
    if (time > 4 && ms > 34) { if (++slow > 50 && dpr > 1) { dpr = Math.max(1, dpr - 0.35); renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); slow = 0; } } else slow = Math.max(0, slow - 1);
    const hold = court.paused; if (!hold) clock += dt;
    mouse.sx += (mouse.x - mouse.sx) * 0.06; mouse.sy += (mouse.y - mouse.sy) * 0.06;
    renderer.clear();

    const hb = home.getBoundingClientRect(), hp = gsap.utils.clamp(0, 1, -hb.top / (hb.height - H)), cb = (net.offsetHeight ? net : courtEl).getBoundingClientRect(), pb = proj.getBoundingClientRect();
    // 1. the court
    if (hb.bottom > H * 0.35 && hp < 0.995) {
      const fly = still ? 0 : hp; court.update(dt, 'hero', fly); court.frame('hero', fly, w, h, still ? 0 : mouse.sx, still ? 0 : mouse.sy, room); court.tableG.visible = court.bat.visible = court.ball.visible = fly < 0.7; vp(0, 0, w, h); renderer.render(court.scene, court.cam);
      if (hp < 0.01 && !phone && !low) { v.set(-court.wall / 2, court.top, -9.4).project(court.cam); hello.style.top = Math.max(58, (0.5 - v.y * 0.5) * h - hello.offsetHeight - 6) + 'px'; }
    }
    const inContact = cb.top < H && cb.bottom > 0;
    if (inContact) {
      court.tableG.visible = court.bat.visible = true; court.ball.visible = cb.top < H * 0.45; court.update(dt, 'contact', 0); court.frame('contact', 0, cb.width, cb.height); vp(cb.left, cb.top, cb.width, cb.height); renderer.render(court.scene, court.cam);
      v.copy(court.ball.position).project(court.cam); swarm.pin(7, cb.left + (v.x * 0.5 + 0.5) * cb.width, cb.top + (0.5 - v.y * 0.5) * cb.height, 40);
    } else swarm.pin(7, w * 0.3, h * 1.2, 40);

    // 2. the balls: each section morphs in as its slot arrives
    let stage = still ? (hp >= 0.995 ? 1 : 0) : ease((-hb.top / H - 0.42) / 0.85);
    swarm.pin(0, w / 2, h * 0.45, 60);
    slots.forEach((el) => {
      const s = +el.dataset.stage, b = el.getBoundingClientRect(), wide = { 1: 0.76, 2: 1.32, 3: 1.67, 4: 1 }[s]; let sz = Math.min(b.height, b.width / (wide || 1)); if (s === 5) sz = b.width * 1.06;
      let cy = b.top + b.height / 2;
      if (s === 1) { const m = me.getBoundingClientRect(); sz = m.width; cy = m.bottom - m.width / 2; } // the sun sits behind the lower part of the photo
      swarm.pin(s, b.left + b.width / 2, cy, sz);
      if (s > 1) { const t = s === 5 ? (H * 0.95 - b.top) / (H * 0.37) : (H * 0.86 - b.top) / (H * 0.52); stage += still ? +(t > 0.5) : ease(t); }
    });
    swarm.pin(6, w / 2, h / 2, h);
    { const t = (H * 0.45 - globe.getBoundingClientRect().bottom) / (H * 0.4), c = (H - cb.top) / (H * 0.55); stage += still ? +(t > 0.5) + +(c > 0.5) : ease(t) + ease(c); }
    // the photo rises out of the sun, and sinks again as the balls leave
    if (!still && stage < 2.2) { const up = ease((stage - 0.55) / 0.45) * (1 - ease((stage - 1.1) / 0.5)); photo.style.transform = `translate(${(-mouse.sx * 10).toFixed(1)}px,${((1 - up) * 101).toFixed(2)}%)`; }
    // with the word list open, the globe's balls thin out to the quiet background
    away += ((softOn ? 1 : 0) - away) * (still ? 1 : 1 - Math.exp(-3.2 * dt)); if (away > 0.001) stage += stage <= 5 ? away * Math.max(0, stage - 4) : away * Math.max(0, 6 - stage);
    u.uStage.value = stage; u.uTime.value = clock;

    const k = Math.min(dt * 60, 3), calm = over || sel >= 0;
    if (!drag) {
      if (sel >= 0) { const p = spots[sel], want = Math.atan2(-p.x, p.z), d = Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw)); yaw += d * (still ? 1 : 0.09 * k); pitch += (Math.asin(p.y) - pitch) * (still ? 1 : 0.09 * k); }
      else if (!hold) { spin += ((calm ? 0.05 : 0.28) - spin) * 0.05 * k; yaw += spin * dt; pitch += (0.25 - pitch) * 0.01 * k; }
    }
    const sway = Math.sin(clock * 0.6) * 0.16;
    u.uRot.value[1].set(mouse.sx * 0.28, -mouse.sy * 0.14); for (const s of [2, 3, 4]) u.uRot.value[s].set(sway + mouse.sx * 0.45 + (s === 3 ? 0.3 : -0.3), -mouse.sy * 0.25);
    u.uRot.value[5].set(yaw, pitch); u.uRot.value[6].set(Math.sin(clock * 0.07) * 0.12, 0);
    const kk = swarm.vh / h; u.uMouse.value.set((mouse.px - w / 2) * kk, (h / 2 - mouse.py) * kk, 0); u.uPush.value = still || stage > 4.4 || matchMedia('(hover: none)').matches ? 0 : 1;
    if (stage > 0.01 && stage < 6.999) { renderer.clearDepth(); vp(0, 0, w, h); renderer.render(swarm.scene, swarm.cam); }

    // 3. skill buttons, placed with the same rotation as the globe
    const gb = globe.getBoundingClientRect();
    if (gb.top < H && gb.bottom > 0) {
      const r = gb.width * 0.445, on = softOn ? 0 : still ? 1 : ease((stage - 4.72) / 0.28) * (1 - ease((stage - 5) / 0.25)), cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      chips.forEach((c, i) => { const p = spots[i], x = p.x * cy + p.z * sy, z0 = p.z * cy - p.x * sy, y = p.y * cp - z0 * sp, z = p.y * sp + z0 * cp, f = (z + 1) / 2;
        c.style.transform = `translate(-50%,-50%) translate(${(gb.width / 2 + x * r).toFixed(1)}px,${(gb.width / 2 - y * r).toFixed(1)}px) scale(${((0.5 + 0.55 * f) * (0.3 + 0.7 * on)).toFixed(3)})`; c.style.opacity = (ease((z + 0.12) / 0.34) * on).toFixed(2); c.style.zIndex = Math.round(f * 100); c.style.pointerEvents = z > -0.2 && on > 0.5 ? 'auto' : 'none'; });
    }
    if (++shown === 2) root.classList.add('has3d');
  });
}
