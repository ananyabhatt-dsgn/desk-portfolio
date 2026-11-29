# Build Guardrails

Rules for every build step of the desk portfolio. Values come from the Desk Portfolio Master Doc (updated 30 Oct 2026) and the Final Layout Data file. If a prompt and this list disagree, this list wins.

## Do

1. Use frames of 1280 × 800 (desktop) and 390 × 844 (mobile). Place every object at the exact x, y, rotation and layer in the Final Layout Data table: x, y is the top-left corner before rotation, rotation is around the centre, positive = clockwise.
2. Use only these fonts: Khand SemiBold (headings, folder tabs), Khand Bold (pill labels only), Supreme Regular, Italic and Bold (all other text), La Belle Aurore (handwriting, replaced Kalam 16 Nov), Special Elite (the name stamp on the Projects folder only, added 15 Nov). Type scale: 64 / 32 / 18 / 13px desktop, 40 / 24 / 17 / 13px mobile. Body 18px, line height 1.6, reading column 680px wide.
3. Use only these colours. Ink #2A2622. Paper #F7F0E4, paper-bright #FBF8F2 (polaroids only), both #E8DCCB in dark. Accent #C8442F (#E0684F only on the dark desk). Mat #1F7A52 / dark #123D2A, mat grid #B9D9C7 / dark #3E6652. Wood #C9A679 to #E2C9A0, streaks #B08A5A / dark #2B211A to #3B2E24, streaks #241B15. Folders, light / dark: Projects #E7C78E / #B59A63, Resume #A9B9CF / #8998AE, Contact #E3A792 / #BF8976, Half baked #B9A8C9 / #9F8FAE, spare #D9B04C / #B4913E (was Side ventures, dropped 16 Nov). Desk highlighters (same in both themes): yellow #E4D946, pink #EA6FA1, orange #EA9C50. Cubicle wall #CFC6B5 / dark #3A3733. Sticky note #F7E9A0 / dark #D9CB86. Index highlighter strokes (same in both themes, on paper only): pink #FF9CC2, yellow #FFE45C, green #9EEB7A. (Added 1 Nov.) Notice board only: frame wood #8D4C2F to #CB8662, streaks #61290D, from the chalkboard reference photo; the board surface is her dark green cloth photo (16 Nov, replaced the green felt); both shaded at night. (Added 2 Nov.) ID card (added 8 Nov): blue #234A8C for everything printed or written on the card, the same in both themes; the badge case, clip and lanyard are paper mixed with ink. Name stamp on the Projects folder (added 15 Nov): ink #2A2622 in both themes, the same as the tab labels.
4. Give every interactive object a hard shadow: rest -4px 4px 0 #2A2622; hover and focus -7px 7px 0 #2A2622 plus translate(3px, -3px); pressed 0 0 0; transition 180ms cubic-bezier(.2,.8,.2,1); cursor pointer. In the dark theme the hard shadow colour is #0B0806 instead of #2A2622 (15 Nov), so it still shows on the walnut desk.
5. Edges: interactive vector objects (folders, tabs, pills, email chip) get a 1.5px #2A2622 outline. Interactive photo objects (lamp, lamp2, iPod) get a 3px #F7F0E4 sticker edge.
6. Give non-interactive objects (earphones, highlighters, pages under the top sheet, single items on the board) a soft shadow of -2px 3px 6px rgba(42,38,34,.25) and no outline.
7. Use the accent #C8442F only on: the red thread (1.6px), the email chip and the active index tick. No focus rings (removed 1 Nov): keyboard focus shows as the hover lift, and the tooltip appears at once.
8. Folder tabs: Khand SemiBold 18px, sentence case, letter spacing 0, text #2A2622 in both themes. Each folder uses one fill for body, tab and open spread.
9. Every zoom or reading view: background is the desk with 8px blur under a #2A2622 layer at 35%. × sits top right and closes; Esc goes back one step; Close folder sits top left as an expanding pill.
10. Text 12px minimum (ID card field labels 9px and the name stamp's labels are the only exceptions; on the desk the ID card badge is a thumbnail whose text is read in the big view, 8 Nov). Hit areas 44 × 44px minimum. Body text contrast 4.5:1 or higher, icons and large text 3:1 or higher.
11. Theme: lamp off = light, lamp on = dark. Swap every token together with a 0.9s cross-fade. Paper stays light (#E8DCCB) with #2A2622 text in the dark theme.
12. Mark open items as "TBD" placeholders: the ID card's still-blank fields (a fourth front field, Skills, Software), folder interior pages (including Resume and Contact), notice board stage titles (blank chalk spaces). The email is ananyabhatt2000@gmail.com (2 Nov). Folder names are final (1 Nov): Projects, Resume, Contact, Half baked, Side ventures.

## Don't

1. No gradients. The only exceptions are the lamp light: burst radial #FFE2A0 at 85% and dark-theme glow rgba(255,206,130,.16).
2. No blurred shadow on an interactive object, and no hard offset shadow on a non-interactive one. All shadows fall to the bottom left (light from the top right).
3. No uppercase, no small caps, no letter spacing above 0 on any label, tab or button. The ID card is one exception (8 Nov): its club name and field labels are in capitals, as on Ananya's badge reference. The name stamp on the Projects folder is the other (15 Nov): its labels NAME, OCCUPATION, CITY are capitals, as on her stamp reference.
4. No typeface other than Khand, Supreme, La Belle Aurore and Special Elite. Special Elite (a typewriter face) is for the name stamp on the Projects folder only (15 Nov); no other monospace or typewriter font. No Supreme Medium.
5. No middle dots (·) in copy. No arrow characters (→ ↑ ↓) in text; arrows are drawn SVG (straight stem, open V head, 2.6px stroke, round caps) inside buttons only.
6. No terracotta on body text, headings, large fills, or directly on the green mat.
7. No green on folders or UI fills (green belongs to the mat). The one exception is the green index highlighter stroke #9EEB7A on paper. No colour outside the Do 3 list.
8. No cream page background (#FBF9F4, #F3EFE7 and #F2E2CF are retired). Outside the desk is always the blurred desk.
9. No written instructions on the desk ("click", "hover", "scroll", instruction sticky notes), no top navigation bar, no hamburger menu.
10. No glass panels, no backdrop-blur cards, no grids of identical rounded cards. Corner radius: 6px tooltips, fully round pills, 0 to 2px paper.
11. No autoplay audio and no sound effects. No motion longer than 1.06s. Motion the visitor didn't trigger only on first load, 1.2s or less in total; every motion falls back to a 150ms fade under reduced motion.
12. No perspective or 3D desk: the camera looks straight down at the desk (no vanishing point across the scene), and no vignette or radial darkening in the dark theme. Objects are still 3D things and may show it when they move, such as a folder's front flap tilting back in perspective as it opens (8 Nov). The same goes for the camera while it moves: the look up to the notice board swings the view in perspective, and the desk is flat again the moment it is still (29 Nov).
