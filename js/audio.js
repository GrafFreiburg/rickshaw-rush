/* RICKSHAW RUSH – Sound & Musik (alles per WebAudio synthetisiert, keine Dateien) */
window.RR_AUDIO = (function () {
  'use strict';
  let ctx = null, master, sfxBus, musicBus, noiseBuf;
  let sfxOn = localStorage.getItem('rr_sfx') !== '0';
  let musicOn = localStorage.getItem('rr_music') !== '0';

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = sfxOn ? 1 : 0; sfxBus.connect(master);
    musicBus = ctx.createGain(); musicBus.gain.value = musicOn ? 0.5 : 0; musicBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // iOS: stummen Puffer abspielen, um Audio freizuschalten
    const b = ctx.createBufferSource(); b.buffer = ctx.createBuffer(1, 1, 22050); b.connect(master); b.start(0);
  }

  function env(g, t, a, peak, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  function tone(freq, t, dur, type, vol, bus, slideTo) {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    env(g, t, 0.005, vol, dur);
    o.connect(g); g.connect(bus || sfxBus);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(t, dur, vol, ftype, freq, bus, q) {
    if (!ctx) return;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = ftype || 'lowpass'; f.frequency.value = freq || 1000; f.Q.value = q || 0.8;
    const g = ctx.createGain(); env(g, t, 0.004, vol, dur);
    s.connect(f); f.connect(g); g.connect(bus || sfxBus);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  const now = () => (ctx ? ctx.currentTime : 0);

  const sfx = {
    correct(streak) {
      if (!ctx) return; const t = now();
      const base = 523.25 * Math.pow(2, Math.min(streak, 14) / 12);
      [1, 1.26, 1.5, 2].forEach((m, i) => tone(base * m, t + i * 0.055, 0.22, 'triangle', 0.22));
      tone(base * 4, t + 0.2, 0.25, 'sine', 0.06);
    },
    wrong() { // Rikscha-Hupe: "möp möp"
      if (!ctx) return; const t = now();
      [0, 0.17].forEach((d) => {
        tone(370, t + d, 0.13, 'square', 0.12); tone(466, t + d, 0.13, 'square', 0.1);
      });
      noise(t, 0.3, 0.15, 'lowpass', 400);
    },
    lane() { if (!ctx) return; noise(now(), 0.12, 0.12, 'bandpass', 1800, null, 2); },
    nitro() {
      if (!ctx) return; const t = now();
      tone(180, t, 0.5, 'sawtooth', 0.1, null, 900);
      noise(t, 0.5, 0.15, 'highpass', 2500);
    },
    count(go) { if (!ctx) return; tone(go ? 880 : 440, now(), go ? 0.45 : 0.18, 'square', 0.12); },
    heart() {
      if (!ctx) return; const t = now();
      [1318, 1568, 1976, 2637].forEach((f, i) => tone(f, t + i * 0.06, 0.2, 'sine', 0.12));
    },
    levelup() {
      if (!ctx) return; const t = now();
      [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, t + i * 0.08, 0.18, 'square', 0.08));
    },
    crash() {
      if (!ctx) return; const t = now();
      noise(t, 0.6, 0.5, 'lowpass', 900); tone(160, t, 0.6, 'sawtooth', 0.15, null, 40);
    },
    over() {
      if (!ctx) return; const t = now();
      [523, 466, 415, 349].forEach((f, i) => tone(f, t + i * 0.18, 0.3, 'triangle', 0.18));
    },
    boss() {
      if (!ctx) return; const t = now();
      tone(140, t, 0.5, 'sine', 0.4, null, 40); noise(t, 0.4, 0.3, 'lowpass', 1500);
    },
    thunder() { if (!ctx) return; noise(now(), 1.6, 0.35, 'lowpass', 260); },
    click() { if (!ctx) return; tone(1200, now(), 0.04, 'square', 0.05); },
    fixed() {
      if (!ctx) return; const t = now();
      [784, 988, 1175, 1568].forEach((f, i) => tone(f, t + 0.15 + i * 0.05, 0.15, 'sine', 0.1));
    },
  };

  /* ---------------- Musik: kleiner Dhol-/Bhangra-Beat ---------------- */
  const SCALE = [0, 1, 4, 5, 7, 8, 11, 12, 13, 16, 17, 19]; // D "Bhairav"-artig
  const ROOT = 146.83; // D3
  const BASS_ROOTS = [0, 1, 0, -1];
  const BASS = [0, null, null, 12, null, null, 0, null, 0, null, 12, 0, null, null, 7, null];
  const DHA = [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0];
  const TAK = [0, 0, 0, 0, 1, 0, 0, 0.5, 0, 0, 0, 0, 1, 0, 0.5, 0.5];
  const LEAD = [7, null, 6, null, 4, null, 5, 4, 3, null, null, null, 1, null, 0, null,
                4, null, 5, null, 6, null, 7, null, 9, 7, 6, null, 4, null, null, null];
  const seq = { on: false, step: 0, next: 0, bpm: 112, intensity: 0, timer: null };

  function scheduleStep(s, t) {
    const sixteenth = 60 / seq.bpm / 4;
    const bar = Math.floor(s / 16) % 4, i = s % 16;
    if (DHA[i]) { tone(95, t, 0.28, 'sine', 0.55, musicBus, 45); }
    if (TAK[i]) { tone(330, t, 0.08, 'triangle', 0.12 * TAK[i], musicBus, 200); noise(t, 0.06, 0.1 * TAK[i], 'bandpass', 3000, musicBus, 1.5); }
    const hatEvery = seq.intensity >= 2 ? 1 : 2;
    if (seq.intensity >= 1 && i % hatEvery === 0) noise(t, 0.04, i % 4 === 2 ? 0.09 : 0.05, 'highpass', 7000, musicBus);
    if (BASS[i] !== null) {
      const semi = BASS[i] + BASS_ROOTS[bar];
      tone(ROOT / 2 * Math.pow(2, semi / 12), t, sixteenth * 1.8, 'sawtooth', 0.11, musicBus);
    }
    if (seq.intensity >= 1) {
      const li = LEAD[(s % 32)];
      if (li !== null) {
        const oct = seq.intensity >= 2 ? 2 : 1;
        tone(ROOT * oct * Math.pow(2, SCALE[li] / 12), t, sixteenth * 1.6, 'square', 0.05, musicBus);
      }
    }
  }
  function tick() {
    if (!ctx || !seq.on) return;
    while (seq.next < ctx.currentTime + 0.15) {
      scheduleStep(seq.step, seq.next);
      seq.next += 60 / seq.bpm / 4; seq.step++;
    }
  }
  function startMusic() {
    if (!ctx || seq.on) return;
    seq.on = true; seq.step = 0; seq.next = ctx.currentTime + 0.05;
    seq.timer = setInterval(tick, 25);
  }
  function stopMusic() { seq.on = false; clearInterval(seq.timer); }
  function setMusic(intensity, bpm) { seq.intensity = intensity; if (bpm) seq.bpm = bpm; }

  function toggleSfx() {
    sfxOn = !sfxOn; localStorage.setItem('rr_sfx', sfxOn ? '1' : '0');
    if (sfxBus) sfxBus.gain.value = sfxOn ? 1 : 0; return sfxOn;
  }
  function toggleMusic() {
    musicOn = !musicOn; localStorage.setItem('rr_music', musicOn ? '1' : '0');
    if (musicBus) musicBus.gain.value = musicOn ? 0.5 : 0; return musicOn;
  }

  return {
    init, sfx, startMusic, stopMusic, setMusic, toggleSfx, toggleMusic,
    get sfxOn() { return sfxOn; }, get musicOn() { return musicOn; },
  };
})();
