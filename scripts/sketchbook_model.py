"""The sketchbook (8 Dec, approved by Ananya: matte black, sticker layout C).

An A5 spiral sketchbook built at real size, in metres: matte black board covers, thirty sheets
of smooth, thick drawing paper, a steel spiral through punched holes on the left, and her four
"made by a human" pictures as die-cut vinyl stickers on the front cover, placed as in the
approved concept (docs/sketchbook-concept, layout C).

Only the closed book is rendered for the site (decided 8 Dec, so artworks can be added after
launch with no re-render): on the desk, and where it slides when a folder opens. The open book,
its pages and the page turn are drawn live in code. So the model's sheets are blank and always
thirty: the book's thickness never changes with the number of artworks. The open poses below
are kept as the reference the code version matches (PREVIEW=open puts the site's artworks,
public/sketchbook/artworks, on the pages for that).

Parts (all children of the empty "sketchbook", whose origin is the closed book's middle, on the desk):
  sketchbook-cover        front board, leaf 0, with the four sketchbook-sticker-* on it
  sketchbook-sheet-01..30 the sheets, leaves 1 to 30 (01 is the first page under the cover)
  sketchbook-back         back board
  sketchbook-wire         the spiral

Opening and turning: pose(root, turned, turning, t). Every leaf turns about the coil (riding
half a loop along it, as real spiral pages do); a turning sheet bends like paper, its free edge
lagging. The book rests on its coil, so the spine sits a few millimetres up, open or closed.

Use from the room:  import sketchbook_model; root = sketchbook_model.build(collection)
then place and scale the root (the room is 19.4 units a metre, as minimal_lamp.UNITS), and
pose(root, 0) (closed; the hover corner lift may use the cover's turn).

Run on its own (builds it, saves data/assets-source/models/sketchbook/sketchbook.blend):
  Blender -b --disable-autoexec -P scripts/sketchbook_model.py
  PREVIEW=1     first-look stills of it closed, alone   (.../sketchbook/preview/)
  PREVIEW=open  reference stills of it open, the site's artworks on the pages
  PREVIEW=film  a reference test: the cover opens, one page turns (.../preview/film/)
"""
import math
import os
import random
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Vector

ROOT = Path(__file__).resolve().parent.parent
STICKERS = ROOT / "data" / "assets-source" / "stickers" / "sketchbook"
ARTWORKS = ROOT / "public" / "sketchbook" / "artworks"   # the site's artworks (one folder each)
OUT = ROOT / "data" / "assets-source" / "models" / "sketchbook"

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


