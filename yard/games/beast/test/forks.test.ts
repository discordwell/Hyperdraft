// The forks' runner (players/forks.ts, record.ts, measures.ts, decks.ts, sizes.ts, slow.ts) and the job that runs it
// (bible/forks.json's `job`). The measures are read on made-up records, so each count is checked against its definition
// in sim.py and forks.json without playing a fight; the decks and the act sizes against the simulation's; the arms are
// applied to the cage's and the dare's tunings as the pack states them; the last block plays fights of the pack through
// the recorder with the forks' own players. Everything above that block reads no pack: the runner loads it only to play.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { EnemyDef, Game, GameEvent, GameState, LogEntry, StatusStacks } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, enemyId, legalAction, step } from "../../../packages/core/src/index.ts";
import { encounterState, mix, mixString } from "../../../packages/sim/src/index.ts";
import { COUNTED } from "../content/keys.ts";
import { cage } from "../mechanics/cage/index.ts";
import { STARTER as STARTER_KINDS, kindId } from "../mechanics/cage/cards.ts";
import type { CageState } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";
import { parseSpec } from "../../../packages/sim/src/forks-file.ts";
import { forksJob } from "../../../packages/sim/src/forks-file.ts";
import { FIGHT_KEYS, FIGHT_TIERS, fightId, thingId } from "../content/keys.ts";
import { KINDS, STARTER } from "../mechanics/cage/cards.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { CAGE_TUNING } from "../mechanics/cage/tuning.ts";
import { DARE_TUNING } from "../mechanics/dare/tuning.ts";
import type { ThingData } from "../mechanics/types.ts";

import type { DeckName } from "../players/decks.ts";
import { DECKS_17, DECK_NAMES, DECK_ROUTES, DRAW3, GROW, IN_MAKERS_PLACES, IN_READERS_PLACES, PLAIN7, PLAIN_DECKS, PLAIN_KINDS, ROUTE_AT_24, ROUTE_CARDS, SUPPORT, deckFor, pairOf } from "../players/decks.ts";
import type { Unit } from "../players/forks.ts";
import { ACT_ORDER, FIGHTS, FORKS_FILE, NAMES, PLAIN_FIGHTS, POPULATIONS, Seats, applySets, armGame, fightSeed, loadPack, playAct, playUnit, readForks, sortRecords } from "../players/forks.ts";
import * as M from "../players/measures.ts";
import type { ActRecord, FightRecord, TurnRecord } from "../players/record.ts";
import { TURN_CAP, cageSaid, cagedIn, eventsIn, healthLostIn } from "../players/record.ts";
import { ACT_SIZES, roundBps, sized, sizedThing } from "../players/sizes.ts";

const raw = JSON.parse(readFileSync(FORKS_FILE, "utf8")) as { forks: unknown[]; job: Record<string, unknown> };
const forks = readForks(raw);

// ---- made-up records --------------------------------------------------------------------------------------------------

const turn = (o: Partial<TurnRecord> = {}): TurnRecord => ({ turn: 1, hp: 70, drawn: 5, played: 5, kept: 0, door: "press", caged: 0, shut: 0, paid: 0, burst: false, ...o });

const fight = (o: Partial<FightRecord> = {}): FightRecord => ({
  fight: "beast_moths", tier: "normal", size: 1, deck: "starter", player: "reference", seed: 1, won: true, capped: false,
  hpStart: 70, hpEnd: 60, turns: [turn()], ...o,
});

const act = (o: Partial<ActRecord> = {}): ActRecord => ({ size: 1, deck: "starter", player: "reference", seed: 1, cleared: true, hpEnd: 40, fights: [fight()], ...o });

/** An act lost in this fight. */
const lostAt = (where: string, o: Partial<ActRecord> = {}): ActRecord => act({ cleared: false, hpEnd: 0, fights: [fight(), fight({ fight: where, won: false, hpEnd: 0 })], ...o });

