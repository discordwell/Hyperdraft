// The chart of the line (content/map.ts, A1 unit chart; story synthesis 6.1 to 6.3, mechanic synthesis 11): each act's
// sheet as core makes it on every seed, held to `content.map-made` and to the story's shape, every fight marked with
// where its trouble comes from (LN360), the story's row scenes on their rows, and the train's acts between fights
// played on the pack's own chart through the engine's `step`: a Pick-up (promise 22, Buck's at the first switch and a
// stop's), the card Buck brings, the Devil's bill of sale until he collects (promise 24), and The Back Car until the Hangman
// Express falls (promise 23). What each stop asks and gives is test/road.test.ts's.

import { describe, expect, it } from "vitest";
import type { GameState, MapState, MapStop, StopId } from "../../../packages/core/src/index.ts";
import { LAST_STOP, UNKNOWN_STOP, cardId, caseDef, cloneState, createCard, initialRun, makeMap, mapView, newRun, observe, seed } from "../../../packages/core/src/index.ts";
import check from "../../../packages/lint/src/map-made.ts";
import type { Ctx } from "../../../packages/lint/src/types.ts";
import { plan } from "../bible/plan.ts";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { markOf } from "../content/fights.ts";
import { FIGHTS, FIGHT_KEYS, fitting } from "../content/keys.ts";
import { CHART, SCENES } from "../content/map.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";
import { BUCKS_CARDS } from "../mechanics/train/runstate.ts";
import type { CaseData } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";
import { renderObservation } from "../../../packages/protocol/src/index.ts";
import { beatBoss, fightTrain, runTrain, take, toNextAct, walkTo, winFight } from "./helpers/chart-walk.ts";

const YARD = new URL("../../..", import.meta.url).pathname;
const t = TRAIN_TUNING;
const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1);
const ACT1_OPENS = game.content.acts[0].coldOpens;

/** Each act's sheet as a run of the seed meets it. */
function sheet(runSeed: number, act: 1 | 2 | 3): MapState {
  const run = initialRun(game, { seed: seed(runSeed), difficulty: "regular" });
  return makeMap(game, { ...run, act }, act);
}

const count = (m: MapState, kind: string): number => m.stops.filter((s) => s.kind === kind).length;

/** The routes from the start to the last stop: how many reach each stop. */
function waysInto(m: MapState): ReadonlyMap<StopId, number> {
  const into = new Map<StopId, number>();
  for (const s of [...m.stops].sort((a, b) => a.row - b.row)) {
    if (s.row === 0) into.set(s.id, 1);
    for (const x of s.to) into.set(x, (into.get(x) ?? 0) + (into.get(s.id) ?? 0));
  }
  return into;
}

/** The first seed whose act sheet holds a stop of `kind`, and that stop. */
function seedWith(act: 1 | 2 | 3, kind: string, where: (s: MapStop) => boolean = () => true): { readonly runSeed: number; readonly stop: MapStop } {
  for (const runSeed of SEEDS) {
    const stop = sheet(runSeed, act).stops.find((s) => s.kind === kind && where(s));
    if (stop !== undefined) return { runSeed, stop };
  }
  throw new Error(`no seed's act ${act} sheet holds a ${kind}`);
}

