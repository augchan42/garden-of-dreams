extends Control

signal place_requested(id: String)
signal close_requested

const ART := preload("res://runtime/garden_overview_art.gd")
const PLACES := {
	"rockery_gate": { "title": "Rockery Gate", "pin": Vector3(0, 0.35, 32.5), "offset": Vector2(-166, -12) },
	"qinfang_ting": { "title": "Qinfang Pavilion", "pin": Vector3(0, 7, 0), "offset": Vector2(40, -55) },
	"ouxiang_xie": { "title": "Water Pavilion", "pin": Vector3(-23, 7, 0), "offset": Vector2(-175, -51) },
}
const CREAM := Color("#fff0d3")
const AMBER := Color("#ffc77f")
const CENTER := Vector3(-8, -2, 3)
const CAMERA_OFFSET := Vector3(44.4, 80.4, 44.4)
const MAX_ZOOM := 4.0
const HOME_OFFSET := 8.7

var art: Node3D
var camera: Camera3D
var gate_path: Array
var markers: Dictionary = {}
var draw_pins: Dictionary = {}
var selected := ""
var pan := Vector2.ZERO
var zoom := 1.0
var original_msaa := Viewport.MSAA_DISABLED
var dragging := false
var touches: Dictionary = {}
var zoom_in: Button
var zoom_out: Button
var enter_button: Button
var close_button: Button
var title: Label
var help: Label
var footer: PanelContainer

func configure(site: Node3D, walk: Array) -> void:
	gate_path = walk
	art = ART.new()
	art.name = "OverviewScenery"
	site.add_child(art)
	art.configure(site)
	camera = Camera3D.new()
	camera.name = "OverviewCamera"
	camera.projection = Camera3D.PROJECTION_ORTHOGONAL
	camera.far = 300.0
	camera.environment = art.make_environment()
	site.add_child(camera)
	camera.position = CENTER + CAMERA_OFFSET
	camera.look_at(CENTER)
	_build_controls()
	resized.connect(_frame_map)
	set_process(false)

func show_map(close_text: String) -> void:
	close_button.text = close_text
	art.enter()
	original_msaa = get_viewport().msaa_3d
	get_viewport().msaa_3d = Viewport.MSAA_2X
	camera.make_current()
	show()
	_frame_map()
	close_button.grab_focus()
	set_process(true)

func hide_map() -> void:
	hide()
	art.leave()
	get_viewport().msaa_3d = original_msaa
	dragging = false
	touches.clear()
	set_process(false)

func _build_controls() -> void:
	title = Label.new()
	title.text = "Garden of Dreams"
	title.position = Vector2(20.0, 14.0)
	title.mouse_filter = Control.MOUSE_FILTER_IGNORE
	title.add_theme_color_override("font_color", CREAM)
	add_child(title)
	close_button = _button("Return to view")
	close_button.name = "CloseGardenMap"
	add_child(close_button)
	close_button.pressed.connect(func() -> void: close_requested.emit())
	for id in PLACES:
		var marker := _button(PLACES[id].title)
		marker.name = id
		marker.pressed.connect(_select_place.bind(id))
		markers[id] = marker
		add_child(marker)

	footer = PanelContainer.new()
	footer.add_theme_stylebox_override("panel", _style(Color("#202d3a"), Color("#6e777d"), 6))
	add_child(footer)
	var stack := VBoxContainer.new()
	stack.add_theme_constant_override("separation", 4)
	footer.add_child(stack)
	help = Label.new()
	help.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	help.add_theme_font_size_override("font_size", 14)
	help.add_theme_color_override("font_color", CREAM)
	stack.add_child(help)
	var controls := HBoxContainer.new()
	controls.alignment = BoxContainer.ALIGNMENT_CENTER
	controls.add_theme_constant_override("separation", 5)
	stack.add_child(controls)
	zoom_out = _button("-")
	zoom_out.name = "ZoomOut"
	zoom_out.tooltip_text = "Zoom out"
	zoom_in = _button("+")
	zoom_in.name = "ZoomIn"
	zoom_in.tooltip_text = "Zoom in"
	var reset := _button("Reset")
	reset.name = "ResetGardenMap"
	controls.add_child(zoom_out)
	controls.add_child(zoom_in)
	controls.add_child(reset)
	zoom_out.pressed.connect(func() -> void: _zoom_at(1.0 / 1.25, size * 0.5))
	zoom_in.pressed.connect(func() -> void: _zoom_at(1.25, size * 0.5))
	reset.pressed.connect(_reset_view)
	enter_button = _button("")
	enter_button.name = "EnterGardenPlace"
	enter_button.pressed.connect(func() -> void: place_requested.emit(selected))
	enter_button.hide()
	stack.add_child(enter_button)

