# Parasite X II — rendering (split into draw layers so additive glows blend like the original)
extends "res://scripts/actors.gd"

const PK := 0.5   # hero sprites are stored at 2x
var world_xf := Transform2D.IDENTITY
var pit_tex := {}
var fg_pts: Array = []

func make_render_cache() -> void:
	pit_tex["mist"] = grad_tex([rgba(10, 6, 20, 0), rgba(10, 6, 20, 0.9)], [0.0, 1.0], false, 4, 64)
	pit_tex["glow_lava"] = grad_tex([rgba(255, 90, 10, 0), rgba(255, 90, 10, 0.35), rgba(255, 120, 30, 0.6)], [0.0, 0.5, 1.0], false, 4, 64)
	pit_tex["glow_water"] = grad_tex([rgba(60, 160, 255, 0), rgba(60, 160, 255, 0.25), rgba(60, 160, 255, 0.4)], [0.0, 0.5, 1.0], false, 4, 64)
	# foreground silhouettes (bottom tufts), one 1600px strip of polygons
	var r := RandomNumberGenerator.new()
	r.seed = 77
	var x := 0.0
	while x < 1600:
		var h := 14 + r.randf() * 30
		var w := 30 + r.randf() * 60
		var pts := PackedVector2Array([Vector2(x, VH)])
		pts.append_array(quad_pts(Vector2(x, VH), Vector2(x + w * 0.3, VH - h), Vector2(x + w * 0.5, VH - h * 0.7), 6))
		pts.append_array(quad_pts(Vector2(x + w * 0.5, VH - h * 0.7), Vector2(x + w * 0.7, VH - h * 1.2), Vector2(x + w, VH), 6))
		fg_pts.push_back(pts)
		x += 40 + r.randf() * 90

func compute_world_xf() -> void:
	var sx := 0.0
	var sy := 0.0
	if G.shake > 0:
		sx = rnd(-G.shake, G.shake) * 0.6
		sy = rnd(-G.shake, G.shake) * 0.6
	world_xf = Transform2D(Vector2(ZOOM, 0), Vector2(0, ZOOM), Vector2(sx - G.cam * ZOOM, sy - G.camY * ZOOM))
func world_begin() -> void: set_xf(world_xf)
func screen_begin() -> void: set_xf(Transform2D.IDENTITY)
func on_screen(x: float, margin: float = 100.0) -> bool: return x > G.cam - margin and x < G.cam + VWW() + margin

# ================================================================ background & ambience
func bg_geom() -> Rect2:
	var tex: Texture2D = TEX[G.lv.cfg.bg]
	var iw := float(tex.get_width())
	var ih := float(tex.get_height())
	var s := maxf((VH + 70) / ih, (VW + 240) / iw)
	var w := iw * s
	var h := ih * s
	var k2 := (w - VW) / maxf(1.0, G.lv.w - VWW())
	return Rect2(roundf(-G.cam * k2), roundf(VH - h + 30 - G.camY * 0.35), w, h)
func draw_background() -> void:
	var lv = G.lv
	var r := bg_geom()
	img(TEX[lv.cfg.bg], r.position.x, r.position.y, r.size.x, r.size.y)
	if lv.cfg.overlay != null: rect(r.position.x, r.position.y, r.size.x, r.size.y, lv.cfg.overlay)
	rect(r.position.x, r.position.y, r.size.x, r.size.y, rgba(5, 3, 15, 0.22))
	img(GRAD_DOWN, r.position.x, r.position.y + r.size.y * 0.3, r.size.x, r.size.y * 0.7, rgba(5, 3, 15, 0.5))
func update_ambient(dt: float) -> void:
	var a: String = G.lv.cfg.ambient
	var want := 6 if a == "fog" else 40
	while G.amb.size() < want:
		var q := {"x": 0.0, "y": 0.0, "vx": 0.0, "vy": 0.0, "s": 2.0, "o": 0.1, "ph": rnd(0, 6)}
		if a == "fog":
			q.x = rnd(-300, VW + 300)
			q.y = rnd(VH * 0.55, VH * 0.95)
			q.vx = rnd(8, 25)
			q.s = rnd(180, 300)
			q.o = rnd(0.08, 0.16)
		elif a == "fireflies":
			q.x = rnd(0, VW)
			q.y = rnd(80, VH - 60)
			q.vx = rnd(-10, 10)
			q.vy = rnd(-8, 8)
			q.s = rnd(1.5, 3)
		elif a == "embers":
			q.x = rnd(0, VW)
			q.y = VH + rnd(0, 200)
			q.vx = rnd(-15, 15)
			q.vy = rnd(-70, -30)
			q.s = rnd(1.5, 3.5)
		else:
			q.x = rnd(0, VW)
			q.y = rnd(-200, VH)
			q.vx = rnd(-10, 10)
			q.vy = rnd(15, 35)
			q.s = rnd(2, 4)
		G.amb.push_back(q)
	for q in G.amb:
		q.x += q.vx * dt
		q.y += q.vy * dt
		if a == "fog":
			if q.x > VW + 320: q.x = -320.0
		elif q.y < -20 or q.y > VH + 220 or q.x < -20 or q.x > VW + 20:
			q.x = rnd(0, VW)
			q.y = VH + 10.0 if a == "embers" else (-10.0 if a == "spores" else rnd(80, VH - 60))
func draw_fog() -> void:
	if G.lv.cfg.ambient != "fog": return
	for q in G.amb: img(FOG, q.x - q.s, q.y - q.s, q.s * 2, q.s * 2, Color(1, 1, 1, q.o * 1.6))
func draw_ambient_add() -> void:
	var a: String = G.lv.cfg.ambient
	if a == "fog": return
	var col := hx("#c8ff7a") if a == "fireflies" else (hx("#ff9a3a") if a == "embers" else hx("#ff5a8a"))
	for q in G.amb:
		col.a = clampf(0.5 + sin(G.t * 3 + q.ph) * 0.4, 0, 1)
		rect(q.x, q.y, q.s, q.s, col)
