/* Parasite X II — 2D action platformer
 * Canvas 2D, no external libraries. Works in browsers and in the Android WebView wrapper.
 */
(function () {
'use strict';

// ------------------------------------------------------------------ canvas
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const VH = 540;               // virtual height
let VW = 960;                 // virtual width (depends on aspect)
let SCALE = 1, DPR = 1;

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth, h = window.innerHeight;
  cv.width = Math.round(w * DPR);
  cv.height = Math.round(h * DPR);
  SCALE = cv.height / VH;
  VW = cv.width / SCALE;
  if (VW < 720) { VW = 720; SCALE = cv.width / VW; } // portrait / very narrow fallback
}
window.addEventListener('resize', resize);
resize();

// ------------------------------------------------------------------ utils
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
function mulberry(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const hash2 = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const overlap = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;

// ------------------------------------------------------------------ storage
const store = {
  get(k, d) { try { const v = localStorage.getItem('px2_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('px2_' + k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
};
const settings = Object.assign({ music: 0.7, sfx: 0.8, difficulty: 1, lang: 'ar', vibration: true, controls: 1 }, store.get('settings', {}));
function saveSettings() { store.set('settings', settings); }
let progress = Object.assign({ unlocked: 1, best: 0 }, store.get('progress', {}));
function saveProgress() { store.set('progress', progress); }

// ------------------------------------------------------------------ i18n
const STR = {
  en: {
    start: 'NEW GAME', cont: 'CONTINUE', options: 'OPTIONS', exit: 'EXIT', back: 'BACK',
    music: 'Music', sfx: 'Sound effects', difficulty: 'Difficulty', language: 'Language', vibration: 'Vibration',
    controls: 'Touch buttons size', diff: ['Easy', 'Normal', 'Hard'], on: 'On', off: 'Off', size: ['Small', 'Medium', 'Large'],
    paused: 'PAUSED', resume: 'RESUME', mainmenu: 'MAIN MENU', retry: 'RETRY', next: 'NEXT LEVEL',
    gameover: 'GAME OVER', clear: 'LEVEL CLEAR', victory: 'THE PARASITE IS DEAD', score: 'Score', best: 'Best',
    level: 'LEVEL', tap: 'Tap to continue', loading: 'LOADING', findkey: 'Find the key to open the gate',
    gotkey: 'Key found! Reach the gate', checkpoint: 'Checkpoint', rifle: 'Assault rifle!', grenades: 'Grenades',
    life: 'Extra life!', boss: 'THE MOTHER HOST', exitq: 'Exit the game?', yes: 'YES', no: 'NO',
    names: ['Moonlit Ruins', 'Falls of Darkness', 'Parasite Keep'],
    help: 'Run, jump, roll and shoot. Grab ledges by jumping into them.',
    kills: 'Kills', time: 'Time', thanks: 'Thanks for playing', credits: 'All three levels cleared'
  },
  ar: {
    start: 'لعبة جديدة', cont: 'متابعة', options: 'الخيارات', exit: 'خروج', back: 'رجوع',
    music: 'الموسيقى', sfx: 'المؤثرات الصوتية', difficulty: 'الصعوبة', language: 'اللغة', vibration: 'الاهتزاز',
    controls: 'حجم أزرار اللمس', diff: ['سهل', 'متوسط', 'صعب'], on: 'تشغيل', off: 'إيقاف', size: ['صغير', 'متوسط', 'كبير'],
    paused: 'إيقاف مؤقت', resume: 'استئناف', mainmenu: 'القائمة الرئيسية', retry: 'إعادة', next: 'المرحلة التالية',
    gameover: 'انتهت اللعبة', clear: 'اكتملت المرحلة', victory: 'تم القضاء على الطفيلي', score: 'النقاط', best: 'أفضل نتيجة',
    level: 'المرحلة', tap: 'اضغط للمتابعة', loading: 'جاري التحميل', findkey: 'ابحث عن المفتاح لفتح البوابة',
    gotkey: 'حصلت على المفتاح! اذهب إلى البوابة', checkpoint: 'نقطة حفظ', rifle: 'بندقية هجومية!', grenades: 'قنابل',
    life: 'حياة إضافية!', boss: 'الأم المضيفة', exitq: 'الخروج من اللعبة؟', yes: 'نعم', no: 'لا',
    names: ['أطلال القمر', 'شلالات الظلام', 'قلعة الطفيلي'],
    help: 'اركض واقفز وتدحرج وأطلق النار. اقفز نحو الحافة لتتسلقها.',
    kills: 'القتلى', time: 'الوقت', thanks: 'شكراً للعب', credits: 'أنهيت المراحل الثلاث'
  }
};
const L = k => (STR[settings.lang] || STR.en)[k];
const FONT_EN = 'Georgia, "Times New Roman", serif';
const FONT_AR = 'Tahoma, "Noto Naskh Arabic", "Noto Sans Arabic", "Segoe UI", sans-serif';
const font = (size, bold = true) => (bold ? 'bold ' : '') + size + 'px ' + (settings.lang === 'ar' ? FONT_AR : FONT_EN);

// ------------------------------------------------------------------ assets
const SPR = {
  run: { file: 'run.png', fw: 174, fh: 183, n: 20, ax: 98.1 },
  roll: { file: 'roll.png', fw: 190, fh: 146, n: 12, ax: 82.5 },
  mantle: { file: 'mantle.png', fw: 170, fh: 174, n: 7, ax: 88.3 },
  jump: { file: 'jump.png', fw: 156, fh: 182, n: 20, ax: 81.6 },
  idle: { file: 'idle.png', fw: 65, fh: 180, n: 4, ax: 31.9 },
  hurt: { file: 'hurt.png', fw: 86, fh: 165, n: 4, ax: 35.9 },
  die: { file: 'die.png', fw: 109, fh: 88, n: 4, ax: 53.0 }
};
const ITEMS = ['potion_red', 'potion_blue', 'grenade', 'medkit', 'key', 'coin', 'crystal', 'pistol', 'rifle',
  'slash', 'streak', 'dust', 'cloud', 'spark'];
const IMG = {};
let loaded = 0, toLoad = 0, loadFailed = [];
function loadImg(key, src) {
  toLoad++;
  const im = new Image();
  im.onload = () => { loaded++; };
  im.onerror = () => { loaded++; loadFailed.push(src); };
  im.src = 'assets/' + src;
  IMG[key] = im;
}
for (const k in SPR) loadImg(k, SPR[k].file);
for (const k of ITEMS) loadImg('i_' + k, 'i_' + k + '.png');
loadImg('bg', 'bg_level.jpg');
loadImg('title', 'title.jpg');

// ------------------------------------------------------------------ audio
const Audio = (function () {
  let ac = null, master, musicG, sfxG, noiseBuf, musicTimer = null, track = null, nextT = 0, step = 0;
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
    musicG = ac.createGain(); musicG.connect(master);
    sfxG = ac.createGain(); sfxG.connect(master);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    applyVolumes();
    if (track) startMusic(track, true);
  }
  function applyVolumes() {
    if (!ac) return;
    musicG.gain.value = settings.music * 0.55;
    sfxG.gain.value = settings.sfx * 0.9;
  }
  function tone(type, f0, f1, dur, vol, dest, when, attack = 0.005) {
    const t = when || ac.currentTime;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || sfxG);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, vol, fType, freq, dest, when, q = 1) {
    const t = when || ac.currentTime;
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = fType; f.frequency.value = freq; f.Q.value = q;
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || sfxG);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  const SFX = {
    shoot() { noise(0.12, 0.5, 'bandpass', 1800, null, 0, 0.8); tone('square', 420, 90, 0.09, 0.18); },
    rifle() { noise(0.08, 0.45, 'bandpass', 2400, null, 0, 0.9); tone('sawtooth', 300, 80, 0.07, 0.12); },
    jump() { tone('square', 220, 520, 0.12, 0.08); },
    land() { noise(0.08, 0.25, 'lowpass', 500); },
    roll() { noise(0.25, 0.25, 'bandpass', 700, null, 0, 0.6); },
    hurt() { tone('sawtooth', 300, 90, 0.25, 0.25); noise(0.15, 0.3, 'lowpass', 900); },
    hit() { tone('square', 160, 60, 0.08, 0.15); noise(0.06, 0.25, 'highpass', 2000); },
    kill() { tone('sawtooth', 200, 40, 0.35, 0.22); noise(0.3, 0.35, 'lowpass', 1200); },
    coin() { const t = ac.currentTime; tone('square', 988, 988, 0.07, 0.1, null, t); tone('square', 1319, 1319, 0.16, 0.1, null, t + 0.07); },
    gem() { const t = ac.currentTime; [784, 988, 1175, 1568].forEach((f, i) => tone('triangle', f, f, 0.18, 0.13, null, t + i * 0.05)); },
    heal() { const t = ac.currentTime; [523, 659, 784].forEach((f, i) => tone('sine', f, f, 0.25, 0.18, null, t + i * 0.08)); },
    power() { const t = ac.currentTime; [392, 523, 659, 784, 1047].forEach((f, i) => tone('square', f, f, 0.14, 0.09, null, t + i * 0.06)); },
    explode() { noise(0.9, 0.9, 'lowpass', 600); tone('sine', 120, 30, 0.6, 0.5); },
    throw() { noise(0.15, 0.2, 'bandpass', 1200, null, 0, 2); },
    spit() { noise(0.2, 0.25, 'bandpass', 500, null, 0, 3); tone('sine', 300, 150, 0.15, 0.08); },
    click() { tone('square', 660, 880, 0.05, 0.08); },
    select() { tone('triangle', 440, 440, 0.06, 0.1); },
    checkpoint() { const t = ac.currentTime; [523, 784, 1047].forEach((f, i) => tone('triangle', f, f, 0.3, 0.14, null, t + i * 0.1)); },
    gate() { tone('sawtooth', 80, 60, 1.0, 0.25); noise(1.0, 0.3, 'lowpass', 300); },
    roar() { tone('sawtooth', 90, 45, 1.4, 0.4); noise(1.2, 0.5, 'bandpass', 300, null, 0, 1.5); },
    die() { tone('sawtooth', 400, 50, 1.0, 0.25); },
    win() { const t = ac.currentTime; [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone('square', f, f, 0.22, 0.1, null, t + i * 0.13)); }
  };
  function sfx(name) { if (!ac || settings.sfx <= 0) return; try { SFX[name] && SFX[name](); } catch (e) { /* ignore */ } }

  // ---- music: simple step sequencer
  const N = n => 440 * Math.pow(2, (n - 69) / 12);
  const TRACKS = {
    title: { bpm: 72, bass: [45, 45, 41, 41, 38, 38, 40, 40], arp: [69, 72, 76, 72, 65, 69, 72, 69, 62, 65, 69, 65, 64, 68, 71, 68], drums: false, pad: true },
    level: { bpm: 112, bass: [45, 45, 45, 45, 41, 41, 43, 43, 38, 38, 38, 38, 40, 40, 40, 40], arp: [57, 60, 64, 60, 57, 60, 64, 67, 53, 57, 60, 57, 55, 59, 62, 59], drums: true, pad: false },
    boss: { bpm: 138, bass: [40, 40, 40, 41, 40, 40, 43, 41, 38, 38, 38, 40, 36, 36, 35, 35], arp: [64, 67, 70, 67, 64, 67, 71, 67, 62, 65, 68, 65, 60, 63, 67, 63], drums: true, pad: false }
  };
  function scheduleStep(tr, t) {
    const s = step;
    const st = 60 / tr.bpm / 2; // eighth notes
    // bass on every eighth for level, quarters for title
    if (tr.pad) {
      if (s % 4 === 0) {
        const b = tr.bass[(s / 4 | 0) % tr.bass.length];
        tone('sawtooth', N(b - 12), N(b - 12), st * 4, 0.12, musicG, t, 0.4);
        tone('triangle', N(b + 7), N(b + 7), st * 4, 0.05, musicG, t, 0.6);
      }
      if (s % 2 === 0) tone('sine', N(tr.arp[(s / 2 | 0) % tr.arp.length] + 12), 0, st * 2.5, 0.05, musicG, t, 0.01);
    } else {
      const b = tr.bass[(s / 2 | 0) % tr.bass.length];
      tone('sawtooth', N(b - 12), N(b - 12), st * 0.9, 0.13, musicG, t, 0.01);
      tone('square', N(tr.arp[s % tr.arp.length]), 0, st * 0.8, 0.035, musicG, t, 0.005);
      if (tr.drums) {
        if (s % 4 === 0) tone('sine', 140, 40, 0.18, 0.5, musicG, t, 0.002);
        if (s % 4 === 2) noise(0.12, 0.22, 'bandpass', 1800, musicG, t, 0.7);
        noise(0.03, 0.06, 'highpass', 7000, musicG, t);
      }
    }
    step++;
    return st;
  }
  function tick() {
    if (!ac || !track) return;
    const tr = TRACKS[track];
    while (nextT < ac.currentTime + 0.25) nextT += scheduleStep(tr, nextT);
  }
  function startMusic(name, force) {
    if (track === name && !force) return;
    track = name;
    if (!ac) return;
    step = 0; nextT = ac.currentTime + 0.08;
    if (!musicTimer) musicTimer = setInterval(tick, 60);
  }
  function stopMusic() { track = null; }
  function suspend() { if (ac && ac.state === 'running') ac.suspend(); }
  function resume() { if (ac && ac.state === 'suspended') ac.resume(); }
  return { init, sfx, startMusic, stopMusic, applyVolumes, suspend, resume };
})();

function vibrate(ms) {
  if (!settings.vibration) return;
  try {
    if (window.Android && window.Android.vibrate) window.Android.vibrate(ms);
    else if (navigator.vibrate) navigator.vibrate(ms);
  } catch (e) { /* ignore */ }
}

// ------------------------------------------------------------------ input
const keys = {};
const pressedOnce = {};
window.addEventListener('keydown', e => {
  Audio.init();
  if (!keys[e.code]) pressedOnce[e.code] = true;
  keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
});
window.addEventListener('keyup', e => { keys[e.code] = false; });
const once = (...codes) => codes.some(c => { if (pressedOnce[c]) { pressedOnce[c] = false; return true; } return false; });

const pointers = new Map(); // id -> {x,y,sx,sy}
let taps = [];   // pointerup events in virtual coords (for menus)
let downs = [];  // pointerdown events
function toV(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (cv.width / r.width) / SCALE, y: (e.clientY - r.top) * (cv.height / r.height) / SCALE }; }
let usingTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
cv.addEventListener('pointerdown', e => {
  Audio.init();
  if (e.pointerType === 'touch') usingTouch = true;
  const p = toV(e); pointers.set(e.pointerId, { x: p.x, y: p.y, sx: p.x, sy: p.y });
  downs.push({ x: p.x, y: p.y, id: e.pointerId });
  try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  e.preventDefault();
});
cv.addEventListener('pointermove', e => {
  const p = pointers.get(e.pointerId); if (!p) return;
  const v = toV(e); p.x = v.x; p.y = v.y; e.preventDefault();
});
function endPointer(e) {
  const p = pointers.get(e.pointerId);
  if (p) { taps.push({ x: p.x, y: p.y, sx: p.sx, sy: p.sy, id: e.pointerId }); pointers.delete(e.pointerId); }
}
cv.addEventListener('pointerup', endPointer);
cv.addEventListener('pointercancel', e => pointers.delete(e.pointerId));
cv.addEventListener('contextmenu', e => e.preventDefault());

// on-screen controls (positions computed every frame from VW)
function touchLayout() {
  const s = [0.8, 1, 1.2][settings.controls] || 1;
  return {
    left: { x: 95 * s + 10, y: VH - 95 * s, r: 58 * s },
    right: { x: 235 * s + 10, y: VH - 95 * s, r: 58 * s },
    jump: { x: VW - 100 * s, y: VH - 100 * s, r: 64 * s },
    shoot: { x: VW - 240 * s, y: VH - 82 * s, r: 52 * s },
    roll: { x: VW - 110 * s, y: VH - 245 * s, r: 44 * s },
    grenade: { x: VW - 245 * s, y: VH - 215 * s, r: 40 * s },
    pause: { x: VW - 42, y: 40, r: 28 }
  };
}
const touchState = { left: false, right: false, jump: false, shoot: false, roll: false, grenade: false };
const touchPrev = Object.assign({}, touchState);
function updateTouch() {
  const lay = touchLayout();
  for (const k in touchState) { touchPrev[k] = touchState[k]; touchState[k] = false; }
  for (const p of pointers.values()) {
    // movement: anything in left 40% of screen, lower 60% -> left/right by position relative to mid of the two buttons
    if (p.x < VW * 0.4 && p.y > VH * 0.35) {
      const mid = (lay.left.x + lay.right.x) / 2;
      if (p.x < mid) touchState.left = true; else touchState.right = true;
      continue;
    }
    for (const k of ['jump', 'shoot', 'roll', 'grenade']) {
      const b = lay[k];
      if (Math.hypot(p.x - b.x, p.y - b.y) < b.r * 1.25) touchState[k] = true;
    }
  }
}
const tp = k => touchState[k] && !touchPrev[k];

const input = {
  left: () => keys.ArrowLeft || keys.KeyA || touchState.left,
  right: () => keys.ArrowRight || keys.KeyD || touchState.right,
  jumpHeld: () => keys.Space || keys.ArrowUp || keys.KeyW || keys.KeyZ || touchState.jump,
  jumpPressed: () => once('Space', 'ArrowUp', 'KeyW', 'KeyZ') || tp('jump'),
  shootHeld: () => keys.KeyJ || keys.KeyX || keys.ControlLeft || touchState.shoot,
  rollPressed: () => once('KeyK', 'KeyC', 'ShiftLeft', 'ArrowDown', 'KeyS') || tp('roll'),
  grenadePressed: () => once('KeyL', 'KeyG') || tp('grenade')
};

// ------------------------------------------------------------------ drawing helpers
function text(str, x, y, size, color = '#fff', align = 'center', o = {}) {
  ctx.save();
  ctx.font = o.font || font(size, o.bold !== false);
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.direction = /[\u0600-\u06FF]/.test(str) ? 'rtl' : 'ltr';
  if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = o.blur || 14; }
  if (o.stroke) { ctx.lineWidth = o.strokeW || 4; ctx.strokeStyle = o.stroke; ctx.lineJoin = 'round'; ctx.strokeText(str, x, y); }
  ctx.fillStyle = color; ctx.fillText(str, x, y);
  ctx.restore();
}
function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function drawCover(img, alpha = 1) {
  if (!img || !img.width) return;
  const s = Math.max(VW / img.width, VH / img.height);
  const w = img.width * s, h = img.height * s;
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, (VW - w) / 2, (VH - h) / 2, w, h);
  ctx.globalAlpha = 1;
}
function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// glow sprite
const GLOW = (function () {
  const c = makeCanvas(128, 128), g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,190,90,0.9)'); gr.addColorStop(0.35, 'rgba(255,120,30,0.35)'); gr.addColorStop(1, 'rgba(255,80,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c;
})();
const GLOW_RED = (function () {
  const c = makeCanvas(128, 128), g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,60,80,0.8)'); gr.addColorStop(0.4, 'rgba(200,0,40,0.3)'); gr.addColorStop(1, 'rgba(120,0,20,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c;
})();
const GLOW_BLUE = (function () {
  const c = makeCanvas(128, 128), g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(160,200,255,0.8)'); gr.addColorStop(0.4, 'rgba(80,120,255,0.3)'); gr.addColorStop(1, 'rgba(40,60,200,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c;
})();

// ------------------------------------------------------------------ UI buttons (menus)
let ui = { buttons: [], focus: 0 };
function uiReset() { ui.buttons = []; }
function uiButton(id, label, x, y, w, h, action, o = {}) {
  ui.buttons.push({ id, label, x, y, w, h, action, o });
}
function uiUpdate() {
  // keyboard
  const n = ui.buttons.length;
  if (n) {
    if (once('ArrowDown', 'KeyS')) { ui.focus = (ui.focus + 1) % n; Audio.sfx('select'); }
    if (once('ArrowUp', 'KeyW')) { ui.focus = (ui.focus + n - 1) % n; Audio.sfx('select'); }
    ui.focus = clamp(ui.focus, 0, n - 1);
    const b = ui.buttons[ui.focus];
    if (b.o.slider) {
      if (once('ArrowLeft', 'KeyA')) { b.o.onSlide(clamp(b.o.value - 0.1, 0, 1)); }
      if (once('ArrowRight', 'KeyD')) { b.o.onSlide(clamp(b.o.value + 0.1, 0, 1)); }
    } else if (once('ArrowLeft', 'KeyA', 'ArrowRight', 'KeyD')) { /* swallow */ }
    if (once('Enter', 'Space', 'NumpadEnter')) { Audio.sfx('click'); b.action && b.action(); return; }
  }
  // sliders follow active pointers
  for (const p of pointers.values()) {
    for (const b of ui.buttons) {
      if (b.o.slider && p.sx > b.x && p.sx < b.x + b.w && p.sy > b.y && p.sy < b.y + b.h) {
        const sx = b.x + b.w * 0.5, sw = b.w * 0.4;
        if (p.x >= sx - 10) b.o.onSlide(clamp((p.x - sx) / sw, 0, 1));
      }
    }
  }
  for (const t of taps) {
    for (let i = 0; i < ui.buttons.length; i++) {
      const b = ui.buttons[i];
      if (t.x > b.x && t.x < b.x + b.w && t.y > b.y && t.y < b.y + b.h && t.sx > b.x && t.sx < b.x + b.w && t.sy > b.y && t.sy < b.y + b.h) {
        ui.focus = i;
        if (b.o.slider) {
          const sx = b.x + b.w * 0.5, sw = b.w * 0.4;
          if (t.x >= sx - 10) b.o.onSlide(clamp((t.x - sx) / sw, 0, 1));
          Audio.sfx('select');
        } else { Audio.sfx('click'); b.action && b.action(); }
        taps = [];
        return;
      }
    }
  }
}
function uiDraw(time) {
  ui.buttons.forEach((b, i) => {
    const focused = i === ui.focus && !usingTouch;
    let pressed = false;
    for (const p of pointers.values()) if (p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h) pressed = true;
    ctx.save();
    roundRect(b.x, b.y, b.w, b.h, 10);
    const gr = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
    gr.addColorStop(0, pressed ? 'rgba(120,10,25,0.9)' : 'rgba(30,18,40,0.82)');
    gr.addColorStop(1, pressed ? 'rgba(70,0,10,0.9)' : 'rgba(10,6,16,0.88)');
    ctx.fillStyle = gr; ctx.fill();
    ctx.lineWidth = focused || pressed ? 3 : 2;
    ctx.strokeStyle = focused || pressed ? '#ff3b4e' : 'rgba(200,40,60,0.75)';
    if (focused) { ctx.shadowColor = '#ff2040'; ctx.shadowBlur = 16 + Math.sin(time * 6) * 6; }
    ctx.stroke();
    ctx.restore();
    if (b.o.slider) {
      const rtl = settings.lang === 'ar';
      text(b.label, rtl ? b.x + b.w * 0.46 : b.x + 18, b.y + b.h / 2, 20, '#eee', rtl ? 'right' : 'left');
      const sx = b.x + b.w * 0.5, sw = b.w * 0.4, sy = b.y + b.h / 2;
      ctx.fillStyle = 'rgba(255,255,255,0.15)'; roundRect(sx, sy - 5, sw, 10, 5); ctx.fill();
      ctx.fillStyle = '#d0213a'; roundRect(sx, sy - 5, sw * b.o.value, 10, 5); ctx.fill();
      ctx.beginPath(); ctx.arc(sx + sw * b.o.value, sy, 13, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
      ctx.strokeStyle = '#d0213a'; ctx.lineWidth = 3; ctx.stroke();
      text(Math.round(b.o.value * 100) + '%', settings.lang === 'ar' ? b.x + 16 : b.x + b.w - 14, sy, 13, '#bbb', settings.lang === 'ar' ? 'left' : 'right', { bold: false });
    } else if (b.o.value !== undefined) {
      const rtl = settings.lang === 'ar';
      text(b.label, rtl ? b.x + b.w - 18 : b.x + 18, b.y + b.h / 2, 20, '#eee', rtl ? 'right' : 'left');
      text('‹  ' + b.o.value + '  ›', rtl ? b.x + 18 : b.x + b.w - 18, b.y + b.h / 2, 20, '#ff6b7a', rtl ? 'left' : 'right');
    } else {
      text(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, b.o.size || 24, pressed ? '#fff' : '#f3e7e9', 'center', { glow: focused ? '#ff2040' : null });
    }
  });
}

// ------------------------------------------------------------------ tiles (procedural stone matching the art)
const T = 54, ROWS = 10;
const TILESETS = {};
function makeTiles(tint) {
  const variants = { top: [], mid: [], deep: [] };
  for (const kind of ['top', 'mid', 'deep']) {
    for (let v = 0; v < 4; v++) {
      const c = makeCanvas(T, T), g = c.getContext('2d');
      const r = mulberry(v * 97 + kind.length * 13 + 7);
      const base = kind === 'deep' ? [34, 28, 44] : [58, 50, 72];
      g.fillStyle = `rgb(${base[0]},${base[1]},${base[2]})`; g.fillRect(0, 0, T, T);
      // bricks
      const rows = 3, bh = T / rows;
      for (let ry = 0; ry < rows; ry++) {
        const off = (ry % 2) * 13 + (r() * 6 | 0);
        for (let bx = -off; bx < T; bx += 26) {
          const sh = (r() * 26 - 13) | 0;
          const col = [base[0] + 14 + sh, base[1] + 12 + sh, base[2] + 18 + sh];
          g.fillStyle = `rgb(${col[0]},${col[1]},${col[2]})`;
          g.fillRect(bx + 1, ry * bh + 1, 24, bh - 2);
          g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(bx + 1, ry * bh + 1, 24, 2);
          g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(bx + 1, ry * bh + bh - 3, 24, 2);
          for (let k = 0; k < 6; k++) { g.fillStyle = `rgba(0,0,0,${0.15 + r() * 0.2})`; g.fillRect(bx + 2 + r() * 20, ry * bh + 3 + r() * (bh - 6), 2, 2); }
        }
      }
      if (kind === 'deep') { g.fillStyle = 'rgba(5,3,12,0.45)'; g.fillRect(0, 0, T, T); }
      if (kind === 'top') {
        // moss cap with drips
        g.fillStyle = '#2c5a26'; g.fillRect(0, 0, T, 9);
        g.fillStyle = '#4f8f36';
        for (let x = 0; x < T; x += 3) g.fillRect(x, 0, 3, 4 + r() * 5);
        g.fillStyle = '#7cc04c'; for (let x = 0; x < T; x += 4) if (r() < 0.6) g.fillRect(x, 0, 2, 2 + r() * 2);
        g.fillStyle = '#2c5a26';
        for (let k = 0; k < 4; k++) { const x = r() * T | 0; g.fillRect(x, 8, 3, 4 + r() * 14); }
      }
      if (tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(0, 0, T, T); }
      variants[kind].push(c);
    }
  }
  return variants;
}

// ------------------------------------------------------------------ level generation
const LEVELS = [
  { cols: 150, tint: null, overlay: null, enemyRate: 0.55, gapMax: 3, flyers: 0.15 },
  { cols: 180, tint: 'rgba(40,90,180,0.18)', overlay: 'rgba(20,50,140,0.22)', enemyRate: 0.75, gapMax: 4, flyers: 0.3 },
  { cols: 175, tint: 'rgba(170,20,40,0.2)', overlay: 'rgba(140,0,30,0.25)', enemyRate: 0.85, gapMax: 4, flyers: 0.35, boss: true }
];

function genLevel(n) {
  const cfg = LEVELS[n - 1];
  const r = mulberry(1234 + n * 77);
  const cols = cfg.cols;
  const solid = new Uint8Array(cols * ROWS);
  const lv = { n, cfg, cols, solid, w: cols * T, pickups: [], enemies: [], checkpoints: [], torches: [], gate: null, arena: null, heights: new Array(cols).fill(0) };
  const set = (c, row, v) => { if (c >= 0 && c < cols && row >= 0 && row < ROWS) solid[row * cols + c] = v; };
  const ground = (c, h) => { lv.heights[c] = h; for (let row = ROWS - h; row < ROWS; row++) set(c, row, 1); };
  const diff = settings.difficulty;
  const enemyRate = cfg.enemyRate * [0.6, 1, 1.35][diff];
  const topY = h => (ROWS - h) * T;
  let c = 0, h = 2;
  const endLen = cfg.boss ? 30 : 16;
  for (; c < 12; c++) ground(c, h);
  let sinceCheck = 0, keyPlaced = false;
  const addCoinsArc = (x0, x1, y) => {
    const k = Math.max(2, Math.round((x1 - x0) / 44));
    for (let i = 0; i <= k; i++) { const t = i / k; lv.pickups.push({ type: 'coin', x: lerp(x0, x1, t), y: y - Math.sin(t * Math.PI) * 90 }); }
  };
  const maybeEnemy = (c0, c1, hh) => {
    if (c1 - c0 < 3) return;
    if (r() < enemyRate) {
      const x = (c0 + 1 + r() * (c1 - c0 - 2)) * T;
      const kind = r() < (n === 1 ? 0.75 : 0.6) ? 'crawler' : 'spitter';
      lv.enemies.push(makeEnemy(kind, x, topY(hh)));
    }
    if (r() < cfg.flyers * [0.6, 1, 1.3][diff]) lv.enemies.push(makeEnemy('flyer', (c0 + (c1 - c0) / 2) * T, topY(hh) - 170 - r() * 60));
  };
  while (c < cols - endLen) {
    const type = r();
    if (sinceCheck > 38) {
      // checkpoint plateau
      for (let i = 0; i < 6; i++) ground(c + i, h);
      lv.checkpoints.push({ x: (c + 3) * T, y: topY(h), active: false });
      lv.torches.push({ x: (c + 0.5) * T, y: topY(h) - 70 });
      c += 6; sinceCheck = 0; continue;
    }
    let len;
    if (type < 0.22) {                       // flat run
      len = 6 + (r() * 6 | 0);
      for (let i = 0; i < len; i++) ground(c + i, h);
      maybeEnemy(c, c + len, h);
      if (r() < 0.5) for (let i = 1; i < len - 1; i += 2) lv.pickups.push({ type: 'coin', x: (c + i + 0.5) * T, y: topY(h) - 40 });
      if (r() < 0.35) lv.torches.push({ x: (c + 1 + r() * (len - 2)) * T, y: topY(h) - 70 });
    } else if (type < 0.38) {                // gap
      const g = 2 + (r() * Math.min(2, cfg.gapMax - 1) | 0);
      addCoinsArc(c * T - 10, (c + g) * T + 10, topY(h) - 40);
      c += g; len = 3;
      for (let i = 0; i < len; i++) ground(c + i, h);
    } else if (type < 0.5) {                 // steps up / down
      const nh = clamp(h + (r() < 0.5 ? 1 : -1) * (1 + (r() * 2 | 0)), 2, 6);
      h = nh; len = 5 + (r() * 4 | 0);
      for (let i = 0; i < len; i++) ground(c + i, h);
      maybeEnemy(c, c + len, h);
    } else if (type < 0.6 && h <= 4) {       // high ledge: needs mantle
      for (let i = 0; i < 2; i++) ground(c + i, h);
      h = Math.min(h + 3, 7); len = 6;
      for (let i = 2; i < len + 2; i++) ground(c + i, h);
      lv.pickups.push({ type: 'crystal', x: (c + 4) * T, y: topY(h) - 50 });
      if (r() < 0.5) lv.enemies.push(makeEnemy('spitter', (c + 5) * T, topY(h)));
      len += 2;
    } else if (type < 0.74) {                // pit with floating platforms
      const pw = 7 + (r() * 3 | 0);
      const py = clamp(h + 1 + (r() * 2 | 0), 3, 7);
      set(c + 1, ROWS - py, 1); set(c + 2, ROWS - py, 1); set(c + 3, ROWS - py, 1);
      set(c + pw - 3, ROWS - py, 1); set(c + pw - 2, ROWS - py, 1);
      lv.pickups.push({ type: r() < 0.3 ? 'potion_red' : 'crystal', x: (c + 2.5) * T, y: (ROWS - py) * T - 50 });
      if (!keyPlaced && !cfg.boss && c > cols * 0.62) { lv.pickups.push({ type: 'key', x: (c + pw - 2) * T, y: (ROWS - py) * T - 60 }); keyPlaced = true; }
      if (r() < 0.5) lv.enemies.push(makeEnemy('flyer', (c + pw / 2) * T, (ROWS - py) * T - 120));
      c += pw; len = 4;
      for (let i = 0; i < len; i++) ground(c + i, h);
    } else if (type < 0.84) {                // spikes
      len = 7;
      for (let i = 0; i < len; i++) ground(c + i, h);
      const s0 = 2 + (r() * 2 | 0), sl = 2 + (r() * 2 | 0);
      for (let i = s0; i < s0 + sl; i++) set(c + i, ROWS - h - 1, 2);
      addCoinsArc((c + s0 - 0.5) * T, (c + s0 + sl + 0.5) * T, topY(h) - 40);
    } else if (type < 0.92) {                // tower with platform and goodies
      len = 8;
      for (let i = 0; i < len; i++) ground(c + i, h);
      const ph = Math.min(h + 3, 7);
      for (let i = 2; i < 6; i++) set(c + i, ROWS - ph, 1);
      const loot = r();
      lv.pickups.push({ type: loot < 0.25 ? 'rifle' : loot < 0.5 ? 'grenade' : loot < 0.62 ? 'medkit' : loot < 0.7 ? 'potion_blue' : 'crystal', x: (c + 4) * T, y: (ROWS - ph) * T - 50 });
      maybeEnemy(c, c + len, h);
    } else {                                 // enemy nest
      len = 10;
      for (let i = 0; i < len; i++) ground(c + i, h);
      lv.enemies.push(makeEnemy('crawler', (c + 3) * T, topY(h)));
      if (n > 1 || diff > 0) lv.enemies.push(makeEnemy('crawler', (c + 7) * T, topY(h)));
      lv.pickups.push({ type: 'potion_red', x: (c + 9) * T, y: topY(h) - 40 });
      lv.torches.push({ x: (c + 5) * T, y: topY(h) - 70 });
    }
    c += len; sinceCheck += len;
  }
  // ending
  const endStart = c;
  if (h > 3) { // step down to arena / gate area
    for (; h > 2; h--) { ground(c, h); c++; }
  }
  for (; c < cols; c++) ground(c, h);
  // walls at both ends
  for (let row = 0; row < ROWS; row++) { set(0, row, 1); set(cols - 1, row, 1); }
  lv.heights[0] = ROWS; lv.heights[cols - 1] = ROWS;
  const gateCol = cols - 4;
  lv.gate = { x: gateCol * T, y: topY(lv.heights[gateCol]), open: false, openT: 0 };
  lv.torches.push({ x: (gateCol - 1.3) * T, y: lv.gate.y - 80 }, { x: (gateCol + 2.3) * T, y: lv.gate.y - 80 });
  if (cfg.boss) {
    const a0 = endStart + 2;
    lv.arena = { x0: a0 * T, x1: cols * T, entered: false, col: a0 };
    lv.boss = makeEnemy('boss', (cols - 9) * T, topY(lv.heights[cols - 9]));
    lv.enemies.push(lv.boss);
  } else if (!keyPlaced) {
    let kc = endStart - 4; while (kc > 12 && !lv.heights[kc]) kc--;
    lv.pickups.push({ type: 'key', x: (kc + 0.5) * T, y: topY(lv.heights[kc]) - 60 });
  }
  lv.pickups.forEach(p => { p.taken = false; p.bob = r() * 6; });
  lv.tiles = TILESETS[n] || (TILESETS[n] = makeTiles(cfg.tint));
  return lv;
}

function tileAt(lv, c, row) {
  if (c < 0 || c >= lv.cols) return 1;
  if (row < 0 || row >= ROWS) return 0;
  return lv.solid[row * lv.cols + c];
}
const isSolid = (lv, c, row) => tileAt(lv, c, row) === 1;

// ------------------------------------------------------------------ physics helpers
function box(e) { return { l: e.x - e.w / 2, r: e.x + e.w / 2, t: e.y - e.h, b: e.y }; }
function moveX(lv, e, dx) {
  e.x += dx; e.hitWall = 0;
  const b = box(e);
  const r0 = Math.floor(b.t / T), r1 = Math.floor((b.b - 0.01) / T);
  if (dx > 0) {
    const c = Math.floor((b.r - 0.01) / T);
    for (let row = r0; row <= r1; row++) if (isSolid(lv, c, row)) { e.x = c * T - e.w / 2; e.hitWall = 1; e.vx = 0; return; }
  } else if (dx < 0) {
    const c = Math.floor(b.l / T);
    for (let row = r0; row <= r1; row++) if (isSolid(lv, c, row)) { e.x = (c + 1) * T + e.w / 2; e.hitWall = -1; e.vx = 0; return; }
  }
}
function moveY(lv, e, dy) {
  e.y += dy; e.onGround = false;
  const b = box(e);
  const c0 = Math.floor((b.l + 0.01) / T), c1 = Math.floor((b.r - 0.01) / T);
  if (dy > 0) {
    const row = Math.floor((b.b - 0.01) / T);
    for (let c = c0; c <= c1; c++) if (isSolid(lv, c, row)) { e.y = row * T; e.vy = 0; e.onGround = true; return; }
  } else if (dy < 0) {
    const row = Math.floor(b.t / T);
    for (let c = c0; c <= c1; c++) if (isSolid(lv, c, row)) { e.y = (row + 1) * T + e.h; e.vy = 0; return; }
  }
}
function groundBelow(lv, x, y) { return isSolid(lv, Math.floor(x / T), Math.floor((y + 2) / T)); }

// ------------------------------------------------------------------ game state
const G = {
  scene: 'loading', t: 0, lv: null, player: null, cam: 0, shake: 0,
  bullets: [], eshots: [], grenades: [], particles: [], floaters: [], score: 0, lives: 3, kills: 0, levelTime: 0,
  msg: null, msgT: 0, fade: 0, sceneT: 0, prevScene: null, overlay: null, bossBar: 0, bgCache: {}
};

function makePlayer(x, y) {
  return {
    x, y, w: 30, h: 84, vx: 0, vy: 0, dir: 1, onGround: false, hitWall: 0,
    hp: 100, maxHp: 100, inv: 0, hurtT: 0, state: 'normal', stateT: 0, coyote: 0, jumpBuf: 0,
    rollCd: 0, fireCd: 0, gunT: 0, rifle: 0, grenades: 2, hasKey: false, landT: 0, dead: false, deadT: 0,
    animT: 0, mantleFrom: null, mantleTo: null, respawnX: x, respawnY: y, airT: 0
  };
}

function startLevel(n, keepStats) {
  G.lvNum = n;
  G.lv = genLevel(n);
  const start = { x: 3 * T, y: (ROWS - G.lv.heights[3]) * T };
  const old = G.player;
  G.player = makePlayer(start.x, start.y);
  if (keepStats && old) { G.player.grenades = old.grenades; G.player.rifle = old.rifle; }
  if (!keepStats) { G.score = 0; G.lives = [5, 3, 2][settings.difficulty]; }
  G.bullets = []; G.eshots = []; G.grenades = []; G.particles = []; G.floaters = [];
  G.kills = 0; G.levelTime = 0; G.cam = 0; G.bossBar = 0;
  G.player.respawnX = start.x; G.player.respawnY = start.y;
  setScene('intro');
}

function setScene(s) {
  G.prevScene = G.scene; G.scene = s; G.sceneT = 0; ui.focus = 0; taps = []; downs = [];
  if (s === 'title' || s === 'options' && G.prevScene === 'title') Audio.startMusic('title');
  if (s === 'play') Audio.startMusic(G.lv && G.lv.arena && G.lv.arena.entered ? 'boss' : 'level');
}
function showMsg(m, t = 2.2) { G.msg = m; G.msgT = t; }
function addScore(v, x, y) { G.score += v; if (x !== undefined) G.floaters.push({ x, y, txt: '+' + v, t: 1, c: '#ffd34d' }); }

// ------------------------------------------------------------------ enemies
function makeEnemy(kind, x, y) {
  const d = settings.difficulty;
  const hpM = [0.7, 1, 1.4][d];
  const base = { kind, x, y, vx: 0, vy: 0, dir: Math.random() < 0.5 ? -1 : 1, t: Math.random() * 10, flash: 0, dead: false, onGround: false, hitWall: 0, active: false };
  if (kind === 'crawler') return Object.assign(base, { w: 52, h: 38, hp: Math.ceil(3 * hpM), speed: rnd(60, 95) * [0.8, 1, 1.25][d], dmg: 15, score: 100 });
  if (kind === 'spitter') return Object.assign(base, { w: 44, h: 70, hp: Math.ceil(4 * hpM), cd: rnd(1, 2.5), dmg: 12, score: 150 });
  if (kind === 'flyer') return Object.assign(base, { w: 46, h: 34, hp: Math.ceil(2 * hpM), baseY: y, swoop: 0, dmg: 10, score: 120, homeX: x });
  if (kind === 'boss') return Object.assign(base, { w: 150, h: 210, hp: Math.ceil(70 * hpM), maxHp: Math.ceil(70 * hpM), cd: 2.5, phase: 1, attack: null, attackT: 0, slamX: 0, dmg: 20, score: 5000, dir: -1 });
  return base;
}

function updateEnemy(e, dt) {
  const lv = G.lv, p = G.player;
  e.t += dt; if (e.flash > 0) e.flash -= dt;
  const dx = p.x - e.x, dist = Math.abs(dx);
  if (!e.active) { if (Math.abs(e.x - (G.cam + VW / 2)) < VW) e.active = true; else return; }
  if (e.kind === 'crawler') {
    e.vy += 1800 * dt;
    // chase when close & same level
    let sp = e.speed;
    if (dist < 280 && Math.abs(p.y - e.y) < 60 && !p.dead) { e.dir = Math.sign(dx) || e.dir; sp *= 1.6; }
    e.vx = e.dir * sp;
    moveX(lv, e, e.vx * dt);
    if (e.hitWall) e.dir *= -1;
    moveY(lv, e, e.vy * dt);
    if (e.onGround && !groundBelow(lv, e.x + e.dir * (e.w / 2 + 4), e.y)) e.dir *= -1;
    if (e.y > VH + 200) e.dead = true;
  } else if (e.kind === 'spitter') {
    e.vy += 1800 * dt; moveY(lv, e, e.vy * dt);
    e.dir = Math.sign(dx) || 1;
    e.cd -= dt;
    if (e.cd <= 0 && dist < 620 && !p.dead) {
      e.cd = rnd(1.8, 2.8) * [1.3, 1, 0.8][settings.difficulty];
      const tFlight = clamp(dist / 420, 0.7, 1.4), g = 900;
      const sx = e.x + e.dir * 14, sy = e.y - 60;
      const ty = p.y - 40;
      G.eshots.push({ x: sx, y: sy, vx: (p.x - sx) / tFlight, vy: (ty - sy - 0.5 * g * tFlight * tFlight) / tFlight, g, r: 9, dmg: e.dmg, t: 0 });
      e.spitT = 0.3; Audio.sfx('spit');
    }
    if (e.spitT > 0) e.spitT -= dt;
  } else if (e.kind === 'flyer') {
    if (e.swoop > 0) {
      e.swoop -= dt;
      const ang = Math.atan2(p.y - 50 - e.y, p.x - e.x);
      e.vx = lerp(e.vx, Math.cos(ang) * 230, 0.05); e.vy = lerp(e.vy, Math.sin(ang) * 230, 0.05);
    } else {
      e.vx = lerp(e.vx, Math.sin(e.t * 0.8) * 60 + (e.homeX - e.x) * 0.5, 0.05);
      e.vy = lerp(e.vy, (e.baseY + Math.sin(e.t * 2.2) * 25 - e.y) * 2, 0.08);
      if (dist < 380 && !p.dead && Math.random() < dt * 0.9) e.swoop = 1.6;
    }
    e.x += e.vx * dt; e.y += e.vy * dt;
    e.dir = Math.sign(e.vx) || 1;
  } else if (e.kind === 'boss') updateBoss(e, dt);

  // contact damage
  if (!p.dead && e.kind !== 'boss' && overlap(box(e), box(p))) {
    hurtPlayer(e.dmg, Math.sign(p.x - e.x) || 1);
    if (e.kind === 'flyer') { e.swoop = 0; e.vx = -Math.sign(dx) * 200; e.vy = -150; }
  }
}

function updateBoss(e, dt) {
  const p = G.player, lv = G.lv;
  if (!lv.arena.entered) return;
  e.phase = e.hp < e.maxHp * 0.5 ? 2 : 1;
  e.dir = Math.sign(p.x - e.x) || -1;
  const speedM = e.phase === 2 ? 1.45 : 1;
  if (e.attack) {
    e.attackT += dt;
    if (e.attack === 'spores') {
      const shots = e.phase === 2 ? 7 : 5;
      const k = Math.floor(e.attackT / (0.22 / speedM));
      while ((e.fired || 0) < Math.min(k, shots)) {
        e.fired = (e.fired || 0) + 1;
        const tf = rnd(0.9, 1.4), g = 900;
        const tx = p.x + rnd(-160, 160), sx = e.x - 40, sy = e.y - 170;
        G.eshots.push({ x: sx, y: sy, vx: (tx - sx) / tf, vy: ((p.y - 20) - sy - 0.5 * g * tf * tf) / tf, g, r: 11, dmg: 14, t: 0, big: true });
        Audio.sfx('spit');
      }
      if (e.attackT > 0.22 / speedM * shots + 0.6) e.attack = null;
    } else if (e.attack === 'slam') {
      if (e.attackT < 0.05) e.slamX = p.x;
      if (e.attackT > 0.85 / speedM && !e.slammed) { e.slammed = true; G.shake = 10; Audio.sfx('explode'); vibrate(60); }
      if (e.slammed && e.attackT < 0.85 / speedM + 0.5) {
        const hb = { l: e.slamX - 28, r: e.slamX + 28, t: e.y - 230, b: e.y };
        if (overlap(hb, box(p))) hurtPlayer(22, Math.sign(p.x - e.slamX) || 1);
      }
      if (e.attackT > 0.85 / speedM + 0.7) e.attack = null;
    } else if (e.attack === 'spawn') {
      if (!e.spawned) {
        e.spawned = true; Audio.sfx('roar'); G.shake = 8;
        const alive = lv.enemies.filter(x => !x.dead && x.kind !== 'boss').length;
        if (alive < 4) {
          const c = makeEnemy('crawler', e.x - 110, e.y); c.active = true; c.dir = -1; lv.enemies.push(c);
          if (e.phase === 2) { const f = makeEnemy('flyer', e.x - 60, e.y - 260); f.active = true; f.swoop = 2; lv.enemies.push(f); }
        }
      }
      if (e.attackT > 1.2) e.attack = null;
    }
  } else {
    e.cd -= dt * speedM;
    if (e.cd <= 0) {
      const r = Math.random();
      e.attack = r < 0.42 ? 'spores' : r < 0.8 ? 'slam' : 'spawn';
      e.attackT = 0; e.fired = 0; e.slammed = false; e.spawned = false;
      e.cd = rnd(1.4, 2.2) * [1.3, 1, 0.8][settings.difficulty];
    }
  }
  // body contact
  if (!p.dead && overlap(box(e), box(p))) hurtPlayer(20, -1);
}

function damageEnemy(e, dmg, kx) {
  if (e.dead) return;
  e.hp -= dmg; e.flash = 0.12;
  spawnGoo(e.x + rnd(-10, 10), e.y - e.h / 2, 5, e.kind === 'boss' ? '#b8183a' : '#7a2bb0');
  Audio.sfx('hit');
  if (e.kind !== 'boss' && kx) e.x += kx * 4;
  if (e.hp <= 0) {
    e.dead = true; G.kills++;
    addScore(e.score, e.x, e.y - e.h);
    spawnGoo(e.x, e.y - e.h / 2, e.kind === 'boss' ? 80 : 22, e.kind === 'boss' ? '#b8183a' : '#7a2bb0');
    Audio.sfx('kill');
    if (Math.random() < 0.22 && e.kind !== 'boss') G.lv.pickups.push({ type: Math.random() < 0.7 ? 'coin' : 'potion_red', x: e.x, y: e.y - 30, taken: false, bob: 0 });
    if (e.kind === 'boss') {
      G.shake = 25; Audio.sfx('roar'); vibrate(400);
      for (let i = 0; i < 8; i++) setTimeout(() => { explosion(e.x + rnd(-80, 80), e.y - rnd(20, 200), true); }, i * 180);
      G.lv.pickups.push({ type: 'key', x: e.x, y: e.y - 60, taken: false, bob: 0 });
      G.lv.enemies.forEach(x => { if (x.kind !== 'boss' && !x.dead) { x.dead = true; spawnGoo(x.x, x.y - 20, 12, '#7a2bb0'); } });
      Audio.startMusic('level');
    }
  }
}

// ------------------------------------------------------------------ player logic
function hurtPlayer(dmg, dir) {
  const p = G.player;
  if (p.dead || p.inv > 0 || p.state === 'roll') return;
  dmg = Math.round(dmg * [0.6, 1, 1.4][settings.difficulty]);
  p.hp -= dmg; p.inv = 1.1; p.hurtT = 0.35;
  p.vx = dir * 260; p.vy = -320; p.state = 'normal';
  G.shake = 8; vibrate(80); Audio.sfx('hurt');
  G.floaters.push({ x: p.x, y: p.y - 100, txt: '-' + dmg, t: 1, c: '#ff4d5e' });
  if (p.hp <= 0) killPlayer();
}
function killPlayer() {
  const p = G.player;
  if (p.dead) return;
  p.hp = 0; p.dead = true; p.deadT = 0; p.vx = 0; p.inv = 0;
  Audio.sfx('die'); vibrate(300);
  G.lives--;
}
function respawn() {
  const p = G.player;
  const cp = [...G.lv.checkpoints].reverse().find(c => c.active);
  const x = cp ? cp.x : p.respawnX, y = cp ? cp.y : p.respawnY;
  Object.assign(p, { x, y: y - 1, vx: 0, vy: 0, hp: p.maxHp, dead: false, deadT: 0, inv: 2, state: 'normal', hurtT: 0 });
  G.cam = clamp(x - VW * 0.4, 0, G.lv.w - VW);
  G.eshots = [];
}

function updatePlayer(dt) {
  const p = G.player, lv = G.lv;
  p.animT += dt;
  if (p.inv > 0) p.inv -= dt;
  if (p.hurtT > 0) p.hurtT -= dt;
  if (p.rollCd > 0) p.rollCd -= dt;
  if (p.fireCd > 0) p.fireCd -= dt;
  if (p.gunT > 0) p.gunT -= dt;
  if (p.landT > 0) p.landT -= dt;

  if (p.dead) {
    p.deadT += dt;
    p.vy += 2000 * dt; moveY(lv, p, p.vy * dt);
    if (p.deadT > 1.6) {
      if (G.lives > 0) respawn(); else { setScene('gameover'); progress.best = Math.max(progress.best, G.score); saveProgress(); }
    }
    return;
  }

  // fell into a pit
  if (p.y > VH + 120) { killPlayer(); p.deadT = 0.8; return; }

  const L_ = input.left(), R_ = input.right();
  const move = (R_ ? 1 : 0) - (L_ ? 1 : 0);

  if (input.jumpPressed()) p.jumpBuf = 0.14; else p.jumpBuf -= dt;

  if (p.state === 'mantle') {
    p.stateT += dt;
    const D = 0.42, k = clamp(p.stateT / D, 0, 1);
    const a = p.mantleFrom, b = p.mantleTo;
    if (k < 0.6) { const q = k / 0.6; p.x = a.x + (b.x - a.x) * 0.25 * q; p.y = lerp(a.y, b.y, 1 - (1 - q) * (1 - q)); }
    else { const q = (k - 0.6) / 0.4; p.x = lerp(a.x + (b.x - a.x) * 0.25, b.x, q); p.y = b.y; }
    if (k >= 1) { p.state = 'normal'; p.vy = 0; p.vx = p.dir * 80; p.onGround = true; }
    return;
  }

  if (p.state === 'roll') {
    p.stateT += dt;
    p.vx = p.dir * 470 * (1 - p.stateT / 0.5 * 0.35);
    if (p.stateT > 0.5) { p.state = 'normal'; p.h = 84; }
    if (p.stateT > 0.5 && !canStand(p)) { p.state = 'roll'; p.stateT = 0.45; p.h = 48; }
  } else {
    const accel = p.onGround ? 2600 : 1600, maxV = 290;
    if (move && p.hurtT <= 0) { p.vx += move * accel * dt; p.dir = move; }
    else { const fr = p.onGround ? 2200 : 500; p.vx -= Math.sign(p.vx) * Math.min(Math.abs(p.vx), fr * dt); }
    p.vx = clamp(p.vx, -maxV - (p.hurtT > 0 ? 100 : 0), maxV + (p.hurtT > 0 ? 100 : 0));

    if (p.onGround) p.coyote = 0.1; else p.coyote -= dt;
    if (p.jumpBuf > 0 && p.coyote > 0) {
      p.vy = -800; p.coyote = 0; p.jumpBuf = 0; p.onGround = false; p.airT = 0;
      Audio.sfx('jump'); dust(p.x, p.y, 0.6);
    }
    if (!input.jumpHeld() && p.vy < -300) p.vy += 2600 * dt; // variable jump height

    if (input.rollPressed() && p.rollCd <= 0 && p.onGround) {
      p.state = 'roll'; p.stateT = 0; p.rollCd = 0.65; p.h = 48;
      if (move) p.dir = move;
      Audio.sfx('roll'); dust(p.x, p.y, 1);
    }
  }

  // shooting
  if (input.shootHeld() && p.fireCd <= 0 && p.state !== 'roll' && p.hurtT <= 0) {
    const rifle = p.rifle > 0;
    p.fireCd = rifle ? 0.1 : 0.3; p.gunT = 0.25;
    if (rifle) p.rifle--;
    const by = p.y - (p.onGround ? 58 : 60) + (rifle ? rnd(-3, 3) : 0);
    G.bullets.push({ x: p.x + p.dir * 40, y: by, vx: p.dir * (rifle ? 1100 : 950), life: 0.6, dmg: 1, rifle });
    Audio.sfx(rifle ? 'rifle' : 'shoot');
    G.particles.push({ type: 'flash', x: p.x + p.dir * 50, y: by, t: 0.06, life: 0.06, dir: p.dir });
    if (rifle && p.rifle === 0) showMsg('', 0);
  }
  if (input.grenadePressed() && p.grenades > 0 && p.state !== 'roll') {
    p.grenades--; p.gunT = 0.2;
    G.grenades.push({ x: p.x + p.dir * 20, y: p.y - 70, vx: p.dir * 380 + p.vx * 0.3, vy: -480, t: 0, w: 14, h: 14, onGround: false, hitWall: 0 });
    Audio.sfx('throw');
  }

  // physics
  const wasGround = p.onGround;
  p.vy = Math.min(p.vy + 2100 * dt, 1100);
  const steps = Math.ceil(Math.max(Math.abs(p.vx), Math.abs(p.vy)) * dt / 20) || 1;
  for (let i = 0; i < steps; i++) {
    moveX(lv, p, p.vx * dt / steps);
    if (p.hitWall) break;
  }
  const hitWall = p.hitWall;
  for (let i = 0; i < steps; i++) { moveY(lv, p, p.vy * dt / steps); if (p.onGround || p.vy === 0) break; }
  if (!p.onGround) p.airT += dt;
  if (p.onGround && !wasGround && p.airT > 0.25) { p.landT = 0.12; Audio.sfx('land'); dust(p.x, p.y, 0.5); }
  if (p.onGround) p.airT = 0;

  // ledge grab -> mantle
  if (p.state === 'normal' && !p.onGround && hitWall && hitWall === move && p.vy > -420) tryMantle(p, hitWall);

  // spikes
  const b = box(p);
  for (let c = Math.floor(b.l / T); c <= Math.floor(b.r / T); c++) {
    for (let row = Math.floor(b.t / T); row <= Math.floor((b.b - 1) / T); row++) {
      if (tileAt(lv, c, row) === 2 && b.b > row * T + T * 0.55) hurtPlayer(25, -p.dir);
    }
  }
}
function canStand(p) {
  const b = { l: p.x - p.w / 2, r: p.x + p.w / 2, t: p.y - 84 };
  const row = Math.floor(b.t / T);
  for (let c = Math.floor(b.l / T); c <= Math.floor((b.r - 0.01) / T); c++) if (isSolid(G.lv, c, row)) return false;
  return true;
}
function tryMantle(p, dir) {
  const lv = G.lv;
  const wc = dir > 0 ? Math.floor((p.x + p.w / 2 + 2) / T) : Math.floor((p.x - p.w / 2 - 2) / T);
  // find ledge row: top-most solid in wc, with empty above, within reach
  for (let row = 1; row < ROWS; row++) {
    if (isSolid(lv, wc, row) && !isSolid(lv, wc, row - 1)) {
      const ledgeY = row * T;
      const reachTop = p.y - p.h - 40, reachBot = p.y - 20;
      if (ledgeY >= reachTop && ledgeY <= reachBot && !isSolid(lv, wc, row - 2)) {
        p.state = 'mantle'; p.stateT = 0;
        p.mantleFrom = { x: p.x, y: p.y };
        p.mantleTo = { x: dir > 0 ? wc * T + p.w / 2 + 4 : (wc + 1) * T - p.w / 2 - 4, y: ledgeY };
        p.vx = 0; p.vy = 0; Audio.sfx('roll');
        return true;
      }
    }
  }
  return false;
}

// ------------------------------------------------------------------ particles / fx
function spawnGoo(x, y, n, col) {
  for (let i = 0; i < n; i++) G.particles.push({ type: 'goo', x, y, vx: rnd(-260, 260), vy: rnd(-380, 60), t: rnd(0.5, 1), life: 1, c: col, s: rnd(2, 6) });
}
function dust(x, y, k) { G.particles.push({ type: 'dust', x, y: y - 10, t: 0.4, life: 0.4, s: 0.35 * k + 0.2 }); }
function explosion(x, y, big) {
  G.particles.push({ type: 'boom', x, y, t: 0.6, life: 0.6, s: big ? 1.6 : 1.1 });
  for (let i = 0; i < 18; i++) G.particles.push({ type: 'spark', x, y, vx: rnd(-420, 420), vy: rnd(-520, 100), t: rnd(0.3, 0.7), life: 0.7, c: i % 2 ? '#ffcc55' : '#ff6633', s: rnd(2, 4) });
  G.shake = Math.max(G.shake, big ? 16 : 10);
  Audio.sfx('explode'); vibrate(90);
}
function updateFx(dt) {
  for (const q of G.particles) {
    q.t -= dt;
    if (q.type === 'goo' || q.type === 'spark') { q.vy += 1200 * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
    if (q.type === 'ember') { q.x += q.vx * dt; q.y += q.vy * dt; }
  }
  G.particles = G.particles.filter(q => q.t > 0);
  for (const f of G.floaters) { f.t -= dt; f.y -= 40 * dt; }
  G.floaters = G.floaters.filter(f => f.t > 0);
}

function updateProjectiles(dt) {
  const lv = G.lv, p = G.player;
  for (const b of G.bullets) {
    const steps = 3;
    for (let i = 0; i < steps && b.life > 0; i++) {
      b.x += b.vx * dt / steps;
      if (isSolid(lv, Math.floor(b.x / T), Math.floor(b.y / T))) { b.life = 0; G.particles.push({ type: 'spark', x: b.x, y: b.y, vx: -Math.sign(b.vx) * 150, vy: -100, t: 0.2, life: 0.2, c: '#ffd27a', s: 2 }); break; }
      for (const e of lv.enemies) {
        if (e.dead || !e.active) continue;
        const eb = box(e);
        if (b.x > eb.l && b.x < eb.r && b.y > eb.t && b.y < eb.b) { damageEnemy(e, b.dmg, Math.sign(b.vx)); b.life = 0; break; }
      }
    }
    b.life -= dt;
  }
  G.bullets = G.bullets.filter(b => b.life > 0);

  for (const s of G.eshots) {
    s.t += dt; s.vy += s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt;
    if (isSolid(lv, Math.floor(s.x / T), Math.floor(s.y / T)) || s.y > VH + 50 || s.t > 4) { s.dead = true; spawnGoo(s.x, s.y, 6, '#8bd13a'); continue; }
    const pb = box(p);
    if (!p.dead && s.x > pb.l - s.r && s.x < pb.r + s.r && s.y > pb.t - s.r && s.y < pb.b + s.r) {
      if (p.state !== 'roll') { hurtPlayer(s.dmg, Math.sign(s.vx) || 1); s.dead = true; spawnGoo(s.x, s.y, 8, '#8bd13a'); }
    }
  }
  G.eshots = G.eshots.filter(s => !s.dead);

  for (const g of G.grenades) {
    g.t += dt; g.vy += 1500 * dt;
    const vxB = g.vx; moveX(lv, g, g.vx * dt); if (g.hitWall) g.vx = -vxB * 0.5;
    const vyBefore = g.vy;
    moveY(lv, g, g.vy * dt);
    if (g.onGround) { g.vy = -Math.abs(vyBefore) * 0.35; g.vx *= 0.7; if (Math.abs(g.vy) < 60) g.vy = 0; }
    if (g.t > 1.1) {
      g.dead = true;
      explosion(g.x, g.y - 10, false);
      for (const e of lv.enemies) {
        if (e.dead || !e.active) continue;
        const d = Math.hypot(e.x - g.x, (e.y - e.h / 2) - g.y);
        if (d < 130 + e.w / 2) damageEnemy(e, 6, Math.sign(e.x - g.x));
      }
    }
  }
  G.grenades = G.grenades.filter(g => !g.dead);
}

function updatePickups(dt) {
  const p = G.player;
  if (p.dead) return;
  const pb = box(p);
  for (const it of G.lv.pickups) {
    if (it.taken) continue;
    it.bob += dt;
    const r = it.type === 'coin' ? 18 : 24;
    const iy = it.y + Math.sin(it.bob * 3) * 4;
    if (it.x + r > pb.l && it.x - r < pb.r && iy + r > pb.t && iy - r < pb.b) {
      it.taken = true;
      switch (it.type) {
        case 'coin': addScore(10, it.x, iy); Audio.sfx('coin'); break;
        case 'crystal': addScore(50, it.x, iy); Audio.sfx('gem'); break;
        case 'potion_red': p.hp = Math.min(p.maxHp, p.hp + 30); Audio.sfx('heal'); G.floaters.push({ x: it.x, y: iy, txt: '+30', t: 1, c: '#ff6b7a' }); break;
        case 'medkit': p.hp = Math.min(p.maxHp, p.hp + 60); Audio.sfx('heal'); G.floaters.push({ x: it.x, y: iy, txt: '+60', t: 1, c: '#ff6b7a' }); break;
        case 'potion_blue': G.lives++; Audio.sfx('power'); showMsg(L('life')); break;
        case 'rifle': p.rifle += 80; Audio.sfx('power'); showMsg(L('rifle')); break;
        case 'grenade': p.grenades += 3; Audio.sfx('power'); showMsg(L('grenades') + ' +3'); break;
        case 'key': p.hasKey = true; Audio.sfx('gem'); showMsg(L('gotkey'), 3); addScore(500, it.x, iy); break;
      }
      for (let i = 0; i < 8; i++) G.particles.push({ type: 'spark', x: it.x, y: iy, vx: rnd(-150, 150), vy: rnd(-250, 0), t: 0.4, life: 0.4, c: '#ffe9a0', s: 2 });
    }
  }
  // checkpoints
  for (const c of G.lv.checkpoints) {
    if (!c.active && p.x > c.x - 20) {
      c.active = true; Audio.sfx('checkpoint'); showMsg(L('checkpoint'), 1.5);
      p.hp = Math.max(p.hp, Math.min(p.maxHp, p.hp + 25));
    }
  }
  // gate
  const g = G.lv.gate;
  if (g.open) g.openT = Math.min(1, g.openT + dt * 0.8);
  if (!g.open && p.hasKey && p.x > g.x - 150) { g.open = true; Audio.sfx('gate'); G.shake = 6; }
  if (!(g.open && g.openT > 0.55) && p.x + p.w / 2 > g.x + 6) { p.x = g.x + 6 - p.w / 2; if (p.vx > 0) p.vx = 0; }
  if (g.open && g.openT > 0.55 && p.x > g.x + T * 0.8) levelComplete();
  else if (!g.open && !p.hasKey && Math.abs(p.x - (g.x + T)) < 140 && G.msgT <= 0) showMsg(L('findkey'), 2);
}

function levelComplete() {
  const bonus = Math.max(0, Math.round(3000 - G.levelTime * 10)) + Math.round(G.player.hp) * 5;
  G.score += bonus; G.lastBonus = bonus;
  progress.unlocked = Math.max(progress.unlocked, Math.min(3, G.lvNum + 1));
  progress.best = Math.max(progress.best, G.score);
  saveProgress();
  Audio.sfx('win'); vibrate(150);
  setScene(G.lvNum >= 3 ? 'victory' : 'clear');
}

// ------------------------------------------------------------------ play update
function updatePlay(dt) {
  const p = G.player, lv = G.lv;
  G.levelTime += dt;
  updateTouch();
  const lay = touchLayout();
  if (once('Escape', 'KeyP') || downs.some(d => Math.hypot(d.x - lay.pause.x, d.y - lay.pause.y) < 40)) { setScene('pause'); return; }

  updatePlayer(dt);
  for (const e of lv.enemies) if (!e.dead) updateEnemy(e, dt);
  if (lv.enemies.length > 80) lv.enemies = lv.enemies.filter(e => !e.dead || e.kind === 'boss');
  updateProjectiles(dt);
  updatePickups(dt);
  updateFx(dt);

  // boss arena
  if (lv.arena && !lv.arena.entered && p.x > lv.arena.x0 + 3 * T) {
    lv.arena.entered = true;
    for (let row = 0; row < ROWS - lv.heights[lv.arena.col]; row++) lv.solid[row * lv.cols + lv.arena.col] = 1;
    Audio.sfx('roar'); G.shake = 14; showMsg(L('boss'), 2.5); Audio.startMusic('boss');
  }
  if (lv.boss) G.bossBar = lerp(G.bossBar, Math.max(0, lv.boss.hp) / lv.boss.maxHp, 0.1);

  // camera
  let target = p.x - VW * 0.42 + p.dir * 60;
  let minX = 0, maxX = lv.w - VW;
  if (lv.arena && lv.arena.entered) minX = Math.min(lv.arena.x0, maxX);
  G.cam = clamp(lerp(G.cam, target, 1 - Math.pow(0.002, dt)), minX, Math.max(minX, maxX));
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 40);
  if (G.msgT > 0) G.msgT -= dt;
}

// ------------------------------------------------------------------ rendering: world
function getBgCanvas(n) {
  const key = n + '_' + Math.round(VW);
  if (G.bgCache[key]) return G.bgCache[key];
  const img = IMG.bg;
  const s = Math.max(VH / img.height, (VW + 240) / img.width);
  const c = makeCanvas(Math.round(img.width * s), Math.round(img.height * s)), g = c.getContext('2d');
  g.drawImage(img, 0, 0, c.width, c.height);
  const ov = LEVELS[n - 1].overlay;
  if (ov) { g.fillStyle = ov; g.fillRect(0, 0, c.width, c.height); }
  // darken lower part so gameplay layer reads clearly
  const gr = g.createLinearGradient(0, c.height * 0.35, 0, c.height);
  gr.addColorStop(0, 'rgba(5,3,15,0.18)'); gr.addColorStop(1, 'rgba(5,3,15,0.6)');
  g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
  G.bgCache = { [key]: c };
  return c;
}

function drawBackground() {
  const lv = G.lv;
  const bg = getBgCanvas(lv.n);
  const range = Math.max(1, lv.w - VW);
  const k = (bg.width - VW) / range;
  const bx = -G.cam * k;
  ctx.drawImage(bg, bx, (VH - bg.height) / 2 - 10);
  // moving fog
  ctx.save();
  ctx.globalAlpha = 0.18;
  for (let i = 0; i < 4; i++) {
    const fx = ((G.t * (12 + i * 6) - G.cam * 0.3 + i * 400) % (VW + 600)) - 300;
    const gr = ctx.createRadialGradient(fx, VH * 0.72 + i * 20, 0, fx, VH * 0.72 + i * 20, 260);
    gr.addColorStop(0, 'rgba(170,170,220,1)'); gr.addColorStop(1, 'rgba(170,170,220,0)');
    ctx.fillStyle = gr; ctx.fillRect(fx - 300, VH * 0.4, 600, VH * 0.6);
  }
  ctx.restore();
}

function drawTiles() {
  const lv = G.lv, tiles = lv.tiles;
  const c0 = Math.max(0, Math.floor(G.cam / T) - 1), c1 = Math.min(lv.cols - 1, Math.ceil((G.cam + VW) / T) + 1);
  for (let c = c0; c <= c1; c++) {
    for (let row = 0; row < ROWS; row++) {
      const v = tileAt(lv, c, row);
      const x = Math.round(c * T - G.cam), y = row * T;
      if (v === 1) {
        const above = row > 0 && isSolid(lv, c, row - 1);
        const k = !above ? 'top' : (row > 0 && isSolid(lv, c, row - 2) ? 'deep' : 'mid');
        const im = tiles[k][(hash2(c, row) * 4) | 0];
        ctx.drawImage(im, x, y, T + 0.5, T + 0.5);
        // side shading
        if (!isSolid(lv, c - 1, row)) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x, y, 4, T); }
        if (!isSolid(lv, c + 1, row)) { ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x + T - 5, y, 5, T); }
        if (!isSolid(lv, c, row + 1) && row < ROWS - 1) {
          ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x, y + T - 6, T, 6);
          // hanging vines
          if (hash2(c, row + 9) < 0.5) { ctx.fillStyle = '#2f5d28'; const vx = x + hash2(c, 3) * 40; ctx.fillRect(vx, y + T - 2, 3, 12 + hash2(c, 4) * 22); }
        }
      } else if (v === 2) {
        // spikes
        const by = y + T;
        ctx.fillStyle = '#2a2530'; ctx.fillRect(x, by - 8, T, 8);
        for (let i = 0; i < 5; i++) {
          const sx = x + 3 + i * 10.4;
          ctx.beginPath(); ctx.moveTo(sx, by - 6); ctx.lineTo(sx + 5, by - 34); ctx.lineTo(sx + 10, by - 6); ctx.closePath();
          const gr = ctx.createLinearGradient(sx, 0, sx + 10, 0); gr.addColorStop(0, '#9c96a8'); gr.addColorStop(1, '#4a4452');
          ctx.fillStyle = gr; ctx.fill();
          ctx.fillStyle = '#7a1020'; ctx.fillRect(sx + 4, by - 33, 2, 5);
        }
      }
    }
  }
}

