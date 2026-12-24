# Parasite X II — actors: player, weapons, enemies, bosses, projectiles, effects
extends "res://scripts/world.gd"

# overridden in main.gd
func set_scene(_s: String) -> void: pass
func show_msg(_m: String, _t: float = 2.2) -> void: pass
func level_complete() -> void: pass

# ================================================================ weapons
const WEAPONS := {
	"pistol": {"img": "i_pistol", "mag": 12, "reload": 1.0, "rate": 0.24, "dmg": 1.0, "speed": 1100.0, "spread": 0.02, "sfx": "pistol", "size": 0.22, "shake": 2.0, "noise": 330.0, "max": 0, "give": 0, "pierce": 0},
	"smg": {"img": "i_smg", "mag": 32, "reload": 1.3, "rate": 0.075, "dmg": 0.7, "speed": 1150.0, "spread": 0.085, "sfx": "smg", "size": 0.16, "shake": 1.5, "noise": 420.0, "max": 300, "give": 120, "pierce": 0},
	"rifle": {"img": "i_rifle", "mag": 30, "reload": 1.5, "rate": 0.11, "dmg": 1.35, "speed": 1300.0, "spread": 0.035, "sfx": "rifle", "size": 0.125, "shake": 2.5, "noise": 480.0, "max": 240, "give": 90, "pierce": 0},
	"magnum": {"img": "i_pistol2", "mag": 6, "reload": 1.7, "rate": 0.55, "dmg": 5.0, "speed": 1600.0, "spread": 0.0, "sfx": "magnum", "size": 0.27, "shake": 7.0, "noise": 650.0, "max": 48, "give": 18, "pierce": 3}
}
const WEAPON_ORDER := ["pistol", "smg", "rifle", "magnum"]

# ================================================================ enemy catalogue
const ED := {
	"merc": {"spr": "s0", "ai": "gunner", "hp": 4, "gun": {"burst": 3, "int": 0.12, "cd": 1.6, "dmg": 8}},
	"blue": {"spr": "s1", "ai": "gunner", "hp": 7, "gun": {"burst": 4, "int": 0.1, "cd": 1.8, "dmg": 8, "col": "#7fc8ff"}},
	"ghillie": {"spr": "s2", "ai": "sniper", "hp": 3, "vision": 680},
	"ninja": {"spr": "s3", "ai": "melee", "hp": 4, "speed": 200, "dmg": 16, "dash": true},
	"minigun": {"spr": "s4", "ai": "gunner", "hp": 13, "speed": 45, "gun": {"burst": 16, "int": 0.06, "cd": 2.4, "dmg": 5, "spread": 0.13}},
	"hood": {"spr": "s5", "ai": "sniper", "hp": 4, "vision": 700, "laserCol": "#c46bff"},
	"arctic": {"spr": "s6", "ai": "gunner", "hp": 5, "gun": {"burst": 3, "int": 0.12, "cd": 1.5, "dmg": 8}},
	"toxic": {"spr": "s7", "ai": "gunner", "hp": 5, "gun": {"burst": 2, "int": 0.35, "cd": 2.2, "dmg": 11, "proj": "acid"}},
	"officer": {"spr": "s8", "ai": "gunner", "hp": 8, "call": 750, "gun": {"burst": 5, "int": 0.09, "cd": 1.8, "dmg": 7, "col": "#8fd8ff"}},
	"bazooka": {"spr": "s9", "ai": "gunner", "hp": 6, "face": -1, "range": 650, "gun": {"burst": 1, "int": 0.1, "cd": 3.2, "dmg": 24, "proj": "rocket"}},
	"flamer": {"spr": "s10", "ai": "gunner", "hp": 7, "range": 230, "gun": {"burst": 22, "int": 0.045, "cd": 2.2, "dmg": 3, "proj": "flame"}},
	"ice": {"spr": "s11", "ai": "gunner", "hp": 5, "gun": {"burst": 3, "int": 0.14, "cd": 1.8, "dmg": 7, "proj": "ice"}},
	"shadow": {"spr": "s12", "ai": "gunner", "hp": 5, "vision": 300, "gun": {"burst": 3, "int": 0.1, "cd": 1.5, "dmg": 9, "col": "#c070ff"}},
	"drone": {"spr": "s13", "ai": "gunner", "hp": 5, "gun": {"burst": 4, "int": 0.1, "cd": 1.7, "dmg": 7}},
	"sniper": {"spr": "s14", "ai": "sniper", "hp": 3, "vision": 700},
	"medic": {"spr": "s15", "ai": "gunner", "hp": 5, "heals": true, "gun": {"burst": 2, "int": 0.15, "cd": 2, "dmg": 7}},
	"riot": {"spr": "s16", "ai": "shield", "hp": 10, "speed": 70, "dmg": 18},
	"royal": {"spr": "s17", "ai": "gunner", "hp": 8, "gun": {"burst": 4, "int": 0.1, "cd": 1.6, "dmg": 8, "col": "#e080ff"}},
	"venom": {"spr": "s18", "ai": "gunner", "hp": 6, "gun": {"burst": 2, "int": 0.3, "cd": 2, "dmg": 11, "proj": "acid"}},
	"desert": {"spr": "s19", "ai": "gunner", "hp": 4, "gun": {"burst": 3, "int": 0.13, "cd": 1.7, "dmg": 8}},
	"orc": {"spr": "m1", "ai": "melee", "hp": 9, "h": 118, "speed": 95, "dmg": 20, "blood": "#a01010"},
	"skeleton": {"spr": "m2", "ai": "melee", "hp": 3, "speed": 115, "dmg": 12, "blood": "#ddd6c0", "snd": "clank"},
	"demon": {"spr": "m3", "ai": "melee", "hp": 12, "h": 120, "speed": 85, "dmg": 20, "fire": true},
	"wraith": {"spr": "m4", "ai": "ghost", "hp": 4, "dmg": 12, "blood": "#7ff0ff"},
	"samurai": {"spr": "m13", "ai": "melee", "hp": 8, "speed": 150, "dmg": 22, "dash": true},
	"viking": {"spr": "m14", "ai": "melee", "hp": 9, "speed": 100, "dmg": 20, "axe": true},
	"mage": {"spr": "m15", "ai": "caster", "hp": 6},
	"cyber": {"spr": "m16", "ai": "melee", "hp": 8, "speed": 150, "dmg": 18, "dash": true},
	"paladin": {"spr": "m17", "ai": "shield", "hp": 12, "speed": 75, "dmg": 20},
	"pirate": {"spr": "m18", "ai": "gunner", "hp": 5, "gun": {"burst": 1, "int": 0.1, "cd": 1.1, "dmg": 13}},
	"agent": {"spr": "m19", "ai": "gunner", "hp": 6, "gun": {"burst": 3, "int": 0.09, "cd": 1.4, "dmg": 8, "col": "#7fe0ff"}},
	"general": {"spr": "m12", "ai": "gunner", "hp": 38, "h": 120, "elite": true, "call": 900, "gun": {"burst": 8, "int": 0.08, "cd": 1.4, "dmg": 8}},
	"king": {"spr": "m11", "ai": "melee", "hp": 40, "h": 125, "elite": true, "speed": 110, "dmg": 24, "dash": true, "summon": "skeleton"},
	"deathknight": {"spr": "m9", "ai": "melee", "hp": 50, "h": 128, "elite": true, "speed": 125, "dmg": 26, "dash": true, "fire": true, "blood": "#7ff0ff"},
	"lich": {"spr": "m10", "ai": "caster", "hp": 55, "h": 150, "elite": true, "summon": "skeleton", "blood": "#c46bff"},
	"crawler": {"ai": "crawler", "hp": 3, "blood": "#9a2bd0"},
	"flyer": {"ai": "flyer", "hp": 2, "blood": "#9a2bd0"},
	"spitter": {"ai": "spitter", "hp": 4, "blood": "#8bd13a"},
	"werewolf": {"spr": "m0", "ai": "boss", "hp": 70, "h": 190, "blood": "#a01010", "attacks": ["charge", "leap", "leap", "howl"]},
	"kraken": {"spr": "m8", "ai": "boss", "hp": 90, "h": 215, "blood": "#9a2bd0", "attacks": ["tentacle", "ink", "tentacle", "spawnfly"]},
	"golem": {"spr": "m7", "ai": "boss", "hp": 110, "h": 225, "blood": "#8a8a7a", "attacks": ["pound", "rock", "pound", "charge"]},
	"dragon": {"spr": "m6", "ai": "boss", "hp": 130, "h": 250, "blood": "#a01010", "attacks": ["breath", "fireballs", "dive", "breath"]},
	"host": {"ai": "boss", "hp": 150, "blood": "#b8183a", "attacks": ["spores", "tentacle", "spawn", "spores", "tentacle"], "procedural": true}
}
const BOSS_NAMES := {
	"en": {"werewolf": "THE BLOOD WOLF", "kraken": "THE ABYSS KRAKEN", "golem": "THE STONE GOLEM", "dragon": "THE CRIMSON DRAGON", "host": "THE MOTHER HOST", "general": "THE GENERAL", "king": "THE MAD KING", "deathknight": "THE DEATH KNIGHT", "lich": "THE LICH KING"},
	"ar": {"werewolf": "الذئب الدموي", "kraken": "كراكن الهاوية", "golem": "العملاق الحجري", "dragon": "التنين القرمزي", "host": "الأم المضيفة", "general": "الجنرال", "king": "الملك المجنون", "deathknight": "فارس الموت", "lich": "ملك الأموات"}
}
func boss_name(k: String) -> String:
	var tbl: Dictionary = BOSS_NAMES.get(settings.lang, BOSS_NAMES.en)
	return tbl.get(k, k)
