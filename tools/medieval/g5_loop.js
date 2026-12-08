// ---------- HUD, facts, map ----------
const $ = id => document.getElementById(id);
const seen = new Set(); let factQ = [], factT = 0, mode = null, timeLeft = 120, foodGot = 0, playing = false;
function showFact(p) { factQ.push(p); if (factQ.length > 2) factQ.shift(); }
function factTick(dt) {
  if (factT > 0) { factT -= dt; if (factT <= 0) $('fact').classList.remove('show'); return; }
  const p = factQ.shift(); if (!p) return; $('factT').textContent = p.n; $('factB').textContent = p.fact; $('fact').classList.add('show'); factT = 8;
}
// map: pre-drawn land, then roads, buildings, labels
const MAPN = 460, mapBase = document.createElement('canvas'); mapBase.width = mapBase.height = MAPN;
(function drawBase() { const k = mapBase.getContext('2d'), img = k.createImageData(MAPN, MAPN), sc = WORLD * 2 / MAPN;
  for (let j = 0; j < MAPN; j++) for (let i = 0; i < MAPN; i++) { const x = -WORLD + (i + .5) * sc, z = -WORLD + (j + .5) * sc, h = H(x, z); let c = groundCol(x, z, h); if (waterY(x, z) > h) c = [.37, .62, .75]; const o = (j * MAPN + i) * 4; img.data[o] = c[0] * 255; img.data[o + 1] = c[1] * 255; img.data[o + 2] = c[2] * 255; img.data[o + 3] = 255; }
  k.putImageData(img, 0, 0); const P = (x, z) => [(x + WORLD) / sc, (z + WORLD) / sc];
  k.fillStyle = 'rgba(40,70,30,.55)'; for (const [x, z, s] of TREES) { const [a, b] = P(x, z); k.fillRect(a - .7, b - .7, 1.6, 1.6); }
  k.strokeStyle = '#8a6a40'; k.lineCap = 'round'; for (const r of ROADPTS) { k.lineWidth = r.w / sc + .6; k.beginPath(); r.pts.forEach(([x, z], i) => { const [a, b] = P(x, z); i ? k.lineTo(a, b) : k.moveTo(a, b); }); k.stroke(); }
  for (const f of FOOT) { const [a, b] = P(f.x, f.z); k.save(); k.translate(a, b); k.rotate(-f.ry); k.fillStyle = f.c; k.strokeStyle = 'rgba(40,30,20,.6)'; k.lineWidth = .6; k.fillRect(-f.w / sc / 2, -f.d / sc / 2, f.w / sc, f.d / sc); k.strokeRect(-f.w / sc / 2, -f.d / sc / 2, f.w / sc, f.d / sc); k.restore(); }
  const [cx, cz] = P(CAS.x, CAS.z); k.strokeStyle = '#8a8478'; k.lineWidth = 2.6; k.beginPath(); k.arc(cx, cz, 40 / sc, 0, 7); k.stroke(); k.fillStyle = '#9a9488'; const kp = PLACES.find(p => p.n === 'Castle Keep'); const [kx, kz] = P(kp.x, kp.z); k.fillRect(kx - 5, kz - 5, 10, 10);
})();
function drawMap(cv, big) {
  const k = cv.getContext('2d'), W = cv.width, Hh = cv.height; k.clearRect(0, 0, W, Hh);
  if (big) { k.drawImage(mapBase, 0, 0, W, Hh); const s = W / (WORLD * 2), P = (x, z) => [(x + WORLD) * s, (z + WORLD) * s];
    k.font = '600 12px Georgia, serif'; k.textAlign = 'center'; k.textBaseline = 'middle';
    for (const p of PLACES) { if (/Cottage|Croft|Herb|Stables|Chapel|Curtain|Moat|Great Hall|Gatehouse/.test(p.n)) continue; const [a, b] = P(p.x, p.z), w = k.measureText(p.n).width + 10; k.fillStyle = seen.has(p.n) ? 'rgba(250,240,214,.95)' : 'rgba(250,240,214,.7)'; k.fillRect(a - w / 2, b - 9, w, 18); k.fillStyle = '#3a2412'; k.fillText((seen.has(p.n) ? '✓ ' : '') + p.n, a, b); }
    const [a, b] = P(B.x, B.z); arrow(k, a, b, 9);
  } else { const R = 110, s = W / (R * 2), sc = MAPN / (WORLD * 2); k.save(); k.beginPath(); k.arc(W / 2, Hh / 2, W / 2 - 2, 0, 7); k.clip(); k.fillStyle = '#7d9f55'; k.fillRect(0, 0, W, Hh);
    k.translate(W / 2, Hh / 2); k.rotate(B.yaw + Math.PI); k.drawImage(mapBase, (B.x + WORLD) * sc - R * sc, (B.z + WORLD) * sc - R * sc, R * 2 * sc, R * 2 * sc, -W / 2, -Hh / 2, W, Hh);
    for (const f of FOOD) if (!f.got) { const dx = (f.x - B.x) * s, dz = (f.z - B.z) * s; if (Math.abs(dx) < W / 2 && Math.abs(dz) < Hh / 2) { k.fillStyle = '#ffd23c'; k.strokeStyle = '#7a5a10'; k.beginPath(); k.arc(dx, dz, 3.2, 0, 7); k.fill(); k.stroke(); } }
    k.restore(); arrow(k, W / 2, Hh / 2, 8, 0); k.strokeStyle = '#5a3a1a'; k.lineWidth = 4; k.beginPath(); k.arc(W / 2, Hh / 2, W / 2 - 2, 0, 7); k.stroke();
    k.fillStyle = '#5a3a1a'; k.font = '700 13px Georgia, serif'; k.textAlign = 'center'; const na = B.yaw + Math.PI; k.fillText('N', W / 2 + Math.sin(na) * (W / 2 - 12), Hh / 2 - Math.cos(na) * (Hh / 2 - 12) + 4); }
}
function arrow(k, x, y, s, rot) { k.save(); k.translate(x, y); k.rotate(rot === undefined ? Math.PI - B.yaw : rot); k.fillStyle = '#e8463c'; k.strokeStyle = '#fff'; k.lineWidth = 2; k.beginPath(); k.moveTo(0, -s); k.lineTo(s * .7, s * .8); k.lineTo(0, s * .4); k.lineTo(-s * .7, s * .8); k.closePath(); k.fill(); k.stroke(); k.restore(); }
function toggleMap() { const m = $('bigmap'); m.classList.toggle('show'); if (m.classList.contains('show')) drawMap($('bigmapC'), true); }
$('mini').onclick = toggleMap; $('bigmap').onclick = toggleMap;
const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function hud() {
  $('found').textContent = `📜 ${seen.size}/${PLACES.length} places`;
  $('food').textContent = mode === 'hunt' ? `🍞 ${foodGot} food` : `🍞 ${foodGot}`;
  $('clock').style.display = mode === 'hunt' ? '' : 'none'; $('clock').textContent = '⏱ ' + fmt(Math.max(0, timeLeft)); $('clock').classList.toggle('low', timeLeft < 20);
}
function start(m) { mode = m; playing = true; timeLeft = 120; foodGot = 0; FOOD.forEach(f => { f.got = false; f.g.visible = true; }); $('title').classList.remove('show'); $('end').classList.remove('show'); perchStart(); updateCam(0, true); hud(); }
$('goFree').onclick = () => start('free'); $('goHunt').onclick = () => start('hunt'); $('again').onclick = () => { $('end').classList.remove('show'); $('title').classList.add('show'); playing = false; };
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); }

