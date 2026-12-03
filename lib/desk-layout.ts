// Desktop desk scene positions from docs/layout-data.md (1280 × 800 frame).
// x, y = top-left corner before rotation; rotation is around the centre,
// positive = clockwise; layer = stacking order (higher sits on top).

import LAYOUT from "./layout.json";

export type Placement = {
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  layer: number;
};

// Since 4 Dec every place comes from the one layout file, lib/layout.json, which the
// Blender scripts read too (docs/one-room-plan.md). The notes on each object's place are in
// docs/layout-data.md and the change list.
const { _about: _deskNote, ...deskPlaces } = LAYOUT.desk;
export const DESK = deskPlaces satisfies Record<string, Placement>;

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

const { _about: _phoneNote, ...phonePlaces } = LAYOUT.deskPhone;
export const DESK_MOBILE = phonePlaces satisfies Record<string, Placement>;

// Where the lamp's shade is, in scene px: the light burst and the night glow start here.
export const LAMP_SHADE = { x: 1066 + 233, y: 100.8 }; // the minimal lamp's shade (3 Dec), 12 cm right (item 19)
export const LAMP_SHADE_MOBILE = { x: 294.5, y: 121 }; // phone px, the minimal lamp's shade (3 Dec)
