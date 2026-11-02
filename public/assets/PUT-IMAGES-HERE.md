# Object images

Background-removed PNG cut-outs (transparent background). Missing ones get a placeholder shape until you add them.

Done (1 Nov, cut out from the photos in `source-photos/`):
- `lamp-desk.png`: desk lamp from above, base and arm only
- `lamp-board-off.png` and `lamp-board-on.png`: the same lamp from the front, mirrored to face the board
- `ipod.png`: silver iPod nano, screen blanked (the live screen is drawn in code)
- `earphones.png`: earphones with cable
- `headshot.jpg`: ID card photo, cropped (aged treatment comes later, in code)
- `body-cutout.png`: full-body cut-out for ID card idea 2 (2 Nov), lifted from Ananya's street photo (black shirt, jeans) with the Mac's built-in subject lifting

Still to come:
- Photos for the notice board polaroids, whenever they're ready
- `highlighter-yellow.png`, `highlighter-pink.png`, `highlighter-orange.png`: optional; Claude Code can draw these instead

Not needed: `board.png`. The framed green board is drawn in code (decided 1 Nov).

Use your own photos, AI images you made, or free-licensed photos (Unsplash, Pexels). No shop product photos. Visual references that aren't used on the site go in `references/style-references/`.

## Music

`public/audio/placeholder-track.m4a` is a placeholder loop made in code (scripts/make-placeholder-track.py). To use your own track, replace that file (an .m4a or .mp3 both work; tell Claude if the name changes) and set its title in `lib/music.ts` (now "Track TBD").
