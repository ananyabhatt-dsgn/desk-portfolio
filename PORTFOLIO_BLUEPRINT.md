# [INSERT VISUAL STYLE & ART DIRECTION HERE]

> Replace this block with your visual theme before pasting. Define:
> - **Rendering style** of the surfaces and objects (for example flat vector, paper collage, clay 3D, pixel art, line drawing, photographic)
> - **Colour palette** for the light state and the dark state, including: base surface, mat surface, ink (text and outlines), paper (pages and buttons), accent, the four folder colours, three highlighter colours, the note colour, the wall, the board, the elevation-shadow colour
> - **Typefaces** for the five type roles in section 1.7 (display, body, label, handwritten, stamp)
> - **Textures, outline weight, corner radius** and any surface detail
> - **What the light-to-dark switch looks like** in your theme
>
> Everything below this block is the fixed structure: layout, scaling, objects, interactions, motion, flows and content. Do not change it; only skin it.
>
> **The objects are the idea, not the style.** Restyle how each object looks, but never swap it for a different object. The iPod stays a click-wheel iPod, the lamp stays a desk lamp, the folders stay tabbed file folders, the ID card stays a membership badge on a lanyard, the notice board stays a pin board with a string. Section 1.3 says exactly what each object must be.

---

# Portfolio Blueprint: Ananya Bhatt

A spatial portfolio website built as one interactive scene: a desk seen from above, and a notice board on the wall in front of it. This blueprint defines the complete structure, behaviour and content, with no visual style. The style comes from the block above.

## Conventions

- **Scene px.** All sizes are in pixels on a fixed reference frame: **1280 × 800** on desktop, **390 × 844** on phones. The frame scales as one piece to fit the screen. Percentages are of that frame.
- **Position.** x, y is an object's top-left corner before rotation. Rotation is around the object's centre, positive is clockwise. Negative positions mean the object runs off the edge on purpose.
- **Light direction.** Top right. Every elevation shadow falls to the bottom left.
- **TBD.** Text marked TBD is a placeholder on the real site. Keep it as written. Do not invent content for it.
- **Light state / dark state.** The site has two themes, switched by the lamp. The theme block above defines how each looks.

---

## 1. Core Concept

### 1.1 Purpose

A portfolio that feels like sitting at Ananya's desk and going through her things to get to know her. Visitors should remember her as a fun, quirky, unconventional yet very thoughtful designer, and understand her work fast. Audience: recruiters, design leads, peers. Design filter: **playful and thoughtful; every object on the desk has a job.**

### 1.2 Two scenes, one room

No pages, no navigation bar, no menu. One room, two places to look.

| Scene | Contents | Purpose |
| --- | --- | --- |
| **Desk** (landing) | A desk surface with a mat on it. A stack of four folders in the middle. Around it: an ID card on a lanyard, an iPod with wired earbuds plugged in, a desk lamp, three highlighters. | Her work: Projects, Resume, Contact, Half baked. |
| **Notice board** (about me) | The wall in front of the desk. A framed board with pinned photos and notes joined by a thread. A desk lamp at the right. | Her as a person: her life journey in time order, hobbies included. |

Objects double as controls: the lamp switches light and dark, the iPod plays music, folders open. No written instructions anywhere. Objects explain themselves through elevation, cursor, hover preview and tooltips.

**Why it works:** real-world mapping. Every control is an object that does the same thing in real life. You switch a lamp on to light a room, so the lamp switches the theme. You press play on an iPod, so the iPod plays music. You open a folder to read what is inside, so folders hold the work. You look up from your desk at the board on the wall, so "about me" is up. You pin photos to a board and run a string between them to show a story, so her journey is a string through pinned photos. Visitors already know how every object works, which is why no instructions are needed. Any visual style must keep this: each object has to stay instantly recognisable as that real thing.

### 1.3 The objects (fixed identity, any style)

Each object below is part of the concept. The theme may change its material, colour, detail and rendering, from photographic to flat vector to clay to pixel art, but it must still read at a glance as this exact kind of object, with these defining features.

**iPod (the music device)**

- **What it is:** a 5th-generation-style iPod nano. Not a smartphone, not a generic "music player" card or widget, not a speaker, Walkman, cassette, record player, radio or sound-wave icon. A small, physical, pocket-sized digital music player of the click-wheel era, lying on the desk like a real one.
- **Shape:** a thin, flat, tall rectangular slab with gently rounded corners, held upright (portrait). Real size about 9 × 3.8 cm; on screen 100 × 213 px, a width-to-height ratio of about 1 : 2.13. Very slim from the side, so from above it reads as a flat card.
- **Front, upper half:** a tall portrait screen behind a single glass face, with a dark border around the screen. The screen fills most of the width and roughly the top half of the body (about 11 to 89% across and 5 to 57% down).
- **Front, lower half:** the **click wheel**: a large flat circle, centred, nearly as wide as the body, with a smaller round **centre button** in its middle. Four small marks sit around the wheel: **MENU** at the top, **previous** (two left-pointing triangles with a bar) at the left, **next** (two right-pointing triangles with a bar) at the right, **play/pause** (a triangle and two bars) at the bottom. The wheel is the iPod's signature: it must be clearly circular and clearly a wheel, not buttons in a row.
- **Body:** one solid, single-colour shell with no visible screws or seams. No brand logo or wordmark.
- **Earbuds:** a pair of wired in-ear earbuds, plugged into the iPod's bottom edge, cable running up and splitting into two buds. They lie loosely beside it on the desk.
- **Screen behaviour:** behaves like the iPod's own Now Playing screen (status bar, artwork tile, song title, artist, progress bar), not like a phone app or a web player. Off (blank glass) at rest, lit when hovered or playing.
- **Role:** a personal object from her own desk, and a real control: the whole iPod is the play/pause button.

**Desk lamp**

- **What it is:** an adjustable desk task lamp: a heavy round base, a jointed arm with elbow joints, and a dome or cone shade at the end of the arm. Not a ceiling light, bulb icon, switch or sun/moon toggle.
- **On the desk:** seen from directly above, only the round base shows, top right, with the arm leaving it and running off the screen. The rest of the lamp is "above you", out of view.
- **On the board:** the same lamp seen from the front, standing on the desk edge, its arm reaching up and its shade angled down toward the board. It has an unlit and a lit state; lit, its bulb glows inside the shade.
- **Role:** the light and dark switch. Lamp off is the light state, lamp on is the dark state, as in a real room at night.

**Folder stack**

- **What it is:** a neat stack of letter-size **file folders**, the kind kept in a filing cabinet: a front cover and a slightly taller back panel folded from one piece of card, with a **tab** sticking up from the back panel's top edge. Not app cards, tabs in a browser, a book, a binder or envelopes.
- **Defining features:** each folder's tab sits at a different position along the top edge (a staggered "cut" so all four labels show), each tab carries the folder's name, sheets of paper peek out of the top between cover and back panel, and the folders are stacked slightly offset so each one's tab and a band of its body show behind the one in front.
- **Name stamp:** the top folder (Projects) carries a rubber-stamp impression on its cover, like an old address stamp on an envelope: a double-ruled box with NAME, OCCUPATION and CITY rows. It must look stamped (uneven ink), not printed or typed on a label.

**ID card badge**

