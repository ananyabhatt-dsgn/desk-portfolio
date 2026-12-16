"""The one room (3 Dec, change list item 4, option A): the desk, everything on it, the wall
behind it with the notice board, the window on the right and the black lamp, all in one
Blender scene, so the look up from the desk to the board can be filmed with real depth.

It loads what the other scripts build (run them first with EXPORT=1):
  render-desk-test.py     desk wood, cutting mat, the lamp        room/desk[-phone][-night].blend
  render-objects-test.py  folders, ID card, player, earphones...  room/objects[-phone][-night].blend
  render-board-test.py    wall, board, cards, pins (board coords) room/board.blend
Desk scene px are the unit (100 px a Blender unit, 19.4 px a cm); the board, drawn at
13.11 px a cm, is scaled into it and stood against the wall at the desk's far side.

One camera moves from straight down at the desk (as the desk view) to straight ahead at the
board (as the board view). At both ends it frames exactly what the site shows there, so the
film starts and ends on the stills. Far away at the start (nearly flat, like the desk view's
straight-down render), closer in the middle (the room opens up in depth), and at the end the
very camera the board stills are rendered with.

MODE=preview  a few frames, small (FRAMES=0,8,15,22,29 PCT=40)
MODE=film     every frame, full size, into out/room/<name>/0000.png ...
MODE=board    the board view's layers (the board scene's stills), and its numbers
NIGHT=1 the lamp on. PHONE=1 the phone's portrait version.

Run: Blender -b --disable-autoexec -P scripts/render-room.py
"""
import json
import math
import os
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets-source" / "render"
ROOM = SRC / "room"
OUT = SRC / "out"
sys.path.insert(0, str(ROOT / "scripts"))
import render_window  # noqa: E402

NIGHT = os.environ.get("NIGHT") == "1"
PHONE = os.environ.get("PHONE") == "1"
MODE = os.environ.get("MODE", "preview")
TAG = ("-phone" if PHONE else "") + ("-night" if NIGHT else "")
PK = 19.4 / 14.4  # phone px to desk px
K = 19.4 / 13.11  # board px to desk px (the board scene is drawn at 13.11 px a cm)
FRAMES_N = 30  # the 1s look at 30 frames a second
WALL_Y = -283  # desk scene px: the wall, at the window's far edge, behind the lamp's foot

# ---------- the two views the film joins (see Scenes / RoomFilm on the site) ----------
# Desktop: the desk view's scene px region shown from a 5:4 to a 21:9 window, and the board
# view's board px region for the same windows (the board is top-anchored, fitted 1280 x 880).
# Both 1.874 wide for 1 tall. Phone: the phone desk (phone px) and the board panned to its
# left end (board px), 0.655 wide for 1 tall.
if not PHONE:
    DESK_R = (-464, -189, 2208, 1178)  # x, y, w, h in desk scene px
    BOARD_R = (-416, -50, 2112, 1127)  # in board px
    DESK_CX = 640  # desk x under the board's middle (board x 640)
    BOARD_CX = 640
    PX = 0.75  # film px a desk scene px
else:
    DESK_R = tuple(v * PK for v in (-130, 0, 650, 990))  # phone px to desk px (wide enough for portrait tablets)
    BOARD_R = (0, 0, 650, 990)
    DESK_CX = 195 * PK  # the phone desk's middle stands under the board's x 325
    BOARD_CX = 325
    PX = 1.2 / PK  # 1.2 film px a phone px
BOARD_STILL_PHONE = (-40, 0, 1400, 990)  # the phone's board stills: the whole pan, board px


def bd(x, y, depth=0.0):
    """Board px (y down, depth in front of the wall) to room Blender units."""
    return Vector(((DESK_CX + (x - BOARD_CX) * K) / 100, (-WALL_Y - depth * K) / 100, (774 - y) * K / 100))


def B(x, y, z=0.0):
    """Desk scene px to Blender units."""
    return Vector((x / 100, -y / 100, z))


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
scene.cycles.samples = int(os.environ.get("SAMPLES", "48"))
scene.cycles.use_denoising = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "Standard"  # as the desk and board renders
scene.view_settings.exposure = 0.6


def load(path):
    with bpy.data.libraries.load(str(path), link=False) as (src, dst):
        dst.objects = list(src.objects)
    objs = [o for o in dst.objects if o is not None]
    for o in objs:
        scene.collection.objects.link(o)
    return objs


