"""Rendered-images test, part 2 (29 Nov): the folders, iPod, earphones and ID badge.

Same sun, sky and camera as scripts/render-desk-test.py. Each object is rendered on its
own, straight down, with its soft shadow on a see-through background, in the object's own
drawing coordinates (scene px), so the site can lay each image exactly where the drawing
was and keep every movement (peek, open, sweep). The site turns some objects (the stack
-3deg, the iPod 10deg...); each is rendered with the sun turned the other way by the same
amount, so once the site turns it, its shadow falls bottom left like everything else.

Outlines come from assets-source/render/geometry.json (exported from the page).
Run: /Applications/Blender.app/Contents/MacOS/Blender -b -P scripts/render-objects-test.py
"""
import json
import math
import os
from pathlib import Path

import bpy
from mathutils import Euler, Vector

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets-source" / "render"
OUT = SRC / "out"
OUT.mkdir(parents=True, exist_ok=True)
# PHONE=1 (3 Dec): the folder stack as laid out on the phone (turned 90 degrees, its own tab
# spacing), lit where it lies there. Built at the desk's real size (desk px); writes *-phone*.
PHONE = os.environ.get("PHONE") == "1"
PK = 19.4 / 14.4  # phone px to desk px
GEO = json.loads((SRC / ("geometry-phone.json" if PHONE else "geometry.json")).read_text())
SAMPLES = 64
EXPOSURE = 0.6  # 30 Nov: the first renders came out about half as bright as the site's colours
ONLY = [n for n in os.environ.get("ONLY", "").split(",") if n]  # render just these jobs
SUFFIX = os.environ.get("SUFFIX", "-phone" if PHONE else "")
# Folder colour overrides, e.g. FOLDERS='{"0": "#f2c94c"}', for trying colours
FOLDER_HEX = {int(k): v for k, v in json.loads(os.environ.get("FOLDERS", "{}")).items()}
TOKENS = (ROOT / "app" / "tokens.css").read_text()
FOLDER_TOKENS = ["folder-projects", "folder-resume", "folder-half-baked"]  # three folders since 1 Dec


def token_hex(name):
    """The light-theme value of a colour token (its first definition in :root)."""
    import re
    return re.search(r"--%s:\s*(#[0-9a-fA-F]{6})" % name, TOKENS.split(":root {", 1)[1]).group(1)


CAL = SRC / "calibration.json"  # per-channel gain so a rendered folder shows its true colour
GAINS = json.loads(CAL.read_text()) if CAL.exists() else {}  # per folder index
SUN_DIR = Vector((-0.55, -0.45, -1.3)).normalized()


def P(x, y, z=0.0):
    """Drawing px (y down) to Blender units (y up)."""
    return Vector((x / 100, -y / 100, z))


def srgb(hexstr):
    def ch(v):
        c = int(v, 16) / 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    h = hexstr.lstrip("#")
    return (ch(h[0:2]), ch(h[2:4]), ch(h[4:6]))


def rgb_css(s):
    r, g, b = [int(v) for v in s[s.index("(") + 1 : s.index(")")].split(",")[:3]]
    return srgb(f"{r:02x}{g:02x}{b:02x}")


# ---------- scene ----------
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
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.film_transparent = True
scene.view_settings.view_transform = "Standard"
scene.view_settings.exposure = EXPOSURE

