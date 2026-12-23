// How single fights go: every group against a deck, by players that need no eyes. `node games/put-it-down/players/fights.ts [deals] [deck|all] [players] [groups] [things]`,
// the last four with commas: `12 plain,rock near party,lift oil,cage`. What one key more does is in keys.ts.
// `ahead` weighs whole turns by the door's value, and the best few of them a turn further with cards dealt again. The lazy ones have a plan.

import { type Fight, ENDS, clone, over, slope } from "../fight/beam.ts";
import { door } from "../fight/door.ts";
import { GROUPS } from "../fight/foes.ts";
import { book } from "../content/index.ts";
import type { CardInDeck, FightAct } from "../../../packages/run/src/index.ts";

type Line = { readonly keys: readonly FightAct[]; readonly f: Fight; readonly worth: number };
const sig = (f: Fight): string => JSON.stringify([f.h, f.reach, f.arms, f.hold, f.shut, f.stay, f.just, f.owe, f.prop, f.laid, f.tied, f.lift, f.lid, f.skate, f.hand, f.who.map((w) => [w.uid, w.place, w.side, w.want, w.loose, w.slid, w.plays, w.plan])]);

/** Won is won, and the better for every rung that is left, and for a cake that still stands. */
const won = (g: Fight): number => 1000 + door.health(g).you + (g.lid.includes("cake") ? 2 : 0);
const eye = (g: Fight): number => (over(g) === "won" ? won(g) : door.value(g));

/** The turns worth most from here, the best first: a search that keeps the `wide` best at each length. */
export function turns(f: Fight, wide: number, long = 6, worth = eye): readonly Line[] {
  const seen = new Set<string>();
  const all: Line[] = [{ keys: [], f, worth: worth(door.forecast(f)) }];
  let front: readonly Line[] = all.slice();
  for (let d = 0; d < long && front.length > 0; d++) {
    const next: Line[] = [];
    for (const p of front)
      for (const a of door.legal(p.f)) {
        if (a.kind === "end") continue;
        const g = door.step(p.f, a).state;
        const s = sig(g);
        if (seen.has(s)) continue;
        seen.add(s);
        const line = { keys: [...p.keys, a], f: g, worth: over(g) === "won" ? won(g) : worth(door.forecast(g)) };
        all.push(line);
        if (over(g) === null) next.push(line);
      }
    // An end laid on the floor on purpose loses as it lies there, and is worth another thought before it is given up.
    const good = next.sort((a, b) => b.worth - a.worth).slice(0, wide);
    front = [...good, ...next.slice(wide).filter((l) => ENDS.some((e) => l.f.laid[e])).slice(0, 3)];
  }
  return all.sort((a, b) => b.worth - a.worth);
}
const END: FightAct = { key: "end", kind: "end", moves: false, text: "" };

type Player = (f: Fight, seed: number) => readonly FightAct[];
export const near = (wide = 6, long = 6): Player => (f) => turns(f, wide, long)[0]!.keys;
export const ahead = (wide = 6, tops = 5): Player => (f, seed) => {
  const best = turns(f, wide).slice(0, tops);
  if (best[0]!.worth > 500) return best[0]!.keys;
  let top = { keys: best[0]!.keys, worth: -Infinity };
  for (const line of best) {
    const then = door.step(door.guess(line.f, seed), END).state;
    const w = over(then) !== null ? line.worth : turns(then, 3, 4)[0]!.worth;
    if (w > top.worth) top = { keys: line.keys, worth: w };
  }
  return top.keys;
};
/** Lazy: whatever keeps the two ends level and holds most; and whatever slopes it most, whoever is hurt. */
const level: Player = (f) => turns(f, 4, 5, (g) => (g.down !== null ? -1000 : 10 * (g.reach[0] + g.reach[1]) - 8 * Math.abs(slope(g)) + g.h[0] + g.h[1]))[0]!.keys;
const wild: Player = (f) => turns(f, 4, 5, (g) => (g.down !== null ? -1000 : -g.who.reduce((n, w) => n + w.want, 0)))[0]!.keys;
/** Lazy: always the same end low. */
const oneway: Player = (f) => turns(f, 4, 5, (g) => (g.down !== null ? -1000 : door.value(g) - (slope(g) < 2 ? 40 : 0)))[0]!.keys;
/** Only ever moves the ends: what a fight is without a hand of cards. */
const bare: Player = (f) => turns({ ...f, hand: [] }, 6)[0]!.keys;
/**
 * What five strangers did on every floor: the end opposite to where they stand goes down first, and the rest as well as may be. Where this
 * one comes out as well as `near`, a group asks nothing that the floor before it has not asked.
 */
