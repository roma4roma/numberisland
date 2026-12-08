// ===== Pigeon Pigeon: Medieval Village (mock-up) =====
// x = east, z = south (north is -z). Metres.
const V3 = THREE.Vector3;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
const scene = new THREE.Scene();
const SKY = new THREE.Color('#d6e4ec');
{ const cv = document.createElement('canvas'); cv.width = 2; cv.height = 256; const k = cv.getContext('2d'), g = k.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#6fa3d6'); g.addColorStop(.55, '#a9cbea'); g.addColorStop(1, '#dfe9ee'); k.fillStyle = g; k.fillRect(0, 0, 2, 256); scene.background = new THREE.CanvasTexture(cv); }
scene.fog = new THREE.Fog(SKY, 220, 760);
const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 2000);
scene.add(new THREE.HemisphereLight('#dde8f2', '#5f6e44', 0.62));
const sun = new THREE.DirectionalLight('#fff1d6', 0.85); sun.position.set(-0.5, 1, 0.35); scene.add(sun);
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const rr = (a, b) => a + rnd() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

// ---------- materials & shapes ----------
const MC = {};
const M = c => MC[c] || (MC[c] = new THREE.MeshLambertMaterial({ color: c }));
const MB = c => MC['b' + c] || (MC['b' + c] = new THREE.MeshBasicMaterial({ color: c }));
const G = { box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(1, 1, 1, 14), cyl8: new THREE.CylinderGeometry(1, 1, 1, 8), sph: new THREE.SphereGeometry(1, 12, 9), cone: new THREE.ConeGeometry(1, 1, 14), cone4: new THREE.ConeGeometry(1, 1, 4), ico: new THREE.IcosahedronGeometry(1, 1) };
const STATIC = new THREE.Group(); scene.add(STATIC);   // merged into a few big meshes at the end (fast)
function part(geo, c, x, y, z, sx, sy, sz, g, ry, rx, rz) {
  const m = new THREE.Mesh(geo, typeof c === 'string' ? M(c) : c); m.position.set(x, y, z); m.scale.set(sx, sy, sz);
  if (ry) m.rotation.y = ry; if (rx) m.rotation.x = rx; if (rz) m.rotation.z = rz; (g || STATIC).add(m); return m;
}
const box = (w, h, d, c, x, y, z, g, ry) => part(G.box, c, x, y, z, w, h, d, g, ry);
const cyl = (r, h, c, x, y, z, g, seg8) => part(seg8 ? G.cyl8 : G.cyl, c, x, y, z, r, h, r, g);
function grp(x, y, z, ry, parent) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry || 0; (parent || STATIC).add(g); return g; }
function geoFrom(pos) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; }
// gable roof: ridge along x. W = length, D = depth, H = height
function gableGeo(W, D, H) {
  const a = W / 2, b = D / 2, p = [];
  const q = (A, B, C, Dd) => p.push(...A, ...B, ...C, ...A, ...C, ...Dd);
  q([-a, 0, b], [a, 0, b], [a, H, 0], [-a, H, 0]); q([a, 0, -b], [-a, 0, -b], [-a, H, 0], [a, H, 0]);
  p.push(-a, 0, -b, -a, 0, b, -a, H, 0, a, 0, b, a, 0, -b, a, H, 0);
  return geoFrom(p);
}
// hipped roof (thatched cottages): ridge along x
function hipGeo(W, D, H) {
  const a = W / 2, b = D / 2, r = Math.max(0.2, a - b * 0.8), p = [];
  const q = (A, B, C, Dd) => p.push(...A, ...B, ...C, ...A, ...C, ...Dd);
  q([-a, 0, b], [a, 0, b], [r, H, 0], [-r, H, 0]); q([a, 0, -b], [-a, 0, -b], [-r, H, 0], [r, H, 0]);
  p.push(-a, 0, -b, -a, 0, b, -r, H, 0, a, 0, b, a, 0, -b, r, H, 0);
  return geoFrom(p);
}
const roofCache = {};
function roof(kind, W, D, H, c, x, y, z, g, ry) { const k = kind + W + '_' + D + '_' + H; const geo = roofCache[k] || (roofCache[k] = kind === 'hip' ? hipGeo(W, D, H) : gableGeo(W, D, H)); return part(geo, c, x, y, z, 1, 1, 1, g, ry); }
// merge all static parts into one mesh per colour
function bake(root) {
  root.updateMatrixWorld(true); const buckets = new Map(), rm = [];
  root.traverse(o => { if (!o.isMesh) return; let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrixWorld);
    const k = o.material.uuid; if (!buckets.has(k)) buckets.set(k, { m: o.material, gs: [] }); buckets.get(k).gs.push(g); rm.push(o); });
  rm.forEach(o => o.parent.remove(o));
  for (const { m, gs } of buckets.values()) { let n = 0; gs.forEach(g => n += g.attributes.position.count);
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0;
    for (const g of gs) { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; g.dispose(); }
    const G2 = new THREE.BufferGeometry(); G2.setAttribute('position', new THREE.BufferAttribute(P, 3)); G2.setAttribute('normal', new THREE.BufferAttribute(N, 3)); scene.add(new THREE.Mesh(G2, m)); }
}

