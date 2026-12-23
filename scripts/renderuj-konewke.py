"""Render próbny konewki do PNG. Uruchom przez Blender --background --python."""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector
from mathutils.geometry import interpolate_bezier


def material(name, color, roughness, metallic=0.0, coat=0.0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    shader = next(node for node in mat.node_tree.nodes if node.type == "BSDF_PRINCIPLED")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Coat Weight"].default_value = coat
    return mat


def mesh(name, vertices, faces, mat, subdivision=0):
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    data.materials.append(mat)
    for polygon in data.polygons:
        polygon.use_smooth = True
    if subdivision:
        mod = obj.modifiers.new("Zaokrąglenie", "SUBSURF")
        mod.levels = mod.render_levels = subdivision
    return obj


def surface(name, rings, mat, closed=False):
    count = len(rings[0])
    faces = [] if closed else [tuple(reversed(range(count)))]
    for index in range(len(rings) if closed else len(rings) - 1):
        next_ring = (index + 1) % len(rings)
        for col in range(count):
            right = (col + 1) % count
            faces.append((index * count + col, index * count + right,
                          next_ring * count + right, next_ring * count + col))
    if not closed:
        faces.append(tuple(range((len(rings) - 1) * count, len(rings) * count)))
    return mesh(name, [point for ring in rings for point in ring], faces, mat, 1)


def lathe(name, profile, mat, position=(0, 0, 0), direction=(0, 0, 1), depth=1, closed=False):
    axis = Vector(direction).normalized()
    rotation = Vector((0, 0, 1)).rotation_difference(axis)
    origin = Vector(position)
    angles = [index * math.tau / 64 for index in range(64)]
    rings = [
        [origin + rotation @ Vector((r * math.cos(a), depth * r * math.sin(a), z))
         for a in angles]
        for r, z in profile
    ]
    return surface(name, rings, mat, closed=closed)


def curved_tube(name, controls, start_radius, end_radius, mat, depth=1):
    centers = interpolate_bezier(*(Vector(point) for point in controls), 30)
    rings = []
    for index, center in enumerate(centers):
        tangent = (centers[min(index + 1, 29)] - centers[max(index - 1, 0)]).normalized()
        across = Vector((0, 1, 0)).cross(tangent).normalized()
        side = tangent.cross(across)
        radius = start_radius + (end_radius - start_radius) * index / 29
        ring = []
        for j in range(24):
            angle = math.tau * j / 24
            ring.append(center + radius * (math.cos(angle) * across + depth * math.sin(angle) * side))
        rings.append(ring)
    return surface(name, rings, mat)


def sphere(name, position, scale, mat, angle=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, location=position)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    obj.rotation_euler.y = angle
    obj.data.materials.append(mat)
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    return obj


def point_at(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


def light(name, position, power, size, color, target):
    data = bpy.data.lights.new(name, "AREA")
    data.energy = power
    data.shape = "DISK"
    data.size = size
    data.color = color
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location = position
    point_at(obj, target)


def build():
    enamel = material("Szkliwo morska zieleń", (0.023, 0.28, 0.23), 0.32, coat=0.33)
    rim = material("Kremowe szkliwo", (0.85, 0.61, 0.32), 0.36, coat=0.2)
    brass = material("Satynowy mosiądz", (0.62, 0.31, 0.10), 0.31, metallic=0.64)
    dark = material("Ciemny mosiądz", (0.105, 0.055, 0.031), 0.62)
    petal = material("Miodowe płatki", (0.98, 0.59, 0.13), 0.43)
    center = material("Środek kwiatu", (0.27, 0.085, 0.035), 0.48)

    # Profil biegnie od spodu po zewnętrznej stronie do wnętrza wlewu.
    lathe("Korpus z wnętrzem", [
        (0.04, 0.05), (0.76, 0.05), (0.87, 0.06), (0.93, 0.12),
        (0.96, 0.23), (0.98, 0.43), (0.96, 0.75), (0.88, 1.03),
        (0.77, 1.25), (0.62, 1.38), (0.52, 1.43), (0.50, 1.49),
        (0.50, 1.57), (0.48, 1.59), (0.43, 1.58), (0.41, 1.52),
        (0.42, 1.42), (0.49, 1.33), (0.62, 1.22), (0.76, 1.02),
        (0.84, 0.76), (0.87, 0.42), (0.81, 0.19), (0.62, 0.15), (0.04, 0.15),
    ], enamel, depth=0.81)
    lathe("Obrzeże wlewu", [
        (0.442, 1.493), (0.493, 1.485), (0.54, 1.506), (0.55, 1.545),
        (0.534, 1.586), (0.499, 1.609), (0.46, 1.605), (0.435, 1.581),
        (0.428, 1.55), (0.435, 1.508),
    ], rim, depth=0.81, closed=True)
    lathe("Pierścień podstawy", [
        (0.05, 0.044), (0.83, 0.044), (0.90, 0.052), (0.94, 0.081),
        (0.94, 0.12), (0.91, 0.154), (0.85, 0.16), (0.05, 0.16),
    ], brass, depth=0.81)

    curved_tube("Uchwyt", [
        (0.69, 0.11, 1.15), (1.90, 0.07, 1.91),
        (2.12, -0.02, 0.38), (0.85, -0.04, 0.39),
    ], 0.13, 0.14, enamel, depth=1.30)
    sphere("Osada uchwytu górna", (0.72, 0.11, 1.17), (0.22, 0.22, 0.18), enamel)
    sphere("Osada uchwytu dolna", (0.84, -0.04, 0.39), (0.22, 0.25, 0.20), enamel)

    spout = [
        (-0.77, -0.04, 0.39), (-1.30, -0.09, 0.44),
        (-1.66, -0.23, 0.87), (-1.99, -0.42, 1.37),
    ]
    curved_tube("Wygięta wylewka", spout, 0.225, 0.105, enamel)
    nozzle = Vector(spout[-1])
    direction = (nozzle - Vector(spout[-2])).normalized()
    lathe("Mosiężne sitko", [
        (0.04, -0.08), (0.11, -0.08), (0.13, -0.04), (0.13, 0.00),
        (0.19, 0.075), (0.266, 0.13), (0.283, 0.171),
        (0.277, 0.205), (0.25, 0.225), (0.06, 0.232),
    ], brass, nozzle, direction)
    rotation = Vector((0, 0, 1)).rotation_difference(direction)
    offsets = [(0, 0)] + [(0.157 * math.cos(i * math.tau / 8),
                            0.157 * math.sin(i * math.tau / 8)) for i in range(8)]
    for x, y in offsets:
        point = nozzle + rotation @ Vector((x, y, 0.232))
        hole = sphere("Perforacja sitka", point, (0.024, 0.024, 0.005), dark)
        hole.rotation_mode = "QUATERNION"
        hole.rotation_quaternion = rotation

    # Drobny, wypukły ornament na froncie. Czytelny także w miniaturze.
    for i in range(8):
        angle = math.tau * i / 8
        sphere("Płatek", (0.05 + 0.135 * math.sin(angle), -0.771,
                          0.72 + 0.135 * math.cos(angle)),
               (0.038, 0.019, 0.070), petal, angle)
    sphere("Środek kwiatu", (0.05, -0.795, 0.72), (0.083, 0.021, 0.083), center)


def render(output):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    build()
    scene = bpy.context.scene
    scene.world = bpy.data.worlds.new("Światło otoczenia")
    scene.world.use_nodes = True
    background = next(node for node in scene.world.node_tree.nodes if node.type == "BACKGROUND")
    background.inputs["Color"].default_value = (0.67, 0.76, 1, 1)
    background.inputs["Strength"].default_value = 0.24

    target = (-0.23, 0, 0.87)
    light("Ciepłe światło główne", (-3, -4, 6), 620, 4.0, (1, 0.87, 0.76), target)
    light("Chłodne wypełnienie", (3, -3, 3), 130, 3.5, (0.65, 0.84, 1), target)
    light("Obrys od tyłu", (1, 3, 4), 450, 3.1, (1, 0.89, 0.66), target)

    bpy.ops.object.camera_add(location=(-2.3, -8.0, 3.85))
    camera = bpy.context.object
    point_at(camera, target)
    camera.data.type = "ORTHO"
    camera.data.ortho_scale = 4.5
    scene.camera = camera

    scene.render.engine = "CYCLES"
    scene.cycles.samples = 40
    scene.cycles.use_denoising = True
    scene.render.threads_mode = "FIXED"
    scene.render.threads = 8
    scene.render.resolution_x = 920
    scene.render.resolution_y = 455
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.view_settings.view_transform = "AgX"
    scene.render.filepath = str(output)
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    default = Path(__file__).resolve().parents[1] / "public" / "przedmioty" / "konewka-emaliowana.png"
    render(Path(args[0]).resolve() if args else default)
