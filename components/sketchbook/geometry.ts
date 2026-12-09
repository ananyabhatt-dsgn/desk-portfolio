// The open sketchbook's measurements, in open-view px (× --u). One A5 page is 451 × 640,
// so 1 mm is 451 / 148 px. Taken from the Blender model (scripts/sketchbook_model.py), which
// stays the reference: holes 6.5 mm in from the spine edge, 24 of them 8.47 mm apart, a 1 mm
// steel wire, and the turned pages sitting half a hole apart higher up (the spiral is a
// screw, so a page moves along it as it turns over).

export const PW = 451; // page width
export const PH = 640; // page height
export const MM = PW / 148;
export const GAP = 1.54 * MM; // between the two stacks at the spine
export const HINGE = -GAP / 2; // the spiral's centre line, from the right page's spine edge
export const SHIFT = (8.47 / 2) * MM; // how much higher the left (turned) pages sit
export const HOLE_X = 6.5 * MM; // hole centres, in from the spine edge
export const HOLE_D = 4.2 * MM;
export const PITCH = 8.47 * MM;
export const HOLES = 24;
export const HOLE_Y0 = (PH - (HOLES - 1) * PITCH) / 2;
export const WIRE = 0.95 * MM;
export const CORNER = 1.2 * MM;
export const CURL = 0.9; // radians the free edge of a page lags behind at mid turn

// Layout C (8 Dec, chosen): the four stickers bunched low on the right, as on the model.
// Centre x, centre y, width (page px) and turn (degrees).
export const STICKERS = [
  { name: "created-with-human-intelligence", x: 196, y: 352, w: 176, r: -6 },
  { name: "no-ai-art", x: 316, y: 300, w: 112, r: 13 },
  { name: "proudly-made-human-intelligence", x: 130, y: 468, w: 142, r: 9 },
  { name: "no-ai-brain-power", x: 286, y: 468, w: 134, r: -4 },
] as const;
export const stickerSrc = (name: string) => `/sketchbook/cover/${name}.webp`;

// The area the turning page can reach, plus room for its shadow: the drawing surface
export const M = 48;
export const BOX = { x: -GAP - PW - M, y: -SHIFT - M, w: 2 * PW + GAP + 2 * M, h: PH + SHIFT + 2 * M };

// A CSS timing curve, cubic-bezier(x1, y1, x2, y2), as a function of time 0..1
export function bezier(x1: number, y1: number, x2: number, y2: number) {
  const at = (a: number, b: number, t: number) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t * t * b + t ** 3;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 28; i++) {
      const t = (lo + hi) / 2;
      if (at(x1, x2, t) < x) lo = t;
      else hi = t;
    }
    return at(y1, y2, (lo + hi) / 2);
  };
}

// A timing token from app/tokens.css: its length in ms and its curve
export function token(name: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  if (v.startsWith("cubic-bezier")) {
    const [a, b, c, d] = v.slice(13, -1).split(",").map(Number);
    return bezier(a, b, c, d);
  }
  return v.endsWith("ms") ? parseFloat(v) : parseFloat(v) * 1000;
}
export const durToken = (name: string) => token(name) as number;
export const easeToken = (name: string) => token(name) as (x: number) => number;
export const cssVar = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
