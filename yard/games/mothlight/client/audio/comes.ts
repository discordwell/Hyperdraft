// An act's keeper comes: the sea holds its breath, one bell sounds from under it, and the water lets go of something
// large (skin/rise.ts). The keeper's own voice is heard over it, and its music begins as its name goes small.

import type { AudioSound } from "../../../../packages/shell/src/game.ts";
import { bell, bubble, fx, hz, room, slosh, thud, warmth } from "./kit.ts";

export const COMING = {
  "keeper.bell": fx("effects", 2180, -3, 1, (s) =>
    room(s, 2.0, 900, -3, (d) => {
      bell(d, 0, hz("D3"), 2.6, 0.9, 3.5);
      thud(d, 0, 66, 0.9, 0.35);
      warmth(d, 0.03, hz("D2"), 0.05, 2.0, 0.4);
    }),
  ),
  "keeper.rises": fx("effects", 2200, -3, 1, (s) =>
    room(s, 1.6, 1200, -7, (d) => {
      for (let i = 0; i < 12; i++) bubble(d, i * 0.03 * d.between(0.7, 1.3), d.between(150, 420), 0.16);
      thud(d, 0.05, 60, 1.0, 0.8);
      slosh(d, 0.08, 1.0, 260, 1150, 1.4, 6);
      // What it brought up with it runs off it again.
      slosh(d, 0.75, 1.2, 1300, 420, 0.7, 12);
    }),
  ),
} satisfies Record<string, AudioSound>;
