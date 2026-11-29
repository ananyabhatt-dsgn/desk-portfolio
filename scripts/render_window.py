"""The daylight rig shared by the render scripts (30 Nov, Ananya: day should be lit inside
the 3D scene like the night, not painted on afterwards).

A low sun comes in from the right through a real window in a wall beside the desk: two
panes split by a mullion, a transom across, and leaves outside. Every object rendered with
it catches the light and its patterns physically, and casts its own long, soft shadow.

All geometry is built in desk scene coordinates (scene px / 100, y up) under one parent
empty. For an object rendered in its own drawing coordinates, place_for() moves the whole
rig so it stands where it would relative to that object.
"""
import math
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parent.parent

# Light travelling across the desk: from the right, a little down the screen, about 32
# degrees above the desk (Blender: x right, y up the screen, z up)
ELEVATION = math.radians(32)
_h = Vector((-0.958, -0.287, 0.0)).normalized()
SUN_DIR = Vector((_h.x, _h.y, -math.tan(ELEVATION))).normalized()

WALL_X = 19.0  # the wall stands just past the right of the view (scene x 1900)
# The window opening, in scene px along the wall (scene y) and Blender units up (z).
# Worked out so the two panes of sun land across the desk with the frame's bars below the
# name stamp: the mullion lands along a line through scene (1720, 230), the transom past
# the folder stack.
OPEN_Y = (-283, 625)
OPEN_Z = (0.35, 10.8)
MULLION_Y = (153, 199)
TRANSOM_Z = (5.6, 6.15)


def _box(name, x0, x1, y0, y1, z0, z1, parent, mat):
    """A box from scene-px y and Blender x, z extents."""
    by0, by1 = -y1 / 100, -y0 / 100
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (by0 + by1) / 2, (z0 + z1) / 2))
    o = bpy.context.object
    o.name = name
    o.scale = (x1 - x0, by1 - by0, z1 - z0)
    o.data.materials.append(mat)
    o.parent = parent
    o.visible_camera = False
    return o


def build_window(scene):
    root = bpy.data.objects.new("window-rig", None)
    scene.collection.objects.link(root)
    wall_mat = bpy.data.materials.new("wall")
    wall_mat.use_nodes = True
    wall_mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.8, 0.78, 0.74, 1)
    t0, t1 = WALL_X, WALL_X + 0.12
    big = 3000
    parts = [
        _box("wall-below", t0, t1, -big, big, 0, OPEN_Z[0], root, wall_mat),
        _box("wall-above", t0, t1, -big, big, OPEN_Z[1], 40, root, wall_mat),
        _box("wall-left", t0, t1, -big, OPEN_Y[0], OPEN_Z[0], OPEN_Z[1], root, wall_mat),
        _box("wall-right", t0, t1, OPEN_Y[1], big, OPEN_Z[0], OPEN_Z[1], root, wall_mat),
        _box("mullion", t0 - 0.06, t1, MULLION_Y[0], MULLION_Y[1], OPEN_Z[0], OPEN_Z[1], root, wall_mat),
        _box("transom", t0 - 0.06, t1, OPEN_Y[0], OPEN_Y[1], TRANSOM_Z[0], TRANSOM_Z[1], root, wall_mat),
    ]
    # Leaves outside the window: a plant a little way out, its shadows soft and stretched
    bpy.ops.mesh.primitive_plane_add(size=1, location=(WALL_X + 2.6, -1.0, 4.2))
    leaves = bpy.context.object
    leaves.name = "leaves-outside"
    leaves.rotation_euler = (math.radians(90), 0, math.radians(90))  # standing, facing the window
    leaves.scale = (13, 8.5, 1)
    m = bpy.data.materials.new("leaves-outside")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.remove(nt.nodes["Principled BSDF"])
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(str(ROOT / "assets-source" / "render" / "leaves-window.png"))  # a sparse plant
    transparent = nt.nodes.new("ShaderNodeBsdfTransparent")
    dark = nt.nodes.new("ShaderNodeBsdfDiffuse")
    dark.inputs["Color"].default_value = (0.05, 0.07, 0.04, 1)
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(tex.outputs["Alpha"], mix.inputs["Fac"])
    nt.links.new(transparent.outputs["BSDF"], mix.inputs[1])
    nt.links.new(dark.outputs["BSDF"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], nt.nodes["Material Output"].inputs["Surface"])
    leaves.data.materials.append(m)
    leaves.parent = root
    leaves.visible_camera = False
    parts.append(leaves)
    return root, parts


def place_for(root, place=None):
    """Move the rig into an object's drawing coordinates. place: (x, y, w, h, turn) of the
    object's layout box in scene px; None leaves the rig in scene coordinates."""
    if place is None:
        root.location = (0, 0, 0)
        root.rotation_euler = (0, 0, 0)
        return
    bx, by, bw, bh, turn = place
    r = math.radians(turn)  # undo the site's clockwise turn: counter-clockwise here
    c = Vector(((bx + bw / 2) / 100, -(by + bh / 2) / 100, 0))
    local_centre = Vector((bw / 200, -bh / 200, 0))
    rot = lambda v: Vector((v.x * math.cos(r) - v.y * math.sin(r), v.x * math.sin(r) + v.y * math.cos(r), v.z))
    root.rotation_euler = (0, 0, r)
    root.location = local_centre - rot(c)


def day_light(sun, world_bg, turn=0.0):
    """The sun through the window and a lower, softer room light."""
    from mathutils import Euler

    d = SUN_DIR.copy()
    d.rotate(Euler((0, 0, math.radians(turn))))
    sun.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    sun.data.energy = 1.9
    sun.data.angle = math.radians(1.6)
    sun.data.color = (1.0, 0.965, 0.91)
    world_bg.inputs[0].default_value = (0.66, 0.7, 0.8, 1)
    world_bg.inputs[1].default_value = 0.2
