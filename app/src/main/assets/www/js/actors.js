/* Parasite X II — actors: player, weapons, enemies, bosses, projectiles, effects */
'use strict';

// ================================================================ weapons
const WEAPONS = {
  pistol: { img: 'i_pistol', mag: 12, reload: 1.0, rate: 0.24, dmg: 1, speed: 1100, spread: 0.02, sfx: 'pistol', size: 0.22, shake: 2, noise: 330, grip: 0.25 },
  smg: { img: 'i_smg', mag: 32, reload: 1.3, rate: 0.075, dmg: 0.7, speed: 1150, spread: 0.085, sfx: 'smg', size: 0.16, shake: 1.5, noise: 420, max: 300, give: 120, grip: 0.4 },
  rifle: { img: 'i_rifle', mag: 30, reload: 1.5, rate: 0.11, dmg: 1.35, speed: 1300, spread: 0.035, sfx: 'rifle', size: 0.125, shake: 2.5, noise: 480, max: 240, give: 90, grip: 0.45 },
  magnum: { img: 'i_pistol2', mag: 6, reload: 1.7, rate: 0.55, dmg: 5, speed: 1600, spread: 0, sfx: 'magnum', size: 0.27, shake: 7, noise: 650, max: 48, give: 18, pierce: 3, grip: 0.3 }
};
const WEAPON_ORDER = ['pistol', 'smg', 'rifle', 'magnum'];

// ================================================================ enemy catalogue
// ai: gunner | sniper | melee | shield | caster | ghost | crawler | flyer | spitter | boss
const ED = {
  merc: { spr: 's0', ai: 'gunner', hp: 4, gun: { burst: 3, int: 0.12, cd: 1.6, dmg: 8 } },
  blue: { spr: 's1', ai: 'gunner', hp: 7, gun: { burst: 4, int: 0.1, cd: 1.8, dmg: 8, col: '#7fc8ff' } },
  ghillie: { spr: 's2', ai: 'sniper', hp: 3, vision: 680 },
  ninja: { spr: 's3', ai: 'melee', hp: 4, speed: 200, dmg: 16, dash: true },
  minigun: { spr: 's4', ai: 'gunner', hp: 13, speed: 45, gun: { burst: 16, int: 0.06, cd: 2.4, dmg: 5, spread: 0.13 } },
  hood: { spr: 's5', ai: 'sniper', hp: 4, vision: 700, laserCol: '#c46bff' },
  arctic: { spr: 's6', ai: 'gunner', hp: 5, gun: { burst: 3, int: 0.12, cd: 1.5, dmg: 8 } },
  toxic: { spr: 's7', ai: 'gunner', hp: 5, gun: { burst: 2, int: 0.35, cd: 2.2, dmg: 11, proj: 'acid' } },
  officer: { spr: 's8', ai: 'gunner', hp: 8, call: 750, gun: { burst: 5, int: 0.09, cd: 1.8, dmg: 7, col: '#8fd8ff' } },
  bazooka: { spr: 's9', ai: 'gunner', hp: 6, face: -1, range: 650, gun: { burst: 1, int: 0.1, cd: 3.2, dmg: 24, proj: 'rocket' } },
  flamer: { spr: 's10', ai: 'gunner', hp: 7, range: 230, gun: { burst: 22, int: 0.045, cd: 2.2, dmg: 3, proj: 'flame' } },
  ice: { spr: 's11', ai: 'gunner', hp: 5, gun: { burst: 3, int: 0.14, cd: 1.8, dmg: 7, proj: 'ice' } },
  shadow: { spr: 's12', ai: 'gunner', hp: 5, vision: 300, gun: { burst: 3, int: 0.1, cd: 1.5, dmg: 9, col: '#c070ff' } },
  drone: { spr: 's13', ai: 'gunner', hp: 5, gun: { burst: 4, int: 0.1, cd: 1.7, dmg: 7 } },
  sniper: { spr: 's14', ai: 'sniper', hp: 3, vision: 700 },
  medic: { spr: 's15', ai: 'gunner', hp: 5, heals: true, gun: { burst: 2, int: 0.15, cd: 2, dmg: 7 } },
  riot: { spr: 's16', ai: 'shield', hp: 10, speed: 70, dmg: 18 },
  royal: { spr: 's17', ai: 'gunner', hp: 8, gun: { burst: 4, int: 0.1, cd: 1.6, dmg: 8, col: '#e080ff' } },
  venom: { spr: 's18', ai: 'gunner', hp: 6, gun: { burst: 2, int: 0.3, cd: 2, dmg: 11, proj: 'acid' } },
  desert: { spr: 's19', ai: 'gunner', hp: 4, gun: { burst: 3, int: 0.13, cd: 1.7, dmg: 8 } },
  orc: { spr: 'm1', ai: 'melee', hp: 9, h: 118, speed: 95, dmg: 20, blood: '#a01010' },
  skeleton: { spr: 'm2', ai: 'melee', hp: 3, speed: 115, dmg: 12, blood: '#ddd6c0', snd: 'clank' },
  demon: { spr: 'm3', ai: 'melee', hp: 12, h: 120, speed: 85, dmg: 20, fire: true },
  wraith: { spr: 'm4', ai: 'ghost', hp: 4, dmg: 12, blood: '#7ff0ff' },
  samurai: { spr: 'm13', ai: 'melee', hp: 8, speed: 150, dmg: 22, dash: true },
  viking: { spr: 'm14', ai: 'melee', hp: 9, speed: 100, dmg: 20, axe: true },
  mage: { spr: 'm15', ai: 'caster', hp: 6 },
  cyber: { spr: 'm16', ai: 'melee', hp: 8, speed: 150, dmg: 18, dash: true },
  paladin: { spr: 'm17', ai: 'shield', hp: 12, speed: 75, dmg: 20 },
  pirate: { spr: 'm18', ai: 'gunner', hp: 5, gun: { burst: 1, int: 0.1, cd: 1.1, dmg: 13 } },
  agent: { spr: 'm19', ai: 'gunner', hp: 6, gun: { burst: 3, int: 0.09, cd: 1.4, dmg: 8, col: '#7fe0ff' } },
  // elites (mid-level)
  general: { spr: 'm12', ai: 'gunner', hp: 38, h: 120, elite: true, call: 900, gun: { burst: 8, int: 0.08, cd: 1.4, dmg: 8 } },
  king: { spr: 'm11', ai: 'melee', hp: 40, h: 125, elite: true, speed: 110, dmg: 24, dash: true, summon: 'skeleton' },
  deathknight: { spr: 'm9', ai: 'melee', hp: 50, h: 128, elite: true, speed: 125, dmg: 26, dash: true, fire: true, blood: '#7ff0ff' },
  lich: { spr: 'm10', ai: 'caster', hp: 55, h: 150, elite: true, summon: 'skeleton', blood: '#c46bff' },
  // parasites (procedural)
  crawler: { ai: 'crawler', hp: 3, blood: '#9a2bd0' },
  flyer: { ai: 'flyer', hp: 2, blood: '#9a2bd0' },
  spitter: { ai: 'spitter', hp: 4, blood: '#8bd13a' },
  // bosses
  werewolf: { spr: 'm0', ai: 'boss', hp: 70, h: 190, blood: '#a01010', attacks: ['charge', 'leap', 'leap', 'howl'] },
  kraken: { spr: 'm8', ai: 'boss', hp: 90, h: 215, blood: '#9a2bd0', attacks: ['tentacle', 'ink', 'tentacle', 'spawnfly'] },
  golem: { spr: 'm7', ai: 'boss', hp: 110, h: 225, blood: '#8a8a7a', attacks: ['pound', 'rock', 'pound', 'charge'] },
  dragon: { spr: 'm6', ai: 'boss', hp: 130, h: 250, blood: '#a01010', attacks: ['breath', 'fireballs', 'dive', 'breath'] },
  host: { ai: 'boss', hp: 150, blood: '#b8183a', attacks: ['spores', 'tentacle', 'spawn', 'spores', 'tentacle'], procedural: true }
};
const BOSS_NAMES = {
  en: { werewolf: 'THE BLOOD WOLF', kraken: 'THE ABYSS KRAKEN', golem: 'THE STONE GOLEM', dragon: 'THE CRIMSON DRAGON', host: 'THE MOTHER HOST', general: 'THE GENERAL', king: 'THE MAD KING', deathknight: 'THE DEATH KNIGHT', lich: 'THE LICH KING' },
  ar: { werewolf: 'الذئب الدموي', kraken: 'كراكن الهاوية', golem: 'العملاق الحجري', dragon: 'التنين القرمزي', host: 'الأم المضيفة', general: 'الجنرال', king: 'الملك المجنون', deathknight: 'فارس الموت', lich: 'ملك الأموات' }
};
const bossName = k => (BOSS_NAMES[settings.lang] || BOSS_NAMES.en)[k] || k;

