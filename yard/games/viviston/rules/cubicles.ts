// Her hold in numbers: five bays of four cubicles, which of them are hers, what has grown into them, and where her containers stand. The run, the fight and the page all count by it.

/** Her bays, and the seats on the strip beside each. */
export const BAYS = 5, SEATS = 3;
/**
 * One rack is one cubicle, so what she can carry is seen by counting them: full, empty, or taken by what has grown in (asked for so, 2026-12-23).
 * Each bay has four, and a cubicle's number is its bay times four and its place there: 0 and 1 above the strip, 2 and 3 below it, each time the one nearer her tail first.
 * `hers`: a rack for a container. `part`: that part has grown in, counted as on her strip. `shut`: a plate of her armour stands in it, until she has racks for it. `broken`: a rack she has lost.
 */
export type Cubicle = { readonly is: "hers" | "shut" | "broken" } | { readonly is: "part"; readonly part: number };
/** How many cubicles a bay has. */
export const IN_BAY = 4;
/** Her bays in the order in which containers are put into them, bay 0 at her head. */
export const STACKING = [0, 1, 3, 4, 2] as const;
/** A cradle outside her counts on after her twenty cubicles, and hangs at the bay by her tail. */
export const bayAt = (cubicle: number): number => Math.min(BAYS - 1, Math.floor(cubicle / IN_BAY));
/** The sixteen she sets out with, in the order in which parts take them: from her tail on three of each bay, and four of the one at her head. */
const FIRST: readonly number[] = [[0, 1, 3], [0, 1, 2], [0, 1, 2], [0, 1, 2], [0, 1, 2, 3]].flatMap((ats, i) => ats.map((at) => (BAYS - 1 - i) * IN_BAY + at));
/** Under her hide. A find opens the ones nearest her head first: there what has grown in comes last. The last cubicle under her tail is never opened: her belly rises there, and no container fits into it. */
const PLATED: readonly number[] = [1, 2, 3].map((bay) => bay * IN_BAY + 3);
/** Whether a find can open this one. */
export const mayOpen = (cubicle: number): boolean => PLATED.includes(cubicle);
/** How each bay is loaded, bay 0 first: some fill their upper half before the lower one and some do not, so that containers always stand below as well. */
const LOADED: readonly (readonly number[])[] = [[0, 1, 2, 3], [0, 2, 1, 3], [0, 1, 2, 3], [0, 1, 2, 3], [0, 3, 1, 2]];
/** One after another the bays in the order in which they are loaded, and round again. */
export const TURNS: readonly number[] = [0, 1, 2, 3].flatMap((round) => STACKING.map((bay) => bay * IN_BAY + LOADED[bay]![round]!));
/** How many of these racks are more than her body has cubicles for: they hang on her stem. */
export const cradlesOf = (racks: number): number => Math.max(0, racks - FIRST.length - PLATED.length);
/** The cubicles that are open to her, in the order in which parts take them. */
const openIn = (racks: number): readonly number[] => [...FIRST, ...PLATED].slice(0, racks);
/** The cubicle that the next part takes. */
export const nextOf = (racks: number, parts: number): number | undefined => openIn(racks)[parts];
/** All twenty, by their number. A part that finds the sixteen taken goes into one that a find has opened. */
export function cubiclesOf(racks: number, parts: number): readonly Cubicle[] {
  const open = openIn(racks), all: Cubicle[] = Array.from({ length: BAYS * IN_BAY }, () => ({ is: "shut" }));
  // The ones that are lost are those a part would take last.
  for (const n of FIRST.slice(racks)) all[n] = { is: "broken" };
  open.forEach((n, i) => (all[n] = i < parts ? { is: "part", part: i } : { is: "hers" }));
  return all;
}
/** The cubicles that are left for containers: first where each of these stands, then the empty ones in the order in which more would come. A part that joins moves the one container whose place it takes, and no other; a find that opens some moves none, for those are filled last. */
export function cargoIn(racks: number, parts: number, containers: number): readonly number[] {
  const open = openIn(racks), first = TURNS.filter((n) => open.includes(n) && !mayOpen(n)), stand = [...first, ...open.filter(mayOpen), ...Array.from({ length: cradlesOf(racks) }, (_, i) => BAYS * IN_BAY + i)], free = new Set(stand);
  stand.splice(Math.max(0, containers));
  // As they joined, one after another: whatever stood there went to the last empty one, and into what a find has opened only when there was no other.
  for (const n of [...open, ...[...free].filter((q) => q >= BAYS * IN_BAY)].slice(0, parts)) {
    free.delete(n);
    const who = stand.indexOf(n), empty = [...free].filter((q) => !stand.includes(q)), to = who < 0 ? undefined : (empty.findLast((q) => first.includes(q)) ?? empty[0]);
    if (to !== undefined) stand[who] = to; else if (who >= 0) stand.splice(who, 1);
  }
  return [...stand, ...[...free].filter((n) => !stand.includes(n))];
}
/** The upper half of a bay, or the lower one, is a machine once parts have taken every cubicle there that is hers; one beside them that is not open yet goes behind it. */
export function isMachine(all: readonly Cubicle[], bay: number, low: boolean): boolean {
  const two = [0, 1].map((i) => all[bay * IN_BAY + (low ? 2 : 0) + i]!.is);
  return two.includes("part") && two.every((is) => is === "part" || is === "shut");
}
