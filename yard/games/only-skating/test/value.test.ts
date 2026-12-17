// The line's value, progress and parts' worth (unit line-value; 11.1 `value`, `progress`, `relicWorth`; X4-contract "A
// module's value at the search's leaf"), sized from the rules and checked by behaviour, never by a win rate (11.4):
// with its value the searching player rides a line under cover where it lands without it; over the fights it plays it
// rides on between none and all of its turn ends; and promise 23, `progress` never falls. Each behaviour is an example
// written as a function of the game, so a break runs the same example on a planted copy.
//
// Played on the line's fixture game (test/helpers/fixture.ts) until the pack's whole.

import { describe, expect, it } from "vitest";
import type { ActionDef, Game, GameState, LegalAction, Mechanic, RelicDef } from "../../../packages/core/src/index.ts";
import { actionId, addEnemy, arrivalOrigin, cloneState, endTurnThroughEnemyTurn, legalActions, observe, relicId } from "../../../packages/core/src/index.ts";
import { PRIOR_RATES, PRIOR_WEIGHTS, dot, evaluate, makeBot, publicModel, relicFeatures } from "../../../packages/sim/src/index.ts";
import contractCheck from "../../../harness/checks/mechanic/contract.check.ts";
import type { Ctx, Verdict } from "../../../harness/checks/types.ts";
import { plan } from "../bible/plan.ts";
import type { CardKey } from "../content/keys.ts";
import { PART_KEYS, STARTER, part } from "../content/keys.ts";
import { DUES_STATUS } from "../mechanics/debt/fight.ts";
import { line } from "../mechanics/line/index.ts";
import { A_FIGHT, FOE_HP, KINDED_FIRST, HOLD, KEEP, lineRelicWorth, lineValue, nextHand, timesAt } from "../mechanics/line/value.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { giftSizes } from "../mechanics/state.ts";
import type { LineState } from "../mechanics/types.ts";
import { DEBT, LINE } from "../mechanics/types.ts";
import { act, edit, endTurn, fightOf, inHand, lineIn, play, read } from "./helpers/fight.ts";
import { FIXTURE_STATUSES, FOE, FX, fixture, foesOn, plantHand, withContent, withLine, withTuning } from "./helpers/fixture.ts";

const YARD = new URL("../../../", import.meta.url).pathname;

// ---- helpers ---------------------------------------------------------------------------------------------------------

const valueOf = (game: Game, s: GameState, runWorth = 1): number => lineValue(read(game, s), lineIn(game, s), runWorth);
/** The game's defining module's progress in the state's fight, as the engine and the gate read it. */
const progressOf = (game: Game, s: GameState): number => game.rules.mechanics.defining.progress!(read(game, s), lineIn(game, s) as never);
const lineOf = (game: Game, s: GameState): LineState => lineIn(game, s);

/** The state after playing these cards from the hand, in order. */
function playAll(game: Game, s: GameState, keys: readonly CardKey[]): GameState {
  let x = s;
  for (const k of keys) x = play(game, x, inHand(game, x, k)[0]!).state;
  return x;
}

/** The line with its value taken out: the leaf reads the chassis alone. */
const { value: _priced, ...unpricedLine } = line as unknown as Mechanic;
const blind = withLine(unpricedLine as Mechanic);
const zero = withLine({ ...(line as unknown as Mechanic), value: () => 0 });

/** A small seeded generator for the random walks. */
function seeded(seed: number): () => number {
  let x = seed >>> 0 || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) / 0x100000000;
  };
}

type Choose = (game: Game, s: GameState, legal: readonly LegalAction[]) => string | null;
const randomly = (seed: number): Choose => {
  const r = seeded(seed);
  return (_g, _s, legal) => {
    const keys = legal.filter((l) => l.action.t === "play" || l.action.t === "endTurn").map((l) => l.key);
    return keys.length === 0 ? null : keys[Math.floor(r() * keys.length)]!;
  };
};
const greedily = (game: Game): Choose => {
  const bot = makeBot(game, { bot: "greedy" });
  bot.reset();
  return (g, s) => bot.decide(observe(g, s), publicModel(g, s)).key;
};

