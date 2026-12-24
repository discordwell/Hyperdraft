// The run on its map (A1, the unit run; mechanic synthesis 12.1, story 6 and 8; LN28, LN46, LN122): what content/map.ts,
// the acts' seams and the bosses' openings make of a run, through the core's own run layer.

import { describe, expect, it } from "vitest";
import type { CaseId, Difficulty, GameState, MapState } from "../../../packages/core/src/index.ts";
import {
  LAST_STOP,
  NEW_PROFILE,
  caseDef,
  cloneState,
  createLog,
  dayScenes,
  endDay,
  endingPanels,
  foundTier,
  initialRun,
  legalAction,
  makeMap,
  mapFaults,
  mapView,
  newRun,
  observe,
  seed,
  startDay,
  step,
} from "../../../packages/core/src/index.ts";
import { renderObservation } from "../../../packages/protocol/src/index.ts";
import { game } from "../content/index.ts";
import { COLD_OPENS, MIDDLES, fightId } from "../content/fights.ts";
import { OPENING, OPENING_DRAW } from "../content/seeds.ts";
import { waitingAt } from "../mechanics/course/hard-rooms.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { flat } from "./helpers/course-fixture.ts";
import { intoFirstFight } from "./helpers/first-fight.ts";

const ACTS = [1, 2, 3] as const;
const rules = game.content.map!;

/** Each act's map on run seed `n`, as a run of that seed makes it. */
const mapsOf = (n: number): MapState[] => {
  const run = initialRun(game, { seed: seed(n), difficulty: "regular" });
  return ACTS.map((act) => makeMap(game, { ...run, act }, act));
};

const rowKinds = (map: MapState, row: number): string[] => map.stops.filter((s) => s.row === row).map((s) => s.kind);

/** A run's board on act `act`, standing on `at`, on its `day`, with no ore. */
function boardAt(n: number, act: 1 | 2 | 3, at: (map: MapState) => string | null, day: number): GameState {
  const s = cloneState(intoFirstFight(game, newRun(game, { seed: seed(n), difficulty: "regular" })));
  s.screen = { screen: "board" };
  s.run.act = act;
  s.run.day = day;
  const map = makeMap(game, s.run, act);
  map.at = at(map);
  s.run.map = map;
  return s;
}

const sim = (s: GameState) => ({ game, state: s, log: createLog(true) });

