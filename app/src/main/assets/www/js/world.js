/* Parasite X II — world: tiles, level config and generation, collision */
'use strict';

const T = 54, ROWS = 10;

// ================================================================ tilesets
const THEMES = {
  ruins: { base: [58, 50, 72], deep: [34, 28, 44], cap: 'moss' },
  isles: { base: [62, 66, 70], deep: [30, 34, 40], cap: 'grass' },
  cave: { base: [70, 46, 44], deep: [30, 18, 20], cap: 'ember' },
  volcano: { base: [44, 40, 44], deep: [18, 14, 18], cap: 'lava' },
  keep: { base: [72, 34, 46], deep: [34, 12, 22], cap: 'flesh' }
};
const TILESETS = {};
function makeTiles(themeName) {
  if (TILESETS[themeName]) return TILESETS[themeName];
  const th = THEMES[themeName];
  const out = { top: [], mid: [], deep: [] };
  for (const kind of ['top', 'mid', 'deep']) {
    for (let v = 0; v < 4; v++) {
      const c = makeCanvas(T, T), g = c.getContext('2d');
      const r = mulberry(v * 97 + kind.length * 13 + themeName.length * 31);
      const base = kind === 'deep' ? th.deep : th.base;
      g.fillStyle = `rgb(${base})`; g.fillRect(0, 0, T, T);
      const rows = 3, bh = T / rows;
      for (let ry = 0; ry < rows; ry++) {
        const off = (ry % 2) * 13 + (r() * 6 | 0);
        for (let bx = -off; bx < T; bx += 26) {
          const sh = (r() * 26 - 13) | 0;
          g.fillStyle = `rgb(${base[0] + 14 + sh},${base[1] + 12 + sh},${base[2] + 16 + sh})`;
          g.fillRect(bx + 1, ry * bh + 1, 24, bh - 2);
          g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(bx + 1, ry * bh + 1, 24, 2);
          g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(bx + 1, ry * bh + bh - 3, 24, 2);
          for (let k = 0; k < 6; k++) { g.fillStyle = `rgba(0,0,0,${0.15 + r() * 0.2})`; g.fillRect(bx + 2 + r() * 20, ry * bh + 3 + r() * (bh - 6), 2, 2); }
        }
      }
      if (th.cap === 'lava' && r() < 0.8) { // glowing cracks
        g.strokeStyle = 'rgba(255,110,20,0.85)'; g.lineWidth = 1.5; g.beginPath();
        let x = r() * T, y = r() * T; g.moveTo(x, y);
        for (let k = 0; k < 4; k++) { x += r() * 20 - 10; y += r() * 20 - 10; g.lineTo(x, y); }
        g.stroke();
      }
      if (th.cap === 'flesh' && r() < 0.7) {
        g.strokeStyle = 'rgba(200,40,90,0.7)'; g.lineWidth = 2; g.beginPath();
        g.moveTo(r() * T, 0); g.quadraticCurveTo(r() * T, T / 2, r() * T, T); g.stroke();
      }
      if (kind === 'deep') { g.fillStyle = 'rgba(5,3,12,0.45)'; g.fillRect(0, 0, T, T); }
      if (kind === 'top') {
        if (th.cap === 'moss' || th.cap === 'grass') {
          const dark = th.cap === 'moss' ? '#2c5a26' : '#2f7a2a', mid = th.cap === 'moss' ? '#4f8f36' : '#5cbf3a', hi = th.cap === 'moss' ? '#7cc04c' : '#a6ff5c';
          g.fillStyle = dark; g.fillRect(0, 0, T, 9);
          g.fillStyle = mid; for (let x = 0; x < T; x += 3) g.fillRect(x, 0, 3, 4 + r() * 5);
          g.fillStyle = hi; for (let x = 0; x < T; x += 4) if (r() < 0.6) g.fillRect(x, 0, 2, 2 + r() * 2);
          g.fillStyle = dark; for (let k = 0; k < 4; k++) g.fillRect(r() * T | 0, 8, 3, 4 + r() * 14);
        } else if (th.cap === 'ember' || th.cap === 'lava') {
          g.fillStyle = th.cap === 'ember' ? '#8a5a40' : '#2a2226'; g.fillRect(0, 0, T, 6);
          g.fillStyle = th.cap === 'ember' ? '#d89060' : '#ff7a1a';
          for (let x = 0; x < T; x += 4) if (r() < 0.5) g.fillRect(x, 0, 3, 2);
        } else if (th.cap === 'flesh') {
          g.fillStyle = '#7a1a3a'; g.fillRect(0, 0, T, 8);
          g.fillStyle = '#c0306a'; for (let x = 0; x < T; x += 5) g.fillRect(x, 0, 4, 3 + r() * 6);
          g.fillStyle = '#5a0f28'; for (let k = 0; k < 3; k++) g.fillRect(r() * T | 0, 7, 4, 6 + r() * 14);
        }
      }
      out[kind].push(c);
    }
  }
  TILESETS[themeName] = out;
  return out;
}