func draw_pits() -> void:
	var pit: String = G.lv.cfg.pit
	var x0: float = G.cam - 30.0
	var W := VWW() + 60.0
	if pit == "mist":
		img(pit_tex.mist, x0, VH - 90, W, 90)
		return
	var lava := pit == "lava"
	var y0 := VH - 34
	img(pit_tex["glow_lava" if lava else "glow_water"], x0, y0 - 60, W, 100)
	var pts := PackedVector2Array()
	var cols := PackedColorArray()
	var ctop := hx("#ffd04a") if lava else hx("#9fe8ff")
	var cmid := hx("#ff6a10") if lava else hx("#2a7ad0")
	var cbot := hx("#8a1a00") if lava else hx("#0a1a50")
	var xs: Array = []
	var x := 0.0
	while x <= W + 24:
		xs.push_back(x0 + x)
		x += 24
	for xx in xs:
		pts.push_back(Vector2(xx, y0 + sin(xx * 0.03 + G.t * 2) * 4))
		cols.push_back(ctop)
	for i in range(xs.size() - 1, -1, -1):
		pts.push_back(Vector2(xs[i], y0 + 10))
		cols.push_back(cmid)
	for i in cols.size(): cols[i] = al(cols[i])
	cv.draw_polygon(pts, cols)
	rect(x0, y0 + 10, W, VH - y0 - 10 + 60, cmid.lerp(cbot, 0.5))

# static tile node (whole level drawn once, moved by its transform)
func draw_tiles_static(ci: CanvasItem) -> void:
	var lv = G.lv
	if lv == null: return
	begin_canvas(ci)
	var tex: Texture2D = TEX["tiles_" + lv.cfg.theme]
	var moss: bool = lv.cfg.theme == "ruins" or lv.cfg.theme == "isles"
	for c in lv.cols:
		for row in ROWS:
			var v := tile_at(lv, c, row)
			var x := float(c * T)
			var y := float(row * T)
			if v == 1:
				var above := row > 0 and is_solid(lv, c, row - 1)
				var k := 0 if not above else (2 if (row > 1 and is_solid(lv, c, row - 2)) else 1)
				var vi := int(hash2(c, row) * 4) % 4
				cv.draw_texture_rect_region(tex, Rect2(x, y, T + 0.6, T + 0.6), Rect2(vi * T, k * T, T, T))
				if not is_solid(lv, c - 1, row): cv.draw_rect(Rect2(x, y, 4, T), Color(0, 0, 0, 0.35))
				if not is_solid(lv, c + 1, row): cv.draw_rect(Rect2(x + T - 5, y, 5, T), Color(0, 0, 0, 0.45))
				if row < ROWS - 1 and not is_solid(lv, c, row + 1):
					cv.draw_rect(Rect2(x, y + T - 6, T, 6), Color(0, 0, 0, 0.5))
					if moss and hash2(c, row + 9) < 0.5: cv.draw_rect(Rect2(x + hash2(c, 3) * 40, y + T - 2, 3, 12 + hash2(c, 4) * 22), hx("#2f5d28"))
			elif v == 3:
				cv.draw_texture_rect_region(tex, Rect2(x, y, T, T), Rect2(0, 3 * T, T, T))
			elif v == 2:
				cv.draw_texture_rect_region(tex, Rect2(x, y, T, T), Rect2(T, 3 * T, T, T))

func draw_decals() -> void:
	for d in G.lv.decals:
		if not on_screen(d.x, 20): continue
		var c: Color = d.c
		c.a = 0.75
		ellipse(d.x, d.y + 1, d.w, 2.2, c)
func torch_fl(t: Vector2) -> float: return sin(G.t * 13 + t.x) * 2 + sin(G.t * 7.3 + t.x * 0.3) * 1.5
func lava_theme() -> bool: return G.lv.cfg.theme == "cave" or G.lv.cfg.theme == "volcano"
func draw_torch_glows() -> void:
	var lava := lava_theme()
	for t in G.lv.torches:
		if not on_screen(t.x): continue
		var gs := (170.0 if lava else 130.0) + torch_fl(t) * 6
		img(GLOW, t.x - gs / 2, t.y - 6 - gs / 2, gs, gs, Color(1, 1, 1, 0.55))
func draw_torches() -> void:
	var lava := lava_theme()
	for t in G.lv.torches:
		if not on_screen(t.x): continue
		var x: float = t.x
		if lava:
			rect(x - 4, t.y + 6, 8, 64, hx("#2a2024"))
			poly(PackedVector2Array([Vector2(x - 16, t.y - 2), Vector2(x + 16, t.y - 2), Vector2(x + 8, t.y + 10), Vector2(x - 8, t.y + 10)]), hx("#4a3a30"))
		else:
			rect(x - 3, t.y, 6, 70, hx("#3b2a1c"))
			rect(x - 9, t.y + 64, 18, 6, hx("#3b2a1c"))
			rect(x - 7, t.y, 14, 5, hx("#5a4128"))
		var fl := torch_fl(t)
		var big := 1.5 if lava else 1.0
		ellipse(x, t.y - 6 * big, 6 * big, (11 + fl) * big, hx("#ff9c2a"))
		ellipse(x, t.y - 3 * big, 3 * big, (6 + fl * 0.5) * big, hx("#ffe28a"))
func draw_shadows() -> void:
	for s in G.lv.shadows:
		if s.y < G.cam or s.x > G.cam + VWW(): continue
		img(SHADE, s.x, -200, s.y - s.x, VH + 400)
func draw_checkpoints(add: bool) -> void:
	for c in G.lv.checkpoints:
		if not on_screen(c.x, 80): continue
		var x: float = c.x
		if add:
			if c.active: img(GLOW_RED, x - 40, c.y - 150, 120, 120, Color(1, 1, 1, 0.4))
			continue
		rect(x - 3, c.y - 120, 6, 120, hx("#4a3a2a"))
		rect(x - 5, c.y - 124, 10, 6, hx("#c8a050"))
		var h := 60.0 if c.active else 30.0
		var wave := sin(G.t * 4 + c.x) * 3
		poly(PackedVector2Array([Vector2(x + 3, c.y - 118), Vector2(x + 38 + wave, c.y - 118), Vector2(x + 38 + wave * 1.4, c.y - 118 + h), Vector2(x + 20, c.y - 118 + h - 10), Vector2(x + 3, c.y - 118 + h)]), hx("#c0142e") if c.active else hx("#5a1a24"))
