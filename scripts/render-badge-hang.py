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
OUT = ROOT / "data" / "assets-source" / "render" / "out"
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

# 3 Dec (Ananya: make the ID card real): the same navy woven strap with light stitching,
# clear plastic sleeve and metal crimp, swivel and lobster clasp as the badge on the desk
metal = material("metal", srgb("#d9d5cd"), rough=0.22, metallic=1.0)
metal_dark = material("metal-dark", srgb("#9a948a"), rough=0.3, metallic=1.0)
# by day this view is lit brighter than the desk, so the navy is deeper to look the same
fabric = material("fabric", srgb("#1c3566" if NIGHT else "#122649"), rough=0.78)
fabric.node_tree.nodes["Principled BSDF"].inputs["Sheen Weight"].default_value = 0.2
# 3 Dec, second pass (the desk strap made a thin flat ribbon): the stitching only just shows,
# a thread a few tones lighter than the strap
thread = material("thread", srgb("#33497a" if NIGHT else "#24396a"), rough=0.75)


def clear_plastic(name, frost=0.0, gloss_blend=0.14):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.remove(nt.nodes["Principled BSDF"])
    clear = nt.nodes.new("ShaderNodeBsdfTransparent")
    shine = nt.nodes.new("ShaderNodeBsdfGlossy")
    shine.inputs["Roughness"].default_value = 0.04
    fres = nt.nodes.new("ShaderNodeLayerWeight")
    fres.inputs["Blend"].default_value = gloss_blend
    m1 = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(fres.outputs["Fresnel"], m1.inputs["Fac"])
    nt.links.new(clear.outputs["BSDF"], m1.inputs[1])
    nt.links.new(shine.outputs["BSDF"], m1.inputs[2])
    out = m1
    if frost:
        white_ = nt.nodes.new("ShaderNodeBsdfDiffuse")
        white_.inputs["Color"].default_value = (0.92, 0.93, 0.94, 1)
        m2 = nt.nodes.new("ShaderNodeMixShader")
        m2.inputs["Fac"].default_value = frost
        nt.links.new(m1.outputs["Shader"], m2.inputs[1])
        nt.links.new(white_.outputs["BSDF"], m2.inputs[2])
        out = m2
    nt.links.new(out.outputs["Shader"], nt.nodes["Material Output"].inputs["Surface"])
    return m


edge = clear_plastic("sleeve-edge", frost=0.22, gloss_blend=0.3)


def ring(name, outer, inner, z, thick, mat, bevel=0.0):
    import bmesh
    bm = bmesh.new()
    vo = [bm.verts.new(P(x, y, z)) for x, y in outer]
    vi = [bm.verts.new(P(x, y, z)) for x, y in inner]
    n = len(outer)
    for k in range(n):
        bm.faces.new((vo[k], vo[(k + 1) % n], vi[(k + 1) % n], vi[k]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:
        if f.normal.z < 0:
            f.normal_flip()
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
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
bump.inputs["Strength"].default_value = 0.25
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
# the clear rigid sleeve's edge and its tab with the slot (the card covers the middle)
case = [
    ring("case", rounded_rect(0, 0, 340, 528, 16, 12), rounded_rect(8, 8, 324, 512, 10, 12), 0.08, 0.075, edge, bevel=0.01),
    ring("slot", rounded_rect(134, -22, 72, 32, 9, 12), rounded_rect(152, -12, 36, 9, 4.5, 12), 0.075, 0.065, edge, bevel=0.008),
]
ALL += case

# ---------- the clip, in its own 40 x 64 box (BadgeClip) ----------
# the crimp gathering the strap's end, a swivel, and the lobster clasp hooked through the
# sleeve's slot
ell = lambda cx, cy, rx, ry, n=40: [(cx + rx * math.cos(2 * math.pi * k / n), cy + ry * math.sin(2 * math.pi * k / n)) for k in range(n)]
clip = [
    slab("crimp", rounded_rect(7, 0, 26, 17, 3), 0.06, 0.05, metal, bevel=0.012),
    slab("crimp-ridge", rounded_rect(10, 5, 20, 2.4, 1), 0.062, 0.003, metal_dark),
    ring("swivel-eye", ell(20, 23, 5.5, 5.5, 32), ell(20, 23, 2.6, 2.6, 32), 0.05, 0.035, metal, bevel=0.01),
    slab("swivel", rounded_rect(16.5, 26, 7, 11, 3), 0.055, 0.05, metal, bevel=0.015),
    ring("clasp", ell(20, 50, 10, 13), ell(20, 50, 6.8, 9.8), 0.05, 0.04, metal, bevel=0.014),
    slab("clasp-gate", rounded_rect(27, 45, 3.4, 10, 1.4), 0.054, 0.03, metal_dark, bevel=0.006),
]
ALL += clip

# ---------- the strap: a tile 26 x 64 that repeats down the screen ----------
strap = [slab("strap", [(0, -60), (26, -60), (26, 124), (0, 124)], 0.008, 0.008, fabric, bevel=0.0015)]
for sx in (3.5, 22.5):  # a stitched seam down each edge, a stitch every 8px
    for k in range(-8, 17):
        strap.append(slab(f"stitch-{sx}-{k}", rounded_rect(sx - 0.6, k * 8 + 1, 1.2, 4.5, 0.6, 4), 0.0082, 0.0004, thread))
ALL += strap

job("badge-hang-case", case, (-20, -30, 360, 548), 2)
job("badge-hang-clip", clip, (-4, -4, 44, 68), 4)
job("badge-hang-strap", strap, (0, 0, 26, 64), 3)
