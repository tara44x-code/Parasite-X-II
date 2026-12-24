# Parasite X II — core: helpers, settings, text, assets, audio, input, UI widgets
extends Node2D

const VH := 540.0
const T := 54
const ROWS := 10
var VW := 960.0
var ZOOM := 1.22
func VWW() -> float: return VW / ZOOM
func VHW() -> float: return VH / ZOOM

# ================================================================ utils
func sgn(v: float) -> float: return -1.0 if v < 0.0 else 1.0
func rnd(a: float, b: float) -> float: return a + randf() * (b - a)
func pick(arr: Array): return arr[randi() % arr.size()]
func hyp(a: float, b: float) -> float: return sqrt(a * a + b * b)
func hash2(a: int, b: int) -> float:
	var h: int = (a * 374761393 + b * 668265263) & 0xFFFFFFFF
	h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
	return float((h ^ (h >> 16)) & 0xFFFFFFFF) / 4294967296.0
func overlap(a: Rect2, b: Rect2) -> bool:
	return a.position.x < b.end.x and a.end.x > b.position.x and a.position.y < b.end.y and a.end.y > b.position.y
func rgba(r: float, g: float, b: float, a: float = 1.0) -> Color: return Color(r / 255.0, g / 255.0, b / 255.0, a)
func hx(s: String, a: float = 1.0) -> Color:
	var c := Color.html(s)
	c.a = a
	return c
func wrap_angle(a: float) -> float:
	while a > PI: a -= TAU
	while a < -PI: a += TAU
	return a

# ================================================================ storage / settings
var settings := {
	"music": 0.7, "sfx": 0.85, "difficulty": 1, "lang": "ar", "vibration": true, "controls": 1,
	"costume": 0, "infHealth": false, "infAmmo": false, "gore": true, "laser": true, "showFps": false, "quality": 1
}
var progress := {"unlocked": 1, "best": 0}
func store_get(k: String, d):
	var path := "user://px2_" + k + ".json"
	if not FileAccess.file_exists(path): return d
	var f := FileAccess.open(path, FileAccess.READ)
	if f == null: return d
	var v = JSON.parse_string(f.get_as_text())
	return d if v == null else v
func store_set(k: String, v) -> void:
	var f := FileAccess.open("user://px2_" + k + ".json", FileAccess.WRITE)
	if f: f.store_string(JSON.stringify(v))
func load_settings() -> void:
	var s = store_get("settings", {})
	if s is Dictionary:
		for k in s:
			if settings.has(k): settings[k] = s[k]
	for k in ["difficulty", "controls", "costume", "quality"]: settings[k] = int(settings[k])
	var p = store_get("progress", {})
	if p is Dictionary:
		for k in p:
			if progress.has(k): progress[k] = int(p[k])
func save_settings() -> void: store_set("settings", settings)
func save_progress() -> void: store_set("progress", progress)

