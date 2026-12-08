"""The sketchbook (8 Dec, approved by Ananya: matte black, sticker layout C).

An A5 spiral sketchbook built at real size, in metres: matte black board covers, about thirty
sheets of smooth, thick drawing paper, a steel spiral through punched holes on the left, and
her four "made by a human" pictures as die-cut vinyl stickers on the front cover, placed as in
the approved concept (docs/sketchbook-concept, layout C).

Parts (all children of the empty "sketchbook", whose origin is the book's middle, on the desk):
  sketchbook-cover       front board (its own object, so it can open about the spiral)
  sketchbook-pages       the sheets, joined
  sketchbook-back        back board
  sketchbook-wire        the spiral
  sketchbook-sticker-*   the four stickers, children of the front cover

Use from the room:  import sketchbook_model; root = sketchbook_model.build(collection)
then place and scale the root (the room is 19.4 units a metre, as minimal_lamp.UNITS).

Run on its own (builds it, saves assets-source/models/sketchbook/sketchbook.blend and, with
PREVIEW=1, renders a few first-look stills of it alone into .../sketchbook/preview/):
  Blender -b --disable-autoexec -P scripts/sketchbook_model.py
"""
import math
import os
import random
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Vector

ROOT = Path(__file__).resolve().parent.parent
STICKERS = ROOT / "assets-source" / "stickers" / "sketchbook"
OUT = ROOT / "assets-source" / "models" / "sketchbook"

MM = 0.001
W, H = 148 * MM, 210 * MM          # A5
BOARD_T = 1.8 * MM                  # cover board
SHEET_T = 0.26 * MM                 # about 250 gsm drawing paper
SHEET_GAP = 0.015 * MM              # air between sheets, so the stack's edge reads as sheets
SHEETS = 30
CORNER_R = 1.6 * MM                 # gently rounded corners
HOLE_D = 4.5 * MM
HOLE_X = 6.5 * MM                   # hole centre from the spine edge
PITCH = 8.47 * MM                   # 3:1 coil, one loop every 8.47 mm
WIRE_D = 1.0 * MM
STACK_T = SHEETS * (SHEET_T + SHEET_GAP)
T = 2 * BOARD_T + STACK_T           # whole book, about 12 mm

# Layout C from the concept (docs/sketchbook-concept/index.html): concept px on a 451 px wide
# cover, [picture, left, top, width, turn (deg, clockwise on screen)], later ones on top.
CONCEPT_W = 451
LAYOUT_C = [
    ("created-with-human-intelligence", 196, 352, 176, -6),
    ("no-ai-art", 316, 300, 112, 13),
    ("proudly-made-human-intelligence", 130, 468, 142, 9),
    ("no-ai-brain-power", 286, 468, 134, -4),
]


