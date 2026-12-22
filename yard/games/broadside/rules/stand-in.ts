// A small fight that stands behind the door until the real one is chosen, so that whole runs can be played. The sea is
// seven lanes. Foes show the lanes they will fire on; the ship may step a lane a turn for nothing, and hits harder up
// close. It speaks verbs as the real fight will: a table of its own beside the run's.

import { die, newDice, some } from "./dice.ts";
import { type FightAct, type FightDoor, pocket } from "./fight-door.ts";
import type { Hands } from "./run-verbs.ts";
import type { Artifact, CardInDeck, Held, Json, Rules, Use } from "./types.ts";
import { type Tongue, verb } from "./verbs.ts";

const LANES = 7;
/** From this turn on every hit grows by 2 a turn, so that no fight goes on for ever. */
const LATE = 12;

type Foe = { readonly id: string; readonly hullMax: number; hull: number; lane: number; shield: number; mines: number; aims: number };
type Fight = {
  turn: number;
  seed: number;
  rolled: number;
  readonly rules: Rules;
  readonly artifacts: Held[];
  readonly cards: Readonly<Record<string, CardInDeck>>;
  draw: string[];
  hand: string[];
  gone: string[];
  hull: number;
  hullMax: number;
  lane: number;
  shield: number;
  energy: number;
  /** Steps still free this turn, and steps made in it. */
  steps: number;
  made: number;
  aim: number;
  foes: Foe[];
  readonly earned: Use[];
};

/** What a foe is: its hull, how it moves, and what it does turn by turn, over and over. */
export type StandInFoe = { readonly hull: number; readonly moves: "close" | "cross" | "hold"; readonly acts: readonly (readonly Use[])[] };

type AtFight = Hands & { readonly f: Fight; readonly foe: Foe | null; readonly door: { deal(n: number): void; strike(foe: Foe, n: number): void; hurt(n: number): void } };

export type FightWords = {
  hit(n: number, times: number): string;
  rake(n: number): string;
  wake(n: number): string;
  shield(n: number): string;
  aim(n: number): string;
  mine(n: number): string;
  blast(n: number): string;
  helm(n: number): string;
  draw(n: number): string;
  power(n: number): string;
  once(): string;
  leak(n: number): string;
  fire(n: number, wide: number): string;
  brace(n: number): string;
  energy(n: number): string;
  hand(n: number): string;
};

type N = { readonly n: number };

