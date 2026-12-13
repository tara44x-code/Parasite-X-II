/* Parasite X II — rendering */
'use strict';

// ================================================================ background & ambience
const bgCache = {};
const FOG = radial('rgba(170,170,220,1)', 'rgba(170,170,220,0.4)');
let vigCache = null;
function getBgCanvas(lv) {
  const key = lv.n + '_' + Math.round(VW);
  if (bgCache[key]) return bgCache[key];
  const img = IMG[lv.cfg.bg];
  const s = Math.max(VH / img.height, (VW + 240) / img.width);
  const c = makeCanvas(Math.round(img.width * s), Math.round(img.height * s)), g = c.getContext('2d');
  g.drawImage(img, 0, 0, c.width, c.height);
  if (lv.cfg.overlay) { g.fillStyle = lv.cfg.overlay; g.fillRect(0, 0, c.width, c.height); }
  const gr = g.createLinearGradient(0, c.height * 0.3, 0, c.height);
  gr.addColorStop(0, 'rgba(5,3,15,0.22)'); gr.addColorStop(1, 'rgba(5,3,15,0.62)');
  g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
  for (const k in bgCache) delete bgCache[k];
  bgCache[key] = c;
  return c;
}
function drawBackground() {
  const lv = G.lv, bg = getBgCanvas(lv);
  const k = (bg.width - VW) / Math.max(1, lv.w - VW);
  ctx.drawImage(bg, Math.round(-G.cam * k), Math.round((VH - bg.height) / 2 - 10));
}
function updateAmbient(dt) {
  const a = G.lv.cfg.ambient;
  if (!G.amb) G.amb = [];
  const want = a === 'fog' ? 6 : 40;
  while (G.amb.length < want) {
    if (a === 'fog') G.amb.push({ x: rnd(-300, VW + 300), y: rnd(VH * 0.55, VH * 0.95), vx: rnd(8, 25), s: rnd(180, 300), o: rnd(0.08, 0.16) });
    else if (a === 'fireflies') G.amb.push({ x: rnd(0, VW), y: rnd(80, VH - 60), vx: rnd(-10, 10), vy: rnd(-8, 8), s: rnd(1.5, 3), ph: rnd(0, 6) });
    else if (a === 'embers') G.amb.push({ x: rnd(0, VW), y: VH + rnd(0, 200), vx: rnd(-15, 15), vy: rnd(-70, -30), s: rnd(1.5, 3.5), ph: rnd(0, 6) });
    else G.amb.push({ x: rnd(0, VW), y: rnd(-200, VH), vx: rnd(-10, 10), vy: rnd(15, 35), s: rnd(2, 4), ph: rnd(0, 6) });
  }
  for (const q of G.amb) {
    q.x += (q.vx || 0) * dt; q.y += (q.vy || 0) * dt;
    if (a === 'fog') { if (q.x > VW + 320) q.x = -320; }
    else if (q.y < -20 || q.y > VH + 220 || q.x < -20 || q.x > VW + 20) { q.x = rnd(0, VW); q.y = a === 'embers' ? VH + 10 : a === 'spores' ? -10 : rnd(80, VH - 60); }
  }
}
function drawAmbient() {
  const a = G.lv.cfg.ambient;
  if (!G.amb) return;
  ctx.save();
  if (a === 'fog') {
    for (const q of G.amb) { ctx.globalAlpha = q.o * 1.6; ctx.drawImage(FOG, q.x - q.s, q.y - q.s, q.s * 2, q.s * 2); }
  } else {
    ctx.globalCompositeOperation = 'lighter';
    const col = a === 'fireflies' ? '#c8ff7a' : a === 'embers' ? '#ff9a3a' : '#ff5a8a';
    for (const q of G.amb) {
      ctx.globalAlpha = 0.5 + Math.sin(G.t * 3 + q.ph) * 0.4;
      ctx.fillStyle = col; ctx.fillRect(q.x, q.y, q.s, q.s);
    }
  }
  ctx.restore();
}
function drawPits() {
  const pit = G.lv.cfg.pit;
  if (pit === 'mist') { const gr = ctx.createLinearGradient(0, VH - 90, 0, VH); gr.addColorStop(0, 'rgba(10,6,20,0)'); gr.addColorStop(1, 'rgba(10,6,20,0.9)'); ctx.fillStyle = gr; ctx.fillRect(0, VH - 90, VW, 90); return; }
  const lava = pit === 'lava';
  const y0 = VH - 34;
  ctx.save();
  const gr = ctx.createLinearGradient(0, y0 - 60, 0, VH);
  gr.addColorStop(0, lava ? 'rgba(255,90,10,0)' : 'rgba(60,160,255,0)'); gr.addColorStop(0.5, lava ? 'rgba(255,90,10,0.35)' : 'rgba(60,160,255,0.25)'); gr.addColorStop(1, lava ? 'rgba(255,120,30,0.6)' : 'rgba(60,160,255,0.4)');
  ctx.fillStyle = gr; ctx.fillRect(0, y0 - 60, VW, 100);
  ctx.beginPath(); ctx.moveTo(0, VH);
  for (let x = 0; x <= VW + 20; x += 20) ctx.lineTo(x, y0 + Math.sin((x + G.cam) * 0.03 + G.t * 2) * 4);
  ctx.lineTo(VW, VH); ctx.closePath();
  const g2 = ctx.createLinearGradient(0, y0, 0, VH);
  if (lava) { g2.addColorStop(0, '#ffd04a'); g2.addColorStop(0.3, '#ff6a10'); g2.addColorStop(1, '#8a1a00'); }
  else { g2.addColorStop(0, '#9fe8ff'); g2.addColorStop(0.3, '#2a7ad0'); g2.addColorStop(1, '#0a1a50'); }
  ctx.fillStyle = g2; ctx.fill();
  ctx.restore();
}

