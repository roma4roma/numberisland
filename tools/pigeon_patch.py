"""Adds the Math Island questions to Banpo Pigeon (build.sh then swaps in Our City with tools/our-city/make_pigeon_city.py) from source/banpo-pigeon-original.html.
Usage: python3 tools/pigeon_patch.py source/banpo-pigeon-original.html pigeon.html
Adds: a pause switch in the game loop, a math question on every snack (right = 5–60 s more, wrong/slow = it flies away,
15 s each), a 2-minute flight clock, and the link to Math Island (ticket in, result out via localStorage)."""
import sys
src, out = sys.argv[1], sys.argv[2]
s=open(src).read()
def rep(a,b):
    global s
    assert s.count(a)==1, (s.count(a), a[:80])
    s=s.replace(a,b)
# pause switch + snack hook inside the game's own code
rep("if(Si&&!Fs)__(t,e);else{","if(window.__paused);else if(Si&&!Fs)__(t,e);else{")
# no 3D drawing while the sled run is on screen (saves the laptop's graphics)
rep("ia.render($t,ue)","window.__noRender||ia.render($t,ue)")
# fewer, more spread-out snacks: skip any snack within 80 m of one already placed (the game used 6 m)
rep("p.some(R=>Math.hypot(R.x-y[0],R.z-y[1])<6)","p.some(R=>Math.hypot(R.x-y[0],R.z-y[1])<80)")
old='if(M<2.2&&Math.abs(b.y-F.y)<2.2){b.got=!0,Fl++;for(let x of oa[b.t])x.setMatrixAt(b.idx,c_);xf(),'
rep(old,'if(M<2.2&&Math.abs(b.y-F.y)<2.2&&window.__snackQ){b.got=!0;window.__snackQ(b,function(ok){for(let x of oa[b.t])x.setMatrixAt(b.idx,c_);if(ok){Fl++;xf();xn(["Ramyeon!","Coffee!","Bread!"][b.t]+" Yum!")}else xn("The snack flew away! Find food somewhere else.")});continue}'+old)
rep("fly over the real streets of Banpo, Nonhyeon and Gangnam. Collect 🍜 ☕ 🥐 outside real shops.</p>\n", "fly over the real streets of Banpo, Nonhyeon and Gangnam. Collect 🍜 ☕ 🥐 outside real shops.</p>\n    <p class=\"intro mathnote\">🧮 Every snack asks a math question. Right answer = <b>extra flying time</b> (a surprise: 5 seconds to 1 minute)! Wrong answer, and the snack flies away.<br>🪙 Every snack you get right = <b>10 coins</b> on Math Island.</p>\n")
rep("explore the real streets of Banpo, Nonhyeon and Gangnam on foot. Collect 🍜 ☕ 🥐 outside real shops.</p>",
    "explore the real streets of Banpo, Nonhyeon and Gangnam on foot. Collect 🍜 ☕ 🥐 outside real shops.</p>\n    <p class=\"intro mathnote\">🧮 Every snack asks a math question. Right answer = <b>extra time</b> (a surprise: 5 seconds to 1 minute)! Wrong answer, and the snack runs away.<br>🪙 Every snack you get right = <b>10 coins</b> on Math Island.</p>")
