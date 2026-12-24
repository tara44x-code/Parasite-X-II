# Parasite X II — game state, scenes, menus and main loop
extends "res://scripts/render.gd"

const VERSION := "v4.0 (Godot)"
const LayerScript = preload("res://scripts/layer.gd")
var layers: Array = []
var tiles_node: Node2D
var fg_node: Node2D
var tv: VideoStreamPlayer
var embers: Array = []
const WORLD_SCENES := ["play", "pause", "gameover", "clear"]

func _ready() -> void:
	randomize()
	load_settings()
	G = TY.GS.new()
	load_assets()
	audio_init()
	make_render_cache()
	using_touch = OS.has_feature("mobile") or DisplayServer.is_touchscreen_available()
	tv = VideoStreamPlayer.new()
	tv.stream = load("res://assets/bg/title.ogv")
	tv.expand = true
	tv.mouse_filter = Control.MOUSE_FILTER_IGNORE
	tv.finished.connect(_on_tv_finished)
	add_child(tv)
	for i in [0, 1, 2, 3, 4, 5, 101, 8, 6, 7]:
		if i == 101:
			fg_node = Node2D.new()
			fg_node.set_script(LayerScript)
			fg_node.set("idx", 101)
			fg_node.set("m", self)
			add_child(fg_node)
			continue
		var n := Node2D.new()
		n.set_script(LayerScript)
		n.set("idx", i)
		n.set("m", self)
		if i == 1 or i == 4:
			var mat := CanvasItemMaterial.new()
			mat.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
			n.material = mat
		add_child(n)
		layers.push_back(n)
		if i == 2:
			tiles_node = Node2D.new()
			tiles_node.set_script(LayerScript)
			tiles_node.set("idx", 100)
			tiles_node.set("m", self)
			add_child(tiles_node)
	apply_quality()
	set_scene("title")

func _on_tv_finished() -> void:
	if is_menu_scene(): tv.play()

# ---- menu actions (Callables, no multi-line lambdas)
func act_options_from_title() -> void:
	G.optionsReturn = "title"
	set_scene("options")
func act_options_from_pause() -> void:
	G.optionsReturn = "pause"
	set_scene("options")
func act_menu_from_pause() -> void:
	G.optionsReturn = "title"
	set_scene("title")
func act_diff() -> void:
	settings.difficulty = (settings.difficulty + 1) % 3
	save_settings()
func act_lang() -> void:
	settings.lang = "en" if settings.lang == "ar" else "ar"
	save_settings()
func act_vib() -> void:
	settings.vibration = not settings.vibration
	save_settings()
	vibrate(60)
func act_ctl() -> void:
	settings.controls = (settings.controls + 1) % 3
	save_settings()
func act_costume_open() -> void:
	G.costumeBrowse = settings.costume
	G.costumeReturn = "options"
	set_scene("costume")
func act_quality() -> void:
	settings.quality = (settings.quality + 1) % 3
	save_settings()
	apply_quality()
func act_toggle(k: String) -> void:
	settings[k] = not settings[k]
	save_settings()
func act_slide(v: float, k: String) -> void:
	settings[k] = v
	save_settings()
func act_costume_step(dirn: int) -> void: G.costumeBrowse = (G.costumeBrowse + dirn + 10) % 10
func act_costume_select(c: int) -> void:
	settings.costume = c
	save_settings()
	load_costume(c)
	sfx("power")
func act_quit() -> void: get_tree().quit()

func apply_quality() -> void:
	var w := get_tree().root
	w.content_scale_mode = Window.CONTENT_SCALE_MODE_VIEWPORT if settings.quality == 0 else Window.CONTENT_SCALE_MODE_CANVAS_ITEMS

func is_menu_scene() -> bool:
	return G.scene in ["title", "levels", "exitq", "costume", "victory"] or (G.scene == "options" and G.optionsReturn == "title")
func world_visible() -> bool:
	return G.lv != null and (G.scene in WORLD_SCENES or (G.scene == "options" and G.optionsReturn == "pause"))

func set_scene(s: String) -> void:
	G.prevScene = G.scene
	G.scene = s
	G.sceneT = 0.0
	ui_focus = 0
	taps = []
	downs = []
	if is_menu_scene():
		if mus_track != "": music_stop()
		if tv and not tv.is_playing(): tv.play()
		if tv: tv.paused = false
	elif tv and tv.is_playing():
		tv.stop()
	if s == "play": music_start("boss" if (G.lv.arena.entered and not G.lv.boss.dead) else LEVELS[G.lv.n - 1].music)