function drawTorches() {
  for (const t of G.lv.torches) {
    const x = t.x - G.cam; if (x < -100 || x > VW + 100) continue;
    ctx.fillStyle = '#3b2a1c'; ctx.fillRect(x - 3, t.y, 6, 70); ctx.fillRect(x - 9, t.y + 64, 18, 6);
    ctx.fillStyle = '#5a4128'; ctx.fillRect(x - 7, t.y, 14, 5);
    const fl = Math.sin(G.t * 13 + t.x) * 2 + Math.sin(G.t * 7.3 + t.x * 0.3) * 1.5;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const gs = 130 + fl * 6;
    ctx.globalAlpha = 0.55; ctx.drawImage(GLOW, x - gs / 2, t.y - 6 - gs / 2, gs, gs);
    ctx.restore();
    ctx.fillStyle = '#ff9c2a'; ctx.beginPath(); ctx.ellipse(x, t.y - 6, 6, 11 + fl, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe28a'; ctx.beginPath(); ctx.ellipse(x, t.y - 3, 3, 6 + fl * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawCheckpoints() {
  for (const c of G.lv.checkpoints) {
    const x = c.x - G.cam; if (x < -80 || x > VW + 80) continue;
    ctx.fillStyle = '#4a3a2a'; ctx.fillRect(x - 3, c.y - 120, 6, 120);
    ctx.fillStyle = '#c8a050'; ctx.fillRect(x - 5, c.y - 124, 10, 6);
    const h = c.active ? 60 : 30, wave = Math.sin(G.t * 4 + c.x) * 3;
    ctx.fillStyle = c.active ? '#c0142e' : '#5a1a24';
    ctx.beginPath(); ctx.moveTo(x + 3, c.y - 118); ctx.lineTo(x + 38 + wave, c.y - 118); ctx.lineTo(x + 38 + wave * 1.4, c.y - 118 + h); ctx.lineTo(x + 20, c.y - 118 + h - 10); ctx.lineTo(x + 3, c.y - 118 + h); ctx.closePath(); ctx.fill();
    if (c.active) {
      ctx.strokeStyle = '#f4e3c8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + 20 + wave * 0.5, c.y - 92, 8, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 20 + wave * 0.5, c.y - 104); ctx.lineTo(x + 20 + wave * 0.5, c.y - 76); ctx.stroke();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.4; ctx.drawImage(GLOW_RED, x - 40, c.y - 150, 120, 120); ctx.restore();
    }
  }
}

function drawGate() {
  const g = G.lv.gate, x = g.x - G.cam, y = g.y;
  if (x < -200 || x > VW + 200) return;
  const w = T * 2, h = T * 3.2;
  // stone arch
  ctx.fillStyle = '#2a2236';
  ctx.fillRect(x - 22, y - h - 30, w + 44, h + 30);
  ctx.fillStyle = '#05030a';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h + 40); ctx.arc(x + w / 2, y - h + 40, w / 2, Math.PI, 0); ctx.lineTo(x + w, y); ctx.closePath(); ctx.fill();
  // light from inside when open
  if (g.open) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6 * g.openT; ctx.drawImage(GLOW_BLUE, x - 40, y - h - 20, w + 80, h + 40); ctx.restore(); }
  // bars
  ctx.save();
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h + 40); ctx.arc(x + w / 2, y - h + 40, w / 2, Math.PI, 0); ctx.lineTo(x + w, y); ctx.closePath(); ctx.clip();
  const lift = g.openT * h;
  ctx.fillStyle = '#4b4652';
  for (let i = 0; i <= 6; i++) ctx.fillRect(x + 4 + i * (w - 8) / 6 - 2, y - h - lift, 5, h);
  for (let j = 1; j < 5; j++) ctx.fillRect(x, y - lift - j * h / 5, w, 4);
  ctx.restore();
  // arch stones
  ctx.strokeStyle = '#5a4f6a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x - 3, y - h + 40); ctx.arc(x + w / 2, y - h + 40, w / 2 + 3, Math.PI, 0); ctx.lineTo(x + w + 3, y); ctx.stroke();
  // banners like the art
  for (const bx of [x - 18, x + w + 4]) {
    ctx.fillStyle = '#b3122a'; ctx.beginPath(); ctx.moveTo(bx, y - h); ctx.lineTo(bx + 14, y - h); ctx.lineTo(bx + 14, y - h + 70); ctx.lineTo(bx + 7, y - h + 62); ctx.lineTo(bx, y - h + 70); ctx.closePath(); ctx.fill();
  }
  // key hint
  if (!g.open) {
    const pulse = 0.6 + Math.sin(G.t * 4) * 0.4;
    ctx.globalAlpha = G.player.hasKey ? 1 : pulse * 0.7;
    const ki = IMG.i_key; ctx.drawImage(ki, x + w / 2 - 12, y - h - 24, 24, 32);
    ctx.globalAlpha = 1;
  }
}

