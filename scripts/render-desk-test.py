"""Rendered-images test (29 Nov): the desk lit by one sun, rendered in Blender.

Builds a small top-down scene in Blender, in the desk's own coordinates (1 Blender unit =
100 scene px; scene y runs down, Blender y runs up), and renders three images for the
site:
  bg.png     wood and cutting mat, lit by the sun (no highlighters since 3 Dec)
  lamp.png   the lamp base and arm with its shadow, on a see-through background
  light.png  the leaf light alone (sun through leaves on a white card), laid over the
             whole desk in the browser so every object, drawn or rendered, sits in it
All three cover the same area: scene x -400 to 1680, y 0 to 1100, at 1.5 px per scene px.

Run: /Applications/Blender.app/Contents/MacOS/Blender -b -P scripts/render-desk-test.py
"""
import math
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "data" / "assets-source" / "render"
OUT = SRC / "out"
OUT.mkdir(parents=True, exist_ok=True)

X0, Y0, X1, Y1 = -400, -300, 1680, 1100  # scene px covered by every render (top raised 3 Dec: camera pulled back)
SCALE = 1.5  # image px per scene px

# The phone desk (3 Dec): PHONE=1 renders the same desk as laid out on the phone. It is built
# at the desk's real size (desk px, 19.4 a cm) from the phone layout (14.4 a cm), so the lamp,
# mat and light are the same objects; the images cover phone x -120 to 510, y 0 to 900.
import os as _os
PHONE = _os.environ.get("PHONE") == "1"
PK = 19.4 / 14.4  # phone px to desk px
TAG = "-phone" if PHONE else ""
if PHONE:
    X0, Y0, X1, Y1 = -120 * PK, 0, 510 * PK, 900 * PK
    SCALE = 2.5 / PK  # 2.5 image px per phone px
SAMPLES = int(_os.environ.get("SAMPLES", "64"))


def bu(x, y, z=0.0):
    """Scene px (y down) to Blender units (y up)."""
    return Vector((x / 100, -y / 100, z))


# ---------- empty scene, Cycles on the GPU ----------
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
except Exception as e:  # falls back to the CPU
    print("GPU not available:", e)
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.render.resolution_x = round((X1 - X0) * SCALE)
scene.render.resolution_y = round((Y1 - Y0) * SCALE)
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "Standard"  # keeps the site's own texture colours
scene.view_settings.exposure = 0.6  # 30 Nov: brighter, closer to the site's daylight

# ---------- camera: straight down, orthographic ----------
cam_data = bpy.data.cameras.new("cam")
cam_data.type = "ORTHO"
cam_data.ortho_scale = max(X1 - X0, Y1 - Y0) / 100  # the longer side (the phone image is tall)
cam_data.clip_end = 200
cam = bpy.data.objects.new("cam", cam_data)
cam.location = bu((X0 + X1) / 2, (Y0 + Y1) / 2, 40)
scene.collection.objects.link(cam)
scene.camera = cam

# ---------- light: one warm sun from the top right, a cool sky fill ----------
sun_data = bpy.data.lights.new("sun", "SUN")
sun_data.energy = 0.85
sun_data.angle = math.radians(3.5)  # soft edges, like sun through a window
sun_data.color = (1.0, 0.9, 0.78)
sun = bpy.data.objects.new("sun", sun_data)
direction = Vector((-0.55, -0.45, -1.3)).normalized()  # high sun, falling to the bottom left
sun.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
scene.collection.objects.link(sun)

world = bpy.data.worlds.new("world")
world.use_nodes = True
bgnode = world.node_tree.nodes["Background"]
bgnode.inputs[0].default_value = (0.62, 0.67, 0.78, 1)
bgnode.inputs[1].default_value = 0.42
scene.world = world

# Day (30 Nov): a low side sun through a real window with leaves outside (render_window.py)
import os
import sys
sys.path.insert(0, str(ROOT / "scripts"))
import render_window  # noqa: E402

window_parts = []
if os.environ.get("NIGHT") != "1":
    _root, window_parts = render_window.build_window(scene)
    render_window.day_light(sun, bgnode)


