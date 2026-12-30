"""Rendered notice board (30 Nov): the board scene built and lit in Blender, like the desk.

Front view, straight at the wall, in the board scene's own coordinates (lib/board-layout.ts:
1280 x 800 frame; 1 Blender unit = 100 scene px; x right, z up, y into the wall). The
camera is orthographic, so every rendered layer lines up exactly with the live cards,
pins and thread the site draws on top.

Layers (each scene x -120 to 1400, y -60 to 1000, 1.5 px per scene px), so the site's
mouse depth can still move them apart:
  board-wall   the plaster wall, with the shadows falling on it
  board-board  the frame and the cloth, with the shadows of the cards, pins and lamp on it
  board-desk   the desk's far edge
  board-cards  the light falling on the pinned cards (laid over the live cards, multiply)
  board-lamp   the lamp itself (its own box, 974, 289, 377 x 583)
Day: the low sun through the window on the right, with leaves outside. NIGHT=1: the lamp on.

Run: /Applications/Blender.app/Contents/MacOS/Blender -b -P scripts/render-board-test.py
"""
import json
import math
import os
import re
from pathlib import Path

import bpy
from mathutils import Euler, Vector

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "assets-source" / "render" / "out"
OUT.mkdir(parents=True, exist_ok=True)
NIGHT = os.environ.get("NIGHT") == "1"
SAMPLES = 64
REGION = (-120, -60, 1400, 1000)
SCALE = 1.5


def P(x, y, depth=0.0):
    """Board scene px (y down) to Blender: x right, z up, depth toward the camera is -y."""
    return Vector((x / 100, -depth / 100, -y / 100))


def srgb(hexstr):
    def ch(v):
        c = int(v, 16) / 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    h = hexstr.lstrip("#")
    return (ch(h[0:2]), ch(h[2:4]), ch(h[4:6]))


# ---------- the scene ----------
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
scene.view_settings.view_transform = "Standard"
scene.view_settings.exposure = 0.6

