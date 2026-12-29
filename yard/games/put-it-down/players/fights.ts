// How single fights go: every group against a deck, by players that need no eyes. `node games/put-it-down/players/fights.ts [deals] [decks|all] [players|all] [groups|all]
// [floor] [things]`, lists with commas: `12 plain,rock near party,lift 7 oil,cage`. The higher the floor, the more everybody wants it put down. What one key more does is in keys.ts.
// `ahead` weighs whole turns by the door's value, and the best few of them a turn further with cards dealt again. The lazy ones have a plan.

import { PLAYS, type Fight, broken, clone, over, people, playsIn, signOf } from "../fight/beam.ts";
import { door } from "../fight/door.ts";
import { GROUPS } from "../fight/foes.ts";
import { book } from "../content/index.ts";
import type { CardInDeck, FightAct } from "../../../packages/run/src/index.ts";

type Line = { readonly keys: readonly FightAct[]; readonly f: Fight; readonly worth: number };
const sig = (f: Fight): string => JSON.stringify([f.h, f.tips, f.nexts, f.slid, f.breath, f.reach, f.arms, f.hold, f.shut, f.stay, f.just, f.owe, f.made, f.winded, f.prop, f.lean, f.lift, f.cage, f.corner, f.lid, f.skate, f.hand, f.waits.map((w) => w.want), f.who.map((w) => [w.uid, w.place, w.side, w.want, w.loose, w.slick, w.nap, w.plan, w.inside, w.weight, w.fell])]);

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
    front = next.sort((a, b) => b.worth - a.worth).slice(0, wide);
  }
  return all.sort((a, b) => b.worth - a.worth);
}
const END: FightAct = { key: "end", kind: "end", moves: false, text: "" };