describe("the plan of every act (synthesis 12.1)", () => {
  it("on 200 seeds every act's map keeps its own rules, and every kind stands on most runs' maps", () => {
    const met = new Map<string, number>();
    for (let n = 1; n <= 200; n++) {
      const kinds = new Set<string>();
      for (const map of mapsOf(n)) {
        expect(mapFaults(game, map), `seed ${n} act ${map.act}`).toEqual([]);
        for (const s of map.stops) kinds.add(s.kind);
      }
      for (const k of kinds) met.set(k, (met.get(k) ?? 0) + 1);
    }
    for (const k of Object.keys(rules.kinds)) expect([k, (met.get(k) ?? 0) / 200 >= 0.5]).toEqual([k, true]);
  });

  it("six rows: a cold open alone first, three stops on each row the player chooses in, the middle fight alone on row 4, the bunk alone before the boss", () => {
    const met = new Set<string>(), middles = new Set<string>();
    for (let n = 1; n <= 50; n++)
      for (const map of mapsOf(n)) {
        const act = map.act - 1;
        const first = map.stops.filter((s) => s.row === 0).map((s) => s.case);
        expect(first).toHaveLength(1);
        expect(COLD_OPENS[act]).toContain(first[0]);
        met.add(first[0]!);
        const middle = map.stops.filter((s) => s.row === 3).map((s) => s.case);
        expect(middle).toHaveLength(1);
        expect(MIDDLES[act]).toContain(middle[0]);
        middles.add(middle[0]!);
        expect(rowKinds(map, 5)).toEqual(["bunk"]);
        // 2026-12-12, LN46, the owner: "You can just pick from one of the three."
        for (const r of [1, 2, 4]) expect(rowKinds(map, r).length, `seed ${n} act ${map.act} row ${r}`).toBe(3);
        expect(map.stops.filter((s) => s.kind === LAST_STOP).map((s) => s.row)).toEqual([6]);
        // A vein stands from the third row, and every act's map holds one or two.
        const veins = map.stops.filter((s) => s.kind === "vein");
        expect(veins.length).toBeGreaterThanOrEqual(1);
        expect(veins.length).toBeLessThanOrEqual(2);
        expect(veins.every((s) => s.row >= 2)).toBe(true);
      }
    // A4 (2026-12-18): each act has three cold opens, and runs meet every one of them.
    expect([...met].sort()).toEqual(COLD_OPENS.flat().map(String).sort());
    expect([...middles].sort()).toEqual(MIDDLES.flat().map(String).sort());
  });

  // Regression (A1 r1 verifier finding 3): `beforeLast` filled the row before the boss with bunks, so 201 of 481 row-4
  // stops offered two Rests into the same boss, a choice of the same (WORDS.md rule 8). And finding 4 (LN46): the rows
  // were two or three wide, so 69 of 115 run pages offered two ways. On 300 seeds: every run page whose ways differ in
  // kind but a few, and most offer three ways.
  it("the run pages offer three ways on most pages and a choice of the same on almost none (LN46; WORDS rule 8)", () => {
    let pages = 0;
    let three = 0;
    let same = 0;
    for (let n = 1; n <= 300; n++)
      for (const map of mapsOf(n)) {
        const byId = new Map(map.stops.map((s) => [s.id, s]));
        for (const s of map.stops) {
          if (s.to.length < 2) continue;
          pages++;
          if (s.to.length === 3) three++;
          if (new Set(s.to.map((t) => byId.get(t)!.kind)).size === 1) same++;
        }
        // No stop leads to two Rests: the bunk before the boss is one stop.
        for (const s of map.stops) expect(s.to.filter((t) => byId.get(t)!.kind === "bunk").length).toBeLessThanOrEqual(1);
      }
    expect(three / pages).toBeGreaterThan(0.7);
    expect(same / pages).toBeLessThan(0.02);
  });

  // A4 (2026-12-18): the meadow has three cold opens; a player's first run meets the first listed (rule 150), so the
  // first minute's fight stays the first run's first. On Hard no run opens with the wolves (2026-12-23), a first one neither.
  it("the first minute's fight stays a first run's first: the first choice made, the run goes straight into Wolves at the Door, but never on Hard", () => {
    const opens = (difficulty: Difficulty, n: number): string => {
      const s = intoFirstFight(game, newRun(game, { seed: seed(n), difficulty, profile: NEW_PROFILE }));
      if (s.screen.screen !== "encounter") throw new Error("not a fight");
      return caseDef(game.content, s.screen.enc.caseId).name;
    };
    expect(opens("regular", 3)).toBe("Wolves at the Door");
    for (let n = 1; n <= 12; n++) expect(opens("hard", n), `seed ${n}`).not.toBe("Wolves at the Door");
  });

  it("an act has two or three middle fights, no two with the same foes, An Old Tunnel the meadow's first", () => {
    for (const ids of MIDDLES) expect(new Set(ids.map((id) => caseDef(game.content, id).enemies.map((e) => e.enemy).join())).size, ids.join()).toBe(ids.length);
    expect(MIDDLES.map((ids) => ids.length)).toEqual([3, 3, 2]);
    expect(caseDef(game.content, MIDDLES[0]![0]!)).toMatchObject({ id: fightId(2), name: "An Old Tunnel" });
  });

  // Regression (as reported on 2026-12-23): the same middle fight stood on day 4 of all of 104 runs, so who started again
  // after a lost Act 1 met the same fight on the same day.
  it("a run meets no middle fight the run before it met, in an act that has more than one", () => {
    for (const [i, ids] of MIDDLES.entries())
      for (const id of ids.length > 1 ? ids : [])
        for (let n = 1; n <= 20; n++) {
          const { run } = newRun(game, { seed: seed(n), difficulty: "hard", profile: { ...NEW_PROFILE, runsPlayed: 1, met: { [id]: 1 } } });
          const act = ACTS[i]!, { stops } = makeMap(game, { ...run, act }, act), at = (row: number) => stops.find((s) => s.row === row)!.case!;
          // Act 3 has two, and one of them opens with the lone Miner the cold open The Miners has. The map's own rule comes
          // first (`apart`: no fight right after one with the same foes), so there the other may stand twice running.
          const opens = (c: CaseId) => caseDef(game.content, c).enemies.map((e) => e.enemy).join();
          if (ids.some((x) => x !== id && opens(x) !== opens(at(0)))) expect(at(3), `seed ${n}, after ${id}`).not.toBe(id);
        }
  });
});