x0, y0, x1, y1 = REGION
cam_data = bpy.data.cameras.new("cam")
cam_data.type = "ORTHO"
cam_data.clip_end = 300
cam = bpy.data.objects.new("cam", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam


def frame_camera(rx0, ry0, rx1, ry1, scale=SCALE):
    w, h = rx1 - rx0, ry1 - ry0
    cam.location = P((rx0 + rx1) / 2, (ry0 + ry1) / 2, 4000)
    cam.rotation_euler = (math.radians(90), 0, 0)  # looking straight at the wall
    cam_data.ortho_scale = max(w, h) / 100
    scene.render.resolution_x = round(w * scale)
    scene.render.resolution_y = round(h * scale)


world = bpy.data.worlds.new("world")
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
scene.world = world


def material(name, color, rough=0.6, metallic=0.0, image=None, tile=None, tint=None, bump=0.0, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metallic
    if coat:
        p.inputs["Coat Weight"].default_value = coat
    if image:
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(str(image))
        if tile:  # world-space tiling (x across, z up)
            geo = nt.nodes.new("ShaderNodeNewGeometry")
            sep = nt.nodes.new("ShaderNodeSeparateXYZ")
            comb = nt.nodes.new("ShaderNodeCombineXYZ")
            nt.links.new(geo.outputs["Position"], sep.inputs["Vector"])
            nt.links.new(sep.outputs["X"], comb.inputs["X"])
            nt.links.new(sep.outputs[tile[2]], comb.inputs["Y"])
            mp = nt.nodes.new("ShaderNodeMapping")
            mp.inputs["Scale"].default_value = (1 / tile[0], 1 / tile[1], 1)
            nt.links.new(comb.outputs["Vector"], mp.inputs["Vector"])
            nt.links.new(mp.outputs["Vector"], tex.inputs["Vector"])
        col = tex.outputs["Color"]
        if tint:
            mix = nt.nodes.new("ShaderNodeMix")
            mix.data_type = "RGBA"
            mix.blend_type = "MULTIPLY"
            mix.inputs["Factor"].default_value = 1.0
            mix.inputs["B"].default_value = (*tint, 1)
            nt.links.new(col, mix.inputs["A"])
            col = mix.outputs["Result"]
        nt.links.new(col, p.inputs["Base Color"])
    if bump:
        noise = nt.nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 60
        noise.inputs["Detail"].default_value = 8
        b = nt.nodes.new("ShaderNodeBump")
        b.inputs["Strength"].default_value = bump
        nt.links.new(noise.outputs["Fac"], b.inputs["Height"])
        nt.links.new(b.outputs["Normal"], p.inputs["Normal"])
    return m


def box(name, cx, cy, w, h, depth0, depth1, mat, bevel=0.0):
    """A box from board px: centre cx, cy, size w x h, from depth0 to depth1 px in front."""
    c = P(cx, cy, (depth0 + depth1) / 2)
    bpy.ops.mesh.primitive_cube_add(size=1, location=c)
    o = bpy.context.object
    o.name = name
    o.scale = (w / 100, abs(depth1 - depth0) / 100, h / 100)
    if bevel:
        mod = o.modifiers.new("bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 3
    o.data.materials.append(mat)
    return o


textures = ROOT / "public" / "textures"
# ---------- the wall: warm plaster ----------
wall = box("wall", 640, 470, 4000, 3000, -4, 0, material("plaster", srgb("#e4dacb"), rough=0.92, bump=0.06))
# ---------- the board: frame in the desk's hardwood, a little darker; the cloth ----------
# 3 Dec (change list item 18): about 120 cm wide (was 90, x 50 to 1230), grown to the left.
# 4 Dec (Ananya: it ran off the left of the screen; bring it inside with some wall showing,
# and further left so the lamp covers its right edge with no more than half of itself):
# x 30 to 1180, about 88 cm. The board view always shows at least board x 0 to 1280.
B = {"x": 30, "y": 20, "w": 1150, "h": 747, "f": 48}
wood_frame = material("frame-wood", srgb("#ffffff"), rough=0.42, image=textures / "wood-day.webp", tile=(3.2, 2.56, "Z"), tint=(0.62, 0.55, 0.5), coat=0.25)
wood_frame_v = material("frame-wood-v", srgb("#ffffff"), rough=0.42, image=textures / "wood-day.webp", tile=(2.56, 3.2, "Z"), tint=(0.62, 0.55, 0.5), coat=0.25)
fx, fy, fw, fh, ff = B["x"], B["y"], B["w"], B["h"], B["f"]
frame = [
    box("frame-top", fx + fw / 2, fy + ff / 2, fw, ff, 0, 34, wood_frame, bevel=0.06),
    box("frame-bottom", fx + fw / 2, fy + fh - ff / 2, fw, ff, 0, 34, wood_frame, bevel=0.06),
    box("frame-left", fx + ff / 2, fy + fh / 2, ff, fh - 2 * ff + 2, 0, 34, wood_frame_v, bevel=0.06),
    box("frame-right", fx + fw - ff / 2, fy + fh / 2, ff, fh - 2 * ff + 2, 0, 34, wood_frame_v, bevel=0.06),
]
# a raised inner lip, catching the light
lip = material("lip", srgb("#ffffff"), rough=0.4, image=textures / "wood-day.webp", tile=(3.2, 2.56, "Z"), tint=(0.7, 0.62, 0.56), coat=0.3)
frame += [
    box("lip-top", fx + fw / 2, fy + ff - 6, fw - 2 * ff + 12, 10, 0, 40, lip, bevel=0.02),
    box("lip-bottom", fx + fw / 2, fy + fh - ff + 6, fw - 2 * ff + 12, 10, 0, 40, lip, bevel=0.02),
    box("lip-left", fx + ff - 6, fy + fh / 2, 10, fh - 2 * ff + 12, 0, 40, lip, bevel=0.02),
    box("lip-right", fx + fw - ff + 6, fy + fh / 2, 10, fh - 2 * ff + 12, 0, 40, lip, bevel=0.02),
]
cloth_mat = bpy.data.materials.new("cloth")
cloth_mat.use_nodes = True
cn = cloth_mat.node_tree
cp = cn.nodes["Principled BSDF"]
cp.inputs["Roughness"].default_value = 0.95
ctex = cn.nodes.new("ShaderNodeTexImage")
ctex.image = bpy.data.images.load(str(ROOT / "public" / "assets" / "board-cloth.webp"))
cn.links.new(ctex.outputs["Color"], cp.inputs["Base Color"])
# The cloth photo keeps its proportions on the wider board: as it was on the right, and
# carried on, mirrored, over the new part on the left (not stretched)
_reps = ((B["w"] - 2 * B["f"]) / (B["h"] - 2 * B["f"])) / (ctex.image.size[0] / ctex.image.size[1])
if _reps > 1.0:
    ctex.extension = "MIRROR"
    _uv = cn.nodes.new("ShaderNodeTexCoord")
    _mp = cn.nodes.new("ShaderNodeMapping")
    _mp.inputs["Scale"].default_value = (_reps, 1, 1)
    _mp.inputs["Location"].default_value = (1 - _reps, 0, 0)
    cn.links.new(_uv.outputs["UV"], _mp.inputs["Vector"])
    cn.links.new(_mp.outputs["Vector"], ctex.inputs["Vector"])
bpy.ops.mesh.primitive_plane_add(size=1, location=P(fx + fw / 2, fy + fh / 2, 8))
cloth = bpy.context.object
cloth.rotation_euler = (math.radians(90), 0, 0)
cloth.scale = ((fw - 2 * ff) / 100, (fh - 2 * ff) / 100, 1)
cloth.data.materials.append(cloth_mat)
board_parts = frame + [cloth]

# ---------- the desk's far edge: its top seen a little from above ----------
desk_mat = material("desk-wood", srgb("#ffffff"), rough=0.5, image=textures / "wood-day.webp", tile=(12.8, 10.24, "Y"), coat=0.12)
bpy.ops.mesh.primitive_plane_add(size=1)
desk = bpy.context.object
desk.scale = (40, 14, 1)
# hinged at the wall foot (y 774), tilted toward the camera so its top shows as a strip
desk.rotation_euler = (math.radians(12), 0, 0)
desk.location = P(640, 774, 0) + Vector((0, -7 * math.cos(math.radians(12)), -7 * math.sin(math.radians(12))))
desk.data.materials.append(desk_mat)


def desk_y_at(depth_px):
    """The board-px y of the desk top at a given depth in front of the wall."""
    return 774 + depth_px * math.tan(math.radians(12))


# ---------- the cards and pins: they cast shadows; the site draws the cards themselves ----------
# Since 15 Dec the pieces are in content/board/board.md (built into lib/content.generated.json)
# and their places in the one layout file, lib/layout.json (board section), joined by id
SIZES = {"polaroid": (144, 175), "sticky": (125, 125), "index": (208, 125), "a6": (172, 243)}
_content = json.loads((ROOT / "lib" / "content.generated.json").read_text()).get("board", {"pieces": []})
_places = json.loads((ROOT / "lib" / "layout.json").read_text()).get("board", {}).get("pieces", {})
items = []
for _p in _content["pieces"]:
    at = _places.get(_p["id"])
    if not at:
        continue
    w, h = SIZES[_p["kind"]]
    items.append({"id": _p["id"], "x": at["x"], "y": at["y"], "r": at["rotation"], "w": w, "h": h, "pin": _p.get("pin", _p["kind"] != "sticky")})
card_white = material("card-white", (0.92, 0.92, 0.92), rough=0.85)
cards, pins = [], []
pin_mat = material("pin", srgb("#1b1917"), rough=0.25, coat=0.6)
for it in items:
    cx, cy = it["x"] + it["w"] / 2, it["y"] + it["h"] / 2
    bpy.ops.mesh.primitive_plane_add(size=1, location=P(cx, cy, 11))
    c = bpy.context.object
    c.name = "card-" + it["id"]
    c.rotation_euler = (math.radians(90), math.radians(it["r"]), 0)
    c.scale = (it["w"] / 100, it["h"] / 100, 1)
    sol = c.modifiers.new("solid", "SOLIDIFY")
    sol.thickness = 0.008
    c.data.materials.append(card_white)
    cards.append(c)
    if it["pin"]:
        a = math.radians(it["r"])
        dy = -it["h"] / 2 + 13
        px, py = cx - dy * math.sin(a), cy + dy * math.cos(a)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.075, location=P(px, py, 15))  # small and close: a small shadow
        pin = bpy.context.object
        pin.scale = (1, 0.7, 1)
        pin.data.materials.append(pin_mat)
        bpy.ops.mesh.primitive_cylinder_add(radius=0.01, depth=0.08, location=P(px, py, 12), rotation=(math.radians(90), 0, 0))
        needle = bpy.context.object
        needle.data.materials.append(pin_mat)
        pins += [pin, needle]

# EXPORT=1 (3 Dec, the one room): save the wall, board, cards and pins (board coordinates)
# for scripts/render-room.py, which stands them behind the desk. Its own desk and lamp stay out:
# the room has the real ones.
if os.environ.get("EXPORT") == "1":
    _out = ROOT / "data" / "assets-source" / "render" / "room" / "board.blend"
    _out.parent.mkdir(exist_ok=True)
    bpy.data.libraries.write(str(_out), {wall, *board_parts, *cards, *pins}, fake_user=True)
    print("EXPORTED board to", _out)
    raise SystemExit(0)

# ---------- the lamp: one model, the same lamp as the desk's (black, stepped round base,
# a two-part arm, a dome shade turned to the board) fitted to the site's lamp outline:
# box 974, 289, 377 x 583 ----------
black = material("lamp-black", srgb("#1b1917"), rough=0.4, coat=0.2)
LD = -150  # depth of the lamp's centre line in front of the wall (scene px)
lamp = []
base_y = desk_y_at(-LD) - 2
for r, h, off in [(96, 16, 0), (78, 14, 16), (62, 12, 30)]:
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=r / 100, depth=h / 100, location=P(1203, base_y - off - h / 2, -LD))
    part = bpy.context.object
    bev = part.modifiers.new("bevel", "BEVEL")
    bev.width = 0.03
    bev.segments = 3
    bpy.ops.object.shade_smooth()
    part.data.materials.append(black)
    lamp.append(part)


def tube(name, pts, radius):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = radius
    cu.bevel_resolution = 5
    sp = cu.splines.new("POLY")
    sp.points.add(len(pts) - 1)
    for p_, (x, y, d) in zip(sp.points, pts):
        v = P(x, y, d)
        p_.co = (v.x, v.y, v.z, 1)
    o = bpy.data.objects.new(name, cu)
    o.data.materials.append(black)
    scene.collection.objects.link(o)
    return o


top_of_base = base_y - 42
lamp.append(tube("arm-low", [(1226, top_of_base, -LD), (1262, 640, -LD + 10), (1290, 560, -LD + 10)], 0.07))
lamp.append(tube("arm-high", [(1290, 560, -LD + 10), (1282, 470, -LD), (1248, 405, -LD - 10), (1196, 372, -LD - 20)], 0.065))
for jx, jy in [(1290, 560), (1196, 372)]:
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.11, location=P(jx, jy, -LD))
    j = bpy.context.object
    bpy.ops.object.shade_smooth()
    j.data.materials.append(black)
    lamp.append(j)
