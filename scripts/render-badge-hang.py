# The ID card's big view (3 Dec): the badge case, its clip and a tile of the woven strap,
# rendered in Blender so the hanging badge matches the rendered desk. Drawn in CSS px of the
# big view at its widest (case 340 x 528, IdBadge.module.css); 1 Blender unit = 100 px.
# The card itself stays live HTML over the case. NIGHT=1 lights it warm from the lamp's side.
# Usage: /Applications/Blender.app/Contents/MacOS/Blender -b -P scripts/render-badge-hang.py
import math
import os
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets-source" / "render" / "out"
OUT.mkdir(parents=True, exist_ok=True)
NIGHT = os.environ.get("NIGHT") == "1"
TAG = "-night" if NIGHT else ""

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
try:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.get_devices()
    for d in prefs.devices:
        d.use = True
    scene.cycles.device = "GPU"
except Exception as e:
    print("GPU not available:", e)
scene.cycles.samples = 64
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "Standard"
scene.view_settings.exposure = 0.0


def P(x, y, z=0.0):
    return Vector((x / 100, -y / 100, z))


def srgb(h):
    def ch(v):
        c = int(v, 16) / 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    h = h.lstrip("#")
    return (ch(h[0:2]), ch(h[2:4]), ch(h[4:6]))


def material(name, color, rough=0.5, metallic=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metallic
    return m


def rounded_rect(x, y, w, h, r, n=10):
    pts = []
    for cx, cy, a0 in [(x + w - r, y + r, -90), (x + w - r, y + h - r, 0), (x + r, y + h - r, 90), (x + r, y + r, 180)]:
        for k in range(n + 1):
            a = math.radians(a0 + 90 * k / n)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def circle(cx, cy, r, n=48):
    return [(cx + r * math.cos(2 * math.pi * k / n), cy + r * math.sin(2 * math.pi * k / n)) for k in range(n)]


def slab(name, pts, z, thick, mat, bevel=0.0):
    verts = [P(x, y, z) for x, y in pts]
    area = sum(a.x * b.y - b.x * a.y for a, b in zip(verts, verts[1:] + verts[:1]))
    if area < 0:
        verts.reverse()
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], [list(range(len(verts)))])
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    sol = obj.modifiers.new("solid", "SOLIDIFY")
    sol.thickness = thick
    sol.offset = -1
    if bevel:
        bv = obj.modifiers.new("bevel", "BEVEL")
        bv.width = bevel
        bv.segments = 3
        bv.limit_method = "ANGLE"
    obj.data.materials.append(mat)
    for poly in obj.data.polygons:
        poly.use_smooth = True
    return obj


# ---------- light: soft daylight from the top left; at night the lamp, warm, top right ----------
sun_data = bpy.data.lights.new("key", "SUN")
sun_data.angle = math.radians(12)
sun = bpy.data.objects.new("key", sun_data)
scene.collection.objects.link(sun)
world = bpy.data.worlds.new("world")
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
scene.world = world
if NIGHT:
    sun_data.energy = 1.6
    sun_data.color = (1.0, 0.82, 0.62)
    direction = Vector((-0.45, -0.5, -1.0))
    bg.inputs[0].default_value = (0.32, 0.34, 0.45, 1)
    bg.inputs[1].default_value = 0.12
else:
    sun_data.energy = 2.6
    sun_data.color = (1.0, 0.95, 0.88)
    direction = Vector((0.45, -0.55, -1.0))
    bg.inputs[0].default_value = (0.85, 0.87, 0.92, 1)
    bg.inputs[1].default_value = 0.55
sun.rotation_euler = direction.normalized().to_track_quat("-Z", "Y").to_euler()

