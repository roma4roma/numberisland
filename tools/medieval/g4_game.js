// ---------- lay out the village ----------
PONDS.splice(1, 3, [-142, 14, 9, 5, 1, ''], [-142, 28, 9, 5, 1, ''], [-142, 42, 9, 5, 1, '']);
buildTerrain(); buildRoads();
const CASTLE = castle();
const CH = church(5, -66, 0);
tavern(66, 6, 0); bakehouse(-4, 34, 0); smithy(60, 112, Math.PI); waterMill(115, 82, 0);
manor(-80, 86, Math.PI); dovecote(-112, 100); titheBarn(-26, 104, 0); windmill(MILLHILL.x, MILLHILL.z);
green(); bridge(); tournament();
place('Village Green', VIL.x, VIL.z, H(VIL.x, VIL.z) + 4, 'The green belonged to everyone. People met here for games, markets, feasts and festivals.', 34);
place('Village Pond', 52, 64, H(52, 64) + 4, 'Ducks and geese swam in the pond, and animals came here to drink.', 10);
place('Fish Ponds', -142, 28, H(-142, 28) + 5, 'Fish were kept in "stew ponds". Christians were not allowed to eat meat on Fridays, so fish was very important.', 18);
FIELDS.forEach(f => place(f[6].split(' · ')[0], (f[0] + f[2]) / 2, (f[1] + f[3]) / 2, H((f[0] + f[2]) / 2, (f[1] + f[3]) / 2) + 6,
  f[6].includes('fallow') ? 'Each year one of the three big fields was left fallow (resting) so the soil could get healthy again. Animals grazed on it and their dung helped too. This was the three-field system.'
  : 'Each big field was split into long, thin strips. Every family farmed strips spread all over the fields, so everyone got some good land and some poor land.', 70));
place('Common Pasture', (PASTURE[0] + PASTURE[2]) / 2, (PASTURE[1] + PASTURE[3]) / 2, 12, 'The common was shared land where everyone\'s sheep and cows grazed together. A shepherd or cowherd looked after them.', 60);
place('The Lord\'s Forest', -360, 120, 18, 'Only the lord could hunt deer and wild boar in his forest. Villagers could collect fallen wood and let their pigs eat acorns in autumn.', 70);
// cottages along the lanes
let nCot = 0; const COTS = [];
for (const ri of [0, 1, 2, 3, 5]) { const P = ROADPTS[ri].pts; let acc = 0;
  for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], L = Math.hypot(bx - ax, bz - az); acc += L; if (acc < 15) continue; acc = 0;
    for (const side of [1, -1]) { const nx = -(bz - az) / L * side, nz = (bx - ax) / L * side, off = ROADPTS[ri].w / 2 + 6 + rnd() * 2, x = ax + nx * off, z = az + nz * off;
      const ry = Math.atan2(-nx, -nz), back = [x + nx * 11, z + nz * 11];
      const bad = Math.hypot(x - VIL.x, z - VIL.z) < 40 || Math.hypot(x - VIL.x, z - VIL.z) > 230 || riverD(x, z) < 26 || roadD(x, z) < 3.5 || roadD(...back) < 6 || Math.hypot(x - CAS.x, z - CAS.z) < 80 || waterY(x, z) > -50 || waterY(...back) > -50
        || FIELDS.some(f => inRect([f[0] - 8, f[1] - 8, f[2] + 8, f[3] + 8], x, z)) || COL.some(b => x > b.x0 - 9 && x < b.x1 + 9 && z > b.z0 - 9 && z < b.z1 + 9) || COTS.some(([a, b]) => Math.hypot(a - x, b - z) < 15);
      if (bad || nCot > 46) continue; cottage(x, z, ry, rnd()); COTS.push([x, z]); nCot++; } } }
