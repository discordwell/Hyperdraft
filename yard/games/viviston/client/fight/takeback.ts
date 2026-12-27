// A hand that has acted this turn (asked for so, 2026-12-24). Pulled straight to another place, its act goes back and it does the new one, in one step;
// pressed, its act goes back by itself. Every other hand stays as it is, but for those whose act rested on it: these are seen before it is let go of.

import type { Since } from "../../rules/fight-door.ts";
import { TAKE_BACK } from "../../rules/fight-door.ts";
import { taken } from "./drag.ts";
import type { Fight, Move, Rules, Tried } from "./seam.ts";
import { foeOf, handOf, moveOf, thingOf } from "./seam.ts";

/** `state`: the fight without its act. `goes`: the other hands whose act goes with it. `alone`: only that. `moves`: what it can do instead, each with the act taken back. */
export type Back = { readonly hand: string; readonly state: Fight; readonly goes: ReadonlySet<string>; readonly alone: Move; readonly moves: readonly Move[] };

const known = new WeakMap<Since<Fight>, Map<string, Back | null>>();
/** null: this hand has done nothing that can be taken back. */
export function backOf(rules: Rules, see: Fight, since: Since<Fight>, hand: string): Back | null {
  let all = known.get(since); if (all === undefined) known.set(since, (all = new Map()));
  let it = all.get(hand); if (it === undefined) all.set(hand, (it = made(rules, see, since, hand)));
  return it;
}
function made(rules: Rules, see: Fight, since: Since<Fight>, hand: string): Back | null {
  const r = rules.takesBack?.(since, hand) ?? null, own = handOf(see, hand);
  if (r === null || own === undefined) return null;
  // What was made since may have another name without that act: a place is where the thing is seen now.
  const had = new Map([...r.names].flatMap(([was, is]) => (is === null ? [] : [[is, was] as const]))), here = (id: string): string | null => had.get(id) ?? (r.names.has(id) ? null : id);
  const seen = (id: string): boolean => {
    const blow = /^x(.+)\.\d+$/.exec(id); if (blow !== null) return foeOf(see, blow[1])?.acts.length === foeOf(r.state, blow[1])?.acts.length;
    return (thingOf(r.state, id) ?? foeOf(r.state, id) ?? handOf(r.state, id)) === undefined || (thingOf(see, id) ?? foeOf(see, id) ?? handOf(see, id)) !== undefined;
  };
  // What it has stowed stays where it is: pulled on to the next thing, the hand brought the wreck out of her again, and it drifted off without a word (three of three readers, 2026-12-27). Pressed, the stow itself goes back.
  const moves = r.did.startsWith("stow:") ? [] : taken(r.state, r.keys.flatMap((key) => moveOf(key) ?? []), hand).moves.flatMap((m): Move[] => {
    const to = m.to === null ? null : here(m.to), /* where several hold it, it is this hand that throws it */ key = m.verb === "throw" || m.verb === "stow" ? `${m.key}:${hand}` : m.key;
    // It holds something else now: what it would bring in, set down or throw is that, and not what it had before (found 2026-12-27).
    if (own.on !== null && ["stow", "put", "throw"].includes(m.verb) && ![own.on, ...(own.also ?? [])].some((q) => q === here(m.who))) return [];
    if (to === null || key === r.did || !seen(to) || (key !== m.key && !rules.can(r.state, key))) return [];
    return [{ key: `${TAKE_BACK}${hand}:${key}`, verb: m.verb === "grab" || m.verb === "move" ? (own.on === null ? "grab" : "move") : m.verb, who: here(m.who) ?? m.who, to }];
  });
  return { hand, state: r.state, goes: new Set(r.goes.filter((id) => id !== hand)), alone: { key: TAKE_BACK + hand, verb: "back", who: hand, to: null }, moves };
}

/** The hand whose act a key takes back, and the key of what it does instead; `instead` "": nothing. null: it takes nothing back. */
export function takesBack(key: string | null | undefined): { readonly hand: string; readonly instead: string } | null {
  if (key == null || !key.startsWith(TAKE_BACK)) return null;
  const [hand = "", ...rest] = key.slice(TAKE_BACK.length).split(":"); return { hand, instead: rest.join(":") };
}
/** What an act comes to, also one that takes another back. */
export function tries(rules: Rules, see: Fight, since: Since<Fight> | undefined, key: string): Tried {
  const it = takesBack(key), back = it === null || since === undefined ? null : backOf(rules, see, since, it.hand);
  return back === null ? rules.tries(see, key) : it!.instead === "" ? { state: back.state, events: [] } : rules.tries(back.state, it!.instead);
}