cam_data = bpy.data.cameras.new("cam")
cam_data.type = "ORTHO"
cam_data.clip_end = 100
cam = bpy.data.objects.new("cam", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam

metal = material("metal", srgb("#d8d3ca"), rough=0.3, metallic=0.5)
metal_dark = material("metal-dark", srgb("#8d877d"), rough=0.35, metallic=0.75)
fabric = material("fabric", srgb("#dcd6cc"), rough=0.9)
thread = material("thread", srgb("#a49d92"), rough=0.8)

# The weave: fine ribs across the strap, one every 2px, as a bump
nt = fabric.node_tree
geo = nt.nodes.new("ShaderNodeNewGeometry")
sep = nt.nodes.new("ShaderNodeSeparateXYZ")
mul = nt.nodes.new("ShaderNodeMath")
mul.operation = "MULTIPLY"
mul.inputs[1].default_value = 2 * math.pi / 0.02
sine = nt.nodes.new("ShaderNodeMath")
sine.operation = "SINE"
bump = nt.nodes.new("ShaderNodeBump")
bump.inputs["Strength"].default_value = 0.35
bump.inputs["Distance"].default_value = 0.002
nt.links.new(geo.outputs["Position"], sep.inputs["Vector"])
nt.links.new(sep.outputs["Y"], mul.inputs[0])
nt.links.new(mul.outputs["Value"], sine.inputs[0])
nt.links.new(sine.outputs["Value"], bump.inputs["Height"])
nt.links.new(bump.outputs["Normal"], nt.nodes["Principled BSDF"].inputs["Normal"])

ALL = []


def job(name, objs, region, scale):
    x0, y0, x1, y1 = region
    for o in ALL:
        o.hide_render = o not in objs
    cam.location = P((x0 + x1) / 2, (y0 + y1) / 2, 40)
    w, h = x1 - x0, y1 - y0
    cam_data.ortho_scale = max(w, h) / 100
    scene.render.resolution_x = round(w * scale)
    scene.render.resolution_y = round(h * scale)
    scene.render.filepath = str(OUT / f"{name}{TAG}.png")
    bpy.ops.render.render(write_still=True)
    print("rendered", name + TAG, scene.render.resolution_x, scene.render.resolution_y)


# ---------- the case: metal rim (the card covers the middle) and the tab the clip bites ----------
case = [
    slab("case", rounded_rect(0, 0, 340, 528, 14), 0.08, 0.08, metal, bevel=0.02),
    slab("slot", rounded_rect(138, -15, 64, 26, 7), 0.07, 0.05, metal, bevel=0.01),
    slab("slot-hole", rounded_rect(150, -10, 40, 5, 2.5), 0.0705, 0.002, metal_dark),
]
ALL += case

# ---------- the clip, in its own 40 x 64 box (BadgeClip) ----------
clip = [
    slab("loop", rounded_rect(9, 0, 22, 16, 3), 0.03, 0.03, metal_dark, bevel=0.006),
    slab("loop-hole", rounded_rect(13, 3, 14, 8, 1.5), 0.0305, 0.002, fabric),
    slab("body", rounded_rect(6, 14, 28, 44, 4), 0.06, 0.05, metal, bevel=0.01),
    slab("bar", rounded_rect(10, 20, 20, 6, 1.5), 0.064, 0.006, metal_dark, bevel=0.002),
    slab("rivet", circle(20, 23, 1.6), 0.068, 0.006, metal, bevel=0.002),
    slab("jaw", rounded_rect(9, 50, 22, 10, 2), 0.066, 0.012, metal_dark, bevel=0.004),
]
ALL += clip

# ---------- the strap: a tile 26 x 64 that repeats down the screen ----------
strap = [slab("strap", [(0, -60), (26, -60), (26, 124), (0, 124)], 0.02, 0.02, fabric, bevel=0.004)]
for sx in (3.5, 22.5):  # a stitched seam down each edge, a stitch every 8px
    for k in range(-8, 17):
        strap.append(slab(f"stitch-{sx}-{k}", rounded_rect(sx - 0.6, k * 8 + 1, 1.2, 4.5, 0.6, 4), 0.0204, 0.001, thread))
ALL += strap

job("badge-hang-case", case, (-20, -30, 360, 548), 2)
job("badge-hang-clip", clip, (-4, -4, 44, 68), 4)
job("badge-hang-strap", strap, (0, 0, 26, 64), 3)