# ================================================================ i18n
const STR := {
	"en": {
		"play": "NEW GAME", "levels": "LEVELS", "options": "OPTIONS", "exit": "EXIT", "back": "BACK", "select": "SELECT",
		"music": "Music", "sfx": "Sound effects", "difficulty": "Difficulty", "language": "Language", "vibration": "Vibration",
		"controls": "Touch buttons", "costume": "Outfit", "infHealth": "Infinite health", "infAmmo": "Infinite ammo",
		"gore": "Blood effects", "laser": "Laser sight",
		"diff": ["Easy", "Normal", "Hard"], "on": "On", "off": "Off", "size": ["Small", "Medium", "Large"],
		"paused": "PAUSED", "resume": "RESUME", "mainmenu": "MAIN MENU", "retry": "RETRY", "next": "NEXT LEVEL",
		"gameover": "GAME OVER", "clear": "LEVEL CLEAR", "victory": "THE PARASITE IS DEAD", "score": "Score", "best": "Best",
		"level": "LEVEL", "tap": "Tap to continue", "loading": "LOADING", "locked": "Locked",
		"bossgate": "Defeat the boss to open the gate", "gotkey": "The gate is open!", "checkpoint": "Checkpoint",
		"life": "Extra life!", "exitq": "Exit the game?", "yes": "YES", "no": "NO", "kills": "Kills", "time": "Time",
		"silent": "SILENT KILL", "thanks": "Thanks for playing", "credits": "All five levels cleared",
		"help": "Stay out of their sight. Crouch, sneak behind soldiers and kick them for silent kills.",
		"keys": "A D move · W up/ladder · S crouch/slide · Space jump · J shoot · K roll · L grenade · F kick · R reload · Q weapon · Esc pause",
		"names": ["Moonlit Ruins", "Crystal Isles", "Lava Caves", "Volcano Fortress", "Parasite Keep"],
		"weapons": {"pistol": "Pistol", "smg": "SMG", "rifle": "Assault rifle", "magnum": "Magnum"},
		"costumes": ["Tactical Black", "Crimson", "White Gold", "Police Blue", "Maid", "Camo", "Nurse White", "Black Lace", "Witch Purple", "Qipao Red"],
		"ammo": "Ammo", "grenades": "Grenades", "miniboss": "Elite", "quality": "Graphics quality", "qual": ["Low", "Medium", "High"], "showFps": "Show FPS", "reload": "Reloading"
	},
	"ar": {
		"play": "لعبة جديدة", "levels": "المراحل", "options": "الخيارات", "exit": "خروج", "back": "رجوع", "select": "اختيار",
		"music": "الموسيقى", "sfx": "المؤثرات الصوتية", "difficulty": "الصعوبة", "language": "اللغة", "vibration": "الاهتزاز",
		"controls": "أزرار اللمس", "costume": "الملابس", "infHealth": "دم لا نهائي", "infAmmo": "ذخيرة لا نهائية",
		"gore": "تأثير الدم", "laser": "ليزر التصويب",
		"diff": ["سهل", "متوسط", "صعب"], "on": "تشغيل", "off": "إيقاف", "size": ["صغير", "متوسط", "كبير"],
		"paused": "إيقاف مؤقت", "resume": "استئناف", "mainmenu": "القائمة الرئيسية", "retry": "إعادة", "next": "المرحلة التالية",
		"gameover": "انتهت اللعبة", "clear": "اكتملت المرحلة", "victory": "تم القضاء على الطفيلي", "score": "النقاط", "best": "أفضل نتيجة",
		"level": "المرحلة", "tap": "اضغط للمتابعة", "loading": "جاري التحميل", "locked": "مقفلة",
		"bossgate": "اقتل الزعيم حتى تنفتح البوابة", "gotkey": "البوابة انفتحت!", "checkpoint": "نقطة حفظ",
		"life": "حياة إضافية!", "exitq": "الخروج من اللعبة؟", "yes": "نعم", "no": "لا", "kills": "القتلى", "time": "الوقت",
		"silent": "قتل صامت", "thanks": "شكراً للعب", "credits": "أنهيت المراحل الخمس",
		"help": "ابتعد عن أنظارهم. انخفض وتسلل خلف الجنود واركلهم للقتل الصامت.",
		"keys": "A D move · W up/ladder · S crouch/slide · Space jump · J shoot · K roll · L grenade · F kick · R reload · Q weapon · Esc pause",
		"names": ["أطلال القمر", "جزر الكريستال", "كهوف الحمم", "قلعة البركان", "قلعة الطفيلي"],
		"weapons": {"pistol": "مسدس", "smg": "رشاش صغير", "rifle": "بندقية هجومية", "magnum": "ماغنوم"},
		"costumes": ["أسود تكتيكي", "أحمر قرمزي", "أبيض ذهبي", "شرطة زرقاء", "خادمة", "تمويه عسكري", "أبيض ممرضة", "دانتيل أسود", "ساحرة بنفسجي", "تشيباو أحمر"],
		"ammo": "ذخيرة", "grenades": "قنابل", "miniboss": "نخبة", "quality": "جودة الرسوم", "qual": ["منخفضة", "متوسطة", "عالية"], "showFps": "عرض الإطارات", "reload": "إعادة تعبئة"
	}
}
func L(k: String):
	var tbl: Dictionary = STR.get(settings.lang, STR.en)
	return tbl[k]

# ================================================================ drawing helpers (current canvas + transform stack)
var cv: CanvasItem = null
var _xf := Transform2D.IDENTITY
var _alpha := 1.0
var _stack: Array = []
var font_sans: FontFile
var font_serif: FontFile

func begin_canvas(c: CanvasItem) -> void:
	cv = c
	_xf = Transform2D.IDENTITY
	_alpha = 1.0
	_stack.clear()
	cv.draw_set_transform_matrix(_xf)
func set_xf(m: Transform2D) -> void:
	_xf = m
	cv.draw_set_transform_matrix(_xf)
func xsave() -> void: _stack.push_back([_xf, _alpha])
func xrestore() -> void:
	var s: Array = _stack.pop_back()
	_xf = s[0]
	_alpha = s[1]
	cv.draw_set_transform_matrix(_xf)
