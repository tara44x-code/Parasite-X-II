extends Node2D
# one draw layer; the main script does the actual drawing
var idx := 0
var m = null
var sig := ""

func _draw() -> void:
	if m != null: m.draw_layer(self, idx)