const DECKS: readonly (readonly CardKey[])[] = [
  STARTER,
  [...STARTER, "five_forty", "three_sixty", "kick_turn", "wind_up", "pressure_flip", "pop_out", "fifty_fifty", "boardslide"],
  [...STARTER, "roll_away", "kickflip", "heelflip", "tail_grab", "stalefish", "hang_on", "mixtape", "carve"],
];

/** Each step of the walks through the fixture's fights: the state before it, and after (null once the fight is over). */
function walkSteps(game: Game, visit: (before: GameState, key: string, after: GameState | null) => void, fights: readonly string[] = [FX.carry, FX.twins, FX.hard, FX.boss]): void {
  let seed = 1;
  for (const fight of fights) {
    for (const deck of DECKS) {
      const start = fightOf(game, fight, deck, { seed });
      for (const choose of [randomly(seed++), greedily(game)]) {
        let s = start;
        for (let i = 0; i < 120 && s.screen.screen === "encounter" && s.screen.enc.outcome === null; i++) {
          const key = choose(game, s, legalActions(game, s));
          if (key === null) break;
          const after = act(game, s, key).state;
          visit(s, key, after.screen.screen === "encounter" && after.screen.enc.outcome === null ? after : null);
          s = after;
        }
      }
    }
  }
}

// ---- value: its parts on planted lines ------------------------------------------------------------------------------

/**
 * The leaf a search reads after ending the turn on `payload`: the turn's end and their turn run on a copy, her next
 * turn not started (core `endTurnThroughEnemyTurn`, as packages/sim/src/turn-search.ts reaches its leaves).
 */
function leafAfter(game: Game, s: GameState, payload: string): GameState {
  const c = cloneState(s);
  endTurnThroughEnemyTurn(read(game, c), payload);
  return c;
}

/** A riding line on the rail at the search's leaf: these cards played and ridden through the Trooper's 6 behind three Braces' Block. */
function ridden(game: Game, keys: readonly CardKey[], deck: readonly CardKey[] = [...STARTER, "five_forty", "three_sixty", "kick_turn", "pop_out", "fifty_fifty", "tail_grab"]): GameState {
  const s = plantHand(game, fightOf(game, FX.rail, deck), [...keys, "brace", "brace", "brace"]);
  return leafAfter(game, playAll(game, s, [...keys, "brace", "brace", "brace"]), "ride");
}

