// The last ships of an act that have sounds of their own: one of three is drawn for a run and stands on its chart from the first step on, so only its sounds are drawn, and not those of
// the other two (asked for so, 2026-12-23). What each of them has is in a file of its own; the board says when (client/fight/voice.ts).

import { APPEAL } from "./appeal.ts";
import { CAPSTAN } from "./capstan.ts";
import type { Drawn } from "./flesh.ts";
import { HARROW } from "./harrow.ts";
import { MUSTER } from "./muster.ts";
import { ORCHARD } from "./orchard.ts";

export const BOSSES = { ...HARROW, ...MUSTER, ...CAPSTAN, ...ORCHARD, ...APPEAL } as const satisfies Record<string, Drawn>;
export type Its = keyof typeof BOSSES;
const all = (of: Readonly<Record<string, Drawn>>): readonly Its[] => Object.keys(of) as Its[];

/** By its kind: every sound that is its own. */
const OWN: Readonly<Record<string, readonly Its[]>> = { usualChannels: all(HARROW), muster: all(MUSTER), capstan: all(CAPSTAN), orchard: all(ORCHARD), appeal: all(APPEAL) };
export const ownOf = (kind: string): readonly Its[] => OWN[kind] ?? [];

/** What is heard as one comes, and as it breaks; `off`: so long after that her voices may close, for until then there is something to hear, in ms. */
export type Moments = { readonly comes: Its; readonly breaks: Its; readonly off: number };
const MOMENTS: Readonly<Record<string, Moments>> = {
  muster: { comes: "muster.comes", breaks: "muster.last", off: 2700 },
  capstan: { comes: "capstan.comes", breaks: "capstan.breaks", off: 1900 },
  orchard: { comes: "orchard.comes", breaks: "orchard.breaks", off: 1500 },
  appeal: { comes: "appeal.comes", breaks: "appeal.breaks", off: 2600 },
};
export const momentsOf = (kind: string): Moments | null => MOMENTS[kind] ?? null;
