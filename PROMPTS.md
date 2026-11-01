# Your build messages

Paste these into Claude Code one at a time, in order. After each one, look at what it made, give feedback in your own words until you're happy, then paste the next.

If something goes badly wrong, say: "Undo the last step and go back to the previous checkpoint."

---

## Step 0: Get set up (paste this first)

```
Read CLAUDE.md and everything in docs/. Don't build anything yet.
Set up the project so it runs (ask me before installing anything).
Then tell me in plain words: what you're going to build first,
anything in the docs that's unclear or contradicts itself,
and which image files are missing from public/assets/.
```

## Step 1: The empty desk

```
Step 1: build the empty desk scene only, no objects yet.
Follow docs/master-doc.md, Visual design system §1 (wood desk and cutting mat)
and §2 (colours), and the mat position in docs/layout-data.md.
Fine mat grid lines at 35% opacity, stronger lines at 60%.
Mat corner label: "Ananya Bhatt, self-healing designer".
Add a temporary "T" key to switch light and dark so I can check both.
Show me the result.
```

## Step 2: Put the objects on the desk

```
Step 2: place every desk object at the exact position, rotation and layer
in docs/layout-data.md (desktop desk scene): folder stack (closed, colours from
master doc §6), ID card (placeholder content marked TBD), iPod, earphones,
lamp base, the three highlighters, and the About me button.
No hover or click behaviour yet. Use placeholders for missing images.
Compare against the desk screenshot in references/.
```

## Step 3: Shadows and hover

```
Step 3: add the shadow and edge rules from docs/guardrails.md (Do 4, 5, 6)
and master doc §4. Clickable objects get the hard offset shadow and lift on hover;
decorative ones get the soft shadow. Hovering the lamp only lifts it, nothing else.
Add tooltips (master doc §7) and the pointer cursor.
```

## Step 4: Folder stack and peek

```
Step 4: build the folder stack hover behaviour from master doc §6 and
Open decisions item 15 step (1): tabs with labels, lower folders slide up on tab hover,
Projects cover tilts and up to 3 sheets rise. Keyboard focus does the same.
```

## Step 5: Opening a folder

```
Step 5: build the folder open and close animation and the open spread
from Open decisions item 15 step (2): index on the left with the highlighter mark,
preview page on the right, Close folder pill top left, iPod and earphones swept aside.
Esc, Close folder or clicking the desk closes it. Folder interiors use placeholder
content marked TBD.
```

## Step 6: Reading view

```
Step 6: build the full-screen reading view from Open decisions item 15 step (3),
using the type scale in master doc §3. Add Previous / Next case study,
the × close button and the settings icons top left. Use one placeholder case study.
```

## Step 7: ID card

```
Step 7: build the ID card hover peek and the click-to-open spread
(Animation inventory: ID card peek and ID card spread). Content stays TBD.
Clicking the email copies it and shows the "Copied!" toast beside it.
```

## Step 8: The lamp

```
Step 8: make the lamp the real theme switch (master doc §5): click to switch
light and dark, light burst, faint glow near the lamp in dark mode.
Remove the temporary "T" key. Remember the choice; follow the system setting on first visit.
Also add the music on/off behaviour on the iPod (no autoplay, use a placeholder track).
```

## Step 9: Notice board

```
Step 9: build the notice board scene from master doc (Notice board scene
components and Open decisions items 18 to 20) at the positions in docs/layout-data.md.
Build the polaroid, sticky note and plain sheet as reusable pieces I can duplicate.
Stage titles are blank chalk spaces. Add the red thread, the board lamp,
the camera pan from the desk (About me) and back (Back to my desk).
```

## Step 10: Mobile

```
Step 10: build the mobile version from master doc Build notes (Mobile) and the mobile
tables in docs/layout-data.md, at 390 × 844. Compare against the mobile screenshot in references/.
```

## Step 11: Loading and polish

```
Step 11: add the loading settle animation (Open decisions item 6) and the
reduced-motion versions of every animation. Then check the whole site against
every rule in docs/guardrails.md and list anything that breaks one.
```

## Step 12: Put it online

```
Step 12: help me put this site live on my existing Vercel project so it replaces
the holding page at ananyabhatt.vercel.app. Walk me through any step I have to
do myself (like logging in) in plain words.
```
