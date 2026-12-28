// Who of those aboard does something in an act of hers, or as a turn ends, and where that is seen: four new players had somebody aboard for a whole run and never saw what they
// did, or took it for their own hand's doing (2026-12-27).

import { type Known, can, keys, step } from "./engine.ts";
import type { State } from "./types.ts";

/**
 * `at`: a ship, a thing, a hand, or `w0` to `w4` for a bay of hers; `her`: nowhere of its own. `by`: how one knows of it: the fight names them as they do it; something comes out otherwise than
 * without them; what was only just taken `flies`, that is, it can be thrown at once by their leave; or the fight begins so.
 */
export type Doing = { readonly who: string; readonly at: readonly string[]; readonly by: "event" | "number" | "flies" | "begins" };
type Told = { readonly t: string; readonly id?: string; readonly arm?: string; readonly to?: string | null; readonly rib?: number | null; readonly many?: number };

/** Somewhere to look for one thing that came of it. */
const placeOf = (e: Told): string | null => (["person", "part", "foe", "lose", "earn", "pays"].includes(e.t) ? null : (e.id ?? e.arm ?? (typeof e.rib === "number" ? `w${e.rib}` : (e.to ?? null))));
/** She as she would be with everybody but this one. */
const without = (s: State, who: string): State => ({ ...s, people: s.people.filter((p) => p.id !== who) });

/** What is only put elsewhere, or let go of. */
const FREE: ReadonlySet<string> = new Set(["put", "sit", "swarm", "drop"]);
/** All that somebody aboard does by this act, in the order in which it is told. What is only another number, for a hand has more grip by them or a wound bleeds less, is found by doing the same without them. */
export function doings(k: Known, before: State, key: string, events: readonly Told[]): readonly Doing[] {
  const told = new Map<string, Set<string>>();
  events.forEach((e, i) => { if (e.t !== "person" || e.id === undefined) return; const all = told.get(e.id) ?? new Set<string>(); for (const q of events.slice(i + 1, i + 1 + (e.many ?? 1))) { const at = placeOf(q); if (at !== null) all.add(at); } told.set(e.id, all); });
  const out: Doing[] = [...told].map(([who, at]) => ({ who, at: at.size === 0 ? ["her"] : [...at].slice(0, 4), by: "event" }));
  const [verb = ""] = key.split(":"); if (before.over !== null || FREE.has(verb) || !can(k, before, key)) return out;
  // Done once more from here, for what comes of it hangs on dice that the page does not know.
  const after = step(k, before, key, true).state;
  for (const { id } of before.people) {
    if (told.has(id)) continue;
    const s = without(before, id);
    if (!can(k, s, key)) continue;
    const is = step(k, s, key, true).state, at = differs(is, after, key === "end");
    if (at.length > 0) { out.push({ who: id, at, by: "number" }); continue; }
    // By whose leave something can be thrown is said as it is taken, and not once it has been: then it is of use.
    if (key === "end" || verb === "throw" || after.over !== null) continue;
    const flies = (of: State): ReadonlySet<string> => new Set(keys(k, of).flatMap((q) => (q.startsWith("throw:") ? [q.split(":")[1]!] : []))), [now, alone, then] = [flies(after), flies(without(after, id)), flies(before)], gained = [...now].filter((q) => !alone.has(q) && !then.has(q));
    if (gained.length > 0) out.push({ who: id, at: gained.slice(0, 2), by: "flies" });
  }
  return out;
}
/** Where one of the two is another than the other: a ship, a wound, a thing; and as a turn ends the hands that came, or what she lost. */
function differs(is: State, was: State, ends: boolean): readonly string[] {
  const ships = was.foes.filter((f) => is.foes.some((q) => q.id === f.id && q.hull !== f.hull) || !is.foes.some((q) => q.id === f.id)).map((f) => f.id), broke = is.foes.filter((f) => !was.foes.some((q) => q.id === f.id)).map((f) => f.id);
  if (ships.length + broke.length > 0) return [...broke, ...ships].slice(0, 3);
  const wounds = was.wounds.flatMap((w, rib) => (w.n === is.wounds[rib]?.n ? [] : [`w${rib}`])); if (wounds.length > 0) return wounds.slice(0, 3);
  if (ends && was.arms.length > is.arms.length) return was.arms.slice(is.arms.length - was.arms.length).map((a) => a.id);
  return ends && was.blood > is.blood ? was.wounds.flatMap((w, rib) => (w.n > 0 ? [`w${rib}`] : [])).slice(0, 2) : [];
}
/** And who has done something before her first act: a hand more came. */
export function begun(k: Known, s: State): readonly Doing[] {
  const { arms, people } = s, last = arms.at(-1); if (s.turn !== 1 || last === undefined) return [];
  return people.flatMap(({ id }): readonly Doing[] => { const { on, n } = k.people.get(id) ?? {}, dark = n as { readonly out?: number; readonly all?: number } | undefined; return on?.room !== undefined || (on?.turn !== undefined && (dark?.all ?? 0) - s.lights >= (dark?.out ?? 0)) ? [{ who: id, at: [last.id], by: "begins" }] : []; });
}
