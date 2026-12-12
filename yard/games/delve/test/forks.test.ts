// The forks' runner (players/forks.ts, record.ts, measures.ts, decks.ts) and the job that runs it (bible/forks.json's
// `job`). The measures are read on made-up records, so each count is checked against its definition in sim.ts and
// forks.json without playing a fight; the arms are applied to the course's and the noise's tunings as the pack states
// them; one fight of the pack is played through the recorder; and each whole-run fork (T4 round 4) runs through the
// chunk command on one seed (players/runs.ts has its own tests in runs.test.ts).

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CaseDef, EncSim, EndTurnPayloads, Game, GameState, LogEntry, Mechanic } from "../../../packages/core/src/index.ts";
import { caseId, cloneState, createLog, encSim, newRun, seed } from "../../../packages/core/src/index.ts";
import { botOptions, encounterState, makeBot, seedsOf } from "../../../packages/sim/src/index.ts";
import { parseSpec } from "../../../harness/cmd/job.ts";
import { forksJob } from "../../../harness/jobs/T5.job.ts";
import { game as pack } from "../content/index.ts";
import { FOE_KEYS, foeId, sizeSets, sizedFor } from "../content/foes.ts";
import { STARTER, cardDefOf, kindId } from "../mechanics/course/kinds.ts";
import { COURSE_TUNING } from "../mechanics/course/tuning.ts";
import { NOISE_TUNING } from "../mechanics/noise/tuning.ts";
import type { CourseCardData, CourseState, Road } from "../mechanics/types.ts";
import { ROADS } from "../mechanics/types.ts";
import { SEEDS } from "../content/seeds.ts";
import { deckFor, seedDeck, swapped } from "../players/decks.ts";
import type { FightUnit } from "../players/forks.ts";
import { FORKS_FILE, ORE_POLICIES, POPULATIONS, applySets, armGame, fightsOf, forged, playUnit, playUnits, readForks, runChunk, withoutWallAndLight } from "../players/forks.ts";
import type { RunFight, WorkRecord } from "../players/runs.ts";
import { STRONG, STRONG_ORE, oreAt } from "../players/runs.ts";
import * as M from "../players/measures.ts";
import type { ActRecord, FightRecord, OrderCard, TurnRecord } from "../players/record.ts";
import { arrivalsIn, courseData, courseFacts, ordersOf } from "../players/record.ts";
import { workRules } from "../mechanics/course/data.ts";

const raw = JSON.parse(readFileSync(FORKS_FILE, "utf8")) as { forks: unknown[]; job: Record<string, unknown> };
const forks = readForks(raw);

// ---- made-up records --------------------------------------------------------------------------------------------------

const turn = (o: Partial<TurnRecord> = {}): TurnRecord => ({
  turn: 1, len: 4, free: 4, drawn: 6, layable: 6, laid: 4, widths: 4,
  standing: false, wallStands: false, rime: false, builds: false, faceDig: false, lightLaid: false, wallLaid: false,
  dug: 0, won: false, toArrivals: 0, order: null, beam: null, ...o,
});

const fight = (o: Partial<FightRecord> = {}): FightRecord => ({
  fight: "delve_f1", place: "fell", deck: "starter", control: "as-it-is", seed: 1, won: true, capped: false,
  hpStart: 70, hpEnd: 60, seamStart: 4, arrivals: 0, deckTiers: 10, oreStart: 0, oreEnd: 0, forge: null, turns: [turn()], ...o,
});

const act = (deck: string, cleared: boolean, toArrivals: number, control = "as-it-is"): ActRecord => ({
  place: "fell", deck, control, seed: 1, cleared, fights: [fight({ deck, control, turns: [turn({ toArrivals })] })],
});

describe("the counts of a turn, as sim.ts defines them", () => {
  it("a budget turn: nothing standing, nothing built, no rime, no dig on the face; any one of them breaks it", () => {
    expect(M.budgetTurn(turn())).toBe(true);
    for (const k of ["standing", "builds", "rime", "faceDig"] as const) expect(M.budgetTurn(turn({ [k]: true }))).toBe(false);
  });

  it("a flat wall and a thing beside the course are not counted as standing on the course; a standing wall is (T5 r2 looker-rules F1)", () => {
    const course = (built: CourseState["built"], rime = { n: 0, until: 0 }): CourseState => ({
      place: "fell", len: 4, built, rime, seam: { metal: 2, ore: 4, start: 4 }, dug: 0, loose: 0, litAlways: false, shied: [],
    });
    const data = (card: string): CourseCardData | undefined => courseData(withKinds, card);
    const wall = { uid: 9, card: kindId("wall"), tier: 1, at: 3, width: 1, health: 0, flat: true, n: 0 };
    expect(courseFacts(course([wall]), 2, data)).toEqual({ standing: false, wallStands: false, rime: false });
    expect(courseFacts(course([{ ...wall, flat: false, health: 10 }]), 2, data)).toEqual({ standing: true, wallStands: true, rime: false });
    const lamp = { uid: 3, card: kindId("lamp"), tier: 1, at: -1, width: 0, health: 0, flat: false, n: 0 };
    expect(courseFacts(course([lamp]), 2, data)).toEqual({ standing: false, wallStands: false, rime: false });
    expect(courseFacts(course([{ ...lamp, at: 0, width: 1 }]), 2, data)).toEqual({ standing: true, wallStands: false, rime: false });
    expect(courseFacts(course([], { n: 1, until: 2 }), 2, data).rime).toBe(true);
    expect(courseFacts(course([], { n: 1, until: 2 }), 3, data).rime).toBe(false);
  });

  it("order: the chosen row beats the mean of every order by 5 of Wren's health or more", () => {
    expect(M.orderBeatsRandom(turn({ order: { chosen: 50, mean: 45, orders: 2 } }))).toBe(true);
    expect(M.orderBeatsRandom(turn({ order: { chosen: 50, mean: 45.1, orders: 2 } }))).toBe(false);
    expect(M.orderBeatsRandom(turn({ order: null }))).toBe(false);
  });

  it("the blocks bind when every free block is filled with cards left; the hand runs short when a block is left for want of a card", () => {
    expect(M.blocksBind(turn({ free: 4, widths: 4, layable: 6, laid: 4 }))).toBe(true);
    expect(M.blocksBind(turn({ free: 4, widths: 4, layable: 4, laid: 4 }))).toBe(false);
    expect(M.handShort(turn({ free: 4, widths: 3, layable: 3, laid: 3 }))).toBe(true);
    expect(M.handShort(turn({ free: 4, widths: 3, layable: 5, laid: 3 }))).toBe(false);
  });
});

