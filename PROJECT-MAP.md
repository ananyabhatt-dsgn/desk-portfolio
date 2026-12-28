# Ananya's portfolio: where everything lives

Live site: https://ananyabhatt.vercel.app (Vercel project "ananyabhatt")
Backup: private GitHub repo ananyabhatt-dsgn/desk-portfolio

## On this Mac (Documents/desk-portfolio)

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
- assets-source/render/room/: the Blender scenes (desk, objects, board; day, night and phone versions)
- assets-source/models/: 3D models used in the scenes
- assets-source/case-studies, half-baked, board-photos: source images
- source-photos/, class-work/: original photos and class files
- scripts/: render and image scripts
- docs/, CLAUDE.md: decisions and instructions for Claude Code

## Not in GitHub (too big or rebuildable)

- Files over 100 MB (GitHub's limit): see "Google Drive" below
- assets-source/render/out/ (1.4 GB): raw render output, rebuilt by re-rendering the Blender scenes
- node_modules, .next, .tools, screenshots: rebuilt automatically

## Google Drive: Portfolio backup / over 100 MB

- experiment/assets-source/render/blend/desk-3d.blend and desk-3d-ananya.blend (your 3D desk scenes)
- experiment/assets-source/models/: headphones, macbook, stand (downloaded models)

## Rules

- Save every change as a commit and push to GitHub at the end of each work session.
- New Blender files go in site/assets-source/render/room/ (scenes) or site/assets-source/models/ (models).
- Anything over 100 MB goes to the Google Drive folder and gets listed above.
