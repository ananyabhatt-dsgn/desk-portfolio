// Notice board scene (docs/layout-data.md, desktop notice board; master doc items 18 to 20).
// 1280 × 800 frame at 13.11 px/cm. x, y = top-left corner before rotation; rotation is
// around the centre, positive = clockwise; layer = stacking order.
//
// The items are reusable pieces (master doc, Notice board scene). To add one, copy a line
// and change its place, turn and words. Any item can carry a pin; the red thread runs
// through every pinned item from left to right, recalculated from the pins.

export type BoardItem = {
  id: string;
  x: number;
  y: number;
  rotation: number; // keep within ±5°
  layer: number;
  pin?: boolean;
} & (
  | { kind: "polaroid"; caption: string; photo?: string } // photo: a file in public/, e.g. "/board/me.jpg"
  | { kind: "sticky"; text: string }
  | { kind: "sheet"; size: "index" | "a6"; text?: string; image?: string }
);

// Sizes in scene px (Notice board scene components, at 1.25× like small desk objects)
export const PIECE_SIZE = {
  polaroid: { w: 144, h: 175 },
  sticky: { w: 125, h: 125 },
  index: { w: 208, h: 125 },
  a6: { w: 172, h: 243 },
};

export const sizeOf = (item: BoardItem) =>
  item.kind === "sheet" ? PIECE_SIZE[item.size] : PIECE_SIZE[item.kind];

// Starting arrangement from the layout data. Words are placeholders until Ananya writes them.
export const BOARD_ITEMS: BoardItem[] = [
  { id: "pol1", kind: "polaroid", caption: "caption TBD", x: 131, y: 217, rotation: -4, layer: 3, pin: true },
  { id: "note1", kind: "sheet", size: "index", text: "note TBD", x: 179, y: 514, rotation: 3, layer: 3, pin: true },
  { id: "pol2", kind: "polaroid", caption: "caption TBD", x: 385, y: 280, rotation: 3, layer: 3, pin: true },
  { id: "pol3", kind: "polaroid", caption: "caption TBD", x: 577, y: 461, rotation: -5, layer: 4, pin: true },
  { id: "note2", kind: "sheet", size: "index", text: "note TBD", x: 804, y: 242, rotation: -3, layer: 3, pin: true },
  { id: "pol4", kind: "polaroid", caption: "caption TBD", x: 940, y: 503, rotation: 4, layer: 3, pin: true },
];

// Stage titles: where Ananya's handwritten titles will go (never thematic titles). Blank,
// so nothing is drawn yet.
export const STAGE_TITLES = [
  { id: "t1", x: 116, y: 178, rotation: -3 },
  { id: "t2", x: 572, y: 417, rotation: -2 },
  { id: "t3", x: 796, y: 199, rotation: -2 },
];

export const BOARD = {
  board: { x: 50, y: 20, w: 1180, h: 747, frame: 48 }, // 90 × 57 cm, wooden frame
  deskStrip: { y: 774, h: 26 }, // the desk's far edge along the bottom (runs on down in taller windows)
  // Board lamp: front view, 377px wide (436 × 674 photo), standing on the desk strip
  lamp: { x: 974, y: 289, w: 377, h: 583, rotation: 1, layer: 40 },
  back: { x: 616, y: 748, w: 48, h: 48, rotation: 0, layer: 41 },
  // Phone: pinned bottom left of the screen (16, 782 in the 390 × 844 frame), in board
  // units (the board's 800px height fills the phone's 844)
  backPhone: { x: 16 / 1.055, y: 782 / 1.055, w: 48, h: 48, rotation: 0, layer: 41 },
};

// Where the board lamp's shade opens (scene px): the warm pool of light centres here
export const BOARD_LAMP_SHADE = { x: 1070, y: 480 };

// The pin sits near the top centre of its item, turned with it
export const PIN_INSET = 13;
export function pinPosition(item: BoardItem) {
  const { w, h } = sizeOf(item);
  const a = (item.rotation * Math.PI) / 180;
  const dy = -h / 2 + PIN_INSET;
  return { x: item.x + w / 2 - dy * Math.sin(a), y: item.y + h / 2 + dy * Math.cos(a) };
}