css = """
  /* ---- Math Island additions ---- */
  .mathnote { background: #FFF5C2; border-radius: 12px; padding: 8px 10px; }
  #miClock { position: fixed; top: 12px; left: 50%; transform: translateX(-50%); z-index: 40; background: #fff; color: #1E2A33; border: 3px solid #1E2A33; border-radius: 999px; padding: 4px 16px; font: 800 22px system-ui, sans-serif; box-shadow: 0 3px 0 #1E2A33; display: none; }
  body.playing #miClock { display: block; }
  #miClock.low { background: #FFE3E3; color: #B3261E; animation: miPulse .6s ease-in-out infinite alternate; }
  @keyframes miPulse { to { transform: translateX(-50%) scale(1.08); } }
  #miClock.plus::after { content: ' ' attr(data-plus); color: #1E8A4C; }
  #miBack { position: fixed; top: 60px; left: 50%; transform: translateX(-50%); z-index: 40; border: 0; border-radius: 999px; padding: 6px 14px; font: 700 14px system-ui, sans-serif; background: rgba(255,255,255,.92); color: #1E2A33; border: 3px solid #1E2A33; }
  #miBack:not(.end) { top: 12px; left: 12px; transform: none; }
  #miBack.end { background: #E8463C; color: #fff; box-shadow: 0 2px 8px rgba(0,0,0,.2); cursor: pointer; }
  #miQ, #miEnd, #miGate { position: fixed; inset: 0; z-index: 80; display: none; align-items: center; justify-content: center; background: rgba(20,30,40,.55); touch-action: manipulation; }
  #miQ.show, #miEnd.show, #miGate.show { display: flex; }
  .miCard { background: #FFFBEF; border: 4px solid #1E2A33; border-radius: 22px; padding: 16px 18px; width: min(380px, 92vw); text-align: center; box-shadow: 0 8px 0 #1E2A33; font-family: system-ui, sans-serif; color: #1E2A33; }
  .miCard h2 { margin: 2px 0 8px; font-size: 20px; }
  .miQtext { font-size: 38px; font-weight: 900; margin: 4px 0 8px; }
  .miAns { min-height: 52px; border: 3px solid #7C5CFF; border-radius: 14px; background: #fff; font-size: 34px; font-weight: 800; display: flex; align-items: center; justify-content: center; margin-bottom: 8px; }
  .miBar { height: 12px; border: 2px solid #1E2A33; border-radius: 99px; overflow: hidden; background: #fff; margin-bottom: 10px; }
  .miBar i { display: block; height: 100%; width: 100%; background: #3FBF6A; }
  .miBar i.low { background: #E8463C; }
  .miPad { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .miPad button, .miBtn { font: 800 26px system-ui, sans-serif; padding: 10px 0; border: 3px solid #1E2A33; border-radius: 14px; background: #fff; box-shadow: 0 3px 0 #1E2A33; cursor: pointer; color: #1E2A33; }
  .miPad .ok { background: #23A866; color: #fff; }
  .miPad .del { background: #F5E6C8; }
  .miFb { min-height: 26px; font-weight: 800; font-size: 18px; margin-top: 8px; }
  .miFb.good { color: #1E8A4C; } .miFb.bad { color: #B3261E; }
  .miBtn { font-size: 18px; padding: 12px 20px; background: #23A866; color: #fff; margin-top: 12px; }
  .miLines { text-align: left; margin: 8px auto; display: grid; gap: 4px; font-size: 17px; }
  .miQtext.word { font-size: 19px; font-weight: 700; line-height: 1.35; text-align: left; background: #fff; border: 2px solid #E3D9B8; border-radius: 12px; padding: 10px 12px; }
  .miBar.hide { visibility: hidden; height: 0; margin: 0; border: 0; }
  #miW { position: fixed; inset: 0; z-index: 81; display: none; align-items: center; justify-content: center; background: rgba(20,30,40,.55); }
  #miW.show { display: flex; }
  #miW .miBtn.no { background: #fff; color: #1E2A33; margin-left: 8px; }
  .miStars { font-size: 30px; letter-spacing: 4px; margin: 4px 0; }
  #miW .miBtn.sled { background: #2F6FDF; margin-right: 8px; }
  #miSled { position: fixed; inset: 0; z-index: 82; display: none; background: #dfe9f0; touch-action: none; user-select: none; }
  #miSled.show { display: block; }
  #miSledCv { position: absolute; inset: 0; width: 100%; height: 100%; }
  #miSledQ { position: absolute; top: 14px; left: 50%; transform: translateX(-50%); background: #fff; border: 3px solid #1E2A33; border-radius: 18px; padding: 6px 22px; font: 900 clamp(24px, 5vw, 44px)/1.2 system-ui, sans-serif; color: #1E2A33; white-space: nowrap; box-shadow: 0 6px 0 rgba(30,42,51,.25); }
  #miSledInfo { position: absolute; left: 12px; bottom: 112px; background: rgba(255,255,255,.9); border-radius: 12px; padding: 6px 12px; font: 800 15px system-ui, sans-serif; color: #1E2A33; }
  #miSledL, #miSledR { position: absolute; bottom: 18px; width: 84px; height: 84px; border-radius: 50%; border: 3px solid #1E2A33; background: rgba(255,255,255,.92); font-size: 34px; color: #1E2A33; cursor: pointer; }
  #miSledL { left: 18px; } #miSledR { right: 18px; }
</style>"""
rep("</style>", css)
html = """
<div id="miClock">⏱ 2:00</div>
<button id="miBack" type="button">🛑 End game</button>
<div id="miQ" role="dialog" aria-label="Math question"><div class="miCard">
  <h2 id="miQhead">🍜 Snack question!</h2>
  <div class="miBar"><i id="miQbar"></i></div>
  <div class="miQtext" id="miQtext"></div>
  <div class="miAns" id="miAns"></div>
  <div class="miPad">${PAD}</div>
  <div class="miFb" id="miFb"></div>
</div></div>
<div id="miEnd"><div class="miCard"><h2 id="miEndHead">🐦 Time to land!</h2><div class="miLines" id="miEndLines"></div><button class="miBtn" id="miHome" type="button">🏝️ Back to Math Island</button></div></div>
<div id="miW"><div class="miCard"><h2 id="miWhead"></h2><p id="miWtext" style="font-size:17px;margin:6px 0 4px"></p><div class="miStars" id="miWstars"></div><div><button class="miBtn sled" id="miWsled" type="button" style="display:none">🛷 Sled Run!</button><button class="miBtn" id="miWgo" type="button">Let's go! 🚀</button><button class="miBtn no" id="miWno" type="button">Not now</button></div></div></div>
<div id="miSled"><canvas id="miSledCv"></canvas><div id="miSledQ"></div><div id="miSledInfo"></div><button id="miSledL" type="button" aria-label="Steer left">◀</button><button id="miSledR" type="button" aria-label="Steer right">▶</button></div>
<div id="miGate"><div class="miCard"><h2>🐦 Pigeon Pigeon</h2><p>Open Pigeon Pigeon from the Math Island main screen to play.</p><button class="miBtn" id="miGateBtn" type="button">🏝️ Go to Math Island</button></div></div>
"""
pad = ''.join(f'<button type="button" data-k="{k}">{k}</button>' for k in [7,8,9,4,5,6,1,2,3]) + '<button type="button" class="del" data-k="del">⌫</button><button type="button" data-k="0">0</button><button type="button" class="ok" data-k="ok">✓</button>'
html = html.replace('${PAD}', pad)
js = r"""
<script>
/* Math Island link: Math Island writes a "ticket" (student, questions at their level) before opening this page,
   and reads the "result" when they come back. Snacks ask a question: right = 5–60 s more, wrong or too slow = it flies away. */
(function () {
  const START_SECS = 120, BONUS_MIN = 5, BONUS_MAX = 60, Q_SECS = 15; // each right answer adds a random 5–60 seconds
  const $ = id => document.getElementById(id);
  let ticket = null;
  try { ticket = JSON.parse(localStorage.getItem('numberIsland.pigeonTicket') || 'null'); } catch (e) {}
  const home = () => { location.href = './?from=pigeon'; };
  if (!ticket || !ticket.qs || !ticket.qs.length || Date.now() - (ticket.at || 0) > 15 * 60000) {
    $('miGate').classList.add('show'); $('miGateBtn').addEventListener('click', home); window.__paused = true; return;
  }
  try { localStorage.removeItem('numberIsland.pigeonTicket'); } catch (e) {}
  const B = Array.isArray(ticket.bonus) && ticket.bonus.length === 2 ? ticket.bonus.map(Number) : [BONUS_MIN, BONUS_MAX];
  const BLO = Math.max(0, B[0]), BHI = Math.max(BLO, B[1]);
  const dur = n => n >= 60 ? (n % 60 ? `${Math.floor(n / 60)} min ${n % 60} s` : n === 60 ? '1 minute' : `${n / 60} minutes`) : n + (n === 1 ? ' second' : ' seconds');
  document.querySelectorAll('.mathnote').forEach(el => { el.innerHTML = el.innerHTML.replace(/\(a surprise: 5 seconds to 1 minute\)/, BLO === BHI ? `(${dur(BLO)})` : `(a surprise: ${dur(BLO)} to ${dur(BHI)})`); });
  let left = Number(ticket.startSecs) > 0 ? Number(ticket.startSecs) : START_SECS, last = performance.now(), qi = 0, over = false, current = null;
  const log = [], wpLog = []; let wpCoins = 0;
  const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  function saveResult() {
    const r = { pid: ticket.pid, at: Date.now(), snacks: log.filter(x => x.ok).length, right: log.filter(x => x.ok).length, wrong: log.filter(x => !x.ok && !x.slow).length, slow: log.filter(x => x.slow).length, log, wp: wpLog, wpCoins };
    try { localStorage.setItem('numberIsland.pigeonResult', JSON.stringify(r)); } catch (e) {}
    return r;
  }
  function clock(now) {
    if (!over && document.body.classList.contains('playing') && !window.__paused) {
      left -= Math.min(.25, (now - last) / 1000);
      if (left <= 0) { left = 0; finish("⏰ Time's up! Time to land."); }
    }
    last = now;
    const s = Math.ceil(left); $('miClock').textContent = `⏱ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    $('miClock').classList.toggle('low', s <= 20 && !over);
    const playing = document.body.classList.contains('playing'), bt = playing ? '🛑 End game' : '🏝️ Back to Math Island';
    if ($('miBack').textContent !== bt) { $('miBack').textContent = bt; $('miBack').classList.toggle('end', playing); }
    requestAnimationFrame(clock);
  }
  requestAnimationFrame(clock);
  function finish(head) {
    if (over) return; over = true; window.__paused = true;
    if (current) { clearInterval(current.timer); $('miQ').classList.remove('show'); }
    const r = saveResult();
    $('miEndHead').textContent = head;
    $('miEndLines').innerHTML = `<div>🍜 Snacks eaten: <b>${r.snacks}</b></div><div>✅ Right answers: <b>${r.right}</b> of ${log.length}</div>` + (wpLog.length ? `<div>⭐ Word problems: <b>${wpLog.filter(x => x.ok).length}</b> of ${wpLog.length} right</div>` : '') + `<div>🪙 Coins you earned: <b>${fmt(r.right * 10 + wpCoins)}</b></div>`;
    $('miEnd').classList.add('show');
  }
  $('miHome').addEventListener('click', home);
  $('miBack').addEventListener('click', () => {
    if (over) return;
    if (document.body.classList.contains('playing')) finish('🛑 Game over! Time to land.'); else { saveResult(); home(); }
  });
  /* the game calls this when the pigeon reaches a snack */
  window.__snackQ = function (snack, done) {
    if (over) return done(false);
    const q = ticket.qs[qi++ % ticket.qs.length];
    window.__paused = true;
    current = { q, done, val: '', t0: performance.now(), timer: 0 };
    $('miQhead').textContent = ['🍜 Ramyeon question!', '☕ Coffee question!', '🥐 Bread question!'][snack.t] || '🍜 Snack question!';
    $('miQtext').textContent = q.text + ' = ?'; $('miAns').textContent = ''; $('miFb').textContent = ''; $('miFb').className = 'miFb';
    const bar = $('miQbar'); bar.style.transition = 'none'; bar.style.width = '100%'; bar.classList.remove('low');
    requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.transition = `width ${Q_SECS}s linear`; bar.style.width = '0%'; }));
    current.timer = setInterval(() => {
      const t = (performance.now() - current.t0) / 1000;
      if (t > Q_SECS - 4) bar.classList.add('low');
      if (t >= Q_SECS) answer(true);
    }, 200);
    $('miQ').classList.add('show');
  };
  function answer(slow) {
    const c = current; if (!c || c.answered) return; c.answered = true; clearInterval(c.timer);
    const ok = !slow && c.val !== '' && Number(c.val) === c.q.answer;
    if (c.wp) return wpAnswered(c, ok);
    log.push({ skill: c.q.skill, text: c.q.text, answer: c.q.answer, ok, slow: !!slow });
    const fb = $('miFb');
    if (ok) {
      // a surprise amount in the teacher's range: 60% of snacks give the lower part, 40% the upper part
      const mid = Math.round(BLO + (BHI - BLO) * .45);
      const add = BLO === BHI ? BLO : Math.random() < .6 ? BLO + Math.floor(Math.random() * Math.max(1, mid - BLO)) : mid + Math.floor(Math.random() * (BHI - mid + 1)); left += add;
      const big = BHI > BLO && add >= BLO + (BHI - BLO) * .8, small = BHI > BLO && add <= BLO + (BHI - BLO) * .1;
      fb.textContent = `✅ Yes! +${dur(add)}${big ? ' 🎉' : small ? ' (a small snack!)' : ''}`; fb.className = 'miFb good';
      $('miClock').dataset.plus = `+${Math.floor(add / 60)}:${String(add % 60).padStart(2, '0')}`; $('miClock').classList.add('plus'); setTimeout(() => $('miClock').classList.remove('plus'), 1800);
    }
    else { fb.textContent = (slow ? '⏰ Too slow! ' : '❌ Not quite! ') + `${c.q.text} = ${fmt(c.q.answer)}`; fb.className = 'miFb bad'; }
    saveResult();
    setTimeout(() => { $('miQ').classList.remove('show'); current = null; if (!over) { window.__paused = false; last = performance.now(); } c.done(ok); }, ok ? 900 : 1700);
  }
  /* ---- Word problem places: go inside a special place (Romy Cafe, the discos, the giant box) for 3 themed word problems ---- */
  const WP_ON = ticket.wp !== false, WP_N = 3, WP_SECS = 15, WP_COINS = 15, WP_PERFECT = 10;
  const NAMES = ['Mina', 'Jun', 'Leo', 'Ava', 'Sam', 'Yuna', 'Max', 'Ella', 'Noah', 'Zoe', 'Ben', 'Hana', 'Theo', 'Mia'];
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), N = () => NAMES[R(0, NAMES.length - 1)];
  const WINTER_WP = [
    () => { const s = R(3, 9), b = R(2, 4); return [`The kids build ${s} snowmen. Each snowman needs ${b + 1} snowballs. How many snowballs do they roll?`, s * (b + 1)]; },
    () => { const p = R(2, 6), n = R(3, 9), w = N(); return [`Fish bread costs ${p} coins each. ${w} buys ${n} fish bread for the family. How many coins is that?`, p * n]; },
    () => { const k = R(3, 8), m = R(3, 9); return [`${k * m} snowballs are shared equally between ${k} teams for a snowball fight. How many snowballs does each team get?`, m]; },
    () => { const g = R(3, 8), m = R(4, 9), w = N(); return [`Hand warmers come in packs of ${g}. ${w} needs ${g * m} hand warmers for the class ski trip. How many packs does ${w} buy?`, m]; },
    () => { const m = R(2, 5), c = R(4, 9); return [`Each mug of hot chocolate gets ${m} marshmallows. How many marshmallows for ${c} mugs?`, m * c]; },
    () => { const s = R(3, 8), k = R(10, 30); return [`${s} skaters go around the frozen pond ${k} times each. How many laps is that altogether?`, s * k]; } ];
  const XMAS_WP = [
    () => { const r = R(3, 8), p = R(3, 9); return [`Santa has ${r} rows of presents with ${p} presents in each row. How many presents is that?`, r * p]; },
    () => { const k = R(4, 9); return [`Santa's sleigh has 9 reindeer with 4 legs each, and ${k} elves with 2 legs each. How many legs is that altogether?`, 36 + 2 * k]; },
    () => { const k = R(3, 8), m = R(3, 9); return [`${k * m} candy canes are shared equally between ${k} stockings. How many candy canes go in each stocking?`, m]; },
    () => { const b = R(4, 9), o = R(5, 9), x = R(2, 9); return [`The giant Christmas tree has ${b} branches with ${o} ornaments on each. ${x} ornaments fall off. How many are still on the tree?`, b * o - x]; },
    () => { const p = R(3, 9), n = R(2, 6), w = N(), M = (Math.ceil(p * n / 10) + 1) * 10; return [`${w} buys ${n} presents that cost ${p} coins each and pays with ${M} coins. How much change does ${w} get?`, M - p * n]; },
    () => { const d = R(3, 9); return [`Christmas is in ${d} weeks. How many days is that?`, 7 * d]; } ];
  const SEASON_WP = { winter: WINTER_WP, christmas: XMAS_WP };
  const WP = {
    cafe: { head: '☕ Romy Café challenge!', intro: 'Help at the café! Answer 3 café word problems for bonus time and coins.', make: [
      () => { const a = R(3, 9), n = R(3, 9), w = N(); return [`Lattes cost ${a} coins each. ${w} buys ${n} lattes for friends. How many coins does ${w} pay?`, a * n]; },
      () => { const a = R(2, 6), b = R(2, 6), n = R(2, 6), w = N(); return [`A croissant costs ${a} coins and a hot chocolate costs ${b} coins. ${w} buys ${n} of each. How many coins is that altogether?`, n * (a + b)]; },
      () => { const k = R(3, 9), m = R(3, 9); return [`The baker made ${k * m} cupcakes. She puts ${k} cupcakes in each box. How many boxes does she fill?`, m]; },
      () => { const a = R(3, 9), n = R(2, 7), r = R(1, 9), w = N(); return [`${w} has ${a * n + r} coins and buys ${n} slices of cake that cost ${a} coins each. How many coins are left?`, r]; },
      () => { const t = R(4, 9), c = R(2, 4), e = R(1, 9), sit = t * c - e; return [`Romy Café has ${t} tables with ${c} chairs at each table. ${e} chairs are empty. How many people are sitting down?`, sit]; },
      () => { const g = R(3, 8), p = R(3, 9); return [`${g * p} people are waiting for the rooftop patio. Each umbrella table seats ${p} people. How many tables do they need?`, g]; } ] },
    disco: { head: '🪩 Disco challenge!', intro: 'Hit the dance floor! Answer 3 disco word problems for bonus time and coins.', make: [
      () => { const n = R(3, 9), k = R(3, 9); return [`${n} raccoons are dancing. Each raccoon spins around ${k} times. How many spins is that in all?`, n * k]; },
      () => { const s = R(4, 9), m = R(3, 6); return [`The DJ plays ${s} songs. Each song is ${m} minutes long. How many minutes of music is that?`, s * m]; },
      () => { const g = R(3, 9), k = R(3, 9); return [`${g * k} dancers make ${g} equal dance groups. How many dancers are in each group?`, k]; },
      () => { const r = R(4, 9), c = R(4, 9), o = R(2, 9); return [`The light-up floor has ${r} rows of ${c} tiles. ${o} tiles are broken. How many tiles still light up?`, r * c - o]; },
      () => { const p = R(3, 9), n = R(2, 6), w = N(), M = (Math.ceil(p * n / 10) + R(0, 2)) * 10; return [`Disco tickets cost ${p} coins each. ${w} buys ${n} tickets and pays with ${M} coins. How much change does ${w} get?`, M - p * n]; },
      () => { const b = R(4, 9), k = R(2, 5), x = R(2, 9); return [`${b} bags of confetti each hold ${k * 10} pieces. ${x * 10} pieces get stuck in the disco ball. How many pieces fall on the dance floor?`, b * k * 10 - x * 10]; } ] },
    soccer: { head: '⚽ Korea Tigers challenge!', intro: 'You made it onto the soccer field! Answer 3 soccer word problems for bonus time and coins.', make: [
      () => { const g = R(3, 8), k = R(3, 6); return [`The Korea Tigers scored ${k} goals in each of their last ${g} games. How many goals is that altogether?`, g * k]; },
      () => { const t = R(4, 9); return [`A soccer team has 11 players on the field. How many players are on the field for ${t} teams?`, 11 * t]; },
      () => { const p = R(3, 9), n = R(3, 8), w = N(); return [`Tigers scarves cost ${p} coins each. ${w} buys ${n} scarves and pays with ${(Math.ceil(p * n / 10) + 1) * 10} coins. How much change does ${w} get?`, (Math.ceil(p * n / 10) + 1) * 10 - p * n]; },
      () => { const r = R(4, 9), c = R(5, 9), e = R(3, 12); return [`One stand has ${r} rows with ${c} seats in each row. ${e} seats are empty. How many fans are sitting in that stand?`, r * c - e]; },
      () => { const k = R(3, 8), m = R(3, 9); return [`The coach has ${k * m} soccer balls. She shares them equally between ${k} teams. How many balls does each team get?`, m]; },
      () => { const h = R(30, 45); return [`A soccer game has 2 halves. Each half is ${h} minutes long. How many minutes is the whole game?`, 2 * h]; } ] },
    football: { head: '🏈 RomaCity Raccoons challenge!', intro: 'You made it onto the football field! Answer 3 football word problems for bonus time and coins.', make: [
      () => { const t = R(2, 7); return [`A touchdown is worth 6 points. The Raccoons score ${t} touchdowns. How many points is that?`, 6 * t]; },
      () => { const t = R(2, 5), f = R(1, 4); return [`A touchdown is worth 6 points and a field goal is worth 3 points. The Raccoons score ${t} touchdowns and ${f} field goals. How many points do they have?`, 6 * t + 3 * f]; },
      () => { const y = R(3, 9) * 10, r = R(2, 4) * 10; return [`The Raccoons need to go ${y + r} yards to score. They run ${y} yards. How many more yards do they need?`, r]; },
      () => { const k = R(3, 8), m = R(3, 9); return [`${k * m} raccoon fans arrive on ${k} buses. Each bus carries the same number of fans. How many fans are on each bus?`, m]; },
      () => { const q = R(4, 9), n = R(3, 7); return [`Each of the ${q} cheerleaders shakes ${n} pom-poms. How many pom-poms are there?`, q * n]; },
      () => { const a = R(2, 5), b = R(1, a); return [`The Raccoons scored ${a} touchdowns (6 points each). The Visitors scored ${b} touchdowns (6 points each). How many points are the Raccoons ahead by?`, 6 * (a - b)]; } ] },
    mountain: { head: '⛰️ Mt. Pigeon summit challenge!', intro: 'You reached the top of Mt. Pigeon! Answer 3 mountain word problems for bonus time and coins.', make: [
      () => { const step = R(2, 5) * 10, every = R(2, 5), total = step * R(4, 9); return [`A hiker climbs ${step} metres every ${every} minutes. How many minutes does it take to climb ${total} metres?`, total / step * every]; },
      () => { const h = R(4, 9), b = R(2, 4); return [`${h} hikers each carry ${b} water bottles up the mountain. How many water bottles is that?`, h * b]; },
      () => { const a = R(3, 9) * 10, b = R(2, 8) * 10, c = R(2, 6) * 10; return [`The trail has three parts: ${a} m, ${b} m and ${c} m. How long is the whole trail in metres?`, a + b + c]; },
      () => { const k = R(3, 8), m = R(3, 9); return [`${k * m} pigeons sit on the summit. They split into ${k} equal flocks and fly away. How many pigeons are in each flock?`, m]; },
      () => { const up = R(4, 9) * 10, dn = R(1, 3) * 10, n = R(2, 4); return [`A goat climbs up ${up} m, then slides back down ${dn} m. It does this ${n} times. How far up is it now?`, n * (up - dn)]; },
      () => { const p = R(3, 6), g = R(4, 9); return [`A cable car holds ${p} people. How many trips does it take to bring ${p * g} people up?`, g]; } ] },
    farm: { head: '🚜 Farm challenge!', intro: 'Welcome to the farm! Answer 3 farm word problems for bonus time and coins.', make: [
      () => { const r = R(4, 9), c = R(5, 9); return [`The farmer plants ${r} rows of corn with ${c} plants in each row. How many corn plants is that?`, r * c]; },
      () => { const c = R(3, 9); return [`A cow has 4 legs. How many legs do ${c} cows have?`, 4 * c]; },
      () => { const c = R(2, 6), h = R(3, 9); return [`On the farm there are ${c} cows and ${h} chickens. Cows have 4 legs and chickens have 2. How many legs are there in all?`, 4 * c + 2 * h]; },
      () => { const k = R(3, 8), m = R(3, 9); return [`The hens laid ${k * m} eggs. The farmer puts ${k} eggs in each carton. How many cartons does she fill?`, m]; },
      () => { const b = R(3, 8), a = R(4, 9), e = R(2, 9), w = N(); return [`${w} picks ${b} baskets with ${a} apples in each basket, then eats ${e} apples. How many apples are left?`, a * b - e]; },
      () => { const p = R(3, 9), n = R(3, 8); return [`Watermelons cost ${p} coins each at the farm shop. How many coins for ${n} watermelons?`, p * n]; } ] },
    s67: { head: '6️⃣7️⃣ 67 Statue challenge!', intro: 'You found the 67 statue! Answer 3 word problems for bonus time and coins.', make: [
      () => { const a = R(10, 30), b = R(3, 9); return [`67 pigeons sit on the 67 statue. ${a} fly away, then ${b} more land. How many pigeons are on the statue now?`, 67 - a + b]; },
      () => { return [`6 friends each take 7 photos of the 67 statue. How many photos is that?`, 42]; },
      () => { const n = R(2, 9); return [`Each side of the statue's square base is ${n} m long. What is the perimeter of the base in metres?`, 4 * n]; },
      () => { const x = R(12, 40); return [`The 6 is ${x} m tall. The 7 is 6 m taller than the 6. How tall is the 7?`, x + 6]; },
      () => { const k = R(3, 9); return [`A sticker of the 67 statue costs ${k} coins. How much do 6 stickers and 7 stickers cost altogether?`, 13 * k]; },
      () => { const g = R(2, 7); return [`${67 - (67 % g)} kids line up to see the 67 statue in groups of ${g}. How many groups are there?`, (67 - (67 % g)) / g]; } ] },
    box: { head: '📦 Giant Box challenge!', intro: 'What’s in the giant box? Answer 3 box word problems for bonus time and coins.', make: [
      () => { const r = R(3, 9), c = R(3, 9); return [`Inside the giant box there are ${r} rows of toy blocks with ${c} blocks in each row. How many blocks are there?`, r * c]; },
      () => { const k = R(3, 9), m = R(3, 9); return [`${k * m} packing peanuts are shared equally into ${k} bags. How many peanuts go in each bag?`, m]; },
      () => { const a = R(3, 12), b = R(3, 12); return [`The bottom of a box is a rectangle ${a} m long and ${b} m wide. What is its area in square metres?`, a * b]; },
      () => { const a = R(4, 15), b = R(3, 12); return [`One side of the giant box is a rectangle ${a} m long and ${b} m tall. What is the perimeter of that side in metres?`, 2 * (a + b)]; },
      () => { const n = R(3, 8), k = R(3, 9), g = R(2, 9); return [`${n} kids each bring ${k} toys to put in the box. ${g} toys don’t fit. How many toys go in the box?`, n * k - g]; },
      () => { const s = R(2, 4), k = R(3, 9), m = R(2, 9); return [`A small box holds ${k} balls. The giant box holds as many balls as ${s * m} small boxes. How many balls fit in the giant box?`, s * m * k]; } ] }
  };
  const done = {}; let wp = null, near = null;
  function wpStart(room) {
    const T = WP[room.theme]; if (!T || over) return;
    window.__paused = true; near = room;
    $('miWhead').textContent = (room.theme === 'disco' && room.name ? '🪩 ' + room.name + ' challenge!' : T.head);
    $('miWtext').textContent = T.intro; $('miWstars').textContent = '☆☆☆';
    const sl = sledHere(room), wpOk = WP_ON && !done[room.id];
    $('miWsled').style.display = sl ? '' : 'none'; $('miWgo').style.display = wpOk ? '' : 'none';
    if (sl) { $('miWhead').textContent = '🏔️ Top of Mt. Pigeon!'; $('miWtext').textContent = wpOk ? 'Sled down the mountain and steer into the right × answers – or try the word problems!' : 'Sled down the mountain and steer into the right × answers!'; $('miWstars').textContent = '🛷'; }
    $('miW').classList.add('show');
  }
  $('miWno').addEventListener('click', () => { $('miW').classList.remove('show'); window.__paused = false; last = performance.now(); near.skip = 1; });
  $('miWgo').addEventListener('click', () => {
    if (wp === 'end') { wp = null; $('miW').classList.remove('show'); $('miWgo').textContent = "Let's go! 🚀"; $('miWno').style.display = ''; window.__paused = false; last = performance.now(); return; }
    if (wp) return;
    $('miW').classList.remove('show'); const T = WP[near.theme]; done[near.id] = 1;
    const order = T.make.map((f, i) => i).sort(() => Math.random() - .5).slice(0, WP_N);
    const qs = order.map(i => T.make[i]());
    const SEA = String(ticket.season || '').toLowerCase(), SW = SEASON_WP[SEA];
    if (SW) qs[R(0, qs.length - 1)] = SW[R(0, SW.length - 1)]();   // one seasonal problem in each challenge
    wp = { room: near, qs, i: 0, right: 0 }; wpAsk();
  });
  function wpAsk() {
    const [text, answer] = wp.qs[wp.i];
    current = { q: { text, answer, skill: 'word' }, wp: 1, done: () => {}, val: '', t0: performance.now(), timer: 0 };
    $('miQhead').textContent = `${WP[wp.room.theme].head.split(' ')[0]} Word problem ${wp.i + 1} of ${WP_N}`;
    $('miQtext').textContent = text; $('miQtext').classList.add('word'); $('miQbar').parentNode.classList.add('hide');
    $('miAns').textContent = ''; $('miFb').textContent = ''; $('miFb').className = 'miFb';
    $('miQ').classList.add('show');
  }
  function wpAnswered(c, ok) {
    wpLog.push({ place: wp.room.name || wp.room.theme, text: c.q.text, answer: c.q.answer, given: c.val === '' ? null : Number(c.val), ok });
    const fb = $('miFb');
    if (ok) { wp.right++; left += WP_SECS; wpCoins += WP_COINS; fb.textContent = `✅ Yes! +${WP_SECS} seconds · +${WP_COINS} coins`; fb.className = 'miFb good'; }
    else { fb.textContent = `❌ Not quite! The answer was ${fmt(c.q.answer)}.`; fb.className = 'miFb bad'; }
    saveResult();
    setTimeout(() => {
      wp.i++;
      if (wp.i < WP_N && !over) return wpAsk();
      $('miQ').classList.remove('show'); $('miQtext').classList.remove('word'); $('miQbar').parentNode.classList.remove('hide'); current = null;
      const perfect = wp.right === WP_N; if (perfect) { left += WP_SECS; wpCoins += WP_PERFECT; }
      $('miWhead').textContent = perfect ? '🏆 Perfect challenge!' : '⭐ Challenge done!';
      $('miWtext').textContent = `You got ${wp.right} of ${WP_N} right` + (perfect ? ` – bonus +${WP_SECS} seconds and +${WP_PERFECT} coins!` : '. Find another ⭐ place on the map to try again!');
      $('miWstars').textContent = '★'.repeat(wp.right) + '☆'.repeat(WP_N - wp.right);
      $('miWgo').textContent = 'Keep flying! 🐦'; $('miWno').style.display = 'none'; $('miW').classList.add('show'); wp = 'end';
      saveResult();
    }, ok ? 1100 : 2400);
  }
  // ---- 🛷 Sled Run (Winter / Christmas only): land on top of Mt. Pigeon, sled down and steer into the right × answer
  const SEASON = String(ticket.season || '').toLowerCase(), SLED_ON = /^(winter|christmas)$/.test(SEASON), SLED_N = 10;   // no extra flight time from the sled (teacher's choice)
  let sledDone = false;
  const sledHere = r => SLED_ON && r && r.theme === 'mountain' && !sledDone;
  function sledFacts() { const seen = new Set(), out = []; while (out.length < SLED_N) { const a = R(1, 12), b = R(1, 12), k = Math.min(a, b) + 'x' + Math.max(a, b); if (seen.has(k)) continue; seen.add(k); out.push([a, b]); } return out; }
  function sledChoices(a, b) { const ans = a * b, c = new Set([ans]);
    const near = [a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b, ans + 1, ans - 1, ans + 2, ans + 10, ans - 10].filter(v => v > 0 && v !== ans).sort(() => Math.random() - .5);
    for (const v of near) { if (c.size >= 3) break; c.add(v); } let k = 3; while (c.size < 3) c.add(ans + k++);
    return [...c].sort(() => Math.random() - .5); }
  $('miWsled').addEventListener('click', () => { $('miW').classList.remove('show'); sledRun(); });
  function sledRun() {
    const box = $('miSled'), cv = $('miSledCv'), ctx = cv.getContext('2d'), Q = $('miSledQ'), INFO = $('miSledInfo'), XM = SEASON === 'christmas', room = near;
    box.classList.add('show'); window.__paused = true; window.__noRender = true;
    let W = 0, H = 0;
    const fit = () => { const D = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * D; cv.height = H * D; ctx.setTransform(D, 0, 0, D, 0, 0); };
    fit(); window.addEventListener('resize', fit);
    const LANES = [-2.4, 0, 2.4], GAP = 95, SLEDZ = 3.2, FAR = 170, COL = ['#E8463C', '#2F6FDF', '#23A866'];
    const objs = [], gates = [];
    sledFacts().forEach(([a, b], i) => { const z = 75 + i * GAP, g = { k: 'gate', z, a, b, ch: sledChoices(a, b) }; objs.push(g); gates.push(g);
      if (i < SLED_N - 1) { const L = R(0, 2); objs.push({ k: Math.random() < .5 ? 'rock' : 'snowman', z: z + GAP * .5, x: LANES[L] }); objs.push({ k: XM ? 'gift' : 'flake', z: z + GAP * .5 + 20, x: LANES[(L + R(1, 2)) % 3] }); } });
    const FIN = 75 + (SLED_N - 1) * GAP + 55; objs.push({ k: 'finish', z: FIN });
    for (let z = 4; z < FIN + FAR; z += 3.2) for (const s of [-1, 1]) if (Math.random() < .75) objs.push({ k: 'tree', z: z + Math.random() * 2.5, x: s * (6.6 + Math.random() * 10), h: 2 + Math.random() * 2 });
    objs.sort((p, q) => p.z - q.z);
    const flakes = Array.from({ length: 110 }, () => [Math.random(), Math.random(), .5 + Math.random(), 1 + Math.random() * 2.5]);
    const parts = [], floats = [];
    let d = 0, v = 0, lane = 1, sx = 0, camX = 0, gi = 0, right = 0, gifts = 0, boost = 0, crash = 0, bump = 0, msg = null, t = 0, prev = performance.now(), cd = 3.4, endT = 0, lastQ = '', lastI = '';
    const say = (text, good, dur) => { msg = { text, good, until: t + (dur || 1.4) }; };
    const steer = k => { if (crash > .4 || endT || cd > .6) return; lane = Math.max(0, Math.min(2, lane + k)); };
    const key = e => { if (!box.classList.contains('show')) return; e.stopImmediatePropagation();
      if (/^(ArrowLeft|a|A)$/.test(e.key)) { steer(-1); e.preventDefault(); } else if (/^(ArrowRight|d|D)$/.test(e.key)) { steer(1); e.preventDefault(); } else if (/^Arrow/.test(e.key) || e.key === ' ') e.preventDefault(); };
    window.addEventListener('keydown', key, true);
    const tap = e => { const r = cv.getBoundingClientRect(); steer(e.clientX - r.left < r.width / 2 ? -1 : 1); };
    cv.addEventListener('pointerdown', tap);
    $('miSledL').onclick = () => steer(-1); $('miSledR').onclick = () => steer(1);
    const puff = (X, Y, n, col) => { for (let i = 0; i < n; i++) parts.push({ x: X, y: Y, vx: (Math.random() - .5) * 420, vy: -Math.random() * 320, r: 3 + Math.random() * 7, life: .7 + Math.random() * .5, c: col || '#ffffff' }); };
    let S = 1, hor = 0, camH = 1;
    const P = (x, y, z) => { const s = S / z; return [W / 2 + (x - camX) * s, hor + (camH - y) * s, s]; };
    const fade = z => Math.max(0, Math.min(1, (FAR - z) / 45));
    function tri(x0, y0, x1, y1, x2, y2, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.fill(); }
    function circ(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, Math.max(.5, r), 0, 7); ctx.fill(); }
    function drawObj(o, z) {
      const [X, Y, s] = P(o.x || 0, 0, z); ctx.globalAlpha = fade(z);
      if (o.k === 'tree') { const h = o.h * s; ctx.fillStyle = '#6b4a2e'; ctx.fillRect(X - .12 * s, Y - .5 * s, .24 * s, .5 * s);
        for (let k = 0; k < 3; k++) { const yb = Y - .35 * s - k * h * .26, w = (1.15 - k * .3) * h * .42, ht = h * .42; tri(X - w, yb, X, yb - ht, X + w, yb, '#2E6B4C'); tri(X - w * .35, yb - ht * .65, X, yb - ht, X + w * .35, yb - ht * .65, '#ffffff'); } }
      else if (o.k === 'rock') { ctx.fillStyle = '#8d949b'; ctx.beginPath(); ctx.ellipse(X, Y - .3 * s, .75 * s, .45 * s, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(X, Y - .62 * s, .45 * s, .14 * s, 0, 0, 7); ctx.fill(); }
      else if (o.k === 'snowman') { circ(X, Y - .45 * s, .45 * s, '#fff'); circ(X, Y - 1.15 * s, .33 * s, '#fff'); circ(X, Y - 1.65 * s, .24 * s, '#fff'); ctx.strokeStyle = '#c9d6e0'; ctx.lineWidth = Math.max(1, .03 * s); for (const [yy, r] of [[.45, .45], [1.15, .33], [1.65, .24]]) { ctx.beginPath(); ctx.arc(X, Y - yy * s, r * s, 0, 7); ctx.stroke(); }
        circ(X - .08 * s, Y - 1.7 * s, .035 * s, '#222'); circ(X + .08 * s, Y - 1.7 * s, .035 * s, '#222'); tri(X, Y - 1.64 * s, X + .25 * s, Y - 1.6 * s, X, Y - 1.58 * s, '#ff8a24'); ctx.fillStyle = '#E8463C'; ctx.fillRect(X - .3 * s, Y - 1.45 * s, .6 * s, .1 * s);
        if (XM) { tri(X - .24 * s, Y - 1.82 * s, X + .05 * s, Y - 2.35 * s, X + .24 * s, Y - 1.82 * s, '#D62C2C'); circ(X + .06 * s, Y - 2.35 * s, .07 * s, '#fff'); } else { ctx.fillStyle = '#1d1f24'; ctx.fillRect(X - .17 * s, Y - 2.2 * s, .34 * s, .34 * s); ctx.fillRect(X - .26 * s, Y - 1.88 * s, .52 * s, .05 * s); } }
      else if (o.k === 'gift' || o.k === 'flake') { if (o.got) { ctx.globalAlpha = 1; return; } const b = Math.sin(t * 4 + o.z) * .12 * s;
        if (o.k === 'gift') { ctx.fillStyle = '#D62C2C'; ctx.fillRect(X - .35 * s, Y - 1 * s + b, .7 * s, .6 * s); ctx.fillStyle = '#FFD23C'; ctx.fillRect(X - .06 * s, Y - 1 * s + b, .12 * s, .6 * s); ctx.fillRect(X - .35 * s, Y - .76 * s + b, .7 * s, .1 * s); circ(X - .1 * s, Y - 1.05 * s + b, .1 * s, '#FFD23C'); circ(X + .1 * s, Y - 1.05 * s + b, .1 * s, '#FFD23C'); }
        else { ctx.font = `${Math.round(.8 * s)}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('❄️', X, Y - .8 * s + b); } }
      else if (o.k === 'gate') { for (let i = 0; i < 3; i++) { const [gx] = P(LANES[i], 0, z), hw = 1.02 * s, top = Y - 2.65 * s, bh = .9 * s;
          for (const px of [gx - hw, gx + hw]) { ctx.fillStyle = XM ? '#fff' : COL[i]; ctx.fillRect(px - .06 * s, top, .12 * s, Y - top); if (XM) { ctx.fillStyle = '#D62C2C'; for (let k = 0; k < 6; k++) ctx.fillRect(px - .06 * s, top + k * (Y - top) / 6, .12 * s, (Y - top) / 12); } }
          ctx.fillStyle = '#fff'; ctx.fillRect(gx - hw, top, hw * 2, bh); ctx.strokeStyle = COL[i]; ctx.lineWidth = Math.max(1.5, .1 * s); ctx.strokeRect(gx - hw, top, hw * 2, bh);
          ctx.fillStyle = '#1E2A33'; ctx.font = `800 ${Math.max(6, Math.round(.66 * s))}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(o.ch[i]), gx, top + bh / 2 + .03 * s); } }
      else if (o.k === 'finish') { const [lx] = P(-5.3, 0, z), [rx] = P(5.3, 0, z), top = Y - 3.6 * s; ctx.fillStyle = '#5a3a24'; ctx.fillRect(lx - .1 * s, top, .2 * s, Y - top); ctx.fillRect(rx - .1 * s, top, .2 * s, Y - top);
        const n = 22, cw = (rx - lx) / n; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { ctx.fillStyle = (i + j) % 2 ? '#1E2A33' : '#fff'; ctx.fillRect(lx + i * cw, top + j * .35 * s, cw + .5, .35 * s); }
        ctx.fillStyle = '#fff'; ctx.fillRect(lx + (rx - lx) * .3, top + .7 * s, (rx - lx) * .4, .7 * s); ctx.fillStyle = '#E8463C'; ctx.font = `900 ${Math.max(6, Math.round(.55 * s))}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('FINISH', (lx + rx) / 2, top + 1.06 * s); }
      ctx.globalAlpha = 1; }
    function drawSled() {
      const [X, Y, s] = P(sx, 0, SLEDZ), tilt = (sx - LANES[lane]) * .12 + (crash > 0 ? Math.sin(crash * 13) * .55 : 0) + (bump > 0 ? Math.sin(bump * 35) * .15 : 0);
      ctx.save(); ctx.translate(X, Y); ctx.rotate(tilt); const u = s;
      ctx.fillStyle = 'rgba(80,110,140,.18)'; ctx.beginPath(); ctx.ellipse(0, .05 * u, 1 * u, .16 * u, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8B1E1E'; ctx.lineWidth = .09 * u; ctx.lineCap = 'round'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * .7 * u, 0); ctx.lineTo(k * .7 * u, -.2 * u); ctx.stroke(); }
      ctx.fillStyle = '#B5651D'; ctx.fillRect(-.85 * u, -.42 * u, 1.7 * u, .24 * u); ctx.fillStyle = '#8a4a16'; for (let k = -2; k <= 2; k++) ctx.fillRect(k * .34 * u - .015 * u, -.42 * u, .03 * u, .24 * u);
      ctx.fillStyle = '#7d8793'; ctx.beginPath(); ctx.moveTo(-.22 * u, -.45 * u); ctx.lineTo(0, -.18 * u); ctx.lineTo(.22 * u, -.45 * u); ctx.fill();
      ctx.fillStyle = '#9aa3ad'; ctx.beginPath(); ctx.ellipse(0, -.85 * u, .55 * u, .5 * u, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#7d8793'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(k * .45 * u, -.85 * u, .2 * u, .38 * u, k * .3 + (boost > 0 ? k * .5 : 0), 0, 7); ctx.fill(); }
      ctx.fillStyle = '#5f8f7a'; ctx.beginPath(); ctx.ellipse(0, -1.22 * u, .3 * u, .15 * u, 0, 0, 7); ctx.fill();
      ctx.fillStyle = XM ? '#D62C2C' : '#2F6FDF'; ctx.fillRect(-.3 * u, -1.27 * u, .6 * u, .12 * u); ctx.save(); ctx.translate(.18 * u, -1.2 * u); ctx.rotate(.5 + Math.sin(t * 12) * .25); ctx.fillRect(0, 0, .12 * u, .4 * u); ctx.restore();
      circ(0, -1.5 * u, .3 * u, '#8a949f');
      if (XM) { tri(-.3 * u, -1.62 * u, .1 * u, -2.2 * u, .3 * u, -1.62 * u, '#D62C2C'); ctx.fillStyle = '#fff'; ctx.fillRect(-.32 * u, -1.7 * u, .64 * u, .11 * u); circ(.12 * u, -2.2 * u, .08 * u, '#fff'); }
      else { ctx.fillStyle = '#2F6FDF'; ctx.beginPath(); ctx.arc(0, -1.6 * u, .3 * u, Math.PI, 0); ctx.fill(); circ(0, -1.93 * u, .09 * u, '#fff'); }
      ctx.restore();
      if (v > 4 && !crash && Math.random() < .6) for (const k of [-1, 1]) parts.push({ x: X + k * .7 * s, y: Y, vx: k * (40 + Math.random() * 80), vy: -40 - Math.random() * 60, r: 1.5 + Math.random() * 2.5, life: .35, c: '#ffffff' });
    }
    function frame(now) {
      if (!box.classList.contains('show')) return;
      const dt = Math.min(.05, (now - prev) / 1000); prev = now; t += dt;
      if (cd > 0) cd -= dt;
      else if (!endT) { const tgt = (crash > 0 ? 1.5 : 12 + gi * .6) + (boost > 0 ? 7 : 0); v += (tgt - v) * Math.min(1, dt * (crash > 0 ? 6 : 1.5)); }
      else v = Math.max(0, v - dt * 8);
      d += v * dt; crash = Math.max(0, crash - dt); boost = Math.max(0, boost - dt); bump = Math.max(0, bump - dt);
      sx += (LANES[lane] - sx) * Math.min(1, dt * 9); camX += (sx * .55 - camX) * Math.min(1, dt * 5);
      S = Math.min(W * .34, H * .72); hor = H * .32; camH = (H * .8 - hor) * SLEDZ / S;
      const [SX, SY] = P(sx, 0, SLEDZ);
      for (const o of objs) { const rel = o.z - d; if (rel > SLEDZ) break; if (o.done) continue; o.done = 1;
        if (o.k === 'gate') { const idx = Math.max(0, Math.min(2, Math.round(sx / 2.4) + 1)), given = o.ch[idx], ans = o.a * o.b, ok = given === ans;
          wpLog.push({ place: 'Sled Run', text: `${o.a} × ${o.b}`, answer: ans, given, ok }); gi++;
          if (ok) { right++; wpCoins += WP_COINS; boost = 1.3; say(`✅ Yes! ${o.a} × ${o.b} = ${ans}`, 1); floats.push({ x: SX, y: SY - S * .6, text: `+${WP_COINS} coins`, life: 1.3 }); puff(SX, SY - S * .3, 22, '#FFD23C'); }
          else { crash = 1.5; say(`💥 Oops! ${o.a} × ${o.b} = ${ans}`, 0, 2.4); puff(SX, SY - S * .1, 40); }
          saveResult(); }
        else if (o.k === 'rock' || o.k === 'snowman') { if (Math.abs(o.x - sx) < 1.15) { bump = .8; v *= .4; puff(SX, SY - S * .1, 26); floats.push({ x: SX, y: SY - S * .6, text: o.k === 'rock' ? 'Bonk! 🪨' : 'Oops! ⛄', life: 1 }); } }
        else if (o.k === 'gift' || o.k === 'flake') { if (Math.abs(o.x - sx) < 1.2) { o.got = 1; gifts++; floats.push({ x: SX, y: SY - S * .6, text: o.k === 'gift' ? '+1 🎁' : '+1 ❄️', life: 1 }); } }
        else if (o.k === 'finish') { endT = t; say(right === SLED_N ? '🏆 Perfect run!' : `🏁 ${right} of ${SLED_N}!`, 1, 9); puff(SX, SY - S, 50, '#FFD23C'); } }
      if (endT && t - endT > 1.8) return sledEnd();
      // sky, mountains, snow
      let g = ctx.createLinearGradient(0, 0, 0, hor); g.addColorStop(0, '#93aec6'); g.addColorStop(1, '#e8eff5'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, hor + 1);
      const px = -camX * 5;
      for (const [fx, fh, fw, c] of [[.12, .17, .2, '#b4c5d6'], [.45, .23, .26, '#a9bccf'], [.8, .15, .22, '#b4c5d6'], [1.05, .2, .2, '#a9bccf'], [-.15, .14, .2, '#a9bccf']]) {
        const x = fx * W + px, h = fh * H, w = fw * W; tri(x - w, hor + 1, x, hor - h, x + w, hor + 1, c);
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - w * .3, hor - h * .7); ctx.lineTo(x, hor - h); ctx.lineTo(x + w * .3, hor - h * .7); ctx.lineTo(x + w * .12, hor - h * .62); ctx.lineTo(x, hor - h * .72); ctx.lineTo(x - w * .14, hor - h * .63); ctx.fill(); }
      g = ctx.createLinearGradient(0, hor, 0, H); g.addColorStop(0, '#dfe9f0'); g.addColorStop(1, '#f2f7fa'); ctx.fillStyle = g; ctx.fillRect(0, hor, W, H - hor);
      const [a0, b0] = P(-5.6, 0, 1.2), [a1, b1] = P(-5.6, 0, FAR), [c1] = P(5.6, 0, FAR), [c0] = P(5.6, 0, 1.2);
      g = ctx.createLinearGradient(0, hor, 0, H); g.addColorStop(0, '#eef4f8'); g.addColorStop(1, '#ffffff'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(a0, b0); ctx.lineTo(a1, b1); ctx.lineTo(c1, b1); ctx.lineTo(c0, b0); ctx.fill();
      for (let n = 0; n < 34; n++) { const z = n * 5 + 5 - (d % 5); if (z < 1.3) continue; const [x0, y] = P(-5.6, 0, z), [x1] = P(5.6, 0, z); ctx.strokeStyle = `rgba(150,180,205,${.4 * Math.min(1, 12 / z)})`; ctx.lineWidth = Math.max(1, S / z * .04); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(160,190,215,.55)'; ctx.lineWidth = 2; for (const L of LANES) for (const k of [-.7, .7]) { const [x0, y0] = P(L + k, 0, 1.3), [x1, y1] = P(L + k, 0, FAR); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
      ctx.strokeStyle = '#c3d3e0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a0, b0); ctx.lineTo(a1, b1); ctx.moveTo(c0, b0); ctx.lineTo(c1, b1); ctx.stroke();
      // objects, far to near; the sled goes in front of anything behind it
      const vis = []; for (const o of objs) { const z = o.z - d; if (z > FAR) break; if (z > 1.1) vis.push([o, z]); }
      let sledDrawn = false; for (let i = vis.length - 1; i >= 0; i--) { const [o, z] = vis[i]; if (!sledDrawn && z < SLEDZ) { drawSled(); sledDrawn = true; } drawObj(o, z); } if (!sledDrawn) drawSled();
      for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 600 * dt; ctx.globalAlpha = Math.min(1, p.life * 2); circ(p.x, p.y, p.r, p.c); } ctx.globalAlpha = 1;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i]; f.life -= dt; if (f.life <= 0) { floats.splice(i, 1); continue; } f.y -= 50 * dt; ctx.globalAlpha = Math.min(1, f.life * 2); ctx.font = '900 26px system-ui, sans-serif'; ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.strokeText(f.text, f.x, f.y); ctx.fillStyle = '#1E2A33'; ctx.fillText(f.text, f.x, f.y); } ctx.globalAlpha = 1;
      ctx.fillStyle = '#fff'; for (const f of flakes) { f[1] = (f[1] + dt * .08 * f[2]) % 1; const x = ((f[0] + Math.sin(t * .6 + f[3]) * .02 - camX * .01) % 1 + 1) % 1; ctx.globalAlpha = .85; ctx.beginPath(); ctx.arc(x * W, f[1] * H, f[3], 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
      if (cd > 0) { const n = Math.ceil(cd - .4); ctx.font = `900 ${Math.round(H * .16)}px system-ui, sans-serif`; ctx.lineWidth = 10; ctx.strokeStyle = '#fff'; const txt = n > 0 ? String(n) : 'GO!'; ctx.strokeText(txt, W / 2, H * .5); ctx.fillStyle = n > 0 ? '#2F6FDF' : '#23A866'; ctx.fillText(txt, W / 2, H * .5); }
      // question banner + info
      const showMsg = msg && t < msg.until, cur = gates[gi];
      const qt = cd > .4 && !showMsg ? 'Steer into the right answer! 🛷' : showMsg ? msg.text : cur ? `${cur.a} × ${cur.b} = ?` : '🏁';
      if (qt !== lastQ) { Q.textContent = qt; Q.style.color = showMsg ? (msg.good ? '#1E8A4C' : '#B3261E') : '#1E2A33'; lastQ = qt; }
      const it = `🛷 Gate ${Math.min(gi + 1, SLED_N)} of ${SLED_N} · ✅ ${right}` + (gifts ? ` · ${XM ? '🎁' : '❄️'} ${gifts}` : '');
      if (it !== lastI) { INFO.textContent = it; lastI = it; }
      requestAnimationFrame(frame);
    }
    function sledEnd() {
      box.classList.remove('show'); window.removeEventListener('keydown', key, true); window.removeEventListener('resize', fit); cv.removeEventListener('pointerdown', tap);
      window.__noRender = false; sledDone = true; if (room) room.skip = 1;
      const perfect = right === SLED_N; if (perfect) wpCoins += WP_PERFECT;
      saveResult();
      $('miWhead').textContent = perfect ? '🏆 Perfect sled run!' : '🛷 Sled run done!';
      $('miWtext').textContent = `You steered into ${right} of ${SLED_N} right answers · +${right * WP_COINS + (perfect ? WP_PERFECT : 0)} coins` + (gifts ? ` · ${XM ? '🎁' : '❄️'} ${gifts} collected` : '') + '!';
      $('miWstars').textContent = '★'.repeat(right) + '☆'.repeat(SLED_N - right);
      $('miWsled').style.display = 'none'; $('miWgo').style.display = ''; $('miWgo').textContent = 'Keep flying! 🐦'; $('miWno').style.display = 'none'; $('miW').classList.add('show'); wp = 'end';
    }
    window.__sledInfo = () => ({ gi, lane, gates: gates.map(g => [g.a * g.b, g.ch]), d, right });
    requestAnimationFrame(frame);
  }
  // watch for the pigeon (or Pigeon Person) going inside a special place
  (function watch() {
    const G = window.__game, rooms = window.__ROOMS || [];
    if ((WP_ON || SLED_ON) && G && G.P && !over && !window.__paused && document.body.classList.contains('playing')) {
      const P = G.P;
      [...rooms, ...(window.__WPSPOTS || [])].forEach((r, i) => { r.id = r.theme + ':' + Math.round(r.x0) + ':' + Math.round(r.z0); if (!r.theme || (done[r.id] || !WP_ON) && !sledHere(r)) return;
        const inside = P.x > r.x0 + 1 && P.x < r.x1 - 1 && P.z > r.z0 + 1 && P.z < r.z1 - 1 && P.y < (r.ymax || r.H);
        if (!inside) { r.skip = 0; return; } if (!r.skip) wpStart(r); });
    }
    requestAnimationFrame(watch);
  })();
  function press(k) {
    const c = current; if (!c || c.answered) return;
    if (k === 'ok') { if (c.val !== '') answer(false); return; }
    if (k === 'del') c.val = c.val.slice(0, -1); else if (c.val.length < 5) c.val += k;
    $('miAns').textContent = c.val;
  }
  document.querySelectorAll('#miQ .miPad button').forEach(b => {
    b.addEventListener('click', () => press(b.dataset.k));
    b.addEventListener('touchend', e => { e.preventDefault(); press(b.dataset.k); }, { passive: false });
  });
  // while a question is up, the keyboard types answers and the game doesn't see the keys
  const keyStop = e => {
    if (!current) return;
    e.stopPropagation(); e.stopImmediatePropagation();
    if (e.type !== 'keydown') return;
    e.preventDefault();
    if (/^[0-9]$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('del'); else if (e.key === 'Enter') press('ok');
  };
  window.addEventListener('keydown', keyStop, true); window.addEventListener('keyup', keyStop, true);
})();
</script>
"""
i = s.rindex('</body>')
s = s[:i] + html + js + s[i:]
open(out,'w').write(s)
print('written', len(s))