func draw_gate(add: bool) -> void:
	var g: Dictionary = G.lv.gate
	var x: float = g.x
	var y: float = g.y
	if not on_screen(x, 200): return
	var w := T * 2.0
	var h := T * 3.2
	if add:
		if g.open: img(GLOW_BLUE, x - 40, y - h - 20, w + 80, h + 40, Color(1, 1, 1, 0.6 * g.openT))
		return
	rect(x - 22, y - h - 30, w + 44, h + 30, hx("#2a2236"))
	var arch := PackedVector2Array([Vector2(x, y), Vector2(x, y - h + 40)])
	for i in range(0, 13):
		var a := PI + PI * i / 12.0
		arch.push_back(Vector2(x + w / 2 + cos(a) * w / 2, y - h + 40 + sin(a) * w / 2))
	arch.push_back(Vector2(x + w, y))
	poly(arch, hx("#05030a"))
	var lift: float = g.openT * h
	var top := y - h + 12
	for i in 7:
		var bx := x + 4 + i * (w - 8) / 6 - 2
		var by0 := maxf(top, y - h - lift)
		var by1 := y - lift
		if by1 > by0: rect(bx, by0, 5, by1 - by0, hx("#4b4652"))
	for j in range(1, 5):
		var yy := y - lift - j * h / 5
		if yy > top and yy < y: rect(x, yy, w, 4, hx("#4b4652"))
	var outline := PackedVector2Array([Vector2(x - 3, y), Vector2(x - 3, y - h + 40)])
	for i in range(0, 13):
		var a2 := PI + PI * i / 12.0
		outline.push_back(Vector2(x + w / 2 + cos(a2) * (w / 2 + 3), y - h + 40 + sin(a2) * (w / 2 + 3)))
	outline.push_back(Vector2(x + w + 3, y))
	polyline(outline, hx("#5a4f6a"), 6)
	for bx2 in [x - 18, x + w + 4]:
		poly(PackedVector2Array([Vector2(bx2, y - h), Vector2(bx2 + 14, y - h), Vector2(bx2 + 14, y - h + 70), Vector2(bx2 + 7, y - h + 62), Vector2(bx2, y - h + 70)]), hx("#b3122a"))
const PICK_IMG := {"w_smg": "i_smg", "w_rifle": "i_rifle", "w_magnum": "i_pistol2", "ammo": "i_spark"}
const PICK_S := {"coin": 0.45, "crystal": 0.5, "potion_red": 0.55, "potion_blue": 0.55, "medkit": 0.55, "key": 0.5, "grenade": 0.5, "w_smg": 0.2, "w_rifle": 0.14, "w_magnum": 0.36}
func draw_pickups(add: bool) -> void:
	for it in G.lv.pickups:
		if it.taken or not on_screen(it.x, 60): continue
		var x: float = it.x
		var y: float = it.y + sin(it.bob * 3) * 4
		var ty: String = it.type
		if add:
			if ty.begins_with("w_") or ty == "crystal" or ty == "potion_blue":
				img(GLOW if ty.begins_with("w_") else GLOW_BLUE, x - 42, y - 42, 84, 84, Color(1, 1, 1, 0.35 + sin(it.bob * 4) * 0.15))
			continue
		if ty == "ammo":
			rrect(x - 16, y - 11, 32, 22, 3, hx("#3d4a2a"))
			rrect_stroke(x - 16, y - 11, 32, 22, 3, hx("#1c2412"), 2)
			rect(x - 12, y - 3, 24, 6, hx("#d8b04a"))
			for i in 4: rect(x - 11 + i * 6, y - 10, 4, 6, hx("#c0a040"))
			continue
		var tex: Texture2D = TEX.get(PICK_IMG.get(ty, "i_" + ty), null)
		if tex == null: continue
		var s: float = PICK_S.get(ty, 0.5)
		var w := tex.get_width() * s
		var h := tex.get_height() * s
		if ty == "coin": w *= absf(cos(it.bob * 3))
		img(tex, x - w / 2, y - h / 2, w, h)

# ================================================================ enemies
func draw_vision(e) -> void:
	if e.dead or not (e.ai == "gunner" or e.ai == "sniper" or e.ai == "shield") or e.kind == "shadow": return
	var eye := enemy_eye(e)
	var rng: float = e.d.get("vision", 520 if e.alert else 380) * 0.85
	var c := rgba(255, 40, 40, 0.12) if e.alert else (rgba(255, 170, 40, 0.12) if e.seeT > 0 else rgba(255, 230, 120, 0.09))
	poly(PackedVector2Array([eye, Vector2(eye.x + e.dir * rng, eye.y - rng * 0.26), Vector2(eye.x + e.dir * rng, eye.y + rng * 0.32)]), c)
func enemy_xf(e) -> Array:
	# returns [rot, bob, sq]
	var rot := 0.0
	var bob := 0.0
	var sq := 1.0
	if e.dead: rot = e.fallDir * minf(1.0, e.deadT / 0.35) * PI / 2 * 0.95
	elif e.ai == "ghost": bob = sin(e.t * 3) * 6
	elif absf(e.vx) > 5 and e.onGround:
		bob = -absf(sin(e.walk * 4.5)) * 4
		rot = sin(e.walk * 4.5) * 0.05
	else: sq = 1 + sin(e.t * 2.2) * 0.012
	if not e.dead and e.atkT > 0: rot += -e.dir * 0.06
	if e.boss and e.attack == "leap" and not e.onGround: rot = e.dir * 0.25
	return [rot, bob, sq]
