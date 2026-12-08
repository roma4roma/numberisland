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
function labelSprite(text, big) {
  const cv = document.createElement('canvas'), k = cv.getContext('2d'), fs = 44; k.font = `700 ${fs}px Georgia, "Times New Roman", serif`; const w = Math.ceil(k.measureText(text).width) + 40;
  cv.width = w; cv.height = fs + 30; k.font = `700 ${fs}px Georgia, "Times New Roman", serif`; k.fillStyle = 'rgba(250,240,214,.94)'; k.strokeStyle = big ? '#8a2a1a' : '#6a4a2a'; k.lineWidth = 5;
  const r = 16; k.beginPath(); k.moveTo(r, 3); k.arcTo(w - 3, 3, w - 3, cv.height - 3, r); k.arcTo(w - 3, cv.height - 3, 3, cv.height - 3, r); k.arcTo(3, cv.height - 3, 3, 3, r); k.arcTo(3, 3, w - 3, 3, r); k.fill(); k.stroke();
  k.fillStyle = '#3a2412'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(text, w / 2, cv.height / 2 + 2);
  const t = new THREE.CanvasTexture(cv);  t.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.renderOrder = 10; s.userData.ar = w / cv.height; scene.add(s); return s;
}
const BIG = /Keep|Parish Church|Windmill|Tournament|Water Mill|Field|Forest|Pasture|Manor House/;
PLACES.forEach(p => { p.big = BIG.test(p.n); p.s = labelSprite(p.n, p.big); p.s.position.set(p.x, p.y, p.z); });

// ---------- food to collect ----------
const FOOD = [];
const FOODT = [['bread', 'Bread'], ['apple', 'Apple'], ['cheese', 'Cheese'], ['grain', 'Grain']];
function foodModel(k) { const g = new THREE.Group();
  if (k === 'bread') { part(G.sph, '#c98a3e', 0, 0, 0, .9, .5, .55, g); for (const s of [-.4, 0, .4]) part(G.box, '#e8c890', s, .42, 0, .08, .05, .5, g, .4); }
  else if (k === 'apple') { part(G.sph, '#d2342a', 0, 0, 0, .6, .58, .6, g); part(G.cyl8, '#5a3a24', 0, .65, 0, .05, .3, .05, g); part(G.sph, '#4a8a2a', .2, .7, 0, .22, .07, .12, g); }
  else if (k === 'cheese') { part(G.cyl, '#f0c64a', 0, 0, 0, .75, .5, .75, g); part(G.cyl, '#d8a83a', 0, .26, 0, .7, .02, .7, g); }
  else { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; part(G.cyl8, '#e2c25a', Math.cos(a) * .18, .2, Math.sin(a) * .18, .05, 1.4, .05, g, 0, Math.cos(a) * .15, Math.sin(a) * .15); part(G.sph, '#d6b04a', Math.cos(a) * .28, .95, Math.sin(a) * .28, .09, .22, .09, g); } part(G.cyl, '#a8823a', 0, .1, 0, .24, .16, .24, g); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, .06, 6, 24), MB('#ffe27a')); ring.rotation.x = Math.PI / 2; ring.position.y = -.7; g.add(ring); g.scale.setScalar(1.15); scene.add(g); return g; }
