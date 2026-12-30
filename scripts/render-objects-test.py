"""Rendered-images test, part 2 (29 Nov): the folders, iPod, earphones and ID badge.

Same sun, sky and camera as scripts/render-desk-test.py. Each object is rendered on its
own, straight down, with its soft shadow on a see-through background, in the object's own
drawing coordinates (scene px), so the site can lay each image exactly where the drawing
was and keep every movement (peek, open, sweep). The site turns some objects (the stack
-3deg, the iPod 10deg...); each is rendered with the sun turned the other way by the same
amount, so once the site turns it, its shadow falls bottom left like everything else.

Outlines come from data/assets-source/render/geometry.json (exported from the page).
Run: /Applications/Blender.app/Contents/MacOS/Blender -b -P scripts/render-objects-test.py
"""
import json
import math
import os
from pathlib import Path

import bpy
from mathutils import Euler, Vector

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "data" / "assets-source" / "render"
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
import json as _json  # noqa: E402
LAYOUT = _json.loads((Path(__file__).resolve().parent.parent / "lib" / "layout.json").read_text())  # the one layout file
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
# as dark as the mat and the wood, for the light it sends back up in the lit pass (4 Dec)
_gm = bpy.data.materials.new("ground")
_gm.use_nodes = True
_gm.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.1, 0.11, 0.08, 1)
_gm.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.8
ground.data.materials.append(_gm)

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
# The bulb inside the wooden lamp's shade and where its axis meets the desk (3 Dec), as
# scripts/lamp_model.py prints them when render-desk-test.py poses the lamp
LAMP_HEAD = (986.5 + 233, 145.2, 5.77)  # the minimal lamp's light, moved with the layout editor (3 Dec), then 12 cm right (item 19)
LAMP_AIM = (465.3 + 233, 393.8, 0)
import minimal_lamp as _ml0  # noqa: E402
SPILL_AIM = _ml0.SPILL_AIM_DESK


def night_rig(to_local=lambda x, y: (x, y), lamp_shift=(0, 0)):
    """Turn the sun off and the lamp on. to_local maps scene px to this render's drawing px.
    lamp_shift: where the lamp has slid to (scene px), for the open folder (4 Dec)."""
    sun.hide_render = True
    # 3 Dec (Ananya: the desk round the lamp went "absurdly dark"): a faint warm fill, as the
    # lamp's light bounces off the walls and ceiling, so the darkest wood sits a few tones
    # lighter; the lamp's pool stays the brightest part
    bgnode.inputs[0].default_value = (0.5, 0.43, 0.38, 1)
    bgnode.inputs[1].default_value = float(os.environ.get("FILL", "0.10"))  # 0.10 (16 Dec, change 28: one night light everywhere, the desk's own; 0.03 was the darker night of 4 Dec)
    import minimal_lamp as _ml
    hx, hy = to_local(LAMP_HEAD[0] + lamp_shift[0], LAMP_HEAD[1] + lamp_shift[1])
    ax, ay = to_local(LAMP_AIM[0] + lamp_shift[0], LAMP_AIM[1] + lamp_shift[1])
    sx, sy = to_local(SPILL_AIM[0], SPILL_AIM[1])
    return _ml.night_lights(scene.collection, Vector((hx / 100, -hy / 100, LAMP_HEAD[2])),
                            Vector((ax / 100, -ay / 100, 0)), Vector((sx / 100, -sy / 100, SPILL_AIM[2])))


# Where each object's drawing sits on the desk (layout box x, y, w, h and turn), so the lamp
# can be placed in the drawing's own coordinates at night. Folder drawings start at the
# stack's top left.
PLACE = {
    "folder": (258, 296, 592, 456, -3),  # Ananya's layout editor, 3 Dec
    "ipod": (-51.4, 528.1, 94.9, 143.8, -23),  # layout editor, 3 Dec  # the MP3 player at true size (3 Dec), middle at EAR_AT
    "earphones": (-100, 100, 700, 800, 0),  # the model's own layout, as it comes, running off the edges
    "badge": (-21, -9, 143, 220, 6),  # layout editor, 3 Dec  # moved 3 Dec with the camera pull-back
    "specs": (1063.2, 285, 245.7, 101.9, -14),  # layout editor, 3 Dec (91%: the site scales the render)
    # the open folder spread (book px x 1.15, the camera's pull-back) where it lies open at
    # 1440 x 900: centred on the desk, a little below the middle
    "spread": (37.4, 48, 1260.4, 782, 0),
}
# 9 Dec: the places come from the one layout file, so a move in the layout editor re-renders
# right (the numbers above were the 3 Dec ones)
def _pl(k):
    p = LAYOUT["desk"][k]
    return (p["x"], p["y"], p["w"], p["h"], p["rotation"])
PLACE.update(folder=_pl("folders"), ipod=_pl("ipod"), badge=_pl("idcard"), specs=_pl("specs"), sketchbook=_pl("sketchbook"))
if PHONE:
    # DESK_MOBILE.folders (-45.5, 336.5, 439 x 338, turned 90) in desk px
    PLACE["folder"] = (-45.5 * PK, 336.5 * PK, 439 * PK, 338 * PK, 90)
    LAMP_HEAD = (280.7 * PK, 137.8 * PK, 4.56)  # the phone's minimal lamp, at its shade's opening (3 Dec)
    LAMP_AIM = (55.1 * PK, 390.2 * PK, 0)
    SPILL_AIM = _ml0.SPILL_AIM_PHONE


def local_of(place):
    bx, by, bw, bh, r = place
    cx, cy = bx + bw / 2, by + bh / 2
    a = math.radians(-r)  # undo the site's turn

    def f(x, y):
        dx, dy = x - cx, y - cy
        return (bw / 2 + dx * math.cos(a) - dy * math.sin(a), bh / 2 + dx * math.sin(a) + dy * math.cos(a))

    return f


night_spot = None


def place_key(name):
    if name.endswith("-away"):  # a moved-aside picture (4 Dec): its own place, where it lands
        return place_key(name[:-5]) + "-away"
    for k in ("folder", "badge", "spread"):
        if name.startswith(k):
            return k
    return name


