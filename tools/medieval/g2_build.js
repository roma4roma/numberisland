// ---------- roads (dirt lanes) ----------
const ROADS = [ // width, points
  [6, [[-138, -128], [-118, -108], [-80, -84], [-40, -58], [-6, -30], [22, 6], [30, 18]]],                // castle gate → church → green
  [6, [[50, 28], [82, 20], [108, 14], [150, 8], [205, -14], [255, -50], [292, -82]]],                     // green → stone bridge → windmill
  [5, [[38, 60], [40, 100], [34, 145], [30, 210], [28, 340]]],                                            // green → fields
  [5, [[10, 46], [-20, 58], [-60, 64], [-100, 66], [-160, 60], [-230, 40], [-252, 10]]],                 // green → manor → tournament field
  [4, [[40, 100], [70, 92], [104, 84]]],                                                                  // lane to the water mill
  [4, [[-6, -30], [-30, -10], [-44, 22], [-60, 64]]],                                                     // church lane
  [4, [[205, -14], [230, 40], [250, 110]]]];                                                              // to the common pasture
function catmull(P, n) { const out = []; for (let i = 0; i < P.length - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
  for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(j => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); } }
  out.push(P[P.length - 1]); return out; }
const ROADPTS = ROADS.map(([w, P]) => ({ w, pts: catmull(P, 10) }));
const roadD = (x, z) => { let d = 1e9; for (const r of ROADPTS) d = Math.min(d, polyDist(r.pts, x, z) - r.w / 2); return d; };
function buildRoads() {
  const p = [], c = [], DIRT = new THREE.Color('#a98c60'), DIRT2 = new THREE.Color('#9b7f55');
  for (const r of ROADPTS) { const P = r.pts;
    for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], L = Math.hypot(bx - ax, bz - az) || 1, n = Math.ceil(L / 2);
      for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, x0 = lerp(ax, bx, t0), z0 = lerp(az, bz, t0), x1 = lerp(ax, bx, t1), z1 = lerp(az, bz, t1);
        if (riverD((x0 + x1) / 2, (z0 + z1) / 2) < RIVER_W + 3) continue;           // the bridge covers this bit
        const nx = -(bz - az) / L * r.w / 2, nz = (bx - ax) / L * r.w / 2;
        const v = [[x0 - nx, z0 - nz], [x0 + nx, z0 + nz], [x1 + nx, z1 + nz], [x1 - nx, z1 - nz]].map(([x, z]) => [x, Math.max(H(x, z), waterY(x, z)) + .08, z]);
        for (const q of [v[0], v[1], v[2], v[0], v[2], v[3]]) { p.push(...q); const cc = (k & 1) ? DIRT : DIRT2; c.push(cc.r, cc.g, cc.b); } } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2 })); scene.add(m);
}

// ---------- places, collision boxes, map footprints ----------
const PLACES = [], COL = [], FOOT = [];
function place(n, x, z, y, fact, r) { PLACES.push({ n, x, z, y, fact, r: r || 28 }); }
function solid(x, z, w, d, ry, bottom, top, col) { // rotated rectangle → axis-aligned box for collisions
  const c = Math.abs(Math.cos(ry || 0)), s = Math.abs(Math.sin(ry || 0)), hw = (w * c + d * s) / 2, hd = (w * s + d * c) / 2;
  COL.push({ x0: x - hw, x1: x + hw, z0: z - hd, z1: z + hd, y0: bottom, y1: top }); FOOT.push({ x, z, w, d, ry: ry || 0, c: col || '#8a7a66' }); }
const STONE = '#b8b09e', STONE2 = '#a69e8c', DARK = '#3b3127', TIMBER = '#4a3426', DAUB = '#efe2c2', DAUB2 = '#e6d09c', THATCH = '#c8a463', THATCH2 = '#b8924f', SLATE = '#5f6672', TILE = '#a5573b', WOOD = '#8a6440';
function crenels(g, x0, z0, x1, z1, y, t, c) { // merlons along a wall top (local to g)
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.floor(L / 2.2)), ry = -Math.atan2(z1 - z0, x1 - x0);
  for (let i = 0; i <= n; i += 1) { if (i % 2) continue; const t2 = i / n; box(1.1, 1.3, t, c || STONE, lerp(x0, x1, t2), y + .65, lerp(z0, z1, t2), g, ry); }
}
function ringCrenels(g, r, y, c) { const n = Math.max(8, Math.round(r * 2.4)); for (let i = 0; i < n; i += 2) { const a = i / n * Math.PI * 2; box(1, 1.3, .9, c || STONE, Math.cos(a) * r, y + .65, Math.sin(a) * r, g, -a); } }
function tower(g, x, z, r, h, y0, c) { cyl(r, h, c || STONE, x, y0 + h / 2, z, g); ringCrenels({ add: o => { o.position.x += x; o.position.z += z; g.add(o); } }, r - .4, y0 + h, c); for (let k = 0; k < 3; k++) { const a = k * 2.1; box(.25, 1.2, .6, DARK, x + Math.cos(a) * (r + .02), y0 + h * .6, z + Math.sin(a) * (r + .02), g, -a); } }
const FLAGS = [];
function flag(x, y, z, c1, c2, h) { cyl(.12, h || 5, '#5a4a3a', x, y + (h || 5) / 2, z); const geo = new THREE.PlaneGeometry(3.2, 2, 8, 1); const cv = document.createElement('canvas'); cv.width = 64; cv.height = 40; const k = cv.getContext('2d'); k.fillStyle = c1; k.fillRect(0, 0, 64, 40); k.fillStyle = c2; k.fillRect(0, 16, 64, 8); k.fillRect(26, 0, 8, 40);
  const tex = new THREE.CanvasTexture(cv);  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide })); m.position.set(x + 1.6, y + (h || 5) - 1, z); scene.add(m); FLAGS.push({ m, base: geo.attributes.position.array.slice(), ph: rnd() * 6 }); }