func is_parasite(e) -> bool: return e.ai == "crawler" or e.ai == "flyer" or e.ai == "spitter" or e.d.get("procedural", false)
func draw_enemy(e, add: bool) -> void:
	if not on_screen(e.x, 300): return
	if e.dead and e.deadT > 5: return
	if is_parasite(e):
		if not add: draw_parasite(e)
		return
	var tex: Texture2D = TEX.get("e_" + e.spr, null)
	if tex == null: return
	var tr := enemy_xf(e)
	var w: float = e.dw
	var h: float = e.dh * tr[2]
	xsave()
	if e.dead: _alpha *= clampf((5 - e.deadT) / 1.5, 0, 1)
	xt(e.x, e.y)
	xr(tr[0])
	xs(e.dir * e.face, 1)
	if not add:
		img(tex, -w / 2, -h + tr[1], w, h)
		if e.slowT > 0: img(tex, -w / 2, -h + tr[1], w, h, Color(0.5, 0.8, 1.0, 0.45))
	else:
		if e.flash > 0: img(tex, -w / 2, -h + tr[1], w, h, Color(1, 1, 1, 0.65))
		if e.ai == "shield" and not e.dead: img(GLOW_BLUE, w * 0.05, -h * 0.8, w * 0.7, h * 0.6, Color(1, 1, 1, 0.15 + sin(e.t * 5) * 0.08))
	xrestore()
func draw_enemy_top(e) -> void:
	if e.dead or not on_screen(e.x, 300): return
	if e.ai == "sniper" and e.aimT > 0 and e.hasLaser:
		var tip := gun_tip(e)
		var c := hx(e.d.get("laserCol", "#ff2030"))
		c.a = 0.4 + sin(G.t * 40) * 0.2 * (1.0 if e.aimT > 0.8 else 0.0)
		line(tip.x, tip.y, tip.x + cos(e.laserA) * 900, tip.y + sin(e.laserA) * 900, c, 2.0 if e.aimT > 0.8 else 1.0)
	var top: float = e.dh if e.dh > 0 else e.h
	if e.iconT > 0 and e.icon != "":
		text(e.icon, e.x, e.y - top - 16 - sin(e.iconT * 10) * 2, 26, hx("#ff3040") if e.icon == "!" else hx("#ffd040"), "center", {"stroke": Color.BLACK, "strokeW": 4, "en": true})
	if e.elite and e.alert:
		var bw := 70.0
		rect(e.x - bw / 2, e.y - top - 12, bw, 6, Color(0, 0, 0, 0.6))
		rect(e.x - bw / 2, e.y - top - 12, bw * e.hp / e.maxHp, 6, hx("#ff3048"))
func draw_parasite(e) -> void:
	xsave()
	if e.dead:
		_alpha *= clampf(1 - e.deadT * 2, 0, 1)
		if _alpha <= 0:
			xrestore()
			return
	if e.flash > 0 and int(G.t * 30) % 2 == 1: _alpha *= 0.45
	var k: String = e.kind
	var d: float = e.dir
	if k == "crawler":
		var t: float = e.t * 10
		xt(e.x, e.y)
		for i in 4:
			var lx := (-18 + i * 12) * d
			var ph := sin(t + i * 1.6) * 6
			polyline(PackedVector2Array([Vector2(lx, -14), Vector2(lx + 8 * d + ph, -22), Vector2(lx + 12 * d + ph, 0)]), hx("#2a0f22"), 4)
		var pul := sin(e.t * 6) * 2
		ellipse(0, -20, 28 + pul, 17 - pul * 0.5, hx("#3a0e2c"))
		ellipse(-3 * d, -22, 23 + pul, 13 - pul * 0.5, hx("#6b1f52"))
		ellipse(-6 * d, -25, 13, 7, hx("#a43c78"))
		for i in 4: circle((-14 + i * 8) * d, -30 + (i % 2) * 4, 3, hx("#e07ab5"))
		ellipse(18 * d, -22, 7, 6, hx("#ffd23a"))
		ellipse(20 * d, -22, 2, 5, hx("#220000"))
		line(26 * d, -16, 34 * d, -10 + sin(t) * 2, hx("#e8d6c0"), 2)
	elif k == "spitter":
		xt(e.x, e.y)
		var open := 1.0 if e.spitT > 0 else 0.2 + sin(e.t * 2) * 0.1
		rect(-5, -36, 10, 36, hx("#2c4a1e"))
		ellipse(0, -52, 24, 26 + sin(e.t * 3) * 2, hx("#2e4a14"))
		ellipse(-2, -55, 18, 20, hx("#4d7a22"))
		ellipse(-5, -60, 9, 9, hx("#9be04a"))
		ellipse(14 * d, -54, 9, 4 + open * 8, hx("#300810"))
		circle(-6 * d, -64, 4, hx("#ff3040"))
	elif k == "flyer":
		xt(e.x, e.y - 17)
		var fl := sin(e.t * 18)
		for s in [-1.0, 1.0]:
			var pts := PackedVector2Array([Vector2(0, 0)])
			pts.append_array(quad_pts(Vector2(0, 0), Vector2(s * 30, -26 * fl - 10), Vector2(s * 44, -6 * fl), 6))
			pts.append_array(quad_pts(Vector2(s * 44, -6 * fl), Vector2(s * 28, 4), Vector2(0, 6), 6))
			poly(pts, hx("#3a1030"))
		ellipse(0, 0, 15, 12, hx("#4a1038"))
		ellipse(-2, -2, 10, 8, hx("#d9558f"))
		circle(5 * d, -2, 4, hx("#ffd23a"))
	elif e.d.get("procedural", false): draw_host(e)
	xrestore()
func draw_host(e) -> void:
	var t: float = e.t
	var ph2: bool = e.phase == 2
	xt(e.x, e.y)
	for i in 6:
		var a := -PI / 2 + (i - 2.5) * 0.45
		var px := 0.0
		var py := -110.0
		var pts := PackedVector2Array([Vector2(px, py)])
		for k in range(1, 7):
			var aa := a + sin(t * 1.5 + i + k * 0.6) * 0.5
			px += cos(aa) * 26
			py += sin(aa) * 26
			pts.push_back(Vector2(px, py))
		polyline(pts, hx("#4a0c26") if i % 2 else hx("#6a1434"), 16 - i)
	var pul := sin(t * (5 if ph2 else 3)) * 5
	ellipse(0, -100, 95 + pul, 105 - pul * 0.5, hx("#25061a"))
	ellipse(-6, -104, 82 + pul, 90 - pul * 0.5, hx("#7a1640"))
	ellipse(-16, -122, 48, 50, hx("#ff4a6a") if ph2 else hx("#d0406a"))
	ellipse(-6, -104, 70, 76, Color(0.48, 0.09, 0.25, 0.55))
	for ee in [[-35, -140, 16], [20, -160, 11], [40, -110, 9], [-10, -95, 13], [-55, -90, 8]]:
		circle(ee[0], ee[1], ee[2], hx("#fff2b0"))
		var lx: float = clampf((G.player.x - e.x) / 300.0, -1, 1) * ee[2] * 0.4
		circle(ee[0] + lx, ee[1] + 2, ee[2] * 0.55, hx("#ff1020") if ph2 else hx("#b01020"))
	var open := 1.0 if (e.attack == "spores" or e.attack == "spawn") else 0.3
	ellipse(-40, -50, 34, 10 + open * 18, hx("#1a0008"))
	for i in 7:
		var tx := -68 + i * 9.0
		poly(PackedVector2Array([Vector2(tx, -50 - (8 + open * 16)), Vector2(tx + 4, -50 - open * 4), Vector2(tx + 8, -50 - (8 + open * 16))]), hx("#efe0c8"))