def render(name, objs, region, ground_z, turn, scale):
    """region: x0, y0, x1, y1 in drawing px. turn: the site's rotation of this object (deg)."""
    global night_spot
    if name.startswith("page-"):
        # the phone's open folder page: even sun, no window patterns, no desk
        if NIGHT or (ONLY and name not in ONLY):
            return
        x0, y0, x1, y1 = region
        for o in scene.objects:  # nothing else in the room may shade it
            if o.type != "LIGHT" and o is not cam:
                o.hide_render = o not in objs
        sun.hide_render = False
        render_window.day_light(sun, bgnode, turn)
        cam.location = P((x0 + x1) / 2, (y0 + y1) / 2, 40)
        cam_data.ortho_scale = max(x1 - x0, y1 - y0) / 100
        scene.render.resolution_x = round((x1 - x0) * scale)
        scene.render.resolution_y = round((y1 - y0) * scale)
        scene.render.filepath = str(OUT / f"{name}{SUFFIX}.png")
        bpy.ops.render.render(write_still=True)
        print("rendered", name, scene.render.resolution_x, scene.render.resolution_y)
        return
    if NIGHT:
        key = place_key(name)
        for o in night_spot or []:
            bpy.data.objects.remove(o)
        # an open folder (4 Dec, Ananya: yes): the lamp has slid into the corner, so the pages
        # are lit from there
        _ls = LAYOUT["openFolder"]["sweeps"]["lamp"]["to"]
        night_spot = night_rig(local_of(PLACE[key]), (_ls["x"], _ls["y"]) if key == "spread" and not PHONE else (0, 0))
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
    key = place_key(name)
    render_window.place_for(window_root, PLACE[key])
    render_window.day_light(sun, bgnode, turn)
    # 1. lit: the object itself, catching the window light and leaves; no desk under it
    for o in window_parts:
        o.hide_render = False
    # the desk stays under it, unseen (4 Dec): without it the room light came up from below
    # and the lamp, ID card and player looked lighter than in the room's film
    ground.hide_render = False
    ground.visible_camera = False
    ground.is_shadow_catcher = False
    scene.render.filepath = str(OUT / f"{name}{SUFFIX}-lit.png")
    bpy.ops.render.render(write_still=True)
    ground.visible_camera = True
    ground.is_shadow_catcher = True
    # 2. shadow: the object and its shadow on the desk, with the window in place, so an
    #    object lying in the window's shade only darkens the soft room light (4 Dec: the
    #    match check found the player, earphones and ID card casting full-sun shadows in
    #    the shade). 3. the window's own shadow, object hidden: render-finish.mjs divides it
    #    out, so the desk picture's window patterns are not doubled
    ground.hide_render = False
    scene.render.filepath = str(OUT / f"{name}{SUFFIX}.png")
    bpy.ops.render.render(write_still=True)
    for o in objs:
        o.hide_render = True
    scene.render.filepath = str(OUT / f"{name}{SUFFIX}-win.png")
    bpy.ops.render.render(write_still=True)
    for o in objs:
        o.hide_render = False
    for o in window_parts:
        o.hide_render = True
    print("rendered", name, scene.render.resolution_x, scene.render.resolution_y)


fibre = ROOT / "public" / "textures" / "paper-fibre.webp"
ORDER = {"Projects": 0, "Resume": 1, "Half baked": 2}
STACK_TURN = 90 if PHONE else -3

# ---------- the folders: back panel with tab, and front flap, each its own image ----------
FOLDER_STEP = float(os.environ.get("FOLDER_STEP", "0.12"))  # Blender units a folder (1 = 5.15 cm)
FOLDER_REGION = (-40, -182, 632, 496)  # top raised from -138 on 1 Dec: the lower folders stand higher (STEP 64)
jobs = []
FOLDER_BASE = {}
for f in GEO["folders"]:
    i = ORDER[f["name"]]
    nudge = float(f["transform"].split("rotate(")[1].split()[0])
    base = srgb(FOLDER_HEX[i]) if i in FOLDER_HEX else srgb(token_hex(FOLDER_TOKENS[i]))  # the live colour token
    gain = GAINS.get(str(i), [1.0, 1.0, 1.0])
    base = tuple(min(0.95, c * g) for c, g in zip(base, gain))  # calibrated to show its true colour
    paper = material(f"paper-{i}", base, rough=0.82, texture=fibre)
    FOLDER_BASE[i] = base
    # the last folder lies lowest; each folder sits on the next. 16 Dec (Ananya): each folder
    # 0.06 (3 mm) read as paper printed on the mat from straight above, its shadow a thin rim
    # that shrank as the film landed on the desk; a folder with its pages is thicker
    height = (len(ORDER) - 1 - i) * FOLDER_STEP
    # solid down to the folder under it (16 Dec): with thicker folders a thin back left a
    # hollow gap that let light through and showed as floating sheets from the side
    back = slab(f"back-{i}", f["back"], height + 0.008, height + 0.008, paper, bevel=0.002)
    cover = slab(f"cover-{i}", f["cover"], height + 0.034, 0.008, paper, bevel=0.002)
    ALL += [back, cover]
    jobs.append((f"folder-{i}-back", [back], FOLDER_REGION, height - 0.02, STACK_TURN + nudge, 2))
    jobs.append((f"folder-{i}-cover", [cover], FOLDER_REGION, height + 0.008, STACK_TURN + nudge, 2))

# ---------- the music player and earphones (3 Dec, Ananya: "the colors are also quirky and
# fun"): "MP3 Player" by Guy in a Poncho (Sketchfab, CC BY), an orange clip player with a
# white click wheel, and white earphones with orange tips. data/assets-source/models/mp3-player.glb.
# True size since 3 Dec (Ananya: "use realistic proportions for everything"): 19.4 px a cm,
# so the player is 4.9 x 7.4 cm (95 x 144 px). The earphones lie just as the model has them,
# mirrored so the buds come up by the ID card and the long loops run off the left edge.
import bmesh  # noqa: E402

GLB = ROOT / "data" / "assets-source" / "models" / "mp3-player.glb"
PXCM = 19.4  # drawing px a cm
UPM = PXCM  # Blender units a metre (100 px a unit, 100 cm a metre)
_before = set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=str(GLB))
_new = [o for o in bpy.data.objects if o not in _before]
bpy.context.view_layer.update()
_src = {o.name.split("_")[0]: o for o in _new if o.type == "MESH"}  # MP3, Glass, earphones jack
for o in _new:
    o.hide_render = True
GROUND = 0.0127  # the model's desk, in metres


def place_mesh(name, src, verts_keep, anchor, target_px, turn_deg):
    """A copy of src's mesh (only the vertices in verts_keep, or all), turned by turn_deg
    about anchor (model metres) and set down with anchor at target_px (drawing px)."""
    me = src.data.copy()
    bm = bmesh.new()
    bm.from_mesh(me)
    bm.verts.ensure_lookup_table()
    if verts_keep is not None:
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.index not in verts_keep], context="VERTS")
    mw = src.matrix_world
    c, s_ = math.cos(math.radians(turn_deg)), math.sin(math.radians(turn_deg))
    t = P(target_px[0], target_px[1], 0)
    for v in bm.verts:
        w = mw @ v.co
        dx, dy = w.x - anchor[0], w.y - anchor[1]
        v.co = Vector((t.x + (dx * c - dy * s_) * UPM, t.y + (dx * s_ + dy * c) * UPM, (w.z - GROUND) * UPM))
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    for poly in ob.data.polygons:
        poly.use_smooth = True
    return ob


# the earphone mesh in its separate pieces (cable segments, buds, remote, plug)
_ear = _src["earphones jack"]
_bm = bmesh.new()
_bm.from_mesh(_ear.data)
_bm.verts.ensure_lookup_table()
_seen = set()
_pieces = []
for v in _bm.verts:
    if v.index in _seen:
        continue
    stack, comp = [v], []
    _seen.add(v.index)
    while stack:
        a_ = stack.pop()
        comp.append(a_.index)
        for e in a_.link_edges:
            o_ = e.other_vert(a_)
            if o_.index not in _seen:
                _seen.add(o_.index)
                stack.append(o_)
    pts = [_ear.matrix_world @ _bm.verts[i].co for i in comp]
    lo = Vector([min(p_[k] for p_ in pts) for k in range(3)])
    hi = Vector([max(p_[k] for p_ in pts) for k in range(3)])
    _pieces.append((set(comp), (lo + hi) / 2, hi - lo))
_bm.free()


def pieces_near(cx, cy, r, max_len=0.035):
    keep = set()
    for comp, mid, size in _pieces:
        if math.hypot(mid.x - cx, mid.y - cy) < r and max(size.x, size.y) < max_len:
            keep |= comp
    return keep