func xt(x: float, y: float) -> void: set_xf(_xf * Transform2D(0.0, Vector2(x, y)))
func xr(a: float) -> void: set_xf(_xf * Transform2D(a, Vector2.ZERO))
func xs(sx: float, sy: float) -> void: set_xf(_xf * Transform2D(Vector2(sx, 0), Vector2(0, sy), Vector2.ZERO))
func al(c: Color) -> Color:
	c.a *= _alpha
	return c
func rect(x: float, y: float, w: float, h: float, c: Color) -> void:
	cv.draw_rect(Rect2(x, y, w, h), al(c))
func ell_pts(x: float, y: float, rx: float, ry: float, n: int = 20) -> PackedVector2Array:
	var pts := PackedVector2Array()
	pts.resize(n)
	for i in n:
		var a := TAU * i / n
		pts[i] = Vector2(x + cos(a) * rx, y + sin(a) * ry)
	return pts
func ellipse(x: float, y: float, rx: float, ry: float, c: Color) -> void:
	# engine-side circle, squashed by the transform (much cheaper than building a polygon in script)
	if rx <= 0.2 or ry <= 0.2: return
	cv.draw_set_transform_matrix(_xf * Transform2D(Vector2(1, 0), Vector2(0, ry / rx), Vector2(x, y)))
	cv.draw_circle(Vector2.ZERO, rx, al(c))
	cv.draw_set_transform_matrix(_xf)
func circle(x: float, y: float, r: float, c: Color) -> void:
	if r <= 0.1: return
	cv.draw_circle(Vector2(x, y), r, al(c))
func ring(x: float, y: float, r: float, c: Color, w: float, a0: float = 0.0, a1: float = TAU) -> void:
	cv.draw_arc(Vector2(x, y), r, a0, a1, 32, al(c), w, true)
func ell_stroke(x: float, y: float, rx: float, ry: float, c: Color, w: float) -> void:
	var p := ell_pts(x, y, rx, ry, 24)
	p.push_back(p[0])
	cv.draw_polyline(p, al(c), w, true)
func poly(pts: PackedVector2Array, c: Color) -> void:
	if pts.size() >= 3: cv.draw_colored_polygon(pts, al(c))
func line(x0: float, y0: float, x1: float, y1: float, c: Color, w: float = 1.0) -> void:
	cv.draw_line(Vector2(x0, y0), Vector2(x1, y1), al(c), w, true)
func polyline(pts: PackedVector2Array, c: Color, w: float) -> void:
	cv.draw_polyline(pts, al(c), w, true)
func quad_pts(p0: Vector2, c: Vector2, p1: Vector2, n: int = 8) -> PackedVector2Array:
	var out := PackedVector2Array()
	for i in range(1, n + 1):
		var t := float(i) / n
		out.push_back(p0.lerp(c, t).lerp(c.lerp(p1, t), t))
	return out
func rrect_pts(x: float, y: float, w: float, h: float, r: float) -> PackedVector2Array:
	r = min(r, w / 2.0, h / 2.0)
	var pts := PackedVector2Array()
	if w <= 0.5 or h <= 0.5: return pts
	var cs := [Vector2(x + w - r, y + r), Vector2(x + w - r, y + h - r), Vector2(x + r, y + h - r), Vector2(x + r, y + r)]
	for k in 4:
		for i in 5:
			var a := -PI / 2 + (k + i / 4.0) * PI / 2
			pts.push_back(cs[k] + Vector2(cos(a), sin(a)) * r)
	return pts
var _sb_fill := StyleBoxFlat.new()
var _sb_line := StyleBoxFlat.new()
func rrect(x: float, y: float, w: float, h: float, r: float, c: Color) -> void:
	if w <= 0.5 or h <= 0.5: return
	_sb_fill.bg_color = al(c)
	_sb_fill.set_corner_radius_all(int(minf(r, minf(w, h) / 2.0)))
	_sb_fill.anti_aliasing = true
	cv.draw_style_box(_sb_fill, Rect2(x, y, w, h))
func rrect_stroke(x: float, y: float, w: float, h: float, r: float, c: Color, lw: float) -> void:
	if w <= 0.5 or h <= 0.5: return
	_sb_line.draw_center = false
	_sb_line.border_color = al(c)
	_sb_line.set_border_width_all(int(maxf(1.0, lw)))
	_sb_line.set_corner_radius_all(int(minf(r, minf(w, h) / 2.0)))
	_sb_line.anti_aliasing = true
	cv.draw_style_box(_sb_line, Rect2(x, y, w, h))
