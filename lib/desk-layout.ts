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
  // The earphones of the MP3 player (3 Dec): one rendered image, not turned, its cable
  // running from the player's plug up past the remote to the buds
  // Layout editor (3 Dec): with the player, turned 23° and at 71%; the render carries both
  earphones: { x: -200, y: 244, w: 459, h: 694, rotation: 0, layer: 2 },
  folders: { x: 258, y: 296, w: 592, h: 456, rotation: -3, layer: 3 }, // Ananya's layout editor, 3 Dec
  // The ID card badge case (8 Nov); its clip and coiled lanyard lie outside the box, up and right
  // Moved up and left on 3 Dec (was 62, 64) when the camera pulled back, so its lanyard no
  // longer lies across the Half baked folder
  idcard: { x: -21, y: -9, w: 143, h: 220, rotation: 6, layer: 4 }, // layout editor, 3 Dec
  // The music player (3 Dec): "MP3 Player" by Guy in a Poncho (CC BY), 4.9 x 7.4 cm at the
  // 1.25x size for objects with text; its plug stands out on the left
  ipod: { x: -51.4, y: 528.1, w: 94.9, h: 143.8, rotation: -23, layer: 5 }, // layout editor, 3 Dec
  // The layout box is 962, -144, 488 wide, with a ~290px visible base. Our photo is framed
  // differently, so it is scaled to a 290px base and placed with the base centred where the
  // 488px box centres it (1206, 100). About 80% of the base shows; the arm runs off the top.
  // Layout editor, 3 Dec: moved up and right, turned 24° clockwise and 22% bigger. The renders
  // carry the turn and size; the box turns with them so the click strip follows.
  lamp: { x: 934.1 + 233, y: -333.1, w: 518.1, h: 507.5, rotation: 24, layer: 6 }, // 12 cm further right, 3 Dec (change list item 19)
  about: { x: 592, y: 21, w: 48, h: 48, rotation: 0, layer: 7 },
  // 180px long since 29 Nov (Ananya: shorter than the iPod and the ID card, as real ones
  // would be); the group drawn in around its old centre (1121, 433) by the same amount
  // Ananya's specs (3 Dec): black acetate frames folded, lenses up, half on the mat's right
  // edge. Decorative only, desktop only; 270px is 14 cm across at 19.4 px a cm
  specs: { x: 1063.2, y: 285, w: 245.7, h: 101.9, rotation: -14, layer: 2 }, // layout editor, 3 Dec: up by the lamp, 91%
} satisfies Record<string, Placement>;

// The lamp's clickable area (3 Dec, the minimal black lamp): one rounded strip from its wire
// frame's foot (scene 1250, 90) to the middle of its shade (scene 1110, 240). In scene px
// inside the lamp box: the two end centres and the radius.
// Since the layout editor (3 Dec) the lamp is 22% bigger, so the strip is too.
export const LAMP_HIT = { ax: 387.0, ay: 287.1, bx: 216.2, by: 470.1, r: 134.2 };
// On the phone the lamp faces straight down the desk toward the folders (frame at phone
// 335, 60, shade at 336, 175), so the strip runs down, clear of the ID card. Same box units as
// above (the whole lamp is scaled by --lamp-k on the phone).
export const LAMP_HIT_MOBILE = { ax: 280.0, ay: 221.0, bx: 282.0, by: 403.0, r: 108 };

// Mobile desk scene (docs/layout-data.md), 390 × 844 frame at 14.4 px/cm.
// The folder stack is the desktop stack turned 90° (tabs down the right edge) and scaled
// to 338 × 439: its box here is the landscape stack before turning, centred where the
// layout's 338 × 439 portrait box is (5, 286). The lamp's 362px box is filled the same
// way as on desktop: our photo scaled so the base is 362/488 of the desktop one (×0.7414).
export const MOBILE_SCALE = 14.4 / 19.4; // 0.7423, desk objects on the phone
export const LAMP_K = 362 / 488; // 0.7418, the lamp's photo on the phone

export const DESK_MOBILE = {
  folders: { x: 5 + 338 / 2 - 439 / 2, y: 286 + 439 / 2 - 338 / 2, w: 439, h: 338, rotation: 90, layer: 3 },
  idcard: { x: 7, y: 54, w: 143 * MOBILE_SCALE, h: 220 * MOBILE_SCALE, rotation: -5, layer: 4 }, // layout editor, 3 Dec
  ipod: { x: 10.8, y: 769.4, w: 94.9 * MOBILE_SCALE, h: 143.8 * MOBILE_SCALE, rotation: 12, layer: 5 }, // the MP3 player at true size, centred where the iPod was
  // box centre (330, 58) as in the layout's 362px box; base centre at 273.2, 245.3 × k
  lamp: { x: 193.3, y: -176, w: 424.7 * LAMP_K, h: 416 * LAMP_K, rotation: 41, layer: 6 }, // layout editor, 3 Dec: turned 41° clockwise
  about: { x: 156, y: -3, w: 48, h: 48, rotation: 0, layer: 7 }, // layout editor, 3 Dec
} satisfies Record<string, Placement>;

// Where the lamp's shade is, in scene px: the light burst and the night glow start here.
export const LAMP_SHADE = { x: 1066 + 233, y: 100.8 }; // the minimal lamp's shade (3 Dec), 12 cm right (item 19)
export const LAMP_SHADE_MOBILE = { x: 294.5, y: 121 }; // phone px, the minimal lamp's shade (3 Dec)