const HUMANOID := ["gunner", "sniper", "melee", "shield", "caster"]

func make_enemy(kind: String, x: float, y: float):
	if not ED.has(kind): return null
	var d: Dictionary = ED[kind]
	var diff: int = settings.difficulty
	var hpM: float = [0.7, 1.0, 1.35][diff]
	var e := TY.Enemy.new()
	e.kind = kind
	e.d = d
	e.ai = d.ai
	e.x = x
	e.y = y
	e.lastX = x
	e.homeX = x
	e.dir = -1.0 if randf() < 0.5 else 1.0
	e.t = randf() * 10.0
	e.hp = ceilf(d.hp * hpM)
	e.maxHp = e.hp
	e.cd = rnd(0.6, 1.6)
	e.elite = d.get("elite", false)
	e.blood = hx(d.get("blood", "#b00d1a"))
	e.score = 1500 if e.elite else (5000 if e.ai == "boss" else int(round(80 + d.hp * 20)))
	e.speed = d.get("speed", 0)
	e.dmg = d.get("dmg", 10)
	if d.has("spr"):
		var m: Array = ENEMY_META[d.spr]
		e.spr = d.spr
		e.dh = d.get("h", 100 if d.spr.begins_with("s") else 108)
		var sc: float = e.dh / float(m[1])
		e.dw = m[0] * sc
		e.tip = Vector2(m[2], m[3])
		e.hasTip = true
		e.face = d.get("face", 1)
		e.w = minf(46.0, e.dw * 0.55)
		e.h = e.dh * 0.92
	if e.ai == "crawler":
		e.w = 52
		e.h = 38
		e.speed = rnd(60, 95) * [0.8, 1.0, 1.25][diff]
		e.dmg = 14
	if e.ai == "spitter":
		e.w = 44
		e.h = 70
		e.dmg = 12
	if e.ai == "flyer" or e.ai == "ghost":
		e.baseY = y
		e.dmg = d.get("dmg", 10)
	if e.ai == "flyer":
		e.w = 46
		e.h = 34
	if e.ai == "boss":
		e.boss = true
		e.dir = -1.0
		e.cd = 2.0
		e.phase = 1
		e.score = 5000
		if d.get("procedural", false):
			e.w = 150
			e.h = 210
		else:
			e.w = minf(e.dw * 0.6, 130.0)
	if e.elite: e.w = minf(54.0, e.dw * 0.55)
	return e

# ================================================================ effects
func part(type: String, x: float, y: float, vx: float, vy: float, t: float, life: float, c: Color = Color.WHITE, s: float = 1.0):
	var q := TY.Particle.new()
	q.type = type
	q.x = x
	q.y = y
	q.vx = vx
	q.vy = vy
	q.t = t
	q.life = life
	q.c = c
	q.s = s
	G.particles.push_back(q)
	return q
const GOLD := Color(1.0, 0.824, 0.478)
func bleed(x: float, y: float, n: int, col: Color, dir: float = 0.0) -> void:
	if not settings.gore and col != GOLD:
		col = GOLD
		n = ceili(n / 3.0)
	for i in n: part("blood", x, y, rnd(-200, 200) + dir * rnd(60, 260), rnd(-380, 40), rnd(0.5, 1.1), 1.1, col, rnd(2, 5.5))
func sparks(x: float, y: float, n: int, col: Color = GOLD) -> void:
	for i in n: part("spark", x, y, rnd(-260, 260), rnd(-320, 60), rnd(0.2, 0.5), 0.5, col, rnd(1.5, 3))
func dust(x: float, y: float, k: float) -> void: part("dust", x, y - 10, 0, 0, 0.4, 0.4, Color.WHITE, 0.35 * k + 0.2)
func explosion(x: float, y: float, big: bool, hurts_player: bool, dmg: float = 22.0) -> void:
	part("boom", x, y, 0, 0, 0.6, 0.6, Color.WHITE, 1.7 if big else 1.15)
	for i in 22: part("spark", x, y, rnd(-460, 460), rnd(-560, 100), rnd(0.3, 0.8), 0.8, hx("#ffcc55") if i % 2 else hx("#ff6633"), rnd(2, 4.5))
	for i in 6: part("smoke", x + rnd(-30, 30), y + rnd(-30, 10), rnd(-30, 30), rnd(-60, -20), rnd(0.8, 1.4), 1.4, Color.WHITE, rnd(30, 55))
	G.shake = maxf(G.shake, 18.0 if big else 11.0)
	G.flash = maxf(G.flash, 0.35 if big else 0.2)
	sfx("explode", x)
	vibrate(90)
	if hurts_player:
		var p = G.player
		if hyp(p.x - x, p.y - 40 - y) < (120.0 if big else 90.0): hurt_player(dmg, sgn(p.x - x))
func floater(x: float, y: float, txt: String, c: Color = Color(1, 0.827, 0.302), size: float = 18.0) -> void:
	G.floaters.push_back({"x": x, "y": y, "txt": txt, "t": 1.1, "c": c, "size": size})
func later(sec: float, fn: Callable) -> void: G.timers.push_back([sec, fn])

# ================================================================ player
func make_player(x: float, y: float):
	var p := TY.Player.new()
	p.x = x
	p.y = y
	p.respawnX = x
	p.respawnY = y
	return p
func hurt_player(dmg: float, dir: float) -> void:
	var p = G.player
	if p.dead or p.inv > 0 or p.state == "roll" or p.state == "mantle": return
	dmg = round(dmg * [0.6, 1.0, 1.4][settings.difficulty])
	if not settings.infHealth: p.hp -= dmg
	p.inv = 1.0
	p.hurtT = 0.3
	p.meleeT = 0.0
	p.reloadT = 0.0
	p.vx = dir * 240
	p.vy = minf(p.vy, -280.0)
	p.state = "normal"
	p.crouch = false
	p.h = 84
	G.shake = maxf(G.shake, 8.0)
	G.hurtFlash = 0.4
	vibrate(70)
	sfx("hurt")
	bleed(p.x, p.y - 55, 10, hx("#b00d1a"), dir)
	floater(p.x, p.y - 100, "∞" if settings.infHealth else "-" + str(int(dmg)), hx("#ff4d5e"))
	if p.hp <= 0: kill_player(false)
func kill_player(pit: bool) -> void:
	var p = G.player
	if p.dead: return
	if settings.infHealth and not pit:
		p.hp = p.maxHp
		return
	p.hp = 0
	p.dead = true
	p.deadT = 0.0
	p.vx = 0.0
	p.inv = 0.0
	sfx("die")
	vibrate(300)
	if not settings.infHealth: G.lives -= 1
func respawn() -> void:
	var p = G.player
	var cpx: float = p.respawnX
	var cpy: float = p.respawnY
	for c in G.lv.checkpoints:
		if c.active:
			cpx = c.x
			cpy = c.y
	p.x = cpx
	p.y = cpy - 1
	p.vx = 0.0
	p.vy = 0.0
	p.hp = p.maxHp
	p.dead = false
	p.deadT = 0.0
	p.inv = 2.0
	p.state = "normal"
	p.hurtT = 0.0
	p.crouch = false
	p.h = 84
	G.cam = clampf(cpx - VWW() * 0.4, 0, G.lv.w - VWW())
	G.eshots = []
	for e in G.lv.enemies:
		if not e.boss:
			e.alert = false
			e.alertT = 0.0
			e.burstLeft = 0
func can_stand(p) -> bool:
	var row := floori((p.y - 84) / T)
	for c in range(floori((p.x - p.w / 2) / T), floori((p.x + p.w / 2 - 0.01) / T) + 1):
		if is_solid(G.lv, c, row): return false
	return true
func update_ladder(p, dt: float, mx: float, ay: float) -> void:
	var lv = G.lv
	var cx: float = p.ladderC * T + T / 2.0
	p.x = lerpf(p.x, cx + p.dir * 10, 0.35)
	p.vy = ay * 165
	p.vx = 0.0
	if ay != 0.0: p.climbT += dt
	p.y += p.vy * dt
	var rowFeet := floori((p.y - 2) / T)
	if ay < 0 and not is_ladder(lv, p.ladderC, rowFeet) and not is_ladder(lv, p.ladderC, floori((p.y - 30) / T)):
		var topRow := rowFeet + 1
		var side: float = 1.0 if is_solid(lv, p.ladderC + 1, topRow) else (-1.0 if is_solid(lv, p.ladderC - 1, topRow) else p.dir)
		p.y = topRow * T
		p.x = cx + side * (T / 2.0 + p.w / 2 + 2)
		p.dir = side
		p.state = "normal"
		p.vy = 0.0
		p.onGround = true
		return
	if ay > 0 and solid_at(lv, p.x, p.y + 2):
		p.y = floori((p.y + 2) / T) * T
		p.state = "normal"
		p.onGround = true
		return
	if not is_ladder(lv, p.ladderC, rowFeet) and not is_ladder(lv, p.ladderC, floori((p.y - 40) / T)):
		p.state = "normal"
		return
	if in_jump_pressed():
		p.state = "normal"
		p.vy = -520.0
		p.vx = (mx if mx != 0.0 else p.dir) * 200
		if mx != 0.0: p.dir = mx
		sfx("jump")
		return
	if mx != 0.0: p.dir = mx
	if ay != 0.0 and fmod(p.climbT, 0.36) < dt: sfx("step")