describe("the counts of an act, a fight and a turn", () => {
  it("acts: how many, how many cleared, health left (0 for one lost), and the fight each lost one fell in", () => {
    const m = M.actsOf([act({ hpEnd: 30 }), lostAt("beast_boss"), lostAt("beast_boss"), lostAt("beast_eyes")]);
    expect(m).toEqual({ acts: 4, cleared: 1, share: 0.25, hpLeft: 7.5, fell: { beast_boss: 2, beast_eyes: 1 } });
    expect(M.actsOf([])).toEqual({ acts: 0, cleared: 0, share: null, hpLeft: null, fell: {} });
  });

  it("what a turn cost: its health less the next turn's, the last less the fight's end; a capped fight's last turn left out", () => {
    const f = fight({ hpStart: 70, hpEnd: 50, turns: [turn({ turn: 1, hp: 70 }), turn({ turn: 2, hp: 64 }), turn({ turn: 3, hp: 55 })] });
    expect(M.turnCosts(f)).toEqual([6, 9, 5]);
    expect(M.turnCosts(fight({ won: false, hpEnd: 0, turns: [turn({ hp: 12 })] }))).toEqual([12]);
    expect(M.turnCosts({ ...f, won: false, capped: true, hpEnd: 0 })).toEqual([6, 9]);
  });

  it("the door, a fight: doors held, the health paid at them, bursts", () => {
    const fs = [fight({ turns: [turn({ door: "hold", paid: 4 }), turn({ burst: true })] }), fight({ turns: [turn({ door: "hold", paid: 6 })] })];
    expect(M.doors(fs)).toEqual({ fights: 2, heldAFight: 1, paidAFight: 5, burstsAFight: 0.5 });
  });

  it("fights run to the cap, an act's fights counted", () => {
    expect(M.capped([fight({ capped: true, won: false, hpEnd: 0 })], [act({ fights: [fight(), fight({ capped: true, won: false })] })])).toEqual({ fights: 3, capped: 2 });
  });

  it("the best deck by acts cleared, the first named on a tie, none when none was played", () => {
    const rows = { a: M.actsOf([act()]), b: M.actsOf([act(), lostAt("x")]), c: M.actsOf([act(), act()]) };
    expect(M.bestOf(rows, ["a", "b"])).toEqual({ deck: "a", cleared: 1 });
    expect(M.bestOf(rows, ["a", "c"])).toEqual({ deck: "c", cleared: 2 });
    expect(M.bestOf(rows, ["z"])).toBeNull();
  });
});

describe("each fork's measure on made-up records, as forks.json words it", () => {
  const n = NAMES;

  it("door-price: the careless player's acts beside the reference player's, the doors, and fights run to the cap", () => {
    const acts = [
      act({ player: "careless", cleared: false, hpEnd: 0, fights: [fight({ player: "careless", turns: [turn({ door: "hold", paid: 6 })] }), fight({ won: false, capped: true })] }),
      act({ player: "careless", hpEnd: 10 }),
      act({ player: "reference", hpEnd: 50 }),
    ];
    const m = M.doorPrice(acts, n);
    expect(m.careless).toMatchObject({ acts: 2, cleared: 1, hpLeft: 5 });
    expect(m.reference).toMatchObject({ acts: 1, cleared: 1, hpLeft: 50 });
    expect(m.doors.careless).toMatchObject({ fights: 3, heldAFight: 0.3333, paidAFight: 2 });
    expect([m.fights, m.capped]).toEqual([4, 1]);
  });

  it("cell-bars: the careless player's acts, and the reference player's health lost in a won fight from full health", () => {
    const fs = [fight({ hpEnd: 60 }), fight({ hpEnd: 50 }), fight({ won: false, hpEnd: 0 }), fight({ player: "careless" })];
    const m = M.cellBars(fs, [act({ player: "careless", cleared: false, hpEnd: 0 })], n);
    expect(m.careless).toMatchObject({ acts: 1, cleared: 0 });
    expect(m.referenceFights).toEqual({ fights: 3, won: 0.6667, hpLostWon: 15, turnsWon: 1 });
  });

  it("hype-rule: the makers alone's acts over the Show's; none over none is null", () => {
    const acts = [act({ deck: "show" }), act({ deck: "show" }), lostAt("x", { deck: "show" }), act({ deck: "show-makers" }), lostAt("x", { deck: "show-makers" })];
    expect(M.hypeRule(acts, n).makersOverShow).toBe(0.5);
    expect(M.hypeRule([lostAt("x", { deck: "show" })], n).makersOverShow).toBeNull();
  });

  it("push: each route's acts over the best plain deck's, the best named", () => {
    const acts = [act({ deck: "plain-mix" }), act({ deck: "plain-cover" }), act({ deck: "plain-cover" }), act({ deck: "show" }), act({ deck: "show" }), act({ deck: "show" }), lostAt("x", { deck: "volume" })];
    const m = M.push(acts, n);
    expect(m.bestPlain).toEqual({ deck: "plain-cover", cleared: 2 });
    expect([m.showOverBest, m.volumeOverBest]).toEqual([1.5, 0]);
  });

  it("left: the slow player's health a turn by the turns taken, early (1 to 3) against late (4 on), and the reference player's acts", () => {
    const hp = [70, 66, 62, 58, 50, 42];
    const long = fight({ player: "slow", hpEnd: 34, turns: hp.map((h, i) => turn({ turn: i + 1, hp: h })) });
    const short = fight({ player: "slow", hpEnd: 64, turns: [turn({ turn: 1, hp: 70 }), turn({ turn: 2, hp: 68 })] });
    const m = M.left([long, short], [act(), lostAt("beast_boss")], n);
    expect(m.slow.early).toEqual({ turns: 5, cost: 3.6 });
    expect(m.slow.late).toEqual({ turns: 3, cost: 8 });
    expect(m.slow.rise).toBe(4.4);
    expect(m.slow.byTurn[0]).toEqual({ turn: 1, turns: 2, cost: 3 });
    expect(m.reference).toMatchObject({ acts: 2, cleared: 1 });
  });

  it("draw-back: the three-draw deck's acts over the better route's", () => {
    const acts = [act({ deck: "draw3" }), act({ deck: "show" }), act({ deck: "volume" }), act({ deck: "volume" })];
    const m = M.drawBack(acts, n);
    expect(m.betterRoute).toEqual({ deck: "volume", cleared: 2 });
    expect(m.draw3OverBetter).toBe(0.5);
  });

  it("gate: the best plain deck's acts over each route's, and each route's share", () => {
    const acts = [act({ deck: "plain-scares" }), lostAt("beast_boss", { deck: "plain-aimed" }), act({ deck: "show" }), act({ deck: "show" }), lostAt("beast_boss", { deck: "volume" })];
    const m = M.gate(acts, n);
    expect(m.bestPlain).toEqual({ deck: "plain-scares", cleared: 1 });
    expect([m.overShow, m.overVolume]).toEqual([0.5, null]);
    expect(m.routes).toEqual({ show: 1, volume: 0 });
  });
});

