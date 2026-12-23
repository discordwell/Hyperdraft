// Where the one that was beaten lies on the page after its hunt (skin/stops/fallen.ts draws it there): what is won comes out
// of it (reward.tsx), and the hunt's water is carried to it (turns-won.ts).

import type { Size } from "../../../packages/shell/src/game.ts";
import { goes } from "../skin/goes.ts";
import { beaten } from "../skin/stops/beaten.ts";
import { bank, besides, crest } from "../skin/stops/frame.ts";

/** Its middle and how long it is, in a window `w` by `h` of that page. */
export type Lies = { readonly x: number; readonly y: number; readonly long: number };
/** The same on the page as it is drawn, 1000 high: from its middle across, and over the ground. */
export type Lain = { readonly x: number; readonly up: number; readonly long: number };

/** Under her on that page on a desk, where she has come to see (skin/stops/fallen.ts), for her plate. */
export function underHerAt(hunt: string, { w, h }: Size): { readonly x: number; readonly y: number } {
  const k = h / 1000, boss = hunt.startsWith("boss-");
  return boss ? { x: w > 1650 * k ? w / 2 - 690 * k : 128 * k, y: h * crest(1000) + 104 * k } : { x: w / 2 + (beaten[hunt]?.maren ?? -430) * k, y: h * bank(1000) + 70 * k };
}

/** On its bank, a boss across the page, birds on top of the water; `aside`: beside the cards, on a phone; `lain`: as it is drawn (board/size.ts `lainOn`), else about there. */
export function beatenAt(hunt: string, { w, h }: Size, phone: boolean, aside: boolean, lain: Lain | null = null): Lies {
  const high = phone ? 700 : 1000, boss = hunt.startsWith("boss-"), own = beaten[hunt]?.who;
  const ground = boss ? crest(high) : aside ? besides.bank : bank(high), middle = aside ? w - (besides.edge / high) * h : w / 2;
  const k = ((phone ? 0.62 : 1) * h) / high;
  if (lain !== null) return { x: Math.round(middle + lain.x * k), y: Math.round(h * ground - lain.up * k), long: Math.round(lain.long * k) };
  const on = ground - (boss ? 0.18 : aside ? 0.07 : 0.05);
  return {
    x: Math.round(middle + (aside ? 0 : 0.05 * h)),
    y: Math.round(h * (on - (goes(hunt) === "up" ? 0.22 : 0))),
    long: Math.round((own?.[0]?.w ?? (boss ? 1100 : own === undefined ? 480 : 560)) * k),
  };
}