describe("the line's value at a search's leaf", () => {
  it("it reads and writes nothing, is a finite number at every state the walks reach, and reads the same at runWorth 1 and 3 (the line carries nothing into the run)", () => {
    let seen = 0;
    walkSteps(fixture, (before) => {
      const json = JSON.stringify(before);
      const v = valueOf(fixture, before, 1);
      expect(Number.isFinite(v)).toBe(true);
      expect(valueOf(fixture, before, 3)).toBe(v);
      expect(JSON.stringify(before)).toBe(json);
      seen++;
    });
    expect(seen).toBeGreaterThan(100);
  });

  it("promise 20: an empty line, and a line open when the fight is won, are worth nothing", () => {
    expect(valueOf(fixture, fightOf(fixture, FX.rail, STARTER))).toBe(0);
    const open = playAll(fixture, plantHand(fixture, fightOf(fixture, FX.rail, STARTER), ["ollie"]), ["ollie"]);
    expect(valueOf(fixture, open)).toBeGreaterThan(0);
    expect(valueOf(fixture, edit(fixture, open, (es) => void (es.enc.outcome = "victory")))).toBe(0);
  });

  it("an open line is worth what it lands for next turn over a fresh line, at the leaf's price of foe health and KEEP of it", () => {
    // The starter's line: no spin, no reader, so it lands next turn for its own count and the next hand's alike.
    const s = ridden(fixture, ["ollie", "ollie"], STARTER);
    const t = lineOf(fixture, s);
    expect(t.ridden).toBe(1);
    expect(valueOf(fixture, s)).toBeCloseTo(FOE_HP * KEEP * 12, 9);
  });

  it("spin kept is worth its multiplier on the line and on the next hand's tricks; a riding line unwinds a half turn first, none with Air, and Air lands it a quarter more", () => {
    const spun = ridden(fixture, ["five_forty", "ollie"]);
    const flat = ridden(fixture, ["ollie", "ollie"]);
    expect(lineOf(fixture, spun).half).toBe(3);
    expect(valueOf(fixture, spun)).toBeGreaterThan(valueOf(fixture, flat));
    // By hand: the line of 11, at the 540 unwound to two half turns and the next hand's spin on top.
    const es = read(fixture, spun);
    const next = nextHand(es);
    const t = lineTuning(fixture);
    const want = (11 * timesAt(t, 2 + next.half) + next.adds * (timesAt(t, 2 + next.half) - timesAt(t, next.half))) * FOE_HP * KEEP;
    expect(valueOf(fixture, spun)).toBeCloseTo(want, 9);
    // Air works (a gift let off is hers for good): no unwinding, and a line that has ridden lands for a quarter more.
    const withAir = edit(fixture, spun, (x) => void ((x.enc.mech![DEBT] as unknown as { free: string[] }).free = ["air"]));
    const m1 = timesAt(t, 3 + next.half);
    const wantAir = ((11 + next.adds) * m1 * (1 + giftSizes(fixture).air.lands) - next.adds * timesAt(t, next.half)) * FOE_HP * KEEP;
    expect(valueOf(fixture, withAir)).toBeCloseTo(wantAir, 9);
    expect(valueOf(fixture, withAir)).toBeGreaterThan(valueOf(fixture, spun));
  });

  it("a reader in the line is worth what the next hand's tricks of its kind add to it: Pop Out rides for more in a deck of grinds than in one with none", () => {
    const grinds: CardKey[] = [...STARTER, "pop_out", "fifty_fifty", "fifty_fifty", "boardslide", "boardslide", "nosegrind"];
    const flips: CardKey[] = [...STARTER, "pop_out", "kickflip", "kickflip", "heelflip", "heelflip", "pressure_flip"];
    const a = ridden(fixture, ["pop_out", "ollie"], grinds);
    const b = ridden(fixture, ["pop_out", "ollie"], flips);
    expect(lineOf(fixture, a).tricks.map((x) => x.key)).toEqual(lineOf(fixture, b).tricks.map((x) => x.key));
    expect(valueOf(fixture, a) - valueOf(fixture, b)).toBeGreaterThan(FOE_HP * KEEP * 6 * 0.5);
  });

  it("a reader is priced at the step its words and its landing read: on fork quick-line's seven arm Roll Away is worth one more a flip the next hand brings", () => {
    const flips: CardKey[] = [...STARTER, "roll_away", "kickflip", "kickflip", "heelflip", "heelflip", "pressure_flip"];
    const seven = withTuning({ quickLine: "seven" });
    const built = ridden(fixture, ["roll_away", "ollie"], flips);
    const more = ridden(seven, ["roll_away", "ollie"], flips);
    const next = nextHand(read(fixture, built));
    expect(next.kinds.flip).toBeGreaterThan(0);
    const rode = timesAt(lineTuning(fixture), next.half);
    expect(valueOf(seven, more) - valueOf(fixture, built)).toBeCloseTo(FOE_HP * KEEP * next.kinds.flip * rode, 9);
  });

  it("Hold left above what a fresh line starts with is worth HOLD a pip", () => {
    const s = ridden(fixture, ["ollie", "ollie"], STARTER);
    const held = edit(fixture, s, (es) => void ((es.enc.mech![LINE] as unknown as LineState).hold = 2));
    expect(valueOf(fixture, held) - valueOf(fixture, s)).toBeCloseTo(2 * HOLD, 9);
  });
});

// ---- value: by behaviour ------------------------------------------------------------------------------------------------