describe("the chart of the line", () => {
  it("passes content.map-made on the gate's own seeds: no sheet breaks its rules, every stop on a way to the boss, a real choice on every route, every kind on most runs' sheets", async () => {
    const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
    const ctx: Ctx = { gameId: "last-train", plan, root: YARD, stamp, workers: 1, plant: null };
    const v = await check.run(game, ctx);
    expect([v.state, v.faults ?? []]).toEqual(["pass", []]);
    expect(v.examined).toBe(1500);
  });

  it("holds the story's shape on every sheet: eleven rows, the cold open first, one Water every line runs through before the boss", () => {
    expect([CHART.rows, CHART.width]).toEqual([11, [2, 4]]);
    for (const runSeed of SEEDS)
      for (const act of [1, 2, 3] as const) {
        const m = sheet(runSeed, act);
        const row = (r: number) => m.stops.filter((s) => s.row === r);
        // One of the act's cold opens.
        expect(row(0).map((s) => [s.kind, game.content.acts[act - 1]!.coldOpens.includes(s.case!)])).toEqual([["open", true]]);
        expect(row(10).map((s) => s.kind)).toEqual(["water"]);
        expect(row(11).map((s) => s.kind)).toEqual([LAST_STOP]);
        // No Hard fight before the story's row 5, no Water before its row 3.
        expect(m.stops.filter((s) => (s.kind === "hard" && s.row < 4) || (s.kind === "water" && s.row < 2)).map((s) => s.id)).toEqual([]);
      }
  });

  it("counts three Hard fights in every act that has one written, from row 5 on, and two Pick-ups an act, each reached by more than one way", () => {
    for (const runSeed of SEEDS)
      for (const act of [1, 2, 3] as const) {
        const m = sheet(runSeed, act);
        const written = FIGHT_KEYS.some((k) => FIGHTS[k].kind === "hard" && FIGHTS[k].act === act);
        expect([act, count(m, "hard"), count(m, "pickup")]).toEqual([act, written ? 3 : 0, 2]);
        const into = waysInto(m);
        expect(m.stops.filter((s) => (s.kind === "hard" || s.kind === "pickup") && into.get(s.id)! < 2).map((s) => s.id)).toEqual([]);
      }
  });

  // Regression (2026-12-23): on one sheet in eight a Hard fight led by its every way into the next one with no Water
  // between. As met on Hard: a Hard fight, then a Wreck as the one way on, then the second Hard fight as the one way on
  // from that, so a run hurt in the first could neither mend nor go round.
  it("from every Hard fight some way on goes round the next, or passes a Water before it", () => {
    const seeds = Array.from({ length: 400 }, (_, i) => i + 1);
    const held: string[] = [];
    for (const runSeed of seeds)
      for (const act of [1, 2, 3] as const) {
        const run = initialRun(game, { seed: seed(runSeed), difficulty: runSeed % 2 === 0 ? "hard" : "regular" });
        const m = makeMap(game, { ...run, act }, act);
        const on = (s: MapStop): MapStop[] => s.to.map((id) => m.stops.find((x) => x.id === id)!);
        /** Whether a way on from the stop comes to a Water, or the boss, with no Hard fight before it. */
        const mends = (s: MapStop): boolean => on(s).some((x) => x.kind === "water" || x.kind === LAST_STOP || (x.kind !== "hard" && mends(x)));
        for (const s of m.stops) if (s.kind === "hard" && !mends(s)) held.push(`seed ${runSeed}, act ${act}: ${s.id}`);
      }
    expect(held).toEqual([]);
  });

  it("a line passes about four plain fights an act, two Waters, one or two Unknown stops, and a Wreck, a Shop and a Pick-up on most", () => {
    const met: Record<string, number> = {};
    let lines = 0;
    for (const runSeed of SEEDS)
      for (const act of [1, 2, 3] as const) {
        const m = sheet(runSeed, act);
        const byId = new Map(m.stops.map((s) => [s.id, s]));
        // The mean over every way through, each switch thrown either way as often.
        const share = new Map<StopId, number>(m.stops.filter((s) => s.row === 0).map((s) => [s.id, 1]));
        for (const s of [...m.stops].sort((a, b) => a.row - b.row)) for (const x of s.to) share.set(x, (share.get(x) ?? 0) + share.get(s.id)! / s.to.length);
        for (const [id, n] of share) met[byId.get(id)!.kind] = (met[byId.get(id)!.kind] ?? 0) + n;
        lines++;
      }
    const mean = (kind: string): number => met[kind]! / lines;
    const near = (kind: string, least: number, most: number): void => expect([kind, mean(kind) > least && mean(kind) < most, mean(kind)]).toEqual([kind, true, mean(kind)]);
    near("fight", 2.8, 4.2);
    near("water", 1.5, 2.3);
    near("unknown", 1.2, 2);
    near("find", 0.7, 1.3);
    near("shop", 0.7, 1.3);
    near("pickup", 0.5, 1.2);
  });

  it("words every kind by the story's key, and shows an Unknown stop as that until it is reached", () => {
    const key = (k: string) => story.strings!.find((s) => s.path === `chart/key/${k}`)!.text;
    const words = Object.fromEntries(Object.entries(CHART.kinds).map(([k, d]) => [k, d.word]));
    expect(words).toEqual({ open: key("fight"), fight: key("fight"), hard: key("hard-fight"), pickup: key("pick-up"), unknown: key("unknown"), find: key("wreck"), water: key("water"), shop: key("shop") });
    expect([CHART.last.word, CHART.unknown]).toEqual(["End of the line", key("unknown")]);
    const { runSeed, stop } = seedWith(2, "unknown");
    const run = { ...initialRun(game, { seed: seed(runSeed), difficulty: "regular" }), act: 2 as const };
    const view = mapView(game, { ...run, map: sheet(runSeed, 2) })!;
    const shown = view.stops.find((s) => s.id === stop.id)!;
    expect(shown).toMatchObject({ kind: UNKNOWN_STOP, says: "" });
    expect(shown.name).toBeUndefined();
    expect(view.kinds[UNKNOWN_STOP]).toBe(key("unknown"));
  });

  // LN360: a case's trouble mark is CaseDef.marks, carried on each map stop's view before it is chosen.
  it("marks every fight on the sheet with where its trouble comes from, in the story's words, before it is chosen", () => {
    expect(["ahead", "alongside", "aboard"].map((x) => markOf(x as "ahead"))).toEqual(["Foes ahead", "Foes alongside", "Foes aboard"]);
    for (const runSeed of SEEDS.slice(0, 10))
      for (const act of [1, 2, 3] as const) {
        const run = { ...initialRun(game, { seed: seed(runSeed), difficulty: "regular" }), act };
        const view = mapView(game, { ...run, map: sheet(runSeed, act) })!;
        for (const s of view.stops.filter((x) => x.kind === "open" || x.kind === "fight" || x.kind === "hard")) {
          const kase = sheet(runSeed, act).stops.find((x) => x.id === s.id)!.case!;
          const trouble = (caseDef(game.content, kase).mech![TRAIN] as unknown as CaseData).trouble;
          expect([s.id, s.marks]).toEqual([s.id, [markOf(trouble)]]);
        }
      }
  });

  it("plays the story's row scenes on their rows: The First Switch on Act 1's row 1, each act's midpoint on row 6 and late scene on row 10, with their spoken lines", () => {
    expect(SCENES.map((x) => [x.id, x.act, x.row + 1])).toEqual([
      ["a1-switch", 1, 1],
      ["a1-mid", 1, 6],
      ["a1-late", 1, 10],
      ["a2-mid", 2, 6],
      ["a2-late", 2, 10],
      ["a3-mid", 3, 6],
      ["a3-late", 3, 10],
    ]);
    expect(SCENES.filter((x) => x.does !== undefined).map((x) => [x.id, x.does!.payload])).toEqual([
      ["a1-switch", "buck"],
      ["a1-late", "back-car"],
    ]);
    // Every spoken line of the scene, in order, is on its pictures.
    const switchLines = SCENES[0]!.panels.flatMap((slot) => slot[0]!.says ?? []).map((l) => l.says);
    expect(switchLines).toEqual(story.scenes.find((s) => s.key === "a1-switch")!.lines!.map((l) => l.text));
  });
});

