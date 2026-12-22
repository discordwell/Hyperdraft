// The priced route (`--route priced`; src/route-price.ts), on small maps and boards whose right answer is worked by hand.
// What is checked is which ways the rule leaves the player under it, never how it counted them.
//
// The hand numbers: 80 health at most, a rest heals 24, a bad hard fight costs 30, a plain one 10, the boss 25, and the
// reserve is a quarter, 20. No health comes back after a fight unless a test says so.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { Game, GameState, LeadId, MapRules, MapState, MapStop, Observation } from "@yard/core";
import { LAST_STOP, caseDef, leadDef, legalAction, newRun, observe, seed, step } from "@yard/core";
import type { ActNumbers, Bot, FightsRow, RouteName, RouteNumbers } from "../src/index.ts";
import { ENOUGH, HabitBot, PricedRoute, RESERVE, RUN_DEFAULTS, describeSpec, makeBot, newStats, parseFlags, playMeasuredRun, publicModel, readRouteNumbers, routeNumbers, runTaskWith, splitFlags, steerAt } from "../src/index.ts";
import { game as stubMap } from "../../../games/stub-map/content/index.ts";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const act = (hard: number | null, plain: number | null, boss: number | null): ActNumbers => ({ hard, plain, boss, from: { hard: 50, plain: 50, boss: 50 } });
const numbersOf = (a: ActNumbers, game = "stub-map"): RouteNumbers => ({ v: 1, game, commit: "made-up", player: "made-up", difficulty: "hard", runs: 50, reserve: RESERVE, acts: { 1: a } });
const HAND = numbersOf(act(30, 10, 25));

/** A game with these changes to its economy. */
const withEconomy = (game: Game, over: Partial<Game["content"]["economy"]>): Game => ({ ...game, content: { ...game.content, economy: { ...game.content.economy, ...over } } });
const NO_HEAL = { healAfterCase: { regular: 0, hard: 0 } };
const field = withEconomy(stubMap, NO_HEAL);

const map = stubMap.content.map!;
/** The map with its Rest stop a choice of a heal or better cards. */
const either = withEconomy({ ...stubMap, content: { ...stubMap.content, map: { ...map, kinds: { ...map.kinds, rest: { ...map.kinds["rest"]!, does: { does: "either", of: ["rest", "study"] } } } } } }, NO_HEAL);

/** The ways a player under the rule may choose among here. */
function open(game: Game, state: GameState, numbers = HAND, route?: RouteName): string[] {
  let seen: string[] = [];
  const under: Bot = {
    name: "looks",
    reset: () => {},
    decide: (obs) => {
      seen = obs.legal.map((l) => l.key);
      return { key: obs.legal[0]!.key, steps: 0, search: null };
    },
  };
  new PricedRoute(game, under, numbers, route).decide(observe(game, state), publicModel(game, state));
  return seen.sort();
}

// ---------------------------------------------------------------------------
// Maps

type Drawn = Readonly<Record<string, readonly [kind: string, ...to: string[]]>>;

/** A run on a small map, drawn as stop: [kind, where it leads]. A stop's id is its row from 1 and a letter; "end" is the boss. */
function onMap(game: Game, drawn: Drawn, hp: number, taken: readonly string[] = []): GameState {
  const base = newRun(game, { seed: seed(1), difficulty: "regular" });
  const does = (kind: string) => game.content.map!.kinds[kind]?.does;
  const caseOf = (kind: string) => {
    const d = does(kind);
    return d?.does === "fight" ? Object.values(game.content.cases).find((c) => c.tier === d.tier)!.id : null;
  };
  const last = Math.max(...Object.keys(drawn).map((id) => parseInt(id, 10))) + 1;
  const end = `${last}a`;
  const stops: MapStop[] = Object.entries(drawn).map(([id, [kind, ...to]]) => ({ id, row: parseInt(id, 10) - 1, col: id.charCodeAt(id.length - 1) - 97, kind, case: caseOf(kind), to: to.map((t) => (t === "end" ? end : t)) }));
  stops.push({ id: end, row: last - 1, col: 0, kind: LAST_STOP, case: null, to: [] });
  stops.sort((a, b) => a.row - b.row || a.col - b.col);
  const at = taken.at(-1) ?? null;
  const map: MapState = { act: 1, stops, at, taken: [...taken], passed: [] };
  return { ...base, screen: { screen: "board" }, run: { ...base.run, maxHp: 80, hp, day: taken.length + 1, map } };
}

