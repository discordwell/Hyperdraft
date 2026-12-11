// The forks' runner (players/forks.ts, record.ts, measures.ts, decks.ts, sizes.ts) and the job that runs it (bible/
// forks.json's `job`). The measures are read on made-up records, so each count is checked against its definition in
// sim.py and forks.json without playing a fight; the decks and the act sizes against the simulation's; the arms are
// applied to the pen's and the dare's tunings as the pack states them; the last blocks play fights of the pack through
// the recorder with the cheap players.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CaseDef, EnemyDef, Game, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { caseId, cloneState, enemyId, legalAction, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { ROUTE_SHAPE } from "../../../packages/discover/src/routes.ts";
import { parseSpec } from "../../../harness/cmd/job.ts";
import { forksJob } from "../../../harness/jobs/T5.job.ts";
import { game as pack } from "../content/index.ts";
import { FIGHT_KEYS, fightId, thingId } from "../content/keys.ts";
import { STARTER } from "../mechanics/pen/cards.ts";
import { DARE_TUNING } from "../mechanics/dare/tuning.ts";
import { hidersIn } from "../mechanics/pen/data.ts";
import { PEN_TUNING, penTuning } from "../mechanics/pen/tuning.ts";
import type { ThingData } from "../mechanics/types.ts";
import { DECKS_17, DECKS_24, DECK_NAMES, PLAIN7, ROUTE_FIVE, deckFor, pairOf } from "../players/decks.ts";
import type { Unit } from "../players/forks.ts";
import { ACT_ORDER, FIGHTS, FORKS_FILE, POPULATIONS, Seats, applySets, armGame, fightSeed, hiderCases, playUnit, readForks, sortRecords, tallyOff } from "../players/forks.ts";
import * as M from "../players/measures.ts";
import type { ActRecord, FightRecord, RunRecord, TurnRecord } from "../players/record.ts";
import { penEvents, playRun, topClass, turnStartLoss } from "../players/record.ts";
import { ACT_SIZES, sized, sizedThing } from "../players/sizes.ts";

const raw = JSON.parse(readFileSync(FORKS_FILE, "utf8")) as { forks: unknown[]; job: Record<string, unknown> };
const forks = readForks(raw);

// ---- made-up records --------------------------------------------------------------------------------------------------

const turn = (o: Partial<TurnRecord> = {}): TurnRecord => ({
  turn: 1, drawn: 9, played: 5, kept: 0, door: "hold", ran: 0, burst: false, locked: false, shut: false, held: false, cls: null,
  rattleDays: 0, forfeit: 0, darePlayed: 0, dareKept: 0, daresJudged: null, daresLost: null, intents: 3, hidden: 0, tally: null, ...o,
});

const fight = (o: Partial<FightRecord> = {}): FightRecord => ({
  fight: "beast_moths", tier: "normal", size: 1, deck: "plain", player: "reference", seed: 1, won: true, capped: false,
  hpStart: 70, hpEnd: 60, turns: [turn()], hiders: [], ...o,
});

const act = (o: Partial<ActRecord> = {}): ActRecord => ({ size: 1, deck: "plain", player: "reference", seed: 1, cleared: true, hpEnd: 40, fights: [fight()], ...o });

const run = (o: Partial<RunRecord> = {}): RunRecord => ({
  deck: "dares", player: "reference", seed: 1, result: "victory", hpEnd: 50, cards: 16, owedLanded: 0, goldGained: 30, bought: { gold: 20, cards: 2, relics: 0 }, fights: [fight()], ...o,
});