describe("what a step's events say", () => {
  const caged = (uid: number): LogEntry => ({ e: "defeated", enemy: uid as never, how: "killed", caged: true });
  const hp = (delta: number): LogEntry => ({ e: "hp", unit: { unit: "player" }, delta, after: 50, cause: "damage" });
  const mech = (ev: string, by = "cage"): LogEntry => ({ e: "mech", by: by as never, ev, n: 1 });
  const events: LogEntry[] = [
    { block: "endTurn", label: "", children: [hp(-6), { block: "trigger", label: "", children: [caged(1), caged(2), mech("burst", "dare")] }, mech("shut")] },
    { block: "enemyTurn", label: "", children: [hp(-9), caged(3)] },
  ];
  const end = eventsIn(events, "endTurn") as GameEvent[];

  it("the turn's end is its block alone: the things' turn after it is not", () => {
    expect([cagedIn(end), healthLostIn(end)]).toEqual([2, 6]);
    expect(healthLostIn(eventsIn(events, "enemyTurn") as GameEvent[])).toBe(9);
  });

  it("a word of the cage's is the cage's own: the same word from the dare is not", () => {
    expect(cageSaid(end, "shut")).toBe(true);
    expect(cageSaid(end, "burst")).toBe(false);
  });
});

describe("the decks (sim.py STARTER, PLAIN7, SUPPORT, ROUTES, routeDeck, threeWays, grow; synthesis 8.0, 16.1, 16.6)", () => {
  const keys = (name: string): KindKey[] => deckFor(name, 0).map((c) => c.key);

  it("the starter is the pack's; each plain deck is it and its seven plain finds, in sim.py's order", () => {
    expect(keys("starter")).toEqual(STARTER);
    for (const k of PLAIN_KINDS) expect(keys(`plain-${k}`)).toEqual([...STARTER, ...PLAIN7[k]]);
    expect(PLAIN7.mix).toEqual(["found_you", "steel_bars", "take_cover", "read_rules", "lights_out", "lean_on_it", "jump_scare"]);
    expect(PLAIN7.cover).toEqual(["read_rules", "take_cover", "take_cover", "found_you", "jump_scare", "take_cover", "lean_on_it"]);
  });

  it("a route's deck is the starter, a New Plan, two Take Covers, its two readers and its two makers (8.0)", () => {
    for (const r of DECK_ROUTES) {
      const { readers, makers } = ROUTE_CARDS[r];
      expect(keys(r)).toEqual([...STARTER, ...SUPPORT, ...readers, ...makers]);
      for (const k of readers) expect([k, (KINDS[k] as { readonly route?: string }).route, ["reader", "converter"].includes((KINDS[k] as { readonly role?: string }).role ?? "")]).toEqual([k, r, true]);
      // A3 r1 (the fixer's F2): Trending makes Hype and reads it for its draw, so the pool calls it a reader; in the
      // forks' decks it stands in a maker's slot for the Hype it makes.
      for (const k of makers) if (k !== "jump_scare") expect([k, (KINDS[k] as { readonly route?: string }).route, ["maker", "reader"].includes((KINDS[k] as { readonly role?: string }).role ?? "")]).toEqual([k, r, true]);
    }
    // 8.2: the Volume's makers in its deck are Encore and Jump Scare, a plain find that is one of its big loud cards.
    expect(ROUTE_CARDS.volume.makers).toEqual(["encore", "jump_scare"]);
  });

  it("each half alone fills the other half's slots: Found You! and Lean on It for the makers, Found You! and Steel Bars for the readers", () => {
    for (const r of DECK_ROUTES) {
      const whole = keys(r);
      const differ = (d: KindKey[]) => d.flatMap((k, i) => (k === whole[i] ? [] : [[whole[i], k]]));
      expect(differ(keys(`${r}-readers`))).toEqual(ROUTE_CARDS[r].makers.map((k, i) => [k, IN_MAKERS_PLACES[i]]).filter(([a, b]) => a !== b));
      expect(differ(keys(`${r}-makers`))).toEqual(ROUTE_CARDS[r].readers.map((k, i) => [k, IN_READERS_PLACES[i]]));
    }
  });

  it("the three-draw deck (16.6, fork draw-back): the starter, three New Plan, Found You!, Steel Bars, Take Cover, Jump Scare", () => {
    expect(keys("draw3")).toEqual([...STARTER, "read_rules", "read_rules", "read_rules", "found_you", "steel_bars", "take_cover", "jump_scare"]);
    expect(DRAW3).toHaveLength(7);
  });

  it("at twenty-four: a route adds its four route cards again, Found You!, Steel Bars and Take Cover; every other deck the plain finds", () => {
    for (const r of DECK_ROUTES) expect(keys(`${r}-24`)).toEqual([...keys(r), ...ROUTE_CARDS[r].readers, ...ROUTE_CARDS[r].makers, ...ROUTE_AT_24]);
    expect(keys("plain-mix-24")).toEqual([...keys("plain-mix"), ...GROW]);
    expect(keys("show-readers-24")).toEqual([...keys("show-readers"), ...GROW]);
  });

  it("every deck holds the pack's kinds at seventeen or twenty-four; decks of one size are paired; a deck it does not know is refused", () => {
    for (const d of DECK_NAMES) expect(keys(d).length, d).toBe(d === "starter" ? 10 : d.endsWith("-24") ? 24 : 17);
    expect(DECKS_17).toHaveLength(7 + 3 * DECK_ROUTES.length + 1);
    expect(PLAIN_DECKS).toHaveLength(7);
    expect(pairOf("plain-mix")).toBe(pairOf("show"));
    expect(pairOf("plain-mix-24")).toBe(pairOf("volume-24"));
    expect(pairOf("plain-mix")).not.toBe(pairOf("starter"));
    expect(() => deckFor("hype", 0)).toThrow(/no deck "hype"/);
    expect(() => deckFor("show-24-24", 0)).toThrow(/no deck/);
    expect(deckFor("show", 1).every((c) => c.tier === 1)).toBe(true);
  });
});

