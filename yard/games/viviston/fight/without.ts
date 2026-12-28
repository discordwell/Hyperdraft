// One hand's act taken back by itself (asked for so, 2026-12-24). A turn is the fight as it was when something hidden was last shown, and her acts
// since. They are done again without the one, beside what they were: an act that cannot be done any more, or would show something nobody has seen, rested on it and goes too.

import type { Since, Without } from "../rules/fight-door.ts";
import { can, Fight, type Known, racksIn, step } from "./engine.ts";
import type { Card, Foe, State, Thing } from "./types.ts";

/** An act by its key, with the hand it is of also where the key says only what is thrown or stowed: beside other acts it would be another's. */
export function named(k: Known, s: State, key: string): string {
  const [verb, what = "", , one] = key.split(":"); if (one !== undefined) return key;
  const f = verb === "throw" || verb === "stow" ? new Fight(k, s) : null, by = verb === "throw" ? f?.thrower(what) : f?.stower(what);
  return by === undefined ? key : `${key}:${by.id}`;
}
/** Whose act it is: a hand's, or a person's (`q...`); null: nobody's, for a thing is only put elsewhere, a hand sits elsewhere, or Swarmers are sent. */
export function doerOf(key: string): string | null {
  const [verb, who = "", , by] = key.split(":");
  return verb === "put" || verb === "sit" || verb === "swarm" ? null : verb === "throw" || verb === "stow" ? (by ?? null) : who;
}

/** All that has a name of its own, and what it is. */
function all(s: State): ReadonlyMap<string, string> {
  const card = (c: Card): readonly [string, string] => [c.id, `hand ${c.card} ${c.way}`];
  return new Map([...s.things.map((x: Thing) => [x.id, `${x.kind} ${x.of} ${x.card?.card}`] as const), ...s.foes.map((x: Foe) => [x.id, `ship ${x.kind}`] as const), ...[...s.arms, ...s.deck, ...s.gone, ...s.later].map(card)]);
}
/** What came into being between two states, in its order. */
const made = (before: State, after: State): (readonly [id: string, what: string])[] => { const had = all(before); return [...all(after)].filter(([id]) => !had.has(id)); };

/** The blow that `x<ship>.<i>` meant, by its place among those the ship shows now: one that was caught out of the row before it moved it. null: it is not there. */
function blowOf(was: Foe | undefined, i: number, now: Foe | undefined): number | null {
  const meant = was?.acts[i];
  if (meant === undefined || now === undefined) return null;
  if (now.acts.length === was!.acts.length) return i;
  const same = JSON.stringify(meant), exact = now.acts.findIndex((a) => JSON.stringify(a) === same), near = exact >= 0 ? exact : now.acts.findIndex((a) => a.t === meant.t && a.rib === meant.rib);
  return near < 0 ? null : near;
}

/** Whether something stands where this brings something in: then it comes out, which is another act than if the place were free. */
const comesOut = (s: State, key: string): boolean => { const [verb, , to] = key.split(":"); return verb === "stow" && [...racksIn(s).values()].includes(Number(to)); };

/** The last act of this hand taken back, and what rested on it. null: it has none that can be. */
export function without(k: Known, { from, acts }: Since<State>, hand: string): Without<State> | null {
  const at = acts.findLastIndex((key) => doerOf(key) === hand);
  if (at < 0) return null;
  let was = acts.slice(0, at).reduce((s, key) => step(k, s, key, true).state, from), now = was;
  const kept = acts.slice(0, at), goes: string[] = [];
  /** What was made since, by the name it had: the name it has now, or null where it was not made. */
  const names = new Map<string, string | null>();
  /** The key as it reads now; null: what it speaks of is not there. */
  const says = (key: string): string | null => {
    const parts = key.split(":").map((part) => {
      const blow = /^x(.+)\.(\d+)$/.exec(part);
      if (blow === null) return names.has(part) ? names.get(part)! : part;
      const ship = blow[1]!, called = names.has(ship) ? names.get(ship)! : ship, i = blowOf(was.foes.find((f) => f.id === ship), Number(blow[2]), now.foes.find((f) => f.id === called));
      return i === null ? null : `x${called}.${i}`;
    });
    return parts.includes(null) ? null : parts.join(":");
  };
  for (const [i, key] of acts.slice(at).entries()) {
    const done = step(k, was, key, true).state, again = i === 0 ? null : says(key), r = again !== null && comesOut(was, key) === comesOut(now, again) && can(k, now, again) ? step(k, now, again, true) : null, stands = r !== null && !r.showed && r.state.over === null;
    const news = stands ? made(now, r.state) : [];
    for (const [id, what] of made(was, done)) { const n = news.findIndex((q) => q[1] === what); names.set(id, n < 0 ? null : news.splice(n, 1)[0]![0]); }
    if (stands) { kept.push(again as string); now = r.state; } else if (i > 0) goes.push(key);
    was = done;
  }
  return { state: now, since: kept.length === 0 ? null : { from, acts: kept }, goes, names: new Map([...names].filter(([had, has]) => had !== has)) };
}
