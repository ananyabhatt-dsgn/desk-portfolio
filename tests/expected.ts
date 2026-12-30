// What must be on the site, written out by hand (30 Dec). The checks compare the site with its
// content, and the content with this list, so nothing can go missing by quietly leaving both.
// Adding something new never fails a check; taking something away on purpose means taking it
// off this list too.

export const DESK_OBJECTS = ["earphones", "folders", "idcard", "ipod", "lamp", "about", "specs", "sketchbook"];
export const PHONE_OBJECTS = ["folders", "idcard", "ipod", "lamp", "about"];

// The controls on the desk, by the name a screen reader says
export const DESK_CONTROLS = ["Projects", "Resume", "Explorations", "Open ID card", "Sketchbook", "Play music", "Turn lamp on", "About me"];
export const PHONE_CONTROLS = DESK_CONTROLS.filter((n) => n !== "Sketchbook");

// Every page in the folders: its address, and the least it holds
export const CASE_STUDIES = [
  { folder: "Projects", slug: "clinic-queue", title: "A queue everyone can see", pictures: 12, prototype: true, deck: true },
  { folder: "Projects", slug: "ims", title: "ims, insurance made simple", pictures: 14, prototype: true, deck: true },
  { folder: "Projects", slug: "sip-pause", title: "SIP pause", pictures: 8, prototype: false, deck: true },
  { folder: "Projects", slug: "mool-pachaan", title: "Mool Pachaan", pictures: 12, prototype: false, deck: true },
  { folder: "Explorations", slug: "brew", title: "BRU coffee rebranding", pictures: 10, prototype: false, deck: false },
  { folder: "Explorations", slug: "pickle-picker", title: "Pikl pick", pictures: 4, prototype: false, deck: false },
];
export const FOLDERS = ["Projects", "Resume", "Explorations"];

// The board's piles in story order, with how many pieces each holds
export const PILES: [string, number][] = [
  ["baby", 1],
  ["convent", 1],
  ["dps", 2],
  ["gbpiet", 6],
  ["dtu", 4],
  ["outdoors", 6],
  ["making", 8],
];
export const CLIPS = 3; // pieces that play

export const DRAWINGS = 31; // pages in the sketchbook

export const FILMS = ["look-up", "look-down"].flatMap((f) => ["", "-phone"].flatMap((p) => ["", "-night"].map((n) => `${f}${p}${n}.mp4`)));
