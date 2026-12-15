"""Notice board videos (15 Dec): a phone clip made small for the site, square like the
polaroid it plays in, no sound, H.264 (plays in every browser), plus a still for the board.

Run by scripts/build-content.mjs, through Blender (it carries its own video encoder):
  Blender -b --factory-startup -P scripts/board-video.py -- <source> <dest.mp4> <still.png> [size]
"""
import sys

import bpy

src, dest, still = sys.argv[sys.argv.index("--") + 1 :][:3]
rest = sys.argv[sys.argv.index("--") + 4 :]
SIZE = int(rest[0]) if rest else 720

scene = bpy.context.scene
scene.sequence_editor_create()
seqs = scene.sequence_editor.strips if hasattr(scene.sequence_editor, "strips") else scene.sequence_editor.sequences
strip = seqs.new_movie("clip", src, channel=1, frame_start=1)
w, h = strip.elements[0].orig_width, strip.elements[0].orig_height
fps = strip.fps if hasattr(strip, "fps") else 30
scene.render.fps = round(fps)
scene.frame_start = 1
scene.frame_end = strip.frame_final_duration
scene.render.resolution_x = SIZE
scene.render.resolution_y = SIZE
scene.render.resolution_percentage = 100
# Fill the square (cover), centred
fit = max(SIZE / w, SIZE / h)
strip.transform.scale_x = strip.transform.scale_y = fit * max(w, h) / max(w, h)
try:
    strip.fit_method = "FILL"
    strip.transform.scale_x = strip.transform.scale_y = 1.0
except Exception:
    pass

r = scene.render
if hasattr(r.image_settings, "media_type"):  # Blender 5: pick video before the format
    r.image_settings.media_type = "VIDEO"
r.image_settings.file_format = "FFMPEG"
r.ffmpeg.format = "MPEG4"
r.ffmpeg.codec = "H264"
r.ffmpeg.constant_rate_factor = "MEDIUM"
r.ffmpeg.ffmpeg_preset = "GOOD"
r.ffmpeg.audio_codec = "NONE"
r.ffmpeg.gopsize = 30
r.filepath = dest
bpy.ops.render.render(animation=True)

# The still the board shows: a frame a third of the way in
if hasattr(r.image_settings, "media_type"):
    r.image_settings.media_type = "IMAGE"
r.image_settings.file_format = "PNG"
scene.frame_set(max(1, strip.frame_final_duration // 3))
r.filepath = still
bpy.ops.render.render(write_still=True)
