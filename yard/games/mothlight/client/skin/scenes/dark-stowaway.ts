// Not built yet: only Pip over the sea.

import { POSES } from "../poses.ts";
import type { Scene } from "./scene.ts";

export const stowaway = (): Scene => ({
  eye: { at: [0, 1, 3.05], to: [0, 0.97, 0], up: 0.1, near: 1.52, upright: true },
  moon: { way: [-0.5, 0.62, -0.6], color: "#a9cfea", shine: 1.5 },
  over: "#3f6f9e", under: "#1a1016", dim: 0.6,
  pip: { at: [-0.06, 0, 0.02], tall: 1.62, as: POSES.warms, look: [6, 8], awake: true },
  marks: { gives: [0.02, 0.34, 0.95], from: [0.02, 0.4, 0.95] },
  pieces: [],
});