# ---------- materials ----------
def material(name, color=None, rough=0.5, image=None, transmission=0.0, alpha=1.0, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    p.inputs["Roughness"].default_value = rough
    if color:
        p.inputs["Base Color"].default_value = (*color, 1)
    if transmission:
        p.inputs["Transmission Weight"].default_value = transmission
        p.inputs["IOR"].default_value = 1.45
    if alpha < 1:
        p.inputs["Alpha"].default_value = alpha
    if coat:
        p.inputs["Coat Weight"].default_value = coat
    if image:
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(str(image))
        nt.links.new(tex.outputs["Color"], p.inputs["Base Color"])
        return m, tex
    return m, None


def srgb(hexstr):
    """Hex colour to linear RGB."""
    def ch(v):
        c = int(v, 16) / 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    h = hexstr.lstrip("#")
    return (ch(h[0:2]), ch(h[2:4]), ch(h[4:6]))


# ---------- the desk: a big wood plane, the wood texture tiled at its site size ----------
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 0))
desk = bpy.context.object
desk.name = "desk"
desk.scale = (80, 60, 1)
wood_mat, wood_tex = material("wood", rough=0.55, image=ROOT / "public" / "textures" / "wood-day.webp")
nt = wood_mat.node_tree
coord = nt.nodes.new("ShaderNodeNewGeometry")  # world position, in Blender units
mapping = nt.nodes.new("ShaderNodeMapping")
mapping.inputs["Scale"].default_value = (1 / 12.8, 1 / 10.24, 1)  # one tile is 1280 x 1024 scene px
nt.links.new(coord.outputs["Position"], mapping.inputs["Vector"])
nt.links.new(mapping.outputs["Vector"], wood_tex.inputs["Vector"])
desk.data.materials.append(wood_mat)

# ---------- the cutting mat: its own artwork on top, 3px thick ----------
MAT_X, MAT_Y, MAT_W, MAT_H, MAT_T = -70, 96, 1164, 873, 3
if PHONE:  # layout-data.md, mobile: x -40, y 66, portrait 45 x 60 cm
    MAT_X, MAT_Y, MAT_W, MAT_H = -40 * PK, 66 * PK, 648 * PK, 864 * PK
centre = bu(MAT_X + MAT_W / 2, MAT_Y + MAT_H / 2)
bpy.ops.mesh.primitive_cube_add(size=1, location=(centre.x, centre.y, MAT_T / 200))
mat_body = bpy.context.object
mat_body.scale = (MAT_W / 100, MAT_H / 100, MAT_T / 100)
mat_body.data.materials.append(material("mat-side", color=srgb("#1a5f40"), rough=0.7)[0])
bpy.ops.mesh.primitive_plane_add(size=1, location=(centre.x, centre.y, MAT_T / 100 + 0.0005))
mat_top = bpy.context.object
mat_top.scale = (MAT_W / 100, MAT_H / 100, 1)
mat_top.data.materials.append(material("mat-top", rough=0.72, image=SRC / ("mat-phone-day.png" if PHONE else "mat-day.png"))[0])


def smooth_bevel(obj, width, segments=4):
    mod = obj.modifiers.new("bevel", "BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    bpy.ops.object.shade_smooth()


# ---------- the lamp (3 Dec): Ananya's wooden desk lamp at its real size, posed so the shade
# leans out toward the folder stack with the whole base in view (scripts/lamp_model.py) ----------
import sys as _sys
_sys.path.insert(0, str(Path(__file__).resolve().parent))
import lamp_model  # noqa: E402

# 3 Dec, real size (1.6x the model): the base sits up in the top right corner, partly off
# the view, and the shade leans out over the mat right of the folders, toward their middle
LX, LY = 1310, -50  # base centre, scene px
LAMP_TOWARD = (760, 650)
LAMP_POSE = lamp_model.POSE
if PHONE:  # DESK_MOBILE.lamp: base centre at phone (330, 58), the same lamp. The phone desk is
    # narrow, so the lamp reaches less far and leans straight down the right edge: its shade
    # stays clear of the ID card and above the folder stack, its light falls on the folders
    LX, LY = 335 * PK, 5 * PK  # raised 3 Dec for the real-size lamp, its shade clear of the folders
    LAMP_TOWARD = (330 * PK, 420 * PK)
    LAMP_POSE = (15.0, -10.0, -55.0)
if _os.environ.get("LAMP") != "wooden":  # the minimal black lamp, chosen 3 Dec (Ananya)
    import minimal_lamp  # noqa: E402
    LX, LY = (1170, 170) if not PHONE else (335 * PK, 60 * PK)  # the middle of its wire frame
    _edit = minimal_lamp.edit_matrix(minimal_lamp.EDIT_PHONE if PHONE else minimal_lamp.EDIT_DESK, PK if PHONE else 1.0)
    lamp_parts, LAMP_HEAD_POSED, LAMP_AIM_POSED = minimal_lamp.add_lamp((LX, LY), LAMP_TOWARD, night=_os.environ.get("NIGHT") == "1", edit=_edit)
else:  # LAMP=wooden: the wooden lamp, as before
    lamp_parts, LAMP_HEAD_POSED, LAMP_AIM_POSED = lamp_model.add_lamp((LX, LY), LAMP_TOWARD, night=_os.environ.get("NIGHT") == "1", pose=LAMP_POSE)


# ---------- three pastel highlighters with clear caps ----------
pens = []
PEN_COLOURS = {"yellow": ("#f3dc5c", "#d8b62a"), "pink": ("#f292aa", "#d65c7a"), "orange": ("#f4995a", "#de762a")}
cap_mat = material("cap", color=(0.95, 0.95, 0.95), rough=0.18, transmission=1.0)[0]
ink_mat = material("print", color=srgb("#4a4640"), rough=0.6)[0]


def highlighter(name, box_x, box_y, lift=0.0):
    body_hex, deep_hex = PEN_COLOURS[name]
    cx, cy = box_x + 90, box_y + 23  # centre of the 180 x 46 layout box
    angle = math.radians(45)  # the site turns it -45deg (screen y down): +45deg here
    ax = Vector((math.cos(angle), math.sin(angle), 0))
    base = bu(cx, cy, 0)
    T = 0.3  # thickness
    z0 = T / 2 + lift

    def place(obj, along):
        obj.location = base + ax * along + Vector((0, 0, obj.location.z))
        obj.rotation_euler = (0, 0, angle)

    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, z0))
    body = bpy.context.object
    body.scale = (1.24, 0.36, T)
    smooth_bevel(body, 0.09, 6)
    body.data.materials.append(material(f"{name}-body", color=srgb(body_hex), rough=0.55)[0])
    place(body, -0.26)

    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, z0 - 0.03))
    nib = bpy.context.object
    nib.scale = (0.3, 0.12, 0.1)
    smooth_bevel(nib, 0.02)
    nib.data.materials.append(material(f"{name}-nib", color=srgb(deep_hex), rough=0.5)[0])
    place(nib, 0.55)

    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, z0))
    cap = bpy.context.object
    cap.scale = (0.56, 0.35, T * 0.96)
    smooth_bevel(cap, 0.07, 6)
    cap.data.materials.append(cap_mat)
    place(cap, 0.6)

    bpy.ops.object.text_add(location=(0, 0, T + lift + 0.002))
    txt = bpy.context.object
    txt.data.body = "HIGHLIGHTER"
    txt.data.size = 0.075
    txt.data.align_x = "CENTER"
    txt.data.align_y = "CENTER"
    txt.data.materials.append(ink_mat)
    place(txt, -0.3)
    txt.location.z = T + lift + 0.002
    return [body, nib, cap, txt]