func show_msg(m: String, t: float = 2.2) -> void:
	G.msg = m
	G.msgT = t

func start_level(n: int, keep: bool) -> void:
	G.lvNum = n
	G.lv = gen_level(n)
	var old = G.player
	var sx := 3.0 * T
	var sy := float((ROWS - G.lv.heights[3]) * T)
	G.player = make_player(sx, sy)
	if keep and old != null:
		var p = G.player
		p.owned = old.owned
		p.ammo = old.ammo
		p.grenades = old.grenades
		p.weapon = old.weapon
		p.mag = old.mag
	if not keep:
		G.score = 0
		G.lives = [5, 3, 2][settings.difficulty]
	G.bullets = []
	G.eshots = []
	G.grenades = []
	G.particles = []
	G.floaters = []
	G.timers = []
	G.kills = 0
	G.levelTime = 0.0
	G.cam = 0.0
	G.camY = VH - VHW()
	G.amb = []
	G.bossBar = 1.0
	G.shake = 0.0
	G.flash = 0.0
	G.hurtFlash = 0.0
	G.look = 0.0
	load_costume(settings.costume)
	G.lv.dirty = true
	tiles_node.queue_redraw()
	set_scene("intro")
func level_complete() -> void:
	var bonus := maxi(0, int(round(4000 - G.levelTime * 8))) + int(round(G.player.hp)) * 5
	G.score += bonus
	G.lastBonus = bonus
	progress.unlocked = maxi(progress.unlocked, mini(5, G.lvNum + 1))
	progress.best = maxi(progress.best, G.score)
	save_progress()
	sfx("win")
	vibrate(150)
	set_scene("victory" if G.lvNum >= 5 else "clear")

func update_play(dt: float) -> void:
	var p = G.player
	var lv = G.lv
	G.levelTime += dt
	update_touch()
	var lay := touch_layout()
	var pause_hit := false
	for d in downs:
		if hyp(d.x - lay.pause.x, d.y - lay.pause.y) < 40: pause_hit = true
	if once([KEY_ESCAPE, KEY_P]) or pause_hit:
		downs = []
		set_scene("pause")
		return
	# timers (delayed explosions, double orbs)
	var keep_t := []
	for tm in G.timers:
		tm[0] -= dt
		if tm[0] <= 0: (tm[1] as Callable).call()
		else: keep_t.push_back(tm)
	G.timers = keep_t
	update_player(dt)
	for e in lv.enemies: update_enemy(e, dt)
	if lv.enemies.size() > 90: lv.enemies = lv.enemies.filter(func(e): return not e.dead or e.boss or e.deadT < 5)
	update_projectiles(dt)
	update_pickups(dt)
	update_fx(dt)
	update_ambient(dt)
	if G.scene != "play": return
	if not lv.arena.entered and p.x > lv.arena.x0 + 2 * T:
		lv.arena.entered = true
		var col: int = lv.arena.col
		for row in range(0, ROWS - lv.heights[col]): lv.solid[row * lv.cols + col] = 1
		tiles_node.queue_redraw()
		lv.boss.active = true
		sfx("roar")
		G.shake = 14.0
		show_msg(boss_name(lv.boss.kind), 2.5)
		music_start("boss")
	var alerted := false
	for e in lv.enemies:
		if not e.dead and e.alert and absf(e.x - p.x) < VWW():
			alerted = true
			break
	music_set_intensity(1.0 if alerted else 0.15)
	var vw := VWW()
	var vh := VHW()
	G.look = lerpf(G.look, p.dir * vw * 0.12 + p.vx * 0.12, 1 - pow(0.08, dt))
	var target: float = p.x - vw * 0.45 + G.look
	var minX := 0.0
	var maxX: float = lv.w - vw
	if lv.arena.entered: minX = minf(lv.arena.x0, maxX)
	G.cam = clampf(lerpf(G.cam, target, 1 - pow(0.0015, dt)), minX, maxf(minX, maxX))
	var ty := clampf(p.y - vh * 0.7, 0, VH - vh)
	G.camY = lerpf(G.camY, ty, 1 - pow(0.02, dt))
	if G.shake > 0: G.shake = maxf(0.0, G.shake - dt * 40)
	if G.flash > 0: G.flash = maxf(0.0, G.flash - dt * 2.5)
	if G.hurtFlash > 0: G.hurtFlash = maxf(0.0, G.hurtFlash - dt * 2.5)
	if G.msgT > 0: G.msgT -= dt
	if lv.boss != null and lv.arena.entered: G.bossBar = lerpf(G.bossBar, maxf(0.0, lv.boss.hp) / lv.boss.maxHp, 1 - pow(0.002, dt))

