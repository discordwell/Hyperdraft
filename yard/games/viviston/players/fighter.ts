// A player for the fight behind the door: it thinks of whole turns at random, looks at how each would end, betters the
// best few by leaving an act out or putting one in, and plays the best. It looks at nothing the player could not know:
// every try is made on a fight with its hidden part dealt again.

import { book } from "../content/index.ts";
import { type Die, loose } from "../rules/dice.ts";

const { door } = book;

/** How hard it thinks: turns thought of, and tries at bettering each of the best three. */
export type Wits = { readonly wide: number; readonly tries: number };
export const WITS: Wits = { wide: 24, tries: 10 };

type Turn = { readonly keys: readonly string[]; readonly f: unknown };
const HOW: Readonly<Record<string, number>> = { grab: 6, pass: 1.5, use: 3, strike: 3, throw: 4, put: 2, sit: 0.3, drop: 0.5 };

/** One more act, or null when it has none in mind. */
function another(f: unknown, d: Die): string | null {
  const open = door.legal(f).filter((a) => a.kind !== "end");
  if (open.length === 0) return null;
  // First what kind of thing to do, then which: or the many places to stand a container would drown the rest.
  const kinds = [...new Set(open.map((a) => a.kind))];
  let x = d() * kinds.reduce((n, k) => n + (HOW[k] ?? 1), 0);
  const kind = kinds.find((k) => (x -= HOW[k] ?? 1) <= 0) ?? kinds[0];
  const of = open.filter((a) => a.kind === kind);
  return of[Math.floor(d() * of.length)]?.key ?? null;
}
const does = (f: unknown, key: string): unknown | null => {
  const a = door.read(f, key);
  return a === null || door.over(f) !== null ? null : door.step(f, a).state;
};
function some(f: unknown, d: Die, long: number): Turn {
  const keys: string[] = [];
  let at = f;
  while (keys.length < long && door.over(at) === null) {
    const key = another(at, d);
    if (key === null) break;
    at = does(at, key);
    keys.push(key);
  }
  return { keys, f: at };
}
const after = (t: Turn): number => door.value(door.over(t.f) === null ? door.forecast(t.f) : t.f);

/** The acts of the turn that lies before her, without its end. */
export function think(f: unknown, seed: number, wits: Wits = WITS): readonly string[] {
  const d = loose(seed);
  const known = door.guess(f, seed);
  const all = [{ keys: [], f: known } as Turn, ...Array.from({ length: wits.wide }, () => some(known, d, 2 + Math.floor(d() * 7)))].map((t) => ({ t, v: after(t) })).sort((a, b) => b.v - a.v);
  let best = all[0] as { t: Turn; v: number };
  for (let top of all.slice(0, 3)) {
    for (let i = 0; i < wits.tries; i++) {
      const keys = [...top.t.keys];
      if (keys.length > 0 && d() < 0.6) keys.splice(Math.floor(d() * keys.length), 1);
      let at: unknown = known;
      const did: string[] = [];
      for (const k of keys) {
        const next = does(at, k);
        if (next !== null) [at, did[did.length]] = [next, k];
      }
      const more = d() < 0.8 ? some(at, d, 1 + Math.floor(d() * 3)) : { keys: [], f: at };
      const t: Turn = { keys: [...did, ...more.keys], f: more.f };
      const v = after(t);
      if (v > top.v) top = { t, v };
    }
    if (top.v > best.v) best = top;
  }
  return best.t.keys;
}

/** Plays a turn as it was thought of, and thinks again when something new has come into sight. */
export function fighter(wits: Wits = WITS): (f: unknown) => string {
  let plan: string[] = [];
  let n = 0;
  let last: unknown = null;
  let planned = false;
  return (f) => {
    if (!planned || last === null) [plan, planned] = [[...think(f, ++n, wits)], true];
    last = f;
    while (plan.length > 0) {
      const key = plan.shift() as string;
      if (door.read(f, key) !== null) return key;
    }
    planned = false;
    return "end";
  };
}
