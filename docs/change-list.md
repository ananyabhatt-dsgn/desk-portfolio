# Change list (building since 3 Dec)

Ananya's notes, gathered one by one. Nothing here gets built until she says the list is
complete.

## From 3 Dec

1. **Lamp shadow stops short.** The shadow of the lamp's arm ends in a blob in the middle
   of the wood, at the top of the desk, instead of running off the screen edge.
   Why: the 3D arm was only built as far as the old camera could see. Since the camera
   pulled back, the arm's cut-off end throws a shadow you can now see.
   Fix: replace the home-made lamp with Ananya's chosen model, "Sleek Modern Wooden Desk
   Lamp" (CGTrader, royalty free, no credit needed; the site shows only renders, never
   the file). File: data/assets-source/models/modern-desk-lamp.blend (79 MB, its textures
   packed inside; keep it out of git or use Git LFS). Light oak round base and two oak
   arms with steel bolts, black dome shade lined in warm gold.
   - Size: keep it at its real size, a 23 cm lamp with a 10 cm base (194 px on the
     desktop, 144 px on the phone), as everything on the desk is true to scale (mat, specs,
     iPod). Ananya asked why it should grow: it doesn't need to. The click area shrinks to
     the new base (and can take in the shade, now in view); it stays far bigger than the
     smallest comfortable tap size.
   - Pose: as it comes, the shade sits over half the base when seen from above. Bend it
     at its own joints so the shade leans out toward the folders, base fully visible.
   - The whole lamp is then in view, so its shadow is complete (this fixes the cut-off).
     The night light comes from inside its shade, aimed at the folders.
   - Watch: oak base on the brown desk. If it melts in, make only the base black.
   - Re-render desk and lamp, day and night, desktop and phone; match the click area to
     the new base; give the notice board the same lamp.

2. **ID card on the desk doesn't look real; the strap is flat.** It reads as a flat grey
   band, the same colour and height all along.
   Why: the strap is one flat ribbon of plain grey, no weave, no folds, no thickness.
   Fix ideas, to agree before building:
   - Strap: woven fabric with fine ribs and stitched edges (as in the big view), real
     thickness, a soft sheen. It twists and flips over itself where it loops, lies on top
     of itself in places with small shadows between, and doesn't keep one perfect width.
   - Strap colour (Ananya: whatever suits the screen best): deep navy, from the card's
     own blue ink (#234A8C, a little darker as woven fabric), with fine light stitching
     along both edges. Why: it makes the card and strap read as one club lanyard; blue is
     the complement of the warm wood the loop lies on, so it stands out softly; it is
     clearly different from the green mat. Off-white would repeat the earphones and look
     plain, and black would add a third heavy dark beside the lamp and specs. Check at
     night that it still reads on the dark wood; lighten it a step if not.
   - Case: clear plastic you can see is plastic (a thin edge, glossy highlights, a slot
     hole at the top), with a metal clip and swivel hook where the strap joins.
   - Card: sits inside the sleeve with a faint shadow at its edges.
   - The big view's strap and clip to match whatever is chosen.

3. **Specs should look like Ananya's own pair** (her two photos, 3 Dec: Vogue VO 5556,
   size 53□18 140, which means 53 mm lenses, an 18 mm bridge, 140 mm arms).
   What's off now: the frames are soft rounded rectangles in matte grey with metal pins
   on the front, and the lenses show a milky white haze.
   Change to:
   - Shape: squarer lenses, a little taller and wider at the top than the bottom; a
     straight, flat brow line across the top; the outer top corners square and lifted a
     touch; the bottom corners rounder. A solid, straight bridge in line with the brow.
   - Frame: thick, glossy jet-black acetate, thicker along the top; crisp sharp
     highlights from the window instead of a grey sheen.
   - No metal pins on the front. The hinges are hidden; at most a tiny gold glint seen
     through the lens, as in her photo.
   - Arms: flat, thick black acetate, folded and crossing behind the lenses.
   - Lenses: fully clear, no white haze or milky shadow. At most one small sharp glint.
   - Size: about 14 cm across, which the 270 px box already is; height to suit the new
     shape. Keep the place on the desk.
   - Print (Ananya, 3 Dec: yes, brand too): the small white text "VO 5556  W44  53□18 140"
     on the inside of one arm, seen through the lens, as in her photo.

