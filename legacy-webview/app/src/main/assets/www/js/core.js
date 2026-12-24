/* Parasite X II — core: canvas, settings, text, assets, audio, input, UI widgets */
'use strict';

// ================================================================ canvas
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const VH = 540;
let VW = 960, SCALE = 1, DPR = 1;
let ZOOM = 1.22;                       // world camera zoom (bigger heroine, cinematic)
const VWW = () => VW / ZOOM, VHW = () => VH / ZOOM;
function resize() {
  const q = (typeof settings !== 'undefined' ? settings.quality : 1);
  const cap = [540, 760, 1080][q] || 760;
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  const h = Math.min(Math.round(window.innerHeight * DPR), cap);
  const sc = h / window.innerHeight;
  cv.width = Math.round(window.innerWidth * sc);
  cv.height = h;
  SCALE = cv.height / VH;
  VW = cv.width / SCALE;
  if (VW < 760) { VW = 760; SCALE = cv.width / VW; }
}
window.addEventListener('resize', resize);

// ================================================================ utils
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const rint = (a, b) => Math.floor(rnd(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const sign = v => v < 0 ? -1 : 1;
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
function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// ================================================================ storage / settings
const store = {
  get(k, d) { try { const v = localStorage.getItem('px2_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('px2_' + k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
};
const settings = Object.assign({
  music: 0.7, sfx: 0.85, difficulty: 1, lang: 'ar', vibration: true, controls: 1,
  costume: 0, infHealth: false, infAmmo: false, gore: true, laser: true, showFps: false,
  quality: (('ontouchstart' in window) || navigator.maxTouchPoints > 0) ? 1 : 2
}, store.get('settings', {}));
resize();
function saveSettings() { store.set('settings', settings); }
const progress = Object.assign({ unlocked: 1, best: 0 }, store.get('progress', {}));
function saveProgress() { store.set('progress', progress); }

// ================================================================ i18n
const STR = {
  en: {
    play: 'NEW GAME', levels: 'LEVELS', options: 'OPTIONS', exit: 'EXIT', back: 'BACK', select: 'SELECT',
    music: 'Music', sfx: 'Sound effects', difficulty: 'Difficulty', language: 'Language', vibration: 'Vibration',
    controls: 'Touch buttons', costume: 'Outfit', infHealth: 'Infinite health', infAmmo: 'Infinite ammo',
    gore: 'Blood effects', laser: 'Laser sight',
    diff: ['Easy', 'Normal', 'Hard'], on: 'On', off: 'Off', size: ['Small', 'Medium', 'Large'],
    paused: 'PAUSED', resume: 'RESUME', mainmenu: 'MAIN MENU', retry: 'RETRY', next: 'NEXT LEVEL',
    gameover: 'GAME OVER', clear: 'LEVEL CLEAR', victory: 'THE PARASITE IS DEAD', score: 'Score', best: 'Best',
    level: 'LEVEL', tap: 'Tap to continue', loading: 'LOADING', locked: 'Locked',
    bossgate: 'Defeat the boss to open the gate', gotkey: 'The gate is open!', checkpoint: 'Checkpoint',
    life: 'Extra life!', exitq: 'Exit the game?', yes: 'YES', no: 'NO', kills: 'Kills', time: 'Time',
    silent: 'SILENT KILL', thanks: 'Thanks for playing', credits: 'All five levels cleared',
    help: 'Stay out of their sight. Crouch, sneak behind soldiers and use the knife for silent kills.',
    keys: 'A D move · W up/ladder · S crouch/slide · Space jump · J shoot · K roll · L grenade · F kick · R reload · Q weapon · Esc pause',
    names: ['Moonlit Ruins', 'Crystal Isles', 'Lava Caves', 'Volcano Fortress', 'Parasite Keep'],
    weapons: { pistol: 'Pistol', smg: 'SMG', rifle: 'Assault rifle', magnum: 'Magnum' },
    costumes: ['Tactical Black', 'Crimson', 'White Gold', 'Police Blue', 'Maid', 'Camo', 'Nurse White', 'Black Lace', 'Witch Purple', 'Qipao Red'],
    ammo: 'Ammo', grenades: 'Grenades', miniboss: 'Elite', quality: 'Graphics quality', qual: ['Low', 'Medium', 'High'], showFps: 'Show FPS', reload: 'Reloading'
  },
  ar: {
    play: 'لعبة جديدة', levels: 'المراحل', options: 'الخيارات', exit: 'خروج', back: 'رجوع', select: 'اختيار',
    music: 'الموسيقى', sfx: 'المؤثرات الصوتية', difficulty: 'الصعوبة', language: 'اللغة', vibration: 'الاهتزاز',
    controls: 'أزرار اللمس', costume: 'الملابس', infHealth: 'دم لا نهائي', infAmmo: 'ذخيرة لا نهائية',
    gore: 'تأثير الدم', laser: 'ليزر التصويب',
    diff: ['سهل', 'متوسط', 'صعب'], on: 'تشغيل', off: 'إيقاف', size: ['صغير', 'متوسط', 'كبير'],
    paused: 'إيقاف مؤقت', resume: 'استئناف', mainmenu: 'القائمة الرئيسية', retry: 'إعادة', next: 'المرحلة التالية',
    gameover: 'انتهت اللعبة', clear: 'اكتملت المرحلة', victory: 'تم القضاء على الطفيلي', score: 'النقاط', best: 'أفضل نتيجة',
    level: 'المرحلة', tap: 'اضغط للمتابعة', loading: 'جاري التحميل', locked: 'مقفلة',
    bossgate: 'اقتل الزعيم حتى تنفتح البوابة', gotkey: 'البوابة انفتحت!', checkpoint: 'نقطة حفظ',
    life: 'حياة إضافية!', exitq: 'الخروج من اللعبة؟', yes: 'نعم', no: 'لا', kills: 'القتلى', time: 'الوقت',
    silent: 'قتل صامت', thanks: 'شكراً للعب', credits: 'أنهيت المراحل الخمس',
    help: 'ابتعد عن أنظارهم. انخفض وتسلل خلف الجنود واستخدم السكين للقتل الصامت.',
    keys: 'A D move · W up/ladder · S crouch/slide · Space jump · J shoot · K roll · L grenade · F kick · R reload · Q weapon · Esc pause',
    names: ['أطلال القمر', 'جزر الكريستال', 'كهوف الحمم', 'قلعة البركان', 'قلعة الطفيلي'],
    weapons: { pistol: 'مسدس', smg: 'رشاش صغير', rifle: 'بندقية هجومية', magnum: 'ماغنوم' },
    costumes: ['أسود تكتيكي', 'أحمر قرمزي', 'أبيض ذهبي', 'شرطة زرقاء', 'خادمة', 'تمويه عسكري', 'أبيض ممرضة', 'دانتيل أسود', 'ساحرة بنفسجي', 'تشيباو أحمر'],
    ammo: 'ذخيرة', grenades: 'قنابل', miniboss: 'نخبة', quality: 'جودة الرسوم', qual: ['منخفضة', 'متوسطة', 'عالية'], showFps: 'عرض الإطارات', reload: 'إعادة تعبئة'
  }
};
const L = k => (STR[settings.lang] || STR.en)[k];
const FONT_EN = 'Georgia, "Times New Roman", serif';
const FONT_AR = 'Tahoma, "Noto Naskh Arabic", "Noto Sans Arabic", "Segoe UI", sans-serif';
const font = (size, bold = true) => (bold ? 'bold ' : '') + size + 'px ' + (settings.lang === 'ar' ? FONT_AR : FONT_EN);
const fontEN = (size, bold = true) => (bold ? 'bold ' : '') + size + 'px ' + FONT_EN;

function text(str, x, y, size, color = '#fff', align = 'center', o = {}) {
  str = String(str);
  ctx.save();
  ctx.font = o.font || font(size, o.bold !== false);
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.direction = /[؀-ۿ]/.test(str) ? 'rtl' : 'ltr';
  if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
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
  const iw = img && (img.videoWidth || img.naturalWidth || img.width), ih = img && (img.videoHeight || img.naturalHeight || img.height);
  if (!iw || !ih) return;
  const s = Math.max(VW / iw, VH / ih);
  const w = iw * s, h = ih * s;
  ctx.globalAlpha = alpha; ctx.drawImage(img, (VW - w) / 2, (VH - h) / 2, w, h); ctx.globalAlpha = 1;
}
function radial(c0, c1) {
  const c = makeCanvas(128, 128), g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, c0); gr.addColorStop(0.4, c1); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c;
}
const GLOW = radial('rgba(255,190,90,0.9)', 'rgba(255,120,30,0.35)');
const GLOW_RED = radial('rgba(255,60,80,0.8)', 'rgba(200,0,40,0.3)');
const GLOW_BLUE = radial('rgba(160,200,255,0.8)', 'rgba(80,120,255,0.3)');
const GLOW_GREEN = radial('rgba(180,255,120,0.8)', 'rgba(80,200,40,0.3)');
const GLOW_PURPLE = radial('rgba(220,150,255,0.85)', 'rgba(150,60,255,0.3)');

// ================================================================ assets
const SPR = {"idle":{"fw":80,"fh":205,"n":25,"ax":38.7},"walk":{"fw":115,"fh":206,"n":16,"ax":56.8},"run":{"fw":146,"fh":200,"n":9,"ax":80.1},"ladder":{"fw":88,"fh":192,"n":8,"ax":43.2},"jump":{"fw":126,"fh":209,"n":17,"ax":66.3},"mantle":{"fw":124,"fh":206,"n":10,"ax":66.3},"roll":{"fw":180,"fh":186,"n":19,"ax":94.9},"aim":{"fw":164,"fh":205,"n":21,"ax":56.5,"tips":[[44.2,78.5],[44.8,77.0],[44.8,76.5],[44.8,76.0],[42.8,76.0],[41.2,79.0],[44.2,78.0],[40.8,77.0],[43.8,78.5],[42.2,78.0],[43.8,79.0],[40.8,78.5],[43.8,78.5],[41.2,77.0],[43.8,78.5],[39.8,80.0],[41.8,80.0],[42.8,79.0],[42.8,78.0],[43.2,77.0],[43.8,76.5]]},"hurt":{"fw":133,"fh":204,"n":5,"ax":90.4},"die":{"fw":331,"fh":199,"n":17,"ax":166.1},"crouch":{"fw":154,"fh":155,"n":20,"ax":57.1,"tips":[[38.4,52.5],[39.4,53.5],[39.4,53.5],[37.0,53.0],[39.0,55.0],[36.4,55.0],[36.4,54.0],[38.4,53.5],[39.0,56.0],[37.0,54.5],[36.4,55.0],[37.0,54.0],[38.0,56.5],[37.4,56.0],[36.0,56.0],[37.4,57.5],[38.4,56.0],[38.4,55.0],[38.4,54.0],[38.4,54.0]]},"reload":{"fw":132,"fh":151,"n":30,"ax":53.6},"runshoot":{"fw":194,"fh":199,"n":9,"ax":87.0,"tips":[[50.0,73.0],[51.0,72.5],[45.0,69.5],[49.0,72.5],[50.0,76.0],[50.0,73.0],[50.0,74.5],[47.5,72.5],[48.0,73.5]]},"jumpshoot":{"fw":186,"fh":199,"n":14,"ax":74.9,"tips":[[30.6,57.0],[39.0,60.5],[44.6,63.5],[45.6,63.5],[42.6,61.5],[43.6,62.0],[44.6,63.5],[43.6,67.0],[39.0,66.5],[40.6,73.5],[36.0,73.5],[36.6,77.5],[36.0,74.5],[35.6,71.5]]},"kick":{"fw":239,"fh":200,"n":15,"ax":114.9},"slide":{"fw":229,"fh":186,"n":23,"ax":102.6}};
const ENEMY_META = {"s0":[89,200,0.989,0.5],"s1":[83,200,0.988,0.345],"s2":[112,200,0.991,0.6],"s3":[73,200,0.986,0.485],"s4":[101,200,0.99,0.48],"s5":[89,200,0.989,0.505],"s6":[103,200,0.99,0.635],"s7":[89,200,0.989,0.685],"s8":[104,200,0.99,0.71],"s9":[80,200,0.08,0.06],"s10":[88,200,0.989,0.54],"s11":[89,200,0.989,0.455],"s12":[87,200,0.989,0.655],"s13":[79,200,0.987,0.525],"s14":[97,200,0.99,0.51],"s15":[86,200,0.988,0.46],"s16":[100,200,0.99,0.315],"s17":[81,200,0.988,0.405],"s18":[78,200,0.987,0.455],"s19":[76,200,0.987,0.65],"m0":[135,300,0.993,0.263],"m1":[119,220,0.966,0.25],"m2":[108,220,0.991,0.559],"m3":[111,220,0.991,0.4],"m4":[108,220,0.991,0.35],"m5":[134,220,0.993,0.536],"m6":[246,395,0.951,0.248],"m7":[207,333,0.995,0.459],"m8":[163,317,0.994,0.438],"m9":[94,220,0.968,0.395],"m10":[140,360,0.986,0.503],"m11":[116,220,0.853,0.623],"m12":[92,220,0.989,0.664],"m13":[87,220,0.989,0.664],"m14":[106,220,0.991,0.691],"m15":[106,220,0.915,0.714],"m16":[104,220,0.99,0.664],"m17":[104,220,0.942,0.368],"m18":[85,220,0.988,0.409],"m19":[86,220,0.988,0.532]};
const ITEMS = ['potion_red', 'potion_blue', 'grenade', 'medkit', 'key', 'coin', 'crystal', 'pistol', 'pistol2', 'rifle', 'smg', 'knife', 'slash', 'streak', 'dust', 'cloud', 'spark'];
const BGS = ['bg_ruins', 'bg_island', 'bg_cave', 'bg_volcano'];
const IMG = {};
let loaded = 0, toLoad = 0;
const loadFailed = [];
function loadImg(key, src, cb) {
  if (IMG[key]) { if (cb) { if (IMG[key].complete) cb(); else IMG[key].addEventListener('load', cb); } return IMG[key]; }
  toLoad++;
  const im = new Image();
  im.onload = () => { loaded++; cb && cb(); };
  im.onerror = () => { loaded++; loadFailed.push(src); };
  im.src = 'assets/' + src;
  IMG[key] = im;
  return im;
}
for (const k of ITEMS) loadImg('i_' + k, 'items/' + k + '.png');
for (const k of BGS) loadImg(k, k + '.jpg');
loadImg('title', 'title.jpg');
const titleVideo = document.getElementById('tv');
function titleVideoPlay(on) {
  if (!titleVideo) return;
  try {
    if (on) {
      titleVideo.volume = clamp(settings.music, 0, 1);
      titleVideo.muted = !Audio.unlocked() || settings.music <= 0;
      if (titleVideo.paused) { const pr = titleVideo.play(); if (pr && pr.catch) pr.catch(() => { titleVideo.muted = true; titleVideo.play().catch(() => {}); }); }
    } else if (!titleVideo.paused) titleVideo.pause();
  } catch (e) { /* ignore */ }
}
const videoReady = () => titleVideo && titleVideo.readyState >= 2 && titleVideo.videoWidth > 0;
for (const k in ENEMY_META) loadImg('e_' + k, 'enemies/' + k + '.webp');
function costumeImg(c, anim) { return loadImg('c' + c + '_' + anim, 'hero/c' + c + '_' + anim + '.webp'); }
function loadCostume(c) { for (const a in SPR) costumeImg(c, a); }
loadCostume(settings.costume);
const imgReady = im => im && im.complete && im.naturalWidth > 0;
// decode images up front so nothing is decoded in the middle of gameplay
function decodeAll(list) {
  return Promise.all(list.map(im => (im.decode ? im.decode().catch(() => {}) : Promise.resolve())));
}
function costumeImgs(c) { return Object.keys(SPR).map(a => costumeImg(c, a)); }

// ================================================================ audio
const Audio = (function () {
  let ac = null, master, comp, musicG, baseG, combatG, sfxG, revIn, noiseBuf, distCurve, timer = null;
  let track = null, tr = null, nextT = 0, step = 0, intensity = 0, targetInt = 0;
  const last = {};
  let unlockedFlag = false;
  function init() {
    unlockedFlag = true;
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ac = new AC(); } catch (e) { return; }
    comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.2;
    master = ac.createGain(); master.gain.value = 0.95;
    comp.connect(master); master.connect(ac.destination);
    musicG = ac.createGain(); musicG.connect(comp);
    baseG = ac.createGain(); baseG.connect(musicG);
    combatG = ac.createGain(); combatG.gain.value = 0; combatG.connect(musicG);
    sfxG = ac.createGain(); sfxG.connect(comp);
    // reverb send
    const len = Math.floor(ac.sampleRate * 1.6), ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    const conv = ac.createConvolver(); conv.buffer = ir;
    revIn = ac.createGain(); revIn.gain.value = 0.22; revIn.connect(conv); conv.connect(comp);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    distCurve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; distCurve[i] = Math.tanh(x * 7) * 0.9; }
    applyVolumes();
    setTimeout(prepareAllSfx, 300);
    if (track) start(track, true);
  }
  function applyVolumes() { if (typeof titleVideo !== 'undefined' && titleVideo) { titleVideo.volume = clamp(settings.music, 0, 1); titleVideo.muted = settings.music <= 0 || !unlockedFlag; } if (!ac) return; musicG.gain.value = settings.music * 0.5; sfxG.gain.value = settings.sfx; revIn.gain.value = 0.22 * settings.sfx; }
  const N = n => 440 * Math.pow(2, (n - 69) / 12);
  function env(g, t, a, peak, dur, end = 0.0001) {
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(end, t + dur);
  }
  function osc(type, f0, f1, t, dur, vol, dest, a = 0.003, det = 0) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.detune.value = det;
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    env(g, t, a, vol, dur); o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
    return g;
  }
  function noise(t, dur, vol, type, freq, dest, q = 1, f1) {
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ac.createGain(); env(g, t, 0.002, vol, dur);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * 0.6); s.stop(t + dur + 0.05);
    return g;
  }
  function out(pan, wet) {
    // returns a node that routes to sfx (+ reverb) with stereo pan
    const g = ac.createGain();
    let n = g;
    if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = clamp(pan || 0, -1, 1); g.connect(p); n = p; }
    n.connect(sfxG);
    if (wet) { const w = ac.createGain(); w.gain.value = wet; n.connect(w); w.connect(revIn); }
    return g;
  }
  // ----- instruments for music
  const I = {
    kick(t, v = 1) { osc('sine', 160, 38, t, 0.28, 0.9 * v, combatG, 0.002); osc('square', 1200, 200, t, 0.02, 0.08 * v, combatG); },
    snare(t, v = 1) { noise(t, 0.2, 0.5 * v, 'bandpass', 2000, combatG, 0.7); osc('triangle', 230, 150, t, 0.1, 0.25 * v, combatG); },
    hat(t, open, dest) { noise(t, open ? 0.22 : 0.04, open ? 0.12 : 0.1, 'highpass', 8000, dest || baseG); },
    bass(t, n, d, dest) {
      const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; f.Q.value = 4; f.connect(dest || baseG);
      osc('sawtooth', N(n), 0, t, d, 0.22, f, 0.005); osc('square', N(n), 0, t, d, 0.12, f, 0.005, -8);
    },
    guitar(t, n, d, v = 1) {
      const sh = ac.createWaveShaper(); sh.curve = distCurve;
      const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2600;
      const g = ac.createGain(); g.gain.value = 0.09 * v;
      sh.connect(f); f.connect(g); g.connect(combatG);
      for (const [iv, det] of [[0, 0], [7, 4], [12, -5], [0, 9]]) osc('sawtooth', N(n + iv), 0, t, d, 0.5, sh, 0.004, det);
    },
    lead(t, n, d) {
      const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 3000; f.connect(combatG);
      const g = osc('square', N(n), 0, t, d, 0.06, f, 0.01);
      const dl = ac.createDelay(); dl.delayTime.value = 0.18; const fb = ac.createGain(); fb.gain.value = 0.3;
      g.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(f);
    },
    pad(t, notes, d, dest) { for (const n of notes) { osc('triangle', N(n), 0, t, d, 0.05, dest || baseG, d * 0.35); osc('sawtooth', N(n), 0, t, d, 0.015, dest || baseG, d * 0.4, 7); } },
    bell(t, n, dest) { osc('sine', N(n), 0, t, 1.6, 0.08, dest || baseG, 0.003); osc('sine', N(n) * 2.76, 0, t, 0.6, 0.025, dest || baseG, 0.003); }
  };
  // ----- tracks
  function makeTrack(o) { return Object.assign({ bpm: 120, root: 40, prog: [0, 0, -4, -2], drums: true }, o); }
  const TRACKS = {
    title: makeTrack({ bpm: 70, root: 45, prog: [0, -4, -7, -5], title: true }),
    l1: makeTrack({ bpm: 126, root: 40, prog: [0, 0, 3, -2], riff: [0, 0, 12, 0, 10, 0, 7, 5] }),
    l2: makeTrack({ bpm: 132, root: 42, prog: [0, -2, -4, -5], riff: [0, 7, 0, 12, 0, 7, 10, 7] }),
    l3: makeTrack({ bpm: 138, root: 38, prog: [0, 1, 0, -2], riff: [0, 0, 1, 0, 0, 3, 1, 0] }),
    l4: makeTrack({ bpm: 144, root: 40, prog: [0, 3, 5, 1], riff: [0, 12, 0, 10, 0, 7, 0, 6] }),
    l5: makeTrack({ bpm: 150, root: 37, prog: [0, 1, -2, -1], riff: [0, 0, 6, 0, 0, 5, 0, 1] }),
    boss: makeTrack({ bpm: 168, root: 40, prog: [0, 1, 0, -1], riff: [0, 0, 0, 12, 0, 0, 13, 11], boss: true })
  };
  const LEAD = [0, 3, 7, 10, 12, 10, 7, 3, 0, 5, 7, 12, 15, 12, 10, 7];
  function scheduleStep(t) {
    const s16 = 60 / tr.bpm / 4, s = step, bar = Math.floor(s / 16), b16 = s % 16;
    const chord = tr.root + tr.prog[bar % tr.prog.length];
    if (tr.title) {
      if (b16 === 0) { I.pad(t, [chord + 12, chord + 15, chord + 19], s16 * 16); I.bass(t, chord - 12 + 12, s16 * 16); }
      if (b16 % 4 === 0) I.bell(t, chord + 24 + [0, 7, 3, 10][(b16 / 4 + bar) % 4]);
      if (b16 === 8 && bar % 2) I.hat(t, true);
    } else {
      // base layer (always): bass pulse, hats, pad
      if (b16 % 2 === 0) I.bass(t, chord + (tr.riff[(b16 / 2) % 8] > 11 ? 12 : 0), s16 * 1.8);
      if (b16 % 2 === 0) I.hat(t, b16 % 8 === 6);
      if (b16 === 0) I.pad(t, [chord + 24, chord + 27, chord + 31], s16 * 16);
      // combat layer
      const k = tr.boss ? 'x.x.x..xx.x.x..x' : 'x.....x...x.....';
      if (k[b16] === 'x') I.kick(t);
      if (b16 === 4 || b16 === 12) I.snare(t);
      if (tr.boss && b16 === 15) I.snare(t, 0.6);
      if (b16 % 2 === 0) I.guitar(t, chord + 12 + (tr.riff[(b16 / 2) % 8] % 12 === 0 ? 0 : tr.riff[(b16 / 2) % 8]) - 12, s16 * (b16 % 4 === 0 ? 1.6 : 0.8), b16 % 4 === 0 ? 1 : 0.7);
      if (bar % 4 >= 2 && b16 % 2 === 0) I.lead(t, chord + 36 + LEAD[(b16 + bar * 3) % 16], s16 * 2);
    }
    step++;
    return s16;
  }
  // ---- music is rendered once into looping buffers (no per-note work while playing)
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const bufCache = {}, pending = {};
  let srcBase = null, srcComb = null, live = !OAC;
  function renderOffline(dur, build) {
    const off = new OAC(2, Math.ceil(dur * ac.sampleRate), ac.sampleRate);
    const saved = [ac, baseG, combatG, sfxG, revIn];
    ac = off;
    try { build(off); } finally { [ac, baseG, combatG, sfxG, revIn] = saved; }
    return new Promise((res, rej) => {
      try { const p = off.startRendering(); if (p && p.then) p.then(res, rej); else off.oncomplete = e => res(e.renderedBuffer); } catch (e) { rej(e); }
    });
  }
  function prepare(name) {
    if (!ac || live || !TRACKS[name]) return Promise.resolve();
    if (bufCache[name]) return Promise.resolve(bufCache[name]);
    if (pending[name]) return pending[name];
    const T2 = TRACKS[name], s16 = 60 / T2.bpm / 4, steps = (T2.title ? 4 : 8) * 16, dur = steps * s16;
    const layer = which => renderOffline(dur, off => {
      const kt = tr, ks = step; tr = T2; step = 0;
      baseG = off.createGain(); combatG = off.createGain();
      (which === 'base' ? baseG : combatG).connect(off.destination);
      let t = 0; for (let i = 0; i < steps; i++) t += scheduleStep(t);
      tr = kt; step = ks;
    });
    pending[name] = layer('base').then(b => layer('combat').then(cb => { bufCache[name] = { base: b, combat: cb }; return bufCache[name]; })).catch(() => { live = true; });
    return pending[name];
  }
  function stopSources() { for (const s of [srcBase, srcComb]) if (s) { try { s.stop(); } catch (e) { /* ignore */ } } srcBase = srcComb = null; }
  function playBuffers(b) {
    stopSources();
    const t = ac.currentTime + 0.05;
    srcBase = ac.createBufferSource(); srcBase.buffer = b.base; srcBase.loop = true; srcBase.connect(baseG); srcBase.start(t);
    srcComb = ac.createBufferSource(); srcComb.buffer = b.combat; srcComb.loop = true; srcComb.connect(combatG); srcComb.start(t);
  }
  function tick() {
    if (!ac || !tr) return;
    intensity = lerp(intensity, tr.boss ? 1 : targetInt, 0.15);
    combatG.gain.setTargetAtTime(tr.title ? 0 : intensity * 0.95 + 0.05, ac.currentTime, 0.3);
    baseG.gain.setTargetAtTime(tr.title ? 1 : 0.85, ac.currentTime, 0.3);
    if (live) while (nextT < ac.currentTime + 0.2) nextT += scheduleStep(nextT);
  }
  function start(name, force) {
    if (track === name && !force) return;
    track = name; tr = TRACKS[name];
    if (!ac) return;
    if (!timer) timer = setInterval(tick, 100);
    if (live) { step = 0; nextT = ac.currentTime + 0.1; return; }
    stopSources();
    if (bufCache[name]) playBuffers(bufCache[name]);
    else prepare(name).then(() => { if (track === name && bufCache[name]) playBuffers(bufCache[name]); else if (track === name && live) { step = 0; nextT = ac.currentTime + 0.1; } });
  }
  function setIntensity(v) { targetInt = clamp(v, 0, 1); }
  function suspend() { if (ac && ac.state === 'running') ac.suspend(); }
  function resume() { if (ac && ac.state === 'suspended') ac.resume(); }

  // ----- sound effects
  const SFX = {
    pistol(o) { const t = ac.currentTime; noise(t, 0.16, 0.8, 'bandpass', 2600, o, 0.6, 700); osc('sine', 160, 40, t, 0.14, 0.7, o); osc('square', 900, 120, t, 0.05, 0.15, o); },
    smg(o) { const t = ac.currentTime; noise(t, 0.09, 0.6, 'bandpass', 3200, o, 0.8, 900); osc('sine', 140, 50, t, 0.08, 0.45, o); },
    rifle(o) { const t = ac.currentTime; noise(t, 0.12, 0.8, 'bandpass', 2000, o, 0.6, 500); osc('sine', 120, 35, t, 0.12, 0.7, o); osc('sawtooth', 500, 80, t, 0.05, 0.15, o); },
    magnum(o) { const t = ac.currentTime; noise(t, 0.4, 1, 'lowpass', 4000, o, 0.5, 300); osc('sine', 110, 28, t, 0.35, 1, o); osc('square', 600, 60, t, 0.08, 0.2, o); },
    egun(o) { const t = ac.currentTime; noise(t, 0.12, 0.55, 'bandpass', 1600, o, 0.7, 500); osc('sine', 130, 45, t, 0.1, 0.35, o); },
    laser(o) { const t = ac.currentTime; osc('sine', 300, 1600, t, 0.8, 0.12, o, 0.05); },
    sniper(o) { const t = ac.currentTime; noise(t, 0.5, 1, 'bandpass', 1400, o, 0.5, 300); osc('sine', 90, 25, t, 0.4, 0.8, o); },
    rocket(o) { const t = ac.currentTime; noise(t, 0.7, 0.5, 'bandpass', 600, o, 1, 1800); },
    flame(o) { const t = ac.currentTime; noise(t, 0.25, 0.35, 'lowpass', 900, o, 0.5); },
    spit(o) { const t = ac.currentTime; noise(t, 0.2, 0.3, 'bandpass', 500, o, 3); osc('sine', 300, 150, t, 0.15, 0.1, o); },
    orb(o) { const t = ac.currentTime; osc('sine', 600, 200, t, 0.3, 0.15, o); osc('triangle', 900, 300, t, 0.25, 0.06, o); },
    explode(o) { const t = ac.currentTime; noise(t, 1.1, 1, 'lowpass', 1400, o, 0.6, 120); osc('sine', 90, 22, t, 0.8, 1, o); noise(t, 0.08, 0.6, 'highpass', 3000, o); },
    shell(o) { const t = ac.currentTime + 0.18; osc('sine', 4200 + Math.random() * 800, 0, t, 0.05, 0.05, o); osc('sine', 5600, 0, t + 0.06, 0.04, 0.03, o); },
    reload(o) { const t = ac.currentTime; noise(t, 0.05, 0.3, 'bandpass', 3000, o, 4); noise(t + 0.12, 0.06, 0.35, 'bandpass', 2200, o, 4); },
    empty(o) { osc('square', 1800, 1700, ac.currentTime, 0.03, 0.08, o); },
    jump(o) { noise(ac.currentTime, 0.1, 0.18, 'bandpass', 900, o, 1.5); },
    land(o) { noise(ac.currentTime, 0.1, 0.35, 'lowpass', 400, o); },
    step(o) { noise(ac.currentTime, 0.04, 0.08, 'bandpass', 1200 + Math.random() * 400, o, 2); },
    roll(o) { noise(ac.currentTime, 0.3, 0.3, 'bandpass', 600, o, 0.7, 300); },
    knife(o) { noise(ac.currentTime, 0.15, 0.45, 'bandpass', 3000, o, 2, 9000); },
    stab(o) { const t = ac.currentTime; noise(t, 0.12, 0.5, 'lowpass', 800, o, 1); osc('sine', 120, 60, t, 0.1, 0.35, o); },
    hit(o) { const t = ac.currentTime; noise(t, 0.09, 0.45, 'bandpass', 700, o, 2, 250); osc('sine', 220, 90, t, 0.06, 0.2, o); },
    clank(o) { const t = ac.currentTime; osc('square', 1300, 900, t, 0.05, 0.12, o); osc('sine', 2400, 0, t, 0.15, 0.08, o); },
    hurt(o) { const t = ac.currentTime; osc('sawtooth', 420, 160, t, 0.22, 0.25, o); noise(t, 0.14, 0.35, 'lowpass', 900, o); },
    groan(o) { const t = ac.currentTime; const f = 120 + Math.random() * 60; osc('sawtooth', f * 1.6, f * 0.7, t, 0.55, 0.25, o, 0.02); noise(t, 0.4, 0.2, 'bandpass', 700, o, 4, 300); },
    screech(o) { const t = ac.currentTime; osc('sawtooth', 900, 300, t, 0.35, 0.18, o); noise(t, 0.3, 0.25, 'bandpass', 2500, o, 3, 900); },
    roar(o) { const t = ac.currentTime; osc('sawtooth', 110, 45, t, 1.5, 0.5, o, 0.05); osc('sawtooth', 165, 60, t, 1.4, 0.3, o, 0.05, 15); noise(t, 1.3, 0.6, 'bandpass', 350, o, 1.5, 150); },
    alert(o) { const t = ac.currentTime; osc('square', 880, 880, t, 0.07, 0.12, o); osc('square', 1320, 1320, t + 0.08, 0.14, 0.12, o); },
    coin(o) { const t = ac.currentTime; osc('square', 988, 0, t, 0.07, 0.09, o); osc('square', 1319, 0, t + 0.07, 0.16, 0.09, o); },
    gem(o) { const t = ac.currentTime; [784, 988, 1175, 1568].forEach((f, i) => osc('triangle', f, 0, t + i * 0.05, 0.18, 0.12, o)); },
    heal(o) { const t = ac.currentTime; [523, 659, 784].forEach((f, i) => osc('sine', f, 0, t + i * 0.08, 0.25, 0.18, o)); },
    power(o) { const t = ac.currentTime; [392, 523, 659, 784, 1047].forEach((f, i) => osc('square', f, 0, t + i * 0.06, 0.14, 0.08, o)); },
    click(o) { osc('square', 660, 880, ac.currentTime, 0.05, 0.08, o); },
    select(o) { osc('triangle', 440, 0, ac.currentTime, 0.06, 0.1, o); },
    checkpoint(o) { const t = ac.currentTime; [523, 784, 1047].forEach((f, i) => osc('triangle', f, 0, t + i * 0.1, 0.3, 0.14, o)); },
    gate(o) { const t = ac.currentTime; osc('sawtooth', 80, 60, t, 1.0, 0.25, o); noise(t, 1.0, 0.3, 'lowpass', 300, o); },
    die(o) { osc('sawtooth', 400, 50, ac.currentTime, 1.0, 0.25, o); },
    win(o) { const t = ac.currentTime; [523, 659, 784, 1047, 784, 1047].forEach((f, i) => osc('square', f, 0, t + i * 0.13, 0.22, 0.1, o)); }
  };
  const WET = { explode: 0.6, magnum: 0.5, sniper: 0.6, roar: 0.5, pistol: 0.3, rifle: 0.3, egun: 0.35, gate: 0.5 };
  const MIN_GAP = { egun: 0.05, shell: 0.04, step: 0.06, hit: 0.03, flame: 0.12, groan: 0.15, smg: 0.03 };
  const sfxBuf = {}, sfxPending = {};
  const LONG = { explode: 1.4, roar: 1.7, gate: 1.2, die: 1.1, win: 1.0, magnum: 0.6, sniper: 0.7, laser: 0.9, rocket: 0.8, gem: 0.45, heal: 0.5, power: 0.5, checkpoint: 0.6, groan: 0.7 };
  function prepareSfx(name) {
    if (live || !ac || sfxBuf[name] || sfxPending[name]) return sfxPending[name];
    const dur = LONG[name] || 0.4;
    const one = () => renderOffline(dur, off => { const g = off.createGain(); g.connect(off.destination); SFX[name](g); });
    sfxPending[name] = Promise.all([one(), one()]).then(b => { sfxBuf[name] = b; }).catch(() => {});
    return sfxPending[name];
  }
  function prepareAllSfx() {
    const names = Object.keys(SFX); let i = 0;
    const next = () => { if (i >= names.length) return; const p = prepareSfx(names[i++]); (p || Promise.resolve()).then(() => setTimeout(next, 0)); };
    next();
  }
  function sfx(name, x) {
    if (!ac || settings.sfx <= 0 || !SFX[name]) return;
    const now = ac.currentTime;
    if (MIN_GAP[name] && last[name] && now - last[name] < MIN_GAP[name]) return;
    last[name] = now;
    let pan = 0, vol = 1;
    if (x !== undefined && typeof G !== 'undefined' && G.cam !== undefined) {
      const dx = x - (G.cam + VWW() / 2);
      pan = dx / (VWW() * 0.8); vol = clamp(1.25 - Math.abs(dx) / (VWW() * 1.1), 0.12, 1);
    }
    try {
      const o = out(pan, WET[name] || 0.12); o.gain.value = vol;
      const b = sfxBuf[name];
      if (b) { const s = ac.createBufferSource(); s.buffer = b[(Math.random() * b.length) | 0]; s.playbackRate.value = 0.96 + Math.random() * 0.08; s.connect(o); s.start(); }
      else { SFX[name](o); prepareSfx(name); }
    } catch (e) { /* ignore */ }
  }
  function stop() { track = null; tr = null; if (ac) stopSources(); }
  return { init, sfx, start, stop, prepare, setIntensity, applyVolumes, suspend, resume, unlocked: () => unlockedFlag };
})();