describe("at a hard fight's door on a map", () => {
  // Hard, then one plain fight, then a rest: 30 + 10 + 20 in hand.
  const near: Drawn = { "1a": ["elite", "2a"], "1b": ["shop", "2a"], "2a": ["fight", "3a"], "3a": ["rest", "end"] };

  it("goes in with the health for it, the plain fight before the rest and the reserve; with one less it goes round", () => {
    expect(open(field, onMap(field, near, 60))).toEqual(["travel:1a"]);
    expect(open(field, onMap(field, near, 59))).toEqual(["travel:1b"]);
  });

  it("counts the fewest plain fights to a rest: of two ways on, the shorter", () => {
    const long: Drawn = { "1a": ["elite", "2a", "2b"], "1b": ["shop", "2a"], "2a": ["fight", "3a"], "2b": ["shop", "3b"], "3a": ["fight", "4a"], "3b": ["fight", "4a"], "4a": ["rest", "end"] };
    expect(open(field, onMap(field, long, 60))).toEqual(["travel:1a"]);
    const onlyLong: Drawn = { ...long, "1a": ["elite", "2a"] };
    expect(open(field, onMap(field, onlyLong, 69))).toEqual(["travel:1b"]);
    expect(open(field, onMap(field, onlyLong, 70))).toEqual(["travel:1a"]);
  });

  it("keeps the reserve as a share of full health", () => {
    expect(open(field, onMap(field, near, 40), { ...HAND, reserve: 0 })).toEqual(["travel:1a"]);
    expect(open(field, onMap(field, near, 39), { ...HAND, reserve: 0 })).toEqual(["travel:1b"]);
    expect(open(field, onMap(field, near, 79), { ...HAND, reserve: 0.5 })).toEqual(["travel:1b"]);
    expect(open(field, onMap(field, near, 80), { ...HAND, reserve: 0.5 })).toEqual(["travel:1a"]);
  });

  it("counts what a game heals after a fight, and holds the reserve before that heal comes", () => {
    // 6 back after each fight: 30 - 6 + 10, 34. 40 back: the hard fight alone is the low point, 30, whatever follows.
    const some = withEconomy(stubMap, { healAfterCase: { regular: 6, hard: 6 } });
    expect(open(some, onMap(some, near, 54))).toEqual(["travel:1a"]);
    expect(open(some, onMap(some, near, 53))).toEqual(["travel:1b"]);
    const much = withEconomy(stubMap, { healAfterCase: { regular: 40, hard: 40 } });
    expect(open(much, onMap(much, near, 50))).toEqual(["travel:1a"]);
    expect(open(much, onMap(much, near, 49))).toEqual(["travel:1b"]);
  });

  it("counts the boss where the act ends before a rest; a boss the numbers do not know, as a bad hard fight", () => {
    const noRest: Drawn = { "1a": ["elite", "end"], "1b": ["shop", "end"] };
    expect([open(field, onMap(field, noRest, 75)), open(field, onMap(field, noRest, 74))]).toEqual([["travel:1a"], ["travel:1b"]]);
    const unknown = numbersOf(act(30, 10, null));
    expect([open(field, onMap(field, noRest, 80), unknown), open(field, onMap(field, noRest, 79), unknown)]).toEqual([["travel:1a"], ["travel:1b"]]);
  });
});