cam_data = bpy.data.cameras.new("cam")
cam_data.type = "ORTHO"
cam_data.clip_end = 200
cam = bpy.data.objects.new("cam", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam

sun_data = bpy.data.lights.new("sun", "SUN")
sun_data.energy = 0.85
sun_data.angle = math.radians(3.5)
sun_data.color = (1.0, 0.9, 0.78)
sun = bpy.data.objects.new("sun", sun_data)
scene.collection.objects.link(sun)

world = bpy.data.worlds.new("world")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.62, 0.67, 0.78, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.42
scene.world = world
bgnode = world.node_tree.nodes["Background"]

bpy.ops.mesh.primitive_plane_add(size=1)
ground = bpy.context.object
ground.scale = (60, 60, 1)
ground.is_shadow_catcher = True

# Day (30 Nov): the window rig, a low side sun through a real window with leaves outside
import sys
sys.path.insert(0, str(ROOT / "scripts"))
import render_window  # noqa: E402

window_root, window_parts = (None, [])
if os.environ.get("NIGHT") != "1":
    window_root, window_parts = render_window.build_window(scene)


def material(name, color, rough=0.5, metallic=0.0, coat=0.0, texture=None, tex_tile=2.56):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metallic
    if coat:
        p.inputs["Coat Weight"].default_value = coat
    if texture:  # the site's paper fibre, laid over the colour where it has grain
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(str(texture))
        geo = nt.nodes.new("ShaderNodeNewGeometry")
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (1 / tex_tile, 1 / tex_tile, 1)
        nt.links.new(geo.outputs["Position"], mp.inputs["Vector"])
        nt.links.new(mp.outputs["Vector"], tex.inputs["Vector"])
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.blend_type = "MULTIPLY"
        mix.inputs["A"].default_value = (*color, 1)
        half = nt.nodes.new("ShaderNodeMath")
        half.operation = "MULTIPLY"
        half.inputs[1].default_value = 0.5  # the fibre shows, without greying the colour
        nt.links.new(tex.outputs["Alpha"], half.inputs[0])
        nt.links.new(half.outputs["Value"], mix.inputs["Factor"])
        nt.links.new(tex.outputs["Color"], mix.inputs["B"])
        nt.links.new(mix.outputs["Result"], p.inputs["Base Color"])
    return m


def slab(name, pts, z, thick, mat, bevel=0.0):
    """A flat piece of the given outline (drawing px), lying with its top at z (BU)."""
    verts = [P(x, y, z) for x, y in pts]
    area = sum(a.x * b.y - b.x * a.y for a, b in zip(verts, verts[1:] + verts[:1]))
    if area < 0:  # face up, so the thickness goes down from the top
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


def rounded_rect(x, y, w, h, r, n=10):
    pts = []
    for cx, cy, a0 in [(x + w - r, y + r, -90), (x + w - r, y + h - r, 0), (x + r, y + h - r, 90), (x + r, y + r, 180)]:
        for k in range(n + 1):
            a = math.radians(a0 + 90 * k / n)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def circle(cx, cy, r, n=96):
    return [(cx + r * math.cos(2 * math.pi * k / n), cy + r * math.sin(2 * math.pi * k / n)) for k in range(n)]


def tube(name, pts, radius, mat):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = radius
    cu.bevel_resolution = 4
    sp = cu.splines.new("POLY")
    sp.points.add(len(pts) - 1)
    for p, (x, y, z) in zip(sp.points, pts):
        v = P(x, y, z)
        p.co = (v.x, v.y, v.z, 1)
    obj = bpy.data.objects.new(name, cu)
    obj.data.materials.append(mat)
    scene.collection.objects.link(obj)
    return obj


def bezier_pts(segs, n=40):
    """Cubic segments [(p0, c1, c2, p1), ...] in drawing px, sampled into a polyline."""
    out = []
    for p0, c1, c2, p1 in segs:
        for k in range(n):
            t = k / n
            out.append(tuple((1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d for a, b, c, d in zip(p0, c1, c2, p1)))
    out.append(segs[-1][3])
    return out


ALL = []



# ---------- night (30 Nov): NIGHT=1 renders the same desk with the lamp on and no sun ----------
NIGHT = os.environ.get("NIGHT") == "1"
# The lamp's shade hangs above the desk's top right, just out of view (scene px; the same
# spot the drawn night glow was centred on), 42 cm up, pointing down toward the desk.
LAMP_HEAD = (1080, -60, 3.6)
LAMP_AIM = (560, 440, 0)  # the folder stack: what people read sits in the light


def night_rig(to_local=lambda x, y: (x, y)):
    """Turn the sun off and the lamp on. to_local maps scene px to this render's drawing px."""
    sun.hide_render = True
    bgnode.inputs[0].default_value = (0.32, 0.34, 0.45, 1)  # a faint cool room
    bgnode.inputs[1].default_value = 0.075  # enough room light that the far tabs still read
    spot_data = bpy.data.lights.new("lamp-light", "SPOT")
    spot_data.energy = 1800  # an evening lamp, bright enough that the tab labels read
    spot_data.color = (1.0, 0.85, 0.66)  # warm white bulb, about 3200K: blue paper keeps its colour
    spot_data.spot_size = math.radians(118)
    spot_data.spot_blend = 0.9
    spot_data.shadow_soft_size = 0.35
    spot = bpy.data.objects.new("lamp-light", spot_data)
    hx, hy = to_local(LAMP_HEAD[0], LAMP_HEAD[1])
    ax, ay = to_local(LAMP_AIM[0], LAMP_AIM[1])
    spot.location = Vector((hx / 100, -hy / 100, LAMP_HEAD[2]))
    aim = Vector((ax / 100, -ay / 100, 0)) - spot.location
    spot.rotation_euler = aim.to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(spot)
    return spot


# Where each object's drawing sits on the desk (layout box x, y, w, h and turn), so the lamp
# can be placed in the drawing's own coordinates at night. Folder drawings start at the
# stack's top left.
PLACE = {
    "folder": (289, 286, 592, 456, -3),
    "ipod": (21, 550, 100, 213, 10),
    "earphones": (-30, 357, 199, 477, 8),
    "badge": (-30, 0, 143, 220, 6),  # moved 3 Dec with the camera pull-back
    "specs": (1040, 610, 270, 100, -8),
    # the open folder spread (book px x 1.15, the camera's pull-back) where it lies open at
    # 1440 x 900: centred on the desk, a little below the middle
    "spread": (37.4, 48, 1260.4, 782, 0),
}
if PHONE:
    # DESK_MOBILE.folders (-45.5, 336.5, 439 x 338, turned 90) in desk px
    PLACE["folder"] = (-45.5 * PK, 336.5 * PK, 439 * PK, 338 * PK, 90)
    LAMP_HEAD = (330 * PK - 126, 58 * PK - 160, 3.6)  # the phone lamp's shade (render-desk-test.py)
    LAMP_AIM = (174 * PK, 505.5 * PK, 0)


def local_of(place):
    bx, by, bw, bh, r = place
    cx, cy = bx + bw / 2, by + bh / 2
    a = math.radians(-r)  # undo the site's turn

    def f(x, y):
        dx, dy = x - cx, y - cy
        return (bw / 2 + dx * math.cos(a) - dy * math.sin(a), bh / 2 + dx * math.sin(a) + dy * math.cos(a))

    return f


night_spot = None


def render(name, objs, region, ground_z, turn, scale):
    """region: x0, y0, x1, y1 in drawing px. turn: the site's rotation of this object (deg)."""
    global night_spot
    if NIGHT:
        key = "folder" if name.startswith("folder") else ("badge" if name.startswith("badge") else name)
        if night_spot:
            bpy.data.objects.remove(night_spot)
        night_spot = night_rig(local_of(PLACE[key]))
    x0, y0, x1, y1 = region
    for o in ALL:
        o.hide_render = o not in objs
    ground.location = (0, 0, ground_z)
    cam.location = P((x0 + x1) / 2, (y0 + y1) / 2, 40)
    w, h = x1 - x0, y1 - y0
    cam_data.ortho_scale = max(w, h) / 100
    scene.render.resolution_x = round(w * scale)
    scene.render.resolution_y = round(h * scale)
    sun.hide_render = NIGHT
    if ONLY and name not in ONLY:
        return
    if NIGHT:
        scene.render.filepath = str(OUT / f"{name}{SUFFIX}-night.png")
        bpy.ops.render.render(write_still=True)
        print("rendered", name, scene.render.resolution_x, scene.render.resolution_y)
        return
    # Day: the sun through the window, placed where it stands relative to this object
    key = "folder" if name.startswith("folder") else ("badge" if name.startswith("badge") else name)
    render_window.place_for(window_root, PLACE[key])
    render_window.day_light(sun, bgnode, turn)
    # 1. lit: the object itself, catching the window light and leaves; no desk under it
    for o in window_parts:
        o.hide_render = False
    ground.hide_render = True
    scene.render.filepath = str(OUT / f"{name}{SUFFIX}-lit.png")
    bpy.ops.render.render(write_still=True)
    # 2. shadow: the object's own shadow on the desk, without the window's patterns (the
    #    desk render carries those), combined under the lit pass by render-finish.mjs
    for o in window_parts:
        o.hide_render = True
    ground.hide_render = False
    scene.render.filepath = str(OUT / f"{name}{SUFFIX}.png")
    bpy.ops.render.render(write_still=True)
    print("rendered", name, scene.render.resolution_x, scene.render.resolution_y)


fibre = ROOT / "public" / "textures" / "paper-fibre.webp"
ORDER = {"Projects": 0, "Resume": 1, "Half baked": 2}
STACK_TURN = 90 if PHONE else -3

# ---------- the folders: back panel with tab, and front flap, each its own image ----------
FOLDER_REGION = (-40, -182, 632, 496)  # top raised from -138 on 1 Dec: the lower folders stand higher (STEP 64)
jobs = []
for f in GEO["folders"]:
    i = ORDER[f["name"]]
    nudge = float(f["transform"].split("rotate(")[1].split()[0])
    base = srgb(FOLDER_HEX[i]) if i in FOLDER_HEX else srgb(token_hex(FOLDER_TOKENS[i]))  # the live colour token
    gain = GAINS.get(str(i), [1.0, 1.0, 1.0])
    base = tuple(min(0.95, c * g) for c, g in zip(base, gain))  # calibrated to show its true colour
    paper = material(f"paper-{i}", base, rough=0.82, texture=fibre)
    height = (len(ORDER) - 1 - i) * 0.06  # the last folder lies lowest; each folder sits on the next
    back = slab(f"back-{i}", f["back"], height + 0.008, 0.008, paper, bevel=0.002)
    cover = slab(f"cover-{i}", f["cover"], height + 0.034, 0.008, paper, bevel=0.002)
    ALL += [back, cover]
    jobs.append((f"folder-{i}-back", [back], FOLDER_REGION, height - 0.02, STACK_TURN + nudge, 2))
    jobs.append((f"folder-{i}-cover", [cover], FOLDER_REGION, height + 0.008, STACK_TURN + nudge, 2))

# ---------- iPod nano: brushed aluminium, glass window over the screen, click wheel with
# its printed labels, a slightly domed centre button. Box 100 x 213 (30 Nov: more detail) ----------
def brushed(name, hexcol, rough=0.3):
    """Aluminium brushed along the length: fine streaks in the roughness and the tone."""
    m = material(name, srgb(hexcol), rough=rough, metallic=1.0)
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (600, 6, 600)  # long streaks along y
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 1.0
    noise.inputs["Detail"].default_value = 6
    nt.links.new(geo.outputs["Position"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], noise.inputs["Vector"])
    rng = nt.nodes.new("ShaderNodeMapRange")
    rng.inputs["To Min"].default_value = rough - 0.08
    rng.inputs["To Max"].default_value = rough + 0.1
    nt.links.new(noise.outputs["Fac"], rng.inputs["Value"])
    nt.links.new(rng.outputs["Result"], p.inputs["Roughness"])
    return m


def poly_slab(name, pts, z, mat):
    return slab(name, pts, z, 0.0004, mat)


alu = brushed("alu", "#d9dad8", 0.3)
alu_button = brushed("alu-button", "#e4e5e3", 0.26)
bezel = material("bezel", srgb("#0b0b0b"), rough=0.16, coat=1.0)
lcd = material("lcd", srgb("#15181b"), rough=0.2, coat=1.0)
wheel = material("wheel", srgb("#232221"), rough=0.5, coat=0.15)
gap = material("gap", srgb("#121110"), rough=0.6)
label = material("label", srgb("#f1f0ec"), rough=0.55)
TOP = 0.068
ipod = [
    slab("ipod-body", rounded_rect(1.5, 1.5, 97, 210, 9.5), TOP, TOP, alu, bevel=0.03),
    slab("ipod-bezel", rounded_rect(11.2, 11.3, 77.6, 110.9, 3), TOP + 0.0003, 0.0006, bezel),
    slab("ipod-lcd", rounded_rect(17.2, 14.7, 69, 103.3, 1), TOP + 0.0004, 0.0002, lcd),
    slab("ipod-wheel", circle(50, 163, 31, 160), TOP + 0.0005, 0.0012, wheel, bevel=0.0008),
    slab("ipod-gap", circle(50, 163, 13.4, 120), TOP + 0.0006, 0.0002, gap),
]
bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=96, ring_count=48, location=P(50, 163, TOP))
dome = bpy.context.object
dome.scale = (0.125, 0.125, 0.007)
bpy.ops.object.shade_smooth()
dome.data.materials.append(alu_button)
ipod.append(dome)
# the printed labels: MENU, back, forward, play/pause
bpy.ops.object.text_add(location=P(50, 141.8, TOP + 0.0018))
menu = bpy.context.object
menu.data.body = "MENU"
menu.data.size = 0.052
menu.data.space_character = 1.15
menu.data.align_x = "CENTER"
menu.data.materials.append(label)
ipod.append(menu)
Z = TOP + 0.0018
tri = lambda cx, cy, s, d: [(cx - d * s, cy), (cx + d * s, cy - s * 0.9), (cx + d * s, cy + s * 0.9)]
ipod += [
    poly_slab("prev-a", tri(26.6, 163, 1.8, 1), Z, label),
    poly_slab("prev-b", tri(30.2, 163, 1.8, 1), Z, label),
    poly_slab("prev-bar", rounded_rect(23.9, 161.2, 0.9, 3.6, 0.2, 2), Z, label),
    poly_slab("next-a", tri(69.8, 163, 1.8, -1), Z, label),
    poly_slab("next-b", tri(73.4, 163, 1.8, -1), Z, label),
    poly_slab("next-bar", rounded_rect(75.2, 161.2, 0.9, 3.6, 0.2, 2), Z, label),
    poly_slab("play", tri(47.4, 186, 1.8, -1), Z, label),
    poly_slab("pause-a", rounded_rect(50.6, 184.2, 1, 3.6, 0.2, 2), Z, label),
    poly_slab("pause-b", rounded_rect(52.6, 184.2, 1, 3.6, 0.2, 2), Z, label),
]
# a soft window card up and to the right, seen only in reflections: the glass and the metal
# catch one long light from the same side as the sun
bpy.ops.mesh.primitive_plane_add(size=1, location=P(150, -120, 2.2))
card = bpy.context.object
card.scale = (7, 5, 1)  # big and soft, so the glass shows a broad glow, not a shape
card.rotation_euler = (math.radians(-38), math.radians(30), 0)
em = bpy.data.materials.new("window-card")
em.use_nodes = True
emn = em.node_tree
emn.nodes.remove(emn.nodes["Principled BSDF"])
emi = emn.nodes.new("ShaderNodeEmission")
emi.inputs["Strength"].default_value = 0.55
emi.inputs["Color"].default_value = (1.0, 0.95, 0.88, 1)
emn.links.new(emi.outputs["Emission"], emn.nodes["Material Output"].inputs["Surface"])
card.data.materials.append(em)
card.visible_camera = False
card.visible_diffuse = False
card.visible_shadow = False
card.visible_transmission = False
ipod.append(card)
ALL += ipod
jobs.append(("ipod", ipod, (-20, -20, 120, 233), 0, 10, 4))

# ---------- earphones: white buds and cable. Box 199 x 477 ----------
white = material("white-plastic", srgb("#f1efea"), rough=0.22, coat=0.4)
cable_mat = material("cable", srgb("#dedad3"), rough=0.4)
left = bezier_pts([((30, 98, 0.016), (34, 190, 0.016), (58, 300, 0.016), (72, 380, 0.016)), ((72, 380, 0.016), (86, 460, 0.016), (78, 455, 0.016), (80, 477, 0.016))])
right = bezier_pts([((176, 92, 0.016), (170, 180, 0.016), (120, 280, 0.016), (100, 340, 0.016)), ((100, 340, 0.016), (80, 400, 0.016), (84, 420, 0.016), (80, 477, 0.016))])
ear = [tube("cable-l", left, 0.016, cable_mat), tube("cable-r", right, 0.016, cable_mat)]
for name, (x, y, turn) in {"bud-l": (26, 40, -6), "bud-r": (172, 34, 8)}.items():
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=P(x, y, 0.09))
    bud = bpy.context.object
    bud.scale = (0.22, 0.19, 0.09)
    bud.rotation_euler = (0, 0, math.radians(-turn))
    bpy.ops.object.shade_smooth()
    bud.data.materials.append(white)
    stem_dir = Vector((math.sin(math.radians(turn)), 1, 0))
    stem = tube(name + "-stem", [(x, y + 10, 0.05), (x + stem_dir.x * 58, y + 58, 0.04)], 0.045, white)
    ear += [bud, stem]
