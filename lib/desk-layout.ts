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
  earphones: { x: -100, y: 150, w: 520, h: 740, rotation: 0, layer: 2 },
  folders: { x: 289, y: 286, w: 592, h: 456, rotation: -3, layer: 3 },
  // The ID card badge case (8 Nov); its clip and coiled lanyard lie outside the box, up and right
  // Moved up and left on 3 Dec (was 62, 64) when the camera pulled back, so its lanyard no
  // longer lies across the Half baked folder
  idcard: { x: -30, y: 0, w: 143, h: 220, rotation: 6, layer: 4 },
  // The music player (3 Dec): "MP3 Player" by Guy in a Poncho (CC BY), 4.9 x 7.4 cm at the
  // 1.25x size for objects with text; its plug stands out on the left
  ipod: { x: -13.5, y: 476.7, w: 94.9, h: 143.8, rotation: -20, layer: 5 },
  // The layout box is 962, -144, 488 wide, with a ~290px visible base. Our photo is framed
  // differently, so it is scaled to a 290px base and placed with the base centred where the
  // 488px box centres it (1206, 100). About 80% of the base shows; the arm runs off the top.
  lamp: { x: 932.8, y: -145.3, w: 424.7, h: 416, rotation: 0, layer: 6 },
  about: { x: 592, y: 21, w: 48, h: 48, rotation: 0, layer: 7 },
  // 180px long since 29 Nov (Ananya: shorter than the iPod and the ID card, as real ones
  // would be); the group drawn in around its old centre (1121, 433) by the same amount
  // Ananya's specs (3 Dec): black acetate frames folded, lenses up, half on the mat's right
  // edge. Decorative only, desktop only; 270px is 14 cm across at 19.4 px a cm
  specs: { x: 1040, y: 610, w: 270, h: 112, rotation: -8, layer: 2 },
} satisfies Record<string, Placement>;

// The lamp's clickable area (3 Dec, the wooden lamp at real size): one rounded strip from
// the middle of its base (scene 1310, -50, partly off the view) out along the arm to the
// middle of its shade (scene 1060, 265). In scene px inside the lamp box: the two end
// centres and the radius.
export const LAMP_HIT = { ax: 377.2, ay: 95.3, bx: 127.2, by: 410.3, r: 110 };
// On the phone the lamp is posed differently: its shade hangs straight down from the base
// toward the folders (base at phone 335, 5, bulb at 335, 143), so the strip runs down, clear of the ID card.
// Same box units as above (the whole lamp is scaled by --lamp-k on the phone).
export const LAMP_HIT_MOBILE = { ax: 280.0, ay: 173.8, bx: 280.0, by: 382.6, r: 110 };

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
  ipod: { x: 20.8, y: 108.4, w: 94.9 * MOBILE_SCALE, h: 143.8 * MOBILE_SCALE, rotation: 12, layer: 5 }, // the MP3 player at true size, centred where the iPod was
  // box centre (330, 58) as in the layout's 362px box; base centre at 273.2, 245.3 × k
  lamp: { x: 330 - 273.2 * LAMP_K, y: 58 - 245.3 * LAMP_K, w: 424.7 * LAMP_K, h: 416 * LAMP_K, rotation: 0, layer: 6 },
  about: { x: 16, y: 20, w: 48, h: 48, rotation: 0, layer: 7 },
} satisfies Record<string, Placement>;

// Where the lamp's shade is, in scene px: the light burst and the night glow start here.
export const LAMP_SHADE = { x: 1060, y: 265 }; // the wooden lamp's shade, at real size since 3 Dec
export const LAMP_SHADE_MOBILE = { x: 335, y: 160 }; // phone px, the posed shade (3 Dec)