PLUG = pieces_near(0.0295, 0.0167, 0.032, max_len=0.04)
PLUG = {i for i in PLUG if True}
BUD_A = pieces_near(-0.124, 0.152, 0.028)
BUD_B = pieces_near(-0.005, 0.139, 0.028)
REMOTE = pieces_near(-0.061, -0.190, 0.036, max_len=0.06)

# ----- the player, screen up: turned half a turn about its middle -----
PLAYER_ANCHOR = (0.00045, -0.0029)  # the middle of the player, model metres
PLAYER_W, PLAYER_H = 0.0489 * 100 * PXCM, 0.0741 * 100 * PXCM  # 95 x 144 px
PLAYER_C = (PLAYER_W / 2, PLAYER_H / 2)  # the box's middle, drawing px
player = [place_mesh("player", _src["MP3"], None, PLAYER_ANCHOR, PLAYER_C, 180)]
# the screen, switched off: a dark LCD under clear glass (the model's screen picture, with a
# band's song name on it, is covered; the site lights its own screen over this)
lcd_off = place_mesh("player-lcd", _src["Glass"], None, PLAYER_ANCHOR, PLAYER_C, 180)
lcd_off.location.z -= 0.004
lcd_off.data.materials.clear()
lcd_off.data.materials.append(material("lcd-off", srgb("#20262a"), rough=0.35))
glass_top = place_mesh("player-glass", _src["Glass"], None, PLAYER_ANCHOR, PLAYER_C, 180)
g2 = bpy.data.materials.new("player-glass")
g2.use_nodes = True
g2n = g2.node_tree
g2n.nodes.remove(g2n.nodes["Principled BSDF"])
_gc = g2n.nodes.new("ShaderNodeBsdfTransparent")
_gs = g2n.nodes.new("ShaderNodeBsdfGlossy")
_gs.inputs["Roughness"].default_value = 0.03
_gf = g2n.nodes.new("ShaderNodeLayerWeight")
_gf.inputs["Blend"].default_value = 0.12
_gm = g2n.nodes.new("ShaderNodeMixShader")
g2n.links.new(_gf.outputs["Fresnel"], _gm.inputs["Fac"])
g2n.links.new(_gc.outputs["BSDF"], _gm.inputs[1])
g2n.links.new(_gs.outputs["BSDF"], _gm.inputs[2])
g2n.links.new(_gm.outputs["Shader"], g2n.nodes["Material Output"].inputs["Surface"])
glass_top.data.materials.clear()
glass_top.data.materials.append(g2)
player += [lcd_off, glass_top]
ALL += player
PLAYER_REGION = (-90, -110, PLAYER_W + 40, PLAYER_H + 70)  # room for its whole shadow; top from -30 on 4 Dec (the sun now throws it up the desk). Site: PLAYER_IMG
jobs.append(("ipod", player, PLAYER_REGION, 0, PLACE["ipod"][4], 4))

# ----- the earphones (3 Dec, Ananya: "bring the original model here, the entire of it"): the
# model's whole cable, buds, remote and plug exactly as it lies, not mirrored, turned
# EAR_TURN degrees (counter-clockwise on screen) about the model's player middle, which is
# set at EAR_AT. Only the two buds are made smaller: the model's are about 3 cm long, real
# ones 2 to 2.5 cm (Ananya: shrink them to real), so each is scaled 0.75 about the point
# where its cable joins. The player above is the same model's player, turned the same way.
# Its place can be moved with the layout editor. ----
# Layout editor (3 Dec): the player at -51.4, 528.1 turned 23 deg counter-clockwise, the
# earphones with it at 71%. The cable, buds and remote shrink about the plug's end, so the
# plug stays real size in the player's jack.
EAR_AT = (-51.4 + 94.9 / 2, 528.1 + 143.8 / 2)  # scene px: the player's middle
EAR_TURN = 180 + 23  # the player's screen up, turned as on the site
BUD_SCALE = 0.75
EAR_SCALE = 0.71
EAR_BOX = (0, 0)  # set below from the earphones' own extent
_ct, _st = math.cos(math.radians(EAR_TURN)), math.sin(math.radians(EAR_TURN))
_BUD_STEMS = ((BUD_A, Vector((-0.1138, 0.1332, GROUND))), (BUD_B, Vector((-0.0240, 0.1260, GROUND))))


def ear_xf(w):
    """A model point (metres) to this drawing's Blender units, in the earphones' box."""
    dx, dy = w.x - PLAYER_ANCHOR[0], w.y - PLAYER_ANCHOR[1]
    rx, ry = dx * _ct - dy * _st, dx * _st + dy * _ct
    t = P(EAR_AT[0] - EAR_BOX[0], EAR_AT[1] - EAR_BOX[1], 0)
    return Vector((t.x + rx * UPM, t.y + ry * UPM, (w.z - GROUND) * UPM))


_plug_pts = [_ear.matrix_world @ _ear.data.vertices[i].co for i in PLUG]
_J = max(_plug_pts, key=lambda q: math.hypot(q.x - PLAYER_ANCHOR[0], q.y - PLAYER_ANCHOR[1]))
_J = Vector((_J.x, _J.y, GROUND))  # where the cable leaves the plug


def ear_model(i, w):
    for keep, stem in _BUD_STEMS:
        if i in keep:
            w = stem + (w - stem) * BUD_SCALE
    if i not in PLUG:
        w = _J + (w - _J) * EAR_SCALE
    return w


# the box: the earphones' whole extent in scene px. 4 Dec (Ananya: "the earphones are also
# cropped weirdly"): it used to be cut at scene x -200, which shows as a straight cut through
# the cable's long loop in a wide window; now it is cut only where the desk picture itself
# ends (scene x -400 to 1680, y -300 to 1100), so the whole model lies on the desk
_xs, _ys = [], []
for v in _ear.data.vertices:
    q = ear_xf(ear_model(v.index, _ear.matrix_world @ v.co))
    _xs.append(q.x * 100)
    _ys.append(-q.y * 100)
EAR_BOX = (round(max(min(_xs) - 40, -400)), round(max(min(_ys) - 40, -300)))
_EW, _EH = round(max(_xs) + 40) - EAR_BOX[0], round(min(max(_ys) + 40, 1100)) - EAR_BOX[1]
PLACE["earphones"] = (EAR_BOX[0], EAR_BOX[1], _EW, _EH, 0)
print("EARBOX", PLACE["earphones"])
_me = _ear.data.copy()
_bm = bmesh.new()
_bm.from_mesh(_me)
for v in _bm.verts:
    v.co = ear_xf(ear_model(v.index, _ear.matrix_world @ v.co))
_bm.to_mesh(_me)
_bm.free()
earphones = bpy.data.objects.new("earphones", _me)
scene.collection.objects.link(earphones)
for poly in earphones.data.polygons:
    poly.use_smooth = True
ear = [earphones]
ALL += ear
jobs.append(("earphones", ear, (0, 0, PLACE["earphones"][2], PLACE["earphones"][3]), 0, 0, 2))
print("PLAYER middle", EAR_AT, "size", round(PLAYER_W, 1), round(PLAYER_H, 1), "turn", -(EAR_TURN - 180))

import bmesh  # noqa: E402