func img(tex: Texture2D, x: float, y: float, w: float, h: float, c: Color = Color.WHITE) -> void:
	if tex: cv.draw_texture_rect(tex, Rect2(x, y, w, h), false, al(c))
func img_region(tex: Texture2D, src: Rect2, dst: Rect2, c: Color = Color.WHITE) -> void:
	if tex: cv.draw_texture_rect_region(tex, dst, src, al(c))
func has_arabic(s: String) -> bool:
	for i in s.length():
		var u := s.unicode_at(i)
		if u >= 0x0600 and u <= 0x06FF: return true
	return false

# text(): y is the vertical middle, like canvas textBaseline=middle
func text(s, x: float, y: float, size: float, color: Color = Color.WHITE, align: String = "center", o: Dictionary = {}) -> void:
	var st := str(s)
	var fnt: Font = font_sans if (o.get("en", false) == false and (settings.lang == "ar" or has_arabic(st))) else font_serif
	if o.get("sans", false): fnt = font_sans
	var fs := int(round(size))
	var base := y + (fnt.get_ascent(fs) - fnt.get_descent(fs)) * 0.5
	var ha := HORIZONTAL_ALIGNMENT_CENTER
	var px := x - 1500.0
	var wd := 3000.0
	if align == "left":
		ha = HORIZONTAL_ALIGNMENT_LEFT
		px = x
		wd = -1.0
	elif align == "right":
		ha = HORIZONTAL_ALIGNMENT_RIGHT
		px = x - 3000.0
	var a: float = o.get("alpha", 1.0) * _alpha
	if o.has("glow") and o.glow != null:
		var g: Color = o.glow
		g.a = 0.28 * a
		cv.draw_string_outline(fnt, Vector2(px, base), st, ha, wd, fs, int(o.get("blur", 14)), g)
	if o.has("stroke"):
		var sc: Color = o.stroke
		sc.a *= a
		cv.draw_string_outline(fnt, Vector2(px, base), st, ha, wd, fs, int(o.get("strokeW", 4)), sc)
	var c := color
	c.a *= a
	cv.draw_string(fnt, Vector2(px, base), st, ha, wd, fs, c)

# ================================================================ textures
var META: Dictionary = {}
var SPR: Dictionary = {}
var ENEMY_META: Dictionary = {}
var TEX: Dictionary = {}
var hero_tex: Dictionary = {}
const ITEMS := ["potion_red", "potion_blue", "grenade", "medkit", "key", "coin", "crystal", "pistol", "pistol2", "rifle", "smg", "knife", "slash", "streak", "dust", "cloud", "spark"]
const BGS := ["bg_ruins", "bg_island", "bg_cave", "bg_volcano"]
var GLOW: Texture2D
var GLOW_RED: Texture2D
var GLOW_BLUE: Texture2D
var GLOW_GREEN: Texture2D
var GLOW_PURPLE: Texture2D
var FOG: Texture2D
var SHADE: Texture2D
var VIG: Texture2D
var GRAD_DOWN: Texture2D   # transparent -> black (vertical)

func grad_tex(colors: Array, offsets: Array, radial: bool, w: int = 128, h: int = 128, horiz: bool = false) -> Texture2D:
	var g := Gradient.new()
	g.offsets = PackedFloat32Array(offsets)
	g.colors = PackedColorArray(colors)
	var t := GradientTexture2D.new()
	t.gradient = g
	t.width = w
	t.height = h
	if radial:
		t.fill = GradientTexture2D.FILL_RADIAL
		t.fill_from = Vector2(0.5, 0.5)
		t.fill_to = Vector2(1.0, 0.5)
	else:
		t.fill = GradientTexture2D.FILL_LINEAR
		t.fill_from = Vector2(0, 0)
		t.fill_to = Vector2(1, 0) if horiz else Vector2(0, 1)
	return t
func radial_tex(c0: Color, c1: Color) -> Texture2D:
	return grad_tex([c0, c1, Color(0, 0, 0, 0)], [0.0, 0.4, 1.0], true)