const recipe: Player = (f) => {
  const at = f.who.reduce((n, w) => n + (w.place < 0 ? (w.side === 1 ? 4 : -4) : w.place - 4), 0), low = at >= 0 ? 0 : 1;
  const all = turns(f, 6), first = (l: Line): RegExpMatchArray | null => l.keys.map((k) => k.key.match(/^lift:(\d)=(\d+)$/)).find((m) => m !== null) ?? null;
  return (all.find((l) => ((m) => m !== null && Number(m[1]) === low && Number(m[2]) < f.h[low])(first(l))) ?? all[0]!).keys;
};
export const PLAYERS: Readonly<Record<string, Player>> = { level, wild, oneway, bare, recipe, near: near(), ahead: ahead() };

/** The first ten, and with six keys of each way to win. */
export const DECKS: Readonly<Record<string, readonly string[]>> = {
  plain: book.starter,
  rock: [...book.starter, "geton", "again", "shoulder", "seesaw", "wax", "andup"],
  crates: [...book.starter, "toolbox", "upstairs", "counter", "through", "aside", "longway"],
  music: [...book.starter, "middle", "play", "quiet", "tune", "three", "play"],
  one: [...book.starter, "lend", "gotit", "prop", "toolbox", "straps", "counter"],
  low: [...book.starter, "drop", "ease", "aswere", "myback", "allgot", "worn"],
};
/** `deck`: the keys by id, a `+` behind one that is tuned. */
export function fight(group: string, deck: readonly string[], who: Player, seed: number, health = book.numbers.health, hard = 1, things: readonly string[] = []): { readonly won: boolean; readonly left: number; readonly turns: number; readonly trail: readonly string[] } {
  const cards: CardInDeck[] = deck.map((id, i) => ({ uid: `c${i}`, id: id.replace("+", ""), level: id.endsWith("+") ? 1 : 0 }));
  let f = door.start({ seed, act: 1, rank: GROUPS[group]!.rank, group, foes: GROUPS[group]!.foes, deck: cards, artifacts: things.map((id) => ({ id, counts: {} })), health, healthMax: book.numbers.health, rules: book.tongue.rules({ offer: 0, mends: 0, price: 1, rest: 1, ...book.numbers.rules, foeHits: hard }, things) });
  const trail: string[] = [];
  for (let n = 0; over(f) === null && n < 40; n++) {
    for (const a of [...who(clone(f), seed * 31 + n), END]) {
      if (over(f) !== null) break;
      f = door.step(f, a).state;
      trail.push(a.kind === "end" ? `| ${f.h}/${f.reach} ${f.who.map((w) => `${w.id}${w.place}:${w.want}`).join(" ")}` : a.text);
    }
  }
  return { won: over(f) === "won", left: door.health(f).you, turns: f.turn, trail };
}

if (process.argv[1]?.endsWith("fights.ts")) {
  const deals = Number(process.argv[2] ?? 10);
  const named = (at: number, all: readonly string[]): readonly string[] => ((said) => (said === undefined || said === "all" ? all : said.split(",")))(process.argv[at]);
  const decks = named(3, Object.keys(DECKS)), players = named(4, Object.keys(PLAYERS)), groups = named(5, Object.keys(GROUPS)), things = named(6, []);
  for (const deck of decks) {
    console.log(`\n${deck}`);
    for (const group of groups) {
      const cells = players.map((name) => {
        const who = PLAYERS[name]!;
        const all = Array.from({ length: name === "ahead" ? Math.ceil(deals / 2) : deals }, (_, i) => fight(group, DECKS[deck]!, who, i + 1, undefined, 1, things));
        const won = all.filter((x) => x.won);
        const mean = (g: (x: (typeof all)[number]) => number): string => (won.length === 0 ? "-" : (won.reduce((n, x) => n + g(x), 0) / won.length).toFixed(1));
        return `${name} ${Math.round((100 * won.length) / all.length)}% ${mean((x) => 16 - x.left)}hp ${mean((x) => x.turns)}t`.padEnd(26);
      });
      console.log(group.padEnd(9), cells.join(" "));
    }
  }
}
