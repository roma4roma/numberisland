// ---------- village green, bridge, tournament, nature ----------
const SMOKE = [];
function green() {
  const { x, z } = VIL, y = H(x, z);
  // well with a little roof
  cyl(1.5, 1.1, STONE2, x, y + .55, z); cyl(1.2, .2, '#3c5a70', x, y + 1.05, z); for (const s of [-1, 1]) box(.25, 3, .25, TIMBER, x + s * 1.4, y + 1.5, z);
  roof('gable', 1, 3.6, 1, THATCH2, x, y + 3, z, STATIC, Math.PI / 2); cyl(.08, 3, '#5a4a3a', x, y + 2.5, z).rotation.z = Math.PI / 2; cyl(.3, .45, WOOD, x + .3, y + 1.9, z, STATIC, 1);
  place('Village Well', x, z, y + 8, 'There were no taps! Families carried water home in buckets from the well every day.', 10);
  // maypole with ribbons
  const mx = x - 14, mz = z - 6, my = H(mx, mz); cyl(.22, 12, '#f2ead8', mx, my + 6, mz); part(G.ico, '#5f9a3a', mx, my + 11.2, mz, .9, .5, .9);
  const RC = ['#d23a3a', '#f2c230', '#3a6ad2', '#3aa860', '#e86ab0', '#ffffff'];
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, ex = mx + Math.cos(a) * 6, ez = mz + Math.sin(a) * 6, L = Math.hypot(6, 10.5); const r = cyl(.05, L, RC[i % 6], (mx + ex) / 2, my + 6, (mz + ez) / 2); r.lookAt(new V3(ex, my + .8, ez)); r.rotateX(Math.PI / 2); }
  place('Maypole', mx, mz, my + 15, 'On May Day the whole village danced around the maypole, weaving the coloured ribbons together.', 10);
  // stocks
  const sx = x + 12, sz = z - 12, sy = H(sx, sz); box(3, .5, .3, WOOD, sx, sy + .9, sz); box(3, .4, .3, WOOD, sx, sy + .35, sz); for (const s of [-1.4, 1.4]) box(.25, 1.4, .25, TIMBER, sx + s, sy + .7, sz); box(3.2, .2, 1, WOOD, sx, sy + .45, sz + .8);
  place('The Stocks', sx, sz, sy + 6, 'People who broke the rules were locked in the stocks by their ankles so that everyone could see – and sometimes throw rotten vegetables!', 8);
  // market cross on steps
  const kx = x + 6, kz = z + 14, ky = H(kx, kz); for (let i = 0; i < 3; i++) box(5 - i * 1.4, .5, 5 - i * 1.4, STONE2, kx, ky + .25 + i * .5, kz); box(.6, 5, .6, STONE, kx, ky + 4, kz); box(2, .5, .5, STONE, kx, ky + 5.8, kz); box(.5, 1.6, .5, STONE, kx, ky + 6.6, kz);
  place('Market Cross', kx, kz, ky + 11, 'On market day traders set up stalls around the market cross to sell eggs, cloth, pots and animals.', 10);
  // market stalls
  const ST = ['#c84a3a', '#3a6aa8', '#e2b33a', '#4a8a4a'];
  for (let i = 0; i < 4; i++) { const a = 1.4 + i * .5, px = kx + Math.cos(a) * 9, pz = kz + Math.sin(a) * 9, py = H(px, pz), g = grp(px, py, pz, -a + Math.PI / 2);
    box(3.6, .9, 1.6, WOOD, 0, .9, 0, g); for (const s of [-1.7, 1.7]) box(.15, 2.6, .15, TIMBER, s, 1.3, -.7, g); for (const s of [-1.7, 1.7]) box(.15, 2.2, .15, TIMBER, s, 1.1, .7, g);
    box(4, .1, 2, ST[i], 0, 2.5, 0, g).rotation.x = .25; for (let j = 0; j < 4; j++) part(G.sph, ['#d23a2a', '#e8c070', '#7aa040', '#c08040'][(i + j) % 4], -1.2 + j * .8, 1.5, .2, .3, .3, .3, g); }
  SMOKE.length; // (nothing)
}
function bridge() {
  // find where the road to the windmill crosses the river
  const P = ROADPTS[1].pts; let best = null; for (let i = 0; i < P.length - 1; i++) { const d = riverD(P[i][0], P[i][1]); if (!best || d < best.d) best = { d, i }; }
  const [ax, az] = P[best.i], [bx, bz] = P[best.i + 1], ang = Math.atan2(bz - az, bx - ax), x = (ax + bx) / 2, z = (az + bz) / 2, L = 34;
  const y = Math.max(H(x + Math.cos(ang) * 18, z + Math.sin(ang) * 18), H(x - Math.cos(ang) * 18, z - Math.sin(ang) * 18)) + .1, g = grp(x, 0, z, -ang);
  box(L, 1, 6.4, STONE, 0, y - .4, 0, g); for (const s of [-1, 1]) { box(L, 1, .5, STONE2, 0, y + .5, s * 3, g); }
  for (const k of [-8, 8]) { box(3, y + 1.5, 6.4, STONE2, k, (y - 1.5) / 2 - .5, 0, g); }
  for (const k of [-12.5, 0, 12.5]) { const arch = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 6.6, 16, 1, false, 0, Math.PI), M('#4a4438')); arch.rotation.x = Math.PI / 2; arch.rotation.z = Math.PI / 2; arch.position.set(k, y - 1.6, 0); arch.scale.set(1, 1, .55); g.add(arch); }
  solid(x, z, L, 7, -ang, -5, y + .1, STONE); COL.pop(); BRIDGE = { x, z, ang, L, y };
  place('Stone Bridge', x, z, y + 9, 'Stone bridges were expensive to build. Some lords charged travellers a toll – a small fee – to cross.', 14);
}
let BRIDGE = null;
const KNIGHTS = [];
function tournament() {
  const { x, z, w, d } = LISTS, y = H(x, z);
  for (let t = -w / 2 + 4; t < w / 2 - 4; t += 2) { box(2, .12, .12, '#e8e0d0', x + t + 1, y + 1.3, z); box(.15, 1.4, .15, '#a83a3a', x + t, y + .7, z); }   // the tilt barrier
  box(w - 8, .9, .15, '#d8d0c0', x, y + .9, z);
  // spectators' stand with a striped roof
  const sg = grp(x, y, z - d / 2 - 6, 0); for (let r = 0; r < 4; r++) box(40, .6, 1.6, WOOD, 0, .6 + r * .9, r * 1.6, sg); for (const s of [-20, -10, 0, 10, 20]) box(.3, 6, .3, TIMBER, s, 3, 3, sg);
  for (let i = 0; i < 10; i++) box(4, .15, 6, i % 2 ? '#c8282d' : '#f2e2b0', -18 + i * 4, 6.2, 2.4, sg).rotation.x = -.15;
  for (let i = 0; i < 26; i++) { const p = person(['#c84a3a', '#3a6aa8', '#e2b33a', '#4a8a4a', '#8a4aa8', '#e8e0d0'][i % 6]); p.g.position.set(x - 19 + i * 1.5, y + 1.25 + (i % 4) * .9, z - d / 2 - 6 + (i % 4) * 1.6); p.g.rotation.y = Math.PI; LIVE.push(t => { p.arms[0].rotation.x = -2.6 + Math.sin(t * 6 + i) * .4; }); }
  // pavilions (tents)
  [['#c8282d', '#f2e2b0'], ['#2f4fa0', '#f2e2b0'], ['#2e7a3e', '#f2c230'], ['#f2c230', '#c8282d']].forEach(([a, b], i) => { const tx = x - w / 2 + 8 + i * 26, tz = z + d / 2 + 9, ty = H(tx, tz); cyl(3.2, 3, b, tx, ty + 1.5, tz); part(G.cone, a, tx, ty + 4.6, tz, 3.6, 3.2, 3.6); flag(tx, ty + 6, tz, a, b, 2.5); });
  // two knights who charge at each other with lances
  for (const s of [1, -1]) { const k = knight(s > 0 ? '#c8282d' : '#2f4fa0', s > 0 ? '#f2c230' : '#ffffff'); KNIGHTS.push({ k, s }); }
  place('Tournament Lists', x, z, y + 14, 'At a tournament, knights in armour charged at each other on horseback with long wooden lances, trying to knock each other off. The fence between them is called the tilt.', 40);
}
function knight(c1, c2) {
  const g = new THREE.Group(); scene.add(g); const horse = new THREE.Group(); g.add(horse);
  part(G.box, '#5a3a24', 0, 1.6, 0, .9, .9, 2.2, horse); part(G.box, '#5a3a24', 0, 2.3, 1.15, .5, 1, .5, horse).rotation.x = -.5; part(G.box, '#4a2e1c', 0, 2.65, 1.55, .4, .45, .8, horse);
  part(G.box, c1, 0, 1.55, 0, 1.05, .8, 2.3, horse); // trapper (horse cloth)
  const legs = []; for (const [a, b] of [[-.3, .8], [.3, .8], [-.3, -.8], [.3, -.8]]) { const l = part(G.box, '#3a2616', a, .6, b, .2, 1.2, .2, horse); l.geometry = G.box; legs.push(l); }
  part(G.box, '#b8bcc4', 0, 2.6, -.1, .6, .9, .45, g); part(G.box, '#c0c4cc', 0, 3.3, -.05, .42, .45, .42, g); part(G.box, '#2a2a2a', 0, 3.33, .17, .3, .06, .02, g);
  part(G.cone, c1, 0, 3.7, -.05, .12, .5, .12, g); part(G.box, c1, -.42, 2.6, .1, .1, .9, .7, g); part(G.box, c2, -.48, 2.6, .1, .02, .3, .5, g);
  const lance = part(G.cone, c2, .45, 2.5, 2.2, .14, 5.2, .14, g); lance.rotation.x = Math.PI / 2 - .05;
  return { g, legs };
}
// ---------- people & animals ----------
const LIVE = [];
const SKIN = ['#f1c9a5', '#e0ac85', '#c98e64', '#a46e4a'];
function person(shirt, hood) {
  const g = new THREE.Group(); scene.add(g); const sk = SKIN[Math.floor(rnd() * 4)];
  part(G.cyl8, shirt, 0, .95, 0, .3, .9, .26, g); part(G.sph, sk, 0, 1.6, 0, .2, .22, .2, g);
  if (hood !== false) part(G.sph, hood || ['#6a5a3a', '#8a7a5a', '#5a4a3a', '#3a4a3a'][Math.floor(rnd() * 4)], 0, 1.68, -.03, .22, .18, .22, g);
  const legs = [-.1, .1].map(a => { const l = new THREE.Group(); l.position.set(a, .55, 0); g.add(l); part(G.box, '#5a4a3a', 0, -.27, 0, .12, .55, .12, l); return l; });
  const arms = [-.32, .32].map(a => { const l = new THREE.Group(); l.position.set(a, 1.3, 0); g.add(l); part(G.box, shirt, 0, -.3, 0, .1, .55, .1, l); return l; });
  return { g, legs, arms };
}
const TUNIC = ['#7a5a3a', '#5f7a3a', '#8a3a2a', '#3a5a7a', '#a88a5a', '#6a4a6a', '#9a8a6a'];
function walkers() {
  for (let i = 0; i < 34; i++) { const r = ROADPTS[i % ROADPTS.length], P = r.pts, p = person(TUNIC[i % TUNIC.length]); let u = rnd() * (P.length - 1), dir = rnd() < .5 ? 1 : -1; const sp = rr(.12, .2), off = rr(-1.2, 1.2);
    LIVE.push((t, dt) => { u += dir * sp * dt * 2; if (u >= P.length - 1.01) { u = P.length - 1.01; dir = -1; } if (u <= 0) { u = 0; dir = 1; } const i0 = Math.floor(u), f = u - i0, [ax, az] = P[i0], [bx, bz] = P[i0 + 1];
      const L = Math.hypot(bx - ax, bz - az) || 1, x = lerp(ax, bx, f) - (bz - az) / L * off, z = lerp(az, bz, f) + (bx - ax) / L * off; p.g.position.set(x, Math.max(H(x, z), BRIDGE && Math.hypot(x - BRIDGE.x, z - BRIDGE.z) < 17 ? BRIDGE.y : -9), z);
      p.g.rotation.y = Math.atan2((bx - ax) * dir, (bz - az) * dir); const s = Math.sin(t * 7 + i) * .5; p.legs[0].rotation.x = s; p.legs[1].rotation.x = -s; p.arms[0].rotation.x = -s * .7; p.arms[1].rotation.x = s * .7; }); }
  // people at work: farmers in the fields, the smith, a shepherd
  for (let i = 0; i < 12; i++) { const f = FIELDS[i % 2], x = rr(f[0] + 5, f[2] - 5), z = rr(f[1] + 5, f[3] - 5), p = person(TUNIC[i % 7], '#c8b070'); p.g.position.set(x, H(x, z), z); p.g.rotation.y = rnd() * 6;
    part(G.box, '#6a4a2e', .35, -.1, .3, .06, .06, 1.6, p.arms[1]).rotation.x = .6; LIVE.push(t => { p.g.rotation.x = .35 + Math.sin(t * 2 + i) * .15; p.arms[1].rotation.x = -.8 + Math.sin(t * 2 + i) * .6; }); }
}
function animal(kind) {
  const g = new THREE.Group(); scene.add(g); let legs = [];
  if (kind === 'sheep') { part(G.sph, '#f2efe6', 0, .75, 0, .55, .45, .75, g); part(G.box, '#2a2a2a', 0, .85, .75, .28, .3, .35, g); legs = [[-.25, .4], [.25, .4], [-.25, -.4], [.25, -.4]].map(([a, b]) => part(G.box, '#2a2a2a', a, .25, b, .1, .5, .1, g)); }
  else if (kind === 'cow') { part(G.box, '#7a4a2e', 0, 1.2, 0, 1, .9, 2, g); part(G.box, '#f2ece0', .3, 1.25, .3, .5, .7, .8, g); part(G.box, '#6a3e26', 0, 1.35, 1.2, .55, .55, .6, g); legs = [[-.35, .7], [.35, .7], [-.35, -.7], [.35, -.7]].map(([a, b]) => part(G.box, '#4a2e1c', a, .4, b, .18, .8, .18, g)); }
  else if (kind === 'pig') { part(G.sph, '#e4a9a0', 0, .5, 0, .45, .4, .7, g); part(G.cyl8, '#d8968c', 0, .52, .72, .16, .12, .16, g).rotation.x = Math.PI / 2; legs = [[-.2, .35], [.2, .35], [-.2, -.35], [.2, -.35]].map(([a, b]) => part(G.box, '#d8968c', a, .15, b, .1, .3, .1, g)); }
  else if (kind === 'hen') { part(G.sph, ['#c87a3a', '#f2ece0', '#3a2a20'][Math.floor(rnd() * 3)], 0, .3, 0, .2, .2, .26, g); part(G.sph, '#d23a2a', 0, .48, .2, .06, .08, .06, g); }
  else if (kind === 'deer') { part(G.box, '#9a6a3e', 0, 1.2, 0, .5, .6, 1.4, g); part(G.box, '#9a6a3e', 0, 1.75, .75, .3, .6, .3, g).rotation.x = -.4; part(G.box, '#5a3a24', .2, 2.2, .85, .05, .5, .05, g); part(G.box, '#5a3a24', -.2, 2.2, .85, .05, .5, .05, g); legs = [[-.18, .5], [.18, .5], [-.18, -.5], [.18, -.5]].map(([a, b]) => part(G.box, '#7a5030', a, .45, b, .1, .9, .1, g)); }
  else if (kind === 'duck') { part(G.sph, '#f2ece0', 0, .15, 0, .2, .15, .3, g); part(G.sph, '#2e6a3a', 0, .35, .22, .12, .12, .12, g); part(G.box, '#e8a020', 0, .33, .36, .06, .03, .12, g); }
  return { g, legs };
}
function herd(kind, n, x0, z0, x1, z1, ground) {
  for (let i = 0; i < n; i++) { const a = animal(kind); let x = rr(x0, x1), z = rr(z0, z1), h = rnd() * 6, tx = x, tz = z, wait = rr(0, 4); const sp = kind === 'deer' ? 2.5 : kind === 'hen' ? 1.2 : .8;
    LIVE.push((t, dt) => { wait -= dt; if (wait < 0 && Math.hypot(tx - x, tz - z) < .3) { tx = clamp(x + rr(-8, 8), x0, x1); tz = clamp(z + rr(-8, 8), z0, z1); wait = rr(2, 7); }
      const dx = tx - x, dz = tz - z, L = Math.hypot(dx, dz), moving = L > .3 && wait < 0; if (moving) { x += dx / L * sp * dt; z += dz / L * sp * dt; h = Math.atan2(dx, dz); }
      a.g.position.set(x, ground ? ground(x, z) : H(x, z), z); a.g.rotation.y = h; a.legs.forEach((l, j) => l.rotation.x = moving ? Math.sin(t * 8 + j * 1.6) * .5 : 0); }); }
}
// ---------- trees & hedges (instanced) ----------
function trees() {
  const T = []; const ok = (x, z, gap) => riverD(x, z) > RIVER_W + 4 && roadD(x, z) > (gap || 2) && waterY(x, z) < -50 && !COL.some(b => x > b.x0 - 3 && x < b.x1 + 3 && z > b.z0 - 3 && z < b.z1 + 3) && Math.hypot(x - CAS.x, z - CAS.z) > 62 && !(Math.abs(x - LISTS.x) < LISTS.w / 2 + 14 && Math.abs(z - LISTS.z) < LISTS.d / 2 + 22) && Math.hypot(x - VIL.x, z - VIL.z) > 36;
  for (let i = 0; i < 4200; i++) { const x = rr(-WORLD, FOREST_X + 30), z = rr(-WORLD, WORLD); if (x > FOREST_X && rnd() < .6) continue; if (ok(x, z)) T.push([x, z, rr(4, 7.5), 0]); }   // the lord's forest (oaks)
  for (let i = 0; i < 900; i++) { const x = rr(-WORLD, WORLD), z = rr(-WORLD, -300); if (ok(x, z) && !inRect(FIELDS[2], x, z)) T.push([x, z, rr(4, 7), 1]); }                // northern woods
  for (const f of FIELDS) for (let t = 0; t < 1; t += .01) for (const [x, z] of [[lerp(f[0], f[2], t), f[1] - 3], [lerp(f[0], f[2], t), f[3] + 3], [f[0] - 3, lerp(f[1], f[3], t)], [f[2] + 3, lerp(f[1], f[3], t)]]) if (rnd() < .35 && ok(x, z, 1)) T.push([x + rr(-1, 1), z + rr(-1, 1), rr(2.2, 4.5), 2]); // hedgerow trees
  for (let i = 0; i < 260; i++) { const x = rr(-WORLD + 200, WORLD), z = rr(-280, WORLD); if (x < FOREST_X || FIELDS.some(f => inRect([f[0] - 6, f[1] - 6, f[2] + 6, f[3] + 6], x, z)) || inRect(PASTURE, x, z)) continue; if (ok(x, z, 4)) T.push([x, z, rr(3.5, 6.5), 3]); }  // scattered
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const x = -40 + i * 7, z = 98 + j * 7 + 30; if (ok(x, z)) T.push([x, z, 3, 4]); }   // the manor orchard
  const n = T.length, trunk = new THREE.InstancedMesh(G.cyl8, M('#5a4030'), n), crown = new THREE.InstancedMesh(G.ico, new THREE.MeshLambertMaterial({ color: '#ffffff' }), n), o = new THREE.Object3D(), c = new THREE.Color();
  const CR = ['#3f6b2e', '#4a7a34', '#557f3a', '#2f5a2a', '#4f7f3f'];
  T.forEach(([x, z, s, k], i) => { const y = H(x, z); o.position.set(x, y + s * .35, z); o.scale.set(s * .09, s * .7, s * .09); o.rotation.set(0, 0, 0); o.updateMatrix(); trunk.setMatrixAt(i, o.matrix);
    o.position.set(x, y + s * .95, z); o.scale.set(s * .55, s * .5, s * .55); o.rotation.y = rnd() * 6; o.updateMatrix(); crown.setMatrixAt(i, o.matrix); c.set(k === 4 ? '#6a9a3e' : CR[i % 5]); c.offsetHSL(0, 0, rr(-.04, .04)); crown.setColorAt(i, c); });
  scene.add(trunk, crown); TREES = T;
  // apples in the orchard
  T.filter(t => t[3] === 4).forEach(([x, z]) => { for (let k = 0; k < 6; k++) part(G.sph, '#d2342a', x + rr(-1.4, 1.4), H(x, z) + rr(2.2, 3.6), z + rr(-1.4, 1.4), .18, .18, .18); });
  place('Manor Orchard', -30, 142, H(-30, 142) + 8, 'Apple and pear trees grew in the lord\'s orchard. Fruit was dried or pressed to make cider for the winter.', 18);
}
let TREES = [];
// ---------- smoke ----------
let SMOKEP = null;
function smokeInit() { const n = SMOKE.length * 7, m = new THREE.InstancedMesh(G.ico, new THREE.MeshLambertMaterial({ color: '#cfcac4', transparent: true, opacity: .3, depthWrite: false }), n); m.frustumCulled = false; scene.add(m); SMOKEP = { m, n, o: new THREE.Object3D() }; }
function smokeTick(t) { if (!SMOKEP) return; const { m, n, o } = SMOKEP; for (let i = 0; i < n; i++) { const s = SMOKE[Math.floor(i / 7)], k = ((t * .18 + (i % 7) / 7 + Math.floor(i / 7) * .37) % 1); o.position.set(s[0] + Math.sin(t * .7 + i) * .6 + k * 5, s[1] + k * 8, s[2] + k * 2.5 + Math.cos(t * .5 + i) * .5); o.scale.setScalar((.35 + k * 1.3) * (k > .85 ? (1 - k) / .15 : 1)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; }