func draw_boss_fx(e) -> void:
	if e.attack != "tentacle": return
	var sx: float = e.slamX
	var y: float = e.y
	var t: float = e.attackT
	if not e.done: ellipse(sx, y - 3, 40, 8, Color(1, 0.12, 0.2, 0.25 + sin(G.t * 30) * 0.15))
	elif t < 1.55:
		var k := clampf((t - 0.85) / 0.12, 0, 1) * (1 - clampf((t - 1.3) / 0.2, 0, 1))
		var hgt := 230 * k
		var c0 := hx("#2a1840") if e.kind == "kraken" else hx("#3a0820")
		var c1 := hx("#8a5ab0") if e.kind == "kraken" else hx("#a3245a")
		var pts := PackedVector2Array([Vector2(sx - 26, y)])
		pts.append_array(quad_pts(Vector2(sx - 26, y), Vector2(sx - 18, y - hgt * 0.6), Vector2(sx, y - hgt), 8))
		pts.append_array(quad_pts(Vector2(sx, y - hgt), Vector2(sx + 18, y - hgt * 0.6), Vector2(sx + 26, y), 8))
		poly(pts, c0)
		var pts2 := PackedVector2Array([Vector2(sx - 12, y)])
		pts2.append_array(quad_pts(Vector2(sx - 12, y), Vector2(sx - 8, y - hgt * 0.55), Vector2(sx, y - hgt * 0.92), 8))
		pts2.append_array(quad_pts(Vector2(sx, y - hgt * 0.92), Vector2(sx + 8, y - hgt * 0.55), Vector2(sx + 12, y), 8))
		poly(pts2, c1)

# ================================================================ player
func holds_gun(p) -> bool: return not p.dead and p.state == "normal" and p.hurtT <= 0
func aiming(p) -> bool: return holds_gun(p) and p.reloadT <= 0 and (p.gunT > 0 or in_shoot_held())
func draw_laser(p) -> void:
	if not settings.laser or not aiming(p): return
	var m := muzzle(p)
	var ca := cos(p.aimA)
	var sa := sin(p.aimA)
	var lv = G.lv
	var L2 := 0.0
	var hit := false
	while L2 < 720 and not hit:
		var x: float = m.x + ca * L2
		var y: float = m.y + sa * L2
		if solid_at(lv, x, y): break
		for e in lv.enemies:
			if e.dead or not e.active: continue
			if box(e).has_point(Vector2(x, y)):
				hit = true
				break
		if not hit: L2 += 8
	var x1: float = m.x + ca * L2
	var y1: float = m.y + sa * L2
	line(m.x, m.y, x1, y1, Color(1, 0.12, 0.16, 0.4), 1.4)
	circle(x1, y1, 2.5, Color(1, 0.24, 0.24, 0.9))
func hero_frame(anim: String, f: int, c: Color = Color.WHITE, clip0: float = -1e9, clip1: float = -1e9) -> void:
	var s: Dictionary = SPR[anim]
	var tex := costume_tex(settings.costume, anim)
	if tex == null: return
	var n: int = s.n
	var cols: int = s.cols
	var fw: float = s.fw
	var fh: float = s.fh
	var ax: float = s.ax
	f = clampi(f, 0, n - 1)
	var ox := (f % cols) * fw
	var oy := (f / cols) * fh
	if clip0 < -1e8:
		img_region(tex, Rect2(ox, oy, fw, fh), Rect2(-ax * PK, -(fh - 2) * PK, fw * PK, fh * PK), c)
		return
	var a := maxf(0.0, (fh - 2) - clip0 / PK)
	var b := minf(fh, (fh - 2) - clip1 / PK)
	if b <= a: return
	img_region(tex, Rect2(ox, oy + a, fw, b - a), Rect2(-ax * PK, -(fh - 2 - a) * PK, fw * PK, (b - a) * PK), c)
func draw_gun_overlay(p) -> void:
	if p.weapon == "pistol": return
	var W := w_of(p)
	var gi: Texture2D = TEX[W.img]
	if not (p.anim in ["aim", "runshoot", "jumpshoot", "crouch"]): return
	var m := muzzle(p)
	var t := aim_tilt(p)
	var gw: float = gi.get_width() * W.size
	var gh: float = gi.get_height() * W.size
	xsave()
	xt(m.x, m.y)
	xs(p.dir, 1)
	xr(t * 0.85)
	img(gi, -gw + 4 - p.recoil * 4, -gh * 0.42, gw, gh)
	xrestore()