type Player = (f: Fight, seed: number) => readonly FightAct[];
/** `wide`: with 6 he won 73 of 100 whole runs with rules by which he wins 95 with 16, and with 32 no more: too few ways in his head hide what a deck can do (12-24). */
export const near = (wide = 16, long = 7): Player => (f) => turns(f, wide, long)[0]!.keys;
export const ahead = (wide = 16, tops = 5): Player => (f, seed) => {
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
/** Lazy: he spends no rung that he can keep; and he throws them as far as they go, whatever it costs. */
const careful: Player = (f) => turns(f, 4, 5, (g) => (g.down !== null ? -1e6 : g.reach[0] + g.reach[1]))[0]!.keys;
const wild: Player = (f) => turns(f, 4, 5, (g) => (g.down !== null ? -1e6 : -g.who.reduce((n, w) => n + w.want, 0)))[0]!.keys;
/** Only ever pulls: what a fight is without a hand of cards. */
const bare: Player = (f) => turns({ ...f, hand: [] }, 6)[0]!.keys;

/**
 * A newcomer. He tries an act, looks at what the page then says, and tries the next on top of it: the number over each head, which says what will be left of
 * it, and the number on END TURN, which says what will be left of the rungs. What a later turn brings he never asks. So he pulls till somebody is thrown,
 * weighs how far by those two numbers, and plays a key where it moves one of them. At the lift he has read its sign too: so much weight at once.
 * `rung`: a rung, a square of that sign, and a sixteenth of what the first people want together count alike to him, for nothing on the page says that one
 * matters more; nobody new has been watched at this fight yet, and between 4 and 28 he wins the same floors. `body`: that one of them is gone; `trip`: that the
 * lift goes down; `off`: how far out he is; `wide`: how many ways he has in his head at once.
 */
const HE = { rung: 14, body: 8, trip: 400, off: 10, wide: 3 };
/** What the page shows him at a glance. */
function glance(f: Fight): number {
  if (over(f) === "won") return 1000;
  // Worse than any number over their heads: with 1000 taken off he let the piano fall on purpose wherever they wanted more than that together (test/players.test.ts).
  if (f.down !== null) return -1e6;
  return -[...people(f), ...f.waits].reduce((n, w) => n + HE.body + (w.want * PLAYS) / playsIn(f), 0) + (f.lid.includes("cake") ? 25 : 0) - HE.rung * broken(f) + (f.lift === null ? 0 : HE.rung * Math.min(signOf(f), people(f).reduce((n, w) => n + w.weight, 0)) + HE.trip * f.lift.gone) + (f.cage === undefined ? 0 : HE.rung * f.cage.lit) + (f.corner === undefined ? 0 : 2 * HE.rung * (2 * f.corner.n + (f.corner.been[0] !== f.corner.been[1] ? 1 : 0)));
}
/** `d`: a roll of his own, 0 to 1. */
export const newcomer = (d: () => number): ((f: Fight) => readonly FightAct[]) => (f) => turns(f, HE.wide, 8, (g) => glance(g) + (d() - 0.5) * HE.off)[0]!.keys;
/** A roll of one's own, 0 to 1. */
export function dice(seed: number): () => number {
  let a = (seed * 7919) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const PLAYERS: Readonly<Record<string, Player>> = { careful, wild, bare, looks: (f, seed) => newcomer(dice(seed))(f), near: near(), ahead: ahead() };

/** What a fight that was lost counts, in rungs. */
export const LOST = 24;
/** The first ten, and with six keys of each way to win. */
export const DECKS: Readonly<Record<string, readonly string[]>> = {
  plain: book.starter,
  rock: [...book.starter, "foot", "otherside", "rock", "seasick", "seesaw", "aswere"],
  crates: [...book.starter, "upstairs", "aside", "through", "longway", "counter", "round"],
  music: [...book.starter, "hum", "play", "tune", "quiet", "encore", "three"],
  seat: [...book.starter, "inyougo", "bestseat", "three", "afteryou", "hum", "lend"],
  pull: [...book.starter, "yourback", "heave", "nosaw", "useful", "prop", "heavier"],
  low: [...book.starter, "myback", "allgot", "worn", "guilt", "second", "myback"],
};
/** `deck`: the keys by id, a `+` behind one that is tuned. `floor`: 1 to 13. */
export function fight(group: string, deck: readonly string[], who: Player, seed: number, floor = 1, things: readonly string[] = []): { readonly won: boolean; readonly left: number; readonly turns: number; readonly trail: readonly string[] } {
  const cards: CardInDeck[] = deck.map((id, i) => ({ uid: `c${i}`, id: id.replace("+", ""), level: id.endsWith("+") ? 1 : 0 }));
  let f = door.start({ seed, act: 1, rank: GROUPS[group]!.rank, group, foes: GROUPS[group]!.foes, deck: cards, artifacts: things.map((id) => ({ id, counts: {} })), health: book.numbers.health, healthMax: book.numbers.health, own: { late: false, floor: floor - 1 }, rules: book.tongue.rules({ offer: 0, mends: 0, price: 1, rest: 1, ...book.numbers.rules, foeHits: book.numbers.foeHits.hard }, things) });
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
  const deals = Number(process.argv[2] ?? 10), floor = Number(process.argv[6] ?? 1);
  const named = (at: number, all: readonly string[]): readonly string[] => ((said) => (said === undefined || said === "all" ? all : said.split(",")))(process.argv[at]);
  const decks = named(3, Object.keys(DECKS)), players = named(4, Object.keys(PLAYERS)), groups = named(5, Object.keys(GROUPS)), things = named(7, []);
  for (const deck of decks) {
    console.log(`\n${deck}, on Hard, on floor ${floor}, ${deals} deals: won, rungs of ${book.numbers.health} (one that was lost counts ${LOST}), turns`);
    for (const group of groups) {
      const cells = players.map((name) => {
        const all = Array.from({ length: name === "ahead" ? Math.ceil(deals / 2) : deals }, (_, i) => fight(group, DECKS[deck]!, PLAYERS[name]!, i + 1, floor, things));
        const mean = (g: (x: (typeof all)[number]) => number): string => (all.reduce((n, x) => n + g(x), 0) / all.length).toFixed(1);
        return `${name} ${Math.round((100 * all.filter((x) => x.won).length) / all.length)}% ${mean((x) => (x.won ? book.numbers.health - x.left : LOST))} ${mean((x) => x.turns)}t`.padEnd(24);
      });
      console.log(group.padEnd(9), cells.join(" "));
    }
  }
}