def mat_art(path):
    """A drawing on a right-hand page, edge to edge. The page pictures carry the concept's paper
    colour; this evens it to the model's paper so white areas match the page edge."""
    m, b, nt = _principled(f"sketchbook-page-{Path(path).stem}")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(str(path), check_existing=True)
    tex.interpolation = "Cubic"
    tex.extension = "EXTEND"
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.blend_type = "MULTIPLY"
    mix.inputs["Factor"].default_value = 1.0
    nt.links.new(tex.outputs["Color"], mix.inputs["A"])
    mix.inputs["B"].default_value = (0.935, 0.976, 1.03, 1)
    nt.links.new(mix.outputs["Result"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.9
    b.inputs["Specular IOR Level"].default_value = 0.25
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
COIL_R = T / 2 + 2.4 * MM
XC = HOLE_X - (COIL_R + math.sqrt(COIL_R ** 2 - (T / 2) ** 2)) / 2   # the coil's middle (book x)
ZC = T / 2                                                           # ... and height
LIFT = COIL_R - T / 2 + WIRE_D / 2     # on the desk the book rests on its coil: the spine sits this high
CURL = 0.9                             # a turning sheet's free edge lags its spine by up to this (radians)


def _outline(w, h, r, seg=6):
    """Rounded rectangle, corner at (0, 0), going round anticlockwise."""
    pts = []
    for cx, cy, a0 in ((w - r, r, -90), (w - r, h - r, 0), (r, h - r, 90), (r, r, 180)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def _slab(name, thick, holes, materials, cuts=0.0):
    """A sheet or board: rounded rectangle, thick, with the punched holes. A sheet gets lines
    across it every `cuts` metres, so it can bend as it turns. Faces facing up take the second
    material (a sheet's drawing), the rest the first."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    verts = [bm.verts.new((x, y, 0)) for x, y in _outline(W, H, CORNER_R)]
    face = bm.faces.new(verts)
    bmesh.ops.extrude_face_region(bm, geom=[face])
    top = [v for v in bm.verts if v.co.z == 0 and v not in verts]
    for v in top:
        v.co.z = thick
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if cuts:
        x = cuts
        while x < W - cuts / 2:
            bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(x, 0, 0), plane_no=(1, 0, 0))
            x += cuts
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
    me = ob.data
    me.materials.clear()
    for m in materials:
        me.materials.append(m)
    for p in me.polygons:
        p.material_index = 1 if (len(materials) > 1 and p.normal.z > 0.5) else 0
    uv = me.uv_layers.new(name="page")
    for lp in me.loops:
        co = me.vertices[lp.vertex_index].co
        uv.data[lp.index].uv = (co.x / W, co.y / H)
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


def _wire():
    """One continuous coil: round, centred just outside the spine, passing through every hole
    (its outermost, upright part is at the holes), the cut ends by the spine."""
    ys = _hole_ys()
    cu = bpy.data.curves.new("sketchbook-wire", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = WIRE_D / 2
    cu.bevel_resolution = 5
    sp = cu.splines.new("POLY")
    steps = 72
    a0, a1 = -math.pi * 0.55, (len(ys) - 1) * 2 * math.pi + math.pi * 0.55
    n = int((a1 - a0) / (2 * math.pi) * steps)
    sp.points.add(n)
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n
        sp.points[i].co = (XC + COIL_R * math.cos(a), ys[0] + PITCH * a / (2 * math.pi), ZC + COIL_R * math.sin(a), 1)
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


# ---------- turning: every leaf (the cover, then each sheet) turns about the coil ----------
CENTRE = Matrix.Translation((-W / 2, -H / 2, 0))   # book coords (spine edge at x 0) to the root's
_TILT = math.atan2(LIFT, W - XC)
REST_R = Matrix.Translation((W, 0, 0)) @ Matrix.Rotation(_TILT, 4, "Y") @ Matrix.Translation((-W, 0, 0))
_PL = 2 * XC - W   # the far edge of a turned leaf, lying on the left
REST_L = Matrix.Translation((_PL, 0, 0)) @ Matrix.Rotation(-_TILT, 4, "Y") @ Matrix.Translation((-_PL, 0, 0))


def _turn(angle):
    """Turned by `angle` (0 lying right, pi lying left, over the top) about the coil. Riding the
    coil round, a leaf also slides half a loop along the spine: that is why the turned pages of
    a real spiral book sit a little higher than the ones still to turn."""
    return (Matrix.Translation((0, PITCH / 2 * angle / math.pi, 0))
            @ Matrix.Translation((XC, 0, ZC)) @ Matrix.Rotation(-angle, 4, "Y") @ Matrix.Translation((-XC, 0, -ZC)))


def _ease(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def _base(ob):
    return Matrix([ob["base"][i * 4:(i + 1) * 4] for i in range(4)])


def _bend(ob, angle, curl):
    """Bends a turning sheet like paper: rigid between the spine and its holes, then curving,
    so its free edge lags behind. Arc length kept, so the sheet never stretches."""
    flat = bpy.data.meshes[ob["flat"]]
    me = ob.data
    B = _base(ob)
    Bi = B.inverted()
    zi = B.translation.z
    ca, sa = math.cos(angle), math.sin(angle)
    px, pz = XC + (HOLE_X - XC) * ca - (zi - ZC) * sa, ZC + (HOLE_X - XC) * sa + (zi - ZC) * ca
    smax = W - HOLE_X
    k = curl / smax
    shift = PITCH / 2 * angle / math.pi
    for v, vf in zip(me.vertices, flat.vertices):
        p = B @ vf.co
        s, dz = p.x - HOLE_X, p.z - zi
        if s <= 0 or k < 1e-6:
            phi = angle
            x, z = px + s * ca, pz + s * sa
        else:
            phi = angle - k * s
            x = px + (sa - math.sin(phi)) / k
            z = pz + (math.cos(phi) - ca) / k
        x, z = x - dz * math.sin(phi), z + dz * math.cos(phi)
        v.co = Bi @ Vector((x, p.y + shift, z))
    me.update()


def pose(root, turned=0, turning=None, t=0.0):
    """Lays the book open: `turned` leaves lie on the left (0 closed; 1 the cover open on the
    first drawing; k the cover and k-1 sheets). `turning`: the leaf part way over, t from 0
    (still on the right) to 1 (laid left). The pages and stack stay as they are, so the room can
    render any moment of opening and turning."""
    for ob in root.children_recursive:
        if "leaf" in ob:
            k = ob["leaf"]
            if k == turning:
                e = _ease(t)
                angle = math.pi * e
            else:
                angle = math.pi if k < turned else 0.0
            if "flat" in ob:
                if k == turning and 0 < angle < math.pi:
                    _bend(ob, angle, CURL * math.sin(math.pi * e))
                    m = Matrix.Translation((0, 0, LIFT)) @ _base(ob)
                else:
                    for v, vf in zip(ob.data.vertices, bpy.data.meshes[ob["flat"]].vertices):
                        v.co = vf.co
                    ob.data.update()
                    m = _turn(angle) @ _base(ob)
            else:
                m = _turn(angle) @ _base(ob)
            if angle <= 1e-6:
                m = REST_R @ m
            elif angle >= math.pi - 1e-6:
                m = REST_L @ m
            elif "flat" not in ob or k != turning:
                m = Matrix.Translation((0, 0, LIFT)) @ m
            ob.matrix_basis = CENTRE @ m
        elif "base" in ob:   # the back board and the coil stay put
            m = _base(ob)
            ob.matrix_basis = CENTRE @ ((REST_R @ m) if ob.name.startswith("sketchbook-back") else Matrix.Translation((0, 0, LIFT)) @ m)


def build(collection=None, seed=8, pages=()):
    """Builds the sketchbook lying closed on z = 0, its middle at the origin. Returns the root
    empty; pose(root, ...) opens it. `pages`: pictures for the right-hand pages, in order, for
    reference stills only; the site's renders leave them blank (the site draws the pages)."""
    rnd = random.Random(seed)
    scene = bpy.context.scene
    holes = _holes_cutter()
    paper, cover_m, wire_m = mat_paper(), mat_cover(), mat_wire()
    root = bpy.data.objects.new("sketchbook", None)
    scene.collection.objects.link(root)
    parts = []

    def keep(ob, base, leaf=None):
        ob["base"] = [base[i][j] for i in range(4) for j in range(4)]
        if leaf is not None:
            ob["leaf"] = leaf
        ob.parent = root
        parts.append(ob)

    back = _slab("sketchbook-back", BOARD_T, holes, [cover_m])
    keep(back, Matrix.Identity(4))

    sheet = _slab("sketchbook-sheet", SHEET_T, holes, [paper, paper], cuts=3.5 * MM)
    flat = sheet.data
    flat.name = "sketchbook-sheet-flat"
    flat.use_fake_user = True
    for k in range(1, SHEETS + 1):           # leaf 1 is the top sheet, the first page under the cover
        o = bpy.data.objects.new(f"sketchbook-sheet-{k:02d}", flat.copy())
        o.data.name = o.name
        scene.collection.objects.link(o)
        if k <= len(pages):
            o.data.materials[1] = mat_art(pages[k - 1])
        o["flat"] = flat.name
        # a stack is never perfectly square: each sheet sits a fraction of a millimetre out,
        # so a few edges show beyond the covers at the right and bottom (approved 7 Dec)
        z = BOARD_T + (SHEETS - k) * (SHEET_T + SHEET_GAP)
        base = (Matrix.Translation((rnd.uniform(0.0, 0.9) * MM, -rnd.uniform(0.0, 0.9) * MM, z))
                @ Matrix.Rotation(math.radians(rnd.uniform(-0.12, 0.12)), 4, "Z"))
        keep(o, base, leaf=k)
    bpy.data.objects.remove(sheet)

    cover = _slab("sketchbook-cover", BOARD_T, holes, [cover_m])
    keep(cover, Matrix.Translation((0, 0, BOARD_T + STACK_T)), leaf=0)
    for ob in (back, cover):
        bev = ob.modifiers.new("soft edge", "BEVEL")
        bev.width = 0.25 * MM
        bev.segments = 2
        bev.limit_method = "ANGLE"

    wire = _wire()
    wire.data.materials.append(wire_m)
    keep(wire, Matrix.Identity(4))
    bpy.data.objects.remove(holes)

    pose(root, 0)
    bpy.context.view_layer.update()
    cover_top = BOARD_T + STACK_T + BOARD_T
    for k, (name, left, top, width, turn) in enumerate(LAYOUT_C):
        st = _sticker(name, left, top, width, turn, cover_top, k)
        st.matrix_world = root.matrix_world @ CENTRE @ REST_R @ st.matrix_world
        st.parent = cover
        st.matrix_parent_inverse = cover.matrix_world.inverted()
    root["pages"] = len(pages)
    if collection is not None and collection != scene.collection:
        for ob in [root] + list(root.children_recursive):
            collection.objects.link(ob)
            scene.collection.objects.unlink(ob)
    return root


# ---------- on its own: save it, and a first look ----------
def _setup():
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
    sun_d.energy = 3.2
    sun_d.color = (1.0, 0.9, 0.74)
    sun_d.angle = math.radians(14)
    sun = bpy.data.objects.new("sun", sun_d)
    scene.collection.objects.link(sun)
    sun.rotation_euler = (math.radians(42), 0, math.radians(58))


def _shoot(path, c):
    scene = bpy.context.scene
    cd = bpy.data.cameras.new("cam")
    if "ortho" in c:
        cd.type = "ORTHO"
        cd.ortho_scale = c["ortho"]
    else:
        cd.lens = c["lens"]
    cam = bpy.data.objects.new("cam", cd)
    scene.collection.objects.link(cam)
    cam.location = c["loc"]
    if "look" in c:
        d = Vector(c["look"]) - Vector(c["loc"])
        cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam
    scene.render.resolution_x, scene.render.resolution_y = c["res"]
    scene.render.resolution_percentage = c.get("pct", 100)
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(cam)


def _preview(root, what):
    _setup()
    out = OUT / "preview"
    out.mkdir(parents=True, exist_ok=True)
    if what == "1":   # closed, at the slight turn it has in the concept
        root.rotation_euler.z = math.radians(-3)
        _shoot(out / "top.png", dict(ortho=0.27, loc=(0, 0, 1.0), res=(1000, 1100)))
        _shoot(out / "angle.png", dict(lens=60, loc=(0.36, -0.42, 0.30), look=(0.0, -0.005, 0.0), res=(1400, 1000)))
        _shoot(out / "spine.png", dict(lens=95, loc=(-0.17, -0.2, 0.11), look=(-0.07, -0.06, 0.004), res=(1400, 1000)))
        return
    # open: straight down on the spiral (as the site's open view), and at an angle
    sx = XC - W / 2
    top = dict(ortho=0.36, loc=(sx, 0.004, 1.0), res=(1400, 1000))
    side = dict(lens=55, loc=(sx + 0.30, -0.46, 0.34), look=(sx, -0.01, 0.0), res=(1400, 1000))
    if what == "open":
        for name, args in (("cover-turning", dict(turned=0, turning=0, t=0.5)), ("open-1", dict(turned=1)),
                           ("page-turning", dict(turned=1, turning=1, t=0.32)), ("open-3", dict(turned=3))):
            pose(root, **args)
            _shoot(out / f"{name}.png", top)
            if name in ("open-1", "page-turning"):
                _shoot(out / f"{name}-angle.png", side)
    elif what == "film":   # a test: the cover opens, then one page turns (12 frames a second)
        fdir = out / "film"
        fdir.mkdir(exist_ok=True)
        frames = [dict(turned=0)] * 3
        frames += [dict(turned=0, turning=0, t=i / 8) for i in range(1, 8)] + [dict(turned=1)] * 5
        frames += [dict(turned=1, turning=1, t=i / 8) for i in range(1, 8)] + [dict(turned=2)] * 5
        small = dict(top, res=(840, 600))
        for i, args in enumerate(frames):
            pose(root, **args)
            _shoot(fdir / f"{i:03d}.png", small)


if __name__ == "__main__":
    bpy.ops.wm.read_factory_settings(use_empty=True)
    what = os.environ.get("PREVIEW")
    root = build(pages=sorted(ARTWORKS.glob("*/image.*")) if what in ("open", "film") else ())
    OUT.mkdir(parents=True, exist_ok=True)
    if what:
        _preview(root, what)
        pose(root, 0)
        root.rotation_euler.z = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT / "sketchbook.blend"))
    print("saved", OUT / "sketchbook.blend")