// ---------- the castle ----------
function castle() {
  const y0 = CAS_TOP, g = grp(CAS.x, 0, CAS.z, 0), R = 40, N = 9;
  const gateA = Math.atan2(-140 - CAS.z, -150 - CAS.x);               // the gate faces the road to the village
  const towers = []; for (let i = 0; i < N; i++) { const a = gateA + Math.PI / N + i / N * Math.PI * 2; towers.push([Math.cos(a) * R, Math.sin(a) * R]); }
  for (let i = 0; i < N; i++) { const [ax, az] = towers[i], [bx, bz] = towers[(i + 1) % N], L = Math.hypot(bx - ax, bz - az), mx = (ax + bx) / 2, mz = (az + bz) / 2, ry = -Math.atan2(bz - az, bx - ax);
    const isGate = i === N - 1;
    if (isGate) { // gatehouse with two drum towers, dark arch and portcullis
      const gx = Math.cos(gateA) * R * .985, gz = Math.sin(gateA) * R * .985, gg = grp(gx, 0, gz, -gateA + Math.PI / 2, g);
      box(10, 12, 9, STONE, 0, y0 + 6, 0, gg); crenels(gg, -5, 4.2, 5, 4.2, y0 + 12, .9); crenels(gg, -5, -4.2, 5, -4.2, y0 + 12, .9);
      for (const s of [-1, 1]) { cyl(3.6, 14, STONE2, s * 6.2, y0 + 7, 2.4, gg); }
      for (const s of [-1, 1]) ringCrenels({ add: o => { o.position.x += s * 6.2; o.position.z += 2.4; gg.add(o); } }, 3.3, y0 + 14);
      box(4.4, 6, .3, DARK, 0, y0 + 3, 4.55, gg); cyl(2.2, .3, DARK, 0, y0 + 6, 4.55, gg).rotation.x = Math.PI / 2;
      for (let k = -2; k <= 2; k++) box(.18, 5.6, .2, '#2a2a2a', k * .85, y0 + 3.2, 4.75, gg); for (let k = 0; k < 4; k++) box(4.2, .18, .2, '#2a2a2a', 0, y0 + 1 + k * 1.4, 4.75, gg);
      // drawbridge across the moat
      box(4.4, .5, 21, WOOD, 0, y0 - 1.45, 13, gg).rotation.x = .12; for (let k = 0; k < 10; k++) box(4.5, .06, .12, '#5a3e26', 0, y0 - 1.2 - k * .24, 3.6 + k * 2, gg); for (const s of [-1, 1]) { box(.12, .12, 9, '#333', s * 2, y0 + 2.6, 7.6, gg).rotation.x = .75; }
      // walls either side of the gatehouse
      const d1 = Math.hypot(ax - gx, az - gz), d2 = Math.hypot(bx - gx, bz - gz);
      for (const [px, pz, d] of [[ax, az, d1], [bx, bz, d2]]) { const L2 = d - 5, mx2 = (px + gx) / 2, mz2 = (pz + gz) / 2, ry2 = -Math.atan2(gz - pz, gx - px); box(L2 + 1, 9, 2.6, STONE, mx2, y0 + 4.5, mz2, g, ry2); }
      continue;
    }
    box(L, 9, 2.6, STONE, mx, y0 + 4.5, mz, g, ry);
    const nx = -(bz - az) / L, nz = (bx - ax) / L; crenels(g, ax - nx * 1.1, az - nz * 1.1, bx - nx * 1.1, bz - nz * 1.1, y0 + 9, .7);
    box(L, .6, 1, STONE2, mx + nx * .9, y0 + 8.7, mz + nz * .9, g, ry);
  }
  towers.forEach(([x, z], i) => { tower(g, x, z, 4.4, 13, y0); if (i % 3 === 0) flag(CAS.x + x, y0 + 13, CAS.z + z, '#c8282d', '#f2c230'); });
  // the keep
  const kx = -Math.cos(gateA) * 12, kz = -Math.sin(gateA) * 12, kg = grp(kx, 0, kz, -gateA, g);
  box(19, 27, 19, STONE, 0, y0 + 13.5, 0, kg); box(19.6, 1, 19.6, STONE2, 0, y0 + 9, 0, kg);
  for (const [a, b, c2, d] of [[-9.5, -9.5, 9.5, -9.5], [9.5, -9.5, 9.5, 9.5], [9.5, 9.5, -9.5, 9.5], [-9.5, 9.5, -9.5, -9.5]]) crenels(kg, a, b, c2, d, y0 + 27, .9);
  for (const [a, b] of [[-9.5, -9.5], [9.5, -9.5], [9.5, 9.5], [-9.5, 9.5]]) { box(4.4, 31, 4.4, STONE2, a, y0 + 15.5, b, kg); for (const [p, q] of [[-1.6, -1.6], [1.6, -1.6], [1.6, 1.6], [-1.6, 1.6]]) box(1, 1.3, 1, STONE2, a + p, y0 + 31.6, b + q, kg); }
  for (let f = 0; f < 3; f++) for (let w = -1; w <= 1; w++) for (const s of [1, -1]) { box(1, 1.8, .2, DARK, w * 5, y0 + 9 + f * 6, s * 9.6, kg); box(.2, 1.8, 1, DARK, s * 9.6, y0 + 9 + f * 6, w * 5, kg); }
  box(3, 4, .3, DARK, 0, y0 + 11, 9.65, kg); box(3.4, .6, 5, STONE2, 0, y0 + 8.7, 12, kg); for (let k = 0; k < 6; k++) box(3, .6, 1.2, STONE2, 0, y0 + k * 1.45, 14.2 + k * 1.1 - 7.4 + 6, kg);
  const kw = CAS.x + kx, kzw = CAS.z + kz; flag(kw, y0 + 31, kzw, '#2f4fa0', '#f2c230', 7);
  solid(kw, kzw, 23, 23, 0, 0, y0 + 27);
  place('Castle Keep', kw, kzw, y0 + 40, 'The keep was the strongest tower of the castle. If attackers got inside the walls, the lord\'s family could still hide here.', 34);
  // great hall, chapel, stables and well in the bailey (the courtyard)
  const hx = Math.cos(gateA + 1.9) * 22, hz = Math.sin(gateA + 1.9) * 22, ha = -(gateA + 1.9) + Math.PI / 2, hg = grp(hx, 0, hz, ha, g);
  box(22, 8, 11, STONE, 0, y0 + 4, 0, hg); roof('gable', 23, 12.4, 6, SLATE, 0, y0 + 8, 0, hg); for (let k = -2; k <= 2; k++) box(1, 3, .2, DARK, k * 4, y0 + 4.5, 5.55, hg); box(3, 4.5, .3, DARK, 0, y0 + 2.2, 5.6, hg); box(1.4, 3, 1.4, STONE2, 7, y0 + 13, 0, hg);
  solid(CAS.x + hx, CAS.z + hz, 23, 12.4, ha, 0, y0 + 11);
  place('Great Hall', CAS.x + hx, CAS.z + hz, y0 + 18, 'Everyone ate together in the great hall. The lord and lady sat at the "high table" at one end; servants and knights sat at long tables below.', 20);
  const cx2 = Math.cos(gateA - 1.9) * 24, cz2 = Math.sin(gateA - 1.9) * 24, ca = -(gateA - 1.9) + Math.PI / 2, cg = grp(cx2, 0, cz2, ca, g);
  box(12, 7, 7, STONE2, 0, y0 + 3.5, 0, cg); roof('gable', 12.8, 8, 4, SLATE, 0, y0 + 7, 0, cg); box(.4, 2.4, .4, '#e8c75a', -5.6, y0 + 12.2, 0, cg); box(.4, .4, 1.6, '#e8c75a', -5.6, y0 + 12.6, 0, cg); box(1.2, 2.6, .2, '#6a8fc0', 6.05, y0 + 4, 0, cg).rotation.y = Math.PI / 2;
  solid(CAS.x + cx2, CAS.z + cz2, 12.8, 8, ca, 0, y0 + 10);
  place('Castle Chapel', CAS.x + cx2, CAS.z + cz2, y0 + 15, 'The lord\'s family prayed every day in their own small chapel inside the castle walls.', 14);
  const sx = Math.cos(gateA + 3.1) * 25, sz = Math.sin(gateA + 3.1) * 25, sa = -(gateA + 3.1) + Math.PI / 2, sg = grp(sx, 0, sz, sa, g);
  box(16, 4, 6, '#7a5a3c', 0, y0 + 2, 0, sg); roof('gable', 17, 7.2, 2.4, THATCH2, 0, y0 + 4, 0, sg); for (let k = -3; k <= 3; k++) box(1.6, 2.4, .2, DARK, k * 2.2, y0 + 1.2, 3.05, sg);
  place('Stables', CAS.x + sx, CAS.z + sz, y0 + 9, 'Knights\' war horses were very valuable. Grooms looked after them in the stables.', 12);
  cyl(1.4, 1, STONE2, CAS.x + Math.cos(gateA) * 18, y0 + .5, CAS.z + Math.sin(gateA) * 18);
  solid(CAS.x, CAS.z, 2 * R + 6, 2 * R + 6, 0, 0, 0);  // footprint for the map only (no collision height)
  COL.pop();
  for (let i = 0; i < N; i++) { const [x, z] = towers[i]; COL.push({ x0: CAS.x + x - 4.5, x1: CAS.x + x + 4.5, z0: CAS.z + z - 4.5, z1: CAS.z + z + 4.5, y0: 0, y1: y0 + 14 }); }
  place('Castle Gatehouse', CAS.x + Math.cos(gateA) * R, CAS.z + Math.sin(gateA) * R, y0 + 19, 'The gate was the weakest part of a castle, so it had the strongest towers. A heavy iron grille called a portcullis could slam down to block it.', 18);
  place('Moat', CAS.x + Math.cos(gateA + 2.6) * 54, CAS.z + Math.sin(gateA + 2.6) * 54, MOAT_Y + 6, 'A moat is a ditch full of water. It stopped attackers rolling siege towers up to the walls or digging tunnels underneath them.', 16);
  place('Curtain Wall', CAS.x + Math.cos(gateA - 2.4) * R, CAS.z + Math.sin(gateA - 2.4) * R, y0 + 15, 'Soldiers walked along the top of the wall. They hid behind the stone blocks (merlons) and shot arrows through the gaps (crenels).', 14);
  return { gateA, towers };
}