function vibrate(ms) {
  if (!settings.vibration) return;
  try {
    if (window.Android && window.Android.vibrate) window.Android.vibrate(ms);
    else if (navigator.vibrate) navigator.vibrate(ms);
  } catch (e) { /* ignore */ }
}

// ================================================================ input
const keys = {};
const pressedOnce = {};
window.addEventListener('keydown', e => {
  Audio.init();
  if (!keys[e.code]) pressedOnce[e.code] = true;
  keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
});
window.addEventListener('keyup', e => { keys[e.code] = false; });
const once = (...codes) => codes.some(c => { if (pressedOnce[c]) { pressedOnce[c] = false; return true; } return false; });

const pointers = new Map();
let taps = [], downs = [];
function toV(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (cv.width / r.width) / SCALE, y: (e.clientY - r.top) * (cv.height / r.height) / SCALE }; }
let usingTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
cv.addEventListener('pointerdown', e => {
  Audio.init();
  if (e.pointerType === 'touch') usingTouch = true;
  const p = toV(e); pointers.set(e.pointerId, { x: p.x, y: p.y, sx: p.x, sy: p.y, t: performance.now() });
  downs.push({ x: p.x, y: p.y, id: e.pointerId });
  try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  e.preventDefault();
});
cv.addEventListener('pointermove', e => { const p = pointers.get(e.pointerId); if (!p) return; const v = toV(e); p.x = v.x; p.y = v.y; e.preventDefault(); });
function endPointer(e) { const p = pointers.get(e.pointerId); if (p) { taps.push({ x: p.x, y: p.y, sx: p.sx, sy: p.sy, id: e.pointerId }); pointers.delete(e.pointerId); } }
cv.addEventListener('pointerup', endPointer);
cv.addEventListener('pointercancel', e => pointers.delete(e.pointerId));
cv.addEventListener('contextmenu', e => e.preventDefault());