if (COTS.length) place('Peasant Cottage', COTS[3 % COTS.length][0], COTS[3 % COTS.length][1], H(COTS[3 % COTS.length][0], COTS[3 % COTS.length][1]) + 9, 'Peasant homes had walls of "wattle and daub" – woven sticks covered in mud, straw and dung – and thatched roofs. Often the animals slept inside too!', 12);
if (COTS.length > 9) place('Croft (cottage garden)', COTS[9][0], COTS[9][1], H(COTS[9][0], COTS[9][1]) + 7, 'Behind each cottage was a croft: a garden for growing beans, peas, onions and cabbages, and keeping a few hens.', 12);
trees();
herd('sheep', 46, PASTURE[0] + 5, PASTURE[1] + 5, PASTURE[2] - 5, PASTURE[3] - 5); herd('cow', 10, PASTURE[0] + 5, PASTURE[1] + 5, PASTURE[2] - 5, PASTURE[3] - 5);
herd('sheep', 14, FIELDS[2][0] + 5, FIELDS[2][1] + 5, FIELDS[2][2] - 5, FIELDS[2][3] - 5);
herd('pig', 9, FOREST_X - 26, 70, FOREST_X - 4, 210); herd('deer', 9, -440, -250, -300, 300);
herd('hen', 30, VIL.x - 60, VIL.z - 40, VIL.x + 50, VIL.z + 90);
herd('duck', 6, 46, 60, 58, 68, (x, z) => Math.max(H(x, z), waterY(x, z)));
const SHEPHERD = person('#6a7a4a'); SHEPHERD.g.position.set(300, H(300, 160), 160); part(G.box, '#6a4a2e', 0, -.2, .15, .06, 1.8, .06, SHEPHERD.arms[1]);
walkers(); smokeInit();
bake(STATIC);
for (const k of KNIGHTS) k.y = H(LISTS.x, LISTS.z);

// ---------- labels ----------
function labelSprite(text, big, done) {
  if (done) text = '✓ ' + text; const cv = document.createElement('canvas'), k = cv.getContext('2d'), fs = 44; k.font = `700 ${fs}px Georgia, "Times New Roman", serif`; const w = Math.ceil(k.measureText(text).width) + 40;
  cv.width = w; cv.height = fs + 30; k.font = `700 ${fs}px Georgia, "Times New Roman", serif`; k.fillStyle = done ? 'rgba(214,240,196,.95)' : 'rgba(250,240,214,.94)'; k.strokeStyle = done ? '#2e7a3e' : big ? '#8a2a1a' : '#6a4a2a'; k.lineWidth = done ? 7 : 5;
  const r = 16; k.beginPath(); k.moveTo(r, 3); k.arcTo(w - 3, 3, w - 3, cv.height - 3, r); k.arcTo(w - 3, cv.height - 3, 3, cv.height - 3, r); k.arcTo(3, cv.height - 3, 3, 3, r); k.arcTo(3, 3, w - 3, 3, r); k.fill(); k.stroke();
  k.fillStyle = done ? '#1f5a2c' : '#3a2412'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(text, w / 2, cv.height / 2 + 2);
  const t = new THREE.CanvasTexture(cv);  t.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.renderOrder = 10; s.userData.ar = w / cv.height; scene.add(s); return s;
}
const BIG = /Keep|Parish Church|Windmill|Tournament|Water Mill|Field|Forest|Pasture|Manor House/;
PLACES.forEach(p => { p.big = BIG.test(p.n); p.s = labelSprite(p.n, p.big); p.s.position.set(p.x, p.y, p.z); p.minH = p.big ? 4.2 : 3; });
// a found place's sign turns green with a tick
function markFound(p) { const old = p.s; p.s = labelSprite(p.n, p.big, true); p.s.position.copy(old.position); p.s.scale.copy(old.scale); scene.remove(old); old.material.map.dispose(); old.material.dispose(); }

// ---------- food to collect ----------
const FOOD = [];
const FOODT = [['bread', 'Bread'], ['apple', 'Apple'], ['cheese', 'Cheese'], ['grain', 'Grain']];
function foodModel(k) { const g = new THREE.Group();
  if (k === 'bread') { part(G.sph, '#c98a3e', 0, 0, 0, .9, .5, .55, g); for (const s of [-.4, 0, .4]) part(G.box, '#e8c890', s, .42, 0, .08, .05, .5, g, .4); }
  else if (k === 'apple') { part(G.sph, '#d2342a', 0, 0, 0, .6, .58, .6, g); part(G.cyl8, '#5a3a24', 0, .65, 0, .05, .3, .05, g); part(G.sph, '#4a8a2a', .2, .7, 0, .22, .07, .12, g); }
  else if (k === 'cheese') { part(G.cyl, '#f0c64a', 0, 0, 0, .75, .5, .75, g); part(G.cyl, '#d8a83a', 0, .26, 0, .7, .02, .7, g); }
  else { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; part(G.cyl8, '#e2c25a', Math.cos(a) * .18, .2, Math.sin(a) * .18, .05, 1.4, .05, g, 0, Math.cos(a) * .15, Math.sin(a) * .15); part(G.sph, '#d6b04a', Math.cos(a) * .28, .95, Math.sin(a) * .28, .09, .22, .09, g); } part(G.cyl, '#a8823a', 0, .1, 0, .24, .16, .24, g); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, .06, 6, 24), MB('#ffe27a')); ring.rotation.x = Math.PI / 2; ring.position.y = -.7; g.add(ring); g.scale.setScalar(.6); scene.add(g); return g; }