func load_assets() -> void:
	var f := FileAccess.open("res://assets/meta.json", FileAccess.READ)
	META = JSON.parse_string(f.get_as_text())
	SPR = META.spr
	ENEMY_META = META.enemy
	for a in SPR:
		SPR[a].n = int(SPR[a].n)
		SPR[a].cols = int(SPR[a].cols)
	for k in ITEMS: TEX["i_" + k] = load("res://assets/items/" + k + ".png")
	for k in BGS: TEX[k] = load("res://assets/bg/" + k + ".jpg")
	TEX["title"] = load("res://assets/bg/title.jpg")
	for k in ENEMY_META: TEX["e_" + k] = load("res://assets/enemies/" + k + ".webp")
	for th in ["ruins", "isles", "cave", "volcano", "keep"]: TEX["tiles_" + th] = load("res://assets/tiles/" + th + ".png")
	GLOW = radial_tex(rgba(255, 190, 90, 0.9), rgba(255, 120, 30, 0.35))
	GLOW_RED = radial_tex(rgba(255, 60, 80, 0.8), rgba(200, 0, 40, 0.3))
	GLOW_BLUE = radial_tex(rgba(160, 200, 255, 0.8), rgba(80, 120, 255, 0.3))
	GLOW_GREEN = radial_tex(rgba(180, 255, 120, 0.8), rgba(80, 200, 40, 0.3))
	GLOW_PURPLE = radial_tex(rgba(220, 150, 255, 0.85), rgba(150, 60, 255, 0.3))
	FOG = radial_tex(rgba(170, 170, 220, 1), rgba(170, 170, 220, 0.4))
	SHADE = grad_tex([Color(0, 0, 0.03, 0), Color(0, 0, 0.03, 0.45), Color(0, 0, 0.03, 0.45), Color(0, 0, 0.03, 0)], [0.0, 0.25, 0.75, 1.0], false, 256, 4, true)
	VIG = grad_tex([Color(0, 0, 0, 0), Color(0, 0, 0, 0), Color(0, 0, 0, 0.62)], [0.0, 0.5, 1.0], true, 256, 256)
	GRAD_DOWN = grad_tex([Color(0, 0, 0, 0), Color(0, 0, 0, 1)], [0.0, 1.0], false, 4, 128)
	font_sans = load("res://assets/fonts/DejaVuSans-Bold.ttf")
	font_serif = load("res://assets/fonts/DejaVuSerif-Bold.ttf")
	var fb: Array[Font] = [font_sans]
	font_serif.fallbacks = fb
	load_costume(settings.costume)

func costume_tex(c: int, anim: String) -> Texture2D:
	var k := "c%d_%s" % [c, anim]
	if not hero_tex.has(k): hero_tex[k] = load("res://assets/hero/" + k + ".webp")
	return hero_tex[k]
func load_costume(c: int) -> void:
	# keep only the chosen outfit in memory
	for k in hero_tex.keys():
		if not k.begins_with("c%d_" % c): hero_tex.erase(k)
	for a in SPR: costume_tex(c, a)

# ================================================================ audio (pre-rendered streams)
var sfx_streams: Dictionary = {}
var sfx_players: Array = []
var sfx_last: Dictionary = {}
var mus_base: AudioStreamPlayer
var mus_comb: AudioStreamPlayer
var mus_track := ""
var mus_int := 0.0
var mus_target := 0.0
const MUSIC_TRACKS := ["title", "l1", "l2", "l3", "l4", "l5", "boss"]
const SFX_NAMES := ["pistol", "smg", "rifle", "magnum", "egun", "laser", "sniper", "rocket", "flame", "spit", "orb", "explode", "shell", "reload", "empty", "jump", "land", "step", "roll", "knife", "stab", "hit", "clank", "hurt", "groan", "screech", "roar", "alert", "coin", "gem", "heal", "power", "click", "select", "checkpoint", "gate", "die", "win"]
const MIN_GAP := {"egun": 0.05, "shell": 0.04, "step": 0.06, "hit": 0.03, "flame": 0.12, "groan": 0.15, "smg": 0.03}
const SFX_VOL := {"pistol": 1.0, "shell": 0.7}

func audio_init() -> void:
	for n in SFX_NAMES:
		var arr := []
		for i in 2:
			var p := "res://assets/audio/s_%s_%d.ogg" % [n, i]
			if ResourceLoader.exists(p): arr.push_back(load(p))
		sfx_streams[n] = arr
	for i in 18:
		var pl := AudioStreamPlayer.new()
		add_child(pl)
		sfx_players.push_back(pl)
	mus_base = AudioStreamPlayer.new()
	mus_comb = AudioStreamPlayer.new()
	add_child(mus_base)
	add_child(mus_comb)