describe("each fork's measure on made-up records", () => {
  it("fell-turn: (a) order, (b) the budget turn and (c) free blocks, overall and by deck", () => {
    const fs = [
      fight({ deck: "starter", turns: [turn({ free: 4, order: { chosen: 10, mean: 2, orders: 6 } }), turn({ free: 2, standing: true })] }),
      fight({ deck: "mason", turns: [turn({ free: 3, builds: true }), turn({ free: 3, wallStands: true, standing: true })] }),
    ];
    const m = M.fellTurn(fs);
    expect(m).toMatchObject({ fights: 2, turns: 4, orderBeatsRandom: 0.25, budgetTurn: 0.25, freeBlocksMean: 3 });
    expect(m.byDeck["starter"]).toMatchObject({ turns: 2, orderBeatsRandom: 0.5, budgetTurn: 0.5, freeBlocksMean: 3 });
    expect(m.byDeck["mason"]).toMatchObject({ budgetTurn: 0 });
  });

  it("fell-light: health lost and the light laid by control, and the light's fight less each control's", () => {
    const fs = [
      fight({ control: "as-it-is", hpEnd: 60, turns: [turn({ lightLaid: true })] }),
      fight({ control: "as-it-is", hpEnd: 50 }),
      fight({ control: "lamp-never-laid", hpEnd: 40 }),
      fight({ control: "brace-for-lamp", hpEnd: 0, won: false }),
    ];
    const m = M.fellLight(fs);
    expect(m.controls["as-it-is"]).toEqual({ fights: 2, hpLost: 15, lightLaid: 0.5, won: 1 });
    expect(m.lowerThanDead).toBe(15 - 30);
    expect(m.lowerThanBrace).toBe(15 - 70);
  });

  it("dig-price, by act: each policy's share of the seams' ore, acts cleared, health at the act's end and tiers forged; the best against the policy that prices ore at nothing", () => {
    const at = (control: string, cleared: boolean, dug: readonly number[], hpEnd: number, place: ActRecord["place"] = "fell"): ActRecord => ({
      place, deck: "edge", control, seed: 1, cleared,
      fights: dug.map((d, i) => fight({ control, place, seamStart: 4, hpEnd: i === dug.length - 1 ? hpEnd : 50, forge: { tiers: d > 0 ? 1 : 0, ore: d > 0 ? 4 : 0 }, turns: [turn({ dug: d })] })),
    });
    const names = ORE_POLICIES.map((p) => p.name);
    const acts = [
      at("ore-none", true, [0, 0], 30), at("ore-none", false, [0], 0),
      at("ore-half", true, [2, 2], 40), at("ore-half", true, [2, 0], 20),
      at("ore-as-priced", true, [4, 4], 10), at("ore-as-priced", true, [4, 2], 50),
      at("ore-twice", false, [4], 0), at("ore-twice", false, [4, 4], 0),
      at("ore-half", true, [1], 60, "salt"),
    ];
    const m = M.digPrice(acts, names);
    expect(m["fell"]!.policies.map((p) => [p.policy, p.acts, p.oreShare, p.actsCleared, p.endHpMean, p.tiersForgedMean])).toEqual([
      ["ore-none", 2, 0, 0.5, 15, 0],
      ["ore-half", 2, 0.375, 1, 30, 1.5],
      ["ore-as-priced", 2, 0.875, 1, 30, 2],
      ["ore-twice", 2, 1, 0, 0, 1.5],
    ]);
    // A tie on acts cleared and health goes to the policy listed first.
    expect(m["fell"]!.best).toEqual({ policy: "ore-half", oreShare: 0.375, clearedLessNone: 0.5 });
    expect(m["salt"]!.best).toMatchObject({ policy: "ore-half", oreShare: 0.25 });
  });

  it("spike-bill: each spike's arrivals an act less a Pick's, its acts cleared less the Pick's, and Struck Lode against silent", () => {
    const acts = [
      act("starter+temper", true, 6), act("starter+temper", false, 2),
      act("starter+lode", true, 9), act("starter+lode", true, 1, "lode-silent"),
      act("starter+pick", true, 1), act("starter+pick", true, 3),
    ];
    const m = M.spikeBill(acts, ["starter+temper", "starter+lode"], "starter+pick");
    expect(m.pick).toEqual({ acts: 2, toArrivalsAnAct: 2, actsCleared: 1 });
    expect(m.bySpike["starter+temper"]).toMatchObject({ toArrivalsAnAct: 4, bill: 2, actsCleared: 0.5, clearedLessPick: -0.5 });
    expect(m.bySpike["starter+lode"]).toMatchObject({ acts: 1, bill: 7 });
    expect(m.lodeSilent).toMatchObject({ acts: 1, toArrivalsAnAct: 1, lodeLessSilent: 8 });
  });

  it("walls: turns a wall stands, the mason deck's fight length, fights that build a wall by deck", () => {
    const fs = [
      fight({ deck: "mason", turns: [turn({ wallLaid: true }), turn({ wallStands: true }), turn({ wallStands: true })] }),
      fight({ deck: "edge", turns: [turn()] }),
    ];
    expect(M.walls(fs)).toEqual({ turns: 4, wallStands: 0.5, masonTurnsMean: 3, wallFightsByDeck: { mason: 1, edge: 0 } });
  });

  it("won-fight: digs on the winning turn over every dig; arrivals' health for each seam ore; null with no dig", () => {
    const fs = [fight({ turns: [turn({ dug: 2, toArrivals: 4 }), turn({ dug: 2, won: true })] })];
    expect(M.wonFight(fs)).toEqual({ digTurns: 2, digsOnTheWinningTurn: 0.5, ore: 4, toArrivalsPerOre: 1 });
    expect(M.wonFight([fight()])).toEqual({ digTurns: 0, digsOnTheWinningTurn: null, ore: 0, toArrivalsPerOre: null });
  });

  it("seam-pay: a seam dug in part, whole, and not at all", () => {
    const fs = [fight({ seamStart: 4, turns: [turn({ dug: 2 })] }), fight({ seamStart: 4, turns: [turn({ dug: 2 }), turn({ dug: 2 })] }), fight(), fight()];
    expect(M.seamPay(fs)).toEqual({ fights: 4, part: 0.25, whole: 0.25, none: 0.5 });
  });

  it("course-length, by place: the budget turn, order, cards drawn, and the row within 5 of the wider beam's", () => {
    const fs = [
      fight({ place: "salt", turns: [turn({ drawn: 7, beam: { chosen: 40, wide: 45 } }), turn({ drawn: 7, standing: true, beam: { chosen: 40, wide: 45.5 } })] }),
      fight({ place: "hall", turns: [turn({ drawn: 8, order: { chosen: 20, mean: 10, orders: 3 }, beam: null })] }),
    ];
    const m = M.courseLength(fs);
    expect(m["salt"]).toEqual({ turns: 2, budgetTurn: 0.5, orderBeatsRandom: 0, cardsDrawnMean: 7, beamWithin: 0.5 });
    expect(m["hall"]).toEqual({ turns: 1, budgetTurn: 1, orderBeatsRandom: 1, cardsDrawnMean: 8, beamWithin: null });
  });

  it("draw: by the course's length at a turn's start, the blocks bind against the hand runs short", () => {
    const fs = [fight({ turns: [turn({ len: 4 }), turn({ len: 5, free: 5, widths: 3, layable: 3, laid: 3 })] })];
    expect(M.draw(fs)).toEqual({ "4": { turns: 1, blocksBind: 1, handShort: 0 }, "5": { turns: 1, blocksBind: 0, handShort: 1 } });
  });
});

