# Ananya's portfolio: where everything lives

Live site: https://ananyabhatt.vercel.app (Vercel project "ananyabhatt")
GitHub: public repo ananyabhatt-dsgn/desk-portfolio (code, content and docs)

## On this Mac (projects/desk-portfolio)

| Folder | What it is | GitHub branch |
| --- | --- | --- |
| site/ | The live website. Deploys to Vercel from here. | main |
| sketchbook/ | Sketchbook work, a second working copy of the same project | sketchbook |
| experiment/ | Live three.js desk experiment (30 Nov), not shipped | experiment |
| desk-portfolio-starter-pack-graveyard/ | Old docs archived during a clean-up (15 Dec) | not backed up |

Old visual tests live as branches only: test/direction-1-colours, test/rendered, test/route-1-illustrated, test/route-2-collage, test/route-base.

## Inside site/

- app/, components/, lib/: the website code
- content/: case studies, half baked, board text
- public/: what the website serves (rendered desk pictures in public/render)
- public/o/: small copies of every picture, made by themselves from public/ and content/ (scripts/optimise-images.mjs, build-content.mjs). Never edit these; change the original
- app/data/: serves folder and case study words only when someone opens them
- data/: everything the site doesn't need to run (30 Dec). On this Mac only, git ignores it.
- data/assets-source/render/room/: the Blender scenes (desk, objects, board; day, night and phone versions)
- data/assets-source/models/: 3D models used in the scenes
- data/assets-source/case-studies, half-baked, board-photos: source images
- data/source-photos/, data/class-work/: original photos and class files
- scripts/: render and image scripts
- docs/, CLAUDE.md: decisions and instructions for Claude Code

## Tests

Automatic checks (tests/, 30 Dec) that open the site like a visitor and make sure nothing went missing, every step still works, and the pages stay light. Claude runs them after every change and before anything goes online.

- `npm test`: builds the site, starts it on port 3100, checks it, stops it. It rebuilds the site's files, so stop any other copy running from this folder first.
- `BASE_URL=http://localhost:3000 npm test`: checks a site that is already running.
- After a failure, `npx playwright show-report` shows what was on screen.
- tests/expected.ts lists by name everything that must be there. Adding something never fails a check; when Ananya takes something away on purpose, take it off that list too.
- On a new computer, run `npx playwright install` once, for the test browsers.

## Not in GitHub

- data/ (30 Dec): Blender scenes, models, source images, original photos, class files. The Blender scenes, models and source-photos were copied to Google Drive (source-files-for-drive) on 30 Dec; older versions are in the GitHub history.
- Files over 100 MB (GitHub's limit): see "Google Drive" below
- data/assets-source/render/out/ (1.4 GB): raw render output, rebuilt by re-rendering the Blender scenes
- node_modules, .next, .tools, screenshots: rebuilt automatically

## Google Drive: Portfolio backup / over 100 MB

- experiment/assets-source/render/blend/desk-3d.blend and desk-3d-ananya.blend (your 3D desk scenes)
- experiment/assets-source/models/: headphones, macbook, stand (downloaded models)

## Rules

- Save every change as a commit and push to GitHub at the end of each work session.
- New Blender files go in site/data/assets-source/render/room/ (scenes) or site/data/assets-source/models/ (models).
- Anything over 100 MB goes to the Google Drive folder and gets listed above.