describe("between doors on a map", () => {
  it("goes toward a hard fight whose door would pass with the health it would have there", () => {
    // By 1a the door is met 10 lower: 70 - 10 = 60 passes, 69 - 10 does not.
    const ahead: Drawn = { "1a": ["fight", "2a"], "1b": ["shop", "2b"], "2a": ["elite", "3a"], "2b": ["shop", "3a"], "3a": ["fight", "4a"], "4a": ["rest", "end"] };
    expect(open(field, onMap(field, ahead, 70))).toEqual(["travel:1a"]);
    expect(open(field, onMap(field, ahead, 69))).toEqual(["travel:1b"]);
  });

  it("goes by a rest where the rest is what makes the door pass", () => {
    const byRest: Drawn = { "1a": ["shop", "2a"], "1b": ["rest", "2a"], "2a": ["elite", "3a"], "3a": ["fight", "4a"], "4a": ["rest", "end"] };
    expect(open(field, onMap(field, byRest, 36))).toEqual(["travel:1b"]);
    // Rested, 35 + 24 is still short: every way on meets the door, and the player goes as it would.
    expect(open(field, onMap(field, byRest, 35))).toEqual(["travel:1a", "travel:1b"]);
    // At 60 either way passes, as near.
    expect(open(field, onMap(field, byRest, 60))).toEqual(["travel:1a", "travel:1b"]);
  });

  it("goes to the nearer of two doors that pass", () => {
    const two: Drawn = { "1a": ["shop", "2a"], "1b": ["shop", "2b"], "2a": ["shop", "3a"], "2b": ["elite", "3b"], "3a": ["elite", "4a"], "3b": ["rest", "4a"], "4a": ["rest", "end"] };
    expect(open(field, onMap(field, two, 80))).toEqual(["travel:1b"]);
  });

  it("counts a stop that offers a choice once: of two doors one stop off, neither is the nearer", () => {
    const same: Drawn = { "1a": ["rest", "2a"], "1b": ["shop", "2b"], "2a": ["elite", "3a"], "2b": ["elite", "3a"], "3a": ["rest", "end"] };
    expect(open(either, onMap(either, same, 80))).toEqual(["travel:1a", "travel:1b"]);
  });

  it("with no door that passes keeps off a way that must meet one, and at the last goes in where it must", () => {
    const forced: Drawn = { "1a": ["shop", "2a"], "1b": ["shop", "2b"], "2a": ["elite", "3a"], "2b": ["fight", "3a"], "3a": ["rest", "end"] };
    expect(open(field, onMap(field, forced, 45))).toEqual(["travel:1b"]);
    const all: Drawn = { "1a": ["elite", "2a"], "1b": ["elite", "2a"], "2a": ["rest", "end"] };
    expect(open(field, onMap(field, all, 45))).toEqual(["travel:1a", "travel:1b"]);
    const later: Drawn = { "1a": ["elite", "2a"], "1b": ["shop", "2a"], "2a": ["elite", "3a"], "3a": ["rest", "end"] };
    expect(open(field, onMap(field, later, 45))).toEqual(["travel:1b"]);
  });

  it("after a hard fight goes the way with the fewest fights to a rest, and past the rest goes on as before", () => {
    const back: Drawn = { "1a": ["elite", "2a", "2b"], "2a": ["fight", "3a"], "2b": ["shop", "3a"], "3a": ["rest", "4a", "4b"], "4a": ["elite", "5a"], "4b": ["shop", "5a"], "5a": ["rest", "end"] };
    expect(open(field, onMap(field, back, 80, ["1a"]))).toEqual(["travel:2b"]);
    expect(open(field, onMap(field, back, 80, ["1a", "2b", "3a"]))).toEqual(["travel:4a"]);
  });

  it("after a hard fight goes back by no other hard fight, though that way costs the least", () => {
    // By 2a a hard fight and the rest: 5. By 2b two plain fights: 20.
    const cheap = numbersOf(act(5, 10, 25));
    const back: Drawn = { "1a": ["elite", "2a", "2b"], "2a": ["elite", "3a"], "2b": ["fight", "3b"], "3a": ["rest", "4a"], "3b": ["fight", "4a"], "4a": ["rest", "end"] };
    expect(open(field, onMap(field, back, 80, ["1a"]), cheap)).toEqual(["travel:2b"]);
  });

  it("is hurt no more once it has stood on a stop that offers a rest among other things", () => {
    // Past the stop the way on leads by a door that passes, or round it to the nearer rest.
    const past: Drawn = { "1a": ["elite", "2a"], "2a": ["rest", "3a", "3b"], "3a": ["elite", "4a"], "3b": ["shop", "4a"], "4a": ["rest", "end"] };
    for (const game of [field, either]) expect(open(game, onMap(game, past, 80, ["1a", "2a"]))).toEqual(["travel:3a"]);
  });

  it("counts no door behind a plain fight it would not live through, whatever comes back after it", () => {
    // 10 health does not outlast a plain fight of 10, so the only door is no door and the rule keeps off it.
    const some = withEconomy(stubMap, { healAfterCase: { regular: 80, hard: 80 } });
    const behind: Drawn = { "1a": ["fight", "2a"], "1b": ["shop", "2b"], "2a": ["elite", "3a"], "2b": ["shop", "3a"], "3a": ["rest", "end"] };
    expect(open(some, onMap(some, behind, 11))).toEqual(["travel:1a"]);
    expect(open(some, onMap(some, behind, 10))).toEqual(["travel:1b"]);
  });

  it("chooses among the ways that are open to the player: one taken from it is none", () => {
    const three: Drawn = { "1a": ["elite", "2a"], "1b": ["shop", "2b"], "1c": ["shop", "2c"], "2a": ["rest", "end"], "2b": ["elite", "3a"], "2c": ["shop", "3a"], "3a": ["rest", "end"] };
    const obs = observe(field, onMap(field, three, 80));
    expect(steerAt(field, obs, HAND)?.closed).toEqual(["travel:1b", "travel:1c"]);
    const without = { ...obs, legal: obs.legal.filter((l) => l.key !== "travel:1a") };
    expect(steerAt(field, without, HAND)?.closed).toEqual(["travel:1c"]);
  });

  it("takes a hidden stop for the mean of what it may be", () => {
    // Behind the hidden stop: as likely a plain fight as a shop, so half of 10 on the way to the door.
    const kinds: MapRules["kinds"] = { ...stubMap.content.map!.kinds, odd: { does: { does: "fight", tier: "normal" }, word: "?", weight: 1, hidden: true }, stall: { does: { does: "fence" }, word: "?", weight: 1, hidden: true } };
    const hides = withEconomy({ ...stubMap, content: { ...stubMap.content, map: { ...stubMap.content.map!, kinds, unknown: "?" } } }, NO_HEAL);
    const drawn: Drawn = { "1a": ["odd", "2a"], "1b": ["shop", "2b"], "2a": ["elite", "3a"], "2b": ["shop", "3a"], "3a": ["rest", "end"] };
    // The door needs 50. A shop leaves 50 of 50; a plain fight, 40: the mean way in is no way in.
    expect(open(hides, onMap(hides, drawn, 59))).toEqual(["travel:1b"]);
    expect(open(hides, onMap(hides, drawn, 60))).toEqual(["travel:1a"]);
    // On the way to a rest it counts 5.
    const after: Drawn = { "1a": ["elite", "2a"], "1b": ["shop", "2b"], "2a": ["odd", "3a"], "2b": ["shop", "3a"], "3a": ["rest", "end"] };
    expect(open(hides, onMap(hides, after, 55))).toEqual(["travel:1a"]);
    expect(open(hides, onMap(hides, after, 54))).toEqual(["travel:1b"]);
  });
});

