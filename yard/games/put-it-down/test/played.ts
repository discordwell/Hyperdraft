// Fights of every kind, played by chance: every floor's people, the two last fights, both difficulties, any keys of the game in the deck and any things on the lid.

import { die, newDice } from "../../../packages/run/src/index.ts";
import { ARTIFACTS } from "../content/artifacts.ts";
import { book } from "../content/index.ts";
import type { Fight } from "../fight/beam.ts";
import { CARDS } from "../fight/cards.ts";
import { door } from "../fight/door.ts";
import { GROUPS, NOON, WASHING, WET } from "../fight/foes.ts";

export type Played = { readonly says: string; readonly f: Fight; readonly keys: readonly string[]; /** The act that is taken next, null at the end. */ readonly next: string | null };
const DECK = 14, THINGS = 3, ACTS = 45;
const some = (roll: () => number, from: readonly string[], n: number): readonly string[] => Array.from({ length: n }, () => from[Math.floor(roll() * from.length)]!);

export function* played(seeds: number): Generator<Played> {
  for (const group of Object.keys(GROUPS)) for (let seed = 1; seed <= seeds; seed++) {
    const roll = die(newDice(seed * 7919 + group.length), "acts"), hard = seed % 2 === 0, { rank, foes } = GROUPS[group]!;
    const things = [...new Set(some(roll, Object.keys(ARTIFACTS), THINGS))], artifacts = things.map((id) => ({ id, counts: {} }));
    const deck = some(roll, Object.keys(CARDS), DECK).map((id, i) => ({ uid: `c${i + 1}`, id, level: Math.floor(roll() * 2) }));
    let f = door.start({ seed, act: 1, rank, group, foes, deck, artifacts, health: 16, healthMax: 16, own: { late: roll() < 0.3, floor: ((r) => (GROUPS[group]!.act === 1 ? Math.floor(r * 12) : WASHING.includes(group) ? WET + Math.floor(r * 5) : rank === "boss" ? NOON + 12 : NOON + Math.floor(r * (WET - NOON))))(roll()) }, rules: book.tongue.rules({ offer: 0, mends: 0, price: 1, rest: 1, ...book.numbers.rules, foeHits: book.numbers.foeHits[hard ? "hard" : "regular"] }, things) } as Parameters<typeof door.start>[0]);
    for (let n = 0; n < ACTS; n++) {
      const keys = door.over(f) === null ? door.legal(f).map((a) => a.key) : [], plays = keys.filter((k) => k.startsWith("play:")), pulls = keys.filter((k) => k.startsWith("lift:")), of = plays.length > 0 && roll() < 0.7 ? plays : pulls.length > 0 && roll() < 0.7 ? pulls : keys;
      const next = of[Math.floor(roll() * of.length)] ?? null;
      yield { says: `${group} ${seed}, act ${n + 1}: ${next}`, f, keys, next };
      if (next === null) break;
      f = door.step(f, door.read(f, next)!).state;
    }
  }
}
