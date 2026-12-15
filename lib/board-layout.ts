// Notice board scene (docs/layout-data.md, desktop notice board; master doc items 18 to 20).
// 1280 × 800 frame at 13.11 px/cm. x, y = top-left corner before rotation; rotation is
// around the centre, positive = clockwise; layer = stacking order.
//
// Since 15 Dec the pieces come from two places, joined here by id:
//   content/board/board.md   the stages and what is pinned on each, in Ananya's words, with
//                            photos in content/board/photos (read by scripts/build-content.mjs)
//   lib/layout.json, board   where each stage title and piece sits (the one layout file),
//                            arranged with the board editor (?edit=1 on the board)
// Each stage is one cluster: its pieces lift and zoom as one group.

import CONTENT from "./content.generated.json";
import LAYOUT from "./layout.json";

export type BoardItem = {
  id: string;
  x: number;
  y: number;
  rotation: number; // keep within ±5°
  layer: number;
  pin?: boolean;
  cluster?: string; // items with the same name form one group (since 15 Dec: the stage)
} & (
  | { kind: "polaroid"; caption: string; photo?: string } // photo: a file in public/, e.g. "/content/board/me.webp"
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

export type PiecePlace = { x: number; y: number; rotation: number; layer: number };
export type TitlePlace = { x: number; y: number; rotation: number };
export type BoardPlaces = { titles: Record<string, TitlePlace>; pieces: Record<string, PiecePlace> };

type Piece = { id: string; kind: "polaroid" | "index" | "sticky" | "a6"; stage: string; text: string; photo?: string };
const BOARD_CONTENT = (CONTENT as unknown as { board?: { stages: { id: string; title: string }[]; pieces: Piece[] } }).board ?? {
  stages: [],
  pieces: [],
};
export const BOARD_PLACES: BoardPlaces = {
  titles: LAYOUT.board?.titles ?? {},
  pieces: LAYOUT.board?.pieces ?? {},
};

// The pieces at their places (a piece without one is left out until the content build gives
// it a starting place). Sticky notes stick without a pin; everything else carries one.
export function boardItems(places: BoardPlaces = BOARD_PLACES): BoardItem[] {
  return BOARD_CONTENT.pieces.flatMap((p): BoardItem[] => {
    const at = places.pieces[p.id];
    if (!at) return [];
    const base = { id: p.id, ...at, cluster: p.stage, pin: p.kind !== "sticky" };
    if (p.kind === "polaroid") return [{ ...base, kind: "polaroid", caption: p.text, photo: p.photo }];
    if (p.kind === "sticky") return [{ ...base, kind: "sticky", text: p.text }];
    return [{ ...base, kind: "sheet", size: p.kind, text: p.text || undefined, image: p.photo }];
  });
}
export const BOARD_ITEMS = boardItems();

// Stage titles: chalk in Ananya's handwriting, naming a life stage (a place or a time, never a
// theme). A stage whose title is still TBD draws nothing.
export type StageTitle = TitlePlace & { id: string; text: string };
export function stageTitles(places: BoardPlaces = BOARD_PLACES): StageTitle[] {
  return BOARD_CONTENT.stages.flatMap((s) => {
    const at = places.titles[s.id];
    return at ? [{ id: s.id, text: s.title, ...at }] : [];
  });
}
export const STAGE_TITLES = stageTitles();

export const BOARD = {
  // About 88 × 57 cm since 4 Dec: inside the screen with wall to its left, its right edge
  // under the left half of the lamp (it was 120 cm from x -343, running off the left)
  board: { x: 30, y: 20, w: 1150, h: 747, frame: 48 }, // wooden frame
  deskStrip: { y: 774, h: 26 }, // the desk's far edge along the bottom (runs on down in taller windows)
  // Board lamp: since 3 Dec the desk's own black lamp, seen from the front where it stands
  // in the one room (scripts/render-room.py MODE=board, assets-source/render/room/board-view.json)
  lamp: { x: 1027, y: 178, w: 325, h: 656, rotation: 0, layer: 40 }, // 12 cm right since 3 Dec (item 19)
  // On the phone, the phone desk's lamp seen from where the phone's film ends (filled in from
  // assets-source/render/room/board-view-phone.json)
  lampPhone: { x: 360, y: 290, w: 251, h: 541, rotation: 0, layer: 40 },
  back: { x: 616, y: 748, w: 48, h: 48, rotation: 0, layer: 41 },
  // Phone: pinned bottom left of the screen (16, 782 in the 390 × 844 frame), in board
  // units (the board's 800px height fills the phone's 844)
  backPhone: { x: 16 / 1.055, y: 782 / 1.055, w: 48, h: 48, rotation: 0, layer: 41 },
};

// Where the board lamp's shade opens (scene px): the warm pool of light centres here
export const BOARD_LAMP_SHADE = { x: 1077, y: 383 }; // the black lamp's shade (3 Dec, 12 cm right)
export const BOARD_LAMP_SHADE_PHONE = { x: 413, y: 475 }; // on the phone (board-view-phone.json)

// The pin sits near the top centre of its item, turned with it
export const PIN_INSET = 13;
export function pinPosition(item: BoardItem) {
  const { w, h } = sizeOf(item);
  const a = (item.rotation * Math.PI) / 180;
  const dy = -h / 2 + PIN_INSET;
  return { x: item.x + w / 2 - dy * Math.sin(a), y: item.y + h / 2 + dy * Math.cos(a) };
}

// The clusters in thread order (left to right by pin), each with its items and the box
// around them on the board (rotation included)
export type Cluster = { id: string; items: BoardItem[]; box: { x: number; y: number; w: number; h: number } };

export function boardClusters(items: BoardItem[] = BOARD_ITEMS): Cluster[] {
  const groups = new Map<string, BoardItem[]>();
  for (const item of items) {
    const id = item.cluster ?? item.id;
    groups.set(id, [...(groups.get(id) ?? []), item]);
  }
  const clusters = [...groups].map(([id, members]) => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const item of members) {
      const { w, h } = sizeOf(item);
      const a = (item.rotation * Math.PI) / 180;
      const hw = (Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a))) / 2;
      const hh = (Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a))) / 2;
      const cx = item.x + w / 2;
      const cy = item.y + h / 2;
      x0 = Math.min(x0, cx - hw);
      y0 = Math.min(y0, cy - hh);
      x1 = Math.max(x1, cx + hw);
      y1 = Math.max(y1, cy + hh);
    }
    const pinned = members.find((m) => m.pin);
    const order = pinned ? pinPosition(pinned).x : (x0 + x1) / 2;
    return { id, items: members, box: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, order };
  });
  return clusters.sort((a, b) => a.order - b.order).map(({ id, items, box }) => ({ id, items, box }));
}
