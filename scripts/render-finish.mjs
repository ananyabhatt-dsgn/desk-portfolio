// Rendered-images test (29 Nov): turns Blender's renders (assets-source/render/out) into
// the site's images (public/render). The leaf light is shaped into one patch, as if a
// tree outside a window at the top right breaks up the sun, strongest there and fading
// toward the middle of the desk, then tinted so leaf shadows are a warm grey.
// Usage: node scripts/render-finish.mjs
import sharp from "sharp";

const root = new URL("../", import.meta.url).pathname;
const src = root + "assets-source/render/out/";
const out = root + "public/render/";

const LIFT = 1.04; // the renders a touch brighter, all by the same amount, closer to the site's daylight
// Ananya, 29 Nov: "more vibrant, it looks faded": richer colour and a little more contrast
const SAT = 1.15; // 1.38 until the exposure fix (30 Nov), which made it garish
// contrast on the colour only, never on the see-through edges and shadows
const grade = (img, alpha = true) => img.modulate({ brightness: LIFT, saturation: SAT }).linear(alpha ? [1.08, 1.08, 1.08, 1] : 1.08, alpha ? [-10, -10, -10, 0] : -10);
// Day (30 Nov, Ananya: "daytime when the entire room is lit and bright rather than
// yellowish", after the Oryzo reference): clean daylight, a touch brighter, the warm cast of
// the render's sun taken out (less red, a little more blue)
const DAY_WB = [0.95, 1.0, 1.06];
const day = (img, alpha = true) =>
  grade(img, alpha).modulate({ brightness: 1.11 }).linear(alpha ? [...DAY_WB, 1] : DAY_WB, alpha ? [0, 0, 0, 0] : [0, 0, 0]);
await day(sharp(src + "bg.png").removeAlpha(), false).webp({ quality: 86 }).toFile(out + "bg.webp");
await day(sharp(src + "lamp.png")).webp({ quality: 88, alphaQuality: 90 }).toFile(out + "lamp.webp");

// ---------- the day light (30 Nov, third pass) ----------
// Ananya: the sun should come in low and sideways through a window beside the desk, not
// from overhead. So the light map is drawn as that window would cast it: two slanted panes
// of sunlight stretching across the desk from the right, the window frame (the bar between
// the panes and a cross bar) as soft straight shadows through them, and leaves from a plant
// outside the window stretched along the light. Where the sun lands the desk is fully lit;
// everywhere else it has the room's softer daylight; the frame and leaf shadows are no
// darker than that shade, as in a real room. Kept gentle over the folder stack.
const W = 3120, H = 1650, PX = 1.5; // the images cover scene x -400 to 1680, y 0 to 1100
const D = [-1, 0.3]; // the light's direction across the desk, scene px (from the right, a little down)
const dl = Math.hypot(...D), dx = D[0] / dl, dy = D[1] / dl;
const px = -dy, py = dx; // across the light
const ORIGIN = [1720, 230]; // where the window's centre line enters the view
const pt = (along, across) => [ORIGIN[0] + dx * along + px * across, ORIGIN[1] + dy * along + py * across];
const poly = (pts) => `<polygon points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ")}"/>`;
const pane = (a0, a1, c0, c1) => poly([pt(a0, c0), pt(a1, c0), pt(a1, c1), pt(a0, c1)]);
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const between = (a, b) => a + (b - a) * rnd();
const leafD = (L, Wd, bend) =>
  `M0 0 C${L * 0.28} ${-Wd} ${L * 0.72} ${-Wd * 0.85 + bend} ${L} ${bend} C${L * 0.72} ${Wd * 0.85 + bend} ${L * 0.28} ${Wd} 0 0Z`;
const branch = (x, y, dir, steps) => {
  const parts = [];
  const pts = [[x, y]];
  for (let k = 0; k < steps; k++) {
    dir += between(-0.25, 0.25);
    x += Math.cos(dir) * between(26, 36);
    y += Math.sin(dir) * between(26, 36);
    pts.push([x, y]);
    for (const side of [1, -1]) {
      if (rnd() < 0.25) continue;
      const L = between(46, 84);
      const a = ((dir + side * between(0.5, 1.0)) * 180) / Math.PI;
      parts.push(`<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})" d="${leafD(L, L * between(0.28, 0.4), side * between(1, 5))}"/>`);
    }
  }
  parts.push(`<polyline points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="#000" stroke-width="3" stroke-linecap="round"/>`);
  return parts.join("");
};
// the leaves are stretched along the light, as low sun stretches every shadow
const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
const stretch = (inner, cx, cy) =>
  `<g transform="translate(${cx} ${cy}) rotate(${ang}) scale(2.1 1) rotate(${-ang}) translate(${-cx} ${-cy})">${inner}</g>`;