describe("the order probe's rows (sim.ts probeOrder)", () => {
  const card = (uid: number, at: number, key: string, width = 1): OrderCard => ({ uid, at, key, width });
  const free4 = [true, true, true, true];

  it("every distinct order of the row's cards in its own starting blocks", () => {
    expect(ordersOf([card(1, 0, "pick"), card(2, 1, "chisel")], 4, free4)).toEqual([
      [{ uid: 1, at: 0 }, { uid: 2, at: 1 }],
      [{ uid: 2, at: 0 }, { uid: 1, at: 1 }],
    ]);
  });

  it("two copies of one card at one tier are one order; a row of one card has none", () => {
    expect(ordersOf([card(1, 0, "pick@1"), card(2, 1, "pick@1")], 4, free4)).toHaveLength(1);
    expect(ordersOf([card(1, 0, "pick")], 4, free4)).toEqual([]);
  });

  it("a card skips a starting block it does not fit, and an order that cannot place every card is left out", () => {
    // A Mattock laid first takes blocks 1 and 2 from the first starting block, so the Pick finds no starting block left.
    expect(ordersOf([card(1, 0, "pick"), card(2, 1, "mattock", 2)], 4, free4)).toEqual([[{ uid: 1, at: 0 }, { uid: 2, at: 1 }]]);
    // Block 2 is not free: a Mattock first cannot start on block 1, skips to block 3, and leaves the Pick none.
    expect(ordersOf([card(1, 0, "pick"), card(2, 2, "mattock", 2)], 4, [true, false, true, true])).toEqual([[{ uid: 1, at: 0 }, { uid: 2, at: 2 }]]);
  });
});

describe("the noise's arrivals, read from a step's events", () => {
  it("an enemy that arrived inside a turn's start is the noise's; one called in the foes' turn is not", () => {
    const arrived = (enemy: number): LogEntry => ({ e: "arrived", enemy: enemy as never, def: "delve_wolf" as never, hp: 12, cast: null, from: null });
    const events: LogEntry[] = [
      { block: "endTurn", label: "", children: [] },
      { block: "enemyTurn", label: "", children: [{ block: "enemyAct", label: "Maren", children: [arrived(7)] }] },
      { block: "turnStart", label: "", children: [arrived(8), { block: "trigger", label: "", children: [arrived(9)] }] },
    ];
    expect(arrivalsIn(events)).toEqual([8, 9]);
  });
});

describe("the decks (sim.ts deckFor, in the kinds' words)", () => {
  it("the starter is kinds.ts's, every card at the starting tier", () => {
    expect(deckFor("starter", "fell", 1)).toEqual(STARTER.map((key) => ({ key, tier: 1 })));
  });

  it("an archetype's Fell deck is the starter and what it took; the Salt's carries the starter's Lampstone in a Brace's place", () => {
    const lamps = deckFor("lamplight", "fell", 1).filter((c) => c.key === "lamp");
    expect(lamps).toHaveLength(2);
    const salt = deckFor("edge", "salt", 1);
    expect(salt.filter((c) => c.key === "brace")).toEqual([{ key: "brace", tier: 2 }, { key: "brace", tier: 2 }]);
    expect(salt.filter((c) => c.key === "lamp")).toEqual([{ key: "lamp", tier: 1 }]);
    expect(salt.some((c) => c.key === "temper")).toBe(true);
    expect(deckFor("edge", "fell", 1).some((c) => c.key === "temper")).toBe(false);
  });

  it("a control's deck keeps every card in its place, so it shuffles alike on one seed", () => {
    const d = deckFor("lamplight", "fell", 1);
    const s = swapped(d, "lamp", "brace");
    expect(s).toHaveLength(d.length);
    d.forEach((c, i) => expect(s[i]).toEqual(c.key === "lamp" ? { key: "brace", tier: c.tier } : c));
    const withSpike = deckFor("starter+temper", "fell", 1);
    const withPick = deckFor("starter+pick", "fell", 1);
    expect(withSpike.slice(0, -1)).toEqual(withPick.slice(0, -1));
    expect([withSpike.at(-1), withPick.at(-1)]).toEqual([{ key: "temper", tier: 1 }, { key: "pick", tier: 1 }]);
  });

  it("a deck it does not know is refused", () => {
    expect(() => deckFor("brawler", "fell", 1)).toThrow(/no deck "brawler"/);
    expect(() => deckFor("starter+whet", "fell", 1)).toThrow(/no card kind "whet"/);
  });

  it("a road's deck for a whole run: the starter, then its first-morning seed, each at the starter's tier", () => {
    for (const s of SEEDS) expect(seedDeck(s.road, 1), s.road).toEqual([...STARTER, ...s.cards].map((key) => ({ key, tier: 1 })));
    expect(seedDeck("mason", 1).at(-1)).toEqual({ key: "fold", tier: 1 });
    expect(() => seedDeck("lode" as Road, 1)).toThrow(/no first-morning seed for the road "lode"/);
  });

  it("the work rules the recorders read carry the starter's tier, above which an edge is worked", () => {
    expect(workRules(pack, "fell").starterTier).toBe(pack.content.tuning.starterTier);
  });
});