describe("the act sizes (synthesis 12.5; sim.py GROW)", () => {
  const thing = (o: Partial<EnemyDef> = {}, data: Partial<ThingData> = {}): EnemyDef =>
    ({
      id: enemyId("beast_x"), name: "X", acts: [1], role: "regular", hp: 19, triggers: [],
      pattern: { actions: [{ id: "a" as never, name: "A", effect: [{ op: "attack", amount: 6, times: 1 }, { op: "mech", id: "cage", ev: "cut", n: 2 }], how: "fist" }], opener: [], then: { kind: "cycle", order: ["a" as never] }, swaps: [] },
      mech: { cage: { push: 7, cls: "euclid", ...data } },
      ...o,
    }) as unknown as EnemyDef;
  const hit = (e: EnemyDef) => (e.pattern.actions[0]!.effect[0] as { amount: number }).amount;
  const dataOf = (e: EnemyDef) => e.mech!["cage"] as ThingData;

  // T5 r7: fork gate closed on boss-as-rooms, so the boss grows as his rooms (12.5 had him at 2.0 and 2.2 times).
  it("12.5's table, gate closed: rooms and the boss 1.5 and 1.7 times, his count twice from Act 2, hits 1.15 and 1.3 times", () => {
    expect(ACT_SIZES).toEqual({
      1: { rooms: 10_000, boss: 10_000, count: 1, hits: 10_000 },
      2: { rooms: 15_000, boss: 15_000, count: 2, hits: 11_500 },
      3: { rooms: 17_000, boss: 17_000, count: 2, hits: 13_000 },
    });
  });

  it("rounds as sim.py does: nerve and push to the nearest whole, a half to the even one; a hit cut to a whole", () => {
    expect([roundBps(19, 15_000), roundBps(29, 15_000), roundBps(7, 15_000), roundBps(8, 17_000)]).toEqual([28, 44, 10, 14]);
    const two = sizedThing(thing(), { act: 2 });
    expect([two.hp, dataOf(two).push, hit(two)]).toEqual([28, 10, 6]);
    const three = sizedThing(thing(), { act: 3 });
    expect([three.hp, dataOf(three).push, hit(three)]).toEqual([32, 12, 7]);
    expect(three.pattern.actions[0]!.effect[1]).toEqual({ op: "mech", id: "cage", ev: "cut", n: 2 });
  });

  it("the boss grows as his rooms and counts twice his own; fork gate's arms grow him as his rooms, or set his count", () => {
    const boss = thing({ role: "boss", hp: 68 }, { push: 23, cls: "keter", counts: 1 });
    expect([sizedThing(boss, { act: 2 }).hp, dataOf(sizedThing(boss, { act: 2 })).push, dataOf(sizedThing(boss, { act: 2 })).counts]).toEqual([102, 34, 2]);
    expect(sizedThing(boss, { act: 3 }).hp).toBe(116);
    expect(sizedThing(boss, { act: 2, boss: { bossAs: "rooms" } }).hp).toBe(102);
    expect(dataOf(sizedThing(boss, { act: 2, boss: { count: 1 } })).counts).toBe(1);
    expect(dataOf(sizedThing(boss, { act: 1 })).counts).toBe(1);
    // A thing that does not count is given no count.
    expect(dataOf(sizedThing(thing(), { act: 2 })).counts).toBeUndefined();
  });

  it("an enemy the cage holds no data for is not sized; Act 1 with no boss sizes is the game itself", () => {
    const plain = { ...thing(), mech: undefined } as unknown as EnemyDef;
    expect(sizedThing(plain, { act: 3 })).toBe(plain);
    const g = { content: { enemies: {} } } as unknown as Game;
    expect(sized(g, { act: 1 })).toBe(g);
    expect(sized(g, { act: 1, boss: { count: 1 } })).not.toBe(g);
  });
});