export const standInVerbs = (say: FightWords) => ({
  hit: verb<{ readonly n: number; readonly times?: number }, AtFight>({
    run: (c, p) => { for (let i = 0; i < (p.times ?? 1) && c.foe; i++) c.door.strike(c.foe, p.n + c.f.aim); },
    words: (p) => say.hit(p.n, p.times ?? 1), worth: (p) => p.n * (p.times ?? 1), reads: ["aim"], aims: "foe",
  }),
  rake: verb<N, AtFight>({
    run: (c, p) => { for (const x of c.f.foes.filter((x) => Math.abs(x.lane - c.f.lane) <= 1)) c.door.strike(x, p.n + c.f.aim); },
    words: (p) => say.rake(p.n), worth: (p) => p.n * 1.6, reads: ["aim", "steps"],
  }),
  wake: verb<N, AtFight>({ run: (c, p) => { if (c.foe) c.door.strike(c.foe, p.n * c.f.made + c.f.aim); }, words: (p) => say.wake(p.n), worth: (p) => p.n * 1.6, reads: ["steps"], aims: "foe" }),
  shield: verb<N, AtFight>({ run: (c, p) => void (c.f.shield += p.n), words: (p) => say.shield(p.n), worth: (p) => p.n * 0.95 }),
  aim: verb<N, AtFight>({ run: (c, p) => void (c.f.aim += p.n), words: (p) => say.aim(p.n), worth: (p) => p.n * 6, makes: ["aim"] }),
  mine: verb<N, AtFight>({ run: (c, p) => { if (c.foe) c.foe.mines += p.n; }, words: (p) => say.mine(p.n), worth: (p) => p.n * 3, makes: ["mine"], aims: "foe" }),
  blast: verb<N, AtFight>({ run: (c, p) => { if (c.foe) hurtFoe(c.foe, p.n * c.foe.mines); }, words: (p) => say.blast(p.n), worth: (p) => p.n * 3, reads: ["mine"], aims: "foe" }),
  helm: verb<N, AtFight>({ run: (c, p) => void (c.f.steps += p.n), words: (p) => say.helm(p.n), worth: (p) => p.n * 3, makes: ["steps"] }),
  draw: verb<N, AtFight>({ run: (c, p) => c.door.deal(p.n), words: (p) => say.draw(p.n), worth: (p) => p.n * 3.5 }),
  power: verb<N, AtFight>({ run: (c, p) => void (c.f.energy += p.n), words: (p) => say.power(p.n), worth: (p) => p.n * 6 }),
  once: verb<Record<never, never>, AtFight>({ run: () => {}, words: () => say.once(), worth: () => -1 }),
  leak: verb<N, AtFight>({ run: (c, p) => c.door.hurt(p.n), words: (p) => say.leak(p.n), worth: (p) => -p.n - 3 }),
  // What foes do. The forecast weighs them; nobody drafts them.
  fire: verb<{ readonly n: number; readonly wide: number }, AtFight>({
    run: (c, p) => { if (c.foe && Math.abs(c.foe.aims - c.f.lane) <= p.wide) c.door.hurt(Math.round(p.n * c.f.rules.foeHits) + 2 * Math.max(0, c.f.turn - LATE)); },
    words: (p) => say.fire(p.n, p.wide), worth: (p) => p.n,
  }),
  brace: verb<N, AtFight>({ run: (c, p) => { if (c.foe) c.foe.shield += p.n; }, words: (p) => say.brace(p.n), worth: (p) => p.n * 0.5 }),
  // What stands as long as an artifact is held.
  energy: verb<N>({ rule: (r, p) => void (r["energy"] = (r["energy"] ?? 0) + p.n), words: (p) => say.energy(p.n), worth: (p) => p.n * 110 }),
  hand: verb<N>({ rule: (r, p) => void (r["hand"] = (r["hand"] ?? 0) + p.n), words: (p) => say.hand(p.n), worth: (p) => p.n * 55 }),
});

function hurtFoe(foe: Foe, n: number): void {
  const through = Math.max(0, n - foe.shield);
  foe.shield = Math.max(0, foe.shield - n);
  foe.hull = Math.max(0, foe.hull - through);
}

type StandInAct = FightAct & { readonly kind: "card" | "move" | "end"; readonly uid?: string; readonly foe?: number; readonly by?: number };