describe("bible/forks.json and its job", () => {
  it("every fork has a population here, and every population a fork", () => {
    expect(Object.keys(POPULATIONS).sort()).toEqual(forks.map((f) => f.id).sort());
  });

  // T4 round 4: a whole-run fork's arm plays 200 seeds in ten chunks of 20, so an arm is no longer one chunk.
  it("the job parses as T5 reads it, and runs each arm of each fork through players/forks.ts, its chunks on seeds from 0 with no gap and no overlap", () => {
    const job = parseSpec(forksJob(raw, "forks.json").job, "forks.json");
    const arms = forks.flatMap((f) => f.arms.map((a) => `${f.id}/${a.name}`));
    expect(job.arms).toBe(arms.length);
    const ranges = new Map<string, [number, number][]>();
    for (const c of job.chunks) {
      const cmd = c.cmd ?? job.cmd ?? [];
      expect(cmd.slice(0, 2)).toEqual(["node", "games/delve/players/forks.ts"]);
      expect(cmd).toEqual(expect.arrayContaining(["--pool", "dev", "--from", "{from}", "--to", "{to}", "--workers", "{workers}", "--out", "{out}"]));
      const arm = `${cmd[cmd.indexOf("--fork") + 1]}/${cmd[cmd.indexOf("--arm") + 1]}`;
      expect((c.to ?? 0) - (c.from ?? 0), c.id).toBeGreaterThan(0);
      ranges.set(arm, [...(ranges.get(arm) ?? []), [c.from ?? 0, c.to ?? 0]]);
    }
    expect([...ranges.keys()].sort()).toEqual([...arms].sort());
    for (const [arm, rs] of ranges) {
      const sorted = [...rs].sort((a, b) => a[0] - b[0]);
      expect(sorted[0]![0], arm).toBe(0);
      sorted.slice(1).forEach(([from], i) => expect(from, arm).toBe(sorted[i]![1]));
    }
    for (const f of WHOLE_RUN_FORKS) for (const a of forks.find((x) => x.id === f)!.arms) expect(ranges.get(`${f}/${a.name}`)?.at(-1)?.[1], `${f}/${a.name}`).toBe(200);
  });

  // Regression (T4 r2, LN26): dig-price waited on X4b's value and hub, and its chunks wrote "none: it waits".
  it("every fork has a population to play: none waits", () => {
    for (const f of forks) expect([f.id, typeof POPULATIONS[f.id]?.measure]).toEqual([f.id, "function"]);
    expect(POPULATIONS["dig-price"]?.controls.map((c) => c.oreShare)).toEqual([0, 0.5, 1, 2]);
    expect(POPULATIONS["dig-price"]?.forge).toBe(true);
  });
});

/** The scaffold's game with the course's and the noise's tunings stated, as the pack states them (types.ts). */
const withKinds: Game = {
  ...pack,
  content: {
    ...pack.content,
    tuning: { ...pack.content.tuning, mech: { course: COURSE_TUNING, noise: NOISE_TUNING } } as never,
    cards: { ...pack.content.cards, ...Object.fromEntries((["wall", "lamp", "pick", "fold", "lightroom"] as const).map((k) => [kindId(k), cardDefOf(k)])) },
  },
};

describe("an arm's sets, applied as a variant file's", () => {
  it("every arm of every fork applies to the course's and the noise's tunings, and sets what it names", () => {
    for (const f of forks)
      for (const a of f.arms) {
        const g = armGame(f, a, withKinds);
        for (const [path, v] of Object.entries(a.sets)) expect(path.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], g.content)).toEqual(v);
      }
  });

  it("every control applies on top", () => {
    for (const pop of Object.values(POPULATIONS)) for (const c of pop.controls) expect(() => applySets(withKinds, c.sets ?? {}, c.name)).not.toThrow();
  });

  it("a path that does not exist, or a value of another kind, is refused", () => {
    expect(() => applySets(withKinds, { "tuning.mech.course.lenghts": [5, 5, 6] }, "typo")).toThrow(/does not exist/);
    expect(() => applySets(withKinds, { "tuning.mech.course.firstHand": "two" }, "kind")).toThrow(/cannot take/);
  });

  it("every arm applies to the pack itself: the pack states every key of both tunings", () => {
    for (const f of forks) for (const a of f.arms) expect(() => armGame(f, a)).not.toThrow();
  });

  // Regression (T4 verifier, finding 1): course-length's four-four-five set the lengths alone, so it played the Salt's
  // and the Hall's foes at the size the pack gives them for five and six blocks, where sim.ts `foeScale` plays them at
  // draft-1's size on four and five: T5 would have read the resize as the length's effect.
  it("every arm's foes are sized for its courses as sim.ts foeScale sizes them: an arm that changes the lengths sets the sizes beside them", () => {
    for (const f of forks)
      for (const a of f.arms) {
        const g = armGame(f, a);
        const lengths = (g.content.tuning as unknown as { mech: { course: { lengths: number[] } } }).mech.course.lengths;
        const sized = Object.fromEntries(Object.entries(a.sets).filter(([k]) => k.startsWith("enemies.")));
        expect(sized, `${f.id} ${a.name}`).toEqual(sizeSets(lengths));
        for (const k of FOE_KEYS) expect(g.content.enemies[foeId(k)], `${f.id} ${a.name} ${k}`).toEqual(sizedFor(k, lengths));
      }
  });
});