// ================================================================ levels
const LEVELS = [
  { bg: 'bg_ruins', theme: 'ruins', cols: 165, music: 'l1', pit: 'mist', ambient: 'fog', overlay: null, boss: 'werewolf', mini: null,
    pool: { crawler: 3, flyer: 1, merc: 3, desert: 2, skeleton: 2, ninja: 1, ghillie: 1, orc: 1 } },
  { bg: 'bg_island', theme: 'isles', cols: 185, music: 'l2', pit: 'water', ambient: 'fireflies', overlay: null, boss: 'kraken', mini: 'general',
    pool: { crawler: 2, flyer: 2, arctic: 2, blue: 2, sniper: 1, toxic: 2, riot: 1, wraith: 2, pirate: 1, viking: 1 } },
  { bg: 'bg_cave', theme: 'cave', cols: 195, music: 'l3', pit: 'lava', ambient: 'embers', overlay: null, boss: 'golem', mini: 'king',
    pool: { skeleton: 3, demon: 2, flamer: 2, minigun: 1, ice: 2, shadow: 2, mage: 2, samurai: 1, crawler: 2 } },
  { bg: 'bg_volcano', theme: 'volcano', cols: 205, music: 'l4', pit: 'lava', ambient: 'embers', overlay: null, boss: 'dragon', mini: 'deathknight',
    pool: { demon: 2, minigun: 2, bazooka: 2, flamer: 1, riot: 2, officer: 1, cyber: 2, paladin: 1, drone: 2, flyer: 1, hood: 1 } },
  { bg: 'bg_ruins', theme: 'keep', cols: 215, music: 'l5', pit: 'lava', ambient: 'spores', overlay: 'rgba(150,0,30,0.32)', boss: 'host', mini: 'lich',
    pool: { crawler: 3, spitter: 2, venom: 2, royal: 1, medic: 1, agent: 2, minigun: 1, samurai: 1, mage: 1, riot: 1, demon: 1, flyer: 2 } }
];
const SNIPERS = ['ghillie', 'sniper', 'hood'];

function weightedPick(r, pool) {
  let tot = 0; for (const k in pool) tot += pool[k];
  let x = r() * tot;
  for (const k in pool) { x -= pool[k]; if (x <= 0) return k; }
  return Object.keys(pool)[0];
}

