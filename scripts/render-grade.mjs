// The colour grade every render goes through (shared by render-finish.mjs and
// render-calibrate.mjs, so the folder colour match always uses the same grade).
//   grade: the base grade (night uses it as is)
//   day:   the day look
// Contrast is applied to the colour only, never to the see-through edges and shadows.
const LIFT = 1.04; // all renders a touch brighter
const SAT = 1.15; // 1.38 until the exposure fix (30 Nov), which made it garish
const rgbLinear = (img, alpha, a, b) =>
  img.linear(alpha ? [a, a, a, 1] : a, alpha ? [b, b, b, 0] : b);

export const grade = (img, alpha = true) =>
  rgbLinear(img.modulate({ brightness: LIFT, saturation: SAT }), alpha, 1.08, -10);

// Day (30 Nov). Clean daylight: the warm cast of the render's sun taken out (less red, a
// little more blue). Then, Ananya: "use high contrast in the light mode so it doesn't look
// faded, as compared to the night mode, which looks very rich in colour": deeper darks,
// more contrast and richer colour, while staying bright.
const DAY_WB = [0.95, 1.0, 1.06];
export const day = (img, alpha = true) => {
  const balanced = grade(img, alpha)
    .modulate({ brightness: 1.08, saturation: 1.16 })
    .linear(alpha ? [...DAY_WB, 1] : DAY_WB, alpha ? [0, 0, 0, 0] : [0, 0, 0]);
  return rgbLinear(balanced, alpha, 1.16, -24);
};
