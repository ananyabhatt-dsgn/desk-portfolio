# Case study structure

Rewritten 29 Dec 2026 from Ananya's case study chats (see `docs/handoff-from-chats.md`).
These rules replace the 8 Dec "turning point" spine. The old pages are kept in
`backups/case-studies-before-rewrite-2026-12-29/`.

## Rules

1. Show the finished product first, then tell the story.
2. One thread per project. ims follows one family from November to March. SIP pause follows a
   note written on a calm day. Mool Pachaan follows Ananya's own search.
3. Reading only the headings must make sense.
4. Each section is one heading, one visual group and about 30 words. A caption can add up to 25.
5. Pictures carry the detail. Don't describe what a screen already shows.
6. Text inside images must be readable on a laptop without zooming.
7. Self-checks are never called user tests. Sample people are never presented as real.
8. Lead with what Ananya did. Credit the team and AI briefly. Don't name her SIP pause teammates.
9. Everything cut stays in the full deck, linked at the end.
10. ims took 1 week.

## How the text should sound

- Like Ananya explaining it to a friend: what happened, what she did, why. Everyday words.
  "I" for her work, "we" for team work.
- Never write "it's not X, it's Y" lines or similar contrasts.
- No slogans, dramatic endings or groups of three made for rhythm. No praise for her own work.
- Avoid: seamless, intuitive, empower, elevate, leverage, journey, crafted, delve, unlock,
  robust, holistic, meaningful.
- No em dashes, middle dots or text arrows.
- Never invent a fact, feeling, quote or number. Ask her. Ananya edits the wording herself.

## Clinic queue project

Kept off the site until 29 Dec 2026, when Ananya said it can be shared. It is on her resume
("A queue everyone can see") and in the Resume folder. Its page (content/projects/01-clinic-queue,
/work/clinic-queue) was made on 29 Dec from the Figma deck KAGGFZe2MHwD85HMAQ5fTG: solo, 3 days,
22 to 24 Dec 2026, assignment for Eternal. Accent #2B4C8C. Meera, Dr Rao and the patients are
sample people; the simulations are her own and are never called tests. Three prototypes
(Meera's phone, patient's phone, waiting room); the page links Meera's.

## Per project

- **ims:** solo, 1 week, November 2026. Accent #1D3BC9. Has a clickable Figma prototype.
- **SIP pause:** team of 4, 2026, from the team deck (data/class-work/SIP Pause Solution.pdf).
  Accent #006B52, a deeper shade of the deck's Groww green, for contrast. Her part: UX
  research and the UX/UI decisions it shaped, not the visual UI. A classmate on the same team
  has published this project, so her part is what makes this page hers.
- **Mool Pachaan:** solo, about 2 months, from the deck (Figma Slides XiPW69bC9MhPrFUvM4qxA7).
  Accent #A8361C. Survey of 93 responses. A concept, still to be tested with people.

## File syntax (content/projects/NN-slug/case-study.md, content/half-baked/NN-slug/case-study.md)

Header: `key: value` lines, then `---`.

- `title`, `lede`, `meta` (the strip: project type, team, length, date)
- `tag`: the one line under the project's name in the folder's list
- `hero`: the big heading over the finished product, when it differs from the title
- `accent: #hex`: the project's own colour, from its deck
- `cover: a.png b.png`: the pictures on the folder's preview page
- `problem`, `role`, `outcome`: the preview page for the 30-second reader
- `deck: deck.pdf`: the full original deck, offered as a download at the end
- `prototype: https://…`: the clickable prototype link

Body, with a blank line between blocks:

- `## Heading`, plain paragraphs, `> quote`, `>> turning point`, `!! my part`
- `==highlight==` inside any text: a highlight in the project's accent colour
- `![Caption](one.png)`: one wide picture. `![Caption](a.png b.png c.png)`: phone screens side
  by side. Every picture can be clicked to zoom.
- After the file names: `phone` shows a single picture as a phone screen, `stack` puts several
  pictures one under another, `wide` puts several wide pictures side by side, `narrow` keeps a
  tall photo from filling the page.
- `![alt: words](…)`: a description for screen readers, with no caption under the picture.
- `[[prototype]]`: the button to the clickable prototype (from the `prototype` header line).
- `[[compare 7 3]]`: a before and after count, such as 7 steps against 3 taps.
- `[[steps` then one step a line, `name | when`, with `| key` on the step that matters most, then `]]`.
- `[[stats` then one big number a line, `number | words`, then `]]`.
- `[[todo words]]`: a note for Ananya, shown until she fills it in.
