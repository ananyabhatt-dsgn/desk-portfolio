# Desk Portfolio: Design and Product Spec

Ananya Bhatt's portfolio website, described completely enough to be rebuilt from scratch in a visual AI tool (Figma Make, Google Stitch or similar). Written from the code as it stands on 17 Nov 2026.

**How to read this document**

- **Scene px.** The whole site is one scaled picture. Every measurement below is in "scene px": pixels on a reference frame of **1280 × 800** (desktop) or **390 × 844** (phone). The frame is scaled up or down as one piece to fit the window, so proportions never change. Percentages are of that frame.
- **Position.** x, y is an object's top-left corner before rotation. Rotation is around the object's centre; positive is clockwise. Negative positions mean the object runs off the edge on purpose.
- **Light.** Light always comes from the top right, so every shadow falls to the bottom left.
- **Placeholders.** Anything marked **TBD** is real placeholder text on the site today. Do not invent content for it. Section 8 lists every placeholder.
- **Themes.** "Light" means the lamp is off (daytime desk). "Dark" means the lamp is on (night desk).

---

## 1. Core Concept & Visual Aesthetic

### 1.1 The idea in one line

A portfolio that feels like sitting at Ananya's desk and going through her things to get to know her.

The site should make people remember her as a fun, quirky, unconventional yet very thoughtful designer, and let them understand her work fast. It is for recruiters, design leads and peers. Every decision passes one filter: **playful and thoughtful. Every object on the desk needs a job.**

### 1.2 Two scenes, one room

There are no pages, no navigation bar and no menu. There is one room with two places to look.

| Scene | What you see | What it is for |
| --- | --- | --- |
| **The desk** (landing) | You look straight down at a wooden desk with a green cutting mat. A stack of four manila folders sits in the middle. An ID card, an iPod with earphones, a lamp and three highlighters lie around it. | Her work. The folders hold Projects, Resume, Contact and Half baked ideas. |
| **The notice board** (about me) | You look up at the cubicle wall in front of the desk. A framed green board holds pinned polaroids and notes joined by a red thread. A desk lamp stands at the right. | Her as a person: her life journey in time order, hobbies included. |

Desk objects double as controls. The lamp switches light and dark. The iPod plays music. Folders open. Nothing floats and nothing is labelled with instructions: objects explain themselves through their shadow, the cursor, a hover preview and a small tooltip.

### 1.3 Camera

- **Desk:** a flat, straight-down (top-down, orthographic) view. There is no perspective, no vanishing point, no isometric angle and no 3D camera. Objects are flat shapes laid on the surface.
- **Notice board:** a flat, straight-on front view of the wall.
- **Moving between them:** the camera swings up like a head lifting. The board stands upright on the desk's far edge, like a real cubicle wall; as the view turns, the desk tips away below and the board swings down to face you, joined at their corner the whole way. On the board, on a laptop, the layers drift slightly against the mouse by distance (wall least, lamp most), so the wall feels like a real room.
- One exception to flatness: objects may show depth while they move. A folder's front flap tilts toward you in perspective when it opens a little.
- The desk is drawn at true physical size, about 19.4 px per cm, so the frame shows roughly 66 × 41 cm of desk. Small objects that carry text (ID card, iPod) are drawn at 1.25 times real size so they stay readable.

### 1.4 Lighting