// ---- on-screen controls: floating joystick + action buttons
function touchLayout() {
  const s = [0.72, 0.86, 1.02][settings.controls] || 0.86;
  return {
    s,
    jump: { x: VW - 92 * s, y: VH - 92 * s, r: 58 * s },
    shoot: { x: VW - 222 * s, y: VH - 74 * s, r: 50 * s },
    roll: { x: VW - 92 * s, y: VH - 225 * s, r: 40 * s },
    grenade: { x: VW - 205 * s, y: VH - 192 * s, r: 36 * s },
    knife: { x: VW - 330 * s, y: VH - 62 * s, r: 38 * s },
    swap: { x: VW - 300 * s, y: VH - 168 * s, r: 32 * s },
    pause: { x: VW - 40, y: 38, r: 27 },
    joy: { x: 135 * s + 10, y: VH - 130 * s, r: 70 * s }
  };
}
const BTN = ['jump', 'shoot', 'roll', 'grenade', 'knife', 'swap'];
const touch = { jump: false, shoot: false, roll: false, grenade: false, knife: false, swap: false, jx: 0, jy: 0, joyId: null, jbx: 0, jby: 0 };
const touchPrev = {};
function updateTouch() {
  const lay = touchLayout();
  for (const k of BTN) { touchPrev[k] = touch[k]; touch[k] = false; }
  if (touch.joyId !== null && !pointers.has(touch.joyId)) { touch.joyId = null; touch.jx = touch.jy = 0; }
  for (const [id, p] of pointers) {
    if (touch.joyId === null && p.sx < VW * 0.42 && p.sy > VH * 0.25) {
      touch.joyId = id; touch.jbx = clamp(p.sx, lay.joy.r + 10, VW * 0.42); touch.jby = clamp(p.sy, VH * 0.35, VH - lay.joy.r - 6);
    }
    if (id === touch.joyId) {
      let dx = p.x - touch.jbx, dy = p.y - touch.jby; const d = Math.hypot(dx, dy), R = lay.joy.r;
      if (d > R) { touch.jbx += dx * (1 - R / d) * 0.5; touch.jby += dy * (1 - R / d) * 0.5; dx = p.x - touch.jbx; dy = p.y - touch.jby; }
      touch.jx = clamp(dx / R, -1, 1); touch.jy = clamp(dy / R, -1, 1);
      continue;
    }
    for (const k of BTN) { const b = lay[k]; if (Math.hypot(p.x - b.x, p.y - b.y) < b.r * 1.2) touch[k] = true; }
  }
}
const tp = k => touch[k] && !touchPrev[k];
const input = {
  moveX() {
    let v = 0;
    if (keys.ArrowLeft || keys.KeyA) v -= 1;
    if (keys.ArrowRight || keys.KeyD) v += 1;
    if (!v && Math.abs(touch.jx) > 0.28) v = sign(touch.jx);
    return v;
  },
  walking() { return touch.joyId !== null && Math.abs(touch.jx) > 0.28 && Math.abs(touch.jx) < 0.72 || keys.AltLeft;
  },
  aimY() { // -1 up, +1 down
    let v = 0;
    if (keys.ArrowUp || keys.KeyW) v -= 1;
    if (keys.ArrowDown || keys.KeyS) v += 1;
    if (!v && Math.abs(touch.jy) > 0.5) v = sign(touch.jy);
    return v;
  },
  jumpPressed: () => once('Space', 'KeyZ') || tp('jump'),
  jumpHeld: () => keys.Space || keys.KeyZ || touch.jump,
  shootHeld: () => keys.KeyJ || keys.KeyX || keys.ControlLeft || touch.shoot,
  rollPressed: () => once('KeyK', 'KeyC', 'ShiftLeft', 'ShiftRight') || tp('roll'),
  grenadePressed: () => once('KeyL', 'KeyG') || tp('grenade'),
  meleePressed: () => once('KeyF', 'KeyV', 'KeyU') || tp('knife'),
  swapPressed: () => once('KeyQ', 'KeyE', 'Tab') || tp('swap'),
  reloadPressed: () => once('KeyR')
};

