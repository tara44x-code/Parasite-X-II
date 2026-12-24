# Parasite X II — world: level config and generation, collision
extends "res://scripts/core.gd"

const TY = preload("res://scripts/types.gd")

const LEVELS := [
	{"bg": "bg_ruins", "theme": "ruins", "cols": 165, "music": "l1", "pit": "mist", "ambient": "fog", "overlay": null, "boss": "werewolf", "mini": "",
		"pool": {"crawler": 3, "flyer": 1, "merc": 3, "desert": 2, "skeleton": 2, "ninja": 1, "ghillie": 1, "orc": 1}},
	{"bg": "bg_island", "theme": "isles", "cols": 185, "music": "l2", "pit": "water", "ambient": "fireflies", "overlay": null, "boss": "kraken", "mini": "general",
		"pool": {"crawler": 2, "flyer": 2, "arctic": 2, "blue": 2, "sniper": 1, "toxic": 2, "riot": 1, "wraith": 2, "pirate": 1, "viking": 1}},
	{"bg": "bg_cave", "theme": "cave", "cols": 195, "music": "l3", "pit": "lava", "ambient": "embers", "overlay": null, "boss": "golem", "mini": "king",
		"pool": {"skeleton": 3, "demon": 2, "flamer": 2, "minigun": 1, "ice": 2, "shadow": 2, "mage": 2, "samurai": 1, "crawler": 2}},
	{"bg": "bg_volcano", "theme": "volcano", "cols": 205, "music": "l4", "pit": "lava", "ambient": "embers", "overlay": null, "boss": "dragon", "mini": "deathknight",
		"pool": {"demon": 2, "minigun": 2, "bazooka": 2, "flamer": 1, "riot": 2, "officer": 1, "cyber": 2, "paladin": 1, "drone": 2, "flyer": 1, "hood": 1}},
	{"bg": "bg_ruins", "theme": "keep", "cols": 215, "music": "l5", "pit": "lava", "ambient": "spores", "overlay": Color(150 / 255.0, 0, 30 / 255.0, 0.32), "boss": "host", "mini": "lich",
		"pool": {"crawler": 3, "spitter": 2, "venom": 2, "royal": 1, "medic": 1, "agent": 2, "minigun": 1, "samurai": 1, "mage": 1, "riot": 1, "demon": 1, "flyer": 2}}
]
const SNIPERS := ["ghillie", "sniper", "hood"]

# overridden in actors.gd
func make_enemy(_kind: String, _x: float, _y: float):
	return null

func weighted_pick(rng: RandomNumberGenerator, pool: Dictionary) -> String:
	var tot := 0.0
	for k in pool: tot += pool[k]
	var x := rng.randf() * tot
	for k in pool:
		x -= pool[k]
		if x <= 0: return k
	return pool.keys()[0]

var _lv_tmp = null
var _rng: RandomNumberGenerator = null
func _sett(c: int, row: int, v: int) -> void:
	var lv = _lv_tmp
	if c >= 0 and c < lv.cols and row >= 0 and row < ROWS: lv.solid[row * lv.cols + c] = v
func _ground(c: int, h: int) -> void:
	var lv = _lv_tmp
	if c < 0 or c >= lv.cols: return
	lv.heights[c] = h
	for row in range(ROWS - h, ROWS): _sett(c, row, 1)
func _top_y(h: int) -> float: return float((ROWS - h) * T)
func _add_enemy(kind: String, x: float, y: float):
	var e = make_enemy(kind, x, y)
	if e != null: _lv_tmp.enemies.push_back(e)
	return e
func _ground_enemy(c0: int, c1: int, hh: int) -> void:
	if c1 - c0 < 3: return
	var r := _rng
	var cfg: Dictionary = _lv_tmp.cfg
	var k := weighted_pick(r, cfg.pool)
	if k == "flyer" or k == "wraith":
		_add_enemy(k, (c0 + (c1 - c0) / 2.0) * T, _top_y(hh) - 160 - r.randf() * 60)
		return
	if k in SNIPERS: return
	_add_enemy(k, (c0 + 1 + r.randf() * (c1 - c0 - 2)) * T, _top_y(hh))