def corner_poly(corners, n=10):
    """A closed outline through four corners [(x, y, r)], each rounded by radius r (a curve
    from r before the corner to r after it). Same point count for any corners."""
    pts = []
    m = len(corners)
    for k in range(m):
        (px, py, _), (cx, cy, r), (nx, ny, _) = corners[k - 1], corners[k], corners[(k + 1) % m]
        def toward(ax, ay, bx, by, d):
            L = math.hypot(bx - ax, by - ay)
            return ax + (bx - ax) * d / L, ay + (by - ay) * d / L
        a0 = toward(cx, cy, px, py, r)
        a1 = toward(cx, cy, nx, ny, r)
        for j in range(n + 1):
            t = j / n
            pts.append(((1 - t) ** 2 * a0[0] + 2 * (1 - t) * t * cx + t * t * a1[0],
                        (1 - t) ** 2 * a0[1] + 2 * (1 - t) * t * cy + t * t * a1[1]))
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
        bv.segments = 4
        bv.limit_method = "ANGLE"
    obj.data.materials.append(mat)
    for poly in obj.data.polygons:
        poly.use_smooth = True
    return obj


def ribbon(name, line, w0, w1, z, thick, mat, bevel=0.0):
    """A flat strip along a polyline of (x, y), its width easing from w0 to w1."""
    L, R = [], []
    n = len(line)
    for k, (x, y) in enumerate(line):
        ax, ay = line[max(k - 1, 0)]
        bx, by = line[min(k + 1, n - 1)]
        dx, dy = bx - ax, by - ay
        d = math.hypot(dx, dy) or 1
        nx, ny = -dy / d, dx / d
        w = (w0 + (w1 - w0) * k / (n - 1)) / 2
        L.append((x + nx * w, y + ny * w))
        R.append((x - nx * w, y - ny * w))
    bm = bmesh.new()
    vl = [bm.verts.new(P(x, y, z)) for x, y in L]
    vr = [bm.verts.new(P(x, y, z)) for x, y in R]
    for k in range(n - 1):
        bm.faces.new((vl[k], vl[k + 1], vr[k + 1], vr[k]))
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
        bv.segments = 4
        bv.limit_method = "ANGLE"
    obj.data.materials.append(mat)
    for poly in obj.data.polygons:
        poly.use_smooth = True
    return obj


# ---------- ID badge (3 Dec, Ananya: the strap looked flat). Three images: the strap; the
# clear plastic sleeve's back, rim and slotted tab (under the live card); and over the card,
# the sleeve's glossy front with the metal crimp, swivel and lobster clasp.
# The strap: deep navy woven fabric (the card's own blue ink #234A8C, a step darker as
# fabric) with fine ribs and a light stitched seam along both edges, 1 mm thick. It lies in
# a loose loop up and to the right, twists over twice, and crosses back over itself near
# the clip, resting on top of itself where it does, so it never keeps one flat band.
import bmesh  # noqa: E402

NAVY = "#1c3566"
THREAD = "#cfc9bd"


def strap_material():
    m = bpy.data.materials.new("strap-navy")
    m.use_nodes = True
    nt = m.node_tree
    pb = nt.nodes["Principled BSDF"]
    pb.inputs["Roughness"].default_value = 0.78
    pb.inputs["Sheen Weight"].default_value = 0.2  # matte woven ribbon (3 Dec, second pass)
    pb.inputs["Sheen Roughness"].default_value = 0.4
    uv = nt.nodes.new("ShaderNodeUVMap")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(uv.outputs["UV"], sep.inputs["Vector"])
    U, V = sep.outputs["X"], sep.outputs["Y"]  # U: px along the strap, V: 0 to 1 across

    def math_node(op, a_, b_=None):
        n = nt.nodes.new("ShaderNodeMath")
        n.operation = op
        for k, v in enumerate((a_, b_)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[k].default_value = v
            else:
                nt.links.new(v, n.inputs[k])
        return n.outputs[0]

    # the weave: fine ribs across the strap, one every 1.6 px, and a faint grain along it
    ribs = math_node("SINE", math_node("MULTIPLY", U, 2 * math.pi / 1.6))
    grain = math_node("SINE", math_node("MULTIPLY", V, 2 * math.pi * 7))
    # the stitched seams: a band near each edge, dashed every 5 px
    near_l = math_node("MULTIPLY", math_node("GREATER_THAN", V, 0.1), math_node("LESS_THAN", V, 0.17))
    near_r = math_node("MULTIPLY", math_node("GREATER_THAN", V, 0.83), math_node("LESS_THAN", V, 0.9))
    dash = math_node("LESS_THAN", math_node("FRACT", math_node("DIVIDE", U, 5.0)), 0.62)
    stitch = math_node("MULTIPLY", math_node("ADD", near_l, near_r), dash)
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.inputs["A"].default_value = (*srgb(NAVY), 1)
    mix.inputs["B"].default_value = (*srgb(THREAD), 1)
    faint = math_node("MULTIPLY", stitch, 0.07)  # the stitching barely shows, as on a real one
    nt.links.new(faint, mix.inputs["Factor"])
    nt.links.new(mix.outputs["Result"], pb.inputs["Base Color"])
    height = math_node("ADD", math_node("MULTIPLY", ribs, 0.5), math_node("MULTIPLY", grain, 0.15))
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.25
    bump.inputs["Distance"].default_value = 0.002
    nt.links.new(height, bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], pb.inputs["Normal"])
    return m


def cubic_chain(segs, n=40):
    out = []
    for p0, c1, c2, p1 in segs:
        for k in range(n):
            t = k / n
            out.append(tuple((1 - t) ** 3 * a_ + 3 * (1 - t) ** 2 * t * b_ + 3 * (1 - t) * t * t * c_ + t ** 3 * d_
                             for a_, b_, c_, d_ in zip(p0, c1, c2, p1)))
    out.append(segs[-1][3])
    return out