// ================================================================ tiles & decor
const CHUNK = 16;
function renderChunk(lv, ci) {
  const cnv = makeCanvas(CHUNK * T, VH), g = cnv.getContext('2d');
  drawTileRange(lv, g, ci * CHUNK, Math.min(lv.cols - 1, ci * CHUNK + CHUNK - 1), ci * CHUNK * T);
  return cnv;
}
function drawTiles() {
  const lv = G.lv;
  if (!lv.chunks) lv.chunks = [];
  const k0 = Math.max(0, Math.floor(G.cam / (CHUNK * T))), k1 = Math.floor((G.cam + VW) / (CHUNK * T));
  for (let k = k0; k <= k1 && k * CHUNK < lv.cols; k++) {
    if (!lv.chunks[k]) lv.chunks[k] = renderChunk(lv, k);
    ctx.drawImage(lv.chunks[k], Math.round(k * CHUNK * T - G.cam), 0);
  }
  drawDecals();
}
function drawTileRange(lv, ctx, c0, c1, ox) {
  const tiles = lv.tiles;
  for (let c = c0; c <= c1; c++) {
    for (let row = 0; row < ROWS; row++) {
      const v = tileAt(lv, c, row);
      const x = c * T - ox, y = row * T;
      if (v === 1) {
        const above = row > 0 && isSolid(lv, c, row - 1);
        const k = !above ? 'top' : (row > 1 && isSolid(lv, c, row - 2) ? 'deep' : 'mid');
        ctx.drawImage(tiles[k][(hash2(c, row) * 4) | 0], x, y, T + 0.5, T + 0.5);
        if (!isSolid(lv, c - 1, row)) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x, y, 4, T); }
        if (!isSolid(lv, c + 1, row)) { ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x + T - 5, y, 5, T); }
        if (row < ROWS - 1 && !isSolid(lv, c, row + 1)) {
          ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x, y + T - 6, T, 6);
          if (hash2(c, row + 9) < 0.5 && (lv.cfg.theme === 'ruins' || lv.cfg.theme === 'isles')) { ctx.fillStyle = '#2f5d28'; ctx.fillRect(x + hash2(c, 3) * 40, y + T - 2, 3, 12 + hash2(c, 4) * 22); }
        }
      } else if (v === 3) {
        // wooden ladder
        ctx.fillStyle = '#3a2614'; ctx.fillRect(x + 12, y, 5, T); ctx.fillRect(x + T - 17, y, 5, T);
        ctx.fillStyle = '#6a4a2a'; ctx.fillRect(x + 13, y, 2, T); ctx.fillRect(x + T - 16, y, 2, T);
        for (let k = 0; k < 3; k++) { const ry = y + 8 + k * 18; ctx.fillStyle = '#2a1a0c'; ctx.fillRect(x + 12, ry + 2, T - 24, 5); ctx.fillStyle = '#7a5530'; ctx.fillRect(x + 12, ry, T - 24, 4); }
      } else if (v === 2) {
        const by = y + T;
        ctx.fillStyle = '#2a2530'; ctx.fillRect(x, by - 8, T, 8);
        for (let i = 0; i < 5; i++) {
          const sx = x + 3 + i * 10.4;
          ctx.beginPath(); ctx.moveTo(sx, by - 6); ctx.lineTo(sx + 5, by - 34); ctx.lineTo(sx + 10, by - 6); ctx.closePath();
          const gr = ctx.createLinearGradient(sx, 0, sx + 10, 0); gr.addColorStop(0, '#b0aabc'); gr.addColorStop(1, '#4a4452');
          ctx.fillStyle = gr; ctx.fill();
          ctx.fillStyle = '#7a1020'; ctx.fillRect(sx + 4, by - 33, 2, 5);
        }
      }
    }
  }
}
function drawDecals() {
  const lv = G.lv;
  for (const d of lv.decals) {
    const x = d.x - G.cam; if (x < -20 || x > VW + 20) continue;
    ctx.fillStyle = d.c; ctx.globalAlpha = 0.75;
    ctx.beginPath(); ctx.ellipse(x, d.y + 1, d.w, 2.2, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function drawTorches() {
  const lava = G.lv.cfg.theme === 'cave' || G.lv.cfg.theme === 'volcano';
  for (const t of G.lv.torches) {
    const x = t.x - G.cam; if (x < -100 || x > VW + 100) continue;
    if (lava) { ctx.fillStyle = '#2a2024'; ctx.fillRect(x - 4, t.y + 6, 8, 64); ctx.fillStyle = '#4a3a30'; ctx.beginPath(); ctx.moveTo(x - 16, t.y - 2); ctx.lineTo(x + 16, t.y - 2); ctx.lineTo(x + 8, t.y + 10); ctx.lineTo(x - 8, t.y + 10); ctx.closePath(); ctx.fill(); }
    else { ctx.fillStyle = '#3b2a1c'; ctx.fillRect(x - 3, t.y, 6, 70); ctx.fillRect(x - 9, t.y + 64, 18, 6); ctx.fillStyle = '#5a4128'; ctx.fillRect(x - 7, t.y, 14, 5); }
    const fl = Math.sin(G.t * 13 + t.x) * 2 + Math.sin(G.t * 7.3 + t.x * 0.3) * 1.5;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const gs = (lava ? 170 : 130) + fl * 6;
    ctx.globalAlpha = 0.55; ctx.drawImage(GLOW, x - gs / 2, t.y - 6 - gs / 2, gs, gs);
    ctx.restore();
    const big = lava ? 1.5 : 1;
    ctx.fillStyle = '#ff9c2a'; ctx.beginPath(); ctx.ellipse(x, t.y - 6 * big, 6 * big, (11 + fl) * big, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe28a'; ctx.beginPath(); ctx.ellipse(x, t.y - 3 * big, 3 * big, (6 + fl * 0.5) * big, 0, 0, Math.PI * 2); ctx.fill();
  }
}
function drawShadows() {
  for (const s of G.lv.shadows) {
    const x0 = s.x0 - G.cam, x1 = s.x1 - G.cam;
    if (x1 < 0 || x0 > VW) continue;
    const gr = ctx.createLinearGradient(x0, 0, x1, 0);
    gr.addColorStop(0, 'rgba(0,0,8,0)'); gr.addColorStop(0.25, 'rgba(0,0,8,0.45)'); gr.addColorStop(0.75, 'rgba(0,0,8,0.45)'); gr.addColorStop(1, 'rgba(0,0,8,0)');
    ctx.fillStyle = gr; ctx.fillRect(x0, 0, x1 - x0, VH);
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
    if (c.active) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.4; ctx.drawImage(GLOW_RED, x - 40, c.y - 150, 120, 120); ctx.restore(); }
  }
}
function drawGate() {
  const g = G.lv.gate, x = g.x - G.cam, y = g.y;
  if (x < -200 || x > VW + 200) return;
  const w = T * 2, h = T * 3.2;
  ctx.fillStyle = '#2a2236'; ctx.fillRect(x - 22, y - h - 30, w + 44, h + 30);
  const arch = () => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h + 40); ctx.arc(x + w / 2, y - h + 40, w / 2, Math.PI, 0); ctx.lineTo(x + w, y); ctx.closePath(); };
  ctx.fillStyle = '#05030a'; arch(); ctx.fill();
  if (g.open) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6 * g.openT; ctx.drawImage(GLOW_BLUE, x - 40, y - h - 20, w + 80, h + 40); ctx.restore(); }
  ctx.save(); arch(); ctx.clip();
  const lift = g.openT * h;
  ctx.fillStyle = '#4b4652';
  for (let i = 0; i <= 6; i++) ctx.fillRect(x + 4 + i * (w - 8) / 6 - 2, y - h - lift, 5, h);
  for (let j = 1; j < 5; j++) ctx.fillRect(x, y - lift - j * h / 5, w, 4);
  ctx.restore();
  ctx.strokeStyle = '#5a4f6a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x - 3, y - h + 40); ctx.arc(x + w / 2, y - h + 40, w / 2 + 3, Math.PI, 0); ctx.lineTo(x + w + 3, y); ctx.stroke();
  for (const bx of [x - 18, x + w + 4]) { ctx.fillStyle = '#b3122a'; ctx.beginPath(); ctx.moveTo(bx, y - h); ctx.lineTo(bx + 14, y - h); ctx.lineTo(bx + 14, y - h + 70); ctx.lineTo(bx + 7, y - h + 62); ctx.lineTo(bx, y - h + 70); ctx.closePath(); ctx.fill(); }
}
const PICK_IMG = { w_smg: 'i_smg', w_rifle: 'i_rifle', w_magnum: 'i_pistol2', ammo: 'i_spark' };
function drawPickups() {
  for (const it of G.lv.pickups) {
    if (it.taken) continue;
    const x = it.x - G.cam; if (x < -60 || x > VW + 60) continue;
    const y = it.y + Math.sin(it.bob * 3) * 4;
    if (it.type === 'ammo') { // ammo crate
      ctx.save(); ctx.translate(x, y);
      ctx.fillStyle = '#3d4a2a'; roundRect(-16, -11, 32, 22, 3); ctx.fill(); ctx.strokeStyle = '#1c2412'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#d8b04a'; ctx.fillRect(-12, -3, 24, 6);
      ctx.fillStyle = '#c0a040'; for (let i = 0; i < 4; i++) ctx.fillRect(-11 + i * 6, -10, 4, 6);
      ctx.restore(); continue;
    }
    const im = IMG[PICK_IMG[it.type] || 'i_' + it.type]; if (!imgReady(im)) continue;
    const s = { coin: 0.45, crystal: 0.5, potion_red: 0.55, potion_blue: 0.55, medkit: 0.55, key: 0.5, grenade: 0.5, w_smg: 0.2, w_rifle: 0.14, w_magnum: 0.36 }[it.type] || 0.5;
    let w = im.width * s; const h = im.height * s;
    if (it.type === 'coin') w *= Math.abs(Math.cos(it.bob * 3));
    if (it.type.startsWith('w_') || it.type === 'crystal' || it.type === 'potion_blue') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + Math.sin(it.bob * 4) * 0.15;
      ctx.drawImage(it.type.startsWith('w_') ? GLOW : GLOW_BLUE, x - 42, y - 42, 84, 84); ctx.restore();
    }
    ctx.drawImage(im, x - w / 2, y - h / 2, w, h);
  }
}