desk_objs = load(ROOM / f"desk{TAG}.blend")
desk = next(o for o in desk_objs if o.name.startswith("desk"))
lamp = [o for o in desk_objs if "lamp" in o.name]
mat = [o for o in desk_objs if o.name.startswith("Cube") or o.name.startswith("Plane")]
things = load(ROOM / f"objects{TAG}.blend")
board_objs = load(ROOM / "board.blend")

# The printed details drawn live on the site (the ID card's face, the folders' tab labels and
# the papers peeking out, the name stamp): taken from the live desk by scripts/room-decals.mjs
# and laid where they lie, at their own heights, so the film shows what the desk shows
def add_decals(listing):
    made = []
    for d in json.loads(listing.read_text()):
        img = bpy.data.images.load(str(ROOM / d["file"]))
        m = bpy.data.materials.new("decal-" + d["name"])
        m.use_nodes = True
        nt = m.node_tree
        bsdf = nt.nodes["Principled BSDF"]
        bsdf.inputs["Roughness"].default_value = 0.85
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = img
        img.alpha_mode = "STRAIGHT"  # 15 Dec: the see-through parts must stay see-through
        tex.interpolation = "Cubic"
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
        nt.links.new(tex.outputs["Alpha"], bsdf.inputs["Alpha"])
        x0, y0, x1, y1, z = d["x"] / 100, -d["y"] / 100, (d["x"] + d["w"]) / 100, -(d["y"] + d["h"]) / 100, d["z"]
        if d["name"].endswith("-cover"):
            z += float(os.environ.get("COVER_LIFT", "0.004"))
        me = bpy.data.meshes.new("decal-" + d["name"])
        me.from_pydata([(x0, y1, z), (x1, y1, z), (x1, y0, z), (x0, y0, z)], [], [(0, 1, 2, 3)])
        uv = me.uv_layers.new()
        for li, (u, v) in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
            uv.data[li].uv = (u, v)
        me.materials.append(m)
        o = bpy.data.objects.new("decal-" + d["name"], me)
        o.visible_shadow = False  # 16 Dec, folder test: printed ink has no thickness; its letters' shadows doubled the live labels
        scene.collection.objects.link(o)
        made.append(o)
    return made


decal_list = ROOM / f"decals{'-phone' if PHONE else ''}" / "decals.json"
decals = add_decals(decal_list) if decal_list.exists() else []
things += decals

# The objects were each made on their own ground (the desk stills show them over the mat as
# separate pictures). In the room they lie on the cutting mat, 3 mm thick: lift them all by
# it, or the lowest folder's tab and the ID card's lower half sink into the mat (3 Dec).
mat_top = max((o.matrix_basis @ Vector(c)).z for o in desk_objs
              if o.type == "MESH" and o.name.startswith(("Cube", "Plane")) for c in o.bound_box)
for o in things:
    if o.parent is None:
        o.matrix_basis = Matrix.Translation(Vector((0, 0, mat_top))) @ o.matrix_basis
print("objects lifted onto the mat by", round(mat_top, 4))

# the desk ends at the window wall (scene x 1900); the wood keeps its place (world-mapped)
desk.scale.x = 40 + render_window.WALL_X
desk.location.x = (render_window.WALL_X - 40) / 2
# and at the back wall: seen without the wall (the board view's desk layer) it must not run on behind it
desk.scale.y = 30 - WALL_Y / 100
desk.location.y = (-WALL_Y / 100 - 30) / 2

# stand the board against the wall behind the desk: board units to room units
to_room = (Matrix.Translation(Vector(((DESK_CX - BOARD_CX * K) / 100, -WALL_Y / 100, 7.74 * K)))
           @ Matrix.Scale(K, 4))
for o in board_objs:
    o.matrix_world = to_room @ o.matrix_basis  # (matrix_world is not set until the scene updates)
wall = next(o for o in board_objs if o.name == "wall")
# The desk stills were lit without the wall and the board; so the desk looks the same in the
# film, they do not take away the soft room light the desk gets (they still show, are lit
# themselves, and cast the sun's shadows). Tested 3 Dec: with them, the desk's back edge was a
# quarter darker than the desk view.
for o in board_objs:
    o.visible_diffuse = False
cards = [o for o in board_objs if o.name.startswith("card-")]
board_parts = [o for o in board_objs if o.name.startswith(("frame", "lip", "Plane"))]
pins = [o for o in board_objs if o not in cards and o not in board_parts and o is not wall]
for o in board_objs + desk_objs + things:
    o.hide_render = False
    o.visible_camera = not o.name.startswith("glint")  # the specs' window reflection: shine only

