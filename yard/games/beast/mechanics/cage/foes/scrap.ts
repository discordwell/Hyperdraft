// SCP-1661 (2026-12-24): flying aircraft parts that take what a thing is built of. While one flies, half of every card's bars
// go with it, so he puts them away before he builds.

import type { Foe, FoeSelf } from "./foe.ts";

const KEY = "scrap";
/** Whether it is the first of its kind that is loose: only half goes, however many of them fly. */
const first = ({ s, uid, inside }: FoeSelf): boolean =>
  !inside && !Object.entries(s.foes ?? {}).some(([u, y]) => y.ask === KEY && Number(u) < uid && !s.inCage.includes(Number(u)));

export const scrap: Foe = {
  about: "Aircraft parts around one squid's eye. With people on board, it only takes what the plane can spare.",
  says: () => "While one is loose, it takes half of the bars you put up.",
  more: [
    "That is half of each card's bars, and you keep the odd one. It's only half, however many of them fly.",
    "The number on the card is what stays up.",
    "It leaves alone bars that no card puts up, and those a card sets up for a later turn. In the cage it takes nothing.",
  ],
  at: { barsPut: (x, { n, later }) => (later === true || !first(x) ? n : Math.ceil(n / 2)) },
  done: (x, { unbuilt }) => {
    const n = unbuilt?.[x.uid] ?? 0;
    if (n > 0) x.sign("strips", { bars: x.s.bars }, n);
  },
};
