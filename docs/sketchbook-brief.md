# Sketchbook: design brief (4 Dec)

Paste this into a new chat in this project. Read CLAUDE.md first; it says how Ananya works.

## What it is

An A5 spiral sketchbook lying on the desk that holds Ananya's artworks. It is the art
showcase of the portfolio: a visitor notices it, opens it and flips through her work.

## Where it lies (big screen)

- On the wood to the right of the cutting mat, below the specs. This spot was kept free
  for it when the highlighters left the desk (3 Dec, change list item 10).
- A5 is 14.8 × 21 cm. At the desk's scale (19.4 px per cm) that is about 287 × 407 px.
- The wood strip right of the mat is about 283 px wide on a 1280 × 800 screen, so the
  sketchbook fits almost exactly. Upright, with a slight turn and its edge just over the
  mat, it will look dropped there naturally. Sizes and turn to be set in the layout editor.
- The phone desk is arranged differently: it needs its own spot there.

## Already settled (do not change)

- Real size and a real model, made in Blender like every other object. Common sense:
  real proportions, real paper, real spiral wire.
- It lives in the one room (docs/one-room-plan.md): same sun by day, same lamp at
  night, same grade. Its place goes in lib/layout.json only.
- The daylight look: warm, bright, soft blurred shadows (oryzo.ai), never hard bands.
- Day and night both, big screen and phone.
- Motion follows the site's existing timings and easing (tokens file). Respect reduced
  motion.

## To decide with Ananya (my recommendations in brackets)

1. **The cover.** Plain kraft board, black, or a colour from her palette? Anything on it:
   a label, her name, a sticker, doodles? (Kraft or black, with one small handwritten
   label in La Belle Aurore, so it reads as hers and not a product.)
2. **Closed or open on the desk.** (Closed, with a few pages' edges showing, so it invites
   a click.)
3. **Hover.** (The same small lift as the other objects, plus a hint of the cover
   lifting at the corner.)
4. **Click: how it opens.**
   - A. It slides to the middle, grows and opens flat, and pages flip over the spiral.
     (Recommended: it feels like the real thing and matches the open folder.)
   - B. It opens in place.
   - C. A full-screen gallery.
5. **Flipping pages.** Click or drag the page corner, arrow keys, swipe on the phone. Page
   turns over the spiral (top-bound or side-bound?). (Side-bound, like most sketchbooks.)
   Decided 8 Dec: the page turn is animated live in code, never a rendered film, so
   artworks can be added after launch with no re-render (see "Adding artworks later").
6. **What a page shows.** One artwork per page, or a spread? Title, year, medium in her
   handwriting? (One artwork per right page, a small handwritten caption on the left.)
7. **How many artworks.** She curates them; the build should work with any number, and
   use placeholders marked TBD until the photos are ready.
8. **The page paper.** Off-white sketch paper with a light grain, artworks look pasted
   or drawn on? (Depends on the art: photos of paintings look pasted, digital work printed.)
