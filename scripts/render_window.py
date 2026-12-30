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

# Light travelling across the desk: from the right, about 36 degrees above the desk
# (Blender: x right, y up the screen, z up).
# 4 Dec (Ananya: the shadows clash with the folders; softer, less contrast, and turned so
# they don't fall on the folders): the sun now comes from the lower right and travels up
# the screen, so the lamp's shadow runs up and away along the top of the desk instead of
# across the folders, and the objects' own shadows fall up and left. It was from the upper
# right, 32 degrees up.
ELEVATION = math.radians(36)
_h = Vector((-0.94, 0.34, 0.0)).normalized()
SUN_DIR = Vector((_h.x, _h.y, -math.tan(ELEVATION))).normalized()
# The window moved along the wall with the sun (scene px), so its light still lands on the
# same part of the desk: a ray now climbs 0.36 px up the screen for each px it travels left
# where it used to drop 0.30, so the opening sits 833 px further down the wall
WIN_SHIFT = 833

WALL_X = 19.0  # the wall stands just past the right of the view (scene x 1900)
# The window opening, in scene px along the wall (scene y) and Blender units up (z).
# Worked out so the two panes of sun land across the desk with the frame's bars below the
# name stamp: the mullion lands along a line through scene (1720, 230), the transom past
# the folder stack.
OPEN_Y = (-283 + WIN_SHIFT, 625 + WIN_SHIFT)
OPEN_Z = (0.35, 10.8)
MULLION_Y = (153 + WIN_SHIFT, 199 + WIN_SHIFT)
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
    # (further out than the window, so it moved 1005 px along with the sun, 4 Dec)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(WALL_X + 2.6, -1.0 - 10.05, 4.2))
    leaves = bpy.context.object
    leaves.name = "leaves-outside"
    leaves.rotation_euler = (math.radians(90), 0, math.radians(90))  # standing, facing the window
    leaves.scale = (13, 8.5, 1)
    m = bpy.data.materials.new("leaves-outside")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.remove(nt.nodes["Principled BSDF"])
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(str(ROOT / "data" / "assets-source" / "render" / "leaves-window.png"))  # a sparse plant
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
    parts += _branch(root)
    return root, parts


# A branch close outside the lower pane (3 Dec, Ananya: leaf and branch shadows on the empty
# wood right of the mat, where nothing on the desk fights with them). Real leaves on twigs,
# 0.6 units past the wall, so their shadows come out as soft but recognisable blobs (the sun's
# width blurs them about 20 px) centred near scene (1310, 330), right of the mat and below
# the lamp, clear of the folders. A fixed seed keeps every render the same.
BRANCH_D = 0.6
BRANCH_AT = (1310, 330)  # scene px where the cluster's shadow centres


def _leaf_mesh(name, length, width):
    import bmesh
    bm = bmesh.new()
    n = 14
    pts = []
    for k in range(n + 1):  # one side, tip to stalk, then back down the other
        t = k / n
        pts.append((t * length, width / 2 * math.sin(math.pi * t) ** 0.8))
    outline = pts + [(x, -y) for x, y in reversed(pts[1:-1])]
    verts = [bm.verts.new((x, y, 0)) for x, y in outline]
    bm.faces.new(verts)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    return mesh


