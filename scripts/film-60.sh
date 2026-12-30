# Renders the missing in-between frames and makes the eight 60 fps look films (30 Dec) into
# data/assets-source/render/out/film60. Safe to stop and run again: zsh scripts/film-60.sh
cd /Users/ananyabhatt/projects/desk-portfolio/site; B=/Applications/Blender.app/Contents/MacOS/Blender; O=$(seq -s, 1 2 57 | sed 's/,$//'); R=data/assets-source/render/out/room; NEW=$PWD/data/assets-source/render/out/film60; mkdir -p $NEW
one() { # name night phone tag
  env MODE=film NIGHT=$2 PHONE=$3 ONLY=$O $B -b --disable-autoexec -P scripts/render-room.py 2>&1 | grep -E "^frame (1|29|57)$|rror|missing"
  node scripts/film-60.mjs $1 || exit 1
  for d in up down; do FRAMES=$PWD/$R/$1-60-$d OUT=$NEW/look-$d$4.mp4 $B -b --disable-autoexec -P scripts/make-film.py 2>&1 | grep -E "^FILM|rror"; done
}
one look 0 0 ""; one look-night 1 0 -night; one look-phone 0 1 -phone; one look-phone-night 1 1 -phone-night; echo ALLDONE