describe("at a rest, on the routes that rest", () => {
  const BOTH = ["offDuty:rest", "offDuty:study"];

  /** Standing on the rest at 1a, its choice not made yet. */
  const resting = (drawn: Drawn, hp: number): GameState => {
    const s = onMap(either, drawn, hp, ["1a"]);
    return { ...s, run: { ...s.run, day: 1 } };
  };

  /** Open at the rest by the route that steers the ways too, which rests as the one that only rests does. */
  const openAt = (state: GameState, numbers = HAND): string[] => {
    const both = open(either, state, numbers, "priced-rests");
    expect(open(either, state, numbers, "rests")).toEqual(both);
    expect(open(either, state, numbers, "priced")).toEqual(BOTH);
    return both;
  };

  const STUDY = ["offDuty:study"];

  it("rests where the way on, the boss next, costs more than it can pay, and betters cards where it can be paid for", () => {
    const bossNext: Drawn = { "1a": ["rest", "end"] };
    // The boss 25 and the reserve 20.
    expect([44, 45].map((hp) => openAt(resting(bossNext, hp)))).toEqual([["offDuty:rest"], STUDY]);
    // Two plain fights to the next rest: 20 and 20.
    const twoFights: Drawn = { "1a": ["rest", "2a"], "2a": ["fight", "3a"], "3a": ["fight", "4a"], "4a": ["rest", "end"] };
    expect([39, 40].map((hp) => openAt(resting(twoFights, hp)))).toEqual([["offDuty:rest"], STUDY]);
  });

  it("leaves the choice to the player where nothing can be paid for and part of the heal would be wasted", () => {
    // Nobody can pay for this boss. With 24 or more missing the rest heals its whole share.
    const dear = numbersOf(act(30, 10, 70));
    expect([56, 57].map((hp) => openAt(resting({ "1a": ["rest", "end"] }, hp), dear))).toEqual([["offDuty:rest"], BOTH]);
  });

  it("does so in an act with no price for a hard fight, and leaves the ways there as they are", () => {
    const noHard = numbersOf(act(null, 10, 25));
    expect([44, 45].map((hp) => openAt(resting({ "1a": ["rest", "end"] }, hp), noHard))).toEqual([["offDuty:rest"], STUDY]);
    const near: Drawn = { "1a": ["elite", "2a"], "1b": ["shop", "2a"], "2a": ["rest", "end"] };
    for (const hp of [10, 80]) expect(open(either, onMap(either, near, hp), noHard, "priced-rests")).toEqual(["travel:1a", "travel:1b"]);
  });

  it("steers no way on the route that only rests", () => {
    const near: Drawn = { "1a": ["elite", "2a"], "1b": ["shop", "2a"], "2a": ["fight", "3a"], "3a": ["rest", "end"] };
    for (const hp of [10, 59, 60]) expect(open(field, onMap(field, near, hp), HAND, "rests")).toEqual(["travel:1a", "travel:1b"]);
  });
});