const leaves = [
  stretch(branch(1700, 40, Math.PI * 0.95, 9) + branch(1700, 120, Math.PI * 1.08, 7), 1650, 90),
  stretch(branch(1700, 440, Math.PI * 1.02, 8), 1650, 450),
  stretch(branch(1700, 700, Math.PI * 0.9, 6), 1650, 700),
  // further into the light: the shadows of branches higher up, falling across the mat
  stretch(branch(1480, 160, Math.PI * 1.0, 8), 1400, 170),
  stretch(branch(1420, 470, Math.PI * 0.97, 7), 1340, 470),
].join("");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="-400 0 2080 1100">
  <rect x="-400" y="0" width="2080" height="1100" fill="#000"/>
  <g fill="#fff">
    ${pane(-60, 1850, -440, -22)}
    ${pane(-60, 1850, 22, 430)}
  </g>
  <g fill="#000">
    ${pane(820, 880, -360, 340)}
    ${leaves}
  </g>
</svg>`;
// soft edges: the panes' far ends blur the most, as the light travels further
const sunRaw = await sharp(Buffer.from(svg)).greyscale().blur(7).raw().toBuffer();
const sunFar = await sharp(Buffer.from(svg)).greyscale().blur(16).raw().toBuffer();
const smooth = (e0, e1, v) => { const t = Math.max(0, Math.min(1, (v - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
// 30 Nov (Ananya's Oryzo desk reference): sun and shade need real contrast to read as
// daytime. Shade a clear step darker; where the sun lands, a warm-white lift (sun.webp)
const ROOM = [0.74, 0.74, 0.77]; // where the sun doesn't reach: the room's softer, slightly cool daylight
const LIFT_SUN = [255, 246, 228]; // warm white, not orange
const light = Buffer.alloc(W * H * 3), lift = Buffer.alloc(W * H * 3);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const sx = x / PX - 400, sy = y / PX;
    const along = (sx - ORIGIN[0]) * dx + (sy - ORIGIN[1]) * dy;
    const t = smooth(300, 1500, along); // further from the window: softer edges, fainter sun
    const i = y * W + x;
    let sun = ((1 - t) * sunRaw[i] + t * sunFar[i]) / 255;
    sun *= 1 - 0.5 * smooth(1000, 1750, along);
    // gentle over the folder stack (scene x 300 to 890, y 270 to 760)
    const inStack = smooth(-60, 60, Math.min(sx - 300, 890 - sx, sy - 270, 760 - sy));
    const o = i * 3;
    for (let c = 0; c < 3; c++) {
      const v = ROOM[c] + (1 - ROOM[c]) * sun;
      light[o + c] = Math.round(255 * (v + (1 - v) * 0.55 * inStack));
      // soft-light: mid grey changes nothing; brighter and a touch warm where the sun lands,
      // so sunlit wood and mat glow without their darks going hazy
      lift[o + c] = Math.round(128 + (LIFT_SUN[c] - 128) * sun * 0.3);
    }
  }
}
await sharp(light, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 82 }).toFile(out + "light.webp");
await sharp(lift, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 82 }).toFile(out + "sun.webp");
// Part 2: the objects, each on its own see-through image
const objects = ["ipod", "earphones", "badge-strap", "badge-case"];
for (let i = 0; i < 4; i++) objects.push(`folder-${i}-back`, `folder-${i}-cover`);
for (const f of objects) {
  await day(sharp(src + f + ".png")).webp({ quality: 88, alphaQuality: 90 }).toFile(out + f + ".webp");
}

// Night renders (30 Nov): the same pictures with the lamp on, when they exist
import { existsSync } from "node:fs";
for (const f of ["bg", "lamp", ...objects]) {
  const night = src + f + "-night.png";
  if (!existsSync(night)) continue;
  const img = f === "bg" ? grade(sharp(night).removeAlpha(), false) : grade(sharp(night));
  await img.webp({ quality: f === "bg" ? 86 : 88, alphaQuality: 90 }).toFile(out + f + "-night.webp");
}