describe("the counts of a turn and a fight, as sim.py counts them", () => {
  it("a card kept: one still in hand at the turn's end that could have been played", () => {
    expect(M.keptTurn(turn({ kept: 1 }))).toBe(true);
    expect(M.keptTurn(turn({ kept: 0 }))).toBe(false);
  });

  it("the tally changed the line: off, the turn's end bursts where it did not, or keeps fewer bars", () => {
    expect(M.tallyTurn(turn({ locked: true, shut: true, tally: { burst: true, barsLess: false } }))).toBe(true);
    expect(M.tallyTurn(turn({ tally: { burst: false, barsLess: true } }))).toBe(true);
    expect(M.tallyTurn(turn({ burst: true, tally: { burst: true, barsLess: false } }))).toBe(false);
    expect(M.tallyTurn(turn({ locked: true, tally: { burst: false, barsLess: false } }))).toBe(false);
    expect(M.tallyTurn(turn({ tally: null }))).toBe(false);
  });

  it("a burst at two presses running, and not at two presses apart", () => {
    expect(M.burstTwice(fight({ turns: [turn({ burst: true }), turn({ burst: true })] }))).toBe(true);
    expect(M.burstTwice(fight({ turns: [turn({ burst: true }), turn(), turn({ burst: true })] }))).toBe(false);
  });

  it("the highest class behind the door; none with nobody there", () => {
    expect(topClass(["safe", "keter", "euclid"])).toBe("keter");
    expect(topClass([undefined, "safe"])).toBe("safe");
    expect(topClass([])).toBeNull();
  });
});

describe("what a step's events say", () => {
  const mech = (ev: string, foe?: number): LogEntry => ({ e: "mech", by: "pen", ev, n: 1, ...(foe === undefined ? {} : { about: { foe: foe as never } }) });
  const hp = (delta: number, unit: "player" | "enemy" = "player"): LogEntry => ({ e: "hp", unit: unit === "player" ? { unit } : { unit, uid: 1 as never }, delta, after: 50, cause: "damage" });

  it("the press's events are the pen's in the turn's end; the rattle's at the next turn's start are not", () => {
    const events: LogEntry[] = [
      { block: "endTurn", label: "", children: [mech("ran", 3), { block: "trigger", label: "", children: [mech("shut")] }, { e: "mech", by: "dare", ev: "won", n: 1 }] },
      { block: "turnStart", label: "", children: [mech("rattled")] },
    ];
    expect(penEvents(events, "endTurn").map((e) => e.ev)).toEqual(["ran", "shut"]);
    expect(penEvents(events, "turnStart").map((e) => e.ev)).toEqual(["rattled"]);
  });

  it("a forfeit is the Beast's health lost inside a turn's start; a things' hit in their turn is not", () => {
    const events: LogEntry[] = [
      { block: "enemyTurn", label: "", children: [hp(-8)] },
      { block: "turnStart", label: "", children: [hp(-7), hp(-3, "enemy")] },
    ];
    expect(turnStartLoss(events)).toBe(7);
  });
});

