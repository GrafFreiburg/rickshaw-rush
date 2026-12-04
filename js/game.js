/* RICKSHAW RUSH – Spiel-Engine (Pseudo-3D-Straße auf Canvas) */
window.RR_GAME = (function () {
  'use strict';
  const D = window.RR_DATA, A = window.RR_AUDIO;

  /* ------------------------------------------------------------------ */
  /*  Konstanten                                                         */
  /* ------------------------------------------------------------------ */
  const ZP = 6;          // Tiefe der Rikscha
  const ZSPAWN = 40;     // hier tauchen die Antwort-Tore auf
  const ZDECO = 80;      // Sichtweite für Palmen & Co.
  const FONT = '"Avenir Next Condensed","Avenir Next","Arial Narrow","Helvetica Neue",Arial,sans-serif';
  const LANE_COL = ['#00e5d4', '#ff2e88', '#ffd23f'];
  const HOLI = ['#ff2e88', '#ffd23f', '#00e5d4', '#7b2ff7', '#ff9933', '#39ff14', '#ff4d4d'];

  const MODES = {
    waswere:     { key: 'waswere',     title: 'WAS or WERE?',      sub: 'Mumbai Streets',  theme: 'mumbai',  v0: 5.2, vmax: 12.5, dv: 0.25 },
    participle:  { key: 'participle',  title: 'PARTICIPLE RUSH',   sub: 'Delhi Highway',   theme: 'delhi',   v0: 6.4, vmax: 15,   dv: 0.28 },
    pastperfect: { key: 'pastperfect', title: 'PAST PERFECT BOSS', sub: 'Monsoon Mayhem',  theme: 'monsoon', v0: 4.8, vmax: 10.5, dv: 0.2, boss: true },
  };

  const THEMES = {
    mumbai: {
      sky: ['#1a0533', '#55106b', '#ff2e88', '#ff8a3c', '#ffcf4a'], sun: ['#fff27a', '#ff4f9a'], stars: false,
      far: '#4a1460', near: '#1d0630', windows: '#ffd27a', skyline: 'mumbai',
      ground: ['#2a0838', '#0b0214'], grid: 'rgba(255,46,136,0.33)', glow: 'rgba(255,170,80,0.55)', fog: 'rgba(255,140,90,0.35)',
      side: '#2a1240', road: '#1b1030', road2: '#22153c', rumble: ['#ff2e88', '#ffd23f'], dash: '#ffd23f',
      palm: '#0f3b2a', trunk: '#2a1030', lamp: '#ffd27a', bill: ['#ff2e88', '#7b2ff7'],
    },
    delhi: {
      sky: ['#03021a', '#140a45', '#3a0ca3', '#7209b7', '#f72585'], sun: ['#ffe066', '#f72585'], stars: true,
      far: '#2a1366', near: '#0e0730', windows: '#7df9ff', skyline: 'delhi',
      ground: ['#120a33', '#04020f'], grid: 'rgba(0,229,212,0.35)', glow: 'rgba(247,37,133,0.55)', fog: 'rgba(160,40,200,0.35)',
      side: '#1a1240', road: '#110c26', road2: '#181133', rumble: ['#00e5d4', '#f72585'], dash: '#7df9ff',
      palm: '#0a2c3a', trunk: '#120b30', lamp: '#7df9ff', bill: ['#00b4d8', '#f72585'],
    },
    monsoon: {
      sky: ['#02090d', '#0a222b', '#14424c', '#246166', '#3f8a85'], sun: null, stars: false,
      far: '#123a40', near: '#061418', windows: '#bfffe9', skyline: 'agra', rain: true, boss: true,
      ground: ['#0b2226', '#020809'], grid: 'rgba(80,255,200,0.22)', glow: 'rgba(120,255,220,0.35)', fog: 'rgba(90,160,160,0.35)',
      side: '#0f2428', road: '#0e1a1e', road2: '#132529', rumble: ['#ffd23f', '#1de9b6'], dash: '#e8fff7',
      palm: '#08302a', trunk: '#071a1c', lamp: '#bfffe9', bill: ['#1de9b6', '#0077b6'],
    },
  };

  const SKINS = [
    { id: 'classic', name: 'Mumbai Classic', need: 0,   canopy: '#ffd23f', body: '#178a3e', trim: '#0b0b0b', glow: '#ffd23f' },
    { id: 'neon',    name: 'Neon Pink',      need: 20,  canopy: '#ff2e88', body: '#2a0b3d', trim: '#ff9ad0', glow: '#ff2e88' },
    { id: 'cricket', name: 'Cricket Blue',   need: 50,  canopy: '#1e88ff', body: '#0b2a66', trim: '#ff9933', glow: '#3fa9ff' },
    { id: 'holi',    name: 'Holi Rainbow',   need: 100, canopy: 'rainbow', body: '#ffffff', trim: '#ff2e88', glow: '#ff9933' },
    { id: 'tiger',   name: 'Bengal Tiger',   need: 175, canopy: 'tiger',   body: '#1a1a1a', trim: '#ff8c1a', glow: '#ff8c1a' },
    { id: 'gold',    name: 'Maharaja Gold',  need: 275, canopy: 'gold',    body: '#7a1022', trim: '#ffd700', glow: '#ffd700' },
    { id: 'galaxy',  name: 'Galaxy Rider',   need: 400, canopy: 'galaxy',  body: '#0b0b2a', trim: '#b388ff', glow: '#8a5cff' },
  ];

  const BILLS = ['CHAI ☕ 10₹', 'HAD + 3rd FORM', 'MANGO LASSI', 'HORN OK PLEASE', 'GO · WENT · GONE',
    'I WAS · WE WERE', 'IPL FINAL', 'NAMASTE MUMBAI', 'SAMOSA KING', 'EAT · ATE · EATEN', 'BOLLYWOOD NIGHTS',
    'SEE · SAW · SEEN', 'YOU WERE AWESOME', 'DIWALI SALE'];

  /* ------------------------------------------------------------------ */
  /*  Helfer                                                             */
  /* ------------------------------------------------------------------ */
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function hexA(hex, a) {
    const h = hex.replace('#', ''); const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16);
    return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function mulberry(seed) {
    return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function rrect(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }

  /* ------------------------------------------------------------------ */
  /*  Zustand                                                            */
  /* ------------------------------------------------------------------ */
  let cv, ctx, W = 0, H = 0, DPR = 1, qualityCap = 2;
  const V = { F: 0, cx: 0, hy: 0, camH: 0, laneW: 0, playerY: 0, camX: 0 };
  let hooks = {};
  let theme = THEMES.mumbai, themeKey = 'mumbai', sky = null;
  let state = 'attract';
  let S = null;              // aktueller Lauf
  let runId = 0;
  let skin = SKINS[0];
  let T = 0, lastT = 0, worldV = 0, dist = 0;
  let decos = [], parts = [], bolts = [], drops = [];
  let nextDeco = 0, decoSide = 1;
  let shake = 0, flashA = 0, flashCol = '#fff', lightningT = 4;
  const player = { lane: 0, x: 0, tilt: 0, spin: 0, puffT: 0 };
  let attractT = 1, slowFrames = 0, fpsChecked = false;

  /* ------------------------------------------------------------------ */
  /*  Projektion                                                         */
  /* ------------------------------------------------------------------ */
  function P(X, z) {
    const s = V.F / z;
    return { x: V.cx + (X - V.camX) * s, y: V.hy + V.camH * s, s };
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, qualityCap);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const portrait = H > W;
    V.hy = Math.round(H * (portrait ? 0.43 : 0.45));
    V.laneW = Math.min(W * 0.28, H * 0.29);
    V.playerY = H * 0.94;
    V.F = V.laneW * ZP;
    V.camH = (V.playerY - V.hy) / V.laneW;
    V.cx = W / 2;
    buildSky();
    drops = [];
    for (let i = 0; i < 140; i++) drops.push({ x: Math.random() * W, y: Math.random() * H, l: rnd(10, 26), v: rnd(700, 1100) });
  }

  /* ------------------------------------------------------------------ */
  /*  Himmel + Skyline (einmal vorgerendert)                             */
  /* ------------------------------------------------------------------ */
  function archPath(c, cx, by, hw, h) {
    c.beginPath(); c.moveTo(cx - hw, by); c.lineTo(cx - hw, by - h + hw);
    c.arc(cx, by - h + hw, hw, Math.PI, 0); c.lineTo(cx + hw, by); c.closePath();
  }
  function onion(c, cx, by, r, h) {
    c.beginPath(); c.moveTo(cx - r * 0.8, by);
    c.bezierCurveTo(cx - r * 1.4, by - h * 0.35, cx - r * 0.9, by - h * 0.8, cx, by - h);
    c.bezierCurveTo(cx + r * 0.9, by - h * 0.8, cx + r * 1.4, by - h * 0.35, cx + r * 0.8, by);
    c.closePath(); c.fill();
  }
  function cut(c, fn) { c.globalCompositeOperation = 'destination-out'; fn(); c.globalCompositeOperation = 'source-over'; }

  function gateway(c, cx, by, u) {
    c.fillRect(cx - 1.3 * u, by - 1.0 * u, 2.6 * u, 1.0 * u);
    c.fillRect(cx - 0.8 * u, by - 1.22 * u, 1.6 * u, 0.24 * u);
    c.beginPath(); c.ellipse(cx, by - 1.22 * u, 0.36 * u, 0.24 * u, 0, Math.PI, 0); c.fill();
    [-1.2, -0.62, 0.62, 1.2].forEach((k) => {
      c.fillRect(cx + k * u - 0.1 * u, by - 1.45 * u, 0.2 * u, 0.5 * u);
      onion(c, cx + k * u, by - 1.44 * u, 0.1 * u, 0.2 * u);
    });
    cut(c, () => {
      archPath(c, cx, by, 0.3 * u, 0.82 * u); c.fill();
      archPath(c, cx - 0.92 * u, by, 0.13 * u, 0.48 * u); c.fill();
      archPath(c, cx + 0.92 * u, by, 0.13 * u, 0.48 * u); c.fill();
      archPath(c, cx - 0.92 * u, by - 0.62 * u, 0.08 * u, 0.24 * u); c.fill();
      archPath(c, cx + 0.92 * u, by - 0.62 * u, 0.08 * u, 0.24 * u); c.fill();
    });
  }
  function indiaGate(c, cx, by, u) {
    c.fillRect(cx - 0.55 * u, by - 2.0 * u, 1.1 * u, 2.0 * u);
    c.fillRect(cx - 0.63 * u, by - 2.16 * u, 1.26 * u, 0.18 * u);
    c.fillRect(cx - 0.42 * u, by - 2.42 * u, 0.84 * u, 0.27 * u);
    c.fillRect(cx - 0.3 * u, by - 2.54 * u, 0.6 * u, 0.13 * u);
    c.beginPath(); c.ellipse(cx, by - 2.53 * u, 0.2 * u, 0.1 * u, 0, Math.PI, 0); c.fill();
    cut(c, () => { archPath(c, cx, by, 0.24 * u, 1.35 * u); c.fill(); });
  }
  function qutub(c, cx, by, u) {
    c.beginPath(); c.moveTo(cx - 0.2 * u, by); c.lineTo(cx - 0.09 * u, by - 3.1 * u);
    c.lineTo(cx + 0.09 * u, by - 3.1 * u); c.lineTo(cx + 0.2 * u, by); c.closePath(); c.fill();
    [1.0, 1.8, 2.4, 2.9].forEach((k) => { const w = 0.2 - k * 0.035; c.fillRect(cx - (w + 0.05) * u, by - k * u, (w + 0.05) * 2 * u, 0.06 * u); });
    onion(c, cx, by - 3.1 * u, 0.08 * u, 0.18 * u);
  }
  function taj(c, cx, by, u) {
    c.fillRect(cx - 2.1 * u, by - 0.18 * u, 4.2 * u, 0.18 * u);
    c.fillRect(cx - 1.0 * u, by - 0.95 * u, 2.0 * u, 0.78 * u);
    c.fillRect(cx - 0.42 * u, by - 1.12 * u, 0.84 * u, 0.95 * u);
    c.fillRect(cx - 0.4 * u, by - 1.32 * u, 0.8 * u, 0.22 * u);
    onion(c, cx, by - 1.3 * u, 0.55 * u, 1.05 * u);
    c.fillRect(cx - 0.015 * u, by - 2.6 * u, 0.03 * u, 0.3 * u);
    [-0.72, 0.72].forEach((k) => {
      c.fillRect(cx + k * u - 0.13 * u, by - 1.12 * u, 0.26 * u, 0.18 * u);
      onion(c, cx + k * u, by - 1.1 * u, 0.16 * u, 0.32 * u);
    });
    [-1.85, 1.85].forEach((k) => {
      c.fillRect(cx + k * u - 0.07 * u, by - 1.85 * u, 0.14 * u, 1.68 * u);
      c.fillRect(cx + k * u - 0.11 * u, by - 1.2 * u, 0.22 * u, 0.05 * u);
      c.fillRect(cx + k * u - 0.11 * u, by - 1.6 * u, 0.22 * u, 0.05 * u);
      onion(c, cx + k * u, by - 1.84 * u, 0.1 * u, 0.22 * u);
    });
    cut(c, () => {
      archPath(c, cx, by - 0.18 * u, 0.22 * u, 0.8 * u); c.fill();
      [-0.7, 0.7].forEach((k) => {
        archPath(c, cx + k * u, by - 0.18 * u, 0.1 * u, 0.32 * u); c.fill();
        archPath(c, cx + k * u, by - 0.58 * u, 0.1 * u, 0.3 * u); c.fill();
      });
    });
  }
  function palmSil(c, x, by, h, lean) {
    c.lineCap = 'round'; c.lineWidth = h * 0.06;
    c.beginPath(); c.moveTo(x, by); c.quadraticCurveTo(x + lean * 0.2 * h, by - h * 0.5, x + lean * 0.35 * h, by - h); c.stroke();
    const tx = x + lean * 0.35 * h, ty = by - h;
    c.lineWidth = h * 0.05;
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI + i * (Math.PI / 6);
      c.beginPath(); c.moveTo(tx, ty);
      c.quadraticCurveTo(tx + Math.cos(a) * h * 0.3, ty - h * 0.12, tx + Math.cos(a) * h * 0.45, ty + Math.abs(Math.sin(a)) * h * 0.05 + h * 0.15);
      c.stroke();
    }
  }

  function buildSky() {
    const th = theme;
    const w = Math.ceil(W + 160), h = Math.ceil(V.hy + 2);
    sky = document.createElement('canvas');
    sky.width = Math.ceil(w * DPR); sky.height = Math.ceil(h * DPR);
    const c = sky.getContext('2d'); c.scale(DPR, DPR);
    const rand = mulberry(themeKey.length * 977 + 13);
    // Verlauf
    const g = c.createLinearGradient(0, 0, 0, h);
    th.sky.forEach((col, i) => g.addColorStop(i / (th.sky.length - 1), col));
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (th.stars) {
      for (let i = 0; i < 140; i++) {
        c.fillStyle = 'rgba(255,255,255,' + (0.3 + rand() * 0.7) + ')';
        const r = rand() * 1.4 + 0.3; c.beginPath(); c.arc(rand() * w, rand() * h * 0.7, r, 0, 7); c.fill();
      }
    }
    // Sonne mit Streifen
    if (th.sun) {
      const R = Math.min(W, H) * 0.17, scx = w / 2, scy = h - R * 0.42;
      const glow = c.createRadialGradient(scx, scy, R * 0.6, scx, scy, R * 2.2);
      glow.addColorStop(0, hexA(th.sun[1], 0.45)); glow.addColorStop(1, hexA(th.sun[1], 0));
      c.fillStyle = glow; c.fillRect(0, 0, w, h);
      const sc = document.createElement('canvas'); sc.width = Math.ceil(R * 2 * DPR); sc.height = Math.ceil(R * 2 * DPR);
      const s = sc.getContext('2d'); s.scale(DPR, DPR);
      const sg = s.createLinearGradient(0, 0, 0, R * 2); sg.addColorStop(0, th.sun[0]); sg.addColorStop(1, th.sun[1]);
      s.fillStyle = sg; s.beginPath(); s.arc(R, R, R, 0, 7); s.fill();
      s.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 8; i++) { const yy = R * 1.0 + i * R * 0.13; s.fillRect(0, yy, R * 2, 1.5 + i * 1.6); }
      c.drawImage(sc, scx - R, scy - R, R * 2, R * 2);
    }
    // ferne Skyline
    let x = 0;
    c.fillStyle = th.far;
    while (x < w) {
      const bw = 18 + rand() * 46, bh = H * (0.03 + rand() * 0.09);
      c.fillRect(x, h - bh, bw, bh); x += bw + rand() * 6;
    }
    // nahe Ebene mit Wahrzeichen
    const L = document.createElement('canvas'); L.width = sky.width; L.height = sky.height;
    const l = L.getContext('2d'); l.scale(DPR, DPR); l.fillStyle = th.near; l.strokeStyle = th.near;
    const u = Math.min(W, H) * 0.075;
    if (th.skyline === 'mumbai') {
      x = 0;
      while (x < w) {
        const bw = 22 + rand() * 40, bh = H * (0.05 + rand() * (rand() < 0.25 ? 0.2 : 0.1));
        if (Math.abs(x - w * 0.72) > u * 1.8) {
          l.fillRect(x, h - bh, bw, bh);
          l.fillStyle = hexA(th.windows, 0.55);
          for (let yy = h - bh + 6; yy < h - 6; yy += 9) for (let xx = x + 4; xx < x + bw - 4; xx += 8) if (rand() < 0.35) l.fillRect(xx, yy, 3, 4);
          l.fillStyle = th.near;
        }
        x += bw + rand() * 18;
      }
      gateway(l, w * 0.72, h, u);
      palmSil(l, w * 0.12, h, u * 1.6, 1); palmSil(l, w * 0.16, h, u * 1.3, -1); palmSil(l, w * 0.9, h, u * 1.5, -1);
    } else if (th.skyline === 'delhi') {
      x = 0;
      while (x < w) {
        const bw = 26 + rand() * 50, bh = H * (0.03 + rand() * 0.06);
        l.fillRect(x, h - bh, bw, bh);
        l.fillStyle = hexA(th.windows, 0.5);
        for (let yy = h - bh + 5; yy < h - 5; yy += 8) for (let xx = x + 4; xx < x + bw - 4; xx += 9) if (rand() < 0.3) l.fillRect(xx, yy, 3, 3);
        l.fillStyle = th.near;
        x += bw + rand() * 10;
      }
      indiaGate(l, w * 0.33, h, u); qutub(l, w * 0.78, h, u * 0.95);
    } else {
      x = 0;
      while (x < w) { const r = 10 + rand() * 26; l.beginPath(); l.arc(x, h, r, Math.PI, 0); l.fill(); x += r * 1.2; }
      taj(l, w * 0.5, h, u * 1.15);
      palmSil(l, w * 0.08, h, u * 1.4, 1); palmSil(l, w * 0.94, h, u * 1.5, -1);
    }
    c.drawImage(L, 0, 0, w, h);
  }

  /* ------------------------------------------------------------------ */
  /*  Deko am Straßenrand                                                */
  /* ------------------------------------------------------------------ */
  function spawnDeco(z) {
    decoSide = -decoSide;
    const r = Math.random();
    const type = r < 0.46 ? 'palm' : r < 0.82 ? 'lamp' : 'bill';
    decos.push({ z, side: decoSide, type, X: decoSide * (type === 'bill' ? 3.0 : 2.15 + Math.random() * 0.5), text: pick(BILLS), seed: Math.random() });
  }
  function resetDecos() {
    decos = []; nextDeco = 0;
    for (let z = 3; z < ZDECO; z += 2.6) spawnDeco(z);
  }

  /* ------------------------------------------------------------------ */
  /*  Lauf starten / Fragen                                              */
  /* ------------------------------------------------------------------ */
  function setTheme(key) {
    themeKey = key; theme = THEMES[key];
    if (W) buildSky();
  }

  function newRun(modeKey) {
    const M = MODES[modeKey];
    runId++;
    S = {
      id: runId, M, mode: modeKey, v: M.v0, score: 0, lives: 3, streak: 0, bestStreak: 0,
      correct: 0, wrong: 0, asked: 0, mistakes: [], recent: [], retry: [],
      gate: null, gapT: 0.4, slowT: 0, countT: 3.2, lastCount: 4, topKmh: 0,
      boss: M.boss ? { hp: 8, max: 8, lvl: 1, hitT: 0, x: 0, y: 0 } : null,
      level: 1, crashV: 0, spinDir: 1, fixed: 0,
    };
    player.lane = 0; player.x = 0; player.spin = 0;
    setTheme(M.theme);
    resetDecos(); parts = []; bolts = [];
    state = 'countdown';
    hooks.hud && hooks.hud(hudInfo());
    if (S.boss) hooks.boss && hooks.boss(S.boss.hp, S.boss.max, S.boss.lvl);
  }

  function pickItem() {
    for (let i = 0; i < S.retry.length; i++) {
      if (S.retry[i].due <= S.asked) { const r = S.retry.splice(i, 1)[0]; return { item: r.item, retry: true }; }
    }
    const pool = D[S.mode];
    const tier = Math.min(3, Math.floor(S.correct / 7));
    const WT = [[1, 0.25, 0], [1, 0.8, 0.3], [0.7, 1, 0.7], [0.5, 1, 1.1]][tier];
    const cand = pool.filter((it) => S.recent.indexOf(it.id) < 0);
    let total = 0; cand.forEach((it) => { total += WT[it.lvl - 1]; });
    let r = Math.random() * total;
    for (const it of cand) { r -= WT[it.lvl - 1]; if (r <= 0) return { item: it, retry: false }; }
    return { item: cand[cand.length - 1], retry: false };
  }

  function spawnGate() {
    const { item, retry } = pickItem();
    S.recent.push(item.id); if (S.recent.length > 14) S.recent.shift();
    S.asked++;
    const texts = shuffle(item.options.slice());
    let lanes;
    if (texts.length === 2) {
      const ob = Math.floor(Math.random() * 3);
      lanes = [0, 1, 2].map((i) => (i === ob ? { kind: 'obst', type: Math.random() < 0.55 ? 'cow' : 'truck' } : { kind: 'opt', text: texts.shift() }));
    } else {
      lanes = texts.map((t) => ({ kind: 'opt', text: t }));
    }
    lanes.forEach((L) => { if (L.kind === 'opt') L.correct = L.text === item.answer; });
    S.gate = { z: ZSPAWN, item, lanes, retry, nitro: false, nitroFrac: 0, resolved: false, fade: 0, chosen: -1 };
    hooks.question && hooks.question(item, lanes, retry);
    hooks.lane && hooks.lane(player.lane + 1);
  }

  function multFor(streak) { return streak >= 15 ? 5 : streak >= 10 ? 4 : streak >= 6 ? 3 : streak >= 3 ? 2 : 1; }

  function resolveGate() {
    const g = S.gate, M = S.M;
    g.resolved = true; g.fade = 0.3;
    const li = player.lane + 1; g.chosen = li;
    const L = g.lanes[li];
    const bp = P(player.lane, ZP + 0.5);
    const bx = bp.x, by = bp.y - 0.62 * bp.s;

    if (L.kind === 'opt' && L.correct) {
      const oldMult = multFor(S.streak);
      S.correct++; S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak);
      const mult = multFor(S.streak);
      let pts = 100 + Math.round(100 * (S.v - M.v0) / (M.vmax - M.v0));
      if (g.nitro) pts += Math.round(150 * g.nitroFrac);
      pts *= mult;
      if (g.retry) { pts += 50; S.fixed++; }
      S.score += pts;
      S.v = Math.min(M.vmax, S.v + M.dv);
      holi(bx, by, bp.s);
      A.sfx.correct(S.streak); if (g.retry) A.sfx.fixed();
      hooks.result && hooks.result({ ok: true, pts, item: g.item, retry: g.retry, mult });
      if (mult > oldMult) hooks.popup && hooks.popup('COMBO x' + mult, 'combo');
      if (S.streak % 10 === 0) {
        if (S.lives < 5) { S.lives++; A.sfx.heart(); hooks.popup && hooks.popup('+1 ❤ EXTRA LIFE', 'heart'); }
      }
      if (S.correct % 10 === 0) {
        S.level++; A.sfx.levelup(); hooks.popup && hooks.popup('LEVEL ' + S.level, 'level');
      }
      if (S.boss) bossHit(bx, by, g.nitro ? 2 : 1);
      S.gapT = 0.7;
    } else {
      const obstacle = L.kind === 'obst';
      S.streak = 0; S.lives--;
      if (!obstacle) { S.wrong++; S.mistakes.push(g.item.id); }
      S.retry.push({ item: g.item, due: S.asked + 3 + Math.floor(Math.random() * 3) });
      S.v = Math.max(M.v0, S.v - 3 * M.dv);
      shake = 16; flashA = 0.45; flashCol = '#ff1f4b';
      crack(bx, by, bp.s);
      A.sfx.wrong();
      if (S.boss && !obstacle) { S.boss.hp = Math.min(S.boss.max, S.boss.hp + 1); hooks.boss && hooks.boss(S.boss.hp, S.boss.max, S.boss.lvl); }
      hooks.result && hooks.result({ ok: false, obstacle, obstType: L.type, chosen: L.text, item: g.item });
      S.slowT = 0.9;
      S.gapT = obstacle ? 1.6 : 2.6;
      if (S.lives <= 0) gameOver();
    }
  }

  function bossHit(x, y, dmg) {
    const b = S.boss;
    b.hp -= dmg; b.hitT = 0.25;
    bolts.push(makeBolt(x, y, b.x, b.y));
    A.sfx.boss();
    if (b.hp <= 0) {
      const bonus = 1000 * b.lvl;
      S.score += bonus;
      hooks.popup && hooks.popup('BOSS DEFEATED! +' + bonus, 'boss');
      for (let i = 0; i < 6; i++) holi(b.x + rnd(-80, 80), b.y + rnd(-40, 40), V.laneW * 0.8);
      b.lvl++; b.max = 8 + 2 * (b.lvl - 1); b.hp = b.max;
      S.v = Math.min(S.M.vmax, S.v + S.M.dv * 2);
      flashA = 0.6; flashCol = '#ffffff';
    }
    hooks.boss && hooks.boss(Math.max(0, b.hp), b.max, b.lvl);
  }

  function gameOver() {
    state = 'crashing';
    S.crashV = S.v; S.spinDir = Math.random() < 0.5 ? -1 : 1;
    A.stopMusic(); A.sfx.crash(); shake = 22;
    const id = S.id;
    setTimeout(() => {
      if (!S || S.id !== id || state !== 'crashing') return;
      state = 'over'; A.sfx.over();
      hooks.over && hooks.over(summary());
    }, 1600);
  }

  function summary() {
    return {
      mode: S.mode, score: S.score, correct: S.correct, wrong: S.wrong, bestStreak: S.bestStreak,
      topKmh: S.topKmh, mistakes: S.mistakes.slice(), fixed: S.fixed, bossLvl: S.boss ? S.boss.lvl : 0,
    };
  }

  function hudInfo() {
    if (!S) return null;
    return { score: S.score, mult: multFor(S.streak), lives: S.lives, streak: S.streak,
      kmh: Math.round(worldV * 9), nitro: !!(S.gate && !S.gate.resolved && !S.gate.nitro && state === 'play') };
  }

  /* ------------------------------------------------------------------ */
  /*  Partikel                                                           */
  /* ------------------------------------------------------------------ */
  function holi(x, y, s) {
    for (let i = 0; i < 70; i++) {
      const a = Math.random() * Math.PI * 2, sp = (0.4 + Math.random()) * s * 3;
      parts.push({ k: 'dot', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - s * 1.4, g: s * 3, life: rnd(0.6, 1.2), max: 1.2, r: rnd(0.02, 0.06) * s, col: pick(HOLI) });
    }
    for (let i = 0; i < 7; i++) {
      const a = Math.random() * Math.PI * 2;
      parts.push({ k: 'cloud', x: x + Math.cos(a) * s * 0.2, y: y + Math.sin(a) * s * 0.15, vx: Math.cos(a) * s * 0.8, vy: Math.sin(a) * s * 0.5 - s * 0.3, g: 0, life: 0.9, max: 0.9, r: s * 0.25, r2: s * rnd(0.7, 1.1), col: pick(HOLI) });
    }
  }
  function crack(x, y, s) {
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * Math.PI * 2, sp = (0.5 + Math.random()) * s * 2.5;
      parts.push({ k: 'shard', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - s, g: s * 5, life: rnd(0.5, 0.9), max: 0.9, r: rnd(0.04, 0.09) * s, col: Math.random() < 0.5 ? '#ff1f4b' : '#ffffff', rot: Math.random() * 6, vr: rnd(-12, 12) });
    }
  }
  function makeBolt(x0, y0, x1, y1) {
    const pts = [[x0, y0]]; const n = 9;
    for (let i = 1; i < n; i++) { const t = i / n; pts.push([x0 + (x1 - x0) * t + rnd(-25, 25), y0 + (y1 - y0) * t + rnd(-12, 12)]); }
    pts.push([x1, y1]);
    return { pts, life: 0.35 };
  }

  /* ------------------------------------------------------------------ */
  /*  Update                                                             */
  /* ------------------------------------------------------------------ */
  function update(dt) {
    T += dt;
    let ts = 1;
    if (S && S.slowT > 0) { S.slowT -= dt; ts = 0.3; }
    const sdt = dt * ts;

    let v;
    if (state === 'attract') v = 4.2;
    else if (state === 'countdown') v = S.v * clamp(0.25 + (3.2 - S.countT) / 3, 0.25, 1);
    else if (state === 'play') v = S.v * (S.gate && S.gate.nitro && !S.gate.resolved ? 4 : 1);
    else if (state === 'crashing') { S.crashV *= Math.pow(0.25, dt); v = S.crashV; }
    else v = 1.2;
    worldV = v;
    const dz = v * sdt;
    dist += dz;

    if (state === 'countdown') {
      S.countT -= dt;
      const n = Math.ceil(S.countT);
      if (n !== S.lastCount) {
        S.lastCount = n;
        if (n > 0) { hooks.popup && hooks.popup(String(n), 'count'); A.sfx.count(false); }
        else {
          hooks.popup && hooks.popup('GO!', 'count go'); A.sfx.count(true);
          state = 'play'; S.gapT = 0.15; A.startMusic();
        }
      }
    }

    if (S && S.gate && S.gate.resolved) {
      const g = S.gate; g.fade -= dt; g.z -= dz; if (g.fade <= 0) S.gate = null;
    }
    if (state === 'play') {
      const g = S.gate;
      if (g && !g.resolved) { g.z -= dz; if (g.z <= ZP + 0.5) resolveGate(); }
      if (state === 'play' && (!S.gate || S.gate.resolved)) {
        S.gapT -= dt;
        if (S.gapT <= 0 && !S.gate) spawnGate();
      }
      S.topKmh = Math.max(S.topKmh, Math.round(S.v * 9));
      const nitroOn = S.gate && S.gate.nitro && !S.gate.resolved;
      A.setMusic(nitroOn || S.streak >= 10 ? 2 : S.streak >= 3 ? 1 : 0, 108 + 30 * (S.v - S.M.v0) / (S.M.vmax - S.M.v0));
    }

    // Spieler
    if (state === 'attract') {
      attractT -= dt;
      if (attractT <= 0) { player.lane = pick([-1, 0, 1]); attractT = rnd(1, 2.6); }
    }
    player.x += (player.lane - player.x) * Math.min(1, dt * 13);
    player.tilt = (player.lane - player.x) * 0.22;
    if (state === 'crashing') player.spin += dt * 8 * S.spinDir * clamp(S.crashV / 4, 0.2, 1.5);
    V.camX = player.x * 0.35;

    // Auspuff
    player.puffT -= dt;
    if (player.puffT <= 0 && state !== 'over') {
      player.puffT = 0.07;
      const p = P(player.x, ZP), s = p.s;
      parts.push({ k: 'puff', x: p.x - s * 0.22, y: p.y - s * 0.12, vx: rnd(-20, 20), vy: rnd(10, 40), g: 0, life: 0.5, max: 0.5, r: s * 0.04, r2: s * 0.14, col: 'rgba(220,220,255,0.25)' });
    }

    // Deko
    for (const d of decos) d.z -= dz;
    decos = decos.filter((d) => d.z > 1.4);
    nextDeco -= dz;
    while (nextDeco <= 0) { spawnDeco(ZDECO + nextDeco); nextDeco += 2.6; }

    // Partikel
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.life -= dt; if (p.vr) p.rot += p.vr * dt; }
    parts = parts.filter((p) => p.life > 0);
    if (parts.length > 600) parts.splice(0, parts.length - 600);
    for (const b of bolts) b.life -= dt;
    bolts = bolts.filter((b) => b.life > 0);

    if (theme.rain) {
      for (const d of drops) { d.y += d.v * dt; d.x -= d.v * 0.25 * dt; if (d.y > H) { d.y = -20; d.x = Math.random() * (W + 200); } }
      lightningT -= dt;
      if (lightningT <= 0) { flashA = 0.5; flashCol = '#d8fbff'; lightningT = rnd(5, 11); if (state !== 'attract') A.sfx.thunder(); }
    }
    if (S && S.boss) S.boss.hitT -= dt;
    shake *= Math.pow(0.02, dt);
    flashA = Math.max(0, flashA - dt * 2.2);

    if (S && state !== 'attract') hooks.hud && hooks.hud(hudInfo());
  }

  /* ------------------------------------------------------------------ */
  /*  Zeichnen                                                           */
  /* ------------------------------------------------------------------ */
  function quad(x0, x1, z0, z1, col) {
    const a = P(x0, z0), b = P(x1, z0), c = P(x1, z1), d = P(x0, z1);
    ctx.fillStyle = col; ctx.beginPath();
    ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath(); ctx.fill();
  }

  function drawGround() {
    const g = ctx.createLinearGradient(0, V.hy, 0, H);
    g.addColorStop(0, theme.ground[0]); g.addColorStop(1, theme.ground[1]);
    ctx.fillStyle = g; ctx.fillRect(0, V.hy, W, H - V.hy);
    ctx.strokeStyle = theme.grid; ctx.lineWidth = 1.2; ctx.beginPath();
    const step = 4, off = dist % step;
    for (let z = step - off; z < 160; z += step) {
      if (z < 1) continue; const y = V.hy + V.camH * V.F / z; ctx.moveTo(0, y); ctx.lineTo(W, y);
    }
    for (const X of [-40, -24, -15, -9.5, -6, -3.8, 3.8, 6, 9.5, 15, 24, 40]) {
      const a = P(X, 1.2), b = P(X, 400); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
    }
    ctx.stroke();
  }

  function drawRoad() {
    quad(-2.5, -1.5, 1, 500, theme.side); quad(1.5, 2.5, 1, 500, theme.side);
    quad(-1.5, 1.5, 1, 500, theme.road);
    const seg = 2.2, off = dist % (seg * 2);
    for (let z0 = 1 - off; z0 < 120; z0 += seg * 2) {
      const zb = z0 + seg; if (zb + seg <= 1) continue;
      const za = Math.max(1, z0);
      if (zb > 1) {
        quad(-1.5, 1.5, za, zb, theme.road2);
        quad(-1.64, -1.5, za, zb, theme.rumble[0]); quad(1.5, 1.64, za, zb, theme.rumble[0]);
        quad(-0.53, -0.47, za, Math.max(za, z0 + seg * 0.85), theme.dash); quad(0.47, 0.53, za, Math.max(za, z0 + seg * 0.85), theme.dash);
      }
      const zc = Math.max(1, zb);
      quad(-1.64, -1.5, zc, zb + seg, theme.rumble[1]); quad(1.5, 1.64, zc, zb + seg, theme.rumble[1]);
    }
    // Horizont-Leuchten + Dunst
    const fh = (V.playerY - V.hy) * 0.3;
    const fg = ctx.createLinearGradient(0, V.hy, 0, V.hy + fh);
    fg.addColorStop(0, theme.fog); fg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fg; ctx.fillRect(0, V.hy, W, fh);
    const hg = ctx.createLinearGradient(0, V.hy - 26, 0, V.hy + 10);
    hg.addColorStop(0, 'rgba(0,0,0,0)'); hg.addColorStop(0.75, theme.glow); hg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hg; ctx.fillRect(0, V.hy - 26, W, 36);
  }

  function decoAlpha(z) { return clamp((ZDECO - z) / 14, 0, 1); }

  function drawPalm(d) {
    const p = P(d.X, d.z), s = p.s, side = d.side;
    ctx.globalAlpha = decoAlpha(d.z);
    const h = 2.5 * s, tx = p.x + side * 0.4 * s, ty = p.y - h;
    ctx.lineCap = 'round';
    ctx.strokeStyle = theme.trunk; ctx.lineWidth = Math.max(1, 0.13 * s);
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo(p.x + side * 0.05 * s, p.y - h * 0.55, tx, ty); ctx.stroke();
    ctx.strokeStyle = theme.palm; ctx.lineWidth = Math.max(1, 0.1 * s);
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI + (i + 0.5) * (Math.PI / 8) * 1.0 + Math.sin(T * 1.5 + d.seed * 9 + i) * 0.04;
      const ex = tx + Math.cos(a) * 1.0 * s, ey = ty + Math.abs(Math.sin(a)) * -0.15 * s + 0.45 * s * (1 - Math.abs(Math.sin(a)));
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + Math.cos(a) * 0.6 * s, ty - 0.35 * s * Math.abs(Math.sin(a)) - 0.12 * s, ex, ey); ctx.stroke();
    }
    ctx.fillStyle = '#3b2412';
    ctx.beginPath(); ctx.arc(tx - 0.07 * s, ty + 0.06 * s, 0.07 * s, 0, 7); ctx.arc(tx + 0.07 * s, ty + 0.07 * s, 0.07 * s, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawLamp(d) {
    const p = P(d.X, d.z), s = p.s, side = d.side;
    const a = decoAlpha(d.z);
    ctx.globalAlpha = a;
    const top = p.y - 2.7 * s, armX = p.x - side * 0.55 * s;
    ctx.strokeStyle = '#2a2140'; ctx.lineWidth = Math.max(1, 0.06 * s); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, top); ctx.quadraticCurveTo(p.x, top - 0.12 * s, armX, top - 0.05 * s); ctx.stroke();
    const gr = ctx.createRadialGradient(armX, top + 0.05 * s, 0, armX, top + 0.05 * s, 0.9 * s);
    gr.addColorStop(0, hexA(theme.lamp, 0.85)); gr.addColorStop(0.15, hexA(theme.lamp, 0.4)); gr.addColorStop(1, hexA(theme.lamp, 0));
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(armX, top + 0.05 * s, 0.9 * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(armX, top + 0.02 * s, 0.12 * s, 0.045 * s, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawBill(d) {
    const p = P(d.X, d.z), s = p.s;
    ctx.globalAlpha = decoAlpha(d.z);
    const bw = 1.9 * s, bh = 0.85 * s, by = p.y - 2.3 * s;
    ctx.fillStyle = '#1c1430';
    ctx.fillRect(p.x - bw * 0.3, by, Math.max(1, 0.06 * s), p.y - by); ctx.fillRect(p.x + bw * 0.3, by, Math.max(1, 0.06 * s), p.y - by);
    const g = ctx.createLinearGradient(p.x - bw / 2, 0, p.x + bw / 2, 0);
    g.addColorStop(0, theme.bill[0]); g.addColorStop(1, theme.bill[1]);
    rrect(ctx, p.x - bw / 2, by - bh / 2, bw, bh, bh * 0.12); ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = Math.max(1, s * 0.04); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.stroke();
    if (s > 6) {
      let fs = bh * 0.34; ctx.font = '900 ' + fs + 'px ' + FONT;
      const tw = ctx.measureText(d.text).width; if (tw > bw * 0.88) { fs *= bw * 0.88 / tw; ctx.font = '900 ' + fs + 'px ' + FONT; }
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(d.text, p.x, by + fs * 0.05);
    }
    ctx.globalAlpha = 1;
  }

  function drawBoard(L, X, z, alpha, col) {
    const p = P(X, z), s = p.s;
    const bw = 0.92 * s, bh = 0.5 * s, cy = p.y - 0.64 * s;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = col;
    const pw = Math.max(1, 0.035 * s);
    ctx.fillRect(p.x - bw * 0.4, cy, pw, p.y - cy); ctx.fillRect(p.x + bw * 0.4 - pw, cy, pw, p.y - cy);
    rrect(ctx, p.x - bw / 2, cy - bh / 2, bw, bh, bh * 0.22);
    ctx.fillStyle = 'rgba(14,6,34,0.9)'; ctx.fill();
    ctx.strokeStyle = col;
    ctx.globalAlpha = alpha * 0.3; ctx.lineWidth = Math.max(3, s * 0.1); ctx.stroke();
    ctx.globalAlpha = alpha; ctx.lineWidth = Math.max(1.5, s * 0.035); ctx.stroke();
    let fs = bh * 0.54; ctx.font = '800 ' + fs + 'px ' + FONT;
    const tw = ctx.measureText(L.text).width;
    if (tw > bw * 0.86) { fs *= bw * 0.86 / tw; ctx.font = '800 ' + fs + 'px ' + FONT; }
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(L.text, p.x, cy + fs * 0.04);
    ctx.globalAlpha = 1;
  }

  function drawCow(X, z, alpha) {
    const p = P(X, z), s = p.s;
    ctx.globalAlpha = alpha;
    const cx = p.x, gy = p.y;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(cx, gy, 0.45 * s, 0.07 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#f4efe6';
    ctx.beginPath(); ctx.ellipse(cx - 0.05 * s, gy - 0.25 * s, 0.38 * s, 0.22 * s, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx - 0.25 * s, gy - 0.05 * s, 0.1 * s, 0.05 * s, 0, 0, 7); ctx.ellipse(cx + 0.15 * s, gy - 0.05 * s, 0.1 * s, 0.05 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#2b2b2b';
    ctx.beginPath(); ctx.ellipse(cx - 0.2 * s, gy - 0.3 * s, 0.1 * s, 0.07 * s, 0.4, 0, 7); ctx.ellipse(cx + 0.08 * s, gy - 0.2 * s, 0.07 * s, 0.05 * s, -0.3, 0, 7); ctx.fill();
    // Kopf
    const hx = cx + 0.36 * s, hy = gy - 0.42 * s;
    ctx.fillStyle = '#f4efe6'; ctx.beginPath(); ctx.ellipse(hx, hy, 0.13 * s, 0.15 * s, 0.2, 0, 7); ctx.fill();
    ctx.fillStyle = '#f2b8a0'; ctx.beginPath(); ctx.ellipse(hx + 0.03 * s, hy + 0.1 * s, 0.09 * s, 0.06 * s, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#d9c9a3'; ctx.lineWidth = Math.max(1, 0.035 * s); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hx - 0.07 * s, hy - 0.12 * s); ctx.quadraticCurveTo(hx - 0.14 * s, hy - 0.26 * s, hx - 0.04 * s, hy - 0.3 * s);
    ctx.moveTo(hx + 0.07 * s, hy - 0.12 * s); ctx.quadraticCurveTo(hx + 0.16 * s, hy - 0.26 * s, hx + 0.08 * s, hy - 0.31 * s); ctx.stroke();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(hx - 0.04 * s, hy - 0.02 * s, 0.022 * s, 0, 7); ctx.arc(hx + 0.06 * s, hy - 0.02 * s, 0.022 * s, 0, 7); ctx.fill();
    // Blumenkette
    for (let i = 0; i < 7; i++) {
      const a = 0.4 + i * 0.32;
      ctx.fillStyle = i % 2 ? '#ff9933' : '#ffd23f';
      ctx.beginPath(); ctx.arc(hx - 0.12 * s + Math.cos(a) * 0.12 * s, hy + 0.12 * s + Math.sin(a) * 0.06 * s, 0.03 * s, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawTruck(X, z, alpha) {
    const p = P(X, z), s = p.s;
    ctx.globalAlpha = alpha;
    const w = 0.92 * s, h = 1.15 * s, x0 = p.x - w / 2, y0 = p.y - h - 0.1 * s;
    ctx.fillStyle = '#0a0a0a'; ctx.fillRect(x0 + w * 0.05, p.y - 0.22 * s, w * 0.2, 0.22 * s); ctx.fillRect(x0 + w * 0.75, p.y - 0.22 * s, w * 0.2, 0.22 * s);
    ctx.fillStyle = '#ff9933'; rrect(ctx, x0, y0, w, h, w * 0.05); ctx.fill();
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = HOLI[i % HOLI.length];
      ctx.beginPath(); ctx.moveTo(x0 + i * w / 8, y0); ctx.lineTo(x0 + (i + 0.5) * w / 8, y0 + h * 0.1); ctx.lineTo(x0 + (i + 1) * w / 8, y0); ctx.fill();
    }
    ctx.fillStyle = '#ffd23f'; ctx.fillRect(x0 + w * 0.1, y0 + h * 0.18, w * 0.8, h * 0.6);
    ctx.strokeStyle = '#1e88ff'; ctx.lineWidth = Math.max(1, s * 0.025); ctx.strokeRect(x0 + w * 0.1, y0 + h * 0.18, w * 0.8, h * 0.6);
    if (s > 10) {
      ctx.fillStyle = '#c1121f'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 ' + (h * 0.15) + 'px ' + FONT;
      ctx.fillText('HORN', p.x, y0 + h * 0.3); ctx.fillStyle = '#1e3a8a'; ctx.fillText('OK', p.x, y0 + h * 0.48);
      ctx.fillStyle = '#c1121f'; ctx.fillText('PLEASE', p.x, y0 + h * 0.66);
    }
    ctx.fillStyle = '#ff2040'; ctx.fillRect(x0 + w * 0.02, y0 + h * 0.84, w * 0.12, h * 0.07); ctx.fillRect(x0 + w * 0.86, y0 + h * 0.84, w * 0.12, h * 0.07);
    ctx.globalAlpha = 1;
  }

  function canopyFill(c, sk, x, y, w, h) {
    if (sk.canopy === 'rainbow') {
      const g = c.createLinearGradient(x, 0, x + w, 0);
      ['#ff2e88', '#ff9933', '#ffd23f', '#39d353', '#00b4d8', '#7b2ff7'].forEach((col, i) => g.addColorStop(i / 5, col));
      return g;
    }
    if (sk.canopy === 'gold') {
      const g = c.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, '#fff3a8'); g.addColorStop(0.45, '#ffcc33'); g.addColorStop(1, '#b8860b'); return g;
    }
    if (sk.canopy === 'galaxy') {
      const g = c.createLinearGradient(x, y, x + w, y + h);
      g.addColorStop(0, '#2b0d5e'); g.addColorStop(0.5, '#6a1bb0'); g.addColorStop(1, '#0d1b5e'); return g;
    }
    if (sk.canopy === 'tiger') return '#ff8c1a';
    return sk.canopy;
  }

  function drawRickshaw(c, cx, gy, s, sk, tilt, spin, bounce, nitroOn) {
    const w = 0.82 * s, h = 0.92 * s;
    c.save(); c.translate(cx, gy);
    // Schatten + Unterboden-Neon
    const ug = c.createRadialGradient(0, 0, 0, 0, 0, w * 0.85);
    ug.addColorStop(0, hexA(sk.glow, 0.6)); ug.addColorStop(1, hexA(sk.glow, 0));
    c.fillStyle = ug; c.beginPath(); c.ellipse(0, -h * 0.01, w * 0.85, h * 0.16, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.45)'; c.beginPath(); c.ellipse(0, 0, w * 0.55, h * 0.06, 0, 0, 7); c.fill();
    c.rotate(tilt + spin);
    c.translate(0, -bounce);
    // Nitro-Flamme
    if (nitroOn) {
      for (let i = 0; i < 3; i++) {
        const fl = h * (0.25 + Math.random() * 0.25);
        c.fillStyle = i === 0 ? 'rgba(0,200,255,0.8)' : i === 1 ? 'rgba(255,160,0,0.8)' : 'rgba(255,255,255,0.9)';
        c.beginPath(); c.moveTo(-w * 0.3 - w * 0.05, -h * 0.14); c.lineTo(-w * 0.27, -h * 0.14 + fl * (1 - i * 0.3)); c.lineTo(-w * 0.19, -h * 0.14); c.fill();
      }
    }
    // Räder
    c.fillStyle = '#0a0a0a';
    rrect(c, -w * 0.5, -h * 0.22, w * 0.17, h * 0.22, w * 0.05); c.fill();
    rrect(c, w * 0.33, -h * 0.22, w * 0.17, h * 0.22, w * 0.05); c.fill();
    // Karosserie unten
    const bg = c.createLinearGradient(0, -h * 0.58, 0, -h * 0.1);
    bg.addColorStop(0, sk.body); bg.addColorStop(1, '#050505');
    rrect(c, -w * 0.45, -h * 0.58, w * 0.9, h * 0.46, w * 0.09); c.fillStyle = bg; c.fill();
    c.fillStyle = sk.trim; c.fillRect(-w * 0.45, -h * 0.44, w * 0.9, h * 0.035);
    // Rücklichter
    c.fillStyle = 'rgba(255,40,70,0.35)';
    c.beginPath(); c.arc(-w * 0.33, -h * 0.3, w * 0.1, 0, 7); c.arc(w * 0.33, -h * 0.3, w * 0.1, 0, 7); c.fill();
    c.fillStyle = '#ff2848';
    c.beginPath(); c.arc(-w * 0.33, -h * 0.3, w * 0.05, 0, 7); c.arc(w * 0.33, -h * 0.3, w * 0.05, 0, 7); c.fill();
    // Nummernschild (gelb wie bei echten Rikschas)
    rrect(c, -w * 0.17, -h * 0.27, w * 0.34, h * 0.1, w * 0.015); c.fillStyle = '#ffe14d'; c.fill();
    if (s > 30) {
      c.fillStyle = '#111'; c.font = '800 ' + (h * 0.07) + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('MH 01 RR', 0, -h * 0.218);
    }
    // Verdeck
    c.beginPath();
    c.moveTo(-w * 0.48, -h * 0.54); c.lineTo(-w * 0.48, -h * 0.82);
    c.quadraticCurveTo(-w * 0.48, -h * 1.0, -w * 0.3, -h * 1.0); c.lineTo(w * 0.3, -h * 1.0);
    c.quadraticCurveTo(w * 0.48, -h * 1.0, w * 0.48, -h * 0.82); c.lineTo(w * 0.48, -h * 0.54); c.closePath();
    c.fillStyle = canopyFill(c, sk, -w * 0.48, -h, w * 0.96, h * 0.46); c.fill();
    c.save(); c.clip();
    if (sk.canopy === 'tiger') {
      c.fillStyle = '#111';
      for (let i = -3; i <= 3; i++) {
        c.beginPath(); c.moveTo(i * w * 0.15 - w * 0.03, -h); c.lineTo(i * w * 0.15 + w * 0.05, -h * 0.85);
        c.lineTo(i * w * 0.15 - w * 0.01, -h * 0.72); c.lineTo(i * w * 0.15 + w * 0.02, -h * 0.85); c.fill();
      }
    } else if (sk.canopy === 'galaxy') {
      c.fillStyle = '#fff';
      for (let i = 0; i < 14; i++) { c.globalAlpha = 0.5 + 0.5 * Math.sin(T * 3 + i); c.fillRect(-w * 0.45 + ((i * 37) % 90) / 100 * w, -h + ((i * 53) % 40) / 100 * h, 1.5, 1.5); }
      c.globalAlpha = 1;
    }
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(-w * 0.5, -h * 1.0, w, h * 0.06);
    c.restore();
    // Heckfenster + Fahrer
    rrect(c, -w * 0.31, -h * 0.93, w * 0.62, h * 0.3, w * 0.07); c.fillStyle = '#120818'; c.fill();
    c.fillStyle = '#2d1f2a';
    c.beginPath(); c.ellipse(-tilt * w * 0.3, -h * 0.66, w * 0.17, h * 0.06, 0, Math.PI, 0); c.fill();
    c.beginPath(); c.arc(-tilt * w * 0.3, -h * 0.77, w * 0.075, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.12)';
    c.beginPath(); c.moveTo(w * 0.05, -h * 0.93); c.lineTo(w * 0.17, -h * 0.93); c.lineTo(w * 0.02, -h * 0.63); c.lineTo(-w * 0.1, -h * 0.63); c.fill();
    // Truck-Art-Bordüre
    const n = 9;
    for (let i = 0; i < n; i++) {
      c.fillStyle = HOLI[i % HOLI.length];
      const x0 = -w * 0.48 + i * (w * 0.96 / n);
      c.beginPath(); c.moveTo(x0, -h * 0.56); c.lineTo(x0 + w * 0.96 / n / 2, -h * 0.5); c.lineTo(x0 + w * 0.96 / n, -h * 0.56); c.fill();
    }
    c.restore();
  }

  function drawBoss() {
    const b = S.boss;
    const R = Math.min(W, H) * 0.085 * (1 + 0.04 * Math.sin(T * 3));
    b.x = V.cx + Math.sin(T * 0.55) * W * 0.18 - V.camX * 30;
    b.y = V.hy - Math.min(W, H) * 0.17 + Math.sin(T * 1.3) * 6;
    const hit = b.hitT > 0;
    // Regen unter der Wolke
    ctx.strokeStyle = 'rgba(160,230,255,0.35)'; ctx.lineWidth = 1.5; ctx.beginPath();
    for (let i = 0; i < 14; i++) {
      const xx = b.x - R * 1.1 + (i / 13) * R * 2.2, off = ((T * 400 + i * 37) % 60);
      ctx.moveTo(xx, b.y + R * 0.4 + off); ctx.lineTo(xx - 4, b.y + R * 0.4 + off + 12);
    }
    ctx.stroke();
    const puffs = [[-1.1, 0.15, 0.6], [-0.55, -0.25, 0.75], [0.1, -0.42, 0.85], [0.75, -0.15, 0.7], [1.15, 0.2, 0.55], [0, 0.2, 0.85], [-0.6, 0.3, 0.6], [0.6, 0.3, 0.6]];
    ctx.fillStyle = hit ? '#eafcff' : '#203a47';
    ctx.beginPath(); puffs.forEach(([dx, dy, r]) => { ctx.moveTo(b.x + dx * R + r * R, b.y + dy * R); ctx.arc(b.x + dx * R, b.y + dy * R, r * R, 0, 7); }); ctx.fill();
    ctx.fillStyle = hit ? '#ffffff' : 'rgba(120,200,220,0.25)';
    ctx.beginPath(); puffs.slice(0, 5).forEach(([dx, dy, r]) => { ctx.moveTo(b.x + dx * R + r * R * 0.6, b.y + dy * R - r * R * 0.35); ctx.arc(b.x + dx * R, b.y + dy * R - r * R * 0.35, r * R * 0.6, 0, 7); }); ctx.fill();
    // Augen
    const pp = P(player.x, ZP);
    const look = clamp((pp.x - b.x) / W, -0.5, 0.5);
    [-1, 1].forEach((sd) => {
      const ex = b.x + sd * R * 0.36, ey = b.y - R * 0.02;
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(ex, ey, R * 0.2, R * 0.17, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#ff1f4b'; ctx.beginPath(); ctx.arc(ex + look * R * 0.2, ey + R * 0.05, R * 0.08, 0, 7); ctx.fill();
      ctx.strokeStyle = '#061418'; ctx.lineWidth = R * 0.08; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ex - sd * R * 0.2, ey - R * 0.25); ctx.lineTo(ex + sd * R * 0.15, ey - R * 0.13); ctx.stroke();
    });
    ctx.strokeStyle = '#061418'; ctx.lineWidth = R * 0.06; ctx.beginPath();
    for (let i = 0; i <= 6; i++) { const xx = b.x - R * 0.35 + i * R * 0.117, yy = b.y + R * 0.32 + (i % 2 ? R * 0.08 : 0); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
    ctx.stroke();
  }

  function drawParticles() {
    for (const p of parts) {
      const a = clamp(p.life / p.max, 0, 1);
      if (p.k === 'cloud' || p.k === 'puff') {
        const r = p.r2 + (p.r - p.r2) * a;
        ctx.globalAlpha = a * (p.k === 'puff' ? 1 : 0.55);
        ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
      } else if (p.k === 'shard') {
        ctx.globalAlpha = a; ctx.fillStyle = p.col;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.r, -p.r * 0.4, p.r * 2, p.r * 0.8); ctx.restore();
      } else {
        ctx.globalAlpha = a; ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (const b of bolts) {
      ctx.globalAlpha = clamp(b.life / 0.35, 0, 1);
      ctx.lineJoin = 'round';
      [['rgba(120,240,255,0.5)', 10], ['#ffffff', 3]].forEach(([col, lw]) => {
        ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
        b.pts.forEach((pt, i) => (i ? ctx.lineTo(pt[0], pt[1]) : ctx.moveTo(pt[0], pt[1]))); ctx.stroke();
      });
    }
    ctx.globalAlpha = 1;
  }

  function drawSpeedLines() {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * Math.PI * 2, r0 = rnd(0.25, 0.4) * W, r1 = r0 + rnd(60, 160);
      ctx.moveTo(V.cx + Math.cos(a) * r0, V.hy + Math.sin(a) * r0 * 0.7);
      ctx.lineTo(V.cx + Math.cos(a) * r1, V.hy + Math.sin(a) * r1 * 0.7);
    }
    ctx.stroke();
  }

  function render() {
    ctx.save();
    if (shake > 0.5) ctx.translate(rnd(-shake, shake), rnd(-shake, shake));
    ctx.drawImage(sky, -80 - V.camX * 25, 0, W + 160, V.hy + 2);
    if (S && S.boss && state !== 'attract') drawBoss();
    drawGround();
    drawRoad();

    const objs = decos.slice();
    if (S && S.gate && state !== 'attract') objs.push({ z: S.gate.z, type: 'gate' });
    objs.push({ z: ZP, type: 'player' });
    objs.sort((a, b) => b.z - a.z);
    for (const o of objs) {
      if (o.type === 'palm') drawPalm(o);
      else if (o.type === 'lamp') drawLamp(o);
      else if (o.type === 'bill') drawBill(o);
      else if (o.type === 'gate') {
        const g = S.gate;
        const fadeIn = clamp((ZSPAWN - g.z) / 3 + 0.2, 0, 1);
        for (let i = 0; i < 3; i++) {
          if (g.resolved && i === g.chosen) continue;
          let a = fadeIn; if (g.resolved) a *= clamp(g.fade / 0.3, 0, 1);
          const L = g.lanes[i];
          if (L.kind === 'obst') (L.type === 'cow' ? drawCow : drawTruck)(i - 1, g.z, a);
          else drawBoard(L, i - 1, g.z, a, LANE_COL[i]);
        }
      } else if (o.type === 'player') {
        if (state === 'over') continue;
        const p = P(player.x, ZP);
        const nitroOn = !!(S && S.gate && S.gate.nitro && !S.gate.resolved && state === 'play');
        const bounce = Math.abs(Math.sin(T * (8 + worldV))) * p.s * 0.012;
        drawRickshaw(ctx, p.x, p.y, p.s, skin, player.tilt, player.spin, bounce, nitroOn);
      }
    }
    drawParticles();
    if (theme.rain) {
      ctx.strokeStyle = 'rgba(170,225,255,0.28)'; ctx.lineWidth = 1.3; ctx.beginPath();
      for (const d of drops) { ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.l * 0.25, d.y + d.l); }
      ctx.stroke();
    }
    if (S && S.gate && S.gate.nitro && !S.gate.resolved && state === 'play') drawSpeedLines();
    if (flashA > 0.01) { ctx.globalAlpha = flashA; ctx.fillStyle = flashCol; ctx.fillRect(-50, -50, W + 100, H + 100); ctx.globalAlpha = 1; }
    ctx.restore();
  }

  /* ------------------------------------------------------------------ */
  /*  Loop                                                               */
  /* ------------------------------------------------------------------ */
  function loop(ts) {
    const t = ts / 1000;
    const dt = lastT ? Math.min(0.05, t - lastT) : 0.016;
    lastT = t;
    if (state !== 'paused') update(dt);
    render();
    // automatische Qualitätsanpassung für ältere iPads
    if (!fpsChecked && T > 2) {
      if (dt > 0.026) slowFrames++; else slowFrames = Math.max(0, slowFrames - 1);
      if (slowFrames > 90) { fpsChecked = true; if (DPR > 1.25) { qualityCap = 1.25; resize(); } }
      if (T > 20) fpsChecked = true;
    }
    requestAnimationFrame(loop);
  }

  /* ------------------------------------------------------------------ */
  /*  Öffentliche API                                                    */
  /* ------------------------------------------------------------------ */
  function canSteer() { return state === 'play' || state === 'countdown'; }

  return {
    MODES, SKINS, ZP,
    init(canvas, h) {
      cv = canvas; ctx = cv.getContext('2d'); hooks = h || {};
      resize(); resetDecos();
      window.addEventListener('resize', () => setTimeout(resize, 60));
      requestAnimationFrame(loop);
    },
    setSkin(id) { skin = SKINS.find((s) => s.id === id) || SKINS[0]; },
    attract() { state = 'attract'; S = null; setTheme('mumbai'); player.spin = 0; A.stopMusic(); },
    start(modeKey) { newRun(modeKey); },
    pause() { if (state === 'play' || state === 'countdown') { S.prevState = state; state = 'paused'; A.stopMusic(); return true; } return false; },
    resume() { if (state === 'paused') { state = S.prevState || 'play'; if (state === 'play') A.startMusic(); } },
    quit() { if (S) S.id = -1; A.stopMusic(); this.attract(); },
    get state() { return state; },
    steer(dir) {
      if (!canSteer()) return;
      const nl = clamp(player.lane + dir, -1, 1);
      if (nl !== player.lane) { player.lane = nl; A.sfx.lane(); hooks.lane && hooks.lane(nl + 1); }
    },
    toLane(idx) {
      if (!canSteer()) return;
      const nl = clamp(idx - 1, -1, 1);
      if (nl !== player.lane) { player.lane = nl; A.sfx.lane(); }
      hooks.lane && hooks.lane(nl + 1);
    },
    nitro() {
      if (state !== 'play' || !S.gate || S.gate.resolved || S.gate.nitro) return;
      S.gate.nitro = true;
      S.gate.nitroFrac = clamp((S.gate.z - ZP) / (ZSPAWN - ZP), 0, 1);
      A.sfx.nitro(); hooks.popup && hooks.popup('NITRO!', 'nitro');
    },
    drawSkin(canvas, id, locked) {
      const sk = SKINS.find((s) => s.id === id) || SKINS[0];
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || canvas.width, h = canvas.clientHeight || canvas.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      const c = canvas.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
      const s = Math.min(w / 1.05, h / 1.15);
      drawRickshaw(c, w / 2, h * 0.92, s, locked ? { canopy: '#3a3550', body: '#1c1a28', trim: '#2a2738', glow: '#000000' } : sk, 0, 0, 0, false);
    },
  };
})();