if False:  # the highlighters left the desk on 3 Dec (Ananya); kept here for the sketchbook's turn
    pens += highlighter("yellow", 1021, 371)
    pens += highlighter("pink", 1063, 426)
    pens += highlighter("orange", 1010, 434, lift=0.05)

# ---------- the leaf screen, used only for the light map ----------
# 30 Nov: real leaf shapes (scripts/make-leaves.mjs) held a little above the desk, so the
# sun throws recognisable leaves, softened by the sun's own width, not noise blobs
bpy.ops.mesh.primitive_plane_add(size=1, location=(6.4 + 1.0, -5.5 + 0.85, 2.5))
leaves = bpy.context.object
leaves.scale = (24, 24, 1)
leaf_mat = bpy.data.materials.new("leaves")
leaf_mat.use_nodes = True
lt = leaf_mat.node_tree
lt.nodes.remove(lt.nodes["Principled BSDF"])
out_node = lt.nodes["Material Output"]
leaf_tex = lt.nodes.new("ShaderNodeTexImage")
leaf_tex.image = bpy.data.images.load(str(SRC / "leaves.png"))
transparent = lt.nodes.new("ShaderNodeBsdfTransparent")
dark = lt.nodes.new("ShaderNodeBsdfDiffuse")
dark.inputs["Color"].default_value = (0, 0, 0, 1)
mix = lt.nodes.new("ShaderNodeMixShader")
lt.links.new(leaf_tex.outputs["Alpha"], mix.inputs["Fac"])
lt.links.new(transparent.outputs["BSDF"], mix.inputs[1])
lt.links.new(dark.outputs["BSDF"], mix.inputs[2])
lt.links.new(mix.outputs["Shader"], out_node.inputs["Surface"])
leaves.data.materials.append(leaf_mat)
leaves.visible_camera = False

bpy.ops.mesh.primitive_plane_add(size=1, location=(6, -5, 0.2))
card = bpy.context.object
card.scale = (60, 50, 1)
card.data.materials.append(material("card", color=(1.0, 1.0, 1.0), rough=1.0)[0])


def show(objs, on):
    for o in objs:
        o.hide_render = not on


everything = [desk, mat_body, mat_top, leaves, card] + lamp_parts + pens