9. **Closing.** Click outside, a back button (same as the folder's), or Escape.
10. **When a folder opens.** The open folder covers its spot, so the sketchbook slides
    aside like the ID card, player and lamp (rendered again where it lands, choice A of
    the one-room plan). Where to? (Off the right edge, partly hidden.)
11. **Sound.** Decided 8 Dec: silent. No flip sound (guardrails 11: no sound effects, music
    only; Ananya: the music would drown it anyway).
12. **In the look-up film.** It shows on the desk as the camera tilts up to the board.

## Adding artworks later (8 Dec)

- Ananya will add artworks after the site is live, so the pages must be data, not pictures
  baked into renders: one folder of artworks (image plus a short text file each: title,
  year, medium, caption), read by the site. Adding a folder adds a page.
- Only the closed sketchbook on the desk (and on the moved-aside desk) is rendered in
  Blender. The open book, its pages, the spiral seen from above and the page turn are
  built live in code, with the rendered paper texture and lighting matched to the desk.
- The page count follows the number of artworks; the book's thickness on the desk stays
  fixed, so a new artwork never needs a re-render.
- Placeholder artworks marked TBD until her photos are ready.

## How the work is split between the two chats

- **This new chat:** design the sketchbook with Ananya, model it in Blender, build its
  open view, page flips and gallery in its own components, and its placeholder pages.
- **The main chat:** placing it on the desk, the desk scene code, the render scripts and
  the full re-render with the new light. So only one chat ever touches those files.
- When the sketchbook is approved, hand over: the Blender model file, its size, the
  components, and the list of what still needs her artworks.

## Files

- New: components/sketchbook/, a Blender script in scripts/ that builds the model,
  the source model in assets-source/.
- Read but do not edit: lib/layout.json, components/desk/DeskScene.tsx,
  scripts/render-*.py, scripts/render_window.py (the main chat owns them).
- Rules: docs/guardrails.md, docs/master-doc.md (decision log: rejected ideas never come
  back), docs/one-room-plan.md.
- Open .blend and model files only with --disable-autoexec. Ask before installing
  anything. Commit only on its own branch, never to main without Ananya's approval.

## First step in the new chat

Discuss questions 1 to 6 with Ananya (show small sketches or mock-ups, not long text),
then a first look at the model, closed, on its own. No full renders yet.

## Decided with Ananya (7 Dec)

1. Cover (8 Dec, final): matte black board, no shine. No label: her four "made by a human"
   pictures as die-cut vinyl stickers, layout C (bunched low on the right). Red was tried and
   not chosen: it fought the folders for attention. The pictures are other artists' designs:
   check credit or permission before the site goes live.
2. On the desk: closed, a few page edges showing.
3. Hover: the usual lift, plus a corner of the cover peeling up. In the concept it is the
   top right corner, because the bottom one runs off the bottom of a 1280 × 800 screen.
4. Click: A. It slides to the middle, grows, the cover turns over the spiral and it lies open.
5. Side-bound: spiral on the left of the closed book, pages turn sideways.
6. Pages (changed 7 Dec; margins 9 Dec, see "Her drawings"): each drawing on the right-hand page. The left
   page (the back of the sheet before) stays blank: no notes. Whether titles show anywhere is TBD.
6b. Paper (changed 8 Dec): smooth, thick, high gsm drawing paper. The rough bump texture was
   tried on 7 Dec and rejected: it looked fake, like textured craft paper.
7. Approved 8 Dec (black, layout C); modelling started on the branch "sketchbook"
   (its own folder: desk-portfolio-sketchbook, beside the main checkout).

## The model (8 Dec, first look)

- Built by scripts/sketchbook_model.py in Blender (run it with --disable-autoexec). It saves
  assets-source/models/sketchbook/sketchbook.blend (not in git, like the other models) and,
  with PREVIEW=1, first-look stills of it alone. Sheet: docs/sketchbook-concept/model-first-look.jpg.
- Real size, in metres: A5 (148 x 210 mm), 1.8 mm matte black boards, 30 sheets of about
  250 gsm smooth paper, 12 mm thick in all. 24 holes, 4.5 mm, a 3:1 steel coil (one loop every
  8.47 mm). Corners rounded 1.6 mm. The book rests on its coil, so the spine side sits 2.9 mm up.
- The front cover is its own part (with the stickers on it), ready to open about the spiral.
- For the room: sketchbook_model.build(collection) returns the "sketchbook" empty, middle of
  the book, on the desk; scale it by 19.4 (room units a metre) and place it from the layout file.
- Only the closed book is rendered (8 Dec, "Adding artworks later"): its sheets are blank and
  always thirty, so its thickness never changes with the number of artworks.
- pose(root, turned, turning, t) can still lay it open: every leaf turns about the coil and rides
  half a loop along it (as real spiral pages do), a turning sheet bends like paper. This is now
  only the reference the code version matches (PREVIEW=open, docs/sketchbook-concept/model-open.jpg),
  not a render for the site. The rendered page-turn test was dropped on 8 Dec.

## The artworks (8 Dec)

- public/sketchbook/artworks/, one folder per artwork: image + about.txt (title, year, medium,
  caption). How to add one: docs/sketchbook-artworks.md.
- Five placeholders now, marked TBD.
- Where the text shows is still open: the left page is blank (7 Dec), so it is stored, not shown.

## The open book in code (8 Dec, first build)

Approved by Ananya (8 Dec): the page turn's bend and speed look right, keep them.

- components/sketchbook/OpenSketchbook.tsx: the closed book flies from the desk to the
  middle, the cover turns over the spiral, the book lies open on drawing 1. Click or drag
  a page, or press the arrow keys, to turn; swipe on the phone. Esc, "close sketchbook" or
  a click on the desk closes it: the left side turns back as one, then it flies home.
- The turning page is drawn live on a canvas (leaf.ts): it bends like the Blender model's
  paper (the cover board stays flat), each slice shaded by the light at the top right, and
  casts a soft shadow. The spiral from above is drawn too (Coil.tsx), with the turned pages
  half a hole higher, as on the model.
- The light: the open folder's day and night light renders, multiplied over the pages.
  Paper, cover, wire and timing are tokens (--sb-*, --dur-page-turn in app/tokens.css).
- The pages come from /sketchbook/artworks.json, made from public/sketchbook/artworks
  when the site is built. The phone shows the right-hand page with the spiral at its edge.
- Reduced motion: no flight and no turning; the book and its pages fade.
- Try it: /sketchbook-preview (only while developing), with a stand-in closed book.
- For the main chat, to place it in the room: render <OpenSketchbook> like <OpenFolder>,
  with from = the closed book's centre on screen (px), its turn and its size against the
  open book; closing = true after onClose; unmount on onClosed.

- Hover (8 Dec): components/sketchbook/ClosedSketchbook.tsx is the closed book on the
  desk: the usual lift, and the cover's top-right corner curls up showing the white page
  under it (keyboard focus too). It takes the room render as `face` once the main chat has
  it; the curl is drawn in code over it. In the open book, hovering a page that can turn
  curls its outer bottom corner.
  Changed 8 Dec (Ananya: bigger and slower): the cover's peel is 72 px of page (was 44), a page
  corner 48 (was 30), and both curl in 520 ms (--dur-peel), slower than the lift's 180 ms.
  Approved by Ananya (8 Dec): the peel's size and speed feel right, keep them.

## Her drawings (9 Dec)

- 31 drawings, from her phone photos (source-photos/sketchbook/Photos-1-001, not in git).
  Each was flattened from its four corners (OpenCV, in a scratch folder, not part of the
  site), cropped to A5 inside the paper's edge (the spiral and table cut away), and the
  pencil and ink ones (flower boy, pencil portrait, owl, glasses) had their paper evened
  to the sketchbook's paper colour. Painted ones only had a gentle levels fix: their colours
  are hers. Full-size pages kept in source-photos/sketchbook/pages.
- All 31 in, order mixed (Ananya, 9 Dec) so neighbouring pages differ in colour and subject;
  it can be changed by renaming the folders. Landscape drawings (insects, triangle) are turned
  sideways (Ananya), their top towards the spiral.
- Titles, year and medium are TBD and not shown (9 Dec). Each about.txt has an "alt" line saying
  what the drawing shows, for screen readers, and the photo it came from.
- The open book now loads only the drawings near the open page, not all 6 MB at once.
- Changed 9 Dec (Ananya: "dont stretch and distort proportions", drawings too zoomed in, one
  leaning, one overlapping the spiral): each drawing keeps its real shape (worked out from the
  photo's perspective with a phone's usual lens; about 1 : 1.36, like her other pads, where the
  photo is too slanted to measure) and sits on the page's paper with a margin: 13 mm on the spiral
  side, 7 mm elsewhere (since made bigger, below), centred. So the 7 Dec "edge to edge" is replaced. Pencil and ink sketches'
  paper is matched to the page's, so they look drawn on it. The purple portrait and curly hair are
  framed round the face (their photos cut off a corner of the sheet). The blue man's corners were
  redone (he leaned). The octopus is now the first page (Ananya).
- Changed again 9 Dec (Ananya: "they look like drawing print cut outs pasted on that
  sketchbook"): no sharp boundary. Each drawing's edge fades into the paper over about 5 mm,
  broken up finely like pastel or ink thinning on paper, and the drawing is tinted very slightly
  by the paper so it sits in it. Bigger: the drawing reaches the spiral holes (8.8 mm from the
  spiral edge, never under them) and 4 mm from the other edges.
- Glasses (p19), 9 Dec (Ananya: "looks faded compared to the original"): more contrast and
  deeper colour, only on the coloured parts, so the white paper and skin stay clean.

## The page turn, made to curl like paper (9 Dec)

Approved by Ananya (9 Dec): "Feels right". Keep it.

Ananya: "looks too robotic. curl the page a bit more like its turning in reality". Replaces
the 8 Dec bend (one even curve, the same all the way down the page).
- The page is now a mesh of small patches, so it bends differently along its height.
- First the bottom outer corner lifts and curls ahead, on a slant, the way you pick a page up
  by its corner; you see its back as it rolls. Past halfway the free edge falls behind and
  lands last, like paper settling on air.
- Turning back, the same happens from the other side. A drag keeps the curl it started with.
- The cover stays flat (it is a board). Speed is unchanged (0.8 s), light and shadow as before.

## Handover to the main chat (9 Dec)

Approved by Ananya and handed over (9 Dec: "Hand it over"). Everything is on the branch
`sketchbook` (worktree desk-portfolio-sketchbook), started from test/rendered at 4e534e6.
A trial merge into test/rendered is clean (no conflicts). Not merged yet: merging, and
anything on main, needs Ananya's yes.

- **Model:** assets-source/models/sketchbook/sketchbook.blend in the sketchbook worktree.
  It is not in git (assets-source/models/ is ignored), so copy it across, or rebuild it with
  scripts/sketchbook_model.py. Open it only with --disable-autoexec.
- **Size:** A5, 14.8 × 21 cm, about 287 × 407 px at the desk's 19.4 px per cm. 30 blank sheets,
  so the closed book's thickness never changes when artworks are added.
- **Components (components/sketchbook/):**
  - ClosedSketchbook: the book on the desk, with the usual lift and the cover corner peel.
    Give it the room render as `face`.
  - OpenSketchbook: use it like OpenFolder. `from` is the closed book's centre on screen,
    its turn and its size; set `closing` after onClose; unmount on onClosed.
  - leaf.ts (the page turn), Coil.tsx (the spiral), Cover.tsx (the stickers, layout C),
    geometry.ts (all the measurements), artworks.ts and readArtworks.ts (the pages as data).
  - Routes: app/sketchbook/artworks.json (the page list) and /sketchbook-preview (try it
    while developing; take it out before launch).
- **Tokens added to app/tokens.css:** --sb-cover, --sb-cover-edge, --sb-paper,
  --sb-paper-edge, --sb-hole, --sb-wire, --sb-wire-hi, --sb-wire-lo, --dur-page-turn,
  --dur-peel, --ease-peel, --ease-page-turn, with reduced-motion values. These are additions
  only.
- **Artworks:** all 31 are in public/sketchbook/artworks/NN-slug/ (image.webp and about.txt).
  To add one later, add a folder. The spec is in docs/sketchbook-artworks.md.
- **For the main chat to do:**
  - Place it in lib/layout.json (the spot where the highlighters were).
  - Render the closed book in the room with the new light, including on the moved-aside desk
    and in the look-up film.
  - Pass the render to ClosedSketchbook as `face`, and wire both components into DeskScene.
- **Still open with Ananya:**
  - The four sticker designs belong to other artists: credit or permission before launch.
  - Titles, year and medium are TBD and not shown for now.
  - Optional: better photos of the five sheets the photos cut off (purple portrait, curly
    hair, pencil portrait, faces, galaxy).

## Still to do

- Its place in the room, the closed book's render and the room's light (main chat).
- Titles: not now (8 Dec, Ananya: no drawing titles for now). about.txt still stores them.