def _branch(root):
    import random
    rng = random.Random(7)
    mat = bpy.data.materials.new("branch-leaves")
    mat.use_nodes = True
    mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.05, 0.07, 0.04, 1)
    # where on the plant's plane (y, z) a ray from the sun lands on the desk at BRANCH_AT
    sx, sy = BRANCH_AT[0] / 100, -BRANCH_AT[1] / 100
    run = 1 / math.tan(ELEVATION)  # horizontal travel per unit of height
    hz = Vector((SUN_DIR.x, SUN_DIR.y, 0)).normalized()
    px = WALL_X + BRANCH_D
    cz = (px - sx) / (-hz.x * run)
    cy = sy - hz.y * run * cz
    parts = []

    def twig(name, pts, r):
        cu = bpy.data.curves.new(name, "CURVE")
        cu.dimensions = "3D"
        cu.bevel_depth = r
        cu.bevel_resolution = 2
        sp = cu.splines.new("POLY")
        sp.points.add(len(pts) - 1)
        for p, (y, z) in zip(sp.points, pts):
            p.co = (px, y, z, 1)
        ob = bpy.data.objects.new(name, cu)
        bpy.context.scene.collection.objects.link(ob)
        ob.data.materials.append(mat)
        ob.parent = root
        ob.visible_camera = False
        parts.append(ob)

    # the main branch comes in from the upper right, sagging, with three side twigs
    main = [(cy + 2.6, cz + 1.5), (cy + 1.4, cz + 0.9), (cy + 0.2, cz + 0.3), (cy - 1.0, cz - 0.1), (cy - 2.0, cz - 0.6)]
    twig("branch-main", main, 0.045)
    sides = [
        [(cy + 1.4, cz + 0.9), (cy + 1.0, cz + 1.6), (cy + 0.5, cz + 2.0)],
        [(cy + 0.2, cz + 0.3), (cy - 0.3, cz - 0.5), (cy - 0.6, cz - 1.2)],
        [(cy - 1.0, cz - 0.1), (cy - 1.5, cz + 0.6), (cy - 1.9, cz + 0.9)],
    ]
    for k, sd in enumerate(sides):
        twig(f"branch-side-{k}", sd, 0.025)
    # leaves along every twig, alternating sides, each tilted a little differently
    for k, line in enumerate([main] + sides):
        for (y0, z0), (y1, z1) in zip(line, line[1:]):
            for j in range(3):
                t = (j + rng.random() * 0.6) / 3
                y, z = y0 + (y1 - y0) * t, z0 + (z1 - z0) * t
                ang = math.atan2(z1 - z0, y1 - y0) + (1 if (j + k) % 2 else -1) * rng.uniform(0.6, 1.1)
                length = rng.uniform(0.65, 1.0)
                ob = bpy.data.objects.new(f"leaf-{k}-{j}", _leaf_mesh(f"leaf-{k}-{j}", length, length * rng.uniform(0.38, 0.5)))
                bpy.context.scene.collection.objects.link(ob)
                ob.location = (px + rng.uniform(-0.15, 0.15), y, z)
                # the leaf lies in the plant's plane (facing the window), turned along its angle,
                # then tipped a little toward or away from the sun
                # (Y first stands the leaf up along z, facing the window; X then turns it
                # to its angle in the plant's plane)
                ob.rotation_mode = "YXZ"
                ob.rotation_euler = (ang - math.pi / 2, -math.pi / 2 + rng.uniform(-0.35, 0.35), 0)
                ob.data.materials.append(mat)
                ob.parent = root
                ob.visible_camera = False
                parts.append(ob)
    return parts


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
    # 4 Dec (Ananya: shadows "unnecessarily sharp", "almost soft blurred blobs" for all
    # shapes, less contrast): a much wider sun (6 degrees, was 1.6) blurs every shadow from
    # a distance into a soft blob, while things lying on the desk keep a close contact
    # shadow; a little less sun and more soft room light lift the shadows
    import os  # 4 Dec, Ananya: day a few tones brighter and warmer (was 1.6, 1.0/0.965/0.91, 0.34)
    sun.data.energy = float(os.environ.get("SUN_E", "2.4"))
    sun.data.angle = math.radians(6)
    sun.data.color = tuple(float(c) for c in os.environ.get("SUN_RGB", "1.0,0.9,0.76").split(","))
    world_bg.inputs[0].default_value = (0.66, 0.7, 0.8, 1)
    world_bg.inputs[1].default_value = float(os.environ.get("WORLD", "0.48"))
