// The round at the turn's end (T4 unit fall-round, 2026-12-19): promises 7, 13, 14 and 23 of bible/plan.ts, Bold with
// a player who never strikes, and F13's other arms. Each example is a function of the game it plays, so each break runs
// the same example on a planted copy of the game and sees it fail.

import { describe, expect, it } from "vitest";
import type { CardUid, CaseDef, EncSim, EventBlock, Game, GameState, LogEntry, Mechanic, TurnEnd } from "../../../packages/core/src/index.ts";
import { endTurnPlan, legalAction, legalActions } from "../../../packages/core/src/index.ts";
import { BASIC, STARTER, STATUS } from "../content/keys.ts";
import { cardOf, idOf } from "../mechanics/fall/data.ts";
import { join, powerOf, theHunter, toughnessOf } from "../mechanics/fall/floor.ts";
import { fallOf } from "../mechanics/state.ts";
import type { FallRun, FallState, FallTuning, PelagicTuning } from "../mechanics/types.ts";
import { FALL, FALL_EV } from "../mechanics/types.ts";
import { act, edit, endTurn, fightOf, flat, read } from "./helpers/fight.ts";
import { HUNT, game as fixture } from "./helpers/fixture.ts";
import { FOES, hunt, testKey, withTestFoes } from "./helpers/foes.ts";

/** A hunter that strikes 2 behind four kin that show Guard (promise 14's wall). */
const BEHIND_FOUR: CaseDef = hunt("behind-four", FOES.plain, [FOES.stone, FOES.stone, FOES.stone, FOES.stone]);
const withFights = (g: Game, cases: readonly CaseDef[]): Game => ({ ...g, content: { ...g.content, cases: { ...g.content.cases, ...Object.fromEntries(cases.map((c) => [c.id, c])) } } });
const game = withFights(withTestFoes(fixture), [BEHIND_FOUR]);
const DECK = [...Array.from({ length: 4 }, () => idOf(BASIC.drift)), ...Array.from({ length: 6 }, () => "rockfish")];

// ---- reading and planting a fight ------------------------------------------------------------------------------------

/** The fight's floor as given: these followers, ids from 1 in this order, ready or (`fresh`) joined this turn. */
function withFloor(g: Game, s: GameState, kinds: readonly string[], change: (f: FallState) => void = () => {}, fresh = false): GameState {
  return edit(g, s, (es) => {
    const f = fallOf(es);
    if (f === null) throw new Error("no fall in this fight");
    for (const k of kinds) {
      const x = join(es, f, idOf(k), null, 0);
      if (x !== null) x.isNew = fresh;
    }
    change(f);
  });
}

const fallIn = (g: Game, s: GameState): FallState => {
  const f = fallOf(read(g, s));
  if (f === null) throw new Error("no fall in this fight");
  return f;
};
function hunterHp(g: Game, s: GameState): number {
  const es = read(g, s);
  const h = theHunter(es);
  return es.enc.enemies.find((e) => e.uid === h)?.hp ?? 0;
}
const hp = (g: Game, s: GameState): number => read(g, s).run.hp;

type FallEvent = { readonly ev: string; readonly n: number; readonly block: number | undefined };
const fallEvents = (events: readonly EventBlock[]): FallEvent[] =>
  flat(events as unknown as LogEntry[]).flatMap((e) => (e.e === "mech" && e.by === FALL ? [{ ev: e.ev, n: e.n, block: e.about?.block }] : []));

/** The round alone on a copy (no hunt's turn after it), by the game's own module: what it leaves on the floor. */
function roundOn(g: Game, s: GameState, payload: string): GameState {
  return edit(g, s, (es) => {
    const f = fallOf(es);
    if (f === null) throw new Error("no fall in this fight");
    (g.rules.mechanics.defining as unknown as FallModule).hooks.turnEnd?.(es, f, { payload, heard: [] });
  });
}

type FallModule = Mechanic<FallState, FallRun>;
/** A copy of the game whose fall has these members in place of its own: a planted defect. */
function planted(g: Game, members: (real: FallModule) => Partial<FallModule>): Game {
  const real = g.rules.mechanics.defining as unknown as FallModule;
  const m = Object.defineProperties({}, Object.getOwnPropertyDescriptors(real)) as FallModule;
  for (const [k, v] of Object.entries(members(real))) Object.defineProperty(m, k, { value: v, enumerable: true });
  return { ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, defining: m as unknown as Mechanic } } };
}

/** The game under one of the fall's fork arms (a tuning value by its key). */
function withFallTuning(g: Game, change: Partial<FallTuning>): Game {
  const t = g.content.tuning as PelagicTuning;
  return { ...g, content: { ...g.content, tuning: { ...t, mech: { ...t.mech, [FALL]: { ...t.mech[FALL], ...change } } } as PelagicTuning } };
}

