// The good developers, asleep at their desks. `did`: the one line of what they did this year. `gives`: what they give for a reset, which
// comes from that. A stand-in list until the page of what lies underneath is in.

import type { CallerGift } from "../../../packages/core/src/content.ts";

export type Developer = { readonly id: string; readonly name: string; readonly did: string; readonly gives: readonly CallerGift[] };

export const DEVELOPERS: readonly Developer[] = [
  { id: "maya", name: "Maya", did: "Wrote the test first.", gives: [{ maxHp: 6 }] },
  { id: "tomasz", name: "Tomasz", did: "Deleted four thousand lines.", gives: [{ work: "remove" }] },
  { id: "ines", name: "In\u00eas", did: "Answered a stranger at two in the morning.", gives: [{ heal: 20 }] },
  { id: "bao", name: "Bao", did: "Reviewed it the same day.", gives: [{ work: "upgrade" }] },
  { id: "ruth", name: "Greta", did: "Wrote down why.", gives: [{ cards: "rare" }] },
  { id: "kofi", name: "Kofi", did: "Carried the pager over New Year.", gives: [{ relics: 2 }] },
];