bpy.ops.mesh.primitive_cube_add(size=1, location=P(94, 372, 0.03))
remote = bpy.context.object
remote.scale = (0.09, 0.44, 0.05)
remote.rotation_euler = (0, 0, math.radians(-18))
bv = remote.modifiers.new("bevel", "BEVEL")
bv.width = 0.04
bv.segments = 6
bpy.ops.object.shade_smooth()
remote.data.materials.append(white)
ear.append(remote)
ALL += ear
jobs.append(("earphones", ear, (-40, -30, 240, 500), 0, 8, 2))

# ---------- ID badge: the woven strap (one image) and the case rim and clip (another) ----------
fabric = material("fabric", srgb("#dcd6cc"), rough=0.9)
metal = material("metal", srgb("#d8d3ca"), rough=0.3, metallic=0.5)
metal_dark = material("metal-dark", srgb("#8d877d"), rough=0.35, metallic=0.75)
coil = GEO["coil"]
strap_pts = []
for k in range(len(coil)):
    a, b = coil[max(0, k - 1)], coil[min(len(coil) - 1, k + 1)]
    tx, ty = b[0] - a[0], b[1] - a[1]
    n = math.hypot(tx, ty) or 1
    strap_pts.append((coil[k], (-ty / n, tx / n)))
half = 7
outline = [(p[0] + nx * half, p[1] + ny * half) for p, (nx, ny) in strap_pts] + [
    (p[0] - nx * half, p[1] - ny * half) for p, (nx, ny) in reversed(strap_pts)
]
strap = slab("strap", outline, 0.012, 0.012, fabric, bevel=0.003)
ALL.append(strap)
jobs.append(("badge-strap", [strap], (40, -80, 470, 90), 0, 6, 2))
case = [
    slab("case", rounded_rect(0, 0, 143, 220, 8), 0.05, 0.05, metal, bevel=0.01),
    slab("case-tab", rounded_rect(50, -8, 43, 12, 4), 0.045, 0.04, metal, bevel=0.006),
    slab("clip-ring", rounded_rect(66.55, -24, 9.9, 7.2, 1.4), 0.075, 0.02, metal_dark, bevel=0.004),
    slab("clip-body", rounded_rect(65.2, -17.7, 12.6, 19.8, 1.8), 0.085, 0.03, metal, bevel=0.006),
]
ALL += case
jobs.append(("badge-case", case, (-20, -40, 170, 250), 0, 6, 3))

