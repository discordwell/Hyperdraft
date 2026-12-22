// The round at the turn's end (T4 unit fall-round, 2026-12-19): promises 7, 14 and 23 of bible/plan.ts, and F13's
// other arm. Each example is a function of the game it plays, so each break runs
// the same example on a planted copy of the game and sees it fail.

import { describe, expect, it } from "vitest";
import type { CardUid, CaseDef, EncSim, EventBlock, Game, GameState, LogEntry, Mechanic, TurnEnd } from "../../../packages/core/src/index.ts";
import { endTurnPlan, legalAction, legalActions } from "../../../packages/core/src/index.ts";
import { BASIC, STARTER, STATUS } from "../content/keys.ts";
import { cardOf, idOf } from "../mechanics/fall/data.ts";
import { shownStrikes } from "../mechanics/fall/block.ts";
import { join, powerOf, theHunter, toughnessOf } from "../mechanics/fall/floor.ts";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import { fallOf } from "../mechanics/state.ts";
import type { FallRun, FallState, FallTuning, PelagicTuning } from "../mechanics/types.ts";
import { FALL, FALL_EV } from "../mechanics/types.ts";
import { act, edit, endTurn, fightOf, flat, read } from "./helpers/fight.ts";
import { HUNT, game as fixture } from "./helpers/fixture.ts";
import { FOES, hunt, testKey, withTestFoes } from "./helpers/foes.ts";

const game = withTestFoes(fixture);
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

/** Promise 7's example: who eats, how much, in what order, what it taps and grows, and Gulp. */
function eatingHolds(g: Game): string[] {
  const { faults, check } = faultsOf();
  const start = fightOf(g, HUNT.alone, DECK);

  // A fall of 3 under two eaters and a Gulp striker: the first to join takes 2, the next 1, and the Gulp finds none.
  const three = withFloor(g, start, ["rockfish", "grouper", "brittle-star"], (f) => (f.fall = 3));
  const ate = fallIn(g, roundOn(g, three, "1:e,2:e,3:s"));
  check("eaters: bites", ate.followers.map((f) => f.bites), [2, 1, 0]);
  check("eaters and the striker: tapped", ate.followers.map((f) => f.tapped), [true, true, true]);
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
  check("the next turn: untapped", next.followers.map((f) => f.tapped), [false, false, false]);

  // Gulp 3 eats as it strikes, before its damage: a 1/3 Brittle Star over a fall of 5 strikes for 4.
  const gulp = withFloor(g, start, ["brittle-star"], (f) => (f.fall = 5));
  const gulped = fallIn(g, roundOn(g, gulp, "1:s"));
  check("Gulp: bites, the fall", [gulped.followers[0]?.bites, gulped.fall], [3, 2]);
  const struck = endTurn(g, gulp, "1:s");
  check("Gulp: the hunter's wound", hunterHp(g, gulp) - hunterHp(g, struck.state), 4);
  check("Gulp: its event before its strike", fallEvents(struck.events).filter((e) => e.ev === FALL_EV.gulp || e.ev === FALL_EV.strike).map((e) => [e.ev, e.n]), [[FALL_EV.gulp, 3], [FALL_EV.strike, 4]]);
  return faults;
}