func draw_player(add: bool) -> void:
	var p = G.player
	if p.inv > 0 and not p.dead and int(G.t * 20) % 2 == 0: return
	var x := roundf(p.x)
	var y := roundf(p.y) + 1
	xsave()
	if p.inShadow and not add: _alpha *= 0.55 if p.crouch else 0.8
	xt(x, y)
	if not add and p.onGround and p.state != "ladder": ellipse(0, 0, 24, 5, Color(0, 0, 0, 0.38))
	if p.dir < 0: xs(-1, 1)
	if add:
		if p.hurtT > 0 or p.slowT > 0: hero_frame(p.anim, p.f, Color(1, 1, 1, 0.35 if p.hurtT > 0 else 0.2))
		xrestore()
		return
	var tilt := aim_tilt(p)
	if p.blendT > 0 and p.prevAnim != "" and SPR.has(p.prevAnim):
		hero_frame(p.prevAnim, p.prevF, Color(1, 1, 1, clampf(p.blendT / 0.09, 0, 1) * 0.85))
	var upper: bool = (p.anim in ["aim", "runshoot", "crouch", "jumpshoot"]) and absf(tilt) > 0.1 and aiming(p)
	if upper:
		var sh := shoulder(p)
		var sx: float = (sh.x - p.x) * p.dir
		var sy: float = sh.y - p.y
		var waist := 34.0 if p.crouch else (40.0 if not p.onGround else 54.0)
		hero_frame(p.anim, p.f, Color.WHITE, waist + 2, -6)
		xsave()
		xt(sx, sy)
		xr(tilt * 0.85)
		xt(-sx, -sy)
		hero_frame(p.anim, p.f, Color.WHITE, 140, waist - 2)
		xrestore()
	else: hero_frame(p.anim, p.f)
	xrestore()
	if p.reloadT > 0:
		var k: float = 1 - p.reloadT / p.reloadDur
		ring(x, y - 112, 9, Color(1, 0.86, 0.47, 0.9), 3, -PI / 2, -PI / 2 + k * TAU)
	if aiming(p) or p.anim == "crouch": draw_gun_overlay(p)

# ================================================================ projectiles & fx
func draw_projectiles_add() -> void:
	for b in G.bullets:
		var mag: bool = b.w == "magnum"
		var ln := 34.0 if mag else 22.0
		var sp := hyp(b.vx, b.vy)
		line(b.x, b.y, b.x - b.vx / sp * ln, b.y - b.vy / sp * ln, hx("#fff3c0") if mag else hx("#ffd77a"), 4.0 if mag else 2.5)
		img(GLOW, b.x - 12, b.y - 12, 24, 24, Color(1, 1, 1, 0.35))
	for s in G.eshots:
		var x: float = s.x
		if s.type == "bullet" or s.type == "ice":
			var sp2 := hyp(s.vx, s.vy)
			var ln2 := 40.0 if s.big else 18.0
			line(x, s.y, x - s.vx / sp2 * ln2, s.y - s.vy / sp2 * ln2, s.col, 3.5 if s.big else 2.5)
		elif s.type == "flame":
			var k: float = s.t / 0.6
			var r: float = (16.0 if s.big else 9.0) + k * (34.0 if s.big else 20.0)
			img(GLOW, x - r, s.y - r, r * 2, r * 2, Color(1, 1, 1, clampf(1 - k, 0, 1)))
		elif s.type == "orb":
			img(GLOW if s.fire else GLOW_PURPLE, x - 22, s.y - 22, 44, 44)
			circle(x, s.y, 5, hx("#ffe0a0") if s.fire else hx("#f0d0ff"))
		elif s.type == "fireball":
			img(GLOW, x - 26, s.y - 26, 52, 52)
			circle(x, s.y, 7, hx("#fff0b0"))
		elif s.type == "shock": img(GLOW_BLUE if G.lv.cfg.theme == "isles" else GLOW, x - 30, s.y - 46, 60, 60, Color(1, 1, 1, 0.85))
		elif s.type == "rocket": img(GLOW, x - 16, s.y - 16, 32, 32)
	for q in G.particles:
		if q.type == "flash":
			xsave()
			xt(q.x, q.y)
			xr(q.a)
			poly(PackedVector2Array([Vector2(0, -5 * q.s), Vector2(26 * q.s, 0), Vector2(0, 5 * q.s)]), hx("#fff2b0"))
			img(GLOW, -26 * q.s, -26 * q.s, 52 * q.s, 52 * q.s)
			xrestore()
		elif q.type == "boom":
			var k2: float = q.t / q.life
			var s2: float = q.s * (1.6 - k2)
			img(GLOW, q.x - 120 * s2, q.y - 120 * s2, 240 * s2, 240 * s2, Color(1, 1, 1, k2))
func draw_projectiles_top() -> void:
	for s in G.eshots:
		var x: float = s.x
		if s.type == "acid" or s.type == "ink" or s.type == "spore":
			circle(x, s.y, s.r, hx("#8bd13a") if s.type == "acid" else (hx("#4a2a7a") if s.type == "ink" else hx("#c43a6a")))
			circle(x - 3, s.y - 3, s.r * 0.35, Color(1, 1, 1, 0.5))
		elif s.type == "rock":
			xsave()
			xt(x, s.y)
			xr(s.t * 6)
			var pts := PackedVector2Array()
			for i in 7:
				var a := i / 7.0 * TAU
				var rr: float = s.r * (0.8 + hash2(i, 3) * 0.4)
				pts.push_back(Vector2(cos(a) * rr, sin(a) * rr))
			poly(pts, hx("#6a6460"))
			pts.push_back(pts[0])
			polyline(pts, hx("#3a3634"), 2)
			xrestore()
		elif s.type == "rocket":
			xsave()
			xt(x, s.y)
			xr(atan2(s.vy, s.vx))
			rect(-12, -4, 22, 8, hx("#556040"))
			poly(PackedVector2Array([Vector2(10, -4), Vector2(17, 0), Vector2(10, 4)]), hx("#c03020"))
			xrestore()
		elif s.type == "axe":
			xsave()
			xt(x, s.y)
			xr(s.t * 14)
			rect(-2, -14, 4, 28, hx("#5a3a20"))
			var ap := PackedVector2Array([Vector2(2, -14)])
			ap.append_array(quad_pts(Vector2(2, -14), Vector2(16, -8), Vector2(2, 2), 6))
			poly(ap, hx("#c8c8d0"))
			xrestore()
	var gtex: Texture2D = TEX.i_grenade
	for g in G.grenades:
		xsave()
		xt(g.x, g.y - 8)
		xr(g.t * 10 * sgn(g.vx if g.vx != 0.0 else 1.0))
		img(gtex, -gtex.get_width() * 0.15, -gtex.get_height() * 0.15, gtex.get_width() * 0.3, gtex.get_height() * 0.3)
		xrestore()
		if g.t > 0.7 and int(g.t * 16) % 2 == 1: circle(g.x, g.y - 14, 3, hx("#ff3030"))