# The board's live details in the film (4 Dec, Ananya: the pins and red thread disappeared
# while the scene switched): the cards' faces, the pins and the thread, taken from the live
# board by scripts/board-decals.mjs, laid flat just in front of the white card shapes and lit
# by the room. The white cards and the 3D pins still cast their shadows but are not seen. Only
# in the film: the board stills leave the cards to the site, which draws them live.
board_decal = ROOM / "decals" / "board.json"
if MODE in ("preview", "film") and board_decal.exists():
    d = json.loads(board_decal.read_text())
    m = bpy.data.materials.new("decal-board")
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = 0.85
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(str(ROOM / d["file"]))
    tex.interpolation = "Cubic"
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(tex.outputs["Alpha"], bsdf.inputs["Alpha"])
    x0, y0, x1, y1 = d["x"], d["y"], d["x"] + d["w"], d["y"] + d["h"]
    depth = 11.6  # board px in front of the wall: the card planes are at 11, the pin heads at 15
    me = bpy.data.meshes.new("decal-board")
    me.from_pydata([bd(x0, y1, depth), bd(x1, y1, depth), bd(x1, y0, depth), bd(x0, y0, depth)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new()
    for li, (u, v) in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv.data[li].uv = (u, v)
    me.materials.append(m)
    board_face = bpy.data.objects.new("decal-board", me)
    scene.collection.objects.link(board_face)
    board_face.visible_shadow = False  # the white cards and pins already cast theirs
    board_face.visible_diffuse = False
    for o in cards + pins:
        o.visible_camera = False
    board_objs.append(board_face)

# ---------- light: the same window and sun as the desk renders; at night the lamp ----------
world = bpy.data.worlds.new("world")
world.use_nodes = True
bgnode = world.node_tree.nodes["Background"]
scene.world = world
sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
scene.collection.objects.link(sun)
window_root, window_parts = render_window.build_window(scene)
render_window.place_for(window_root, None)
for o in window_parts:
    if o.name.startswith(("wall-", "mullion", "transom")):
        o.visible_camera = True  # in the room the side wall is a wall you can see

board_light = bpy.data.collections.new("board-light")
scene.collection.children.link(board_light)
for o in [wall] + board_parts + cards + pins + [o for o in board_objs if o.name == "decal-board"]:
    board_light.objects.link(o)  # (the film's board details are lit as the cards are)

if not NIGHT:
    render_window.day_light(sun, bgnode, 0.0)
    # The same low sun reaches the back wall through the window's far pane, raking across the
    # board from the right (as the board view had it). It lights only the wall and the board,
    # so the desk keeps its one set of shadows; everything still casts shadows from it.
    sun2 = bpy.data.objects.new("sun-wall", bpy.data.lights.new("sun-wall", "SUN"))
    sun2.data.energy = 3.15  # 2.1 until 4 Dec: brighter with the desk sun (x1.5)
    sun2.data.angle = math.radians(6)  # soft, as the desk sun since 4 Dec (was 1.6)
    sun2.data.color = (1.0, 0.9, 0.76)
    sun2.rotation_euler = Vector((-0.86, 0.32, -0.4)).normalized().to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(sun2)
    sun2.light_linking.receiver_collection = board_light
else:
    sun.hide_render = True
    for o in window_parts:
        o.hide_render = not o.name.startswith(("wall-", "mullion", "transom"))
    bgnode.inputs[0].default_value = (0.5, 0.43, 0.38, 1)
    bgnode.inputs[1].default_value = float(os.environ.get("FILL", "0.10"))  # 0.10 (16 Dec, change 28: one night light everywhere, the desk's own; 0.03 was the darker night of 4 Dec)
    import minimal_lamp
    # the lamp's head and aim as the desk renders print them (EXPORT=1: LAMPHEAD, LAMPAIM);
    # desktop moved 12 cm right on 3 Dec (change list item 19)
    head, aim = ((378.19, 185.51, 4.56), (74.31, 525.43, 0)) if PHONE else ((986.49 + 233, 145.21, 5.77), (465.34 + 233, 393.76, 0))
    sa = minimal_lamp.SPILL_AIM_PHONE if PHONE else minimal_lamp.SPILL_AIM_DESK
    minimal_lamp.night_lights(scene.collection, B(head[0], head[1], head[2]), B(aim[0], aim[1]), B(sa[0], sa[1], sa[2]))

# ---------- the camera ----------
cam_data = bpy.data.cameras.new("cam")
cam_data.sensor_fit = "HORIZONTAL"
cam_data.sensor_width = 36
cam_data.clip_start = 0.05
cam_data.clip_end = 4000
cam = bpy.data.objects.new("cam", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam

dx, dy, dw, dh = DESK_R
bx, by, bw, bh = BOARD_R
scene.render.resolution_x = round(dw * PX)
scene.render.resolution_y = round(dh * PX)
scene.render.resolution_percentage = 100

T0 = B(dx + dw / 2, dy + dh / 2)  # the desk view's middle, on the desk
W0 = dw / 100
EYE_Z = (774 - 393.5) * K / 100  # the board's middle: the camera looks straight at it
BOARD_DEPTH = 10  # board px in front of the wall: the cloth and the cards
T1 = Vector((bd(bx + bw / 2, 0, BOARD_DEPTH).x, bd(0, 0, BOARD_DEPTH).y, EYE_Z))
W1 = bw * K / 100
SHIFT1 = (bd(0, by + bh / 2).z - EYE_Z) / W1  # lens shift: the board region's middle sits lower
# D0 was 200 until 4 Dec: the match check found the lamp head leaning about 18 px outward at
# the film's first frame (perspective). 3000 starts it flat, like the desk stills (under 2 px)
D0, D1, DIP = 3000.0, 40.0, 1.5  # far (flat) at the desk, a natural distance at the board


def ease(t):
    """cubic-bezier(0.6, 0, 0.3, 1), the site's --ease-look"""
    lo, hi = 0.0, 1.0
    for _ in range(40):
        u = (lo + hi) / 2
        x = 3 * (1 - u) ** 2 * u * 0.6 + 3 * (1 - u) * u * u * 0.3 + u ** 3
        lo, hi = (u, hi) if x < t else (lo, u)
    u = (lo + hi) / 2
    return 3 * (1 - u) * u * u + u ** 3


def set_camera(s):
    """s: 0 straight down at the desk, 1 straight ahead at the board."""
    phi = math.radians(90 * s)
    view = Vector((0, math.sin(phi), -math.cos(phi)))
    target = T0.lerp(T1, s)
    dist = math.exp(math.log(D0) + (math.log(D1) - math.log(D0)) * s - DIP * math.sin(math.pi * s))
    width = W0 + (W1 - W0) * s
    cam.location = target - view * dist
    cam.rotation_euler = (phi, 0, 0)
    cam_data.lens = 36 * dist / width
    cam_data.shift_x = 0
    cam_data.shift_y = SHIFT1 * s


def project(p):
    """A room point to board px, as the board view's camera (s = 1) sees it."""
    from bpy_extras.object_utils import world_to_camera_view
    c = world_to_camera_view(scene, cam, p)
    return (bx + c.x * bw, by + (1 - c.y) * bh)


everything = desk_objs + things + board_objs
desk_side = desk_objs + things
desk_side = [o for o in desk_side if o not in lamp]

if MODE in ("preview", "film"):
    name = "look" + TAG
    folder = OUT / "room" / name
    folder.mkdir(parents=True, exist_ok=True)
    frames = [int(f) for f in os.environ.get("FRAMES", "0,8,15,22,29").split(",")] if MODE == "preview" else range(FRAMES_N)
    scene.render.resolution_percentage = int(os.environ.get("PCT", "40")) if MODE == "preview" else 100
    scene.render.film_transparent = False
    for f in frames:
        set_camera(ease(f / (FRAMES_N - 1)))
        scene.render.filepath = str(folder / f"{f:04d}.png")
        bpy.ops.render.render(write_still=True)
        print("frame", f)

if MODE == "pieces":
    # The desk's moving objects in the room's own light (16 Dec, Ananya: everything from the one
    # render, so touching an object changes nothing until it moves). From the film's desk camera
    # (its first frame, the desk the site lands on), sharp (PCT, default 267: 2 image px a scene
    # px), cropped to REGION (scene px x, y, w, h). Each piece is seen alone, the rest of the room
    # still there, unseen, casting its shadows and light on it, so the piece is exactly the
    # frame's pixels:
    #   pieces/full.png     everything, as the frame
    #   pieces/under.png    the room without the pieces (their shadows stay on the mat)
    #   pieces/<name>.png   each piece alone, see-through around it
    # PIECES: object names (regex), default the folders' backs and covers. The live printed parts
    # (decals) are left out of the pieces: the site draws them live.
    import re
    scene.render.resolution_percentage = int(os.environ.get("PCT", "267"))
    set_camera(0.0)
    bpy.context.view_layer.update()
    rx, ry, rw, rh = (float(v) for v in os.environ.get("REGION", "190,70,760,760").split(","))
    scene.render.use_border = True
    scene.render.use_crop_to_border = True
    scene.render.border_min_x = (rx - dx) / dw
    scene.render.border_max_x = (rx + rw - dx) / dw
    scene.render.border_min_y = 1 - (ry + rh - dy) / dh
    scene.render.border_max_y = 1 - (ry - dy) / dh
    pat = re.compile(os.environ.get("PIECES", r"^(back|cover)-\d+$"))
    pieces = [o for o in things if pat.match(o.name)]
    folder_decals = [o for o in decals if "folder-" in o.name]
    print("PIECES", [o.name for o in pieces])
    side_wall = [o for o in window_parts if o.name.startswith(("wall-", "mullion", "transom"))]
    seen_always = [o for o in everything + side_wall if o.visible_camera]
    folder = OUT / "room" / ("pieces" + TAG)
    folder.mkdir(parents=True, exist_ok=True)
    ONLY = [x for x in os.environ.get("ONLY", "").split(",") if x]

    def shot(name, visible, transparent):
        if ONLY and name not in ONLY:
            return
        for o in seen_always:
            o.visible_camera = o in visible
        scene.render.film_transparent = transparent
        scene.render.filepath = str(folder / f"{name}.png")
        bpy.ops.render.render(write_still=True)
        print("rendered", name)

    shot("full", seen_always, False)
    shot("under", [o for o in seen_always if o not in pieces and o not in folder_decals], False)
    for o in pieces:
        shot(o.name, [o], True)
    # each piece again "-lit": as it shows when what covers it moves away (16 Dec: a back
    # panel under its own flap is in the flap's shade, black when the flap tilts open on a
    # peek). Its own flap and the folders above it are taken out of the room; rest-folders.mjs uses this where the piece is hidden
    # in the frame and the exact shot where it shows.
    def level(o):
        return int(o.name.split("-")[-1])
    for o in pieces:
        gone = [p for p in pieces if level(p) < level(o) or (o.name.startswith("back") and p.name == "cover-" + str(level(o)))]
        for p in gone:
            p.hide_render = True
        shot(o.name + "-lit", [o], True)
        for p in gone:
            p.hide_render = False
    for o in seen_always:
        o.visible_camera = True
    scene.render.use_border = False
    # Where the site's own folder pictures lie (RENDER_BOX in FolderStack.tsx: drawing px
    # -40, -182, 672 x 678, the drawing turned and nudged as render-objects-test.py's EXPORT
    # places it), seen through this camera at each piece's top: three corners in this
    # picture's px, so scripts/rest-folders.mjs can lay each piece into the site's box
    from bpy_extras.object_utils import world_to_camera_view
    lay = json.loads((ROOT / "lib" / "layout.json").read_text())["desk"]["folders"]
    geo = json.loads((SRC / "geometry.json").read_text())["folders"]
    order = {"Projects": 0, "Resume": 1, "Half baked": 2, "Explorations": 2}

    def Bx(x, y):
        return Vector((x / 100, -y / 100, 0))
    px_, py_, pw_, ph_, pr_ = lay["x"], lay["y"], lay["w"], lay["h"], lay["rotation"]
    site = (Matrix.Translation(Bx(px_ + pw_ / 2, py_ + ph_ / 2)) @ Matrix.Rotation(math.radians(-pr_), 4, "Z")
            @ Matrix.Translation(-Bx(pw_ / 2, ph_ / 2)) @ Matrix.Scale(pw_ / 592, 4))
    W = scene.render.resolution_x * scene.render.resolution_percentage / 100
    H = scene.render.resolution_y * scene.render.resolution_percentage / 100
    corners = {}
    for f in geo:
        i = order[f["name"]]
        t = f["transform"]
        ddx = float(t.split("translate(")[1].split()[0])
        a_, cx_, cy_ = (float(v) for v in t.split("rotate(")[1].rstrip(")").split())
        M = site @ (Matrix.Translation(Bx(ddx, 0)) @ Matrix.Translation(Bx(cx_, cy_))
                    @ Matrix.Rotation(math.radians(-a_), 4, "Z") @ Matrix.Translation(-Bx(cx_, cy_)))
        for o in pieces:
            if not o.name.endswith(f"-{i}"):
                continue
            top = max((o.matrix_world @ Vector(c)).z for c in o.bound_box)
            pts = []
            for (x, y) in ((-40, -182), (632, -182), (-40, 496)):
                w = M @ Bx(x, y)
                w.z = top
                v = world_to_camera_view(scene, cam, w)
                pts.append([v.x * W - scene.render.border_min_x * W, (1 - v.y) * H - (1 - scene.render.border_max_y) * H])
            corners[o.name] = pts
    (folder / "pieces.json").write_text(json.dumps({"region": [rx, ry, rw, rh], "frame": list(DESK_R), "pct": scene.render.resolution_percentage, "px": PX, "corners": corners}))

if MODE == "board":
    # The board view's layers, from the film's last camera, so the film lands on them; sharper
    # than the film (about 1.5 image px a board px), as they stay on screen
    scene.render.resolution_percentage = 190
    set_camera(1.0)
    if PHONE:
        # The phone pans across the whole board: the same camera, its frame widened (lens
        # and shift only, so the film's last frame is an exact crop of these stills)
        bx, by, bw, bh = BOARD_STILL_PHONE
        width = bw * K / 100
        cam_data.lens = 36 * D1 / width
        cam_data.shift_x = (bd(bx + bw / 2, 0).x - T1.x) / width
        cam_data.shift_y = (bd(0, by + bh / 2).z - EYE_Z) / width
        scene.render.resolution_x, scene.render.resolution_y = bw * 2, bh * 2
        scene.render.resolution_percentage = 100
    bpy.context.view_layer.update()
    side_wall = [o for o in window_parts if o.name.startswith(("wall-", "mullion", "transom"))]

    LAYERS = [x for x in os.environ.get("LAYERS", "").split(",") if x]  # render only these

    def render(layer, visible, transparent=True):
        if LAYERS and layer not in LAYERS:
            return
        for o in everything + side_wall:
            o.visible_camera = o in visible and not o.name.startswith("glint")
        scene.render.film_transparent = transparent
        scene.render.filepath = str(OUT / f"{layer}{TAG}.png")
        bpy.ops.render.render(write_still=True)
        print("rendered", layer)

    # the lamp's own box and outline, in board px, for the site's click area and glow
    pts = []
    for o in lamp:
        for v in list(o.data.vertices)[::7]:
            pts.append(project(o.matrix_world @ v.co))
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    lb = (math.floor(min(xs)) - 6, math.floor(min(ys)) - 6, math.ceil(max(xs)) + 6, math.ceil(max(ys)) + 6)

    def hull(points):
        pts_ = sorted(set((round(x), round(y)) for x, y in points))

        def cross(o, a, b):
            return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
        lower, upper = [], []
        for p in pts_:
            while len(lower) >= 2 and cross(lower[-2], lower[-1], p) <= 0:
                lower.pop()
            lower.append(p)
        for p in reversed(pts_):
            while len(upper) >= 2 and cross(upper[-2], upper[-1], p) <= 0:
                upper.pop()
            upper.append(p)
        return lower[:-1] + upper[:-1]

    head = (986.49 + 233, 145.21, 5.77) if not PHONE else (378.19, 185.51, 4.56)  # desktop: 12 cm right (item 19)
    shade = project(B(head[0], head[1], head[2]))
    info = {"region": BOARD_R, "lamp_box": [lb[0], lb[1], lb[2] - lb[0], lb[3] - lb[1]],
            "lamp_hull": hull(pts), "lamp_shade": [round(shade[0], 1), round(shade[1], 1)]}
    (ROOM / f"board-view{'-phone' if PHONE else ''}.json").write_text(json.dumps(info))
    print("BOARDVIEW", json.dumps({k: v for k, v in info.items() if k != "lamp_hull"}))
    if os.environ.get("ONLY_INFO") == "1":
        raise SystemExit(0)

    render("board-wall", [wall] + side_wall, transparent=False)
    render("board-desk", desk_side)
    render("board-board", board_parts)
    render("board-cards", cards)
    # the lamp in its own box (it drifts most with the mouse, and is the lamp switch)
    scene.render.use_border = True
    scene.render.use_crop_to_border = True
    scene.render.border_min_x = (lb[0] - bx) / bw
    scene.render.border_max_x = (lb[2] - bx) / bw
    scene.render.border_min_y = 1 - (lb[3] - by) / bh
    scene.render.border_max_y = 1 - (lb[1] - by) / bh
    render("board-lamp", lamp)
    scene.render.use_border = False