# HUD and touch buttons only redraw when what they show changes
func hud_sig() -> String:
	var p = G.player
	var lv = G.lv
	var seen := false
	for e in lv.enemies:
		if not e.dead and e.alert and e.active and not e.boss:
			seen = true
			break
	var b = lv.boss
	var bb := -1
	if b != null and lv.arena.entered and not b.dead: bb = int(G.bossBar * 300)
	var mf := 0
	if G.msgT > 0: mf = int(clampf(G.msgT * 2, 0, 1) * 20)
	var f := int(G.fps) if settings.showFps else 0
	return str([G.score, int(p.hp), G.lives, p.weapon, p.mag[p.weapon], p.ammo.get(p.weapon, 0), p.grenades, p.reloadT > 0, seen, p.inShadow and p.crouch, G.msg, mf, bb, f, VW, settings.lang])
func touch_sig() -> String:
	var p = G.player
	return str([touch.jump, touch.shoot, touch.roll, touch.grenade, touch.knife, touch.swap, int(touch.jx * 30), int(touch.jy * 30), touch.joyId, int(touch.jbx), int(touch.jby), p.grenades, p.weapon, VW, settings.controls, using_touch])

# ================================================================ menus: build (update) + draw
func on_off(v) -> String: return L("on") if v else L("off")
func build_title() -> void:
	ui_reset()
	var items := [["play", L("play"), start_level.bind(1, false)], ["levels", L("levels"), set_scene.bind("levels")], ["options", L("options"), act_options_from_title], ["exit", L("exit"), set_scene.bind("exitq")]]
	var n := items.size()
	var gap := 12.0
	var h := 54.0
	var area := minf(VW - 40, VW * 0.66)
	var w := minf(205.0, (area - gap * (n - 1)) / n)
	var total := w * n + gap * (n - 1)
	var x := clampf(VW * 0.7 - total / 2, 20, VW - total - 20)
	for it in items:
		ui_button(it[0], it[1], x, VH - h - 26, w, h, it[2], {"size": 20})
		x += w + gap
	ui_update()
func build_levels() -> void:
	ui_reset()
	var n := 5
	var gap := 14.0
	var w := minf(190.0, (VW - 60 - gap * (n - 1)) / n)
	var h := 250.0
	var x0 := VW / 2 - (w * n + gap * (n - 1)) / 2
	for i in n:
		var lock: bool = i + 1 > progress.unlocked
		var act = null
		if not lock: act = start_level.bind(i + 1, false)
		ui_button("lv%d" % i, "", x0 + i * (w + gap), 110, w, h, act, {"card": true, "lock": lock, "i": i})
	ui_button("back", L("back"), VW / 2 - 110, VH - 74, 220, 50, set_scene.bind("title"))
	if once([KEY_ESCAPE, KEY_BACKSPACE]):
		set_scene("title")
		return
	ui_update()
func opt_slider(k: String, x: float, y: float, w: float, h: float) -> void:
	ui_button(k, L(k), x, y, w, h, null, {"slider": true, "value": settings[k], "onSlide": act_slide.bind(k)})
func opt_toggle(k: String, x: float, y: float, w: float, h: float) -> void:
	ui_button(k, L(k), x, y, w, h, act_toggle.bind(k), {"value": on_off(settings[k])})