# 3 Dec, second pass (Ananya: "weird and unrealistic", with a photo of a lanyard lying on a
# table; "no need if the strap goes over the edges"): a thin flat ribbon in one big loose loop.
# One side leaves the clip and runs straight off the top edge; the other runs away to the
# right in a long relaxed S and sweeps up off the top edge too. The loop turns off screen.
# 9 Dec (Ananya: the strap was cut off at the top once the card turned): the whole lanyard
# lies on the desk, a loop running right from the clip and back under the card. Drawn on
# the desk (scene px) and turned into the card's own coordinates for its layout turn.
STRAP_PATH = [  # 9 Dec, second pass (Ananya): both strands run off the top of the screen
    (40.7, -145.5),
    (40.9, -144.3),
    (41.2, -142.9),
    (41.5, -141.3),
    (41.8, -139.6),
    (42.1, -137.6),
    (42.5, -135.6),
    (42.9, -133.4),
    (43.3, -131.2),
    (43.8, -128.8),
    (44.2, -126.4),
    (44.7, -123.9),
    (45.2, -121.4),
    (45.7, -118.9),
    (46.2, -116.4),
    (46.7, -113.9),
    (47.2, -111.5),
    (47.7, -109.1),
    (48.2, -106.8),
    (48.7, -104.6),
    (49.2, -102.5),
    (49.7, -100.4),
    (50.3, -98.3),
    (50.8, -96.3),
    (51.4, -94.2),
    (52.0, -92.1),
    (52.6, -90.0),
    (53.1, -87.9),
    (53.8, -85.9),
    (54.4, -83.8),
    (55.0, -81.8),
    (55.6, -79.8),
    (56.2, -77.9),
    (56.8, -75.9),
    (57.4, -74.1),
    (58.0, -72.2),
    (58.6, -70.4),
    (59.2, -68.7),
    (59.8, -67.0),
    (60.3, -65.4),
    (60.8, -63.9),
    (61.3, -62.4),
    (61.8, -61.0),
    (62.2, -59.6),
    (62.6, -58.3),
    (62.9, -57.0),
    (63.3, -55.8),
    (63.6, -54.6),
    (63.9, -53.5),
    (64.3, -52.4),
    (64.6, -51.4),
    (65.0, -50.3),
    (65.4, -49.4),
    (65.8, -48.4),
    (66.2, -47.5),
    (66.7, -46.5),
    (67.3, -45.6),
    (67.9, -44.8),
    (68.6, -43.9),
    (69.4, -43.0),
    (70.2, -42.2),
    (71.1, -41.4),
    (72.0, -40.6),
    (72.9, -39.8),
    (73.9, -39.1),
    (74.9, -38.4),
    (75.9, -37.8),
    (76.9, -37.2),
    (78.0, -36.6),
    (79.2, -36.0),
    (80.4, -35.4),
    (81.6, -34.9),
    (82.9, -34.3),
    (84.3, -33.8),
    (85.8, -33.3),
    (87.3, -32.7),
    (88.9, -32.2),
    (90.6, -31.7),
    (92.3, -31.1),
    (94.2, -30.6),
    (96.1, -30.0),
    (98.2, -29.5),
    (100.3, -28.9),
    (102.6, -28.3),
    (105.0, -27.8),
    (107.4, -27.2),
    (109.9, -26.6),
    (112.5, -26.1),
    (115.2, -25.5),
    (117.9, -24.9),
    (120.7, -24.4),
    (123.5, -23.8),
    (126.4, -23.3),
    (129.3, -22.8),
    (132.2, -22.3),
    (135.2, -21.8),
    (138.2, -21.3),
    (141.2, -20.9),
    (144.2, -20.4),
    (147.2, -20.0),
    (150.2, -19.6),
    (153.2, -19.2),
    (156.3, -18.9),
    (159.4, -18.5),
    (162.5, -18.1),
    (165.7, -17.7),
    (168.9, -17.4),
    (172.2, -17.0),
    (175.4, -16.7),
    (178.7, -16.3),
    (182.1, -16.0),
    (185.4, -15.8),
    (188.8, -15.5),
    (192.1, -15.3),
    (195.5, -15.1),
    (198.9, -14.9),
    (202.3, -14.8),
    (205.7, -14.7),
    (209.0, -14.7),
    (212.4, -14.7),
    (215.8, -14.7),
    (219.1, -14.8),
    (222.5, -15.0),
    (225.9, -15.1),
    (229.3, -15.3),
    (232.7, -15.5),
    (236.2, -15.7),
    (239.6, -16.0),
    (243.1, -16.3),
    (246.5, -16.7),
    (250.0, -17.0),
    (253.4, -17.5),
    (256.9, -17.9),
    (260.3, -18.4),
    (263.8, -18.9),
    (267.2, -19.4),
    (270.7, -20.0),
    (274.1, -20.6),
    (277.5, -21.2),
    (280.9, -21.8),
    (284.3, -22.5),
    (287.6, -23.3),
    (291.0, -24.0),
    (294.5, -24.8),
    (297.9, -25.6),
    (301.3, -26.5),
    (304.7, -27.4),
    (308.1, -28.3),
    (311.6, -29.2),
    (315.0, -30.2),
    (318.3, -31.2),
    (321.7, -32.3),
    (325.1, -33.3),
    (328.4, -34.4),
    (331.7, -35.6),
    (334.9, -36.8),
    (338.2, -38.0),
    (341.3, -39.2),
    (344.5, -40.5),
    (347.6, -41.8),
    (350.6, -43.1),
    (353.6, -44.6),
    (356.7, -46.1),
    (359.9, -47.8),
    (363.1, -49.6),
    (366.2, -51.4),
    (369.4, -53.4),
    (372.6, -55.3),
    (375.7, -57.3),
    (378.7, -59.3),
    (381.7, -61.3),
    (384.6, -63.3),
    (387.5, -65.2),
    (390.2, -67.0),
    (392.7, -68.8),
    (395.2, -70.5),
    (397.4, -72.1),
    (399.5, -73.5),
    (401.4, -74.8),
    (403.1, -75.9),
    (404.6, -76.9),
]
STRAP_W = 17  # px across: about 7 mm at the 1.25x size, a thin ribbon
STRAP_T = 0.007  # paper thin
TWISTS = [(0.62, 0.1)]  # one soft half-turn, the lighter back showing for a moment


# 15 Dec (Ananya: in the look-up film the lanyard's two cut ends came into view once the
# camera rose past the top of the desk view; on the desk it runs off the top edge, but in the
# film the whole lanyard must show). The two strands now join beyond the desk view's top
# edge, in one relaxed curve lying on the desk well short of the wall (WALL_Y -283), so the
# strap is one whole loop. The visible part on the desk is unchanged, and the twist keeps
# its place along the strap.
def _strap_len(pts):
    return sum(math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]) for k in range(1, len(pts)))


def _close_strap(pts):
    ctrl = [pts[-2], pts[-1], (428.0, -98.0), (432.0, -140.0), (404.0, -182.0), (342.0, -212.0),
            (258.0, -226.0), (170.0, -224.0), (96.0, -212.0), (50.0, -188.0), pts[0], pts[1]]
    out = []
    for i in range(1, len(ctrl) - 2):
        p0, p1, p2, p3 = ctrl[i - 1], ctrl[i], ctrl[i + 1], ctrl[i + 2]
        steps = max(2, int(math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 2.5))
        for k in range(1, steps + 1):
            t = k / steps
            if i == len(ctrl) - 3 and k == steps:
                break  # stop just short of the first point: the ends meet there
            t2, t3 = t * t, t * t * t
            out.append(tuple(0.5 * ((2 * p1[c]) + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2
                                    + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3) for c in (0, 1)))
    return pts + out


_L0 = _strap_len(STRAP_PATH)
STRAP_PATH = _close_strap(STRAP_PATH)
_k = _L0 / _strap_len(STRAP_PATH)
TWISTS = [(at * _k, span * _k) for at, span in TWISTS]