func try_mantle(p, dir: float) -> bool:
	var lv = G.lv
	var wc: int = floori((p.x + p.w / 2 + 2) / T) if dir > 0 else floori((p.x - p.w / 2 - 2) / T)
	for row in range(1, ROWS):
		if is_solid(lv, wc, row) and not is_solid(lv, wc, row - 1):
			var ledgeY := float(row * T)
			if ledgeY >= p.y - p.h - 40 and ledgeY <= p.y - 20 and not is_solid(lv, wc, row - 2):
				p.state = "mantle"
				p.stateT = 0.0
				p.mantleFrom = Vector2(p.x, p.y)
				p.mantleTo = Vector2((wc * T + p.w / 2 + 4) if dir > 0 else ((wc + 1) * T - p.w / 2 - 4), ledgeY)
				p.vx = 0.0
				p.vy = 0.0
				sfx("roll")
				return true
	return false
func shoulder(p) -> Vector2:
	if p.crouch: return Vector2(p.x + p.dir * 6, p.y - 52)
	if not p.onGround: return Vector2(p.x + p.dir * 6, p.y - 66)
	return Vector2(p.x + p.dir * 6, p.y - 80)
func aim_tilt(p) -> float:
	var a0 := 0.0 if p.dir > 0 else PI
	return clampf(wrap_angle(p.aimA - a0) * p.dir, -1.2, 1.2)
func spr_tips(anim: String) -> Array:
	var s: Dictionary = SPR.get(anim, {})
	return s.get("tips", [])
# muzzle position from the measured gun tip of the current animation frame
func muzzle(p) -> Vector2:
	var s := shoulder(p)
	var anim: String = p.anim
	var f: int = p.f
	var tips := spr_tips(anim)
	if tips.is_empty():
		anim = "crouch" if p.crouch else ("jumpshoot" if not p.onGround else "aim")
		f = 0
		tips = spr_tips(anim)
	var tpp: Array = tips[mini(f, tips.size() - 1)]
	var ox: float = tpp[0]
	var oy: float = -tpp[1]
	var t := aim_tilt(p)
	if absf(t) > 0.05:
		var sxo: float = (s.x - p.x) * p.dir
		var syo: float = s.y - p.y
		var rx := ox - sxo
		var ry := oy - syo
		var c := cos(t * 0.85)
		var si := sin(t * 0.85)
		ox = sxo + rx * c - ry * si
		oy = syo + rx * si + ry * c
	return Vector2(p.x + p.dir * ox, p.y + oy)
func spr_n(anim: String) -> int: return int(SPR[anim].n)
func set_pose(p, a: String, f: int, dt: float) -> void:
	if a != p.anim:
		p.prevAnim = p.anim
		p.prevF = p.f
		p.blendT = 0.09
	if p.blendT > 0: p.blendT -= dt
	p.anim = a
	p.f = f
func update_pose(p, dt: float) -> void:
	var shooting: bool = p.gunT > 0 or in_shoot_held()
	var sp: float = absf(p.vx)
	if p.dead: set_pose(p, "die", mini(16, floori(p.deadT * 12)), dt)
	elif p.state == "mantle": set_pose(p, "mantle", mini(9, floori(p.stateT / 0.55 * 10)), dt)
	elif p.state == "roll": set_pose(p, "roll", mini(18, floori(p.stateT / 0.55 * 19)), dt)
	elif p.state == "slide": set_pose(p, "slide", mini(22, floori(p.stateT / 0.75 * 23)), dt)
	elif p.state == "kick": set_pose(p, "kick", mini(14, floori(p.stateT / 0.5 * 15)), dt)
	elif p.state == "ladder": set_pose(p, "ladder", floori(p.climbT * 11) % spr_n("ladder"), dt)
	elif p.hurtT > 0: set_pose(p, "hurt", mini(4, floori((0.3 - p.hurtT) / 0.3 * 5)), dt)
	elif p.crouch:
		if p.reloadT > 0: set_pose(p, "reload", clampi(floori((1 - p.reloadT / p.reloadDur) * 29), 0, 29), dt)
		else: set_pose(p, "crouch", floori(p.animT * 8) % spr_n("crouch"), dt)
	elif not p.onGround:
		if shooting and p.reloadT <= 0: set_pose(p, "jumpshoot", clampi(floori((p.vy + 800) / 1600 * 13), 0, 13), dt)
		else:
			var f := 0
			if p.vy < -500: f = 2 + floori(p.animT * 12) % 2
			elif p.vy < -150: f = 4
			elif p.vy < 150: f = 6 + floori(p.animT * 8) % 2
			else: f = 9 + mini(2, floori(p.vy / 300))
			set_pose(p, "jump", f, dt)
	elif p.landT > 0 and sp < 60: set_pose(p, "jump", 12 + mini(4, floori((0.16 - p.landT) / 0.16 * 5)), dt)
	elif shooting and p.reloadT <= 0 and sp > 40:
		p.cycle += dt * 14 * clampf(sp / 285, 0.45, 1.1)
		set_pose(p, "runshoot", floori(p.cycle) % spr_n("runshoot"), dt)
	elif shooting and p.reloadT <= 0: set_pose(p, "aim", floori(p.animT * 8) % spr_n("aim"), dt)
	elif sp > 175:
		p.cycle += dt * 13 * clampf(sp / 285, 0.6, 1.15)
		set_pose(p, "run", floori(p.cycle) % spr_n("run"), dt)
	elif sp > 25:
		p.cycle += dt * 15 * clampf(sp / 140, 0.5, 1.3)
		set_pose(p, "walk", floori(p.cycle) % spr_n("walk"), dt)
	else: set_pose(p, "idle", floori(p.animT * 8) % spr_n("idle"), dt)
func in_shadow_at(x: float) -> bool:
	for s in G.lv.shadows:
		if x > s.x and x < s.y: return true
	return false
func w_of(p) -> Dictionary: return WEAPONS[p.weapon]
func start_reload(p) -> void:
	var Wr := w_of(p)
	if p.reloadT > 0 or settings.infAmmo or p.mag[p.weapon] >= Wr.mag: return
	if p.weapon != "pistol" and p.ammo[p.weapon] <= 0: return
	p.reloadT = Wr.reload
	p.reloadDur = Wr.reload
	sfx("reload")

