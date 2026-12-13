/* Parasite X II — game state, scenes, menus and main loop */
'use strict';

const G = {
  scene: 'loading', t: 0, sceneT: 0, lv: null, player: null, cam: 0, shake: 0, flash: 0, hurtFlash: 0, hitstop: 0,
  bullets: [], eshots: [], grenades: [], particles: [], floaters: [], score: 0, lives: 3, kills: 0, levelTime: 0,
  msg: null, msgT: 0, optionsReturn: 'title', costumeBrowse: 0, lvNum: 1, amb: null, bossBar: 1, camY: 0, fps: 60
};
function setScene(s) {
  G.prevScene = G.scene; G.scene = s; G.sceneT = 0; ui.focus = 0; taps = []; downs = [];
  const menu = ['title', 'levels', 'exitq', 'costume', 'victory'].includes(s) || (s === 'options' && G.optionsReturn === 'title');
  if (menu) Audio.stop(); else titleVideoPlay(false);
  if (s === 'play') Audio.start(G.lv.arena.entered && !G.lv.boss.dead ? 'boss' : LEVELS[G.lv.n - 1].music);
}
function showMsg(m, t = 2.2) { G.msg = m; G.msgT = t; }

function startLevel(n, keep) {
  G.lvNum = n;
  G.lv = genLevel(n);
  const old = G.player;
  const sx = 3 * T, sy = (ROWS - G.lv.heights[3]) * T;
  G.player = makePlayer(sx, sy);
  if (keep && old) { const p = G.player; p.owned = old.owned; p.ammo = old.ammo; p.grenades = old.grenades; p.weapon = old.weapon; }
  if (!keep) { G.score = 0; G.lives = [5, 3, 2][settings.difficulty]; }
  Object.assign(G, { bullets: [], eshots: [], grenades: [], particles: [], floaters: [], kills: 0, levelTime: 0, cam: 0, camY: VH - VHW(), amb: null, bossBar: 1, shake: 0, flash: 0, hurtFlash: 0 });
  loadCostume(settings.costume);
  // do the heavy work now, behind the intro card, so gameplay never stalls
  prerenderLevel(G.lv);
  getBgCanvas(G.lv); getForeground(G.lv.cfg.theme);
  decodeAll(costumeImgs(settings.costume));
  Audio.prepare(LEVELS[n - 1].music); Audio.prepare('boss');
  setScene('intro');
}
function levelComplete() {
  const bonus = Math.max(0, Math.round(4000 - G.levelTime * 8)) + Math.round(G.player.hp) * 5;
  G.score += bonus; G.lastBonus = bonus;
  progress.unlocked = Math.max(progress.unlocked, Math.min(5, G.lvNum + 1));
  progress.best = Math.max(progress.best, G.score);
  saveProgress();
  Audio.sfx('win'); vibrate(150);
  setScene(G.lvNum >= 5 ? 'victory' : 'clear');
}