/** The turn the searching player plays from `s`: the card keys it played, then its end. */
function turnOf(game: Game, s: GameState): { readonly keys: readonly string[]; readonly end: string; readonly state: GameState } {
  const player = makeBot(game, { bot: "t2" });
  player.reset();
  const keys: string[] = [];
  let x = s;
  for (let i = 0; i < 20; i++) {
    const d = player.decide(observe(game, x), publicModel(game, x));
    const m = /^play:(\d+)/.exec(d.key);
    if (m !== null) keys.push(String(x.run.deck[Number(m[1]) as never]!.card));
    x = act(game, x, d.key).state;
    if (d.key.startsWith("endTurn")) return { keys, end: d.key.slice("endTurn:".length), state: x };
  }
  throw new Error("the turn did not end");
}

/**
 * The example (11.4): a 540 in a hand with three Braces, on the rail against the Trooper's 6, from a deck rich in spin.
 * Landing now deals 8; riding behind 15 Block (the 6 and closing in's 2 are covered) carries two half turns into a hand
 * that likely finishes a 720. The searching player's end of that turn.
 */
function spinUnderCover(game: Game): { readonly keys: readonly string[]; readonly end: string; readonly state: GameState } {
  const deck: CardKey[] = [...STARTER, "five_forty", "five_forty", "three_sixty", "three_sixty", "three_sixty", "kick_turn", "kick_turn"];
  const s = plantHand(game, fightOf(game, FX.rail, deck, { seed: 3 }), ["five_forty", "brace", "brace", "brace"], 5);
  return turnOf(game, s);
}

describe("the line's value, by behaviour", () => {
  it("with the line's value the searching player rides a spinning line under cover, and without it lands", () => {
    const priced = spinUnderCover(fixture);
    expect(priced.end).toBe("ride");
    expect(priced.keys).toContain("five_forty");
    expect(priced.keys.filter((k) => k === "brace").length).toBeGreaterThanOrEqual(2);
    // Under cover: it came through with its line.
    expect(lineOf(fixture, priced.state).tricks.length).toBeGreaterThan(0);
    expect(spinUnderCover(blind).end).toMatch(/^land:/);
  });

  it("the leaf it chose: the ride's leaf is over the landing's with the line's value, and under it without", () => {
    const deck: CardKey[] = [...STARTER, "five_forty", "five_forty", "three_sixty", "three_sixty", "three_sixty", "kick_turn", "kick_turn"];
    const ready = (game: Game) => playAll(game, plantHand(game, fightOf(game, FX.rail, deck, { seed: 3 }), ["five_forty", "brace", "brace", "brace"], 5), ["five_forty", "brace", "brace", "brace"]);
    for (const [game, rides] of [[fixture, true], [blind, false]] as const) {
      const s = ready(game);
      const foe = foesOn(game, s)[0]!;
      const leaf = (p: string) => evaluate(read(game, leafAfter(game, s, p)));
      expect(leaf("ride") > leaf(`land:${foe}`)).toBe(rides);
    }
  });

  it("over the fights it plays, the searching player rides on between none and all of its turn ends", () => {
    const share = rideShare(fixture);
    expect(share.ends).toBeGreaterThan(10);
    expect(share.rides).toBeGreaterThan(0);
    expect(share.rides).toBeLessThan(share.ends);
    console.log(`line-value: the searching player rode on ${share.rides} of ${share.ends} turn ends (${((100 * share.rides) / share.ends).toFixed(0)}%) in the fixture's fights`);
  }, 120_000);
});

/** The searching player's turn ends over the fixture's fights with a deck of each route's cards: how many, and how many rode. */
function rideShare(game: Game): { readonly ends: number; readonly rides: number } {
  let ends = 0;
  let rides = 0;
  const decks: readonly (readonly CardKey[])[] = [
    [...STARTER, "five_forty", "three_sixty", "kick_turn", "wind_up", "pop_out", "fifty_fifty"],
    [...STARTER, "pop_out", "fifty_fifty", "boardslide", "nosegrind", "tail_grab", "lockdown"],
  ];
  let seed = 11;
  for (const fight of [FX.rail, FX.carry, FX.hard, FX.boss]) {
    for (const deck of decks) {
      const player = makeBot(game, { bot: "t2" });
      player.reset();
      let s = fightOf(game, fight, deck, { seed: seed++ });
      for (let i = 0; i < 200 && s.screen.screen === "encounter" && s.screen.enc.outcome === null; i++) {
        const d = player.decide(observe(game, s), publicModel(game, s));
        if (d.key.startsWith("endTurn:")) {
          ends++;
          if (d.key === "endTurn:ride") rides++;
        }
        s = act(game, s, d.key).state;
      }
    }
  }
  return { ends, rides };
}