# ---------- materials ----------
def _principled(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    return m, m.node_tree.nodes["Principled BSDF"], m.node_tree


def mat_cover():
    """Matte black board: no shine, only a broad soft sheen at grazing light, and the faintest
    unevenness so it doesn't look like plastic (not a texture you can see)."""
    m, b, nt = _principled("sketchbook-matte-black")
    b.inputs["Base Color"].default_value = (0.0075, 0.007, 0.0066, 1)
    b.inputs["Roughness"].default_value = 0.9
    b.inputs["Specular IOR Level"].default_value = 0.18
    tex = nt.nodes.new("ShaderNodeTexNoise")
    tex.inputs["Scale"].default_value = 900.0
    tex.inputs["Detail"].default_value = 2.0
    coord = nt.nodes.new("ShaderNodeTexCoord")
    nt.links.new(coord.outputs["Object"], tex.inputs["Vector"])
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.02
    nt.links.new(tex.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m


def mat_paper():
    """Smooth, thick, natural white drawing paper (rejected 7 Dec: a rough, bumpy paper)."""
    m, b, _ = _principled("sketchbook-paper")
    b.inputs["Base Color"].default_value = (0.87, 0.85, 0.80, 1)
    b.inputs["Roughness"].default_value = 0.92
    b.inputs["Specular IOR Level"].default_value = 0.25
    b.inputs["Subsurface Weight"].default_value = 0.05
    b.inputs["Subsurface Radius"].default_value = (0.4 * MM, 0.35 * MM, 0.3 * MM)
    return m


def mat_wire():
    m, b, _ = _principled("sketchbook-wire")
    b.inputs["Base Color"].default_value = (0.6, 0.6, 0.62, 1)
    b.inputs["Metallic"].default_value = 1.0
    b.inputs["Roughness"].default_value = 0.32
    return m


def mat_sticker(name):
    """Printed vinyl: a soft satin, a little shinier than the matte board around it."""
    m, b, nt = _principled(f"sketchbook-sticker-{name}")
    img = bpy.data.images.load(str(STICKERS / f"{name}.png"), check_existing=True)
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    tex.interpolation = "Cubic"
    nt.links.new(tex.outputs["Color"], b.inputs["Base Color"])
    nt.links.new(tex.outputs["Alpha"], b.inputs["Alpha"])
    b.inputs["Roughness"].default_value = 0.42
    b.inputs["Specular IOR Level"].default_value = 0.4
    if hasattr(m, "surface_render_method"):
        m.surface_render_method = "DITHERED"
    return m


# ---------- shapes ----------
def _outline(w, h, r, seg=6):
    """Rounded rectangle, corner at (0, 0), going round anticlockwise."""
    pts = []
    for cx, cy, a0 in ((w - r, r, -90), (w - r, h - r, 0), (r, h - r, 90), (r, r, 180)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def _slab(name, thick, holes, material):
    """A sheet or board: rounded rectangle, thick, with the punched holes."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    verts = [bm.verts.new((x, y, 0)) for x, y in _outline(W, H, CORNER_R)]
    face = bm.faces.new(verts)
    bmesh.ops.extrude_face_region(bm, geom=[face])
    top = [v for v in bm.verts if v.co.z == 0 and v not in verts]
    for v in top:
        v.co.z = thick
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    mod = ob.modifiers.new("holes", "BOOLEAN")
    mod.operation = "DIFFERENCE"
    mod.solver = "EXACT"
    mod.object = holes
    bpy.context.view_layer.objects.active = ob
    with bpy.context.temp_override(object=ob, active_object=ob):
        bpy.ops.object.modifier_apply(modifier="holes")
    # the hole cut leaves an empty material slot first: clear it, or the faces render plain white
    ob.data.materials.clear()
    ob.data.materials.append(material)
    for p in ob.data.polygons:
        p.material_index = 0
    return ob


def _hole_ys():
    n = int((H - 12 * MM) // PITCH) + 1
    y0 = (H - (n - 1) * PITCH) / 2
    return [y0 + i * PITCH for i in range(n)]


def _holes_cutter():
    bm = bmesh.new()
    for y in _hole_ys():
        bmesh.ops.create_cone(bm, cap_ends=True, segments=20, radius1=HOLE_D / 2, radius2=HOLE_D / 2,
                              depth=T * 4, matrix=Matrix.Translation((HOLE_X, y, T / 2)))
    me = bpy.data.meshes.new("sketchbook-holes")
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new("sketchbook-holes", me)
    bpy.context.scene.collection.objects.link(ob)
    ob.hide_render = True
    ob.hide_viewport = True
    return ob


COIL_R = T / 2 + 2.4 * MM


def _wire():
    """One continuous coil: round, centred just outside the spine, passing through every hole
    (its outermost, upright part is at the holes), the ends tucked back in."""
    r = COIL_R
    ys = _hole_ys()
    # the coil crosses the whole stack inside the hole: its x across the stack is centred on it
    xc = HOLE_X - (r + math.sqrt(r * r - (T / 2) ** 2)) / 2
    cu = bpy.data.curves.new("sketchbook-wire", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = WIRE_D / 2
    cu.bevel_resolution = 5
    sp = cu.splines.new("POLY")
    steps = 72
    a0, a1 = -math.pi * 0.55, (len(ys) - 1) * 2 * math.pi + math.pi * 0.55   # cut ends sit over the cover, by the spine
    n = int((a1 - a0) / (2 * math.pi) * steps)
    sp.points.add(n)
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n
        sp.points[i].co = (xc + r * math.cos(a), ys[0] + PITCH * a / (2 * math.pi), T / 2 + r * math.sin(a), 1)
    ob = bpy.data.objects.new("sketchbook-wire", cu)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def _sticker(name, left, top, width, turn, cover_top, k):
    s = W / CONCEPT_W
    size = width * s
    cx, cy = (left + width / 2) * s, H - (top + width / 2) * s
    me = bpy.data.meshes.new(f"sketchbook-sticker-{name}")
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=size / 2)
    uv = bm.loops.layers.uv.new()
    for f in bm.faces:
        for lp in f.loops:
            lp[uv].uv = (lp.vert.co.x / size + 0.5, lp.vert.co.y / size + 0.5)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat_sticker(name))
    ob = bpy.data.objects.new(f"sketchbook-sticker-{name}", me)
    bpy.context.scene.collection.objects.link(ob)
    ob.matrix_world = Matrix.Translation((cx, cy, cover_top + (0.06 + 0.05 * k) * MM)) @ Matrix.Rotation(math.radians(-turn), 4, "Z")
    return ob


def build(collection=None, seed=8):
    """Builds the closed sketchbook lying on z = 0, middle at the origin. Returns the root empty."""
    rnd = random.Random(seed)
    scene = bpy.context.scene
    holes = _holes_cutter()
    paper, cover_m, wire_m = mat_paper(), mat_cover(), mat_wire()

    back = _slab("sketchbook-back", BOARD_T, holes, cover_m)

    sheet = _slab("sketchbook-sheet", SHEET_T, holes, paper)
    sheets = []
    for i in range(SHEETS):
        o = sheet.copy()
        o.data = sheet.data.copy()
        scene.collection.objects.link(o)
        # a stack is never perfectly square: each sheet sits a fraction of a millimetre out,
        # so a few edges show beyond the covers at the right and bottom (approved 7 Dec)
        o.location = (rnd.uniform(0.0, 0.9) * MM, -rnd.uniform(0.0, 0.9) * MM, BOARD_T + i * (SHEET_T + SHEET_GAP))
        o.rotation_euler.z = math.radians(rnd.uniform(-0.12, 0.12))
        sheets.append(o)
    bpy.data.objects.remove(sheet)
    with bpy.context.temp_override(active_object=sheets[0], selected_editable_objects=sheets):
        bpy.ops.object.join()
    pages = sheets[0]
    pages.name = pages.data.name = "sketchbook-pages"

    cover = _slab("sketchbook-cover", BOARD_T, holes, cover_m)
    cover.location.z = BOARD_T + STACK_T
    for ob in (back, cover):
        bev = ob.modifiers.new("soft edge", "BEVEL")
        bev.width = 0.25 * MM
        bev.segments = 2
        bev.limit_method = "ANGLE"

    wire = _wire()
    wire.data.materials.append(wire_m)

    bpy.data.objects.remove(holes)
    root = bpy.data.objects.new("sketchbook", None)
    scene.collection.objects.link(root)
    bpy.context.view_layer.update()   # so each part's matrix_world holds the place just given it
    # the coil is rounder than the book is thick, so on the desk the book rests on the coil and
    # its far edge: the spine side sits a hair higher (common sense, as a real one lies)
    xc = HOLE_X - (COIL_R + math.sqrt(COIL_R ** 2 - (T / 2) ** 2)) / 2
    lift = COIL_R - T / 2 + WIRE_D / 2
    tilt = math.atan2(lift, W - xc)
    rest = Matrix.Translation((W, 0, 0)) @ Matrix.Rotation(tilt, 4, "Y") @ Matrix.Translation((-W, 0, 0))
    centre = Matrix.Translation((-W / 2, -H / 2, 0)) @ rest
    for ob in (back, pages, cover, wire):
        ob.matrix_world = centre @ ob.matrix_world
        ob.parent = root
        ob.matrix_parent_inverse = Matrix.Identity(4)
    cover_top = BOARD_T + STACK_T + BOARD_T
    bpy.context.view_layer.update()
    for k, (name, left, top, width, turn) in enumerate(LAYOUT_C):
        st = _sticker(name, left, top, width, turn, cover_top, k)
        st.matrix_world = centre @ st.matrix_world
        st.parent = cover
        st.matrix_parent_inverse = cover.matrix_world.inverted()
    if collection is not None and collection != scene.collection:
        for ob in [root, back, pages, cover, wire] + list(cover.children):
            collection.objects.link(ob)
            scene.collection.objects.unlink(ob)
    return root


# ---------- on its own: save it, and a first look ----------
def _preview(root):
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
    scene.cycles.samples = int(os.environ.get("SAMPLES", "96"))
    scene.cycles.use_denoising = True
    scene.view_settings.view_transform = "Standard"   # as the room
    scene.view_settings.exposure = 0.6
    scene.render.film_transparent = False

    world = bpy.data.worlds.new("first-look")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.62, 0.58, 0.52, 1)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.55
    scene.world = world

    # a plain warm desk-coloured ground, so the book is judged on its own
    bpy.ops.mesh.primitive_plane_add(size=2.0)
    ground = bpy.context.active_object
    gm, gb, _ = _principled("ground")
    gb.inputs["Base Color"].default_value = (0.30, 0.17, 0.09, 1)
    gb.inputs["Roughness"].default_value = 0.6
    ground.data.materials.append(gm)

    # warm, soft sun from the lower right (as the room's window), soft-edged shadows
    sun_d = bpy.data.lights.new("sun", "SUN")
    sun_d.energy = 4.2
    sun_d.color = (1.0, 0.9, 0.74)
    sun_d.angle = math.radians(14)
    sun = bpy.data.objects.new("sun", sun_d)
    scene.collection.objects.link(sun)
    sun.rotation_euler = (math.radians(42), 0, math.radians(58))

    root.rotation_euler.z = math.radians(-3)   # the slight turn it has in the concept
    cams = {
        "top": dict(ortho=0.27, loc=(0, 0, 1.0), rot=(0, 0, 0), res=(1000, 1100)),
        "angle": dict(lens=60, loc=(0.36, -0.42, 0.30), look=(0.0, -0.005, 0.0), res=(1400, 1000)),
        "spine": dict(lens=95, loc=(-0.17, -0.2, 0.11), look=(-0.07, -0.06, 0.004), res=(1400, 1000)),
    }
    out = OUT / "preview"
    out.mkdir(parents=True, exist_ok=True)
    for name, c in cams.items():
        cd = bpy.data.cameras.new(name)
        if "ortho" in c:
            cd.type = "ORTHO"
            cd.ortho_scale = c["ortho"]
        else:
            cd.lens = c["lens"]
        cam = bpy.data.objects.new(name, cd)
        scene.collection.objects.link(cam)
        cam.location = c["loc"]
        if "look" in c:
            d = Vector(c["look"]) - Vector(c["loc"])
            cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        else:
            cam.rotation_euler = c["rot"]
        scene.camera = cam
        scene.render.resolution_x, scene.render.resolution_y = c["res"]
        scene.render.filepath = str(out / f"{name}.png")
        bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    root = build()
    OUT.mkdir(parents=True, exist_ok=True)
    if os.environ.get("PREVIEW") == "1":
        _preview(root)
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT / "sketchbook.blend"))
    print("saved", OUT / "sketchbook.blend")
