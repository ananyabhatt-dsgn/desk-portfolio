# Desk Portfolio Master Doc

Oct 27, 2026 · @Ananya Bhatt

## How to use this doc

This is the single source of truth for Ananya's desk portfolio: every decision, dropped idea, interaction and open question up to the start of hi-fi design. Hand it whole to Figma Make, Claude Code or any other tool as the brief.

- **Decided** items are final unless Ananya changes them. Build exactly what they say.
- **Open** items are listed in the Open decisions section. Do not invent answers for them; leave placeholders.
- **Wireframes** are linked in the Low fidelity wireframes section. Layout and behaviour follow them; visual styling does not (they are grey placeholders).
- Companion files: [Desk Portfolio Wireframes](https://claude.ai/artifact/WsEvnB68kTFktnppkBRbi1), [Desktop Decisions](https://claude.ai/artifact/TRTph6YqqaZLEc4mdVudsu), [Hi-Fi Spec](https://claude.ai/artifact/SuczovkYxFVW9vdwcSa8Ta), [Photographic cut-out prototype](https://claude.ai/artifact/S3rsyCqeBa6LoTMU17SD1X).
- Where this doc and an older companion file disagree, this doc wins.

## Vision and mission

The site should make people remember Ananya as a **fun, quirky, unconventional yet very thoughtful designer**, and let them understand her work fast.

- **One-liner:** A portfolio that feels like sitting at my desk, going through things to know me.
- **Who it's for:** recruiters, design leads, peers, and the college student database (which already links to the live holding page).
- **What it must do:** show work first, make case studies easy to read, reveal personality through objects, and scale as new work is added.
- **Filter for every decision:** playful *and* thoughtful. Every object on the desk needs a job.
- **Craft approach:** selective high-craft moments, not end-to-end immersion. Immersion where it delights, clarity where people read.
- **How it gets built:** with AI and prompting (Claude Code, Figma Make, Figma), not by hand-coding from scratch or learning Adobe tools. The design must stay buildable within that.
- **Owner:** Ananya Bhatt, Interaction & Digital Product Designer. Live URL: ananyabhatt.vercel.app

## Concept

The visitor sits at Ananya's old-school desk. Two scenes, one spatial model: look down at the desk, look up at the notice board.

- **Scene 1, the desk (landing, top-down view).** Work shows first. A stack of manila folders holds everything; desk objects double as controls (lamp = light/dark, music player = play/pause).
- **Scene 2, the notice board (About me, front view).** Reached by looking up from the desk. Pinned clusters on a red thread map her journey in order.
- **Desk as hero.** The desk is the immersive landing. Opening a folder leads to a clean, readable view; full-screen reading leaves the desk world entirely.
- **Realistic micro-motion only.** Things real objects do: slide, lift, flip, shuffle. Nothing floats.
- **Objects explain themselves.** Interactive objects signal what they do through signifiers (hard offset shadow, cursor, hover feedforward, tooltips), not written instructions. Her handwriting appears where it is content: the ID card, captions, the notice board.

## Site structure and screens

Desktop is fully wireframed in 13 screens plus one animation storyboard. Mobile is not wireframed yet.

**Site map**

- **Desk** (landing)
  - Projects folder (top of stack)
  - Resume folder (holds the contact details since 1 Dec)
  - Half baked folder
  - Lamp base switch: light/dark
  - Music player: play/pause
  - About me ↑ to the notice board
- **Notice board** (About me)
  - Pinned clusters along a red thread
  - Lamp arm: light/dark
  - Go back to my desk ↓

**Screen inventory**

| # | Screen | What it shows |
| --- | --- | --- |
| 01 | Loading | Loading state: objects settle onto the bare desk (decided 30 Oct); a short intro on fast loads, a progressive fill-in on slow ones |
| 02 | Desk, first visit | Folder stack, intro card, lamp, music player, first-visit cue |
| 03 | Desk, returning visit | Tab hover reveal, "Copied!" toast notification |
| 04 | Projects folder, open | Index, page stack, "Close folder", music player swept aside |
| 04.1 | Folder opening animation | 5-frame storyboard with timing |
| 05 | Full screen reading | Dimmed background, settings, ×, Next / Previous case study |
| 06 | Half baked folder, open | Same as Projects, no status stamps |
| 07 | ~~Side ventures folder, open~~ | Dropped 16 Nov: hobbies moved onto the notice board |
| 08 | ~~Polaroid zoom~~ | Dropped 16 Nov with Side ventures; the board's cluster zoom shows photos |
| 09 | Resume folder, open | Formal photo, Download PDF, resume page |
| 10 | Contact folder, open | Dropped 1 Dec: the note, links and click-to-copy email now sit in the Resume folder under "Download PDF" |
| 11 | Notice board (About me) | Red thread through clusters, artsy photo, lamp arm |
| 12 | Spread view (was Cluster zoom) | A pile deals out over the screen; arrows step pile to pile, no label or counter |
| 13 | Last cluster | No next arrow; "back to my desk" bottom centre is the way on (15 Nov: no closing line) |

## Components

Each component exists because it has a job. Behaviour below is decided; visual styling for each is set in the Visual design system section, and folder interior pages are styled in the final hi-fi prototype.

### Desk scene

| Component | What it does | Why |
| --- | --- | --- |
| Folder stack | Cleanly stacked, slightly angled. Order top to bottom: Projects, Resume, Contact, Half baked (four since 16 Nov), future folders below. Only staggered tabs of lower folders show | Work first; clean stack beat a grid or fan-out (rejected) |
| Folder tab | Live text label, max 13 characters. Each tab at a different x position so none hide another | Scales to 6 to 7 folders; colour never the only cue |
| Projects folder | On top, slightly open, pages peeking | The peek replaces a "look here" note |
| Intro card | **Settled 8 Nov (Ananya's design, idea 1 of her three sketches; the other two were dropped).** A membership ID card for the No Idea Creative Club, portrait (ID-1 turned upright), in a clear, metal-rimmed badge case on a woven lanyard. On the desk the badge lies top left with its lanyard coiled loosely beside it. Everything on the card is printed or written in blue #234A8C, with the club name and labels in capitals (the card's own exception to the palette and the no-uppercase rule). Front: NO IDEA / CREATIVE CLUB, MEMBERSHIP CARD, Name (Ananya Bhatt), Nationality (Indian), Expertise (Interaction & Digital Product Design), Open to (Digital product/interaction design roles) across the card's foot, and the headshot in a rounded window. The signature was dropped 15 Dec. Values in the handwriting font. Back: Skills and Software (TBD, on ruled lines) and Contact: Email (plain text, click to copy), Instagram @ananyabhatt90 and LinkedIn ananya-bhatt-dsgn (open in a new tab). Hover or focus: the back of the card slides out from behind the case (peek). Click: the big view, where the badge hangs on its lanyard and turns over on click | One quick contact path on landing; other channels live in Contact |
| Lamp base + switch | Top right, base only (top-down view). Toggles light/dark | Real-world metaphor for a theme toggle |
| Music player (iPod / retro) | Bottom left. Play/pause the site's one track (no "my current favourites" label since 16 Nov). Screen shows state | Personality plus a real control |
| About me ↑ | Top centre. Desktop: an arrow in a circle at rest that opens into the "about me" pill on hover, and once on its own on the first visit (16 Nov). Phone: arrow plus label at rest | Entry to the notice board |
| Empty desk space | Click returns to home state; space left for future objects | Shortcut plus room to grow |

### Folder views

| Component | What it does |
| --- | --- |
| Open folder spread | Left panel + right panel + spine. Same layout for every folder; only panel contents change |
| Index (left panel) | Project titles. Active item marked like a real highlighter stroke plus a weight change |
| Page stack (right panel) | Pages in preferred order, best first. Shows at most 3 page edges whatever the count |
| Preview page | Scrolls through the case study intro only: title, cover image, problem, my role, one-line outcome. About 1 to 1.5 screens. Ends with "Read the case study" |
| "Close folder" pill | Expanding pill pinned top left of the left panel, same behaviour as the About me control (Open decisions item 12), at least 44px |
| Full screen reading | Plain doc view, dimmed background. Text column 60 to 75 characters; images go wider |
| Settings (top left) | Speaker (music on/off) and bulb (light/dark). State by icon shape, tooltips on hover |
| × (top right) | Returns one level back |
| Polaroid | Photo plus handwritten caption. Pile of 1, 2 to 3 overlapping, or top 3 of more |
| Resume panels | Left: "Download PDF", then the contact note and links (1 Dec, Contact folded in; was "Download PDF" only). The ID card stays on the desk as a digital business card and is not repeated here (decided 29 Oct). Right: resume page. No separate formal photo |
| Contact panels | Left: short note (what I'm open to and where; settled 15 Nov). Right: email (click to copy), LinkedIn, Instagram (Behance dropped 8 Nov). No phone number |

### Notice board scene

| Component | What it does |
| --- | --- |
| Board (`nb2`) | Framed green board, 90 × 57 cm, covering most of the cubicle wall in front of the desk |
| Groups (`t1`, `t2`, `t3`, ...) | Clusters of photos, maybe a note in between. No titles on the board (chalk titles dropped 15 Dec). Each group lifts and zooms as one, from content/board/board.md |
| Polaroid (reusable) | 144 × 175px (8.8 × 10.7 cm at 1.25×). Frame paper-bright #FBF8F2, square image 129 × 129px with an 8px border at top and sides, handwritten caption (16px) in the deep bottom border. Takes any photo: work, paintings, Ananya herself. Duplicate freely |
| Sticky note (reusable) | 125 × 125px (7.6 cm square at 1.25×). Fill #F7E9A0, dark theme #D9CB86. Handwriting 18px, up to about 20 words. Sticks without a pin |
| Plain sheet (reusable) | Paper #F7F0E4 in two sizes: index card 208 × 125px (as `note1`, `note2`) and A6 sheet 172 × 243px. Holds handwriting or a printed image (a painting, a sketch) |
| Pin | Black round map pin, about 23px head. Any item can carry one. The red thread connects pinned items only |
| Cluster | Since 15 Dec a pile: its photos overlap, the first on top and the only one pinned (a note carries its own pin). Before: any group of items Ananya arranges, each tilted within ±5°, overlaps allowed. One pinned item per cluster joins the thread; the thread order is the journey order and is recalculated from pin positions. The cluster is the clickable unit (hover lift and hard offset per §4, click opens the cluster zoom); single items inside take the soft paper shadow |
| Red thread | Accent #C8442F, 1.6px, natural sag, soft offset shadow, pin to pin from left to right in order. Extends with each new cluster |
| Lamp arm + head (`lamp2`) | Right edge, standing on the desk strip; any visible part toggles light and dark |
| Music on/off icon | Top left, since the player isn't in this scene |
| Go back to my desk (`back2`) | Expanding pill with a drawn down arrow, bottom centre (x 616, y 748); scroll or swipe down also works |

**Parked for later:** coffee mug as "currently brewing" projects; a "How I work" folder.

## Interactions and animations

Every motion mimics a real object. All of them fall back to a simple fade or cut when the visitor has reduced motion on.

### Folder opening (storyboard 04.1), about 1.06s, same for every folder (exact timings in Open decisions item 15)

1. **Rest:** folders lie in the stack, slightly angled on the desk.
2. **Hover a tab:** after a 100 to 150ms delay, that folder opens an inch or so (8 Nov): its back panel and tab slide up a little, its front flap leans toward you on its bottom hinge (in perspective, its top edge a little wider), and its pages lift into the gap between them, neatly stacked with a slight fan, never reaching the tab. The folders in front of it only nudge down about 6px; nothing else moves, so every tab stays where the pointer expects it. Mouse leaves, it all goes back. Keyboard focus does the same. On the phone the peek stays small.
3. **Click, 0 to 0.54s:** the folder lifts off the stack, rotates from its desk angle to straight and grows to full size (by 0.54s). The music player is swept aside at the same moment.
4. **Cover flips, 0.54 to 1.06s:** the front cover swings open on the spine like a book and lands as the left (index) panel.
5. **Open:** index on the left, pages on the right.
6. **Close** ("Close folder", Esc, empty desk click): the same animation in reverse; the folder drops back into the stack.

### Reading flow

1. Click a folder: it opens (above).
2. Optional: click an index title. Its pages shuffle to the top; the highlighter stroke draws onto the active title.
3. Scroll the preview page: a subtle scroll bar shows only while moving. The desk behind stays still.
4. Click the page (hover lifts it and adds a shadow): it widens to full screen and the background dims.
5. × returns to the open folder. Side arrows read "Previous case study" / "Next case study". With a folder open (no full-screen view), clicking anywhere on the visible desk outside the folder, or pressing Esc, closes the folder and returns to the desk.

### Animation inventory

| Animation | Trigger | Behaviour |
| --- | --- | --- |
| Loading state | Page load, only if slow | Objects settle onto the bare desk (decided 30 Oct; see Open decisions item 6). A short intro of 1.2s or less on fast connections, which also serves as the first-visit cue, a progressive fill-in on slow ones; never a blank screen |
| First visit cue | First visit only | Merged into the loading settle (Open decisions item 6) on 30 Oct; no separate cue. The lamp never takes part, since switching it changes the theme |
| Folder peek | Hover or focus a tab | 120ms delay; folders in front nudge down 6px; the back panel slides up 30px (0.45s), the front flap leans toward you about 12° and up to 3 sheets lift into the gap, 40ms apart, on a soft spring (0.6s). See storyboard step 2 |
| Folder open / close | Click folder / Close folder, Esc, empty desk | See storyboard above |
| Music player sweep | Folder opens | Same size, pushed bottom-left, tilted about −14°, partly off-screen. Any visible part (at least 72px, plus the whole screen) toggles play/pause |
| Page shuffle | Click index title or hobby | Chosen pages or polaroid cluster shuffle to the top |
| Highlighter mark | Index item becomes active | Drawn like a real highlighter stroke |
| Page hover lift | Hover preview page | Slight lift or shadow, cursor changes |
| Full screen open | Click preview page | Page widens, background dims |
| Polaroid zoom | Click a photo | Polaroid zooms on a dimmed background. Label like "Skateboarding, 2 of 3". Arrows loop through every photo across all hobbies. Clips play muted, looping, a few seconds |
| Spread view | Click a pile on the board | 15 Dec (Ananya): the pile's pieces fly from their places in the pile and are dealt out side by side over the dimmed board, as big as fits (up to 2.2×), each a moment after the one before, tilted within 1.5°, no pins; clips play silently on a loop. Arrows step pile to pile in story order (board.md), the rest as below. Phone too (15 Dec): two photos a row over the whole screen, scrolling, arrows at the bottom. Was the Cluster zoom, built 15 Nov (desktop only): The group lifts on hover; a click flies it from its place to the centre, up to 2.4× (0.45s), over the dimmed board, pins included. No label or counter. Previous / next arrows follow the thread, no loop (the new group slides in from its side); ← → work too. × top right, Esc or a click outside closes; "back to my desk" stays bottom centre. Reduced motion: a 150ms fade |
| Desk to board | About me ↑ or scroll/swipe up | The camera swings up like a head lifting: the desk tips away as the board swings down to face you (29 Nov) |
| Board to desk | Go back to my desk ↓, scroll/swipe down, or end anchor | The same swing in reverse |
| Copied toast | Click email | "Copied!" toast notification: non-blocking, anchored beside the email (per wireframe 03), auto-dismisses after 2s with a fade. Announced to screen readers (aria-live polite). Visual style: ink label, as tooltips (§7) |
| Lamp toggle | Click lamp base, lamp arm or bulb icon | Lamp off = light theme, lamp on = dark theme. Global token cross-fade (about 0.9s) with a warm light burst expanding from (or contracting into) the lamp shade; faint ambient glow near the lamp in the dark theme. See Visual design system §5 |
| ID card peek | Hover or keyboard focus on the ID card badge | The badge lifts; the back of the card slides out from behind the case to the right, turned about 6°, about 0.28s, signalling a second side |
| ID card big view | Click, Enter or Space on the ID card badge | Dimmed background; the badge drops in on its lanyard from the top of the screen (0.45s, a small bounce) and hangs there, swaying gently. A click turns it over to the back (0.6s, with a little swing); the email copies and the links open from there. A click anywhere around the badge turns it over too (16 Nov, Ananya: nothing signals that the card has a back, so any stray click reveals it); only × top right or Esc closes. Same on the phone. Reduced motion: no drop, sway or turn; it fades in and the sides cross-fade |

### Global rules

| Rule | Decision |
| --- | --- |
| Settings position | Always top left (music, light/dark) |
| Close position | "Close folder" top left in folder view; × top right in every full screen or zoom view |
| Esc | Always one step back |
| Browser back | One state back, never out of the site; from home it leaves normally |
| Light/dark default | Follows system setting; lamp or bulb overrides |
| Music default | Off on arrival; never autoplays |
| Sound effects | None; music only |
| Shared state | Music and light/dark carry across every scene and view |
| Arrow keys | ← → work wherever arrows show |
| Remembered per visitor | First visit cue already shown (stored in their browser) |

## Visual style

The direction is a top-down desk built from three layers: a flat procedural environment (procedural wood desk, green cutting mat), code-built paper objects (folders, pages), and photographic cut-outs of real objects (lamp, music player). Decided specs live in **Visual design system** below; this section records how the direction was reached.

### How the direction evolved

1. **Full realism** (original): a real desk with real folders and pages. Dropped because compositing many photos with matching shadows and light needs Photoshop skills Ananya doesn't have, and AI can't make it consistent.
2. **Explored:** neo-brutalism (bold, trendy, high contrast, block shadows), neo-brutalism mixed with a hand-sketched zine style (raw scribbles, handwritten annotations, 2D line art), and pop-art vector maximalism (stickers popping off a real desk photo).
3. **Finding from her references:** what she is actually drawn to is not neo-brutalism. It is warm paper grounds, handwritten notes as labels, objects as navigation, flat cutouts rather than a 3D scene, and one or two loud accents with calm everything else.
4. **Current approach:** real objects photographed and background-removed (cut-outs), placed on a procedurally drawn desk, with folders built in code. Validated by the photographic cut-out prototype (see Asset approach).

### References she likes

| Reference | What to take from it |
| --- | --- |
| Taliahhh (binder portfolio) | Realism works as flat collage on a flat page, no perspective or lighting to match. Handwritten type, cutout objects (record, TV) |
| Orange card portfolio (Wall of Portfolios) | Cutout stickers around a clean content block: personality at the edges, readable centre. Mono labels |
| Siddharth Hardikar | Line-art room, lamp as dark mode, mug, "open this!" note. **Warning:** very close to her concept; her site must look clearly different |
| Arjun Raghavan | Handwritten labels and highlighter as personality, plain sans for reading |
| [jackiezhang.co.za](https://jackiezhang.co.za/) | Playful cutout-object collage. His own site says mobile isn't done: plan mobile early with this style |
| 21st.dev manila glassmorphism folder card | She likes the folder component. Keep its behaviour (stacking, tab pop-out, open); replace glass with a manila texture |

### Earlier proposals (not decided)

The [Hi-Fi Spec](https://claude.ai/artifact/SuczovkYxFVW9vdwcSa8Ta) holds a proposed copy deck, colour tokens, type pairings (for example Fraunces or Bricolage Grotesque display, Instrument Sans body, Caveat handwritten), spacing, shadow scales and an asset matrix for two tracks (photoreal vs vector). Treat its colours, fonts and shadows as **options only**. Its copy, sizes, scaling rules and asset list are still a useful starting point.

## Asset approach

Appearance and behaviour are separate layers. The visual asset (photo or vector) is only the skin; all motion and state changes are driven in code. This keeps objects realistic while every interaction stays fully controllable.

| Element | Construction | Notes |
| --- | --- | --- |
| Folders and tabs | Code-built component. Behaviour (stacking, tab hover reveal, open) adapted from a 21st.dev folder card component; its glassmorphism styling replaced with a manila paper texture or a scan of a real folder | Animates the most; labels and colours stay editable as live text and tokens; a new folder is one data entry |
| Lamp, notice board scene (front view) | Two photographic cut-outs (switched on, switched off), swapped on click | Matches the board's front-on viewpoint |
| Lamp, desk scene (top-down view) | Base only, since a top-down view shows only the base: a top-down photo cut-out, or a simple circular vector shape in the lamp's colour | No real top-down lamp photo required |
| Lamp light | CSS radial gradient (light pool) that fades in and out | Not baked into the photo; a cut-out loses the light on the surroundings anyway |
| Music player | Photographic cut-out of the body; screen text rendered live in code; moving parts (click wheel) as separate cut-out layers | Photograph moving parts separately so they can be animated |
| Mug and small props | One photographic cut-out each | Any steam as animated SVG |
| All text | Live HTML text, never baked into images | Editable, accessible, translatable |

### Photographic cut-out prototype (27 Oct)

A test of the photo-object approach before committing to it. Two catalogue photos of a black desk lamp (switched on and off) had their backgrounds removed with an AI segmentation tool (rembg, isnet-general-use model). Each cut-out was given a die-cut sticker edge (an off-white contour stroke following the silhouette) and a hard offset shadow, then placed beside a code-built manila folder on a light theme / dark theme toggle. Clicking the lamp swapped the two images and switched theme. [Open the prototype](https://claude.ai/artifact/S3rsyCqeBa6LoTMU17SD1X). Result: approved by Ananya.

Findings:

- **Thin, curved parts cut cleanly.** Segmentation handled the lamp's curved arm well.
- **White and reflective areas get removed by mistake** (the inside of the shade), and fragments of the background remain (a chess set, the table edge). Every cut-out needs a manual review and mask correction.
- **Objects cropped by the photo frame lose parts** (the lamp base). Photograph the whole object with clear space around it.
- **Mixed rendering styles clash slightly:** a glossy product photo next to a flat vector folder. Shared lighting direction, a shared shadow rule and similar edge treatment are what make objects read as one scene.
- **Licensing:** the prototype used retail product photos. The live site needs Ananya's own photographs or clearly licensed images.

### Photography brief (Ananya's own objects)

- **Viewpoint:** top-down for desk objects (camera held flat, directly above); front-on only for notice board items.
- **Light:** diffuse daylight near a window; no flash, no warm artificial light.
- **Background:** plain and high-contrast to the object, for clean segmentation.
- **Framing:** whole object in frame with clear margin; nothing cropped at the edges.
- **Consistency:** shoot every object in the same session and spot so light direction and colour temperature match; angle the object slightly to avoid specular glare.
- **Edge treatment:** decided 30 Oct, see Visual design system §4 (Edge treatment).

  **Sourcing on a student budget:** if buying and photographing objects isn't possible, use AI-generated images Ananya creates herself (generate every view of an object from the same prompt and style so they match, and check the tool's terms), or free-licensed photos (Unsplash, Pexels). Retailer product photos are not used on the live site.

## Decision log

What changed along the way, so no tool brings back an idea that was already rejected.

| Change | Item | Reason / what replaced it |
| --- | --- | --- |
| Dropped | Framer as the build tool | Paid, low skill (2/10); building with AI in Claude Code instead |
| Dropped | Top navigation bar | Replaced by the 2-scene spatial model (desk ↔ notice board) |
| Changed | Name on the Projects folder | 15 Nov (Ananya). A plain printed name label was tried after the design audit and taken back the same day. Replaced by a rubber-stamp table on the front cover (her reference: an old address stamp on kraft paper) with three rows: name, occupation, city (Dehradun). Typewriter letters in Special Elite chosen over Khand; the first ink skipped too much and looked faded; #0B0806 then stood out too much, so it settled on the tab labels' #2A2622 with fewer worn patches and slightly thicker strokes. The stamp also shows on the open folder's cover |
| Changed, then reverted | About me labelled at rest | 15 Nov, design audit: the arrow-only circle was replaced by the labelled pill on every screen. Reverted 16 Nov (Ananya): the hover reveal is part of the fun, and the notice board is about her as a person, not essential viewing. Desktop is back to the arrow at rest, plus a one-time cue: as the desk finishes settling on the first visit, the button opens into the pill for 1.4s and closes again. Don't bring back the always-on label on desktop |
| Changed | Hard shadows at night | 15 Nov, design audit. #2A2622 becomes #0B0806 in the dark theme so clickable objects keep their shadow on the walnut desk |
| Changed | Tall tablets use the phone desk | 15 Nov, design audit. Portrait screens up to 1199px wide showed the landscape desk with the lower half of the screen empty; they now get the phone composition, scaled to fit the screen height and centred |
| Dropped | Folders fanned into a grid | Clean stack with staggered tabs and hover peek |
| Dropped | Mail icon on intro card | Email text only, click to copy |
| Dropped | Status stamps on Half baked ideas | Open-ended ideas, just open for reading |
| Dropped | Side arrows in folder view | Index switches projects; arrows only in full screen |
| Dropped | Project names on full screen arrows | Generic "Next / Previous case study" |
| Dropped | Label, year or counter on cluster zoom | Clusters can span several years |
| Dropped | Hover effect on "Close folder" | Superseded 30 Oct: Close folder is an expanding pill |
| Dropped | Sound effects, phone number | Music only; no phone on a public site |
| Dropped | Fully realistic composited desk | Too hard to match shadows/light without Photoshop |
| Dropped | Neo-brutalism as the main style | Her references point to warm, tactile, handwritten collage instead |
| Dropped | Glassmorphism skin on folders | Keep 21st.dev behaviour, manila skin |
| Dropped | Marker scribbles (for now) | Not needed anywhere currently |
| Dropped | Spotkit for generating UI | It makes abstract SVG spot illustrations, not screens |
| Added | Notes that slip under objects after first use | Explains once, then gets out of the way |
| Added | Empty desk click = home | Bonus shortcut |
| Added | Lamp in both scenes | Base on desk, arm and head at the board's edge: ties the scenes together |
| Added | Two-click reading (folder → preview page → full screen) | Preview gives the gist; full read is opt-in |
| Added | Polaroid motion clips in Side ventures | Short muted loops for activities like skateboarding |
| Added | End anchor on the last cluster | "That's me so far. Back to my desk" |
| Added | Holding page live on Vercel | Needed a link for the college database; "My desk is still being set up. Come back soon" |
| Added | Photographic cut-outs for real objects + code-built folders | Validated by the photographic cut-out prototype (27 Oct) |
| Changed | Lamp note copy | Now "Flip me to your ease." |
| Changed | Hobbies folder name | Now "Side ventures" |
| Parked | Coffee mug ("currently brewing"), "How I work" folder | Later |
| Dropped | Personal stamp mark (loading reveal, mark on intro card) | Removed by Ananya, 28 Oct. Loading state to be redesigned without it. The "Copied!" feedback was always a toast notification, not a stamp; earlier drafts described it wrongly |
| Changed | Intro card: business card becomes a playful club membership ID card with headshot | 29 Oct. Inspired by a vintage travel-licence template; travel theme rejected, document form kept. Card flips with the folder cover and goes out of sight when Projects opens |
| Dropped | Formal photo in the Resume folder | 29 Oct. Avoids three photos of Ananya; the membership ID card fills the Resume left panel instead |
| Dropped | Handwritten instruction notes beside desk objects ("Flip me to your ease.", "You like music?...") and the note slip / pull-out interaction | 29 Oct. Written instructions break the desk illusion and add clutter. Replaced by non-verbal signifiers (hard offset shadow, cursor, hover feedforward) plus tooltips as a fallback; see Visual design system §7 |
| Considered, rejected | Blue cutting mat with a lime-green lamp and lime iPod as a matched object pair | 29 Oct. Fun, but the saturated lime competed with the folders even at reduced saturation, and forced a folder palette rework. Kept: green mat, black lamp, silver iPod |
| Changed | Desk surface: plain white becomes procedural wood (light oak / walnut at night) | 29 Oct. White read as stark and empty. Photographic wood was rejected earlier for licensing, resolution and two-different-desks problems; generating the grain in code solves all three |
| Changed | ID card: clipped to the Projects folder becomes a separate two-sided card on the desk (hover peek, click spread zoom) | 29 Oct. Solves legibility (the spread is large), adds a back side for a quick summary, frees the folder from the clip and flip-away behaviour. Inspired by a two-sided creative ID card reference; layout and wording are original |
| Dropped | Pen stand on the desk | 29 Oct. In the top-down view it reads only as a circle. Replaced by three loose highlighters (decorative) |
| Added | Click anywhere on the desk closes an open folder; hover elevation on lamp and iPod | 29 Oct. Expected escape route, and a consistent interactivity signal across all photo objects |
| Changed | Notice board: fabric wall / cork options become a framed green board; pins black instead of red | 29 to 30 Oct. More character than cork, chalk titles in Ananya's handwriting; black pins leave the red thread as the only red accent |
| Dropped | Mobile: portrait board, cluster zoom (brought back 15 Dec as the spread view, Ananya: "Yes, turn it on"), highlighters and earphones on the mobile desk | 30 Oct. The portrait board looked wrong, especially with the lamp; replaced by the landscape board panned horizontally by vertical scroll. Desk objects cut for space |
| Dropped | Mono font | 30 Oct. Supreme small caps covers typed labels; one less font to load. Can be revisited |
| Changed | Folder open timing | 30 Oct. 1.06s two-phase open (Open decisions item 15) replaces the 0.7s storyboard timing |
| Changed | "Copied!" toast position | 30 Oct. Anchored beside the email everywhere; the bottom-centre placement is removed |
| Changed | Tooltip delay | 30 Oct. 400ms everywhere; 500ms removed |
| Changed | "Close folder" | 30 Oct. Expanding pill, same behaviour as About me; replaces the click-only paper label and its handwritten styling |
| Changed | Lamp accessible name and tooltip | 30 Oct. "Turn lamp on" / "Turn lamp off", one string for both |
| Changed | Tooltip and label weights | 30 Oct. Tooltips in Supreme Regular 13px (Supreme Medium is not loaded). Khand Bold kept for the About me and Go back to my desk pill labels |
| Changed | Hard offset shadow values | 30 Oct. Rest -4px 4px 0 #2A2622; hover and focus -7px 7px 0 #2A2622 plus a 3px move up and right; pressed 0 0 0; 180ms cubic-bezier(.2,.8,.2,1); 1.5px #2A2622 outline on vector objects. Ranges and "near-black" removed |
| Dropped | base and surface colour tokens | 30 Oct. Five off-whites cut to two papers: paper #F7F0E4 and paper-bright #FBF8F2, both #E8DCCB in dark. Areas outside the desk show blurred desk, never a cream fill |
| Changed | Accent roles and thread colour | 30 Oct. Terracotta #C8442F only on the red thread (was #B5352A), email chip, active index tick and focus rings (2px, 2px offset). Board pins stay black |
| Changed | Label typography | 30 Oct. Tabs Khand SemiBold 18px, sentence case, 0 tracking; small labels Supreme Regular 12px, ID card field labels 9px. No uppercase or small caps anywhere |
| Added | Type scale | 30 Oct. Desktop 64 / 32 / 18 / 13, mobile 40 / 24 / 17 / 13 |
| Changed | Copy separators and arrows | 30 Oct. No middle dots in copy; no text arrows (arrows are drawn SVG inside buttons only); "Click to read full →" becomes "Read the case study"; "Skateboarding, 2 of 3" |
| Dropped | Thematic board titles (who I am, what I make, what drives me) | 30 Oct. Titles name life stages; blank chalk spaces until Ananya writes them |
| Changed | Notice board contents | 30 Oct. Fixed clusters, artsy photo and name tag replaced by reusable polaroid, sticky note and plain sheet components that Ananya duplicates and arranges into clusters |
| Changed | First-load motion | 30 Oct. Separate 1.5s first-visit cue merged into the loading settle, 1.2s or less in total; the folder stack lands last |
| Added | Edge and scrim rule | 30 Oct. 3px #F7F0E4 sticker edge on interactive photo objects, 1.5px #2A2622 outline on interactive vector objects, no edge plus soft shadow on decorative objects; every blurred background is 8px blur under #2A2622 at 35% |
| Changed | Desk lamp position | 1 Nov. Lamp moved up 30px (y -114 to -144) so its base sits clear of the yellow highlighter; about 85% of the base stays visible |
| Changed | Green highlighter (hlG) | 1 Nov. Now orange #FF9A3C (hlO); a green highlighter on the green mat broke the rule that green belongs to the mat |
| Dropped | Lamp hover feedforward (bulb warming, 5% scene shift) | 1 Nov. Hover only lifts the lamp. Tinting the whole screen on hover blurred hover and click. Burst, ambient glow and board light pool stay |
| Changed | Scale table sizes | 1 Nov. Final Layout Data sizes win: iPod 100px; lamp 488px image box with a \~290px visible base |
| Changed | Folder names | 1 Nov. Projects, Resume, Contact, Half baked, Side ventures are final, no longer TBD |
| Changed | Resume left panel | 1 Nov. "Download PDF" only. Overrides the 29 Oct log line saying the ID card fills it |
| Changed | Pill label case | 1 Nov. "about me" and "back to my desk" stay lowercase, an exception to sentence case for labels |
| Changed | Mat proportion | 1 Nov. 60 × 45 cm (4:3, \~1164 × 873px), replacing 55:40 |
| Changed | Notice board image | 1 Nov. The framed green board is drawn in code (frame, chalk-dust texture), not a photo. The stock chalkboard is a style reference only |
| Changed | Folder skin | 1 Nov. Code-generated paper fibre texture over each folder colour. A product photo of a kraft folder was tried first: at 500px it held only compression noise, and shop photos are not used on the live site |
| Changed | Desk highlighters | 1 Nov. Matte instead of glossy: specular streak and cap shine removed, bodies softened to #E4D946, #EA6FA1, #EA9C50 (the old values mixed 75 / 25 with a warm grey). Replaces "glossy fluorescent plastic with a long specular streak" in item 14 |
| Changed | Folder stack spacing | 1 Nov. Each lower folder now shows a 24px band of its body above the one in front (was a 9px rim), like stacked index folders, and each sits slightly shifted and turned (up to 6px, 0.7°) so the stack looks placed by hand. The stack grows upward only; the Projects body keeps its layout-data position. A version fanned to the side (each lower folder stepping out to the right) was built and compared the same day; Ananya chose the straight stack. Don't bring the fan back |
| Added | Email address | 2 Nov. ananyabhatt2000@gmail.com, on the ID card back (click to copy) and the Contact folder |
| Changed | Notice board surface and frame | 2 Nov. The board is green suede felt over cork, from Ananya's own photo (replaces the code-drawn chalk surface of 1 Nov). The frame is drawn in code to match the chalkboard reference photo (style-references/chalkboard-stock-rawpixel.jpeg): about 48px wide, a broad outer band, a dark groove, a narrower raised lip and a dark line at the felt, in its orange-brown wood (#8D4C2F to #CB8662, streaks #61290D, added to the guardrail colour list as board-only). Felt and frame are shaded at night. The blank title spaces show nothing until Ananya writes them (a faint chalk smudge read as a stain on felt) |
| Changed | Notice board surface | 16 Nov (Ananya). Her photo of dark green book cloth with chalk smudges replaces the green felt: it reads as the chalkboard look of item 18 and no longer clashes with the bright green mat (flagged in the 15 Nov design audit). Turned on its side, it fits the board in one piece, so the chalk marks never repeat. Used as photographed (a brightened version was tried and not chosen); shaded at night like before. Watch: black pins show less on the dark cloth |
| Changed | Cubicle wall texture | 2 Nov. Smooth oatmeal with a faint soft speckle, matching Ananya's prototype, instead of the visible woven texture first built in Step 9. Colours unchanged (#CFC6B5 / #3A3733) |
| Changed | Board lamp photos | 2 Nov. The on photo is lined up with the off one, and the off one fades out at night, so only one lamp shows |
| Changed | Phone folder stack steps | 2 Nov. On the phone the lower folders step out 6px each (in stack units) instead of the desktop's 24px bands, so every tab fits inside the 390px screen, as on the approved mobile layout. Desktop keeps the 24px bands |
| Added | Phone details | 2 Nov. Touch pills show the arrow beside the label ("next" then the arrow); the iPod screen shows only the glyph, cover art and progress bar on the phone, because its text would fall under the 12px minimum at that size; the "Copied!" label sits just above the email on the phone, where there is no room beside it |
| Added | Loading settle timing | 2 Nov. Built with a 50ms stagger (about 60ms in item 6) and Projects' 0.4s peek starting as the stack lands, so the whole intro, cue included, stays within 1.2s. Plays on the first load of each browser session |
| Changed | Phone tab tap areas | 2 Nov. On the phone the lower folders' tabs sit against the screen edge, so each tab's tap area is a strip about 47px in from the edge (over the folder in front) rather than reaching outward; every tab is at least 44px across |
| Changed | Reduced motion | 2 Nov. Hover lifts and presses no longer move under reduced motion (their shadows still change over 150ms); the ID card's back fades in at its peek position; the index highlighter fades in whole |
| Changed | Clearing the desk for an open folder | 2 Nov (Ananya). Besides the iPod and earphones, the highlighters (turned nearly upright against the right edge, below the lamp) and the ID card (half off the left edge, below "close folder") are pushed partly off the desk so nothing overlaps the open folder, and slide back when it closes. The pushes are staggered (highlighters, ID card, iPod) and glide on a gentle curve, slowing to a stop; they return as the folder flies back, all within 1s. "About me" hides while a folder is open, since a click on the desk already goes back |
| Dropped | Focus rings | 1 Nov. Not part of the final design. Keyboard focus shows the same lift as hover (and the About me pill opens); tooltips appear at once on focus |
| Changed | ID card final design | 8 Nov. Ananya's idea 1: a portrait membership card in a clear badge case on a lanyard, lying on the desk with the lanyard coiled; blue ink and capital labels, after her badge reference. The hover peek stays; the spread (front and back side by side) becomes the big view, where the badge hangs and turns over. Her other two ideas (a horizontal dossier card with a full-body cut-out, and a third) were dropped |
| Changed | Folder peek | 8 Nov (Ananya, from her open-folder reference). Pages used to rise between the tabs of the folders in front, which looked wedged in. Now the hovered folder gets the stage: the folders in front slide down and the ones behind fade out. A first try tilted the flap away (it shrank into a trapezoid) and fanned the pages over the tab; Ananya rejected it. Rebuilt after a 21st.dev glass folder she liked, as reference only: the back panel slides up to open a gap, the flap leans toward you, and the pages lift into the gap, neatly, below the tab. While a folder peeks the stack lies over the ID card's lanyard. Then calmed down (Ananya): sliding the front folders far down and fading the ones behind made moving between tabs chaotic, so the folders in front only nudge down 6px, nothing fades, and the folder opens only an inch or so. Guardrails Don't 12 clarified: the camera stays top-down, but objects may show they are 3D when they move |
| Changed | Content and sizes, 15 Nov | Ananya: the Contact note reads "I'm open to interaction design, UI/UX and digital product design roles, anywhere in India." (no time zone). "Download PDF" serves her current resume PDF, phone number included, until she swaps in a copy without it (an exception to "no phone number"). The ID card's Skills and Software come from her resume. Preview page and desk resume text raised from 13px to the 18px body size; folder tab labels on the phone set at 17px (the phone step for 18px). Index titles keep no hard shadow (they are text links on paper) |
| Changed | Resume PDF is final | 16 Nov (Ananya). The current resume PDF, phone number included, is the one "Download PDF" serves at launch; no swap planned |
| Added | Browser tab icon | 16 Nov (Ananya, from four options: manila folder, about me arrow, five tabs, stamped initials). AB in the name stamp's typewriter letters inside a double-ruled box, ink on manila. app/icon.png (tab) and app/apple-icon.png (phone home screen), made by scripts/make-icons.mjs |
| Added | Page not found | 16 Nov (Ananya, over a stamped "Lost" folder). The empty desk (wood and mat, no objects) with one ruled index card reading "Hmm, this page isn't on my desk." in the handwriting font, and "back to my desk" as a link home, open at rest. The link stays: a visitor who lands here from a broken or mistyped link has never seen the desk, so it is their only way in |
| Changed | ID card big view: clicks around the badge | 16 Nov (Ananya). A click on the blurred desk around the hanging badge turns it over instead of closing the view, unlike every other view (where a click outside goes back). The card has no signifier for its back, so a stray click is how visitors find it. Only × and Esc close. Clicks on the email and links on the back still copy or open, without turning it |
| Dropped | Side ventures folder | 16 Nov (Ananya). Hobbies and personal photos move onto the About me notice board, so the desk is all work (Projects, Resume, Contact, Half baked) and the board is all her. Each hobby goes into the life stage where it began or mattered most, never a cluster of its own, so the board stays one journey in time order with place-or-time titles. Curate 2 or 3 photos per hobby on the board; the cluster zoom can hold more. Short clips (such as skateboarding) need the cluster zoom to play video, to add when the clips exist. Any real side venture (selling refurbished pieces) can be a Half baked page instead. Don't bring the folder back |
| Added | iPod track | 16 Nov (Ananya). "Thousand Miles" by Music Unlimited, from Pixabay, one track on a loop (replaces the code-made placeholder). Famous songs were ruled out: buying a song only covers personal listening, not playing it on a website. Pixabay Content License: free, credit optional, never offered as a separate download; skip tracks that note samples or a copyright-service registration. The screen shows the title and artist; a name too long for the screen scrolls sideways and back while it plays, as on a real iPod. 128 kbps AAC (about 2MB), loaded only on the first click; original mp3 in data/source-photos |
| Changed | Desk to board transition: a head turn, not a pan | 29 Nov (Ananya). The flat 0.8s pan (both scenes sliding a screen height) read as scrolling a page, not looking up. Her Google Stitch test (Three.js) showed the feel she meant. Rebuilt in CSS 3D on the real site, with no 3D library: the camera arcs up 90° with the board standing on the desk's far edge, 1s; plus depth with the mouse on the board (laptops only). Guardrails Don't 12 clarified: perspective only while the camera moves. Stitch's made-up labels and text were not taken |
| Changed | Phone name stamp reads upright | 29 Nov (Ananya, after a design review). On the phone and tall tablets the folder stack is turned 90°, which left the stamp on the Projects cover reading sideways. The stamp is now turned back so it reads upright at the top left of the portrait cover, 1.12× larger. The stack itself stays turned. Desktop unchanged |
| Changed | Desk highlighters are photo cut-outs | 29 Nov (Ananya, after a design review: the drawn ones read as clip art beside the photo lamp, iPod and earphones). Cut from her chosen photo of pastel highlighters (data/source-photos/highlighters-pastel.jpg; she confirmed it is free to use for this academic project) by scripts/cut-highlighters.mjs: laid flat with the cap to the right, a clean rounded outline, the clear cap 80% opaque so the desk shows through. Nothing on the pens retouched: the word HIGHLIGHTER and its mark stay. Object colours are the photo's own, not the site palette. Soft shadow, no edge, as decorative objects. Made smaller the same day (Ananya: they looked bigger than the iPod and ID card): 180 × 46px instead of 244 × 62, the three drawn in around the same centre |
| Considered, rejected | Direction 1 colour grading from her Stitch explorations | 29 Nov (Ananya). Tried on a test copy: walnut desk by day, deeper muted green mat, cream Projects folder with dusty rose, mustard and slate tabs, red ink name stamp. She chose to keep the current colours. The other four Stitch directions (terracotta mat, two neo-brutalist pop styles, a muted realistic one) were reviewed and not taken. The test is kept on the branch test/direction-1-colours |
| Changed | Visual polish, six fixes | 29 Nov (Ananya, after a frontend design review: too many things were loud at once). Tried on a test copy and all kept. (1) Mat grid about half as strong (fine lines 0.35 to 0.18, strong 0.6 to 0.32, angle lines 0.28 to 0.15). (2) The index highlight is one chisel-tip marker sweep through the lower part of the letters, slanted ends, tilted -0.8°, a little more ink at each end; on the phone the same sweep with slanted ends. (3) Sticker edge on the lamps and iPod thinned from 3px to 1.5px. (4) The preview page in an open folder rests on a soft shadow with no ink outline and lifts with a wider soft shadow, since paper casts soft shadows. (5) Folder tab labels in Special Elite, typed like the name stamp (15.5px on the phone so "Half baked" fits). (6) By day, the wood and mat darken slightly toward the screen edges, like a photo of a desk; off at night. Guardrails Do 2, 4, 5, 6, 8 and Don't 1, 2, 4 updated |
| Changed | Desk wood and Projects colour | 30 Nov (Ananya, during the rendered-desk test). The wood is one warm mid-brown hardwood with fine straight grain and no knots, after her reference desk; at night it is the same wood in less light, not a different table (was pine by day, walnut at night). The Projects folder was briefly a bright mustard #E8B547; Ananya found it too stark, so all four folders were re-chosen by colour theory as one set (similar lightness, gentle saturation): Projects soft mustard #D3B273, Resume powder blue #A7BFD8, Contact burnt orange #CF8A5C, Half baked dusty rose #C99AA6. Soft mustard and burnt orange echo the wood, powder blue is its complement, dusty rose the mat green's; green stays off the folders. Order from the front, set by Ananya the same day: Projects powder blue, Resume burnt orange, Contact soft mustard, Half baked dusty rose. In the renders each folder is colour-matched so the closed stack and the open folder show the same colour |
| Changed | Review fixes on the rendered desk | 30 Nov (Ananya, after a frontend design review). Mat calmer and a touch deeper (#28674E) with softer grid lines; front folder deepened to cornflower #93AFD3 and the orange behind softened to #D89C76 so the hero leads; sunlight now falls through real leaf shapes (scripts/make-leaves.mjs) instead of noise; paper buttons carry paper grain and the desk light. Typefaces stay at four: Khand, Supreme, the typewriter (stamp and tabs) and the handwriting |
| Changed | Headings inside the folders | 8 Dec (Ananya). Khand looked casual and average next to her own slides. Four options were tried on the real case study page (Khand, Instrument Serif with Instrument Sans, Fraunces with Supreme, Supreme Bold only); Fraunces Medium, soft, chosen for page headings, titles and quotes in the folders and reading view. Instrument was not used so every case study doesn't wear the ims brand. Khand stays for pills and labels on the desk |
| Changed | Case study accent colour | 8 Dec (Ananya). Ink-only text looked apart from the slide pictures, like a collage. Each case study now carries its deck's own accent (ims cobalt #1D3BC9; Mool Pachaan geru red, deepened to #A8361C for readable contrast) for the case study label, quotes, the turning point and a few highlighted lines (==words== in case-study.md). Headings and body stay ink. The colour lives in each case-study.md, not in the site tokens |
| Changed | Three folders, Contact folded into Resume | 1 Dec (Ananya: "Yes, three folders"). The stack is Projects, Resume, Half baked, front to back. Contact is dropped as a folder: its note, email (click to copy), LinkedIn and Instagram sit in the Resume folder's left panel under "Download PDF" (on the phone, after the resume page). Tabs are recut to thirds. With fewer folders each lower folder stands higher (64 scene px above the one in front, was 24; on the phone 14, was 6), so a real band of each folder shows, not just its tab and edge (Ananya, same day). The renders were re-made to match. Same day (Ananya: the orange tab in the middle looked odd): on the desktop all three tabs line up at the right end of their folders, away from the name stamp and the lanyard, and the small sheet labels move to the left end so the tabs never cover them. The phone keeps its staggered tabs along the screen edge: there the folders step out only a few px, so tabs in one place would hide each other |
| Changed | Half baked renamed Explorations | 9 Dec (Ananya: these aren't things she'll pursue, they're ideas outside her main field, made for fun). The folder is Explorations, its pages are labelled "Exploration 01", and a line under its heading reads "Ideas outside my main field, made for fun." The pages no longer end with a "Why it's half baked" section; each ends on what was made. Internal names (the folder colour token, content/half-baked) stay as they are |
| Dropped | Red thread on the notice board | 9 Dec (Ananya: "we're dropping that element now"). The black pins stay; no thread runs between them. Don't bring it back |
| Changed | Night render and a real sunbeam | 30 Nov (Ananya). Night: the same desk rendered with the lamp on and no sun (warm-white bulb above the top right, aimed at the folder stack, faint cool room light); the lamp switch cross-fades the two renders, the night set loading quietly after the page settles. Day (third pass the same day; Ananya: no golden hour, no overhead leaves, the sun comes sideways through a window beside the desk): bright, neutral daylight, the renders shifted from warm toward clean daylight. A window on the right casts two slanted panes of sun across the desk with the frame's bars as soft straight shadows, and leaves from a plant outside stretched along the light; outside the panes the room's softer daylight; frame and leaf shadows no darker than that shade; gentle over the folder stack. Then, after her second Oryzo reference, real contrast: the shade a clear step darker (about 26%), bigger panes so the folders sit in the sun, and a gentle warm-white lift where the sun lands (soft-light, never orange). Then a richer day grade (Ananya: high contrast by day too, so it doesn't look faded next to the rich night): deeper darks, more contrast and colour, still bright; one shared grade (scripts/render-grade.mjs) so the folder colour match uses exactly what the site shows. Plus a gentle soft focus toward the screen edges, like a camera lens, that blurs only the wood, mat and decorative pieces; everything you can use (folders, ID card, iPod, lamp, buttons) stays sharp, so sharpness says what works (desktop, day and night; off with reduced transparency). Live parts on the desk (the ID card face) dim at night to match |
| Changed | Day lit inside the 3D scene | 30 Nov (Ananya: day and night looked like two scenes, and day looked flat next to the 3D night). The window is now real geometry in Blender (scripts/render_window.py): a low sun (32°) comes in from the right through a window in a wall beside the desk, two panes split by a mullion with a transom, and a sparse plant outside. Every object catches that light and casts its own long soft shadow; each object is rendered twice by day (lit through the window, and its shadow on the desk), combined by render-finish.mjs. The room light is lower so shade has depth. The painted-on light layers are gone, and day and night share one colour grade, so the only difference between them is the light |
| Changed | Notice board rendered | 30 Nov (Ananya). The board scene is built and lit in Blender like the desk (scripts/render-board-test.py), front view, orthographic so it lines up exactly with the live cards, pins and thread. Warm plaster wall; the frame in the desk's hardwood, a little darker, with a raised lip; her board cloth; the desk's far edge. One lamp model shared in spirit with the desk lamp (black, stepped round base, two-part arm, dome shade turned to the board), fitted to the old lamp's outline so its click area still fits. By day the low sun through the window on the right rakes across the wall and board; at night the bulb inside the shade lights the board with a warm cone and real shadows. The cards stay live (sharp photos and words): they cast rendered shadows on the board and a rendered light layer lies over them. Layers stay separate so the mouse depth still works |
| Changed | Camera pulled back | 3 Dec (Ananya: give the desk more room). The desk view now shows 15% more desk all round (the 1280 × 800 frame centred in a 1472 × 920 view), so nothing on it is cut off. The ID card moved up and left (to -30, 0) so its lanyard no longer lies across the Half baked folder. The open folder, the ID card big view and their buttons keep their size |
| Added | Specs on the desk | 3 Dec (Ananya). Her specs lie folded, lenses up, half on the mat's right edge (1040, 610, turned -8°), in the empty corner under the highlighters. Black acetate frames with clear lenses and small metal pins at the hinges, modelled in Blender and lit with the desk by day and night. Decorative (soft shadow, nothing to click), desktop only. Generic frames for now: a photo of her own pair would let them match. The sketchbook waits |
| Changed | Settings in every view again | 3 Dec (Ananya: the open folder had lost its music and light buttons). Restored top left in the open folder on desktop and phone, as Global rules ask. On the phone the folder's name moves into the index button to make room. The board's music button was there but faint on the plaster wall, so it now has a clearer edge and shadow |
| Changed | Open folder, ID card view and phone desk rendered | 3 Dec (Ananya: finish the 3D look everywhere). The open folder lies in the same light as the desk: the window's panes and bars by day, the lamp's warm pool at night, rendered in Blender and laid over the folder and its pages, softened so the pages stay easy to read. The ID card big view's strap, clip and metal case are renders, by day and at night; the card itself stays live. The phone desk has its own renders: wood, mat and lamp, and the folder stack lit where it lies on the phone, day and night |
| Dropped | Soft focus and background blur | 3 Dec (Ananya: the edge soft focus didn't look good, especially by day; then "all the blur gone for now, let's keep it realistic"). Reverses the 30 Nov soft focus toward the desk's screen edges, and the 8px blur behind every view over a scene (reading view, ID card big view, cluster zoom, polaroid zoom). The scene behind stays sharp, only dimmed by the 35% #2A2622 scrim. Soft shadows under pins and paper stay: they are shadows, not blur. Guardrails Do 9, Don't 8 and 10 updated. Don't bring either blur back |
| Changed | Wooden desk lamp | 3 Dec (Ananya). "Sleek Modern Wooden Desk Lamp" (CGTrader, royalty free). The model comes only 23 cm tall, which looked too small beside everything else, so it is drawn at a real lamp's size: 1.45 times, a 14.5 cm base and about 33 cm tall. The base sits in the top right corner, partly off the view (it doesn't all need to show), and the shade leans out over the mat right of the folders (shade at 1060, 265). The night light comes from the bulb inside the shade. The click area is one rounded strip over the base, arm and shade. On the phone the shade hangs straight down toward the folders. Replaces the black photo lamp |
| Changed | ID card made real | 3 Dec (Ananya). Navy woven strap with light stitching, twisted where it lies and overlapping itself; a clear plastic sleeve with a slot; a metal crimp, swivel and lobster clasp; a faint shadow of the card inside the sleeve. The big view uses the same strap, clip and sleeve |
| Changed | Specs are her Vogue VO 5556 | 3 Dec (Ananya). Black acetate frames, clear lenses with no haze, the arm print "VO 5556 W44 53□18 140". True size, 13.5 cm across. Second pass the same day (Ananya: "cartoonish, too big and chonky"): the front lies low on the folded arms, about 8 mm up, and the rims are slimmer (5 mm brow, 3 mm round the rest), so the shadow no longer doubles every edge |
| Changed | MP3 player and earphones | 3 Dec (Ananya). "MP3 Player" by Guy in a Poncho (CC BY), in its original orange (Ananya chose it over a toned-down one). The live screen sits over its LCD. True size since a second pass the same day (Ananya: out of proportion, the earphone heads far too big): the player is 4.9 × 7.4 cm and the earphones lie just as the model has them, mirrored so the buds come up by the ID card, the long loops running off the left and bottom edges (Ananya: fine for the wire to go off screen). Nothing drawn at 1.25× here. Credit line "MP3 player model by Guy in a Poncho, CC BY": shown at the end of the Resume for a moment on 15 Dec, then removed by Ananya the same day; the licence still asks for a credit somewhere, place open. The muffled music on the earphones comes later |
| Added | Leaf and branch shadows | 3 Dec (Ananya). By day the window plant's leaves and a branch cast soft sideways shadows on the empty wood right of the mat, between the lamp and the specs. Day only |
| Dropped | Highlighters | 3 Dec (Ananya). Off the desk for now; their spot stays free for her sketchbook (art showcase, model or photos still to come) |
| Changed | Minimal black lamp | 3 Dec (Ananya: "lets try this", then chose it). "Modern minimal desk lamp" (CGTrader, free, no credit needed) replaces the wooden lamp: a bent black wire frame and a cone shade on a ball joint, used at its real size (12 × 17 cm frame, 35 cm tall). The frame stands top right (1170, 170) and the shade is tipped 25° further down than modelled, so at night the light also spreads behind and round the lamp. On the phone the shade faces down the desk toward the folders. The wooden lamp stays in the render script as a fallback. The board lamp should match it (still to do) |
| Changed | Night not so dark behind the lamp | 3 Dec (Ananya: the area behind the lamp was "absurdly dark", "a few tones lighter should work"). A faint warm fill over the whole desk at night, about twice as strong as the old cool one, plus the lower shade, so the desk fades gently out of the lamp's pool instead of dropping to black |
| Changed | Earphones as the model has them, real-size buds | 3 Dec (Ananya: the earphone heads were "almost half the size of music device itself", "bring the original model here. the entire of it"). The whole original earphones, no longer mirrored, the cable running off the left edge. The buds are shrunk to a real 2.3 cm (75% of the model's, Ananya's choice); the rest stays at true size. Their exact place waits for her layout from the layout editor |
| Changed | Lanyard as a thin flat ribbon | 3 Dec (Ananya: "weird and unrealistic", with a photo of a lanyard lying on a table; fine if it goes over the edges). Thin, paper-flat navy ribbon about 7 mm wide at the drawn size, matte, stitching only just showing. From the clip one side runs straight off the top edge and the other runs right in one long relaxed S, then sweeps up off the top edge: one loose loop that turns off screen. One soft half-twist shows the lighter back. The big view's strap is flattened to match |
| Added | Layout editor | 3 Dec (Ananya: "an editable interface for me where i can adjust, rotate the elements of the screen. make the sizes small or large"). A working tool, not part of the site: open the desk with ?edit=1. Each object gets a box: drag to move, the round handle turns it, the corner square resizes it; arrow keys nudge; numbers in cm, degrees and percent; undo, reset, day and night, big screen and phone kept apart. "Save for Claude" writes the moves to docs/layout-edits.json (only while running on her computer). Shadows in the pictures only fall right after a re-render, so the moves are applied to the layout and re-rendered afterwards |
| Changed | Desk arranged with the layout editor | 3 Dec (Ananya placed everything herself and saved it). Big screen: the player and earphones lower left, turned 23° counter-clockwise, the earphones at 71% (buds about 1.6 cm, smaller than real, her choice); the lamp 22% bigger than real, turned 24° and moved up so most of it runs off the top right; the specs up beside the lamp at 91%; small nudges to the folders and ID card. Phone: the player at the bottom left, the ID card further left, the lamp turned 41°, about me moved right; no earphones or muffled music on the phone (Ananya). Positions in docs/layout-data.md; all re-rendered so the shadows and the night light follow |
| Changed | One room for the look up | 3 Dec (change list item 4, option A; Ananya: do the film, the board and the lamp too). One Blender room (scripts/render-room.py): the desk and everything on it, the wall right behind the desk's far edge with the notice board, the window on the right, the black lamp. The look up and the look down are short films of the camera tilting through it, day and night, big screen and phone, starting and ending exactly on the desk and board stills. The board view is now rendered from the same room, so the board lamp is the desk's own black lamp seen from the front, and the desk's far edge with what lies on it shows along the bottom. Until a film has loaded, and with reduced motion, the scenes turn or fade as before |
| Changed | Open folder in its own rendered paper | 3 Dec (change list item 7). The open folder's panels are no longer drawn: each folder's paper is rendered where the spread lies open, in the same paper, fibre, light and grade as on the desk (scripts/render-objects-test.py "spread-folder-N"), and the flying folder uses the same renders. The rendered light is laid over the papers only. At night the folder paper is softened like the pages, so it stays as light as on the desk. On the phone the full-screen folder grows in one phone screen of the same rendered paper, evenly lit ("page-folder-N"), the same by day and night as before |
| Changed | Printed details in the room | 3 Dec. The ID card's face, the tab labels, the papers peeking out of the folders and the name stamp are taken from the live desk (scripts/room-decals.mjs) and laid in the room at their own heights, so the look-up film shows them. Everything on the desk sits on the 3 mm cutting mat in the room |
| Changed | Notice board about 120 cm wide | 3 Dec (change list item 18, Ananya chose 120 cm). Grown to the left, right edge unchanged (board x -343, 1573 × 747 board px). The cloth photo keeps its proportions, carried on mirrored over the new part. In windows narrower than about 1.75 wide for 1 tall, its left end runs off the screen |
| Changed | Notice board back inside the screen | 4 Dec (change list item 23). The 120 cm board ran off the left of the screen. Now x 30 to 1180 (about 88 cm): wall shows to its left in every window, and the lamp covers its right edge with less than half of itself. The cards keep their places |
| Changed | Softer day shadows, turned off the folders | 4 Dec (change list item 20). The sun comes from the lower right, 36° up, 6° wide: every shadow cast from a distance is a soft blob, with less contrast, and the lamp's shadow runs along the top of the desk instead of across the folders |
| Changed | The lamp clears the way for an open folder | 4 Dec (change list item 22). With the ID card and the player, the lamp slides 90 right and 70 up into the top right corner while a folder is open, and back as it closes |
| Changed | Lamp 12 cm further right; it glows and its light spreads | 3 Dec (change list items 16, 17, 19; Ananya: move it in both views). The lamp moved 12 cm right on the desk, so in the board view it overlaps the board less. At night its bulb glows inside the shade, its pool is wider and softer (150°), and a soft spill with no shadows reaches the wall and the notice board |
| Changed | End anchor and clusters | 15 Nov (Ananya). The last cluster needs no closing line ("That's me so far" dropped): it simply has no next arrow, and "back to my desk" is the way on. Clusters are set in the board data: items sharing a cluster name are one group; an item without one is a group of its own (so each pinned item is a group until she arranges them) |
| Changed | Resume and Contact content | 8 Nov. The Resume page carries Ananya's resume, typed from her PDF, without the phone number. "Download PDF" waits for a copy of the PDF without the phone number (no phone number on a public site). Contact lists email (copies), LinkedIn (ananya-bhatt-dsgn) and Instagram (@ananyabhatt90); Behance is dropped. The Contact note is still TBD |
| Changed | ID card design | 1 Nov. Ananya designs the card herself and supplies visuals and content later; the build keeps a placeholder until then |
| Changed | Folder texture from Ananya's own paper photos | 16 Nov (Ananya). Three of her paper photos were tried on the Projects folder, day and night: A speckled card (kiwihug, Unsplash), B fine recycled paper (pixelbuddha), C linen weave (smithsonian). A chosen: it reads most like real manila board and holds up at night (B nearly vanished at night; C read as book cloth). The photo is turned into grain only (its colour and lighting removed, see-through ink and paper specks), one seamless 256px tile over every folder colour in both themes. Replaces the code-made fibre texture of 1 Nov. Baked by scripts/bake-paper.mjs |
| Added | Guardrail colour list | 1 Nov. Desk highlighters, cubicle wall and sticky note colours added to guardrails Do 3 |
| Dropped | Mat corner label ("Ananya Bhatt, self-healing designer") | 1 Nov. Left out by Ananya; the mat carries only grid, ruler and angle lines |
| Kept | First screen with no written guidance | 15 Dec (Ananya, after a design review with the taste skill). The review suggested a visible title, a one-time "open a folder" hint and a word on the About me arrow. Kept as is: the name stamp is the title (a hidden h1 serves screen readers), written instructions were dropped 29 Oct, and the arrow-only About me with its first-visit cue stands (16 Nov). The cost is that some visitors may miss the notice board, never the work. Don't raise these again; a 5-second test with real people would be the reason to revisit |
| Changed | ID card fourth front field | 15 Dec (Ananya). The blank TBD field on the front now reads OPEN TO: Digital product/interaction design roles, in the handwriting, so recruiters see her availability on the landing view. Moved up a little to fit three lines above the card edge. Screen readers hear it in the card's label |
| Changed | iPod track title and credits | 15 Dec (Ananya). The iPod screen shows the track's full Pixabay title, Chillhop Beat "Thousand Miles", by Music Unlimited. The MP3 player model credit was added to the Resume, then removed the same evening (Ananya: not in the footer). The sketchbook sticker credit is skipped for now (Ananya: not needed yet) |
| Changed | ID card foot | 15 Dec (Ananya). The Sign field and her signature are removed; Open to runs across the card's foot in two lines. Don't bring the signature back |
| Changed | Board photo crops | 15 Dec (Ananya). The fried egg doodle, the mango seed (file make-felt-pebble) and her doodled face are cut around their subject (board.md focus) |
| Changed | Films re-rendered for launch | 15 Dec. Whole lanyard loop, name stamp no longer boxed, new ID card face. Night board stills and night films use the same night light as the desk picture (lamp spread 150, bounce 60, fill 0.10), so the switch doesn't jump; a colour match (scripts/film-match.mjs) eases each film's ends onto the site's pictures. The tighter 4 Dec night pool would need the desk pictures re-rendered too: left for after launch |
| Changed | Desk at rest is the film's frame | 16 Dec, Ananya. The resting desk was a collage of separately lit renders and shifted when the film landed. Now the film's own desk frame lies over the desk (RestFrame, scripts/rest-pictures.mjs); the pieces under it show only while touched or moving. Rejected: tuning each piece to match, which can never be exact |
| Changed | Notice board filled from a folder, arranged by hand | 15 Dec (Ananya: "i need to upload pictures, make titles for each"; "i will need more than 4 polaroid"). The words and photos live in content/board/board.md and content/board/photos (any number of pieces), turned into the site by the content build like the case studies. Each group is one cluster: its pieces lift and zoom as one. Places live in the one layout file, lib/layout.json, board section; a new piece starts next to the rest of its group and Ananya arranges the board with the board editor (?edit=1, "Look up at the board", drag, tilt within 5°, bring to front, Save). The rendered shadows under the cards follow after the board is rendered again (scripts/render-board-test.py now reads the same two files). Sticky notes carry no pin, everything else one |
| Dropped | Chalk stage titles on the notice board | 15 Dec (Ananya: "remove the chalk title... it will mostly be a cluster of photos. Maybe, just maybe, a note in between"). Never firmly agreed. The board is clusters of photos with the odd note; groups still lift and zoom as one, but nothing names them |
| Changed | Notice board: piles of photos that spread out | 15 Dec (Ananya: "make a cluster of photos like overlapping each other... when you click on a specific cluster, all of them would pan out and spread like a grid on the screen"; "I do not want captions on every photo"). Eight piles in story order: baby, convent school, DPS RK Puram, GBPIET, DTU and IIT Delhi, hills and outdoors, things I make (doodles, baking, making), dogs and naps. Only the top photo is pinned; a few photos carry a caption; no notes (the one note was removed the same day: "just keep photos"). Three clips (painting the workshop wall, skateboarding, the painted jeans) are polaroids with a play mark that play silently in the spread view. Cluster order is now the story order in board.md, not the pin order |
| Changed | Notice board spread view: heavy blur behind, photos cut around their subject, phase captions | 15 Dec (Ananya: the board behind an open pile clashed; it should "take the entire screen, and the things in the background get blurred like a lot"). Brings blur back for this one view (background blur was dropped 3 Dec): the board goes far out of focus (26 scene px) under the 35% scrim while a pile is open, and comes back as the photos fly home; on the phone the board's corner buttons step aside too. Every photo is cut to the polaroid's square around what matters in it ("photo.jpg @ x y [zoom]" in board.md, otherwise sharp's attention crop). The top photo of each pile names its phase: convent school days, DPS RK Puram days, engineering college days, M.Des at DTU. Long captions go to two smaller lines |

## Visual design system

Decisions made so far for the visual layer, written as a spec. Values marked *proposed* are options Ananya will assign; everything else is decided.

### 1. Environment: desk surface and cutting mat (decided 27 Oct)

- **View:** top-down (bird's-eye, orthographic) desk scene. No perspective, no vanishing point.
- **Ground plane:** procedural wood desktop (decided 29 Oct, replacing the earlier plain white desk). The grain is generated in code (an SVG fractal-noise filter stretched horizontally into grain, plus a fine fibre layer), not a photograph, so it has no licensing or resolution limits. Light theme: light oak (tones #C9A679 to #E2C9A0, streaks #B08A5A). Dark theme: the same grain in walnut night tones (#2B211A to #3B2E24, streaks #241B15), so the lamp-on state reads as the same desk at night. For performance the texture is baked at build time into one image per theme rather than computed live. To refine in the build: longer grain, occasional knots, very subtle plank seams so it reads less synthetic. Considered and not chosen: oat with paper grain, warm grey with linen weave, putty with terrazzo speckle.
- **Secondary surface:** a green self-healing cutting mat lying on the desk, beneath the folder stack. Wood, felt, leather and photographic textures were considered and rejected.
- **Construction:** the mat is drawn procedurally in CSS/SVG, not a raster image. This keeps it sharp at every resolution, light to load, and re-colourable per theme.
- **Mat anatomy:** solid fill; orthogonal modular grid (fine lines every unit, stronger lines every 5 units); inset keyline border; ruler scale with tick marks and numerals on all four edges. No corner label (decided 1 Nov).
- **Proportion:** 60 × 45 cm landscape (4:3, a standard A2 mat; changed from 55:40 on 1 Nov). Straight grid only; no warped or distorted grid. Includes protractor angle lines (10°, 20°, 30°, 45°, 60°, 80°) radiating from the grid's bottom-left corner, drawn thinner and fainter than the grid lines, with small degree labels (added 29 Oct).
- **Role:** environment layer, never interactive. Grid lines stay low contrast so folder edges remain the strongest lines in the scene.
- **Dark theme:** same composition with a token swap: the wood switches to walnut night tones (same grain), the mat becomes deep green, grid opacity drops.
- **Open:** mat scale relative to the viewport (about 60% vs 78% of scene width), tuned during the build.

### 2. Colour (proposed 27 Oct; final role assignment by Ananya)

Light theme base is taken from the Taliahhh reference; dark theme base is a warmed version of the Jackie Zhang reference's near-black.

| Token | Light theme | Dark theme | Role |
| --- | --- | --- | --- |
| text | #2A2622 | #F2E2CF | Primary text (ink); the dark value is for text on the dark desk |
| text-muted | #6B635A | #B8A894 | Captions, labels, metadata |
| line | #E4DED4 | #3A342E | Dividers, borders |
| accent | #C8442F | #E0684F | Single accent (terracotta): red thread, email chip, active index tick (a small mark beside the highlighted title). Nothing else. No focus rings (removed 1 Nov). Board pins are black |
| paper | #F7F0E4 | #E8DCCB | Pages, ID card, folder interiors, index and notes. Text on paper is always #2A2622 |
| paper-bright | #FBF8F2 | #E8DCCB | Polaroid frames only |
| mat | #1F7A52 | #123D2A | Cutting mat fill |
| mat-grid | #B9D9C7 | #3E6652 | Mat grid and ruler marks |

Optional tokens: pen #2F55B4 / #8FA8E8 (handwritten notes only, if a second hue is wanted); highlighter #F4DC6A; sticky note #F7E9A0 / #D9CB86. Folder colour options avoid green: manila #E7C78E, dusty blue #A9B9CF, blush clay #E3A792, mustard #D9B04C, lilac grey #B9A8C9, sand #D8CBB4 (dark-theme values in the palette sheet).

Rules:

- **Proportion:** roughly 60% desk and mat, 30% paper and folders, 10% accent. Areas outside the desk scene (reading and zoom views) show the desk, sharp and dimmed, never a flat cream fill.
- **One accent hue.** Terracotta is never used for body text.
- **No accent directly on the mat.** Terracotta and mat green have near-equal luminance (about 1.1:1), which causes chromatic vibration. Accent elements sit on paper, folders or the desk.
- **Paper keeps its light values in the dark theme**, as physical paper does under lamplight. Text and accent on paper always use the light-theme values (#2A2622, #C8442F); the lighter dark-theme accent is only for the dark base.
- **Contrast:** body text meets WCAG AA (4.5:1); icons and large text at least 3:1. Checks are in the [palette sheet](https://claude.ai/artifact/PDgU5c32fcafPhduAdTCjN).

### 3. Typography (decided 28 Oct; mono font skipped 30 Oct)

| Role | Typeface | Use |
| --- | --- | --- |
| Display / headings | Khand SemiBold (Indian Type Foundry) | Name on intro card, section labels, link cues (folder tabs moved to Special Elite, 29 Nov). Condensed; supports Devanagari for any Hindi text |
| Body | Supreme Regular, Italic, Bold (Indian Type Foundry) | Page text inside folders, reading view, contact details, captions. Lining numerals suit case study metrics |
| Handwritten | La Belle Aurore (Google Fonts, free, SIL Open Font License), chosen 16 Nov from Ananya's shortlist (Kristi, Homemade Apple, Seaweed Script, La Belle Aurore, Cedarville Cursive) to save time, in place of a custom Calligraphr font; Kalam was the stand-in until then | Short annotations only: notice board sticky notes, polaroid captions, board name tag. Never paragraphs |
| Mono (skipped 30 Oct; small typed labels use Supreme Regular, sentence case, no tracking) | Not chosen | Labels, if added |
| Stamp (added 15 Nov) | Special Elite (Google Fonts, free, Apache License 2.0) | The folder tab labels (since 29 Nov) and the name stamp on the Projects folder: Ananya Bhatt / Interaction & Digital Product Designer / Dehradun, in a double-ruled three-row table like an old rubber address stamp, labels in Supreme Bold capitals, ink #2A2622 in both themes (the tab labels' ink), slightly worn. Nowhere else |

- **Maximum four typefaces** across the site, two weights per family where possible. Khand loads SemiBold (headings, tabs) and Bold (the About me and Go back to my desk pill labels).
- **Body setting:** Supreme Regular 18px with 1.6 line height in the reading view; measure 60 to 75 characters. Type scale (decided 30 Oct), four sizes only: case study title Khand SemiBold 64px / 0.95, -0.01em; section heading Khand SemiBold 32px / 1.05; body Supreme Regular 18px / 1.6; small Supreme Regular 13px / 1.4. Mobile: 40 / 24 / 17 / 13. Object labels keep their own specified sizes (tabs 18px, pill labels 24px, ID card).
- **Small caps labels:** none (decided 30 Oct). Labels are sentence case with 0 tracking, never uppercase or small caps. Tabs: Special Elite 18px (Khand SemiBold until 29 Nov). Small labels: Supreme Regular 12px; ID card field labels Supreme Regular 9px.
- **Continuity:** the preview page and the full-screen reading view use the same typefaces, so the expand-to-full-screen transition has no type swap mid-animation.
- **Handwritten font build (parked 16 Nov; La Belle Aurore is used instead):** Calligraphr free plan (75 glyphs, 2 alternates per glyph): A to Z, a to z, 0 to 9 and basic punctuation, written in black felt-tip. Arrows are drawn as SVG, not glyphs. Must stay legible at 16 to 20px.
- **Licensing:** Khand is open source (Google Fonts) and can be self-hosted. Supreme is under the ITF Free Font License via Fontshare: free for commercial use, loaded through the Fontshare API; self-hosting the files needs ITF's written consent. The custom handwriting font has no restrictions.
- **Rejected:** Bebas Neue, Poppins and Satoshi (overused); Roundo + Pilcrow Rounded (too soft against the crisp mat); Rosaline (formal script); Amulya + Synonym (insufficient contrast); New Title + Amulya (editorial but stern). Runner-up: Pally + Neco (warmer, but long titles wrap to more lines and old-style numerals make metrics uneven).

### 4. Elevation and shadows: affordance system (decided 28 Oct)

**Principle:** shadow style signals interactivity. Anything the visitor can interact with casts a hard-edged offset shadow; anything that can't, doesn't. Visitors learn the rule in seconds and can scan the desk for what is clickable.

- **Light source:** a single key light at the top right, where the lamp sits. Every shadow falls toward the bottom left (negative x, positive y offset) in both themes.
- **Interactive objects:** hard offset drop shadow, 0 blur, #2A2622. Transition between states: 180ms cubic-bezier(.2,.8,.2,1).
  - Rest: -4px 4px 0 #2A2622
  - Hover / keyboard focus: -7px 7px 0 #2A2622, and the object moves 3px up and right (the object appears to lift toward the visitor)
  - Active / pressed: 0 0 0 (no offset) (the object presses flat onto the desk)
- **Treatment by how the object is built:**
  - Vector, code-built objects (folders and tabs, "About me" control, "Close folder" label, email chip): 1.5px #2A2622 outline stroke plus the hard offset shadow.
  - Photographic objects (lamp, music player): a background-removed photo cut-out with a die-cut sticker edge (an off-white contour stroke following the object's silhouette, like a vinyl sticker) plus the hard offset shadow.
- **Non-interactive objects** (pages underneath): soft ambient shadow with a 0.5px contact line, so stacked paper reads as separate sheets.

  **Edge treatment (decided 30 Oct):** interactive photo objects (desk lamp, board lamp `lamp2`, iPod) take a 1.5px #F7F0E4 die-cut sticker edge (3px until 29 Nov); interactive vector objects take a 1.5px #2A2622 outline; decorative objects (earphones, highlighters) take no edge and a soft shadow of -2px 3px 6px rgba(42,38,34,.25). Every view over a scene (reading view, ID card spread, polaroid zoom, cluster zoom) shows the scene sharp under a #2A2622 scrim at 35%, no blur (3 Dec).
- **Environment** (desk, mat): flat, no shadow.
- **Interactive inventory:** folders and tabs, lamp (base on desk, arm on notice board), music player, membership ID card, "About me" and "Go back to my desk" controls, "Close folder", preview page, polaroids, notice board clusters.
- **The membership ID card:** the whole card is interactive (hover peek, click opens the spread), so it takes the hard offset shadow and outline; the email is copyable inside the spread.
- **Inside folders and full-screen reading,** the system applies only to real actions (Close folder, preview page, polaroids). The reading view itself carries no hard shadows.

**Hover elevation (added 29 Oct):** interactive photo objects (the desk lamp, the board-scene lamp and the iPod) lift 3px up and right on hover or keyboard focus while their hard offset shadow grows from -4px 4px to -7px 7px (180ms cubic-bezier(.2,.8,.2,1)); on press they settle flat (offset 0). This matches the About me control, so every interactive object signals the same way. On touch screens only the pressed state applies.

Constraints:

- **Strict one-to-one mapping.** A clickable object without the shadow, or a decorative object with it, breaks the signal. Audit every new object against this rule.
- **Not the only affordance.** Cursor change, hover state and handwritten hints still apply; shadow alone must not carry interactivity (accessibility).
- **Dark theme check:** a near-black offset has low contrast on the charcoal desk. It reads on the mat and on light objects; test objects at the desk edge (lamp, music player), where the sticker edge carries the silhouette.
- **Navigation buttons:** "About me" and "Go back to my desk" are contained circular buttons that expand into labelled pills (item 12), so they follow this section's outline and hard offset rule like every other interactive object.

  **Density:** about 10 interactive objects on the desk. Keep rest offsets small so the scene doesn't tip into neo-brutalism.

Options considered: soft realistic shadows only (calm but no affordance signal), hard offset on everything (reads neo-brutalist and clashes with photographic objects), soft with paper edge only (now used for the non-interactive layer).

### 5. Theme and lighting: the lamp as theme switch (decided 28 Oct)

**Model: hybrid.** The lamp is a diegetic control (an object inside the scene that works as the theme toggle). Switching it performs a global theme swap, plus two lighting accents that suggest real lamplight. The lighting does not physically simulate the lamp, so legibility is the same everywhere on screen.

- **State mapping:** lamp off = light theme (daytime: the room is evenly lit by daylight). Lamp on = dark theme (night: the room is dark and the lamp is in use). There is no separate switch graphic with on/off positions; the lamp itself is the control.
- **Default and persistence:** the first visit follows the visitor's operating-system setting (`prefers-color-scheme`). Once the visitor toggles, the choice is remembered in their browser and carries across every scene and view.
- **Theme change = global token swap.** Every colour token (desk, mat, folders, text, UI) switches together with a cross-fade of about 0.9s. Luminance stays uniform across the viewport: no vignette, no radial falloff. WCAG AA contrast therefore holds everywhere, including objects at the scene edges (music player, lamp base, About me). Paper surfaces keep their light values (see §2).
- **Lighting accent 1, transition burst:** on switching on, a warm radial light (core about #FFE2A0 at 85% opacity) expands from the lamp shade to fill the scene in about 0.9s (ease-out) while the tokens cross-fade. On switching off, the light contracts back into the shade in about 0.7s (ease-in). The bulb element gets a small bloom (soft glow) the instant it switches on.
- **Lighting accent 2, ambient glow:** dark theme only. A static, low-opacity warm radial gradient (about rgba(255,206,130) at 16%) sits just in front of the lamp shade. Purely decorative: it never lowers the contrast of text or controls and does not intercept clicks.
- **Scope:** the swap behaves identically on the desk, in folder views, in full-screen reading and on the notice board. The ambient glow appears only where the lamp is visible (desk and notice board). Where the lamp isn't visible, the bulb icon in the settings (top left) is the control and the transition burst starts from it.
- **Shadows across themes:** the light direction stays fixed (top right, shadows fall bottom-left) in both themes. In the dark theme soft-shadow opacity rises by about half; hard offset shadows deepen from #2A2622 to a warm near-black #0B0806 (changed 15 Nov after the design audit: #2A2622 on the walnut desk was 1.05:1, so the clickable signal vanished at night; #0B0806 gives 1.27:1 on the walnut and 1.64:1 on the night mat, the most a dark shadow can get on a dark desk).
- **Reduced motion:** no burst and no flicker; a plain 150ms cross-fade.
- **Accessibility:** the lamp is a real button with an accessible name ("Turn lamp on" / "Turn lamp off"), a pressed state, keyboard operation and at least a 44px hit area. State is also shown by the bulb bloom and by the settings bulb icon (filled vs outline), not by colour alone.
- **Prototype:** [Lamp light modes](https://claude.ai/artifact/DZpSe4arS7ZCWJKAVxuGba), approach C.

Options considered:

- **A. Realistic diegetic lighting:** the dark theme darkens the whole room and the lamp throws a radial light pool with falloff. Rejected 28 Oct: edge objects drop below readable contrast, it can't extend to folder or reading views, and photographic cut-outs would need relighting to match the pool. **Taken up 30 Nov (Ananya, rendered desk):** every object is now rendered under the same lamp, so nothing needs relighting; the lamp is aimed at the folder stack with a little room light, so the tab labels read (Projects 3.9:1, the rest 5.3:1 and up); folder and reading views open over it unchanged.
- **B. Pure metaphor:** a flat token swap with no lighting cues. Rejected as too flat for the concept.

First-visit cue (decided 28 Oct): the lamp is excluded from the first-visit attention cue, because any lamp animation would read as a theme change. The cue uses only the music player screen and the Projects folder lift.

### 6. Folders: colour system and content reveal (decided 29 Oct)

**Colour assignment.** Each folder has one fill colour, used for its body, its tab and its open (spread) view, so visitors always know which folder they are in. Colours alternate warm and cool down the stack so adjacent tabs never merge.

| Stack position | Folder | Light theme | Dark theme | Tab text contrast (light / dark) |
| --- | --- | --- | --- | --- |
| 1 (top) | Projects | #E7C78E manila | #B59A63 | 9.3:1 / 5.6:1 |
| 2 | Resume | #A9B9CF dusty blue | #8998AE | 7.5:1 / 5.1:1 |
| 3 | Contact | #E3A792 blush clay | #BF8976 | 7.3:1 / 5.0:1 |
| 4 | Half baked | #B9A8C9 lilac grey | #9F8FAE | 6.8:1 / 5.0:1 |
| 5 | Spare (was Side ventures, dropped 16 Nov) | #D9B04C mustard | #B4913E | 7.3:1 / 5.0:1 |
| Reserve | Next folder added | #D8CBB4 sand | #A99D88 | 9.4:1 / 5.6:1 |

- **Tab text** is always #2A2622 (Special Elite 18px since 29 Nov, sentence case, 0 tracking) in both themes, since tabs are paper objects.
- **Dark values** were lightened from the first proposal after a render showed four of them below 4.5:1 with tab text.
- **Scaling rule for new folders:** use the reserve colour first, then new tints in the same lightness and saturation band. Never green (owned by the mat), never terracotta (the accent), never next to a similar hue, and tab text must stay at 4.5:1 or above.
- **Interactive treatment:** folders and tabs take the ink outline and hard offset shadow (§4).

**Content reveal on hover (behaviour reference: the 21st.dev folder card, reskinned in manila).** A folder is three layers: back panel (with the tab), content sheets, front cover.

1. **Rest:** front cover closed over the contents. Exception: Projects, on top of the stack, rests slightly open with the top edges of 2 or 3 case study sheets showing above the cover (about 10 to 15% of each sheet's height). Sheets sit between back panel and front cover, never on top of the cover.
2. **Hover or keyboard focus (after a 100 to 150ms intent delay):** the front cover tilts forward on its bottom edge (a perspective rotation of roughly 10 to 15 degrees) and drops slightly. The content sheets rise out of the folder in a staggered sequence (about 40ms apart), slightly fanned (±1 to 2 degrees). For lower folders, the folder first slides up out of the stack (existing peek behaviour), then reveals.
3. **Sheet design:** each sheet shows a content preview strip (cover image or thumbnail) and a small metadata label in the top corner, for example "2026 case study" (Supreme Regular 12px, sentence case), in place of the reference's "PDF · 1.2 MB".
4. **Mouse leave or focus loss:** sheets sink back and the cover closes, in reverse order.
5. **Count:** at most 3 sheets render, whatever the number of items inside.
6. **Click:** opens the folder (storyboard 04.1).

- **Content per folder (proposed):** Projects: case study sheets with cover images. Resume: the resume page. Contact: a note card. Half baked: rough sketch sheets (class assignments and half-done things).
- **Shadows:** the folder carries the hard offset shadow as one interactive object; sheets inside take the soft paper shadow (§4).
- **Reduced motion:** no cover tilt; sheets appear in place with a short fade.
- **Visual skin:** manila paper texture or a scan of a real folder. The reference's glassmorphism styling is not used. Changed 16 Nov: grain baked from Ananya's speckled card photo (see the decision log), replacing the 1 Nov code-generated paper fibre texture (see-through fibres, specks and faint mottling) laid over each folder's token colour, so every folder reads as the same card stock in both themes.

### 7. Signifiers and tooltips (decided 29 Oct)

**Principle:** the desk carries no written instructions. Interactive objects communicate *that* they are interactive and *what* they do through layered, non-verbal signifiers; a tooltip is the fallback.

| Layer | Method | Implementation |
| --- | --- | --- |
| 1. Perceived affordance | The object looks operable | Hard offset shadow and outline (§4) |
| 2. Cursor | Pointer cursor on hover | Every interactive object and its full hit area |
| 3. Real-world mapping | Objects do what they do in life | Lamp = light/dark, music player = music, folders open |
| 4. Conventional symbols | Universally known glyphs on the object | Play/pause glyph on the music player screen; switch on the lamp base |
| 5. Feedforward | Hover previews the result before the click | Lamp: hover only lifts it (standard lift, §4); no bulb glow, light or theme change until it is clicked (decided 1 Nov). Music player: screen lights up and shows the play glyph, the music-note tile, title and composer (diegetic, on the device; the "my current fav" text was dropped 16 Nov). Folders: content reveal (§6). All: lift to hover offset (§4) |
| 6. Attention cue | One brief motion on first visit | Part of the loading settle: the iPod screen lights as it lands; Projects lands last and holds its peek for 0.4s, then "about me" opens into its pill for 1.4s and closes (added 16 Nov) |
| 7. Tooltip | Short text on demand | Copy below |

**Tooltip copy.** Verb-first, 1 to 3 words, state-aware. The tooltip text also serves as the control's accessible name.

| Object | State | Tooltip |
| --- | --- | --- |
| Lamp (desk base, notice board arm) | Light theme (lamp off) | Turn lamp on |
| Lamp | Dark theme (lamp on) | Turn lamp off |
| Settings bulb icon (folder, reading, zoom views) | Light / dark | Dark mode / Light mode |
| Music player | Paused / playing | Play music / Pause music |
| Settings speaker icon | Off / on | Music on / Music off |
| Email chip (ID card, Contact) | Any | Copy email (then the "Copied!" toast) |
| × close | Any | Close (Esc) |
| Polaroid | Any | View photo |
| Notice board cluster | Any | Zoom in |
| Membership ID card | Any | Open ID card |

No tooltip where a visible label already names the action: folder tabs, "About me ↑", "Go back to my desk ↓", "Close folder", "Download PDF", labelled arrows, and the preview page (which ends with "Read the case study").

**Tooltip behaviour**

- Appears after a 400ms hover; immediately on keyboard focus.
- Hides on mouse leave, blur or Esc. One tooltip at a time.
- Placed above the object; flips below or sideways near a viewport edge.
- Typeset in Supreme 13px; visual style decided 30 Oct (ink label, see below).
- Touch screens: no hover, so no tooltips. The first tap performs the action; feedforward and the first-visit cue carry discoverability.
- Reduced motion: tooltips fade only, no movement. Visual style (decided 30 Oct, may be refined in hi-fi): ink label. Fill #2A2622, text in the paper colour #F7F0E4, Supreme Regular 13px, 6px corner radius, 6 × 10px padding, no shadow (a tooltip is not interactive, so it never takes the hard offset shadow). Appears after a 400ms delay beside the object, 120ms fade. The "Copied!" toast uses the same label style, anchored beside the email (as in the Animation inventory), slides up 8px on entry, auto-dismisses after 2s, announced to screen readers through a polite live region.

### 8. Scale and proportions (decided 29 Oct)

**Principle:** the desk is drawn at true physical scale, as if the visitor sits close to it. The manila folder is the scale anchor; every other object takes its real-world size relative to it.

- **Scale factor:** about 19.4px per cm on a 1280px-wide viewport, which shows roughly 66 × 41 cm of desk. Responsive rule: px per cm = viewport width ÷ 66 cm, so proportions hold on every screen size (mobile to be designed separately).
- **Framing:** the cutting mat is larger than the viewport and is cropped by it; wood shows only along the top and right edges, where the lamp sits.

| Object | Real size | On a 1280px viewport |
| --- | --- | --- |
| Manila folder (letter size) | 30.5 × 23.5 cm | \~592 × 456px |
| Folder tab (1/3-cut since 1 Dec; 1/4 from 16 Nov, 1/5 before) | 10.2 × 1.45 cm | \~197 × 28px |
| Cutting mat (A2) | 60 × 45 cm | \~1164 × 873px, cropped |
| Lamp base | \~15 cm diameter | \~290px visible base inside a 488px-wide cut-out image (the layout value is the image box) |
| Paper clip | \~3.3 cm long | \~64px |
| Peeking sheets (letter, landscape) | 27.9 × 21.6 cm | \~541 × 419px; peek 0.4 to 0.75 cm above the cover so lower tabs stay visible |
| Membership ID card | 5.4 × 8.56 cm (ID-1, portrait) in a badge case | drawn at 1.25×: card \~131 × 208px, case 143 × 220px |
| iPod nano | 9 × 3.8 cm | drawn at 1.25×: 100px wide including the 3px sticker edge (layout value wins) |

- **Legibility scale:** small objects that carry text (ID card, iPod screen) are drawn at 1.25× real size. This illustration convention keeps their text legible and is barely noticeable. All other objects stay at true scale.
- **Text minimums still apply:** at 1.25× the ID card's secondary fields render around 9 to 10px. Hi-fi must keep the email at 12px or larger and limit the card to the fields that read at that size.
- **Tab capacity:** real 1/5-cut tabs give exactly five positions across the folder width. A sixth folder would hide its tab behind Projects, so more than five folders needs a second stack or a drawer. Decided 30 Oct: the first release ships exactly five folders; the sixth (reserve) colour stays in the palette and a drawer or second stack is a later extension. Stack order, top to bottom: Projects, Resume, Contact, Half baked, Side ventures. 16 Nov (Ananya): the stack is four folders (Side ventures dropped), so the tabs are now 1/4-cut, each a quarter of the folder width, reaching edge to edge (a 1/5 cut with the last position empty looked like a folder was missing). A fifth folder later would need the tabs recut to fifths again. 1 Dec (Ananya): three folders (Contact folded into Resume), tabs recut to thirds, each lower folder standing 64 scene px above the one in front so a band of each shows; on the desktop all three tabs sit at the right end, one above the other (the phone keeps them staggered).
- **Composition:** the folder stack is the dominant object. Open: whether to shift the stack left so empty mat sits on the right, kept free for future objects.

## Open decisions

Status 30 Oct: all visual decisions for handoff are settled. Two items are intentionally deferred to the final hi-fi prototype: the ID card's content and club name (item 9) and folder interior page styling, including Resume and Contact (item 17). Handwriting font: La Belle Aurore (16 Nov), chosen from Ananya's shortlist in place of Kalam.

**Global**

- [x] 1\. Desk surface and cutting mat: decided (procedural wood desk, green mat with angle lines), see Visual design system §1
- [x] 2\. Colour palette: proposed, final role assignment by Ananya, see §2
- [x] 3\. Typography: decided (display, body, custom handwritten font in progress), see §3. No mono font (skipped 30 Oct, can be revisited): small typed labels such as the ID card field labels and index numbers use Supreme Regular in sentence case with no letter spacing; IBM Plex Mono in the prototypes is only a stand-in
- [x] 4\. Elevation and shadows: decided (hard offset shadow as the interactivity signifier), see §4
- [x] 5\. Theme and lighting: decided (hybrid: lamp is the theme switch, global token swap, transition light burst, faint ambient glow near the lamp), see Visual design system §5

**Loading (01)**

- [x] 6\. Loading state: decided 30 Oct, objects settle onto the desk. No separate loading screen. The procedural wood and cutting mat render immediately (they are code, not downloads). Each desk object appears as soon as its asset has loaded: it drops in from about 12px above with a slight scale from 1.03 to 1 and its shadow tightening from soft to its final offset, 0.35s ease-out, staggered about 60ms apart in a fixed order (ID card, iPod and earphones, highlighters, About me control, lamp, folder stack last). On a fast connection the whole sequence plays as one intro of 1.2s or less on every first load of the session, and it doubles as the first-visit cue (merged 30 Oct): the iPod screen lights as it lands, and the Projects folder lands last and holds its peek for 0.4s, then "about me" opens into its pill for 1.4s and closes (added 16 Nov); on a slow connection objects fill in as they arrive, so the screen is never blank. Interaction is enabled per object once it has settled. Reduced motion: objects fade in, no drop. Replaces the stamp reveal (dropped 28 Oct)

**Desk (02, 03)**

- [x] 7\. Folder colours and hover reveal: decided 29 Oct, see Visual design system §6
- [x] 8\. Tab label style: decided 29 Oct. Khand SemiBold 18px, sentence case, 0 letter spacing, #2A2622 on every folder colour in both themes (see §6)
- [x] 9\. Intro card: settled 8 Nov (see Components: Intro card). Fourth front field filled 15 Dec (Open to)
- [x] 10\. Sticky notes: desk instruction notes dropped 29 Oct, replaced by signifiers and tooltips (see Visual design system §7). Notice board sticky note style is decided with the board (items 18 to 20)
- [x] 11\. Music device: decided 29 Oct. Silver iPod nano (5th-generation style), photographic cut-out with die-cut sticker edge; the screen is a live code layer ("my current fav", track name, progress bar; own or abstract cover art, never a commercial album cover). 16 Nov (Ananya): redrawn as a real lit iPod screen set inside the black glass, with a status bar (play / pause glyph, battery), the default "no artwork" music-note tile (no album art exists for the track), title, artist and a progress bar; the earlier paper-coloured card looked pasted on. Same day, Ananya: "my current fav" removed (it isn't her favourite song); the tile is now a black music note on a flat grey square, a little larger, with the title and composer below. Desk lamp is black. Earphones included beside the iPod at the same 1.25× scale; decorative (not interactive), so soft shadow only
- [x] 12\. "About me" control: decided 29 Oct (from Ananya's sketch). An expanding icon button. Rest: a 48px circular button showing only an up arrow (drawn SVG: straight stem, open V head, round caps, 2.6px stroke). Hover or keyboard focus: the circle expands horizontally into a pill, growing symmetrically from its centre point (the arrow stays at the pill's centre) to a width fitted to the label (label width plus 18px horizontal padding each side, no trailing space), 0.32s with a slight overshoot; the arrow then slides up and out of the button while the label "about me" (Khand Bold, about 24px) fades and slides in. Mouse leave: reverses. Pressed: the button presses flat (offset to 0) and the desk-to-board transition starts. Styling: paper fill, 2px ink outline, hard offset shadow (it is a contained interactive object, so §4 applies), growing from 4px to 7px on hover. The accessible name is always "About me". "Go back to my desk" on the notice board mirrors it: a circle with a down arrow expanding into a labelled pill. Reduced motion: no slide or overshoot, simple cross-fade. Prototype: Desk layout board, Try interactions. **Changed 15 Nov, reverted 16 Nov:** the design audit showed the label at rest on every screen; Ananya reverted it to the arrow at rest with the hover reveal. Instead, on the first visit of a session the button opens into the pill on its own once, 150ms after the Projects peek ends, holds 1.4s, and closes (no lift). Phones show arrow plus label at rest, as before.

**Folder open and reading (04 to 06)**

- [x] 13\. Inside of folder, index page, case study pages: paper colour and texture: decided 29 Oct (adjustable in the hi-fi prototype). Warm off-white #F7F0E4 in light theme; in dark theme the paper stays light but dimmed to #E8DCCB (paper under a lamp, never inverted to light text on black). Faint paper grain texture at about 4% opacity. Index page has faint ruled lines; case study pages are plain.
- [x] 14\. Highlighter colour on the index: decided 29 Oct. Three standard highlighter colours, each folder's index uses the one that contrasts with the folder colour: Projects pink #FF9CC2, Resume yellow #FFE45C, Contact green #9EEB7A, Half baked yellow #FFE45C, Side ventures pink #FF9CC2, reserve folder green #9EEB7A. Highlight stroke sits behind the text with multiply blending, slightly irregular edge, drawn left to right in about 0.25s on hover; same values in both themes (the paper stays light). Desk props: three matching highlighters modelled on the classic fat, flat-bodied highlighter in Ananya's reference photo: wide flat face with bevelled edges, glossy fluorescent plastic with a long specular streak and a faint colour glow on the mat, a sloped shoulder into a matte black cap with a seam line, no brand marks or wordmarks (body #F7EC2E, #FF5FA8, #FF9A3C (yellow, pink, orange; orange replaced green on 1 Nov so green stays with the mat)). **Changed 29 Nov (Ananya):** the drawn highlighters are replaced by photo cut-outs of pastel yellow, orange and pink highlighters with clear caps, from her chosen photo (data/source-photos/highlighters-pastel.jpg); the printed word HIGHLIGHTER and its small mark stay, by her choice. They lie on the mat at true scale (12 × 2.6 cm). Decorative, non-interactive, so soft shadow only (§4). No pen stand: in the top-down orthographic view it would read only as a circle. Placement set on the Desk layout board.
- [x] 15\. Full screen reading: decided 29 Oct. Three-step flow, prototyped on the Desk layout board (Try interactions). (1) Hover peek: after a 120ms intent delay the Projects cover tilts forward on its bottom edge (foreshortens about 14%) and three sheets rise out, staggered 40ms and fanned; each sheet shows a "2026 case study" label and a cover-image strip. A lower folder slides up about 22px when its tab is hovered. (2) Click opens the folder (about 1.06s, two continuous phases, no cuts): the clicked folder is hidden in the stack and a closed copy takes its exact place, then (phase A, 0.54s, ease cubic-bezier(.45,.05,.25,1)) lifts, rotates 90° from landscape to portrait like a closed book, scales from 0.87 to 1 and travels to the centre; then (phase B, 0.52s, ease cubic-bezier(.45,0,.25,1)) the cover swings open on the spine while the book slides half a page left so the open spread ends centred. Closing plays the same two phases in reverse (0.44s + 0.5s) and the folder lands back in its stack position. The result is a book-style spread (fold vertical, side tab on the right edge). Left: inside cover with the ruled index paper; the active title carries the folder's highlighter stroke. Right: page stack with the scrollable preview page (the same case study layout at reduced size). Index click swaps the preview with a short shuffle. Preview page hover lifts it 3px with a wider soft shadow (a hard offset shadow until 29 Nov). Three ways back to the desk from an open folder: the "Close folder" expanding pill top left, a click anywhere on the visible desk outside the folder, or Esc (added 29 Oct); the iPod and earphones sweep together as one group (the cable stays attached) to the bottom left, the iPod tilted −14° and partly off-screen, clear of the open folder; they return on close. (3) Click the page: it expands to full screen from its own position (0.45s), the desk and folder dim under a #2A2622 scrim at 35% (no blur since 3 Dec). Paper sheet 840px wide, bleeding off the bottom edge; text column 680px; images break out to 800px. Type: Khand headings, Supreme 18px / 1.6 body. × top right and Esc return to the open folder; Esc again closes the folder. Previous / Next case study use the expanding pill, with the arrow sliding out sideways. Thin scroll bar only while scrolling. Reduced motion: cross-fades only.

**Side ventures, Resume, Contact (07 to 10)**

- [x] 16\. Polaroid frame style: decided 30 Oct. Classic instant-film proportions (8.8 × 10.7 cm, 7.9 cm square image, deep bottom border) at 1.25×, off-white #FBF8F2 frame, caption handwritten in the bottom border, soft shadow, slight tilt (up to ±5°). Approved layout positions for both scenes are the defaults on the Desk layout board (Ananya's arrangement of 30 Oct; Copy layout exports them)
- [ ] 17\. Resume and contact page styling: deferred to the final hi-fi prototype (29 Oct), together with all folder interior page styling. Until then Resume and Contact open with the generic folder layout

**Notice board (11 to 13)**

- [x] 18\. Board material and frame: decided 29 Oct. Green board in a wooden frame (chalkboard look; treated as a pinnable green felt board so pins and thread make physical sense), 90 × 57 cm, hung on the cubicle wall. No titles on the board (chalk titles dropped 15 Dec): it is mostly clusters of photos, maybe a note in between. Never thematic titles such as "who I am", "what I make" or "what drives me" (decided 30 Oct). Prototype uses Ananya's reference photo of a framed green board; for the live site replace it with a free-licensed, self-shot or AI-generated board image. Framing (revised 29 Oct): the board almost fills the view, about 1180 × 747 px with roughly 50 px of wall at each side and 20 px above; it hangs just above the desk with a very small gap, and the desk shows only as a thin strip (about 26 px) along the bottom. Scene scale: 13.11 px/cm; polaroids (8.8 × 10.7 cm), index notes (12.7 × 7.6 cm) and pins at 1.25×, matching the desk rule for small objects with text. A strip of the desk's far edge runs along the bottom; the lamp stands on it at the right, shade turned toward the board, about 45 cm tall (about 590 px), overlapping the board's right side as a real lamp standing in front of it would. Asset: the front view of the same lamp from Ananya's photos (the desk uses its top-down view), cut out, recoloured black, mirrored so the shade faces the board, with the same die-cut sticker edge and hard offset shadow as other interactive objects; clicking it switches the theme, as on the desk. Red thread runs pin to pin with a natural sag and is recalculated from the pin positions. In dark theme the lamp head casts a warm pool of light on the board. Transition (changed 29 Nov, Ananya, from her Google Stitch test): clicking About me swings the camera up like a head lifting, not a flat pan. The board stands upright on the desk's far edge, like the cubicle wall it hangs on; the camera turns 90° about a point half a screen in front of the desk, so it arcs up and forward and the desk and wall stay joined at their corner the whole way (1s, cubic-bezier(.6,0,.3,1); perspective 130% of the screen height). "back to my desk" (expanding pill with down arrow, on the desk edge), scrolling down or Esc swings back down. Depth with the mouse (laptops only): on the board, layers drift against the pointer by how near they are, the wall least (4px at the window's edge), the board with its pieces, thread and pins together (9px), the lamp and the desk edge most (22px); vertical drift about half. It eases in and settles back while a group is zoomed, on touch screens and with reduced motion. Layout is editable on the Desk layout board (Board scene)
- [x] 19\. Cubicle wall colour: decided 30 Oct. Oatmeal woven fabric #CFC6B5 in light theme, charcoal #3A3733 in dark, fine procedural weave texture; only a narrow band shows around the board
- [x] 20\. Pins and thread colour: decided 30 Oct. Black round map pins (glossy, small specular highlight, about 1.4 cm head at 1.25×) so the red thread (accent token #C8442F) is the only red; thread 1.6px with a soft offset shadow and natural sag between pins

**Also still open (not visual):** folders beyond five (later: second stack or drawer).

## Low fidelity wireframes

All 13 desktop screens plus the 04.1 storyboard live in the [Desk Portfolio Wireframes](https://claude.ai/artifact/WsEvnB68kTFktnppkBRbi1) canvas (1280 × 800 frames, grey placeholders). Layout and behaviour follow them; colours and fonts in them are placeholders. Export PNGs from the canvas when a tool needs images.

| Screen | Layout notes from the wireframe |
| --- | --- |
| 01 Loading | Wireframe shows a stamp reveal, now dropped; replaced 30 Oct by objects settling onto the desk; plays as a short intro on fast loads |
| 02 Desk, first visit | Folder stack centre, tabs staggered (Resume, Contact, Half baked), Projects on top with membership ID card lying loose on the desk as a separate object. Lamp base top right (partly off-screen) with switch. Music player bottom left. Desk instruction notes shown in the wireframe are dropped. "About me ↑" top centre. Empty space right |
| 03 Desk, returning | Resume folder peeking on hover with a preview. "Copied!" toast notification beside the email |
| 04 Projects open | Open folder fills the screen. Left: "Close folder" pill pinned top left, Index with highlighted active item. Right: stacked pages, top page = preview with "Read the case study". Music player swept bottom-left, tilted, partly off-screen. Lamp base top right |
| 04.1 Opening storyboard | 5 frames: rest, hover, lift + rotate, cover flip, open |
| 05 Full screen | Centred reading column, dimmed background, settings top left, × top right, labelled side arrows |
| 06 Half baked | Same as 04 |
| 07 Side ventures | Dropped 16 Nov (hobbies moved onto the notice board) |
| 08 Polaroid zoom | Zoomed polaroid, "Skateboarding, 2 of 3", looping arrows |
| 09 Resume | Left: "Download PDF" only (formal photo dropped; ID card not repeated here). Right: resume page |
| 10 Contact | Left: short note. Right: email (copy), LinkedIn, Instagram |
| 11 Notice board | Board fills the cubicle wall. Clusters built from reusable polaroids, sticky notes and plain sheets, linked by the red thread. Lamp arm and head at the right edge, clickable. Music icon top left. "Go back to my desk ↓" bottom centre |
| 12 Cluster zoom | Zoomed cluster, dimmed board, arrows along the thread |
| 13 Last cluster | No next arrow; "back to my desk" bottom centre is the way on |

The original hand-drawn paper sketches are not in this doc. Attach photos of them here if a tool should see them.

## Build notes

**Workflow:** decide in chat with Claude → build in Figma or a Design canvas (Ananya edits by hand) → Claude reads changes back → Claude Code builds the site from the frames and tokens. Figma Make is an alternative build path; the Hi-Fi Spec has a prompt order for it.

**Stack:** React (Next.js) + Tailwind, so 21st.dev (shadcn-based) components install directly. Use only MIT-licensed components and restyle them to the site's tokens.

**Hosting:** Vercel, Hobby plan. The holding page at ananyabhatt.vercel.app is replaced by the full site on the same project.

**Scalability**

- Folders: three since 1 Dec (Contact folded into Resume), 1/3-cut tabs, all at the right end on the desktop and staggered on the phone (1/4-cut, one position per folder, from 16 Nov); a fifth folder would need a second stack or a drawer (later, see §8)
- Every folder uses the same open pattern; only panel contents change
- Index works for 3 or 15 items (scrolls after 8); page stack always shows at most 3 edges
- One fixed case study template: intro + full read. Each case study gets its own URL and is a real page, not a pop-up
- Hobbies (since 16 Nov on the notice board, not a folder): 2 or 3 photos each on the board, more in the cluster zoom
- Notice board: thread extends per cluster; after about 8, pan horizontally or merge older years

**Accessibility**

- Keyboard: Tab focus = hover, Enter opens, Esc back, ← → arrows
- Reduced motion: no parallax or folder animation, videos paused, fades instead
- Text alternatives for images, polaroids, pinned notes
- Colour never carries meaning alone: tab labels, icon shapes, text weight
- Click areas at least 44px, not overlapping; check contrast of subtle arrows and icons in both modes

**Performance:** cut-out images as WebP; keep photos and clips light so the desk loads fast. Music only plays on click.

**Mobile:** decided 30 Oct, recomposed portrait desk. Reference viewport 390 × 844; prototype and approved layout on the Mobile layout board (claude.ai/artifact/Mxdk5aKTXqVr3EPLYPf5tP). (1) Desk: top-down scene at 14.4 px/cm. The folder stack is turned 90° to portrait so it fills the width, with tabs running down its right edge (labels rotated, invisible tap area enlarged to at least 44px). Objects: cutting mat, folder stack, ID card, iPod, lamp peeking in top right, About me control top left. Highlighters and earphones are left out on mobile to reduce clutter. (2) Touch has no hover: no peeks or tooltips; pills always show their label at rest; pressed state flattens the hard shadow. (3) Folders: a tap on a tab opens that folder directly as the reading view (the page fills the width and scrolls; no separate preview or full-screen step). Top bar: "close folder" pill and folder name; below it an index dropdown on ruled paper with the current title highlighted; previous / next at the end of the page. Opening grows the folder from its stack position to full screen (0.48s). (4) ID card: a tap opens front and back stacked vertically on the dimmed desk. (5) Notice board: the same landscape board composition as desktop (same item positions), scaled to the phone's height (1280 × 800 scene at 1.055×). Vertical scroll or swipe pans the board horizontally from the first stage to the last and the lamp; a slim position bar at the top shows progress; "back to my desk" stays pinned bottom left. No written scroll instruction; if testing shows people miss it, add a one-time nudge on first entry. (6) The lamp switches the theme on both scenes, as on desktop

**Tablets (added 15 Nov):** portrait screens from 768 to 1199px wide use the phone desk and folder views, scaled to fit the screen height (one scene px = the smaller of width / 390 and height / 844) and centred, with the wood and mat filling the sides. Landscape tablets keep the desktop desk.

**Desktop windows (fixed 16 Nov, Ananya saw the desk and board cut off in Chrome):** the desktop desk was scaled to the window's width only, so on any window wider than 1280 × 800 in shape (most laptops once the browser's own bars take their height) the bottom of the scene fell off the screen: the folder's foot, the iPod, the board's lower edge, the lamp base and "back to my desk". Now one scene px is the smaller of width / 1280 and height / 800 on the desk (height / 880 on the board, so the desk edge and the lamp's base always show under the board), and the scene sits centred, with the wood, mat and wall running on at the sides. On a taller window it fits the width and more mat shows below. The ID card's big view narrows on short screens so the whole card shows; the reading view keeps the full-width text size, since it scrolls. Checked at 1280 × 720, 1366 × 657, 1440 × 789, 1440 × 900, 1470 × 835, 1512 × 860, 1536 × 730, 1728 × 990, 1920 × 960, 2560 × 1300, 1024 × 768 and 1280 × 1000. Round buttons and pills (about me, back to my desk, close folder, mute, lamp, ×, previous and next, download pdf) never go under 44px on screen, however small the window (fixed the same day; guardrails Do 10). Still under 44px tall on short windows: the index rows in an open folder (about 36px tall, 300px wide) and the ID card's contact links (about 34px), because they sit on ruled lines. Left as they are (Ananya, 16 Nov): taller tap areas would mean spacing out the ruled lines. A generic responsive-CSS checklist (box-sizing, max-width instead of fixed widths, min-height, replacing absolute positioning with flex or grid, stacked media queries) was reviewed the same day and not applied: the desk is a scene of objects placed at exact spots that scales as one piece, so swapping its absolute positions for flowing layouts would scatter it. box-sizing is already set for the whole site, and the reading pages, the only parts that flow like a document, already use max-widths.

**Launch checks (16 Nov):**
- Share preview: a 1200 × 630 screenshot of the desk (app/opengraph-image.png and twitter-image.png, made by scripts/make-share-image.mjs), with the live address set so link previews find it.
- Screen readers: the desk now starts with a hidden heading, Ananya Bhatt, and the line Interaction & Digital Product Designer, Dehradun (the stamp's words, which are a picture to a screen reader). Every button and link has a name, every picture has alt text, the language is set. Keyboard: Tab reaches the folders (four since 16 Nov), the ID card, the iPod, the lamp and about me in order; Enter opens, Escape closes and puts focus back where it was, on the desk, the ID card, the open folder and the notice board.
- Speed: on a slow phone connection (slow 4G) the desk went from about 13 seconds to about 4, on fast 4G from about 2.5 to 1, by downloading 750 KB instead of 2.5 MB first. The lamp, iPod and earphone cut-outs are WebP (made by scripts/make-webp.mjs from the PNGs in data/assets-source/), the paper texture is saved smaller, the notice board's pictures load a moment after the desk (or at once if the visitor heads up), and the earphones aren't fetched on the phone, where they're hidden.
- Browsers: desk, open folder, ID card (front and back), lamp, notice board and back to the desk all work without errors in Chrome, Safari's engine and Firefox, on laptop and phone sizes. Safari's engine cut off every tab and back panel above the Projects folder's front (its drop shadow over the flap's 3D lean); fixed by giving the stack's shadow layer room all round. The test copies of Safari and Firefox don't draw background blur or card backs the way the real browsers do, so the ID card's flip and the blurred background behind views are to be checked by eye in real Safari.
- Safari, by eye (Ananya, 16 Nov): clicking the iPod froze the page with an error, and hovers lagged. The iPod read the music's position live, which Safari reports slightly differently on every read, so React saw an endless change; it now reads it only when the player reports a change. The soft shadows under the 15 sheets inside the folders were a live SVG filter that Safari redrew on every frame of a peek; they are now one picture each (scripts/make-shadows.mjs), same look, strength still following --shadow-soft-opacity. Folder hovers measured about 35 frames a second in Safari's engine before, about 52 after (60 is perfectly smooth). Then the "about me" and "back to my desk" pills stuttered in Safari: hovering one made Safari redraw every desk object's drop shadow, a 75ms freeze mid-animation. Each shadowed object now keeps its own drawing layer (will-change on .shadow); the longest frame is now about 19ms in Safari and Chrome, and folder peeks run at about 59 frames a second in Safari's engine. The pills also grew to the right in Safari and then jumped back to centre at the end: Safari works out a percentage translate once, from the circle's width. They are now centred by a left margin of minus half the width that animates in step with the width, so they grow evenly from the middle in every browser.

- iPod track and screen (16 Nov): "Thousand Miles" plays in Chrome, Safari's engine and Firefox (each loads the 115-second track and starts on a click, no errors). The redrawn screen was checked in Chrome and Safari's engine, light and dark, desktop and phone.
- Four folders (16 Nov): after Side ventures was dropped and the tabs recut to quarters, hover peeks, opening each folder and phone taps on every tab were checked with no errors.

**Still to do (as of 16 Nov):** visuals and interactions are done. Left: (1) Ananya's content: case studies (Projects), class assignments and half-done things (Half baked), notice board photos, hobbies (placed by life stage) and notes; (2) folder interior page layouts, Open decisions item 17; (3) the ID card's fourth front field and the Skills and Software on its back; (4) chalk stage titles in her handwriting on the board; (5) optional: her own handwriting font from Calligraphr in place of La Belle Aurore; (6) trying other visual styles for the same site; (7) launch: publish on Vercel over the holding page, then, once real content is in, shrink every image, check the pins and thread still read, retake the share preview, and test again in real Safari and on her own phone; (8) optional: a custom domain and a free visitor count. (9) later (29 Nov): something on the empty lower part of the Projects cover. An AB-initials tint, an office file record table and diagonal stripes were tried; none was right, so the cover stays plain for now.

**Short phones (added 16 Nov):** on the phone layout one scene px is the smaller of width / 390 and height / 750, so on a short screen (iPhone SE, or any phone browser with its toolbars showing) the desk shrinks just enough to show the folder stack's foot and every tab, and sits centred with a little wood at the sides. Phones tall enough (390 × 844 and up) are unchanged.

**Published files (16 Nov):** everything in `public/` can be opened by anyone, so only files the site uses live there. Sources (the lamp and iPod cut-outs before their sticker edge, notes) are in `data/assets-source/`; reference images stay in the private `data/source-photos/`.
