extends Node3D

const PLUM := preload("res://assets/kits/flora/KIT_flora_plum_LOD1.glb")
const BACKDROP_PARTS := ["painted_moon", "painted_mountains", "canopy_paint", "cyclorama", "stage_fog", "backstage"]

var stage_nodes: Array[Node3D] = []
var grade: CanvasLayer
var ground: MeshInstance3D
var water: MeshInstance3D
var ground_art: Material
var water_art: Material
var original_ground: Material
var original_water: Material
var original_grade := true
var hidden_nodes: Array[Node3D] = []
var baked_surfaces: Array[Dictionary] = []

func configure(site: Node3D) -> void:
	grade = site.find_child("ColorGrade", true, false)
	ground = site.find_child("SITE_stage_MAT_stage_canvas", true, false)
	water = site.find_child("SITE_qinfang-ting_MAT_water", true, false)
	ground_art = painted_ground()
	water_art = painted_water()
	for mesh in site.find_children("SITE_stage*", "MeshInstance3D", true, false):
		for part in BACKDROP_PARTS:
			if part in String(mesh.name):
				stage_nodes.append(mesh)
				break
	for light in site.find_children("*", "Light3D", true, false):
		stage_nodes.append(light)
	for mesh in site.find_children("*", "MeshInstance3D", true, false):
		if mesh.mesh == null:
			continue
		for surface in range(mesh.mesh.get_surface_count()):
			var material = mesh.get_surface_override_material(surface)
			if material is ShaderMaterial and material.shader.resource_path == "res://shaders/baked_diffuse.gdshader":
				baked_surfaces.append({"mesh": mesh, "surface": surface, "material": material})
	add_plinth(self)
	add_planting(self)
	add_pavilion_approach(self)
	add_path_lights(self)
	add_junction_landmark(self)
	var key := DirectionalLight3D.new()
	key.light_color = Color("#ffe4be")
	key.light_energy = 0.70
	key.rotation_degrees = Vector3(-58, -51, 0)
	key.shadow_enabled = true
	key.directional_shadow_max_distance = 165.0
	add_child(key)
	hide()

func make_environment() -> Environment:
	var environment := Environment.new()
	environment.background_mode = Environment.BG_COLOR
	environment.background_color = Color("#182431")
	environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	environment.ambient_light_color = Color("#cad4ef")
	environment.ambient_light_energy = 0.49
	return environment

func enter() -> void:
	hidden_nodes.clear()
	for node in stage_nodes:
		if node.visible:
			hidden_nodes.append(node)
			node.hide()
	original_grade = grade.visible
	grade.hide()
	original_ground = ground.material_override
	original_water = water.material_override
	ground.material_override = ground_art
	water.material_override = water_art
	for surface in baked_surfaces:
		surface.mesh.set_surface_override_material(surface.surface, null)
	show()

func leave() -> void:
	hide()
	for node in hidden_nodes:
		node.show()
	hidden_nodes.clear()
	grade.visible = original_grade
	ground.material_override = original_ground
	water.material_override = original_water
	for surface in baked_surfaces:
		surface.mesh.set_surface_override_material(surface.surface, surface.material)

func lit_material(tint: Color) -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.albedo_color = tint
	mat.roughness = 0.93
	return mat

func painted_ground() -> ShaderMaterial:
	var shader := Shader.new()
	shader.code = """
shader_type spatial;
render_mode diffuse_burley;
varying vec2 ground;
void vertex() { ground = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xz; }
float grain(vec2 p) { return fract(sin(dot(p, vec2(21.71, 93.13))) * 32611.327); }
float bed(vec2 center, vec2 radii) {
	vec2 offset = (ground - center) / radii;
	float contour = length(offset) + 0.10 * sin(ground.x * 1.9) * cos(ground.y * 1.4);
	return 1.0 - smoothstep(0.78, 1.05, contour);
}
void fragment() {
	float broad = 0.5 + 0.25 * sin(ground.x * 0.31) * cos(ground.y * 0.27);
	float speckle = grain(floor(ground * 19.0)) - 0.5;
	vec3 clay = mix(vec3(0.16, 0.16, 0.145), vec3(0.27, 0.234, 0.175), broad);
	float planted = max(
		max(bed(vec2(-30.0, 23.0), vec2(13.0, 8.0)), bed(vec2(25.0, 28.0), vec2(13.0, 13.0))),
		max(bed(vec2(-27.0, -27.0), vec2(15.0, 9.0)), bed(vec2(34.0, -20.0), vec2(8.5, 13.0)))
	);
	float waterside = max(bed(vec2(-11.0, 11.0), vec2(8.5, 4.5)), bed(vec2(10.0, -10.5), vec2(8.5, 6.0)));
	vec3 planted_clay = mix(vec3(0.092, 0.159, 0.147), vec3(0.146, 0.196, 0.153), broad);
	vec3 bank_clay = vec3(0.156, 0.197, 0.178);
	ALBEDO = mix(mix(clay, planted_clay, planted * 0.8), bank_clay, waterside * 0.55) + speckle * 0.022;
	ROUGHNESS = 0.96;
}
"""
	var mat := ShaderMaterial.new()
	mat.shader = shader
	return mat

