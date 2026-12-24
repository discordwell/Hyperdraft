// Who fights for the run's player. QUICK, TWO, STRONG and PLAIN are the fight's own (fight/players.ts) and look ahead. The others
// each play one dull plan, out of random whole turns: a run they win is too easy, and a fight they win asks nothing. They
// know the top of the deck, and make nothing of it.

import { KINDS } from "../content/foes.ts";
import { book } from "../content/index.ts";
import type { Door } from "../fight/door.ts";
import { keys as sampled } from "../fight/engine.ts";
import { player, PLAYERS, type Who } from "../fight/players.ts";
import type { State } from "../fight/types.ts";
import { type Die, loose } from "../rules/dice.ts";
import type { FightDoor } from "../rules/fight-door.ts";

const door = (): FightDoor<State> => book.door as FightDoor<State>;
type Plan = { readonly keys: readonly string[]; readonly s: State };

const verb = (k: string): string => k.split(":")[0] as string;
const target = (k: string): string => k.split(":")[2]?.[0] ?? "";
const thingy = (c: string | undefined): boolean => c !== undefined && "cksph".includes(c);
const held = (s: State, id: string): boolean => s.arms.some((a) => a.on === id || a.also.includes(id));
const wounds = (s: State): number => s.wounds.reduce((n, w) => n + w.n, 0);
const hulls = (s: State): number => s.foes.reduce((n, f) => n + (KINDS[f.kind]?.meek ? 0 : f.hull + 6) + 4 * f.has.length + (f.kind === "fireship" ? 6 : 0), 0) + 5 * s.arms.filter((a) => a.stuck !== null).length;
const holds = (s: State, c: string): number => s.arms.filter((a) => a.on?.[0] === c).length;

/** What a position is worth, a turn having ended. */
function worth(s: State): number {
  if (s.over === "won") return 1000 + s.blood * 3 + s.things.reduce((n, x) => n + (x.home !== null || held(s, x.id) ? (x.kind === "wreck" ? 6 : 2) + x.n / 4 : 0), 0) - s.turn;
  if (s.over === "lost") return -1000 + s.turn - hulls(s);
  return s.blood * 1.6 - hulls(s) - 2.6 * wounds(s) + s.things.reduce((n, x) => n + (x.land !== null ? -x.n : x.home !== null || held(s, x.id) ? x.n * 0.35 : 0), 0) + s.arms.reduce((n, a) => n + (a.on?.[0] === "f" ? a.grip * 0.5 : 0), 0) - 2 * s.turn;
}
const press = (s: State, key: string): State | null => {
  const a = s.over === null ? door().read(s, key) : null;
  return a === null ? null : door().step(s, a).state;
};
const end = (s: State): State => (s.over === null ? (press(s, "end") ?? s) : s);

const OFTEN: Readonly<Record<string, number>> = { grab: 6, pass: 0.7, strike: 3, throw: 4, put: 2, stow: 2, drop: 0.5, use: 2, sit: 0.3 };
/** Whole turns to choose from. `may` leaves out what a dull player never does. */
function plans(from: State, n: number, d: Die, may: (key: string, s: State) => boolean = () => true): Plan[] {
  const out: Plan[] = [{ keys: [], s: from }];
  const seen = new Set<string>();
  for (let i = 0; i < n * 2 && out.length < n; i++) {
    let s = from;
    const keys: string[] = [];
    const long = 3 + Math.floor(d() * 6);
    while (keys.length < long && s.over === null) {
      const by = new Map<string, string[]>();
      for (const key of sampled((book.door as Door).known, s)) {
        const [v, who] = key.split(":") as [string, string | undefined];
        if (v === "end" || !may(key, s)) continue;
        // A hand that already acted this turn is left where it is: a random player would only undo itself.
        if (v === "drop" && (s.arms.find((a) => a.id === who)?.acted === true || d() > 0.3)) continue;
        if (v === "put" && d() > 0.4) continue;
        by.set(v, [...(by.get(v) ?? []), key]);
      }
      if (by.size === 0) break;
      // First what kind of thing to do, then which: or the many places to stand a container would drown the rest.
      const kinds = [...by.keys()];
      let x = d() * kinds.reduce((m, k) => m + (OFTEN[k] ?? 1), 0);
      const of = by.get(kinds.find((k) => (x -= OFTEN[k] ?? 1) <= 0) ?? (kinds[0] as string)) as string[];
      const key = of[Math.floor(d() * of.length)] as string;
      s = press(s, key) as State;
      keys.push(key);
    }
    const j = JSON.stringify([s.arms, s.foes, s.things, s.wounds]);
    if (!seen.has(j)) {
      seen.add(j);
      out.push({ keys, s });
    }
  }
  return out;
}
function best<T>(list: readonly T[], score: (x: T) => number): T {
  let [top, most] = [list[0] as T, Number.NEGATIVE_INFINITY];
  for (const x of list) {
    const v = score(x);
    if (v > most) [top, most] = [x, v];
  }
  return top;
}
const value = (p: Plan): number => worth(end(p.s));
const DULL = 40;
export const DULLARDS = {
  /** Holds on to whatever it holds until it slips. */
  KEEP: (s, d) => best(plans(s, DULL, d, (k) => !["drop", "throw", "pass"].includes(verb(k))), value).keys,
  /** Covers and wounds first, foes with what is over. */
  TEND: (s, d) => best(plans(s, 60, d), (p) => { const t = end(p.s); return (t.over === "won" ? 200 : 0) + 3 * t.blood - 3 * wounds(t) + holds(t, "f") - hulls(t) / 50; }).keys,
  /** Every hand on a foe, and nothing else ever. */
  SQUEEZE: (s, d) => best(plans(s, DULL, d, (k) => verb(k) === "strike" || (verb(k) === "grab" && target(k) === "f")), (p) => { const t = end(p.s); return -hulls(t) + t.blood / 50; }).keys,
  /** Everything at a foe as soon as it can be thrown. */
  THROW: (s, d) => best(plans(s, DULL, d, (k, x) => verb(k) !== "grab" || thingy(target(k)) || x.things.length === 0), (p) => { const t = end(p.s); return -hulls(t) + 2 * p.s.arms.filter((a) => thingy(a.on?.[0])).length + t.blood / 50; }).keys,
} as const satisfies Record<string, (s: State, d: Die) => readonly string[]>;
export type Fighter = keyof typeof DULLARDS | Who;

/** Plays a turn as it was thought of, and thinks again when new hands have come. Give each run its own. */
export function fighter(who: Fighter, seed: number): (f: unknown) => string {
  if (who in PLAYERS) {
    const play = player((book.door as Door).known, PLAYERS[who as Who], seed);
    return (f) => play(f as State);
  }
  const d = loose(seed);
  let plan: string[] | null = null;
  let hands = 0;
  return (f) => {
    const s = f as State;
    const n = s.next + s.deck.length * 1000;
    if (plan === null || n !== hands) plan = [...DULLARDS[who as keyof typeof DULLARDS](s, d)];
    hands = n;
    const key = plan.shift();
    if (key !== undefined && door().read(s, key) !== null) return key;
    plan = null;
    return "end";
  };
}