// ---------- village buildings ----------
function church(x, z, ry) {
  const y = H(x, z), g = grp(x, y, z, ry);
  box(26, 11, 11, STONE, 0, 5.5, 0, g); roof('gable', 27, 12.6, 6.5, '#79808a', 0, 11, 0, g);   // nave with a lead roof
  box(10, 8, 9, STONE2, 17.5, 4, 0, g); roof('gable', 10.6, 10.2, 5, '#79808a', 17.5, 8, 0, g);   // chancel
  box(9, 24, 9, STONE2, -17.5, 12, 0, g); for (const [a, b, c, d] of [[-22, -4.5, -13, -4.5], [-13, -4.5, -13, 4.5], [-13, 4.5, -22, 4.5], [-22, 4.5, -22, -4.5]]) crenels(g, a, b, c, d, 24, .8, STONE2);
  for (const [a, b] of [[-21.6, -4.1], [-13.4, -4.1], [-13.4, 4.1], [-21.6, 4.1]]) box(.9, 3, .9, STONE2, a, 25, b, g);
  cyl(.12, 3, '#555', -17.5, 25.5, 0, g); box(1.2, .8, .3, '#e3b53d', -17.5, 27.2, 0, g); box(.3, 1, .9, '#e3b53d', -17.2, 27.4, 0, g);   // weathercock
  for (let k = -2; k <= 2; k++) for (const s of [1, -1]) box(1.2, 4, .2, '#6f87a8', k * 4.8, 6, s * 5.55, g);
  box(1.4, 3, .2, '#6f87a8', -17.5, 15, 4.6, g); box(1.4, 3, .2, '#6f87a8', -17.5, 15, -4.6, g); box(4, 2.5, .2, '#b04040', 22.6, 6, 0, g).rotation.y = Math.PI / 2;
  box(2.6, 4, .3, DARK, 4, 2, 5.6, g); box(3.6, 4.4, 3, STONE2, 4, 2.2, 6.8, g); roof('gable', 4.2, 3.6, 1.6, '#79808a', 4, 4.4, 6.8, g, Math.PI / 2); box(2.4, 3.4, .2, DARK, 4, 1.7, 8.35, g); // porch
  // churchyard wall, gravestones and a yew tree
  const W = 58, D = 36; for (const [a, b, c, d] of [[-W / 2, -D / 2, W / 2, -D / 2], [W / 2, -D / 2, W / 2, D / 2], [-W / 2, D / 2, -4, D / 2], [4, D / 2, W / 2, D / 2], [-W / 2, D / 2, -W / 2, -D / 2]]) { const L = Math.hypot(c - a, d - b); box(L, 1.1, .6, STONE2, (a + c) / 2, .55, (b + d) / 2, g, -Math.atan2(d - b, c - a)); }
  box(8, 2.6, .6, '#6a4a30', 0, 2.4, D / 2, g); roof('gable', 8.6, 2.4, 1.2, THATCH2, 0, 2.7, D / 2, g);   // lych gate
  for (let i = 0; i < 26; i++) { const gx = rr(-W / 2 + 3, W / 2 - 3), gz = rr(-D / 2 + 2, D / 2 - 2); if (Math.abs(gz) < 8 && Math.abs(gx) < 24) continue; if (i % 4 === 0) { box(.25, 1.5, .25, '#9a9488', gx, .75, gz, g); box(.9, .25, .25, '#9a9488', gx, 1.1, gz, g); } else box(.9, 1.1, .25, '#9a9488', gx, .55, gz, g); }
  part(G.ico, '#2f4a2c', 20, 4.5, -12, 4.2, 4.6, 4.2, g); cyl(.5, 2.5, TIMBER, 20, 1.2, -12, g);
  solid(x, z, 46, 12, ry, y, y + 15); const tw = new V3(-17.5, 0, 0).applyAxisAngle(new V3(0, 1, 0), ry); COL.push({ x0: x + tw.x - 5, x1: x + tw.x + 5, z0: z + tw.z - 5, z1: z + tw.z + 5, y0: y, y1: y + 25.5 });
  place('Parish Church', x, z, y + 31, 'The church was the biggest and strongest building in the village. Everyone gave a tenth of their crops – called a tithe – to the church.', 30);
  return { tower: [x + tw.x, y + 25.4, z + tw.z] };
}
function cottage(x, z, ry, v) {
  const y = H(x, z), g = grp(x, y, z, ry), W = v > .5 ? 8 : 6.5, D = 5, daub = v > .66 ? DAUB2 : DAUB;
  box(W, 3, D, daub, 0, 1.5, 0, g); box(W + .1, .3, D + .1, TIMBER, 0, 3, 0, g); box(W + .1, .3, D + .1, TIMBER, 0, .15, 0, g);
  for (const s of [-1, 1]) for (const t of [-1, 1]) box(.3, 3, .3, TIMBER, s * W / 2, 1.5, t * D / 2, g);
  for (let k = -1; k <= 1; k += 2) { box(.25, 3, .1, TIMBER, k * W / 6, 1.5, D / 2 + .03, g); box(.25, 3, .1, TIMBER, k * W / 6, 1.5, -D / 2 - .03, g); }
  box(.2, 2.6, .1, TIMBER, 0, 1.5, D / 2 + .05, g).rotation.z = .9;
  box(1.2, 2.1, .12, '#5a3c26', W / 4 + .4, 1.05, D / 2 + .06, g); box(.9, .7, .12, '#3a2c20', -W / 4, 1.9, D / 2 + .06, g);
  roof('hip', W + 1.4, D + 1.6, 3.4, v > .4 ? THATCH : THATCH2, 0, 3, 0, g);
  if (v < .45) { box(.8, 1.6, .8, STONE2, -W / 2 + 1, 5.4, 0, g); SMOKE.push([x + Math.cos(ry) * (-W / 2 + 1), y + 6.4, z - Math.sin(ry) * (-W / 2 + 1)]); }
  solid(x, z, W + 1, D + 1, ry, y, y + 5, '#c8a463');
  // the croft behind: a fenced vegetable garden
  const cg = grp(0, 0, -D / 2 - 7.5, 0, g);
  for (const [a, b, c, d] of [[-W / 2 - 1, -6.5, W / 2 + 1, -6.5], [W / 2 + 1, -6.5, W / 2 + 1, 6], [-W / 2 - 1, -6.5, -W / 2 - 1, 6]]) { const L = Math.hypot(c - a, d - b), ry2 = -Math.atan2(d - b, c - a); box(L, .1, .1, '#7a5a3a', (a + c) / 2, .8, (b + d) / 2, cg, ry2); box(L, .1, .1, '#7a5a3a', (a + c) / 2, .4, (b + d) / 2, cg, ry2); for (let t = 0; t <= L; t += 2) box(.15, 1, .15, '#6a4a2e', lerp(a, c, t / L), .5, lerp(b, d, t / L), cg); }
  for (let r = -2; r <= 2; r++) box(W * .8, .3, .7, r % 2 ? '#5f8a3a' : '#6e5638', 0, .15, r * 2.2, cg);
}
function manor(x, z, ry) {
  const y = H(x, z), g = grp(x, y, z, ry);
  box(24, 4.5, 11, STONE, 0, 2.25, 0, g); box(25, 4, 12, DAUB, 0, 6.5, 0, g);   // stone ground floor, jettied timber upper floor
  for (let k = -12; k <= 12; k += 2) { box(.3, 4, .12, TIMBER, k, 6.5, 6.06, g); box(.3, 4, .12, TIMBER, k, 6.5, -6.06, g); }
  box(25.2, .35, 12.2, TIMBER, 0, 4.6, 0, g); box(25.2, .35, 12.2, TIMBER, 0, 8.4, 0, g);
  for (let k = -10; k <= 10; k += 5) box(1.4, 1.6, .15, '#3a3a40', k + 1, 6.6, 6.1, g);
  roof('gable', 26, 13.4, 6, TILE, 0, 8.5, 0, g); for (const s of [-1, 1]) box(1.4, 4, 1.4, '#9a5a40', s * 9, 14, 0, g);
  box(3, 3.4, .3, DARK, 0, 1.7, 5.6, g); box(5, 6, 8, STONE, 13, 3, 4, g); roof('gable', 5.6, 9, 3, TILE, 13, 6, 4, g, Math.PI / 2);
  solid(x, z, 27, 13, ry, y, y + 13);
  place('Manor House', x, z, y + 20, 'The lord of the manor owned the land around the village. Peasants worked on his fields for a few days every week as well as their own strips.', 26);
  // herb garden with beehives (skeps) behind
  const hg = grp(0, 0, -16, 0, g); for (let i = -2; i <= 2; i++) for (let j = 0; j < 2; j++) box(4, .4, 3, ['#6d9a46', '#8aa85a', '#7b6a9a', '#a8b85a'][(i + j + 4) % 4], i * 5, .2, j * 4.5 - 2, hg);
  for (let i = 0; i < 4; i++) { box(1.2, .9, 1.2, WOOD, -9 + i * 2.3, .45, 5, hg); part(G.cone, '#d6b66a', -9 + i * 2.3, 1.55, 5, .7, 1.3, .7, hg); }
  const hw = new V3(0, 0, -16).applyAxisAngle(new V3(0, 1, 0), ry);
  place('Herb Garden & Beehives', x + hw.x, z + hw.z, y + 6, 'Herbs were used for cooking and medicine. Honey from the straw beehives (skeps) was the main sweet food – sugar was very rare and expensive.', 14);
}
const DOVES = [];
function dovecote(x, z) {
  const y = H(x, z); cyl(3.4, 7, '#d8cfb8', x, y + 3.5, z); part(G.cone, TILE, x, y + 9, z, 4, 4, 4); cyl(.9, 1.4, '#d8cfb8', x, y + 11.6, z); part(G.cone, TILE, x, y + 12.8, z, 1.2, 1.2, 1.2);
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; box(.5, .5, .2, DARK, x + Math.cos(a) * 3.42, y + 5 + (k % 2) * 1, z + Math.sin(a) * 3.42, STATIC, -a + Math.PI / 2); }
  box(1.2, 2, .2, DARK, x, y + 1, z + 3.4); solid(x, z, 7, 7, 0, y, y + 11, '#d8cfb8');
  for (let i = 0; i < 9; i++) DOVES.push({ x, y: y + 9 + rr(-2, 5), z, r: rr(6, 14), sp: rr(.6, 1.1) * (i % 2 ? 1 : -1), a: rr(0, 6), m: miniBird() });
  place('Dovecote', x, z, y + 17, 'Pigeons! Lords kept hundreds of pigeons in a dovecote for eggs, meat and droppings to spread on the fields. Only the lord was allowed to have one.', 18);
}
function miniBird() { const g = new THREE.Group(); part(G.sph, '#9aa3ad', 0, 0, 0, .25, .2, .4, g); part(G.sph, '#7f8a96', 0, .12, -.35, .15, .15, .15, g); const w1 = part(G.box, '#8b95a1', .35, .05, 0, .6, .04, .3, g), w2 = part(G.box, '#8b95a1', -.35, .05, 0, .6, .04, .3, g); g.userData.w = [w1, w2]; scene.add(g); return g; }
function titheBarn(x, z, ry) {
  const y = H(x, z), g = grp(x, y, z, ry); box(36, 7, 12, STONE2, 0, 3.5, 0, g); roof('gable', 37, 14, 8, THATCH2, 0, 7, 0, g);
  for (const s of [-1, 1]) { box(6, 7, 5, STONE2, 0, 3.5, s * 8, g); roof('gable', 6.6, 6, 3, THATCH2, 0, 7, s * 8.5, g, Math.PI / 2); box(4, 6, .2, '#5a3c26', 0, 3, s * 10.55, g); }
  for (let k = -15; k <= 15; k += 5) if (Math.abs(k) > 4) { box(.4, 3, .2, DARK, k, 4, 6.05, g); box(1, 7, 1, STONE, k, 3.5, -6.3, g); }
  solid(x, z, 37, 14, ry, y, y + 12);
  place('Tithe Barn', x, z, y + 18, 'One tenth of every harvest (the tithe) belonged to the church. It was stored in this enormous barn.', 24);
}
function tavern(x, z, ry) {
  const y = H(x, z), g = grp(x, y, z, ry); box(14, 3.6, 9, DAUB, 0, 1.8, 0, g); box(14.8, 3.4, 9.8, DAUB2, 0, 5.3, 0, g);
  for (let k = -7; k <= 7; k += 1.75) { box(.25, 3.6, .1, TIMBER, k, 1.8, 4.55, g); box(.25, 3.4, .1, TIMBER, k * 1.05, 5.3, 4.95, g); }
  box(15, .3, 10, TIMBER, 0, 3.6, 0, g); roof('gable', 15.6, 11, 4.6, TILE, 0, 7, 0, g); box(1.2, 3, 1.2, '#9a5a40', -5, 11, 0, g);
  box(1.6, 2.6, .15, '#5a3c26', 0, 1.3, 4.6, g); for (const k of [-4.5, 4.5]) box(1.6, 1.2, .15, '#3a3030', k, 2, 4.6, g);
  // hanging sign + ale-stake
  box(2.6, .15, .15, TIMBER, 3.2, 4.4, 5.8, g); const sign = makeSign('The Pigeon\n& Crown', '#2a5a3a'); sign.position.set(4, 3.6, 5.8); g.add(sign);
  box(.15, .15, 3.4, TIMBER, -6, 5.5, 6, g); part(G.ico, '#4f7a34', -6, 5.4, 7.7, .8, .8, .8, g);
  for (let i = 0; i < 3; i++) { cyl(.5, 1, '#7a5230', -2 + i * 1.2, .5, 6, g); } box(3, .5, .7, WOOD, 2.5, .45, 6.4, g);
  solid(x, z, 15, 10, ry, y, y + 10);
  place('The Pigeon & Crown (alehouse)', x, z, y + 15, 'Villagers drank weak "small ale" every day. A bush tied to a pole – an ale-stake – told travellers that ale was for sale.', 20);
}
function makeSign(text, bg) { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 96; const k = cv.getContext('2d'); k.fillStyle = bg; k.fillRect(0, 0, 128, 96); k.strokeStyle = '#e3c06a'; k.lineWidth = 6; k.strokeRect(3, 3, 122, 90);
  k.fillStyle = '#f3e3b8'; k.font = 'bold 20px Georgia, serif'; k.textAlign = 'center'; text.split('\n').forEach((l, i) => k.fillText(l, 64, 40 + i * 24)); const t = new THREE.CanvasTexture(cv); 
  return new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.35), new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide })); }