func update_player(dt: float) -> void:
	var p = G.player
	var lv = G.lv
	p.animT += dt
	if p.inv > 0: p.inv -= dt
	if p.hurtT > 0: p.hurtT -= dt
	if p.rollCd > 0: p.rollCd -= dt
	if p.fireCd > 0: p.fireCd -= dt
	if p.gunT > 0: p.gunT -= dt
	if p.landT > 0: p.landT -= dt
	if p.slowT > 0: p.slowT -= dt
	if p.noise > 0: p.noise -= dt
	update_pose(p, dt)
	p.recoil *= pow(0.001, dt)
	if p.dead:
		p.deadT += dt
		p.vx *= 0.9
		move_body(lv, p, dt)
		if p.deadT > 1.7:
			if G.lives > 0 or settings.infHealth: respawn()
			else:
				progress.best = maxi(progress.best, G.score)
				save_progress()
				set_scene("gameover")
		return
	if p.y > VH + 120:
		kill_player(true)
		p.deadT = 0.8
		return
	var mx := in_move_x()
	var ay := in_aim_y()
	if in_jump_pressed(): p.jumpBuf = 0.14
	else: p.jumpBuf -= dt
	p.inShadow = in_shadow_at(p.x)

	if p.state == "ladder":
		update_ladder(p, dt, mx, ay)
		return
	if ay != 0.0 and p.state == "normal" and p.hurtT <= 0:
		var lc := floori(p.x / T)
		var rowFeet := floori((p.y - 2) / T)
		var rowBelow := floori((p.y + 4) / T)
		if (ay < 0 and (is_ladder(lv, lc, rowFeet) or is_ladder(lv, lc, floori((p.y - 40) / T)))) or (ay > 0 and p.onGround and is_ladder(lv, lc, rowBelow)):
			p.state = "ladder"
			p.ladderC = lc
			p.crouch = false
			p.h = 84
			p.vx = 0.0
			p.vy = 0.0
			p.climbT = 0.0
			if ay > 0: p.y += 6
			return

	if p.state == "mantle":
		p.stateT += dt
		var D := 0.55
		var k := clampf(p.stateT / D, 0, 1)
		var a: Vector2 = p.mantleFrom
		var b: Vector2 = p.mantleTo
		if k < 0.6:
			var q := k / 0.6
			p.x = a.x + (b.x - a.x) * 0.25 * q
			p.y = lerpf(a.y, b.y, 1 - (1 - q) * (1 - q))
		else:
			var q2 := (k - 0.6) / 0.4
			p.x = lerpf(a.x + (b.x - a.x) * 0.25, b.x, q2)
			p.y = b.y
		if k >= 1:
			p.state = "normal"
			p.vy = 0.0
			p.vx = p.dir * 60
			p.onGround = true
		return

	# crouch
	var wantCrouch: bool = p.onGround and ay > 0 and p.state == "normal" and not (p.prevAy <= 0 and absf(p.vx) > 200)
	if wantCrouch and not p.crouch:
		p.crouch = true
		p.h = 54
	elif not wantCrouch and p.crouch and can_stand(p):
		p.crouch = false
		p.h = 84

	if p.state == "roll" or p.state == "slide":
		p.stateT += dt
		var D2 := 0.55 if p.state == "roll" else 0.75
		p.vx = p.dir * (470.0 if p.state == "roll" else 520.0) * maxf(0.15, 1 - p.stateT / D2)
		if p.state == "slide":
			if int(p.stateT * 20) % 2 == 0: dust(p.x - p.dir * 20, p.y, 0.4)
			for e in lv.enemies:
				if not e.dead and e.active and not e.boss and not e.hitBySlide and overlap(box(e), box(p)):
					e.hitBySlide = true
					damage_enemy(e, 2, p.dir, false)
					e.x += p.dir * 30
		if p.stateT > D2:
			for e in lv.enemies: e.hitBySlide = false
			p.state = "normal"
			if can_stand(p): p.h = 84
			else:
				p.crouch = true
				p.h = 54
	elif p.state == "kick":
		p.stateT += dt
		p.vx *= pow(0.02, dt)
		if not p.meleeHit and p.stateT > 0.2:
			p.meleeHit = true
			var hb := Rect2(minf(p.x, p.x + p.dir * 96), p.y - 95, 96, 75)
			var any := false
			for e in lv.enemies:
				if e.dead or not e.active or not overlap(hb, box(e)): continue
				any = true
				var behind: bool = sgn(p.x - e.x) != e.dir
				if not e.alert and behind and not e.boss and not e.elite:
					e.hp = 0
					damage_enemy(e, 0, p.dir, true)
				else:
					damage_enemy(e, 4, p.dir, false)
					if not e.boss:
						e.x += p.dir * 26
						e.vy = -220.0
				sfx("stab", e.x)
				G.hitstop = maxf(G.hitstop, 0.05)
			if any:
				G.shake = maxf(G.shake, 6.0)
				vibrate(40)
		if p.stateT > 0.5: p.state = "normal"
	else:
		p.walking = in_walking()
		var speedMul: float = (0.55 if p.slowT > 0 else 1.0) * (0.38 if p.crouch else 1.0) * (0.5 if p.walking else 1.0)
		var accel := 2600.0 if p.onGround else 1600.0
		var maxV := 285.0 * speedMul
		if mx != 0.0 and p.hurtT <= 0:
			p.vx += mx * accel * dt
			p.dir = mx
		if mx == 0.0 or absf(p.vx) > maxV:
			var fr := 2400.0 if p.onGround else 500.0
			var over: float = absf(p.vx) - (maxV if mx != 0.0 else 0.0)
			p.vx -= sgn(p.vx) * minf(maxf(0.0, over), fr * dt)
		if p.onGround: p.coyote = 0.1
		else: p.coyote -= dt
		if p.jumpBuf > 0 and p.coyote > 0 and can_stand(p):
			p.vy = -800.0
			p.coyote = 0.0
			p.jumpBuf = 0.0
			p.onGround = false
			p.airT = 0.0
			p.crouch = false
			p.h = 84
			sfx("jump")
			dust(p.x, p.y, 0.6)
		if not in_jump_held() and p.vy < -300: p.vy += 2600 * dt
		if ay > 0 and p.prevAy <= 0 and p.onGround and absf(p.vx) > 200 and p.rollCd <= 0:
			p.state = "slide"
			p.stateT = 0.0
			p.rollCd = 0.5
			p.h = 44
			p.crouch = false
			sfx("roll")
		if in_roll_pressed() and p.rollCd <= 0 and p.onGround:
			p.state = "roll"
			p.stateT = 0.0
			p.rollCd = 0.65
			p.h = 48
			p.crouch = false
			p.meleeT = 0.0
			if mx != 0.0: p.dir = mx
			sfx("roll")
			dust(p.x, p.y, 1)

	# ---- aiming
	var ax: float = p.dir
	var ayv := 0.0
	if ay < 0:
		ax = p.dir * 0.75 if mx != 0.0 else 0.0001 * p.dir
		ayv = -0.66 if mx != 0.0 else -1.0
	elif ay > 0 and not p.onGround:
		ax = p.dir * 0.75 if mx != 0.0 else 0.0001 * p.dir
		ayv = 0.66 if mx != 0.0 else 1.0
	var target := atan2(ayv, ax)
	if ayv == 0.0:
		var s := shoulder(p)
		var bestA := 0.0
		var found := false
		var bd := 1e9
		for e in lv.enemies:
			if e.dead or not e.active: continue
			var ex: float = e.x
			var ey: float = e.y - e.h * 0.5
			var dx := ex - s.x
			var dy := ey - s.y
			if dx * p.dir <= 10 or absf(dx) > 600 or absf(dy) > 190: continue
			var dd := hyp(dx, dy)
			if dd < bd and line_of_sight(lv, s.x, s.y, ex, ey):
				bd = dd
				bestA = atan2(dy, absf(dx))
				found = true
		if found:
			var cl := clampf(bestA, -0.62, 0.62)
			target = atan2(sin(cl), p.dir * cos(cl))
	p.aimA += wrap_angle(target - p.aimA) * minf(1.0, dt * 18)

	# ---- weapons
	if in_swap_pressed():
		var owned := []
		for w in WEAPON_ORDER:
			if p.owned.get(w, false) and (w == "pistol" or p.ammo.get(w, 0) + p.mag[w] > 0 or settings.infAmmo): owned.push_back(w)
		var i := owned.find(p.weapon)
		p.weapon = owned[(i + 1) % owned.size()]
		p.reloadT = 0.0
		sfx("reload")
		show_msg(L("weapons")[p.weapon], 0.9)
	var canAct: bool = p.state == "normal" and p.hurtT <= 0
	if p.reloadT > 0:
		p.reloadT -= dt
		if p.reloadT <= 0:
			var Wr := w_of(p)
			var need: int = Wr.mag - p.mag[p.weapon]
			var take: int = need if p.weapon == "pistol" else mini(need, p.ammo[p.weapon])
			p.mag[p.weapon] += take
			if p.weapon != "pistol": p.ammo[p.weapon] -= take
			sfx("click")
	if in_reload_pressed(): start_reload(p)
	if not in_shoot_held(): p.idleGunT += dt
	else: p.idleGunT = 0.0
	if p.idleGunT > 1.6 and p.mag[p.weapon] < w_of(p).mag * 0.4: start_reload(p)
	if in_shoot_held() and p.fireCd <= 0 and canAct and p.meleeT <= 0 and p.reloadT <= 0:
		if not settings.infAmmo and p.mag[p.weapon] <= 0:
			if p.weapon != "pistol" and p.ammo[p.weapon] <= 0:
				p.weapon = "pistol"
				sfx("empty")
			else:
				start_reload(p)
				p.fireCd = 0.2
		else:
			var Wc := w_of(p)
			p.fireCd = Wc.rate
			p.gunT = 0.5
			p.recoil = 1.0
			if not settings.infAmmo: p.mag[p.weapon] -= 1
			var m := muzzle(p)
			var a2: float = p.aimA + rnd(-Wc.spread, Wc.spread)
			var bl := TY.Bullet.new()
			bl.x = m.x
			bl.y = m.y
			bl.vx = cos(a2) * Wc.speed
			bl.vy = sin(a2) * Wc.speed
			bl.dmg = Wc.dmg
			bl.pierce = Wc.pierce
			bl.w = p.weapon
			G.bullets.push_back(bl)
			var fl = part("flash", m.x, m.y, 0, 0, 0.06, 0.06, Color.WHITE, 1.5 if p.weapon == "magnum" else 1.0)
			fl.a = a2
			var sh := shoulder(p)
			part("shell", sh.x + cos(p.aimA) * 12, sh.y + sin(p.aimA) * 12 - 4, -p.dir * rnd(70, 150), rnd(-330, -200), 1.6, 1.6)
			sfx(Wc.sfx)
			sfx("shell")
			G.shake = maxf(G.shake, Wc.shake)
			p.noise = 0.3
			p.noiseR = Wc.noise
			if not p.crouch and p.onGround: p.vx -= cos(a2) * (120.0 if p.weapon == "magnum" else 15.0)
	if in_grenade_pressed() and (p.grenades > 0 or settings.infAmmo) and canAct:
		if not settings.infAmmo: p.grenades -= 1
		p.gunT = 0.3
		var s2 := shoulder(p)
		var up := 1.4 if p.aimA < -0.3 else 1.0
		var g := TY.Grenade.new()
		g.x = s2.x
		g.y = s2.y
		g.vx = p.dir * 400 + p.vx * 0.3
		g.vy = -470 * up
		G.grenades.push_back(g)
		sfx("jump")
	if in_melee_pressed() and canAct and p.onGround and not p.crouch:
		p.state = "kick"
		p.stateT = 0.0
		p.meleeHit = false
		p.reloadT = 0.0
		sfx("knife")

	# physics
	var wasGround: bool = p.onGround
	move_body(lv, p, dt)
	if not p.onGround: p.airT += dt
	if p.onGround and not wasGround and p.airT > 0.25:
		p.landT = 0.16
		sfx("land")
		dust(p.x, p.y, 0.5)
	if p.onGround:
		p.airT = 0.0
		if absf(p.vx) > 120 and not p.crouch:
			p.stepT -= dt
			if p.stepT <= 0:
				p.stepT = 0.28
				sfx("step")
	if p.state == "normal" and not p.onGround and p.hitWall != 0.0 and p.hitWall == mx and p.vy > -420: try_mantle(p, p.hitWall)
	p.prevAy = ay
	var bb := box(p)
	for c in range(floori(bb.position.x / T), floori(bb.end.x / T) + 1):
		for row in range(floori(bb.position.y / T), floori((bb.end.y - 1) / T) + 1):
			if tile_at(lv, c, row) == 2 and bb.end.y > row * T + T * 0.55: hurt_player(25, -p.dir)

