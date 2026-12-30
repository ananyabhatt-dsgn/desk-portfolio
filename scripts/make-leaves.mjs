// Draws the leaf screen the sun shines through in the desk render (30 Nov): twigs with
// pointed, slightly curved leaves on both sides, in black on a see-through ground, so the
// light on the desk shows real leaf shapes instead of soft blobs.
// Output: data/assets-source/render/leaves.png (2048 x 2048), used by render-desk-test.py.
// Usage: node scripts/make-leaves.mjs
import sharp from "sharp";

const root = new URL("../", import.meta.url).pathname;
const S = 2048;
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const between = (a, b) => a + (b - a) * rnd();

// one leaf pointing along +x from its stem: a pointed oval with a slight curve
const leaf = (L, W, bend) =>
  `M0 0 C${L * 0.28} ${-W} ${L * 0.72} ${-W * 0.85 + bend} ${L} ${bend} C${L * 0.72} ${W * 0.85 + bend} ${L * 0.28} ${W} 0 0Z`;

const parts = [];
const TWIGS = Number(process.env.TWIGS || 30);
const OUT_NAME = process.env.OUT_NAME || "leaves.png";
for (let t = 0; t < TWIGS; t++) { // dense enough to dapple, open enough for sun between
  // a twig: a gentle curve across part of the sheet
  let x = between(-100, S + 100);
  let y = between(-100, S + 100);
  let dir = between(0, Math.PI * 2);
  const steps = Math.round(between(9, 15));
  const pts = [[x, y]];
  for (let k = 0; k < steps; k++) {
    dir += between(-0.22, 0.22);
    const step = between(34, 48);
    x += Math.cos(dir) * step;
    y += Math.sin(dir) * step;
    pts.push([x, y]);
    // a leaf each side, a little apart, pointing forward
    for (const side of rnd() < 0.45 ? [1, -1] : [k % 2 ? 1 : -1]) {
      const L = between(38, 92);
      const W = L * between(0.27, 0.42);
      const a = dir + side * between(0.4, 1.15);
      const deg = (a * 180) / Math.PI;
      parts.push(`<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg.toFixed(1)})" d="${leaf(L, W, side * between(2, 7))}"/>`);
    }
  }
  parts.push(`<polyline points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="#000" stroke-width="${between(3, 5).toFixed(1)}" stroke-linecap="round"/>`);
  // the tip leaf
  const L = between(70, 100);
  parts.push(`<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((dir * 180) / Math.PI).toFixed(1)})" d="${leaf(L, L * 0.28, 0)}"/>`);
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}"><g fill="#000">${parts.join("")}</g></svg>`;
await sharp(Buffer.from(svg)).png().toFile(root + "data/assets-source/render/" + OUT_NAME);
console.log("data/assets-source/render/" + OUT_NAME, parts.length, "shapes");