// ---------- the land ----------
const WORLD = 460;                         // world is -460..460
const CAS = { x: -185, z: -175 };           // castle
const VIL = { x: 30, z: 40 };               // village green
const MILLHILL = { x: 300, z: -95 };
const RIVER = [[175, -480], [160, -300], [138, -150], [128, -20], [134, 90], [152, 200], [180, 330], [196, 480]];
const RIVER_W = 11;                        // half width
const PONDS = [ // x, z, rx, rz, rect?
  [52, 64, 9, 6, 0, 'Village Pond'], [-128, 30, 9, 5, 1, ''], [-128, 46, 9, 5, 1, ''], [-128, 62, 9, 5, 1, '']];
function segDist(px, pz, ax, az, bx, bz) { const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz; let t = L ? ((px - ax) * dx + (pz - az) * dz) / L : 0; t = clamp(t, 0, 1); return Math.hypot(px - ax - dx * t, pz - az - dz * t); }
function polyDist(P, x, z) { let d = 1e9; for (let i = 0; i < P.length - 1; i++) d = Math.min(d, segDist(x, z, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1])); return d; }
const riverD = (x, z) => polyDist(RIVER, x, z);
function riverX(z) { for (let i = 0; i < RIVER.length - 1; i++) { const [ax, az] = RIVER[i], [bx, bz] = RIVER[i + 1]; if (z >= az && z <= bz) return lerp(ax, bx, (z - az) / (bz - az)); } return RIVER[0][0]; }
function baseH(x, z) {
  let n = 2.4 * Math.sin(x * .011 + 1.3) * Math.cos(z * .009 - .4) + 1.5 * Math.sin(x * .023 - z * .017) + .8 * Math.sin(z * .031 + x * .007) + .4 * Math.sin(x * .06 + z * .05);
  const dv = Math.hypot(x - VIL.x, z - VIL.z), flat = lerp(.25, 1, smooth((dv - 120) / 120));
  let h = 5.6 + n * flat;
  const dm = Math.hypot(x - MILLHILL.x, z - MILLHILL.z); h += 13 * Math.exp(-dm * dm / (2 * 38 * 38));
  // hills rise toward the far north (behind the castle)
  h += 18 * smooth((-z - 330) / 130);
  return h;
}
const CAS_TOP = 15;
function H(x, z) {
  let h = baseH(x, z);
  const dc = Math.hypot(x - CAS.x, z - CAS.z);
  if (dc < 120) { // castle mound with a water-filled moat around it
    let c;
    if (dc < 47) c = CAS_TOP; else if (dc < 50) c = lerp(CAS_TOP, 8.5, (dc - 47) / 3); else if (dc < 58) c = 8.5;
    else if (dc < 61) c = lerp(8.5, 12.5, (dc - 58) / 3); else c = lerp(12.5, h, smooth((dc - 61) / 58));
    h = c;
  }
  const rd = riverD(x, z); if (rd < 24) h = lerp(-1.6, h, smooth((rd - RIVER_W + 3) / 13));
  for (const [px, pz, rx, rz, rect] of PONDS) { const e = rect ? Math.max(Math.abs(x - px) / rx, Math.abs(z - pz) / rz) : Math.hypot((x - px) / rx, (z - pz) / rz); if (e < 1.6) { const wl = baseH(px, pz) - .5; h = Math.min(h, lerp(wl - 1, h, smooth((e - .85) / .7))); } }
  return h;
}
const RIVER_Y = .15, MOAT_Y = 10.2;
const LISTS = { x: -300, z: -20, w: 96, d: 34 };       // tournament field
const FIELDS = [ // x0, z0, x1, z1, crop palette, strips run along z?, name
  [-255, 150, -45, 340, ['#d8b75a', '#cfae4e', '#e0c46a', '#c9a443'], 1, 'West Field · wheat'],
  [-25, 150, 112, 340, ['#a9b85a', '#b9c26a', '#8fae4f', '#c8c27a'], 0, 'South Field · barley, oats & peas'],
  [205, -360, 400, -200, ['#8a6a48', '#93734f', '#7f6243', '#8a7a52'], 1, 'North Field · fallow (resting)']];