func _button(text: String) -> Button:
	var button := Button.new()
	button.text = text
	button.custom_minimum_size = Vector2(44, 42)
	button.add_theme_color_override("font_color", CREAM)
	button.add_theme_color_override("font_hover_color", CREAM)
	button.add_theme_stylebox_override("normal", _style(Color("#1d2834"), Color("#8b9093"), 3))
	button.add_theme_stylebox_override("hover", _style(Color("#46515d"), AMBER, 3))
	button.add_theme_stylebox_override("pressed", _style(Color("#574440"), AMBER, 3))
	var focus := _style(Color.TRANSPARENT, AMBER, 3)
	focus.set_border_width_all(2)
	button.add_theme_stylebox_override("focus", focus)
	return button

func _style(fill: Color, border: Color, corner: int) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = fill
	style.border_color = border
	style.set_border_width_all(1)
	style.set_corner_radius_all(corner)
	style.content_margin_left = 10.0
	style.content_margin_right = 10.0
	style.content_margin_top = 4.0
	style.content_margin_bottom = 4.0
	return style

func _select_place(id: String) -> void:
	selected = id
	for key in markers:
		var marker: Button = markers[key]
		marker.add_theme_stylebox_override("normal",
			_style(Color("#574440"), AMBER, 3) if key == id else _style(Color("#1d2834"), Color("#8b9093"), 3))
	enter_button.text = "Enter " + PLACES[id].title
	enter_button.show()
	_frame_map()

func _reset_view() -> void:
	pan = Vector2.ZERO
	zoom = 1.0
	_frame_map()

func _frame_map() -> void:
	if not is_visible_in_tree() or size.x < 1.0 or size.y < 1.0:
		return
	var compact := size.x < 620.0
	var reserve := 145.0
	var model_height := maxf(size.y - reserve, size.y * 0.65)
	camera.size = maxf(105.0 * size.y / model_height, 126.0 * size.y / size.x) / zoom
	var center_shift := 0.4 * (reserve - 70.0) * camera.size / size.y
	var camera_basis := camera.global_basis
	camera.position = CENTER + CAMERA_OFFSET + camera_basis.x * (pan.x + HOME_OFFSET) - camera_basis.y * (pan.y + center_shift)
	title.add_theme_font_size_override("font_size", 22 if compact else 30)
	close_button.reset_size()
	close_button.position = Vector2(size.x - close_button.size.x - 12.0, 51.0)
	help.text = "Drag to pan · Pinch to zoom" if compact else "Drag or WASD to pan · Scroll or pinch to zoom"
	footer.reset_size()
	footer.position = Vector2((size.x - footer.size.x) * 0.5, size.y - footer.size.y - 10.0)
	zoom_out.disabled = zoom <= 1.0
	zoom_in.disabled = zoom >= MAX_ZOOM

	draw_pins.clear()
	for id in PLACES:
		var place: Dictionary = PLACES[id]
		var point := camera.unproject_position(place.pin)
		var marker: Button = markers[id]
		marker.reset_size()
		marker.visible = Rect2(Vector2.ZERO, size).grow(-5.0).has_point(point)
		if not marker.visible:
			continue
		var offset: Vector2 = place.offset
		if compact:
			var left: bool = id != "qinfang_ting"
			offset.x = -marker.size.x - 10.0 if left else 8.0
			offset.y = -48.0 if id != "rockery_gate" else 16.0
		marker.position = (point + offset).clamp(Vector2(8.0, 96.0),
			Vector2(maxf(8.0, size.x - marker.size.x - 8.0), maxf(96.0, footer.position.y - marker.size.y - 6.0)))
		draw_pins[id] = point
	queue_redraw()