# ================================================================ enemy AI
func enemy_eye(e) -> Vector2: return Vector2(e.x + e.dir * 6, e.y - (e.dh if e.dh > 0 else e.h) * 0.85)
func gun_tip(e) -> Vector2:
	if not e.hasTip: return Vector2(e.x + e.dir * 20, e.y - e.h * 0.6)
	var flip: float = e.dir * e.face
	return Vector2(e.x + (e.tip.x - 0.5) * e.dw * flip, e.y - e.dh + e.tip.y * e.dh)
func can_see(e) -> bool:
	var p = G.player
	if p.dead: return false
	var eye := enemy_eye(e)
	var dx: float = p.x - eye.x
	var dy: float = (p.y - p.h * 0.6) - eye.y
	var rng: float = e.d.get("vision", 520 if e.alert else 380)
	if p.crouch: rng *= 0.6
	elif p.walking: rng *= 0.8
	if p.inShadow: rng *= 0.3 if p.crouch else 0.55
	if absf(dx) > rng or absf(dy) > 170: return false
	if absf(dx) > 50 and sgn(dx) != e.dir and not e.alert: return false
	return line_of_sight(G.lv, eye.x, eye.y, p.x, p.y - p.h * 0.6)
func set_alert(e, quiet: bool = false) -> void:
	if not e.alert:
		e.icon = "!"
		e.iconT = 1.2
		if not quiet: sfx("alert", e.x)
		var R: float = e.d.get("call", 420)
		for o in G.lv.enemies:
			if o != e and not o.dead and not o.alert and absf(o.x - e.x) < R and absf(o.y - e.y) < 250:
				o.alert = true
				o.alertT = 5.0
				o.icon = "!"
				o.iconT = 1.0
				o.active = true
	e.alert = true
	e.alertT = 6.0
	e.lastX = G.player.x
func eshot(type: String, x: float, y: float, vx: float, vy: float, g: float, r: float, dmg: float, life: float):
	var s := TY.Shot.new()
	s.type = type
	s.x = x
	s.y = y
	s.vx = vx
	s.vy = vy
	s.g = g
	s.r = r
	s.dmg = dmg
	s.life = life
	G.eshots.push_back(s)
	return s
func enemy_shoot(e, ang: float) -> void:
	var g: Dictionary = e.d.gun
	var tip := gun_tip(e)
	var sp: float = g.get("spread", 0.05)
	var a := ang + rnd(-sp, sp)
	var proj: String = g.get("proj", "bullet")
	if proj == "bullet" or proj == "ice":
		var s = eshot(proj, tip.x, tip.y, cos(a) * 640, sin(a) * 640, 0, 4, g.dmg, 1.6)
		s.col = hx("#9fe8ff") if proj == "ice" else hx(g.get("col", "#ffd27a"))
		sfx("egun", e.x)
		var fl = part("flash", tip.x, tip.y, 0, 0, 0.05, 0.05, Color.WHITE, 0.8)
		fl.a = a
	elif proj == "rocket":
		eshot("rocket", tip.x, tip.y, cos(a) * 380, sin(a) * 380, 0, 7, g.dmg, 3)
		sfx("rocket", e.x)
	elif proj == "flame":
		eshot("flame", tip.x, tip.y, cos(a) * 360 + rnd(-30, 30), sin(a) * 360 + rnd(-40, 20), -120, 8, g.dmg, 0.55)
		sfx("flame", e.x)
	elif proj == "acid":
		var p = G.player
		var tf := clampf(absf(p.x - tip.x) / 430, 0.6, 1.3)
		var gg := 900.0
		eshot("acid", tip.x, tip.y, (p.x - tip.x) / tf, ((p.y - 40) - tip.y - 0.5 * gg * tf * tf) / tf, gg, 8, g.dmg, 3)
		sfx("spit", e.x)
func cast_orb(e, homing: bool = true, fire: bool = false) -> void:
	if e.dead: return
	var p = G.player
	var sx: float = e.x + e.dir * 20
	var sy: float = e.y - (e.dh if e.dh > 0 else e.h) * 0.6
	var a := atan2(p.y - 50 - sy, p.x - sx)
	var s = eshot("orb", sx, sy, cos(a) * 230, sin(a) * 230, 0, 9, 13, 4)
	s.homing = homing
	s.fire = fire
	sfx("orb", e.x)
func summon(e, kind: String, offs: Array) -> void:
	var alive := 0
	for o in G.lv.enemies:
		if not o.dead and o.kind == kind: alive += 1
	if alive < 4:
		for off in offs:
			var s = make_enemy(kind, e.x + off, e.y)
			s.active = true
			s.alert = true
			s.alertT = 9.0
			G.lv.enemies.push_back(s)
			sparks(e.x + off, e.y - 30, 12, hx("#c46bff"))
	sfx("roar", e.x)

func update_enemy(e, dt: float) -> void:
	var lv = G.lv
	var p = G.player
	var d: Dictionary = e.d
	if e.dead:
		e.deadT += dt
		if not e.onGround and not d.get("procedural", false) and e.ai != "flyer" and e.ai != "ghost":
			e.vx *= 0.95
			move_body(lv, e, dt)
		return
	e.t += dt
	if e.flash > 0: e.flash -= dt
	if e.iconT > 0: e.iconT -= dt
	if e.slowT > 0: e.slowT -= dt
	if not e.active:
		if absf(e.x - (G.cam + VWW() / 2)) < VWW() * 1.05: e.active = true
		else: return
	var dx: float = p.x - e.x
	var dist := absf(dx)
	if e.ai in HUMANOID:
		var sees := can_see(e)
		if sees:
			e.seeT += dt
			if e.seeT > (0.0 if e.alert else (0.45 if p.crouch else 0.22)): set_alert(e)
			if e.alert: e.lastX = p.x
		else: e.seeT = maxf(0.0, e.seeT - dt)
		if not e.alert and p.noise > 0 and absf(dx) < p.noiseR and absf(p.y - e.y) < 260:
			e.dir = sgn(dx)
			e.icon = "?"
			e.iconT = 1.0
			e.suspT = 2.0
			if absf(dx) < p.noiseR * 0.6: set_alert(e)
		if e.alert:
			e.alertT -= dt
			if not sees and e.alertT <= 0:
				e.alert = false
				e.icon = "?"
				e.iconT = 1.2
				e.homeX = e.x
	match e.ai:
		"gunner", "sniper": ai_gunner(e, dt, dx, dist)
		"melee", "shield": ai_melee(e, dt, dx, dist)
		"caster": ai_caster(e, dt, dx, dist)
		"ghost": ai_ghost(e, dt, dx, dist)
		"crawler": ai_crawler(e, dt, dx, dist)
		"flyer": ai_flyer(e, dt, dx, dist)
		"spitter": ai_spitter(e, dt, dx, dist)
		"boss": update_boss(e, dt)
	if d.get("heals", false):
		e.healT -= dt
		if e.healT <= 0:
			e.healT = 3.0
			for o in lv.enemies:
				if not o.dead and o != e and not o.boss and absf(o.x - e.x) < 260 and o.hp < o.maxHp:
					o.hp = minf(o.maxHp, o.hp + 2)
					floater(o.x, o.y - o.h, "+2", hx("#7dff9a"))
	if e.y > VH + 200: e.dead = true
	if not p.dead and (e.ai == "crawler" or e.ai == "flyer" or e.ai == "ghost") and overlap(box(e), box(p)):
		hurt_player(e.dmg, sgn(p.x - e.x))
		if e.ai != "crawler":
			e.swoop = 0.0
			e.vx = -sgn(dx) * 220
			e.vy = -150.0
func patrol(e, dt: float, speed: float) -> void:
	if e.waitT > 0:
		e.waitT -= dt
		e.vx = 0.0
	else:
		e.vx = e.dir * speed
		if absf(e.x - e.homeX) > 200 and sgn(e.x - e.homeX) == e.dir:
			e.dir *= -1
			e.waitT = rnd(0.8, 2.2)
func walk_physics(e, dt: float) -> void:
	var lv = G.lv
	var before: float = e.x
	move_body(lv, e, dt, 1900)
	if e.hitWall != 0.0:
		if e.alert and e.onGround and e.ai != "shield": e.vy = -620.0
		else:
			e.dir *= -1
			e.waitT = 0.6
	if e.onGround and not ground_below(lv, e.x + e.dir * (e.w / 2 + 6), e.y):
		e.x = before
		e.vx = 0.0
		if not e.alert:
			e.dir *= -1
			e.waitT = rnd(0.5, 1.5)
	if absf(e.vx) > 5: e.walk += dt * absf(e.vx) / 60
