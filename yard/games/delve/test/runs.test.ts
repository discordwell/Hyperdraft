// The whole-run driver of the forks read on whole runs (players/runs.ts): a run from a road's seed ends, a grant joins
// the deck after its fight, the forge follows the plan's order and its cap on worked edges, and the record counts what
// the measures read: a boss felled on its first Work, a card held in hand with no free block, what stood as each Work
// began, the health each card's fire took off foes, and the noise heard. The engine's greedy player keeps the played
// runs fast; the record is the same code the strong player's is.

import { describe, expect, it } from "vitest";
import type { CaseId, Game, GameState, LegalAction, LogEntry, Mechanic } from "../../../packages/core/src/index.ts";
import { actionKey, caseDef, cloneState, createLog, encSim, legalAction, legalActions, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { publicModel, seedsOf } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { SEEDS } from "../content/seeds.ts";
import { STARTER, kindId } from "../mechanics/course/kinds.ts";
import { noiseTuning } from "../mechanics/noise/tuning.ts";
import { COURSE_TUNING } from "../mechanics/course/tuning.ts";
import type { Built, CourseState } from "../mechanics/types.ts";
import { intoFirstFight } from "./helpers/first-fight.ts";
import { ROADS } from "../mechanics/types.ts";
import { seedDeck } from "../players/decks.ts";
import { fightId } from "../content/fights.ts";
import { ROAD_PLANS, fightsOf } from "../players/forks.ts";
import * as M from "../players/measures.ts";
import { courseData, fightStart, widthOn } from "../players/record.ts";
import { courseOf, rowView, workRules } from "../mechanics/course/data.ts";
import { grown, payloadOf, rowOf } from "../mechanics/course/row.ts";
import type { RunPlan, RunRecord } from "../players/runs.ts";
import { OTHER, dealtIn, fightOf, fightsFirst, firedKind, forgeChoice, kindOf, noiseIn, playRun, runSeat, workOf } from "../players/runs.ts";

const GREEDY = { bot: "greedy" } as const;
const seat = () => runSeat(pack, GREEDY);
const [DEV0, DEV1] = seedsOf("dev", 2) as [number, number];
const count = (xs: readonly string[], x: string): number => xs.filter((y) => y === x).length;
/** A new run of the cairn road's first deck: the starter and Drive Home, its first-morning seed (the starter holds no Drive Home since LN109). */
const cairnRun = () => newRun(pack, { seed: seed(1), difficulty: "regular", deck: seedDeck("cairn", 1).map((c) => ({ card: kindId(c.key), upgraded: false, tier: c.tier })) }).run;

// ---- a played run -------------------------------------------------------------------------------------------------

describe("a whole run, played", () => {
  // One run of each road on dev seed 1, about a quarter of a second each with the greedy player, played by the first test
  // that reads them. (On seed 0 the edge road's run ends before its forge raises an edge.)
  let played: Map<(typeof ROADS)[number], RunRecord> | null = null;
  const runsOf = (): Map<(typeof ROADS)[number], RunRecord> => (played ??= new Map(ROADS.map((road) => [road, playRun(seat(), ROAD_PLANS[road], DEV1)] as const)));

  it("ends: won with every boss felled, or lost or stalled at its last fight; every fight before the last won", () => {
    for (const [road, r] of runsOf()) {
      expect(["won", "lost", "stalled"], road).toContain(r.result);
      expect(r.fights.length, road).toBeGreaterThan(0);
      expect(r.fights.slice(0, -1).every((f) => f.won), road).toBe(true);
      const last = r.fights.at(-1)!;
      if (r.result === "won") expect([last.boss, last.won, last.act, r.actsCleared], road).toEqual([true, true, 3, 3]);
      else expect(last.won, road).toBe(false);
      expect(r.actsCleared, road).toBe(r.fights.filter((f) => f.boss && f.won).length);
      expect(r.taken, road).toEqual([]);
    }
  });

  it("starts from the starter and its road's seed at the starter's tier, with Hard's Rubble", () => {
    for (const [road, r] of runsOf()) {
      const deck = r.fights[0]!.deck;
      const seedCards = SEEDS.find((s) => s.road === road)!.cards;
      for (const k of new Set([...STARTER, ...seedCards])) expect(count(deck, `${k}@1`), `${road} ${k}`).toBe(count(STARTER, k) + count(seedCards, k));
      expect(deck.filter((c) => c.startsWith(pack.content.hardJunk))).toHaveLength(1);
      expect(deck).toHaveLength(STARTER.length + seedCards.length + 1);
    }
  });

  it("the plan's two of a kind join the deck after the third and the sixth fight won, and nothing else is taken", () => {
    for (const road of ["cairn", "mason"] as const) {
      const r = runsOf().get(road)!;
      const kind = ROAD_PLANS[road].grants[0]!.kind;
      expect(r.granted, road).toEqual([`${kind}@1 after 3`, `${kind}@1 after 6`].slice(0, Math.min(2, Math.floor(r.fights.filter((f) => f.won).length / 3))));
      const copies = r.fights.map((f) => f.deck.filter((c) => c.startsWith(`${kind}@`)).length);
      const first = copies[0]!;
      copies.forEach((n, i) => expect(n, `${road} fight ${i + 1}`).toBe(first + (i >= 6 ? 2 : i >= 3 ? 1 : 0)));
    }
  });

  it("the smith's forge works two edges at most (mason-blow's smith); the cairn road's and the mason's forge raises a wall first", () => {
    const smith = runsOf().get("edge")!;
    const edges = ["pick", "mattock", "chisel", "sledge"];
    // What the forge itself raised past the starter's tier: a stop on the way may raise a third, as it does in this run's
    // second act, and the forge then raises that one again.
    const worked = new Set(smith.raised.filter((c) => c.endsWith("@2")).map((c) => c.split("@")[0]!).filter((c) => edges.includes(c)));
    expect(worked.size).toBeGreaterThan(0);
    expect(worked.size).toBeLessThanOrEqual(2);
    expect(runsOf().get("cairn")!.raised[0]).toBe("wall@2");
    expect(runsOf().get("mason")!.raised[0]).toBe("fold@2");
  });

  it("records a Work for each turn's end, what stood as it began, and the health the fires took off foes", () => {
    for (const [road, r] of runsOf()) {
      const works = r.fights.flatMap((f) => [...f.works]);
      expect(works.length, road).toBeGreaterThan(0);
      for (const w of works) {
        expect(w.laid, road).toBe(w.row.length);
        expect(w.widths, road).toBeLessThanOrEqual(w.free);
        expect(w.held, road).toBe(w.widths >= w.free && w.layable > w.laid);
        expect(w.walls, road).toBeLessThanOrEqual((w.stood["wall"] ?? 0) + (w.stood["fold"] ?? 0));
      }
      // The first Work of a fight finds nothing standing: built things stand for their fight alone. The Ever-Lit Stone's
      // light, once a run holds it, is beside the course from every fight's start.
      const lit = r.fights.findIndex((f) => f.works[0]!.beside["lamp"] !== undefined);
      r.fights.forEach((f, i) => expect([f.works[0]!.stood, f.works[0]!.beside], `${road} ${f.fight}`).toEqual([{}, lit >= 0 && i >= lit ? { lamp: 1 } : {}]));
      const shares = M.damageShares([r]);
      expect(shares.health, road).toBeGreaterThan(0);
      expect(shares.roads[road], road).toBeGreaterThan(0);
    }
  });
});

// ---- the record's counts, on planted fights -------------------------------------------------------------------------

const fellFights = fightsOf(pack, "fell");
const boss = fellFights.find((c) => c.tier === "boss")!;

/** A fight of the pack's at its start, with the starter at stone, as the forks' runner makes one. */
const startOf = (caseId: CaseId): GameState =>
  fightStart(pack, { caseId, deck: STARTER.map((k) => ({ card: kindId(k), tier: 1 })), hp: 70, maxHp: 70, mech: null, seed: DEV0, difficulty: "hard" });

describe("a plan's run on the run's map (A1)", () => {
  /** A run's board on act 1, standing on its stop of row `row`, the map's ways on read from there. */
  const boardOn = (n: number, row: number): GameState => {
    const s = cloneState(intoFirstFight(pack, newRun(pack, { seed: seed(n), difficulty: "hard" })));
    s.screen = { screen: "board" };
    s.run.day = row + 2;
    const at = s.run.map!.stops.find((x) => x.row === row)!;
    s.run.map!.at = at.id;
    // A4 r3 (2026-12-19; LN469): an event stop stood on waits on its event; this one's is behind the run.
    if (at.kind === "bench") s.run.mech = { ...(s.run.mech ?? {}), course: { ore: {}, met: [{ act: 1, stop: at.id, event: "bench", on: true }] } };
    return s;
  };
  const kinds = (s: GameState, legal: readonly LegalAction[]): string[] => legal.flatMap((a) => (a.action.t === "travel" ? [s.run.map!.stops.find((x) => x.id === (a.action as { readonly stop: string }).stop)!.kind] : []));

  it("goes on to a fight wherever one is a way on, and to the bunk's row and the boss when nothing else is", () => {
    let mixed = 0;
    for (let n = 0; n < 40; n++) {
      const s = boardOn(n, 0);
      const ways = legalActions(pack, s);
      const kept = fightsFirst(pack, s, ways);
      const fights = kinds(s, ways).filter((k) => k === "hollow" || k === "vein");
      if (fights.length > 0 && fights.length < kinds(s, ways).length) mixed++;
      expect(kinds(s, kept)).toEqual(fights.length > 0 ? fights : kinds(s, ways));
      const bunks = boardOn(n, 4);
      expect(new Set(kinds(bunks, fightsFirst(pack, bunks, legalActions(pack, bunks))))).toEqual(new Set(["bunk"]));
    }
    expect(mixed).toBeGreaterThan(0);
  });
});

describe("a boss felled on its first Work", () => {
  it("is counted on the record and by temper-step's (b): a planted Great Tor at 1 health falls to the first Work", () => {
    const s = cloneState(startOf(boss.id));
    if (s.screen.screen !== "encounter") throw new Error("not a fight");
    for (const e of s.screen.enc.enemies) e.hp = 1;
    const { fight } = fightOf(seat(), s);
    expect([fight.boss, fight.won, fight.works.length, fight.name]).toEqual([true, true, 1, caseDef(pack.content, boss.id).name]);
    const run: RunRecord = { road: "edge", seed: 1, result: "lost", actsCleared: 1, fights: [fight], granted: [], raised: [], taken: [] };
    expect(M.temperStep([run]).b["1"]).toEqual({ boss: fight.name, firstWork: 1, reached: 1 });
  });

  it("is not counted when the boss stands after the first Work", () => {
    const { fight } = fightOf(seat(), startOf(boss.id));
    expect(fight.boss).toBe(true);
    expect(fight.works.length).toBeGreaterThan(1);
    const run: RunRecord = { road: "edge", seed: 1, result: "lost", actsCleared: 0, fights: [fight], granted: [], raised: [], taken: [] };
    expect(M.temperStep([run]).b["1"]?.firstWork).toBe(0);
  });
});

describe("a Work's record", () => {
  const start = startOf(fellFights[0]!.id);
  const es = () => encSim({ game: pack, state: start, log: createLog(false) });
  const hand = () => {
    const e = es();
    const t = workRules(pack, "fell").t;
    return e.enc.piles.hand
      .map((h) => ({ uid: h.uid as number, card: e.run.deck[h.uid]!.card, width: widthOn(pack, t, e.run.deck[h.uid]!.card) }))
      .filter((h) => courseData(pack, h.card) !== undefined);
  };

  it("a card held in hand with no free block: every block filled and a card the course could lay left over", () => {
    const ones = hand().filter((h) => h.width === 1);
    expect(ones.length).toBeGreaterThanOrEqual(4);
    expect(hand().length).toBeGreaterThan(4);
    const full = ones.slice(0, 4).map((h, i) => `${h.uid}@${i}`).join(",");
    expect(workOf(pack, start, full)).toMatchObject({ laid: 4, free: 4, widths: 4, held: true });
    const one = `${ones[0]!.uid}@0`;
    expect(workOf(pack, start, one)).toMatchObject({ laid: 1, free: 4, widths: 1, held: false });
    expect(workOf(pack, start, "")).toMatchObject({ laid: 0, row: [], held: false });
  });

  it("what stood: on the course by kind (flat walls not), beside it by kind, and the walls standing", () => {
    const s = cloneState(start);
    if (s.screen.screen !== "encounter") throw new Error("not a fight");
    const c = s.screen.enc.mech!["course"] as unknown as CourseState;
    const b = (uid: number, key: Parameters<typeof kindId>[0], at: number, o: Partial<Built> = {}): Built => ({ uid, card: kindId(key), tier: 1, at, width: at < 0 ? 0 : 1, health: 0, flat: false, n: 0, ...o });
    c.built = [b(901, "lamp", -1), b(902, "cairn", 0), b(903, "fold", 1, { health: 4 }), b(904, "wall", 2, { health: 3 }), b(905, "wall", 3, { flat: true })];
    const w = workOf(pack, s, "");
    expect(w.stood).toEqual({ cairn: 1, fold: 1, wall: 1 });
    expect(w.beside).toEqual({ lamp: 1 });
    expect(w.walls).toBe(2);
  });

  // A4 r2 (2026-12-18; LN456): Temper counts the edges as the shipped bar reads them, and no card marks one: under
  // "every" a stone Pick and a raised one count alike, and Keld's Heirloom is an edge as they are.
  it("counted edges: the edges in the row as the shipped bar reads them, by kind and metal and never by a card's mark", () => {
    const s = cloneState(start);
    const picks = Object.values(s.run.deck).filter((c) => c.card === kindId("pick")).map((c) => c.uid as number);
    expect(picks).toHaveLength(count(STARTER, "pick"));
    (s.run.deck[picks[0]! as never] as { tier: number }).tier = 2;
    const both = COURSE_TUNING.temperBar === "every" ? 2 : 1;
    expect(workOf(pack, s, `${picks[0]}@0,${picks[1]}@1`).counted).toBe(both);
    (s.run.deck[picks[1]! as never] as { card: string }).card = kindId("heirloom");
    expect(workOf(pack, s, `${picks[0]}@0,${picks[1]}@1`).counted).toBe(both);
  });
});

describe("the health each card's fire took off foes, and the noise heard", () => {
  const mech = (ev: string, n: number, told?: string, about?: { card: number }): LogEntry => ({ e: "mech", by: "course", ev, n, ...(told === undefined ? {} : { told }), ...(about === undefined ? {} : { about: about as never }) });
  const lost = (uid: number, n: number): LogEntry => ({ e: "hp", unit: { unit: "enemy", uid: uid as never }, delta: -n, after: 0, cause: "damage" });
  const run = cairnRun();
  const drive = Object.values(run.deck).find((c) => c.card === kindId("drive"))!.uid as number;
  const fired = (x: Parameters<Parameters<typeof dealtIn>[1]>[0]): string => firedKind(pack, run, x);

  it("goes to the card the Work last said fired; health lost outside the Work is no card's", () => {
    const events: LogEntry[] = [
      { block: "endTurn", label: "", children: [mech("fired", 1, "Block 1: Pick activates."), lost(1, 4), mech("fired", 1, "Block 2: Drystone Wall activates."), { block: "trigger", label: "", children: [lost(2, 6)] }, mech("fired", 2, undefined, { card: drive }), lost(1, 9)] },
      { block: "enemyTurn", label: "", children: [lost(2, 3)] },
    ];
    const into: Record<string, number> = {};
    dealtIn(events, fired, into);
    expect(into).toEqual({ pick: 4, wall: 6, drive: 9, [OTHER]: 3 });
  });

  it("the card a fire is about: its uid where the line names one, else the card name its words say, the longest name first", () => {
    const line = (told?: string, about?: { card: number }) => mech("fired", 1, told, about) as Parameters<typeof firedKind>[2];
    expect(firedKind(pack, run, line("Block 2: Drystone Wall activates, a level higher, at bluesilver."))).toBe("wall");
    expect(firedKind(pack, run, line("Beside the blocks: Light the Room activates."))).toBe("lightroom");
    expect(firedKind(pack, run, line("Block 1: Pick activates.", { card: drive }))).toBe("drive");
    expect(firedKind(pack, run, line("Something activates."))).toBe(OTHER);
  });

  it("noise: each ore dug and each ring, as the noise module counts them", () => {
    const t = noiseTuning(pack);
    const events = [mech("dug", 2), mech("rang", 1), mech("quiet", 3), { e: "mech", by: "noise", ev: "marked", n: 1 } as LogEntry].map((x) => x as never);
    expect(noiseIn(events, t)).toBe((2 * t.ore + t.ring) / t.unit);
  });
});

describe("the forge's choice", () => {
  const run = cairnRun();
  const uid = (key: Parameters<typeof kindId>[0], nth = 0): number => Object.values(run.deck).filter((c) => c.card === kindId(key)).sort((a, b) => a.uid - b.uid)[nth]!.uid as number;
  const raise = (u: number): LegalAction => {
    const action = { t: "mech", id: "course", payload: `raise:${u}` } as const;
    return { key: actionKey(action), action };
  };
  const plan = (o: Partial<RunPlan> = {}): RunPlan => ({ road: "cairn", grants: [], forge: ["wall", "drive"], raisedCap: null, ...o });
  const pick = (p: RunPlan, offered: readonly LegalAction[], r = run) => forgeChoice(pack, r, p, offered)?.key ?? null;

  it("takes the plan's kinds in its order, then any other in the order offered", () => {
    const offered = [raise(uid("pick")), raise(uid("drive")), raise(uid("wall")), raise(uid("mattock"))];
    expect(pick(plan(), offered)).toBe(raise(uid("wall")).key);
    expect(pick(plan(), offered.filter((a) => a.key !== raise(uid("wall")).key))).toBe(raise(uid("drive")).key);
    expect(pick(plan({ forge: [] }), offered)).toBe(raise(uid("pick")).key);
    expect(pick(plan(), [])).toBeNull();
  });

  it("a kind's lowest tier first", () => {
    const r = structuredClone(run);
    (r.deck[uid("pick", 0) as never] as { tier: number }).tier = 2;
    expect(pick(plan({ forge: ["pick"] }), [raise(uid("pick", 0)), raise(uid("pick", 1))], r)).toBe(raise(uid("pick", 1)).key);
  });

  it("the cap on worked edges: no edge raised past the starter's tier once the deck holds that many; a worked edge is still raised", () => {
    const r = structuredClone(run);
    (r.deck[uid("pick", 0) as never] as { tier: number }).tier = 2;
    const offered = [raise(uid("mattock")), raise(uid("pick", 0)), raise(uid("wall"))];
    expect(pick(plan({ forge: ["mattock", "pick", "wall"], raisedCap: 1 }), offered, r)).toBe(raise(uid("pick", 0)).key);
    expect(pick(plan({ forge: ["mattock", "wall"], raisedCap: 1 }), offered.slice(0, 1), r)).toBeNull();
    expect(pick(plan({ forge: ["mattock", "wall"], raisedCap: 2 }), offered, r)).toBe(raise(uid("mattock")).key);
    expect(pick(plan({ forge: ["mattock", "wall"], raisedCap: 0 }), [raise(uid("mattock")), raise(uid("wall"))], run)).toBe(raise(uid("wall")).key);
  });
});

// ---- LN100: the turn search grows a row by insertion ----------------------------------------------------------------

/** The game with the course's turn search as built before LN100: a row grows only to the right of its last card. */
function rightwardOnly(game: Game): Game {
  const course = game.rules.mechanics.defining;
  const end = course.endTurn!;
  const grow = (es: Parameters<NonNullable<NonNullable<typeof end.search>["grow"]>>[0], payload: string): string[] => {
    const row = rowOf(payload);
    return row === null || row.length === 0 ? [] : grown(rowView(es, courseOf(es)), row).map(payloadOf);
  };
  const defining: Mechanic = { ...course, endTurn: { ...end, search: { ...end.search!, grow } } };
  return { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining } } };
}