func sfx(n: String, x = null) -> void:
	if settings.sfx <= 0.0 or not sfx_streams.has(n): return
	var arr: Array = sfx_streams[n]
	if arr.is_empty(): return
	var now := Time.get_ticks_msec() / 1000.0
	if MIN_GAP.has(n) and sfx_last.has(n) and now - sfx_last[n] < MIN_GAP[n]: return
	sfx_last[n] = now
	var vol := 1.0
	if x != null and G != null:
		var dx: float = float(x) - (G.cam + VWW() / 2.0)
		vol = clampf(1.25 - absf(dx) / (VWW() * 1.1), 0.12, 1.0)
	var pl: AudioStreamPlayer = null
	for q in sfx_players:
		if not q.playing:
			pl = q
			break
	if pl == null:
		pl = sfx_players[0]
		sfx_players.push_back(sfx_players.pop_front())
	pl.stream = arr[randi() % arr.size()]
	pl.pitch_scale = randf_range(0.96, 1.04)
	pl.volume_db = linear_to_db(maxf(0.0001, vol * settings.sfx))
	pl.play()

func music_start(n: String, force: bool = false) -> void:
	if mus_track == n and not force: return
	mus_track = n
	var b: AudioStreamOggVorbis = load("res://assets/audio/m_%s_base.ogg" % n)
	var c: AudioStreamOggVorbis = load("res://assets/audio/m_%s_combat.ogg" % n)
	b.loop = true
	c.loop = true
	mus_base.stream = b
	mus_comb.stream = c
	music_apply(true)
	mus_base.play()
	mus_comb.play()
func music_stop() -> void:
	mus_track = ""
	if mus_base: mus_base.stop()
	if mus_comb: mus_comb.stop()
func music_set_intensity(v: float) -> void: mus_target = clampf(v, 0.0, 1.0)
func music_apply(snap: bool = false) -> void:
	if mus_track == "": return
	var boss := mus_track == "boss"
	var title := mus_track == "title"
	mus_int = lerpf(mus_int, 1.0 if boss else mus_target, 1.0 if snap else 0.03)
	var m: float = settings.music * 0.9
	var cb := 0.0 if title else (mus_int * 0.95 + 0.05)
	var bs := 1.0 if title else 0.85
	mus_base.volume_db = linear_to_db(maxf(0.0001, bs * m))
	mus_comb.volume_db = linear_to_db(maxf(0.0001, cb * m))

func vibrate(ms: int) -> void:
	if not settings.vibration: return
	if OS.has_feature("mobile"): Input.vibrate_handheld(ms)

# ================================================================ input
var keys: Dictionary = {}
var pressed_once: Dictionary = {}
var pointers: Dictionary = {}   # id -> {x,y,sx,sy}
var taps: Array = []
var downs: Array = []
var using_touch := false

func handle_input(event: InputEvent) -> void:
	if event is InputEventKey:
		var k: int = event.physical_keycode
		if event.pressed and not event.echo:
			if not keys.get(k, false): pressed_once[k] = true
			keys[k] = true
		elif not event.pressed:
			keys[k] = false
	elif event is InputEventScreenTouch:
		var ev := make_input_local(event) as InputEventScreenTouch
		var p := ev.position
		if ev.pressed:
			pointers[ev.index] = {"x": p.x, "y": p.y, "sx": p.x, "sy": p.y}
			downs.push_back({"x": p.x, "y": p.y, "id": ev.index})
		else:
			if pointers.has(ev.index):
				var q: Dictionary = pointers[ev.index]
				taps.push_back({"x": p.x, "y": p.y, "sx": q.sx, "sy": q.sy, "id": ev.index})
				pointers.erase(ev.index)
	elif event is InputEventScreenDrag:
		var ev2 := make_input_local(event) as InputEventScreenDrag
		if pointers.has(ev2.index):
			pointers[ev2.index].x = ev2.position.x
			pointers[ev2.index].y = ev2.position.y

func key(k: int) -> bool: return keys.get(k, false)
func once(codes: Array) -> bool:
	for c in codes:
		if pressed_once.get(c, false):
			pressed_once[c] = false
			return true
	return false

# ---- on-screen controls: floating joystick + action buttons
func touch_layout() -> Dictionary:
	var s: float = [0.72, 0.86, 1.02][settings.controls]
	return {
		"s": s,
		"jump": {"x": VW - 92 * s, "y": VH - 92 * s, "r": 58 * s},
		"shoot": {"x": VW - 222 * s, "y": VH - 74 * s, "r": 50 * s},
		"roll": {"x": VW - 92 * s, "y": VH - 225 * s, "r": 40 * s},
		"grenade": {"x": VW - 205 * s, "y": VH - 192 * s, "r": 36 * s},
		"knife": {"x": VW - 330 * s, "y": VH - 62 * s, "r": 38 * s},
		"swap": {"x": VW - 300 * s, "y": VH - 168 * s, "r": 32 * s},
		"pause": {"x": VW - 40, "y": 38, "r": 27},
		"joy": {"x": 135 * s + 10, "y": VH - 130 * s, "r": 70 * s}
	}