const DEF_GUN := {"burst": 1, "int": 0.1, "cd": 2.6, "dmg": 28}
func ai_gunner(e, dt: float, dx: float, dist: float) -> void:
	var d: Dictionary = e.d
	var g: Dictionary = d.get("gun", DEF_GUN)
	var sniper: bool = e.ai == "sniper"
	var spdM := 0.5 if e.slowT > 0 else 1.0
	var p = G.player
	if not e.alert:
		if sniper:
			e.vx = 0.0
			if fmod(e.t, 5.0) < dt: e.dir *= -1
		else: patrol(e, dt, d.get("speed", 55) * spdM)
		e.burstLeft = 0
		e.aimT = 0.0
	else:
		e.dir = sgn(dx)
		var rng: float = d.get("range", 470)
		if sniper: e.vx = 0.0
		elif dist > rng: e.vx = e.dir * d.get("speed", 70) * 1.4 * spdM
		elif dist < 160 and g.get("proj", "") != "flame": e.vx = -e.dir * 60 * spdM
		else: e.vx = 0.0
		if e.burstLeft > 0:
			e.burstT -= dt
			if e.burstT <= 0:
				e.burstT = g.int
				e.burstLeft -= 1
				var tip := gun_tip(e)
				enemy_shoot(e, atan2((p.y - p.h * 0.55) - tip.y, p.x - tip.x))
		elif sniper:
			var tip2 := gun_tip(e)
			if can_see(e) or e.aimT > 0:
				if e.aimT == 0: sfx("laser", e.x)
				e.aimT += dt
				var ta := atan2((p.y - p.h * 0.55) - tip2.y, p.x - tip2.x)
				if not e.hasLaser:
					e.laserA = ta
					e.hasLaser = true
				else: e.laserA += (ta - e.laserA) * minf(1.0, dt * (6.0 if e.aimT < 0.8 else 1.0))
				if e.aimT > 1.15:
					e.aimT = 0.0
					e.cd = 2.4
					var s = eshot("bullet", tip2.x, tip2.y, cos(e.laserA) * 1500, sin(e.laserA) * 1500, 0, 4, 28, 1)
					s.col = hx("#fff2c0")
					s.big = true
					sfx("sniper", e.x)
					var fl = part("flash", tip2.x, tip2.y, 0, 0, 0.07, 0.07, Color.WHITE, 1.3)
					fl.a = e.laserA
			else: e.hasLaser = false
		else:
			e.cd -= dt
			if e.cd <= 0 and dist < rng + 60 and can_see(e):
				e.cd = g.cd * rnd(0.8, 1.2) * [1.35, 1.0, 0.8][settings.difficulty]
				e.burstLeft = g.burst
				e.burstT = 0.25
				e.atkT = 0.3
	if e.atkT > 0: e.atkT -= dt
	walk_physics(e, dt)
func ai_melee(e, dt: float, dx: float, dist: float) -> void:
	var d: Dictionary = e.d
	var p = G.player
	var spdM := 0.5 if e.slowT > 0 else 1.0
	if e.atkT > 0:
		e.atkT -= dt
		e.vx *= 0.85
		if not e.swung and e.atkT < 0.16:
			e.swung = true
			var reach: float = e.w / 2 + 55
			var hb := Rect2(minf(e.x, e.x + e.dir * reach), e.y - e.h, reach, e.h)
			if overlap(hb, box(p)): hurt_player(d.get("dmg", 12), e.dir)
			sfx("knife", e.x)
	elif not e.alert: patrol(e, dt, d.get("speed", 80) * 0.5 * spdM)
	else:
		e.dir = sgn(dx)
		var sp: float = d.get("speed", 90) * spdM
		if d.get("dash", false) and dist < 300 and dist > 90 and e.dashCd <= 0:
			e.dashT = 0.35
			e.dashCd = 2.5
			sfx("roll", e.x)
		if e.dashCd > 0: e.dashCd -= dt
		if e.dashT > 0:
			e.dashT -= dt
			sp *= 3.4
		e.vx = e.dir * sp if dist > e.w / 2 + 40 else 0.0
		if dist < e.w / 2 + 50 and absf(p.y - e.y) < 90:
			e.atkT = 0.42
			e.swung = false
			e.vx = 0.0
		e.cd -= dt
		if d.get("fire", false) and e.cd <= 0 and dist > 140 and dist < 520:
			e.cd = rnd(2.5, 3.5)
			cast_orb(e, false, true)
			e.atkT = 0.3
			e.swung = true
		if d.get("axe", false) and e.cd <= 0 and dist > 150 and dist < 480:
			e.cd = rnd(2.2, 3.2)
			var tf := 0.9
			var gg := 1000.0
			var sx: float = e.x
			var sy: float = e.y - e.h * 0.8
			eshot("axe", sx, sy, (p.x - sx) / tf, ((p.y - 40) - sy - 0.5 * gg * tf * tf) / tf, gg, 10, 16, 2.5)
			sfx("knife", e.x)
			e.atkT = 0.3
			e.swung = true
		if d.has("summon") and e.cd <= 0 and e.sumCd <= 0:
			e.sumCd = 9.0
			e.cd = 1.5
			summon(e, d.summon, [-90, 90])
		if e.sumCd > 0: e.sumCd -= dt
	walk_physics(e, dt)
func ai_caster(e, dt: float, dx: float, dist: float) -> void:
	var d: Dictionary = e.d
	if not e.alert: patrol(e, dt, 35)
	else:
		e.dir = sgn(dx)
		e.vx = -e.dir * 70 if dist < 240 else (e.dir * 60 if dist > 520 else 0.0)
		e.cd -= dt
		if e.cd <= 0 and can_see(e):
			e.cd = rnd(1.6, 2.4) * (0.7 if e.elite else 1.0)
			cast_orb(e, true)
			if e.elite: later(0.25, cast_orb.bind(e, true, false))
			e.atkT = 0.3
		if d.has("summon"):
			if e.sumCd < 0: e.sumCd = 4.0
			e.sumCd -= dt
			if e.sumCd <= 0:
				e.sumCd = 10.0
				summon(e, d.summon, [-110, 110])
	if e.atkT > 0: e.atkT -= dt
	walk_physics(e, dt)
func ai_ghost(e, dt: float, dx: float, dist: float) -> void:
	var p = G.player
	if dist < 450 and not p.dead:
		var a := atan2(p.y - 50 - e.y, dx)
		e.vx = lerpf(e.vx, cos(a) * 120, 0.04)
		e.vy = lerpf(e.vy, sin(a) * 120, 0.04)
	else:
		e.vx = lerpf(e.vx, sin(e.t * 0.7) * 50, 0.05)
		e.vy = lerpf(e.vy, (e.baseY + sin(e.t * 2) * 20 - e.y) * 2, 0.06)
	e.x += e.vx * dt
	e.y += e.vy * dt
	e.dir = sgn(e.vx if e.vx != 0.0 else dx)
func ai_crawler(e, dt: float, dx: float, dist: float) -> void:
	var lv = G.lv
	var p = G.player
	var sp: float = e.speed
	if dist < 280 and absf(p.y - e.y) < 60 and not p.dead:
		e.dir = sgn(dx)
		sp *= 1.6
	e.vx = e.dir * sp
	move_body(lv, e, dt, 1800)
	if e.hitWall != 0.0: e.dir *= -1
	if e.onGround and not ground_below(lv, e.x + e.dir * (e.w / 2 + 4), e.y): e.dir *= -1
func ai_flyer(e, dt: float, dx: float, dist: float) -> void:
	var p = G.player
	if e.swoop > 0:
		e.swoop -= dt
		var a := atan2(p.y - 50 - e.y, dx)
		e.vx = lerpf(e.vx, cos(a) * 240, 0.05)
		e.vy = lerpf(e.vy, sin(a) * 240, 0.05)
	else:
		e.vx = lerpf(e.vx, sin(e.t * 0.8) * 60 + (e.homeX - e.x) * 0.5, 0.05)
		e.vy = lerpf(e.vy, (e.baseY + sin(e.t * 2.2) * 25 - e.y) * 2, 0.08)
		if dist < 380 and not p.dead and randf() < dt * 0.9: e.swoop = 1.6
	e.x += e.vx * dt
	e.y += e.vy * dt
	e.dir = sgn(e.vx)
func ai_spitter(e, dt: float, dx: float, dist: float) -> void:
	var p = G.player
	move_body(G.lv, e, dt, 1800)
	e.vx = 0.0
	e.dir = sgn(dx)
	e.cd -= dt
	if e.cd <= 0 and dist < 620 and not p.dead:
		e.cd = rnd(1.8, 2.8) * [1.3, 1.0, 0.8][settings.difficulty]
		var tf := clampf(dist / 420, 0.7, 1.4)
		var gg := 900.0
		var sx: float = e.x + e.dir * 14
		var sy: float = e.y - 60
		eshot("acid", sx, sy, (p.x - sx) / tf, ((p.y - 40) - sy - 0.5 * gg * tf * tf) / tf, gg, 9, e.dmg, 3)
		e.spitT = 0.3
		sfx("spit", e.x)
	if e.spitT > 0: e.spitT -= dt