def strap_mesh():
    pts = STRAP_PATH
    n = len(pts)
    L = [0.0]
    for k in range(1, n):
        L.append(L[-1] + math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]))
    total = L[-1]
    # turning over: the strap's tilt about its own length goes 0 -> 180 degrees in each twist
    tilt = []
    for k in range(n):
        f = L[k] / total
        a_ = 0.0
        for at, span in TWISTS:
            if f > at + span / 2:
                a_ += math.pi
            elif f > at - span / 2:
                a_ += math.pi * (0.5 - 0.5 * math.cos(math.pi * (f - at + span / 2) / span))
        tilt.append(a_)
    # lying on itself: a point lifts by one strap thickness wherever an earlier stretch of
    # the strap lies under it (and a little extra where it is on edge)
    lift = []
    for k in range(n):
        under = 0
        for j in range(0, k - 25):
            if math.hypot(pts[k][0] - pts[j][0], pts[k][1] - pts[j][1]) < STRAP_W * 0.9:
                under = 1
                break
        lift.append(under * (STRAP_T * 1.1))
    for _ in range(6):  # ease it up and down rather than stepping
        lift = [lift[0]] + [(lift[k - 1] + 2 * lift[k] + lift[k + 1]) / 4 for k in range(1, n - 1)] + [lift[-1]]
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.new("UVMap")
    rows = []
    for k in range(n):
        x0, y0 = pts[max(k - 1, 0)]
        x1, y1 = pts[min(k + 1, n - 1)]
        tx, ty = x1 - x0, -(y1 - y0)
        tl = math.hypot(tx, ty) or 1
        tx, ty = tx / tl, ty / tl
        nx, ny = -ty, tx
        c, s_ = math.cos(tilt[k]), math.sin(tilt[k])
        hw = STRAP_W / 200
        # a ribbon lying down turns over flat: it narrows and rises only a little
        wv = Vector((nx * c * hw, ny * c * hw, abs(s_) * hw * 0.3))
        base = P(pts[k][0], pts[k][1], STRAP_T + abs(s_) * hw * 0.3 + lift[k])
        rows.append((bm.verts.new(base + wv), bm.verts.new(base - wv)))
    for k in range(n - 1):
        f = bm.faces.new((rows[k][0], rows[k + 1][0], rows[k + 1][1], rows[k][1]))
        for loop, (u, v) in zip(f.loops, ((L[k], 0), (L[k + 1], 0), (L[k + 1], 1), (L[k], 1))):
            loop[uvl].uv = (u, v)
    me = bpy.data.meshes.new("strap")
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new("strap", me)
    scene.collection.objects.link(ob)
    sol = ob.modifiers.new("solid", "SOLIDIFY")
    sol.thickness = STRAP_T
    sol.offset = 0
    bv = ob.modifiers.new("bevel", "BEVEL")
    bv.width = 0.002
    bv.segments = 2
    bv.limit_method = "ANGLE"
    for poly in ob.data.polygons:
        poly.use_smooth = True
    ob.data.materials.append(strap_material())
    return ob


strap = strap_mesh()
ALL.append(strap)
jobs.append(("badge-strap", [strap], (0, -186, 445, 26), 0, PLACE["badge"][4], 2))

# ----- the sleeve: clear rigid plastic, 143 x 220, the card inside it 6 px in from each edge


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
    if frost:  # a little milky white, so the edge reads as plastic you can see
        white_ = nt.nodes.new("ShaderNodeBsdfDiffuse")
        white_.inputs["Color"].default_value = (0.92, 0.93, 0.94, 1)
        m2 = nt.nodes.new("ShaderNodeMixShader")
        m2.inputs["Fac"].default_value = frost
        nt.links.new(m1.outputs["Shader"], m2.inputs[1])
        nt.links.new(white_.outputs["BSDF"], m2.inputs[2])
        out = m2
    nt.links.new(out.outputs["Shader"], nt.nodes["Material Output"].inputs["Surface"])
    return m


sheet = clear_plastic("sleeve-sheet")
edge = clear_plastic("sleeve-edge", frost=0.22, gloss_blend=0.3)
metal = material("metal", srgb("#d9d5cd"), rough=0.22, metallic=1.0)
metal_dark = material("metal-dark", srgb("#9a948a"), rough=0.3, metallic=1.0)
SLEEVE_TOP = 0.034
back = [
    slab("sleeve-back", rounded_rect(0, 0, 143, 220, 7), 0.008, 0.007, sheet, bevel=0.002),
    ring("sleeve-rim", rounded_rect(0, 0, 143, 220, 7, 12), rounded_rect(3.5, 3.5, 136, 213, 4.5, 12), SLEEVE_TOP, SLEEVE_TOP - 0.002, edge, bevel=0.004),
    # the rigid tab above the card with its slot for the clasp
    ring("sleeve-tab", rounded_rect(47, -17, 49, 21, 6, 12), rounded_rect(57, -11.5, 29, 6, 3, 12), SLEEVE_TOP, 0.028, edge, bevel=0.004),
]
# the card itself is live on the site; a stand-in here only throws its faint shadow inside the
# sleeve, at its edges
card_stand_in = slab("card-shadow", rounded_rect(6, 6, 131, 208, 4), 0.022, 0.004, edge)
card_stand_in.visible_camera = False
back.append(card_stand_in)
ALL += back
jobs.append(("badge-case", back, (-20, -50, 170, 250), 0, PLACE["badge"][4], 3))

front = [slab("sleeve-front", rounded_rect(3.5, 3.5, 136, 213, 4.5), SLEEVE_TOP + 0.001, 0.004, sheet)]
front[0].visible_shadow = False  # it lies over the card: no shadow of its own on it
# the crimp that gathers both strap ends, a swivel, and the lobster clasp through the slot
front += [
    slab("crimp", rounded_rect(63, -50, 17, 13, 2.5), 0.07, 0.03, metal, bevel=0.008),
    slab("crimp-ridge", rounded_rect(65, -46, 13, 2, 0.8), 0.072, 0.002, metal_dark),
    ring("swivel-eye", circle(71.5, -33, 3.6, 32), circle(71.5, -33, 1.6, 32), 0.07, 0.025, metal, bevel=0.006),
    slab("swivel", rounded_rect(68.8, -30, 5.4, 9, 2.2), 0.07, 0.04, metal, bevel=0.012),
    ring("clasp", [(71.5 + 6.5 * math.cos(2 * math.pi * k / 40), -11.5 + 9.5 * math.sin(2 * math.pi * k / 40)) for k in range(40)],
         [(71.5 + 4.4 * math.cos(2 * math.pi * k / 40), -11.5 + 7.4 * math.sin(2 * math.pi * k / 40)) for k in range(40)],
         0.062, 0.026, metal, bevel=0.009),
    slab("clasp-gate", rounded_rect(76.2, -15, 2.2, 7, 1), 0.066, 0.02, metal_dark, bevel=0.004),
]
ALL += front
jobs.append(("badge-sleeve", front, (-20, -60, 170, 250), 0, PLACE["badge"][4], 3))

# ---------- specs (3 Dec, remade the same day after Ananya's photos of her own pair: Vogue
# VO 5556, 53□18 140). Lying lenses up, arms folded behind. Box 270 x 112 at 19.4 px a cm:
# 53 mm lenses (103 px), an 18 mm bridge (35 px), lenses about 42 mm tall (81 px).
# Squarer lenses, wider at the top; a flat straight brow with the outer top corners square
# and lifted a touch; rounder bottom corners; a solid straight bridge in line with the brow.
# Thick glossy jet-black acetate, heaviest along the top. No pins on the front: only a tiny
# gold hinge glint seen through each lens. Flat black arms, folded and crossing behind the
# lenses, the inside of the upper one printed "VO 5556  W44  53□18 140". Lenses fully clear,
# no haze: they reflect only at a glancing angle ----------
import bmesh  # noqa: E402


acetate = material("acetate", srgb("#070607"), rough=0.08, coat=1.0)
acetate.node_tree.nodes["Principled BSDF"].inputs["Coat Roughness"].default_value = 0.03
acetate.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = 0.0  # one glossy layer, the coat: deep black
gold = material("hinge-gold", srgb("#d9b46a"), rough=0.22, metallic=1.0)
ink = material("arm-print", srgb("#f1efe9"), rough=0.6)
# The lens: clear glass that only reflects at a glancing angle (Fresnel), so seen from above
# it shows the arms and the desk through it with no milky film
glass = bpy.data.materials.new("lens-glass")
glass.use_nodes = True
gn = glass.node_tree
gn.nodes.remove(gn.nodes["Principled BSDF"])
g_clear = gn.nodes.new("ShaderNodeBsdfTransparent")
g_shine = gn.nodes.new("ShaderNodeBsdfGlossy")
g_shine.inputs["Roughness"].default_value = 0.02
g_fres = gn.nodes.new("ShaderNodeLayerWeight")
g_fres.inputs["Blend"].default_value = 0.08
g_mix = gn.nodes.new("ShaderNodeMixShader")
gn.links.new(g_fres.outputs["Fresnel"], g_mix.inputs["Fac"])
gn.links.new(g_clear.outputs["BSDF"], g_mix.inputs[1])
gn.links.new(g_shine.outputs["BSDF"], g_mix.inputs[2])
gn.links.new(g_mix.outputs["Shader"], gn.nodes["Material Output"].inputs["Surface"])