// ================================================================ menu widgets
const ui = { buttons: [], focus: 0 };
function uiReset() { ui.buttons = []; }
function uiButton(id, label, x, y, w, h, action, o = {}) { ui.buttons.push({ id, label, x, y, w, h, action, o }); }
const inB = (p, b) => p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h;
function sliderGeom(b) { return { sx: b.x + b.w * 0.5, sw: b.w * 0.36 }; }
function uiUpdate() {
  const n = ui.buttons.length;
  if (n) {
    if (once('ArrowDown', 'KeyS')) { ui.focus = (ui.focus + 1) % n; Audio.sfx('select'); }
    if (once('ArrowUp', 'KeyW')) { ui.focus = (ui.focus + n - 1) % n; Audio.sfx('select'); }
    ui.focus = clamp(ui.focus, 0, n - 1);
    const b = ui.buttons[ui.focus];
    const left = once('ArrowLeft', 'KeyA'), right = once('ArrowRight', 'KeyD');
    if (b.o.slider) { if (left) b.o.onSlide(clamp(b.o.value - 0.1, 0, 1)); if (right) b.o.onSlide(clamp(b.o.value + 0.1, 0, 1)); }
    else if ((left || right) && b.o.value !== undefined && b.action) { Audio.sfx('select'); b.action(); }
    if (once('Enter', 'Space', 'NumpadEnter')) { Audio.sfx('click'); b.action && b.action(); return true; }
  }
  for (const p of pointers.values()) {
    for (const b of ui.buttons) {
      if (b.o.slider && inB({ x: p.sx, y: p.sy }, b)) { const { sx, sw } = sliderGeom(b); if (p.x >= sx - 12) b.o.onSlide(clamp((p.x - sx) / sw, 0, 1)); }
    }
  }
  for (const t of taps) {
    for (let i = 0; i < ui.buttons.length; i++) {
      const b = ui.buttons[i];
      if (inB(t, b) && inB({ x: t.sx, y: t.sy }, b)) {
        ui.focus = i;
        if (b.o.slider) { const { sx, sw } = sliderGeom(b); if (t.x >= sx - 12) b.o.onSlide(clamp((t.x - sx) / sw, 0, 1)); Audio.sfx('select'); }
        else { Audio.sfx('click'); b.action && b.action(); }
        taps = [];
        return true;
      }
    }
  }
  return false;
}
function uiDraw(time) {
  ui.buttons.forEach((b, i) => {
    if (b.o.card) return;
    const focused = i === ui.focus && !usingTouch;
    let pressed = false;
    for (const p of pointers.values()) if (inB(p, b) && !b.o.slider) pressed = true;
    const dis = b.o.disabled;
    ctx.save();
    roundRect(b.x, b.y, b.w, b.h, 10);
    const gr = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
    gr.addColorStop(0, pressed ? 'rgba(130,12,28,0.92)' : 'rgba(30,18,40,0.84)');
    gr.addColorStop(1, pressed ? 'rgba(70,0,10,0.92)' : 'rgba(10,6,16,0.9)');
    ctx.fillStyle = gr; ctx.fill();
    ctx.lineWidth = focused || pressed ? 3 : 2;
    ctx.strokeStyle = dis ? 'rgba(120,110,130,0.5)' : (focused || pressed ? '#ff3b4e' : 'rgba(200,40,60,0.75)');
    if (focused) { ctx.shadowColor = '#ff2040'; ctx.shadowBlur = 16 + Math.sin(time * 6) * 6; }
    ctx.stroke();
    ctx.restore();
    const rtl = settings.lang === 'ar';
    if (b.o.slider) {
      text(b.label, rtl ? b.x + b.w - 16 : b.x + 16, b.y + b.h / 2, 18, '#eee', rtl ? 'right' : 'left');
      const { sx, sw } = sliderGeom(b); const sy = b.y + b.h / 2;
      const x0 = rtl ? b.x + 18 : sx;
      ctx.fillStyle = 'rgba(255,255,255,0.15)'; roundRect(x0, sy - 5, sw, 10, 5); ctx.fill();
      ctx.fillStyle = '#d0213a'; roundRect(x0, sy - 5, sw * b.o.value, 10, 5); ctx.fill();
      ctx.beginPath(); ctx.arc(x0 + sw * b.o.value, sy, 12, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
      ctx.strokeStyle = '#d0213a'; ctx.lineWidth = 3; ctx.stroke();
      text(Math.round(b.o.value * 100) + '%', rtl ? x0 + sw + 22 : x0 - 22, sy, 12, '#bbb', 'center', { bold: false, font: fontEN(12, false) });
    } else if (b.o.value !== undefined) {
      text(b.label, rtl ? b.x + b.w - 16 : b.x + 16, b.y + b.h / 2, 18, '#eee', rtl ? 'right' : 'left');
      const on = b.o.value === L('on'), off = b.o.value === L('off');
      text('‹ ' + b.o.value + ' ›', rtl ? b.x + 16 : b.x + b.w - 16, b.y + b.h / 2, 18, off ? '#888' : on ? '#7dff9a' : '#ff6b7a', rtl ? 'left' : 'right');
    } else {
      text(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, b.o.size || 22, dis ? '#777' : pressed ? '#fff' : '#f3e7e9', 'center', { glow: focused ? '#ff2040' : null });
    }
  });
}