# ================================================================ bosses
func shockwave(x: float, y: float, dir: float) -> void: eshot("shock", x + dir * 40, y - 2, dir * 420, 0, 0, 20, 18, 1.6)
func update_boss(e, dt: float) -> void:
	var p = G.player
	var lv = G.lv
	var d: Dictionary = e.d
	var procedural: bool = d.get("procedural", false)
	if not lv.arena.entered:
		e.vx = 0.0
		move_body(lv, e, dt)
		return
	e.phase = 2 if e.hp < e.maxHp * 0.5 else 1
	var sp := 1.4 if e.phase == 2 else 1.0
	var dx: float = p.x - e.x
	if e.attack == "":
		e.dir = sgn(dx)
		var want := 0.0 if procedural else 260.0
		e.vx = e.dir * 70 * sp if absf(dx) > want + 60 else (-e.dir * 50 if absf(dx) < want - 60 else 0.0)
		if procedural: e.vx = 0.0
		e.cd -= dt * sp
		if e.cd <= 0:
			var atks: Array = d.attacks
			e.attack = atks[randi() % atks.size()]
			e.attackT = 0.0
			e.n = 0
			e.done = false
			e.cd = rnd(1.1, 1.8) * [1.3, 1.0, 0.8][settings.difficulty]
			if e.attack == "howl" or e.attack == "spawn" or e.attack == "spawnfly":
				sfx("roar", e.x)
				G.shake = 10.0
	else:
		e.attackT += dt * sp
		var A: String = e.attack
		var t: float = e.attackT
		if A == "charge":
			if t < 0.5:
				e.vx = 0.0
				e.chargeDir = sgn(dx)
				e.dir = e.chargeDir
			else:
				e.vx = e.chargeDir * 560
				if e.hitWall != 0.0 or t > 2.2:
					e.attack = ""
					G.shake = 10.0
					sfx("explode", e.x)
					e.vx = 0.0
		elif A == "leap":
			if not e.done and t > 0.35:
				e.done = true
				var tf := 0.85
				e.vx = (p.x - e.x) / tf
				e.vy = -900.0
				e.leaping = true
				sfx("roar", e.x)
			if e.done and e.onGround and t > 0.5:
				e.vx = 0.0
				if e.leaping:
					e.leaping = false
					shockwave(e.x, e.y, 1)
					shockwave(e.x, e.y, -1)
					G.shake = 14.0
				if t > 1.6: e.attack = ""
		elif A == "howl":
			e.vx = 0.0
			if not e.done and t > 0.6:
				e.done = true
				for off in [-1, 1]:
					var s = make_enemy("skeleton" if lv.n == 1 else "crawler", clampf(e.x + off * 200, lv.arena.x0 + 80, lv.w - 120), e.y)
					if s != null:
						s.active = true
						s.alert = true
						s.alertT = 20.0
						lv.enemies.push_back(s)
			if t > 1.4: e.attack = ""
		elif A == "tentacle":
			e.vx = 0.0
			if t < 0.05: e.slamX = p.x
			if not e.done and t > 0.85:
				e.done = true
				G.shake = 10.0
				sfx("explode", e.slamX)
				vibrate(60)
			if e.done and t < 1.35:
				var hb := Rect2(e.slamX - 28, e.y - 230, 56, 230)
				if overlap(hb, box(p)): hurt_player(22, sgn(p.x - e.slamX))
			if t > 1.55:
				e.attack = ""
				if e.phase == 2 and randf() < 0.5:
					e.attack = "tentacle"
					e.attackT = 0.0
					e.done = false
		elif A == "ink" or A == "spores" or A == "fireballs" or A == "rock":
			e.vx = 0.0
			var shots := 3 if A == "rock" else (7 if e.phase == 2 else 5)
			var gap := 0.5 if A == "rock" else 0.22
			while e.n < mini(shots, floori(t / gap)):
				e.n += 1
				var tf2 := rnd(0.9, 1.35)
				var gg := 900.0
				var tx: float = p.x + rnd(-150, 150)
				var sx: float = e.x + e.dir * 30
				var sy: float = e.y - (e.dh if e.dh > 0 else e.h) * 0.8
				var type := "rock" if A == "rock" else ("fireball" if A == "fireballs" else ("ink" if A == "ink" else "spore"))
				eshot(type, sx, sy, (tx - sx) / tf2, ((p.y - 20) - sy - 0.5 * gg * tf2 * tf2) / tf2, gg, 16.0 if type == "rock" else 11.0, 20.0 if type == "rock" else 14.0, 4)
				sfx("flame" if A == "fireballs" else "spit", e.x)
			if t > gap * shots + 0.6: e.attack = ""
		elif A == "spawn" or A == "spawnfly":
			e.vx = 0.0
			if not e.done:
				e.done = true
				var alive := 0
				for o in lv.enemies:
					if not o.dead and not o.boss: alive += 1
				if alive < 5:
					var k := "flyer" if A == "spawnfly" else "crawler"
					for off in [-120, -60]:
						var c = make_enemy(k, e.x + off, e.y - 220 if k == "flyer" else e.y)
						c.active = true
						if k == "flyer": c.swoop = 2.0
						lv.enemies.push_back(c)
			if t > 1.2: e.attack = ""
		elif A == "pound":
			e.vx = 0.0
			if not e.done and t > 0.7:
				e.done = true
				shockwave(e.x, e.y, 1)
				shockwave(e.x, e.y, -1)
				G.shake = 16.0
				vibrate(120)
			if t > 1.3: e.attack = ""
		elif A == "breath":
			e.vx = 0.0
			e.dir = sgn(dx)
			if t > 0.5 and t < 2.1:
				e.breathT -= dt
				if e.breathT <= 0:
					e.breathT = 0.04
					var sx2: float = e.x + e.dir * e.dw * 0.38
					var sy2: float = e.y - e.dh * 0.72
					var a := atan2(p.y - 40 - sy2, p.x - sx2) + rnd(-0.12, 0.12)
					var s2 = eshot("flame", sx2, sy2, cos(a) * 480, sin(a) * 480, -60, 12, 6, 0.9)
					s2.big = true
					sfx("flame", e.x)
			if t > 2.4: e.attack = ""
		elif A == "dive":
			if t < 0.6:
				e.vy = -700.0
				e.flyUp = true
				e.vx = 0.0
			elif t < 1.4:
				e.vy = 0.0
				e.y = maxf(e.y, 120.0)
				e.vx = sgn(p.x - e.x) * 260
			elif not e.done:
				e.done = true
				e.vy = 1100.0
				e.vx = 0.0
			if e.done and e.onGround:
				e.flyUp = false
				shockwave(e.x, e.y, 1)
				shockwave(e.x, e.y, -1)
				G.shake = 14.0
				e.attack = ""
			if t > 3.5:
				e.flyUp = false
				e.attack = ""
		else: e.attack = ""
	if not procedural:
		if e.flyUp and e.attackT > 0.6 and e.attackT < 1.4:
			e.x += e.vx * dt
			e.x = clampf(e.x, lv.arena.x0 + 80, lv.w - 120)
		else: move_body(lv, e, dt, 1900)
		e.x = clampf(e.x, lv.arena.x0 + 60, lv.w - 110)
		if e.vx != 0.0: e.walk += dt * absf(e.vx) / 60
	if not p.dead and overlap(box(e), box(p)): hurt_player(20.0 if procedural else 18.0, sgn(p.x - e.x))

func damage_enemy(e, dmg: float, kx: float, silent: bool) -> void:
	if e.dead: return
	e.hp -= dmg
	e.flash = 0.1
	var cy: float = e.y - e.h * 0.55
	bleed(e.x, cy, 18 if silent else 6, e.blood, kx)
	sfx(e.d.get("snd", "hit"), e.x)
	if not e.boss and kx != 0.0 and e.ai != "shield": e.x += kx * 3
	if not e.alert and e.hp > 0 and not silent: set_alert(e)
	if e.hp <= 0:
		e.dead = true
		e.deadT = 0.0
		e.vx = kx * 120
		e.vy = -200.0
		e.onGround = false
		e.fallDir = kx if kx != 0.0 else -e.dir
		G.kills += 1
		var sc: int = e.score + 200 if silent else e.score
		G.score += sc
		floater(e.x, e.y - e.h - 10, (L("silent") + " " if silent else "") + "+" + str(sc), hx("#7dff9a") if silent else hx("#ffd34d"), 20.0 if silent else 18.0)
		bleed(e.x, cy, 90 if e.boss else 26, e.blood, kx)
		sfx("screech" if e.kind in ["crawler", "flyer", "spitter", "wraith"] else ("clank" if e.d.get("snd", "") == "clank" else "groan"), e.x)
		G.hitstop = 0.12 if (e.boss or e.elite) else 0.03
		if not e.boss:
			var r := randf()
			var drop := "ammo" if r < 0.22 else ("coin" if r < 0.45 else ("potion_red" if r < 0.53 else ("grenade" if r < 0.57 else "")))
			if e.elite:
				add_pickup("medkit", e.x, e.y - 30)
				add_pickup("w_" + pick(["smg", "rifle", "magnum"]), e.x + 40, e.y - 30)
			elif drop != "": add_pickup(drop, e.x, e.y - 30)
		else:
			G.shake = 25.0
			sfx("roar", e.x)
			vibrate(400)
			for i in 8: later(i * 0.17, explosion.bind(e.x + rnd(-80, 80), e.y - rnd(20, 200), true, false, 22.0))
			G.lv.gate.open = true
			sfx("gate")
			show_msg(L("gotkey"), 3)
			for x in G.lv.enemies:
				if not x.boss and not x.dead:
					x.dead = true
					x.deadT = 0.0
					bleed(x.x, x.y - 20, 12, x.blood)
			music_start(LEVELS[G.lv.n - 1].music)