func draw_fx() -> void:
	var dtex: Texture2D = TEX.i_dust
	var ctex: Texture2D = TEX.i_cloud
	for q in G.particles:
		var k: float = q.t / q.life
		if q.type == "blood" or q.type == "spark":
			var c: Color = q.c
			c.a = clampf(k * 1.6, 0, 1)
			rect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s, c)
		elif q.type == "shell":
			xsave()
			xt(q.x, q.y)
			xr(q.rot)
			rect(-2.5, -1.2, 5, 2.4, Color(0.88, 0.69, 0.25, clampf(k * 3, 0, 1)))
			xrestore()
		elif q.type == "smoke": circle(q.x, q.y, q.s * (1.6 - k * 0.6), Color(0.33, 0.31, 0.38, k * 0.35))
		elif q.type == "dust":
			var s: float = q.s * (1.4 - k * 0.6)
			img(dtex, q.x - dtex.get_width() * s / 2, q.y - dtex.get_height() * s / 2, dtex.get_width() * s, dtex.get_height() * s, Color(1, 1, 1, k * 0.8))
		elif q.type == "boom":
			var s3: float = q.s * (1.6 - k)
			img(ctex, q.x - ctex.get_width() * s3 / 2, q.y - ctex.get_height() * s3 / 2, ctex.get_width() * s3, ctex.get_height() * s3, Color(1, 1, 1, k))
	for f in G.floaters: text(f.txt, f.x, f.y, f.size, f.c, "center", {"stroke": Color.BLACK, "strokeW": 4, "alpha": clampf(f.t * 2, 0, 1)})

# ================================================================ HUD & controls
func draw_hud() -> void:
	var p = G.player
	var lv = G.lv
	rrect(12, 10, 300, 62, 10, rgba(10, 5, 15, 0.62))
	rrect_stroke(12, 10, 300, 62, 10, rgba(200, 30, 50, 0.6), 2)
	img(TEX.i_potion_red, 20, 16, 26, 40)
	rrect(54, 20, 248, 15, 6, hx("#2a0c14"))
	var hpk := 1.0 if settings.infHealth else clampf(p.hp / p.maxHp, 0, 1)
	rrect(54, 20, 248 * hpk, 15, 6, hx("#ffd34d") if settings.infHealth else hx("#ff2e4c"))
	rrect(54, 20, 248 * hpk, 6, 3, Color(1, 1, 1, 0.18))
	if settings.infHealth: text("∞", 178, 28, 14, hx("#4a2a00"), "center", {"en": true})
	text("x" + ("∞" if settings.infHealth else str(G.lives)), 56, 55, 16, Color.WHITE, "left", {"en": true})
	var W := w_of(p)
	var wi: Texture2D = TEX[W.img]
	var hh := 18.0
	var ww := minf(60.0, float(wi.get_width()) / wi.get_height() * hh)
	img(wi, 96, 46, ww, hh)
	var am := "∞" if settings.infAmmo else str(p.mag[p.weapon]) + "/" + ("∞" if p.weapon == "pistol" else str(p.ammo[p.weapon]))
	text("..." if p.reloadT > 0 else am, 160, 55, 15, hx("#ff9a5a") if p.reloadT > 0 else hx("#ffd34d"), "left", {"en": true})
	img(TEX.i_grenade, 222, 43, 15, 22)
	text("∞" if settings.infAmmo else str(p.grenades), 242, 55, 16, Color.WHITE, "left", {"en": true})
	var seen := false
	for e in lv.enemies:
		if not e.dead and e.alert and e.active and not e.boss:
			seen = true
			break
	var hidden: bool = p.inShadow and p.crouch
	var ec := hx("#ff3040") if seen else (hx("#5a8aff") if hidden else hx("#c8c0d0"))
	ell_stroke(285, 54, 11, 6, ec, 2)
	circle(285, 54, 1.5 if hidden else 3.0, ec)
	text(str(G.score).pad_zeros(7), VW / 2, 28, 26, hx("#ffe2a8"), "center", {"stroke": Color.BLACK, "strokeW": 5, "en": true})
	text(L("names")[lv.n - 1], VW / 2, 54, 14, hx("#c9b8d8"), "center", {"stroke": Color.BLACK, "strokeW": 3})
	var b = lv.boss
	if b != null and lv.arena.entered and not b.dead:
		var w := minf(520.0, VW * 0.5)
		var x := VW / 2 - w / 2
		var y := VH - 34
		text(boss_name(b.kind), VW / 2, y - 15, 16, hx("#ff9aa8"), "center", {"stroke": Color.BLACK, "strokeW": 4})
		rrect(x - 3, y - 3, w + 6, 18, 6, Color(0, 0, 0, 0.65))
		G.bossBar = lerpf(G.bossBar, maxf(0.0, b.hp) / b.maxHp, 0.1)
		rrect(x, y, w * G.bossBar, 12, 5, hx("#b3122a"))
	if G.msgT > 0 and G.msg != "": text(G.msg, VW / 2, 104, 24, Color.WHITE, "center", {"stroke": Color.BLACK, "strokeW": 5, "glow": hx("#ff2040"), "blur": 10, "alpha": clampf(G.msgT * 2, 0, 1)})
	var lay := touch_layout()
	var pz: Dictionary = lay.pause
	circle(pz.x, pz.y, pz.r, rgba(10, 5, 15, 0.55))
	ring(pz.x, pz.y, pz.r, rgba(220, 40, 60, 0.7), 2)
	rect(pz.x - 8, pz.y - 10, 5, 20, Color.WHITE)
	rect(pz.x + 3, pz.y - 10, 5, 20, Color.WHITE)
	if using_touch: draw_touch_controls(lay)
func draw_btn(b: Dictionary, on: bool) -> void:
	circle(b.x, b.y, b.r, rgba(180, 20, 40, 0.48) if on else rgba(10, 5, 20, 0.16))
	ring(b.x, b.y, b.r, hx("#ff5468", 0.8) if on else Color(1, 1, 1, 0.18), 3)