// ---------- main loop ----------
let last = performance.now(), T = 0, frame = 0;
updateCam(0, true);
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; T += dt; frame++;
  if (playing) { updateBird(dt, T);
    if (mode === 'hunt') { timeLeft -= dt; if (timeLeft <= 0) { playing = false; $('endB').textContent = `You collected ${foodGot} food and discovered ${seen.size} of ${PLACES.length} places.`; $('end').classList.add('show'); } }
    for (const f of FOOD) if (!f.got && Math.hypot(f.x - B.x, f.z - B.z) < 2.2 && Math.abs(f.y - B.y) < 2.2) { f.got = true; f.g.visible = false; foodGot++; if (mode === 'hunt') timeLeft += 5; toast((FOODT.find(q => q[0] === f.k)[1]) + '!' + (mode === 'hunt' ? '  +5 s' : '')); }
    // fly THROUGH a place's sign to read about it
    for (const p of PLACES) { if (seen.has(p.n)) continue; const hw = Math.max(1.6, p.minH * p.s.userData.ar / 2 + .6), hh = p.minH / 2 + .9;
      if (Math.abs(F.y - p.y) < hh && Math.hypot(p.x - F.x, p.z - F.z) < hw) { seen.add(p.n); markFound(p); showFact(p); toast('📜 ' + p.n); } }
  } else { bird.position.set(F.x, F.y, F.z); bird.rotation.set(0, F.yaw, 0); wingR.rotation.z = -1.2; wingL.rotation.z = 1.2; }
  updateCam(dt, false); factTick(dt); if (frame % 6 === 0) hud();
  for (const f of LIVE) f(T, dt);
  for (const f of FLAGS) { const a = f.m.geometry.attributes.position, b = f.base; for (let i = 0; i < a.count; i++) { const x = b[i * 3] + 1.6; a.array[i * 3 + 2] = b[i * 3 + 2] + Math.sin(T * 5 + x * 1.6 + f.ph) * .22 * x / 3.2; } a.needsUpdate = true; f.m.geometry.computeVertexNormals(); }
  if (MILLWHEEL) MILLWHEEL.children[0].rotation.x -= dt * 1.1; if (SAILS) SAILS.children[0].rotation.z += dt * .7;
  for (const d of DOVES) { d.a += d.sp * dt; d.m.position.set(d.x + Math.cos(d.a) * d.r, d.y + Math.sin(d.a * 2) * 1.5, d.z + Math.sin(d.a) * d.r); d.m.rotation.y = -d.a + (d.sp > 0 ? Math.PI : 0); const w = Math.sin(T * 14 + d.r) * .7; d.m.userData.w[0].rotation.z = w; d.m.userData.w[1].rotation.z = -w; }
  for (const { k, s } of KNIGHTS) { const p = ((T * .14 + (s > 0 ? 0 : 1)) % 2), u = p < 1 ? p : 2 - p, dir = p < 1 ? 1 : -1, x = LISTS.x - LISTS.w / 2 + 8 + u * (LISTS.w - 16);
    const xx = s > 0 ? x : 2 * LISTS.x - x; k.g.position.set(xx, k.y || 0, LISTS.z + s * 2.4); k.g.rotation.y = (s > 0 ? dir : -dir) > 0 ? Math.PI / 2 : -Math.PI / 2; k.legs.forEach((l, j) => l.rotation.x = Math.sin(T * 14 + j * 1.7) * .7); }
  for (const g of GLOWS) g.material.color.setHSL(.07, 1, .5 + Math.sin(T * 9) * .08);
  smokeTick(T);
  for (const f of FOOD) if (!f.got) { f.g.rotation.y = T * 1.6 + f.ph; f.g.position.y = f.y + Math.sin(T * 2.5 + f.ph) * .25; }
  const cp = camera.position; for (const p of PLACES) { const d = cp.distanceTo(p.s.position), show = d < (p.big ? 520 : 150) && d > 1.2; p.s.visible = show; if (show) { const k = clamp(d * (p.big ? .052 : .042), p.minH, p.big ? 22 : 9); p.s.scale.set(k * p.s.userData.ar, k, 1); p.s.material.opacity = Math.min(clamp((p.big ? 520 : 150) - d, 0, 40) / 40, clamp((d - 1.2) / 7, .15, 1)); } }
  if (frame % 3 === 0) drawMap($('mini'), false);
  renderer.render(scene, camera); requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
window.__mv = { B: F, PLACES, FOOD, COL, start, KEYS };