func _pickup(type: String, x: float, y: float) -> void:
	var p := TY.Pickup.new()
	p.type = type
	p.x = x
	p.y = y
	p.bob = _rng.randf() * 6.0
	_lv_tmp.pickups.push_back(p)
func _coin_arc(x0: float, x1: float, y: float) -> void:
	var k := maxi(2, int(round((x1 - x0) / 44.0)))
	for i in k + 1:
		var tt := float(i) / k
		_pickup("coin", lerpf(x0, x1, tt), y - sin(tt * PI) * 90)

func gen_level(n: int):
	var cfg: Dictionary = LEVELS[n - 1]
	var r := RandomNumberGenerator.new()
	r.seed = 4321 + n * 131
	_rng = r
	var cols: int = cfg.cols
	var lv := TY.Level.new()
	lv.n = n
	lv.cfg = cfg
	lv.cols = cols
	lv.solid = PackedByteArray()
	lv.solid.resize(cols * ROWS)
	lv.solid.fill(0)
	lv.w = cols * T
	lv.heights = []
	lv.heights.resize(cols)
	lv.heights.fill(0)
	_lv_tmp = lv
	var diff: int = settings.difficulty
	var rate: float = [0.85, 1.25, 1.55][diff]
	var c := 0
	var h := 2
	var endLen := 34
	while c < 12:
		_ground(c, h)
		c += 1
	var since := 0
	var miniPlaced: bool = cfg.mini == ""
	while c < cols - endLen:
		var ty := r.randf()
		var ln := 0
		if since > 40:
			for i in 6: _ground(c + i, h)
			lv.checkpoints.push_back({"x": (c + 3) * T * 1.0, "y": _top_y(h), "active": false})
			lv.torches.push_back(Vector2((c + 0.5) * T, _top_y(h) - 70))
			c += 6
			since = 0
			continue
		if not miniPlaced and c > cols * 0.5:
			ln = 16
			for i in ln: _ground(c + i, h)
			var m = _add_enemy(cfg.mini, (c + 11) * T, _top_y(h))
			if m != null: m.mini = true
			lv.torches.push_back(Vector2((c + 2) * T, _top_y(h) - 70))
			lv.torches.push_back(Vector2((c + 14) * T, _top_y(h) - 70))
			miniPlaced = true
			c += ln
			since += ln
			continue
		if ty < 0.2:                       # flat run with patrol
			ln = 7 + int(r.randf() * 6)
			for i in ln: _ground(c + i, h)
			if r.randf() < 0.85 * rate: _ground_enemy(c, c + ln, h)
			if r.randf() < 0.35 * rate: _ground_enemy(c + 2, c + ln, h)
			if r.randf() < 0.45:
				for i in range(1, ln - 1, 2): _pickup("coin", (c + i + 0.5) * T, _top_y(h) - 40)
			if r.randf() < 0.3: lv.torches.push_back(Vector2((c + 1 + r.randf() * (ln - 2)) * T, _top_y(h) - 70))
			if r.randf() < 0.35: lv.shadows.push_back(Vector2((c + 1) * T, (c + ln - 1) * T))
		elif ty < 0.34:                    # gap
			var g := 2 + int(r.randf() * 2)
			_coin_arc(c * T - 10.0, (c + g) * T + 10.0, _top_y(h) - 40)
			c += g
			ln = 3
			for i in ln: _ground(c + i, h)
		elif ty < 0.46:                    # steps
			h = clampi(h + (1 if r.randf() < 0.5 else -1) * (1 + int(r.randf() * 2)), 2, 6)
			ln = 6 + int(r.randf() * 4)
			for i in ln: _ground(c + i, h)
			if r.randf() < 0.75 * rate: _ground_enemy(c, c + ln, h)
		elif ty < 0.56 and h <= 4:         # high ledge (climb)
			for i in 2: _ground(c + i, h)
			h = mini(h + 3, 7)
			ln = 7
			for i in range(2, ln + 2): _ground(c + i, h)
			if r.randf() < 0.75:
				var lc := c + 1
				var hb: int = lv.heights[lc]
				for row in range(ROWS - h, ROWS - hb): _sett(lc, row, 3)
			_pickup("crystal", (c + 4) * T, _top_y(h) - 50)
			if r.randf() < 0.7 * rate:
				var sn := []
				for s in SNIPERS:
					if cfg.pool.has(s): sn.push_back(s)
				_add_enemy(sn[r.randi() % sn.size()] if sn.size() > 0 else "merc", (c + 7) * T, _top_y(h))
			ln += 2
		elif ty < 0.7:                     # pit with floating platforms
			var pw := 7 + int(r.randf() * 3)
			var py := clampi(h + 1 + int(r.randf() * 2), 3, 7)
			for cc in [c + 1, c + 2, c + 3, c + pw - 3, c + pw - 2]: _sett(cc, ROWS - py, 1)
			_pickup("potion_red" if r.randf() < 0.3 else "crystal", (c + 2.5) * T, (ROWS - py) * T - 50.0)
			if r.randf() < 0.5 * rate and (cfg.pool.has("flyer") or cfg.pool.has("wraith")):
				_add_enemy("flyer" if cfg.pool.has("flyer") else "wraith", (c + pw / 2.0) * T, (ROWS - py) * T - 120.0)
			c += pw
			ln = 4
			for i in ln: _ground(c + i, h)
		elif ty < 0.8:                     # spikes
			ln = 8
			for i in ln: _ground(c + i, h)
			var s0 := 2 + int(r.randf() * 2)
			var sl := 2 + int(r.randf() * 2)
			for i in range(s0, s0 + sl): _sett(c + i, ROWS - h - 1, 2)
			_coin_arc((c + s0 - 0.5) * T, (c + s0 + sl + 0.5) * T, _top_y(h) - 40)
		elif ty < 0.9:                     # tower with loot + sniper
			ln = 9
			for i in ln: _ground(c + i, h)
			var ph := mini(h + 3, 7)
			for i in range(2, 7): _sett(c + i, ROWS - ph, 1)
			for row in range(ROWS - ph, ROWS - h): _sett(c + 1, row, 3)
			var loot := r.randf()
			var lt := "w_rifle" if loot < 0.22 else ("w_smg" if loot < 0.4 else ("w_magnum" if loot < 0.52 else ("grenade" if loot < 0.68 else ("medkit" if loot < 0.8 else ("potion_blue" if loot < 0.86 else "ammo")))))
			_pickup(lt, (c + 3) * T, (ROWS - ph) * T - 50.0)
			var sn2 := []
			for s in SNIPERS:
				if cfg.pool.has(s): sn2.push_back(s)
			if sn2.size() > 0 and r.randf() < 0.6 * rate: _add_enemy(sn2[r.randi() % sn2.size()], (c + 5.5) * T, (ROWS - ph) * T)
			elif r.randf() < 0.8 * rate: _ground_enemy(c, c + ln, h)
			lv.shadows.push_back(Vector2((c + 2) * T, (c + 7) * T))
		else:                              # squad
			ln = 12
			for i in ln: _ground(c + i, h)
			_ground_enemy(c, c + 5, h)
			_ground_enemy(c + 6, c + 12, h)
			if diff > 0 or n > 2: _ground_enemy(c + 3, c + 9, h)
			_pickup("ammo" if r.randf() < 0.5 else "potion_red", (c + 11) * T, _top_y(h) - 40)
			lv.torches.push_back(Vector2((c + 6) * T, _top_y(h) - 70))
		c += ln
		since += ln
	# boss arena
	var endStart := c
	while h > 2:
		_ground(c, h)
		c += 1
		h -= 1
	while c < cols:
		_ground(c, h)
		c += 1
	for row in ROWS:
		_sett(0, row, 1)
		_sett(cols - 1, row, 1)
	lv.heights[0] = ROWS
	lv.heights[cols - 1] = ROWS
	var gateCol := cols - 4
	lv.gate = {"x": gateCol * T * 1.0, "y": _top_y(lv.heights[gateCol]), "open": false, "openT": 0.0}
	lv.torches.push_back(Vector2((gateCol - 1.3) * T, lv.gate.y - 80))
	lv.torches.push_back(Vector2((gateCol + 2.3) * T, lv.gate.y - 80))
	var a0 := endStart + 3
	lv.arena = {"x0": a0 * T * 1.0, "col": a0, "entered": false}
	_pickup("medkit", (a0 - 2) * T, _top_y(maxi(2, lv.heights[a0 - 2])) - 40)
	_pickup("ammo", (a0 - 4) * T, _top_y(maxi(2, lv.heights[a0 - 4])) - 40)
	lv.boss = make_enemy(cfg.boss, (cols - 10) * T, _top_y(lv.heights[cols - 10]))
	lv.enemies.push_back(lv.boss)
	_lv_tmp = null
	return lv