# ---------- night (30 Nov): NIGHT=1 renders the same desk with the lamp on and no sun ----------
import os
NIGHT = os.environ.get("NIGHT") == "1"
# The lamp's shade hangs above the desk's top right, just out of view (scene px; the same
# spot the drawn night glow was centred on), 42 cm up, pointing down toward the desk.
# Since 3 Dec: the bulb inside the posed lamp's shade, along the shade's axis
LAMP_HEAD = LAMP_HEAD_POSED
LAMP_AIM = LAMP_AIM_POSED
import minimal_lamp as _ml0  # noqa: E402
SPILL_AIM = _ml0.SPILL_AIM_DESK if not PHONE else _ml0.SPILL_AIM_PHONE


def night_rig(to_local=lambda x, y: (x, y)):
    """Turn the sun off and the lamp on. to_local maps scene px to this render's drawing px."""
    sun.hide_render = True
    # 3 Dec (Ananya: the desk round the lamp went "absurdly dark"): a faint warm fill, as the
    # lamp's light bounces off the walls and ceiling, so the darkest wood sits a few tones
    # lighter; the lamp's pool stays the brightest part
    bgnode.inputs[0].default_value = (0.5, 0.43, 0.38, 1)
    bgnode.inputs[1].default_value = float(os.environ.get("FILL", "0.10"))  # 0.10 (16 Dec, change 28: one night light everywhere, the desk's own; 0.03 was the darker night of 4 Dec)
    import minimal_lamp as _ml
    hx, hy = to_local(LAMP_HEAD[0], LAMP_HEAD[1])
    ax, ay = to_local(LAMP_AIM[0], LAMP_AIM[1])
    sx, sy = to_local(SPILL_AIM[0], SPILL_AIM[1])
    return _ml.night_lights(scene.collection, Vector((hx / 100, -hy / 100, LAMP_HEAD[2])),
                            Vector((ax / 100, -ay / 100, 0)), Vector((sx / 100, -sy / 100, SPILL_AIM[2])))


if NIGHT:
    night_rig()


def render(name):
    name = name[:-4] + TAG + name[-4:] if name.endswith(("-lit", "-win")) else name + TAG  # lamp-phone-lit
    if NIGHT:
        name += "-night"
    scene.render.filepath = str(OUT / f"{name}.png")
    bpy.ops.render.render(write_still=True)
    print("rendered", name)


# EXPORT=1 (3 Dec, the one room): save the desk, mat and lamp for scripts/render-room.py
if os.environ.get("EXPORT") == "1":
    _out = SRC / "room" / f"desk{TAG}{'-night' if NIGHT else ''}.blend"
    _out.parent.mkdir(exist_ok=True)
    for o in [desk, mat_body, mat_top] + lamp_parts:
        o.hide_render = False
    bpy.data.libraries.write(str(_out), {desk, mat_body, mat_top, *lamp_parts}, fake_user=True)
    print("EXPORTED desk to", _out, "LAMPHEAD", LAMP_HEAD, "LAMPAIM", LAMP_AIM)
    raise SystemExit(0)

# 1. bg: wood, mat, highlighters (by day lit through the window)
show(everything, False)
show([desk, mat_body, mat_top] + pens + window_parts, True)
scene.render.film_transparent = False
if os.environ.get("SKIP_BG") != "1":  # SKIP_BG=1 renders the lamp only
    render("bg")

# 2. lamp. By day two passes: lit through the window with no desk under it, then its own
#    shadow on the desk without the window's patterns; render-finish.mjs lays one on the other
if not NIGHT:
    show(everything, False)
    show(lamp_parts + window_parts + [desk, mat_body, mat_top], True)
    for o in (desk, mat_body, mat_top):  # there, unseen (4 Dec): no room light from below
        o.visible_camera = False
    scene.render.film_transparent = True
    render("lamp-lit")
    for o in (desk, mat_body, mat_top):
        o.visible_camera = True
show(everything, False)
# 4 Dec: the shadow pass keeps the window in place (the lamp stands in its shade), and by
# day a second pass, lamp hidden, holds the window's shadow alone for render-finish.mjs to
# divide out (see ownShadow there)
show([desk, mat_body, mat_top] + lamp_parts + ([] if NIGHT else window_parts), True)
desk.is_shadow_catcher = True
mat_body.is_shadow_catcher = True
mat_top.is_shadow_catcher = True
scene.render.film_transparent = True
render("lamp")
if not NIGHT:
    show(lamp_parts, False)
    render("lamp-win")
desk.is_shadow_catcher = mat_body.is_shadow_catcher = mat_top.is_shadow_catcher = False

# 3. the old painted-on leaf light is no longer used: the window lights the scene itself
raise SystemExit(0)
show(everything, False)
show([card, leaves], True)
scene.render.film_transparent = False
bgnode.inputs[1].default_value = 0.0
scene.view_settings.view_transform = "Standard"
scene.view_settings.exposure = 0.0
render("light")