- **What it is:** a portrait **membership card** for the made-up "No Idea Creative Club", inside a clear **badge holder** with a rim, clipped to a **lanyard** strap. Like a conference or office ID badge. Not a business card, profile card or avatar circle.
- **Defining features:** card printed in a single ink colour; the club name in big capitals at the top; small capital field labels with handwritten entries on dotted lines; a photo in a rounded window, set slightly crooked; a signature at the bottom; a clip at the top of the holder; the lanyard coiled loosely beside it on the desk, and hanging straight down from the top of the screen in the big view.
- **Two sides:** front (identity) and back (skills, software, contact). It turns over like a real card.

**Highlighters**

- **What they are:** three chunky, flat, chisel-tip highlighter pens with caps, in three highlighter colours. Not markers, crayons or pencils. They echo the highlighter strokes used on the index pages inside the folders.

**Cutting mat**

- **What it is:** a self-healing cutting mat, the kind designers cut paper on: a large rectangle printed with a centimetre grid, ruler numbers along its edges and angle guide lines fanning from one corner. Not a placemat, rug or desk pad.

**Notice board**

- **What it is:** a large framed **pin board** (bulletin board) hanging on the wall in front of the desk, the kind you push pins into. Not a whiteboard, gallery wall, timeline graphic or mood board app.
- **Pieces pinned to it:** **instant-camera photos** (square photo, deeper bottom border with a handwritten caption), **index cards** and plain notes with handwriting on ruled lines, and **sticky notes**.
- **Pins:** round-headed **map pins** pushed in near the top of each piece.
- **The string:** one thread tied from pin to pin across the board, sagging naturally between pins, like an investigator's string board. It shows the order of her life story.
- **The wall:** a cubicle partition wall around the board.

**Desk surface**

- A desk seen from above, large enough to run off every edge of the screen, with the mat lying on it. The theme decides its material.

**Pills and round buttons**

- Small round buttons that sit on the desk like objects: they lift and cast the same elevation shadow as everything else. The "about me", "back to my desk" and "close folder" buttons are circles with a drawn arrow that stretch into a capsule showing a word on hover.

### 1.4 Camera