# ---------- specs (3 Dec): black acetate frames lying lenses up, temples folded under, clear
# lenses, small metal pins at the hinges. Box 270 x 100 (14 cm across at 19.4 px a cm) ----------
import bmesh  # noqa: E402


def lens_loop(cx, cy, a, b, n=72, power=3.2, taper=0.12):
    """A soft rectangle, a little wider at the top, like a classic acetate lens."""
    pts = []
    for k in range(n):
        t = 2 * math.pi * k / n
        c, s_ = math.cos(t), math.sin(t)
        x = a * math.copysign(abs(c) ** (2 / power), c)
        y = b * math.copysign(abs(s_) ** (2 / power), s_)
        x *= 1 - taper * max(0, y / b)  # y down: the bottom narrows
        pts.append((cx + x, cy + y))
    return pts


def ring(name, outer, inner, z, thick, mat, bevel=0.0):
    """A flat ring between two loops with the same number of points."""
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


acetate = material("acetate", srgb("#0d0c0d"), rough=0.16, coat=1.0)
pin = material("pin", srgb("#c9c4ba"), rough=0.25, metallic=1.0)
glass = bpy.data.materials.new("lens-glass")
glass.use_nodes = True
gn = glass.node_tree
gn.nodes.remove(gn.nodes["Principled BSDF"])
g_clear = gn.nodes.new("ShaderNodeBsdfTransparent")
g_shine = gn.nodes.new("ShaderNodeBsdfGlossy")
g_shine.inputs["Roughness"].default_value = 0.04
g_mix = gn.nodes.new("ShaderNodeMixShader")
g_mix.inputs["Fac"].default_value = 0.06  # mostly clear, a faint sheen where light catches
gn.links.new(g_clear.outputs["BSDF"], g_mix.inputs[1])
gn.links.new(g_shine.outputs["BSDF"], g_mix.inputs[2])
gn.links.new(g_mix.outputs["Shader"], gn.nodes["Material Output"].inputs["Surface"])