describe("what each stop shows and does (LN28, LN46)", () => {
  it("each way says what it pays before it is chosen: a harder fight its keepsake and no ore, a plain one its ore and no keepsake", () => {
    for (let n = 1; n <= 20; n++) {
      const s = boardAt(n, 1, () => null, 1);
      for (const v of mapView(game, s.run)!.stops.filter((x) => x.kind === "vein")) {
        expect(v.says).toMatch(/\d+ gold, a keepsake/);
        expect(v.says).not.toMatch(/ ore/);
      }
      for (const v of mapView(game, s.run)!.stops.filter((x) => x.kind === "hollow")) {
        expect(v.says).toMatch(/\d+ gold, a card and \d+ bluesilver ore/);
        expect(v.says).not.toMatch(/keepsake/);
        expect(v.modules).toMatchObject([{ what: "ore", n: 3 }]);
      }
      // The rows every path runs through are chosen by nobody, and pay no ore beyond what is dug.
      for (const v of mapView(game, s.run)!.stops.filter((x) => x.kind === "open" || x.kind === "middle")) expect(v.modules).toBeUndefined();
    }
    expect(rules.kinds["vein"]!.word).toBe("Hard fight");
  });

  // 2026-12-23 (a first player: "The map shows what each room pays before you go in, but not who is in it").
  it("says who waits in each hard room and at the act's end, and he is who is met there, over twenty maps; no other room says, and no act holds one foe in two hard rooms", () => {
    const met = new Set<string>();
    for (let n = 1; n <= 20; n++)
      for (const act of ACTS) {
        const board = boardAt(n, act, () => null, 1);
        const map = board.run.map!;
        const hard: string[] = [];
        for (const stop of map.stops) {
          const at = `seed ${n}, act ${act}, ${stop.id}`;
          const who = waitingAt(game, board.run, stop);
          expect(mapView(game, board.run)!.stops.find((x) => x.id === stop.id)!.name, at).toBe(who?.name);
          expect(who !== null, at).toBe(stop.kind === "vein" || stop.kind === LAST_STOP);
          if (who === null) continue;
          if (stop.kind === "vein") hard.push(who.foe);
          // From a stop with nothing left to do on it: an Event holds the way on until its choice is made.
          const from = map.stops.find((x) => x.to.includes(stop.id) && x.kind !== "bench");
          if (from === undefined) continue;
          const s = boardAt(n, act, () => from.id, stop.row + 1);
          const r = step(game, s, legalAction(game, s, `travel:${stop.id}`)!.action);
          if (!r.ok || r.state.screen.screen !== "encounter") throw new Error(`${at}: no fight`);
          expect(r.state.screen.enc.enemies.map((e) => e.enemy), at).toContain(who.foe);
          met.add(who.name);
        }
        expect(new Set(hard).size, `seed ${n}, act ${act}`).toBe(hard.length);
      }
    expect([...met].sort()).toEqual(["3 Leaning Stones", "Foreman", "Lake Serpent", "Lamp-thief", "Shield-bearer", "The Adder", "The Badger", "The Gas Toad", "The Geode", "The Great Tor", "The King", "The Mason", "The Thaw"]);
  });

  // A4 r3 (2026-12-19; LN469, LN480): Keld's bench, which stood here and offered a card for the taking, is one event of
  // the pool; the stop opens an event drawn as the run comes to it (test/events.test.ts holds the events).
  it("an event stop opens one of the act's events, and the board waits on its choices", () => {
    const n = Array.from({ length: 200 }, (_, i) => i + 1).find((k) => mapsOf(k)[0]!.stops.some((s) => s.row === 1 && s.kind === "bench"));
    if (n === undefined) throw new Error("no seed of 200 has an event on act 1's second row");
    const s = boardAt(n, 1, (map) => map.stops.find((x) => x.row === 0)!.id, 2);
    const stop = s.run.map!.stops.find((x) => x.row === 1 && x.kind === "bench")!;
    expect(mapView(game, s.run)!.stops.find((x) => x.id === stop.id)!.says).toMatch(/costs you something, or is a gamble/);
    const at = step(game, s, legalAction(game, s, `travel:${stop.id}`)!.action);
    if (!at.ok) throw new Error("the event stop could not be entered");
    expect(at.state.screen.screen).toBe("board");
    const keys = observe(game, at.state).legal.map((l) => l.key as string);
    expect(keys.length >= 2 && keys.every((k) => k.startsWith("mech:course:event:"))).toBe(true);
    expect(rules.kinds["bench"]!.word).toBe("Event");
  });

  it("the trader sells cards and removes one for gold: gold has a use (LN28)", () => {
    expect(rules.kinds["door"]!.does).toEqual({ does: "fence" });
    expect(rules.kinds["door"]!.word).toBe("Stall");
  });

  // ADDENDUM 10 item 7 (2026-12-19): the boss's row waits on the map with the boss its one stop (content/map.ts `waits`);
  // it went straight into the fight before (WORDS rule 8, LN46), which read as a skipped choice.
  it("the boss's row shows the map with the boss its one stop, and its fight opens on the boss's own line, where he can speak (ask T7-boss-opening)", () => {
    // An act ends on one of several bosses, whom its map draws: over these maps each of them is met.
    const said: Record<string, string | null> = {};
    for (let n = 1; n <= 20; n++)
      for (const act of ACTS) {
        const at = `seed ${n}, act ${act}`;
        const s = boardAt(n, act, (map) => map.stops.find((x) => x.row === 5)!.id, 7);
        startDay(sim(s));
        expect(s.screen.screen, at).toBe("board");
        const boss = s.run.map!.stops.find((x) => x.kind === LAST_STOP)!;
        expect(waysOn(s), at).toEqual([{ t: "travel", stop: boss.id }]);
        const r = step(game, s, waysOn(s)[0]!);
        if (!r.ok) throw new Error(r.rejected.reason);
        if (r.state.screen.screen !== "encounter") throw new Error(`${at}: the boss's stop opened no fight (${r.state.screen.screen})`);
        const fight = caseDef(game.content, r.state.screen.enc.caseId);
        expect(fight.tier, at).toBe("boss");
        const v = observe(game, r.state).screen;
        if (v.view !== "encounter") throw new Error("not a fight");
        said[fight.name] = v.stage.line === null ? null : `${v.stage.line.name}: ${v.stage.line.says}`;
      }
    expect(said).toEqual({
      "The Great Tor": null,
      "The Adder": null,
      "The Badger": null,
      "The Mason": "The Mason: This stair comes up under your house.",
      "Bad Air": null,
      "The Geode": null,
      "The King": "The King: You’re building on my roof.",
      "The King in His House": "The King: You’re building on my roof.",
      "The King in Gold": "The King: You’re building on my roof.",
    });
  });
});