function spawnFood() {
  const spots = []; let tries = 0;
  while (spots.length < 52 && tries++ < 5000) { const x = rr(-240, 330), z = rr(-260, 300); const dv = Math.hypot(x - VIL.x, z - VIL.z);
    if ((roadD(x, z) > 9 && dv > 60) || riverD(x, z) < RIVER_W + 2 || waterY(x, z) > -50 || COL.some(b => x > b.x0 - 1 && x < b.x1 + 1 && z > b.z0 - 1 && z < b.z1 + 1) || spots.some(([a, b]) => Math.hypot(a - x, b - z) < 24)) continue;
    spots.push([x, z, H(x, z) + 1.1]); }
  // some up high: castle towers, keep, church tower, windmill
  CASTLE.towers.forEach(([x, z], i) => { if (i % 2 === 0) spots.push([CAS.x + x, CAS.z + z, CAS_TOP + 15.5]); });
  spots.push([CH.tower[0], CH.tower[2], CH.tower[1] + 1.8]); spots.push([MILLHILL.x, MILLHILL.z, H(MILLHILL.x, MILLHILL.z) + 15.5]);
  const kp = PLACES.find(p => p.n === 'Castle Keep'); spots.push([kp.x + 4, kp.z + 4, CAS_TOP + 28.5]);
  spots.forEach(([x, z, y], i) => { const k = FOODT[i % 4][0], g = foodModel(k); g.position.set(x, y, z); FOOD.push({ x, y, z, k, g, got: false, ph: rnd() * 6 }); });
}
spawnFood();

// ---------- the pigeon (same model and flying as Pigeon Pigeon) ----------
const bird = new THREE.Group(), wingR = new THREE.Group(), wingL = new THREE.Group();
{ const grey = M('#8f97a3'), dark = M('#4d535c'), light = M('#b4bcc5'), neck = new THREE.MeshLambertMaterial({ color: '#5f8a6e', emissive: '#3a205a', emissiveIntensity: .4 }), orange = M('#e0772f');
  const add = (geo, m, x, y, z, sx, sy, sz) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); if (sx) o.scale.set(sx, sy, sz); bird.add(o); return o; };
  add(new THREE.SphereGeometry(.5, 16, 12), grey, 0, 0, 0, .85, .8, 1.35);
  add(new THREE.SphereGeometry(.42, 14, 10), light, 0, -.08, .28, .9, .85, 1);
  add(new THREE.SphereGeometry(.3, 14, 10), neck, 0, .22, .52);
  add(new THREE.SphereGeometry(.24, 14, 10), grey, 0, .42, .72);
  add(new THREE.ConeGeometry(.06, .22, 8), dark, 0, .38, .98).rotation.x = Math.PI / 2;
  add(new THREE.SphereGeometry(.05, 8, 6), light, 0, .42, .9);
  for (const u of [-1, 1]) { add(new THREE.SphereGeometry(.055, 8, 6), orange, .16 * u, .47, .82); add(new THREE.SphereGeometry(.028, 6, 4), MB('#000000'), .19 * u, .48, .84); add(new THREE.CylinderGeometry(.03, .03, .3, 6), orange, .12 * u, -.48, .05); }
  add(new THREE.BoxGeometry(.5, .06, .6), dark, 0, .02, -.85);
  for (const [w, p] of [[wingR, 1], [wingL, -1]]) { const b = (x, y, z, sx, sy, sz, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m); o.position.set(x, y, z); w.add(o); };
    b(.62 * p, 0, 0, 1.25, .06, .62, grey); b(.45 * p, .01, -.05, .5, .07, .08, dark); b(.45 * p, .01, -.2, .5, .07, .08, dark); b(1.4 * p, 0, -.05, .45, .05, .5, dark); w.position.set(.3 * p, .15, .05); bird.add(w); }
  bird.scale.setScalar(.325); scene.add(bird); }
