# Adding an artwork to the sketchbook

Decided 8 Dec: the sketchbook's pages are data. Adding an artwork adds a page, with no new
render. The closed book on the desk never changes.

## Where they live

`public/sketchbook/artworks/`, one folder per artwork. The folders are shown in name order,
so start each name with a number: `01-...`, `02-...`, and so on.

Each folder holds two files:

- `image.webp` (or `.jpg`, `.png`): the artwork, A5 portrait (148 x 210, about 1 : 1.42).
  902 x 1280 pixels: the whole page, the drawing in its real shape on the paper colour
  (#f4f1ea), reaching the spiral holes (8.8 mm from the left edge) and 4 mm from the
  other edges, its edge fading softly into the paper (9 Dec).
- `about.txt`: four short lines, plus `alt:` (what it shows, for screen readers).

```
title: Morning hills
year: 2024
medium: watercolour
caption: A line about it.
```

## To add one

Give Claude the image and the four lines; it makes the folder, checks the page and saves it.
Then the site is published again as usual (no Blender, no re-render).

## Now (9 Dec)

Her 31 drawings, `01-octopus` to `31-window`, in a mixed order. Title, year and medium
are TBD. Each about.txt also has `alt:` (what the drawing shows, read by screen readers) and
`photo:` (the phone photo it came from). From a phone photo, Claude flattens and crops the
sheet to A5 and evens the light (docs/sketchbook-brief.md, "Her drawings").

Open question: where the title, year, medium and caption show. On 7 Dec the left page was
kept blank (no notes), so for now the text is stored but not shown.