// ---------------------------------------------------------------------------
// A lead board

const board = withEconomy(noir, NO_HEAL);
const leadOf = (tier: "normal" | "elite"): LeadId => {
  const a = noir.content.acts[0];
  // The act's first harder lead must be followed on Hard; the others are the player's to take or leave.
  const ids = tier === "elite" ? a.elites.slice(1) : a.pool;
  return ids.find((l) => {
    const t = leadDef(noir.content, l).target;
    return t.kind === "case" && caseDef(noir.content, t.case).tier === tier;
  })!;
};
const PLAIN = `follow:${leadOf("normal")}`;
const HARD = `follow:${leadOf("elite")}`;
const DAYS_OFF = ["offDuty:fence", "offDuty:rest", "offDuty:study"];

/** Day `day` of a 12-day act, a plain lead and a harder one open to `lastDay`, `off` days off left; the boss is on day 12. */
function onBoard(hp: number, off: number, day: number, lastDay = day, lastOffDuty = 0): GameState {
  const base = newRun(board, { seed: seed(1), difficulty: "regular" });
  const leads = [leadOf("normal"), leadOf("elite")].map((lead) => ({ lead, lastDay, soured: false }));
  return { ...base, screen: { screen: "board" }, run: { ...base.run, maxHp: 80, hp, day, leads, offDutyLeft: off, actLog: { followed: 1, lastOffDuty } } };
}