const F = { x: 0, y: 0, z: 0, yaw: 0, speed: 0, vy: 0, bank: 0, pitch: 0, flap: 0, grounded: true };
const B = F;   // (older name used by the map code)
const HOME = { x: VIL.x - 6, z: VIL.z + 14, yaw: -3 * Math.PI / 4 };
function perchStart() { Object.assign(F, { x: HOME.x, z: HOME.z, y: surf(HOME.x, HOME.z, 99) + .2, yaw: HOME.yaw, speed: 0, vy: 0, bank: 0, pitch: 0, grounded: true }); }
// keys: exactly like Pigeon Pigeon
const KEYS = new Set(), KMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'fast', KeyW: 'fast', ArrowDown: 'slow', KeyS: 'slow', Space: 'up', ShiftLeft: 'down', ShiftRight: 'down', KeyE: 'up', KeyQ: 'down' };
let farCam = false, gfx = 0;
addEventListener('keydown', e => { const k = KMAP[e.code]; if (k) { KEYS.add(k); e.preventDefault(); }
  if (e.code === 'KeyR') perchStart(); if (e.code === 'KeyC') farCam = !farCam; if (e.code === 'KeyH') document.getElementById('help').classList.toggle('hide');
  if (e.code === 'KeyG') { gfx = (gfx + 1) % 3; renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1) * [1, .75, .5][gfx]); resize(); toast('Graphics: ' + ['high', 'medium', 'low'][gfx]); }
  if (e.code === 'KeyT') toggleMap(); });
addEventListener('keyup', e => { const k = KMAP[e.code]; if (k) KEYS.delete(k); });
addEventListener('blur', () => KEYS.clear());
// touch: drag anywhere on the left to steer (up = climb, down = dive) + Faster / Slow buttons
const STICK = { x: 0, y: 0, active: false, id: null, ox: 0, oy: 0 };
const dead = v => { const t = Math.abs(v); return t < .12 ? 0 : Math.sign(v) * Math.min(1, ((t - .12) / .88) ** 1.4); };
if ((navigator.maxTouchPoints || 0) > 0 || 'ontouchstart' in window) document.body.classList.add('touchmode');
{ const zone = document.getElementById('stickzone'), base = document.getElementById('stickbase'), knob = document.getElementById('stickknob'), tip = document.getElementById('sticktip'), R = 60;
  const down = (id, x, y) => { if (STICK.active) return; Object.assign(STICK, { active: true, id, ox: x, oy: y, x: 0, y: 0 }); base.style.left = x + 'px'; base.style.top = y + 'px'; base.style.display = 'block'; knob.style.transform = ''; tip.style.opacity = 0; };
  const move = (id, x, y) => { if (!STICK.active || id !== STICK.id) return; let dx = x - STICK.ox, dy = y - STICK.oy; const d = Math.hypot(dx, dy); if (d > R) { dx *= R / d; dy *= R / d; } STICK.x = dx / R; STICK.y = -dy / R; knob.style.transform = `translate(${dx}px,${dy}px)`; };
  const up = id => { if (id !== STICK.id) return; Object.assign(STICK, { active: false, id: null, x: 0, y: 0 }); base.style.display = 'none'; };
  zone.addEventListener('pointerdown', e => { e.preventDefault(); zone.setPointerCapture(e.pointerId); down(e.pointerId, e.clientX, e.clientY); });
  zone.addEventListener('pointermove', e => move(e.pointerId, e.clientX, e.clientY));
  for (const ev of ['pointerup', 'pointercancel']) zone.addEventListener(ev, e => up(e.pointerId));
  document.querySelectorAll('#tbtns [data-k]').forEach(b => { const k = b.dataset.k, on = e => { e.preventDefault(); KEYS.add(k); b.classList.add('on'); }, off = e => { e.preventDefault(); KEYS.delete(k); b.classList.remove('on'); };
    b.addEventListener('pointerdown', on); for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, off); });
  document.getElementById('tCam').onclick = () => farCam = !farCam; document.getElementById('tNest').onclick = () => perchStart(); }
