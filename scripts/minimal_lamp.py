"""The second lamp to try (3 Dec): "Modern minimal desk lamp" (CGTrader, free, no credit
needed), data/assets-source/models/minimal-lamp/Lamp.blend. A bent wire frame (12 x 17 cm on the
desk), a cone shade on a ball joint, 35 cm tall: modelled at real size, so it is used 1:1.
It comes bright orange (its texture isn't in the file); here it is black, as agreed.

The model's shade faces -y. Its shade, bulb and ball joint can tip down about the joint
(TILT degrees more than modelled), so the night light reaches the desk round the lamp too.
Same call as lamp_model.add_lamp: returns (parts, head, aim).
"""
import math
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Vector

MODEL = Path(__file__).resolve().parent.parent / "data" / "assets-source" / "models" / "minimal-lamp" / "Lamp.blend"
UNITS = 19.4  # Blender units a metre (19.4 px a cm, 100 px a unit)
JOINT = Vector((0.001, 0.006, 0.279))  # the ball joint under the shade, model metres
SHADE_DOWN = 20.0  # the shade as modelled points this far below level (deg), roughly
TILT = 25.0  # tip the shade down this much more

# Ananya's layout editor (3 Dec): the whole lamp moved, turned clockwise on screen and resized
# about the middle of its layout box. Scene px (desk px; the phone's in phone px, times PK).
_K = 362 / 488
# 3 Dec (change list item 19): 12 cm (233 px) further right on the desk, so in the board view
# it overlaps the board less
EDIT_DESK = dict(c=(1145.15, 62.7), to=(1193.15 + 233, -79.35), turn=24.0, scale=1.22)
EDIT_PHONE = dict(c=(330 - 60.85 * _K, 58 - 37.3 * _K), to=(350.8, -21.7), turn=41.0, scale=1.0)


def edit_matrix(edit, k=1.0):
    """The editor's move as a matrix in Blender units (k: phone px to desk px)."""
    if not edit:
        return Matrix.Identity(4)
    cx, cy = edit["c"][0] * k, edit["c"][1] * k
    tx, ty = edit["to"][0] * k, edit["to"][1] * k
    return (Matrix.Translation(Vector((tx / 100, -ty / 100, 0)))
            @ Matrix.Rotation(math.radians(-edit["turn"]), 4, "Z")
            @ Matrix.Scale(edit["scale"], 4)
            @ Matrix.Translation(Vector((-cx / 100, cy / 100, 0))))


def _black():
    m = bpy.data.materials.new("minimal-lamp-black")
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (0.012, 0.012, 0.013, 1)
    b.inputs["Roughness"].default_value = 0.38
    b.inputs["Metallic"].default_value = 0.6
    return m


def add_lamp(base_px, aim_px, night=False, tilt=TILT, edit=None):
    with bpy.data.libraries.load(str(MODEL), link=False) as (src, dst):
        dst.objects = [n for n in src.objects if n == "Table"]
    src_obj = dst.objects[0]
    me = src_obj.data.copy()
    mw = src_obj.matrix_basis.copy()  # its own 0.01 scale (matrix_world is not set until linked)

    # which loose pieces belong to the shade: everything above the frame's top (23.6 cm)
    bm = bmesh.new()
    bm.from_mesh(me)
    bm.verts.ensure_lookup_table()
    seen, shade_verts = set(), set()
    bulb_pts = []
    for v in bm.verts:
        if v.index in seen:
            continue
        stack, isl = [v], []
        seen.add(v.index)
        while stack:
            a = stack.pop()
            isl.append(a)
            for e in a.link_edges:
                o = e.other_vert(a)
                if o.index not in seen:
                    seen.add(o.index)
                    stack.append(o)
        pts = [mw @ x.co for x in isl]
        lo = min(p.z for p in pts)
        if lo > 0.25:  # shade, bulb, ball (not the frame, nor the knuckle below the ball)
            shade_verts |= {x.index for x in isl}
            if len(isl) == 457:  # the bulb socket inside the shade
                bulb_pts = pts

    # place: 1:1, turned so the shade (-y) faces the aim, the frame's middle at base_px
    bx, by = base_px
    ax, ay = aim_px
    turn = math.atan2(-(ay - by), ax - bx)
    rot = Matrix.Rotation(turn + math.pi / 2, 4, "Z")
    place = edit @ Matrix.Translation(Vector((bx / 100, -by / 100, 0))) @ rot @ Matrix.Scale(UNITS, 4) if edit is not None else Matrix.Translation(Vector((bx / 100, -by / 100, 0))) @ rot @ Matrix.Scale(UNITS, 4)
    tip = Matrix.Translation(JOINT) @ Matrix.Rotation(math.radians(tilt), 4, "X") @ Matrix.Translation(-JOINT)
    for v in bm.verts:
        w = mw @ v.co
        if v.index in shade_verts:
            w = tip @ w
        v.co = place @ w
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new("minimal-lamp", me)
    bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.clear()
    ob.data.materials.append(_black())
    for poly in ob.data.polygons:
        poly.use_smooth = True

    # the light: from the bulb, along the shade's axis
    bulb = sum(bulb_pts, Vector()) / len(bulb_pts) if bulb_pts else JOINT + Vector((0, -0.04, 0.03))
    bulb = place @ (tip @ bulb)
    down = math.radians(SHADE_DOWN + tilt)
    axis = (place.to_3x3() @ Vector((0, -math.cos(down), -math.sin(down)))).normalized()
    bulb = bulb + axis * (0.07 * UNITS)  # at the shade's opening, so the socket and shade don't block the light
    t = bulb.z / -axis.z if axis.z < 0 else 0
    hit = bulb + axis * t
    parts = [ob]
    if night:  # the bulb glows inside the shade when the lamp is on (change list item 16)
        parts.append(add_bulb(bulb - axis * (0.035 * UNITS)))
    head = (bulb.x * 100, -bulb.y * 100, bulb.z)
    aim = (hit.x * 100, -hit.y * 100, 0)
    print("LAMP head", tuple(round(v, 2) for v in head), "aim", tuple(round(v, 1) for v in aim))
    return parts, head, aim