4. **Desk to board feels like two pictures swapping** (3 Dec). Ananya wants the look-up
   to feel like one real room: a single 3D model of the desk, the wall in front with the
   notice board on it, and the real lamp, so things at different depths move past each
   other (parallax) as the camera tilts up.
   Why it happens: today the desk and the board are two flat finished pictures, folded
   up against each other in the browser. Nothing in them has depth, so there is no
   parallax.
   Chosen (Ananya, 3 Dec): A. Ways considered:
   A. Chosen: one Blender room (desk, mat, objects, wall, board, window, her lamp),
      and the camera's tilt rendered in it as a short film, by day and at night (and a
      portrait version for the phone). The site plays it during the 1s look-up (and its
      reverse on the way back), starting and ending exactly on the still desk and board
      pictures, which are rendered from the same room, so both match perfectly. Real
      parallax and real light; every click, hover and animation on the desk and board
      stays as it is. Cost: about 1 to 3 MB per film, loaded quietly after the desk
      settles. Limit: the film shows the desk at rest, so a moved object (the swept iPod)
      must be back in place first, which it already is when "about me" is clicked.
   B. A live 3D scene in the browser (Three.js): the whole site becomes a 3D world and
      the camera really moves. Most freedom, but a big rebuild of every object and click,
      heavier on phones, and live light looks less real than the renders unless it is
      baked. Revisits the 29 Nov choice of CSS with no 3D library.
   C. Cheapest: keep today's CSS turn but split each scene into depth layers (lamp,
      board, wall, desk) that move at different speeds. Some parallax, still a little
      like cardboard cut-outs.
   Guardrails Don't 12 already allows perspective while the camera moves.
   The room, built to real sizes and real positions (Ananya, 3 Dec: "consider all the
   realistic positions of objects"):
   - One desk: the wood, the 60 × 45 cm mat, the folders, ID card, iPod, earphones,
     highlighters, specs and her lamp, each exactly where the top-down view has it.
   - The wall right behind the desk's far edge, with the notice board hung on it, and the
     window on the right wall that already lights both views.
   - The board view is the same room seen from the front, so what lies near the desk's
     far edge shows along the bottom of the board view: the green mat's edge, the lamp,
     and anything else close to the wall (the ID card's lanyard, perhaps). Today that
     strip is plain wood.
   - The board view's lamp becomes her desk lamp seen from the front (today it is a
     separate black lamp), so the lamp is one object in both views. Its click area on the
     board moves to wherever it really appears.
   - Work out first, on paper: desk depth behind the visible top edge, how far the mat
     sits from the wall, the board's size and height, and the camera's height, so both
     still views keep today's framing as closely as possible. Show Ananya the two new
     still views before rendering the film.
   Started 3 Dec (Ananya: "whatever is the case, do it. complete all the states"):
   scripts/render-room.py builds the room from the desk, objects and board scripts (EXPORT=1),
   renders the board view's layers (MODE=board) and the films (MODE=film); film-finish.mjs and
   make-film.py turn the frames into public/film/look-{up,down}[-night][-phone].mp4.

5. **Remove the soft focus at the screen edges** (Ananya, 3 Dec: reverse the 30 Nov
   decision; it doesn't look good, especially by day). Take the edge blur off the desk
   entirely, day and night, desktop and phone. Log it in the decision log as dropped,
   so it doesn't come back, and remove it from the master doc and guardrails wherever
   they describe it.

6. **No blur anywhere, for now** (Ananya, 3 Dec: "all the blur gone for now, let's keep
   it realistic"). Besides item 5, take the 8px background blur out of every view that
   opens over a scene: the ID card big view, the full screen reading view and the board's
   cluster zoom (and the polaroid zoom when it is built). The scene behind stays sharp,
   only dimmed by the 35% dark layer, so the card or page still stands out.
   Stays: the soft shadows under things (pins, paper), which are shadows, not blur.
   Docs: this changes guardrails Do 9 and Don't 8 and 10, and the master doc lines that
   say "blurred background" (screens table, reading flow, animation inventory). Update
   them and log it in the decision log.

7. **The folder changes colour and texture when it opens** (Ananya, 3 Dec: keep
   continuity in every state).
   Why: on the desk the folders are Blender renders (colour-matched paper, fine fibre,
   the shared colour grade). Open, the folder is still drawn in the browser: a flat
   colour with the paper-grain tile laid over it, which shows as bolder dark specks and
   a slightly greyer, lighter blue, with the rendered light only laid on top. Same
   colour on paper, two different materials.
   Fix: one material for the folder everywhere. Render the open folder's panels (back
   with tab, cover inside, cover outside) in Blender with the very same paper, fibre
   size and grade as the desk folders, lit where the open folder lies, day and night,
   for all three folders; use them in place of the drawn panels. The folder flying from
   the stack to the open view uses the same renders, so it never switches look midway.
   The pages keep the light layer over them. Check the phone's open folder the same way.
   Check: screenshots of one folder on the desk, peeking, flying, open, and closing,
   side by side, day and night, to confirm it never changes.
   Done 3 Dec: desktop opens in its own rendered paper (spread-folder-N); the phone's
   full-screen folder grows in a phone screen of the same rendered paper (page-folder-N).

8. **A new music player and earphones** (Ananya, 3 Dec: "the colors are also quirky and
   fun"). Replace the silver iPod nano cut-out and the white earphone cut-out with the
   Sketchfab model "MP3 Player" by Guy in a Poncho: an orange clip player with a white
   click wheel, and white earphones with orange tips. File:
   data/assets-source/models/mp3-player.glb (12 MB, 2k textures inside; keep it out of git).
   - Licence CC Attribution: free, commercial use allowed, the maker must be named. Add
     a small credits line: "MP3 Player by Guy in a Poncho, CC BY". Where it sits is to
     agree (there is no credits spot on the site yet).
   - Real size 4.9 × 7.4 cm; at the 1.25× size for objects with text that is about
     119 × 180 px, close to the iPod's spot today. Same place, same tilt.
   - The screen (3.3 × 2.3 cm) keeps our live layer on it: play / pause, title, artist,
     progress bar. The model's own screen picture (it shows a band's song name) is
     covered.
   - Colour: a first preview on the desk (screenshots/mp3-player-compare.png) shows the
     original orange next to a toned-down amber. The toned one turns a dusty terracotta
     that blends with the peach folder; the original orange looks lively on the green
     mat and is small enough not to beat the folders. Decided (Ananya, 3 Dec): keep the
     original orange.
     (29 Oct a lime iPod and lamp pair was turned down for being loud; this is one small
     object, not a matched pair.)
   - Earphones: keep the model's buds and plug, remake the cable so it runs from the
     player and loops naturally across the desk (the model's cable is fixed in one
     pose). Desktop only, as now. Their muffled-music click comes with them.
   - Lit in the desk scene, day and night; it sweeps aside when a folder opens, as now.

9. **Leaf and branch shadows on the empty wood** (Ananya, 3 Dec, with a screenshot: the
   wood right of the mat, between the lamp and the specs, has nothing on it for the
   shadows to fight with). Give that patch clear shadows of leaves and branches, soft
   at the edges, from the plant outside the right-hand window (the same sideways sun,
   not an overhead canopy, as agreed 30 Nov). Day only; at night there is no sun. Keep
   them off the folders and anything you click. Check it once the new lamp (item 1) is
   in, since the lamp's shadow lands nearby.

10. **Remove the highlighters, for now** (Ananya, 3 Dec). Take the three highlighters off
    the desk, day and night (desktop only; the phone never had them), including their
    push aside when a folder opens. Their spot is kept free for her sketchbook, which will
    show her art. The sketchbook itself waits for its model or photos.

## Since the real-proportions pass (3 Dec)

11. **Night: the desk behind and around the lamp is far too dark** (Ananya, 3 Dec, with a
    screenshot of the top right at night). The wood behind the shade and up the right
    side drops to near black, with a hard edge where the light ends.
    Why: at night the only light is the bulb inside the shade. The shade's opening is
    tipped out toward the folders, so its light falls in one pool in front of the lamp,
    and the dome blocks everything behind it. Nothing else lights the room (no fill, no
    light bouncing back off the walls), so wherever the pool doesn't reach goes black.
    Fix:
    - Tilt the shade's head further down, so its opening faces the desk more directly and
      the pool spreads around the lamp, behind it as well as in front, while still
      reaching the folders.
    - Soften the pool's edge so the light fades out gently instead of stopping.
    - Add a faint warm fill, as a real room gets from light bouncing off the walls and
      ceiling, so the darkest wood sits a few tones lighter than now. Still clearly night:
      the pool stays the brightest part of the desk.
    - Re-render the night desk, lamp and objects on desktop and phone, and keep the lamp's
      light spot and night glow in step with the new aim. Compare before and after at night.
    Done 3 Dec: shade tipped 25° further down, warm fill about twice the old one, re-rendered.

12. **Earphone heads look far too big, about half the player** (Ananya, 3 Dec, with a
    screenshot of the left side). Bring in the original model, all of it.
    What I measured: the desk shows the model at its own sizes, 1:1. In the model the
    player is 4.9 × 7.4 cm and each bud with its ear tip is about 2.3 cm across and 3 cm
    long, so the buds really are about half the player's width in the model itself (its
    own top view: screenshots/mp3-model-original.png). Real in-ear buds are closer to
    2 to 2.5 cm long, so the model's buds are a little oversized for its small player.
    What changed from the original so far: the layout is mirrored left to right, the
    player is turned screen up and lifted to meet the plug, and its screen picture is
    covered by a dark screen for the live player screen.
    To do:
    - Use the whole original model as it comes: not mirrored, the player as modelled,
      the same cable, buds and remote, nothing rebuilt.
    - Open question for Ananya: keep the buds at the model's size, or shrink only the
      buds to a real 2 to 2.5 cm (the rest of the model unchanged)?
    - Its placement on the desk comes from the layout editor (item 13).
    - Keep the live screen over the player's own screen.
    Done 3 Dec: the whole model, not mirrored, buds shrunk to 2.3 cm (Ananya's choice). Place waits for item 13.

13. **A layout editor for Ananya** (3 Dec). A page on the local site where she can arrange
    the desk herself and show exactly where things go.
    - The desk as it is now, every object on it as its current picture: folders, ID card
      and strap, player, earphones, lamp, specs, the about-me button.
    - For each object: drag to move, a handle to rotate, handles or a slider to make it
      bigger or smaller, and arrow keys for fine nudges. Click one to select it; its
      position, turn and size show as numbers in cm and px.
    - Undo, reset to the current layout, and a light or dark (day or night) switch.
    - A "Copy layout" button that gives the numbers to paste back to me; I then set them
      in the site and re-render the objects in their new places, so lights and shadows
      match.
    - Note: in the editor, shadows move with their objects as they are now; the
      re-render afterwards makes them fall correctly.
    - Desktop first; a phone version only if she wants it.
    Done 3 Dec: open the desk with ?edit=1; "Save for Claude" writes docs/layout-edits.json.
    Ananya's layout (big screen and phone) built in and re-rendered 3 Dec; phone: no earphones.

14. **The ID card strap looks weird and unrealistic** (Ananya, 3 Dec, with a screenshot of
    the strap now and a reference photo of a lanyard lying on a table). It's fine if the
    strap runs off the edge of the view.
    What's off now, next to the reference:
    - It looks puffy and inflated, like a tube: too thick, with rounded shiny edges and a
      heavy shadow under it. A real lanyard is a thin flat ribbon that lies flat on the
      table with only a faint shadow.
    - The twists are pinched into hard knots where it flips, instead of a soft turn.
    - It loops back on itself in a tight oval close to the card, which reads as staged.
    - The stitching is bold white dashes; on a real one it is barely visible.
    Change to (as in the reference):
    - A thin flat ribbon, about 1.5 cm wide and paper-thin, matte navy woven fabric with
      only a fine texture; stitching faint or gone.
    - From the clip it runs away from the card in one long relaxed S-curve, then ends in
      its loop (the part that goes round the neck), lying loose and open. It may run off
      the top or left edge of the view.
    - One or two soft half-twists where it turns over, showing the slightly lighter
      underside, no knots.
    - A faint, tight shadow, like the folders' paper.
    - The big view's strap tile to match (flatter, faint stitching).
    - Its exact path can be set with the layout editor (item 13), or I propose one and
      show it first.
    Done 3 Dec: thin flat ribbon about 7 mm wide (can go wider), one loose loop running off the top edge, faint stitching, one soft twist; big view strap flattened.

15. **Try the second lamp** (Ananya, 3 Dec: "lets try this", Lamp.blend). "Modern minimal
    desk lamp" (CGTrader, free, no credit needed), kept in data/assets-source/models/minimal-lamp
    (out of git). A bent black wire frame, 12 × 17 cm on the desk, a cone shade on a ball
    joint, 35 cm tall: modelled at real size, used 1:1 (scripts/minimal_lamp.py). Its own
    orange texture isn't in the file, so it is black as agreed.
    Preview rendered on the desk, day and night, without changing the site
    (screenshots/minimal-lamp-day.png, minimal-lamp-night.png): its frame's foot in the top
    right on the wood, the shade over the mat right of the folders, tipped 25° further down
    than modelled so the night light spreads round it.
    Open: keep the wooden lamp or switch to this one. If switching: click area to the frame
    and shade, its night light (item 11) set from this shade, the board lamp to match.
    Done 3 Dec: switched to the minimal black lamp (Ananya's choice). Board lamp still to match.

## From the board view at night (3 Dec)

16. **The lamp's bulb is dark when it's on** (Ananya, 3 Dec, with a screenshot of the board
    view at night). Make the bulb inside the shade glow when the lamp is on, so you can see
    it is the light.
    Done 3 Dec: a warm glowing bulb inside the shade, desktop and phone.

17. **The lamp light should spread and scatter a lot, reaching the board** (same). Now
    the light stays in a pool on the desk and the board behind stays dark. Widen the light
    and add the soft spill a real lamp gives, so the board and the wall catch it too. Day
    is unchanged.
    Done 3 Dec: a second, soft spill light from the lamp lights the board and wall at
    night; the desk keeps its pool. Desktop and phone.

18. **A wider notice board, growing to the left** (same). Ananya chose about 120 cm wide
    (was 90 × 57 cm), the right edge kept where it is, so the board covers more of the
    wall on the left. The cards keep their places.
    Done 3 Dec: 120 × 57 cm. On the phone the pan still starts at the first photo, so the
    new left part sits just off screen there.

19. **The lamp a little further right, overlapping the board less** (same). Ananya chose to
    move it in both views, since it is one lamp in one room: about 12 cm right on the desk
    too (it now sits partly off the right edge of the desk view), so the look-up film
    stays continuous.
    Done 3 Dec (desktop). The phone keeps its own saved lamp place.

## From 4 Dec

20. **Day shadows clash with the folders; too sharp, too strong** (Ananya, 4 Dec, with
    screenshots of the desk and the open folder). The lamp's long shadow ran in a hard dark
    band across the folders, and the window bars and leaves left sharp patterns on the open
    pages. Wanted: less contrast, soft blurred blobs for every shape, and the light turned so
    the shadows don't fall on the folders.
    Done 4 Dec (scripts/render_window.py): the sun now comes from the lower right (it was the
    upper right) and a little higher, 36 degrees, so the lamp's shadow runs up along the top of
    the desk, away from the folders; it is 6 degrees wide (was 1.6), which blurs every shadow
    cast from a distance into a soft blob; less sun and more soft room light. The window moved
    along the wall with it. Every day picture re-rendered: desk, objects, open folder, board,
    films, desktop and phone.

21. **Earphones cut off and not the exact model** (same). Their long cable loop was cut in a
    straight line at scene x -200, which shows in a wide window. The model is used whole, with
    her sizes from the layout editor (earphones at 71%, buds shrunk to real size, the player
    at its true size). Done 4 Dec: cut only where the desk picture itself ends.

22. **The lamp moves aside when a folder opens** (same), like the ID card and the player:
    it slides further into the top right corner and comes back as the folder closes.
    Done 4 Dec: 90 right and 70 up (scene px), not turned, so its shadow stays true.

23. **The notice board runs off the left of the screen** (Ananya, 4 Dec, with a screenshot).
    Bring it inside the screen with some wall showing to its left (less than the old 90 cm
    board had), and further left so the lamp covers its right edge with no more than half
    of itself. Done 4 Dec: x 30 to 1180 (about 88 cm, was 120 cm from x -343); the cards
    keep their places. Item 18's 120 cm is replaced.

24. **A little more shadow at the desk's left edge at night** (Ananya, 4 Dec, with a
    screenshot). Done 4 Dec: part of the even night fill now comes as light bouncing round
    the lamp, so the desk keeps its light near the lamp and falls off a little more toward
    the left edge. All night pictures re-rendered.

25. **One room, one layout file, one check** (Ananya, 4 Dec: stop the mismatches, and get the
    site recruiter-ready fast). Chose Option 2 (rendered pictures, not a live 3D site), in its
    lean form: docs/one-room-plan.md, with question 1 answered A (objects moved aside for an
    open folder are rendered again where they land, and fade into it) and question 2 yes (at
    night the open folder is lit from the lamp's corner place). Daylight target: oryzo.ai's
    warm, bright sun with mild, soft shadows (screenshots/oryzo-daylight-reference.png).
    Done 4 Dec: lib/layout.json holds the desk and phone places and the moves aside, read by
    the site and the render scripts; scripts/check-match.mjs compares the films' first and
    last frames with the site at rest and flags any difference; scripts/board-decals.mjs puts
    the board's live cards, pins and thread into the films. After this run the visuals are
    frozen and the work moves to content.

26. **Day and night look too alike** (Ananya, 4 Dec, with two screenshots: day slightly
    warmer and a few tones brighter, night darker, most of all at the desk's edges). The
    night desk was on average brighter than the day desk: the lamp's wide cone lit it
    evenly. Tested on the film's first frame (screenshots/4dec/light-test.jpg,
    night-test.jpg); Ananya chose the test values and then one more step darker at night.
    Day: sun 2.4 (was 1.6), warmer (1.0, 0.9, 0.76), room light 0.48 (was 0.34); the wall
    sun in the room film scaled the same way. Night: the pool narrowed to 105° (was 150°),
    room light 0.03 (was 0.10), bounce 30 (was 60). Day is now about 40% brighter than
    night. Rendered with the sketchbook in one full run (docs/sketchbook-brief.md), then
    checked and locked.

## From 16 Dec (before the last render)

27. **Folders cast no shadow on the desk** (Ananya, 16 Dec, with two screenshots). In the
    film and the board view the folder stack throws a soft shadow onto the mat; in the desk
    view it sits flat with none. Give the desk folders the same shadow, so the switch
    doesn't change it. Live on the site (FolderStack's sheet shadow), so no film render.

28. **Night light: keep continuity** (Ananya, 16 Dec: "maintain continuity please"). The desk
    pictures, the board pictures and the films all keep the one night light they share now
    (the desk's own: lamp spread 150, bounce 60, fill 0.10). The darker night of change 26 is
    not rendered into the desk; nothing at night may differ between the desk, the film and
    the board.

29. **Fewer, less personal photos on the board** (Ananya, 16 Dec: cyber security, too
    personal, and the board looked cluttered). Remove 17 photos:
    - convent: c1 convent-prefect-badge, c5 convent-red-jacket
    - dps: d1 dps-friends (the pile's top, "DPS RK Puram days"), d2 dps-football-ground
      ("hostel = home")
    - gbpiet: g3 gbpiet-fresher, g5 gbpiet-auditorium
    - outdoors: o4 out-river, o5 out-swing, o9 out-skate-rink
    - making: m9 make-rangoli, m13 make-face-doodle
    - dogs, the whole pile: z1 dogs-terrace, z2 dogs-big-dog, z3 naps-sofa-asleep,
      z4 naps-sofa-book, z5 naps-sofa
    Two tops go (dps and dogs), so the board and the films are rendered again.
    Decided 16 Dec: the green hat photo (d3) tops the dps pile and takes "DPS RK Puram days";
    the flowers stay under it with "hunting for nature". The 8 piles left are spread to fill
    the board evenly, shown to Ananya before the render.

30. **The folder shadow drops when the film lands on the desk** (Ananya, 16 Dec). The folders
    were 3 mm thin sheets in the room: from straight above their shadow is a thin rim, and in
    the film's last frames (camera still tilting) it shows bigger, then shrinks on landing.
    Each folder is now a solid 6 mm block (FOLDER_STEP 0.12, render-objects-test.py and
    room-decals.mjs), so the stack throws a proper shadow from above and reads thick from the
    side. In the last render; then the desk's live shadow (FolderStack.module.css) is
    measured again from the new film's first frame and matched.

31. **The whole picture shifts as the film lands on the desk** (Ananya, 16 Dec: "the entire
    photo should be exact except the viewing angles, nothing should be changing"; asked for
    day and night). The desk at rest was a collage of separately lit renders (mat, each
    folder, notebook, ID card, lamp) with live shadows, while the film is one render of the
    whole room, so light, shadows and the notebook's shine shifted on landing. Decided 16 Dec
    (Ananya: "Yes, do that"): the desk at rest *is* the film's landing frame, day and night,
    big screen and phone (scripts/rest-pictures.mjs makes public/render/rest*.webp from it,
    DeskScene's RestFrame lays it over the desk). The separate pieces stay underneath and show
    only while their object is hovered, focused or moving (the folder stack and ID card open
    together, being neighbours); the frame steps aside while a folder, the card or the
    sketchbook is open, and during the first-visit settle. Measured: desk vs the film's frame
    now differs by 0.5 on average (was 4.1). Live on the site now from the current films.
    In the last render: render frame 0 again as a sharp still (render-room.py MODE=preview
    FRAMES=0 PCT=267, 2 px a scene px, each variant), graded like the film frames, and fed to
    rest-pictures.mjs (FRAME=...); the films' desk end no longer gets the colour match
    (film-match.mjs runs only for the night board end), so film and rest picture stay one
    render.

32. **Edit the board's titles herself** (Ananya, 16 Dec: click a pile, it spreads, choose each
    photo's title or remove it, or pin a comment). Built as the words editor: open
    http://localhost:3000/?words=1, look up, click a pile. Type a title on the polaroid's
    border, × marks a photo to come off (↺ keeps it), ✎ leaves a note for Claude. Save writes
    titles and removals into content/board/board.md and notes into
    content/board/notes-for-claude.md (app/api/board-words, only while the site runs locally),
    then the board rebuilds. Removing a pile's top photo makes the next one the top (and the
    one in the films), so the board is rendered after her edits.

33. **Folder test** (16 Dec, by day, big screen): the folders rendered in the room itself
    (render-room.py MODE=pieces: the film's desk camera, sharp, each piece alone with the
    room around it) and laid into the site's folder boxes (scripts/rest-folders.mjs). Result:
    rendered alike, the touched folders match the landing frame exactly (colour, light, edges).
    Found and fixed on the way:
    - the site drew the folder stack 1% small since 9 Dec (592 wide in a 597.9 box); it now
      fills its layout box as the room has it (--stack-k)
    - a back panel under its own flap is in the flap's shade, black when a peek tilts the flap
      open: each piece is rendered again uncovered ("-lit") for its hidden parts
    - the printed labels' ink cast tiny letter shadows in the room, doubling the live labels:
      printed parts cast no shadows now
    - today's landing frame is colour-matched to the old desk pictures (film-match.mjs), so the
      new pieces can't be shown until the last render: today's pictures stay on the site.
    For the last render: frame, film and pieces all from the one room run, no film-match on
    the desk end; MODE=pieces for every moving object (night and phone too), then
    rest-folders.mjs without MATCH.

34. **Every desk picture from the one room** (Ananya, 15 Dec night, confirmed 16 Dec: "can we
    not simply take the scene from the blender 3d model room with current lighting and shadow
    effects"). Change 31 only made the resting desk the room's own picture; while a folder,
    the ID card or the sketchbook is open, and while the desk settles on a first visit, the
    older separately lit pictures still showed. Now every desk picture comes from the room's
    own camera and light: the desk without the movable objects, each object where it lies,
    each object where it slides to while a folder is open, and the light on the open folder.
    Night defaults fixed in the scripts the same day (change 28's values: lamp spread 150,
    bounce 60, room light 0.10), so no run can fall back to the darker night.

35. **The phone: simple, with a note** (Ananya, 16 Dec: the site is made for a big screen).
    The phone desk stays as it is (no sketchbook, no layout changes, frozen for the render).
    On a phone's first visit an ink label says "This desk is best explored on a laptop or
    desktop." (components/PhoneNote.tsx): it fades in after the desk settles, goes after 6
    seconds or its ×, and is remembered. Never on desktop. Guardrail Don't 9 has it as its one
    exception. Drawn by the site, not rendered.

36. **The iPod model's credit on the iPod screen** (Ananya, 16 Dec: "put the credit in the ipod
    screen. make it visible even when hovered over it"). The screen is about 55 x 39 px on a
    laptop, too small for a third line, so "3D model by Guy in a Poncho, CC BY" takes turns
    with the song: a hover starts with it running once across the screen (6.5 s), then the
    song comes back (3.5 s), and it keeps taking turns while the screen is lit or music plays.
    Reduced motion: three still views instead of the running line. Not on the phone, where the
    player is too small for the song's name too.

37. **The final render** (16 Dec, change 34 carried out). All four desks (laptop and phone, day
    and night) rendered from the one room: the resting desk is the film's own camera picture,
    every piece under it from the same room with its own shadow, the bare desk from the film's
    camera, the open-folder desk one whole picture. Films and board re-rendered; the films'
    desk end has no colour shift, only the night board end was matched (the plan's one
    allowance). Checks: films to desk and board all match; the old darkened screen edges are off
    (the room picture has none); the desk ID card keeps the real card's white at night and is
    dimmed to the room's light (bright on the phone, where the lamp shines on it). Left as is:
    while a folder moves, the pieces differ slightly from the whole picture (bounce light from
    the objects, about 5%), gone once it settles.
