/* RICKSHAW RUSH – Menüs, HUD, Bestenliste, Lehreransicht */
(function () {
  'use strict';
  const G = window.RR_GAME, A = window.RR_AUDIO, B = window.RR_BOARD, D = window.RR_DATA;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------------- Spielerprofil ---------------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('rr_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('rr_' + k, JSON.stringify(v)); } catch (e) { /* voll/privat */ } },
  };
  const params = new URLSearchParams(location.search);
  const cleanClass = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9äöü\-]/g, '').slice(0, 12);
  let urlClass = cleanClass(params.get('klasse') || params.get('class') || '');
  if (urlClass) store.set('class', urlClass);
  let me = {
    name: store.get('name', ''),
    cls: urlClass || store.get('class', cleanClass((window.RR_CONFIG || {}).defaultClass)),
    skin: store.get('skin', 'classic'),
  };
  const statKey = () => 'stats_' + me.name.toLowerCase();
  const myStats = () => store.get(statKey(), { correct: 0, games: 0, best: {} });
  G.setSkin(me.skin);

  /* ---------------- Namensprüfung ---------------- */
  const BAD = ['fick', 'fuck', 'fck', 'shit', 'arsch', 'nazi', 'hitler', 'hure', 'bitch', 'penis', 'vagina', 'porn', 'sex', 'nigg', 'neger',
    'schwul', 'spast', 'behindert', 'wichs', 'fotze', 'cunt', 'dick', 'cock', 'kanake', 'hurensohn', 'missgeburt', 'nutte', 'kacke',
    'whore', 'slut', 'vergewalt', 'kkk', 'opfer', 'tits', 'titten', 'boob', 'adolf', 'reich'];
  // harmlose Wörter, die sonst fälschlich anschlagen würden
  const OK_WORDS = /peacock|cocktail|dickens|essex|sussex|middlesex/g;
  function nameProblem(n) {
    if (n.length < 2) return 'Too short – at least 2 characters.';
    if (!/^[A-Za-z0-9ÄÖÜäöüß _\-.]+$/.test(n)) return 'Only letters, numbers, - _ . please.';
    if (/1488|hh88|ss88|88hh/.test(n.toLowerCase().replace(/[^a-z0-9]/g, ''))) return 'Please choose a different name. 🙂';
    const norm = n.toLowerCase().replace(OK_WORDS, '').replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a')
      .replace(/5/g, 's').replace(/7/g, 't').replace(/[^a-zäöüß]/g, '');
    if (BAD.some((b) => norm.indexOf(b) >= 0)) return 'Please choose a different name. 🙂';
    // Lehrernamen sind reserviert (Mr. Graf, Herr Graf, Mrs. Zachhuber, Frau Zachhuber …)
    if (/(mr|mister|herr|hr|sir|lehrer|teacher)graf|^graf$|zachhuber/.test(norm)) return 'This name is reserved for your teacher. 🙂';
    return '';
  }
  const ADJ = ['Turbo', 'Spicy', 'Neon', 'Cosmic', 'Masala', 'Royal', 'Funky', 'Mighty', 'Sneaky', 'Golden', 'Rapid', 'Chill', 'Electric', 'Monsoon', 'Lucky', 'Crazy'];
  const NOUN = ['Tiger', 'Mango', 'Chai', 'Cobra', 'Samosa', 'Cricket', 'Peacock', 'Lassi', 'Rocket', 'Panda', 'Ninja', 'Monkey', 'Elephant', 'Kite', 'Rider', 'Legend'];
  const randName = () => {
    let num; do { num = Math.floor(10 + Math.random() * 90); } while (num === 18 || num === 88);
    return ADJ[Math.floor(Math.random() * ADJ.length)] + NOUN[Math.floor(Math.random() * NOUN.length)] + num;
  };

  /* ---------------- Screens ---------------- */
  let current = null, boardMode = 'waswere', boardRange = 'today', teacherTimer = null, lastMode = 'waswere';
  function show(id) {
    $$('.screen').forEach((s) => s.classList.remove('show'));
    if (teacherTimer && id !== 'teacher') { clearInterval(teacherTimer); teacherTimer = null; }
    current = id;
    if (id) $('#scr-' + id).classList.add('show');
    if (id === 'menu') renderMenu();
    if (id === 'board') renderBoard();
    if (id === 'garage') renderGarage();
    if (id === 'teacher') startTeacher();
    if (id === 'name') { $('#inName').value = me.name || ''; $('#inClass').value = me.cls || ''; $('#nameErr').textContent = ''; }
  }
  $$('[data-go]').forEach((b) => b.addEventListener('click', () => {
    A.sfx.click();
    const go = b.dataset.go;
    if (G.state === 'over' || G.state === 'paused') { G.quit(); $('#hud').classList.add('hidden'); }
    show(go);
  }));

  /* ---------------- Name ---------------- */
  $('#btnDice').addEventListener('click', () => { A.init(); A.sfx.click(); $('#inName').value = randName(); $('#nameErr').textContent = ''; });
  $('#btnNameOk').addEventListener('click', () => {
    A.init();
    const n = $('#inName').value.trim().replace(/\s+/g, ' ');
    const err = nameProblem(n);
    if (err) { $('#nameErr').textContent = err; A.sfx.wrong(); return; }
    me.name = n; store.set('name', n);
    me.cls = cleanClass($('#inClass').value); store.set('class', me.cls);
    A.sfx.levelup();
    show('menu');
  });
  $('#inName').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#btnNameOk').click(); });
  $('#playerChip').addEventListener('click', () => { A.sfx.click(); show('name'); });

  /* ---------------- Menü ---------------- */
  function renderMenu() {
    $('#chipName').textContent = me.name;
    $('#chipClass').textContent = me.cls ? 'Class ' + me.cls : '';
    G.drawSkin($('#chipSkin'), me.skin);
    const st = myStats();
    $$('[data-best]').forEach((el) => { const b = st.best[el.dataset.best]; el.textContent = b ? 'BEST: ' + b : ''; });
    $('#btnSfx').classList.toggle('off', !A.sfxOn);
    $('#btnMusic').classList.toggle('off', !A.musicOn);
  }
  $$('.mode').forEach((b) => b.addEventListener('click', () => { A.init(); startGame(b.dataset.mode); }));
  $('#btnSfx').addEventListener('click', () => { A.init(); A.toggleSfx(); A.sfx.click(); renderMenu(); });
  $('#btnMusic').addEventListener('click', () => { A.init(); A.toggleMusic(); A.sfx.click(); renderMenu(); });

  /* ---------------- Spiel ---------------- */
  const hud = {
    score: -1, mult: 0, lives: -1, kmh: -1, nitro: null,
  };
  function startGame(mode) {
    lastMode = mode;
    show(null);
    $('#hud').classList.remove('hidden');
    $('#feedback').classList.add('hidden');
    $('#popups').innerHTML = '';
    $('#qText').innerHTML = '';
    $('#qMeta').textContent = G.MODES[mode].title;
    $$('#qOpts button').forEach((b) => { b.textContent = ''; b.className = 'lane' + b.dataset.lane; });
    $('#bossbar').classList.toggle('hidden', mode !== 'pastperfect');
    Object.keys(hud).forEach((k) => { hud[k] = -1; });
    G.setSkin(me.skin);
    G.start(mode);
  }

  function renderQuestion(item, lanes, retry) {
    const q = $('#qText');
    const meta = retry ? '<span class="retry">🔁 SECOND CHANCE – +50 bonus</span>' : esc(G.MODES[item.mode].title);
    $('#qMeta').innerHTML = meta;
    if (item.mode === 'waswere') {
      q.innerHTML = esc(item.before) + '<span class="blank">?</span>' + esc(item.after);
    } else if (item.mode === 'participle') {
      q.innerHTML = '<span class="verb">' + esc(item.inf) + '</span> <span class="de">(' + esc(item.de) + ')</span>' +
        '<span class="arrow">→</span>had <span class="blank">?</span>';
    } else {
      q.innerHTML = esc(item.before) + '<span class="blank">?</span>' + esc(item.after) + ' <span class="vh">(' + esc(item.verb) + ')</span>';
    }
    $$('#qOpts button').forEach((b, i) => {
      const L = lanes[i];
      b.className = 'lane' + i + (L.kind === 'obst' ? ' obst' : '');
      b.textContent = L.kind === 'obst' ? (L.type === 'cow' ? '🐄' : '🚚') : L.text;
    });
    const card = $('#qcard'); card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
    $('#feedback').classList.add('hidden');
  }

  function renderLane(idx) {
    $$('#qOpts button').forEach((b, i) => b.classList.toggle('cur', i === idx));
  }

  function popup(text, cls) {
    const el = document.createElement('div');
    el.className = 'popup ' + (cls || '');
    el.textContent = text;
    const box = $('#popups');
    if (cls && cls.indexOf('count') >= 0) box.innerHTML = '';
    box.appendChild(el);
    while (box.children.length > 3) box.removeChild(box.firstChild);
    setTimeout(() => el.remove(), 1200);
  }

  function feedbackHtml(item, chosen) {
    if (item.mode === 'waswere') {
      return '<span class="bad">' + esc(chosen) + '</span> → <span class="good">' + esc(item.answer) + '</span>' +
        '<span class="full">' + esc(item.before) + '<b>' + esc(item.answer) + '</b>' + esc(item.after) + '</span>' +
        '<span class="tip">💡 ' + esc(item.hint) + '</span>';
    }
    if (item.mode === 'participle') {
      return 'had <span class="bad">' + esc(chosen) + '</span> → had <span class="good">' + esc(item.pp) + '</span>' +
        '<span class="full">' + esc(item.inf) + ' – ' + esc(item.past) + ' – <b>' + esc(item.pp) + '</b></span>' +
        '<span class="tip">💡 had + 3rd form</span>';
    }
    return '<span class="bad">' + esc(chosen) + '</span> → <span class="good">' + esc(item.answer) + '</span>' +
      '<span class="full">' + esc(item.before) + '<b>' + esc(item.answer) + '</b>' + esc(item.after) + '</span>' +
      '<span class="tip">💡 past perfect = had + 3rd form</span>';
  }

  function onResult(r) {
    const fb = $('#feedback');
    if (r.ok) {
      popup('+' + r.pts, 'pts');
      if (r.retry) popup('FIXED IT! 💪', 'fixed');
      return;
    }
    fb.className = r.obstacle ? 'obst' : '';
    fb.innerHTML = r.obstacle
      ? (r.obstType === 'cow' ? '🐄 Oops – a cow on the road!' : '🚚 Horn OK please! You hit a truck!') +
        '<span class="tip">Watch the road – and pick an answer lane!</span>'
      : feedbackHtml(r.item, r.chosen);
  }

  function onHud(h) {
    if (!h) return;
    if (h.score !== hud.score) { hud.score = h.score; $('#hScore').textContent = h.score.toLocaleString('de-DE'); }
    if (h.mult !== hud.mult) {
      const el = $('#hMult'); el.textContent = 'x' + h.mult; el.className = 'mult x' + h.mult;
      if (hud.mult > 0 && h.mult > hud.mult) { void el.offsetWidth; el.classList.add('bump'); }
      hud.mult = h.mult;
    }
    if (h.lives !== hud.lives) {
      hud.lives = h.lives;
      let s = ''; const max = Math.max(3, h.lives);
      for (let i = 0; i < max; i++) s += i < h.lives ? '❤️' : '<span class="lost">❤️</span>';
      $('#hHearts').innerHTML = s;
    }
    if (h.kmh !== hud.kmh) { hud.kmh = h.kmh; $('#hSpeed').textContent = h.kmh + ' km/h'; }
    if (h.nitro !== hud.nitro) { hud.nitro = h.nitro; $('#btnNitro').classList.toggle('ready', h.nitro); }
  }

  function onBoss(hp, max, lvl) {
    $('#bossName').textContent = 'MONSOON BOSS · LV ' + lvl;
    $('#bossFill').style.width = (100 * hp / max) + '%';
  }

  /* ---------------- Game Over ---------------- */
  async function onOver(sum) {
    $('#hud').classList.add('hidden');
    const st = myStats();
    const before = st.correct;
    st.correct += sum.correct; st.games += 1;
    const isBest = sum.score > (st.best[sum.mode] || 0);
    if (isBest) st.best[sum.mode] = sum.score;
    store.set(statKey(), st);

    $('#ovScore').textContent = '0';
    $('#ovCorrect').textContent = sum.correct;
    $('#ovWrong').textContent = sum.wrong;
    $('#ovStreak').textContent = sum.bestStreak;
    $('#ovSpeed').textContent = sum.topKmh;
    $('#ovBadge').classList.toggle('hidden', !(isBest && sum.score > 0));
    $('#ovRank').textContent = '';

    // neue Skins?
    const unlocked = G.SKINS.filter((s) => s.need > before && s.need <= st.correct);
    const un = $('#ovUnlock');
    if (unlocked.length) {
      const sk = unlocked[unlocked.length - 1];
      un.innerHTML = '<canvas></canvas><span>NEW RICKSHAW UNLOCKED:<br>' + esc(sk.name) + '! → Garage</span>';
      un.classList.remove('hidden');
      requestAnimationFrame(() => G.drawSkin(un.querySelector('canvas'), sk.id));
    } else un.classList.add('hidden');

    // Fehlerliste
    const ids = [];
    sum.mistakes.forEach((id) => { if (ids.indexOf(id) < 0) ids.push(id); });
    const box = $('#ovMistakes');
    if (!ids.length) {
      box.innerHTML = sum.correct > 0 ? '<p class="perfect">🎯 No grammar mistakes – awesome!</p>' : '';
    } else {
      box.innerHTML = '<h3>📝 Practise these:</h3><ul>' + ids.slice(0, 10).map((id) => '<li>' + itemLine(D.byId[id]) + '</li>').join('') + '</ul>';
    }
    show('over');
    countUp($('#ovScore'), sum.score);

    if (sum.score > 0 || sum.correct > 0) {
      const entry = {
        name: me.name, mode: sum.mode, score: sum.score, correct: sum.correct, wrong: sum.wrong,
        best_streak: sum.bestStreak, skin: me.skin, class_code: me.cls || '',
        mistakes: sum.mistakes.join(',').slice(0, 400),
      };
      const res = await B.submit(entry);
      const t = await B.top(sum.mode, me.cls, 'today', 50);
      const pos = t.rows.findIndex((r) => r.name.toLowerCase() === me.name.toLowerCase());
      const where = (me.cls ? 'class ' + me.cls : 'this game') + (t.online ? '' : ' (this device)');
      if (pos >= 0) $('#ovRank').textContent = '🏆 #' + (pos + 1) + ' today in ' + where;
      if (res.online && !res.ok) $('#ovRank').textContent += ' · ⚠️ offline – saved on this iPad';
    }
  }

  function itemLine(it) {
    if (!it) return '';
    if (it.mode === 'participle') return esc(it.inf) + ' – ' + esc(it.past) + ' – <b>' + esc(it.pp) + '</b> <small>(' + esc(it.de) + ')</small>';
    return esc(it.before) + '<b>' + esc(it.answer) + '</b>' + esc(it.after);
  }

  function countUp(el, target) {
    const t0 = performance.now(), dur = Math.min(1600, 400 + target / 10);
    function step(t) {
      const k = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))).toLocaleString('de-DE');
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  $('#btnAgain').addEventListener('click', () => { A.init(); startGame(lastMode); });

  /* ---------------- Pause ---------------- */
  function doPause() { if (G.pause()) { show('pause'); } }
  $('#btnPause').addEventListener('click', (e) => { e.stopPropagation(); doPause(); });
  $('#btnResume').addEventListener('click', () => { show(null); G.resume(); });
  $('#btnQuit').addEventListener('click', () => { G.quit(); $('#hud').classList.add('hidden'); show('menu'); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) doPause(); });

  /* ---------------- Bestenliste ---------------- */
  function rowHtml(r, highlight) {
    const sk = G.SKINS.find((s) => s.id === r.skin) || G.SKINS[0];
    const col = sk.glow;
    return '<li class="' + (highlight ? 'me' : '') + '"><span class="dot" style="background:' + col + ';color:' + col + '"></span>' +
      '<span class="n">' + esc(r.name) + '</span><span class="sc">' + Number(r.score).toLocaleString('de-DE') + '</span></li>';
  }
  async function renderBoard() {
    $$('#boardTabs button').forEach((b) => b.classList.toggle('on', b.dataset.mode === boardMode));
    $$('#boardRange button').forEach((b) => b.classList.toggle('on', b.dataset.range === boardRange));
    $('#boardClass').textContent = me.cls ? 'Class ' + me.cls : '';
    const list = $('#boardList');
    list.innerHTML = '<li class="empty">Loading…</li>';
    const res = await B.top(boardMode, me.cls, boardRange, 10);
    if (current !== 'board') return;
    list.innerHTML = res.rows.length
      ? res.rows.map((r) => rowHtml(r, r.name.toLowerCase() === (me.name || '').toLowerCase())).join('')
      : '<li class="empty">No scores yet – be the first! 🚀</li>';
    $('#boardNote').textContent = res.online
      ? '🌐 Online leaderboard' + (me.cls ? ' for class ' + me.cls : '')
      : res.error ? '⚠️ No connection – showing scores from this device only.'
        : '📱 Scores from this device only (online leaderboard not set up).';
  }
  $$('#boardTabs button').forEach((b) => b.addEventListener('click', () => { A.sfx.click(); boardMode = b.dataset.mode; renderBoard(); }));
  $$('#boardRange button').forEach((b) => b.addEventListener('click', () => { A.sfx.click(); boardRange = b.dataset.range; renderBoard(); }));

  /* ---------------- Garage ---------------- */
  function renderGarage() {
    const st = myStats();
    $('#garageCount').textContent = '✔ ' + st.correct + ' correct answers';
    const grid = $('#skinGrid');
    grid.innerHTML = G.SKINS.map((s) => {
      const locked = st.correct < s.need;
      return '<button class="skin' + (s.id === me.skin ? ' sel' : '') + (locked ? ' locked' : '') + '" data-skin="' + s.id + '">' +
        '<canvas></canvas><span>' + (locked ? '🔒 ' : '') + esc(s.name) + '</span>' +
        '<small>' + (locked ? s.need + ' correct answers' : s.id === me.skin ? '✔ selected' : 'tap to drive') + '</small></button>';
    }).join('');
    requestAnimationFrame(() => {
      $$('#skinGrid .skin').forEach((el) => G.drawSkin(el.querySelector('canvas'), el.dataset.skin, el.classList.contains('locked')));
    });
    $$('#skinGrid .skin').forEach((el) => el.addEventListener('click', () => {
      if (el.classList.contains('locked')) { A.sfx.wrong(); return; }
      A.sfx.heart(); me.skin = el.dataset.skin; store.set('skin', me.skin); G.setSkin(me.skin); renderGarage();
    }));
  }

  /* ---------------- Lehreransicht ---------------- */
  let tRange = 'today';
  function joinLink(cls) {
    const base = location.origin + location.pathname;
    return cls ? base + '?klasse=' + encodeURIComponent(cls) : base;
  }
  async function refreshTeacher() {
    const cls = cleanClass($('#tClass').value);
    $('#tLink').textContent = joinLink(cls);
    $$('#tRange button').forEach((b) => b.classList.toggle('on', b.dataset.range === tRange));
    const res = await B.recent(cls, tRange);
    if (current !== 'teacher') return;
    const rows = res.rows || [];
    ['waswere', 'participle', 'pastperfect'].forEach((m) => {
      const seen = {}, top = [];
      rows.filter((r) => r.mode === m).sort((a, b) => b.score - a.score).forEach((r) => {
        const k = r.name.toLowerCase(); if (!seen[k]) { seen[k] = 1; top.push(r); }
      });
      $('#t_' + m).innerHTML = top.length ? top.slice(0, 10).map((r) => rowHtml(r, false)).join('') : '<li class="empty">–</li>';
    });
    const counts = {};
    rows.forEach((r) => String(r.mistakes || '').split(',').filter(Boolean).forEach((id) => { counts[id] = (counts[id] || 0) + 1; }));
    const ranked = Object.keys(counts).filter((id) => D.byId[id]).sort((a, b) => counts[b] - counts[a]).slice(0, 12);
    $('#tMistakes').innerHTML = ranked.length
      ? ranked.map((id) => '<li><span class="cnt">' + counts[id] + '×</span>' + itemLine(D.byId[id]) + '</li>').join('')
      : '<li style="list-style:none">Noch keine Fehler gespeichert.</li>';
    const players = {}; rows.forEach((r) => { players[r.name.toLowerCase()] = 1; });
    let corr = 0, wr = 0; rows.forEach((r) => { corr += r.correct || 0; wr += r.wrong || 0; });
    $('#tStats').textContent = rows.length + ' Runden · ' + Object.keys(players).length + ' Spieler · ' +
      (corr + wr ? Math.round(100 * corr / (corr + wr)) : 0) + ' % richtig';
    $('#tNote').textContent = res.online
      ? '🌐 Online-Daten · aktualisiert sich alle 15 Sekunden · ' + new Date().toLocaleTimeString('de-DE')
      : res.error ? '⚠️ Keine Verbindung zur Online-Bestenliste – es werden nur Daten dieses Geräts gezeigt.'
        : '📱 Online-Bestenliste ist nicht eingerichtet (siehe README) – es werden nur Daten dieses Geräts gezeigt.';
  }
  function startTeacher() {
    if (!$('#tClass').value) $('#tClass').value = me.cls || '';
    refreshTeacher();
    if (teacherTimer) clearInterval(teacherTimer);
    teacherTimer = setInterval(refreshTeacher, 15000);
  }
  $('#tClass').addEventListener('change', refreshTeacher);
  $('#tClass').addEventListener('keyup', () => { $('#tLink').textContent = joinLink(cleanClass($('#tClass').value)); });
  $$('#tRange button').forEach((b) => b.addEventListener('click', () => { tRange = b.dataset.range; refreshTeacher(); }));
  $('#tCopy').addEventListener('click', () => {
    const txt = $('#tLink').textContent;
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => { $('#tCopy').textContent = '✔ Kopiert'; setTimeout(() => { $('#tCopy').textContent = 'Kopieren'; }, 1500); });
  });

  /* ---------------- Steuerung: Touch, Maus, Tastatur ---------------- */
  $$('#qOpts button').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); G.toLane(+b.dataset.lane); }));
  $('#btnNitro').addEventListener('pointerdown', (e) => { e.preventDefault(); G.nitro(); });

  const world = $('#world');
  let pd = null;
  world.addEventListener('pointerdown', (e) => { A.init(); pd = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  world.addEventListener('pointerup', (e) => {
    if (!pd) return;
    const dx = e.clientX - pd.x, dy = e.clientY - pd.y; pd = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) G.steer(dx > 0 ? 1 : -1);
    else if (dy < -50 && Math.abs(dy) > Math.abs(dx)) G.nitro();
    else if (Math.abs(dx) < 20 && Math.abs(dy) < 20) G.toLane(Math.min(2, Math.floor(e.clientX / (window.innerWidth / 3))));
  });
  world.addEventListener('pointercancel', () => { pd = null; });
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => e.preventDefault());

  document.addEventListener('keydown', (e) => {
    if (e.target && e.target.tagName === 'INPUT') return;
    const k = e.key;
    if (k === 'ArrowLeft' || k === 'a') G.steer(-1);
    else if (k === 'ArrowRight' || k === 'd') G.steer(1);
    else if (k === '1' || k === '2' || k === '3') G.toLane(+k - 1);
    else if (k === 'ArrowUp' || k === 'w' || k === ' ') { e.preventDefault(); G.nitro(); }
    else if (k === 'Escape' || k === 'p') { if (current === 'pause') { show(null); G.resume(); } else doPause(); }
  });
  document.addEventListener('pointerdown', () => A.init(), { once: true });

  /* ---------------- Start ---------------- */
  G.init(world, {
    question: renderQuestion, lane: renderLane, popup, result: onResult, hud: onHud, boss: onBoss, over: onOver,
  });
  if (params.has('beamer') || params.has('lehrer')) show('teacher');
  else show(me.name ? 'menu' : 'name');
})();
