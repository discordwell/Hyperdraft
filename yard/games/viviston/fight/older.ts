// A fight that an older build saved, in the rules this one has: a ship does nothing any more that is no longer its own.

import { type Foe, type FoeKind, fullHull, onHard, type State } from "./types.ts";

type Kinds = Readonly<Record<string, FoeKind>>;
/** A ship as it is in this fight: on Hard in its form there, but for one that comes back (`kindIn` in engine.ts). */
const formOf = (kinds: Kinds, s: Pick<State, "hard">, f: Foe): FoeKind | undefined => { const k = kinds[f.kind]; return k !== undefined && s.hard === true && f.memo["blood"] === undefined ? onHard(k) : k; };
/** The Lyrebird had more hull while it sent back what was thrown at it. What is small takes only 1 off it now: a fight saved then would have no end in sight, so it keeps the share it had left of the hull it has now (2026-12-24). */
const sprung = (k: FoeKind, s: Pick<State, "hulls">, f: Foe): Partial<Foe> => {
  const full = fullHull(k, s.hulls ?? 1) + Number(f.memo["blood"] ?? 0);
  return f.max > full ? { hull: Math.ceil((f.hull * full) / f.max), max: full } : {};
};
/** What a ship had said it would do and only another kind does now is left out: one that stood in a saved run stopped the turn, and the run could not be gone on with (2026-12-23). The state given is never changed. */
export function broughtUpFight(kinds: Kinds, saved: State): State {
  const own = new Set(Object.values(kinds).flatMap((k) => [k, onHard(k)].flatMap((x) => Object.keys(x.does ?? {}))));
  // For some hours of 2026-12-25 Absolute shut the two strongest hands in where they were: they are free, and those that it had marked let go as this turn ends.
  const arms = saved.arms.map((a) => (a.stuck !== null && a.stuck === a.on ? { ...a, stuck: null, out: 0 } : a));
  return { ...saved, arms, foes: saved.foes.map((f) => {
    // Clearance on Hard lost "No hand can grab it this turn", and a Lyrebird that came back its hull, whenever the next build opened the fight (found 2026-12-25): it was asked what either is on Regular, the first time they meet.
    const k = formOf(kinds, saved, f);
    return { ...f, ...(k !== undefined && f.kind === "bouncer" ? sprung(k, saved, f) : {}), acts: f.acts.map((a) => (a.t === "shutsIn" ? { ...a, t: "loosens" } : a)).filter((a) => !own.has(a.t) || Object.hasOwn(k?.does ?? {}, a.t)) };
  }) };
}
