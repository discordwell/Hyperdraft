// The one look every picture shares: camera, light, keyline.
import type { Camera, KeylineStyle, Lighting } from "./render.ts";

export const FIGURE_CAMERA: Omit<Camera, "px"> = { turn: 34, pitch: 14, ss: 4 };

export const LIGHT: Lighting = {
  sky: [0.5, 0.58, 0.72], // cold moonlit ambient from above
  ground: [0.26, 0.31, 0.38], // dim blue-green bounce from below
  lights: [
    { dir: [-0.45, 0.85, 0.3], rgb: [0.36, 0.42, 0.52] }, // moon, high behind-left
    { dir: [0.85, 0.2, 0.5], rgb: [0.38, 0.27, 0.15] }, // the one warm light, low front-right
  ],
  ao: 0.42,
};

export const KEYLINE: KeylineStyle = {
  rgb: [0.06, 0.08, 0.14],
  outer: 2.2,
  inner: 1.1,
  crease: 1.4,
};