function genLevel(n) {
  const cfg = LEVELS[n - 1];
  const r = mulberry(4321 + n * 131);
  const cols = cfg.cols;
  const solid = new Uint8Array(cols * ROWS);
  const lv = { n, cfg, cols, solid, w: cols * T, pickups: [], enemies: [], checkpoints: [], torches: [], shadows: [], crates: [], decals: [], gate: null, arena: null, heights: new Array(cols).fill(0) };
  const set = (c, row, v) => { if (c >= 0 && c < cols && row >= 0 && row < ROWS) solid[row * cols + c] = v; };
  const ground = (c, h) => { lv.heights[c] = h; for (let row = ROWS - h; row < ROWS; row++) set(c, row, 1); };
  const diff = settings.difficulty;
  const rate = [0.85, 1.25, 1.55][diff];
  const topY = h => (ROWS - h) * T;
  const addEnemy = (kind, x, y) => { const e = makeEnemy(kind, x, y); if (e) lv.enemies.push(e); return e; };
  const groundEnemy = (c0, c1, hh) => {
    if (c1 - c0 < 3) return;
    const k = weightedPick(r, cfg.pool);
    if (k === 'flyer' || k === 'wraith') { addEnemy(k, (c0 + (c1 - c0) / 2) * T, topY(hh) - 160 - r() * 60); return; }
    if (SNIPERS.includes(k)) return; // placed on platforms elsewhere
    addEnemy(k, (c0 + 1 + r() * (c1 - c0 - 2)) * T, topY(hh));
  };
  const coinArc = (x0, x1, y) => {
    const k = Math.max(2, Math.round((x1 - x0) / 44));
    for (let i = 0; i <= k; i++) { const t = i / k; lv.pickups.push({ type: 'coin', x: lerp(x0, x1, t), y: y - Math.sin(t * Math.PI) * 90 }); }
  };
  let c = 0, h = 2;
  const endLen = 34;
  for (; c < 12; c++) ground(c, h);
  let since = 0, miniPlaced = !cfg.mini;
  while (c < cols - endLen) {
    const ty = r();
    let len;
    if (since > 40) {
      for (let i = 0; i < 6; i++) ground(c + i, h);
      lv.checkpoints.push({ x: (c + 3) * T, y: topY(h), active: false });
      lv.torches.push({ x: (c + 0.5) * T, y: topY(h) - 70 });
      c += 6; since = 0; continue;
    }
    if (!miniPlaced && c > cols * 0.5) {
      len = 16; for (let i = 0; i < len; i++) ground(c + i, h);
      const m = addEnemy(cfg.mini, (c + 11) * T, topY(h)); if (m) m.mini = true;
      lv.torches.push({ x: (c + 2) * T, y: topY(h) - 70 }, { x: (c + 14) * T, y: topY(h) - 70 });
      miniPlaced = true; c += len; since += len; continue;
    }
    if (ty < 0.2) {                          // flat run with patrol
      len = 7 + (r() * 6 | 0);
      for (let i = 0; i < len; i++) ground(c + i, h);
      if (r() < 0.85 * rate) groundEnemy(c, c + len, h);
      if (r() < 0.35 * rate) groundEnemy(c + 2, c + len, h);
      if (r() < 0.45) for (let i = 1; i < len - 1; i += 2) lv.pickups.push({ type: 'coin', x: (c + i + 0.5) * T, y: topY(h) - 40 });
      if (r() < 0.3) lv.torches.push({ x: (c + 1 + r() * (len - 2)) * T, y: topY(h) - 70 });
      if (r() < 0.35) lv.shadows.push({ x0: (c + 1) * T, x1: (c + len - 1) * T });
    } else if (ty < 0.34) {                  // gap
      const g = 2 + (r() * 2 | 0);
      coinArc(c * T - 10, (c + g) * T + 10, topY(h) - 40);
      c += g; len = 3;
      for (let i = 0; i < len; i++) ground(c + i, h);
    } else if (ty < 0.46) {                  // steps
      h = clamp(h + (r() < 0.5 ? 1 : -1) * (1 + (r() * 2 | 0)), 2, 6);
      len = 6 + (r() * 4 | 0);
      for (let i = 0; i < len; i++) ground(c + i, h);
      if (r() < 0.75 * rate) groundEnemy(c, c + len, h);
    } else if (ty < 0.56 && h <= 4) {        // high ledge (climb)
      for (let i = 0; i < 2; i++) ground(c + i, h);
      h = Math.min(h + 3, 7); len = 7;
      for (let i = 2; i < len + 2; i++) ground(c + i, h);
      if (r() < 0.75) { const lc = c + 1, hb = lv.heights[lc]; for (let row = ROWS - h; row < ROWS - hb; row++) set(lc, row, 3); }
      lv.pickups.push({ type: 'crystal', x: (c + 4) * T, y: topY(h) - 50 });
      if (r() < 0.7 * rate) addEnemy(pick(SNIPERS.filter(s => cfg.pool[s])) || 'merc', (c + 7) * T, topY(h));
      len += 2;
    } else if (ty < 0.7) {                   // pit with floating platforms
      const pw = 7 + (r() * 3 | 0);
      const py = clamp(h + 1 + (r() * 2 | 0), 3, 7);
      for (const cc of [c + 1, c + 2, c + 3, c + pw - 3, c + pw - 2]) set(cc, ROWS - py, 1);
      lv.pickups.push({ type: r() < 0.3 ? 'potion_red' : 'crystal', x: (c + 2.5) * T, y: (ROWS - py) * T - 50 });
      if (r() < 0.5 * rate && (cfg.pool.flyer || cfg.pool.wraith)) addEnemy(cfg.pool.flyer ? 'flyer' : 'wraith', (c + pw / 2) * T, (ROWS - py) * T - 120);
      c += pw; len = 4;
      for (let i = 0; i < len; i++) ground(c + i, h);
    } else if (ty < 0.8) {                   // spikes
      len = 8;
      for (let i = 0; i < len; i++) ground(c + i, h);
      const s0 = 2 + (r() * 2 | 0), sl = 2 + (r() * 2 | 0);
      for (let i = s0; i < s0 + sl; i++) set(c + i, ROWS - h - 1, 2);
      coinArc((c + s0 - 0.5) * T, (c + s0 + sl + 0.5) * T, topY(h) - 40);
    } else if (ty < 0.9) {                   // tower with loot + sniper
      len = 9;
      for (let i = 0; i < len; i++) ground(c + i, h);
      const ph = Math.min(h + 3, 7);
      for (let i = 2; i < 7; i++) set(c + i, ROWS - ph, 1);
      for (let row = ROWS - ph; row < ROWS - h; row++) set(c + 1, row, 3);
      const loot = r();
      lv.pickups.push({ type: loot < 0.22 ? 'w_rifle' : loot < 0.4 ? 'w_smg' : loot < 0.52 ? 'w_magnum' : loot < 0.68 ? 'grenade' : loot < 0.8 ? 'medkit' : loot < 0.86 ? 'potion_blue' : 'ammo', x: (c + 3) * T, y: (ROWS - ph) * T - 50 });
      const sn = SNIPERS.filter(s => cfg.pool[s]);
      if (sn.length && r() < 0.6 * rate) addEnemy(pick(sn), (c + 5.5) * T, (ROWS - ph) * T);
      else if (r() < 0.8 * rate) groundEnemy(c, c + len, h);
      lv.shadows.push({ x0: (c + 2) * T, x1: (c + 7) * T });
    } else {                                 // squad
      len = 12;
      for (let i = 0; i < len; i++) ground(c + i, h);
      groundEnemy(c, c + 5, h); groundEnemy(c + 6, c + 12, h);
      if (diff > 0 || n > 2) groundEnemy(c + 3, c + 9, h);
      lv.pickups.push({ type: r() < 0.5 ? 'ammo' : 'potion_red', x: (c + 11) * T, y: topY(h) - 40 });
      lv.torches.push({ x: (c + 6) * T, y: topY(h) - 70 });
    }
    c += len; since += len;
  }
  // boss arena
  const endStart = c;
  while (h > 2) { ground(c, h); c++; h--; }
  for (; c < cols; c++) ground(c, h);
  for (let row = 0; row < ROWS; row++) { set(0, row, 1); set(cols - 1, row, 1); }
  lv.heights[0] = ROWS; lv.heights[cols - 1] = ROWS;
  const gateCol = cols - 4;
  lv.gate = { x: gateCol * T, y: topY(lv.heights[gateCol]), open: false, openT: 0 };
  lv.torches.push({ x: (gateCol - 1.3) * T, y: lv.gate.y - 80 }, { x: (gateCol + 2.3) * T, y: lv.gate.y - 80 });
  const a0 = endStart + 3;
  lv.arena = { x0: a0 * T, col: a0, entered: false };
  lv.pickups.push({ type: 'medkit', x: (a0 - 2) * T, y: topY(lv.heights[a0 - 2] || 2) - 40 }, { type: 'ammo', x: (a0 - 4) * T, y: topY(lv.heights[a0 - 4] || 2) - 40 });
  lv.boss = makeEnemy(cfg.boss, (cols - 10) * T, topY(lv.heights[cols - 10]));
  lv.enemies.push(lv.boss);
  lv.pickups.forEach(p => { p.taken = false; p.bob = r() * 6; });
  lv.tiles = makeTiles(cfg.theme);
  return lv;
}