/** The board's ways on, as the pack lists them. */
const waysOn = (s: GameState) => observe(game, s).legal.flatMap((l) => (l.action.t === "travel" ? [l.action] : []));

// ADDENDUM 10 item 7 (2026-12-19), from the case played: leaving the Trader on the row before the bunk walked through a
// bunk at full health and into the boss, with no map shown. Leaving it ends its day (core run/fence.ts `leaveFence`).
describe("a stop with one way on (ADDENDUM 10 item 7)", () => {
  const leftTrader = (act: 1 | 2 | 3, hp: (max: number) => number): GameState => {
    // A stop of the row before the bunk that is not an event, whose choices would stand on the board after it.
    const s = boardAt(5, act, (map) => (map.stops.find((x) => x.row === 4 && x.kind === "door") ?? map.stops.find((x) => x.row === 4 && x.kind !== "bench"))!.id, 5);
    s.run.hp = hp(s.run.maxHp);
    const x = sim(s);
    x.log.open("day", "the Trader left");
    endDay(x);
    x.log.close();
    return s;
  };

  // 2026-12-22: the bunk holds the run on its night (test/bunk.test.ts), at full health too, so a player never walks through
  // it unseen; the boss still waits on the map after it.
  it("the bunk after the Trader waits on the map, holds the run at any health, and the boss waits after it", () => {
    for (const act of ACTS)
      for (const share of [1, 0.5]) {
        const left = leftTrader(act, (max) => Math.floor(max * share));
        const at = `act ${act}, health ${left.run.hp} of ${left.run.maxHp}`;
        const come = step(game, left, waysOn(left)[0]!);
        if (!come.ok) throw new Error(come.rejected.reason);
        const s = come.state;
        expect(s.screen.screen, at).toBe("board");
        expect(s.run.map!.stops.find((x) => x.id === s.run.map!.at)!.kind, at).toBe("bunk");
        expect(s.run.hp, at).toBe(Math.floor(s.run.maxHp * share));
        expect(waysOn(s), at).toEqual([]);
        const r = step(game, s, { t: "offDuty", what: "rest" });
        if (!r.ok) throw new Error(r.rejected.reason);
        expect(r.state.screen.screen, `${at}: past the bunk`).toBe("board");
        expect(waysOn(r.state), at).toEqual([{ t: "travel", stop: r.state.run.map!.stops.find((x) => x.kind === LAST_STOP)!.id }]);
      }
  });

  // Regression (played by finger on a phone, 2026-12-23): LEAVE at the stall opened a harder fight with no map between.
  it("waits on the map for the press, whichever stop it is: the middle fight, the bunk and the boss", () => {
    for (const act of ACTS)
      for (const row of [2, 4, 5]) {
        // An event's choices would stand on the board first.
        const s = boardAt(5, act, (map) => map.stops.find((x) => x.row === row && x.kind !== "bench")!.id, row + 1);
        endDay(sim(s));
        const at = `act ${act}, from row ${row}`;
        expect(s.screen.screen, at).toBe("board");
        expect(s.run.map!.stops.find((y) => y.id === s.run.map!.at)!.row, at).toBe(row);
        const ways = waysOn(s);
        expect(ways, at).toHaveLength(1);
        expect(s.run.map!.stops.find((y) => y.id === ways[0]!.stop)!.row, at).toBe(row + 1);
      }
  });
});