describe("on a lead board", () => {
  const n = numbersOf(act(30, 10, 25), "a-board");

  it("follows the harder lead while a day off is left to rest after it, and not with one health less", () => {
    expect(open(board, onBoard(50, 2, 5), n)).toEqual([HARD]);
    expect(open(board, onBoard(49, 2, 5), n)).toEqual([PLAIN, ...DAYS_OFF].sort());
  });

  it("on the routes that rest, takes the day off once a plain fight, the rest put off a day, would cut into the reserve", () => {
    expect(open(board, onBoard(30, 2, 5), n)).toEqual([PLAIN, ...DAYS_OFF].sort());
    for (const route of ["priced-rests", "rests"] as const) {
      expect(open(board, onBoard(30, 2, 5), n, route)).toEqual([...(route === "rests" ? [HARD] : []), PLAIN, "offDuty:fence", "offDuty:study"].sort());
      expect(open(board, onBoard(29, 2, 5), n, route)).toEqual(["offDuty:rest"]);
    }
  });

  it("on the routes that rest, keeps the last day off for a rest while the days to the boss cannot be paid for without one", () => {
    // One day off, on day 5: six plain fights and the boss after it cost 85. Two: the other is there to rest on.
    expect(open(board, onBoard(80, 1, 5), n, "rests")).toEqual([HARD, PLAIN, "offDuty:rest"].sort());
    expect(open(board, onBoard(80, 2, 5), n, "rests")).toEqual([HARD, PLAIN, "offDuty:fence", "offDuty:study"].sort());
    // The day before the boss: it costs 25, and 20 stay in hand.
    expect(open(board, onBoard(44, 1, 11), n, "rests")).toEqual(["offDuty:rest"]);
    expect(open(board, onBoard(45, 1, 11), n, "rests")).toEqual([HARD, PLAIN, "offDuty:fence", "offDuty:study"].sort());
    expect(open(board, onBoard(80, 1, 5), n, "priced")).toEqual([HARD]);
    expect(open(board, onBoard(49, 1, 5), n, "priced-rests")).toEqual([PLAIN, "offDuty:rest"].sort());
  });

  it("rests for a harder lead that waits, though the days ahead could do without the rest", () => {
    expect(open(board, onBoard(49, 2, 5, 7), n, "priced-rests")).toEqual(["offDuty:rest"]);
    expect(open(board, onBoard(49, 2, 5, 7), n, "rests")).toEqual([HARD, PLAIN, "offDuty:fence", "offDuty:study"].sort());
  });

  it("with no day off left counts every day to the boss, and the boss", () => {
    // Day 10: the hard fight, day 11's plain one, the boss on 12: 30 + 10 + 25 + 20.
    expect(open(board, onBoard(80, 0, 10), numbersOf(act(30, 10, 20), "a-board"))).toEqual([HARD]);
    expect(open(board, onBoard(79, 0, 10), numbersOf(act(30, 10, 20), "a-board"))).toEqual([PLAIN]);
    expect(open(board, onBoard(80, 0, 10), n)).toEqual([PLAIN]);
  });

  it("rests first where the lead waits and the rest is what makes it pass", () => {
    expect(open(board, onBoard(26, 2, 5, 7), n)).toEqual(["offDuty:rest"]);
    expect(open(board, onBoard(49, 2, 5, 7), n)).toEqual(["offDuty:rest"]);
    // Gone cold by tomorrow, it is not worth a rest today; nor can it be paid for with the only day off spent on it.
    expect(open(board, onBoard(49, 2, 5, 5), n)).toEqual([PLAIN, ...DAYS_OFF].sort());
    expect(open(board, onBoard(49, 1, 5, 7), n)).toEqual([PLAIN, ...DAYS_OFF].sort());
  });

  it("after a day off, when none may be taken, goes by a plain lead to the rest that makes the door pass", () => {
    // 36: a plain fight today leaves 26, tomorrow's rest 50, and the harder lead is open to the day after.
    expect(open(board, onBoard(36, 2, 5, 7, 4), n)).toEqual([PLAIN]);
    expect(open(board, onBoard(36, 2, 5, 6, 4), n)).toEqual([PLAIN]);
    const s = steerAt(board, observe(board, onBoard(36, 2, 5, 6, 4)), n);
    expect(s?.why).toBe("round");
    expect(steerAt(board, observe(board, onBoard(36, 2, 5, 7, 4)), n)?.why).toBe("door");
  });
});

// ---------------------------------------------------------------------------
// Where the rule has nothing to say

const flagsOf = (s: string) => parseFlags(splitFlags(s));

/** Every state of a whole run by `bot`, with what it chose there. */
function states(game: Game, bot: Bot, runSeed: number): { obs: Observation; state: GameState; key: string }[] {
  const out: { obs: Observation; state: GameState; key: string }[] = [];
  let state = newRun(game, { seed: seed(runSeed), difficulty: "hard" });
  bot.reset();
  for (let i = 0; i < 3000 && state.screen.screen !== "over"; i++) {
    const obs = observe(game, state);
    const { key } = bot.decide(obs, publicModel(game, state));
    out.push({ obs, state, key });
    const r = step(game, state, legalAction(game, state, key)!.action, { events: false });
    if (!r.ok) throw new Error("rejected");
    state = r.state;
  }
  return out;
}

