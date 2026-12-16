# Final render checklist (16 Dec, 12 pm)

Ananya: find every flaw before the final render, so it is the last one. Checked against
guardrails.md, master-doc.md, change-list.md (items 26 to 33) and every render script.

## 1. Decided: A (Ananya, 16 Dec; change-list 34)

**The desk still swaps to differently lit pictures at four moments.** The desk at rest is
the room's own picture (change 31). But it steps aside, showing the older separately lit
pictures underneath, while:
- a folder is open
- the ID card is open
- the sketchbook is open
- the desk settles on a first visit (so the end of every first load switches pictures)

Today this barely shows, because the film was colour-shifted to match the old pictures,
which is the yellowish look. Once the film is rendered true (no colour shift), these four
moments would visibly change colour and light, the same jump the folder test fixed for hover.

- **A (recommended):** render every desk picture from the one room: the desk without the
  movable objects, each object where it lies, each object where it slides to when a folder
  opens, and the light on the open folder. Then nothing on the desk can change except what
  moves. It adds building time before the render.
- **B:** keep the room picture on screen while something is open, and swap only the objects
  that move. Faster, but the objects that slide aside (iPod, earphones, ID card, lamp) would
  still change colour as they move.

### What A means, picture by picture (each by day and at night)

| Picture on the site | Today | From the room |
|---|---|---|
| Desk under everything (bg, also the 404 page) | own set | the room with the movable objects taken out |
| Lamp (slides to the corner while a folder is open) | own set | the room, in place |
| Specs | own set | the room, in place |
| Folders, back and cover x 3 (big screen and phone) | own set | the room (folder test method) |
| ID card: case, sleeve, strap, in place and slid aside | own set | the room, in both places |
| iPod and earphones, in place and slid aside | own set | the room, in both places |
| Sketchbook | own set | the room, in place |
| Open folder spread x 3 and the light on it | own set | the room: the folder lying open where the site shows it |
| Desk at rest, board, films | room | room (one run with all of the above) |
| ID card big view (hanging, over the dimmed desk) | close-up set | unchanged (never next to the room picture) |
| Phone full-screen folder page (paper only) | paper | unchanged (no desk in it) |

### Best accuracy (16 Dec, recommended to Ananya)

Every still moment is one whole room picture (at rest, each folder open, the ID card taken
off the desk, the sketchbook open); pieces from the same room only while something moves.

### Frozen by the render (Ananya to confirm before it starts)

Anything the room shows is baked into the pictures and films; changing it afterwards means
rendering again:
- every position on the big-screen desk and the phone desk (the "phone layout fixes" listed
  for after launch must be done before the render, or left as they are)
- the ID card's face, the folder tab names, the name stamp
- the board: which photos, which pile, which one is on top, the titles
The papers peeking out of the folders are plain paper, so case study text can change freely.

## 2. Fixes before rendering (no decision needed)

1. **Night light fixed in the scripts.** Change 28 says every night picture uses the desk's
   night: lamp spread 150, bounce 60, room light 0.10. The scripts still default to the
   darker night (105, 30, 0.03), and the right values were only typed in by hand each run.
   One forgotten value would give one darker picture. The right values become the defaults.
2. **No colour shift on the film's desk end.** film-match.mjs still defaults to shifting the
   desk end. It is switched off for the desk (night board end only, if the check needs it).
3. **Board up to date.** The board's 3D cards were remade this morning from the 28 photos
   you kept, so the five removed ones leave no shadows. The photos and titles shown in the
   film ("rookie engineer" included) are taken again from the site just before the render.
4. **Printed details taken fresh** (ID card face, tab labels, name stamp, papers peeking
   out), big screen and phone. Old files from the "Half baked" name are deleted so they
   can't be picked up.
5. **Folders 6 mm thick** (change 30): set the same in both scripts (0.12); the objects
   file is exported again before the render.
6. **A sharp desk still** from the same run (2 px per scene px), not the small film frame,
   for desk and phone, day and night (change 31).
7. **One run script, in a fixed order**, one Blender at a time, that stops at the first
   error. After each step it checks that every expected file is new. (This morning one of four
   board renders was silently skipped by a typo; this catches that.)

## 3. Checks after rendering, before you see it

1. Every expected picture and all 8 films have today's date (a printed list).
2. Film to desk and film to board match (check-match.mjs): day, night, big screen and phone.
3. Hover test on every object, day and night, big screen and phone: nothing changes except
   the movement (as in the folder test).
4. Folder open and close, ID card, sketchbook, lamp switch, look up and look down, first
   load: screenshots light and dark, 1280 × 800 and 390 × 844.
5. The board: no shadows where removed photos were, every title as you wrote it.
6. Folder colours against the tokens (Projects blue, Resume orange, Explorations rose).

## 4. Known and left as they are

- The ID card's big view is a close-up rendered in its own small set. It appears over a
  dimmed desk, so it never sits next to the room picture.
- Where the iPod model credit goes is still open (the screen is too small).
- Guardrail Don't 2 says shadows fall bottom left; since 4 Dec (change 20) the sun comes from
  the lower right, so shadows fall up and left. Your decision then, unchanged.