describe("bible/forks.json and its job", () => {
  it("every fork has a population here, and every population a fork", () => {
    expect(Object.keys(POPULATIONS).sort()).toEqual(forks.map((f) => f.id).sort());
  });

  it("the job parses as T5 reads it, and runs each arm of each fork once, through players/forks.ts, on dev seeds, all of them", () => {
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

  it("an arm's sizes are read beside its sets: fork gate's two, and a size of another shape refused", () => {
    expect(forks.find((f) => f.id === "gate")!.arms.map((a) => [a.name, a.sizes ?? null])).toEqual([["as-decided", null], ["boss-as-rooms", { bossAs: "rooms" }], ["count-one", { count: 1 }]]);
    const one = (sizes: unknown) => ({ ...raw, forks: [{ ...(raw.forks[0] as object), arms: [{ name: "x", sets: {}, sizes }] }] });
    expect(() => readForks(one({ count: 0.5 }))).toThrow(/count is what his count adds/);
    expect(() => readForks(one({ bossAs: "eyes" }))).toThrow(/bossAs is "rooms"/);
    expect(() => readForks(one({ size: 8000 }))).toThrow(/not size/);
  });
});

describe("the populations", () => {
  it("the eight fights, the five ordinary rooms, and an act in order without the Hall Monitor's fight (sim.py ACT)", () => {
    expect(FIGHTS).toEqual(FIGHT_KEYS.map(fightId));
    expect(PLAIN_FIGHTS).toEqual(["moths", "guards", "drain", "chairs", "drains"].map((k) => fightId(k as never)));
    expect(PLAIN_FIGHTS.every((c) => FIGHT_TIERS[c.slice("beast_".length) as never] === "normal")).toBe(true);
    expect(ACT_ORDER).toEqual(["moths", "chairs", "drain", "guards", "drains", "eyes", "boss"]);
  });

  it("every fork's units at one seed, as forks.json words its population", () => {
    const u = (id: string) => POPULATIONS[id]!.units([7]);
    const what = (us: readonly Unit[]) => us.map((x) => `${x.kind} ${x.deck} ${x.player} act ${x.size}`);
    expect(what(u("door-price"))).toEqual(["act starter careless act 1", "act starter reference act 1"]);
    expect(u("cell-bars").filter((x) => x.kind === "fight").map((x) => x.caseId)).toEqual([...FIGHTS]);
    expect(u("cell-bars")).toHaveLength(2 + 8);
    expect(what(u("hype-rule"))).toEqual(["act show reference act 2", "act show-makers reference act 2"]);
    expect(u("push").map((x) => x.deck)).toEqual([...PLAIN_DECKS, "show", "volume"]);
    expect(u("gate").map((x) => x.deck)).toEqual([...PLAIN_DECKS, "show", "volume"]);
    expect(what(u("left"))).toEqual([...PLAIN_FIGHTS.map(() => "fight plain-cover slow act 2"), "act starter reference act 1"]);
    expect(u("draw-back").map((x) => x.deck)).toEqual(["draw3", "show", "volume"]);
    expect(POPULATIONS["push"]!.units([7, 14])).toHaveLength(18);
  });

  it("every arm and every player meets the same shuffles; decks of one size do too, and a deck of another size does not", () => {
    const u = (deck: DeckName, player: Unit["player"] = "reference", size: Unit["size"] = 1): Unit => ({ kind: "fight", size, caseId: FIGHTS[0]!, deck, player, seed: 7 });
    expect(fightSeed(u("plain-mix"), FIGHTS[0]!)).toBe(fightSeed(u("show-makers", "slow", 2), FIGHTS[0]!));
    expect(fightSeed(u("plain-mix"), FIGHTS[0]!)).not.toBe(fightSeed(u("starter"), FIGHTS[0]!));
    expect(fightSeed(u("plain-mix"), FIGHTS[0]!)).not.toBe(fightSeed(u("plain-mix"), FIGHTS[1]!));
  });

  it("records are sorted back by what each unit was", () => {
    const units: Unit[] = [
      { kind: "act", size: 1, caseId: null, deck: "starter", player: "reference", seed: 1 },
      { kind: "fight", size: 1, caseId: FIGHTS[0]!, deck: "starter", player: "reference", seed: 1 },
    ];
    const r = sortRecords(units, [act(), fight()]);
    expect([r.acts.length, r.fights.length]).toEqual([1, 1]);
  });
});

// ---- the pack ---------------------------------------------------------------------------------------------------------
// The blocks below play the pack (content/index.ts) and the cage's rules, which the runner loads only to play.

/** The pack's content with both modules' tunings stated as their files have them, whatever the pack states. */
const withTunings = (pack: Game): Game => ({ ...pack, content: { ...pack.content, tuning: { ...pack.content.tuning, mech: { cage: CAGE_TUNING, dare: DARE_TUNING } } as never } });

describe("an arm's sets, applied as content paths on the pack", () => {
  it("every arm of every fork applies to the pack, and sets what it names", async () => {
    const pack = await loadPack();
    for (const f of forks)
      for (const a of f.arms) {
        const g = armGame(f, a, pack);
        for (const [path, v] of Object.entries(a.sets)) expect(path.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], g.content), `${f.id} ${a.name} ${path}`).toEqual(v);
      }
  });

  it("a path that does not exist is refused; so is a value of another kind or a record with other keys", async () => {
    const g = withTunings(await loadPack());
    expect(() => applySets(g, { "tuning.mech.cage.doorPrise": 1 }, "typo")).toThrow(/does not exist/);
    expect(() => applySets(g, { "tuning.mech.cage.doorPrice": "one" }, "kind")).toThrow(/cannot take/);
    expect(() => applySets(g, { "tuning.mech.cage.bite": { safe: 1, euclid: 2 } }, "keys")).toThrow(/cannot take/);
    expect(applySets(g, {}, "none")).toBe(g);
  });

  it("every thing of the pack at Act 2's size: a room's and the boss's 1.5 times, the boss counting 2", async () => {
    const pack = await loadPack();
    const g = sized(pack, { act: 2 });
    const of = (game: Game, k: Parameters<typeof thingId>[0]) => game.content.enemies[thingId(k)]!;
    expect([of(g, "moth").hp, (of(g, "moth").mech!["cage"] as ThingData).push]).toEqual([roundBps(of(pack, "moth").hp, 15_000), roundBps((of(pack, "moth").mech!["cage"] as ThingData).push, 15_000)]);
    expect(of(g, "grey").hp).toBe(roundBps(of(pack, "grey").hp, 15_000));
    expect((of(g, "grey").mech!["cage"] as ThingData).counts).toBe(2 * ((of(pack, "grey").mech!["cage"] as ThingData).counts ?? 0));
  });
});