// ---- progress ----------------------------------------------------------------------------------------------------------

/** The fixture with its Trooper biting every other turn: a hit of 4 that mends him 6 (core `mend`; the Greedyguts' bite). */
const mending = withContent((c) => {
  const e = c.enemies[FOE.plain]!;
  const bite: ActionDef = { id: actionId("bite"), name: "Bite", effect: [{ op: "attack", amount: 4, times: 1 }, { op: "mend", amount: 6, target: { sel: "self" } }] as ActionDef["effect"], how: "fist" };
  const first = e.pattern.actions[0]!;
  return { ...c, enemies: { ...c.enemies, [FOE.plain]: { ...e, pattern: { ...e.pattern, actions: [first, bite], then: { kind: "cycle", order: [first.id, bite.id] } } } } };
});

/** Promise 23 as a function of the game: every fall of the line's progress inside a fight the walks play, in words. */
function progressFalls(game: Game): { readonly falls: string[]; readonly rises: number } {
  const falls: string[] = [];
  let rises = 0;
  walkSteps(game, (before, key, after) => {
    const p0 = progressOf(game, before);
    if (p0 < 0 || p0 > 1) falls.push(`progress ${p0} outside 0 to 1`);
    if (after === null) return;
    const p1 = progressOf(game, after);
    if (p1 < p0 - 1e-9) falls.push(`${key}: progress fell from ${p0} to ${p1}`);
    if (p1 > p0 + 1e-9) rises++;
  }, [FX.carry, FX.twins, FX.rail]);
  return { falls, rises };
}

describe("promise 23: `progress` never falls", () => {
  it("promise 23: progress read at every state of the walks never falls, and rises as landings take the starting foes' health", () => {
    const { falls, rises } = progressFalls(fixture);
    expect(falls).toEqual([]);
    expect(rises).toBeGreaterThan(10);
  });

  it("promise 23: where a foe mends, a mend gives no progress back: a foe counts the most a landing has left it down", () => {
    const { falls, rises } = progressFalls(mending);
    expect(falls).toEqual([]);
    expect(rises).toBeGreaterThan(0);
  });

  it("in a fight with a foe that mends, a landing that leaves it standing still counts, and its mend takes none of it back", () => {
    let s = plantHand(mending, fightOf(mending, FX.rail, STARTER), ["ollie", "ollie"]);
    s = playAll(mending, s, ["ollie", "ollie"]);
    const [foe] = foesOn(mending, s);
    s = endTurn(mending, s, `land:${foe}`).state;
    const after = read(mending, s).enc.enemies.find((e) => e.uid === foe)!;
    expect(after.hp).toBeGreaterThan(0);
    const p = progressOf(mending, s);
    expect(p).toBeCloseTo((after.maxHp - after.hp) / after.maxHp, 9);
    expect(p).toBeGreaterThan(0);
    const mended = edit(mending, s, (es) => void (es.enc.enemies.find((e) => e.uid === foe)!.hp = after.maxHp));
    expect(progressOf(mending, mended)).toBe(p);
  });

  it("progress is the share of the starting foes' health the landings took: a foe come in later counts for nothing, and the fight's foes down is 1", () => {
    const s = fightOf(fixture, FX.carry, STARTER);
    expect(progressOf(fixture, s)).toBe(0);
    const [trooper, shield] = foesOn(fixture, s);
    const hurt = edit(fixture, s, (es) => void (es.enc.enemies.find((e) => e.uid === trooper)!.hp -= 14));
    expect(progressOf(fixture, hurt)).toBeCloseTo(14 / 70, 9);
    const joined = edit(fixture, hurt, (es) => void addEnemy(es, FOE.bailiff, { origin: arrivalOrigin(es, FOE.bailiff), cast: null, ownStep: null, from: null, hp: 30 }));
    expect(progressOf(fixture, joined)).toBeCloseTo(14 / 70, 9);
    const down = edit(fixture, joined, (es) => void (es.enc.enemies = es.enc.enemies.filter((e) => e.uid !== trooper && e.uid !== shield)));
    expect(progressOf(fixture, down)).toBe(1);
  });
});