const faultsOf = () => {
  const faults: string[] = [];
  const check = (what: string, got: unknown, want: unknown) => {
    if (JSON.stringify(got) !== JSON.stringify(want)) faults.push(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`);
  };
  return { faults, check };
};

// ---- promise 7: eating -----------------------------------------------------------------------------------------------

/** Promise 7's example: who eats, how much, in what order, what it rests and grows, and Gulp. */
function eatingHolds(g: Game): string[] {
  const { faults, check } = faultsOf();
  const start = fightOf(g, HUNT.alone, DECK);

  // A fall of 3 under two eaters and a Gulp striker: the first to join takes 2, the next 1, and the Gulp finds none.
  const three = withFloor(g, start, ["rockfish", "grouper", "brittle-star"], (f) => (f.fall = 3));
  const ate = fallIn(g, roundOn(g, three, "1:e,2:e,3:s"));
  check("eaters: bites", ate.followers.map((f) => f.bites), [2, 1, 0]);
  check("eaters: rested", ate.followers.map((f) => f.rested), [true, true, false]);
  check("eaters: the fall", ate.fall, 0);
  const es = read(g, roundOn(g, three, "1:e,2:e,3:s"));
  const fs = fallOf(es)!;
  check("eaters: the first's body", [powerOf(es, fs, fs.followers[0]!), toughnessOf(es, fs, fs.followers[0]!)], [4, 4]);

  // The order they joined, not the order named: Bosun joined first and takes 2 of 3.
  const named = fallIn(g, roundOn(g, withFloor(g, start, ["grouper", "rockfish"], (f) => (f.fall = 3)), "2:e,1:e"));
  check("the order they joined", named.followers.map((f) => f.bites), [2, 1]);

  // Each bite lasts the fight: the next turn the eaters stand grown and ready.
  const next = fallIn(g, endTurn(g, three, "1:e,2:e,3:s").state);
  check("the next turn: bites", next.followers.map((f) => f.bites), [2, 1, 0]);
  check("the next turn: rested", next.followers.map((f) => f.rested), [false, false, false]);

  // Gulp 3 eats as it strikes, before its damage, and does not rest: a 1/3 Brittle Star over a fall of 5 strikes for 4.
  const gulp = withFloor(g, start, ["brittle-star"], (f) => (f.fall = 5));
  const gulped = fallIn(g, roundOn(g, gulp, "1:s"));
  check("Gulp: bites, rested, the fall", [gulped.followers[0]?.bites, gulped.followers[0]?.rested, gulped.fall], [3, false, 2]);
  const struck = endTurn(g, gulp, "1:s");
  check("Gulp: the hunter's wound", hunterHp(g, gulp) - hunterHp(g, struck.state), 4);
  check("Gulp: its event before its strike", fallEvents(struck.events).filter((e) => e.ev === FALL_EV.gulp || e.ev === FALL_EV.strike).map((e) => [e.ev, e.n]), [[FALL_EV.gulp, 3], [FALL_EV.strike, 4]]);
  return faults;
}

describe("eating", () => {
  it("promise 7: eating rests a follower and takes up to 2, eaters eat in the order they joined, a bite is +1/+1 for the fight, Gulp eats as it strikes", () => {
    expect(eatingHolds(game)).toEqual([]);
  });
});

// ---- promise 23: Shoal -----------------------------------------------------------------------------------------------

/** Promise 23's example: what three Lanternfish (1/1, Shoal) deal the hunter, striking together or not. */
function shoalHolds(g: Game): string[] {
  const { faults, check } = faultsOf();
  const start = fightOf(g, HUNT.alone, DECK);
  const wound = (kinds: readonly string[], payload: string) => {
    const s = withFloor(g, start, kinds);
    return hunterHp(g, s) - hunterHp(g, endTurn(g, s, payload).state);
  };
  check("three striking: 3 each", wound(["lanternfish", "lanternfish", "lanternfish"], "1:s,2:s,3:s"), 9);
  check("two striking, one guarding: 2 each", wound(["lanternfish", "lanternfish", "lanternfish"], "1:s,2:s,3:g>h"), 4);
  check("a Rockfish beside two: no Shoal, adds none", wound(["lanternfish", "lanternfish", "rockfish"], "1:s,2:s,3:s"), 6);
  // Lantern Shard: "Shoal gives +2 for each other Shoal striker", so three striking deal 5 each.
  const shard = withFloor(g, fightOf(g, HUNT.alone, DECK, { keepsakes: [idOf("lantern-shard")] }), ["lanternfish", "lanternfish", "lanternfish"]);
  check("three striking under Lantern Shard: 5 each", hunterHp(g, shard) - hunterHp(g, endTurn(g, shard, "1:s,2:s,3:s").state), 15);
  return faults;
}

describe("Shoal", () => {
  it("promise 23: Shoal is +1 power for each other Shoal follower striking with it", () => {
    expect(shoalHolds(game)).toEqual([]);
  });
});

// ---- promise 13: Bold ------------------------------------------------------------------------------------------------

const rises = (g: Game, s: GameState, payload: string): number[] => fallEvents(endTurn(g, s, payload).events).filter((e) => e.ev === FALL_EV.bold).map((e) => e.n);

/** Promise 13's example: turns that wait, guard, eat, strike, bite, strike into a wall, and turns nobody could strike. */
function boldReads(g: Game): string[] {
  const { faults, check } = faultsOf();
  const alone = fightOf(g, HUNT.alone, DECK);
  const ready = withFloor(g, alone, ["rockfish"]);
  // Turn 1, the fight's first: it fires on no turn number.
  check("a ready follower waits on turn 1", rises(g, ready, ""), [1]);
  check("it guards", rises(g, ready, "1:g>h"), [1]);
  check("it eats", rises(g, withFloor(g, alone, ["rockfish"], (f) => (f.fall = 2)), "1:e"), []);
  check("one eats, one waits", rises(g, withFloor(g, alone, ["rockfish", "grouper"], (f) => (f.fall = 2)), "1:e"), [1]);
  check("a tender is a wait", rises(g, withFloor(g, alone, ["sea-lily"]), "1:t"), [1]);
  check("it strikes the hunter", rises(g, ready, "1:s"), []);
  check("the Bite alone wounds the hunter", rises(g, ready, ";bite"), []);
  check("it strikes into a wall", rises(g, withFloor(g, fightOf(g, testKey("wall"), DECK), ["rockfish"]), "1:s"), [1]);
  check("only a follower joined this turn", rises(g, withFloor(g, alone, ["rockfish"], undefined, true), ""), []);
  check("an empty floor", rises(g, alone, ""), []);

  // By one more each time: 1, then 2; the hunter's Bold status holds the sum, and its strikes carry Through.
  const second = endTurn(g, ready, "").state;
  check("the second wait", rises(g, second, ""), [2]);
  const after = endTurn(g, second, "").state;
  const f = fallIn(g, after);
  check("Bold: rises and their sum", [f.bold, f.boldSum], [2, 3]);
  const es = read(g, after);
  check("the hunter's Bold", (es.enc.enemies.find((e) => e.uid === theHunter(es))?.statuses as Record<string, number>)[STATUS.bold], 3);

  // The preview shows the rise before End turn.
  check("the plan's Bold", (endTurnPlan(g, ready, "")?.mech ?? []).filter((e) => e.ev === FALL_EV.bold).map((e) => e.n), [1]);
  return faults;
}

/** Bold reading "could have struck" as "stands": a follower joined this turn counts. */
const countsNewFollowers = (g: Game): Game =>
  planted(g, (real) => ({
    hooks: {
      ...real.hooks,
      turnEnd: (es: EncSim, s: FallState, end: TurnEnd) => {
        for (const f of s.followers) f.isNew = false;
        real.hooks.turnEnd?.(es, s, end);
      },
    },
  }));

const STARTER_DECK = STARTER.map(idOf);

/** A player who lays a source and plays every follower it can, and never strikes: each turn, who could strike and whether Bold rose. */
function neverStriking(g: Game, seed: number, turns: number): { readonly turn: number; readonly couldStrike: boolean; readonly rose: boolean }[] {
  const out: { turn: number; couldStrike: boolean; rose: boolean }[] = [];
  let s = fightOf(g, HUNT.alone, STARTER_DECK, { seed });
  for (let turn = 1; turn <= turns; turn++) {
    for (;;) {
      const es = read(g, s);
      const legal = legalActions(g, s);
      // A choice a card left open (Whisk's look): its first answer.
      if (!legal.some((l) => l.key.startsWith("endTurn:"))) {
        if (legal[0] === undefined) break;
        s = act(g, s, legal[0].key).state;
        continue;
      }
      const play = legal.find((l) => {
        const m = /^play:(\d+)$/.exec(l.key);
        const inst = m === null ? undefined : es.run.deck[Number(m[1]) as CardUid];
        const kind = inst === undefined ? undefined : cardOf(g, inst.card)?.kind;
        return kind === "source" || kind === "follower";
      });
      if (play === undefined) break;
      s = act(g, s, play.key).state;
    }
    const couldStrike = fallIn(g, s).followers.some((f) => !f.isNew && !f.rested);
    const r = endTurn(g, s, "");
    out.push({ turn, couldStrike, rose: fallEvents(r.events).some((e) => e.ev === FALL_EV.bold) });
    s = r.state;
    if (s.screen.screen !== "encounter" || s.screen.enc.outcome !== null) break;
  }
  return out;
}

describe("Bold", () => {
  it("promise 13: Bold rises when the hunter lost no health and a follower that could have struck did not eat, by one more each time, on no turn number, and the preview shows it", () => {
    expect(boldReads(game)).toEqual([]);
  });

  it("promise 13: a player who never strikes sees Bold rise on every turn a follower could have struck, and on no other", () => {
    for (const seed of [1, 2, 3]) {
      const turns = neverStriking(game, seed, 8);
      expect(turns.map((t) => t.rose)).toEqual(turns.map((t) => t.couldStrike));
      expect(turns[0]?.couldStrike).toBe(false);
      expect(turns.some((t) => t.rose)).toBe(true);
    }
  });

  it("break: Bold on a turn no follower could strike, caught by promise 13's example", () => {
    expect(boldReads(countsNewFollowers(game))).toContain("only a follower joined this turn: [1], not []");
  });
});

// ---- promise 14: Maren's Bite ----------------------------------------------------------------------------------------

/** Promise 14's example: three Bites past four kin, what each costs her and the hunter, and the refusal at the price. */
function bitePrices(g: Game, form: FallTuning["bite"]["form"] = "rising"): string[] {
  const { faults, check } = faultsOf();
  let s = fightOf(g, BEHIND_FOUR.id, DECK);
  const costs: number[] = [];
  const wounds: number[] = [];
  for (let i = 0; i < 3; i++) {
    const bit = endTurn(g, s, ";bite").state;
    costs.push(hp(g, endTurn(g, s, "").state) - hp(g, bit));
    wounds.push(hunterHp(g, s) - hunterHp(g, bit));
    s = bit;
  }
  check("what each Bite costs her", costs, form === "rising" ? [2, 3, 4] : [2, 2, 2]);
  check("what each takes of the hunter, past four kin", wounds, [1, 1, 1]);
  const price = costs[2]! + (form === "rising" ? 1 : 0);
  const at = (health: number) => edit(g, s, (es) => (es.run.hp = health));
  check("refused at its price", legalAction(g, at(price), "endTurn:;bite") === null, true);
  check("refused below its price", legalAction(g, at(price - 1), "endTurn:;bite") === null, true);
  check("taken above its price", legalAction(g, at(price + 1), "endTurn:;bite") === null, false);
  return faults;
}

/** The Bite accepted at its price. */
const bitesAtItsPrice = (g: Game): Game =>
  planted(g, (real) => ({
    endTurn: { ...real.endTurn!, problem: (es: EncSim, payload: string) => {
      const why = real.endTurn!.problem(es, payload);
      return why !== null && why.startsWith("Your Bite costs") ? null : why;
    } },
  }));

describe("Maren's Bite", () => {
  it("promise 14: the Bite is 2 of her health for 1 of the hunter's, past every kin, 1 more each time, refused at its price or less", () => {
    expect(bitePrices(game)).toEqual([]);
  });

  it("break: a Bite taken at its price, caught by promise 14's example", () => {
    expect(bitePrices(bitesAtItsPrice(game))).toContain("refused at its price: false, not true");
  });

  it("F13's flat arm: every Bite costs the first price", () => {
    expect(bitePrices(withFallTuning(game, { bite: { price: 2, step: 1, form: "flat" } }), "flat")).toEqual([]);
  });

  it("the hunter felled by a strike or by the Bite ends the fight in the round, its kin fled at once (LN2084)", () => {
    for (const [payload, health] of [["1:s", 2], [";bite", 1]] as const) {
      const s = withFloor(game, edit(game, fightOf(game, HUNT.pack, DECK), (es) => {
        const h = es.enc.enemies.find((e) => e.uid === theHunter(es));
        if (h !== undefined) h.hp = health;
      }), ["moray"]);
      const r = endTurn(game, s, payload);
      expect(r.state.run.lastEncounter?.result).toBe("victory");
      expect(fallEvents(r.events).filter((e) => e.ev === FALL_EV.flee).map((e) => e.n)).toEqual([2]);
    }
  });

  it("F13's by-rule arm: the payload holds no Bite, and the game bites in Bold's place", () => {
    const g = withFallTuning(game, { bite: { price: 2, step: 1, form: "byRule" } });
    const ready = withFloor(g, fightOf(g, HUNT.alone, DECK), ["rockfish"]);
    expect(legalAction(g, ready, "endTurn:;bite")).toBeNull();
    const r = endTurn(g, ready, "");
    const evs = fallEvents(r.events);
    expect(evs.filter((e) => e.ev === FALL_EV.bite).map((e) => e.n)).toEqual([2]);
    expect(evs.some((e) => e.ev === FALL_EV.bold)).toBe(false);
    expect(hunterHp(g, ready) - hunterHp(g, r.state)).toBe(1);
  });
});