// Regression (T4 r2 verifier, finding 6): the test above holds that each arm sets its path; these hold that the cage
// reads it in play, through its port. With the port reading a thing's push without `pushBps`, or adding 1 to a count
// whatever it is given, the push fork's second arm, Act 2's boss and fork left's bite each played as the first arm.
describe("each arm reaches the cage in play, through its port", () => {
  const fork = (id: string) => forks.find((f) => f.id === id)!;
  const arm = (pack: Game, f: string, a: string) => armGame(fork(f), fork(f).arms.find((x) => x.name === a)!, withTunings(pack));
  const DECK = STARTER_KINDS.map((k) => ({ card: kindId(k), upgraded: false }));
  const start = (g: Game, f: Parameters<typeof fightId>[0]): GameState =>
    encounterState(g, { caseId: fightId(f), difficulty: "regular", soured: false, deck: DECK, relics: [], flags: [], hp: 70 }, 1);
  /** A copy of the state, changed, with the cage's state. */
  const edit = (g: Game, s: GameState, change: (es: ReturnType<typeof encSim>, c: CageState) => void): GameState => {
    const c = cloneState(s);
    const es = encSim({ game: g, state: c, log: createLog(false) });
    change(es, es.enc.mech![CAGE] as unknown as CageState);
    return c;
  };
  const endTurn = (g: Game, s: GameState): GameState => {
    const r = step(g, s, legalAction(g, s, "endTurn:press")!.action);
    if (!r.ok) throw new Error(r.rejected.reason);
    return r.state;
  };
  const counted = (g: Game, s: GameState, k: Parameters<typeof thingId>[0]): number => {
    const e = encSim({ game: g, state: s, log: createLog(false) }).enc.enemies.find((x) => x.enemy === thingId(k))!;
    return (e.statuses as unknown as StatusStacks)[COUNTED] ?? 0;
  };

  it("fork push: under its second arm a moth in the cage pushes half its nerve, 4 of 8 under the first", async () => {
    const pack = await loadPack();
    const push = (g: Game): number => {
      const s = edit(g, start(g, "drain"), (es, c) => {
        es.enc.enemies[2]!.hp = 0;
        c.inCage.push(es.enc.enemies[2]!.uid);
      });
      const es = encSim({ game: g, state: s, log: createLog(false) });
      return cage.counts!.find((x) => x.id === "push")!.read(es, es.enc.mech![CAGE]!) as number;
    };
    expect([push(arm(pack, "push", "third")), push(arm(pack, "push", "half"))]).toEqual([4, 6]);
  });

  it("fork gate: Act 2's boss counts 2 a move as decided and 1 under the count-one arm; Act 1's counts 1", async () => {
    const pack = await loadPack();
    const after = (g: Game) => counted(g, endTurn(g, start(g, "boss")), "grey");
    const gate = fork("gate");
    const sizes = (a: string) => gate.arms.find((x) => x.name === a)!.sizes ?? {};
    expect([after(pack), after(sized(pack, { act: 2, boss: sizes("as-decided") })), after(sized(pack, { act: 2, boss: sizes("count-one") }))]).toEqual([1, 2, 1]);
  });

  it("fork left: under its bite arm a Keter left loose at half its nerve bites 2 harder by its class, and nothing under the first arm", async () => {
    const pack = await loadPack();
    const bite = (g: Game) =>
      counted(g, endTurn(g, edit(g, start(g, "eyes"), (es) => {
        const eyes = es.enc.enemies.find((e) => e.enemy === thingId("eyes"))!;
        eyes.hp = Math.floor(eyes.maxHp / 2);
      })), "eyes");
    expect([bite(arm(pack, "left", "nothing")), bite(arm(pack, "left", "bite"))]).toEqual([0, CAGE_TUNING.bite.keter]);
  });
});