describe("where the rule has nothing to say, the player's choice stands", () => {
  const greedy = () => makeBot(stubMap, flagsOf("--bot greedy").spec);

  it("with no hard fight ahead", () => {
    const none: Drawn = { "1a": ["fight", "2a"], "1b": ["shop", "2a"], "1c": ["rest", "2a"], "2a": ["rest", "end"] };
    for (const hp of [5, 40, 80]) expect(open(field, onMap(field, none, hp))).toEqual(["travel:1a", "travel:1b", "travel:1c"]);
  });

  it("in an act whose numbers do not price the way to a rest, or that no run reached: the whole run is the player's", () => {
    for (const n of [numbersOf(act(null, 10, null)), numbersOf(act(30, null, 25)), { ...HAND, acts: {} }])
      for (const s of [1, 2]) expect(states(stubMap, new PricedRoute(stubMap, greedy(), n, "priced-rests"), s).map((x) => x.key)).toEqual(states(stubMap, greedy(), s).map((x) => x.key));
  });

  it("at every decision that is not a way or a rest", () => {
    const greedy = () => makeBot(stubMap, flagsOf("--bot greedy").spec);
    const under = greedy();
    let steered = 0;
    let same = 0;
    for (const s of [1, 2, 3, 4, 5, 6])
      for (const { obs, state, key } of states(stubMap, new PricedRoute(stubMap, greedy(), HAND), s)) {
        const own = under.decide(obs, publicModel(stubMap, state)).key;
        if (obs.legal.some((l) => l.action.t === "travel")) steered += key === own ? 0 : 1;
        else {
          expect(key).toBe(own);
          same++;
        }
      }
    expect(steered).toBeGreaterThan(0);
    expect(same).toBeGreaterThan(100);
  });
});

// ---------------------------------------------------------------------------
// The numbers

type Fought = FightsRow["fights"][number];
const fought = (tier: string, hpIn: number, hpOut: number, won = hpOut > 0, inAct = 1): Fought => ({ act: inAct, tier, hpIn, hpOut, won });
const rowOf = (runSeed: number, fights: readonly Fought[], over: Partial<FightsRow> = {}): FightsRow => ({ game: "g", commit: "c", player: "p", difficulty: "hard", seed: runSeed, salt: 0, fights, ...over });

describe("the numbers, read from runs", () => {
  const costing = (tier: string, costs: readonly number[]) => costs.map((c) => fought(tier, 60, 60 - c));
  const lostFrom = (tier: string, hpIns: readonly number[]) => hpIns.map((hp) => fought(tier, hp, 0));
  const read = (...fights: readonly Fought[][]) => routeNumbers([rowOf(1, fights.flat())]).acts["1"]!;
  const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

  it("are what nine in ten hard fights cost at most, the mean of the won plain fights, and the mean of the boss's", () => {
    const n = routeNumbers([rowOf(1, [...costing("elite", upTo(20)), ...costing("normal", [...Array(10).fill(4), ...Array(10).fill(10)]), ...lostFrom("normal", [9])]), rowOf(2, costing("boss", Array(20).fill(22)))]);
    expect(n.acts).toEqual({ 1: { hard: 18, plain: 7, boss: 22, from: { hard: 20, plain: 20, boss: 20 } } });
    expect(n).toMatchObject({ v: 1, game: "g", commit: "c", player: "p", difficulty: "hard", runs: 2, reserve: RESERVE });
  });

  it("a lost fight cost at least all it was entered with, and one lost from little health says little", () => {
    expect(read(costing("elite", upTo(18)), lostFrom("elite", [40, 50])).hard).toBe(18);
    // Three of 21 lost: more than one in ten cost more than any that was won.
    expect(read(costing("elite", upTo(18)), lostFrom("elite", [40, 40, 50])).hard).toBe(50);
    // Of twenty that cost 21 to 40, nine in ten cost 38 at most. Ten more, lost from 5 health, do not make a hard fight cheaper.
    const dear = costing("elite", upTo(20).map((c) => c + 20));
    expect([read(dear).hard, read(dear, lostFrom("elite", Array(10).fill(5))).hard]).toEqual([38, 38]);
    // Half the boss fights won at 20 and half lost from 60: 20, and 40 more half the time.
    expect(read(costing("boss", Array(10).fill(20)), lostFrom("boss", Array(10).fill(60))).boss).toBe(40);
  });

  it("say nothing of what was met too seldom, act by act, and leave out a fight cut off with no end", () => {
    const few = Array.from({ length: ENOUGH - 1 }, () => fought("elite", 60, 50));
    const enough = Array.from({ length: ENOUGH }, () => fought("elite", 60, 40, true, 2));
    const n = routeNumbers([rowOf(1, [...few, fought("elite", 60, 55, false), ...enough])]);
    expect(n.acts["1"]).toEqual({ hard: null, plain: null, boss: null, from: { hard: ENOUGH - 1, plain: 0, boss: 0 } });
    expect(n.acts["2"]!.hard).toBe(20);
  });

  it("refuse runs of two players, builds, games or difficulties, and one run twice", () => {
    for (const k of ["game", "commit", "player", "difficulty"] as const) expect(() => routeNumbers([rowOf(1, []), rowOf(2, [], { [k]: "other" })])).toThrow(k);
    expect(() => routeNumbers([rowOf(1, []), rowOf(1, [])])).toThrow(/twice/);
    expect(() => routeNumbers([rowOf(1, []), rowOf(1, [], { salt: 1 }), rowOf(1, [], { start: "a" })])).not.toThrow();
    expect(() => routeNumbers([])).toThrow(/no runs/);
  });
});