func build_options() -> void:
	var keep := ui_focus
	ui_reset()
	var colW := minf(420.0, (VW - 60) / 2)
	var h := 42.0
	var gap := 6.0
	var y0 := 86.0
	var rtl: bool = settings.lang == "ar"
	var xa := (VW / 2 + 10) if rtl else (VW / 2 - colW - 10)
	var xb := (VW / 2 - colW - 10) if rtl else (VW / 2 + 10)
	var y := y0
	opt_slider("music", xa, y, colW, h)
	y += h + gap
	opt_slider("sfx", xa, y, colW, h)
	y += h + gap
	ui_button("diff", L("difficulty"), xa, y, colW, h, act_diff, {"value": L("diff")[settings.difficulty]})
	y += h + gap
	ui_button("lang", L("language"), xa, y, colW, h, act_lang, {"value": "العربية" if settings.lang == "ar" else "English"})
	y += h + gap
	ui_button("vib", L("vibration"), xa, y, colW, h, act_vib, {"value": on_off(settings.vibration)})
	y += h + gap
	ui_button("ctl", L("controls"), xa, y, colW, h, act_ctl, {"value": L("size")[settings.controls]})
	y = y0
	ui_button("cos", L("costume"), xb, y, colW, h, act_costume_open, {"value": L("costumes")[settings.costume]})
	y += h + gap
	for k in ["infHealth", "infAmmo", "gore", "laser"]:
		opt_toggle(k, xb, y, colW, h)
		y += h + gap
	ui_button("quality", L("quality"), xb, y, colW, h, act_quality, {"value": L("qual")[settings.quality]})
	y += h + gap
	opt_toggle("showFps", xb, y, colW, h)
	ui_button("back", L("back"), VW / 2 - 110, VH - 70, 220, 48, set_scene.bind(G.optionsReturn))
	ui_focus = mini(keep, ui_buttons.size() - 1)
	if once([KEY_ESCAPE, KEY_BACKSPACE]):
		set_scene(G.optionsReturn)
		return
	ui_update()
func build_costume() -> void:
	var c: int = G.costumeBrowse
	var cx := VW / 2
	var fy := VH - 150
	ui_reset()
	ui_button("prev", "◀", cx - 260, fy - 150, 70, 70, act_costume_step.bind(-1), {"size": 30})
	ui_button("next", "▶", cx + 190, fy - 150, 70, 70, act_costume_step.bind(1), {"size": 30})
	var sel: bool = settings.costume == c
	ui_button("sel", ("✓ " + L("select")) if sel else L("select"), cx - 230, VH - 66, 220, 50, act_costume_select.bind(c))
	ui_button("back", L("back"), cx + 10, VH - 66, 220, 50, set_scene.bind(G.costumeReturn))
	if once([KEY_LEFT, KEY_A]): G.costumeBrowse = (c + 9) % 10
	if once([KEY_RIGHT, KEY_D]): G.costumeBrowse = (c + 1) % 10
	if once([KEY_ESCAPE, KEY_BACKSPACE]):
		set_scene(G.costumeReturn)
		return
	ui_update()
func build_exitq() -> void:
	ui_reset()
	ui_button("yes", L("yes"), VW / 2 - 230, VH / 2, 200, 54, act_quit)
	ui_button("no", L("no"), VW / 2 + 30, VH / 2, 200, 54, set_scene.bind("title"))
	if once([KEY_ESCAPE]):
		set_scene("title")
		return
	ui_update()
func overlay_lines() -> Array:
	match G.scene:
		"gameover": return [L("score") + ": " + str(G.score), L("best") + ": " + str(progress.best)]
		"clear": return [L("score") + ": " + str(G.score) + "   (+" + str(G.lastBonus) + ")", L("kills") + ": " + str(G.kills) + "    " + L("time") + ": " + fmt_time(G.levelTime)]
	return []
func build_overlay(buttons: Array) -> void:
	ui_reset()
	var y := 164.0 + overlay_lines().size() * 32 + 16
	for b in buttons:
		ui_button(b[0], b[1], VW / 2 - 130, y, 260, 52, b[2])
		y += 64
	ui_update()
func fmt_time(s: float) -> String: return "%d:%02d" % [int(s / 60), int(fmod(s, 60))]
func build_victory() -> void:
	ui_reset()
	ui_button("menu", L("mainmenu"), VW / 2 - 130, 330, 260, 52, set_scene.bind("title"))
	ui_update()

# ================================================================ main loop
func _input(event: InputEvent) -> void:
	if event is InputEventScreenTouch and event.pressed and not OS.has_feature("pc"): using_touch = true
	handle_input(event)

func _notification(what: int) -> void:
	if what == NOTIFICATION_WM_GO_BACK_REQUEST: on_back()
	elif what == NOTIFICATION_APPLICATION_PAUSED or (what == NOTIFICATION_APPLICATION_FOCUS_OUT and OS.has_feature("mobile")):
		if G != null and G.scene == "play": set_scene("pause")