# the shade: a dome opening down and to the left, toward the board
SHADE = (1118, 418)
bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=1.15, location=P(*SHADE, -LD - 30))
shade = bpy.context.object
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.select_all(action="DESELECT")
bpy.ops.object.mode_set(mode="OBJECT")
for v in shade.data.vertices:
    v.select = v.co.z < -0.02  # a hemisphere
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.delete(type="VERT")
bpy.ops.object.mode_set(mode="OBJECT")
sol = shade.modifiers.new("solid", "SOLIDIFY")
sol.thickness = 0.03
sol.material_offset = 1  # the inside of the shade in the second material
bpy.ops.object.shade_smooth()
shade.scale = (1, 1, 0.92)
shade.rotation_euler = Euler((0, math.radians(60), math.radians(12)))  # opening down-left, a little toward you
inner = material("shade-inside", srgb("#b8b0a2"), rough=0.6)
shade.data.materials.append(black)
shade.data.materials.append(inner)
lamp.append(shade)

# ---------- light ----------
sun_data = bpy.data.lights.new("sun", "SUN")
sun = bpy.data.objects.new("sun", sun_data)
scene.collection.objects.link(sun)
gobo = []
if not NIGHT:
    # the low sun through the window on the right, raking across the wall and the board
    d = Vector((-0.86, 0.32, -0.4)).normalized()
    sun.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    sun_data.energy = 2.1
    sun_data.angle = math.radians(1.6)
    sun_data.color = (1.0, 0.965, 0.91)
    bg.inputs[0].default_value = (0.66, 0.7, 0.8, 1)
    bg.inputs[1].default_value = 0.22
    wall_mat = material("side-wall", (0.8, 0.78, 0.74))
    WX = 15.5  # the side wall with the window, just right of the view
    for name, yy0, yy1, zz0, zz1 in [
        ("sw-near", -20, -6.5, -12, 12), ("sw-far", -0.6, 0.6, -12, 12),
        ("sw-low", -6.5, -0.6, -12, -1.0), ("sw-high", -6.5, -0.6, 7.5, 12),
        ("sw-mullion", -3.75, -3.35, -1.0, 7.5), ("sw-transom", -6.5, -0.6, 3.1, 3.5),
    ]:
        bpy.ops.mesh.primitive_cube_add(size=1, location=(WX, (yy0 + yy1) / 2, (zz0 + zz1) / 2))
        o = bpy.context.object
        o.scale = (0.12, yy1 - yy0, zz1 - zz0)
        o.data.materials.append(wall_mat)
        o.visible_camera = False
        gobo.append(o)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(WX + 2.2, -3.4, 3.4))
    lv = bpy.context.object
    lv.rotation_euler = (math.radians(90), 0, math.radians(90))
    lv.scale = (11, 9, 1)
    lm = bpy.data.materials.new("leaves")
    lm.use_nodes = True
    lt = lm.node_tree
    lt.nodes.remove(lt.nodes["Principled BSDF"])
    tx = lt.nodes.new("ShaderNodeTexImage")
    tx.image = bpy.data.images.load(str(ROOT / "data" / "assets-source" / "render" / "leaves-window.png"))
    tr = lt.nodes.new("ShaderNodeBsdfTransparent")
    dk = lt.nodes.new("ShaderNodeBsdfDiffuse")
    dk.inputs["Color"].default_value = (0.05, 0.07, 0.04, 1)
    mx = lt.nodes.new("ShaderNodeMixShader")
    lt.links.new(tx.outputs["Alpha"], mx.inputs["Fac"])
    lt.links.new(tr.outputs["BSDF"], mx.inputs[1])
    lt.links.new(dk.outputs["BSDF"], mx.inputs[2])
    lt.links.new(mx.outputs["Shader"], lt.nodes["Material Output"].inputs["Surface"])
    lv.data.materials.append(lm)
    lv.visible_camera = False
    gobo.append(lv)