// ================================================================ enemies
function drawVision(e) {
  if (e.dead || !['gunner', 'sniper', 'shield'].includes(e.d.ai) || e.kind === 'shadow') return;
  const eye = enemyEye(e), x = eye.x - G.cam;
  const range = (e.d.vision || (e.alert ? 520 : 380)) * 0.85;
  const col = e.alert ? '255,40,40' : e.seeT > 0 ? '255,170,40' : '255,230,120';
  const gr = ctx.createLinearGradient(x, 0, x + e.dir * range, 0);
  gr.addColorStop(0, `rgba(${col},0.22)`); gr.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = gr;
  ctx.beginPath(); ctx.moveTo(x, eye.y);
  ctx.lineTo(x + e.dir * range, eye.y - range * 0.26); ctx.lineTo(x + e.dir * range, eye.y + range * 0.32); ctx.closePath(); ctx.fill();
}
function drawEnemy(e) {
  const x = e.x - G.cam, y = e.y;
  if (x < -300 || x > VW + 300) return;
  if (e.dead && e.deadT > 5) return;
  const d = e.d;
  if (d.ai === 'crawler' || d.ai === 'flyer' || d.ai === 'spitter' || d.procedural) { drawParasite(e, x, y); return; }
  const im = IMG['e_' + d.spr]; if (!imgReady(im)) return;
  ctx.save();
  if (e.dead) ctx.globalAlpha = clamp((5 - e.deadT) / 1.5, 0, 1);
  ctx.translate(x, y);
  let rot = 0, bob = 0, sq = 1;
  if (e.dead) rot = (e.fallDir || 1) * Math.min(1, e.deadT / 0.35) * Math.PI / 2 * 0.95;
  else if (d.ai === 'ghost') bob = Math.sin(e.t * 3) * 6;
  else if (Math.abs(e.vx) > 5 && e.onGround) { bob = -Math.abs(Math.sin(e.walk * 4.5)) * 4; rot = Math.sin(e.walk * 4.5) * 0.05; }
  else { sq = 1 + Math.sin(e.t * 2.2) * 0.012; }
  if (!e.dead && e.atkT > 0) rot += -e.dir * 0.06;
  if (e.boss && e.attack === 'leap' && !e.onGround) rot = e.dir * 0.25;
  ctx.rotate(rot);
  const flip = e.dir * e.face;
  ctx.scale(flip, 1);
  const w = e.dw, h = e.dh * sq;
  ctx.drawImage(im, -w / 2, -h + bob, w, h);
  if (e.flash > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.65; ctx.drawImage(im, -w / 2, -h + bob, w, h); }
  if (d.ai === 'shield' && !e.dead) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.15 + Math.sin(e.t * 5) * 0.08; ctx.drawImage(GLOW_BLUE, w * 0.05, -h * 0.8, w * 0.7, h * 0.6); }
  if (e.slowT > 0) { ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = 'rgba(120,200,255,0.3)'; ctx.fillRect(-w / 2, -h, w, h); }
  ctx.restore();
  if (e.dead) return;
  // sniper laser
  if (d.ai === 'sniper' && e.aimT > 0 && e.laserA !== undefined) {
    const tip = gunTip(e);
    ctx.save(); ctx.strokeStyle = d.laserCol || '#ff2030'; ctx.globalAlpha = 0.4 + Math.sin(G.t * 40) * 0.2 * (e.aimT > 0.8 ? 1 : 0);
    ctx.lineWidth = e.aimT > 0.8 ? 2 : 1;
    ctx.beginPath(); ctx.moveTo(tip.x - G.cam, tip.y); ctx.lineTo(tip.x - G.cam + Math.cos(e.laserA) * 900, tip.y + Math.sin(e.laserA) * 900); ctx.stroke(); ctx.restore();
  }
  // alert icon
  if (e.iconT > 0 && e.icon) text(e.icon, x, y - e.dh - 16 - Math.sin(e.iconT * 10) * 2, 26, e.icon === '!' ? '#ff3040' : '#ffd040', 'center', { stroke: '#000', strokeW: 4, font: fontEN(26) });
  // elite health bar
  if (d.elite && e.alert) { const bw = 70; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x - bw / 2, y - e.dh - 12, bw, 6); ctx.fillStyle = '#ff3048'; ctx.fillRect(x - bw / 2, y - e.dh - 12, bw * e.hp / e.maxHp, 6); }
}