func on_back() -> void:
	var s: String = G.scene
	if s == "play": set_scene("pause")
	elif s == "pause": set_scene("play")
	elif s == "options": set_scene(G.optionsReturn)
	elif s == "costume": set_scene(G.costumeReturn)
	elif s == "title": set_scene("exitq")
	else: set_scene("title")

func _process(delta: float) -> void:
	VW = get_viewport_rect().size.x
	var raw := minf(delta, 0.1)
	G.dtAvg = raw if G.dtAvg == 0.0 else G.dtAvg * 0.8 + raw * 0.2
	var dt := minf(0.05, G.dtAvg if absf(raw - G.dtAvg) < 0.006 else raw)
	G.fps = Engine.get_frames_per_second()
	G.t += dt
	G.sceneT += dt
	match G.scene:
		"title": build_title()
		"levels": build_levels()
		"options": build_options()
		"costume": build_costume()
		"exitq": build_exitq()
		"intro":
			if G.sceneT > 3.6 or (G.sceneT > 0.6 and (taps.size() > 0 or once([KEY_ENTER, KEY_SPACE]))):
				taps = []
				set_scene("play")
		"play":
			if G.hitstop > 0: G.hitstop -= dt
			else:
				var n := ceili(dt / (1.0 / 60.0))
				for i in n:
					if G.scene != "play": break
					update_play(dt / n)
		"pause":
			if once([KEY_ESCAPE, KEY_P]): set_scene("play")
			else: build_overlay([["resume", L("resume"), set_scene.bind("play")], ["opt", L("options"), act_options_from_pause], ["menu", L("mainmenu"), act_menu_from_pause]])
		"gameover": build_overlay([["retry", L("retry"), start_level.bind(G.lvNum, false)], ["menu", L("mainmenu"), set_scene.bind("title")]])
		"clear": build_overlay([["next", L("next"), start_level.bind(G.lvNum + 1, true)], ["menu", L("mainmenu"), set_scene.bind("title")]])
		"victory": build_victory()
	music_apply()
	# title video: cover the screen
	if tv:
		tv.visible = is_menu_scene()
		if tv.visible:
			var s := maxf(VW / 960.0, VH / 540.0)
			tv.size = Vector2(960 * s, 540 * s)
			tv.position = Vector2((VW - tv.size.x) / 2, (VH - tv.size.y) / 2)
			tv.volume_db = linear_to_db(maxf(0.0001, settings.music))
	if world_visible(): compute_world_xf()
	if tiles_node:
		tiles_node.visible = world_visible()
		tiles_node.transform = world_xf
	if fg_node:
		fg_node.visible = world_visible()
		if G.lv != null: fg_node.position = Vector2(-fposmod(G.cam * ZOOM * 1.35, 1600.0), 0)
	for l in layers:
		var li: int = l.idx
		if (li == 6 or li == 7) and G.scene == "play":
			var sg := hud_sig() if li == 6 else touch_sig()
			if sg == l.sig: continue
			l.sig = sg
		else: l.sig = ""
		l.queue_redraw()
	taps = []
	downs = []
	pressed_once.clear()

# called by each layer node from its _draw()
func draw_layer(ci: CanvasItem, idx: int) -> void:
	if idx == 100:
		if G.lv != null: draw_tiles_static(ci)
		return
	if idx == 101:
		draw_fg_static(ci)
		return
	if idx == 8:
		begin_canvas(ci)
		if world_visible(): draw_screen_fx()
		return
	if idx == 7:
		begin_canvas(ci)
		if G.scene == "play" and using_touch: draw_touch_controls(touch_layout())
		return
	begin_canvas(ci)
	if world_visible():
		if idx < 6: draw_world_layer(idx)
		else: draw_screen_layer()
		return
	# menus & intro
	match idx:
		0: draw_menu_bg()
		1: draw_menu_embers()
		6: draw_screen_layer()

func draw_menu_bg() -> void:
	if G.scene == "intro":
		draw_background()
		rect(0, 0, VW, VH, Color(0, 0, 0, 0.78 - minf(0.3, G.sceneT * 0.2)))
		return
	if tv == null or not tv.is_playing():
		var t: Texture2D = TEX.title
		var s := maxf(VW / t.get_width(), VH / t.get_height())
		img(t, (VW - t.get_width() * s) / 2, (VH - t.get_height() * s) / 2, t.get_width() * s, t.get_height() * s)
	var dim := 0.0
	match G.scene:
		"levels": dim = 0.75
		"options": dim = 0.74
		"costume": dim = 0.8
		"exitq": dim = 0.7
		"victory": dim = 0.55
	if dim > 0: rect(0, 0, VW, VH, Color(0.016, 0.008, 0.04, dim))
	if G.scene == "title": img(GRAD_DOWN, 0, VH * 0.6, VW, VH * 0.4, Color(0, 0, 0, 0.6))
