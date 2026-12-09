// The forks' runner (players/forks.ts, record.ts, measures.ts, decks.ts) and the job that runs it (bible/forks.json's
// `job`). The measures are read on made-up records, so each count is checked against its definition in sim.ts and
// forks.json without playing a fight; the arms are applied to the course's and the noise's tunings as the pack states
// them; and the last block plays one fight of the pack through the recorder.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CaseDef, EncSim, EndTurnPayloads, Game, LogEntry, Mechanic } from "../../../packages/core/src/index.ts";
import { caseId } from "../../../packages/core/src/index.ts";
import { botOptions, makeBot, seedsOf } from "../../../packages/sim/src/index.ts";
import { parseSpec } from "../../../harness/cmd/job.ts";
import { forksJob } from "../../../harness/jobs/T5.job.ts";
import { game as pack } from "../content/index.ts";
import { FOE_KEYS, foeId, sizeSets, sizedFor } from "../content/foes.ts";
import { STARTER, cardDefOf, kindId } from "../mechanics/course/kinds.ts";
import { COURSE_TUNING } from "../mechanics/course/tuning.ts";
import { NOISE_TUNING } from "../mechanics/noise/tuning.ts";
import type { CourseCardData, CourseState } from "../mechanics/types.ts";
import { deckFor, swapped } from "../players/decks.ts";
import type { Unit } from "../players/forks.ts";
import { FORKS_FILE, POPULATIONS, applySets, armGame, fightsOf, playUnit, readForks, withoutWallAndLight } from "../players/forks.ts";
import * as M from "../players/measures.ts";
import type { ActRecord, FightRecord, OrderCard, TurnRecord } from "../players/record.ts";
import { arrivalsIn, courseData, courseFacts, ordersOf } from "../players/record.ts";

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
  hpStart: 70, hpEnd: 60, seamStart: 4, arrivals: 0, turns: [turn()], ...o,
});

const act = (deck: string, cleared: boolean, toArrivals: number, control = "as-it-is"): ActRecord => ({
  place: "fell", deck, control, seed: 1, cleared, fights: [fight({ deck, control, turns: [turn({ toArrivals })] })],
});

describe("the counts of a turn, as sim.ts defines them", () => {
  it("a budget turn: nothing standing, nothing built, no rime, no dig on the face; any one of them breaks it", () => {
    expect(M.budgetTurn(turn())).toBe(true);
    for (const k of ["standing", "builds", "rime", "faceDig"] as const) expect(M.budgetTurn(turn({ [k]: true }))).toBe(false);
  });

  it("a flat wall is not counted as standing; a standing wall and a thing beside the course are", () => {
    const course = (built: CourseState["built"], rime = { n: 0, until: 0 }): CourseState => ({
      place: "fell", len: 4, built, rime, seam: { metal: 2, ore: 4, start: 4 }, dug: 0, loose: 0, litAlways: false, shied: [],
    });
    const data = (card: string): CourseCardData | undefined => courseData(withKinds, card);
    const wall = { uid: 9, card: kindId("wall"), tier: 1, at: 3, width: 1, health: 0, flat: true, n: 0 };
    expect(courseFacts(course([wall]), 2, data)).toEqual({ standing: false, wallStands: false, rime: false });
    expect(courseFacts(course([{ ...wall, flat: false, health: 10 }]), 2, data)).toEqual({ standing: true, wallStands: true, rime: false });
    const lamp = { uid: 3, card: kindId("lamp"), tier: 1, at: -1, width: 0, health: 0, flat: false, n: 0 };
    expect(courseFacts(course([lamp]), 2, data)).toEqual({ standing: true, wallStands: false, rime: false });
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
});

describe("bible/forks.json and its job", () => {
  it("every fork has a population here, and every population a fork", () => {
    expect(Object.keys(POPULATIONS).sort()).toEqual(forks.map((f) => f.id).sort());
  });

  it("the job parses as T5 reads it, and runs each arm of each fork once, through players/forks.ts", () => {
    const job = parseSpec(forksJob(raw, "forks.json").job, "forks.json");
    const arms = forks.flatMap((f) => f.arms.map((a) => `${f.id}/${a.name}`));
    expect(job.arms).toBe(arms.length);
    const ran = job.chunks.map((c) => {
      const cmd = c.cmd ?? job.cmd ?? [];
      expect(cmd.slice(0, 2)).toEqual(["node", "games/delve/players/forks.ts"]);
      expect(cmd).toEqual(expect.arrayContaining(["--pool", "dev", "--from", "{from}", "--to", "{to}", "--workers", "{workers}", "--out", "{out}"]));
      return `${cmd[cmd.indexOf("--fork") + 1]}/${cmd[cmd.indexOf("--arm") + 1]}`;
    });
    expect(ran.sort()).toEqual([...arms].sort());
    for (const c of job.chunks) expect((c.to ?? 0) - (c.from ?? 0)).toBeGreaterThan(0);
  });

  it("a fork that waits says on what, by X4b's words", () => {
    const dig = POPULATIONS["dig-price"];
    expect(dig !== undefined && "waits" in dig ? dig.waits.every((w) => w.startsWith("waits on X4b")) : false).toBe(true);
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
    for (const pop of Object.values(POPULATIONS)) if (!("waits" in pop)) for (const c of pop.controls) expect(() => applySets(withKinds, c.sets ?? {}, c.name)).not.toThrow();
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
    if (pop === undefined || "waits" in pop) throw new Error("fell-turn has no population");
    const first = fightsOf(pack, "fell")[0];
    expect(first).toBeDefined();
    const unit: Unit = { kind: "fight", place: "fell", caseId: first!.id, deck: "starter", control: "as-it-is", seed: seedsOf("dev", 1)[0]!, pair: "starter" };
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