function drawParasite(e, x, y) {
  ctx.save();
  if (e.dead) { ctx.globalAlpha = clamp(1 - e.deadT * 2, 0, 1); if (ctx.globalAlpha <= 0) { ctx.restore(); return; } }
  if (e.flash > 0) ctx.filter = 'brightness(2.2)';
  const k = e.kind;
  if (k === 'crawler') {
    const t = e.t * 10, d = e.dir;
    ctx.translate(x, y);
    ctx.strokeStyle = '#2a0f22'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const lx = (-18 + i * 12) * d, ph = Math.sin(t + i * 1.6) * 6; ctx.beginPath(); ctx.moveTo(lx, -14); ctx.lineTo(lx + 8 * d + ph, -22); ctx.lineTo(lx + 12 * d + ph, 0); ctx.stroke(); }
    const pul = Math.sin(e.t * 6) * 2;
    const gr = ctx.createRadialGradient(-4 * d, -26, 4, 0, -18, 34);
    gr.addColorStop(0, '#c04a8a'); gr.addColorStop(0.6, '#6b1f52'); gr.addColorStop(1, '#2a0a20');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(0, -20, 28 + pul, 17 - pul * 0.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e07ab5'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc((-14 + i * 8) * d, -30 + (i % 2) * 4, 3, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.ellipse(18 * d, -22, 7, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#200'; ctx.beginPath(); ctx.ellipse(20 * d, -22, 2, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e8d6c0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(26 * d, -16); ctx.lineTo(34 * d, -10 + Math.sin(t) * 2); ctx.stroke();
  } else if (k === 'spitter') {
    ctx.translate(x, y);
    const open = e.spitT > 0 ? 1 : 0.2 + Math.sin(e.t * 2) * 0.1;
    ctx.fillStyle = '#2c4a1e'; ctx.fillRect(-5, -36, 10, 36);
    const gr = ctx.createRadialGradient(0, -56, 4, 0, -50, 30);
    gr.addColorStop(0, '#9be04a'); gr.addColorStop(0.6, '#4d7a22'); gr.addColorStop(1, '#1e300c');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(0, -52, 24, 26 + Math.sin(e.t * 3) * 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#300810'; ctx.beginPath(); ctx.ellipse(14 * e.dir, -54, 9, 4 + open * 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff3040'; ctx.beginPath(); ctx.arc(-6 * e.dir, -64, 4, 0, Math.PI * 2); ctx.fill();
  } else if (k === 'flyer') {
    ctx.translate(x, y - 17);
    const fl = Math.sin(e.t * 18);
    ctx.fillStyle = '#3a1030';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s * 30, -26 * fl - 10, s * 44, -6 * fl); ctx.quadraticCurveTo(s * 28, 4, 0, 6); ctx.fill(); }
    const gr = ctx.createRadialGradient(0, -2, 2, 0, 0, 16); gr.addColorStop(0, '#d9558f'); gr.addColorStop(1, '#4a1038');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(0, 0, 15, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.arc(5 * e.dir, -2, 4, 0, Math.PI * 2); ctx.fill();
  } else if (e.d.procedural) drawHost(e, x, y);
  ctx.restore();
}
function drawHost(e, x, y) {
  const t = e.t, ph2 = e.phase === 2;
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.45;
    ctx.strokeStyle = i % 2 ? '#4a0c26' : '#6a1434'; ctx.lineWidth = 16 - i;
    ctx.beginPath(); let px = 0, py = -110; ctx.moveTo(px, py);
    for (let k = 1; k <= 6; k++) { px += Math.cos(a + Math.sin(t * 1.5 + i + k * 0.6) * 0.5) * 26; py += Math.sin(a + Math.sin(t * 1.5 + i + k * 0.6) * 0.5) * 26; ctx.lineTo(px, py); }
    ctx.stroke();
  }
  const pul = Math.sin(t * (ph2 ? 5 : 3)) * 5;
  const gr = ctx.createRadialGradient(-20, -130, 10, 0, -100, 140);
  gr.addColorStop(0, ph2 ? '#ff4a6a' : '#d0406a'); gr.addColorStop(0.5, '#7a1640'); gr.addColorStop(1, '#25061a');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(0, -100, 95 + pul, 105 - pul * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  for (const [ex, ey, er] of [[-35, -140, 16], [20, -160, 11], [40, -110, 9], [-10, -95, 13], [-55, -90, 8]]) {
    ctx.fillStyle = '#fff2b0'; ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
    const lx = clamp((G.player.x - e.x) / 300, -1, 1) * er * 0.4;
    ctx.fillStyle = ph2 ? '#ff1020' : '#b01020'; ctx.beginPath(); ctx.arc(ex + lx, ey + 2, er * 0.55, 0, Math.PI * 2); ctx.fill();
  }
  const open = e.attack === 'spores' || e.attack === 'spawn' ? 1 : 0.3;
  ctx.fillStyle = '#1a0008'; ctx.beginPath(); ctx.ellipse(-40, -50, 34, 10 + open * 18, -0.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#efe0c8';
  for (let i = 0; i < 7; i++) { const tx = -68 + i * 9; ctx.beginPath(); ctx.moveTo(tx, -50 - (8 + open * 16)); ctx.lineTo(tx + 4, -50 - open * 4); ctx.lineTo(tx + 8, -50 - (8 + open * 16)); ctx.fill(); }
}
function drawBossFx(e) {
  if (e.attack === 'tentacle') {
    const sx = e.slamX - G.cam, y = e.y, t = e.attackT;
    if (!e.done) { ctx.fillStyle = `rgba(255,30,50,${0.25 + Math.sin(G.t * 30) * 0.15})`; ctx.beginPath(); ctx.ellipse(sx, y - 3, 40, 8, 0, 0, Math.PI * 2); ctx.fill(); }
    else if (t < 1.55) {
      const k = clamp((t - 0.85) / 0.12, 0, 1) * (1 - clamp((t - 1.3) / 0.2, 0, 1)), hgt = 230 * k;
      const gr = ctx.createLinearGradient(sx - 26, 0, sx + 26, 0);
      const c = e.kind === 'kraken' ? ['#2a1840', '#8a5ab0'] : ['#3a0820', '#a3245a'];
      gr.addColorStop(0, c[0]); gr.addColorStop(0.5, c[1]); gr.addColorStop(1, c[0]);
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(sx - 26, y); ctx.quadraticCurveTo(sx - 18, y - hgt * 0.6, sx, y - hgt); ctx.quadraticCurveTo(sx + 18, y - hgt * 0.6, sx + 26, y); ctx.closePath(); ctx.fill();
    }
  }
}

// ================================================================ player
function playerFrame(p) {
  if (p.dead) return ['die', Math.min(6, Math.floor(p.deadT * 7))];
  if (p.state === 'mantle') return ['mantle', Math.min(11, Math.floor(p.stateT / 0.55 * 12))];
  if (p.state === 'roll') return ['roll', Math.min(10, Math.floor(p.stateT / 0.5 * 11))];
  if (p.state === 'ladder') return ['ladder', Math.floor(p.climbT * 13) % 15];
  if (p.crouch) return ['crouch', Math.floor(p.animT * 6) % 6];
  if (!p.onGround) {
    if (p.vy < -500) return ['jump', 1 + (Math.floor(p.animT * 10) % 2)];
    if (p.vy < -120) return ['jump', 3 + (Math.floor(p.animT * 10) % 2)];
    if (p.vy < 250) return ['jump', 5];
    return ['jump', 6];
  }
  if (p.landT > 0 && Math.abs(p.vx) < 60) return ['jump', 0];
  const sp = Math.abs(p.vx);
  if (sp > 175) return ['run', Math.floor(p.animT * 22 * clamp(sp / 285, 0.6, 1.1)) % 16];
  if (sp > 30) return ['walk', Math.floor(p.animT * 20 * clamp(sp / 140, 0.6, 1.3)) % 21];
  return ['idle', [0, 1, 2, 3, 2, 1][Math.floor(p.animT * 4) % 6]];
}
const holdsGun = p => !p.dead && p.state === 'normal' && p.hurtT <= 0 && p.meleeT <= 0;
const aiming = p => holdsGun(p) && (p.gunT > 0 || input.shootHeld() || p.crouch);
function drawLaser(p) {
  if (!settings.laser || !holdsGun(p) || !(aiming(p) || !p.onGround)) return;
  const m = muzzle(p), ca = Math.cos(p.aimA), sa = Math.sin(p.aimA);
  let L2 = 0; const lv = G.lv;
  outer: for (; L2 < 720; L2 += 8) {
    const x = m.x + ca * L2, y = m.y + sa * L2;
    if (solidAt(lv, x, y)) break;
    for (const e of lv.enemies) { if (e.dead || !e.active) continue; const b = box(e); if (x > b.l && x < b.r && y > b.t && y < b.b) break outer; }
  }
  const x1 = m.x + ca * L2 - G.cam, y1 = m.y + sa * L2;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const gr = ctx.createLinearGradient(m.x - G.cam, m.y, x1, y1); gr.addColorStop(0, 'rgba(255,30,40,0.55)'); gr.addColorStop(1, 'rgba(255,30,40,0.12)');
  ctx.strokeStyle = gr; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(m.x - G.cam, m.y); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.fillStyle = 'rgba(255,60,60,0.9)'; ctx.beginPath(); ctx.arc(x1, y1, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
const PK = 0.5; // hero sprites are stored at 2x
function heroFrame(anim, f, clipY0, clipY1) {
  const s = SPR[anim], im = costumeImg(settings.costume, anim);
  if (!imgReady(im)) return false;
  f = Math.max(0, Math.min(s.n - 1, f));
  if (clipY0 === undefined) { ctx.drawImage(im, f * s.fw, 0, s.fw, s.fh, -s.ax * PK, -(s.fh - 2) * PK, s.fw * PK, s.fh * PK); return true; }
  // vertical slice (in game units above the feet): clipY0 > clipY1 (e.g. 200..55)
  const sy0 = (s.fh - 2) - clipY0 / PK, sy1 = (s.fh - 2) - clipY1 / PK;
  const a = Math.max(0, sy0), b = Math.min(s.fh, sy1);
  if (b <= a) return true;
  ctx.drawImage(im, f * s.fw, a, s.fw, b - a, -s.ax * PK, -(s.fh - 2 - a) * PK, s.fw * PK, (b - a) * PK);
  return true;
}
function drawGunOverlay(p) {
  if (p.weapon === 'pistol') return; // she already holds a pistol in these poses
  const W = WEAPONS[p.weapon], gi = IMG[W.img];
  if (!imgReady(gi)) return;
  const m = muzzle(p), t = aimTilt(p);
  const gw = gi.width * W.size, gh = gi.height * W.size;
  ctx.save();
  ctx.translate(m.x - G.cam, m.y);
  ctx.scale(p.dir, 1); ctx.rotate(t);
  ctx.drawImage(gi, -gw + 4 - p.recoil * 4, -gh * 0.42, gw, gh);
  ctx.restore();
}
function drawPlayer() {
  const p = G.player;
  if (p.inv > 0 && !p.dead && Math.floor(G.t * 20) % 2 === 0) return;
  let [anim, f] = playerFrame(p);
  const x = Math.round(p.x - G.cam), y = Math.round(p.y) + 1;
  ctx.save();
  if (p.inShadow) ctx.globalAlpha = p.crouch ? 0.55 : 0.8;
  ctx.translate(x, y);
  if (p.onGround && p.state !== 'ladder') { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, 0, 22, 5, 0, 0, Math.PI * 2); ctx.fill(); }
  if (!p.inShadow && !p.dead) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.22; ctx.drawImage(GLOW_BLUE, -48, -118, 96, 120); ctx.restore(); }
  ctx.save();
  if (p.dir < 0) ctx.scale(-1, 1);
  if (p.hurtT > 0) ctx.rotate(-0.12);
  if (!p.inShadow) ctx.filter = 'drop-shadow(0 0 1.5px rgba(190,200,255,0.85))';
  const aimNow = aiming(p) && !p.crouch;
  const tilt = aimTilt(p);
  if (aimNow && p.onGround) {
    // legs from the locomotion frame, upper body from the aiming pose
    const WAIST = 52;
    if (anim === 'idle') { anim = 'aim'; f = Math.floor(G.t * 5) % 4; }
    if (anim !== 'aim') heroFrame(anim, f, WAIST + 2, -4); else heroFrame('aim', f, WAIST + 2, -4);
    ctx.save(); ctx.translate(6, -WAIST - 18); ctx.rotate(tilt * 0.85); ctx.translate(-6, WAIST + 18);
    heroFrame('aim', Math.floor(G.t * 5) % 4, 130, WAIST - 2);
    ctx.restore();
  } else if (aimNow && !p.onGround) {
    ctx.save(); ctx.translate(8, -74); ctx.rotate(tilt * 0.7); ctx.translate(-8, 74);
    heroFrame(anim, f); ctx.restore();
  } else if (p.crouch && Math.abs(tilt) > 0.05) {
    ctx.save(); ctx.translate(10, -40); ctx.rotate(tilt * 0.8); ctx.translate(-10, 40);
    heroFrame(anim, f, 120, 28); ctx.restore();
    heroFrame(anim, f, 30, -4);
  } else heroFrame(anim, f);
  if (p.hurtT > 0) { ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = 'rgba(255,40,40,0.35)'; ctx.fillRect(-60, -120, 120, 125); }
  if (p.slowT > 0) { ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = 'rgba(120,200,255,0.35)'; ctx.fillRect(-60, -120, 120, 125); }
  ctx.restore();
  if (p.meleeT > 0) {
    const kn = IMG.i_knife, prog = 1 - p.meleeT / 0.28;
    ctx.translate(p.dir * 10, p.crouch ? -40 : -64);
    ctx.scale(p.dir, 1);
    ctx.rotate(-1.2 + prog * 2.2);
    if (imgReady(kn)) ctx.drawImage(kn, 8, -7, kn.width * 0.24, kn.height * 0.24);
    ctx.rotate(1.2 - prog * 2.2);
    const sl = IMG.i_slash;
    if (prog > 0.25 && prog < 0.85 && imgReady(sl)) { ctx.globalAlpha = 1 - Math.abs(prog - 0.55) * 2.5; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(sl, 14, -30, 70, 52); }
  }
  ctx.restore();
  if ((aiming(p) || (!p.onGround && holdsGun(p))) && p.state === 'normal') drawGunOverlay(p);
}

// ================================================================ projectiles & fx
function drawProjectiles() {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const b of G.bullets) {
    const x = b.x - G.cam, len = b.w === 'magnum' ? 34 : 22, sp = Math.hypot(b.vx, b.vy);
    ctx.strokeStyle = b.w === 'magnum' ? '#fff3c0' : '#ffd77a'; ctx.lineWidth = b.w === 'magnum' ? 4 : 2.5;
    ctx.beginPath(); ctx.moveTo(x, b.y); ctx.lineTo(x - b.vx / sp * len, b.y - b.vy / sp * len); ctx.stroke();
    ctx.globalAlpha = 0.35; ctx.drawImage(GLOW, x - 12, b.y - 12, 24, 24); ctx.globalAlpha = 1;
  }
  for (const s of G.eshots) {
    const x = s.x - G.cam;
    if (s.type === 'bullet' || s.type === 'ice') {
      const sp = Math.hypot(s.vx, s.vy), len = s.big ? 40 : 18;
      ctx.strokeStyle = s.col || '#ffd27a'; ctx.lineWidth = s.big ? 3.5 : 2.5;
      ctx.beginPath(); ctx.moveTo(x, s.y); ctx.lineTo(x - s.vx / sp * len, s.y - s.vy / sp * len); ctx.stroke();
    } else if (s.type === 'flame') {
      const k = s.t / 0.6; ctx.globalAlpha = clamp(1 - k, 0, 1);
      const r = (s.big ? 16 : 9) + k * (s.big ? 34 : 20);
      ctx.drawImage(GLOW, x - r, s.y - r, r * 2, r * 2);
    } else if (s.type === 'orb') {
      ctx.drawImage(s.col === 'fire' ? GLOW : GLOW_PURPLE, x - 22, s.y - 22, 44, 44);
      ctx.fillStyle = s.col === 'fire' ? '#ffe0a0' : '#f0d0ff'; ctx.beginPath(); ctx.arc(x, s.y, 5, 0, Math.PI * 2); ctx.fill();
    } else if (s.type === 'fireball') { ctx.drawImage(GLOW, x - 26, s.y - 26, 52, 52); ctx.fillStyle = '#fff0b0'; ctx.beginPath(); ctx.arc(x, s.y, 7, 0, Math.PI * 2); ctx.fill(); }
    else if (s.type === 'shock') { ctx.globalAlpha = 0.85; ctx.drawImage(G.lv.cfg.theme === 'isles' ? GLOW_BLUE : GLOW, x - 30, s.y - 46, 60, 60); }
    else if (s.type === 'rocket') { ctx.drawImage(GLOW, x - 16, s.y - 16, 32, 32); }
    ctx.globalAlpha = 1;
  }
  ctx.globalCompositeOperation = 'source-over';
  for (const s of G.eshots) {
    const x = s.x - G.cam;
    if (s.type === 'acid' || s.type === 'ink' || s.type === 'spore') {
      ctx.fillStyle = s.type === 'acid' ? '#8bd13a' : s.type === 'ink' ? '#4a2a7a' : '#c43a6a';
      ctx.beginPath(); ctx.arc(x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(x - 3, s.y - 3, s.r * 0.35, 0, Math.PI * 2); ctx.fill();
    } else if (s.type === 'rock') {
      ctx.save(); ctx.translate(x, s.y); ctx.rotate(s.t * 6); ctx.fillStyle = '#6a6460'; ctx.beginPath();
      for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = s.r * (0.8 + hash2(i, 3) * 0.4); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#3a3634'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    } else if (s.type === 'rocket') {
      ctx.save(); ctx.translate(x, s.y); ctx.rotate(Math.atan2(s.vy, s.vx)); ctx.fillStyle = '#556040'; ctx.fillRect(-12, -4, 22, 8); ctx.fillStyle = '#c03020'; ctx.beginPath(); ctx.moveTo(10, -4); ctx.lineTo(17, 0); ctx.lineTo(10, 4); ctx.fill(); ctx.restore();
    } else if (s.type === 'axe') {
      ctx.save(); ctx.translate(x, s.y); ctx.rotate(s.t * 14); ctx.fillStyle = '#5a3a20'; ctx.fillRect(-2, -14, 4, 28); ctx.fillStyle = '#c8c8d0'; ctx.beginPath(); ctx.moveTo(2, -14); ctx.quadraticCurveTo(16, -8, 2, 2); ctx.fill(); ctx.restore();
    }
  }
  for (const g of G.grenades) {
    const im = IMG.i_grenade, x = g.x - G.cam;
    ctx.save(); ctx.translate(x, g.y - 8); ctx.rotate(g.t * 10 * sign(g.vx || 1));
    if (imgReady(im)) ctx.drawImage(im, -im.width * 0.15, -im.height * 0.15, im.width * 0.3, im.height * 0.3); ctx.restore();
    if (g.t > 0.7 && Math.floor(g.t * 16) % 2) { ctx.fillStyle = '#ff3030'; ctx.beginPath(); ctx.arc(x, g.y - 14, 3, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}
function drawFx() {
  for (const q of G.particles) {
    const x = q.x - G.cam, k = q.t / q.life;
    if (q.type === 'blood' || q.type === 'spark') { ctx.globalAlpha = clamp(k * 1.6, 0, 1); ctx.fillStyle = q.c; ctx.fillRect(x - q.s / 2, q.y - q.s / 2, q.s, q.s); }
    else if (q.type === 'shell') { ctx.globalAlpha = clamp(k * 3, 0, 1); ctx.save(); ctx.translate(x, q.y); ctx.rotate(q.rot); ctx.fillStyle = '#e0b040'; ctx.fillRect(-2.5, -1.2, 5, 2.4); ctx.restore(); }
    else if (q.type === 'smoke') { ctx.globalAlpha = k * 0.35; ctx.fillStyle = '#555060'; ctx.beginPath(); ctx.arc(x, q.y, q.s * (1.6 - k * 0.6), 0, Math.PI * 2); ctx.fill(); }
    else if (q.type === 'dust') { const im = IMG.i_dust; if (!imgReady(im)) continue; ctx.globalAlpha = k * 0.8; const s = q.s * (1.4 - k * 0.6); ctx.drawImage(im, x - im.width * s / 2, q.y - im.height * s / 2, im.width * s, im.height * s); }
    else if (q.type === 'boom') {
      const im = IMG.i_cloud, s = q.s * (1.6 - k); ctx.globalAlpha = k;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(GLOW, x - 120 * s, q.y - 120 * s, 240 * s, 240 * s); ctx.restore();
      if (imgReady(im)) ctx.drawImage(im, x - im.width * s / 2, q.y - im.height * s / 2, im.width * s, im.height * s);
    } else if (q.type === 'flash') {
      ctx.globalAlpha = 1; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, q.y); ctx.rotate(q.a);
      const s = q.s || 1;
      ctx.fillStyle = '#fff2b0'; ctx.beginPath(); ctx.moveTo(0, -5 * s); ctx.lineTo(26 * s, 0); ctx.lineTo(0, 5 * s); ctx.closePath(); ctx.fill();
      ctx.drawImage(GLOW, -26 * s, -26 * s, 52 * s, 52 * s); ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
  for (const f of G.floaters) text(f.txt, f.x - G.cam, f.y, f.size || 18, f.c, 'center', { stroke: '#000', strokeW: 4, alpha: clamp(f.t * 2, 0, 1) });
}

// ================================================================ HUD & controls
function drawHUD() {
  const p = G.player, lv = G.lv;
  ctx.save();
  ctx.fillStyle = 'rgba(10,5,15,0.62)'; roundRect(12, 10, 300, 62, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(200,30,50,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  if (imgReady(IMG.i_potion_red)) ctx.drawImage(IMG.i_potion_red, 20, 16, 26, 40);
  ctx.fillStyle = '#2a0c14'; roundRect(54, 20, 248, 15, 6); ctx.fill();
  const hpk = settings.infHealth ? 1 : clamp(p.hp / p.maxHp, 0, 1);
  const gr = ctx.createLinearGradient(54, 0, 302, 0); gr.addColorStop(0, settings.infHealth ? '#ffd34d' : '#ff2e4c'); gr.addColorStop(1, settings.infHealth ? '#fff2a0' : '#ff7a5a');
  ctx.fillStyle = gr; roundRect(54, 20, 248 * hpk, 15, 6); ctx.fill();
  if (settings.infHealth) text('∞', 178, 28, 14, '#4a2a00', 'center', { font: fontEN(14) });
  text('x' + (settings.infHealth ? '∞' : G.lives), 56, 55, 16, '#fff', 'left', { font: fontEN(16) });
  const W = WEAPONS[p.weapon], wi = IMG[W.img];
  if (imgReady(wi)) { const h = 18, w = Math.min(60, wi.width / wi.height * h); ctx.drawImage(wi, 96, 46, w, h); }
  const am = p.weapon === 'pistol' || settings.infAmmo ? '∞' : String(p.ammo[p.weapon]);
  text(am, 162, 55, 16, '#ffd34d', 'left', { font: fontEN(16) });
  if (imgReady(IMG.i_grenade)) ctx.drawImage(IMG.i_grenade, 222, 43, 15, 22);
  text(settings.infAmmo ? '∞' : String(p.grenades), 242, 55, 16, '#fff', 'left', { font: fontEN(16) });
  // stealth eye
  const seen = lv.enemies.some(e => !e.dead && e.alert && e.active && !e.boss);
  const hidden = p.inShadow && p.crouch;
  const ex = 285, ey = 54;
  ctx.strokeStyle = seen ? '#ff3040' : hidden ? '#5a8aff' : '#c8c0d0'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(ex, ey, 11, 6, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.arc(ex, ey, hidden ? 1.5 : 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  text(String(G.score).padStart(7, '0'), VW / 2, 28, 26, '#ffe2a8', 'center', { stroke: '#000', strokeW: 5, font: fontEN(26) });
  text(L('names')[lv.n - 1], VW / 2, 54, 14, '#c9b8d8', 'center', { stroke: '#000', strokeW: 3 });
  // boss bar
  const b = lv.boss;
  if (b && lv.arena.entered && !b.dead) {
    const w = Math.min(520, VW * 0.5), x = VW / 2 - w / 2, y = VH - 34;
    text(bossName(b.kind), VW / 2, y - 15, 16, '#ff9aa8', 'center', { stroke: '#000', strokeW: 4 });
    ctx.fillStyle = 'rgba(0,0,0,0.65)'; roundRect(x - 3, y - 3, w + 6, 18, 6); ctx.fill();
    G.bossBar = lerp(G.bossBar || 1, Math.max(0, b.hp) / b.maxHp, 0.1);
    ctx.fillStyle = '#b3122a'; roundRect(x, y, w * G.bossBar, 12, 5); ctx.fill();
  }
  if (G.msgT > 0 && G.msg) text(G.msg, VW / 2, 104, 24, '#fff', 'center', { stroke: '#000', strokeW: 5, glow: '#ff2040', blur: 10, alpha: clamp(G.msgT * 2, 0, 1) });
  const lay = touchLayout();
  ctx.fillStyle = 'rgba(10,5,15,0.55)'; ctx.beginPath(); ctx.arc(lay.pause.x, lay.pause.y, lay.pause.r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(220,40,60,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.fillRect(lay.pause.x - 8, lay.pause.y - 10, 5, 20); ctx.fillRect(lay.pause.x + 3, lay.pause.y - 10, 5, 20);
  if (usingTouch) drawTouchControls(lay);
}
function drawTouchControls(lay) {
  // joystick
  const jx = touch.joyId !== null ? touch.jbx : lay.joy.x, jy = touch.joyId !== null ? touch.jby : lay.joy.y, R = lay.joy.r;
  ctx.save();
  ctx.globalAlpha = touch.joyId !== null ? 0.75 : 0.4;
  ctx.fillStyle = 'rgba(10,5,20,0.45)'; ctx.beginPath(); ctx.arc(jx, jy, R, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2.5; ctx.stroke();
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.moveTo(jx + Math.cos(a) * R * 0.86, jy + Math.sin(a) * R * 0.86); ctx.lineTo(jx + Math.cos(a + 0.15) * R * 0.68, jy + Math.sin(a + 0.15) * R * 0.68); ctx.lineTo(jx + Math.cos(a - 0.15) * R * 0.68, jy + Math.sin(a - 0.15) * R * 0.68); ctx.fill(); }
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = 'rgba(200,30,50,0.75)'; ctx.beginPath(); ctx.arc(jx + touch.jx * R * 0.6, jy + touch.jy * R * 0.6, R * 0.42, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ff6a7a'; ctx.stroke();
  ctx.restore();
  const btn = (b, on, draw) => {
    ctx.save(); ctx.globalAlpha = on ? 0.9 : 0.5;
    ctx.fillStyle = on ? 'rgba(180,20,40,0.6)' : 'rgba(10,5,20,0.5)'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = on ? '#ff5468' : 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.globalAlpha = on ? 1 : 0.85; draw(b); ctx.restore();
  };
  const p = G.player;
  const icon = (img, b, sc) => { const im = IMG[img]; if (!imgReady(im)) return; const w = b.r * sc, h = w * im.height / im.width; ctx.drawImage(im, b.x - w / 2, b.y - h / 2, w, h); };
  btn(lay.jump, touch.jump, b => { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(b.x, b.y - b.r * 0.42); ctx.lineTo(b.x + b.r * 0.38, b.y + b.r * 0.22); ctx.lineTo(b.x - b.r * 0.38, b.y + b.r * 0.22); ctx.closePath(); ctx.fill(); });
  btn(lay.shoot, touch.shoot, b => icon(WEAPONS[p.weapon].img, b, 1.35));
  btn(lay.roll, touch.roll, b => { ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.42, 0.3, Math.PI * 1.7); ctx.stroke(); });
  btn(lay.grenade, touch.grenade, b => { icon('i_grenade', b, 0.75); text(settings.infAmmo ? '∞' : String(p.grenades), b.x + b.r * 0.62, b.y + b.r * 0.62, 13, '#fff', 'center', { font: fontEN(13), stroke: '#000', strokeW: 3 }); });
  btn(lay.knife, touch.knife, b => icon('i_knife', b, 1.4));
  btn(lay.swap, touch.swap, b => { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(b.x - 12, b.y - 5); ctx.lineTo(b.x + 12, b.y - 5); ctx.lineTo(b.x + 6, b.y - 11); ctx.moveTo(b.x + 12, b.y + 5); ctx.lineTo(b.x - 12, b.y + 5); ctx.lineTo(b.x - 6, b.y + 11); ctx.stroke(); });
}

function drawWorld() {
  ctx.save();
  if (G.shake > 0) ctx.translate(rnd(-G.shake, G.shake) * 0.6, rnd(-G.shake, G.shake) * 0.6);
  drawBackground();
  drawAmbient();
  drawPits();
  drawTorches();
  drawGate();
  drawTiles();
  drawCheckpoints();
  drawPickups();
  for (const e of G.lv.enemies) if (e.active && !e.dead) drawVision(e);
  for (const e of G.lv.enemies) if (e.dead) drawEnemy(e);
  for (const e of G.lv.enemies) if (!e.dead) { drawEnemy(e); if (e.boss) drawBossFx(e); }
  drawLaser(G.player);
  drawPlayer();
  drawProjectiles();
  drawShadows();
  drawFx();
  ctx.restore();
  if (!vigCache || vigCache.w !== Math.round(VW)) {
    const c = makeCanvas(Math.round(VW / 2), VH / 2), g = c.getContext('2d');
    const vg = g.createRadialGradient(c.width / 2, c.height / 2, c.height * 0.45, c.width / 2, c.height / 2, c.width * 0.75);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)');
    g.fillStyle = vg; g.fillRect(0, 0, c.width, c.height); vigCache = { w: Math.round(VW), c };
  }
  ctx.drawImage(vigCache.c, 0, 0, VW, VH);
  if (G.hurtFlash > 0) { ctx.fillStyle = `rgba(200,0,20,${G.hurtFlash * 0.5})`; ctx.fillRect(0, 0, VW, VH); }
  if (G.flash > 0) { ctx.fillStyle = `rgba(255,240,200,${G.flash * 0.6})`; ctx.fillRect(0, 0, VW, VH); }
  if (G.player.hp < 30 && !G.player.dead && !settings.infHealth) { ctx.fillStyle = `rgba(160,0,20,${0.12 + Math.sin(G.t * 6) * 0.08})`; ctx.fillRect(0, 0, VW, VH); }
}