/**
 * The starter LN100's example was given on (T5 r2 to T5 r8, before LN109 made the starter plain hits and guards): its
 * Cairn and Read the Grain are the set-up cards the search must lay before the cards they lift. Dealt in this order with
 * Hard's Rubble, as a new run dealt it, so each seed's first hand is the one LN100 names.
 */
const LN100_DECK = ["pick", "pick", "mattock", "chisel", "swing", "grain", "cairn", "drive", "wall", "lamp"] as const;

/**
 * The pack with the draw LN100's hands were dealt under: A3 r1's found cards' draw (B12; course/index.ts `foundDraw`)
 * off. LN100's deck holds four different found cards, so with it each first hand holds a card more and is no longer the
 * hand LN100 names (the Cairn joins it, and the search lays it first: still a set-up card before the cards it lifts).
 */
const LN100_PACK: Game = (() => {
  const t = pack.content.tuning as Game["content"]["tuning"] & { readonly mech: { readonly course: object } };
  return { ...pack, content: { ...pack.content, tuning: { ...t, mech: { ...t.mech, course: { ...t.mech.course, drawPerFound: 0 } } } as Game["content"]["tuning"] } };
})();

/** The strong player's row at a run's first Work on Hard (LN100's deck, Hard's Rubble), as kinds at their blocks from 0. */
function firstWork(game: Game, runSeed: number): string[] {
  const s0 = runSeat(game);
  s0.bot.reset();
  const deck = [...LN100_DECK.map((k) => ({ card: kindId(k), upgraded: false, tier: 1 })), { card: game.content.hardJunk, upgraded: false }];
  // The first choice is left, so the deck is LN100's as given; the run then goes straight into its first fight. A4
  // (2026-12-18): the meadow has three cold opens, so the run names LN100's, Wolves at the Door, as a replay names its own.
  const s: GameState = intoFirstFight(game, newRun(game, { seed: seed(runSeed), difficulty: "hard", deck, coldOpen: fightId(1) }));
  const payload = s0.bot.decide(observe(game, s), publicModel(game, s)).key.replace(/^endTurn:/, "");
  return (rowOf(payload) ?? []).map((l) => `${kindOf(s.run.deck[l.uid as never]!.card)}@${l.at}`);
}