function updatePlay(dt) {
  const p = G.player, lv = G.lv;
  G.levelTime += dt;
  updateTouch();
  const lay = touchLayout();
  if (once('Escape', 'KeyP') || downs.some(d => Math.hypot(d.x - lay.pause.x, d.y - lay.pause.y) < 40)) { downs = []; setScene('pause'); return; }
  updatePlayer(dt);
  for (const e of lv.enemies) updateEnemy(e, dt);
  if (lv.enemies.length > 90) lv.enemies = lv.enemies.filter(e => !e.dead || e.boss || e.deadT < 5);
  updateProjectiles(dt);
  updatePickups(dt);
  updateFx(dt);
  updateAmbient(dt);
  if (!lv.arena.entered && p.x > lv.arena.x0 + 2 * T) {
    lv.arena.entered = true;
    for (let row = 0; row < ROWS - lv.heights[lv.arena.col]; row++) lv.solid[row * lv.cols + lv.arena.col] = 1;
    if (lv.chunks) lv.chunks[Math.floor(lv.arena.col / CHUNK)] = null;
    lv.boss.active = true;
    Audio.sfx('roar'); G.shake = 14; showMsg(bossName(lv.boss.kind), 2.5); Audio.start('boss');
  }
  const alerted = lv.enemies.some(e => !e.dead && e.alert && Math.abs(e.x - p.x) < VWW());
  Audio.setIntensity(alerted ? 1 : 0.15);
  const vw = VWW(), vh = VHW();
  G.look = lerp(G.look || 0, p.dir * vw * 0.12 + p.vx * 0.12, 1 - Math.pow(0.08, dt));
  const target = p.x - vw * 0.45 + G.look;
  let minX = 0; const maxX = lv.w - vw;
  if (lv.arena.entered) minX = Math.min(lv.arena.x0, maxX);
  G.cam = clamp(lerp(G.cam, target, 1 - Math.pow(0.0015, dt)), minX, Math.max(minX, maxX));
  const ty = clamp(p.y - vh * 0.7, 0, VH - vh);
  G.camY = lerp(G.camY, ty, 1 - Math.pow(0.02, dt));
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 40);
  for (const k of ['flash', 'hurtFlash']) if (G[k] > 0) G[k] = Math.max(0, G[k] - dt * 2.5);
  if (G.msgT > 0) G.msgT -= dt;
}

