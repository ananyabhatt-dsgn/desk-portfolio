# One room: the plan (4 Dec, for Ananya to approve before anything is built)

## The idea in one line

One Blender room is the only source of every picture and film on the site. Nothing is
built twice, so no view can ever disagree with another.

## What you will see change on the site

- Every state matches every other: the desk, the open folder, the board and the films
  between them share the same sun, shadows, objects and printed details.
- Today's pending fixes arrive with the first run (no separate re-render):
  - softer, lower-contrast sun from the lower right, so the lamp's shadow misses the folders
  - the whole earphone model, not cut off
  - the lamp sliding into the corner while a folder is open
  - the board inside the screen (about 88 cm)
  - a darker left edge at night
  - pins, thread and card faces in the films
- Clicks, animations, timings and the layout stay exactly as you've tuned them.

## What changes underneath

| Today | One room |
|---|---|
| Four scripts, each building its own copy of the scene (desk, objects, board, room) | One script builds one room; every picture is a camera in it |
| Each object rendered alone, the window moved round to imitate its place | Every object rendered where it really lies, in the same light |
| Positions typed in about five places (site code, render scripts, docs) | One layout file, read by the site, the layout editor and Blender |
| Card faces, tab labels, pins and thread patched in by hand, sometimes missed | Taken from the live site automatically on every run |
| Many commands, run in the right order by memory | One command renders and checks everything |
| Mismatches found by you | Mismatches found by an automatic check before you see anything |

## The room (built once, at real size)

- **Desk:** wood, the 60 × 45 cm mat.
- **On the desk:** the three folders, ID card with its lanyard, MP3 player and earphones
  (the whole model, at your sizes), specs and the black lamp, each exactly where your layout
  editor puts them.
- **Wall:** behind the desk, with the notice board (about 88 cm), its cards, pins and red
  thread.
- **Window:** on the right wall, with the leaves and branch outside.
- **Light by day:** one soft sun through the window.
- **Light at night:** the lamp's pool, its soft spill onto the board, and light bouncing
  round the lamp.
- **Phone:** the phone desk is your saved phone arrangement of the same objects, in the
  same room.

## The one layout file

- One file holds every object's place, turn and size for the big screen and the phone, plus
  the board and its cards.
- The site, the layout editor and Blender all read it, so it is the only place a position
  ever changes.
- Your layout editor keeps working as now: you save, I check the change with you, and the
  file updates.

## Every picture the site needs, from that one room

| View | Pictures (each by day and at night) |
|---|---|
| Desk | the wood and mat; each object on its own layer (so it can lift, move and be clicked); the lamp |
| A folder opening | each folder's panels; the open spread in its own paper; the light falling on the pages |
| Things moved aside for an open folder | the player, earphones, ID card and lamp, each rendered again where it lands (see question 1) |
| ID card big view | the hanging card, clip and strap, from a close camera in the same room |
| Board | wall, board, desk edge, lamp, and the light on the cards |
| Look up and look down | the films, desktop and phone, starting and ending exactly on the stills |
| Phone | all of the above in the phone arrangement, plus the full-screen open folder page |

That is about 95 pictures and 8 films, the same set the site uses today.

## The one command, step by step

1. Read the layout file.
2. Take the printed details (ID card face, tab labels, name stamp, papers peeking out, board
   cards, pins, thread) from the live site.
3. Build the room.
4. Render every picture, by day and at night, big screen and phone.
5. Render the films.
6. Grade and save them for the site, the same grade for all.
7. **Check.** Compare the first and last frames of each film with the stills, and each
   view's stacked layers with one full render of the whole room. Any difference is flagged
   with a marked-up image.
8. Take screenshots of every state, light and dark, big screen and phone, as one sheet for
   you.

## The animations, and what each needs from the room

| Animation | What the room gives it |
|---|---|
| Objects settling onto the desk on first load | each object's layer |
| Folder hover peek | the folder panels |
| Folder open and close, index shuffle | panels, open spread, page light |
| Reading view | the open folder behind it, dimmed (live text stays crisp) |
| Moving things aside for an open folder, and back | layers at both places (question 1) |
| ID card peek and big view | card layers, the close-up |
| Player play and pause, earphones click | the player and earphone layers (the screen stays live) |
| Lamp on and off | the full day set and the full night set |
| Look up and look down | the films |
| Board hover lift and zoom, mouse drift | board layers (the cards stay live, so they can lift) |
| Phone folder growing to full screen, board pan | the phone set |

## How you approve it (four stops)

1. **This plan.**
2. **A first look:** the desk and board stills from the one room, day and night, before any
   films (about 30 to 40 minutes of rendering).
3. **The full run:** everything above (my estimate: 3 to 4 hours of the Mac rendering on its
   own, plus my building time before it).
4. **The screenshot sheet of every state;** then a checkpoint.

## After this, a change you ask for

- **A position:** you move it in the layout editor, I update the one file, run the one
  command, and you get the sheet.
- **A look** (light, colour, softness): one change in the room, the same one command.
- Still a re-render each time, but always one consistent result.

## Questions for you

1. **Things moved aside for an open folder** (player, earphones, ID card, lamp). Today they
   slide as one picture, so their baked shadows turn with them and end up a little wrong.
   - A. Render each one again where it lands too, and as it settles, softly fade from one
     picture to the other, so its shadow lands correctly. (Recommended)
   - B. Keep sliding the one picture.
2. **Night, open folder:** the lamp moves to the corner, so should its light on the open
   pages come from the corner too? (Recommended: yes, it's the same lamp.)

## Not part of this

- The MP3 player credits line (where it sits is still open).
- The sketchbook (waits for its model or photos).
- The content still marked TBD.

## Decided (4 Dec)

- Ananya: yes, with A for question 1 and yes for question 2.
- To be recruiter-ready fast, the lean version is built now: the re-render with every fix,
  the one layout file (lib/layout.json) and the automatic check (scripts/check-match.mjs).
  The full rewrite of how each picture is made waits, or may never be needed.
- Then the visuals are frozen and the work moves to content.

## First full run (4 Dec)

- Every picture and all eight films re-rendered with the fixes above.
- The match check caught two real differences, both fixed:
  - Objects in the window's shade (player, earphones, ID card, lamp) had full-sun shadows
    and looked lighter than in the room. Their pictures now use the light where they sit.
  - The film started with a slight perspective, so the lamp head leaned about 18 px. It now
    starts flat, like the desk.
- Result: desk and board, day and night, all within the limit (the night board's 1% is the
  live buttons drawn on the site).
