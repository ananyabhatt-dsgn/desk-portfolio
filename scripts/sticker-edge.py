"""Adds the die-cut sticker edge to interactive photo cut-outs (guardrails Do 5).

The edge is an off-white contour following the silhouette, sized so it renders at
3 scene px at the size each image is shown on the desk or board.

Run with the project's image tools:
  .tools/rembg/bin/python -I scripts/sticker-edge.py
Reads the cut-outs from data/assets-source/cutouts/ and writes <name>-sticker.png into
data/assets-source/stickers/; scripts/make-webp.mjs then saves the WebP the site uses.
"""
import math
import re
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "data" / "assets-source" / "cutouts"
ASSETS = ROOT / "data" / "assets-source" / "stickers"
EDGE_PX = 0.001  # test 29 Nov: no sticker edge, one treatment for every object (was 1.5, before that 3)

tokens = (ROOT / "app" / "tokens.css").read_text()
edge_hex = re.search(r"--sticker-edge:\s*(#[0-9a-fA-F]{6})", tokens).group(1)
EDGE_RGB = tuple(int(edge_hex[i : i + 2], 16) for i in (1, 3, 5))

# name -> (how it is sized on screen, value)
#   "total": the finished image, edge included, is this many scene px wide
#   "scale": source px are drawn at this many scene px each
TARGETS = {
    "ipod.png": ("total", 100),  # layout-data: 100px wide including the edge
    "lamp-desk.png": ("scale", 290 / 396),  # 396px base in the photo drawn at 290px
    "lamp-board-off.png": ("total", 377),  # layout-data: lamp2 377px wide
    "lamp-board-on.png": ("total", 377),
}


def edge_in_source_px(width, mode, value):
    if mode == "scale":
        return EDGE_PX / value
    r = EDGE_PX * width / value
    for _ in range(5):  # the padding widens the image, so settle on a stable radius
        pad = math.ceil(r) + 2
        r = EDGE_PX * (width + 2 * pad) / value
    return r


for name, (mode, value) in TARGETS.items():
    src = Image.open(SOURCE / name).convert("RGBA")
    r = edge_in_source_px(src.width, mode, value)
    pad = math.ceil(r) + 2
    img = Image.new("RGBA", (src.width + 2 * pad, src.height + 2 * pad))
    img.paste(src, (pad, pad))

    alpha = np.asarray(img.getchannel("A"), dtype=np.float32) / 255
    outside_dist = distance_transform_edt(alpha < 0.5)
    edge_alpha = np.clip(r + 0.5 - outside_dist, 0, 1)

    out = Image.new("RGBA", img.size, EDGE_RGB + (0,))
    out.putalpha(Image.fromarray((edge_alpha * 255).astype(np.uint8)))
    out.alpha_composite(img)
    dest = ASSETS / name.replace(".png", "-sticker.png")
    out.save(dest)
    print(f"{dest.name}: {out.width}x{out.height}, edge {r:.1f}px in source, padding {pad}px")