// ================================================================ menus
let embers = [];
function drawTitleBg(dim = 0) {
  titleVideoPlay(true);
  if (videoReady()) drawCover(titleVideo); else drawCover(IMG.title);
  if (embers.length < 18) embers.push({ x: rnd(0, VW), y: VH + 10, vx: rnd(-20, 30), vy: rnd(-60, -25), s: rnd(2, 5), r: Math.random() < 0.5 });
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const e of embers) { e.x += e.vx / 60 + Math.sin(G.t + e.y * 0.02) * 0.3; e.y += e.vy / 60; ctx.fillStyle = e.r ? 'rgba(255,60,70,0.7)' : 'rgba(255,170,90,0.6)'; ctx.fillRect(e.x, e.y, e.s, e.s); }
  ctx.restore();
  embers = embers.filter(e => e.y > -10);
  if (dim) { ctx.fillStyle = `rgba(4,2,10,${dim})`; ctx.fillRect(0, 0, VW, VH); }
}
function drawTitle() {
  drawTitleBg();
  const sh = ctx.createLinearGradient(0, VH * 0.6, 0, VH); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.6)');
  ctx.fillStyle = sh; ctx.fillRect(0, 0, VW, VH);
  uiReset();
  const items = [['play', L('play'), () => startLevel(1, false)], ['levels', L('levels'), () => setScene('levels')], ['options', L('options'), () => { G.optionsReturn = 'title'; setScene('options'); }], ['exit', L('exit'), () => setScene('exitq')]];
  const n = items.length, gap = 12, h = 54, area = Math.min(VW - 40, VW * 0.66);
  const w = Math.min(205, (area - gap * (n - 1)) / n), total = w * n + gap * (n - 1);
  let x = clamp(VW * 0.7 - total / 2, 20, VW - total - 20);
  for (const [id, label, act] of items) { uiButton(id, label, x, VH - h - 26, w, h, act, { size: 20 }); x += w + gap; }
  uiUpdate(); uiDraw(G.t);
  if (progress.best > 0) text(L('best') + ': ' + progress.best, VW - 24, 26, 15, '#d8c8e0', 'right', { stroke: '#000', strokeW: 3 });
  text('v3.0', 14, VH - 14, 11, 'rgba(255,255,255,0.45)', 'left', { font: fontEN(11, false) });
}
function drawLevels() {
  drawTitleBg(0.75);
  text(L('levels'), VW / 2, 60, 36, '#fff', 'center', { glow: '#ff2040', blur: 18 });
  uiReset();
  const n = 5, gap = 14, w = Math.min(190, (VW - 60 - gap * (n - 1)) / n), h = 250, x0 = VW / 2 - (w * n + gap * (n - 1)) / 2, y = 110;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * (w + gap), lock = i + 1 > progress.unlocked;
    const bg = IMG[LEVELS[i].bg];
    ctx.save(); roundRect(x, y, w, h, 12); ctx.clip();
    if (imgReady(bg)) { const s = h / bg.height, off = (bg.width * s - w) * (0.15 + i * 0.17); ctx.drawImage(bg, -off + x, y, bg.width * s, h); }
    if (LEVELS[i].overlay) { ctx.fillStyle = LEVELS[i].overlay; ctx.fillRect(x, y, w, h); }
    const gr = ctx.createLinearGradient(0, y + h * 0.4, 0, y + h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.85)');
    ctx.fillStyle = gr; ctx.fillRect(x, y, w, h);
    if (lock) { ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x, y, w, h); }
    ctx.restore();
    ctx.strokeStyle = lock ? 'rgba(120,110,130,0.6)' : '#c0213a'; ctx.lineWidth = 2; roundRect(x, y, w, h, 12); ctx.stroke();
    text(String(i + 1), x + w / 2, y + h - 74, 34, lock ? '#777' : '#fff', 'center', { font: fontEN(34), stroke: '#000', strokeW: 5 });
    text(L('names')[i], x + w / 2, y + h - 38, 15, lock ? '#888' : '#ffd8de', 'center', { stroke: '#000', strokeW: 3 });
    text(lock ? '🔒 ' + L('locked') : bossName(LEVELS[i].boss), x + w / 2, y + h - 16, 11, lock ? '#888' : '#ff8a98', 'center', { stroke: '#000', strokeW: 3 });
    uiButton('lv' + i, '', x, y, w, h, lock ? null : () => startLevel(i + 1, false), { card: true });
  }
  uiButton('back', L('back'), VW / 2 - 110, VH - 74, 220, 50, () => setScene('title'));
  if (once('Escape', 'Backspace')) { setScene('title'); return; }
  uiUpdate(); uiDraw(G.t);
  if (!usingTouch) { const f = ui.buttons[ui.focus]; if (f && f.o.card) { ctx.strokeStyle = '#ff3b4e'; ctx.lineWidth = 4; roundRect(f.x - 3, f.y - 3, f.w + 6, f.h + 6, 14); ctx.stroke(); } }
}
function onOff(v) { return v ? L('on') : L('off'); }
function drawOptions() {
  if (G.optionsReturn === 'pause') { drawWorld(); ctx.fillStyle = 'rgba(4,2,10,0.78)'; ctx.fillRect(0, 0, VW, VH); }
  else drawTitleBg(0.74);
  text(L('options'), VW / 2, 50, 34, '#fff', 'center', { glow: '#ff2040', blur: 18 });
  const keep = ui.focus;
  uiReset();
  const colW = Math.min(420, (VW - 60) / 2), h = 42, gap = 6, y0 = 86;
  const rtl = settings.lang === 'ar';
  const xa = rtl ? VW / 2 + 10 : VW / 2 - colW - 10, xb = rtl ? VW / 2 - colW - 10 : VW / 2 + 10;
  let y = y0;
  const S = (k, fn) => uiButton(k, L(k), xa, y, colW, h, null, { slider: true, value: settings[k], onSlide: v => { settings[k] = v; Audio.applyVolumes(); saveSettings(); } });
  S('music'); y += h + gap; S('sfx'); y += h + gap;
  uiButton('diff', L('difficulty'), xa, y, colW, h, () => { settings.difficulty = (settings.difficulty + 1) % 3; saveSettings(); }, { value: L('diff')[settings.difficulty] }); y += h + gap;
  uiButton('lang', L('language'), xa, y, colW, h, () => { settings.lang = settings.lang === 'ar' ? 'en' : 'ar'; saveSettings(); }, { value: settings.lang === 'ar' ? 'العربية' : 'English' }); y += h + gap;
  uiButton('vib', L('vibration'), xa, y, colW, h, () => { settings.vibration = !settings.vibration; saveSettings(); vibrate(60); }, { value: onOff(settings.vibration) }); y += h + gap;
  uiButton('ctl', L('controls'), xa, y, colW, h, () => { settings.controls = (settings.controls + 1) % 3; saveSettings(); }, { value: L('size')[settings.controls] });
  y = y0;
  uiButton('cos', L('costume'), xb, y, colW, h, () => { G.costumeBrowse = settings.costume; G.costumeReturn = 'options'; setScene('costume'); }, { value: L('costumes')[settings.costume] }); y += h + gap;
  const tog = k => { uiButton(k, L(k), xb, y, colW, h, () => { settings[k] = !settings[k]; saveSettings(); }, { value: onOff(settings[k]) }); y += h + gap; };
  tog('infHealth'); tog('infAmmo'); tog('gore'); tog('laser');
  uiButton('quality', L('quality'), xb, y, colW, h, () => { settings.quality = (settings.quality + 1) % 3; saveSettings(); resize(); }, { value: L('qual')[settings.quality] }); y += h + gap;
  tog('showFps');
  uiButton('back', L('back'), VW / 2 - 110, VH - 70, 220, 48, () => setScene(G.optionsReturn || 'title'));
  ui.focus = Math.min(keep, ui.buttons.length - 1);
  if (once('Escape', 'Backspace')) { setScene(G.optionsReturn || 'title'); return; }
  uiUpdate(); uiDraw(G.t);
}
function drawCostume() {
  drawTitleBg(0.8);
  text(L('costume'), VW / 2, 48, 34, '#fff', 'center', { glow: '#ff2040', blur: 18 });
  const c = G.costumeBrowse;
  loadCostume(c);
  // stage
  const cx = VW / 2, fy = VH - 150;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(GLOW_RED, cx - 170, fy - 260, 340, 340); ctx.restore();
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.ellipse(cx, fy, 90, 14, 0, 0, Math.PI * 2); ctx.fill();
  const showRun = Math.floor(G.t / 2.5) % 2 === 1;
  const anim = showRun ? 'run' : 'idle', s = SPR[anim], im = costumeImg(c, anim);
  const f = showRun ? Math.floor(G.t * 13) % SPR.run.n : Math.floor(G.t * 8) % SPR.idle.n;
  const k = 1.1;
  if (imgReady(im)) ctx.drawImage(im, (f % s.n) * s.fw, 0, s.fw, s.fh, cx - s.ax * k, fy - (s.fh - 2) * k, s.fw * k, s.fh * k);
  text(L('costumes')[c], cx, VH - 118, 26, '#ffd8de', 'center', { stroke: '#000', strokeW: 5 });
  text((c + 1) + ' / 10', cx, VH - 90, 14, '#bbb', 'center', { font: fontEN(14) });
  uiReset();
  uiButton('prev', '◀', cx - 260, fy - 150, 70, 70, () => { G.costumeBrowse = (c + 9) % 10; }, { size: 30 });
  uiButton('next', '▶', cx + 190, fy - 150, 70, 70, () => { G.costumeBrowse = (c + 1) % 10; }, { size: 30 });
  const sel = settings.costume === c;
  uiButton('sel', sel ? '✓ ' + L('select') : L('select'), cx - 230, VH - 66, 220, 50, () => { settings.costume = c; saveSettings(); loadCostume(c); Audio.sfx('power'); });
  uiButton('back', L('back'), cx + 10, VH - 66, 220, 50, () => setScene(G.costumeReturn || 'options'));
  if (once('ArrowLeft', 'KeyA')) G.costumeBrowse = (c + 9) % 10;
  if (once('ArrowRight', 'KeyD')) G.costumeBrowse = (c + 1) % 10;
  if (once('Escape', 'Backspace')) { setScene(G.costumeReturn || 'options'); return; }
  uiUpdate(); uiDraw(G.t);
}
function drawExitQ() {
  drawTitleBg(0.7);
  text(L('exitq'), VW / 2, VH / 2 - 60, 34, '#fff', 'center', { glow: '#ff2040' });
  uiReset();
  uiButton('yes', L('yes'), VW / 2 - 230, VH / 2, 200, 54, () => { if (window.Android && window.Android.exitApp) window.Android.exitApp(); else setScene('title'); });
  uiButton('no', L('no'), VW / 2 + 30, VH / 2, 200, 54, () => setScene('title'));
  if (once('Escape')) { setScene('title'); return; }
  uiUpdate(); uiDraw(G.t);
}
function drawIntro() {
  const lv = G.lv;
  drawBackground();
  ctx.fillStyle = `rgba(0,0,0,${0.78 - Math.min(0.3, G.sceneT * 0.2)})`; ctx.fillRect(0, 0, VW, VH);
  const a = clamp(G.sceneT * 2, 0, 1);
  ctx.globalAlpha = a;
  text(L('level') + ' ' + lv.n, VW / 2, VH / 2 - 92, 24, '#ff9aa8', 'center', { stroke: '#000', strokeW: 4 });
  text(L('names')[lv.n - 1], VW / 2, VH / 2 - 44, 50, '#fff', 'center', { glow: '#ff2040', blur: 22, stroke: '#000', strokeW: 6 });
  text('☠ ' + bossName(lv.cfg.boss), VW / 2, VH / 2 + 10, 20, '#ff6b7a', 'center', { stroke: '#000', strokeW: 4 });
  text(L('help'), VW / 2, VH / 2 + 52, 16, '#d8cce0', 'center', { stroke: '#000', strokeW: 3 });
  if (!usingTouch) text(L('keys'), VW / 2, VH / 2 + 86, 13, '#a090b0', 'center', { font: fontEN(13, false) });
  if (G.sceneT > 1) text(L('tap'), VW / 2, VH - 46, 18, `rgba(255,255,255,${0.5 + Math.sin(G.t * 4) * 0.4})`, 'center');
  ctx.globalAlpha = 1;
  if (G.sceneT > 3.6 || (G.sceneT > 0.6 && (taps.length || once('Enter', 'Space')))) { taps = []; setScene('play'); }
}
function overlayMenu(title, color, lines, buttons) {
  drawWorld();
  ctx.fillStyle = 'rgba(4,2,10,0.72)'; ctx.fillRect(0, 0, VW, VH);
  text(title, VW / 2, 104, 46, color, 'center', { glow: color, blur: 20, stroke: '#000', strokeW: 6 });
  lines.forEach((l, i) => text(l, VW / 2, 164 + i * 32, 20, '#eee', 'center'));
  uiReset();
  let y = 164 + lines.length * 32 + 16;
  for (const [id, label, act] of buttons) { uiButton(id, label, VW / 2 - 130, y, 260, 52, act); y += 64; }
  uiUpdate(); uiDraw(G.t);
}
const fmtTime = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function drawVictory() {
  drawTitleBg(0.55);
  ctx.globalAlpha = clamp(G.sceneT, 0, 1);
  text(L('victory'), VW / 2, 104, 42, '#ffdf8a', 'center', { glow: '#ff2040', blur: 24, stroke: '#000', strokeW: 6 });
  text(L('credits'), VW / 2, 160, 22, '#fff', 'center', { stroke: '#000', strokeW: 4 });
  text(L('score') + ': ' + G.score, VW / 2, 206, 28, '#ffe2a8', 'center', { stroke: '#000', strokeW: 5 });
  text(L('best') + ': ' + progress.best, VW / 2, 244, 18, '#ddd', 'center', { stroke: '#000', strokeW: 4 });
  text(L('thanks'), VW / 2, 284, 20, '#ff9aa8', 'center', { stroke: '#000', strokeW: 4 });
  ctx.globalAlpha = 1;
  uiReset(); uiButton('menu', L('mainmenu'), VW / 2 - 130, 330, 260, 52, () => setScene('title'));
  uiUpdate(); uiDraw(G.t);
}
function drawLoading() {
  ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, VW, VH);
  const k = toLoad ? loaded / toLoad : 0;
  text('PARASITE X II', VW / 2, VH / 2 - 50, 44, '#fff', 'center', { glow: '#ff2040', blur: 20, font: fontEN(44) });
  ctx.fillStyle = '#2a0c14'; roundRect(VW / 2 - 160, VH / 2 + 10, 320, 12, 6); ctx.fill();
  ctx.fillStyle = '#d0213a'; roundRect(VW / 2 - 160, VH / 2 + 10, 320 * k, 12, 6); ctx.fill();
  text(L('loading') + '… ' + Math.round(k * 100) + '%', VW / 2, VH / 2 + 46, 16, '#bbb');
  if (loaded >= toLoad && !G.decodeStarted) {
    G.decodeStarted = true;
    const list = Object.keys(IMG).filter(k => !k.startsWith('c') || k.startsWith('c' + settings.costume + '_')).map(k => IMG[k]);
    decodeAll(list).then(() => { G.decoded = true; });
  }
  if (G.decoded && G.sceneT > 0.4) setScene('title');
}