const BTN := ["jump", "shoot", "roll", "grenade", "knife", "swap"]
var touch := {"jump": false, "shoot": false, "roll": false, "grenade": false, "knife": false, "swap": false, "jx": 0.0, "jy": 0.0, "joyId": -1, "jbx": 0.0, "jby": 0.0}
var touch_prev := {}
func update_touch() -> void:
	var lay := touch_layout()
	for k in BTN:
		touch_prev[k] = touch[k]
		touch[k] = false
	if touch.joyId != -1 and not pointers.has(touch.joyId):
		touch.joyId = -1
		touch.jx = 0.0
		touch.jy = 0.0
	for id in pointers:
		var p: Dictionary = pointers[id]
		if touch.joyId == -1 and p.sx < VW * 0.42 and p.sy > VH * 0.25:
			touch.joyId = id
			touch.jbx = clampf(p.sx, lay.joy.r + 10, VW * 0.42)
			touch.jby = clampf(p.sy, VH * 0.35, VH - lay.joy.r - 6)
		if id == touch.joyId:
			var dx: float = p.x - touch.jbx
			var dy: float = p.y - touch.jby
			var d := hyp(dx, dy)
			var R: float = lay.joy.r
			if d > R:
				touch.jbx += dx * (1 - R / d) * 0.5
				touch.jby += dy * (1 - R / d) * 0.5
				dx = p.x - touch.jbx
				dy = p.y - touch.jby
			touch.jx = clampf(dx / R, -1, 1)
			touch.jy = clampf(dy / R, -1, 1)
			continue
		for k in BTN:
			var b: Dictionary = lay[k]
			if hyp(p.x - b.x, p.y - b.y) < b.r * 1.2: touch[k] = true
func tp(k: String) -> bool: return touch[k] and not touch_prev.get(k, false)

func in_move_x() -> float:
	var v := 0.0
	if key(KEY_LEFT) or key(KEY_A): v -= 1
	if key(KEY_RIGHT) or key(KEY_D): v += 1
	if v == 0.0 and absf(touch.jx) > 0.28: v = sgn(touch.jx)
	return v
func in_walking() -> bool: return (touch.joyId != -1 and absf(touch.jx) > 0.28 and absf(touch.jx) < 0.72) or key(KEY_ALT)
func in_aim_y() -> float:
	var v := 0.0
	if key(KEY_UP) or key(KEY_W): v -= 1
	if key(KEY_DOWN) or key(KEY_S): v += 1
	if v == 0.0 and absf(touch.jy) > 0.5: v = sgn(touch.jy)
	return v
func in_jump_pressed() -> bool: return once([KEY_SPACE, KEY_Z]) or tp("jump")
func in_jump_held() -> bool: return key(KEY_SPACE) or key(KEY_Z) or touch.jump
func in_shoot_held() -> bool: return key(KEY_J) or key(KEY_X) or key(KEY_CTRL) or touch.shoot
func in_roll_pressed() -> bool: return once([KEY_K, KEY_C, KEY_SHIFT]) or tp("roll")
func in_grenade_pressed() -> bool: return once([KEY_L, KEY_G]) or tp("grenade")
func in_melee_pressed() -> bool: return once([KEY_F, KEY_V, KEY_U]) or tp("knife")
func in_swap_pressed() -> bool: return once([KEY_Q, KEY_E, KEY_TAB]) or tp("swap")
func in_reload_pressed() -> bool: return once([KEY_R])

# ================================================================ menu widgets
var ui_buttons: Array = []
var ui_focus := 0
func ui_reset() -> void: ui_buttons = []
func ui_button(id: String, label: String, x: float, y: float, w: float, h: float, action, o: Dictionary = {}) -> void:
	ui_buttons.push_back({"id": id, "label": label, "x": x, "y": y, "w": w, "h": h, "action": action, "o": o})
func in_b(px: float, py: float, b: Dictionary) -> bool: return px > b.x and px < b.x + b.w and py > b.y and py < b.y + b.h
func slider_geom(b: Dictionary) -> Vector2: return Vector2(b.x + b.w * 0.5, b.w * 0.36)
func ui_call(b: Dictionary) -> void:
	if b.action is Callable: (b.action as Callable).call()