describe("--route priced", () => {
  const dir = mkdtempSync(join(tmpdir(), "route-price-"));
  const file = join(dir, "numbers.json");
  writeFileSync(file, JSON.stringify(HAND));

  it("lays the rule on the player the other flags name, under any habits, from the file of numbers", () => {
    const f = flagsOf(`--game stub-map --bot greedy --route priced --route-numbers ${file}`);
    const plain = flagsOf("--game stub-map --bot greedy");
    expect(f.spec).toEqual({ ...plain.spec, priced: { route: "priced", numbers: HAND } });
    expect(describeSpec(f)).toBe(`${describeSpec(plain)} route=priced:made-up/50`);
    expect(makeBot(stubMap, f.spec)).toBeInstanceOf(PricedRoute);
    expect(makeBot(stubMap, plain.spec)).not.toBeInstanceOf(PricedRoute);
    const both = makeBot(stubMap, flagsOf(`--game stub-map --bot greedy --habits bold --route priced --route-numbers ${file}`).spec);
    expect((both as HabitBot).inner).toBeInstanceOf(PricedRoute);
  });

  it("needs its numbers, and those of the game it plays", () => {
    expect(() => flagsOf("--game stub-map --route priced")).toThrow(/route-numbers/);
    expect(() => flagsOf(`--game stub-map --route-numbers ${file}`)).toThrow(/route priced/);
    expect(() => flagsOf(`--game stub-map --route cheap --route-numbers ${file}`)).toThrow(/priced-rests/);
    expect(() => flagsOf(`--game stub --route priced --route-numbers ${file}`)).toThrow(/stub-map/);
    expect(() => readRouteNumbers("{}")).toThrow(/route numbers/);
    rmSync(dir, { recursive: true });
  });

  it("plays a seed the same way every time, on a worker's copy of the spec too", () => {
    const spec = JSON.parse(JSON.stringify({ bot: "greedy", priced: { route: "priced-rests", numbers: HAND } }));
    const task = { game: { module: "", export: "" }, spec, seeds: [5, 6], difficulty: "hard" as const, overrides: { tuning: [], content: [] } };
    const read = () => runTaskWith(stubMap, task).rows.map(({ result, hpCurve, fightHp }) => ({ result, hpCurve, fightHp }));
    expect(read()).toEqual(read());
    const row = playMeasuredRun(stubMap, 5, makeBot(stubMap, spec), newStats(), { ...RUN_DEFAULTS, difficulty: "hard" });
    expect(read()[0]).toMatchObject({ result: row.result, hpCurve: row.hpCurve });
  });

  it("leaves what is read of the player under it to be read", () => {
    const spec = { bot: "greedy" as const, watch: { width: 5, margin: 1 }, priced: { route: "priced" as const, numbers: HAND } };
    expect(playMeasuredRun(stubMap, 5, makeBot(stubMap, spec), newStats(), { ...RUN_DEFAULTS, difficulty: "hard" }).watch).toBeDefined();
  });
});