function spawnFood() {
  const spots = []; let tries = 0;
  while (spots.length < 52 && tries++ < 5000) { const x = rr(-240, 330), z = rr(-260, 300); const dv = Math.hypot(x - VIL.x, z - VIL.z);
    if ((roadD(x, z) > 9 && dv > 60) || riverD(x, z) < RIVER_W + 2 || waterY(x, z) > -50 || COL.some(b => x > b.x0 - 1 && x < b.x1 + 1 && z > b.z0 - 1 && z < b.z1 + 1) || spots.some(([a, b]) => Math.hypot(a - x, b - z) < 24)) continue;
    spots.push([x, z, H(x, z) + 1.4]); }
  // some up high: castle towers, keep, church tower, windmill
  CASTLE.towers.forEach(([x, z], i) => { if (i % 2 === 0) spots.push([CAS.x + x, CAS.z + z, CAS_TOP + 15.5]); });
  spots.push([CH.tower[0], CH.tower[2], CH.tower[1] + 1.8]); spots.push([MILLHILL.x, MILLHILL.z, H(MILLHILL.x, MILLHILL.z) + 15.5]);
  const kp = PLACES.find(p => p.n === 'Castle Keep'); spots.push([kp.x + 4, kp.z + 4, CAS_TOP + 28.5]);
  spots.forEach(([x, z, y], i) => { const k = FOODT[i % 4][0], g = foodModel(k); g.position.set(x, y, z); FOOD.push({ x, y, z, k, g, got: false, ph: rnd() * 6 }); });
}
spawnFood();

// ---------- the pigeon ----------
const bird = new THREE.Group(); scene.add(bird); const BODY = new THREE.Group(); bird.add(BODY);
part(G.sph, '#8d97a3', 0, 0, 0, .55, .48, .85, BODY); part(G.sph, '#a9b1ba', 0, -.12, -.1, .45, .35, .6, BODY);
part(G.sph, '#5f8f7a', 0, .25, -.55, .38, .34, .32, BODY); part(G.sph, '#7d5f8f', 0, .22, -.62, .3, .26, .2, BODY);
part(G.sph, '#7f8a96', 0, .55, -.8, .3, .3, .3, BODY); part(G.cone, '#3a3a3a', 0, .5, -1.12, .06, .22, .06, BODY, 0, -Math.PI / 2);
for (const s of [-1, 1]) { part(G.sph, '#f08a24', s * .18, .62, -.98, .07, .07, .07, BODY); part(G.sph, '#111', s * .2, .63, -1.0, .035, .035, .035, BODY); }
part(G.box, '#4f5862', 0, .05, .95, .5, .08, .55, BODY, 0, -.15);
const WINGS = [1, -1].map(s => { const w = new THREE.Group(); w.position.set(s * .38, .2, -.1); BODY.add(w); part(G.sph, '#8b95a1', s * .6, 0, .1, .7, .07, .42, w); part(G.sph, '#5d6772', s * 1.15, -.01, .3, .45, .06, .38, w, s * .5); for (const k of [.45, .75]) part(G.box, '#3a424a', s * k, .03, .25, .12, .02, .4, w); return w; });
const FEET = [1, -1].map(s => part(G.box, '#d86a6a', s * .15, -.5, .1, .08, .3, .08, BODY));
BODY.scale.setScalar(1.1);
const B = { x: 0, y: 0, z: 0, yaw: Math.PI / 2, vy: 0, spd: 0, fly: false, bank: 0, flap: 0 };
function perchStart() { B.x = VIL.x + 4; B.z = VIL.z + 8; B.y = H(B.x, B.z) + .5; B.yaw = Math.PI / 4; B.fly = false; B.spd = 0; B.vy = 0; }
perchStart();
const KEY = {};
const KMAP = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'n', s: 'n', S: 'n', ' ': 'f', Shift: 'slow' };
addEventListener('keydown', e => { const k = KMAP[e.key]; if (k) { KEY[k] = true; e.preventDefault(); } if (e.key === 'm' || e.key === 'M') toggleMap(); });
addEventListener('keyup', e => { const k = KMAP[e.key]; if (k) KEY[k] = false; });
document.querySelectorAll('[data-k]').forEach(b => { const k = b.dataset.k; const on = e => { KEY[k] = true; e.preventDefault(); }, off = e => { KEY[k] = false; e.preventDefault(); };
  b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off); });