// ================================================================ lifecycle
window.onAndroidBack = function () {
  Audio.init();
  const s = G.scene;
  if (s === 'play') setScene('pause');
  else if (s === 'pause') setScene('play');
  else if (s === 'options') setScene(G.optionsReturn || 'title');
  else if (s === 'costume') setScene(G.costumeReturn || 'options');
  else if (s === 'title') setScene('exitq');
  else setScene('title');
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { Audio.suspend(); if (G.scene === 'play') setScene('pause'); }
  else Audio.resume();
});

let last = performance.now();
function frame(now) {
  let raw = (now - last) / 1000; last = now;
  if (raw > 0.1) raw = 0.1;
  G.dtAvg = G.dtAvg ? G.dtAvg * 0.8 + raw * 0.2 : raw;
  let dt = Math.min(0.05, Math.abs(raw - G.dtAvg) < 0.006 ? G.dtAvg : raw);
  G.fps = G.fps * 0.95 + (1 / Math.max(raw, 0.001)) * 0.05;
  G.t += dt; G.sceneT += dt;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.scale(SCALE, SCALE);
  try {
    switch (G.scene) {
      case 'loading': drawLoading(); break;
      case 'title': drawTitle(); break;
      case 'levels': drawLevels(); break;
      case 'options': drawOptions(); break;
      case 'costume': drawCostume(); break;
      case 'exitq': drawExitQ(); break;
      case 'intro': drawIntro(); break;
      case 'play': {
        if (G.hitstop > 0) { G.hitstop -= dt; }
        else { const n = Math.ceil(dt / (1 / 60)); for (let i = 0; i < n && G.scene === 'play'; i++) updatePlay(dt / n); }
        drawWorld();
        if (G.scene === 'play') drawHUD();
        if (settings.showFps) text(Math.round(G.fps) + ' FPS', 12, VH - 12, 13, G.fps > 50 ? '#7dff9a' : G.fps > 35 ? '#ffd34d' : '#ff5a6a', 'left', { font: fontEN(13), stroke: '#000', strokeW: 3 });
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
  } catch (err) { console.error(err); }
  taps = []; downs = [];
  for (const k in pressedOnce) pressedOnce[k] = false;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__px2 = { G, settings, startLevel, setScene, keys, pressedOnce, T, ROWS, tileAt, isSolid, makeEnemy, LEVELS, touch };
