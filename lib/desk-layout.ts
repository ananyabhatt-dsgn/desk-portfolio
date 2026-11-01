// Desktop desk scene positions from docs/layout-data.md (1280 × 800 frame).
// x, y = top-left corner before rotation; rotation is around the centre,
// positive = clockwise; layer = stacking order (higher sits on top).

export type Placement = {
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  layer: number;
};

export const DESK = {
  earphones: { x: -30, y: 357, w: 199, h: 477, rotation: 8, layer: 2 }, // 199px wide, height from the cut-out
  folders: { x: 289, y: 286, w: 592, h: 456, rotation: -3, layer: 3 },
  idcard: { x: 60, y: 59, w: 208, h: 131, rotation: 7, layer: 4 },
  ipod: { x: 21, y: 550, w: 100, h: 223, rotation: 10, layer: 5 }, // 100px wide incl. sticker edge
  // The layout box is 962, -144, 488 wide, with a ~290px visible base. Our photo is framed
  // differently, so it is scaled to a 290px base and placed with the base centred where the
  // 488px box centres it (1206, 100). About 80% of the base shows; the arm runs off the top.
  lamp: { x: 938, y: -140, w: 415, h: 406, rotation: 0, layer: 6 },
  about: { x: 592, y: 21, w: 48, h: 48, rotation: 0, layer: 7 },
  hlY: { x: 985, y: 349, w: 244, h: 62, rotation: -45, layer: 2 },
  hlP: { x: 1042, y: 423, w: 244, h: 62, rotation: -45, layer: 2 },
  hlO: { x: 970, y: 434, w: 244, h: 62, rotation: -45, layer: 2 },
} satisfies Record<string, Placement>;