def add_bulb(at):
    """A small warm bulb, glowing (3 Dec): seen inside the shade, and lighting it from inside.
    It casts no shadow, so the lamp's light (just past it, at the shade's opening) is not blocked."""
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.021 * UNITS, location=at, segments=32, ring_count=16)
    ob = bpy.context.object
    ob.name = "minimal-lamp-bulb"
    m = bpy.data.materials.new("bulb-glow")
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        if n.type != "OUTPUT_MATERIAL":
            nt.nodes.remove(n)
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (1.0, 0.78, 0.5, 1)
    em.inputs["Strength"].default_value = 28.0
    nt.links.new(em.outputs["Emission"], nt.nodes["Material Output"].inputs["Surface"])
    ob.data.materials.append(m)
    ob.visible_shadow = False
    for poly in ob.data.polygons:
        poly.use_smooth = True
    return ob


def night_lights(collection, head, aim, spill_aim):
    """The lamp on (3 Dec, change list item 17): head, aim, spill_aim are points in Blender units.
    The pool: a wide, soft spot down through the shade's opening. The spill: the light a real
    lamp scatters round the room, falling back onto the wall and the notice board; very soft
    and casting no shadows (scattered light has none to speak of)."""
    warm = (1.0, 0.85, 0.66)  # warm white bulb, about 3200K: blue paper keeps its colour
    spot = bpy.data.objects.new("lamp-light", bpy.data.lights.new("lamp-light", "SPOT"))
    spot.data.energy = 1800  # an evening lamp, bright enough that the tab labels read
    spot.data.color = warm
    spot.data.spot_size = math.radians(float(__import__("os").environ.get("SPOT_DEG", "150")))  # 150 (16 Dec, change 28: one night light everywhere, the desk's own; the darker 105 of 4 Dec is not used)
    spot.data.spot_blend = 1.0
    spot.data.shadow_soft_size = 0.35
    spot.location = head
    spot.rotation_euler = (aim - head).to_track_quat("-Z", "Y").to_euler()
    spill = bpy.data.objects.new("lamp-spill", bpy.data.lights.new("lamp-spill", "SPOT"))
    spill.data.energy = float(__import__("os").environ.get("SPILL", "750"))
    spill.data.color = warm
    spill.data.spot_size = math.radians(150)
    spill.data.spot_blend = 1.0
    spill.data.shadow_soft_size = 2.0
    spill.data.use_shadow = False
    spill.location = head
    spill.rotation_euler = (spill_aim - head).to_track_quat("-Z", "Y").to_euler()
    # 4 Dec (Ananya: "a little bit more shadow to this left edge" at night): part of the even
    # room fill (the world, 0.16 to 0.10 in the render scripts) now comes as light bouncing
    # off the wall and ceiling round the lamp, so the desk keeps its light near the lamp and
    # falls off a little more toward the far left edge. No shadows: bounced light has none.
    bounce = bpy.data.objects.new("lamp-bounce", bpy.data.lights.new("lamp-bounce", "POINT"))
    bounce.data.energy = float(__import__("os").environ.get("BOUNCE", "60"))  # 60 (16 Dec, change 28; 30 was the darker night of 4 Dec)
    bounce.data.color = (1.0, 0.88, 0.74)
    bounce.data.shadow_soft_size = 3.0
    bounce.data.use_shadow = False
    bounce.location = head + __import__("mathutils").Vector((0, 0, 3.0))
    for o in (spot, spill, bounce):
        collection.objects.link(o)
    return [spot, spill, bounce]


# Where the spill is aimed (desk px, Blender-unit height): the middle of the wider board, a
# little below its centre (the board's middle is about 450 desk px across, 4.5 units up)
SPILL_AIM_DESK = (450, -283, 4.5)
SPILL_AIM_PHONE = (437, -283, 4.5)  # the phone's room: the same board, the desk narrower