func _draw() -> void:
	if camera == null or not is_visible_in_tree():
		return
	if selected == "rockery_gate":
		var route := Curve2D.new()
		for point in gate_path:
			route.add_point(camera.unproject_position(point + Vector3.UP * 0.35))
		var offset := 7.0
		var length := route.get_baked_length()
		while offset < length - 4.0:
			var from := route.sample_baked(offset)
			var to := route.sample_baked(minf(offset + 5.0, length))
			draw_line(from, to, Color("#713f2d"), 4.2, true)
			draw_line(from, to, AMBER, 2.35, true)
			offset += 10.0
	for id in draw_pins:
		var point: Vector2 = draw_pins[id]
		var marker: Button = markers[id]
		var edge := point.clamp(marker.position, marker.position + marker.size)
		draw_line(point, edge, Color("#dfbd8a"), 1.2, true)
		draw_colored_polygon(PackedVector2Array([
			point + Vector2(-6, 0), point + Vector2(0, -6),
			point + Vector2(6, 0), point + Vector2(0, 6)]), AMBER)

func _pan_pixels(delta: Vector2) -> void:
	pan -= delta * camera.size / maxf(size.y, 1.0)
	pan = pan.clamp(Vector2(-66, -54), Vector2(66, 54))
	_frame_map()

func _zoom_at(factor: float, cursor: Vector2) -> void:
	if camera == null or size.y < 1.0:
		return
	var target := clampf(zoom * factor, 1.0, MAX_ZOOM)
	if is_equal_approx(target, zoom):
		return
	pan += (cursor - size * 0.5) * camera.size * (1.0 - zoom / target) / size.y
	pan = pan.clamp(Vector2(-66, -54), Vector2(66, 54))
	zoom = target
	_frame_map()

func _gui_input(event: InputEvent) -> void:
	if event is InputEventMouseButton and event.device != InputEvent.DEVICE_ID_EMULATION:
		match event.button_index:
			MOUSE_BUTTON_LEFT:
				dragging = event.pressed
				mouse_default_cursor_shape = CURSOR_DRAG if dragging else CURSOR_ARROW
			MOUSE_BUTTON_WHEEL_UP, MOUSE_BUTTON_WHEEL_DOWN:
				if event.pressed:
					_zoom_at(1.14 if event.button_index == MOUSE_BUTTON_WHEEL_UP else 1.0 / 1.14, event.position)
			_:
				return
		accept_event()
	elif event is InputEventMouseMotion and dragging and event.device != InputEvent.DEVICE_ID_EMULATION:
		_pan_pixels(event.relative)
		accept_event()
	elif event is InputEventMagnifyGesture:
		_zoom_at(event.factor, event.position)
		accept_event()
	elif event is InputEventScreenTouch:
		if event.pressed:
			touches[event.index] = event.position
		else:
			touches.erase(event.index)
		accept_event()
	elif event is InputEventScreenDrag and touches.has(event.index):
		var last: Vector2 = touches[event.index]
		touches[event.index] = event.position
		if touches.size() == 1:
			_pan_pixels(event.position - last)
		elif touches.size() == 2:
			var other: Vector2 = touches[touches.keys()[1] if touches.keys()[0] == event.index else touches.keys()[0]]
			var old_distance := last.distance_to(other)
			if old_distance > 2.0:
				_pan_pixels((event.position - last) * 0.5)
				_zoom_at(event.position.distance_to(other) / old_distance, (event.position + other) * 0.5)
		accept_event()

func _process(delta: float) -> void:
	var x := int(Input.is_physical_key_pressed(KEY_D)) - int(Input.is_physical_key_pressed(KEY_A))
	var y := int(Input.is_physical_key_pressed(KEY_S)) - int(Input.is_physical_key_pressed(KEY_W))
	var direction := Vector2(x, y)
	if direction != Vector2.ZERO:
		_pan_pixels(-direction.normalized() * 340.0 * delta)

func _unhandled_key_input(event: InputEvent) -> void:
	if is_visible_in_tree() and event.is_action_pressed("ui_cancel"):
		get_viewport().set_input_as_handled()
		close_requested.emit()