describe("each fork's measure on made-up records", () => {
  it("hundred-days, by act size: the tally's share of fights beside fights won, bosses and health lost in a win", () => {
    const fs = [
      fight({ size: 1, turns: [turn({ locked: true, tally: { burst: true, barsLess: false } })] }),
      fight({ size: 1, turns: [turn({ tally: { burst: false, barsLess: false } })], hpEnd: 50 }),
      fight({ size: 1, tier: "boss", won: false, hpEnd: 0, turns: [turn({ tally: { burst: false, barsLess: false } })] }),
      fight({ size: 2, tier: "boss", turns: [turn({ tally: { burst: false, barsLess: true } })] }),
    ];
    const m = M.hundredDays(fs);
    expect(m["act 1"]).toEqual({ fights: 3, won: 0.6667, hpLostWon: 15, turnsWon: 1, tallyChanged: 0.3333, locked: 0.3333, bosses: { won: 0, of: 1 } });
    expect(m["act 2"]).toMatchObject({ tallyChanged: 1, locked: 0, bosses: { won: 1, of: 1 } });
  });

  it("burst: acts cleared and health left by player, the gap, and fights that burst twice running", () => {
    const twice = fight({ turns: [turn({ burst: true }), turn({ burst: true })] });
    const acts = [
      act({ player: "reference", deck: "plain", hpEnd: 40, fights: [twice, fight()] }),
      act({ player: "reference", deck: "pot", hpEnd: 20 }),
      act({ player: "greedy", deck: "plain", cleared: false, hpEnd: 0 }),
      act({ player: "greedy", deck: "pot", hpEnd: 10 }),
    ];
    const m = M.burst(acts, "reference", "greedy");
    expect(m.reference).toEqual({ acts: 2, cleared: 1, hpLeft: 30, fights: 3, burstTwice: 0.3333 });
    expect(m.greedy).toMatchObject({ acts: 2, cleared: 0.5, hpLeft: 5 });
    expect(m.gap).toBe(25);
    expect(m.byDeck["plain"]!.gap).toBe(40);
  });

  it("strain: kept in hand for the reference player; acts by greedy and plays-everything; by size, the two players, and the plain deck against each route on the same fights", () => {
    const fs = [
      fight({ size: 1, deck: "starter", turns: [turn({ kept: 1 }), turn(), turn()] }),
      fight({ size: 2, deck: "plain", won: false, hpEnd: 0, turns: [turn({ kept: 2 })] }),
      fight({ size: 2, deck: "plain", fight: "beast_guards", turns: [turn()] }),
      fight({ size: 2, deck: "pot", turns: [turn()] }),
      fight({ size: 2, deck: "pot", fight: "beast_guards", won: false, hpEnd: 0, turns: [turn()] }),
      fight({ size: 2, deck: "plain", player: "plays-everything", won: false, hpEnd: 0 }),
      fight({ size: 2, deck: "plain", player: "plays-everything", fight: "beast_guards" }),
    ];
    const acts = [act({ player: "greedy" }), act({ player: "greedy", cleared: false, hpEnd: 0 }), act({ player: "plays-everything", cleared: false, hpEnd: 0 })];
    const m = M.strain(fs, acts, { reference: "reference", greedy: "greedy", everything: "plays-everything", plain: (s) => (s === 2 ? "plain" : null), starter: "starter" });
    expect(m.keptInHand).toBe(share(2, 7));
    expect(m.acts).toEqual({ greedy: 0.5, everything: 0, everythingLessGreedy: -0.5 });
    expect(m.size["act 2"]!.decks["plain"]).toMatchObject({ reference: { fights: 2, won: 0.5 }, everything: { fights: 2, won: 0.5 }, gap: 0 });
    expect(m.size["act 2"]!.plainAgainstRoutes["pot"]).toEqual({ fights: 2, plainLostRouteWon: 1, plainFights: 2 });
    expect(m.starterTurnsWonAtAct1).toBe(3);
  });

  it("rattle: held of the turns the pen holds someone, by class, the spread of the classes, and days by rattle a fight", () => {
    const fs = [
      fight({ deck: "starter", turns: [turn({ held: true, cls: "safe", rattleDays: 1 }), turn({ shut: true, cls: "safe" }), turn({ burst: true, cls: "keter" })] }),
      fight({ deck: "plain", size: 2, turns: [turn({ held: true, cls: "keter", rattleDays: 4 }), turn({ held: true, cls: "keter", rattleDays: 3 }), turn()] }),
    ];
    const m = M.rattle(fs);
    expect(m.held).toBe(0.75);
    expect(m.byClass).toEqual({ safe: 0.5, euclid: null, keter: 1 });
    expect(m.classSpread).toBe(0.5);
    expect(m.byDeck).toEqual({ starter: 0.5, plain: 1 });
    expect(m.rattleDaysAFight).toBe(4);
  });

  it("dare: dare cards played of those in hand, dares won, forfeits a fight, the hatch, and the dare deck less its control", () => {
    const runs = [
      run({ fights: [fight({ turns: [turn({ darePlayed: 2, dareKept: 1, daresJudged: 0, daresLost: 0 }), turn({ darePlayed: 1, daresJudged: 2, daresLost: 1, forfeit: 7 })] }), fight()], owedLanded: 7, hpEnd: 40, cards: 17 }),
      run({ deck: "dare-plain", hpEnd: 50, cards: 16, result: "loss" }),
    ];
    const m = M.dare(runs, "dares", "dare-plain");
    expect(m["dares"]).toMatchObject({ runs: 1, won: 1, fights: 2, darePlayed: 0.75, dareTurns: 1, daresJudged: 2, daresWon: 0.5, forfeitAFight: 7, bought: { gold: 20, cards: 2, relics: 0 } });
    expect(m.lessControl).toEqual({ hpEnd: -10, cards: 1, won: 1 });
  });

  it("megaphone: the Hype deck's bursts a fight and wins, the pot's bursts, and the route reading against the plain deck's early turns", () => {
    const out = (dealt: number[]) => ({ won: false, hpLeft: 0, hpLost: 0, turns: dealt.length, uses: {}, dealt });
    const lab: M.LabOut[] = [
      { deck: "hype", out: out([1, 1, 1, 1, 1, 1, 30, 30, 30]) },
      { deck: "plain", out: out([10, 10, 10, 10, 10, 10, 10, 10, 10]) },
    ];
    const fs = [fight({ deck: "hype", turns: [turn({ burst: true }), turn()] }), fight({ deck: "hype", won: false, hpEnd: 0 }), fight({ deck: "pot", turns: [turn({ burst: true }), turn({ burst: true })] })];
    const m = M.megaphone(fs, lab, { hype: "hype", pot: "pot", plain: "plain" }, ROUTE_SHAPE);
    expect(m.hype).toEqual({ fights: 2, won: 0.5, burstsAFight: 0.5 });
    expect(m.pot).toEqual({ fights: 1, burstsAFight: 2 });
    expect(m.routeReading).toMatchObject({ fights: 1, late: 30, baseEarly: 10, growth: 3 });
  });

  it("hidden: intents hidden at a turn's start, and hiders found on or before the turn they first act", () => {
    const fs = [
      fight({ deck: "starter", turns: [turn({ intents: 3, hidden: 1 }), turn({ intents: 2, hidden: 0 })], hiders: [{ uid: 1, found: 1, acted: 1 }, { uid: 2, found: 3, acted: 2 }] }),
      fight({ deck: "plain", turns: [turn({ intents: 3, hidden: 1 })], hiders: [{ uid: 1, found: null, acted: 1 }, { uid: 2, found: null, acted: null }] }),
    ];
    const m = M.hidden(fs);
    expect(m).toMatchObject({ fights: 2, intentsHidden: 0.25, hiders: 4, foundBeforeActing: 0.3333, neverActed: 1 });
    expect(m.byDeck["starter"]).toMatchObject({ foundBeforeActing: 0.5 });
  });
});