describe("fork fell-light's player: no row that lays a wall and a light together", () => {
  // A stand-in defining module over uids 1 (a wall), 2 (a Lampstone) and 3 (a Pick); payloads are uids joined by commas.
  const cards = (p: string) => p.split(",").filter(Boolean).map(Number) as never[];
  const endTurn: EndTurnPayloads = {
    none: () => "",
    menu: () => ["", "1", "2", "1,2", "2,3"],
    problem: () => null,
    name: (p) => p,
    cards,
    search: { seeds: () => ["", "1", "2", "3"], grow: (_es, p) => ["1", "2", "3"].filter((x) => !p.split(",").includes(x)).map((x) => (p === "" ? x : `${p},${x}`)) },
  };
  const stub: Mechanic = { id: "course", role: "defining", secondWay: false, writes: ["course"], tuning: {}, rules: [], check: () => [], hooks: {}, endTurn };
  const g: Game = { ...withKinds, rules: { ...withKinds.rules, mechanics: { defining: stub } } };
  const es = { run: { deck: { 1: { card: kindId("wall") }, 2: { card: kindId("lamp") }, 3: { card: kindId("pick") } } } } as unknown as EncSim;
  const filtered = withoutWallAndLight(g).rules.mechanics.defining.endTurn!;

  it("its menu, seeds and growth leave out every row with both; the rules' own payloads are unchanged", () => {
    expect(filtered.menu(es)).toEqual(["", "1", "2", "2,3"]);
    expect(filtered.search.seeds(es, false)).toEqual(["", "1", "2", "3"]);
    expect(filtered.search.grow!(es, "1")).toEqual(["1,3"]);
    expect(filtered.search.grow!(es, "3")).toEqual(["3,1", "3,2"]);
    expect(filtered.problem(es, "1,2")).toBeNull();
    expect(g.rules.mechanics.defining.endTurn!.menu(es)).toContain("1,2");
  });
});

describe("the place's fights in order", () => {
  it("by `mech.course.place`, ordinary fights first, then the elite, then the boss, each in the content's order", () => {
    const { mech: _, ...base } = Object.values(pack.content.cases)[0] as CaseDef & { mech?: unknown };
    const c = (id: string, tier: CaseDef["tier"], place: string | null): CaseDef => ({ ...base, id: caseId(id), tier, ...(place === null ? {} : { mech: { course: { place } } }) }) as CaseDef;
    const cases = [c("boss", "boss", "fell"), c("one", "normal", "fell"), c("salt", "normal", "salt"), c("elite", "elite", "fell"), c("two", "normal", "fell"), c("none", "normal", null)];
    const g: Game = { ...pack, content: { ...pack.content, cases: Object.fromEntries(cases.map((x) => [x.id, x])) as never } };
    expect(fightsOf(g, "fell").map((x) => x.id)).toEqual(["one", "two", "elite", "boss"]);
    expect(fightsOf(g, "salt").map((x) => x.id)).toEqual(["salt"]);
  });
});

describe("one fight of the pack, played and recorded", () => {
  it("the Fell's first fight with the starter: a record a turn, the last turn's Work the win, the order probe read", () => {
    const pop = POPULATIONS["fell-turn"];
    if (pop === undefined) throw new Error("fell-turn has no population");
    const first = fightsOf(pack, "fell")[0];
    expect(first).toBeDefined();
    const unit: FightUnit = { kind: "fight", place: "fell", caseId: first!.id, deck: "starter", control: "as-it-is", seed: seedsOf("dev", 1)[0]!, pair: "starter" };
    // The greedy player keeps the test fast; the record is the same code the reference player's is.
    const seat = { game: pack, botGame: pack, bot: makeBot(pack, { bot: "greedy" }), params: botOptions({ bot: "t2" }).t2, probes: { order: true, beam: false } };
    const r = playUnit(seat, { name: "as-it-is" }, unit) as FightRecord;
    expect(r.turns.length).toBeGreaterThan(0);
    expect(r.turns.map((t) => t.turn)).toEqual(r.turns.map((_, i) => i + 1));
    for (const t of r.turns) {
      expect(t.free).toBeLessThanOrEqual(t.len);
      expect(t.widths).toBeLessThanOrEqual(t.free);
      if (t.laid >= 2 && t.laid <= 7) expect(t.order?.orders ?? 0).toBeGreaterThanOrEqual(1);
    }
    expect(r.turns.at(-1)!.won).toBe(r.won);
    expect(r.turns.slice(0, -1).every((t) => !t.won)).toBe(true);
  });
});

