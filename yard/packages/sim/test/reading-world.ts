// A made-up game for the reading's tests: its rows come from a few numbers, so what a reading should say is known.
// `world.cards` is the pool: a card adds `worth` to the run's odds (in log odds) once held. A run meets `rewards` offers
// of three, and is told what to do with them by its arm, as the test players are.

import type { Arm, DeckKind, Failed, Pilot, Played } from "../src/reading.ts";
import { pilotOf } from "../src/reading.ts";
import type { Chunk } from "../src/reading-plan.ts";
import { deckKinds, design, forced, inTurn, next } from "../src/reading-plan.ts";
import { mix, mixString, unit } from "../src/model.ts";
import type { KitRow } from "../src/kit-row.ts";

export type World = {
  /** The odds of winning with nothing taken, as log odds: 0 is one half. */
  readonly base: number;
  /** What a person's habits do to it. */
  readonly habits: number;
  readonly cards: readonly { readonly id: string; readonly worth: number; readonly kind?: string }[];
  readonly rewards: number;
  /** Seconds a run. */
  readonly seconds: number;
  /** The quick form of the player: how many times faster, and what it does to the odds. As the full one, if not given. */
  readonly quick?: { readonly times: number; readonly worth: number };
  /** The build before this one, if it is to be played. */
  readonly before?: World;
  /** What the test players hold the cards worth is another there. */
  readonly otherList?: boolean;
};

const FOES = [
  { case: "f_wolf", name: "The Wolf", tier: "normal" },
  { case: "f_giant", name: "The Giant", tier: "elite" },
  { case: "f_queen", name: "The Queen", tier: "boss" },
] as const;

export const row = (over: Partial<KitRow> = {}): KitRow => ({
  ...{ v: 1, game: "made", commit: "c".repeat(40), player: "p", seed: 1, difficulty: "hard", salt: 0, result: "won", act: 3, day: 10, seconds: 5 },
  ...{ end: null, fights: [], cards: [], rests: [], forks: [], gifts: [], deck: [], relics: [], plays: "p", kit: "k1" },
  ...over,
});

/** A run lost in act `act` to a foe, with that many fights won before. */
export function lostTo(act: number, foe: 0 | 1 | 2, over: Partial<KitRow> = {}): KitRow {
  const f = FOES[foe];
  const at = { act, day: 3 + 3 * foe, ...f, hpIn: 24, maxHp: 70 };
  return row({ result: "lost", act, day: at.day, end: { ...f, hpIn: 24, maxHp: 70 }, fights: [{ ...at, hpOut: 0, turns: 5, won: false }], ...over });
}

export function playIn(w: World, kinds: readonly DeckKind[], arm: Arm, seed: number): KitRow {
  const key = mixString(JSON.stringify(arm));
  let rolls = 0;
  const roll = (): number => unit(mix(seed, key, ++rolls));
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(roll() * xs.length)]!;
  const held = new Set<string>();
  const cards: KitRow["cards"][number][] = [];
  const [always, never] = arm.arm === "deck" ? forced(kinds, arm.deck) : arm.arm === "set" ? [arm.always, arm.never] : [[], []];
  for (let i = 0; i < w.rewards; i++) {
    const offered = [...new Set([pick(w.cards), pick(w.cards), pick(w.cards)].map((c) => c.id))];
    let took: string | null = pick(offered);
    if ((arm.arm === "drawn" || arm.arm === "before") && arm.take !== undefined) took = roll() < arm.take ? pick(offered) : null;
    if (arm.arm === "set" || arm.arm === "deck") {
      const wanted = offered.filter((c) => always.includes(c));
      const open = offered.filter((c) => !never.includes(c));
      took = wanted[0] ?? (open.length === 0 ? null : pick(open));
    }
    if (took !== null) held.add(took);
    cards.push({ act: 1 + Math.floor((3 * i) / w.rewards), from: "reward", offered, took });
  }
  const seconds = arm.quick ? w.seconds / (w.quick?.times ?? 1) : w.seconds;
  const odds = w.base + (arm.quick ? (w.quick?.worth ?? 0) : 0) + (arm.who === "habits" ? w.habits : 0) + [...held].reduce((s, id) => s + w.cards.find((c) => c.id === id)!.worth, 0);
  if (roll() < 1 / (1 + Math.exp(-odds))) return row({ seed, cards, deck: [...held], seconds });
  const act = 1 + Math.floor(3 * roll());
  // A run that ends early meets fewer cards.
  return lostTo(act, pick([0, 1, 2, 2, 2]), { seed, cards: cards.filter((c) => c.act <= act), deck: [...held], seconds });
}

/** Plays a whole reading of the made-up game: `seconds` of one processor in all. */
export function readWorld(w: World, seconds: number, seedOf: (c: Chunk, i: number) => number): { played: Played[]; failed: Failed[]; kinds: readonly DeckKind[]; given: Chunk[]; pilot: Pilot | null } {
  const names = [...new Set(w.cards.flatMap((c) => (c.kind === undefined ? [] : [c.kind])))];
  const content = { cards: Object.fromEntries(w.cards.map((c) => [c.id, { id: c.id, name: c.id, type: "skill", rarity: "common", archetype: "neutral", symbols: [], mech: { it: { kind: c.kind ?? "none" } } }])) };
  const kinds = deckKinds({ content } as never, names)?.kinds ?? [];
  const given: Chunk[] = [];
  const played: Played[] = [];
  let settled = null;
  let pilot: Pilot | null = null;
  const spent = (): number => played.reduce((s, p) => s + p.row.seconds, 0);
  const fits = (): number => (played.length === 0 ? Infinity : Math.floor(((seconds - spent()) * played.length) / spent()));
  for (;;) {
    const ask = { whos: ["strongest", "habits"] as const, kinds: inTurn(kinds, "made"), given, played, pilot, alike: { is: "no" } as const, before: w.before !== undefined, known: () => 0, byDrawn: w.otherList ?? false, design: settled, gone: spent() / seconds, fits: fits() };
    if (ask.gone >= 1) break;
    const c = next(ask);
    if (c === null) break;
    if (c === "pilot") {
      pilot = pilotOf(played);
      continue;
    }
    if (c === "design") {
      settled = design(ask);
      continue;
    }
    given.push(c);
    for (let i = 0; i < c.runs; i++) played.push({ arm: c.arm, row: playIn(c.arm.arm === "before" ? w.before! : w, kinds, c.arm, seedOf(c, i)) });
  }
  return { played, failed: [], kinds, given, pilot };
}
