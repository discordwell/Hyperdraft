// Where the one that was beaten lies on the page after its hunt (skin/stops/fallen.ts draws it there): what is won comes out
// of it (reward.tsx), and the hunt's water is carried to it (turns-won.ts).

import type { Size } from "../../../packages/shell/src/game.ts";
import { goes } from "../skin/goes.ts";
import { beaten } from "../skin/stops/beaten.ts";
import { bank, besides, crest } from "../skin/stops/frame.ts";

/** Its middle and how long it is, in a window `w` by `h` of that page. */
export type Lies = { readonly x: number; readonly y: number; readonly long: number };

/** On its bank, a boss across the page, birds on top of the water; `aside`: beside the cards, on a phone. */
export function beatenAt(hunt: string, { w, h }: Size, phone: boolean, aside: boolean): Lies {
  const high = phone ? 700 : 1000, boss = hunt.startsWith("boss-"), own = beaten[hunt]?.who;
  const on = boss ? crest(high) - 0.18 : aside ? besides.bank - 0.07 : bank(high) - 0.05;
  return {
    x: Math.round(aside ? w - (besides.edge / high) * h : w / 2 + 0.05 * h),
    y: Math.round(h * (on - (goes(hunt) === "up" ? 0.22 : 0))),
    long: Math.round(((own?.[0]?.w ?? (boss ? 1100 : own === undefined ? 480 : 560)) * (phone ? 0.62 : 1) * h) / high),
  };
}