else:
    # the lamp on: a warm-white bulb inside the shade, shining down and left onto the board
    sun.hide_render = True
    bg.inputs[0].default_value = (0.32, 0.34, 0.45, 1)
    bg.inputs[1].default_value = 0.075
    spot_data = bpy.data.lights.new("bulb", "SPOT")
    spot_data.energy = 900
    spot_data.color = (1.0, 0.85, 0.66)
    spot_data.spot_size = math.radians(125)
    spot_data.spot_blend = 0.85
    spot_data.shadow_soft_size = 0.18
    spot = bpy.data.objects.new("bulb", spot_data)
    # the bulb sits inside the shade, a third of the way along its opening
    axis = Vector((0, 0, -1))
    axis.rotate(shade.rotation_euler)
    bulb_at = shade.location - axis * 0.42  # inside the dome (its opening is the cut through the centre)
    spot.location = bulb_at
    aim = P(640, 520, 0) - spot.location
    spot.rotation_euler = aim.to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(spot)
    # the bulb itself, glowing inside the shade
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.16, location=bulb_at)
    bulb = bpy.context.object
    em = bpy.data.materials.new("bulb")
    em.use_nodes = True
    emn = em.node_tree
    emn.nodes.remove(emn.nodes["Principled BSDF"])
    e = emn.nodes.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = (1.0, 0.86, 0.66, 1)
    e.inputs["Strength"].default_value = 12
    emn.links.new(e.outputs["Emission"], emn.nodes["Material Output"].inputs["Surface"])
    bulb.data.materials.append(em)
    bulb.visible_shadow = False
    lamp.append(bulb)

everything = [wall, desk] + board_parts + cards + pins + lamp


def render(name, visible, casters=(), region=REGION, transparent=True, scale=SCALE):
    """visible: what the camera sees; casters: hidden from the camera but casting shadows."""
    for o in everything:
        o.hide_render = not (o in visible or o in casters)
        o.visible_camera = o in visible
    frame_camera(*region, scale=scale)
    scene.render.film_transparent = transparent
    scene.render.filepath = str(OUT / f"{name}{'-night' if NIGHT else ''}.png")
    bpy.ops.render.render(write_still=True)
    print("rendered", name)


solid = lamp + cards + pins + board_parts
render("board-wall", [wall], casters=solid + [desk], transparent=False)
render("board-board", board_parts, casters=[wall, desk] + lamp + cards + pins)
render("board-desk", [desk], casters=[wall] + board_parts + lamp)
# the light on the cards: white cards, seen alone, lit like everything else
render("board-cards", cards, casters=[wall, desk] + board_parts + lamp + pins)
LB = (974, 289, 974 + 377, 289 + 583)
render("board-lamp", lamp, casters=[wall, desk] + board_parts, region=LB, scale=2)