const share = (n: number, of: number): number => Math.round((n / of) * 10_000) / 10_000;

describe("the decks (sim.py STARTER, PLAIN7, ROUTES; beside.py deckOf)", () => {
  const keys = (name: string) => deckFor(name, 0).map((c) => c.key);

  it("the starter is the pack's; the plain deck of seventeen is it and the seven plain finds", () => {
    expect(keys("starter")).toEqual(STARTER);
    expect(keys("plain")).toEqual([...STARTER, ...PLAIN7]);
    expect(keys("plain24")).toEqual([...STARTER, ...PLAIN7, ...PLAIN7]);
  });

  it("a route's deck is the plain deck of its size with five finds swapped in place for its five; Steel Bars and Take Cover stay where they stand", () => {
    for (const d of [...DECKS_17, ...DECKS_24].filter((x) => !x.startsWith("plain"))) {
      const route = d.replace("24", "") as keyof typeof ROUTE_FIVE;
      const plain = keys(d.endsWith("24") ? "plain24" : "plain");
      const mine = keys(d);
      expect(mine).toHaveLength(plain.length);
      const changed = mine.flatMap((k, i) => (k === plain[i] ? [] : [k]));
      expect([...changed].sort()).toEqual([...ROUTE_FIVE[route]].sort());
      mine.forEach((k, i) => (plain[i] === "steel_bars" || plain[i] === "take_cover" ? expect(k).toBe(plain[i]) : undefined));
    }
    // beside.py's twenty-four: the plain finds twice with one copy of each of the five swapped.
    const pot24 = keys("pot24");
    expect(pot24.filter((k) => k === "surprise")).toHaveLength(STARTER.filter((k) => k === "surprise").length + 1);
    expect(pot24.filter((k) => k === "steel_bars")).toHaveLength(2);
  });

  it("the dare deck and its control differ in the dare cards' three slots, the Found You! in both", () => {
    const d = keys("dares");
    const c = keys("dare-plain");
    expect(d.flatMap((k, i) => (k === c[i] ? [] : [[k, c[i]]]))).toEqual([["last_to_leave", "hold_door"], ["last_to_leave", "hold_door"], ["bet_i_can", "lights_out"]]);
    expect(d.at(-1)).toBe("found_you");
  });

  it("decks of one size are paired for their shuffles; a deck it does not know is refused", () => {
    expect(pairOf("plain")).toBe(pairOf("hype"));
    expect(pairOf("plain24")).toBe(pairOf("days24"));
    expect(pairOf("plain")).not.toBe(pairOf("starter"));
    expect(() => deckFor("full-house", 0)).toThrow(/no deck "full-house"/);
    for (const d of DECK_NAMES) expect(deckFor(d, 0).every((c) => c.tier === 0)).toBe(true);
  });
});

