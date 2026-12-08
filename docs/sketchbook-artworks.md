# Adding an artwork to the sketchbook

Decided 8 Dec: the sketchbook's pages are data. Adding an artwork adds a page, with no new
render. The closed book on the desk never changes.

## Where they live

`public/sketchbook/artworks/`, one folder per artwork. The folders are shown in name order,
so start each name with a number: `01-...`, `02-...`, and so on.

Each folder holds two files:

- `image.webp` (or `.jpg`, `.png`): the artwork, A5 portrait (148 x 210, about 1 : 1.42).
  At least 902 x 1280 pixels. It fills the whole right-hand page, edge to edge.
- `about.txt`: four short lines.

```
title: Morning hills
year: 2024
medium: watercolour
caption: A line about it.
```

## To add one

Give Claude the image and the four lines; it makes the folder, checks the page and saves it.
Then the site is published again as usual (no Blender, no re-render).

## Now (8 Dec)

Five placeholders, `01-placeholder-...` to `05-placeholder-...`, marked TBD. They are taken
out when her photos come.

Open question: where the title, year, medium and caption show. On 7 Dec the left page was
kept blank (no notes), so for now the text is stored but not shown.