function drawPickups() {
  for (const it of G.lv.pickups) {
    if (it.taken) continue;
    const x = it.x - G.cam; if (x < -60 || x > VW + 60) continue;
    const y = it.y + Math.sin(it.bob * 3) * 4;
    const im = IMG['i_' + it.type]; if (!im || !im.width) continue;
    let s = { coin: 0.45, crystal: 0.5, potion_red: 0.55, potion_blue: 0.55, medkit: 0.55, key: 0.5, rifle: 0.22, grenade: 0.5 }[it.type] || 0.5;
    let w = im.width * s, h = im.height * s;
    if (it.type === 'coin') w *= Math.abs(Math.cos(it.bob * 3));
    if (it.type === 'key' || it.type === 'crystal' || it.type === 'potion_blue' || it.type === 'rifle') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + Math.sin(it.bob * 4) * 0.15;
      ctx.drawImage(it.type === 'key' || it.type === 'rifle' ? GLOW : GLOW_BLUE, x - 40, y - 40, 80, 80); ctx.restore();
    }
    ctx.drawImage(im, x - w / 2, y - h / 2, w, h);
  }
}

// ---- procedural parasites
function drawEnemy(e) {
  const x = e.x - G.cam, y = e.y;
  if (x < -250 || x > VW + 250) return;
  ctx.save();
  if (e.flash > 0) ctx.filter = 'brightness(2.2)';
  if (e.kind === 'crawler') {
    const t = e.t * 10, d = e.dir;
    ctx.translate(x, y);
    // legs
    ctx.strokeStyle = '#2a0f22'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const lx = (-18 + i * 12) * d, ph = Math.sin(t + i * 1.6) * 6;
      ctx.beginPath(); ctx.moveTo(lx, -14); ctx.lineTo(lx + 8 * d + ph, -22); ctx.lineTo(lx + 12 * d + ph, 0); ctx.stroke();
    }
    // body
    const pul = Math.sin(e.t * 6) * 2;
    const gr = ctx.createRadialGradient(-4 * d, -26, 4, 0, -18, 34);
    gr.addColorStop(0, '#c04a8a'); gr.addColorStop(0.6, '#6b1f52'); gr.addColorStop(1, '#2a0a20');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(0, -20, 28 + pul, 17 - pul * 0.5, 0, 0, Math.PI * 2); ctx.fill();
    // pustules
    ctx.fillStyle = '#e07ab5'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc((-14 + i * 8) * d, -30 + (i % 2) * 4, 3, 0, Math.PI * 2); ctx.fill(); }
    // eye
    ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.ellipse(18 * d, -22, 7, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#200'; ctx.beginPath(); ctx.ellipse(20 * d, -22, 2, 5, 0, 0, Math.PI * 2); ctx.fill();
    // mandibles
    ctx.strokeStyle = '#e8d6c0'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(26 * d, -16); ctx.lineTo(34 * d, -10 + Math.sin(t) * 2); ctx.stroke();
  } else if (e.kind === 'spitter') {
    ctx.translate(x, y);
    const open = e.spitT > 0 ? 1 : 0.2 + Math.sin(e.t * 2) * 0.1;
    ctx.fillStyle = '#2c4a1e'; ctx.fillRect(-5, -36, 10, 36);
    ctx.fillStyle = '#3a6326'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse((i - 1) * 14, -4, 12, 5, (i - 1) * 0.4, 0, Math.PI * 2); ctx.fill(); }
    const gr = ctx.createRadialGradient(0, -56, 4, 0, -50, 30);
    gr.addColorStop(0, '#9be04a'); gr.addColorStop(0.6, '#4d7a22'); gr.addColorStop(1, '#1e300c');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(0, -52, 24, 26 + Math.sin(e.t * 3) * 2, 0, 0, Math.PI * 2); ctx.fill();
    // mouth facing player
    ctx.fillStyle = '#300810'; ctx.beginPath(); ctx.ellipse(14 * e.dir, -54, 9, 4 + open * 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8e0c0'; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(14 * e.dir + i * 5 - 2, -54 - (4 + open * 8)); ctx.lineTo(14 * e.dir + i * 5, -54 - open * 3); ctx.lineTo(14 * e.dir + i * 5 + 2, -54 - (4 + open * 8)); ctx.fill(); }
    ctx.fillStyle = '#ff3040'; ctx.beginPath(); ctx.arc(-6 * e.dir, -64, 4, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.3; ctx.drawImage(GLOW_RED, -6 * e.dir - 20, -84, 40, 40); ctx.restore();
  } else if (e.kind === 'flyer') {
    ctx.translate(x, y - 17);
    const fl = Math.sin(e.t * 18);
    ctx.fillStyle = '#3a1030';
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s * 30, -26 * fl - 10, s * 44, -6 * fl); ctx.quadraticCurveTo(s * 28, 4, 0, 6); ctx.fill();
    }
    const gr = ctx.createRadialGradient(0, -2, 2, 0, 0, 16);
    gr.addColorStop(0, '#d9558f'); gr.addColorStop(1, '#4a1038');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(0, 0, 15, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.arc(5 * e.dir, -2, 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4a1038'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-4, 10); ctx.quadraticCurveTo(-2, 22, -8 + Math.sin(e.t * 6) * 4, 28); ctx.stroke();
  } else if (e.kind === 'boss') {
    drawBoss(e, x, y);
  }
  ctx.restore();
}