describe("the act sizes (synthesis 10.5; sim.py GROWN)", () => {
  const thing = (o: Partial<ThingData> = {}): EnemyDef =>
    ({
      id: enemyId("beast_x"), name: "X", acts: [1], role: "regular", hp: 8, triggers: [],
      pattern: { actions: [{ id: "a" as never, name: "A", effect: [{ op: "attack", amount: 5, times: 1 }, { op: "mech", id: "pen", ev: "cut", n: 2 }], how: "fist" }], opener: [], then: { kind: "cycle", order: ["a" as never] }, swaps: [] },
      mech: { pen: { strain: 6, cls: "safe", ...o } },
    }) as unknown as EnemyDef;
  const hit = (e: EnemyDef) => (e.pattern.actions[0]!.effect[0] as { amount: number }).amount;
  const strainOf = (e: EnemyDef) => (e.mech!["pen"] as ThingData).strain;

  it("Act 2: three times the nerve and strain, hits a quarter harder (up); Act 3: four times, half again; a pen word on a move unchanged", () => {
    expect(ACT_SIZES[2]).toEqual({ grow: 30_000, hits: 12_500 });
    const two = sizedThing(thing(), { act: 2, bps: 10_000 });
    expect([two.hp, strainOf(two), hit(two)]).toEqual([24, 18, 7]);
    const three = sizedThing(thing(), { act: 3, bps: 10_000 });
    expect([three.hp, strainOf(three), hit(three)]).toEqual([32, 24, 8]);
    expect(three.pattern.actions[0]!.effect[1]).toEqual({ op: "mech", id: "pen", ev: "cut", n: 2 });
  });

  it("fork strain's size: bps of the act's nerve and strain together, the hits as the act has them", () => {
    const low = sizedThing(thing(), { act: 2, bps: 8000 });
    expect([low.hp, strainOf(low), hit(low)]).toEqual([19, 14, 7]);
    const one = sizedThing(thing(), { act: 1, bps: 12_500 });
    expect([one.hp, strainOf(one), hit(one)]).toEqual([10, 8, 5]);
  });

  it("the Porter and an enemy the pen holds no data for are not sized; Act 1 at its own size is the game itself", () => {
    expect(sizedThing(thing({ porter: true }), { act: 3, bps: 10_000 }).hp).toBe(8);
    const plain = { ...thing(), mech: undefined } as unknown as EnemyDef;
    expect(sizedThing(plain, { act: 3, bps: 10_000 })).toBe(plain);
    expect(sized(pack, { act: 1, bps: 10_000 })).toBe(pack);
  });

  it("every thing of the pack at Act 3's size: four times its nerve and strain", () => {
    const g = sized(pack, { act: 3, bps: 10_000 });
    for (const [id, e] of Object.entries(pack.content.enemies)) {
      const d = e.mech?.["pen"] as ThingData | undefined;
      if (d === undefined || d.porter === true) continue;
      const s = g.content.enemies[id as keyof typeof g.content.enemies]!;
      expect([s.hp, (s.mech!["pen"] as ThingData).strain], id).toEqual([e.hp * 4, d.strain * 4]);
    }
  });
});

