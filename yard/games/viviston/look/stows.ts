// Where her containers stand as long as she lies at a dock, each in a cubicle by its number: a picture only, no rule knows of it (asked for so, 2026-12-23).
// They stand where the rule has them (`cargoIn`). An arm that has nothing else to do may put one into a free cubicle beside its own, and there it stays; so nothing in her moves that no arm has moved.
import { BAYS, cargoIn, cubiclesOf, IN_BAY } from '../rules/cubicles.ts';
import type { Fate } from '../rules/types.ts';

/** Her racks, how many of them parts have, and how many hold a container. */
export type Hold = { readonly all: number; readonly parts: number; readonly containers: number };
/** The cubicle of each container, the first one's first. */
export type Berths = readonly number[];
export const berthsOf = ({ all, parts, containers }: Hold): Berths => cargoIn(all, parts, containers).slice(0, containers);

/** The cubicles that no container of these stands in, in the order in which more would come. */
const freeIn = ({ all, parts, containers }: Hold, taken: Berths): Berths => cargoIn(all, parts, containers).filter((n) => !taken.includes(n));
/** After something has changed: who stands in a cubicle that is still hers stays there. Whose place a part has taken goes to a free one, and so does who comes back. */
export function berthed(now: Hold, was: Berths): Berths {
  const own = berthsOf(now), hers = new Set(cargoIn(now.all, now.parts, now.containers)), out: (number | null)[] = own.map((_, i) => (was[i] !== undefined && hers.has(was[i]) ? was[i] : null));
  own.forEach((n, i) => { if (out[i] === null) out[i] = out.includes(n) ? freeIn(now, out.filter((q) => q !== null))[0] ?? n : n; }); return out.map((n, i) => n ?? own[i]!);
}
/** One that is on its way, from this cubicle into that. */
export type Goes = { readonly box: number; readonly from: number; readonly to: number };
const bay = (cubicle: number): number => Math.floor(cubicle / IN_BAY), OUTSIDE = BAYS * IN_BAY;
/** What an arm with nothing to do may do next: a container goes over into another cubicle of the bay it stands in, which is that crane's own, and only where all of these are full or empty into the next one, for there another crane hangs. Where others are on their way already it is so far from them that no arm crosses theirs. `nth`: how many have gone so. */
export function idles(hold: Hold, berths: Berths, nth: number, others: readonly Goes[] = []): Goes | null {
  const cells = cubiclesOf(hold.all, hold.parts), free = freeIn(hold, berths).filter((n) => n < OUTSIDE && cells[n]!.is === 'hers'), clear = (from: number, to: number): boolean => others.every((o) => Math.min(...[from, to].flatMap((a) => [o.from, o.to].map((b) => Math.abs(bay(a) - bay(b))))) > 0);
  const over = (far: number): readonly Goes[] => berths.flatMap((from, box) => (from >= OUTSIDE ? [] : free.filter((to) => Math.abs(bay(to) - bay(from)) === far && clear(from, to)).map((to) => ({ box, from, to })))), own = over(0), all = own.length > 0 ? own : over(1);
  // Never the same one twice running, and not always in the same part of her.
  return all.length === 0 ? null : all[(nth * 7 + 3) % all.length]!;
}

/** After a fight: a wreck that she stowed in the fight keeps its cubicle until something is taken of it, and stripped it is a container in that same one (asked for so, 2026-12-23). `was`: where they stood until now; null: the page has only come. */
export function berthsBy(hold: Hold, wrecks: readonly { readonly fate: Fate | null; readonly at?: number }[], was: Berths | null): Berths {
  const all = cargoIn(hold.all, hold.parts, hold.containers), of = (fate: Fate | null): readonly number[] => wrecks.flatMap((w) => (w.fate === fate && w.at !== undefined && all.includes(w.at) ? [w.at] : [])), waits = of(null), left = of('strip').filter((n) => was?.includes(n) !== true);
  const old = was?.length ?? hold.containers - left.length, out: number[] = [], free = (n: number | undefined): n is number => n !== undefined && all.includes(n) && !out.includes(n) && was?.includes(n) !== true;
  for (let i = 0; i < hold.containers; i++) {
    const stood = was?.[i], next = [...(i >= old ? left : []), all[i], ...all.slice(hold.containers), ...all];
    out.push(stood !== undefined && all.includes(stood) ? stood : (next.find((n) => free(n) && !waits.includes(n)) ?? /* no other is left: that wreck is in a hand from now on */ next.find(free) ?? all[i]!));
  }
  return out;
}
/** The cubicle that a wreck still stands in; null: a hand has it. */
export const cubicleOf = (hold: Hold, { fate, at }: { readonly fate: Fate | null; readonly at?: number }, berths: Berths): number | null => (fate === null && at !== undefined && !berths.includes(at) && (at >= OUTSIDE || cubiclesOf(hold.all, hold.parts)[at]?.is === 'hers') ? at : null);