/** The run as it opens, at the first switch: Buck's cards held out, no fight met yet. */
const atSwitch = (runSeed: number, difficulty: "regular" | "hard" = "regular"): GameState => newRun(game, { seed: seed(runSeed), difficulty });

/** The first hand of the fight on screen, by kind. */
function handOf(s: GameState): string[] {
  if (s.screen.screen !== "encounter") throw new Error(`no fight on ${s.screen.screen}`);
  return s.screen.enc.piles.hand.map((h) => s.run.deck[h.uid]!.card as string);
}

/** The deck's cards by kind, in the order they were gained. */
const deckOf = (s: GameState): string[] => Object.values(s.run.deck).sort((a, b) => a.uid - b.uid).map((c) => c.card as string);

/** What the board offers now, by key. */
const keysOf = (s: GameState): string[] => observe(game, s).legal.map((l) => l.key);

describe("the train between fights, on the chart through step", () => {
  it("shows The First Switch as the run opens, before the first fight, Buck's words under his name", () => {
    const s = atSwitch(SEEDS[0]!);
    const shown = observe(game, s).run.map?.scenes?.map((x) => x.id);
    expect(shown).toEqual(["a1-switch"]);
    const text = renderObservation(observe(game, s));
    for (const l of story.scenes.find((x) => x.key === "a1-switch")!.lines!) expect(text).toContain(`Buck: “${l.text}”`);
  });

  it("promise 22: Buck climbs aboard at the first switch on every run, so the first fight has his carriage", () => {
    for (const runSeed of SEEDS.slice(0, 6)) {
      const start = newRun(game, { seed: seed(runSeed), difficulty: "hard" });
      expect(runTrain(start).flatcars).toBe(t.startFlatcars + 1);
      // A stop of the second row that is no Pick-up of its own.
      const second = start.run.map!.stops.find((s) => s.row === 1 && s.kind !== "pickup")!;
      const there = walkTo(start, second.id);
      expect(runTrain(there.state).flatcars).toBe(t.startFlatcars + 1);
      expect(there.events.some((e) => e.e === "mech" && e.by === TRAIN && e.ev === "pickUp")).toBe(false);
    }
  });

  it("Buck brings a card at the first switch: one that hits, one that grows or goes off, one that feeds or guards, or none of them, and nothing else until it is answered", () => {
    const met = new Set<string>();
    for (const runSeed of SEEDS) {
      const s = atSwitch(runSeed);
      const keys = keysOf(s);
      expect(keys).toHaveLength(4);
      expect(keys.at(-1)).toBe("mech:train:buck:pass");
      keys.slice(0, 3).forEach((k, i) => {
        const kind = k.replace("mech:train:buck:", "");
        expect(BUCKS_CARDS[i]).toContain(kind);
        expect(game.content.cards[kind as never]!.rarity).toBe("common");
        met.add(kind);
      });
    }
    expect([...met].sort()).toEqual(BUCKS_CARDS.flat().sort());
  });

  it("Buck's card joins the deck as it is taken, the other two are gone, and the run goes on to its first fight; the same steps make the same run, from a save too", () => {
    const s = atSwitch(SEEDS[1]!);
    for (const key of keysOf(s).slice(0, 3)) {
      const r = take(s, key);
      expect(deckOf(r.state)).toEqual([...deckOf(s), key.replace("mech:train:buck:", "")]);
      expect(r.events.filter((e) => e.e === "cardGained")).toHaveLength(1);
      expect(ACT1_OPENS).toContain(r.state.screen.screen === "encounter" && r.state.screen.enc.caseId);
      expect(runTrain(r.state)).toMatchObject({ flatcars: t.startFlatcars + 1, backCar: "home", berths: {} });
      expect(runTrain(r.state).gift).toBeUndefined();
      // The choice is the run's own: a save taken while he holds them out offers the same three, and ends the same.
      expect(take(atSwitch(SEEDS[1]!), key).state).toEqual(r.state);
      expect(take(JSON.parse(JSON.stringify(s)) as GameState, key).state).toEqual(r.state);
    }
  });

  it("Buck's card can be left by the switch, which pays nothing", () => {
    const s = atSwitch(SEEDS[2]!);
    const r = take(s, "mech:train:buck:pass");
    expect([deckOf(r.state), r.state.run.gold, r.state.run.hp]).toEqual([deckOf(s), s.run.gold, s.run.hp]);
    expect(r.events.some((e) => e.e === "cardGained" || e.e === "gold")).toBe(false);
    expect(r.state.screen.screen).toBe("encounter");
  });

  // Regression: the first fight was met with ten Headbutts and Braces, none of which is better laid than played there, and
  // Buck's card came after it.
  it("Buck's card is in the first fight's first hand on every seed, and in no later fight's by right", () => {
    const later: boolean[] = [];
    for (const runSeed of SEEDS.slice(0, 20)) {
      const s = atSwitch(runSeed, runSeed % 2 === 0 ? "hard" : "regular");
      const key = keysOf(s)[runSeed % 3]!;
      const kind = key.replace("mech:train:buck:", "");
      let on = take(s, key).state;
      expect(handOf(on)).toContain(kind);
      on = winFight(on).state;
      expect(runTrain(on).brought).toBeUndefined();
      const next = on.run.map!.stops.find((x) => x.row === 1 && x.kind === "fight");
      if (next !== undefined) later.push(handOf(walkTo(on, next.id).state).includes(kind));
    }
    expect(later).toContain(false);
  });

  it("promise 22: a Pick-up stop waits for its answer, and the rider the train slows for brings one more carriage, told, and rides with her", () => {
    const { runSeed, stop } = seedWith(1, "pickup");
    const at = walkTo(newRun(game, { seed: seed(runSeed), difficulty: "regular" }), stop.id).state;
    const before = runTrain(at);
    expect(keysOf(at)).toEqual([expect.stringMatching(/^mech:train:road:/), expect.stringMatching(/^mech:train:road:/), "mech:train:road:on"]);
    const key = keysOf(at)[0]!;
    const r = take(at, key);
    const told = r.events.filter((e) => e.e === "mech" && e.by === TRAIN && e.ev === "pickUp");
    expect(told).toMatchObject([{ n: before.flatcars + 1 }]);
    expect(runTrain(r.state)).toMatchObject({ flatcars: before.flatcars + 1, riders: [key.slice("mech:train:road:".length)] });
    expect(r.state.run.day).toBe(at.run.day + 1);
  });

  it("promise 24: a bill of sale the Devil has nailed is collected as Act 3 starts: the card it named is gone for good, and a carriage with it", () => {
    for (const difficulty of ["regular", "hard"] as const) {
      const start = newRun(game, { seed: seed(3), difficulty });
      const act2 = toNextAct(beatBoss(start).state);
      expect(act2.run.act).toBe(2);
      const billed = cloneState(act2);
      const uid = createCard(billed.run, cardId("steam_hammer"), 0, "run", "start");
      billed.run.mech = { ...billed.run.mech, [TRAIN]: { ...runTrain(billed), road: { ...runTrain(billed).road, bills: [uid] } } };
      const said = `The Devil has a bill of sale on a card of yours. He takes Steam Hammer and a carriage as Act 3 starts.`;
      expect(mapView(game, billed.run)!.owes).toContain(said);
      // The whole of Act 2 with it on the card, and he comes for it before Act 3's first stop.
      const boss = beatBoss(billed).state;
      expect([boss.run.deck[uid] !== undefined, runTrain(boss).flatcars]).toEqual([true, runTrain(billed).flatcars]);
      let first = boss;
      for (let i = 0; i < 20 && !(first.run.act === 3 && first.screen.screen === "encounter"); i++) first = take(first, keysOf(first).find((k) => /^(skip|leave)/.test(k)) ?? keysOf(first)[0]!).state;
      expect([first.run.act, first.run.day, first.run.deck[uid]]).toEqual([3, 1, undefined]);
      expect([runTrain(first).flatcars, fightTrain(first).flatcars]).toEqual([runTrain(billed).flatcars - 1, runTrain(billed).flatcars - 1]);
      expect(mapView(game, first.run)?.owes ?? []).not.toContain(said);
    }
  });

  // Regression (a player's look at the new chart, 2026-12-23): a new act went into its first fight with its chart unseen,
  // and at a Berth with no card, putting one on a carriage there started that fight.
  it("a new act opens on its chart and waits for her to set off, a card given to the Berth there or none", () => {
    const board = (s: GameState): unknown[] => [s.run.act, s.screen.screen, s.run.map!.at, keysOf(s).filter((k) => k.startsWith("travel:")).length];
    let s = beatBoss(newRun(game, { seed: seed(3), difficulty: "regular" })).state;
    for (const act of [2, 3] as const) {
      s = toNextAct(s);
      expect(board(s)).toEqual([act, "board", null, 1]);
      let berthed = cloneState(s);
      berthed.run.relics = [...berthed.run.relics, fitting("first_class_berth")];
      for (const on of [/:berth:\d/, /:berth_1:/]) berthed = take(berthed, keysOf(berthed).find((k) => on.test(k))!).state;
      expect(Object.values(runTrain(berthed).berths)).toHaveLength(1);
      expect(board(berthed)).toEqual([act, "board", null, 1]);
      if (act === 2) s = beatBoss(s).state;
    }
  });

  it("promise 23: The Back Carriage takes the back carriage as row 10 comes; the Hangman Express's fight starts a carriage short; beating him brings it home", () => {
    const start = newRun(game, { seed: seed(SEEDS[0]!), difficulty: "regular" });
    const nine = start.run.map!.stops.find((s) => s.row === 8)!;
    const before = walkTo(start, nine.id).state;
    const home = runTrain(before);
    expect(home.backCar).toBe("home");
    const ten = before.run.map!.stops.find((s) => s.row === 9 && before.run.map!.stops.find((x) => x.id === nine.id)!.to.includes(s.id))!;
    const taken = walkTo(before, ten.id);
    expect(taken.events.some((e) => e.e === "day" && (e.scenes ?? []).some((x) => x.scene === "a1-late"))).toBe(true);
    const flatcars = runTrain(taken.state).flatcars;
    expect(runTrain(taken.state).backCar).toBe("taken");
    const says = "The Hangman took your back carriage. Beat him, and you have it back.";
    expect(mapView(game, taken.state.run)!.owes).toContain(says);
    // The boss's fight: a flatcar short.
    const last = taken.state.run.map!.stops.find((s) => s.kind === LAST_STOP)!;
    const boss = walkTo(taken.state, last.id).state;
    expect(fightTrain(boss).flatcars).toBe(flatcars - 1);
    // Beaten: the car is home, and the next act's fights start with every flatcar.
    const won = beatBoss(taken.state).state;
    expect(runTrain(won)).toMatchObject({ backCar: "home", flatcars });
    expect(mapView(game, won.run)?.owes ?? []).not.toContain(says);
  });
});