const PASTURE = [200, 40, 420, 280];
const FOREST_X = -270;
function inRect(r, x, z) { return x > r[0] && x < r[2] && z > r[1] && z < r[3]; }
function groundCol(x, z, h) {
  const v = (Math.sin(x * .37 + z * .11) * Math.sin(z * .29 - x * .07)) * .035;
  const C = (hex) => { const c = new THREE.Color(hex); return [c.r + v, c.g + v, c.b + v]; };
  const rd = riverD(x, z); if (rd < RIVER_W + 4) return C('#8d7f5c');
  for (const [px, pz, rx, rz, rect] of PONDS) { const e = rect ? Math.max(Math.abs(x - px) / rx, Math.abs(z - pz) / rz) : Math.hypot((x - px) / rx, (z - pz) / rz); if (e < 1.25) return C('#7a7350'); }
  if (Math.abs(x - LISTS.x) < LISTS.w / 2 && Math.abs(z - LISTS.z) < LISTS.d / 2) return C('#d6c28c');
  for (const f of FIELDS) if (inRect(f, x, z)) {
    const along = f[5] ? x - f[0] : z - f[1], strip = Math.floor(along / 9), mid = f[5] ? (z < (f[1] + f[3]) / 2) : (x < (f[0] + f[2]) / 2);
    if (along % 9 < 1) return C('#7d9a52');            // grass balks between strips
    return C(f[4][(strip * 7 + (mid ? 3 : 0)) % f[4].length]);
  }
  if (inRect(PASTURE, x, z)) return C('#88ad5c');
  if (x < FOREST_X) return C('#5f7e3c');
  const dv = Math.hypot(x - VIL.x, z - VIL.z); if (dv < 34) return C('#7db556');
  const dc = Math.hypot(x - CAS.x, z - CAS.z); if (dc > 49 && dc < 59) return C('#6f8a48');
  if (h > 22) return C('#8a9a62');
  return C('#74a04b');
}
function buildTerrain() {
  const N = 400, step = WORLD * 2 / N, pos = [], col = [], idx = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = -WORLD + i * step, z = -WORLD + j * step, h = H(x, z); pos.push(x, h, z); col.push(...groundCol(x, z, h)); }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  scene.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })));
  // far ground so the edge of the world isn't a cliff
  const far = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), M('#7d9f55')); far.rotation.x = -Math.PI / 2; far.position.y = 1.5; scene.add(far);
  // water: river ribbon, moat ring, ponds
  const WM = new THREE.MeshLambertMaterial({ color: '#5f9fbf', transparent: true, opacity: .92 });
  const rp = []; const pts = []; for (let i = 0; i < RIVER.length - 1; i++) for (let k = 0; k < 20; k++) { const t = k / 20; pts.push([lerp(RIVER[i][0], RIVER[i + 1][0], t), lerp(RIVER[i][1], RIVER[i + 1][1], t)]); } pts.push(RIVER[RIVER.length - 1]);
  for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / L * (RIVER_W + 1.5), nz = (bx - ax) / L * (RIVER_W + 1.5);
    rp.push(ax - nx, RIVER_Y, az - nz, ax + nx, RIVER_Y, az + nz, bx + nx, RIVER_Y, bz + nz, ax - nx, RIVER_Y, az - nz, bx + nx, RIVER_Y, bz + nz, bx - nx, RIVER_Y, bz - nz); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); rg.computeVertexNormals();
  const river = new THREE.Mesh(rg, WM); river.material.side = THREE.DoubleSide; scene.add(river);
  const moat = new THREE.Mesh(new THREE.RingGeometry(48.5, 59.5, 72), WM); moat.rotation.x = -Math.PI / 2; moat.position.set(CAS.x, MOAT_Y, CAS.z); scene.add(moat);
  for (const [px, pz, rx, rz, rect] of PONDS) { const wl = baseH(px, pz) - .5; const m = new THREE.Mesh(rect ? new THREE.PlaneGeometry(rx * 2, rz * 2) : new THREE.CircleGeometry(1, 28), WM); m.rotation.x = -Math.PI / 2; if (!rect) m.scale.set(rx, rz, 1); m.position.set(px, wl, pz); scene.add(m); WATERS.push({ x: px, z: pz, rx, rz, rect, y: wl }); }
}
const WATERS = [];
function waterY(x, z) {
  if (riverD(x, z) < RIVER_W) return RIVER_Y;
  const dc = Math.hypot(x - CAS.x, z - CAS.z); if (dc > 49 && dc < 59) return MOAT_Y;
  for (const w of WATERS) { const e = w.rect ? Math.max(Math.abs(x - w.x) / w.rx, Math.abs(z - w.z) / w.rz) : Math.hypot((x - w.x) / w.rx, (z - w.z) / w.rz); if (e < 1) return w.y; }
  return -99;
}
