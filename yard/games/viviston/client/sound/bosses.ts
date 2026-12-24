// The last ships of an act that have sounds of their own: one of three is drawn for a run and stands on its chart from the first step on, so only its sounds are drawn, and not those of
// the other two (asked for so, 2026-12-23). What each of them has is in a file of its own; the board says when (client/fight/voice.ts).

import type { Told } from "./numbers.ts";
import { SOUNDS } from "./numbers.ts";
import type { Bite } from "./which.ts";

const { HARROW, MUSTER, CAPSTAN, ORCHARD, GLASSHOUSE, APPEAL, SENTENCE } = SOUNDS;
export type Its = keyof typeof HARROW | keyof typeof MUSTER | keyof typeof CAPSTAN | keyof typeof ORCHARD | keyof typeof GLASSHOUSE | keyof typeof APPEAL | keyof typeof SENTENCE;
const all = (of: Readonly<Record<string, Told>>): readonly Its[] => Object.keys(of) as Its[];

/** By its kind: every sound that is its own, with what it strikes among them (bites.ts). */
const OWN: Readonly<Record<string, readonly (Its | Bite)[]>> = { usualChannels: [...all(HARROW), "harrow.look"], muster: [...all(MUSTER), "muster.look"], capstan: [...all(CAPSTAN), "capstan.look"], orchard: all(ORCHARD), glasshouse: all(GLASSHOUSE), appeal: all(APPEAL), sentence: all(SENTENCE) };
export const ownOf = (kind: string): readonly (Its | Bite)[] => OWN[kind] ?? [];
const EVERY: ReadonlySet<string> = new Set(Object.values(OWN).flat());
/** Whether it is heard of one of them alone. */
export const isOwn = (id: string): boolean => EVERY.has(id);

/** What is heard as one comes, and as it breaks; `off`: so long after that her voices may close, for until then there is something to hear, in ms. */
export type Moments = { readonly comes: Its; readonly breaks: Its; readonly off: number; /** If its own blow breaks it on her, that is heard instead. */ readonly onHer?: Its };
const MOMENTS: Readonly<Record<string, Moments>> = {
  muster: { comes: "muster.comes", breaks: "muster.last", off: 2700 },
  capstan: { comes: "capstan.comes", breaks: "capstan.breaks", off: 1900 },
  orchard: { comes: "orchard.comes", breaks: "orchard.breaks", off: 1500 },
  glasshouse: { comes: "glasshouse.comes", breaks: "glasshouse.breaks", off: 1900 },
  sentence: { comes: "sentence.comes", breaks: "sentence.breaks", off: 2100, onHer: "sentence.slides" },
  appeal: { comes: "appeal.comes", breaks: "appeal.breaks", off: 2600 },
};
export const momentsOf = (kind: string): Moments | null => MOMENTS[kind] ?? null;