function makeEnemy(kind, x, y) {
  const d = ED[kind];
  if (!d) return null;
  const diff = settings.difficulty;
  const hpM = [0.7, 1, 1.35][diff];
  const e = {
    kind, d, x, y, vx: 0, vy: 0, dir: Math.random() < 0.5 ? -1 : 1, t: Math.random() * 10, flash: 0, dead: false, deadT: 0,
    onGround: false, hitWall: 0, active: false, hp: Math.ceil(d.hp * hpM), alert: false, alertT: 0, suspT: 0, seeT: 0,
    lastX: x, homeX: x, cd: rnd(0.6, 1.6), burstLeft: 0, burstT: 0, walk: 0, atkT: 0, aimT: 0, slowT: 0, icon: null, iconT: 0,
    score: d.elite ? 1500 : d.ai === 'boss' ? 5000 : Math.round(80 + d.hp * 20), blood: d.blood || '#b00d1a'
  };
  e.maxHp = e.hp;
  if (d.spr) {
    const m = ENEMY_META[d.spr];
    e.dh = d.h || (d.spr[0] === 's' ? 100 : 108);
    e.sc = e.dh / m[1]; e.dw = m[0] * e.sc;
    e.tip = [m[2], m[3]]; e.face = d.face || 1;
    e.w = Math.min(46, e.dw * 0.55); e.h = e.dh * 0.92;
  }
  if (d.ai === 'crawler') Object.assign(e, { w: 52, h: 38, speed: rnd(60, 95) * [0.8, 1, 1.25][diff], dmg: 14 });
  if (d.ai === 'spitter') Object.assign(e, { w: 44, h: 70, dmg: 12 });
  if (d.ai === 'flyer' || d.ai === 'ghost') Object.assign(e, { baseY: y, swoop: 0, dmg: d.dmg || 10 });
  if (d.ai === 'flyer') Object.assign(e, { w: 46, h: 34 });
  if (d.ai === 'ghost') e.baseY = y;
  if (d.ai === 'boss') {
    e.boss = true; e.dir = -1; e.cd = 2; e.attack = null; e.phase = 1; e.score = 5000;
    if (d.procedural) Object.assign(e, { w: 150, h: 210 });
    else e.w = Math.min(e.dw * 0.6, 130);
  }
  if (d.elite) { e.w = Math.min(54, e.dw * 0.55); }
  return e;
}

// ================================================================ effects
function bleed(x, y, n, col, dir = 0) {
  if (!settings.gore && col !== '#ffd27a') { col = '#ffd27a'; n = Math.ceil(n / 3); }
  for (let i = 0; i < n; i++) G.particles.push({ type: 'blood', x, y, vx: rnd(-200, 200) + dir * rnd(60, 260), vy: rnd(-380, 40), t: rnd(0.5, 1.1), life: 1.1, c: col, s: rnd(2, 5.5) });
}
function sparks(x, y, n, col = '#ffd27a') { for (let i = 0; i < n; i++) G.particles.push({ type: 'spark', x, y, vx: rnd(-260, 260), vy: rnd(-320, 60), t: rnd(0.2, 0.5), life: 0.5, c: col, s: rnd(1.5, 3) }); }
function dust(x, y, k) { G.particles.push({ type: 'dust', x, y: y - 10, t: 0.4, life: 0.4, s: 0.35 * k + 0.2 }); }
function explosion(x, y, big, hurtsPlayer, dmg = 22) {
  G.particles.push({ type: 'boom', x, y, t: 0.6, life: 0.6, s: big ? 1.7 : 1.15 });
  for (let i = 0; i < 22; i++) G.particles.push({ type: 'spark', x, y, vx: rnd(-460, 460), vy: rnd(-560, 100), t: rnd(0.3, 0.8), life: 0.8, c: i % 2 ? '#ffcc55' : '#ff6633', s: rnd(2, 4.5) });
  for (let i = 0; i < 6; i++) G.particles.push({ type: 'smoke', x: x + rnd(-30, 30), y: y + rnd(-30, 10), vx: rnd(-30, 30), vy: rnd(-60, -20), t: rnd(0.8, 1.4), life: 1.4, s: rnd(30, 55) });
  G.shake = Math.max(G.shake, big ? 18 : 11);
  G.flash = Math.max(G.flash, big ? 0.35 : 0.2);
  Audio.sfx('explode', x); vibrate(90);
  if (hurtsPlayer) { const p = G.player; if (Math.hypot(p.x - x, p.y - 40 - y) < (big ? 120 : 90)) hurtPlayer(dmg, sign(p.x - x)); }
}
function floater(x, y, txt, c = '#ffd34d', size = 18) { G.floaters.push({ x, y, txt, t: 1.1, c, size }); }

