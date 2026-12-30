"""Frames to a video (3 Dec): Blender's own video maker, so nothing needs installing.
FRAMES: a folder of numbered PNGs; OUT: the .mp4 to write. H.264, 60 frames a second (30 Dec; FPS=30 for the old way).
Run: Blender -b --disable-autoexec -P scripts/make-film.py
"""
import os
from pathlib import Path

import bpy

src = Path(os.environ["FRAMES"])
out = Path(os.environ["OUT"])
files = sorted(src.glob("*.png"))
scene = bpy.context.scene
scene.sequence_editor_create()
ed = scene.sequence_editor
strips = ed.strips if hasattr(ed, "strips") else ed.sequences
strip = strips.new_image("frames", str(files[0]), 1, 1)
for f in files[1:]:
    strip.elements.append(f.name)
img = bpy.data.images.load(str(files[0]))
w, h = img.size
r = scene.render
r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100
r.fps = int(os.environ.get("FPS", "60"))
scene.frame_start, scene.frame_end = 1, len(files)
scene.view_settings.view_transform = "Standard"
scene.sequencer_colorspace_settings.name = "sRGB"
if hasattr(r.image_settings, "media_type"):  # Blender 5: pick video first
    r.image_settings.media_type = "VIDEO"
r.image_settings.file_format = "FFMPEG"
r.ffmpeg.format = "MPEG4"
r.ffmpeg.codec = "H264"
r.ffmpeg.constant_rate_factor = os.environ.get("QUALITY", "HIGH")
r.ffmpeg.ffmpeg_preset = "BEST"
r.ffmpeg.gopsize = 30  # they only ever play from the start
r.ffmpeg.audio_codec = "NONE"
tmp = out.parent / ("tmp-" + out.stem + "-")
r.filepath = str(tmp)
bpy.ops.render.render(animation=True)
made = sorted(out.parent.glob(tmp.name + "*"))
made[-1].replace(out)
print("FILM", out, out.stat().st_size)