// ================================================================ collision
function tileAt(lv, c, row) {
  if (c < 0 || c >= lv.cols) return 1;
  if (row < 0 || row >= ROWS) return 0;
  return lv.solid[row * lv.cols + c];
}
const isSolid = (lv, c, row) => tileAt(lv, c, row) === 1;
const isLadder = (lv, c, row) => c >= 0 && c < lv.cols && row >= 0 && row < ROWS && lv.solid[row * lv.cols + c] === 3;
const solidAt = (lv, x, y) => isSolid(lv, Math.floor(x / T), Math.floor(y / T));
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
function moveBody(lv, e, dt, grav = 2100) {
  e.vy = Math.min(e.vy + grav * dt, 1150);
  const steps = Math.ceil(Math.max(Math.abs(e.vx), Math.abs(e.vy)) * dt / 20) || 1;
  let hw = 0;
  for (let i = 0; i < steps; i++) { moveX(lv, e, e.vx * dt / steps); if (e.hitWall) { hw = e.hitWall; break; } }
  for (let i = 0; i < steps; i++) { moveY(lv, e, e.vy * dt / steps); if (e.onGround || e.vy === 0) break; }
  e.hitWall = hw;
}
const groundBelow = (lv, x, y) => isSolid(lv, Math.floor(x / T), Math.floor((y + 2) / T));
// line of sight between two points (tile raycast)
function lineOfSight(lv, x0, y0, x1, y1) {
  const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 18);
  for (let i = 1; i < n; i++) { const t = i / n; if (solidAt(lv, lerp(x0, x1, t), lerp(y0, y1, t))) return false; }
  return true;
}