func draw_menu_embers() -> void:
	if G.scene == "intro": return
	if embers.size() < 18: embers.push_back({"x": rnd(0, VW), "y": VH + 10, "vx": rnd(-20, 30), "vy": rnd(-60, -25), "s": rnd(2, 5), "r": randf() < 0.5})
	for e in embers:
		e.x += e.vx / 60.0 + sin(G.t + e.y * 0.02) * 0.3
		e.y += e.vy / 60.0
		rect(e.x, e.y, e.s, e.s, rgba(255, 60, 70, 0.7) if e.r else rgba(255, 170, 90, 0.6))
	embers = embers.filter(func(e): return e.y > -10)

func draw_screen_layer() -> void:
	screen_begin()
	var sc: String = G.scene
	if sc == "play":
		draw_hud()
	elif sc in ["pause", "gameover", "clear"]:
		rect(0, 0, VW, VH, Color(0.016, 0.008, 0.04, 0.72))
		var title: String = L("paused") if sc == "pause" else (L("gameover") if sc == "gameover" else L("clear"))
		var col := Color.WHITE if sc == "pause" else (hx("#ff3048") if sc == "gameover" else hx("#ffdf8a"))
		text(title, VW / 2, 104, 46, col, "center", {"glow": col, "blur": 20, "stroke": Color.BLACK, "strokeW": 6})
		var ls := overlay_lines()
		for i in ls.size(): text(ls[i], VW / 2, 164 + i * 32, 20, hx("#eeeeee"))
		ui_draw(G.t)
	elif sc == "title":
		ui_draw(G.t)
		if progress.best > 0: text(L("best") + ": " + str(progress.best), VW - 24, 26, 15, hx("#d8c8e0"), "right", {"stroke": Color.BLACK, "strokeW": 3})
		text(VERSION, 14, VH - 14, 11, Color(1, 1, 1, 0.45), "left", {"en": true})
	elif sc == "levels": draw_levels()
	elif sc == "options":
		if G.optionsReturn == "pause": rect(0, 0, VW, VH, Color(0.016, 0.008, 0.04, 0.78))
		text(L("options"), VW / 2, 50, 34, Color.WHITE, "center", {"glow": hx("#ff2040"), "blur": 18})
		ui_draw(G.t)
	elif sc == "costume": draw_costume()
	elif sc == "exitq":
		text(L("exitq"), VW / 2, VH / 2 - 60, 34, Color.WHITE, "center", {"glow": hx("#ff2040")})
		ui_draw(G.t)
	elif sc == "intro": draw_intro()
	elif sc == "victory":
		_alpha = clampf(G.sceneT, 0, 1)
		text(L("victory"), VW / 2, 104, 42, hx("#ffdf8a"), "center", {"glow": hx("#ff2040"), "blur": 24, "stroke": Color.BLACK, "strokeW": 6})
		text(L("credits"), VW / 2, 160, 22, Color.WHITE, "center", {"stroke": Color.BLACK, "strokeW": 4})
		text(L("score") + ": " + str(G.score), VW / 2, 206, 28, hx("#ffe2a8"), "center", {"stroke": Color.BLACK, "strokeW": 5})
		text(L("best") + ": " + str(progress.best), VW / 2, 244, 18, hx("#dddddd"), "center", {"stroke": Color.BLACK, "strokeW": 4})
		text(L("thanks"), VW / 2, 284, 20, hx("#ff9aa8"), "center", {"stroke": Color.BLACK, "strokeW": 4})
		_alpha = 1.0
		ui_draw(G.t)
	if settings.showFps and sc == "play":
		var f: float = G.fps
		text(str(int(f)) + " FPS", 12, VH - 12, 13, hx("#7dff9a") if f > 50 else (hx("#ffd34d") if f > 35 else hx("#ff5a6a")), "left", {"en": true, "stroke": Color.BLACK, "strokeW": 3})