describe("fork dig-price: the ore's price as a player's policy, and the forge between fights", () => {
  const fell = (): GameState => encounterState(pack, { caseId: fightsOf(pack, "fell")[0]!.id, difficulty: "regular", soured: false, deck: STARTER.map((k) => ({ card: kindId(k), upgraded: true, tier: 1 })), relics: [], flags: [], hp: 70 }, 3);
  const dug = (s: GameState): GameState => {
    const c = cloneState(s);
    if (c.screen.screen !== "encounter") throw new Error("not a fight");
    const st = c.screen.enc.mech!["course"] as unknown as CourseState;
    st.dug = 2;
    st.seam = { ...st.seam, ore: st.seam.ore - 2 };
    return c;
  };
  /** The course's value at a search's leaf, its carry priced at the game's `runWorth` as core's leaf prices it. */
  const valueAt = (game: Game, s: GameState): number => {
    const es = encSim({ game, state: s, log: createLog(false) });
    return game.rules.mechanics.defining.value!(es, es.enc.mech!["course"]!, game.content.tuning.runWorth ?? 1);
  };

  it("a policy prices the ore dug at its share of the course's own price, and changes nothing else of the game", () => {
    const s = fell();
    const ore = valueAt(oreAt(pack, 1), dug(s)) - valueAt(oreAt(pack, 1), s);
    expect(ore).toBeGreaterThan(0);
    for (const share of [0, 0.5, 2]) {
      const g = oreAt(pack, share);
      expect(valueAt(g, dug(s)) - valueAt(g, s)).toBeCloseTo(share * ore, 9);
      expect(g.rules).toBe(pack.rules);
      const { tuning: _a, ...rest } = g.content;
      const { tuning: _b, ...base } = pack.content;
      expect(rest).toEqual(base);
      expect({ ...g.content.tuning, runWorth: undefined }).toEqual({ ...pack.content.tuning, runWorth: undefined });
    }
    // LN112: the pack prices ore as the strong player does, so every player of the harness plays at that price.
    expect(pack.content.tuning.runWorth).toBe(STRONG_ORE);
    expect(oreAt(pack, STRONG_ORE)).toBe(pack);
  });

  // Regression (T4 r2 verifier, break F6): the sim's run policy takes the forge's first offer, the card that does the most with a tier.
  // The Fell's price of a tier, in bluesilver ore (the course's tuning; T5 r1 closed fork dig-price on forge-cheaper).
  const FELL_PRICE = COURSE_TUNING.forgeOre[0]!;

  it("between fights the forge's first offer goes first: one tier's bluesilver ore raises the starter's Mattock", () => {
    const end = cloneState(newRun(pack, { seed: seed(5), difficulty: "regular" }));
    end.run.mech = { ...end.run.mech, course: { ore: { 2: FELL_PRICE } } };
    const after = forged(pack, end);
    expect(after.deck.filter((c) => c.tier === 2).map((c) => c.card)).toEqual([kindId("mattock")]);
    expect(after.forge).toEqual({ tiers: 1, ore: FELL_PRICE });
  });

  // Ask T7-forge-one-piece (A1): a visit between two fights raises one card (rule course.forge), so three tiers' ore buy
  // one raise now and the rest waits for the next visit.
  it("between fights the forge raises one card a visit: three tiers' ore raise one slate card on the Fell and the rest is kept", () => {
    const end = cloneState(newRun(pack, { seed: seed(5), difficulty: "regular" }));
    end.run.mech = { ...end.run.mech, course: { ore: { 2: 3 * FELL_PRICE } } };
    const after = forged(pack, end);
    const before = Object.values(end.run.deck).sort((a, b) => a.uid - b.uid);
    expect(after.deck.map((c) => c.card)).toEqual(before.map((c) => c.card));
    expect(after.deck.filter((c) => c.tier === 2)).toHaveLength(1);
    expect(after.mech?.["course"]).toMatchObject({ ore: { 2: 2 * FELL_PRICE } });
    expect(end.run.mech?.["course"]).toEqual({ ore: { 2: 3 * FELL_PRICE } });
    expect(after.forge).toEqual({ tiers: 1, ore: FELL_PRICE });
  });

  const pop = POPULATIONS["dig-price"]!;

  // Regression (T4 r2 verifier, break F5): a deck's four policies must meet the same shuffles, or T5 reads luck as price.
  it("every policy of a deck and seed plays the same fights: one pair key", () => {
    const units = pop.units(pack, [7, 8]) as FightUnit[];
    expect(units).toHaveLength(2 * 3 * 4 * ORE_POLICIES.length);
    for (const u of units) expect(units.filter((v) => v.seed === u.seed && v.place === u.place && v.deck === u.deck).map((v) => v.pair)).toEqual(ORE_POLICIES.map(() => u.deck));
  });

  // The engine's greedy player reads the same leaf as the reference player, and plays a Fell act in a tenth of a second.
  const GREEDY = { bot: "greedy" } as const;
  const fellAct = (control: string, seed: number): FightUnit => ({ kind: "act", place: "fell", caseId: null, deck: "edge", control, seed, pair: "edge" });

  // Regression (T4 r2 verifier, break F1): a policy's price never reached the player, so the four policies played one.
  it("each policy reaches the player: over three Fell acts the player that prices ore at nothing digs less than the one that prices it twice", () => {
    const dug = (control: string) =>
      (playUnits(pack, pop, [1, 2, 3].map((s) => fellAct(control, s)), GREEDY) as ActRecord[]).reduce((n, a) => n + a.fights.reduce((m, f) => m + f.turns.reduce((k, t) => k + t.dug, 0), 0), 0);
    expect(dug("ore-none")).toBeLessThan(dug("ore-twice"));
  });

  // Regression (T4 r2 verifier, breaks F2, F3, F4 and finding 4): an act's record could not show the forge, so an act that
  // never forged, played the unraised deck, or spent its ore twice passed every test.
  it("an act forges after every fight won: the next fight plays the raised deck with the ore left, each tier at the Fell's price", () => {
    const price = COURSE_TUNING.forgeOre[0]!;
    const acts = playUnits(pack, pop, [1, 2, 3].map((s) => fellAct("ore-twice", s)), GREEDY) as ActRecord[];
    let tiers = 0;
    for (const a of acts)
      a.fights.forEach((f, i) => {
        expect(f.forge === null, `${a.seed} fight ${i + 1}`).toBe(!f.won);
        if (f.forge === null) return;
        tiers += f.forge.tiers;
        expect(f.forge.ore).toBe(f.forge.tiers * price);
        const next = a.fights[i + 1];
        if (next !== undefined) expect([next.deckTiers, next.oreStart]).toEqual([f.deckTiers + f.forge.tiers, f.oreEnd - f.forge.ore]);
      });
    expect(tiers).toBeGreaterThan(0);
    const bare = playUnits(pack, { ...pop, forge: false }, [fellAct("ore-twice", 1)], GREEDY) as ActRecord[];
    for (const f of bare[0]!.fights) expect([f.forge, f.deckTiers]).toEqual([null, bare[0]!.fights[0]!.deckTiers]);
  });
});

// ---- the whole-run forks (T4 round 4: mason-blow, temper-step, light-room) ----------------------------------------

const WHOLE_RUN_FORKS = ["mason-blow", "temper-step", "light-room"] as const;