FRONT = 0.24  # the front sits on the folded temples, about 1.2 cm up
specs = []
for side, cx in (("l", 70), ("r", 200)):
    outer = lens_loop(cx, 52, 62, 46)
    inner = lens_loop(cx, 53, 54.5, 39.5)
    specs.append(ring(f"rim-{side}", outer, inner, FRONT, 0.05, acetate, bevel=0.008))
    specs.append(slab(f"lens-{side}", inner, FRONT - 0.02, 0.006, glass))
# the bridge, a keyhole of acetate between the lenses
specs.append(slab("bridge", rounded_rect(126, 22, 18, 11, 4), FRONT, 0.05, acetate, bevel=0.012))
# the hinges: a block down from each top outer corner to the temple, with two metal pins
for side, hx in (("l", 9), ("r", 261)):
    specs.append(slab(f"hinge-{side}", rounded_rect(hx - 7, 14, 14, 18, 3), FRONT - 0.04, FRONT - 0.07, acetate, bevel=0.008))
    for k, px in enumerate((18, 25) if side == "l" else (252, 245)):
        specs.append(slab(f"pin-{side}{k}", circle(px, 19, 1.7, 24), FRONT + 0.0015, 0.004, pin))
# the temples, folded flat under the front: each from its hinge across to the far side, the
# ear end bending down
left_t = bezier_pts([((9, 26, 0.09), (80, 30, 0.08), (170, 38, 0.06), (226, 44, 0.06)), ((226, 44, 0.06), (244, 47, 0.06), (252, 56, 0.06), (250, 72, 0.06))])
right_t = bezier_pts([((261, 26, 0.15), (190, 34, 0.14), (100, 50, 0.12), (44, 58, 0.12)), ((44, 58, 0.12), (26, 61, 0.12), (18, 70, 0.12), (21, 84, 0.12))])
specs += [tube("temple-l", left_t, 0.035, acetate), tube("temple-r", right_t, 0.035, acetate)]
for o in specs:
    if o.type == "CURVE":
        o.data.bevel_resolution = 6
ALL += specs
jobs.append(("specs", specs, (-25, -20, 295, 125), 0, -8, 3))

# ---------- the open folder's light (3 Dec): plain paper the size of the open spread, lit
# where it lies; the site multiplies this over the spread in the folder's own colour ----------
spread_paper = material("spread-paper", (0.8, 0.8, 0.8), rough=0.85)
spread = [slab("spread", [(0, 0), (1260.4, 0), (1260.4, 782), (0, 782)], 0.012, 0.01, spread_paper)]
ALL += spread
jobs.append(("spread", spread, (0, 0, 1260.4, 782), 0, 0, 1))

for job in jobs:
    if PHONE and not job[0].startswith("folder"):
        continue  # only the folder stack has its own phone layout
    render(*job)
