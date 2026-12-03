# Desk Portfolio: Final Layout Data

Ananya's approved object positions, exported from the Desk Layout Board and Mobile Layout Board (published 30 Oct 2026; stage titles made blank 30 Oct; lamp moved up 30px and green highlighter made orange 1 Nov. Sizes here are final and win over the master doc's scale table). Use these exact values for the hi-fi prototype. Pair them with screenshots of each board when prompting Figma Make.

**How to read the numbers**
- x, y = the object's top-left corner on the scene, in px, before rotation. Negative values mean the object bleeds off the edge on purpose.
- Rotation is around the object's centre. Positive = clockwise.
- Layer = stacking order (higher sits on top).

Sources: [Desk Layout Board](https://claude.ai/artifact/SqvgFU4qu2m5BZ9G4PNQt4), [Mobile Layout Board](https://claude.ai/artifact/Mxdk5aKTXqVr3EPLYPf5tP), full specs in the [Desk Portfolio Master Doc](https://claude.ai/artifact/RdaC9c4Qhf1Dwau6JGeTmd)

## Desktop: desk scene
Viewport 1280 × 800. Scale 19.4 px/cm (small objects with text at 1.25×). Folder stack 592 × 456 px, ID card badge case 143 × 220 px (the portrait card at 1.25× plus a 6px rim; its clip and coiled lanyard lie outside the box, up and right, 8 Nov). The highlighters left the desk on 3 Dec; their spot waits for the sketchbook.

| Object (id) | x px | y px | x cm | y cm | Rotation | Layer |
| --- | --- | --- | --- | --- | --- | --- |
| Cutting mat (`mat`) | -70 | 96 | -3.6 | 4.9 | 0° | 1 |
| Earphones (`earphones`), one 459 × 694 render box: the model's own layout, not mirrored, plugged into the player and turned with it (23° counter-clockwise), at 71% (buds about 1.6 cm), the cable running off the left edge; Ananya's layout editor, 3 Dec | -200 | 244 | -10.3 | 12.6 | 0° | 2 |
| Folder stack (`folders`), layout editor 3 Dec | 258 | 296 | 13.3 | 15.3 | -3° | 3 |
| ID card badge (`idcard`), layout editor 3 Dec | -21 | -9 | -1.1 | -0.5 | 6° | 4 |
| MP3 player (`ipod`), 95 × 144 (4.9 × 7.4 cm, true size), screen up, layout editor 3 Dec | -51.4 | 528.1 | -2.6 | 27.2 | -23° | 5 |
| Minimal black lamp (`lamp`), 122% of real size (Ananya's layout editor, 3 Dec: 43 cm tall), turned 24° clockwise, mostly off the top right; moved 12 cm right on 3 Dec so it overlaps the notice board less; shade at 1299, 101. The renders carry the turn and size | 1167.1 | -333.1 | 48.1 | -17.2 | 24° | 6 |
| About me (`about`) | 592 | 21 | 30.5 | 1.1 | 0° | 7 |
| Specs (`specs`), 246 × 102 (91%, Vogue VO 5556), up beside the lamp, layout editor 3 Dec | 1063.2 | 285 | 54.8 | 14.7 | -14° | 2 |

Camera (3 Dec): the 1280 × 800 frame above sits centred inside a 1472 × 920 view, so 15% more desk shows all round and nothing is cut off. Positions stay in the 1280 × 800 frame. The open folder, the ID card big view and their buttons keep the size they had (the old 1280 × 800 unit).

## Desktop: notice board scene
Viewport 1280 × 800. Scale 13.11 px/cm. Polaroids 144 × 175 px, index notes 208 × 125 px. Red thread (#C8442F) runs pin to pin in this order: pol1, note1, pol2, pol3, note2, pol4. These items are the starting arrangement: polaroids, sticky notes and plain sheets are reusable components that Ananya duplicates and regroups into clusters (see the master doc, Notice board scene). Stage titles name life stages and stay blank until she writes them.

| Object (id) | x px | y px | Rotation | Layer |
| --- | --- | --- | --- | --- |
| Green board (`nb2`), about 88 × 57 cm since 4 Dec (1150 × 747; 120 cm from x -343 on 3 Dec ran off the screen) | 30 | 20 | 0° | 1 |
| Stage title 1, blank chalk space (`t1`) | 116 | 178 | -3° | 2 |
| Stage title 2, blank chalk space (`t2`) | 572 | 417 | -2° | 2 |
| Stage title 3, blank chalk space (`t3`) | 796 | 199 | -2° | 2 |
| Polaroid 1 (`pol1`) | 131 | 217 | -4° | 3 |
| Note 1 (`note1`) | 179 | 514 | 3° | 3 |
| Polaroid 2 (`pol2`) | 385 | 280 | 3° | 3 |
| Polaroid 3 (`pol3`) | 577 | 461 | -5° | 4 |
| Note 2 (`note2`) | 804 | 242 | -3° | 3 |
| Polaroid 4 (`pol4`) | 940 | 503 | 4° | 3 |
| Lamp (board view) (`lamp2`): the desk's black lamp seen from the front in the one room, 325 × 656, 12 cm right since 3 Dec | 1027 | 178 | 0° | 40 |
| Back to my desk (`back2`) | 616 | 748 | 0° | 41 |

## Mobile: desk scene
Viewport 390 × 844. Scale 14.4 px/cm, folder stack turned portrait (338 × 439 px, tabs down the right edge). ID card badge case 106 × 163 px; its lanyard runs under the lamp. Earphones and specs left out.

| Object (id) | x px | y px | Rotation | Layer |
| --- | --- | --- | --- | --- |
| Cutting mat (`mat`) | -40 | 66 | 0° | 1 |
| Folder stack (`folders`) | 5 | 286 | 0° | 3 |
| ID card badge (`idcard`), layout editor 3 Dec | 7 | 54 | -5° | 4 |
| MP3 player (`ipod`), 70 × 107, bottom left under the folders, layout editor 3 Dec | 10.8 | 769.4 | 12° | 5 |
| Minimal black lamp (`lamp`), turned 41° clockwise, shade at 294.5, 121 (layout editor 3 Dec) | 193.3 | -176 | 41° | 6 |
| About me (`about`), layout editor 3 Dec | 156 | -3 | 0° | 7 |

## Mobile: notice board scene
Same landscape board as desktop (1280 × 800 scene) scaled to the phone height and panned horizontally by vertical scroll. Item positions are in board-scene px, identical to desktop, except the lamp (the phone desk's own lamp, 3 Dec). "Back to my desk" (`backb`) is pinned bottom left of the phone screen.

| Object (id) | x px | y px | Rotation | Layer |
| --- | --- | --- | --- | --- |
| Green board (`nb2`), about 88 × 57 cm since 4 Dec (1150 × 747; 120 cm from x -343 on 3 Dec ran off the screen) | 30 | 20 | 0° | 1 |
| Stage title 1, blank chalk space (`t1`) | 116 | 178 | -3° | 2 |
| Stage title 2, blank chalk space (`t2`) | 572 | 417 | -2° | 2 |
| Stage title 3, blank chalk space (`t3`) | 796 | 199 | -2° | 2 |
| Polaroid 1 (`pol1`) | 131 | 217 | -4° | 3 |
| Note 1 (`note1`) | 179 | 514 | 3° | 3 |
| Polaroid 2 (`pol2`) | 385 | 280 | 3° | 3 |
| Polaroid 3 (`pol3`) | 577 | 461 | -5° | 4 |
| Note 2 (`note2`) | 804 | 242 | -3° | 3 |
| Polaroid 4 (`pol4`) | 940 | 503 | 4° | 3 |
| Lamp (board view) (`lamp2`): the phone desk's black lamp, seen from where the phone's look up ends, 251 × 541, 3 Dec | 360 | 290 | 0° | 40 |
| Back to my desk (`backb`) | 16 | 782 | 0° | 46 |
