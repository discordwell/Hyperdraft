// What a beast's rule has just done to her that nothing else on the page says: over the beast stands the sign its rule has at its feet,
// for a moment. What it means is said in words the first time it happens to whoever plays on this browser, and never again: the words
// were read once and in the way ever after (the owner, 2026-12-23).

import type { KeyValueStore } from "../../../../packages/shell/src/session/save.ts";
import type { Namespace } from "../../../../packages/shell/src/game.ts";
import { storageKey } from "../../../../packages/shell/src/game.ts";

/** By the name the rules tell it under: its sign (glyphs.tsx), and whether its number is one she counts on. Not here is what is seen anyway: a door that shuts, a beast on its back, young that come out, an order's own scroll, a number with its rule's sign (beats.tsx `titled`). */
const DEEDS: Readonly<Record<string, readonly [sign: string, counts?: true]>> = {
  springs: ["springs"], knows: ["knows"], takesLimb: ["limbs"], staysOn: ["stays"], shedOff: ["left"], climbs: ["pit"], trips: ["trips", true],
  stops: ["waits"], disobeys: ["orders"], sham: ["shamClaw"], real: ["realClaw"], drinks: ["full", true], whirls: ["dodges"], headless: ["walks", true], roused: ["broods"], breaks: ["bangs"], cracksYou: ["exposed", true],
  ceiling: ["knocks"], robbed: ["robs"], drops: ["discard", true], cools: ["cooks"], lays: ["lays"], undoes: ["undoes"], glues: ["glues", true], blunders: ["blunders"],
  seen: ["sees"], looksAway: ["courses"], tasted: ["tastes"], trims: ["barbers"], sews: ["sews"], seam: ["mended"], goesOff: ["lit"], hair: ["hair"], bursts: ["bursts"], fastens: ["fast"], cutsOther: ["cutsOther"], tears: ["pair"], bare: ["bare"],
  sits: ["minds"], takesRoot: ["roots"], climbsOut: ["climbsOut"],
};
/** What one of her own things did, over her. */
const HERS: typeof DEEDS = { paysOwner: ["gold", true] };
export const isDeed = (ev: string): boolean => DEEDS[ev] !== undefined;
export const isHers = (ev: string): boolean => HERS[ev] !== undefined;
/** Its sign, and its number where it counts. */
export function signOfDeed(ev: string, n: number | undefined): { readonly sign: string; readonly n: number | null } {
  const [sign, counts] = DEEDS[ev] ?? HERS[ev] ?? ["act"];
  return { sign, n: counts === true && n !== undefined && n > 0 ? n : null };
}
export const DEED_SIGNS: readonly string[] = [...Object.values(DEEDS), ...Object.values(HERS)].map(([sign]) => sign);

/** Those that have been told in words, by their names; and where they are kept. */
let met = new Set<string>(), keep: { readonly in: KeyValueStore; readonly as: string } | null = null;
/** A fight opens: what has been told in words before is what this browser remembers. */
export function meets(store: { deviceStore(): KeyValueStore | null; readonly game: { readonly ns: Namespace } }): void {
  const kept = store.deviceStore();
  if (kept === null) return;
  keep = { in: kept, as: storageKey(store.game.ns, "met") };
  try {
    met = new Set([...met, ...(kept.getItem(keep.as) ?? "").split(" ").filter((x) => x !== "")]);
  } catch {
    // Remembered for this page alone.
  }
}
/** Whether it happens to this player for the first time; from then on it has. */
export function isFirst(ev: string): boolean {
  if (met.has(ev)) return false;
  met.add(ev);
  try {
    keep?.in.setItem(keep.as, [...met].join(" "));
  } catch {
    // The same.
  }
  return true;
}
/** For a test: as on a browser that has seen none. */
export const forgets = (): void => { met = new Set(); keep = null; };