describe("fights of the pack, played and recorded with the forks' own players", () => {
  const seats = async () => new Seats(await loadPack());
  const play = async (u: Partial<Unit>) => playUnit(await seats(), { kind: "fight", size: 1, caseId: fightId("moths"), deck: "starter", player: "careless", seed: 3, ...u });

  it("the careless player: a record a turn, numbered from 1; never a card kept it could play; a door held only at 7 health or less", async () => {
    for (const caseId of [fightId("moths"), fightId("guards"), fightId("boss")]) {
      const r = (await play({ caseId })) as FightRecord;
      expect(r.turns.length).toBeGreaterThan(0);
      expect(r.turns.map((t) => t.turn)).toEqual(r.turns.map((_, i) => i + 1));
      for (const t of r.turns) {
        expect(t.kept).toBe(0);
        expect(["press", "hold", ""]).toContain(t.door);
        if (t.door === "hold") expect(t.paid).toBeLessThanOrEqual(7);
        if (t.door === "press") expect(t.paid).toBe(0);
      }
      expect(r.won || r.capped || r.hpEnd === 0).toBe(true);
      expect(r.turns.length).toBeLessThanOrEqual(TURN_CAP);
    }
  });

  it("the slow player never holds the door and never lets the cage burst: it plays nothing into a short cage", async () => {
    for (const seed of [3, 4]) {
      const r = (await play({ deck: "plain-cover", size: 2, player: "slow", caseId: fightId("guards"), seed })) as FightRecord;
      expect(r.turns.length).toBeGreaterThan(0);
      for (const t of r.turns) expect([t.door === "hold", t.burst]).toEqual([false, false]);
    }
  });

  it("the reference player plays a fight of the pack to its end, a record a turn", async () => {
    const r = (await play({ player: "reference" })) as FightRecord;
    expect(r.turns.map((t) => t.turn)).toEqual(r.turns.map((_, i) => i + 1));
    expect(r.won || r.capped || r.hpEnd === 0).toBe(true);
  });

  it("an act carries health from fight to fight, with the Rest's heal before the boss", async () => {
    const a = (await play({ kind: "act", caseId: null, deck: "plain-cover", player: "careless" })) as ActRecord;
    expect(a.fights.length).toBeGreaterThan(0);
    a.fights.slice(1).forEach((x, i) => {
      if (ACT_ORDER[i + 1] !== "boss") expect(x.hpStart).toBe(a.fights[i]!.hpEnd);
      else expect(x.hpStart).toBeGreaterThanOrEqual(a.fights[i]!.hpEnd);
    });
    expect(a.cleared).toBe(a.fights.length === ACT_ORDER.length && a.fights.every((f) => f.won));
  });

  // A3 r1 fixer: a forfeit owed from the fight before lands as the next fight starts and can end the run there, so that
  // fight's start is the run's end; the act's runner threw "playFight: the start is not a fight" on it. Found by the
  // integrator's second-route reading: the Giveaway with its readers out, dev seed 1000129, at the guards. A3 r2: the
  // pool's changes moved that seed's run (no dev seed of 1000000 to 1000160 meets it now), so the owed forfeit is set
  // here: the dare's run state owes the hero his whole health as the act's first fight starts (core `run.init`), which
  // is the start the runner met, and the act is lost at that fight before its first turn.
  it("a forfeit owed from the fight before that ends the run as the next fight starts loses the act at that fight", async () => {
    const fork = readForks(JSON.parse(readFileSync(FORKS_FILE, "utf8")) as unknown).find((f) => f.id === "gate")!;
    const arm = fork.arms.find((a) => a.name === "as-decided")!;
    const seat = new Seats(armGame(fork, arm, await loadPack()), arm.sizes).seat(2, "reference");
    const tier = seat.game.content.tuning.starterTier ?? 0;
    const risk = seat.game.rules.mechanics.risk!;
    const owing: Game = { ...seat.game, rules: { ...seat.game.rules, mechanics: { ...seat.game.rules.mechanics, risk: { ...risk, run: { ...risk.run!, init: (g, r) => ({ ...(risk.run!.init(g, r) as object), owed: [r.maxHp] }) } } } } } as Game;
    // The starter less a Surprise!, then the Giveaway's eight with its readers out (synthesis 8.3's Act 2 deck).
    const keys: KindKey[] = [...STARTER.slice(1), "give_away", "gift_card", "prize", "found_you", "found_you", "steel_bars", "free_samples", "last_to_leave"];
    const deck = keys.map((k) => ({ card: kindId(k), tier }));
    const seed = 1000129;
    const a = playAct({ ...seat, game: owing }, deck, { size: 2, deck: "giveaway-readers-out", player: "reference", seed }, (c) => mix(seed, mixString(c), mixString(`cards-${deck.length}`)));
    const last = a.fights.at(-1)!;
    expect(a.fights).toHaveLength(1);
    expect({ cleared: a.cleared, hpEnd: a.hpEnd, fight: last.fight, won: last.won, turns: last.turns.length, hpEnd1: last.hpEnd }).toEqual({ cleared: false, hpEnd: 0, fight: fightId(ACT_ORDER[0]!), won: false, turns: 0, hpEnd1: 0 });
  });
});