func draw_levels() -> void:
	text(L("levels"), VW / 2, 60, 36, Color.WHITE, "center", {"glow": hx("#ff2040"), "blur": 18})
	for b in ui_buttons:
		if not b.o.get("card", false): continue
		var i: int = b.o.i
		var lock: bool = b.o.lock
		var x: float = b.x
		var y: float = b.y
		var w: float = b.w
		var h: float = b.h
		var bg: Texture2D = TEX[LEVELS[i].bg]
		var s := h / bg.get_height()
		var off := (bg.get_width() * s - w) * (0.15 + i * 0.17)
		img_region(bg, Rect2(off / s, 0, w / s, bg.get_height()), Rect2(x, y, w, h))
		if LEVELS[i].overlay != null: rect(x, y, w, h, LEVELS[i].overlay)
		img(GRAD_DOWN, x, y + h * 0.4, w, h * 0.6, Color(0, 0, 0, 0.85))
		if lock: rect(x, y, w, h, Color(0, 0, 0, 0.6))
		var focused: bool = ui_buttons[ui_focus] == b and not using_touch
		rrect_stroke(x, y, w, h, 12, hx("#ff3b4e") if focused else (rgba(120, 110, 130, 0.6) if lock else hx("#c0213a")), 4 if focused else 2)
		text(str(i + 1), x + w / 2, y + h - 74, 34, hx("#777777") if lock else Color.WHITE, "center", {"en": true, "stroke": Color.BLACK, "strokeW": 5})
		text(L("names")[i], x + w / 2, y + h - 38, 15, hx("#888888") if lock else hx("#ffd8de"), "center", {"stroke": Color.BLACK, "strokeW": 3})
		text(("🔒 " + L("locked")) if lock else boss_name(LEVELS[i].boss), x + w / 2, y + h - 16, 11, hx("#888888") if lock else hx("#ff8a98"), "center", {"stroke": Color.BLACK, "strokeW": 3})
	ui_draw(G.t)
func draw_costume() -> void:
	text(L("costume"), VW / 2, 48, 34, Color.WHITE, "center", {"glow": hx("#ff2040"), "blur": 18})
	var c: int = G.costumeBrowse
	var cx := VW / 2
	var fy := VH - 150
	img(GLOW_RED, cx - 170, fy - 260, 340, 340, Color(1, 1, 1, 0.5))
	ellipse(cx, fy, 90, 14, Color(0, 0, 0, 0.5))
	var show_run := int(G.t / 2.5) % 2 == 1
	var anim := "run" if show_run else "idle"
	var s: Dictionary = SPR[anim]
	var tex := costume_tex(c, anim)
	var n: int = s.n
	var f := (int(G.t * 13) if show_run else int(G.t * 8)) % n
	var k := 1.1
	var cols: int = s.cols
	var fw: float = s.fw
	var fh: float = s.fh
	img_region(tex, Rect2((f % cols) * fw, (f / cols) * fh, fw, fh), Rect2(cx - float(s.ax) * k, fy - (fh - 2) * k, fw * k, fh * k))
	text(L("costumes")[c], cx, VH - 118, 26, hx("#ffd8de"), "center", {"stroke": Color.BLACK, "strokeW": 5})
	text(str(c + 1) + " / 10", cx, VH - 90, 14, hx("#bbbbbb"), "center", {"en": true})
	ui_draw(G.t)
func draw_intro() -> void:
	var lv = G.lv
	_alpha = clampf(G.sceneT * 2, 0, 1)
	text(L("level") + " " + str(lv.n), VW / 2, VH / 2 - 92, 24, hx("#ff9aa8"), "center", {"stroke": Color.BLACK, "strokeW": 4})
	text(L("names")[lv.n - 1], VW / 2, VH / 2 - 44, 50, Color.WHITE, "center", {"glow": hx("#ff2040"), "blur": 22, "stroke": Color.BLACK, "strokeW": 6})
	text("☠ " + boss_name(lv.cfg.boss), VW / 2, VH / 2 + 10, 20, hx("#ff6b7a"), "center", {"stroke": Color.BLACK, "strokeW": 4})
	text(L("help"), VW / 2, VH / 2 + 52, 16, hx("#d8cce0"), "center", {"stroke": Color.BLACK, "strokeW": 3})
	if not using_touch: text(L("keys"), VW / 2, VH / 2 + 86, 13, hx("#a090b0"), "center", {"en": true})
	if G.sceneT > 1: text(L("tap"), VW / 2, VH - 46, 18, Color(1, 1, 1, 0.5 + sin(G.t * 4) * 0.4), "center")
	_alpha = 1.0
