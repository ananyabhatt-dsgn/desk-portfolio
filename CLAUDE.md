# Desk Portfolio: instructions for Claude Code

You are building Ananya Bhatt's portfolio website. Read this file at the start of every session.

## Who you're working with

Ananya is an interaction designer, not a developer. She steers by describing what she sees.
- Explain everything in plain words. No jargon. If a technical term is unavoidable, explain it in one short sentence.
- Never ask her to edit code or run terminal commands herself. Do it for her, and ask permission in plain words when something needs installing.
- Show results, don't describe them: after every step, give her the link to view the page in her browser (for example http://localhost:3000) and attach the screenshots.
- Ask before any big decision the docs don't answer. Never invent answers for open items.
- Keep replies short. No em dashes.

## Sources of truth (all in this folder)

1. `docs/guardrails.md`: hard rules with exact values. These always win.
2. `lib/layout.json`: the one layout file (4 Dec). Exact positions and sizes of every desk object, read by the site and the render scripts; Ananya changes them with the layout editor (?edit=1). `docs/layout-data.md` mirrors it with notes on each object and holds the board and phone tables. These win over sizes in the master doc.
3. `docs/master-doc.md`: every design decision, behaviour, animation and copy. Read the section relevant to the current step before building it. The decision log lists rejected ideas: never bring them back.
4. `references/`: screenshots of the approved layout boards. Match them.
5. `public/assets/`: photo cut-outs of real objects. If one is missing, use a simple flat placeholder shape of the right size and tell Ananya which file is still needed.

## Build setup

- Next.js (App Router) + TypeScript + Tailwind CSS, as in the master doc's Build notes. Use only MIT-licensed components.
- All colours, fonts, shadows and timings live in one tokens file as CSS variables (light and dark). Components use tokens only, never raw hex values.
- Fonts: Khand SemiBold and Bold, La Belle Aurore (handwriting, 16 Nov), Special Elite (Google Fonts; only for the name stamp on the Projects folder, 15 Nov, and the folder tab labels, 29 Nov); Supreme Regular, Italic, Bold (Fontshare); Fraunces Medium (Google Fonts, 8 Dec) for page headings, titles and quotes inside the folders and the reading view.
- Hosting later: Vercel, replacing the holding page at ananyabhatt.vercel.app.

## How every step works

The build steps (1 to 11, once in PROMPTS.md) are done; the last one left is putting the site online. Ananya now gives notes and changes in her own words, and they are collected in `docs/change-list.md` until she says go. For each change:
1. Build only what she asked. Don't start the next thing.
2. Run the site and take screenshots with Playwright at 1280 × 800 and 390 × 844, in light and dark themes.
3. Check the screenshots against `docs/guardrails.md`, `docs/layout-data.md` and `references/`. Fix what doesn't match.
4. Reply with: the link to view it, the screenshots, a 3 to 5 line plain-language summary, and anything still wrong or missing.
5. Save a checkpoint (git commit) named after the step, so the step can be undone if Ananya doesn't like it.
6. Stop and wait for her feedback.

When Ananya gives feedback in plain words ("the shadow looks too heavy", "move the lamp left"), translate it into the change, make it, show the result, and checkpoint again. If her change contradicts a rule in the docs, say which rule and ask whether to update it.

## Open items: use placeholders marked TBD

Notice board (15 Dec): words and photos in `content/board/board.md` and `content/board/photos`, places in `lib/layout.json` (board section), arranged by Ananya with the board editor (?edit=1, then "Look up at the board"). No titles on the board (dropped 15 Dec): it is piles of photos only, no notes (overlapping, the top one pinned); a click spreads a pile over the screen, on the phone too. Clips go in as `video` lines (made small by Blender). Write her groups, captions and notes into board.md from what she says; she never edits it. Moving pieces leaves the rendered card shadows behind until the board is rendered again.

Case study and Explorations pages, notice board photos (including hobbies, since Side ventures was dropped 16 Nov) and notes. Content comes last: the basic site gets published first (15 Nov).

Settled 1 Nov: folder names Projects, Resume, Explorations are final (Half baked renamed Explorations 9 Dec, with the line "Ideas outside my main field, made for fun." and pages labelled "Exploration 01"; Side ventures dropped 16 Nov, hobbies go on the notice board; Contact folded into Resume 1 Dec). Resume left panel: "Download PDF", then the contact note and links (1 Dec). Pill labels stay lowercase ("about me", "back to my desk"). Mat is 60 × 45 cm (1164 × 873px).

Settled 2 Nov: email is ananyabhatt2000@gmail.com.

Settled 15 Nov: the Contact note, the resume PDF (phone number included; final as it is, 16 Nov) and the ID card's Skills and Software (from her resume).

Settled 8 Nov: the ID card is Ananya's own design: a portrait membership card for the No Idea Creative Club in a clear badge case on a lanyard (coiled beside it on the desk), blue ink #234A8C with capital labels, hover peek, click opens the big view where it hangs and turns over. See the master doc, Components: Intro card.

Settled 16 Nov: folder texture is baked from her speckled card photo (option A of three, data/source-photos/kiwihug-qv05FvdE26k-unsplash.jpg) by `npm run bake:paper`: grain only, see-through, one tile over every folder colour in both themes.