# 3 Dec, second pass (Ananya: "cartoonish, too big and chonky"): the front lies low on the
# folded arms, about 8 mm up, so its shadow no longer doubles every edge, and the rims are
# slimmer, 5 mm at the brow and 3 mm round the rest, as on her pair
FRONT = 0.155  # top of the front, about 8 mm up
FT = 0.06  # the front's own thickness, about 3 mm of acetate
specs = []
for side, xn, xt, s_ in (("l", 117.5, 14.5, -1), ("r", 152.5, 255.5, 1)):
    # s_: the outer (temple) side's direction. Lens opening, then the frame around it:
    # brow 14 px deep, sides 9, bottom 9, the nose side 6 (the bridge joins there)
    # the nose side slants in toward the bottom, where the lens rounds off; the top stays flat
    inner = corner_poly([(xn, 21, 11), (xt, 18, 8), (xt - s_ * 4, 99, 26), (xn + s_ * 13, 101, 22)])
    outer = corner_poly([(xn - s_ * 5, 11, 9), (xt + s_ * 7, 8, 6), (xt + s_ * 3, 105, 30), (xn + s_ * 8, 107, 26)])
    specs.append(ring(f"rim-{side}", outer, inner, FRONT, FT, acetate, bevel=0.018))
    specs.append(slab(f"lens-{side}", inner, FRONT - 0.03, 0.004, glass))
    # the hinge behind the outer top corner, a tiny gold glint seen through the lens
    gx = xt - s_ * 3
    specs.append(slab(f"hinge-{side}", rounded_rect(min(gx, gx + s_ * 7), 19, 7, 4, 1.5), FRONT - FT - 0.01, 0.02, gold, bevel=0.004))
# the bridge: one solid straight bar in line with the brow
specs.append(slab("bridge", rounded_rect(119, 11, 32, 12, 3), FRONT, FT, acetate, bevel=0.015))


def cubic(p0, c1, c2, p1, n=48):
    return [tuple((1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d
                  for a, b, c, d in zip(p0, c1, c2, p1)) for t in (k / n for k in range(n + 1))]


# The arms: flat black acetate, wide side up, folded behind the front and crossing. The
# right arm folded first, so it lies nearer the lenses (on top); the left one under it
# reaches past the right edge with its ear end curving down.
arm_r = cubic((262, 12), (200, 22), (110, 38), (50, 46))[:-1] + cubic((50, 46), (30, 48), (20, 58), (24, 80), 20)
arm_l = cubic((8, 12), (80, 28), (170, 40), (226, 50))[:-1] + cubic((226, 50), (246, 53), (254, 64), (250, 86), 20)
ARM_TOP = FRONT - FT - 0.01
specs.append(ribbon("arm-r", arm_r, 9, 6, ARM_TOP, 0.04, acetate, bevel=0.01))
specs.append(ribbon("arm-l", arm_l, 9, 6, ARM_TOP - 0.045, 0.04, acetate, bevel=0.01))

# The print on the inside of the upper (right) arm, in white, read through the right lens
# then the left: "VO 5556  W44  53□18 140", about 1.4 mm tall
def print_text(body, x, y, angle):
    cu = bpy.data.curves.new(f"print-{body}", "FONT")
    cu.body = body
    cu.size = 0.032
    cu.align_x = "LEFT"
    cu.align_y = "CENTER"
    ob = bpy.data.objects.new(f"print-{body}", cu)
    scene.collection.objects.link(ob)
    ob.location = P(x, y, ARM_TOP + 0.0006)
    ob.rotation_euler = (0, 0, -angle)
    ob.data.materials.append(ink)
    return ob


def along(line, x):
    """The point on a left-running arm at drawing x, and its slope angle."""
    for (ax, ay), (bx, by) in zip(line, line[1:]):
        if (ax - x) * (bx - x) <= 0 and ax != bx:
            t = (x - ax) / (bx - ax)
            return ay + (by - ay) * t, math.atan2(ay - by, ax - bx)
    return line[0][1], 0.0


x = 162  # reading left to right along the arm, through the right lens
for body in ("VO 5556  W44  53", None, "18 140"):
    y, ang = along(arm_r, x)
    if body is None:  # the little square between 53 and 18, as a thin outline
        sq_o = rounded_rect(x + 0.4, y - 1.2, 2.4, 2.4, 0.2)
        sq_i = rounded_rect(x + 0.75, y - 0.85, 1.7, 1.7, 0.1)
        specs.append(ring("print-square", sq_o, sq_i, ARM_TOP + 0.0006, 0.0004, ink))
        x += 3.6
        continue
    ob = print_text(body, x, y + 0.4, ang)
    bpy.context.view_layer.update()
    specs.append(ob)
    x += ob.dimensions.x * 100 + 0.6
# A tall window to the right, seen only in reflections: the glossy acetate catches crisp
# highlights along its rounded edges, and a lens one small glint, while the frame stays black
glint_mat = bpy.data.materials.new("glint")
glint_mat.use_nodes = True
gm = glint_mat.node_tree
gm.nodes.remove(gm.nodes["Principled BSDF"])
em = gm.nodes.new("ShaderNodeEmission")
em.inputs["Color"].default_value = (1.0, 0.78, 0.55, 1) if NIGHT else (0.95, 0.97, 1.0, 1)
em.inputs["Strength"].default_value = 3.0 if NIGHT else 6.0
gm.links.new(em.outputs["Emission"], gm.nodes["Material Output"].inputs["Surface"])
def glint_plane(name, loc, scale, rot):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc)
    g = bpy.context.object
    g.name = name
    g.scale = scale
    g.rotation_euler = rot
    g.data.materials.append(glint_mat)
    g.visible_camera = False
    g.visible_diffuse = False
    g.visible_shadow = False
    g.visible_transmission = False
    g.visible_volume_scatter = False
    specs.append(g)


# the window: low on the right, facing the specs, caught by the rounded right-hand edges
# (by day only: at night the lamp gives its own highlights, and the planes would lift the
# shadow catcher into a pale box)
if not NIGHT:
    glint_plane("glint-window", P(135 + 520, 55, 1.4), (1.6, 7.0, 1), (0, math.radians(-90), 0))
ALL += specs
jobs.append(("specs", specs, (-45, -30, 315, 200), 0, PLACE["specs"][4], 3))  # room for the night shadow

# ---------- the sketchbook (9 Dec, from the sketchbook chat): the closed A5 book, built by
# scripts/sketchbook_model.py at real size (metres; 19.4 units a metre here), its middle at
# the middle of its layout box. Spiral included (the site's drawn coil steps aside for a
# render); the picture runs 30 px past the box on each side for the coil and the shadow.
# The corner peel stays drawn in code ----------
import sketchbook_model  # noqa: E402
_sb = sketchbook_model.build()
_sbw, _sbh = PLACE["sketchbook"][2], PLACE["sketchbook"][3]
_sb.scale = (19.4, 19.4, 19.4)
_sb.location = P(_sbw / 2, _sbh / 2, 0)
bpy.context.view_layer.update()
sb_objs = [o for o in _sb.children_recursive if o.type in ("MESH", "CURVE")]  # the spiral is a curve
for o in _sb.children_recursive:
    o.hide_render = True
