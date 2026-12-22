/** The light things are drawn in. Colours are of light, not of paint: they multiply what they fall on. */
export const DAY = {
  sun: { from: [-0.55, 1, -0.75], c: [1.5, 1.36, 1.1], soft: 0.1 },
  sky: [0.62, 0.78, 1.0], level: [0.62, 0.68, 0.72], ground: [0.36, 0.4, 0.34], bounce: [0.2, 0.2, 0.2],
  cave: [0.2, 0.21, 0.36], exposure: 0.92,
};
/** The same day over the whole world, a little lower, so that what stands in it is brighter than its ground. */
export const DAYLIGHT = { ...DAY, sun: { ...DAY.sun, c: [1.32, 1.22, 1.02] }, exposure: 0.8 };
export const NIGHT = {
  sun: { from: [0.5, 1, -0.5], c: [0.12, 0.2, 0.38], soft: 0.1 },
  sky: [0.07, 0.11, 0.24], level: [0.06, 0.09, 0.2], ground: [0.03, 0.05, 0.1], bounce: [0.02, 0.03, 0.07],
  cave: [0.06, 0.06, 0.15], exposure: 1.15, lamps: false,
};
export const TORCH = {
  sun: { from: [0.5, 1, -0.5], c: [0.1, 0.14, 0.24], soft: 0.1 },
  sky: [0.2, 0.19, 0.24], level: [0.24, 0.2, 0.2], ground: [0.16, 0.12, 0.1], bounce: [0.16, 0.12, 0.08],
  cave: [0.2, 0.17, 0.2], exposure: 1.1, lampReach: 40,
};
