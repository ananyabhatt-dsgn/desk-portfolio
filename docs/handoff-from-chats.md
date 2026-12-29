# Handoff from the Claude chats to Claude Code

29 Dec 2026. Ananya planned the case study rewrite in two Claude chats. This note brings those decisions here.

## Already done, in this folder, not saved as a checkpoint or published

- New case study pages: ims, SIP pause, Mool Pachaan (`content/projects/`).
- New layout for the Explorations pages: BRU and Pikl pick (`content/half-baked/`).
- Page and layout changes that go with them (`components/desk/`, `scripts/build-content.mjs`, `next.config.ts`), including a direct link for each case study, such as /work/ims.
- Copy of the old pages: `backups/case-studies-before-rewrite-2026-12-29/`.

Don't rewrite this text. Ananya edits the wording herself after seeing the preview.

## Still to do

1. **Project list lines** (`tag` in each case study file). ims is done.
   - SIP pause: Helping young investors stay calm when markets fall. Tested with 6 people
   - Mool Pachaan: A design language for Uttarakhand, built from 93 survey responses
2. **Resume folder.** Add these two. The wording is a draft, so show it to Ananya.
   - ims, insurance made simple. Product design, solo, 1 week, 2026
     - Designed a mobile guide that explains a family's health policy at four moments, using AI to explore and build 37 screens
     - Cut a coverage question from 7 steps to 3 taps in my own checks
   - SIP pause (Groww concept). UX research, team of 4, 2026
     - Researched why young investors stop SIPs at the first market fall, which shaped what each screen shows
     - Tested with 6 people as a team, leading to seven design changes
   - Check that the Mool Pachaan survey says 93 responses. Tell Ananya if the downloadable resume PDF doesn't match the folder.
3. **`docs/case-study-structure.md` is out of date.** Its "turning point" spine is replaced by the rules below. Update it, keeping the file syntax section and adding any new syntax.
4. **Check, save a checkpoint, then make a Vercel preview.** Publish to the live site only when Ananya says "publish".

## Case study rules (these replace the old spine)

1. Show the finished product first, then tell the story.
2. One thread per project. ims follows one family from November to March. SIP pause follows a note written on a calm day. Mool Pachaan follows Ananya's own search.
3. Reading only the headings must make sense.
4. Each section is one heading, one visual group and about 30 words. A caption can add up to 25.
5. Pictures carry the detail. Don't describe what a screen already shows.
6. Text inside images must be readable on a laptop without zooming.
7. Self-checks are never called user tests. Sample people are never presented as real.
8. Lead with what Ananya did. Credit the team and AI briefly. Don't name her SIP pause teammates.
9. Everything cut stays in the full deck, linked at the end.
10. ims took 1 week.

## How the text should sound

- Like Ananya explaining it to a friend: what happened, what she did, why. Everyday words. "I" for her work, "we" for team work.
- Never write "it's not X, it's Y" lines or similar contrasts. She hates them.
- No slogans, dramatic endings or groups of three made for rhythm. No praise for her own work.
- Avoid: seamless, intuitive, empower, elevate, leverage, journey, crafted, delve, unlock, robust, holistic, meaningful.
- No em dashes, middle dots or text arrows.
- Never invent a fact, feeling, quote or number. Ask her.

## Keep off the website and resume

The clinic queue project. It is part of an active interview process. Wait until Ananya says it can be shared.
