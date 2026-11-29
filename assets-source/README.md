# Object images

This folder holds the sources for the site's pictures; nothing here is published (16 Nov: moved out of public/assets/, which anyone can open). The site uses the finished files in `public/assets/`: the `-sticker.png` versions made from `cutouts/` by scripts/sticker-edge.py, plus `earphones.png`, `headshot.jpg` and `board-cloth.webp`.

Background-removed PNG cut-outs (transparent background). Missing ones get a placeholder shape until you add them.

Done (1 Nov, cut out from the photos in `source-photos/`; the lamp and iPod cut-outs are in `cutouts/`):
- `lamp-desk.png`: desk lamp from above, base and arm only
- `lamp-board-off.png` and `lamp-board-on.png`: the same lamp from the front, mirrored to face the board
- `ipod.png`: silver iPod nano, screen blanked (the live screen is drawn in code)
- `earphones.png`: earphones with cable
- `headshot.jpg`: ID card photo, cropped (aged treatment comes later, in code)
- `highlighter-yellow.png`, `highlighter-orange.png`, `highlighter-pink.png` (29 Nov): cut from `source-photos/highlighters-pastel.jpg` by `npm run cut:highlighters`, then `npm run make:webp`

Still to come:
- Photos for the notice board polaroids, whenever they're ready

Not needed: `board.png`. The framed green board is drawn in code (decided 1 Nov).

Use your own photos, AI images you made, or free-licensed photos (Unsplash, Pexels). No shop product photos. Visual references that aren't used on the site go in `references/style-references/`.

## Music

`public/audio/thousand-miles.m4a` is the iPod's track: "Thousand Miles" by Music Unlimited, from Pixabay (free under the Pixabay Content License; don't offer it as a download). The original mp3 is in `source-photos`. To change it, put the new track in `source-photos` and tell Claude its title and artist.