// ---- the parts ----------------------------------------------------------------------------------------------------------

describe("what the parts the line reads are worth a fight", () => {
  it("each part the line reads is worth health a fight; the debt's three and any other relic are not the line's to price", () => {
    const debts = new Set(["cracked_deck", "bailiffs_receipt", "hook_bearings"]);
    for (const k of PART_KEYS) {
      const w = lineRelicWorth(fixture, part(k));
      if (debts.has(k)) expect(w, k).toBe(0);
      else expect(w, k).toBeGreaterThan(0);
      expect(Number.isFinite(w)).toBe(true);
    }
    expect(lineRelicWorth(fixture, relicId("not_a_part"))).toBe(0);
    // Shrine Nose's 3 on her first trick of each turn when it has a kind (T5 r3, LN139): the leaf's price of 3 foe
    // health, on the turns whose first trick has one.
    expect(lineRelicWorth(fixture, part("shrine_nose"))).toBeCloseTo(3 * A_FIGHT.turns * KINDED_FIRST * FOE_HP, 9);
  });

  it("the run policy weighs a part the line prices above one it does not", () => {
    const def = (k: (typeof PART_KEYS)[number]) => fixture.content.relics[part(k)] as RelicDef;
    const worth = (k: (typeof PART_KEYS)[number]) => dot(PRIOR_WEIGHTS, relicFeatures(def(k), 12, PRIOR_RATES, 0, fixture));
    expect(worth("shrine_nose")).toBeGreaterThan(0);
    expect(worth("shrine_nose")).toBeGreaterThan(worth("trench_wheels"));
  });
});

// ---- the breaks ----------------------------------------------------------------------------------------------------------

describe("the breaks, each caught", () => {
  const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
  const ctx: Ctx = { gameId: "only-skating", plan, root: YARD, stamp, workers: 1, plant: null };
  const codes = (v: Verdict) => (v.faults ?? []).map((f) => f.code);
  /** The fixture with the debt's status for a Bailiff's size, which `debt.check` asks of a pack. */
  const checked = (game: Game): Game => ({ ...game, statuses: [...FIXTURE_STATUSES, DUES_STATUS] });

  it("break: a value of 0, caught by the behaviour example: the searching player lands the spinning line it rides with the value", () => {
    expect(spinUnderCover(fixture).end).toBe("ride");
    expect(spinUnderCover(zero).end).toMatch(/^land:/);
  });

  it("break: a value that writes what it reads, caught by mechanic.contract's probe", async () => {
    const m = line as unknown as Mechanic;
    const writes = withLine({ ...m, value: (es, s, rw) => (((s as unknown as LineState).sand += 1), m.value!(es, s, rw)) });
    expect(codes(await contractCheck.run(checked(fixture), ctx))).not.toContain("mechanic.value");
    expect(codes(await contractCheck.run(checked(writes), ctx))).toContain("mechanic.value");
  }, 300_000);

  it("break: a progress that falls, caught by promise 23's example (a mend read back) and by mechanic.contract's probe", async () => {
    const m = line as unknown as Mechanic;
    // The share of the foes' health off them now, with no rule for a mend.
    const mendBlind: Mechanic = {
      ...m,
      progress: (es) => {
        const max = es.enc.enemies.reduce((n, e) => n + e.maxHp, 0);
        return max <= 0 ? 0 : 1 - es.enc.enemies.reduce((n, e) => n + e.hp, 0) / max;
      },
    };
    expect(progressFalls(withLine(mendBlind, mending)).falls.length).toBeGreaterThan(0);
    // One that falls as the turns go.
    const falls = withLine({ ...m, progress: (es) => 1 / (1 + es.enc.turn) });
    expect(codes(await contractCheck.run(checked(falls), ctx))).toContain("mechanic.progress");
  }, 300_000);
});