function bakehouse(x, z, ry) {
  const y = H(x, z), g = grp(x, y, z, ry); box(8, 3.6, 6, STONE2, 0, 1.8, 0, g); roof('gable', 8.8, 7, 2.8, TILE, 0, 3.6, 0, g);
  part(G.sph, '#b39a7a', 0, .6, -3.6, 2.4, 2, 2, g); box(.9, 2.6, .9, STONE, 2.5, 5.6, 0, g); box(1.4, 2.2, .2, DARK, 0, 1.1, 3.05, g);
  const w = new V3(2.5, 0, 0).applyAxisAngle(new V3(0, 1, 0), ry); SMOKE.push([x + w.x, y + 7, z + w.z]); SMOKE.push([x + w.x, y + 7, z + w.z]);
  solid(x, z, 9, 8, ry, y, y + 6);
  place('Common Bakehouse', x, z, y + 11, 'Most cottages had no oven, so families brought their dough here to bake in the big shared oven – and paid the baker with a loaf.', 16);
}
const GLOWS = [];
function smithy(x, z, ry) {
  const y = H(x, z), g = grp(x, y, z, ry); box(10, .3, 8, '#6a5a48', 0, .15, 0, g);
  for (const [a, b] of [[-5, -4], [5, -4], [-5, 4], [5, 4]]) box(.4, 3.6, .4, TIMBER, a, 1.8, b, g);
  box(10, 3.6, .3, DAUB2, 0, 1.8, -4, g); box(.3, 3.6, 8, DAUB2, -5, 1.8, 0, g); roof('gable', 11, 9.4, 2.6, THATCH2, 0, 3.6, 0, g);
  box(2.6, 1.2, 2, STONE, 3, .6, -2.6, g); const fire = box(1.8, .2, 1.2, MB('#ff8a2a'), 3, 1.25, -2.6, g); GLOWS.push(fire); box(1, 2.6, 1, STONE, 3, 2.5, -3.2, g); box(.8, 2, .8, STONE, 3, 5, -3.2, g);
  box(.6, .7, .5, '#3a3a3a', 0, .45, 0, g); box(1.2, .3, .5, '#2a2a2a', 0, .95, 0, g); box(.5, .6, 2.6, '#7a5a3a', -3, .4, 2, g);
  const w = new V3(3, 0, -3.2).applyAxisAngle(new V3(0, 1, 0), ry); SMOKE.push([x + w.x, y + 6.2, z + w.z]); SMOKE.push([x + w.x, y + 6.2, z + w.z]);
  solid(x, z, 11, 9, ry, y, y + 6);
  place('Blacksmith\'s Forge', x, z, y + 11, 'The blacksmith heated iron in a fire until it glowed, then hammered it on the anvil into horseshoes, nails, tools and plough blades.', 16);
}
let MILLWHEEL = null, SAILS = null;
function waterMill(x, z, ry) {
  const y = H(x, z), g = grp(x, y, z, ry); box(10, 7, 8, STONE, 0, 3.5, 0, g); roof('gable', 11, 9.4, 4, TILE, 0, 7, 0, g); box(1.6, 2.6, .2, DARK, 0, 1.3, 4.05, g);
  box(.6, .6, 4, '#3a3a3a', 6, 3.4, 0, g, Math.PI / 2);
  const wg = new THREE.Group(); wg.position.set(6.8, 3.4, 0); g.add(wg); MILLWHEEL = wg;
  const wl = new THREE.Group(); wg.add(wl); // separate so it isn't merged
  for (const s of [-.9, .9]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(3.6, .18, 6, 24), M(WOOD)); ring.position.x = s; ring.rotation.y = Math.PI / 2; wl.add(ring); }
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, p = new THREE.Mesh(G.box, M('#6a4a2e')); p.scale.set(2, 1.1, .15); p.position.set(0, Math.sin(a) * 3.4, Math.cos(a) * 3.4); p.rotation.x = -a; wl.add(p); const sp = new THREE.Mesh(G.box, M('#5a3a24')); sp.scale.set(.15, 3.4, .15); sp.position.set(0, Math.sin(a) * 1.7, Math.cos(a) * 1.7); sp.rotation.x = -a; wl.add(sp); }
  g.updateWorldMatrix(true, false); scene.attach(wg); solid(x, z, 11, 9.4, ry, y, y + 10);
  place('Water Mill', x, z, y + 15, 'The flowing river turned the big wheel, which turned heavy millstones to grind grain into flour. The miller kept some flour as payment.', 22);
}
function windmill(x, z) {
  const y = H(x, z), g = grp(x, y, z, .4);
  for (const a of [0, Math.PI / 2]) { box(7, .5, .5, TIMBER, 0, .3, 0, g, a); }
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; box(.35, 4.4, .35, TIMBER, Math.cos(a) * 1.5, 2, Math.sin(a) * 1.5, g).rotation.set(Math.sin(a) * .5, 0, -Math.cos(a) * .5); }
  cyl(.5, 6, TIMBER, 0, 3, 0, g, 1);
  box(5, 7, 4.4, '#9a7a52', 0, 8.5, 0, g); roof('gable', 5.6, 5.2, 2, '#7a5a3a', 0, 12, 0, g, Math.PI / 2); for (let k = 0; k < 6; k++) box(1.6, .2, .6, TIMBER, 0, 1.2 + k * .9, -2.6 - k * .5, g);
  const sg = new THREE.Group(); sg.position.set(0, 10, 2.6); g.add(sg); SAILS = sg; const sl = new THREE.Group(); sg.add(sl);
  for (let k = 0; k < 4; k++) { const arm = new THREE.Group(); arm.rotation.z = k * Math.PI / 2; sl.add(arm); const sp = new THREE.Mesh(G.box, M(TIMBER)); sp.scale.set(.3, 9, .3); sp.position.y = 4.5; arm.add(sp);
    const sail = new THREE.Mesh(G.box, M('#e9dcc0')); sail.scale.set(1.8, 6.5, .08); sail.position.set(1.05, 5.4, 0); arm.add(sail); for (let j = 0; j < 6; j++) { const r = new THREE.Mesh(G.box, M(TIMBER)); r.scale.set(2, .08, .12); r.position.set(1.05, 2.4 + j * 1.2, .05); arm.add(r); } }
  g.updateWorldMatrix(true, false); scene.attach(sg); solid(x, z, 6, 6, 0, y, y + 14, '#9a7a52');
  place('Windmill', x, z, y + 22, 'Where there was no river, the wind turned the sails to grind grain. The whole wooden "post mill" could be turned to face the wind.', 22);
}
