// Written by games/only-skating/art/spans/bodies.test.ts: do not edit. How far each foe whose body is out of a file reaches
// left and right of his feet as he stands, in shares of his height, off that file.

import type { Span } from "./spans.ts";

export const REACHES: Readonly<Partial<Record<string, Span>>> = {
  brute: { left: 0.48, right: 0.42 },
  trooper: { left: 0.3, right: 0.31 },
  unpaid: { left: 0.3, right: 0.32 },
  sergeant: { left: 0.32, right: 0.34 },
  front_trooper: { left: 0.3, right: 0.32 },
  deep_trooper: { left: 0.3, right: 0.31 },
  bailiff_spin: { left: 0.27, right: 0.53 },
  bailiff_grind: { left: 0.26, right: 0.55 },
  bailiff_hands: { left: 0.26, right: 0.53 },
  bailiff_flip: { left: 0.26, right: 0.53 },
  rails_bailiff: { left: 0.26, right: 0.5 },
  attendant: { left: 0.19, right: 0.1 },
  crater_attendant: { left: 0.2, right: 0.11 },
  deep_attendant: { left: 0.19, right: 0.1 },
  mummer: { left: 0.35, right: 0.34 },
  oathless: { left: 0.39, right: 0.37 },
  framer: { left: 0.44, right: 0.48 },
  velvet: { left: 0.17, right: 0.36 },
  cook: { left: 0.54, right: 0.63 },
  lord: { left: 0.77, right: 0.38 },
  lord_collection: { left: 0.77, right: 0.39 },
  lord_deep: { left: 0.76, right: 0.38 },
  critic: { left: 0.36, right: 0.45 },
  knight: { left: 0.38, right: 0.29 },
  knight_captain: { left: 0.46, right: 0.32 },
  crawler: { left: 1.19, right: 0.71 },
  swarm_mother: { left: 0.82, right: 0.61 },
};
