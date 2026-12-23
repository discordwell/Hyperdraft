// Written by games/only-skating/art/spans/bodies.test.ts: do not edit. How far each foe whose body is out of a file reaches
// left and right of his feet as he stands, in shares of his height, off that file.

import type { Span } from "./spans.ts";

export const REACHES: Readonly<Partial<Record<string, Span>>> = {
  brute: { left: 0.49, right: 0.43 },
  trooper: { left: 0.3, right: 0.31 },
  unpaid: { left: 0.31, right: 0.31 },
  sergeant: { left: 0.35, right: 0.35 },
  front_trooper: { left: 0.27, right: 0.31 },
  deep_trooper: { left: 0.3, right: 0.32 },
  bailiff_spin: { left: 0.26, right: 0.53 },
  bailiff_grind: { left: 0.27, right: 0.52 },
  bailiff_hands: { left: 0.28, right: 0.58 },
  bailiff_flip: { left: 0.26, right: 0.49 },
  rails_bailiff: { left: 0.27, right: 0.53 },
  attendant: { left: 0.19, right: 0.11 },
  crater_attendant: { left: 0.17, right: 0.09 },
  deep_attendant: { left: 0.23, right: 0.11 },
  mummer: { left: 0.35, right: 0.34 },
  crawler: { left: 1.19, right: 0.72 },
  swarm_mother: { left: 0.91, right: 0.63 },
};