describe("the whole-run forks' measures on made-up runs", () => {
  const work = (o: Partial<WorkRecord> = {}): WorkRecord => ({ stood: {}, beside: {}, walls: 0, row: ["pick"], laid: 1, worked: 0, free: 4, widths: 1, layable: 1, held: false, ...o });
  const rf = (o: Partial<RunFight> = {}): RunFight => ({ fight: "delve_fight_1", name: "Wolves", act: 1, boss: false, won: true, stalled: false, hpStart: 70, hpEnd: 60, noise: 2, dealt: {}, deck: [], works: [work()], ...o });
  const run = (road: Road, won: boolean, fights: readonly RunFight[] = [rf()], o: Partial<M.ForkRun> = {}): M.ForkRun => ({
    road, seed: 1, result: won ? "won" : "lost", actsCleared: fights.filter((f) => f.boss && f.won).length, fights, granted: [], raised: [], taken: [], deck: road, control: "as-it-is", ...o,
  });

  it("each card's road: the cairn road's Drive Home and Cairn, the mason's Fold, walls and Topple, the smith's Temper, Hone and edges; none for the rest", () => {
    expect(["drive", "cairn", "fold", "wall", "topple", "temper", "hone", "pick", "mattock", "chisel", "sledge"].map(M.roadOfKind)).toEqual(["cairn", "cairn", "mason", "mason", "mason", "edge", "edge", "edge", "edge", "edge", "edge"]);
    expect(["lightroom", "lode", "brace", "swing", "lamp", "delve_rubble", "other"].map(M.roadOfKind)).toEqual([null, null, null, null, null, null, null]);
  });

  it("damage shares: by card and by road, the largest first; health no card's fire took is other's", () => {
    const d = M.damageShares([run("mason", true, [rf({ dealt: { wall: 50, fold: 20, drive: 10 } }), rf({ dealt: { wall: 10, other: 10 } })])]);
    expect(d).toEqual({ health: 100, cards: { wall: 0.6, fold: 0.2, drive: 0.1, other: 0.1 }, roads: { mason: 0.8, cairn: 0.1, other: 0.1 } });
    expect(Object.keys(d.cards)).toEqual(["wall", "fold", "drive", "other"]);
  });

  it("mason-blow: (a) the mason's runs won; (b) its Works at three walls or more that lay nothing; (c) its lead over the larger rival on the same seeds", () => {
    const height = (laid: number) => work({ walls: 3, laid, row: laid === 0 ? [] : ["pick"] });
    const runs = [
      run("mason", true, [rf({ works: [work({ walls: 2, laid: 0, row: [] }), height(0), height(1), height(0)], dealt: { wall: 30, fold: 10 } })]),
      run("mason", false, [rf({ works: [work({ walls: 4, laid: 0, row: [] })] })]),
      run("cairn", true), run("cairn", false),
      run("edge", false), run("edge", false),
    ];
    const m = M.masonBlow(runs);
    expect([m.a, m.b, m.c, m.worksAtHeight]).toEqual([0.5, 0.75, 0, 4]);
    expect(m.roads.mason).toMatchObject({ runs: 2, won: 0.5, actsClearedMean: 0, ownShare: 1 });
    expect(m.roads.cairn).toMatchObject({ runs: 2, won: 0.5, ownShare: null });
    expect(M.masonBlow(runs.filter((r) => r.road !== "edge")).c).toBeNull();
  });

  it("temper-step: (a) the smith's runs won; (b) each boss felled on its fight's first Work over all the smith's runs; (c) noise an act by road", () => {
    const boss = (act: number, works: number, won = true) => rf({ fight: `boss${act}`, name: `Boss ${act}`, act, boss: true, won, works: Array.from({ length: works }, () => work()) });
    const smith = [
      run("edge", true, [rf({ noise: 3 }), boss(1, 1), rf({ act: 2, noise: 5 }), boss(2, 2), boss(3, 1)]),
      run("edge", false, [rf({ noise: 1 }), boss(1, 3, false)]),
      run("edge", false, [rf({ noise: 2 })]),
    ];
    const m = M.temperStep([...smith, run("cairn", true, [rf({ noise: 10 })])]);
    expect(m.a).toBe(0.3333);
    expect(m.b).toEqual({ "1": { boss: "Boss 1", firstWork: 0.3333, reached: 2 }, "2": { boss: "Boss 2", firstWork: 0, reached: 1 }, "3": { boss: "Boss 3", firstWork: 0.3333, reached: 1 } });
    // Noise an act: the smith's first act heard 3 + 2, 1 + 2 and 2; its second 5 + 2; its third 2.
    expect(m.c.edge).toEqual({ byAct: { "1": 3.3333, "2": 7, "3": 2 }, mean: 3.8 });
    expect(m.c.cairn).toEqual({ byAct: { "1": 10 }, mean: 10 });
    expect(m.c.mason).toEqual({ byAct: {}, mean: null });
    // Every road's row prints its own bosses felled on a first Work (LN84).
    expect(m.roads.edge.bossFirstWork).toEqual({ "1": 0.3333, "2": 0, "3": 0.3333 });
    expect(m.roads.cairn.bossFirstWork).toEqual({});
  });

  // The T4 r4 verifier's break M2: a boss fight that ends on its first Work with Wren fallen is no fall of the boss.
  it("temper-step: a boss fight lost on its first Work is not a boss felled on its first Work", () => {
    const lost = rf({ fight: "boss1", name: "Boss 1", act: 1, boss: true, won: false, works: [work()] });
    const m = M.temperStep([run("edge", false, [lost])]);
    expect(m.b).toEqual({ "1": { boss: "Boss 1", firstWork: 0, reached: 1 } });
    expect(m.roads.edge.bossFirstWork).toEqual({ "1": 0 });
  });

  it("light-room, by road and paired by seed: (a) won with it less without; (b) held blocks in the Works it stood through; (c) its share of the health", () => {
    const W = "with-light-the-room";
    const WO = "without-light-the-room";
    const standing = (held: boolean) => work({ beside: { lightroom: 1 }, held });
    const runs = [
      run("cairn", true, [rf({ works: [work({ held: true }), standing(true), work({ stood: { lightroom: 1 }, held: false })], dealt: { drive: 75, lightroom: 25 } })], { seed: 1, control: W }),
      run("cairn", true, [rf()], { seed: 2, control: W }),
      run("cairn", false, [rf()], { seed: 1, control: WO }),
      run("cairn", true, [rf()], { seed: 2, control: WO }),
      ...(["mason", "edge"] as const).flatMap((road) => [run(road, false, [rf()], { control: W }), run(road, true, [rf()], { control: WO })]),
    ];
    const m = M.lightRoom(runs, "lightroom", W, WO);
    expect(m.roads.cairn).toEqual({ runs: [2, 2], a: 0.5, won: { with: 1, without: 0.5, gained: 1, lost: 0 }, b: 0.5, worksAfter: 2, c: 0.25 });
    expect(m.roads.mason).toMatchObject({ a: -1, b: null, worksAfter: 0, c: null });
    expect(m.aSum).toBe(-1.5);
  });
});