- **Desk:** straight down, flat, orthographic. No perspective, no vanishing point, no isometric angle.
- **Notice board:** straight-on front view.
- **Between them:** the camera swings up like a head lifting. The board stands upright on the desk's far edge; as the view turns, the desk tips away below and the board swings down to face you, joined at their corner. On the board (laptops), layers drift slightly against the mouse by distance: wall least, lamp most.
- Only exception to flatness: an object may show depth while moving (a folder's front flap tilts toward you in perspective when it peeks open).
- True physical scale: about 19.4 px per cm, so the frame shows about 66 × 41 cm of desk. Small objects carrying text (ID card, iPod) are drawn at 1.25 times real size for legibility.

### 1.5 Object roles

| Role | Objects | Behaviour |
| --- | --- | --- |
| **Interactive** | Folder stack, ID card, iPod, desk lamp, board lamp, board pieces, all buttons, preview page, index rows | Hard elevation shadow, outlined edge, lift on hover, press on click, pointer cursor |
| **Decorative** | Earphones, highlighters, pages under the top page, single board pieces at rest, the open folder spread | Soft shadow, no outline, no reaction; clicks pass through |
| **Surface** | Desk surface, mat, wall, board, frame | Static backgrounds |

### 1.6 Elevation system: how you know what is clickable

This is the main signifier. Shadow colours and edge styling come from the theme.

| State | Interactive object | Decorative object |
| --- | --- | --- |
| Rest | Hard, unblurred shadow offset 4 px left, 4 px down | Soft shadow: 2 px left, 3 px down, 6 px blur, 25% strength (37.5% in the dark state) |
| Hover or keyboard focus | Object moves 3 px up and right; shadow grows to 7 px. Pointer cursor | No change |
| Pressed | Object moves 4 px down-left onto its shadow; shadow shrinks to 0 | No change |

- Timing: 180 ms, easing cubic-bezier(0.2, 0.8, 0.2, 1).
- Shadows never rotate with the object: a tilted object still casts straight down-left.
- No focus rings. Keyboard focus looks exactly like hover.
- Interactive objects get a thin outline (vector objects, about 1.5 px) or a contour edge that follows their silhouette (irregular objects, about 3 px).

### 1.7 Type roles and scale

Typefaces come from the theme. The roles and sizes are fixed.

| Role | Used for | Desktop | Phone |
| --- | --- | --- | --- |
| Display | Page titles | 64 px, line height 0.95 | 40 px |
| Display | Section headings | 32 px | 24 px |
| Display | Folder tab labels | 18 px | 17 px |
| Display, bold | Pill button labels (always lowercase) | 24 px | 24 px |
| Body | Running text, line height 1.6, column 680 px | 18 px | 17 px |
| Label | Small labels, tooltips, mat numbers | 13 px | 13 px |
| Handwritten | ID card values and signature, photo captions (16 px), board notes (18 px), page-not-found note | varies | varies |
| Stamp | The name stamp on the Projects folder and the site icon only | 15 to 22 px | |

Text rules: sentence case, no letter spacing. Two exceptions copied from real objects: the ID card's club name and field labels, and the stamp's labels (NAME, OCCUPATION, CITY), are capitals. Minimum text 12 px (ID card field labels at 9 px and stamp labels are the exceptions). No arrow characters in text: arrows are drawn icons inside buttons (straight stem, open V head, round ends).

### 1.8 Light and dark states

- Two themes: **light** (lamp off) and **dark** (lamp on). Every themed value switches together in one 0.9 s cross-fade.
- Paper surfaces (pages, cards, notes) stay light in the dark state, as paper does under a lamp.
- Brightness stays even across the screen in both states: no vignette, no darkened corners.
- Three lighting moments belong to the structure (their look comes from the theme):
  1. **Burst.** On switching, a circle of light grows from the lamp shade to fill the screen (on) or gathers back into it (off).
  2. **Desk glow.** In the dark state, a faint circle of light about 1120 px across lies on the desk, centred just off the top edge near the lamp.
  3. **Board pool.** In the dark state, a faint circle of light 840 px across lies on the board below and left of the board lamp's shade, and the board lamp shows its bulb lit.

### 1.9 Never do

- No top navigation, hamburger menu or written instructions ("click here", "scroll").
- No grids of identical cards.
- No sound effects and no autoplay. Music only after a click.
- No motion longer than about 1 second; no motion the visitor did not cause, except once on first load.
- Never swap an object for a different object (section 1.3). Restyle it instead.
- Rejected ideas that must not return: folders fanned out in a grid, a pen stand, handwritten instruction notes beside objects, focus rings, a hover glow on the lamp, status stamps on ideas, a Side ventures or hobbies folder (hobbies live on the notice board), thematic board titles, a label on the mat corner.

---

## 2. Spatial Layout & Scene Composition

### 2.1 Frame and scaling

- Desktop frame 1280 × 800. One scene px = the smaller of (window width ÷ 1280) and (window height ÷ 800). The frame is centred horizontally. Wider windows: the desk surface and mat continue at the sides. Taller windows: more mat shows below. Nothing is ever cut off.
- No normal page flow in the scene. Every object sits at an exact position and the whole picture scales together.

### 2.2 Desk surfaces

| Part | Position | Notes |
| --- | --- | --- |
| **Desk surface** | Fills the screen, behind everything | |
| **Mat** | x -70, y 96; 1164 × 873 (60 × 45 cm) | Starts 12% down and runs off the left and bottom edges; its right edge is at 85% of the width. So bare desk shows only as a strip across the top (12% of the height) and down the right (15% of the width), where the lamp and highlighters sit |

The mat carries a measuring print: an outline just inside its edge, a fine grid line every 1 cm, a stronger line every 5 cm, ruler ticks every half cm on all four sides, ruler numbers every 1 cm in its margin (12 px), and six faint angle lines fanning from the grid's bottom-left corner at 10, 20, 30, 45, 60 and 80 degrees, each labelled. Decorative only.

### 2.3 Desktop desk: every object

| Object | x, y | Size | Turn | Layer | Zone |
| --- | --- | --- | --- | --- | --- |
| Mat | -70, 96 | 1164 × 873 | 0° | 1 | Left 85% of the screen, below the top strip |
| Earphones | -30, 357 | 199 × 477 | 8° | 2 | Left edge, middle to bottom. Two earbuds at 45% height, cable running down behind the iPod and off the bottom |
| Highlighter 1 | 985, 349 | 244 × 62 | -45° | 2 | Right side, middle |
| Highlighter 2 | 1042, 423 | 244 × 62 | -45° | 2 | Right side, just below and right of highlighter 1 |
| Highlighter 3 | 970, 434 | 244 × 62 | -45° | 2 | Right side, just below and left |
| **Folder stack** | 289, 286 | 592 × 456 | -3° | 3 | Centre. Body spans 23% to 69% of the width and 36% to 93% of the height. Tabs rise about 110 px above |
| **ID card badge** | 62, 64 | 143 × 220 | 6° | 4 | Top left. Lanyard lies in a loose oval loop up and to the right, reaching about 40% across the top |
| **iPod** | 21, 550 | 100 × 213 | 10° | 5 | Bottom left corner |
| **Desk lamp** | 933, -145 | 425 × 416 | 0° | 6 | Top right corner. Only its round base shows (centre 1206, 100; about 290 px across), about 80% on screen. Its arm leaves the base toward the upper left and runs off the top edge |
| **About me button** | 592, 21 | 48 × 48 | 0° | 7 | Top centre, on the top strip |

The three highlighters lie parallel at 45°, caps pointing up and right, overlapping slightly, straddling the mat's right edge.

Zone map:

| | Left | Centre | Right |
| --- | --- | --- | --- |
| **Top** | ID card badge, coiled lanyard | About me button | Lamp base, partly off screen |
| **Middle** | Earbuds | Folder tabs, then the Projects folder with its name stamp | Three highlighters |
| **Bottom** | iPod, earphone cable | Folder body | Bare desk |

The stack sits a little left of centre, leaving empty mat on the right for future objects.

### 2.4 Layer order (back to front)

1. Desk surface
2. Mat, desk glow
3. Earphones, highlighters (decorative)
4. Folder stack (rises above the ID card's lanyard while a folder peeks)
5. ID card badge
6. iPod
7. Desk lamp
8. About me button
9. While a folder is open: an invisible click-catcher over the desk; the iPod and lamp are raised above it and stay usable
10. Open folder
11. Full-screen views (reading view, ID card view) and their dimmed, blurred backdrop
12. Lamp light burst
13. Tooltips

Depth comes from overlap (lanyard under the folders, cable under the iPod), the two shadow types, the single light direction, and deliberate imperfection: the stack turned 3°, each folder nudged a few px and a fraction of a degree, the stamp 1.5° off, the headshot 2° off in its window.

### 2.5 Notice board scene

Frame 1280 × 800, fitted as if 880 tall, so the desk edge and lamp base always show below the board.

| Object | x, y | Size | Turn | Layer |
| --- | --- | --- | --- | --- |
| Wall | Fills the screen | | | Back |
| Desk strip (far edge of the desk) | y 774 to the bottom, full width | 26 px or more | | 1 |
| Board with frame | 50, 20 | 1180 × 747, frame 48 px | 0° | 1 |
| Light pool (dark state only) | Centred at 870, 600 | 840 across | | 2 |
| Stage title spots (blank) | 116, 178 / 572, 417 / 796, 199 | | -3°, -2°, -2° | 2 |
| Photo 1 | 131, 217 | 144 × 175 | -4° | 3 |
| Note 1 (index card) | 179, 514 | 208 × 125 | 3° | 3 |
| Photo 2 | 385, 280 | 144 × 175 | 3° | 3 |
| Photo 3 | 577, 461 | 144 × 175 | -5° | 4 |
| Note 2 (index card) | 804, 242 | 208 × 125 | -3° | 3 |
| Photo 4 | 940, 503 | 144 × 175 | 4° | 3 |
| Thread and pins | Over all pieces | | | 30 |
| Board lamp | 974, 289 | 377 × 583 | 1° | 40 |
| Back to my desk button | 616, 748 | 48 × 48 | 0° | 41 |
| Music button | 24, 24 | 48 × 48 | 0° | 42 |

The board fills almost the whole wall. The six pieces zigzag left to right, alternating high and low. The lamp stands on the desk strip at the right, overlapping the board's right edge and bottom-right corner. The back button sits bottom centre, straddling the frame's lower edge.

### 2.6 Phone desk (390 × 844)

| Object | x, y | Size | Turn | Zone |
| --- | --- | --- | --- | --- |
| Mat (portrait, 45 × 60 cm) | -40, 66 | 648 × 864 | 0° | Everything below a thin strip at the top |
| Folder stack, turned on its side | 5, 286 | 338 wide × 439 tall | 90° | Lower half, almost full width. Tabs run down the right edge, labels reading top to bottom |
| ID card badge | 118, 112 | 106 × 163 | -5° | Upper middle; lanyard runs up under the lamp |
| iPod | 19, 83 | 74 × 158 | 12° | Upper left |
| Desk lamp base | Centre 330, 58 | About 215 across | 0° | Top right corner, partly off screen |
| About me button | 16, 20 | 48 tall | 0° | Top left |

Highlighters and earphones are left off the phone desk.

---

## 3. Interactive Objects

There is no drag and no double-click anywhere. Inputs are hover (desktop), click or tap, keyboard and scroll.

### 3.1 Folder stack

**Structure**

- Four letter-size file folders (description in 1.3), landscape, each 592 × 456, square corners. Front to back: **Projects**, **Resume**, **Contact**, **Half baked**. Each has its own identity colour from the theme.
- Each folder behind sits 24 px higher than the one in front, so a band of each shows above the last, like a staircase.
- Each folder has a tab on its top edge: 148 × 28 (a quarter of the width), slanted sides, rounded top corners. Tabs sit in four positions left to right (Projects far left, Half baked far right), spanning the full width so none hides another. Labels centred, display face 18 px, sentence case.
- Each folder is two layers: a back panel with the tab, standing 10 px taller than the front cover. In that gap the top edges of the sheets inside show: three sheets in Projects and Half baked, one in Resume and Contact.
- Looseness: Resume shifted 5 px left and turned -0.6°; Contact 4 px right, +0.5°; Half baked 3 px left, -0.4°. The whole stack turned -3°.
- One hard elevation shadow for the stack.

**Name stamp** (Projects front cover only)

- A rubber-stamp impression, 340 × 132, placed 36 px in from the left and 40 px down on the cover, turned -1.5°.
- A double-ruled box (thick outer line, thin inner line) in three rows. Each row: a tiny bold capital label at its top left, then an entry in the stamp face:
  - NAME: **Ananya Bhatt** (22 px)
  - OCCUPATION: **Interaction & Digital Product Designer** (15 px, fills the row)
  - CITY: **Dehradun** (22 px)
- Slightly uneven edges and patchy coverage, so it reads as hand-stamped, not printed.

**Interaction**

| Action | Result |
| --- | --- |
| Hover a folder's tab or visible band, held 120 ms | **Peek.** That folder opens about an inch: back panel and tab slide up 30 px; front flap leans toward you on its bottom edge by 12° in perspective (top edge widens); sheets rise into the gap back-first, 40 ms apart, slightly fanned, each showing a small label at its top right: "2026 case study" (Projects), "Resume", "Note" (Contact), "Rough idea" (Half baked). Folders in front nudge down 6 px. The stack lifts with the hover shadow. |
| Move away | Sheets sink first, then the flap and panel close. |
| Keyboard focus | Same peek, immediately. |
| Click, tap or Enter | The folder opens (3.2). On phones it opens as a full-screen reading page (6.5). |

Projects responds over its whole body; the folders behind respond on their tabs and visible bands.

### 3.2 Open folder

**Opening sequence** (1.06 s, one continuous move)

1. **0 to 0.54 s:** the folder lifts off the stack, turns a quarter turn from landscape to upright like a closed book, grows from 87% to 100% and glides to the screen centre.
2. **0.54 to 1.06 s:** the front cover swings open to the left on its spine (a flat flip, like a book cover) while the whole spread slides half a page right so it ends centred. Its hard shadow softens to a soft one.

**The desk clears at the same moment**

| Object | Destination |
| --- | --- |
| Highlighters | Slide to the right edge, turn almost upright below the lamp, mostly off screen |
| ID card badge | Turns on its side, slides half off the left edge, lanyard trailing off the top left |
| iPod and earphones | Slide together into the bottom-left corner; the iPod tilts to -14° with its screen fully visible and keeps working |
| About me button | Fades out |
| Desk lamp | Stays and keeps working |

Groups leave 50 ms apart (highlighters, ID card, iPod), each on a gentle curve over 0.5 s.

**Open spread layout**

- Two upright panels side by side, each 524 × 680, joined at a centre spine. Total 1048 wide, centred, 34 px below centre.
- The tab sticks out of the right panel's right edge, label reading top to bottom (Projects near the top, Half baked near the bottom).
- **Left panel** (inside of the cover): a ruled index sheet, 440 × 568, inset 42 px left and 56 px top, rules every 44 px, soft shadow. Small "Index" label at its foot.
- **Right panel:** a page stack of the same size. Up to two page edges peek out behind the top page: one shifted up-left and turned -0.8°, one up-right and turned 0.9°.
- A **"close folder"** pill (left arrow) hangs just above the left panel's top-left corner.

**Folder contents**

| Folder | Left panel | Right panel |
| --- | --- | --- |
| **Projects** | Title "Projects" (32 px), then: "01 Case study one, title TBD", "02 Case study two, title TBD", "03 Case study three, title TBD" | Preview page for the chosen case study |
| **Half baked** | Title "Half baked", then: "01 Rough idea one, title TBD", "02 Rough idea two, title TBD", "03 Rough idea three, title TBD" | Preview page for the chosen idea |
| **Resume** | Only a "download pdf" pill. No title | Full resume on one page that scrolls within itself (text in 8.1) |
| **Contact** | Title "Contact", then this note written along the rules: "I'm open to interaction design, UI/UX and digital product design roles, anywhere in India." | Three rows divided by thin lines: **Email** ananyabhatt2000@gmail.com, **LinkedIn** ananya-bhatt-dsgn, **Instagram** @ananyabhatt90 |

**Index rows** (Projects, Half baked)

- Each row 44 px tall on a rule: small number, then title (body 18 px).
- Active row: bold, a small accent tick to its left, and a **highlighter stroke** behind its title (an uneven-edged band in that folder's highlighter colour, blended like real highlighter ink).
- Hover or focus another row: the highlighter stroke draws across its title left to right in 0.25 s; leaving wipes it back in 0.15 s.
- Click a row: that page shuffles up to the top of the stack (starts 16 px right, 14 px down, turned 1.4°, settles in 0.3 s).

**Preview page** (top page, Projects and Half baked)

- Interactive: outlined, hard shadow, lifts on hover.
- Content top to bottom: small label "Case study 01" (or "Rough idea 01"); title (32 px); an image box at 15:8 reading "Cover image TBD"; three sections with headings: **Problem** "TBD. A sentence or two on the problem.", **My role** "TBD.", **Outcome** "TBD, in one line."; bold last line "Read the case study".
- Scrolls within itself if too long; its scroll bar shows only while scrolling.
- Click it to open the reading view (3.3).

**Contact and Resume actions**

- Click the email: it copies; a small "Copied!" label slides up 8 px above it and fades after 2 s. Tooltip: "Copy email".
- LinkedIn (https://www.linkedin.com/in/ananya-bhatt-dsgn/) and Instagram (https://www.instagram.com/ananyabhatt90/) are underlined links opening in a new tab.
- "download pdf" downloads her one-page resume as "Ananya Bhatt resume.pdf".

**Closing**

"close folder", a click anywhere on the desk around the folder, or Esc. The sequence reverses in 0.94 s: cover closes (0.5 s), then the folder turns, shrinks and flies back into the stack (0.44 s). Swept objects slide home as it lands; About me fades back.

### 3.3 Full-screen reading view

**Layout**

- Backdrop: the scene under an 8 px blur and a 35% dimming layer.
- One long sheet, 840 px wide, centred, starting 40 px from the top and running off the bottom. No shadow, no outline: a quiet reading surface.
- 680 px text column: small label ("Case study 01"), title (64 px), opening paragraph, then sections with 32 px headings and 18 px body. Images break out to 800 px wide at 16:9.
- Current content: lede "Placeholder lede, TBD. One or two sentences that say what this project is and why it matters.", then: image box "Cover image TBD"; **Overview** "Placeholder text, TBD. The opening paragraph of the case study sits here, set in the body face at reading size. The column stays near 70 characters so long reads stay comfortable." and "A second paragraph continues the story: the brief, the constraints and the role played."; **Problem** "Placeholder text, TBD, describing the problem space, the people affected and what was at stake."; **My role** "Placeholder text, TBD: what I did, who I worked with and for how long."; image box "Wide image TBD"; **Process** "Placeholder text, TBD, for research and iteration: what was tried, what was learned and what changed along the way." and "Images break out wider than the text column, so sketches and screens get room to breathe."; **Outcome** "Placeholder text, TBD, for results, in a line or two."

**Behaviour**

- Opens by **growing out of the preview page**: the sheet is revealed from the preview page's exact rectangle outward to full size in 0.45 s, then words and controls fade in.
- Controls (round buttons, hard shadows): top left music and theme; top right ×; middle of the left and right edges, arrow pills that expand to "previous case study" and "next case study" (none before the first or after the last).
- Left and right arrow keys also switch. Words cross-fade in place; the page returns to the top.
- × or Esc: words fade, then the sheet shrinks back into the preview page (0.56 s). Each Esc goes back exactly one step.

### 3.4 ID card badge

**On the desk**

- A portrait club membership card (description in 1.3) inside a clear badge holder with a rim (143 × 220, 6 px rim, rounded corners), top left, turned 6°.
- A clip at the top of the holder; from it a lanyard runs out in one loose closed loop up and to the right across the top of the desk.
- Two side grips and a diagonal glare band on the holder.
- Interactive: hard shadow.

**Card front**

- Club name, two lines, bold display capitals: **NO IDEA / CREATIVE CLUB**
- Below: MEMBERSHIP CARD, then a rule.
- Left column, each a tiny capital label with a handwritten value on a dotted line:
  - NAME: Ananya Bhatt
  - NATIONALITY: Indian
  - EXPERTISE: Interaction & / Digital Product / Design (three lines)
  - Fourth field, bottom left: label TBD, value TBD
- Right: her headshot in a rounded window, sitting 2° crooked like a slipped-in print.
- Bottom right: SIGN, her signature "Ananya" in large handwriting tilted -6°, over a line.

**Card back**

- Header: NO IDEA CREATIVE CLUB, then a rule.
- SKILLS, handwritten on dotted lines: UX Research, Wireframing, Data Interpretation, Heuristic Evaluation, UX/UI, Usability Testing, Game design, Branding & Identity.
- SOFTWARE: Framer, FigJam, Figma, Claude Design, Unity, Canva.
- CONTACT, three typed rows on dotted lines: EMAIL ananyabhatt2000@gmail.com, INSTAGRAM @ananyabhatt90, LINKEDIN ananya-bhatt-dsgn.

**Interaction on the desk**

| Action | Result |
| --- | --- |
| Hover or focus | Lifts; the **card back slides out** from behind the holder to the right (46% of its width), tilted 6°, in 0.28 s. Tooltip: "Open ID card". |
| Click badge or its peeking back | Opens the big view. |

**Big view**

- Backdrop blurs and dims. The badge **drops in from the top on its lanyard** with a small bounce (0.45 s) and hangs centred: a vertical strap from the top edge, the clip, the holder, about 340 px wide.
- It **sways** gently: 0.8° each way, 5 s cycle.
- **Click the card, or anywhere on the backdrop around it**: it **turns over** (0.6 s, 3D flip on its vertical axis) with a swing that settles in 1.3 s (angles -0.8°, 3.5°, -2.2°, 1°, -0.8°). Click again to turn back. Reason: nothing signals the card has a back, so any stray click reveals it.
- On the back: click the email to copy ("Copied!"); Instagram and LinkedIn open in a new tab. These do not flip the card.
- Controls: music and theme top left, × top right.
- **Only × or Esc closes.** The badge is pulled up off the top (0.22 s); focus returns to the badge on the desk.

### 3.5 iPod

**Structure**

- A 5th-generation-style iPod nano (full description in 1.3), 100 × 213, bottom left, turned 10°, with wired earbuds plugged in. Interactive. Upper half the screen; lower half the click wheel marked MENU, previous, next and play/pause around a centre button.
- At rest the screen is **off**: blank glass.

**Lit screen** (the iPod's Now Playing screen, drawn as a live layer set inside the glass with a border all round)

- Top: a thin status bar, a play triangle (two pause bars while playing) at the left, a battery icon at the right.
- Centre: a rounded square artwork tile with a **music note** (two joined quavers), the default "no artwork" tile iPods show when a song has no cover. No album art and no "favourite" label.
- Below: song title in bold, **Thousand Miles**; composer in a quieter style, **Music Unlimited**.
- Bottom: a thin rounded progress bar that fills from the left as the song plays.
- A faint glare across the top left, so it reads as a screen behind glass.
- On phones the text is hidden (too small): status bar, note tile and progress bar only.

**Interaction**

| Action | Result |
| --- | --- |
| Hover or focus | Lifts; screen lights (0.18 s fade) showing play symbol, tile and names: a preview of the click. Tooltip: "Play music". |
| Click anywhere on it | Music plays. Screen stays lit, symbol becomes pause, progress runs. Tooltip: "Pause music". |
| While playing | Names too long for the screen slide sideways and back (7 s each way, pausing at both ends). |
| Click again | Pauses; screen goes dark when the pointer leaves. |

**Content:** one track on a loop, "Thousand Miles" by Music Unlimited, a mellow instrumental, 1 min 55 s, at 60% volume. Off on arrival. Once started it keeps playing through every view, and every view has a music button to stop it.

### 3.6 Earphones

A pair of wired in-ear earbuds on their cable (description in 1.3), 199 × 477, turned 8°, along the left edge, cable running under the iPod as if plugged in. Decorative. Moves with the iPod when a folder opens. Not on phones.

### 3.7 Desk lamp

**Structure:** an adjustable desk lamp (description in 1.3). Seen from directly above, only its round weighted base shows, the arm leaving its centre toward the upper left and off the top edge. Top right corner, partly off screen: "the lamp is up there, out of view". Interactive.

| Action | Result |
| --- | --- |
| Hover or focus the round base | Lifts, nothing else. Tooltip: "Turn lamp on" / "Turn lamp off". |
| Click the base | **Switches the whole site between light and dark.** A burst of light grows from where the shade would be (just off the top edge, left of the base) and fills the screen in 0.9 s while every themed value cross-fades together. Switching off, it gathers back into the shade in 0.7 s. |

Only the round base is clickable. The choice is remembered for the next visit; a first-time visitor gets their device's preference.

### 3.8 Highlighters

Three fat, flat, chisel-tip highlighter pens, 244 × 62 each: a rounded body, a sloped shoulder into a cap with a seam line, no branding. Parallel at 45° on the right. Decorative. They echo the highlighter strokes inside the folders. Not on phones.

### 3.9 About me button

A 48 px round button with an up arrow, top centre.

| Action | Result |
| --- | --- |
| Hover or focus | The circle **stretches into a pill** from its centre, evenly both ways with a slight springy overshoot. The arrow slides up and out; **about me** (lowercase, display bold 24 px) slides in. It lifts. |
| Click | Camera swings up to the notice board (1 s). |
| Scroll up on the bare desk | Same pan. |
| First visit only | After the desk settles it opens into its pill by itself for 1.4 s, then closes, so visitors learn what the arrow means. |

On touch screens the pill always shows its label beside the arrow.

### 3.10 Notice board

**Surfaces**

- **Wall:** fills the screen.
- **Desk strip:** the far edge of the desk along the bottom, where the lamp stands; a thin line marks its top.
- **Board:** a large landscape pin board (description in 1.3) in a wide frame (48 px), with mitred corners and a moulded profile (outer band, groove, raised lip, inner edge). The board surface is pinnable. In the dark state the board darkens with the room (45% dimming).

**Pieces** (reusable; soft shadows; each tilted within ±5°)

| Piece | Size | Structure | Current content |
| --- | --- | --- | --- |
| Instant photo | 144 × 175 | Instant-camera print: frame with a square photo, 8 px border at top and sides, handwritten caption (16 px) centred in the deeper bottom border | Photo area reads "photo TBD", caption "caption TBD" |
| Index card | 208 × 125 | Four faint rules, handwriting (18 px) | "note TBD" |
| Half-sheet (A6) | 172 × 243 | Nine rules for handwriting, or a printed image | Available, not yet placed |
| Sticky note | 125 × 125 | Square, handwriting up to about 20 words, sticks without a pin | Available, not yet placed |

**Pins:** round map pins about 23 px across, pushed in near the top centre of a piece.

**Thread:** a thin thread (1.6 px, accent colour) runs pin to pin left to right in this order: photo 1, note 1, photo 2, photo 3, note 2, photo 4. Between pins it hangs in a natural sag, dipping below the lower pin, deeper for longer spans. It is the story line: the order of her life.

**Clusters:** pieces can be grouped; a group lifts and zooms as one. Today each piece is its own group.

**Stage titles:** three reserved spots for handwritten titles naming life stages (a place or a time). Blank for now.

**Board lamp:** the same lamp seen from the front, 377 × 583: base bottom right, jointed arm rising up and left, shade top left pointing down toward the board. Two states, unlit and lit, cross-fading with the theme. Interactive.

**Interaction**

| Object | Action | Result |
| --- | --- | --- |
| Piece or group | Hover or focus | Group lifts; soft shadow becomes the 7 px hard shadow. Tooltip: "Zoom in". |
| Piece or group | Click | **Cluster zoom:** the group flies to the centre and grows up to 2.4 times, pins included, over the blurred board (0.45 s). Fit area 1000 × 560, centred at 640, 390. |
| In zoom | Side arrow pills ("previous", "next") or arrow keys | Steps along the thread; the next group slides in 80 px from that side while fading in. No loop: first has no previous, last has no next. |
| In zoom | ×, Esc or click outside | Flies back to its place (0.34 s). |
| Board lamp | Click any part of its shape | Switches light and dark; burst starts at its shade. Tooltip: "Turn lamp on" / "Turn lamp off". |
| Music button, top left | Click | Music on or off. |
| "back to my desk", bottom centre | Hover expands it (down arrow becomes the words); click | Camera swings back down. |
| Anywhere | Scroll down or Esc | Back to the desk. |

The zoom has no caption, label or counter. Cluster zoom is desktop only.

### 3.11 Shared controls

**Expanding pill** (about me, back to my desk, close folder, previous / next)

- Rest: 48 px circle, outlined, hard shadow, with a drawn arrow pointing where it takes you.
- Hover or focus: grows into a pill as wide as its label plus 18 px each side. The arrow slides out in its own direction and fades; the label fades and slides in 0.1 s later. It lifts.
- Growth direction: from the centre (about me, back to my desk); rightward from a pinned left edge (close folder, previous); leftward from a pinned right edge (next).
- Pressed: flat.

**Round icon buttons** (48 px, outlined, hard shadow, lift on hover)

| Button | Where | States | Tooltip |
| --- | --- | --- | --- |
| Close | Top right of every big view | × | "Close (Esc)" |
| Music | Top left of every big view and the board | Speaker with sound waves while playing; speaker with a small cross while off | "Music off" / "Music on" |
| Theme | Next to music, wherever the lamp is out of view | Outlined bulb in light state, filled bulb in dark | "Dark mode" / "Light mode" |

The theme button does the lamp's job; its light burst starts from the button.

**Tooltip:** a small label (13 px, 6 px corners, no shadow) centred above the object, after 400 ms hover or at once on keyboard focus, 120 ms fade. Flips below if no room above. Never on touch.

**"Copied!":** tooltip-style label, slides up 8 px and fades in over 0.2 s above the copied text, holds 2 s.

**Minimum size:** every button and tap target stays 44 px or larger on screen, however small the window.

### 3.12 Page not found

For a broken or mistyped link. The bare desk and mat with only:
- A ruled index card (420 × 250, centred, turned -3°, soft shadow) with one handwritten line: **"Hmm, this page isn't on my desk."**
- Below it, a pill already open reading **back to my desk** with a left arrow, linking to the desk. (Phone: card 300 × 180 at 45, 290; button at 171, 530.)

---

## 4. Micro-Interactions, Physics & Motion

All motion is timed transitions with easing curves; no physics engine. "Spring" means a curve that overshoots slightly and settles.

### 4.1 Easing curves

| Name | Curve | Feel |
| --- | --- | --- |
| Lift | cubic-bezier(0.2, 0.8, 0.2, 1) | Quick start, soft landing |
| Spring | cubic-bezier(0.34, 1.36 to 1.45, 0.5 to 0.64, 1) | Slight overshoot, settles |
| Smooth | cubic-bezier(0.45, 0, 0.25, 1) | Ease in-out, weighted to the end |
| Pan | cubic-bezier(0.65, 0, 0.35, 1) | Symmetrical ease in-out |
| Settle back | cubic-bezier(0.3, 0, 0.2, 1) | Gentle return |

### 4.2 Every transition

| Interaction | Detail | Duration | Easing |
| --- | --- | --- | --- |
| Hover lift / press | 3 px up-right, shadow 4 to 7 px; press 4 px down-left, shadow 0 | 180 ms | Lift |
| Folder peek: back panel and tab up 30 px | | 0.45 s | Lift |
| Folder peek: flap leans 12° | | 0.6 s | Spring |
| Folder peek: sheets rise 26, 18, 10 px, slight fan | Start 60, 100, 140 ms after hover | 0.6 s each | Spring |
| Folder peek: folders in front drop 6 px | | 0.34 s | Lift |
| Folder peek: sheet labels appear | After 0.16 s | 0.12 s | Linear |
| Peek closing | Sheets sink (0.32 s), then flap and panel return after 0.1 s (0.4 s) | | Settle back |
| Folder hover intent delay | | 120 ms | |
| Folder open, phase A: lift, quarter turn, 87% to 100%, travel | | 0.54 s | cubic-bezier(0.45, 0.05, 0.25, 1) |
| Folder open, phase B: cover flips 180°, spread slides half a page | Starts at 0.54 s | 0.52 s | Smooth |
| Folder close | Cover 0.5 s, then flight home 0.44 s | 0.94 s | Opening curves reversed |
| Desk objects pushed aside | 50 ms apart per group | 0.5 s (turn 0.58 s) | Fast start, long glide; horizontal and vertical eased differently for a slight curve |
| Desk objects return | Start 0.42 s into closing | 0.48 s | Smooth |
| About me fades out / back | | 0.2 s / 0.25 s | Ease out |
| Index highlighter stroke | Draws left to right / wipes back | 0.25 s / 0.15 s | Ease out / ease in |
| Index page shuffle | From 16 px right, 14 px down, 1.4° | 0.3 s | Lift |
| Reading view opens from preview page | Sheet reveal | 0.45 s | Smooth |
| Reading view words and controls | After 0.3 s | 0.18 s | Linear |
| Reading view closes | Words 0.08 s, sheet 0.45 s | 0.56 s | Smooth |
| Previous / next case study | Words cross-fade | 0.2 s | Linear |
| ID card peek on desk | Back slides out 46%, turns 6° | 0.28 s | Lift |
| ID card drops in | From above the screen | 0.45 s | cubic-bezier(0.34, 1.3, 0.64, 1) |
| ID card leaves | Up and out | 0.22 s | Ease in |
| ID card flip | Half turn | 0.6 s | Smooth |
| ID card swing after flip | -0.8°, 3.5°, -2.2°, 1°, -0.8° | 1.3 s | Ease out |
| Pill expands | Width | 0.32 s | Spring |
| Pill arrow out / label in | Arrow 0.24 s; label 0.22 s after 0.1 s | | Ease in / ease out |
| iPod screen lights | Fade | 0.18 s | Linear |
| Progress bar | Width steps | 0.25 s | Linear |
| Theme change | All themed values together | 0.9 s | Ease in-out |
| Light burst on | Circle 4% to 100%, fading | 0.9 s | Ease out |
| Light burst off | Circle 100% to 4%, brightening then gone | 0.7 s | Ease in |
| Look up, desk and board | Camera turns 90° about a point half a screen in front of the desk | 1 s | Ease in-out |
| Board depth with the mouse | Wall 4 px, board 9 px, lamp and desk edge 22 px at the window's edge | about 0.5 s | Follows the pointer |
| Cluster zoom in / out | Fly and scale up to 2.4× | 0.45 s / 0.34 s | Smooth |
| Cluster step | Slide 80 px and fade | 0.36 s | Smooth |
| Dimmed backdrop | Fade in | 0.3 s | Linear |
| Tooltip | After 400 ms hover | 120 ms | Ease out |
| "Copied!" | Slide up 8 px, fade; holds 2 s | 0.2 s | Ease out |
| Phone folder opens | Grows from its place in the stack to full screen | 0.48 s | Smooth |

### 4.3 First load (once per browser session)

Surfaces appear at once. Objects then arrive one by one, 50 ms apart, in this order: ID card, iPod with earphones, highlighters, About me, lamp, folder stack. Each waits for its artwork to load, then:

- drops in from 12 px above, shrinking from 103% to 100% and fading in over 0.35 s (ease out);
- its shadow tightens from soft to its final hard offset as it lands.

Built-in cues:
1. The **iPod screen lights** as it lands, for 0.6 s.
2. The **Projects folder peeks** as the stack lands, holding 0.4 s.
3. The **About me button opens** into its pill for 1.4 s, then closes.

On slow connections objects arrive as they load, so the desk fills in gradually, never blank. Later loads in the same session show the desk immediately.

### 4.4 Ambient motion

- The hanging ID card sways (0.8° each way, 5 s cycle).
- Long names on the iPod scroll while playing.
- Nothing else moves by itself.

### 4.5 Cursor

Pointer over everything clickable: folders, ID card, iPod, lamp base, pills, round buttons, index rows, preview page, links, board pieces, the backdrop around the ID card in its big view. Default elsewhere. Decorative objects let clicks pass through.

### 4.6 Sound

No sound effects. One music track, started only by a click on the iPod or a music button, looping at 60% volume.

### 4.7 Keyboard

- Tab order on the desk: the four folders, ID card, iPod, lamp, About me. Focus looks like hover (lift, tooltip, peek, pill opening).
- Enter or Space activates.
- Esc goes back one step and returns focus to whatever opened the view.
- Left and right arrows: between case studies in the reading view, between groups in the cluster zoom.

### 4.8 Reduced motion

If the device requests reduced motion, every movement becomes a 150 ms fade: no lift, flight, flip, pan, burst, sway or scrolling text. Shadow changes on hover remain.

---

## 5. User Flows & States

### 5.1 Arrival

1. The desk loads; objects settle in (4.3). Theme follows the device or the visitor's last choice.
2. Music off, nothing open.
3. Available: open a folder, open the ID card, play music, switch the lamp, go to the board, or hover to discover.

### 5.2 Reading her work (main path)

1. Hover tabs: each folder peeks and shows its kind of sheets.
2. Click **Projects**: it lifts, turns, flies to centre and opens; the desk clears.
3. Left: index, first item active. Right: its preview.
4. Hover another title (highlighter stroke), click (its page shuffles up).
5. Click the preview: it grows into the reading view.
6. Scroll to read; side arrows or arrow keys for next or previous.
7. × or Esc: back to the folder. Esc, "close folder" or a click on the desk: folder flies home, objects return.

**Half baked** is identical, with "Rough idea" pages.

### 5.3 Resume

Click **Resume**: resume page scrolls on the right, "download pdf" on the left. Close as above.

### 5.4 Contact

Click **Contact**: note on the left; email, LinkedIn, Instagram on the right. Copy the email or open a link. Close as above.

### 5.5 ID card

1. Hover the badge: it lifts, its back peeks out.
2. Click: backdrop dims and blurs, the badge drops in on its lanyard, swaying.
3. Click the card or around it: flips to the back. Again: front.
4. On the back, copy the email or open a link.
5. × or Esc: it is pulled away; the desk returns.

### 5.6 Music

1. Hover the iPod: its screen lights as a preview.
2. Click: music plays, screen stays lit, names scroll, bar fills.
3. Plays through every flow. Stop it on the iPod or any music button.

### 5.7 Light and dark

1. Click the lamp base: burst spreads, the scene switches to dark.
2. Click again: light gathers back, light state returns.
3. In big views use the theme button; on the board, the board lamp.
4. The choice persists across views and visits.

### 5.8 About me

1. Hover the top-centre arrow (opens to "about me") and click, or scroll up.
2. Camera swings up to the wall.
3. Follow the thread left to right; hover a piece (lifts), click (zooms).
4. In the zoom, step along the thread. ×, Esc or click outside returns.
5. "back to my desk", scroll down or Esc swings back.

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
| Any | Lamp or theme button | Same view, other theme |
| Any | iPod or music button | Same view, music toggled |
| Unknown address | | Page not found, then "back to my desk" |

While a folder is open, only the folder, iPod and lamp respond. While the ID card view or reading view is open, only that view responds.

---

## 6. Responsive Strategy

Rule: **never reflow the scene, rescale it.** The desk is a composed picture, fitted to the screen like a photo, and recomposed only when the screen goes from landscape to portrait.

### 6.1 Which layout each screen gets

| Screen | Layout |
| --- | --- |
| Landscape, 768 px wide or more (laptops, desktops, landscape tablets) | Desktop desk, 1280 × 800 frame |
| Narrower than 768 px (phones, narrow windows) | Phone desk, 390-wide frame |
| Portrait, 768 to 1199 px wide (portrait tablets) | Phone desk, scaled to fit the screen height (÷ 844) and centred |

### 6.2 Desktop windows of any size

- The 1280 × 800 frame fits inside the window (smaller of width ÷ 1280, height ÷ 800), centred. Nothing is cut off.
- Wider: desk surface and mat continue at the sides. Taller: more mat below.
- The board fits as 1280 × 880, so the lamp base and desk edge always show under it.
- The open folder shrinks further if the window is too short for it plus its close button (fit = window height ÷ (800 × scene px)).
- The ID card big view narrows on short screens so the whole card shows under its strap (width = the smallest of 340 px, 78% of screen width, and what the height allows).
- The reading view keeps full-size text at any height, because it scrolls.
- Buttons never go below 44 px.
- Verified from 1024 × 768 to 2560 × 1300.

### 6.3 Phone desk

- Same objects, recomposed for a tall screen (2.6): the folder stack is turned on its side to fill the width, tabs down the right edge.
- Highlighters and earphones removed.
- The stack steps only 6 px per folder so it fits beside the screen edge.
- Each lower folder's tap area is a strip along its tab, at least 44 px.
- One scene px = smaller of (width ÷ 390) and (height ÷ 750), so short phones shrink the desk just enough to show the whole stack, centred.

### 6.4 Touch

- No hover: no peeks, no tooltips. A tap does the action.
- Pills always show their label beside the arrow.
- Pressing still flattens the shadow.

### 6.5 Phone folders

A tap on a tab opens the folder **straight into a full-screen reading page**; no two-page spread, no preview step.

- Grows from the folder's place in the stack to full screen (0.48 s), in the folder's colour.
- Top bar: "close folder" pill left, folder name right.
- Projects and Half baked: the **index as a dropdown** (outlined, hard shadow) showing the current number and title (highlighted), the word "Index" and a chevron. Tap to list every title, 44 px rows.
- Below: the page, nearly full width, scrolling. Title 40 px, headings 24 px, body 17 px. Images run to the page edges.
- End of a case study: "previous" and "next" pills.
- Resume: "download pdf", then the resume. Contact: the note, then the three rows.

### 6.6 Phone ID card

Same hanging badge at 78% of screen width. Tap the card or around it to flip.

### 6.7 Phone notice board

- The board keeps its landscape composition at the phone's full height and is **panned sideways**.
- Vertical scroll or swipe moves the board horizontally, from the first piece on the left to the last piece and the lamp on the right.
- A slim position bar (64 × 4 px with a 20 px marker) at top centre shows progress.
- "back to my desk" pinned bottom left (16, 782 in the phone frame); music button top left.
- No cluster zoom on phones.

### 6.8 Build notes for generators

- Build the desktop frame at exactly 1280 × 800 and the phone frame at 390 × 844, each scaled as a single group.
- Do not convert the desk into rows, columns or auto-layout. Only the reading pages (case study, resume, contact) flow like documents.
- Keep edge-bleeding objects bleeding (lamp, mat, earphones): it makes the desk feel bigger than the screen.

---

## 7. Structure Techniques & Required Assets

### 7.1 Techniques the structure depends on

| Technique | Purpose |
| --- | --- |
| One scene unit: every size is a multiple of one value equal to one scene px | The whole scene scales as one picture |
| Themed values switchable together | The full theme cross-fades in 0.9 s |
| Position, shadow and rotation on separate nested layers | Shadows fall down-left regardless of tilt |
| Hard shadow that follows the object's outline | Irregular objects get a solid, sticker-like shadow |
| Invisible hit areas shaped to the object | Precise targets: the lamp's round base, each folder's tab outline, the board lamp's silhouette |
| Reveal by clipping from the source rectangle | Reading view grows from the preview page; phone folder grows from the stack |
| Two-sided flips | Folder cover and ID card |
| Perspective on one element only | The folder flap leans while the desk stays flat |
| Multiply-style blending on highlighter strokes | The stroke shows through text like real ink |
| Dimmed, blurred backdrop for every big view | 8 px blur plus 35% dimming |
| Radial light circles | Burst, desk glow, board pool |
| Deferred loading: board artwork loads after the desk; music loads on first click | Fast first view |

Stack on the reference build: Next.js, React, TypeScript, plain CSS transitions and inline SVG. No animation library, physics engine, canvas, WebGL or shaders.

### 7.2 Required asset slots

Artwork for every object comes from the theme. These slots must be filled:

| Slot | Size (scene px) | Notes |
| --- | --- | --- |
| Desk lamp, top-down (base and arm) | 425 × 416 box, about 290 px base | Interactive; contour edge |
| Board lamp, front view, unlit and lit | 377 × 583 | Interactive; two matching states |
| iPod (5th-generation-style nano, click wheel, earbuds plugged in) | 100 × 213 | Interactive; screen area at roughly 11 to 89% across and 5 to 57% down of the box, with the lit screen inset inside it |
| Earphones | 199 × 477 | Decorative |
| Highlighters (3) | 244 × 62 each | Decorative |
| Folder (4), ID card holder, clip, lanyard | As in section 3 | |
| Board surface and frame | 1180 × 747, frame 48 | |
| Headshot (content) | Portrait, about 3:4 | Ananya's photo for the ID card |
| Site icon | 64 and 180 px | "AB" in the stamp face inside a double-ruled box |
| Share image | 1200 × 630 | A screenshot of the desk in the light state |

### 7.3 Fixed media

| File | Details |
| --- | --- |
| thousand-miles.m4a | "Thousand Miles" by Music Unlimited, from Pixabay (free licence, credit optional, must not be offered as a download). Instrumental, 1 min 55 s, loops |
| ananya-bhatt-resume.pdf | One-page resume, served by "download pdf" |

Page title: "Ananya Bhatt". Description: "A portfolio that feels like sitting at my desk." Hidden heading for screen readers: "Ananya Bhatt", "Interaction & Digital Product Designer, Dehradun".

---

## 8. Content

### 8.1 Resume page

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

### 8.3 ID card

| Side | Text |
| --- | --- |
| Front | NO IDEA / CREATIVE CLUB, MEMBERSHIP CARD. NAME Ananya Bhatt. NATIONALITY Indian. EXPERTISE Interaction & Digital Product Design. TBD: TBD. SIGN Ananya |
| Back | NO IDEA CREATIVE CLUB. SKILLS UX Research, Wireframing, Data Interpretation, Heuristic Evaluation, UX/UI, Usability Testing, Game design, Branding & Identity. SOFTWARE Framer, FigJam, Figma, Claude Design, Unity, Canva. CONTACT: EMAIL ananyabhatt2000@gmail.com, INSTAGRAM @ananyabhatt90, LINKEDIN ananya-bhatt-dsgn |

### 8.4 Every label

| Where | Text |
| --- | --- |
| Folder tabs | Projects, Resume, Contact, Half baked |
| Sheet labels (peek) | 2026 case study, Resume, Note, Rough idea |
| Name stamp | NAME Ananya Bhatt / OCCUPATION Interaction & Digital Product Designer / CITY Dehradun |
| Pills | about me, back to my desk, close folder, previous case study, next case study, previous, next, download pdf |
| Tooltips | Open ID card, Play music, Pause music, Turn lamp on, Turn lamp off, Close (Esc), Music on, Music off, Dark mode, Light mode, Copy email, Zoom in |
| Feedback | Copied! |
| iPod | Thousand Miles, Music Unlimited |
| Open folder | Index, Read the case study, Problem, My role, Outcome |
| Page not found | Hmm, this page isn't on my desk. |

### 8.5 Placeholders (do not invent content)

| Where | Placeholder |
| --- | --- |
| Projects | Three case studies: titles, cover images and all text |
| Half baked | Three rough ideas (class assignments and half-done things): titles, images and text |
| Folder interior pages | Layout of case study, Resume and Contact pages still generic, to be designed |
| ID card front | Fourth field (label and value) |
| Notice board | All photos, captions and notes; hobbies to be placed in the life stage where each began; three stage titles |