- One light source, top right, where the lamp sits. All shadows fall bottom left.
- **Light theme (lamp off):** bright, even daylight. Pale oak desk, bright green mat.
- **Dark theme (lamp on):** night. Dark walnut desk, deep green mat, muted folder colours. Paper stays light, as paper does under a lamp. Brightness stays even across the screen: no vignette, no darkened corners.
- Three lighting accents, the only gradients on the site:
  1. **Light burst.** When the lamp is switched, a warm circle of light (#FFE2A0 at 85%) grows from the lamp shade to fill the screen, then fades. Switching off, it gathers back into the shade.
  2. **Night glow on the desk.** In the dark theme a faint warm glow (rgba 255, 206, 130 at 16%) lies on the desk in front of the lamp shade, a soft circle about 1120 px across centred just off the top edge near the lamp.
  3. **Pool of light on the board.** In the dark theme the board lamp casts the same faint warm circle (840 px across) onto the board below and left of its shade, and the lamp photo swaps to one with a glowing amber bulb.

### 1.5 Three kinds of material

The realism comes from mixing three layers, each made differently.

| Layer | What | How it looks |
| --- | --- | --- |
| **Environment** | Wooden desk, cutting mat, cubicle wall, board frame | Drawn by code and baked into flat textures. Wood has a long horizontal grain. The mat is a precise printed grid. |
| **Paper objects** | Folders, pages, ID card, polaroids, notes, pills and buttons | Flat vector shapes with a thin ink outline, flat colour and a faint paper speckle. A warm, hand-made collage feel. |
| **Photo objects** | Lamp, iPod, earphones, the board lamp, her headshot, the board's cloth | Real photographs with the background removed. The clickable ones (lamp, iPod) get a 3 px off-white "sticker" edge that follows their outline, like a die-cut vinyl sticker. |

### 1.6 Colour palette (exact values)

Only these colours are allowed. Nothing else, and no gradients except the lamp light above.

**Core**

| Role | Light | Dark | Notes |
| --- | --- | --- | --- |
| Ink (text, outlines, hard shadows) | #2A2622 | #2A2622 on paper | Warm near-black |
| Hard shadow colour | #2A2622 | #0B0806 | Deeper at night so it still shows on walnut |
| Paper | #F7F0E4 | #E8DCCB | Pages, pills, buttons, notes |
| Paper bright | #FBF8F2 | #E8DCCB | Polaroid frames, the iPod's lit screen |
| Accent red | #C8442F | #E0684F only directly on the dark desk | Used only for the red thread and the active index tick |
| Tooltip | Ink fill, paper text | same | |

**Desk**

| Role | Light | Dark |
| --- | --- | --- |
| Wood base to highlight | #C9A679 to #E2C9A0 | #2B211A to #3B2E24 |
| Wood streaks | #B08A5A | #241B15 |
| Cutting mat | #1F7A52 | #123D2A |
| Mat grid lines and numbers | #B9D9C7 | #3E6652 |

**Folders** (body, tab and open spread share one colour)

| Folder | Light | Dark | Index highlighter stroke |
| --- | --- | --- | --- |
| Projects | #E7C78E (manila) | #B59A63 | Pink #FF9CC2 |
| Resume | #A9B9CF (dusty blue) | #8998AE | Yellow #FFE45C |
| Contact | #E3A792 (salmon) | #BF8976 | Green #9EEB7A |
| Half baked | #B9A8C9 (lilac) | #9F8FAE | Yellow #FFE45C |
| Spare, unused | #D9B04C (mustard) | #B4913E | |

**Other objects** (same in both themes unless noted)

| Role | Value |
| --- | --- |
| Highlighter bodies | Yellow #E4D946, pink #EA6FA1, orange #EA9C50, each with a near-black cap |
| ID card ink (everything printed or written on the card) | Blue #234A8C |
| Badge metal, clip | Paper mixed with ink: light grey (72% paper), dark grey (45% paper) |
| Lanyard fabric | Paper with a little ink (86% paper), an off-white woven strap |
| Sticker edge on photo objects | #F7F0E4 |
| Cubicle wall | #CFC6B5 (oatmeal), dark #3A3733 (charcoal) |
| Sticky note | #F7E9A0, dark #D9CB86 |
| Board frame wood | #8D4C2F to #CB8662, streaks #61290D (reddish brown) |
| Red thread | #C8442F |
| Blurred background behind any big view | The scene under an 8 px blur and a 35% ink layer |

Colour rules: no green on folders or buttons (green belongs to the mat). No red on text, headings or large fills. No cream page background anywhere: outside an object there is always the desk.

### 1.7 Typography

| Font | Source | Used for |
| --- | --- | --- |
| **Khand** SemiBold (600) | Google Fonts | Headings, folder tab labels, the club name on the ID card |
| **Khand** Bold (700) | Google Fonts | Pill button labels only |
| **Supreme** Regular, Italic, Bold | Fontshare | All other text: body copy, small labels, mat numbers, tooltips, iPod text |
| **La Belle Aurore** Regular | Google Fonts | Handwriting: ID card values and signature, polaroid captions, board notes, the page-not-found note |
| **Special Elite** Regular | Google Fonts | Typewriter letters for the name stamp on the Projects folder and the browser tab icon only |

Type scale:

| Level | Desktop | Phone |
| --- | --- | --- |
| Page title | 64 px, Khand 600, line height 0.95 | 40 px |
| Section heading | 32 px, Khand 600 | 24 px |
| Body | 18 px, Supreme, line height 1.6 | 17 px |
| Small label | 13 px, Supreme | 13 px |
| Folder tab label | 18 px, Khand 600 | 17 px |
| Pill label | 24 px, Khand 700, lowercase | same |

Rules: sentence case everywhere, no uppercase, no letter spacing. Two exceptions, both copied from real objects: the ID card's club name and field labels are capitals, and the name stamp's labels (NAME, OCCUPATION, CITY) are capitals. Minimum text size is 12 px (the ID card's 9 px field labels and the stamp labels are the exceptions). Reading column is 680 px wide. No arrow characters in text: arrows are drawn icons inside buttons.

### 1.8 The shadow system: how you know what is clickable

This is the site's main signifier.

| Kind of object | Shadow | Edge |
| --- | --- | --- |
| **Interactive** | A hard, solid, unblurred shadow offset 4 px left and 4 px down, in ink. Like a sticker lifted off the page. | Vector objects: 1.5 px ink outline. Photo objects: 3 px off-white sticker edge. |
| **Decorative** | A soft blurred shadow: 2 px left, 3 px down, 6 px blur, ink at 25% (37.5% at night). | No outline. |

Interactive objects respond in three states:

| State | What happens |
| --- | --- |
| Rest | Hard shadow 4 px down-left |
| Hover or keyboard focus | Object moves 3 px up and right, shadow grows to 7 px. It looks lifted. Cursor becomes a pointing hand. |
| Pressed | Object moves 4 px down-left onto its shadow, shadow shrinks to nothing. It looks pressed flat. |

All three use one timing: 180 ms, easing cubic-bezier(0.2, 0.8, 0.2, 1). Shadows never rotate with the object: a tilted iPod still casts its shadow straight down-left. There are no focus rings: keyboard focus looks exactly like hover.

### 1.9 Mood

Warm, tactile, analogue, a little nostalgic: manila folders, a rubber stamp, a click-wheel iPod, polaroids, a chalkboard-green notice board. Calm and tidy, not cluttered. Playful through objects, serious where people read (case studies open into a plain, quiet reading page).

### 1.10 Things this design never does

- No top navigation, hamburger menu or written instructions ("click here", "scroll").
- No glass panels, blurred cards or grids of identical rounded cards. Corner radius: 6 px on tooltips, fully round on pills, 0 to 2 px on paper.
- No sound effects and no autoplay. Music only, and only after a click.
- No motion longer than about 1 second, and no motion the visitor did not cause, except once on first load.
- Rejected ideas that must not come back: folders fanned out in a grid, a fully photo-realistic composited desk, neo-brutalism, glassmorphism, a pen stand, handwritten instruction notes, focus rings, lamp hover glow, status stamps on ideas, a Side ventures or hobbies folder (hobbies live on the notice board), thematic board titles, a label on the mat corner.

---

## 2. Spatial Layout & Scene Composition

### 2.1 The frame and how it scales

- Desktop frame: 1280 × 800. One scene px is the smaller of (window width ÷ 1280) and (window height ÷ 800). The frame is centred horizontally. On a wide window the wood and mat simply continue at the sides. On a tall window more mat shows below.
- Nothing in the scene uses normal page flow. Every object is placed at an exact spot and the whole picture scales together.

### 2.2 The desk surface

| Part | Position | Description |
| --- | --- | --- |
| **Wood** | Fills the whole screen, behind everything | Pale oak with fine horizontal grain, darker streaks, three small knots and faint seams between four horizontal planks (each 256 px tall). One seamless tile is 1280 × 1024. At night a dark walnut version fades in over it. |
| **Cutting mat** | x -70, y 96; 1164 × 873 (A2: 60 × 45 cm) | Starts 12% down from the top and runs off the left and bottom edges. Its right edge sits at 85% of the width. So wood shows only as a strip along the top (12% of the height) and down the right (15% of the width), which is where the lamp and highlighters sit. |

The mat is a green self-healing cutting mat with a printed pale-green design: a rounded outline just inside its edge, a fine grid line every 1 cm, a stronger line every 5 cm, ruler ticks every half cm on all four sides, ruler numbers every 1 cm in the margin (12 px Supreme), and six faint protractor lines fanning from the bottom-left corner of the grid at 10, 20, 30, 45, 60 and 80 degrees, each labelled. It has slightly rounded corners and no shadow. It is decoration only.

### 2.3 Desktop desk: where every object sits

| Object | x, y | Size | Turn | Layer | Zone, in plain words |
| --- | --- | --- | --- | --- | --- |
| Cutting mat | -70, 96 | 1164 × 873 | 0° | 1 | Covers the left 85% of the screen below the top strip |
| Earphones | -30, 357 | 199 × 477 | 8° | 2 | Left edge, middle to bottom. Two earbuds at 45% of the height, cable running down behind the iPod and off the bottom |
| Yellow highlighter | 985, 349 | 244 × 62 | -45° | 2 | Right side, middle |
| Pink highlighter | 1042, 423 | 244 × 62 | -45° | 2 | Right side, just below and right of the yellow one |
| Orange highlighter | 970, 434 | 244 × 62 | -45° | 2 | Right side, just below and left |
| **Folder stack** | 289, 286 | 592 × 456 | -3° | 3 | Centre. Its body spans 23% to 69% of the width and 36% to 93% of the height. Tabs rise another 110 px above |
| **ID card badge** | 62, 64 | 143 × 220 | 6° | 4 | Top left. Its lanyard lies in a loose oval loop up and to the right, reaching about 40% across the top |
| **iPod** | 21, 550 | 100 × 213 | 10° | 5 | Bottom left corner |
| **Lamp** | 933, -145 | 425 × 416 | 0° | 6 | Top right corner. Only the round base shows (centre at 1206, 100; about 290 px across). About 80% of it is on screen. Its arm runs up and left off the top edge |
| **About me button** | 592, 21 | 48 × 48 | 0° | 7 | Top centre, on the wood strip |

The three highlighters lie parallel, tilted 45° with their caps pointing up and right, overlapping slightly, half on the mat and half on the wood. They sit on the mat's right edge.

A simple map of the desktop desk:

| | Left | Centre | Right |
| --- | --- | --- | --- |
| **Top** | ID card badge with coiled lanyard | About me button (on the wood strip) | Lamp base, partly off screen |
| **Middle** | Earbuds | Folder tabs, then the Projects folder with its name stamp | Three highlighters |
| **Bottom** | iPod, earphone cable | Folder body | Bare wood |

The stack sits a little left of centre, leaving empty mat on the right for future objects.

### 2.4 Layers and depth

Back to front on the desk:

1. Wood
2. Mat, and the night glow
3. Earphones and highlighters (decorative, soft shadows)
4. Folder stack (it rises above the ID card's lanyard while a folder peeks open)
5. ID card badge
6. iPod
7. Lamp
8. About me button
9. While a folder is open: an invisible layer that catches clicks on the desk, with the iPod and lamp lifted above it so they still work
10. The open folder
11. Full-screen views (reading view, ID card view) with their blurred background
12. The lamp's light burst
13. Tooltips

Depth comes from four things working together: overlap (the lanyard under the folders, the cable under the iPod), the two kinds of shadow, the consistent light direction, and small hand-placed imperfections. Nothing is perfectly square: the stack is turned 3°, each folder in it is nudged a few px and a fraction of a degree, the stamp is 1.5° off, the headshot is 2° off in its window.

### 2.5 Notice board: where everything sits

Frame 1280 × 800, but fitted as if it were 880 tall so the desk edge and lamp base always show below the board.

| Object | x, y | Size | Turn | Layer |
| --- | --- | --- | --- | --- |
| Cubicle wall | Fills the screen | | | Back |
| Desk strip (the desk's far edge) | From y 774 to the bottom, full width | 26 px or more tall | | 1 |
| Board with frame | 50, 20 | 1180 × 747, frame 48 px wide | 0° | 1 |
| Pool of lamp light (night only) | Centred at 870, 600 | 840 across | | 2 |
| Polaroid 1 | 131, 217 | 144 × 175 | -4° | 3 |
| Note 1 (index card) | 179, 514 | 208 × 125 | 3° | 3 |
| Polaroid 2 | 385, 280 | 144 × 175 | 3° | 3 |
| Polaroid 3 | 577, 461 | 144 × 175 | -5° | 4 |
| Note 2 (index card) | 804, 242 | 208 × 125 | -3° | 3 |
| Polaroid 4 | 940, 503 | 144 × 175 | 4° | 3 |
| Red thread and pins | Over all pieces | | | 30 |
| Board lamp | 974, 289 | 377 × 583 | 1° | 40 |
| Back to my desk button | 616, 748 | 48 × 48 | 0° | 41 |
| Speaker button | 24, 24 | 48 × 48 | 0° | 42 |
| Stage titles (blank for now) | 116, 178 / 572, 417 / 796, 199 | | -3°, -2°, -2° | 2 |

The board fills almost the whole wall. The six pieces zigzag across it from left to right, alternating high and low. The lamp stands on the desk strip at the right, overlapping the board's right edge and bottom-right corner. The back button sits bottom centre, straddling the frame's lower edge.

### 2.6 Phone desk (390 × 844)

| Object | x, y | Size | Turn | Zone |
| --- | --- | --- | --- | --- |
| Cutting mat (portrait, 45 × 60 cm) | -40, 66 | 648 × 864 | 0° | Everything below a thin wood strip at the top |
| Folder stack, turned on its side | 5, 286 | 338 wide × 439 tall | 90° | Lower half, almost full width. Tabs run down the right edge, labels turned to read top to bottom |
| ID card badge | 118, 112 | 106 × 163 | -5° | Upper middle. Its lanyard runs up under the lamp |
| iPod | 19, 83 | 74 × 158 | 12° | Upper left |
| Lamp base | Centre 330, 58 | About 215 across | 0° | Top right corner, partly off screen |
| About me button | 16, 20 | 48 tall, wide enough for its label | 0° | Top left |

Highlighters and earphones are left off the phone desk.

---

## 3. Complete Inventory of Interactive Objects

There is no dragging and no double-click anywhere on the site. Everything is hover (desktop), click or tap, keyboard, and scroll.

### 3.1 Folder stack (the hero object)

**Visual appearance**

- Four manila-style file folders stacked neatly, each a 592 × 456 landscape rectangle with square corners, a 1.5 px ink outline, a flat colour and a fine see-through paper speckle (dark and light flecks, like recycled card).
- Order from front to back: **Projects** (manila), **Resume** (blue), **Contact** (salmon), **Half baked** (lilac).
- Each folder behind sits 24 px higher than the one in front, so a coloured band of each shows above the last, like a staircase.
- Each folder has a tab on its top edge: 148 × 28 px, a quarter of the folder's width, with slanted sides and rounded top corners. The four tabs sit in four positions left to right (Projects far left, Half baked far right), so together they span the full width and none hides another. Labels are centred in Khand SemiBold 18 px, ink, sentence case.
- Each folder is two layers of card: a back panel (with the tab) that stands 10 px taller than the front cover. In that 10 px gap you see the cream top edges of the sheets inside: three sheets in Projects and Half baked, one in Resume and Contact.
- Hand-placed looseness: Resume is shifted 5 px left and turned -0.6°, Contact 4 px right and +0.5°, Half baked 3 px left and -0.4°. The whole stack is turned -3°.
- The stack casts one hard shadow (it is interactive).

**The name stamp** (on the Projects folder's front cover only)

- A rubber address stamp impression in the upper left of the cover, 340 × 132 px, 36 px in from the left and 40 px down, turned -1.5°.
- A double-ruled box (thick outer line, thin inner line) divided into three rows. Each row has a tiny bold capital label in its top-left corner and a typewriter entry:
  - NAME: **Ananya Bhatt** (22 px)
  - OCCUPATION: **Interaction & Digital Product Designer** (15 px, fills the row)
  - CITY: **Dehradun** (22 px)
- Ink #2A2622, the same as the tab labels. The edges wobble slightly and the ink thins in a few soft patches, so it reads as stamped by hand, not printed.

**Trigger and interaction**

| Action | Result |
| --- | --- |
| Hover over a folder's tab or visible band (after 120 ms, so passing over does nothing) | **Peek.** That folder opens about an inch. Its back panel and tab slide up 30 px. Its front flap leans toward you on its bottom edge by 12°, in perspective, so its top edge widens. Its sheets rise into the gap, back sheet first, 40 ms apart, fanned slightly, and a small label appears at each sheet's top right: "2026 case study" (Projects), "Resume", "Note" (Contact), "Rough idea" (Half baked). Folders in front of it nudge down 6 px to make room. The whole stack also lifts 3 px with a bigger shadow. |
| Move away | Everything settles back: sheets sink first, then the flap and back panel close. |
| Keyboard focus | Same peek, at once. |
| Click, tap or Enter | The folder **opens** (3.2). On a phone it opens as a full-screen reading page (section 6). |

Hovering Projects works over its whole body. The folders behind are reached by their tabs and visible bands.

**Content inside:** see 3.2.

### 3.2 The open folder

**Functional flow**

Clicking a folder plays one continuous move, 1.06 seconds:

1. **Lift, turn and travel (0 to 0.54 s).** The folder lifts off the stack, turns a quarter turn from landscape to upright like a closed book, grows from 87% to full size and glides to the centre of the screen.
2. **Cover opens (0.54 to 1.06 s).** The front cover swings open to the left on its spine, a flat flip like turning a book cover, while the whole thing slides half a page right so the open spread ends centred. The hard shadow softens, since an open folder is no longer a button.

At the same moment the desk clears itself, as you would push things aside on a real desk:

| Object | Where it goes |
| --- | --- |
| Highlighters | Slide to the right edge and turn almost upright, below the lamp, mostly off screen |
| ID card badge | Turns on its side and slides half off the left edge, its lanyard trailing off the top left |
| iPod and earphones | Slide down into the bottom-left corner together. The iPod tilts to -14° with its whole screen still visible, and still works |
| About me button | Fades out |
| Lamp | Stays, and still works |

They leave one after another, 50 ms apart (highlighters, then the ID card, then the iPod), each on a gentle curve, taking half a second.

**Visual appearance of the open spread**

- Two upright panels side by side, each 524 × 680, in the folder's colour with the same speckle and ink outline, joined at a centre spine. Total 1048 wide, centred, sitting 34 px below centre.
- The folder's tab now sticks out of the right panel's right edge, its label turned to read top to bottom. (Projects: near the top. Half baked: near the bottom.)
- **Left panel** (inside of the cover): a sheet of cream ruled index paper, 440 × 568, inset 42 px from the left and 56 px from the top, with faint lines every 44 px and a soft shadow. A small "Index" label sits at its foot.
- **Right panel:** a stack of pages the same size. Up to two page edges peek out behind the top page, one shifted up-left and turned -0.8°, one up-right and turned 0.9°.
- A **"close folder"** button (a round button with a left arrow, see 3.11) hangs just above the left panel's top-left corner.

**What each folder holds**

| Folder | Left panel | Right panel |
| --- | --- | --- |
| **Projects** | Title "Projects" (Khand 32 px), then a numbered index: "01 Case study one, title TBD", "02 Case study two, title TBD", "03 Case study three, title TBD" | A preview page for the chosen case study |
| **Half baked** | Title "Half baked", then "01 Rough idea one, title TBD", "02 Rough idea two, title TBD", "03 Rough idea three, title TBD" | A preview page for the chosen idea |
| **Resume** | Only a "download pdf" pill button (Khand Bold, paper, ink outline, hard shadow). No title | Her full resume on one page that scrolls inside itself (text in section 8) |
| **Contact** | Title "Contact", then a note written along the ruled lines: "I'm open to interaction design, UI/UX and digital product design roles, anywhere in India." | Three rows separated by thin lines: **Email** ananyabhatt2000@gmail.com, **LinkedIn** ananya-bhatt-dsgn, **Instagram** @ananyabhatt90 |

**Index interaction** (Projects, Half baked)

- Each row is 44 px tall and sits on a ruled line: a small number, then the title in Supreme 18 px.
- The active row is bold, has a small red tick to its left, and a **highlighter stroke** behind its title: an uneven-edged band in the folder's highlighter colour, blended like real highlighter ink.
- Hovering or focusing another row draws the highlighter stroke across its title from left to right in 0.25 s. Leaving wipes it back in 0.15 s.
- Clicking a row makes that page come up from the stack and settle on top (a small shuffle: it starts 16 px right, 14 px down and turned 1.4°, and settles in 0.3 s).

**Preview page** (the top page in Projects and Half baked)

- Cream paper with an ink outline and a hard shadow, because it is clickable. It lifts on hover.
- Content, top to bottom: small label "Case study 01" (or "Rough idea 01"), the title in Khand 32 px, a grey cover image box (15:8) reading "Cover image TBD", then three short sections with Khand headings: **Problem** ("TBD. A sentence or two on the problem."), **My role** ("TBD."), **Outcome** ("TBD, in one line."), and a bold last line "Read the case study".
- It scrolls inside itself if it is too long. Its scroll bar shows only while scrolling.
- **Click it** to open the full-screen reading view (3.3).

**Contact and Resume interactions**

- Clicking the email copies it. A small dark "Copied!" label slides up 8 px above it and fades after 2 seconds. Tooltip: "Copy email".
- LinkedIn and Instagram are underlined links that open in a new tab (https://www.linkedin.com/in/ananya-bhatt-dsgn/ and https://www.instagram.com/ananyabhatt90/).
- "download pdf" downloads her one-page resume, saved as "Ananya Bhatt resume.pdf".

**Closing**

Click "close folder", click anywhere on the desk around the folder, or press Esc. The move plays backwards in 0.94 s: the cover closes (0.5 s), then the folder turns, shrinks and flies back into its place in the stack (0.44 s). The swept objects slide home as it lands, and About me fades back in.

### 3.3 Full-screen reading view

**Visual appearance**

- The desk and open folder blur (8 px) under a 35% ink layer.
- One long sheet of cream paper, 840 px wide, centred, starting 40 px from the top and running off the bottom of the screen. No shadow, no outline: it is a quiet reading surface.
- Inside, a 680 px text column: small label ("Case study 01"), title in Khand 64 px, an opening paragraph, then sections with 32 px Khand headings and 18 px body text. Images break out wider than the text, to 800 px, at 16:9.
- Current placeholder content: lede "Placeholder lede, TBD. One or two sentences that say what this project is and why it matters.", then a cover image box, **Overview**, **Problem**, **My role**, a wide image box, **Process**, **Outcome**, each with placeholder paragraphs marked TBD.

**Trigger and flow**

- Opens by **growing out of the preview page**: the sheet is revealed from the exact rectangle of the preview page outward to full size in 0.45 s, then its words and the controls fade in.
- Controls (all round paper buttons with hard shadows):
  - Top left: speaker (music on/off) and bulb (light/dark).
  - Top right: × (close).
  - Middle of the left and right edges: arrow buttons that expand on hover into "previous case study" and "next case study". The first has no previous, the last has no next.
- Left and right arrow keys also move between case studies. The words cross-fade in place and the page returns to the top.
- × or Esc: the words fade first, then the sheet shrinks back into the preview page (0.56 s in all). Esc again closes the folder. Each Esc goes back exactly one step.

### 3.4 ID card badge

**Visual appearance on the desk**

- A portrait membership card inside a clear plastic badge holder with a light grey metal rim (143 × 220, 6 px rim, rounded corners, ink outline), lying top left, turned 6°.
- A small metal clip bites a tab at the top of the holder. From the clip an off-white woven lanyard with stitched edges runs out in one loose closed loop, up and to the right across the top of the desk, and back.
- Two clear side grips and one diagonal band of glare across the plastic make it read as a card behind plastic.
- Hard shadow: it is clickable.

**The card front** (cream paper, everything in blue #234A8C)

- Club name in two lines of bold Khand capitals: **NO IDEA / CREATIVE CLUB**
- Small capitals beneath: MEMBERSHIP CARD, then a thin rule.
- Left column, each a tiny capital label with a handwritten value on a dotted line:
  - NAME: Ananya Bhatt
  - NATIONALITY: Indian
  - EXPERTISE: Interaction & / Digital Product / Design (three lines)
  - A fourth field at the bottom left: label TBD, value TBD (placeholder)
- Right: her headshot in a rounded-corner window with a thin blue outline, sitting 2° crooked like a slipped-in print, slightly desaturated and warmed.
- Bottom right: SIGN, with her signature "Ananya" in large handwriting, tilted -6°, over a line.

**The card back**

- Header: NO IDEA CREATIVE CLUB (smaller), a rule.
- SKILLS, handwritten on dotted lines: UX Research, Wireframing, Data Interpretation, Heuristic Evaluation, UX/UI, Usability Testing, Game design, Branding & Identity.
- SOFTWARE: Framer, FigJam, Figma, Claude Design, Unity, Canva.
- CONTACT, three typed rows on dotted lines: EMAIL ananyabhatt2000@gmail.com, INSTAGRAM @ananyabhatt90, LINKEDIN ananya-bhatt-dsgn.

**Trigger and interaction**

| Action | Result |
| --- | --- |
| Hover or focus the badge on the desk | It lifts, and the **back of the card slides out** from behind the holder to the right (46% of its width), tilted 6°, in 0.28 s: a peek that the card has a second side. Tooltip: "Open ID card". |
| Click the badge or its peeking back | Opens the **big view**. |

**The big view**

- The desk blurs under the ink layer. The badge **drops in from the top of the screen on its lanyard** with a small bounce (0.45 s) and hangs in the centre: a vertical strap from the top edge, the metal clip, then the holder, about 340 px wide.
- It **sways gently** like something hanging: 0.8° each way, every 5 seconds.
- **Click the card, or anywhere on the blurred space around it**, and it **turns over** (0.6 s, a 3D flip around its vertical axis) with a little swing that settles in 1.3 s. Click again to turn it back. The reason: nothing on the card says it has a back, so any stray click reveals it.
- On the back, clicking the email copies it with the "Copied!" label. Instagram and LinkedIn open in a new tab. These clicks do not flip the card.
- Controls: speaker and bulb top left, × top right.
- **Only × or Esc closes it.** The badge is pulled back up off the top (0.22 s) and focus returns to the badge on the desk.

### 3.5 iPod

**Visual appearance**

- A photograph of a silver iPod nano (the tall, slim, click-wheel kind), 100 × 213, lying bottom left, turned 10°, with the off-white sticker edge and a hard shadow.
- Upper half: a tall black glass face. Lower half: brushed silver aluminium with a black click wheel printed with MENU, back, forward and play/pause marks around a grey centre button.
- At rest the screen is **off**: plain black glass.

**The lit screen** (drawn live, not part of the photo)

- A portrait rectangle set inside the black glass with a black border all round, off-white (#FBF8F2) with a faint glare across its top left.
- Top: a thin grey status bar with a play triangle (or two pause bars while playing) at the left and a battery at the right.
- Centre: a flat light-grey rounded square with a **black music note** (two joined quavers). This is the stand-in for album art.
- Below: the song title in bold, **Thousand Miles**, and the composer in grey, **Music Unlimited**.
- Bottom: a thin rounded progress bar that fills dark from the left as the song plays.
- On the phone the text is hidden (too small): status bar, music-note tile and progress bar only.

**Trigger and flow**

| Action | Result |
| --- | --- |
| Hover or focus | iPod lifts. The screen lights up (fades in over 0.18 s) showing the play symbol, the tile and the names: a preview of what a click will do. Tooltip: "Play music". |
| Click anywhere on the iPod | Music starts. Screen stays lit, symbol becomes pause, progress bar runs. Tooltip becomes "Pause music". |
| While playing | Names too long for the screen slide slowly sideways and back (7 s each way, pausing at each end), like a real iPod. |
| Click again | Pauses. The screen goes dark when the pointer leaves. |

**Content:** one track on a loop, "Thousand Miles" by Music Unlimited, a mellow chillhop instrumental, 1 minute 55 seconds, at 60% volume. Music is always off on arrival. Once started it keeps playing across every view (folders, reading view, ID card, notice board), and every view has a speaker button to stop it.

### 3.6 Earphones

A photograph of classic grey-silver earbuds on a thin grey cable: two buds at the top joining into one cable that runs down, 199 × 477, turned 8°. They lie along the left edge with the cable passing under the iPod as if plugged in. Soft shadow, no edge. Decorative: no interaction. They move with the iPod when a folder opens. Not shown on phones.

### 3.7 Desk lamp

**Visual appearance**

- A photograph of a black metal desk lamp seen from directly above: only its round, weighted base shows, glossy black with concentric rings, with the arm leaving its centre toward the upper left and running off the top of the screen. Off-white sticker edge, hard shadow.
- Top right corner, partly off screen. It reads as "the lamp is up there, out of view".

**Trigger and flow**

| Action | Result |
| --- | --- |
| Hover or focus the round base | Lifts. Nothing else changes. Tooltip: "Turn lamp on" (or "Turn lamp off"). |
| Click the base | **Switches the whole site between light and dark.** A warm burst of light grows from where the lamp's shade would be (just off the top edge, left of the base) and fills the screen in 0.9 s while every colour cross-fades together: wood to walnut, mat to deep green, folders to muted tones, paper to a warmer cream. Switching off, the light gathers back into the shade in 0.7 s. |

Only the round base is clickable, not the empty corners of the photo. The choice is remembered for the next visit. A first-time visitor gets the theme their device prefers.

### 3.8 Highlighters

Three fat, flat highlighters drawn as vector shapes, each 244 × 62: a rounded body in yellow, pink or orange with a slightly shaded lower face, a sloped shoulder and a near-black rounded cap with a seam line. Matte, no shine, no branding. They lie parallel at 45° on the right. Soft shadows. Decorative: no interaction. They echo the highlighter strokes used inside the folders. Not shown on phones.

### 3.9 About me button

**Visual appearance:** a 48 px round paper button with an ink outline, a hard shadow and a hand-drawn up arrow (straight stem, open V head), top centre.

**Trigger and flow**

| Action | Result |
| --- | --- |
| Hover or focus | The circle **stretches into a pill** from its centre, growing evenly to both sides with a slight springy overshoot. The arrow slides up and out, and the words **about me** (lowercase Khand Bold 24 px) slide in. It also lifts. |
| Click | The camera swings up to the notice board (1 s). |
| Scroll up with the wheel or trackpad on the bare desk | Same pan. |
| First visit only | After the desk settles, the button opens into its pill by itself for 1.4 seconds and closes again, so visitors learn what the arrow means. |

On touch screens there is no hover, so the pill always shows its label with the arrow beside it.

### 3.10 Notice board objects

**Wall.** Flat oatmeal fabric with a very fine speckle. Charcoal at night.

**Desk strip.** A band of the same desk wood along the bottom of the screen: the far edge of the desk, where the lamp stands. A thin dark line marks its top edge.

**Board.** A large landscape board in a wide wooden picture frame.
- Frame: warm reddish-brown wood, 48 px wide, grain running along each side, with mitred (diagonal) corner joints. It has moulding: a broad outer band, a dark groove, a raised lighter lip and a dark line where it meets the board. Soft shadow on the wall.
- Surface: a photograph of **dark green woven book cloth with chalk smudges and scratches**, darker toward the corners. It looks like a well-used chalkboard that you can pin things to.
- At night the board and frame darken (a 45% ink layer) with the room.

**Pieces** (reusable; all have soft shadows)

| Piece | Size | Look |
| --- | --- | --- |
| Polaroid | 144 × 175 | Off-white frame, a square photo with an 8 px border at top and sides, and a handwritten caption centred in the deeper bottom border (16 px). Today: a grey square reading "photo TBD" and the caption "caption TBD". |
| Index card | 208 × 125 | Cream paper with four faint ruled lines and handwriting (18 px). Today: "note TBD". |
| A6 sheet | 172 × 243 | Cream paper with nine ruled lines for handwriting, or a printed image such as a sketch. Available, not yet placed. |
| Sticky note | 125 × 125 | Pale yellow square with handwriting, up to about 20 words. Available, not yet placed. |

Each piece is tilted within 5° either way.

**Pins.** Round, glossy black map pins about 23 px across, each with a small white highlight and a soft shadow, pushed in near the top centre of a piece.

**Red thread.** A thin red thread (1.6 px, #C8442F, soft shadow) runs from pin to pin, left to right, in order: polaroid 1, note 1, polaroid 2, polaroid 3, note 2, polaroid 4. Between pins it hangs in a natural sag, dipping below the lower of the two pins, deeper for longer spans. It is the story line: the order of her life.

**Clusters.** Pieces can be grouped. A group lifts as one on hover and zooms as one. Today each piece is its own group of one.

**Stage titles.** Three spots are reserved for chalk titles in her handwriting, each naming a life stage (a place or a time). They are blank for now.

**Board lamp.** A photograph of the same black lamp, now seen from the front: a round stepped base at bottom right, a jointed arm with a looped cable rising up and left, and a dome shade at top left pointing down toward the board. 377 × 583, off-white sticker edge, hard shadow. Two matching photos: off (pale inside the shade) and on (a glowing warm amber bulb), which cross-fade with the theme.

**Trigger and interaction on the board**

| Object | Action | Result |
| --- | --- | --- |
| A piece or group | Hover or focus | The group lifts and its soft shadow becomes the hard 7 px shadow. Tooltip: "Zoom in". |
| A piece or group | Click | **Cluster zoom.** The group flies from its place to the centre and grows up to 2.4 times, pins still in it, over the blurred board (0.45 s). |
| In the zoom | Side arrow buttons ("previous", "next") or the arrow keys | Step along the thread to the neighbouring group, which slides in 80 px from that side while fading in. No loop: the first group has no previous, the last has no next. |
| In the zoom | ×, Esc or a click outside the group | It flies back to its place (0.34 s). |
| Board lamp | Click any part of the lamp's shape | Switches light and dark, with the burst starting at its shade. Tooltip: "Turn lamp on" / "Turn lamp off". |
| Speaker button, top left | Click | Music on or off. |
| "back to my desk" button, bottom centre | Hover: expands into a pill (down arrow becomes the words). Click | Camera swings back down to the desk. |
| Anywhere | Scroll down, or Esc | Back to the desk. |

The zoom has no caption, label or counter. Cluster zoom is desktop only.

### 3.11 Shared controls

**Expanding pill** (about me, back to my desk, close folder, previous / next)

- Rest: a 48 px circle, paper fill, 1.5 px ink outline, hard shadow, with a drawn arrow (2.6 px stroke, round ends) pointing the way it will take you.
- Hover or focus: grows into a pill wide enough for its label plus 18 px each side. The arrow slides out in the direction it points and fades. The label fades and slides in a moment later. The pill lifts.
- Three growth directions: from the centre (about me, back to my desk), to the right from a pinned left edge (close folder, previous), to the left from a pinned right edge (next).
- Pressed: flat on the surface.

**Round icon buttons** (48 px, paper, ink outline, hard shadow, lift on hover)

| Button | Where | Icon and states | Tooltip |
| --- | --- | --- | --- |
| Close | Top right of every big view | × | "Close (Esc)" |
| Speaker | Top left of every big view and the board | Speaker with sound waves while music plays, speaker with a small cross while off | "Music off" / "Music on" |
| Bulb | Next to the speaker, wherever the lamp is out of view | Outlined bulb in light theme, filled bulb in dark | "Dark mode" / "Light mode" |

The bulb does the lamp's job, and the light burst starts from the bulb itself.

**Tooltip.** A small dark label (ink fill, paper text, Supreme 13 px, 6 px corners, no shadow) centred above the object, appearing after 400 ms of hover or at once on keyboard focus, fading in 120 ms. It flips below if there is no room above. Never shown on touch.

**"Copied!" label.** Same look as a tooltip. Slides up 8 px and fades in over 0.2 s above the copied text, stays 2 seconds.

### 3.12 Page not found

For a wrong or broken link. The same wood and mat with nothing on them except:
- A ruled cream index card (420 × 250, centre of the screen, turned -3°, soft shadow) with one handwritten line: **"Hmm, this page isn't on my desk."**
- Below it a pill, already open, reading **back to my desk** with a left arrow, which goes to the real desk.

---

## 4. Micro-Interactions, Physics & Animations

Nothing uses a physics engine. Every motion is a timed transition with a chosen easing curve. "Spring" below means a curve that overshoots slightly and settles.

### 4.1 Easing curves used

| Name | Curve | Feel |
| --- | --- | --- |
| Lift | cubic-bezier(0.2, 0.8, 0.2, 1) | Quick start, soft landing |
| Spring | cubic-bezier(0.34, 1.36 to 1.45, 0.5 to 0.64, 1) | Overshoots a little, settles |
| Smooth | cubic-bezier(0.45, 0, 0.25, 1) | Eases in and out, weighted toward the end |
| Pan | cubic-bezier(0.65, 0, 0.35, 1) | Symmetrical ease in and out |
| Settle back | cubic-bezier(0.3, 0, 0.2, 1) | Gentle return |

### 4.2 Every transition

| Interaction | What moves | Duration | Easing |
| --- | --- | --- | --- |
| Hover lift, press (all interactive objects) | Object 3 px up-right, shadow 4 to 7 px; press: 4 px down-left, shadow to 0 | 180 ms | Lift |
| Folder peek: back panel and tab rise 30 px | | 0.45 s | Lift |
| Folder peek: front flap leans 12° toward you | | 0.6 s | Spring |
| Folder peek: sheets rise 26, 18 and 10 px with a slight fan | Start 60, 100, 140 ms after hover | 0.6 s each | Spring |
| Folder peek: folders in front drop 6 px | | 0.34 s | Lift |
| Folder peek: sheet labels fade in | After 0.16 s | 0.12 s | Linear |
| Peek closing | Sheets sink (0.32 s), then flap and panel return after 0.1 s (0.4 s) | | Settle back |
| Hover intent delay on folders | | 120 ms | |
| Folder open, phase A: lift, quarter turn, grow 87% to 100%, travel | | 0.54 s | cubic-bezier(0.45, 0.05, 0.25, 1) |
| Folder open, phase B: cover flips 180°, spread slides half a page | Starts at 0.54 s | 0.52 s | Smooth |
| Folder close: cover closes, then flies home | 0.5 s, then 0.44 s | 0.94 s total | The opening curves reversed |
| Desk objects pushed aside | 50 ms apart per group | 0.5 s (turn 0.58 s) | Fast start, long glide. Across and down ease differently so each travels a slight curve |
| Desk objects return | Start 0.42 s into closing | 0.48 s | Smooth |
| About me fades away / returns | | 0.2 s / 0.25 s | Ease out |
| Index highlighter stroke draws left to right | | 0.25 s in, 0.15 s out | Ease out / ease in |
| Index page shuffle to the top | From 16 px right, 14 px down, 1.4° | 0.3 s | Lift |
| Reading view opens from the preview page | Sheet reveal | 0.45 s | Smooth |
| Reading view words and controls fade in | After 0.3 s | 0.18 s | Linear |
| Reading view closes | Words fade 0.08 s, sheet shrinks 0.45 s | 0.56 s total | Smooth |
| Previous / next case study | Words cross-fade | 0.2 s | Linear |
| ID card peek on desk: back slides out 46%, turns 6° | | 0.28 s | Lift |
| ID card big view drops in | From above the screen | 0.45 s | cubic-bezier(0.34, 1.3, 0.64, 1), a small bounce |
| ID card leaves | Up and out | 0.22 s | Ease in |
| ID card flips | Half turn | 0.6 s | Smooth |
| ID card swing after each flip | -0.8°, 3.5°, -2.2°, 1°, -0.8° | 1.3 s | Ease out |
| Pill expands | Width | 0.32 s | Spring |
| Pill arrow slides out, label slides in | Arrow 0.24 s; label 0.22 s after a 0.1 s wait | | Ease in / ease out |
| iPod screen lights | Fade | 0.18 s | Linear |
| iPod progress bar | Width steps | 0.25 s | Linear |
| Theme change | Every colour cross-fades together | 0.9 s | Ease in out |
| Light burst on | Circle grows from 4% to 100%, fading out | 0.9 s | Ease out |
| Light burst off | Circle shrinks from 100% to 4%, brightening then gone | 0.7 s | Ease in |
| Look up, desk to board and back | The camera turns 90° about a point half a screen in front of the desk, so the desk tips away as the board swings down | 1 s | cubic-bezier(.6,0,.3,1) |
| Board depth with the mouse (laptops) | Wall 4 px, board and pieces 9 px, lamp and desk edge 22 px at the window's edge, vertical about half | eases in, about 0.5 s | Follows the pointer |
| Cluster zoom in / out | Fly and scale, up to 2.4 times | 0.45 s / 0.34 s | Smooth |
| Cluster step along the thread | Slide 80 px and fade | 0.36 s | Smooth |
| Blurred background | Fades in | 0.3 s | Linear |
| Tooltip | Fade, after 400 ms hover | 120 ms | Ease out |
| "Copied!" | Slide up 8 px and fade; holds 2 s | 0.2 s | Ease out |
| Phone folder opens | Grows from its place in the stack to full screen | 0.48 s | Smooth |

### 4.3 First-load sequence (once per browser session)

The wood and mat are there at once. Then the objects arrive one by one, 50 ms apart, in this order: ID card, iPod with earphones, highlighters, About me, lamp, folder stack. Each waits until its picture has loaded, then:

- drops in from 12 px above, shrinking from 103% to 100% and fading in, over 0.35 s (ease out);
- its shadow tightens from soft to its final hard offset as it lands.

Three small cues are built into it:
1. The **iPod screen lights up** as it lands and stays lit for 0.6 s.
2. The **Projects folder peeks open** as the stack lands and holds for 0.4 s.
3. The **About me button opens into its pill** for 1.4 s, then closes.

On a slow connection the same thing happens as pictures arrive, so the desk fills in gradually and is never blank. On later page loads in the same session the desk simply appears.

### 4.4 Ambient animation

- The hanging ID card sways (0.8° each way, 5 s cycle).
- Long names on the iPod screen scroll sideways while music plays.
- Nothing else moves by itself.

### 4.5 Cursor

- Pointing hand over anything clickable: folders, ID card, iPod, lamp base, pills, round buttons, index rows, the preview page, links, board pieces, and the space around the ID card in its big view.
- Default arrow everywhere else. Decorative objects let clicks pass through them.

### 4.6 Sound

- No sound effects of any kind.
- One music track, started only by a click on the iPod or a speaker button, looping at 60% volume.

### 4.7 Keyboard

- Tab moves through: the four folders, ID card, iPod, lamp, About me. Focus looks like hover (lift, tooltip, peek, pill opening).
- Enter or Space activates.
- Esc always goes back one step and returns focus to the thing that opened the view.
- Left and right arrows move between case studies in the reading view and between groups in the cluster zoom.

### 4.8 Reduced motion

If the visitor's device asks for less motion, every movement above becomes a plain 150 ms fade: no lift, no flight, no flip, no pan, no burst, no sway, no scrolling text. Shadows still change on hover.

---

## 5. User Flows & Scenes

### 5.1 Arrival

1. The page opens on the desk. Wood and mat first, then the objects settle in (4.3). Theme follows the device, or the visitor's last choice.
2. Music is off. Nothing is open.
3. From here, six things can be done: open a folder, open the ID card, play music, switch the lamp, go to the notice board, or hover around to discover.

### 5.2 Reading her work (the main path)

1. Hover the folder tabs: each folder peeks open and shows what kind of sheets it holds.
2. Click **Projects**. The folder lifts, turns, flies to the centre and opens. The desk clears.
3. The index on the left lists the case studies. The first is active, its preview on the right.
4. Hover another title (highlighter stroke), click it (that page shuffles to the top).
5. Click the preview page. It grows into the full-screen reading view.
6. Read by scrolling. Use the side arrows or arrow keys for the next or previous case study.
7. × or Esc: back to the open folder. Esc again, "close folder" or a click on the desk: the folder closes and flies home, objects slide back.

**Half baked** works identically, with "Rough idea" pages.

### 5.3 Resume

1. Click **Resume**. Same opening.
2. Right: the resume page, scrolling inside itself. Left: "download pdf".
3. Click it to download. Close as above.

### 5.4 Contact

1. Click **Contact**.
2. Left: her note. Right: email, LinkedIn, Instagram.
3. Click the email to copy ("Copied!"), or a link to open it in a new tab. Close as above.

### 5.5 ID card

1. Hover the badge: it lifts and its back peeks out.
2. Click: the desk blurs and the badge drops in on its lanyard, swaying.
3. Click the card or the space around it: it flips to the back (skills, software, contact). Click again: front.
4. On the back, copy the email or open a link.
5. × or Esc: it is pulled away and the desk returns.

### 5.6 Music

1. Hover the iPod: its screen lights as a preview.
2. Click: music plays, the screen stays lit, names scroll, the bar fills.
3. Music continues through every other flow. Stop it by clicking the iPod again, or the speaker button in any big view or on the board.

### 5.7 Light and dark

1. Click the lamp base: the burst of light spreads and the desk becomes night.
2. Click again: the light gathers back, daytime returns.
3. Inside big views, the bulb button does the same. On the board, the lamp itself does.
4. The choice persists across views and visits.

### 5.8 About me (the notice board)

1. Hover the arrow at top centre (it opens to "about me") and click, or scroll up.
2. The camera swings up to the wall.
3. Follow the red thread left to right. Hover a piece (it lifts), click (it zooms in).
4. In the zoom, step along the thread with the arrows. ×, Esc or a click outside returns to the board.
5. "back to my desk", scrolling down or Esc swings back down.

### 5.9 State map

| From | Action | To |
| --- | --- | --- |
| Desk | Click folder | Open folder |
| Open folder | Click preview page (Projects, Half baked) | Reading view |
| Reading view | ×, Esc | Open folder |
| Open folder | Close folder, click desk, Esc | Desk |
| Desk | Click ID card | ID card view |
| ID card view | Click card or around it | Other side of the card |
| ID card view | ×, Esc | Desk |
| Desk | About me, scroll up | Notice board |
| Notice board | Click a group | Cluster zoom |
| Cluster zoom | ×, Esc, click outside | Notice board |
| Notice board, cluster zoom | Back to my desk | Desk |
| Notice board | Scroll down, Esc | Desk |
| Any | Lamp or bulb | Same view, other theme |
| Any | iPod or speaker | Same view, music toggled |
| Wrong address | | Page not found, then "back to my desk" to the desk |

While a folder is open, only the folder, the iPod and the lamp respond. While the ID card or reading view is open, only that view responds.

---

## 6. Responsive Strategy (Desktop vs. Mobile)

The rule: **never reflow the scene, rescale it.** The desk is a composed picture, so it is fitted to the screen like a photo, and recomposed only when the screen's shape changes from landscape to portrait.

### 6.1 Which layout each screen gets

| Screen | Layout used |
| --- | --- |
| Landscape, 768 px wide or more (laptops, desktops, landscape tablets) | Desktop desk, 1280 × 800 frame |
| Narrower than 768 px (phones, narrow windows) | Phone desk, 390-wide frame |
| Portrait, 768 to 1199 px wide (portrait tablets) | Phone desk, scaled up to fit the screen height and centred |

### 6.2 Desktop windows of any size

- The 1280 × 800 frame is fitted inside the window (the smaller of width ÷ 1280 and height ÷ 800) and centred. Nothing is ever cut off.
- Wider windows: wood and mat continue left and right. Taller windows: more mat below.
- The notice board fits as 1280 × 880, so the lamp's base and the desk edge always show under the board.
- The open folder shrinks further if the window is too short for it plus its close button.
- The ID card's big view narrows on short screens so the whole card shows under its strap.
- The reading view keeps full-size text whatever the window height, because it scrolls.
- Buttons never go below 44 px on screen, however small the window.
- Checked from 1024 × 768 up to 2560 × 1300.

### 6.3 Phone: the desk recomposed

- Same objects, new arrangement for a tall screen (table in 2.6): the folder stack is turned on its side so it fills the width, with its tabs running down the right edge.
- Highlighters and earphones are removed to keep it uncluttered.
- The stack steps only 6 px per folder so it fits beside the screen edge.
- Each lower folder's tap area is a generous strip along its tab, at least 44 px.
- One scene px is the smaller of (width ÷ 390) and (height ÷ 750), so on a short phone the desk shrinks just enough to show the whole stack, centred with a little wood at the sides.
- Portrait tablets use the same phone desk scaled to fit the height (÷ 844), centred.

### 6.4 Phone: touch changes

- No hover, so no peeks and no tooltips. A tap simply does the action.
- Pills always show their label with the arrow beside it.
- Pressing still flattens the hard shadow.

### 6.5 Phone: folders

A tap on a tab opens the folder **straight into a full-screen reading page**. There is no two-page spread and no separate preview step.

- It grows from the folder's place in the stack to fill the screen (0.48 s), in the folder's colour.
- Top bar: "close folder" pill at the left, the folder's name at the right.
- Below it, for Projects and Half baked: the **index as a dropdown** on paper with an ink outline and hard shadow. It shows the current number and title (highlighted in the folder's highlighter colour), the word "Index" and a small chevron. Tapping it lists every title, one 44 px row each.
- Below that: the page, a cream sheet nearly full width that scrolls. Title 40 px, headings 24 px, body 17 px. Images run to the page's edges.
- At the end of a case study: "previous" and "next" pills.
- Resume: "download pdf", then the resume. Contact: the note, then the three rows.

### 6.6 Phone: ID card

The same hanging badge, sized to 78% of the screen width. Tap the card or around it to flip.

### 6.7 Phone: notice board

- The board keeps its landscape composition: it is too wide for the phone, so it is shown at the phone's full height and **panned sideways**.
- Scrolling or swiping vertically moves the board horizontally, from the first piece on the left to the last piece and the lamp on the right.
- A slim position bar (64 × 4 px, with a 20 px marker) at the top centre shows how far along you are.
- "back to my desk" is pinned bottom left. The speaker stays top left.
- No cluster zoom on the phone.

### 6.8 If rebuilding in another tool

- Build the desktop frame first at exactly 1280 × 800 and the phone frame at 390 × 844, then scale each as a single group.
- Do not convert the desk to rows, columns or auto-layout. Only the reading pages (case study, resume, contact) flow like documents.
- Keep objects that bleed off the edges (lamp, mat, earphones) bleeding: it is what makes the desk feel bigger than the screen.

---

## 7. Technical Stack & Asset Manifest

### 7.1 Stack

| Part | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Plain CSS in per-component files, with one shared tokens file holding every colour, font, shadow and timing as a named variable for light and dark. Tailwind CSS 4 is installed but used only for its reset and one screen-reader helper |
| Animation | CSS transitions and keyframes only. No animation library, no physics library |
| Graphics | HTML, CSS and inline SVG. No canvas, no WebGL, no 3D engine, no shaders |
| State | React's built-in state. Three tiny shared stores: theme (saved in the browser), music (one audio player for the whole site), and phone-or-desktop |
| Fonts | Khand, La Belle Aurore, Special Elite from Google Fonts (self-hosted by Next.js). Supreme from Fontshare |
| Tooling | Playwright, used to bake textures, make icons and take test screenshots |
| Hosting | Vercel (ananyabhatt.vercel.app) |

It is one page plus a not-found page. Page title: "Ananya Bhatt". Description: "A portfolio that feels like sitting at my desk."

### 7.2 Techniques worth copying

| Technique | What it achieves |
| --- | --- |
| **One scene unit.** Every size is a multiple of one variable that equals one scene px | The whole desk scales as one picture |
| **Animatable colour tokens.** Colours are registered so the browser can blend them | The whole theme cross-fades in 0.9 s by changing one attribute |
| **Unrotated shadow layer.** Each object is three nested layers: position, shadow, rotation | Shadows always fall down-left whatever the object's tilt |
| **Hard shadow as a zero-blur drop shadow** following the object's outline | Photos with irregular outlines get a sticker-like solid shadow |
| **Hover detected on an invisible button** laid over each object, with the object reacting | Precise click shapes (the lamp's round base, each folder's tab outline) |
| **Reveal by clipping.** A full-size view is shown through a window that grows from the source object's rectangle | The reading view grows out of the preview page; the phone folder grows out of the stack |
| **Two-sided flip** with hidden back faces | Folder cover and ID card turn over |
| **Perspective on one element only** | The folder flap leans toward you while the desk stays flat |
| **SVG noise filters** on the stamp (wobbled edges, thinned patches) | Looks rubber-stamped, not printed |
| **Multiply blending** on highlighter strokes | Ink shows through like a real highlighter |
| **Background blur plus a 35% ink layer** | Every big view sits on a blurred desk |
| **Radial gradient circles** | Lamp burst, night glow, pool of light |
| **Baked textures.** Wood, wall, frame and paper grain are generated once by script and saved as images | Rich surfaces with small files |
| **Photo to grain.** The paper texture is a photo with its colour and lighting removed, leaving see-through dark and light flecks | One texture works over every folder colour in both themes |
| **Deferred loading.** The board's pictures load a moment after the desk; music loads on first click | Fast first view |

### 7.3 Image assets

**Photo cut-outs** (transparent backgrounds)

| File | Size (px) | What it looks like | Used for |
| --- | --- | --- | --- |
| lamp-desk-sticker.webp | 580 × 568 | Glossy black round lamp base from directly above, concentric rings, arm leaving toward the upper left, 3 px off-white edge | Desk lamp |
| lamp-board-off-sticker.webp | 436 × 674 | Black jointed desk lamp from the front: stepped round base bottom right, arm with a looped cable, dome shade top left pointing down-left, pale interior. Off-white edge | Board lamp, light theme |
| lamp-board-on-sticker.webp | 436 × 674 | The same lamp, same position, with a glowing warm amber bulb inside the shade | Board lamp, dark theme |
| ipod-sticker.webp | 232 × 495 | Silver iPod nano: tall black glass face, black click wheel (MENU, back, forward, play/pause), grey centre button, brushed aluminium. Off-white edge | iPod |
| earphones.webp | 434 × 1040 | Two grey-silver earbuds on thin grey cables joining into one, running straight down. No edge | Earphones |
| headshot.jpg | 600 × 804 | Portrait photo of Ananya, head and shoulders, short dark wavy hair, black top | ID card photo window |
| board-cloth.webp | 2000 × 1275 | Dark green woven book cloth with chalk smudges and fine scratches, darker at the corners | Notice board surface |

**Textures** (seamless tiles made by script)

| File | Size (px) | What it looks like |
| --- | --- | --- |
| wood-day.webp | 2560 × 2048 (shown as 1280 × 1024) | Pale oak, fine horizontal grain, soft darker streaks, three small knots, four planks |
| wood-night.webp | 2560 × 2048 | The same grain in dark walnut brown |
| paper-fibre.webp | 384 × 384 (shown as 256) | See-through speckle: tiny dark and light flecks of recycled card |
| wall-weave.webp | 512 × 512 (shown as 256) | See-through, very fine fabric speckle |
| frame-wood-h.webp | 2048 × 256 | Reddish-brown wood, grain running lengthwise, for the top and bottom of the frame |
| frame-wood-v.webp | 256 × 2048 | The same turned on its side, for the left and right of the frame |
| sheet-shadow.webp | 1130 × 886 | A soft-edged dark rectangle: the shadow under each sheet inside the folders |

**Icons and share image**

| File | Size | What it looks like |
| --- | --- | --- |
| icon.png | 64 × 64 | Browser tab icon: "AB" in typewriter letters inside a double-ruled box, ink on manila, rounded corners |
| apple-icon.png | 180 × 180 | The same for phone home screens, square corners |
| opengraph-image.png, twitter-image.png | 1200 × 630 | A screenshot of the light-theme desk, shown when the link is shared |

**Drawn in code as vector shapes** (no image file): cutting mat, folders and tabs, name stamp, sheets, ID card faces, badge holder, clip and lanyard, highlighters, iPod screen, pills and their arrows, round buttons and their icons (×, speaker, bulb), index tick, highlighter stroke, polaroids, notes, pins, red thread, frame moulding, tooltip.

### 7.4 Audio and files

| File | Details |
| --- | --- |
| thousand-miles.m4a | "Thousand Miles" by Music Unlimited, from Pixabay (free licence, credit optional, must not be offered as a download). Chillhop instrumental, 1 min 55 s, stereo AAC at 128 kbps, about 2 MB. Loops |
| ananya-bhatt-resume.pdf | Her one-page resume, about 217 KB, served by "download pdf" |

### 7.5 Fonts

| Font | Weights | Licence |
| --- | --- | --- |
| Khand | 600, 700 | Free, Google Fonts |
| La Belle Aurore | 400 | Free, Google Fonts |
| Special Elite | 400 | Free, Google Fonts (Apache 2.0) |
| Supreme | 400, 400 italic, 700 | Free, Fontshare |

---

## 8. Content Reference

### 8.1 Resume page text

**Ananya Bhatt**
M.Des, Interaction Design, Delhi, India

**About**
I've always been drawn to creating and finding better ways to do things. For me, design isn't just about aesthetics but also about how it feels to use and whether it truly helps people. I believe good design should be simple and empathetic with thoughtful details that quietly make life easier.

**Experience**
Divine Lab, IIT Delhi. UX Research & Design Intern, Dec 2025 to Feb 2026
- Drafted faculty interviews on mid-career learners, uncovering drop-off signals, support needs and assessment gaps to shape IIT Delhi's AI-led UX and CX executive programme
- Structured content for 12 modules, adapting AI and UX concepts for professionals from varied backgrounds
- Audited IIT Delhi's brand and defined visual direction for course materials, testing 3 directions through moodboards and AI-built prototypes in Figma Make
- Evaluated AI tools for UX and CX workflows and produced instructional videos demonstrating AI-generated design artefacts

**Projects**
Mool Pachaan: Cultural Identity System for Uttarakhand. UX research, self-initiated project, 2026
- Conducted mixed-method research: a survey of 92 respondents, interviews and a review of 4 academic studies on sense of place and culturally adaptive design
- Benchmarked Uttarakhand's visual identity against other Indian states, reframing the problem from cultural absence to a lack of representation
- Synthesized findings into a design system covering principles, logo system, contextual color palettes, Devanagari/Latin type pairings, iconography and a pattern library
- Wrote usage and governance guidelines with sensitivity classification for ceremonial vs shareable motifs, and iterated logo concepts through multiple rounds of sketching and abstraction

**Education**
- Delhi Technological University. M.Des, Interaction Design, 2027
- GBPIET. B.Tech, Mechanical Engineering, 2022
- Delhi Public School, RK Puram. Science, 2018

**Skills:** UX Research, Data Interpretation, Heuristic Evaluation, Wireframing, Branding & Identity, Usability Testing, UX/UI, Game design

**Tools:** Framer, FigJam, Figma, Claude Design, Unity, Canva

### 8.2 Contact

- Note: "I'm open to interaction design, UI/UX and digital product design roles, anywhere in India."
- Email: ananyabhatt2000@gmail.com (copies on click)
- LinkedIn: ananya-bhatt-dsgn, https://www.linkedin.com/in/ananya-bhatt-dsgn/
- Instagram: @ananyabhatt90, https://www.instagram.com/ananyabhatt90/

### 8.3 Every label on the site

| Where | Text |
| --- | --- |
| Folder tabs | Projects, Resume, Contact, Half baked |
| Stamp | NAME Ananya Bhatt / OCCUPATION Interaction & Digital Product Designer / CITY Dehradun |
| Pills | about me, back to my desk, close folder, previous case study, next case study, previous, next, download pdf |
| Tooltips | Open ID card, Play music, Pause music, Turn lamp on, Turn lamp off, Close (Esc), Music on, Music off, Dark mode, Light mode, Copy email, Zoom in |
| Feedback | Copied! |
| iPod | Thousand Miles, Music Unlimited |
| Open folder | Index, Read the case study, Problem, My role, Outcome |
| Page not found | Hmm, this page isn't on my desk. |

### 8.4 Placeholders still on the site (do not invent content)

| Where | Placeholder |
| --- | --- |
| Projects | Three case studies: titles, cover images and all text |
| Half baked | Three rough ideas (class assignments and half-done things): titles, images and text |
| Folder interior pages | The layout of case study, Resume and Contact pages is still the generic one and will be designed |
| ID card front | The fourth field (label and value) |
| Notice board | All photos, captions and notes; hobbies to be placed in the life stage where each began; three chalk stage titles in her handwriting |
| Handwriting | La Belle Aurore stands in for her own handwriting font |