describe("eating", () => {
  it("promise 7: eating taps a follower and takes up to 2, eaters eat in the order they joined, a bite is +1/+1 for the fight, Gulp eats as it strikes", () => {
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
  it("promise 23: Shoal is +1 power for each other Shoal striker", () => {
    expect(shoalHolds(game)).toEqual([]);
  });
});

// ---- promise 13: a fight that runs long ------------------------------------------------------------------------------

/**
 * Promise 13's example: a Tube Worms (0/5) guards a hunter's Strike 2 every turn from the fight's first, and nothing
 * strikes. Each turn's start: the hunter's Grown and the strike it shows; the turn the fight ended, and her health.
 */
function heldOut(g: Game): { readonly grown: readonly number[]; readonly shown: readonly number[]; readonly ended: number | null; readonly health: number } {
  let s = withFloor(g, fightOf(g, testKey("plain"), DECK, { hp: 80 }), ["tube-worms"]);
  const grown: number[] = [];
  const shown: number[] = [];
  for (let turn = 1; turn <= 40; turn++) {
    if (s.screen.screen !== "encounter") return { grown, shown, ended: turn - 1, health: s.run.hp };
    const es = read(g, s);
    grown.push(fallOf(es)!.grown[String(theHunter(es))] ?? 0);
    shown.push(shownStrikes(es).find((x) => x.ref === "h")?.amount ?? 0);
    s = endTurn(g, s, legalAction(g, s, "endTurn:1:g>h") === null ? "" : "1:g>h").state;
  }
  return { grown, shown, ended: s.screen.screen === "encounter" ? null : 40, health: s.run.hp };
}

describe("a fight that runs long", () => {
  it("promise 13: from its turn the hunter Grows as each of her turns starts, shown in the strike it shows, and a wall that held it breaks", () => {
    const late = fallTuning(game).late!;
    const r = heldOut(game);
    const want = (turn: number): number => Math.max(0, turn - late.from + 1) * late.grow;
    // Each turn's start, from the first, while the fight lasts: none before the tuning's turn, then one more a turn.
    expect(r.grown).toEqual(r.grown.map((_, i) => want(i + 1)));
    expect(r.shown).toEqual(r.grown.map((g) => 2 + g));
    expect(r.ended).not.toBeNull();
    expect(r.health).toBe(0);
  });

  // Regression (2026-12-21): from the tuning's turn the hunter's strikes also went Through, and its intent showed no
  // Through: a guard set against a strike the screen said it would stop let the rest reach her.
  it("promise 13: a long fight changes only the number a strike shows: a strike that shows no Through is stopped by its guard", () => {
    const late = fallTuning(game).late!;
    for (const turn of [late.from - 1, late.from, late.from + 5]) {
      const s = withFloor(game, edit(game, fightOf(game, testKey("plain"), DECK, { hp: 80 }), (es) => (es.enc.turn = turn)), ["lanternfish"], undefined, true);
      const shown = shownStrikes(read(game, s)).find((x) => x.ref === "h")!;
      expect(shown.flags).not.toContain("through");
      expect(hp(game, s) - hp(game, endTurn(game, s, "1:g>h").state), `turn ${turn}, guarded`).toBe(0);
      expect(hp(game, s) - hp(game, endTurn(game, s, "").state), `turn ${turn}, unguarded`).toBe(shown.amount);
    }
  });

  it("break: no growth (a game with no such rule), caught by promise 13's example: the wall holds to turn 40 untouched", () => {
    const r = heldOut(withFallTuning(game, { late: null }));
    expect([r.ended, r.health]).toEqual([null, 80]);
  });
});

// ---- the hunter felled ------------------------------------------------------------------------------------------------

describe("the hunter felled", () => {
  it("the hunter felled by a strike ends the fight in the round, its kin fled at once (LN2084)", () => {
    for (const [payload, health] of [["1:s", 2]] as const) {
      const s = withFloor(game, edit(game, fightOf(game, HUNT.pack, DECK), (es) => {
        const h = es.enc.enemies.find((e) => e.uid === theHunter(es));
        if (h !== undefined) h.hp = health;
        // The kin struck last turn: tapped, they cannot throw themselves in front.
        fallOf(es)!.tapped = es.enc.enemies.filter((e) => e !== h).map((e) => e.uid as number);
      }), ["moray"]);
      const r = endTurn(game, s, payload);
      expect(r.state.run.lastEncounter?.result).toBe("victory");
      expect(fallEvents(r.events).filter((e) => e.ev === FALL_EV.flee).map((e) => e.n)).toEqual([2]);
    }
  });
});
