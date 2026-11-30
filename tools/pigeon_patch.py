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
<div id="miW"><div class="miCard"><h2 id="miWhead"></h2><p id="miWtext" style="font-size:17px;margin:6px 0 4px"></p><div class="miStars" id="miWstars"></div><div><button class="miBtn" id="miWgo" type="button">Let's go! 🚀</button><button class="miBtn no" id="miWno" type="button">Not now</button></div></div></div>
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
  // watch for the pigeon (or Pigeon Person) going inside a special place
  (function watch() {
    const G = window.__game, rooms = window.__ROOMS || [];
    if (WP_ON && G && G.P && !over && !window.__paused && document.body.classList.contains('playing')) {
      const P = G.P;
      [...rooms, ...(window.__WPSPOTS || [])].forEach((r, i) => { r.id = r.theme + ':' + Math.round(r.x0) + ':' + Math.round(r.z0); if (!r.theme || done[r.id]) return;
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