func painted_water() -> ShaderMaterial:
	var shader := Shader.new()
	shader.code = """
shader_type spatial;
render_mode unshaded, cull_disabled;
varying vec2 shore;
void vertex() { shore = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xz; }
void fragment() {
	float ripple = sin(shore.y * 5.5 + sin(shore.x * 0.94 + TIME * 0.6) * 1.2);
	float shimmer = smoothstep(0.84, 1.0, ripple) * (0.5 + 0.5 * sin(shore.x * 1.4));
	float bank = smoothstep(0.0, 1.0, abs(UV.y - 0.5) * 2.0);
	vec3 deep = vec3(0.035, 0.27, 0.34);
	vec3 shallow = vec3(0.10, 0.43, 0.45);
	ALBEDO = mix(deep, shallow, bank * 0.65) + shimmer * vec3(0.02, 0.08, 0.09);
}
"""
	var mat := ShaderMaterial.new()
	mat.shader = shader
	return mat

func add_plinth(garden: Node3D) -> void:
	# The base sits below the existing channel and sunken banks.
	for entry in [
		[Vector3(87.0, 1.0, 88.0), -1.22, Color("#786153")],
		[Vector3(87.5, 0.22, 88.5), -1.83, Color("#b08d62")],
		[Vector3(88.0, 0.45, 89.0), -2.10, Color("#4b3d40")],
	]:
		var slab := BoxMesh.new()
		slab.size = entry[0]
		put_mesh(garden, slab, Vector3(0, entry[1], -1.5), lit_material(entry[2]))

func put_mesh(parent: Node3D, mesh: Mesh, position: Vector3, material: Material) -> MeshInstance3D:
	var instance := MeshInstance3D.new()
	instance.mesh = mesh
	instance.position = position
	instance.material_override = material
	parent.add_child(instance)
	return instance

func add_planting(garden: Node3D) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 8843
	var crown := SphereMesh.new()
	crown.radius = 0.5
	crown.height = 1.0
	crown.radial_segments = 8
	crown.rings = 4
	var trunk := CylinderMesh.new()
	trunk.top_radius = 0.05
	trunk.bottom_radius = 0.1
	trunk.height = 1.0
	trunk.radial_segments = 6
	var bark := lit_material(Color("#634f4d"))
	var colors := [Color("#6f8d77"), Color("#427373"), Color("#a0aa78"), Color("#a16d83"), Color("#c2b192")]
	var crowns: Array[StandardMaterial3D] = []
	for color in colors:
		crowns.append(lit_material(color))
	var groups := [
		[Vector2(-35, 19), 6, 0], [Vector2(-16, 23), 5, 1], [Vector2(-13, 30), 4, 3],
		[Vector2(8, 23), 6, 1], [Vector2(32, 26), 6, 0], [Vector2(32, 6), 5, 2],
		[Vector2(-39, -11), 5, 0], [Vector2(-26, -25), 5, 4], [Vector2(-13, -30), 6, 1],
		[Vector2(25, -25), 5, 0], [Vector2(33, -18), 5, 3], [Vector2(27, 36), 4, 3],
		[Vector2(-10, -8), 4, 0], [Vector2(14, -9), 4, 4],
	]
	for group in groups:
		var anchor: Vector2 = group[0]
		for i in range(group[1]):
			var pos := anchor + Vector2(rng.randf_range(-3.9, 3.9), rng.randf_range(-3.9, 3.9))
			var tall := rng.randf_range(0.75, 1.5)
			put_mesh(garden, trunk, Vector3(pos.x, tall * 0.50 - 0.1, pos.y), bark).scale.y = tall
			var canopy := put_mesh(garden, crown, Vector3(pos.x, tall * 1.06, pos.y), crowns[group[2]])
			canopy.scale = Vector3(tall * 1.6, tall * 1.25, tall * 1.45)
			canopy.rotation.y = rng.randf_range(0, TAU)
			var offshoot := put_mesh(garden, crown, canopy.position + Vector3(tall * 0.5, tall * 0.2, tall * 0.26), crowns[group[2]])
			offshoot.scale = canopy.scale * 0.72