export function standIn(book: { readonly tongue: Tongue<Hands>; readonly artifacts: Readonly<Record<string, Artifact>>; readonly foes: Readonly<Record<string, StandInFoe>> }): FightDoor<Fight> {
  // The table behind this tongue holds the fight's verbs too, so it can act with the fight's hands.
  const tongue = book.tongue as unknown as Tongue<AtFight>;
  const alive = (f: Fight): Foe[] => f.foes.filter((x) => x.hull > 0);
  const actsOf = (f: Fight, foe: Foe): readonly Use[] => {
    const { acts } = book.foes[foe.id] as StandInFoe;
    return acts[(f.turn - 1) % acts.length] ?? [];
  };
  const copy = (f: Fight): Fight => ({ ...f, draw: [...f.draw], hand: [...f.hand], gone: [...f.gone], earned: [...f.earned], foes: f.foes.map((x) => ({ ...x })), artifacts: f.artifacts.map((h) => ({ ...h, counts: { ...h.counts } })) });

  /** What a verb acts with, on a state of its own. */
  const hands = (f: Fight, foe: Foe | null): AtFight => ({
    ...pocket(f.earned, {
      hull: (n) => void (f.hull = Math.max(0, Math.min(f.hullMax, f.hull + n))),
      hullMax: (n) => void ((f.hullMax += n), (f.hull = Math.min(f.hullMax, f.hull + Math.max(0, n)))),
      repair: (share) => void (f.hull = Math.min(f.hullMax, f.hull + Math.round(share * f.hullMax))),
    }),
    f, foe,
    door: {
      deal: (n) => deal(f, n),
      // Up close a hit does half as much again.
      strike: (x, n) => hurtFoe(x, Math.abs(x.lane - f.lane) <= 1 ? Math.floor(n * 1.5) : n),
      hurt(n) {
        const through = Math.max(0, n - f.shield);
        f.shield = Math.max(0, f.shield - n);
        f.hull = Math.max(0, f.hull - through);
      },
    },
  });

  function deal(f: Fight, n: number): void {
    for (let i = 0; i < n && f.hand.length < 10; i++) {
      if (f.draw.length === 0) {
        f.draw = shuffled(f, f.gone);
        f.gone = [];
      }
      const uid = f.draw.pop();
      if (uid === undefined) return;
      f.hand.push(uid);
    }
  }
  function shuffled(f: Fight, uids: readonly string[]): string[] {
    const dice = newDice(f.seed);
    dice.rolled.fight = f.rolled;
    const out = some(die(dice, "fight"), uids, uids.length);
    f.rolled = dice.rolled.fight;
    return out;
  }

  function moment(f: Fight, on: string): void {
    for (const held of f.artifacts) {
      for (const hook of book.artifacts[held.id]?.when ?? []) {
        if (hook.on !== on) continue;
        if (hook.every !== undefined && (held.counts[on] = ((held.counts[on] ?? 0) + 1) % hook.every) !== 0) continue;
        tongue.run(hands(f, alive(f)[0] ?? null), hook.does);
      }
    }
  }

  function beginTurn(f: Fight): void {
    f.turn++;
    Object.assign(f, { shield: 0, energy: f.rules["energy"] ?? 3, steps: 1, made: 0 });
    for (const x of f.foes) x.aims = f.lane;
    deal(f, f.rules["hand"] ?? 5);
    if (f.turn === 1) moment(f, "fightBegun");
    moment(f, "turnBegun");
  }

  function endTurn(f: Fight): void {
    for (const uid of f.hand) {
      const c = f.cards[uid] as CardInDeck;
      const face = tongue.face(c.id, c.level);
      if (face.cost === null) tongue.run(hands(f, null), face.does);
    }
    for (const x of alive(f)) hurtFoe(x, x.mines);
    for (const x of f.foes) x.shield = 0;
    for (const x of alive(f)) {
      tongue.run(hands(f, x), actsOf(f, x));
      const { moves } = book.foes[x.id] as StandInFoe;
      if (moves === "close") x.lane += Math.sign(f.lane - x.lane);
      if (moves === "cross") x.lane = (x.lane + 2) % LANES;
    }
    f.gone.push(...f.hand);
    f.hand = [];
    if (over(f) === null) beginTurn(f);
  }

  const over = (f: Fight): "won" | "lost" | null => (f.hull <= 0 ? "lost" : f.foes.every((x) => x.hull <= 0) ? "won" : null);

  /** What the ship would lose if the turn ended now. */
  function coming(f: Fight): number {
    const g = copy(f);
    for (const x of alive(g)) if (x.hull > x.mines) tongue.run(hands(g, x), actsOf(g, x));
    return f.hull - g.hull;
  }

  const legal = (f: Fight): StandInAct[] => {
    if (over(f) !== null) return [];
    const acts: StandInAct[] = [{ key: "end", kind: "end", moves: false, text: "end" }];
    if (f.steps > 0) for (const by of [-1, 1]) if (f.lane + by >= 0 && f.lane + by < LANES) acts.push({ key: `helm:${by}`, kind: "move", moves: true, text: by < 0 ? "left" : "right", by });
    const seen = new Set<string>();
    for (const uid of f.hand) {
      const c = f.cards[uid] as CardInDeck;
      const face = tongue.face(c.id, c.level);
      const same = `${c.id}+${c.level}`;
      if (face.cost === null || face.cost > f.energy || seen.has(same)) continue;
      seen.add(same);
      const act = { kind: "card", moves: false, text: tongue.name(c.id), uid } as const;
      if (tongue.aims(face.does) === "foe") f.foes.forEach((x, foe) => void (x.hull > 0 && acts.push({ ...act, key: `play:${uid}:${foe}`, foe })));
      else acts.push({ ...act, key: `play:${uid}` });
    }
    return acts;
  };

  const step = (from: Fight, act: FightAct): { state: Fight; events: Json[]; reveals: boolean } => {
    const f = copy(from);
    const a = act as StandInAct;
    if (a.kind === "end") endTurn(f);
    else if (a.kind === "move") {
      f.lane += a.by as number;
      f.steps--;
      f.made++;
    } else {
      const c = f.cards[a.uid as string] as CardInDeck;
      const face = tongue.face(c.id, c.level);
      f.energy -= face.cost ?? 0;
      f.hand = f.hand.filter((x) => x !== c.uid);
      tongue.run(hands(f, a.foe === undefined ? null : (f.foes[a.foe] as Foe)), face.does);
      if (!face.does.some((u) => u.v === "once")) f.gone.push(c.uid);
    }
    return { state: f, events: [{ e: a.kind, key: a.key }], reveals: a.kind === "end" || f.hand.length >= from.hand.length };
  };

  return {
    start({ seed, deck, artifacts, foes, hull, hullMax, rules }) {
      const f: Fight = {
        turn: 0, seed, rolled: 0, rules, cards: Object.fromEntries(deck.map((c) => [c.uid, { ...c }])), draw: [], hand: [], gone: deck.map((c) => c.uid),
        artifacts: artifacts.map((h) => ({ ...h, counts: { ...h.counts } })), hull, hullMax, lane: 3, shield: 0, energy: 0, steps: 0, made: 0, aim: 0, earned: [],
        foes: foes.map((id, i) => ({ id, hull: (book.foes[id] as StandInFoe).hull, hullMax: (book.foes[id] as StandInFoe).hull, lane: (1 + i * 2) % LANES, shield: 0, mines: 0, aims: 3 })),
      };
      beginTurn(f);
      return f;
    },
    legal,
    read: (f, key) => legal(f).find((a) => a.key === key) ?? null,
    step,
    forecast: (f) => step(f, { key: "end", kind: "end", moves: false, text: "" }).state,
    over,
    health: (f) => ({ you: f.hull, youMax: f.hullMax, foes: f.foes.reduce((sum, x) => sum + x.hull, 0), foesMax: f.foes.reduce((sum, x) => sum + x.hullMax, 0) }),
    value(f) {
      const left = alive(f).reduce((sum, x) => sum + 4 + Math.max(0, x.hull - 2.5 * x.mines), 0);
      return f.hull - coming(f) - 0.42 * left + 5 * f.aim + 0.4 * f.steps;
    },
    guess(f, seed) {
      const g = { ...copy(f), seed };
      g.draw = shuffled(g, g.draw);
      return g;
    },
    see({ seed: _seed, rolled: _rolled, draw, ...f }) {
      return { ...f, draw: [...draw].sort(), coming: coming({ ...f, seed: 0, rolled: 0, draw }), foes: f.foes.map((x) => ({ ...x, does: tongue.words(actsOf(f as Fight, x)) })) };
    },
    result: (f) => ({ hull: f.hull, turns: f.turn, earned: f.earned, counts: Object.fromEntries(f.artifacts.map((h) => [h.id, h.counts])) }),
  };
}