describe("bible/forks.json and its job", () => {
  it("every fork has a population here, and every population a fork", () => {
    expect(Object.keys(POPULATIONS).sort()).toEqual(forks.map((f) => f.id).sort());
  });

  it("the job parses as T5 reads it, and runs each arm of each fork once, through players/forks.ts, on dev seeds", () => {
    const job = parseSpec(forksJob(raw, "forks.json").job, "forks.json");
    const arms = forks.flatMap((f) => f.arms.map((a) => `${f.id}/${a.name}`));
    expect(job.arms).toBe(arms.length);
    const ran = job.chunks.map((c) => {
      const cmd = c.cmd ?? job.cmd ?? [];
      expect(cmd.slice(0, 2)).toEqual(["node", "games/beast/players/forks.ts"]);
      expect(cmd).toEqual(expect.arrayContaining(["--pool", "dev", "--from", "{from}", "--to", "{to}", "--workers", "{workers}", "--out", "{out}"]));
      return `${cmd[cmd.indexOf("--fork") + 1]}/${cmd[cmd.indexOf("--arm") + 1]}`;
    });
    expect(ran.sort()).toEqual([...arms].sort());
    for (const c of job.chunks) expect((c.to ?? 0) - (c.from ?? 0)).toBe("seeds" in job ? job.seeds : 0);
    expect(job.chunkThreadSeconds).toBeGreaterThan(0);
  });

  it("an arm's size is read beside its sets, and refused unless a whole number of bps", () => {
    expect(forks.find((f) => f.id === "strain")!.arms.filter((a) => a.size !== undefined).map((a) => [a.name, a.size])).toEqual([["size-lower", 8000], ["size-higher", 12500]]);
    const bad = { ...raw, forks: [{ ...(raw.forks[0] as object), arms: [{ name: "x", sets: {}, size: 0.5 }] }] };
    expect(() => readForks(bad)).toThrow(/size is bps/);
  });
});

/** The pack's content with both modules' tunings stated as types.ts has them, whatever the pack states. */
const withTunings: Game = { ...pack, content: { ...pack.content, tuning: { ...pack.content.tuning, mech: { pen: PEN_TUNING, dare: DARE_TUNING } } as never } };

describe("an arm's sets, applied as content paths", () => {
  it("every arm of every fork applies to the pen's and the dare's tunings, and sets what it names", () => {
    for (const f of forks)
      for (const a of f.arms) {
        const g = armGame(f, a, withTunings);
        for (const [path, v] of Object.entries(a.sets)) expect(path.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], g.content), `${f.id} ${a.name} ${path}`).toEqual(v);
      }
  });

  it("every arm applies to the pack itself: the pack states every key both tunings have", () => {
    for (const f of forks) for (const a of f.arms) expect(() => armGame(f, a)).not.toThrow();
  });

  it("a path that does not exist is refused; so is a value of another kind or a record with other keys", () => {
    expect(() => applySets(withTunings, { "tuning.mech.pen.strainBp": 7500 }, "typo")).toThrow(/does not exist/);
    expect(() => applySets(withTunings, { "tuning.mech.pen.strainBps": "lower" }, "kind")).toThrow(/cannot take/);
    expect(() => applySets(withTunings, { "tuning.mech.pen.rattle": { safe: 0, euclid: 2 } }, "keys")).toThrow(/cannot take/);
    expect(applySets(withTunings, {}, "none")).toBe(withTunings);
  });

  it("the tally switched off: as given, a lock no door reaches; in the variant, no day-bars; nothing else changed", () => {
    const given = tallyOff(withTunings);
    expect(penTuning(given).hundred).toBeGreaterThan(1e6);
    expect(penTuning(given).countUpEvery).toBe(PEN_TUNING.countUpEvery);
    const up = tallyOff(applySets(withTunings, { "tuning.mech.pen.hundredDays": "count-up" }, "count-up"));
    expect(penTuning(up).countUpEvery).toBeGreaterThan(1e6);
    expect(penTuning(up).hundred).toBe(PEN_TUNING.hundred);
  });
});