// ================================================================ player
function makePlayer(x, y) {
  return {
    x, y, w: 30, h: 84, vx: 0, vy: 0, dir: 1, onGround: false, hitWall: 0,
    hp: 100, maxHp: 100, inv: 0, hurtT: 0, state: 'normal', stateT: 0, coyote: 0, jumpBuf: 0,
    rollCd: 0, fireCd: 0, gunT: 0, recoil: 0, grenades: 3, landT: 0, dead: false, deadT: 0,
    animT: 0, mantleFrom: null, mantleTo: null, respawnX: x, respawnY: y, airT: 0, crouch: false,
    aimA: 0, aimUp: 0, weapon: 'pistol', owned: { pistol: true }, ammo: { smg: 0, rifle: 0, magnum: 0 },
    meleeT: 0, meleeHit: false, slowT: 0, stepT: 0, inShadow: false, noise: 0,
    mag: { pistol: 12, smg: 0, rifle: 0, magnum: 0 }, reloadT: 0, idleGunT: 0, pose: { anim: 'idle', f: 0 }, prevPose: null, blendT: 0, prevAy: 0
  };
}
function hurtPlayer(dmg, dir) {
  const p = G.player;
  if (p.dead || p.inv > 0 || p.state === 'roll' || p.state === 'mantle') return;
  dmg = Math.round(dmg * [0.6, 1, 1.4][settings.difficulty]);
  if (!settings.infHealth) p.hp -= dmg;
  p.inv = 1.0; p.hurtT = 0.3; p.meleeT = 0; p.reloadT = 0; if (p.state === 'ladder' || p.state === 'kick') p.state = 'normal';
  p.vx = dir * 240; p.vy = Math.min(p.vy, -280); p.state = 'normal'; p.crouch = false;
  G.shake = Math.max(G.shake, 8); G.hurtFlash = 0.4; vibrate(70); Audio.sfx('hurt');
  bleed(p.x, p.y - 55, 10, '#b00d1a', dir);
  floater(p.x, p.y - 100, settings.infHealth ? '∞' : '-' + dmg, '#ff4d5e');
  if (p.hp <= 0) killPlayer();
}
function killPlayer(pit) {
  const p = G.player;
  if (p.dead) return;
  if (settings.infHealth && !pit) { p.hp = p.maxHp; return; }
  p.hp = 0; p.dead = true; p.deadT = 0; p.vx = 0; p.inv = 0;
  Audio.sfx('die'); vibrate(300);
  if (!settings.infHealth) G.lives--;
}
function respawn() {
  const p = G.player;
  const cp = [...G.lv.checkpoints].reverse().find(c => c.active);
  const x = cp ? cp.x : p.respawnX, y = cp ? cp.y : p.respawnY;
  Object.assign(p, { x, y: y - 1, vx: 0, vy: 0, hp: p.maxHp, dead: false, deadT: 0, inv: 2, state: 'normal', hurtT: 0, crouch: false });
  G.cam = clamp(x - VWW() * 0.4, 0, G.lv.w - VWW());
  G.eshots = [];
  for (const e of G.lv.enemies) if (!e.boss) { e.alert = false; e.alertT = 0; e.burstLeft = 0; }
}
function canStand(p) {
  const b = { l: p.x - p.w / 2, r: p.x + p.w / 2, t: p.y - 84 };
  const row = Math.floor(b.t / T);
  for (let c = Math.floor(b.l / T); c <= Math.floor((b.r - 0.01) / T); c++) if (isSolid(G.lv, c, row)) return false;
  return true;
}
function updateLadder(p, dt, mx, ay) {
  const lv = G.lv, cx = p.ladderC * T + T / 2;
  p.x = lerp(p.x, cx + p.dir * 10, 0.35);
  p.vy = ay * 165; p.vx = 0;
  if (ay) p.climbT += dt;
  p.y += p.vy * dt;
  const rowFeet = Math.floor((p.y - 2) / T);
  // reached the top: step onto the solid side
  if (ay < 0 && !isLadder(lv, p.ladderC, rowFeet) && !isLadder(lv, p.ladderC, Math.floor((p.y - 30) / T))) {
    const topRow = rowFeet + 1, side = isSolid(lv, p.ladderC + 1, topRow) ? 1 : isSolid(lv, p.ladderC - 1, topRow) ? -1 : p.dir;
    p.y = topRow * T; p.x = cx + side * (T / 2 + p.w / 2 + 2); p.dir = side; p.state = 'normal'; p.vy = 0; p.onGround = true; return;
  }
  // bottom
  if (ay > 0 && solidAt(lv, p.x, p.y + 2)) { p.y = Math.floor((p.y + 2) / T) * T; p.state = 'normal'; p.onGround = true; return; }
  if (!isLadder(lv, p.ladderC, rowFeet) && !isLadder(lv, p.ladderC, Math.floor((p.y - 40) / T))) { p.state = 'normal'; return; }
  if (input.jumpPressed()) { p.state = 'normal'; p.vy = -520; p.vx = (mx || p.dir) * 200; if (mx) p.dir = mx; Audio.sfx('jump'); return; }
  if (mx) p.dir = mx;
  if (ay && (p.climbT % 0.36) < dt) Audio.sfx('step');
}
function tryMantle(p, dir) {
  const lv = G.lv;
  const wc = dir > 0 ? Math.floor((p.x + p.w / 2 + 2) / T) : Math.floor((p.x - p.w / 2 - 2) / T);
  for (let row = 1; row < ROWS; row++) {
    if (isSolid(lv, wc, row) && !isSolid(lv, wc, row - 1)) {
      const ledgeY = row * T;
      if (ledgeY >= p.y - p.h - 40 && ledgeY <= p.y - 20 && !isSolid(lv, wc, row - 2)) {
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
function shoulder(p) {
  if (p.crouch) return { x: p.x + p.dir * 6, y: p.y - 52 };
  if (!p.onGround) return { x: p.x + p.dir * 6, y: p.y - 66 };
  return { x: p.x + p.dir * 6, y: p.y - 80 };
}
function aimTilt(p) {
  const a0 = p.dir > 0 ? 0 : Math.PI;
  let d = p.aimA - a0; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
  return clamp(d * p.dir, -1.2, 1.2);
}
// muzzle position taken from the measured gun tip of the current animation frame
function muzzle(p) {
  const s = shoulder(p);
  let anim = p.pose.anim, f = p.pose.f;
  if (!SPR[anim] || !SPR[anim].tips) { anim = p.crouch ? 'crouch' : !p.onGround ? 'jumpshoot' : 'aim'; f = 0; }
  const tp = SPR[anim].tips[Math.min(f, SPR[anim].tips.length - 1)];
  let ox = tp[0], oy = -tp[1];
  const t = aimTilt(p);
  if (Math.abs(t) > 0.05) { // rotate around the shoulder
    const rx = ox - (s.x - p.x) * p.dir, ry = oy - (s.y - p.y);
    const c = Math.cos(t * 0.85), si = Math.sin(t * 0.85);
    ox = (s.x - p.x) * p.dir + rx * c - ry * si; oy = (s.y - p.y) + rx * si + ry * c;
  }
  return { x: p.x + p.dir * ox, y: p.y + oy, s };
}
// which animation frame the heroine shows (shared by rendering and the muzzle)
function updatePose(p, dt) {
  const shooting = p.gunT > 0 || input.shootHeld();
  let a = 'idle', f = 0;
  const sp = Math.abs(p.vx);
  if (p.dead) { a = 'die'; f = Math.min(16, Math.floor(p.deadT * 12)); }
  else if (p.state === 'mantle') { a = 'mantle'; f = Math.min(9, Math.floor(p.stateT / 0.55 * 10)); }
  else if (p.state === 'roll') { a = 'roll'; f = Math.min(18, Math.floor(p.stateT / 0.55 * 19)); }
  else if (p.state === 'slide') { a = 'slide'; f = Math.min(22, Math.floor(p.stateT / 0.75 * 23)); }
  else if (p.state === 'kick') { a = 'kick'; f = Math.min(14, Math.floor(p.stateT / 0.5 * 15)); }
  else if (p.state === 'ladder') { a = 'ladder'; f = Math.floor(p.climbT * 11) % SPR.ladder.n; }
  else if (p.hurtT > 0) { a = 'hurt'; f = Math.min(4, Math.floor((0.3 - p.hurtT) / 0.3 * 5)); }
  else if (p.crouch) { if (p.reloadT > 0) { a = 'reload'; f = Math.floor((1 - p.reloadT / p.reloadDur) * 29); } else { a = 'crouch'; f = Math.floor(p.animT * 8) % SPR.crouch.n; } }
  else if (!p.onGround) {
    if (shooting && p.reloadT <= 0) { a = 'jumpshoot'; f = clamp(Math.floor((p.vy + 800) / 1600 * 13), 0, 13); }
    else { a = 'jump'; f = p.vy < -500 ? 2 + (Math.floor(p.animT * 12) % 2) : p.vy < -150 ? 4 : p.vy < 150 ? 6 + (Math.floor(p.animT * 8) % 2) : 9 + Math.min(2, Math.floor(p.vy / 300)); }
  }
  else if (p.landT > 0 && sp < 60) { a = 'jump'; f = 12 + Math.min(4, Math.floor((0.16 - p.landT) / 0.16 * 5)); }
  else if (shooting && p.reloadT <= 0 && sp > 40) { a = 'runshoot'; p.cycle = (p.cycle || 0) + dt * 14 * clamp(sp / 285, 0.45, 1.1); f = Math.floor(p.cycle) % SPR.runshoot.n; }
  else if (shooting && p.reloadT <= 0) { a = 'aim'; f = Math.floor(p.animT * 8) % SPR.aim.n; }
  else if (sp > 175) { a = 'run'; p.cycle = (p.cycle || 0) + dt * 13 * clamp(sp / 285, 0.6, 1.15); f = Math.floor(p.cycle) % SPR.run.n; }
  else if (sp > 25) { a = 'walk'; p.cycle = (p.cycle || 0) + dt * 15 * clamp(sp / 140, 0.5, 1.3); f = Math.floor(p.cycle) % SPR.walk.n; }
  else { a = 'idle'; f = Math.floor(p.animT * 8) % SPR.idle.n; }
  if (a !== p.pose.anim) { p.prevPose = { anim: p.pose.anim, f: p.pose.f }; p.blendT = 0.09; }
  if (p.blendT > 0) p.blendT -= dt;
  p.pose.anim = a; p.pose.f = f;
}
function inShadow(x) { for (const s of G.lv.shadows) if (x > s.x0 && x < s.x1) return true; return false; }

function updatePlayer(dt) {
  const p = G.player, lv = G.lv;
  p.animT += dt;
  for (const k of ['inv', 'hurtT', 'rollCd', 'fireCd', 'gunT', 'landT', 'slowT', 'noise']) if (p[k] > 0) p[k] -= dt;
  updatePose(p, dt);
  p.recoil *= Math.pow(0.001, dt);
  if (p.dead) {
    p.deadT += dt; p.vx *= 0.9; moveBody(lv, p, dt);
    if (p.deadT > 1.7) {
      if (G.lives > 0 || settings.infHealth) respawn();
      else { setScene('gameover'); progress.best = Math.max(progress.best, G.score); saveProgress(); }
    }
    return;
  }
  if (p.y > VH + 120) { killPlayer(true); p.deadT = 0.8; return; }

  const mx = input.moveX(), ay = input.aimY();
  if (input.jumpPressed()) p.jumpBuf = 0.14; else p.jumpBuf -= dt;
  p.inShadow = inShadow(p.x);

  if (p.state === 'ladder') { updateLadder(p, dt, mx, ay); return; }
  // grab a ladder
  if (ay !== 0 && p.state === 'normal' && p.hurtT <= 0) {
    const lc = Math.floor(p.x / T);
    const rowFeet = Math.floor((p.y - 2) / T), rowBelow = Math.floor((p.y + 4) / T);
    if ((ay < 0 && (isLadder(lv, lc, rowFeet) || isLadder(lv, lc, Math.floor((p.y - 40) / T)))) || (ay > 0 && p.onGround && isLadder(lv, lc, rowBelow))) {
      p.state = 'ladder'; p.ladderC = lc; p.crouch = false; p.h = 84; p.vx = 0; p.vy = 0; p.climbT = 0;
      if (ay > 0) p.y += 6;
      return;
    }
  }

  if (p.state === 'mantle') {
    p.stateT += dt;
    const D = 0.55, k = clamp(p.stateT / D, 0, 1), a = p.mantleFrom, b = p.mantleTo;
    if (k < 0.6) { const q = k / 0.6; p.x = a.x + (b.x - a.x) * 0.25 * q; p.y = lerp(a.y, b.y, 1 - (1 - q) * (1 - q)); }
    else { const q = (k - 0.6) / 0.4; p.x = lerp(a.x + (b.x - a.x) * 0.25, b.x, q); p.y = b.y; }
    if (k >= 1) { p.state = 'normal'; p.vy = 0; p.vx = p.dir * 60; p.onGround = true; }
    return;
  }

  // crouch
  const wantCrouch = p.onGround && ay > 0 && p.state === 'normal' && !(p.prevAy <= 0 && Math.abs(p.vx) > 200);
  if (wantCrouch && !p.crouch) { p.crouch = true; p.h = 54; }
  else if (!wantCrouch && p.crouch && canStand(p)) { p.crouch = false; p.h = 84; }

  if (p.state === 'roll' || p.state === 'slide') {
    p.stateT += dt;
    const D = p.state === 'roll' ? 0.55 : 0.75;
    p.vx = p.dir * (p.state === 'roll' ? 470 : 520) * Math.max(0.15, 1 - p.stateT / D);
    if (p.state === 'slide') {
      if ((p.stateT * 20 | 0) % 2 === 0) dust(p.x - p.dir * 20, p.y, 0.4);
      for (const e of lv.enemies) if (!e.dead && e.active && !e.boss && !e.hitBySlide && overlap(box(e), box(p))) { e.hitBySlide = true; damageEnemy(e, 2, p.dir); e.x += p.dir * 30; }
    }
    if (p.stateT > D) { for (const e of lv.enemies) e.hitBySlide = false; if (canStand(p)) { p.state = 'normal'; p.h = 84; } else { p.state = 'normal'; p.crouch = true; p.h = 54; } }
  } else if (p.state === 'kick') {
    p.stateT += dt; p.vx *= Math.pow(0.02, dt);
    if (!p.meleeHit && p.stateT > 0.2) {
      p.meleeHit = true;
      const hb = { l: Math.min(p.x, p.x + p.dir * 96), r: Math.max(p.x, p.x + p.dir * 96), t: p.y - 95, b: p.y - 20 };
      let any = false;
      for (const e of lv.enemies) {
        if (e.dead || !e.active || !overlap(hb, box(e))) continue;
        any = true;
        const behind = sign(p.x - e.x) !== e.dir;
        if (!e.alert && behind && !e.boss && !e.d.elite) { e.hp = 0; damageEnemy(e, 0, p.dir, true); }
        else { damageEnemy(e, 4, p.dir); if (!e.boss) { e.x += p.dir * 26; e.vy = -220; } }
        Audio.sfx('stab', e.x); G.hitstop = Math.max(G.hitstop, 0.05);
      }
      if (any) { G.shake = Math.max(G.shake, 6); vibrate(40); }
    }
    if (p.stateT > 0.5) p.state = 'normal';
  } else {
    p.walking = input.walking();
    const speedMul = (p.slowT > 0 ? 0.55 : 1) * (p.crouch ? 0.38 : 1) * (p.walking ? 0.5 : 1);
    const accel = p.onGround ? 2600 : 1600, maxV = 285 * speedMul;
    if (mx && p.hurtT <= 0) { p.vx += mx * accel * dt; p.dir = mx; }
    if (!mx || Math.abs(p.vx) > maxV) { const fr = p.onGround ? 2400 : 500; const over = Math.abs(p.vx) - (mx ? maxV : 0); p.vx -= sign(p.vx) * Math.min(Math.max(0, over), fr * dt); }
    if (p.onGround) p.coyote = 0.1; else p.coyote -= dt;
    if (p.jumpBuf > 0 && p.coyote > 0 && canStand(p)) {
      p.vy = -800; p.coyote = 0; p.jumpBuf = 0; p.onGround = false; p.airT = 0; p.crouch = false; p.h = 84;
      Audio.sfx('jump'); dust(p.x, p.y, 0.6);
    }
    if (!input.jumpHeld() && p.vy < -300) p.vy += 2600 * dt;
    if (ay > 0 && p.prevAy <= 0 && p.onGround && Math.abs(p.vx) > 200 && p.rollCd <= 0) {
      p.state = 'slide'; p.stateT = 0; p.rollCd = 0.5; p.h = 44; p.crouch = false; Audio.sfx('roll');
    }
    if (input.rollPressed() && p.rollCd <= 0 && p.onGround) {
      p.state = 'roll'; p.stateT = 0; p.rollCd = 0.65; p.h = 48; p.crouch = false; p.meleeT = 0;
      if (mx) p.dir = mx;
      Audio.sfx('roll'); dust(p.x, p.y, 1);
    }
  }

  // ---- aiming
  let ax = p.dir, ayv = 0;
  if (ay < 0) { ax = mx ? p.dir * 0.75 : 0.0001 * p.dir; ayv = mx ? -0.66 : -1; }
  else if (ay > 0 && !p.onGround) { ax = mx ? p.dir * 0.75 : 0.0001 * p.dir; ayv = mx ? 0.66 : 1; }
  let target = Math.atan2(ayv, ax);
  if (ayv === 0) { // aim assist toward the nearest enemy in front
    const s = shoulder(p); let best = null, bd = 1e9;
    for (const e of lv.enemies) {
      if (e.dead || !e.active) continue;
      const ex = e.x, ey = e.y - e.h * 0.5, dx = ex - s.x, dy = ey - s.y;
      if (dx * p.dir <= 10 || Math.abs(dx) > 600 || Math.abs(dy) > 190) continue;
      const dd = Math.hypot(dx, dy);
      if (dd < bd && lineOfSight(lv, s.x, s.y, ex, ey)) { bd = dd; best = Math.atan2(dy, Math.abs(dx)); }
    }
    if (best !== null) target = Math.atan2(Math.sin(clamp(best, -0.62, 0.62)), p.dir * Math.cos(clamp(best, -0.62, 0.62)));
  }
  let da = target - p.aimA; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
  p.aimA += da * Math.min(1, dt * 18);

  // ---- weapons
  if (input.swapPressed()) {
    const owned = WEAPON_ORDER.filter(w => p.owned[w] && (w === 'pistol' || p.ammo[w] + p.mag[w] > 0 || settings.infAmmo));
    const i = owned.indexOf(p.weapon); p.weapon = owned[(i + 1) % owned.length]; p.reloadT = 0; Audio.sfx('reload');
    showMsg(L('weapons')[p.weapon], 0.9);
  }
  const W = WEAPONS[p.weapon];
  const canAct = p.state === 'normal' && p.hurtT <= 0;
  // reloading
  const startReload = () => {
    const Wr = WEAPONS[p.weapon];
    if (p.reloadT > 0 || settings.infAmmo || p.mag[p.weapon] >= Wr.mag) return;
    if (p.weapon !== 'pistol' && p.ammo[p.weapon] <= 0) return;
    p.reloadT = p.reloadDur = Wr.reload; Audio.sfx('reload');
  };
  if (p.reloadT > 0) {
    p.reloadT -= dt;
    if (p.reloadT <= 0) {
      const Wr = WEAPONS[p.weapon], need = Wr.mag - p.mag[p.weapon];
      const take = p.weapon === 'pistol' ? need : Math.min(need, p.ammo[p.weapon]);
      p.mag[p.weapon] += take; if (p.weapon !== 'pistol') p.ammo[p.weapon] -= take;
      Audio.sfx('click');
    }
  }
  if (input.reloadPressed()) startReload();
  if (!input.shootHeld()) p.idleGunT += dt; else p.idleGunT = 0;
  if (p.idleGunT > 1.6 && p.mag[p.weapon] < WEAPONS[p.weapon].mag * 0.4) startReload();
  if (input.shootHeld() && p.fireCd <= 0 && canAct && p.meleeT <= 0 && p.reloadT <= 0) {
    if (!settings.infAmmo && p.mag[p.weapon] <= 0) {
      if (p.weapon !== 'pistol' && p.ammo[p.weapon] <= 0) { p.weapon = 'pistol'; Audio.sfx('empty'); }
      else { startReload(); p.fireCd = 0.2; }
    }
    else {
      const Wc = WEAPONS[p.weapon];
      p.fireCd = Wc.rate; p.gunT = 0.5; p.recoil = 1;
      if (!settings.infAmmo) p.mag[p.weapon]--;
      const m = muzzle(p);
      const a = p.aimA + rnd(-Wc.spread, Wc.spread);
      G.bullets.push({ x: m.x, y: m.y, px: m.x, py: m.y, vx: Math.cos(a) * Wc.speed, vy: Math.sin(a) * Wc.speed, life: 0.65, dmg: Wc.dmg, pierce: Wc.pierce || 0, w: p.weapon, hit: [] });
      G.particles.push({ type: 'flash', x: m.x, y: m.y, a, t: 0.06, life: 0.06, s: p.weapon === 'magnum' ? 1.5 : 1 });
      G.particles.push({ type: 'shell', x: m.s.x + Math.cos(p.aimA) * 12, y: m.s.y + Math.sin(p.aimA) * 12 - 4, vx: -p.dir * rnd(70, 150), vy: rnd(-330, -200), t: 1.6, life: 1.6, rot: 0, bounced: false });
      Audio.sfx(Wc.sfx); Audio.sfx('shell');
      G.shake = Math.max(G.shake, Wc.shake); p.noise = 0.3; p.noiseR = Wc.noise;
      if (p.crouch === false && p.onGround) p.vx -= Math.cos(a) * (p.weapon === 'magnum' ? 120 : 15);
    }
  }
  if (input.grenadePressed() && (p.grenades > 0 || settings.infAmmo) && canAct) {
    if (!settings.infAmmo) p.grenades--;
    p.gunT = 0.3;
    const s = shoulder(p), up = p.aimA < -0.3 ? 1.4 : 1;
    G.grenades.push({ x: s.x, y: s.y, vx: p.dir * 400 + p.vx * 0.3, vy: -470 * up, t: 0, w: 14, h: 14, onGround: false, hitWall: 0 });
    Audio.sfx('jump');
  }
  if (input.meleePressed() && canAct && p.onGround && !p.crouch) { p.state = 'kick'; p.stateT = 0; p.meleeHit = false; p.reloadT = 0; Audio.sfx('knife'); }
  if (p.meleeT > 0) {
    p.meleeT -= dt;
    if (!p.meleeHit && p.meleeT < 0.2) {
      p.meleeHit = true;
      const hb = { l: Math.min(p.x, p.x + p.dir * 78), r: Math.max(p.x, p.x + p.dir * 78), t: p.y - (p.crouch ? 60 : 90), b: p.y };
      for (const e of lv.enemies) {
        if (e.dead || !e.active) continue;
        if (!overlap(hb, box(e))) continue;
        const behind = sign(p.x - e.x) !== e.dir;
        if (!e.alert && behind && !e.boss && !e.d.elite) {
          e.hp = 0; damageEnemy(e, 0, p.dir, true);
        } else damageEnemy(e, 3, p.dir);
        Audio.sfx('stab', e.x);
      }
    }
  }

  // physics
  const wasGround = p.onGround;
  moveBody(lv, p, dt);
  if (!p.onGround) p.airT += dt;
  if (p.onGround && !wasGround && p.airT > 0.25) { p.landT = 0.16; Audio.sfx('land'); dust(p.x, p.y, 0.5); }
  if (p.onGround) { p.airT = 0; if (Math.abs(p.vx) > 120 && !p.crouch) { p.stepT -= dt; if (p.stepT <= 0) { p.stepT = 0.28; Audio.sfx('step'); } } }
  if (p.state === 'normal' && !p.onGround && p.hitWall && p.hitWall === mx && p.vy > -420) tryMantle(p, p.hitWall);
  p.prevAy = ay;

  const b = box(p);
  for (let c = Math.floor(b.l / T); c <= Math.floor(b.r / T); c++)
    for (let row = Math.floor(b.t / T); row <= Math.floor((b.b - 1) / T); row++)
      if (tileAt(lv, c, row) === 2 && b.b > row * T + T * 0.55) hurtPlayer(25, -p.dir);
}

// ================================================================ enemy AI
function enemyEye(e) { return { x: e.x + e.dir * 6, y: e.y - (e.dh || e.h) * 0.85 }; }
function gunTip(e) {
  if (!e.tip) return { x: e.x + e.dir * 20, y: e.y - e.h * 0.6 };
  const flip = e.dir * e.face;
  return { x: e.x + (e.tip[0] - 0.5) * e.dw * flip, y: e.y - e.dh + e.tip[1] * e.dh };
}
function canSee(e) {
  const p = G.player;
  if (p.dead) return false;
  const eye = enemyEye(e);
  const dx = p.x - eye.x, dy = (p.y - p.h * 0.6) - eye.y;
  let range = e.d.vision || (e.alert ? 520 : 380);
  if (p.crouch) range *= 0.6; else if (p.walking) range *= 0.8;
  if (p.inShadow) range *= p.crouch ? 0.3 : 0.55;
  if (Math.abs(dx) > range || Math.abs(dy) > 170) return false;
  if (Math.abs(dx) > 50 && sign(dx) !== e.dir && !e.alert) return false;
  return lineOfSight(G.lv, eye.x, eye.y, p.x, p.y - p.h * 0.6);
}
function setAlert(e, quiet) {
  if (!e.alert) {
    e.icon = '!'; e.iconT = 1.2; if (!quiet) Audio.sfx('alert', e.x);
    const R = e.d.call || 420;
    for (const o of G.lv.enemies) if (o !== e && !o.dead && !o.alert && Math.abs(o.x - e.x) < R && Math.abs(o.y - e.y) < 250) { o.alert = true; o.alertT = 5; o.icon = '!'; o.iconT = 1; o.active = true; }
  }
  e.alert = true; e.alertT = 6; e.lastX = G.player.x;
}
function enemyShoot(e, ang) {
  const g = e.d.gun, tip = gunTip(e), sp = g.spread || 0.05;
  const a = ang + rnd(-sp, sp);
  const proj = g.proj || 'bullet';
  if (proj === 'bullet' || proj === 'ice') {
    G.eshots.push({ type: proj, x: tip.x, y: tip.y, vx: Math.cos(a) * 640, vy: Math.sin(a) * 640, g: 0, r: 4, dmg: g.dmg, life: 1.6, col: proj === 'ice' ? '#9fe8ff' : (g.col || '#ffd27a') });
    Audio.sfx('egun', e.x);
    G.particles.push({ type: 'flash', x: tip.x, y: tip.y, a, t: 0.05, life: 0.05, s: 0.8 });
  } else if (proj === 'rocket') {
    G.eshots.push({ type: 'rocket', x: tip.x, y: tip.y, vx: Math.cos(a) * 380, vy: Math.sin(a) * 380, g: 0, r: 7, dmg: g.dmg, life: 3 });
    Audio.sfx('rocket', e.x);
  } else if (proj === 'flame') {
    G.eshots.push({ type: 'flame', x: tip.x, y: tip.y, vx: Math.cos(a) * 360 + rnd(-30, 30), vy: Math.sin(a) * 360 + rnd(-40, 20), g: -120, r: 8, dmg: g.dmg, life: 0.55, t: 0 });
    Audio.sfx('flame', e.x);
  } else if (proj === 'acid') {
    const p = G.player, tf = clamp(Math.abs(p.x - tip.x) / 430, 0.6, 1.3), gg = 900;
    G.eshots.push({ type: 'acid', x: tip.x, y: tip.y, vx: (p.x - tip.x) / tf, vy: ((p.y - 40) - tip.y - 0.5 * gg * tf * tf) / tf, g: gg, r: 8, dmg: g.dmg, life: 3 });
    Audio.sfx('spit', e.x);
  }
}
function castOrb(e, homing = true, col = 'purple') {
  const p = G.player, sx = e.x + e.dir * 20, sy = e.y - (e.dh || e.h) * 0.6;
  const a = Math.atan2(p.y - 50 - sy, p.x - sx);
  G.eshots.push({ type: 'orb', x: sx, y: sy, vx: Math.cos(a) * 230, vy: Math.sin(a) * 230, g: 0, r: 9, dmg: 13, life: 4, homing, col });
  Audio.sfx('orb', e.x);
}

function updateEnemy(e, dt) {
  const lv = G.lv, p = G.player, d = e.d;
  if (e.dead) { e.deadT += dt; if (e.onGround === false && !d.procedural && d.ai !== 'flyer' && d.ai !== 'ghost') { e.vx *= 0.95; moveBody(lv, e, dt); } return; }
  e.t += dt; if (e.flash > 0) e.flash -= dt; if (e.iconT > 0) e.iconT -= dt; if (e.slowT > 0) e.slowT -= dt;
  if (!e.active) { if (Math.abs(e.x - (G.cam + VWW() / 2)) < VWW() * 1.05) e.active = true; else return; }
  const dx = p.x - e.x, dist = Math.abs(dx);

  // perception (soldiers & humanoids)
  if (['gunner', 'sniper', 'melee', 'shield', 'caster'].includes(d.ai)) {
    const sees = canSee(e);
    if (sees) { e.seeT += dt; if (e.seeT > (e.alert ? 0 : (p.crouch ? 0.45 : 0.22))) setAlert(e); if (e.alert) e.lastX = p.x; }
    else e.seeT = Math.max(0, e.seeT - dt);
    if (!e.alert && p.noise > 0 && Math.abs(dx) < (p.noiseR || 400) && Math.abs(p.y - e.y) < 260) { e.dir = sign(dx); e.icon = '?'; e.iconT = 1; e.suspT = 2; if (Math.abs(dx) < (p.noiseR || 400) * 0.6) setAlert(e); }
    if (e.alert) { e.alertT -= dt; if (!sees && e.alertT <= 0) { e.alert = false; e.icon = '?'; e.iconT = 1.2; e.homeX = e.x; } }
  }

  switch (d.ai) {
    case 'gunner': case 'sniper': aiGunner(e, dt, dx, dist); break;
    case 'melee': case 'shield': aiMelee(e, dt, dx, dist); break;
    case 'caster': aiCaster(e, dt, dx, dist); break;
    case 'ghost': aiGhost(e, dt, dx, dist); break;
    case 'crawler': aiCrawler(e, dt, dx, dist); break;
    case 'flyer': aiFlyer(e, dt, dx, dist); break;
    case 'spitter': aiSpitter(e, dt, dx, dist); break;
    case 'boss': updateBoss(e, dt); break;
  }
  if (d.heals) { e.healT = (e.healT || 3) - dt; if (e.healT <= 0) { e.healT = 3; for (const o of lv.enemies) if (!o.dead && o !== e && !o.boss && Math.abs(o.x - e.x) < 260 && o.hp < o.maxHp) { o.hp = Math.min(o.maxHp, o.hp + 2); floater(o.x, o.y - o.h, '+2', '#7dff9a'); } } }
  if (e.y > VH + 200) e.dead = true;
  // contact damage
  if (!p.dead && (d.ai === 'crawler' || d.ai === 'flyer' || d.ai === 'ghost') && overlap(box(e), box(p))) {
    hurtPlayer(e.dmg, sign(p.x - e.x));
    if (d.ai !== 'crawler') { e.swoop = 0; e.vx = -sign(dx) * 220; e.vy = -150; }
  }
}
function patrol(e, dt, speed) {
  const lv = G.lv;
  if (e.waitT > 0) { e.waitT -= dt; e.vx = 0; }
  else {
    e.vx = e.dir * speed;
    if (Math.abs(e.x - e.homeX) > 200 && sign(e.x - e.homeX) === e.dir) { e.dir *= -1; e.waitT = rnd(0.8, 2.2); }
  }
}
function walkPhysics(e, dt) {
  const lv = G.lv;
  const before = e.x;
  moveBody(lv, e, dt, 1900);
  if (e.hitWall) { if (e.alert && e.onGround && e.d.ai !== 'shield') { e.vy = -620; } else { e.dir *= -1; e.waitT = 0.6; } }
  if (e.onGround && !groundBelow(lv, e.x + e.dir * (e.w / 2 + 6), e.y)) { e.x = before; e.vx = 0; if (!e.alert) { e.dir *= -1; e.waitT = rnd(0.5, 1.5); } }
  if (Math.abs(e.vx) > 5) e.walk += dt * Math.abs(e.vx) / 60;
}
function aiGunner(e, dt, dx, dist) {
  const d = e.d, g = d.gun || { burst: 1, int: 0.1, cd: 2.6, dmg: 28 };
  const sniper = d.ai === 'sniper';
  const spdM = e.slowT > 0 ? 0.5 : 1;
  if (!e.alert) {
    if (sniper) { e.vx = 0; if ((e.t % 5) < dt) e.dir *= -1; }
    else patrol(e, dt, (d.speed || 55) * spdM);
    e.burstLeft = 0; e.aimT = 0;
  } else {
    e.dir = sign(dx) || e.dir;
    const range = d.range || 470;
    if (sniper) e.vx = 0;
    else if (dist > range) e.vx = e.dir * (d.speed || 70) * 1.4 * spdM;
    else if (dist < 160 && g.proj !== 'flame') e.vx = -e.dir * 60 * spdM;
    else e.vx = 0;
    if (e.burstLeft > 0) {
      e.burstT -= dt;
      if (e.burstT <= 0) {
        e.burstT = g.int; e.burstLeft--;
        const tip = gunTip(e), p = G.player;
        enemyShoot(e, Math.atan2((p.y - p.h * 0.55) - tip.y, p.x - tip.x));
      }
    } else if (sniper) {
      const p = G.player, tip = gunTip(e);
      if (canSee(e) || e.aimT > 0) {
        if (e.aimT === 0) Audio.sfx('laser', e.x);
        e.aimT += dt;
        const ta = Math.atan2((p.y - p.h * 0.55) - tip.y, p.x - tip.x);
        e.laserA = e.laserA === undefined ? ta : e.laserA + (ta - e.laserA) * Math.min(1, dt * (e.aimT < 0.8 ? 6 : 1));
        if (e.aimT > 1.15) {
          e.aimT = 0; e.cd = 2.4;
          G.eshots.push({ type: 'bullet', x: tip.x, y: tip.y, vx: Math.cos(e.laserA) * 1500, vy: Math.sin(e.laserA) * 1500, g: 0, r: 4, dmg: 28, life: 1, col: '#fff2c0', big: true });
          Audio.sfx('sniper', e.x); G.particles.push({ type: 'flash', x: tip.x, y: tip.y, a: e.laserA, t: 0.07, life: 0.07, s: 1.3 });
        }
      } else e.laserA = undefined;
    } else {
      e.cd -= dt;
      if (e.cd <= 0 && dist < range + 60 && canSee(e)) { e.cd = g.cd * rnd(0.8, 1.2) * [1.35, 1, 0.8][settings.difficulty]; e.burstLeft = g.burst; e.burstT = 0.25; e.atkT = 0.3; }
    }
  }
  walkPhysics(e, dt);
}
function aiMelee(e, dt, dx, dist) {
  const d = e.d, p = G.player, spdM = e.slowT > 0 ? 0.5 : 1;
  if (e.atkT > 0) { // swing
    e.atkT -= dt; e.vx *= 0.85;
    if (!e.swung && e.atkT < 0.16) {
      e.swung = true;
      const hb = { l: Math.min(e.x, e.x + e.dir * (e.w / 2 + 55)), r: Math.max(e.x, e.x + e.dir * (e.w / 2 + 55)), t: e.y - e.h, b: e.y };
      if (overlap(hb, box(p))) hurtPlayer(d.dmg, e.dir);
      Audio.sfx('knife', e.x);
    }
  } else if (!e.alert) patrol(e, dt, (d.speed || 80) * 0.5 * spdM);
  else {
    e.dir = sign(dx) || e.dir;
    let sp = (d.speed || 90) * spdM;
    if (d.dash && dist < 300 && dist > 90 && (e.dashCd || 0) <= 0) { e.dashT = 0.35; e.dashCd = 2.5; Audio.sfx('roll', e.x); }
    if (e.dashCd > 0) e.dashCd -= dt;
    if (e.dashT > 0) { e.dashT -= dt; sp *= 3.4; }
    e.vx = dist > e.w / 2 + 40 ? e.dir * sp : 0;
    if (dist < e.w / 2 + 50 && Math.abs(p.y - e.y) < 90) { e.atkT = 0.42; e.swung = false; e.vx = 0; }
    e.cd -= dt;
    if (d.fire && e.cd <= 0 && dist > 140 && dist < 520) { e.cd = rnd(2.5, 3.5); castOrb(e, false, 'fire'); e.atkT = 0.3; e.swung = true; }
    if (d.axe && e.cd <= 0 && dist > 150 && dist < 480) {
      e.cd = rnd(2.2, 3.2); const tf = 0.9, gg = 1000, sx = e.x, sy = e.y - e.h * 0.8;
      G.eshots.push({ type: 'axe', x: sx, y: sy, vx: (p.x - sx) / tf, vy: ((p.y - 40) - sy - 0.5 * gg * tf * tf) / tf, g: gg, r: 10, dmg: 16, life: 2.5, t: 0 });
      Audio.sfx('knife', e.x); e.atkT = 0.3; e.swung = true;
    }
    if (d.summon && e.cd <= 0 && (e.sumCd || 0) <= 0) {
      e.sumCd = 9; e.cd = 1.5;
      const alive = G.lv.enemies.filter(o => !o.dead && o.kind === d.summon).length;
      if (alive < 4) for (const off of [-90, 90]) { const s = makeEnemy(d.summon, e.x + off, e.y); s.active = true; s.alert = true; s.alertT = 9; G.lv.enemies.push(s); sparks(e.x + off, e.y - 30, 12, '#c46bff'); }
      Audio.sfx('roar', e.x);
    }
    if (e.sumCd > 0) e.sumCd -= dt;
  }
  walkPhysics(e, dt);
}
function aiCaster(e, dt, dx, dist) {
  const d = e.d;
  if (!e.alert) patrol(e, dt, 35);
  else {
    e.dir = sign(dx) || e.dir;
    e.vx = dist < 240 ? -e.dir * 70 : dist > 520 ? e.dir * 60 : 0;
    e.cd -= dt;
    if (e.cd <= 0 && canSee(e)) { e.cd = rnd(1.6, 2.4) * (d.elite ? 0.7 : 1); castOrb(e, true); if (d.elite) setTimeout(() => !e.dead && castOrb(e, true), 250); e.atkT = 0.3; }
    if (d.summon) {
      e.sumCd = (e.sumCd === undefined ? 4 : e.sumCd) - dt;
      if (e.sumCd <= 0) {
        e.sumCd = 10;
        if (G.lv.enemies.filter(o => !o.dead && o.kind === d.summon).length < 4)
          for (const off of [-110, 110]) { const s = makeEnemy(d.summon, e.x + off, e.y); s.active = true; s.alert = true; s.alertT = 9; G.lv.enemies.push(s); sparks(e.x + off, e.y - 30, 12, '#c46bff'); }
        Audio.sfx('roar', e.x);
      }
    }
  }
  if (e.atkT > 0) e.atkT -= dt;
  walkPhysics(e, dt);
}
function aiGhost(e, dt, dx, dist) {
  const p = G.player;
  if (dist < 450 && !p.dead) {
    const a = Math.atan2(p.y - 50 - e.y, dx);
    e.vx = lerp(e.vx, Math.cos(a) * 120, 0.04); e.vy = lerp(e.vy, Math.sin(a) * 120, 0.04);
  } else { e.vx = lerp(e.vx, Math.sin(e.t * 0.7) * 50, 0.05); e.vy = lerp(e.vy, (e.baseY + Math.sin(e.t * 2) * 20 - e.y) * 2, 0.06); }
  e.x += e.vx * dt; e.y += e.vy * dt; e.dir = sign(e.vx || dx);
}
function aiCrawler(e, dt, dx, dist) {
  const lv = G.lv, p = G.player;
  let sp = e.speed;
  if (dist < 280 && Math.abs(p.y - e.y) < 60 && !p.dead) { e.dir = sign(dx); sp *= 1.6; }
  e.vx = e.dir * sp;
  moveBody(lv, e, dt, 1800);
  if (e.hitWall) e.dir *= -1;
  if (e.onGround && !groundBelow(lv, e.x + e.dir * (e.w / 2 + 4), e.y)) e.dir *= -1;
}
function aiFlyer(e, dt, dx, dist) {
  const p = G.player;
  if (e.swoop > 0) {
    e.swoop -= dt;
    const a = Math.atan2(p.y - 50 - e.y, dx);
    e.vx = lerp(e.vx, Math.cos(a) * 240, 0.05); e.vy = lerp(e.vy, Math.sin(a) * 240, 0.05);
  } else {
    e.vx = lerp(e.vx, Math.sin(e.t * 0.8) * 60 + (e.homeX - e.x) * 0.5, 0.05);
    e.vy = lerp(e.vy, (e.baseY + Math.sin(e.t * 2.2) * 25 - e.y) * 2, 0.08);
    if (dist < 380 && !p.dead && Math.random() < dt * 0.9) e.swoop = 1.6;
  }
  e.x += e.vx * dt; e.y += e.vy * dt; e.dir = sign(e.vx);
}
function aiSpitter(e, dt, dx, dist) {
  const p = G.player;
  moveBody(G.lv, e, dt, 1800); e.vx = 0;
  e.dir = sign(dx);
  e.cd -= dt;
  if (e.cd <= 0 && dist < 620 && !p.dead) {
    e.cd = rnd(1.8, 2.8) * [1.3, 1, 0.8][settings.difficulty];
    const tf = clamp(dist / 420, 0.7, 1.4), gg = 900, sx = e.x + e.dir * 14, sy = e.y - 60;
    G.eshots.push({ type: 'acid', x: sx, y: sy, vx: (p.x - sx) / tf, vy: ((p.y - 40) - sy - 0.5 * gg * tf * tf) / tf, g: gg, r: 9, dmg: e.dmg, life: 3 });
    e.spitT = 0.3; Audio.sfx('spit', e.x);
  }
  if (e.spitT > 0) e.spitT -= dt;
}

// ================================================================ bosses
function updateBoss(e, dt) {
  const p = G.player, lv = G.lv, d = e.d;
  if (!lv.arena.entered) { e.vx = 0; moveBody(lv, e, dt); return; }
  e.phase = e.hp < e.maxHp * 0.5 ? 2 : 1;
  const sp = e.phase === 2 ? 1.4 : 1;
  const dx = p.x - e.x;
  if (!e.attack) {
    e.dir = sign(dx) || e.dir;
    // drift toward a comfortable distance
    const want = d.procedural ? 0 : 260;
    e.vx = Math.abs(dx) > want + 60 ? e.dir * 70 * sp : Math.abs(dx) < want - 60 ? -e.dir * 50 : 0;
    if (d.procedural) e.vx = 0;
    e.cd -= dt * sp;
    if (e.cd <= 0) {
      e.attack = d.attacks[Math.floor(Math.random() * d.attacks.length)];
      e.attackT = 0; e.n = 0; e.done = false; e.cd = rnd(1.1, 1.8) * [1.3, 1, 0.8][settings.difficulty];
      if (e.attack === 'howl' || e.attack === 'spawn' || e.attack === 'spawnfly') { Audio.sfx('roar', e.x); G.shake = 10; }
    }
  } else {
    e.attackT += dt * sp;
    const A = e.attack, t = e.attackT;
    if (A === 'charge') {
      if (t < 0.5) { e.vx = 0; e.chargeDir = sign(dx); e.dir = e.chargeDir; }
      else { e.vx = e.chargeDir * 560; if (e.hitWall || t > 2.2) { e.attack = null; G.shake = 10; Audio.sfx('explode', e.x); e.vx = 0; } }
    } else if (A === 'leap') {
      if (!e.done && t > 0.35) { e.done = true; const tf = 0.85; e.vx = (p.x - e.x) / tf; e.vy = -900; e.leaping = true; Audio.sfx('roar', e.x); }
      if (e.done && e.onGround && t > 0.5) { e.vx = 0; if (e.leaping) { e.leaping = false; shockwave(e.x, e.y, 1); shockwave(e.x, e.y, -1); G.shake = 14; } if (t > 1.6) e.attack = null; }
    } else if (A === 'howl') {
      e.vx = 0;
      if (!e.done && t > 0.6) { e.done = true; for (const off of [-1, 1]) { const s = makeEnemy(lv.n === 1 ? 'skeleton' : 'crawler', clamp(e.x + off * 200, lv.arena.x0 + 80, lv.w - 120), e.y); if (s) { s.active = true; s.alert = true; s.alertT = 20; lv.enemies.push(s); } } }
      if (t > 1.4) e.attack = null;
    } else if (A === 'tentacle') {
      e.vx = 0;
      if (t < 0.05) e.slamX = p.x;
      if (!e.done && t > 0.85) { e.done = true; G.shake = 10; Audio.sfx('explode', e.slamX); vibrate(60); }
      if (e.done && t < 1.35) { const hb = { l: e.slamX - 28, r: e.slamX + 28, t: e.y - 230, b: e.y }; if (overlap(hb, box(p))) hurtPlayer(22, sign(p.x - e.slamX)); }
      if (t > 1.55) { e.attack = null; if (e.phase === 2 && Math.random() < 0.5) { e.attack = 'tentacle'; e.attackT = 0; e.done = false; } }
    } else if (A === 'ink' || A === 'spores' || A === 'fireballs' || A === 'rock') {
      e.vx = 0;
      const shots = A === 'rock' ? 3 : e.phase === 2 ? 7 : 5;
      const gap = A === 'rock' ? 0.5 : 0.22;
      while (e.n < Math.min(shots, Math.floor(t / gap))) {
        e.n++;
        const tf = rnd(0.9, 1.35), gg = 900, tx = p.x + rnd(-150, 150);
        const sx = e.x + e.dir * 30, sy = e.y - (e.dh || e.h) * 0.8;
        const type = A === 'rock' ? 'rock' : A === 'fireballs' ? 'fireball' : A === 'ink' ? 'ink' : 'spore';
        G.eshots.push({ type, x: sx, y: sy, vx: (tx - sx) / tf, vy: ((p.y - 20) - sy - 0.5 * gg * tf * tf) / tf, g: gg, r: type === 'rock' ? 16 : 11, dmg: type === 'rock' ? 20 : 14, life: 4, t: 0 });
        Audio.sfx(A === 'fireballs' ? 'flame' : 'spit', e.x);
      }
      if (t > gap * shots + 0.6) e.attack = null;
    } else if (A === 'spawn' || A === 'spawnfly') {
      e.vx = 0;
      if (!e.done) {
        e.done = true;
        const alive = lv.enemies.filter(x => !x.dead && !x.boss).length;
        if (alive < 5) {
          const k = A === 'spawnfly' ? 'flyer' : 'crawler';
          for (const off of [-120, -60]) { const c = makeEnemy(k, e.x + off, k === 'flyer' ? e.y - 220 : e.y); c.active = true; if (k === 'flyer') c.swoop = 2; lv.enemies.push(c); }
        }
      }
      if (t > 1.2) e.attack = null;
    } else if (A === 'pound') {
      e.vx = 0;
      if (!e.done && t > 0.7) { e.done = true; shockwave(e.x, e.y, 1); shockwave(e.x, e.y, -1); G.shake = 16; vibrate(120); }
      if (t > 1.3) e.attack = null;
    } else if (A === 'breath') {
      e.vx = 0; e.dir = sign(dx) || e.dir;
      if (t > 0.5 && t < 2.1) {
        e.breathT = (e.breathT || 0) - dt;
        if (e.breathT <= 0) {
          e.breathT = 0.04;
          const sx = e.x + e.dir * e.dw * 0.38, sy = e.y - e.dh * 0.72;
          const a = Math.atan2(p.y - 40 - sy, p.x - sx) + rnd(-0.12, 0.12);
          G.eshots.push({ type: 'flame', x: sx, y: sy, vx: Math.cos(a) * 480, vy: Math.sin(a) * 480, g: -60, r: 12, dmg: 6, life: 0.9, t: 0, big: true });
          Audio.sfx('flame', e.x);
        }
      }
      if (t > 2.4) e.attack = null;
    } else if (A === 'dive') {
      if (t < 0.6) { e.vy = -700; e.flyUp = true; e.vx = 0; }
      else if (t < 1.4) { e.vy = 0; e.y = Math.max(e.y, 120); e.vx = sign(p.x - e.x) * 260; }
      else if (!e.done) { e.done = true; e.vy = 1100; e.vx = 0; }
      if (e.done && e.onGround) { e.flyUp = false; shockwave(e.x, e.y, 1); shockwave(e.x, e.y, -1); G.shake = 14; e.attack = null; }
      if (t > 3.5) { e.flyUp = false; e.attack = null; }
    } else e.attack = null;
  }
  if (!d.procedural) {
    if (e.flyUp && e.attackT > 0.6 && e.attackT < 1.4) { e.x += e.vx * dt; e.x = clamp(e.x, lv.arena.x0 + 80, lv.w - 120); }
    else moveBody(lv, e, dt, 1900);
    e.x = clamp(e.x, lv.arena.x0 + 60, lv.w - 110);
    if (e.vx) e.walk += dt * Math.abs(e.vx) / 60;
  }
  if (!p.dead && overlap(box(e), box(p))) hurtPlayer(d.procedural ? 20 : 18, sign(p.x - e.x));
}
function shockwave(x, y, dir) { G.eshots.push({ type: 'shock', x: x + dir * 40, y: y - 2, vx: dir * 420, vy: 0, g: 0, r: 20, dmg: 18, life: 1.6, t: 0 }); }

function damageEnemy(e, dmg, kx, silent) {
  if (e.dead) return;
  e.hp -= dmg; e.flash = 0.1;
  const cy = e.y - e.h * 0.55;
  bleed(e.x, cy, silent ? 18 : 6, e.blood, kx);
  Audio.sfx(e.d.snd || 'hit', e.x);
  if (!e.boss && kx && e.d.ai !== 'shield') e.x += kx * 3;
  if (!e.alert && e.hp > 0 && !silent) setAlert(e);
  if (e.hp <= 0) {
    e.dead = true; e.deadT = 0; e.vx = kx * 120; e.vy = -200; e.fallDir = kx || -e.dir;
    G.kills++;
    const sc = silent ? e.score + 200 : e.score;
    G.score += sc; floater(e.x, e.y - e.h - 10, (silent ? L('silent') + ' ' : '') + '+' + sc, silent ? '#7dff9a' : '#ffd34d', silent ? 20 : 18);
    bleed(e.x, cy, e.boss ? 90 : 26, e.blood, kx);
    Audio.sfx(['crawler', 'flyer', 'spitter', 'wraith'].includes(e.kind) ? 'screech' : e.d.snd === 'clank' ? 'clank' : 'groan', e.x);
    G.hitstop = e.boss || e.d.elite ? 0.12 : 0.03;
    if (!e.boss) {
      const r = Math.random();
      const drop = r < 0.22 ? 'ammo' : r < 0.45 ? 'coin' : r < 0.53 ? 'potion_red' : r < 0.57 ? 'grenade' : null;
      if (e.d.elite) G.lv.pickups.push({ type: 'medkit', x: e.x, y: e.y - 30, taken: false, bob: 0 }, { type: 'w_' + pick(['smg', 'rifle', 'magnum']), x: e.x + 40, y: e.y - 30, taken: false, bob: 1 });
      else if (drop) G.lv.pickups.push({ type: drop, x: e.x, y: e.y - 30, taken: false, bob: 0 });
    } else {
      G.shake = 25; Audio.sfx('roar', e.x); vibrate(400);
      for (let i = 0; i < 8; i++) setTimeout(() => explosion(e.x + rnd(-80, 80), e.y - rnd(20, 200), true, false), i * 170);
      G.lv.gate.open = true; Audio.sfx('gate'); showMsg(L('gotkey'), 3);
      G.lv.enemies.forEach(x => { if (!x.boss && !x.dead) { x.dead = true; x.deadT = 0; bleed(x.x, x.y - 20, 12, x.blood); } });
      Audio.start(LEVELS[G.lv.n - 1].music);
    }
  }
}

// ================================================================ projectiles
function updateProjectiles(dt) {
  const lv = G.lv, p = G.player;
  for (const b of G.bullets) {
    b.px = b.x; b.py = b.y;
    const steps = 4;
    for (let i = 0; i < steps && b.life > 0; i++) {
      b.x += b.vx * dt / steps; b.y += b.vy * dt / steps;
      if (solidAt(lv, b.x, b.y)) { b.life = 0; sparks(b.x, b.y, 4); break; }
      for (const e of lv.enemies) {
        if (e.dead || !e.active || b.hit.includes(e)) continue;
        const eb = box(e);
        if (b.x > eb.l && b.x < eb.r && b.y > eb.t && b.y < eb.b) {
          const fromFront = sign(b.vx) !== e.dir;
          if (e.d.ai === 'shield' && fromFront && b.w !== 'magnum' && b.y < e.y - 6) { b.life = 0; sparks(b.x, b.y, 8, '#bfe0ff'); Audio.sfx('clank', e.x); if (!e.alert) setAlert(e); break; }
          damageEnemy(e, b.dmg, sign(b.vx));
          b.hit.push(e);
          if (b.pierce > 0) b.pierce--; else { b.life = 0; break; }
        }
      }
    }
    b.life -= dt;
  }
  G.bullets = G.bullets.filter(b => b.life > 0);

  const pb = box(p);
  for (const s of G.eshots) {
    s.t = (s.t || 0) + dt; s.life -= dt;
    if (s.homing) { const a = Math.atan2(p.y - 50 - s.y, p.x - s.x), sp = Math.hypot(s.vx, s.vy); const ca = Math.atan2(s.vy, s.vx); let da = a - ca; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; const na = ca + clamp(da, -2.2 * dt, 2.2 * dt); s.vx = Math.cos(na) * sp; s.vy = Math.sin(na) * sp; }
    s.vy += s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.type === 'shock') {
      s.y = s.y; // travels along the ground
      if (!groundBelow(lv, s.x, s.y) || solidAt(lv, s.x + sign(s.vx) * 10, s.y - 10)) s.life = 0;
      if ((s.t * 30 | 0) % 2 === 0) G.particles.push({ type: 'spark', x: s.x, y: s.y - 4, vx: rnd(-60, 60), vy: rnd(-260, -120), t: 0.3, life: 0.3, c: lv.cfg.theme === 'isles' ? '#9fe8ff' : '#ffb060', s: 3 });
      if (!p.dead && p.onGround && Math.abs(p.x - s.x) < 24 && p.state !== 'roll') hurtPlayer(s.dmg, sign(s.vx));
      continue;
    }
    if (s.type === 'rocket' && Math.random() < 0.6) G.particles.push({ type: 'smoke', x: s.x, y: s.y, vx: rnd(-20, 20), vy: rnd(-30, 0), t: 0.6, life: 0.6, s: rnd(8, 14) });
    const hitWall = solidAt(lv, s.x, s.y) || s.y > VH + 60;
    const hitP = !p.dead && s.x > pb.l - s.r && s.x < pb.r + s.r && s.y > pb.t - s.r && s.y < pb.b + s.r && p.state !== 'roll' && p.state !== 'mantle';
    if (hitWall || hitP || s.life <= 0) {
      s.dead = true;
      if (s.type === 'rocket' || s.type === 'fireball' || s.type === 'rock') explosion(s.x, s.y, s.type === 'rock', true, s.dmg);
      else if (hitP) {
        hurtPlayer(s.dmg, sign(s.vx));
        if (s.type === 'ice') p.slowT = 1.6;
      }
      if (s.type === 'acid' || s.type === 'ink' || s.type === 'spore') bleed(s.x, s.y, 6, s.type === 'acid' ? '#8bd13a' : s.type === 'ink' ? '#3a1a5a' : '#c43a6a');
      else if (s.type === 'bullet' || s.type === 'ice') sparks(s.x, s.y, 3, s.col);
    }
  }
  G.eshots = G.eshots.filter(s => !s.dead);

  for (const g of G.grenades) {
    g.t += dt; g.vy += 1500 * dt;
    const vxB = g.vx; moveX(lv, g, g.vx * dt); if (g.hitWall) g.vx = -vxB * 0.5;
    const vyB = g.vy; moveY(lv, g, g.vy * dt);
    if (g.onGround) { g.vy = -Math.abs(vyB) * 0.35; g.vx *= 0.7; if (Math.abs(g.vy) < 60) g.vy = 0; else Audio.sfx('clank', g.x); }
    if (g.t > 1.1) {
      g.dead = true;
      explosion(g.x, g.y - 10, false, false);
      for (const e of lv.enemies) {
        if (e.dead || !e.active) continue;
        const dd = Math.hypot(e.x - g.x, (e.y - e.h / 2) - g.y);
        if (dd < 140 + e.w / 2) damageEnemy(e, e.d.ai === 'shield' ? 10 : 7, sign(e.x - g.x));
      }
      G.player.noise = 0.4; G.player.noiseR = 700;
    }
  }
  G.grenades = G.grenades.filter(g => !g.dead);
}

function updateFx(dt) {
  const lv = G.lv;
  for (const q of G.particles) {
    q.t -= dt;
    if (q.type === 'blood' || q.type === 'spark') {
      q.vy += 1200 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.type === 'blood' && q.vy > 0 && solidAt(lv, q.x, q.y)) {
        q.t = 0;
        if (settings.gore && lv.decals.length < 140) lv.decals.push({ x: q.x, y: Math.floor(q.y / T) * T, w: q.s * rnd(1.5, 3), c: q.c });
      }
    } else if (q.type === 'shell') {
      q.vy += 1300 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += dt * 20;
      if (q.vy > 0 && solidAt(lv, q.x, q.y)) { q.y = Math.floor(q.y / T) * T - 1; if (!q.bounced) { q.vy = -q.vy * 0.35; q.vx *= 0.5; q.bounced = true; } else { q.vy = 0; q.vx = 0; } }
    } else if (q.type === 'smoke' || q.type === 'ember') { q.x += q.vx * dt; q.y += q.vy * dt; }
  }
  G.particles = G.particles.filter(q => q.t > 0);
  if (G.particles.length > 600) G.particles.splice(0, G.particles.length - 600);
  for (const f of G.floaters) { f.t -= dt; f.y -= 40 * dt; }
  G.floaters = G.floaters.filter(f => f.t > 0);
}

function updatePickups(dt) {
  const p = G.player;
  if (p.dead) return;
  const pb = box(p);
  for (const it of G.lv.pickups) {
    if (it.taken) continue;
    it.bob += dt;
    const r = it.type === 'coin' ? 18 : 26;
    const iy = it.y + Math.sin(it.bob * 3) * 4;
    if (it.x + r > pb.l && it.x - r < pb.r && iy + r > pb.t && iy - r < pb.b) {
      it.taken = true;
      const ty = it.type;
      if (ty === 'coin') { G.score += 10; floater(it.x, iy, '+10'); Audio.sfx('coin'); }
      else if (ty === 'crystal') { G.score += 50; floater(it.x, iy, '+50'); Audio.sfx('gem'); }
      else if (ty === 'potion_red') { p.hp = Math.min(p.maxHp, p.hp + 30); Audio.sfx('heal'); floater(it.x, iy, '+30', '#ff6b7a'); }
      else if (ty === 'medkit') { p.hp = Math.min(p.maxHp, p.hp + 60); Audio.sfx('heal'); floater(it.x, iy, '+60', '#ff6b7a'); }
      else if (ty === 'potion_blue') { G.lives++; Audio.sfx('power'); showMsg(L('life')); }
      else if (ty === 'grenade') { p.grenades += 3; Audio.sfx('power'); showMsg(L('grenades') + ' +3'); }
      else if (ty === 'ammo') {
        let any = false;
        for (const w of ['smg', 'rifle', 'magnum']) if (p.owned[w]) { p.ammo[w] = Math.min(WEAPONS[w].max, p.ammo[w] + Math.ceil(WEAPONS[w].give * 0.5)); any = true; }
        if (!any) { p.owned.smg = true; p.ammo.smg += 60; }
        p.grenades++; Audio.sfx('reload'); showMsg(L('ammo') + ' +', 1);
      } else if (ty.startsWith('w_')) {
        const w = ty.slice(2);
        p.owned[w] = true; p.ammo[w] = Math.min(WEAPONS[w].max, p.ammo[w] + WEAPONS[w].give); if (p.mag[w] <= 0) { const t = Math.min(WEAPONS[w].mag, p.ammo[w]); p.mag[w] = t; p.ammo[w] -= t; } p.weapon = w; p.reloadT = 0;
        Audio.sfx('power'); Audio.sfx('reload'); showMsg(L('weapons')[w] + '!');
      }
      sparks(it.x, iy, 8, '#ffe9a0');
    }
  }
  for (const c of G.lv.checkpoints) {
    if (!c.active && p.x > c.x - 20) { c.active = true; Audio.sfx('checkpoint'); showMsg(L('checkpoint'), 1.5); p.hp = Math.min(p.maxHp, p.hp + 25); }
  }
  const g = G.lv.gate;
  if (g.open) g.openT = Math.min(1, g.openT + dt * 0.8);
  if (!(g.open && g.openT > 0.55) && p.x + p.w / 2 > g.x + 6) { p.x = g.x + 6 - p.w / 2; if (p.vx > 0) p.vx = 0; }
  if (g.open && g.openT > 0.55 && p.x > g.x + T * 0.8) levelComplete();
}
