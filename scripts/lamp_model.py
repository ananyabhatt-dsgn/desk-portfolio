"""Ananya's desk lamp (3 Dec): "Sleek Modern Wooden Desk Lamp" (CGTrader, royalty free),
loaded from data/assets-source/models/modern-desk-lamp.blend and posed at its own joints.

Size: the model comes at 23 cm tall with a 10 cm base, small for a real desk lamp. Since 3 Dec
(Ananya: the lamp looked too small beside everything else) it is drawn 1.45 times that, a
14.5 cm base and about 33 cm tall, the size of a real lamp of this kind, and it may run off the
edge of the view. In the scene 1 cm is 19.4 px and 1 Blender unit is 100 px.

As it comes, the shade hangs over half of the base. Here the lower arm leans toward the
folders, the upper arm reaches out almost level, and the shade tips down toward them, so
from above the whole base shows and the shade sits beside it, its opening turned to the
folders. The night light comes from the bulb inside the shade, along the shade's axis.
"""
import math
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

MODEL = Path(__file__).resolve().parent.parent / "data" / "assets-source" / "models" / "modern-desk-lamp.blend"
CM = 19.4 / 100  # Blender units per cm (19.4 px a cm, 100 px a unit)

# The joints, in the model's own metres: each turns about the x axis (the bolts' axis).
# A positive angle tips what lies beyond the joint toward the shade side (-y).
J1 = Vector((0.0, 0.0153, 0.0364))  # base to lower arm
J2 = Vector((0.0, 0.0827, 0.1528))  # lower arm to upper arm
J3 = Vector((0.0, -0.0041, 0.2029))  # upper arm to shade
POSE = (40.0, -15.0, -75.0)  # degrees at J1, J2, J3: the shade tips its opening out, about 50 degrees

STATIC = {"Main Base", "Base Nut", "Base Nut Estension"}
LOWER = {"Arm 1", "Bolt + Nut down", "Circle.002"}
UPPER = {"Arm 2", "Bolt + Nut up", "Circle.001"}
HEAD = {"Bolt + Nut Light", "Circle.003", "Light Bulb Ho;der", "Light Bulb Globe", "Simple Light Bulb"}
BULB = {"Circle", "Circle.004", "Plane.001"}  # inside the shade


def _pivot(name, at, parent):
    e = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(e)
    e.parent = parent
    e.location = at if parent is None else parent.matrix_world.inverted() @ at
    bpy.context.view_layer.update()
    return e


def _reparent(obj, new_parent):
    mw = obj.matrix_world.copy()
    obj.parent = new_parent
    obj.matrix_parent_inverse = new_parent.matrix_world.inverted()
    obj.matrix_world = mw


SIZE = 1.45  # times the model's own size (see above)


def add_lamp(base_px, aim_px, night=False, pose=POSE, size=SIZE):
    """Load and pose the lamp with its base centred at base_px (scene px, y down), turned so
    the shade reaches toward aim_px. Returns (parts, head, aim): the mesh objects, the bulb's
    place (scene x, y px and height in units) and where the shade's axis meets the desk."""
    names = sorted(STATIC | LOWER | UPPER | HEAD | BULB | {"FREE Desk Lamp"})
    with bpy.data.libraries.load(str(MODEL), link=False) as (src, dst):
        dst.objects = [n for n in src.objects if n in names]
    objs = {o.name: o for o in dst.objects if o is not None}
    for o in objs.values():
        bpy.context.scene.collection.objects.link(o)
    root = objs["FREE Desk Lamp"]
    root.matrix_world = Matrix.Identity(4)
    bpy.context.view_layer.update()

    # the joints as a chain of pivots: base -> lower arm -> upper arm -> shade
    p1 = _pivot("lamp-j1", J1, None)
    p2 = _pivot("lamp-j2", J2, p1)
    p3 = _pivot("lamp-j3", J3, p2)
    bpy.context.view_layer.update()
    for n, o in objs.items():
        if o.parent is not root and o.parent is not None:
            continue  # the bulb's pieces follow their own empty
        if n in LOWER:
            _reparent(o, p1)
        elif n in UPPER:
            _reparent(o, p2)
        elif n in HEAD:
            _reparent(o, p3)
    for p, deg in zip((p1, p2, p3), pose):
        p.rotation_euler[0] = math.radians(deg)
    bpy.context.view_layer.update()

    # the whole lamp: to scene size, turned toward the aim, standing at base_px
    bx, by = base_px
    ax, ay = aim_px
    turn = math.atan2(-(ay - by), ax - bx)  # Blender angle of the direction to the aim
    # the model's shade side is -y (angle -90 degrees); turn it onto the aim
    rot = Matrix.Rotation(turn + math.pi / 2, 4, "Z")
    place = Matrix.Translation(Vector((bx / 100, -by / 100, 0))) @ rot @ Matrix.Scale(100 * CM * size, 4)
    for top in (root, p1):
        top.matrix_world = place @ top.matrix_world
    bpy.context.view_layer.update()

    parts = [o for o in objs.values() if o.type == "MESH"]
    for o in parts:
        if o.name in BULB:
            o.visible_shadow = False  # the bulb lights the shade from inside, never blocks it
    # the bulb: lit at night, a soft warm glow seen through the shade's opening
    if night:
        for n in ("Circle.004", "Plane.001"):
            o = objs.get(n)
            if not o:
                continue
            m = bpy.data.materials.new(f"bulb-{n}")
            m.use_nodes = True
            nt = m.node_tree
            nt.nodes.remove(nt.nodes["Principled BSDF"])
            em = nt.nodes.new("ShaderNodeEmission")
            em.inputs["Color"].default_value = (1.0, 0.86, 0.66, 1)
            em.inputs["Strength"].default_value = 18.0
            nt.links.new(em.outputs["Emission"], nt.nodes["Material Output"].inputs["Surface"])
            o.data.materials.clear()
            o.data.materials.append(m)

    # where the light comes from and where it points: the bulb, along the shade's axis
    bulb = objs["Circle.004"]
    centre = bulb.matrix_world @ (sum((Vector(c) for c in bulb.bound_box), Vector()) / 8)
    shade = objs["Light Bulb Globe"]
    axis = (p3.matrix_world.to_3x3() @ Vector((0, 0, -1))).normalized()  # the shade hangs open-side down
    t = centre.z / -axis.z if axis.z < 0 else 0
    hit = centre + axis * t
    head = (centre.x * 100, -centre.y * 100, centre.z)
    aim = (hit.x * 100, -hit.y * 100, 0)
    sh = [shade.matrix_world @ Vector(c) for c in shade.bound_box]
    print("LAMP head", tuple(round(v, 2) for v in head), "aim", tuple(round(v, 1) for v in aim),
          "shade x", round(min(p.x for p in sh) * 100), round(max(p.x for p in sh) * 100),
          "y", round(-max(p.y for p in sh) * 100), round(-min(p.y for p in sh) * 100))
    return parts, head, aim