ALL += sb_objs
jobs.append(("sketchbook", sb_objs, (-30, -30, _sbw + 30, _sbh + 30), 0, PLACE["sketchbook"][4], 3))

# ---------- the open folder's light (3 Dec): plain paper the size of the open spread, lit
# where it lies; the site multiplies this over the spread in the folder's own colour ----------
spread_paper = material("spread-paper", (0.8, 0.8, 0.8), rough=0.85)
spread = [slab("spread", [(0, 0), (1260.4, 0), (1260.4, 782), (0, 782)], 0.012, 0.01, spread_paper)]
ALL += spread
jobs.append(("spread", spread, (0, 0, 1260.4, 782), 0, 0, 1))

# The open folder's own paper (3 Dec, change list item 7): each folder's paper, the same
# colour and fibre as on the desk, lying open where the spread lies and lit there, so the
# folder never changes material when it opens. The site cuts its panels out of this image.
# The fibre is drawn larger by the spread's size on screen (1.149 book px a drawing px, the
# image shown at 0.87 of its px): the folder is nearer, so its grain is too.
for i in sorted(FOLDER_BASE):
    open_paper = material(f"open-paper-{i}", FOLDER_BASE[i], rough=0.82, texture=fibre, tex_tile=2.56 * (1 / 0.87) / 0.87)
    sheet = [slab(f"open-{i}", [(0, 0), (1260.4, 0), (1260.4, 782), (0, 782)], 0.012, 0.01, open_paper)]
    ALL += sheet
    jobs.append((f"spread-folder-{i}", sheet, (0, 0, 1260.4, 782), 0, 0, 1))

# The phone's open folder (3 Dec, item 7): it grows from the stack to fill the screen, so its
# paper is one phone screen (390 x 844 phone px) of each folder's paper, the same colour and
# fibre, in the sun without the window's patterns: pages are read on it. One for both themes,
# as the phone folder keeps its colour at night.
if PHONE:
    for i in sorted(FOLDER_BASE):
        page_paper = material(f"page-paper-{i}", FOLDER_BASE[i], rough=0.82, texture=fibre)
        page = [slab(f"page-{i}", [(0, 0), (390, 0), (390, 844), (0, 844)], 0.012, 0.01, page_paper)]
        for poly in page[0].data.polygons:  # flat: smoothing over its edges shades it
            poly.use_smooth = False
        for m in [md for md in page[0].modifiers if md.type in ("BEVEL", "WEIGHTED_NORMAL")]:
            page[0].modifiers.remove(m)
        ALL += page
        jobs.append((f"page-folder-{i}", page, (0, 0, 390, 844), 0, 0, 2))

# ---------- Moved aside for an open folder (4 Dec, Ananya chose A): the player, its earphones
# and the ID card are rendered again where they land (lib/layout.json, openFolder.sweeps), so
# their shadows fall the way the sun does there; the site fades to these as they settle ----------
def swept(place, sw):
    x, y, w, h, r = place
    a = math.radians(sw["turn"])
    dx, dy = x + w / 2 - sw["from"]["x"], y + h / 2 - sw["from"]["y"]
    cx = sw["to"]["x"] + dx * math.cos(a) - dy * math.sin(a)
    cy = sw["to"]["y"] + dx * math.sin(a) + dy * math.cos(a)
    return (cx - w / 2, cy - h / 2, w, h, r + sw["turn"])


if not PHONE:
    _groups = {"ipod": "ipod", "earphones": "ipod", "badge": "idcard"}
    for name, objs, region, gz, turn, scale in list(jobs):
        key = place_key(name)
        if key in _groups:
            sw = LAYOUT["openFolder"]["sweeps"][_groups[key]]
            PLACE[key + "-away"] = swept(PLACE[key], sw)
            jobs.append((name + "-away", objs, region, gz, turn + sw["turn"], scale))

# ---------- EXPORT=1 (3 Dec, the one room): instead of rendering, set every object down where
# the site shows it (its box's place, turn and size) and save them for scripts/render-room.py ----------
if os.environ.get("EXPORT") == "1":
    from mathutils import Matrix

    def B(x, y):
        return Vector((x / 100, -y / 100, 0))

    def site_matrix(place, built_w, built_h):
        """Drawing px of an object built in a built_w x built_h box -> desk scene, as the site
        places, turns and sizes that box."""
        x, y, w, h, r = place
        s = w / built_w
        return (Matrix.Translation(B(x + w / 2, y + h / 2)) @ Matrix.Rotation(math.radians(-r), 4, "Z")
                @ Matrix.Translation(-B(w / 2, h / 2)) @ Matrix.Scale(s, 4))

    if PHONE:  # the phone desk in desk px: its layout (phone px) times PK, objects at true size
        def ph(x, y, w, h, r):
            return (x * PK, y * PK, w * PK, h * PK, r)
        places = {
            "folder": PLACE["folder"],
            "ipod": ph(10.8, 769.4, 94.9 / PK, 143.8 / PK, 12),
            "badge": ph(7, 54, 143 / PK, 220 / PK, -5),
        }
    else:
        places = dict(PLACE)
    built = {"folder": (592, 456), "ipod": (94.9, 143.8), "badge": (143, 220), "specs": (270, 112),
             "earphones": (PLACE["earphones"][2], PLACE["earphones"][3]),
             "sketchbook": (PLACE["sketchbook"][2], PLACE["sketchbook"][3])}  # 9 Dec
    folder_xf = {}
    for f in GEO["folders"]:
        i = ORDER[f["name"]]
        t = f["transform"]
        dx = float(t.split("translate(")[1].split()[0])
        a_, cx_, cy_ = (float(v) for v in t.split("rotate(")[1].rstrip(")").split())
        folder_xf[i] = (Matrix.Translation(B(dx, 0)) @ Matrix.Translation(B(cx_, cy_))
                        @ Matrix.Rotation(math.radians(-a_), 4, "Z") @ Matrix.Translation(-B(cx_, cy_)))
    keep = []
    for name, objs, *_ in jobs:
        if name.endswith("-away"):
            continue  # the room holds each object once, where it rests
        key = "folder" if name.startswith("folder") else ("badge" if name.startswith("badge") else name)
        if key not in places or key not in built:
            continue
        if PHONE and key in ("specs", "earphones", "sketchbook"):
            continue  # not on the phone desk
        M = site_matrix(places[key], *built[key])
        if key == "folder":
            M = M @ folder_xf[int(name.split("-")[1])]
        for o in objs:
            o.matrix_world = M @ o.matrix_world
            o.hide_render = False
            keep.append(o)
    out = SRC / "room" / f"objects{'-phone' if PHONE else ''}{'-night' if NIGHT else ''}.blend"
    out.parent.mkdir(exist_ok=True)
    bpy.data.libraries.write(str(out), set(keep), fake_user=True)
    print("EXPORTED", len(keep), "objects to", out)
    raise SystemExit(0)

for job in jobs:
    if PHONE and not job[0].startswith(("folder", "page")):
        continue  # only the folder stack (and its open page) has its own phone layout
    render(*job)