func ui_update() -> bool:
	var n := ui_buttons.size()
	if n > 0:
		if once([KEY_DOWN, KEY_S]):
			ui_focus = (ui_focus + 1) % n
			sfx("select")
		if once([KEY_UP, KEY_W]):
			ui_focus = (ui_focus + n - 1) % n
			sfx("select")
		ui_focus = clampi(ui_focus, 0, n - 1)
		var b: Dictionary = ui_buttons[ui_focus]
		var left := once([KEY_LEFT, KEY_A])
		var right := once([KEY_RIGHT, KEY_D])
		if b.o.get("slider", false):
			if left: b.o.onSlide.call(clampf(b.o.value - 0.1, 0, 1))
			if right: b.o.onSlide.call(clampf(b.o.value + 0.1, 0, 1))
		elif (left or right) and b.o.has("value") and b.action is Callable:
			sfx("select")
			ui_call(b)
		if once([KEY_ENTER, KEY_KP_ENTER, KEY_SPACE]):
			sfx("click")
			ui_call(b)
			return true
	for id in pointers:
		var p: Dictionary = pointers[id]
		for b in ui_buttons:
			if b.o.get("slider", false) and in_b(p.sx, p.sy, b):
				var g := slider_geom(b)
				var x0: float = (b.x + 18) if settings.lang == "ar" else g.x
				b.o.onSlide.call(clampf((p.x - x0) / g.y, 0, 1))
	for t in taps:
		for i in ui_buttons.size():
			var b: Dictionary = ui_buttons[i]
			if in_b(t.x, t.y, b) and in_b(t.sx, t.sy, b):
				ui_focus = i
				if b.o.get("slider", false):
					sfx("select")
				else:
					sfx("click")
					ui_call(b)
				taps = []
				return true
	return false
func ui_draw(time: float) -> void:
	for i in ui_buttons.size():
		var b: Dictionary = ui_buttons[i]
		if b.o.get("card", false): continue
		var focused := i == ui_focus and not using_touch
		var pressed := false
		for id in pointers:
			var p: Dictionary = pointers[id]
			if in_b(p.x, p.y, b) and not b.o.get("slider", false): pressed = true
		var dis: bool = b.o.get("disabled", false)
		rrect(b.x, b.y, b.w, b.h, 10, rgba(130, 12, 28, 0.92) if pressed else rgba(20, 12, 28, 0.86))
		if focused: rrect_stroke(b.x - 2, b.y - 2, b.w + 4, b.h + 4, 12, rgba(255, 32, 64, 0.35 + sin(time * 6) * 0.15), 5)
		rrect_stroke(b.x, b.y, b.w, b.h, 10, rgba(120, 110, 130, 0.5) if dis else (hx("#ff3b4e") if (focused or pressed) else rgba(200, 40, 60, 0.75)), 3 if (focused or pressed) else 2)
		var rtl: bool = settings.lang == "ar"
		if b.o.get("slider", false):
			text(b.label, (b.x + b.w - 16) if rtl else (b.x + 16), b.y + b.h / 2, 18, hx("#eeeeee"), "right" if rtl else "left")
			var g := slider_geom(b)
			var sy: float = b.y + b.h / 2
			var x0: float = (b.x + 18) if rtl else g.x
			var v: float = b.o.value
			rrect(x0, sy - 5, g.y, 10, 5, Color(1, 1, 1, 0.15))
			rrect(x0, sy - 5, g.y * v, 10, 5, hx("#d0213a"))
			circle(x0 + g.y * v, sy, 12, Color.WHITE)
			ring(x0 + g.y * v, sy, 12, hx("#d0213a"), 3)
			text(str(int(round(v * 100))) + "%", (x0 + g.y + 24) if rtl else (x0 - 24), sy, 12, hx("#bbbbbb"), "center", {"en": true})
		elif b.o.has("value"):
			text(b.label, (b.x + b.w - 16) if rtl else (b.x + 16), b.y + b.h / 2, 18, hx("#eeeeee"), "right" if rtl else "left")
			var val: String = str(b.o.value)
			var on: bool = val == L("on")
			var off: bool = val == L("off")
			text("‹ " + val + " ›", (b.x + 16) if rtl else (b.x + b.w - 16), b.y + b.h / 2, 18, hx("#888888") if off else (hx("#7dff9a") if on else hx("#ff6b7a")), "left" if rtl else "right")
		else:
			text(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, b.o.get("size", 22), hx("#777777") if dis else (Color.WHITE if pressed else hx("#f3e7e9")), "center", {"glow": hx("#ff2040") if focused else null})

# forward-declared state (defined in main.gd)
var G = null
