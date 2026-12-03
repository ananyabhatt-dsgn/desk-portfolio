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
  // The ID card badge case (8 Nov); its clip and coiled lanyard lie outside the box, up and right
  // Moved up and left on 3 Dec (was 62, 64) when the camera pulled back, so its lanyard no
  // longer lies across the Half baked folder
  idcard: { x: -30, y: 0, w: 143, h: 220, rotation: 6, layer: 4 },
  ipod: { x: 21, y: 550, w: 100, h: 213, rotation: 10, layer: 5 }, // 100px wide incl. sticker edge
  // The layout box is 962, -144, 488 wide, with a ~290px visible base. Our photo is framed
  // differently, so it is scaled to a 290px base and placed with the base centred where the
  // 488px box centres it (1206, 100). About 80% of the base shows; the arm runs off the top.
  lamp: { x: 932.8, y: -145.3, w: 424.7, h: 416, rotation: 0, layer: 6 },
  about: { x: 592, y: 21, w: 48, h: 48, rotation: 0, layer: 7 },
  // 180px long since 29 Nov (Ananya: shorter than the iPod and the ID card, as real ones
  // would be); the group drawn in around its old centre (1121, 433) by the same amount
  hlY: { x: 1021, y: 371, w: 180, h: 46, rotation: -45, layer: 2 },
  hlP: { x: 1063, y: 426, w: 180, h: 46, rotation: -45, layer: 2 },
  hlO: { x: 1010, y: 434, w: 180, h: 46, rotation: -45, layer: 2 },
  // Ananya's specs (3 Dec): black acetate frames folded, lenses up, half on the mat's right
  // edge. Decorative only, desktop only; 270px is 14 cm across at 19.4 px a cm
  specs: { x: 1040, y: 610, w: 270, h: 100, rotation: -8, layer: 2 },
} satisfies Record<string, Placement>;

// The lamp's clickable area: the round base only, not the empty corners of its image box.
// Centre and radius in scene px inside the lamp box (sticker edge included).
export const LAMP_BASE_HIT = { cx: 273.2, cy: 245.3, r: 148 };

// Mobile desk scene (docs/layout-data.md), 390 × 844 frame at 14.4 px/cm.
// The folder stack is the desktop stack turned 90° (tabs down the right edge) and scaled
// to 338 × 439: its box here is the landscape stack before turning, centred where the
// layout's 338 × 439 portrait box is (5, 286). The lamp's 362px box is filled the same
// way as on desktop: our photo scaled so the base is 362/488 of the desktop one (×0.7414).
export const MOBILE_SCALE = 14.4 / 19.4; // 0.7423, desk objects on the phone
export const LAMP_K = 362 / 488; // 0.7418, the lamp's photo on the phone

export const DESK_MOBILE = {
  folders: { x: 5 + 338 / 2 - 439 / 2, y: 286 + 439 / 2 - 338 / 2, w: 439, h: 338, rotation: 90, layer: 3 },
  idcard: { x: 118, y: 112, w: 143 * MOBILE_SCALE, h: 220 * MOBILE_SCALE, rotation: -5, layer: 4 },
  ipod: { x: 19, y: 83, w: 74, h: 157.6, rotation: 12, layer: 5 }, // 74px wide incl. sticker edge
  // box centre (330, 58) as in the layout's 362px box; base centre at 273.2, 245.3 × k
  lamp: { x: 330 - 273.2 * LAMP_K, y: 58 - 245.3 * LAMP_K, w: 424.7 * LAMP_K, h: 416 * LAMP_K, rotation: 0, layer: 6 },
  about: { x: 16, y: 20, w: 48, h: 48, rotation: 0, layer: 7 },
} satisfies Record<string, Placement>;

// Where the lamp's shade would be: the arm leaves the top edge near x 1100 heading up and
// left, so the shade sits just off screen there. Scene px. The light burst and the night
// glow start here.
export const LAMP_SHADE = { x: 1060, y: -40 };
export const LAMP_SHADE_MOBILE = { x: 290, y: -30 }; // phone px