describe("LN100: the strong player's first Work of a run on Hard, the search growing a row by insertion", () => {
  // LN100's example as the maintainer gave it (2026-12-11): on these dev seeds the run's first Work lays the Cairn on
  // block 1. On this lane's leaf, which prices where a Cairn stands (value.ts CAIRN_PLACE, LN89), the search as built
  // lays it there too, so the seeds below hold the growth.
  it("LN100: on dev seeds 1000234, 1000360 and 1000374 the run's first Work lays the Cairn on block 1", () => {
    for (const s of [1000234, 1000360, 1000374]) expect(firstWork(LN100_PACK, s)[0], `seed ${s}`).toBe("cairn@0");
  });

  // T4 r4 fixer (2026-12-11): the first Works of dev seeds where the two searches differ, Read the Grain's: it lifts
  // the cards to its right, so alone it is worth nothing and the search as built pruned it. These are the first dev
  // seeds where it does, found again 2026-12-22, when its lift began to climb: none for the first card to its right, a
  // tier for the second, two for the third. The A3 r1 fixer (2026-12-12):
  // the example is of the search's growth order, so its pack leaves out the noise's price at the leaf. With it, since the
  // leaf prices the noise heard toward the mark that wakes (mechanics/noise `towardWaking`), a Lampstone takes block 1 on these
  // seeds, the wolves shying from it: Read the Grain's lift of the Pick on the face digs one ore more, one noise more.
  const GRAIN_SEEDS = [1000003, 1000014, 1000033, 1000042];
  const GRAIN_PACK: Game = (() => {
    const { defining, risk } = LN100_PACK.rules.mechanics;
    const { value: _priced, ...unpriced } = risk as Mechanic;
    return { ...LN100_PACK, rules: { ...LN100_PACK.rules, mechanics: { defining, risk: unpriced } } };
  })();

  it("LN100: on dev seeds where the hand holds Read the Grain and a row to lift, the first Work lays it on block 1, before the cards it lifts", () => {
    for (const s of GRAIN_SEEDS) expect(firstWork(GRAIN_PACK, s), `seed ${s}`).toEqual(["grain@0", "cairn@1", "swing@2", "drive@3"]);
  });

  it("break: the search as built, growing a row only to the right of its last card, caught by Read the Grain left in hand", () => {
    const asBuilt = rightwardOnly(GRAIN_PACK);
    for (const s of GRAIN_SEEDS) expect(firstWork(asBuilt, s), `seed ${s}`).not.toContain("grain@0");
  });
});
