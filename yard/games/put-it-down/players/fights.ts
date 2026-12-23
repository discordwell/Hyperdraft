// How single fights go: every group against a deck, by players that need no eyes. `node games/put-it-down/players/fights.ts [deals] [deck]`.
// `ahead` weighs whole turns by the door's value, and the best few of them a turn further with cards dealt again. The lazy ones have a plan.

import { type Fight, ENDS, clone, over, slope } from "../fight/beam.ts";
import { door } from "../fight/door.ts";
import { GROUPS } from "../fight/foes.ts";
import { book } from "../content/index.ts";
import type { CardInDeck, FightAct } from "../../../packages/run/src/index.ts";

type Line = { readonly keys: readonly FightAct[]; readonly f: Fight; readonly worth: number };
const sig = (f: Fight): string => JSON.stringify([f.h, f.arms, f.hold, f.shut, f.stay, f.hand, f.who.map((w) => [w.uid, w.place, w.side, w.want, w.loose])]);

/** The turns worth most from here, the best first: a search that keeps the `wide` best at each length. */
export function turns(f: Fight, wide: number, long = 6, worth = (g: Fight): number => (over(g) === "won" ? 1000 - g.turn : door.value(g))): readonly Line[] {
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
        const line = { keys: [...p.keys, a], f: g, worth: over(g) === "won" ? 1000 - g.turn : worth(door.forecast(g)) };
        all.push(line);
        if (over(g) === null) next.push(line);
      }
    front = next.sort((a, b) => b.worth - a.worth).slice(0, wide);
  }
  return all.sort((a, b) => b.worth - a.worth);
}
const END: FightAct = { key: "end", kind: "end", moves: false, text: "" };

type Player = (f: Fight, seed: number) => readonly FightAct[];
export const near = (wide = 6): Player => (f) => turns(f, wide)[0]!.keys;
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
export const PLAYERS: Readonly<Record<string, Player>> = { level, wild, oneway, near: near(), ahead: ahead() };

export const DECKS: Readonly<Record<string, readonly string[]>> = {
  plain: book.starter,
  rock: [...book.starter.filter((c, i, a) => c !== "brace" || a.indexOf(c) === i), "seesaw", "wax", "backswing", "bump", "shoulder"],
  crates: [...book.starter, "toolbox", "upstairs", "slam", "straps", "toolbox"],
  music: [...book.starter.filter((c) => c !== "foot"), "play", "level", "tune", "play", "level"],
};
export function fight(group: string, deck: readonly string[], who: Player, seed: number, health = book.numbers.health, hard = 1, rules: Record<string, number> = {}): { readonly won: boolean; readonly left: number; readonly turns: number; readonly trail: readonly string[] } {
  const cards: CardInDeck[] = deck.map((id, i) => ({ uid: `c${i}`, id, level: 0 }));
  let f = door.start({ seed, act: 1, rank: GROUPS[group]!.rank, group, foes: GROUPS[group]!.foes, deck: cards, artifacts: [], health, healthMax: book.numbers.health, rules: { mends: 0, price: 1, rest: 1, ...book.numbers.rules, ...rules, foeHits: hard } as never });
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
  const decks = process.argv[3] === undefined ? Object.keys(DECKS) : [process.argv[3]];
  for (const deck of decks) {
    console.log(`\n${deck}`);
    for (const group of Object.keys(GROUPS)) {
      const cells = Object.entries(PLAYERS).map(([name, who]) => {
        const all = Array.from({ length: name === "ahead" ? Math.ceil(deals / 2) : deals }, (_, i) => fight(group, DECKS[deck]!, who, i + 1));
        const won = all.filter((x) => x.won);
        const mean = (g: (x: (typeof all)[number]) => number): string => (won.length === 0 ? "-" : (won.reduce((n, x) => n + g(x), 0) / won.length).toFixed(1));
        return `${name} ${Math.round((100 * won.length) / all.length)}% ${mean((x) => 16 - x.left)}hp ${mean((x) => x.turns)}t`.padEnd(26);
      });
      console.log(group.padEnd(9), cells.join(" "));
    }
  }
}
void ENDS;