func draw_touch_controls(lay: Dictionary) -> void:
	var active: bool = touch.joyId != -1
	var jx: float = touch.jbx if active else lay.joy.x
	var jy: float = touch.jby if active else lay.joy.y
	var R: float = lay.joy.r
	var ga := 0.6 if active else 0.28
	circle(jx, jy, R, rgba(10, 5, 20, 0.45 * ga))
	ring(jx, jy, R, Color(1, 1, 1, 0.5 * ga), 2.5)
	for i in 4:
		var a := i * PI / 2
		poly(PackedVector2Array([Vector2(jx + cos(a) * R * 0.86, jy + sin(a) * R * 0.86), Vector2(jx + cos(a + 0.15) * R * 0.68, jy + sin(a + 0.15) * R * 0.68), Vector2(jx + cos(a - 0.15) * R * 0.68, jy + sin(a - 0.15) * R * 0.68)]), Color(1, 1, 1, 0.5 * ga))
	circle(jx + touch.jx * R * 0.6, jy + touch.jy * R * 0.6, R * 0.42, rgba(200, 30, 50, 0.68))
	ring(jx + touch.jx * R * 0.6, jy + touch.jy * R * 0.6, R * 0.42, hx("#ff6a7a", 0.9), 2)
	var p = G.player
	var wh := Color(1, 1, 1, 0.85)
	var b: Dictionary = lay.jump
	draw_btn(b, touch.jump)
	poly(PackedVector2Array([Vector2(b.x, b.y - b.r * 0.42), Vector2(b.x + b.r * 0.38, b.y + b.r * 0.22), Vector2(b.x - b.r * 0.38, b.y + b.r * 0.22)]), wh)
	b = lay.shoot
	draw_btn(b, touch.shoot)
	var gt: Texture2D = TEX[w_of(p).img]
	var w: float = b.r * 1.35
	var h: float = w * gt.get_height() / gt.get_width()
	img(gt, b.x - w / 2, b.y - h / 2, w, h, wh)
	b = lay.roll
	draw_btn(b, touch.roll)
	ring(b.x, b.y, b.r * 0.42, wh, 4, 0.3, PI * 1.7)
	b = lay.grenade
	draw_btn(b, touch.grenade)
	var gr: Texture2D = TEX.i_grenade
	var w2: float = b.r * 0.75
	var h2: float = w2 * gr.get_height() / gr.get_width()
	img(gr, b.x - w2 / 2, b.y - h2 / 2, w2, h2, wh)
	text("∞" if settings.infAmmo else str(p.grenades), b.x + b.r * 0.62, b.y + b.r * 0.62, 13, Color.WHITE, "center", {"en": true, "stroke": Color.BLACK, "strokeW": 3})
	b = lay.knife
	draw_btn(b, touch.knife)
	polyline(PackedVector2Array([Vector2(b.x - b.r * 0.35, b.y - b.r * 0.42), Vector2(b.x - b.r * 0.12, b.y + b.r * 0.02), Vector2(b.x - b.r * 0.32, b.y + b.r * 0.45)]), wh, 6)
	polyline(PackedVector2Array([Vector2(b.x - b.r * 0.12, b.y + b.r * 0.02), Vector2(b.x + b.r * 0.42, b.y - b.r * 0.05)]), wh, 6)
	rect(b.x + b.r * 0.36, b.y - b.r * 0.15, b.r * 0.18, b.r * 0.2, wh)
	b = lay.swap
	draw_btn(b, touch.swap)
	polyline(PackedVector2Array([Vector2(b.x - 12, b.y - 5), Vector2(b.x + 12, b.y - 5), Vector2(b.x + 6, b.y - 11)]), wh, 3)
	polyline(PackedVector2Array([Vector2(b.x + 12, b.y + 5), Vector2(b.x - 12, b.y + 5), Vector2(b.x - 6, b.y + 11)]), wh, 3)
func draw_foreground() -> void:
	var off := -fposmod(G.cam * ZOOM * 1.35, 1600.0)
	var x := off
	var c := Color(0.016, 0.008, 0.03, 0.9)
	while x < VW:
		xsave()
		xt(x, 0)
		for pts in fg_pts: poly(pts, c)
		xrestore()
		x += 1600.0
func draw_screen_fx() -> void:
	img(VIG, -VW * 0.25, -VH * 0.45, VW * 1.5, VH * 1.9)
	if G.hurtFlash > 0: rect(0, 0, VW, VH, Color(0.78, 0, 0.08, G.hurtFlash * 0.5))
	if G.flash > 0: rect(0, 0, VW, VH, Color(1, 0.94, 0.78, G.flash * 0.6))
	if G.player.hp < 30 and not G.player.dead and not settings.infHealth: rect(0, 0, VW, VH, Color(0.63, 0, 0.08, 0.12 + sin(G.t * 6) * 0.08))

# world layers 0..5 (layer 6 = screen/HUD, drawn by main)
func draw_world_layer(idx: int) -> void:
	match idx:
		0:
			screen_begin()
			draw_background()
			draw_fog()
		1:
			screen_begin()
			draw_ambient_add()
			world_begin()
			draw_torch_glows()
			draw_gate(true)
			draw_checkpoints(true)
			draw_pickups(true)
		2:
			world_begin()
			draw_pits()
			draw_torches()
			draw_gate(false)
		3:
			world_begin()
			draw_decals()
			draw_checkpoints(false)
			draw_pickups(false)
			for e in G.lv.enemies:
				if e.active and not e.dead: draw_vision(e)
			for e in G.lv.enemies:
				if e.dead: draw_enemy(e, false)
			for e in G.lv.enemies:
				if not e.dead:
					draw_enemy(e, false)
					if e.boss: draw_boss_fx(e)
			draw_player(false)
		4:
			world_begin()
			for e in G.lv.enemies:
				if not e.dead: draw_enemy(e, true)
			draw_player(true)
			draw_laser(G.player)
			draw_projectiles_add()
		5:
			world_begin()
			draw_projectiles_top()
			draw_shadows()
			draw_fx()
			for e in G.lv.enemies: draw_enemy_top(e)
			screen_begin()
			draw_foreground()
			draw_screen_fx()