func add_pavilion_approach(garden: Node3D) -> void:
	# Overview-only visual connection from the rockery mouth to the first bridge.
	var sand := lit_material(Color("#d1b690"))
	var edge := lit_material(Color("#a78260"))
	var paving := BoxMesh.new()
	paving.size = Vector3(1.68, 0.14, 15.9)
	var trim := BoxMesh.new()
	trim.size = Vector3(1.86, 0.10, 16.08)
	put_mesh(garden, trim, Vector3(0.0, 0.01, 11.1), edge)
	put_mesh(garden, paving, Vector3(0.0, 0.05, 11.1), sand)
	var threshold := BoxMesh.new()
	threshold.size = Vector3(2.36, 0.15, 2.20)
	put_mesh(garden, threshold, Vector3(0.0, 0.05, 19.45), sand)
	var crosspiece := BoxMesh.new()
	crosspiece.size = Vector3(1.66, 0.012, 0.055)
	for depth in [5.25, 7.8, 10.35, 12.9, 15.45, 18.0]:
		put_mesh(garden, crosspiece, Vector3(0.0, 0.123, depth), edge)

func add_junction_landmark(garden: Node3D) -> void:
	var plum := PLUM.instantiate() as Node3D
	plum.position = Vector3(6.6, 0.09, 17.5)
	plum.scale = Vector3.ONE * 1.58
	plum.rotation_degrees.y = 32.0
	garden.add_child(plum)

	var bloom := SphereMesh.new()
	bloom.radius = 0.5
	bloom.height = 1.0
	bloom.radial_segments = 8
	bloom.rings = 4
	var rose := lit_material(Color("#bd8293"))
	var pale_rose := lit_material(Color("#ddb0ae"))
	for cluster in [
		[Vector3(-0.61, 2.09, -0.31), Vector3(0.96, 0.57, 0.82), rose],
		[Vector3(0.02, 2.43, -0.20), Vector3(1.11, 0.68, 0.92), pale_rose],
		[Vector3(0.57, 2.23, 0.16), Vector3(1.02, 0.61, 0.77), rose],
		[Vector3(-0.30, 2.11, 0.56), Vector3(0.88, 0.50, 0.71), pale_rose],
	]:
		var blossoms := put_mesh(plum, bloom, cluster[0], cluster[2])
		blossoms.scale = cluster[1]


	var bench := Node3D.new()
	bench.position = Vector3(3.55, 0.11, 14.75)
	bench.rotation_degrees.y = -90.0
	garden.add_child(bench)
	var wood := lit_material(Color("#905732"))
	var stone := lit_material(Color("#88786b"))
	add_box(bench, Vector3(1.88, 0.12, 0.52), Vector3(0, 0.45, 0), wood)
	add_box(bench, Vector3(1.88, 0.21, 0.10), Vector3(0, 0.78, 0.22), wood)
	for end in [-0.71, 0.71]:
		add_box(bench, Vector3(0.14, 0.49, 0.45), Vector3(end, 0.23, 0), stone)
		add_box(bench, Vector3(0.12, 0.38, 0.08), Vector3(end, 0.64, 0.22), wood)

func add_box(parent: Node3D, dimensions: Vector3, center: Vector3, material: Material) -> void:
	var box := BoxMesh.new()
	box.size = dimensions
	put_mesh(parent, box, center, material)

func add_path_lights(garden: Node3D) -> void:
	var warm := StandardMaterial3D.new()
	warm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	warm.albedo_color = Color("#f2be73")
	var lamp := BoxMesh.new()
	lamp.size = Vector3(0.39, 0.38, 0.39)
	var first_lamp := put_mesh(garden, lamp, Vector3(1.15, 0.37, 18.9), warm)
	first_lamp.scale = Vector3(1.35, 1.8, 1.35)
	for depth in [16.0, 13.0, 10.0, 7.0, 4.1]:
		put_mesh(garden, lamp, Vector3(0.95, 0.28, depth), warm)