# ================================================================ collision
func tile_at(lv, c: int, row: int) -> int:
	if c < 0 or c >= lv.cols: return 1
	if row < 0 or row >= ROWS: return 0
	return lv.solid[row * lv.cols + c]
func is_solid(lv, c: int, row: int) -> bool: return tile_at(lv, c, row) == 1
func is_ladder(lv, c: int, row: int) -> bool:
	return c >= 0 and c < lv.cols and row >= 0 and row < ROWS and lv.solid[row * lv.cols + c] == 3
func solid_at(lv, x: float, y: float) -> bool: return is_solid(lv, floori(x / T), floori(y / T))
func box(e) -> Rect2: return Rect2(e.x - e.w / 2.0, e.y - e.h, e.w, e.h)
func move_x(lv, e, dx: float) -> void:
	e.x += dx
	e.hitWall = 0.0
	var l: float = e.x - e.w / 2.0
	var rr: float = e.x + e.w / 2.0
	var r0 := floori((e.y - e.h) / T)
	var r1 := floori((e.y - 0.01) / T)
	if dx > 0:
		var c := floori((rr - 0.01) / T)
		for row in range(r0, r1 + 1):
			if is_solid(lv, c, row):
				e.x = c * T - e.w / 2.0
				e.hitWall = 1.0
				e.vx = 0.0
				return
	elif dx < 0:
		var c2 := floori(l / T)
		for row in range(r0, r1 + 1):
			if is_solid(lv, c2, row):
				e.x = (c2 + 1) * T + e.w / 2.0
				e.hitWall = -1.0
				e.vx = 0.0
				return