func add_pickup(type: String, x: float, y: float) -> void:
	var p := TY.Pickup.new()
	p.type = type
	p.x = x
	p.y = y
	G.lv.pickups.push_back(p)

# ================================================================ projectiles
func update_projectiles(dt: float) -> void:
	var lv = G.lv
	var p = G.player
	for b in G.bullets:
		var steps := 4
		for i in steps:
			if b.life <= 0: break
			b.x += b.vx * dt / steps
			b.y += b.vy * dt / steps
			if solid_at(lv, b.x, b.y):
				b.life = 0.0
				sparks(b.x, b.y, 4)
				break
			var stop := false
			for e in lv.enemies:
				if e.dead or not e.active or b.hit.has(e): continue
				var eb := box(e)
				if eb.has_point(Vector2(b.x, b.y)):
					var fromFront: bool = sgn(b.vx) != e.dir
					if e.ai == "shield" and fromFront and b.w != "magnum" and b.y < e.y - 6:
						b.life = 0.0
						sparks(b.x, b.y, 8, hx("#bfe0ff"))
						sfx("clank", e.x)
						if not e.alert: set_alert(e)
						stop = true
						break
					damage_enemy(e, b.dmg, sgn(b.vx), false)
					b.hit.push_back(e)
					if b.pierce > 0: b.pierce -= 1
					else:
						b.life = 0.0
						stop = true
						break
			if stop: break
		b.life -= dt
	G.bullets = G.bullets.filter(func(q): return q.life > 0)

	var pb := box(p)
	for s in G.eshots:
		s.t += dt
		s.life -= dt
		if s.homing:
			var a := atan2(p.y - 50 - s.y, p.x - s.x)
			var spd := hyp(s.vx, s.vy)
			var ca := atan2(s.vy, s.vx)
			var na := ca + clampf(wrap_angle(a - ca), -2.2 * dt, 2.2 * dt)
			s.vx = cos(na) * spd
			s.vy = sin(na) * spd
		s.vy += s.g * dt
		s.x += s.vx * dt
		s.y += s.vy * dt
		if s.type == "shock":
			if not ground_below(lv, s.x, s.y) or solid_at(lv, s.x + sgn(s.vx) * 10, s.y - 10) or s.life <= 0: s.dead = true
			if int(s.t * 30) % 2 == 0: part("spark", s.x, s.y - 4, rnd(-60, 60), rnd(-260, -120), 0.3, 0.3, hx("#9fe8ff") if lv.cfg.theme == "isles" else hx("#ffb060"), 3)
			if not p.dead and p.onGround and absf(p.x - s.x) < 24 and p.state != "roll": hurt_player(s.dmg, sgn(s.vx))
			continue
		if s.type == "rocket" and randf() < 0.6: part("smoke", s.x, s.y, rnd(-20, 20), rnd(-30, 0), 0.6, 0.6, Color.WHITE, rnd(8, 14))
		var hitWall: bool = solid_at(lv, s.x, s.y) or s.y > VH + 60
		var hitP: bool = not p.dead and s.x > pb.position.x - s.r and s.x < pb.end.x + s.r and s.y > pb.position.y - s.r and s.y < pb.end.y + s.r and p.state != "roll" and p.state != "mantle"
		if hitWall or hitP or s.life <= 0:
			s.dead = true
			if s.type == "rocket" or s.type == "fireball" or s.type == "rock": explosion(s.x, s.y, s.type == "rock", true, s.dmg)
			elif hitP:
				hurt_player(s.dmg, sgn(s.vx))
				if s.type == "ice": p.slowT = 1.6
			if s.type == "acid" or s.type == "ink" or s.type == "spore": bleed(s.x, s.y, 6, hx("#8bd13a") if s.type == "acid" else (hx("#3a1a5a") if s.type == "ink" else hx("#c43a6a")))
			elif s.type == "bullet" or s.type == "ice": sparks(s.x, s.y, 3, s.col)
	G.eshots = G.eshots.filter(func(q): return not q.dead)

	for g in G.grenades:
		g.t += dt
		g.vy += 1500 * dt
		var vxB: float = g.vx
		move_x(lv, g, g.vx * dt)
		if g.hitWall != 0.0: g.vx = -vxB * 0.5
		var vyB: float = g.vy
		move_y(lv, g, g.vy * dt)
		if g.onGround:
			g.vy = -absf(vyB) * 0.35
			g.vx *= 0.7
			if absf(g.vy) < 60: g.vy = 0.0
			else: sfx("clank", g.x)
		if g.t > 1.1:
			g.dead = true
			explosion(g.x, g.y - 10, false, false)
			for e in lv.enemies:
				if e.dead or not e.active: continue
				var dd := hyp(e.x - g.x, (e.y - e.h / 2) - g.y)
				if dd < 140 + e.w / 2: damage_enemy(e, 10.0 if e.ai == "shield" else 7.0, sgn(e.x - g.x), false)
			p.noise = 0.4
			p.noiseR = 700.0
	G.grenades = G.grenades.filter(func(q): return not q.dead)

func update_fx(dt: float) -> void:
	var lv = G.lv
	for q in G.particles:
		q.t -= dt
		if q.type == "blood" or q.type == "spark":
			q.vy += 1200 * dt
			q.x += q.vx * dt
			q.y += q.vy * dt
			if q.type == "blood" and q.vy > 0 and solid_at(lv, q.x, q.y):
				q.t = 0.0
				if settings.gore and lv.decals.size() < 140: lv.decals.push_back({"x": q.x, "y": floorf(q.y / T) * T, "w": q.s * rnd(1.5, 3), "c": q.c})
		elif q.type == "shell":
			q.vy += 1300 * dt
			q.x += q.vx * dt
			q.y += q.vy * dt
			q.rot += dt * 20
			if q.vy > 0 and solid_at(lv, q.x, q.y):
				q.y = floorf(q.y / T) * T - 1
				if not q.bounced:
					q.vy = -q.vy * 0.35
					q.vx *= 0.5
					q.bounced = true
				else:
					q.vy = 0.0
					q.vx = 0.0
		elif q.type == "smoke":
			q.x += q.vx * dt
			q.y += q.vy * dt
	G.particles = G.particles.filter(func(q): return q.t > 0)
	if G.particles.size() > 600: G.particles = G.particles.slice(G.particles.size() - 600)
	for f in G.floaters:
		f.t -= dt
		f.y -= 40 * dt
	G.floaters = G.floaters.filter(func(f): return f.t > 0)

func update_pickups(dt: float) -> void:
	var p = G.player
	if p.dead: return
	var pb := box(p)
	for it in G.lv.pickups:
		if it.taken: continue
		it.bob += dt
		var r := 18.0 if it.type == "coin" else 26.0
		var iy: float = it.y + sin(it.bob * 3) * 4
		if it.x + r > pb.position.x and it.x - r < pb.end.x and iy + r > pb.position.y and iy - r < pb.end.y:
			it.taken = true
			var ty: String = it.type
			if ty == "coin":
				G.score += 10
				floater(it.x, iy, "+10")
				sfx("coin")
			elif ty == "crystal":
				G.score += 50
				floater(it.x, iy, "+50")
				sfx("gem")
			elif ty == "potion_red":
				p.hp = minf(p.maxHp, p.hp + 30)
				sfx("heal")
				floater(it.x, iy, "+30", hx("#ff6b7a"))
			elif ty == "medkit":
				p.hp = minf(p.maxHp, p.hp + 60)
				sfx("heal")
				floater(it.x, iy, "+60", hx("#ff6b7a"))
			elif ty == "potion_blue":
				G.lives += 1
				sfx("power")
				show_msg(L("life"))
			elif ty == "grenade":
				p.grenades += 3
				sfx("power")
				show_msg(L("grenades") + " +3")
			elif ty == "ammo":
				var any := false
				for w in ["smg", "rifle", "magnum"]:
					if p.owned.get(w, false):
						p.ammo[w] = mini(WEAPONS[w].max, p.ammo[w] + ceili(WEAPONS[w].give * 0.5))
						any = true
				if not any:
					p.owned["smg"] = true
					p.ammo["smg"] += 60
				p.grenades += 1
				sfx("reload")
				show_msg(L("ammo") + " +", 1)
			elif ty.begins_with("w_"):
				var w2 := ty.substr(2)
				p.owned[w2] = true
				p.ammo[w2] = mini(WEAPONS[w2].max, p.ammo[w2] + WEAPONS[w2].give)
				if p.mag[w2] <= 0:
					var tk: int = mini(WEAPONS[w2].mag, p.ammo[w2])
					p.mag[w2] = tk
					p.ammo[w2] -= tk
				p.weapon = w2
				p.reloadT = 0.0
				sfx("power")
				sfx("reload")
				show_msg(L("weapons")[w2] + "!")
			sparks(it.x, iy, 8, hx("#ffe9a0"))
	for c in G.lv.checkpoints:
		if not c.active and p.x > c.x - 20:
			c.active = true
			sfx("checkpoint")
			show_msg(L("checkpoint"), 1.5)
			p.hp = minf(p.maxHp, p.hp + 25)
	var g: Dictionary = G.lv.gate
	if g.open: g.openT = minf(1.0, g.openT + dt * 0.8)
	if not (g.open and g.openT > 0.55) and p.x + p.w / 2 > g.x + 6:
		p.x = g.x + 6 - p.w / 2
		if p.vx > 0: p.vx = 0.0
	if g.open and g.openT > 0.55 and p.x > g.x + T * 0.8: level_complete()