describe("the populations", () => {
  it("the eight fights and an act in order, each a case of the pack; the Hall Monitor's fight is not in the act (sim.py ACT)", () => {
    expect(FIGHTS).toEqual(FIGHT_KEYS.map(fightId));
    for (const c of FIGHTS) expect(pack.content.cases[c], c).toBeDefined();
    expect(ACT_ORDER.at(-1)).toBe("boss");
    expect(ACT_ORDER).not.toContain("monitor");
  });

  it("every fork's units, at one seed, as forks.json counts them", () => {
    const n = (id: string) => POPULATIONS[id]!.units(pack, [7]);
    expect(n("hundred-days")).toHaveLength(3 * 8);
    expect(n("burst")).toHaveLength(5 * 2);
    expect(n("strain")).toHaveLength(9 * 8 * 2 + 9 * 2);
    expect(n("rattle")).toHaveLength(5 * 8 * 2);
    expect(n("dare")).toHaveLength(2);
    expect(n("megaphone")).toHaveLength(2 * 8 + 2 * 8);
    expect(n("hidden").every((u) => hiderCases(pack).includes(u.caseId!))).toBe(true);
  });

  it("every arm and every player meets the same shuffles; decks of one size do too, and a deck of another size does not", () => {
    const u = (deck: Unit["deck"], player: Unit["player"] = "reference", size: Unit["size"] = 1): Unit => ({ kind: "fight", size, caseId: FIGHTS[0]!, deck, player, seed: 7 });
    expect(fightSeed(u("plain"), FIGHTS[0]!)).toBe(fightSeed(u("hype", "plays-everything", 2), FIGHTS[0]!));
    expect(fightSeed(u("plain"), FIGHTS[0]!)).not.toBe(fightSeed(u("starter"), FIGHTS[0]!));
    expect(fightSeed(u("plain"), FIGHTS[0]!)).not.toBe(fightSeed(u("plain"), FIGHTS[1]!));
  });

  it("the map's fights that hold a hider: a thing's own `hides`, or its case's list of them", () => {
    const base = Object.values(pack.content.cases)[0] as CaseDef;
    const x = thingId("chair");
    const g: Game = {
      ...pack,
      content: {
        ...pack.content,
        cases: {
          [caseId("listed")]: { ...base, id: caseId("listed"), enemies: [{ enemy: x, cast: null, ownStep: null }], mech: { pen: { hides: [x] } } },
          [caseId("none")]: { ...base, id: caseId("none"), enemies: [{ enemy: x, cast: null, ownStep: null }], mech: {} },
        } as never,
      },
    };
    expect(hiderCases(g)).toEqual(["listed"]);
    expect([...hidersIn(g, "listed")]).toEqual([x]);
    const hiding: Game = { ...g, content: { ...g.content, enemies: { ...g.content.enemies, [x]: { ...g.content.enemies[x]!, mech: { pen: { strain: 5, cls: "safe", hides: true } } } } } };
    expect(hiderCases(hiding).sort()).toEqual(["listed", "none"]);
  });
});