func move_y(lv, e, dy: float) -> void:
	e.y += dy
	e.onGround = false
	var c0 := floori((e.x - e.w / 2.0 + 0.01) / T)
	var c1 := floori((e.x + e.w / 2.0 - 0.01) / T)
	if dy > 0:
		var row := floori((e.y - 0.01) / T)
		for c in range(c0, c1 + 1):
			if is_solid(lv, c, row):
				e.y = row * T * 1.0
				e.vy = 0.0
				e.onGround = true
				return
	elif dy < 0:
		var row2 := floori((e.y - e.h) / T)
		for c in range(c0, c1 + 1):
			if is_solid(lv, c, row2):
				e.y = (row2 + 1) * T + e.h
				e.vy = 0.0
				return
func move_body(lv, e, dt: float, grav: float = 2100.0) -> void:
	e.vy = minf(e.vy + grav * dt, 1150.0)
	var steps: int = maxi(1, ceili(maxf(absf(e.vx), absf(e.vy)) * dt / 20.0))
	var hw := 0.0
	for i in steps:
		move_x(lv, e, e.vx * dt / steps)
		if e.hitWall != 0.0:
			hw = e.hitWall
			break
	for i in steps:
		move_y(lv, e, e.vy * dt / steps)
		if e.onGround or e.vy == 0.0: break
	e.hitWall = hw
func ground_below(lv, x: float, y: float) -> bool: return is_solid(lv, floori(x / T), floori((y + 2) / T))
func line_of_sight(lv, x0: float, y0: float, x1: float, y1: float) -> bool:
	var d := hyp(x1 - x0, y1 - y0)
	var n := ceili(d / 18.0)
	for i in range(1, n):
		var tt := float(i) / n
		if solid_at(lv, lerpf(x0, x1, tt), lerpf(y0, y1, tt)): return false
	return true