function drawBoss(e, x, y) {
  const t = e.t, ph2 = e.phase === 2;
  ctx.translate(x, y);
  // tentacles behind
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.45;
    ctx.strokeStyle = i % 2 ? '#4a0c26' : '#6a1434'; ctx.lineWidth = 16 - i;
    ctx.beginPath(); ctx.moveTo(0, -110);
    let px = 0, py = -110;
    for (let k = 1; k <= 6; k++) {
      px += Math.cos(a + Math.sin(t * 1.5 + i + k * 0.6) * 0.5) * 26;
      py += Math.sin(a + Math.sin(t * 1.5 + i + k * 0.6) * 0.5) * 26;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  // body mass
  const pul = Math.sin(t * (ph2 ? 5 : 3)) * 5;
  const gr = ctx.createRadialGradient(-20, -130, 10, 0, -100, 140);
  gr.addColorStop(0, ph2 ? '#ff4a6a' : '#d0406a'); gr.addColorStop(0.5, '#7a1640'); gr.addColorStop(1, '#25061a');
  ctx.fillStyle = gr;
  ctx.beginPath(); ctx.ellipse(0, -100, 95 + pul, 105 - pul * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  // veins
  ctx.strokeStyle = 'rgba(255,90,140,0.5)'; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-60 + i * 30, -30); ctx.quadraticCurveTo(-40 + i * 25 + Math.sin(t + i) * 10, -110, -20 + i * 15, -190); ctx.stroke(); }
  // eyes
  const eyes = [[-35, -140, 16], [20, -160, 11], [40, -110, 9], [-10, -95, 13], [-55, -90, 8]];
  for (const [ex, ey, er] of eyes) {
    ctx.fillStyle = '#fff2b0'; ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
    const lx = clamp((G.player.x - e.x) / 300, -1, 1) * er * 0.4;
    ctx.fillStyle = ph2 ? '#ff1020' : '#b01020'; ctx.beginPath(); ctx.arc(ex + lx, ey + 2, er * 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(ex + lx, ey + 2, er * 0.15, er * 0.45, 0, 0, Math.PI * 2); ctx.fill();
  }
  // maw
  const open = e.attack === 'spores' || e.attack === 'spawn' ? 1 : 0.3;
  ctx.fillStyle = '#1a0008'; ctx.beginPath(); ctx.ellipse(-40, -50, 34, 10 + open * 18, -0.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#efe0c8';
  for (let i = 0; i < 7; i++) { const tx = -68 + i * 9; ctx.beginPath(); ctx.moveTo(tx, -50 - (8 + open * 16)); ctx.lineTo(tx + 4, -50 - open * 4); ctx.lineTo(tx + 8, -50 - (8 + open * 16)); ctx.fill(); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 + Math.sin(t * 3) * 0.1; ctx.drawImage(GLOW_RED, -170, -280, 340, 340); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.scale(SCALE, SCALE);
  // slam warning / tentacle
  if (e.attack === 'slam') {
    const sx = e.slamX - G.cam;
    const D = 0.85 / (e.phase === 2 ? 1.45 : 1);
    if (!e.slammed) {
      ctx.fillStyle = `rgba(255,30,50,${0.25 + Math.sin(G.t * 30) * 0.15})`;
      ctx.beginPath(); ctx.ellipse(sx, y - 3, 40, 8, 0, 0, Math.PI * 2); ctx.fill();
    } else if (e.attackT < D + 0.6) {
      const k = clamp((e.attackT - D) / 0.12, 0, 1) * (1 - clamp((e.attackT - D - 0.45) / 0.15, 0, 1));
      const hgt = 230 * k;
      const gr2 = ctx.createLinearGradient(sx - 26, 0, sx + 26, 0);
      gr2.addColorStop(0, '#3a0820'); gr2.addColorStop(0.5, '#a3245a'); gr2.addColorStop(1, '#3a0820');
      ctx.fillStyle = gr2;
      ctx.beginPath(); ctx.moveTo(sx - 26, y); ctx.quadraticCurveTo(sx - 18, y - hgt * 0.6, sx, y - hgt); ctx.quadraticCurveTo(sx + 18, y - hgt * 0.6, sx + 26, y); ctx.closePath(); ctx.fill();
    }
  }
}

function playerFrame(p) {
  if (p.dead) return ['die', Math.min(3, Math.floor(p.deadT * 6))];
  if (p.state === 'mantle') return ['mantle', Math.min(6, Math.floor(p.stateT / 0.42 * 7))];
  if (p.state === 'roll') return ['roll', Math.min(11, Math.floor(p.stateT / 0.5 * 12))];
  if (p.hurtT > 0) return ['hurt', Math.min(3, Math.floor((0.35 - p.hurtT) / 0.35 * 4))];
  if (!p.onGround) {
    if (p.vy < -450) return ['jump', 4 + (Math.floor(p.animT * 12) % 2)];
    if (p.vy < -100) return ['jump', 7];
    if (p.vy < 200) return ['jump', 9 + (Math.floor(p.animT * 8) % 3)];
    return ['jump', 13 + (Math.floor(p.animT * 8) % 2)];
  }
  if (p.landT > 0 && Math.abs(p.vx) < 60) return ['jump', 17];
  if (Math.abs(p.vx) > 40) return ['run', Math.floor(p.animT * 26 * clamp(Math.abs(p.vx) / 290, 0.5, 1.1)) % 20];
  return ['idle', Math.floor(p.animT * 5) % 4];
}

function drawPlayer() {
  const p = G.player;
  if (p.inv > 0 && !p.dead && Math.floor(G.t * 20) % 2 === 0) return;
  const [anim, f] = playerFrame(p);
  const s = SPR[anim], im = IMG[anim];
  const k = anim === 'die' ? 0.62 : 0.54;
  const x = p.x - G.cam, y = p.y;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y) + 1);
  if (p.dir < 0) ctx.scale(-1, 1);
  // shadow
  if (p.onGround) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, 0, 20, 5, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.drawImage(im, f * s.fw, 0, s.fw, s.fh, -s.ax * k, -(s.fh - 2) * k, s.fw * k, s.fh * k);
  // gun
  if ((p.gunT > 0 || p.rifle > 0) && !p.dead && p.state === 'normal' && p.hurtT <= 0) {
    const rifle = p.rifle > 0;
    const gi = rifle ? IMG.i_rifle : IMG.i_pistol;
    const gs = rifle ? 0.16 : 0.2;
    const gy = -(p.onGround ? 58 : 60);
    ctx.drawImage(gi, rifle ? -10 : 14, gy - gi.height * gs * 0.45, gi.width * gs, gi.height * gs);
  }
  ctx.restore();
}

function drawProjectiles() {
  ctx.save();
  for (const b of G.bullets) {
    const x = b.x - G.cam;
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = b.rifle ? '#ffd060' : '#ffe9a8'; ctx.lineWidth = b.rifle ? 3 : 4;
    ctx.beginPath(); ctx.moveTo(x, b.y); ctx.lineTo(x - Math.sign(b.vx) * 26, b.y); ctx.stroke();
    ctx.globalAlpha = 0.4; ctx.drawImage(GLOW, x - 14, b.y - 14, 28, 28); ctx.globalAlpha = 1;
  }
  ctx.globalCompositeOperation = 'source-over';
  for (const s of G.eshots) {
    const x = s.x - G.cam;
    ctx.fillStyle = s.big ? '#c43a6a' : '#8bd13a';
    ctx.beginPath(); ctx.arc(x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = s.big ? '#ff9ac0' : '#d8ff8a'; ctx.beginPath(); ctx.arc(x - 3, s.y - 3, s.r * 0.4, 0, Math.PI * 2); ctx.fill();
  }
  for (const g of G.grenades) {
    const im = IMG.i_grenade, x = g.x - G.cam;
    ctx.save(); ctx.translate(x, g.y - 8); ctx.rotate(g.t * 10 * Math.sign(g.vx || 1));
    ctx.drawImage(im, -im.width * 0.15, -im.height * 0.15, im.width * 0.3, im.height * 0.3); ctx.restore();
    if (g.t > 0.7 && Math.floor(g.t * 16) % 2) { ctx.fillStyle = '#ff3030'; ctx.beginPath(); ctx.arc(x, g.y - 14, 3, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}

function drawFx() {
  for (const q of G.particles) {
    const x = q.x - G.cam, k = q.t / q.life;
    if (q.type === 'goo' || q.type === 'spark') {
      ctx.globalAlpha = clamp(k * 1.5, 0, 1); ctx.fillStyle = q.c; ctx.fillRect(x - q.s / 2, q.y - q.s / 2, q.s, q.s);
    } else if (q.type === 'dust') {
      const im = IMG.i_dust; ctx.globalAlpha = k * 0.8;
      const s = q.s * (1.4 - k * 0.6); ctx.drawImage(im, x - im.width * s / 2, q.y - im.height * s / 2, im.width * s, im.height * s);
    } else if (q.type === 'boom') {
      const im = IMG.i_cloud; const s = q.s * (1.6 - k);
      ctx.globalAlpha = k;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(GLOW, x - 110 * s, q.y - 110 * s, 220 * s, 220 * s); ctx.restore();
      ctx.drawImage(im, x - im.width * s / 2, q.y - im.height * s / 2, im.width * s, im.height * s);
    } else if (q.type === 'flash') {
      const im = IMG.i_spark; ctx.globalAlpha = 1;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(im, x - 18, q.y - 18, 36, 36); ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
  for (const f of G.floaters) text(f.txt, f.x - G.cam, f.y, 18, f.c, 'center', { stroke: '#000', strokeW: 4, font: 'bold 18px ' + FONT_EN });
}

// ------------------------------------------------------------------ HUD & touch controls
function drawHUD() {
  const p = G.player;
  // health
  ctx.save();
  ctx.fillStyle = 'rgba(10,5,15,0.6)'; roundRect(14, 12, 250, 58, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(200,30,50,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.drawImage(IMG.i_potion_red, 22, 18, 26, 40);
  ctx.fillStyle = '#2a0c14'; roundRect(56, 22, 196, 16, 6); ctx.fill();
  const hpk = clamp(p.hp / p.maxHp, 0, 1);
  const gr = ctx.createLinearGradient(56, 0, 252, 0); gr.addColorStop(0, '#ff2e4c'); gr.addColorStop(1, '#ff7a5a');
  ctx.fillStyle = gr; roundRect(56, 22, 196 * hpk, 16, 6); ctx.fill();
  text('x' + G.lives, 58, 54, 17, '#fff', 'left', { font: 'bold 17px ' + FONT_EN });
  // ammo + grenades
  const rifle = p.rifle > 0;
  ctx.drawImage(rifle ? IMG.i_rifle : IMG.i_pistol, 100, 45, rifle ? 54 : 30, rifle ? 16 : 20);
  text(rifle ? String(p.rifle) : '∞', rifle ? 160 : 136, 54, 17, '#ffd34d', 'left', { font: 'bold 17px ' + FONT_EN });
  ctx.drawImage(IMG.i_grenade, 196, 43, 15, 22);
  text(String(p.grenades), 216, 54, 17, '#fff', 'left', { font: 'bold 17px ' + FONT_EN });
  if (p.hasKey) ctx.drawImage(IMG.i_key, 272, 16, 30, 40);
  ctx.restore();
  // score
  text(String(G.score).padStart(6, '0'), VW / 2, 30, 26, '#ffe2a8', 'center', { stroke: '#000', strokeW: 5, font: 'bold 26px ' + FONT_EN });
  text(L('level') + ' ' + G.lvNum, VW / 2, 56, 14, '#c9b8d8', 'center', { stroke: '#000', strokeW: 3 });
  // boss bar
  const lv = G.lv;
  if (lv.boss && lv.arena && lv.arena.entered && !lv.boss.dead) {
    const w = Math.min(520, VW * 0.5), x = VW / 2 - w / 2, y = VH - 40;
    text(L('boss'), VW / 2, y - 16, 16, '#ff9aa8', 'center', { stroke: '#000', strokeW: 4 });
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; roundRect(x - 3, y - 3, w + 6, 18, 6); ctx.fill();
    ctx.fillStyle = '#b3122a'; roundRect(x, y, w * G.bossBar, 12, 5); ctx.fill();
  }
  // message
  if (G.msgT > 0 && G.msg) {
    ctx.globalAlpha = clamp(G.msgT * 2, 0, 1);
    text(G.msg, VW / 2, 110, 24, '#fff', 'center', { stroke: '#000', strokeW: 5, glow: '#ff2040', blur: 10 });
    ctx.globalAlpha = 1;
  }
  // pause button
  const lay = touchLayout();
  ctx.fillStyle = 'rgba(10,5,15,0.55)'; ctx.beginPath(); ctx.arc(lay.pause.x, lay.pause.y, lay.pause.r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(220,40,60,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.fillRect(lay.pause.x - 8, lay.pause.y - 10, 5, 20); ctx.fillRect(lay.pause.x + 3, lay.pause.y - 10, 5, 20);
  if (usingTouch) drawTouchControls(lay);
}
function drawTouchControls(lay) {
  const btn = (b, on, draw) => {
    ctx.save();
    ctx.globalAlpha = on ? 0.85 : 0.45;
    ctx.fillStyle = on ? 'rgba(180,20,40,0.6)' : 'rgba(10,5,20,0.5)';
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = on ? '#ff5468' : 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.globalAlpha = on ? 1 : 0.8; draw(b);
    ctx.restore();
  };
  const arrow = (b, d) => { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(b.x + d * b.r * 0.42, b.y); ctx.lineTo(b.x - d * b.r * 0.25, b.y - b.r * 0.38); ctx.lineTo(b.x - d * b.r * 0.25, b.y + b.r * 0.38); ctx.closePath(); ctx.fill(); };
  btn(lay.left, touchState.left, b => arrow(b, -1));
  btn(lay.right, touchState.right, b => arrow(b, 1));
  btn(lay.jump, touchState.jump, b => { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(b.x, b.y - b.r * 0.42); ctx.lineTo(b.x + b.r * 0.38, b.y + b.r * 0.22); ctx.lineTo(b.x - b.r * 0.38, b.y + b.r * 0.22); ctx.closePath(); ctx.fill(); });
  btn(lay.shoot, touchState.shoot, b => { const im = G.player && G.player.rifle > 0 ? IMG.i_rifle : IMG.i_pistol; const w = b.r * 1.3, h = w * im.height / im.width; ctx.drawImage(im, b.x - w / 2, b.y - h / 2, w, h); });
  btn(lay.roll, touchState.roll, b => { ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.42, 0.3, Math.PI * 1.7); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(b.x + b.r * 0.5, b.y - b.r * 0.05); ctx.lineTo(b.x + b.r * 0.22, b.y - b.r * 0.32); ctx.lineTo(b.x + b.r * 0.6, b.y - b.r * 0.4); ctx.fill(); });
  btn(lay.grenade, touchState.grenade, b => { const im = IMG.i_grenade; const h = b.r * 1.1, w = h * im.width / im.height; ctx.drawImage(im, b.x - w / 2, b.y - h / 2, w, h); text(String(G.player ? G.player.grenades : 0), b.x + b.r * 0.6, b.y + b.r * 0.6, 14, '#fff', 'center', { font: 'bold 14px ' + FONT_EN, stroke: '#000', strokeW: 3 }); });
}

function drawWorld() {
  ctx.save();
  if (G.shake > 0) ctx.translate(rnd(-G.shake, G.shake) * 0.6, rnd(-G.shake, G.shake) * 0.6);
  drawBackground();
  drawTorches();
  drawGate();
  drawTiles();
  drawCheckpoints();
  drawPickups();
  for (const e of G.lv.enemies) if (!e.dead) drawEnemy(e);
  drawPlayer();
  drawProjectiles();
  drawFx();
  ctx.restore();
  // vignette
  const vg = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.45, VW / 2, VH / 2, VW * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, VW, VH);
  // low hp red pulse
  if (G.player.hp < 30 && !G.player.dead) { ctx.fillStyle = `rgba(160,0,20,${0.12 + Math.sin(G.t * 6) * 0.08})`; ctx.fillRect(0, 0, VW, VH); }
}

// ------------------------------------------------------------------ menus
let titleEmbers = [];
function drawTitleBg(dim = 0) {
  drawCover(IMG.title);
  // embers / petals
  if (titleEmbers.length < 40) titleEmbers.push({ x: rnd(0, VW), y: VH + 10, vx: rnd(-20, 30), vy: rnd(-60, -25), s: rnd(2, 5), r: Math.random() < 0.5 });
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const e of titleEmbers) {
    e.x += e.vx / 60 + Math.sin(G.t + e.y * 0.02) * 0.3; e.y += e.vy / 60;
    ctx.fillStyle = e.r ? 'rgba(255,60,70,0.7)' : 'rgba(255,170,90,0.6)';
    ctx.fillRect(e.x, e.y, e.s, e.s);
  }
  ctx.restore();
  titleEmbers = titleEmbers.filter(e => e.y > -10);
  if (dim) { ctx.fillStyle = `rgba(4,2,10,${dim})`; ctx.fillRect(0, 0, VW, VH); }
}

function buildTitle() {
  uiReset();
  const items = [];
  if (progress.unlocked > 1) items.push(['cont', L('cont') + ' ' + progress.unlocked, () => startLevel(progress.unlocked, false)]);
  items.push(['start', L('start'), () => startLevel(1, false)]);
  items.push(['options', L('options'), () => { G.optionsReturn = 'title'; setScene('options'); }]);
  items.push(['exit', L('exit'), () => setScene('exitq')]);
  const n = items.length, gap = 12, h = 54;
  const area = Math.min(VW - 40, VW * 0.66);
  const w = Math.min(210, (area - gap * (n - 1)) / n);
  const total = w * n + gap * (n - 1);
  let x = clamp(VW * 0.7 - total / 2, 20, VW - total - 20);
  const y = VH - h - 26;
  for (const [id, label, act] of items) { uiButton(id, label, x, y, w, h, act, { size: 21 }); x += w + gap; }
}
function drawTitle() {
  drawTitleBg();
  const sh = ctx.createLinearGradient(VW * 0.45, 0, VW, 0);
  sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = sh; ctx.fillRect(0, 0, VW, VH);
  buildTitle(); uiUpdate(); uiDraw(G.t);
  if (progress.best > 0) text(L('best') + ': ' + progress.best, VW - 24, 26, 15, '#d8c8e0', 'right', { stroke: '#000', strokeW: 3 });
  text('v1.0', 14, VH - 16, 11, 'rgba(255,255,255,0.4)', 'left', { font: '11px ' + FONT_EN });
}

function buildOptions() {
  uiReset();
  const w = Math.min(560, VW - 80), x = VW / 2 - w / 2, h = 50, gap = 10;
  let y = 120;
  uiButton('music', L('music'), x, y, w, h, null, { slider: true, value: settings.music, onSlide: v => { settings.music = v; Audio.applyVolumes(); saveSettings(); } }); y += h + gap;
  uiButton('sfx', L('sfx'), x, y, w, h, null, { slider: true, value: settings.sfx, onSlide: v => { settings.sfx = v; Audio.applyVolumes(); saveSettings(); } }); y += h + gap;
  uiButton('diff', L('difficulty'), x, y, w, h, () => { settings.difficulty = (settings.difficulty + 1) % 3; saveSettings(); }, { value: L('diff')[settings.difficulty] }); y += h + gap;
  uiButton('lang', L('language'), x, y, w, h, () => { settings.lang = settings.lang === 'ar' ? 'en' : 'ar'; saveSettings(); }, { value: settings.lang === 'ar' ? 'العربية' : 'English' }); y += h + gap;
  uiButton('vib', L('vibration'), x, y, w, h, () => { settings.vibration = !settings.vibration; saveSettings(); if (settings.vibration) vibrate(60); }, { value: settings.vibration ? L('on') : L('off') }); y += h + gap;
  uiButton('ctl', L('controls'), x, y, w, h, () => { settings.controls = (settings.controls + 1) % 3; saveSettings(); }, { value: L('size')[settings.controls] }); y += h + gap + 6;
  uiButton('back', L('back'), VW / 2 - 110, y, 220, 48, () => setScene(G.optionsReturn || 'title'));
}
function drawOptions() {
  if (G.optionsReturn === 'pause') { drawWorld(); ctx.fillStyle = 'rgba(4,2,10,0.75)'; ctx.fillRect(0, 0, VW, VH); }
  else drawTitleBg(0.72);
  text(L('options'), VW / 2, 70, 38, '#fff', 'center', { glow: '#ff2040', blur: 18 });
  const keepFocus = ui.focus;
  buildOptions(); ui.focus = Math.min(keepFocus, ui.buttons.length - 1);
  if (once('Escape', 'Backspace')) { setScene(G.optionsReturn || 'title'); return; }
  uiUpdate(); uiDraw(G.t);
}

function drawExitQ() {
  drawTitleBg(0.7);
  text(L('exitq'), VW / 2, VH / 2 - 60, 34, '#fff', 'center', { glow: '#ff2040' });
  uiReset();
  uiButton('yes', L('yes'), VW / 2 - 230, VH / 2, 200, 54, () => exitApp());
  uiButton('no', L('no'), VW / 2 + 30, VH / 2, 200, 54, () => setScene('title'));
  if (once('Escape')) { setScene('title'); return; }
  uiUpdate(); uiDraw(G.t);
}
function exitApp() {
  if (window.Android && window.Android.exitApp) window.Android.exitApp();
  else { try { window.close(); } catch (e) { /* ignore */ } setScene('title'); }
}

function drawIntro() {
  const lv = G.lv;
  drawBackground();
  ctx.fillStyle = `rgba(0,0,0,${0.75 - Math.min(0.35, G.sceneT * 0.2)})`; ctx.fillRect(0, 0, VW, VH);
  const a = clamp(G.sceneT * 2, 0, 1);
  ctx.globalAlpha = a;
  text(L('level') + ' ' + lv.n, VW / 2, VH / 2 - 70, 26, '#ff9aa8', 'center', { stroke: '#000', strokeW: 4 });
  text(L('names')[lv.n - 1], VW / 2, VH / 2 - 20, 48, '#fff', 'center', { glow: '#ff2040', blur: 22, stroke: '#000', strokeW: 6 });
  text(lv.cfg.boss ? L('boss') : L('findkey'), VW / 2, VH / 2 + 40, 20, '#e0d0e8', 'center', { stroke: '#000', strokeW: 4 });
  if (lv.n === 1) text(L('help'), VW / 2, VH / 2 + 80, 17, '#bfb0c8', 'center', { stroke: '#000', strokeW: 3 });
  if (!usingTouch) text('← → / A D   ·   Space: jump   ·   J: shoot   ·   K: roll   ·   L: grenade   ·   Esc: pause', VW / 2, VH / 2 + 115, 14, '#9f90a8', 'center', { font: '14px ' + FONT_EN });
  if (G.sceneT > 1) text(L('tap'), VW / 2, VH - 50, 18, `rgba(255,255,255,${0.5 + Math.sin(G.t * 4) * 0.4})`, 'center');
  ctx.globalAlpha = 1;
  if (G.sceneT > 3.2 || (G.sceneT > 0.6 && (taps.length || once('Enter', 'Space')))) { taps = []; setScene('play'); }
}

function overlayMenu(title, color, lines, buttons) {
  drawWorld();
  ctx.fillStyle = 'rgba(4,2,10,0.72)'; ctx.fillRect(0, 0, VW, VH);
  text(title, VW / 2, 110, 46, color, 'center', { glow: color, blur: 20, stroke: '#000', strokeW: 6 });
  lines.forEach((l, i) => text(l, VW / 2, 170 + i * 32, 21, '#eee', 'center'));
  uiReset();
  const w = 260, h = 52;
  let y = 170 + lines.length * 32 + 20;
  for (const [id, label, act] of buttons) { uiButton(id, label, VW / 2 - w / 2, y, w, h, act); y += h + 12; }
  uiUpdate(); uiDraw(G.t);
}
function fmtTime(s) { const m = Math.floor(s / 60), r = Math.floor(s % 60); return m + ':' + String(r).padStart(2, '0'); }

function drawVictory() {
  drawTitleBg(0.55);
  const a = clamp(G.sceneT, 0, 1);
  ctx.globalAlpha = a;
  text(L('victory'), VW / 2, 110, 42, '#ffdf8a', 'center', { glow: '#ff2040', blur: 24, stroke: '#000', strokeW: 6 });
  text(L('credits'), VW / 2, 165, 22, '#fff', 'center', { stroke: '#000', strokeW: 4 });
  text(L('score') + ': ' + G.score, VW / 2, 210, 28, '#ffe2a8', 'center', { stroke: '#000', strokeW: 5 });
  text(L('best') + ': ' + progress.best, VW / 2, 248, 18, '#ddd', 'center', { stroke: '#000', strokeW: 4 });
  text(L('thanks'), VW / 2, 290, 20, '#ff9aa8', 'center', { stroke: '#000', strokeW: 4 });
  ctx.globalAlpha = 1;
  uiReset();
  uiButton('menu', L('mainmenu'), VW / 2 - 130, 330, 260, 52, () => setScene('title'));
  uiUpdate(); uiDraw(G.t);
}

// ------------------------------------------------------------------ loading
function drawLoading() {
  ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, VW, VH);
  const k = toLoad ? loaded / toLoad : 0;
  text('PARASITE X II', VW / 2, VH / 2 - 50, 44, '#fff', 'center', { glow: '#ff2040', blur: 20, font: 'bold 44px ' + FONT_EN });
  ctx.fillStyle = '#2a0c14'; roundRect(VW / 2 - 160, VH / 2 + 10, 320, 12, 6); ctx.fill();
  ctx.fillStyle = '#d0213a'; roundRect(VW / 2 - 160, VH / 2 + 10, 320 * k, 12, 6); ctx.fill();
  text(L('loading') + '… ' + Math.round(k * 100) + '%', VW / 2, VH / 2 + 46, 16, '#bbb');
  if (loaded >= toLoad && G.sceneT > 0.4) setScene('title');
}

// ------------------------------------------------------------------ android back button / lifecycle
window.onAndroidBack = function () {
  Audio.init();
  switch (G.scene) {
    case 'play': setScene('pause'); break;
    case 'pause': setScene('play'); break;
    case 'options': setScene(G.optionsReturn || 'title'); break;
    case 'title': setScene('exitq'); break;
    case 'exitq': setScene('title'); break;
    default: setScene('title');
  }
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { Audio.suspend(); if (G.scene === 'play') setScene('pause'); }
  else Audio.resume();
});

// ------------------------------------------------------------------ main loop
let last = performance.now();
function frame(now) {
  let dt = (now - last) / 1000; last = now;
  if (dt > 0.05) dt = 0.05;
  G.t += dt; G.sceneT += dt;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.scale(SCALE, SCALE);
  try {
    switch (G.scene) {
      case 'loading': drawLoading(); break;
      case 'title': drawTitle(); break;
      case 'options': drawOptions(); break;
      case 'exitq': drawExitQ(); break;
      case 'intro': drawIntro(); break;
      case 'play': {
        // fixed-ish sub stepping for stable physics
        const n = Math.ceil(dt / (1 / 60));
        for (let i = 0; i < n && G.scene === 'play'; i++) updatePlay(dt / n);
        drawWorld();
        if (G.scene === 'play') drawHUD();
        break;
      }
      case 'pause':
        if (once('Escape', 'KeyP')) { setScene('play'); break; }
        overlayMenu(L('paused'), '#fff', [], [
          ['resume', L('resume'), () => setScene('play')],
          ['opt', L('options'), () => { G.optionsReturn = 'pause'; setScene('options'); }],
          ['menu', L('mainmenu'), () => { G.optionsReturn = 'title'; setScene('title'); }]
        ]);
        break;
      case 'gameover':
        overlayMenu(L('gameover'), '#ff3048', [L('score') + ': ' + G.score, L('best') + ': ' + progress.best], [
          ['retry', L('retry'), () => startLevel(G.lvNum, false)],
          ['menu', L('mainmenu'), () => setScene('title')]
        ]);
        break;
      case 'clear':
        overlayMenu(L('clear'), '#ffdf8a', [L('score') + ': ' + G.score + '   (+' + G.lastBonus + ')', L('kills') + ': ' + G.kills + '    ' + L('time') + ': ' + fmtTime(G.levelTime)], [
          ['next', L('next'), () => startLevel(G.lvNum + 1, true)],
          ['menu', L('mainmenu'), () => setScene('title')]
        ]);
        break;
      case 'victory': drawVictory(); break;
    }
  } catch (err) {
    console.error(err);
  }
  taps = []; downs = [];
  for (const k in pressedOnce) pressedOnce[k] = false;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// test hook
window.__px2 = { G, settings, startLevel, setScene, keys, input, pressedOnce, T, ROWS, tileAt, isSolid };
})();