describe("the whole-run forks' populations", () => {
  it("every road, arm and control plays the same seeds: the pool's own, for the population's plans", () => {
    for (const id of WHOLE_RUN_FORKS) {
      const pop = POPULATIONS[id]!;
      const units = pop.units(pack, [7, 8]);
      expect(units.every((u) => u.kind === "run"), id).toBe(true);
      expect(units, id).toHaveLength(2 * ROADS.length * pop.controls.length);
      for (const s of [7, 8]) expect(units.filter((u) => u.seed === s).map((u) => `${u.deck}/${u.control}`).sort(), id).toEqual(ROADS.flatMap((r) => pop.controls.map((c) => `${r}/${c.name}`)).sort());
      for (const u of units) expect(pop.plans?.[u.deck]?.road, id).toBe(u.deck);
      expect([pop.player, pop.hard], id).toEqual(["strong", true]);
    }
  });

  it("each road from its seed with two of its kind after fights 3 and 6 won; the smith works two edges at most, and every edge in temper-step", () => {
    const after = (id: string, road: Road) => POPULATIONS[id]!.plans![road]!;
    for (const id of WHOLE_RUN_FORKS) {
      expect(after(id, "cairn").grants, id).toEqual([{ kind: "cairn", after: 3 }, { kind: "cairn", after: 6 }]);
      const topple = id === "mason-blow" ? [{ kind: "topple", after: 6 }] : [];
      expect(after(id, "mason").grants, id).toEqual([{ kind: "wall", after: 3 }, { kind: "wall", after: 6 }, ...topple]);
      expect(after(id, "edge").grants, id).toEqual([]);
      expect(after(id, "edge").workedCap, id).toBe(id === "temper-step" ? null : 2);
    }
  });

  // The card each road switch is read by (course/work.ts). An arm that sets one plays as as-decided unless a deck of its
  // population holds that card: mason-blow's topple-fold did, while the mason was granted walls alone (T4 round 4).
  const READ_BY: Readonly<Record<string, string>> = { foldFresh: "fold", foldShape: "fold", toppleFold: "topple", temperSet: "temper", temperPer: "temper", temperRings: "temper", temperBar: "temper" };
  it("every whole-run arm's switch is read by a card some deck of its population holds, so no arm plays as as-decided by construction", () => {
    for (const id of WHOLE_RUN_FORKS) {
      const pop = POPULATIONS[id]!;
      const held = new Set<string>([
        ...STARTER,
        ...SEEDS.flatMap((s) => [...s.cards, ...pop.plans![s.road]!.grants.map((g) => g.kind)]),
        ...pop.controls.flatMap((c) => (c.grants ?? []).map((g) => g.kind)),
      ]);
      for (const arm of forks.find((f) => f.id === id)!.arms)
        for (const path of Object.keys(arm.sets)) {
          const key = /^tuning\.mech\.course\.(\w+)$/.exec(path)?.[1];
          const kind = key === undefined ? /^cards\.delve_(\w+)\./.exec(path)?.[1] : READ_BY[key];
          expect(kind !== undefined && held.has(kind), `${id} ${arm.name}: ${path}`).toBe(true);
        }
    }
  });

  it("light-room's card is given after the third fight won, to the control that holds it alone", () => {
    expect(POPULATIONS["light-room"]!.controls.map((c) => [c.name, c.grants ?? []])).toEqual([["without-light-the-room", []], ["with-light-the-room", [{ kind: "lightroom", after: 3 }]]]);
  });

  it("the strong player plays them: the searching player at a beam of 60, its ore at three times the leaf's price", () => {
    expect(STRONG).toEqual({ bot: "t2", t2: { beam: 60 } });
    expect(STRONG_ORE).toBe(3);
  });

  // An arm runs once on one seed through the chunk command (forks.json's lookup, the arm's sets, the population, the
  // measure), by the greedy player: a whole greedy run takes about a quarter of a second, the strong player's about half.
  const once = async (id: (typeof WHOLE_RUN_FORKS)[number], arm: string): Promise<void> => {
    const r = await runChunk(id, arm, "dev", 0, 1, 1, "regular", { bot: "greedy" });
    expect([r.fork, r.arm, r.n, r.difficulty], `${id} ${arm}`).toEqual([id, arm, ROADS.length * POPULATIONS[id]!.controls.length, "hard"]);
    const m = r.measures as Record<string, unknown>;
    if (id === "light-room") expect(Object.keys((m as { roads: object }).roads).sort(), `${id} ${arm}`).toEqual([...ROADS].sort());
    else expect(m, `${id} ${arm}`).toHaveProperty("a");
  };

  it("each whole-run fork's as-decided arm runs once on one seed through players/forks.ts, and its measure reads the runs", { timeout: 60_000 }, async () => {
    for (const id of WHOLE_RUN_FORKS) await once(id, "as-decided");
  });

  // The sweep over every arm (45 greedy runs, about 8 s): pnpm game:soak runs it, pnpm game its sample above.
  it("every arm of each whole-run fork runs once on one seed through players/forks.ts", { tags: ["sweep"], timeout: 300_000 }, async () => {
    for (const id of WHOLE_RUN_FORKS) for (const arm of forks.find((f) => f.id === id)!.arms) await once(id, arm.name);
  });
});