describe("map transitions", () => {
  it("does not queue story panels at any depth", () => {
    const at = (act: 1 | 2 | 3, day: number) => dayScenes(game, { ...initialRun(game, { seed: seed(1), difficulty: "regular" }), act, day }, []).map((x) => x.scene);
    for (const act of ACTS) {
      for (let day = 1; day <= 7; day++) expect(at(act, day)).toEqual([]);
    }
  });

  it("advances acts and ends the run without cutscenes", () => {
    for (const act of [1, 2] as const) {
      const s = boardAt(5, act, (map) => map.stops.find((x) => x.kind === LAST_STOP)!.id, 7);
      const x = sim(s);
      x.log.open("day", "the boss's rewards taken");
      endDay(x);
      x.log.close();
      const events = flat(x.log.take());
      const ended = events.find((e) => e.e === "actEnded");
      const started = events.find((e) => e.e === "actStarted");
      if (ended?.e !== "actEnded" || started?.e !== "actStarted") throw new Error(`act ${act}: no seam`);
      expect([...ended.panels, ...started.panels]).toEqual([]);
      expect(s.run.act).toBe(act + 1);
    }
    expect(endingPanels(game, { ...initialRun(game, { seed: seed(1), difficulty: "regular" }), act: 3 })).toEqual([]);
  });

  it("the text game names the stops by the map's words and the harder way's pay, with no lead", () => {
    const text = renderObservation(observe(game, boardAt(7, 1, (map) => map.stops.find((x) => x.row === 0)!.id, 2)));
    expect(text).toMatch(/^Map \(7 rows/m);
    // A3 r1 (the pool's offers, synthesis 6): a harder fight pays a keepsake too (economy `eliteRelicOffer`).
    // ADDENDUM-12 part 1 (2026-12-19; LN540): its gold is a range, said as one.
    expect(text).toMatch(/Ahead: .*Hard fight, 25 to 35 gold, a keepsake and a card/);
    // Fights of one word that pay differently each stand on a line of their own, by their stops.
    expect(text).toMatch(/^ *Fight 1a.*: 10 to 20 gold and a card\.$/m);
    expect(text).toMatch(/^ *Fight 2a.*: 10 to 20 gold, a card and \d+ bluesilver ore\.$/m);
    // A3 r1: the pool holds keepsakes, said by the game's word where a stop pays one (the harder fight, the boss), and no lead.
    expect(text).not.toMatch(/Leads:/);
  });
});

describe("the run's price of ore (LN112)", () => {
  it("every player of the harness prices ore at three times the leaf's own price", () => {
    // LN112 (2026-12-11, the maintainer): "the content sets tuning.runWorth to 3".
    expect(game.content.tuning.runWorth).toBe(3);
  });
});

describe("promise 31 and the first morning (LN122)", () => {
  it("the run opens on the first morning's choice, before any fight: three of the six roads' scalers, in the list's order, at the starter's tier", () => {
    for (const difficulty of ["regular", "hard"] as const) {
      const s = newRun(game, { seed: seed(4), difficulty });
      if (s.screen.screen !== "reward") throw new Error(`${difficulty}: the run did not open on its first choice`);
      expect(s.screen.opening).toBe(true);
      const choice = s.screen.queue[0]!;
      const listed = OPENING.map(kindId);
      const offered = choice.choice === "card" ? choice.options.map((o) => o.card) : [];
      expect(offered).toEqual(listed.filter((c) => offered.includes(c)));
      const tier = foundTier(game);
      const pairs = choice.choice === "card" ? choice.options.map((o) => ({ card: o.card, tier, partner: { card: o.partner!.card, tier } })) : [];
      expect(choice).toEqual({ choice: "card", options: pairs, opening: true });
      expect(offered).toHaveLength(OPENING_DRAW);
    }
  });
});