function surfaceAt(x, z, y) { // highest thing to stand on below y
  let g = Math.max(H(x, z), waterY(x, z));
  for (const b of COL) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && b.y1 <= y + .6) g = Math.max(g, b.y1);
  if (BRIDGE) { const dx = x - BRIDGE.x, dz = z - BRIDGE.z, a = Math.cos(BRIDGE.ang) * dx + Math.sin(BRIDGE.ang) * dz, b2 = -Math.sin(BRIDGE.ang) * dx + Math.cos(BRIDGE.ang) * dz; if (Math.abs(a) < BRIDGE.L / 2 && Math.abs(b2) < 3.4 && BRIDGE.y <= y + .6) g = Math.max(g, BRIDGE.y); }
  return g;
}
function updateBird(dt, t) {
  const turn = (KEY.l ? 1 : 0) - (KEY.r ? 1 : 0);
  if (!B.fly) { B.yaw += turn * 2.2 * dt; if (KEY.u || KEY.f) { B.fly = true; B.vy = 6; B.spd = 9; } }
  else {
    B.yaw += turn * 1.75 * dt;
    const tgt = KEY.slow ? 5 : KEY.f ? 24 : 14; B.spd += (tgt - B.spd) * Math.min(1, dt * (KEY.f ? 2.5 : 1.2));
    const vyT = KEY.u ? 7 : KEY.n ? -10 : KEY.f ? 2 : -1; B.vy += (vyT - B.vy) * Math.min(1, dt * 3);
    let nx = B.x - Math.sin(B.yaw) * B.spd * dt, nz = B.z - Math.cos(B.yaw) * B.spd * dt, ny = Math.min(170, B.y + B.vy * dt);
    nx = clamp(nx, -WORLD + 5, WORLD - 5); nz = clamp(nz, -WORLD + 5, WORLD - 5);
    for (const b of COL) if (nx > b.x0 - .5 && nx < b.x1 + .5 && nz > b.z0 - .5 && nz < b.z1 + .5 && ny < b.y1 && ny > b.y0 - 2) { if (B.y >= b.y1 - .2) ny = b.y1 + .02; else { nx = B.x; nz = B.z; B.spd *= .4; } }
    const g = surfaceAt(nx, nz, Math.max(ny, B.y));
    if (ny < g + .5) { ny = g + .5; if (KEY.n || KEY.slow || B.spd < 6) { B.fly = false; B.spd = 0; B.vy = 0; } else B.vy = Math.max(B.vy, 0); }
    B.x = nx; B.y = ny; B.z = nz;
  }
  B.bank += ((B.fly ? turn * .55 : 0) - B.bank) * Math.min(1, dt * 5);
  bird.position.set(B.x, B.y, B.z); bird.rotation.set(0, B.yaw, 0); BODY.rotation.z = B.bank; BODY.rotation.x = B.fly ? clamp(-B.vy * .04, -.35, .35) : 0;
  const flapping = B.fly && (KEY.u || KEY.f || B.vy > 1); B.flap += dt * (flapping ? 16 : B.fly ? 3 : 0);
  const wa = B.fly ? (flapping ? Math.sin(B.flap) * .9 : .12 + Math.sin(B.flap) * .05) : 1.25;
  if (B.fly) { WINGS[0].rotation.set(0, 0, -wa); WINGS[1].rotation.set(0, 0, wa); } else { WINGS[0].rotation.set(0, -1.35, -.15); WINGS[1].rotation.set(0, 1.35, .15); }
  FEET.forEach(f => f.visible = !B.fly);
}
// ---------- camera ----------
const camPos = new V3(), look = new V3();
function updateCam(dt, snap) {
  const back = new V3(Math.sin(B.yaw), 0, Math.cos(B.yaw)), d = B.fly ? 10 : 7, h = B.fly ? 3.2 : 2.6;
  const want = new V3(B.x, B.y, B.z).addScaledVector(back, d); want.y += h; want.y = Math.max(want.y, H(want.x, want.z) + 1.2);
  if (snap) camPos.copy(want); else camPos.lerp(want, 1 - Math.exp(-dt * 4));
  camera.position.copy(camPos); look.set(B.x, B.y + 1, B.z).addScaledVector(back, -4); camera.lookAt(look);
}
