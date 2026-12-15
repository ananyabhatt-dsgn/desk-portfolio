The notice board: the stages of your life from left to right, and what is pinned on each.
Claude keeps this file from what you say in chat; you don't need to edit it.
Photos go in content/board/photos (jpg, png or heic straight from the phone). Any number of them.

How it reads (for Claude):
  ## t1: Title          a stage, with its chalk title (TBD = left blank for now).
                        Each stage is one group on the board: it lifts and zooms as one.
  polaroid p1: photo.jpg | caption       a polaroid (photo optional until it exists)
  note n1: words                         an index card with handwriting
  sticky s1: words                       a sticky note (no pin), up to about 20 words
  a6 a1: picture.jpg | words             an A6 sheet: a printed picture, or words
Ids stay the same once given: places on the board are kept under them in lib/layout.json
(board section), arranged with the board editor (open the site with ?edit=1, look up).
A new piece with no place yet starts next to its stage's title.
---

## t1: TBD
polaroid pol1: | caption TBD
note note1: note TBD
polaroid pol2: | caption TBD

## t2: TBD
polaroid pol3: | caption TBD

## t3: TBD
note note2: note TBD
polaroid pol4: | caption TBD