// the surface under the bird: ground, water, the bridge, and the tops of buildings and towers
function surf(x, z, y) {
  let g = Math.max(H(x, z), waterY(x, z));
  for (const b of COL) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) g = Math.max(g, b.y1);
  if (BRIDGE) { const dx = x - BRIDGE.x, dz = z - BRIDGE.z, a = Math.cos(BRIDGE.ang) * dx + Math.sin(BRIDGE.ang) * dz, c = -Math.sin(BRIDGE.ang) * dx + Math.cos(BRIDGE.ang) * dz; if (Math.abs(a) < BRIDGE.L / 2 && Math.abs(c) < 3.4 && y > BRIDGE.y - 2) g = Math.max(g, BRIDGE.y); }
  return g;
}
const Vn = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
let bonkT = 0;
function updateBird(dt, t) {
  const s = clamp((KEYS.has('left') ? 1 : 0) - (KEYS.has('right') ? 1 : 0) - (STICK.active ? dead(STICK.x) : 0), -1, 1), r = STICK.active ? dead(STICK.y) : 0;
  const fast = KEYS.has('fast'), slow = KEYS.has('slow'), up = KEYS.has('up'), down = KEYS.has('down');
  if (F.grounded) { F.speed = Vn(F.speed, fast ? 4 : 0, 6, dt); F.yaw += s * 2.2 * dt; F.vy = 0; if (up || r > .45) { F.grounded = false; F.vy = 7; F.speed = Math.max(F.speed, 8); } }
  else { F.speed = Vn(F.speed, fast ? 32 : slow ? 5 : 15, fast ? 1.6 : 2.2, dt); F.yaw += s * 1.5 * dt; let vt = up ? 9 : down ? -14 : -.6; if (r) vt = r > 0 ? 9 * r : 14 * r; F.vy = Vn(F.vy, vt, 3, dt); }
  bonkT -= dt;
  const nx = F.x + Math.sin(F.yaw) * F.speed * dt, nz = F.z + Math.cos(F.yaw) * F.speed * dt, ny = F.y + F.vy * dt, P = surf(nx, nz, F.y) + .2;
  if (ny < P) {
    if (F.y >= P - 1.2) { F.x = nx; F.z = nz; F.y = P; if (!F.grounded && F.vy < -2) toast('Landed'); F.grounded = true; F.vy = 0; }
    else { F.speed *= .25; F.yaw += Math.PI * .6 * (s || 1) * .25; if (bonkT <= 0) { toast('Bonk!'); bonkT = .6; } F.y = Math.max(F.y + F.vy * dt, surf(F.x, F.z, F.y) + .2); }
  } else { F.x = nx; F.z = nz; F.y = Math.min(ny, 300); if (F.grounded && ny > P + .6) F.grounded = false; if (F.grounded) F.y = P; }
  // keep inside the world: turn back gently at the edge
  const L = WORLD - 25; if (Math.abs(F.x) > L || Math.abs(F.z) > L) { let a = Math.atan2(-F.x, -F.z) - F.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); F.yaw += a * Math.min(1, 2 * dt); F.x = clamp(F.x, -WORLD + 5, WORLD - 5); F.z = clamp(F.z, -WORLD + 5, WORLD - 5); }
  F.bank = Vn(F.bank, F.grounded ? 0 : s * .55, 5, dt); F.pitch = Vn(F.pitch, F.grounded ? 0 : clamp(-F.vy * .05, -.6, .5), 5, dt);
  bird.position.set(F.x, F.y + (F.grounded ? Math.abs(Math.sin(t * 12)) * .12 * (F.speed > .5 ? 1 : 0) : 0), F.z); bird.rotation.set(0, 0, 0); bird.rotateY(F.yaw); bird.rotateX(F.pitch); bird.rotateZ(-F.bank);
  const hz = F.grounded ? 0 : up || fast || r > .2 ? 16 : F.vy < -6 ? 0 : 7; F.flap += hz * dt; const z = F.grounded ? -.15 : hz === 0 ? .15 : Math.sin(F.flap) * .75;
  wingR.rotation.z = z; wingL.rotation.z = -z; if (F.grounded) { wingR.rotation.z = -1.2; wingL.rotation.z = 1.2; }
}
// ---------- camera (same follow camera; C = far view) ----------
const camPos = new V3(), look = new V3();
function updateCam(dt, snap) {
  const m = Math.sin(F.yaw), d = Math.cos(F.yaw), b = farCam ? 10 : 2.8, h = farCam ? 3.8 : 1;
  let x = F.x - m * b, z = F.z - d * b, y = F.y + h; y = Math.max(y, surf(x, z, y) + .4);
  if (snap) camPos.set(x, y, z); else camPos.set(Vn(camPos.x, x, 6, dt), Vn(camPos.y, y, 6, dt), Vn(camPos.z, z, 6, dt));
  camera.position.copy(camPos); look.set(F.x + m * 2.5, F.y + .25, F.z + d * 2.5); camera.lookAt(look);
}