describe("fights of the pack, played and recorded", () => {
  const seats = (fork: string) => new Seats(pack, 10_000, POPULATIONS[fork]!.probes);

  it("a fight with the starter, greedy: a record a turn, numbered from 1, the door each turn, and the fight's end on its last", () => {
    const unit: Unit = { kind: "fight", size: 1, caseId: fightId("moths"), deck: "starter", player: "greedy", seed: 3 };
    const r = playUnit(seats("rattle"), unit) as FightRecord;
    expect(r.turns.length).toBeGreaterThan(0);
    expect(r.turns.map((t) => t.turn)).toEqual(r.turns.map((_, i) => i + 1));
    for (const t of r.turns) {
      expect(["hold", "shut"]).toContain(t.door);
      expect(t.drawn).toBeGreaterThanOrEqual(5);
      expect(t.held && t.shut).toBe(false);
      expect(t.tally).toBeNull();
    }
    expect(r.won || r.capped || r.hpEnd === 0).toBe(true);
  });

  it("the player who plays every card keeps no card it could play", () => {
    const unit: Unit = { kind: "fight", size: 1, caseId: fightId("guards"), deck: "plain", player: "plays-everything", seed: 3 };
    const r = playUnit(seats("strain"), unit) as FightRecord;
    expect(r.turns.length).toBeGreaterThan(0);
    for (const t of r.turns) expect(t.kept).toBe(0);
  });

  it("fork hundred-days steps each turn's end again with the tally off; an act carries health from fight to fight", () => {
    const f = playUnit(seats("hundred-days"), { kind: "fight", size: 1, caseId: fightId("moths"), deck: "days", player: "greedy", seed: 3 }) as FightRecord;
    for (const t of f.turns) expect(t.tally).not.toBeNull();
    const a = playUnit(seats("burst"), { kind: "act", size: 1, caseId: null, deck: "plain", player: "greedy", seed: 3 }) as ActRecord;
    expect(a.fights.length).toBeGreaterThan(0);
    a.fights.slice(1).forEach((x, i) => {
      if (ACT_ORDER[i + 1] !== "boss") expect(x.hpStart).toBe(a.fights[i]!.hpEnd);
      else expect(x.hpStart).toBeGreaterThanOrEqual(a.fights[i]!.hpEnd);
    });
    const recs = sortRecords([{ kind: "act", size: 1, caseId: null, deck: "plain", player: "greedy", seed: 3 }], [a]);
    expect(recs.acts).toHaveLength(1);
  });

  // Regression (this unit, 2026-12-10): the route reading's player searched the game outside the routes measure's shape,
  // whose cases hold no refill, and the first room it cleared threw "no wave 0".
  it("a fight of the route reading is played in the routes measure's shape: the room fills again, read to the late window's end", () => {
    const unit: Unit = { kind: "lab", size: 2, caseId: fightId("moths"), deck: "hype", player: "greedy", seed: 3 };
    const r = playUnit(seats("megaphone"), unit) as M.LabOut;
    expect(r.deck).toBe("hype");
    expect(r.out.won).toBe(false);
    expect(r.out.turns).toBe(ROUTE_SHAPE.late[1]);
    expect(r.out.dealt.reduce((a, b) => a + b, 0)).toBeGreaterThan(3 * 8 * 3);
  });

  it("a whole run with the dares: its fights recorded, each turn's dares read beside the cards played", () => {
    const r = playUnit(seats("dare"), { kind: "run", size: 1, caseId: null, deck: "dares", player: "greedy", seed: 3 }) as RunRecord;
    expect(["victory", "loss", "capped"]).toContain(r.result);
    expect(r.fights.length).toBeGreaterThan(0);
    const ts = r.fights.flatMap((f) => [...f.turns]);
    for (const t of ts) expect([t.daresJudged, t.daresLost].every((x) => x !== null && x >= 0)).toBe(true);
    const lost = ts.reduce((a, t) => a + (t.daresLost ?? 0), 0);
    expect(ts.reduce((a, t) => a + (t.daresJudged ?? 0), 0)).toBeGreaterThanOrEqual(lost);
    expect(r.cards).toBeGreaterThanOrEqual(deckFor("dares", 0).length);
  });

  it("a forfeit the run owes between fights is counted as the next fight's first turn starts, outside any turn's end", () => {
    const bot = makeBot(pack, { bot: "greedy" });
    let s: GameState = newRun(pack, { seed: seed(5), difficulty: "regular" });
    for (let i = 0; i < 500 && s.screen.screen === "encounter"; i++) {
      const r = step(pack, s, legalAction(pack, s, bot.decide(observe(pack, s), publicModel(pack, s)).key)!.action);
      if (!r.ok) throw new Error("a legal action was refused");
      s = r.state;
    }
    expect(s.screen.screen).not.toBe("encounter");
    const owes = cloneState(s);
    owes.run.mech = { ...owes.run.mech, dare: { owed: [DARE_TUNING.forfeit] } };
    const r = playRun({ game: pack, bot, probes: { tally: null, dry: true } }, owes, { deck: "starter", player: "greedy", seed: 5 });
    expect(r.owedLanded).toBe(DARE_TUNING.forfeit);
    expect(r.fights[0]!.hpStart).toBe(s.run.hp - DARE_TUNING.forfeit);
  });
});
