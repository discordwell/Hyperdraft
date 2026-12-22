// The chart of the line (content/map.ts, A1 unit chart; story synthesis 6.1 to 6.3, mechanic synthesis 11): each act's
// sheet as core makes it on every seed, held to `content.map-made` and to the story's shape, every fight marked with
// where its trouble comes from (LN360), the story's row scenes on their rows, and the train's three acts between fights
// played on the pack's own chart through the engine's `step`: a Pick-up (promise 22, Buck's at the first switch and a
// stop's), the card Buck brings, The Offer taken and left (promise 24), and The Back Car until the Hangman Express falls (promise 23).

import { describe, expect, it } from "vitest";
import type { GameState, MapState, MapStop, StopId } from "../../../packages/core/src/index.ts";
import { LAST_STOP, UNKNOWN_STOP, caseDef, cloneState, initialRun, makeMap, mapView, newRun, observe, seed } from "../../../packages/core/src/index.ts";
import check from "../../../harness/checks/content/map-made.check.ts";
import type { Ctx } from "../../../harness/checks/types.ts";
import { plan } from "../bible/plan.ts";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { markOf } from "../content/fights.ts";
import { CHART, SCENES } from "../content/map.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";
import { BUCKS_CARDS, offerPrice } from "../mechanics/train/runstate.ts";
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
        // Act 1's opening is the run's own, of its two (core `coldOpenFor`).
        const opens = act === 1 ? ACT1_OPENS : [game.content.acts[act - 1]!.coldOpens[0]];
        expect(row(0).map((s) => [s.kind, opens.includes(s.case!)])).toEqual([["open", true]]);
        expect(row(10).map((s) => s.kind)).toEqual(["water"]);
        expect(row(11).map((s) => s.kind)).toEqual([LAST_STOP]);
        // No Hard fight before the story's row 5, no Water before its row 3.
        expect(m.stops.filter((s) => (s.kind === "hard" && s.row < 4) || (s.kind === "water" && s.row < 2)).map((s) => s.id)).toEqual([]);
      }
  });

  it("counts three Hard fights in Acts 1 and 3 and none in Act 2, two Pick-ups an act, each reached by more than one way, and one Offer in Act 2 alone", () => {
    for (const runSeed of SEEDS) {
      const [one, two, three] = [sheet(runSeed, 1), sheet(runSeed, 2), sheet(runSeed, 3)] as const;
      expect([one, two, three].map((m) => count(m, "hard"))).toEqual([3, 0, 3]);
      expect([one, two, three].map((m) => count(m, "pickup"))).toEqual([2, 2, 2]);
      expect([one, two, three].map((m) => count(m, "deal"))).toEqual([0, 1, 0]);
      for (const m of [one, two, three]) {
        const into = waysInto(m);
        expect(m.stops.filter((s) => (s.kind === "hard" || s.kind === "pickup") && into.get(s.id)! < 2).map((s) => s.id)).toEqual([]);
      }
    }
  });

  it("words every kind by the story's key, and shows The Offer as Unknown until it is reached", () => {
    const key = (k: string) => story.strings!.find((s) => s.path === `chart/key/${k}`)!.text;
    const words = Object.fromEntries(Object.entries(CHART.kinds).map(([k, d]) => [k, d.word]));
    expect(words).toEqual({ open: key("fight"), fight: key("fight"), hard: key("hard-fight"), pickup: key("pick-up"), deal: "The Offer", find: key("find"), water: key("water"), shop: key("shop") });
    expect([CHART.last.word, CHART.unknown]).toEqual(["End of the line", key("unknown")]);
    const { runSeed, stop } = seedWith(2, "deal");
    const run = { ...initialRun(game, { seed: seed(runSeed), difficulty: "regular" }), act: 2 as const };
    const view = mapView(game, { ...run, map: sheet(runSeed, 2) })!;
    expect(view.stops.find((s) => s.id === stop.id)).toMatchObject({ kind: UNKNOWN_STOP, says: "" });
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
  // Regression (A1 unit chart): the pack said nothing of its narration, so core read every line of Daisy's as narration,
  // and the text game printed The First Switch's "Where does it go?" with no speaker.
  it("shows The First Switch as the run opens, before the first fight, Daisy's words under her name and the narrator's as narration", () => {
    const s = atSwitch(SEEDS[0]!);
    const shown = observe(game, s).run.map?.scenes?.map((x) => x.id);
    expect(shown).toEqual(["a1-switch"]);
    const text = renderObservation(observe(game, s));
    expect(text).toContain("Daisy: “Where does it go?”");
    expect(text).toContain("Buck: “I'm Buck. I laid this track, and I never thought I'd get to ride on it.”");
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

  it("promise 22: a Pick-up stop brings one more carriage as it is entered, told, and lists nothing after; at eight carriages its riders pay the scrip", () => {
    const { runSeed, stop } = seedWith(1, "pickup");
    const start = newRun(game, { seed: seed(runSeed), difficulty: "regular" });
    const before = walkTo(start, stop.id);
    // The flatcars just before the stop's step: the walk's last event before it is where they stood.
    const into = before.entered;
    const told = into.filter((e) => e.e === "mech" && e.by === TRAIN && e.ev === "pickUp");
    expect(told).toHaveLength(1);
    const now = runTrain(before.state).flatcars;
    expect(told[0]).toMatchObject({ n: now });
    expect(before.state.run.map!.acted).toContain(stop.id);
    expect(observe(game, before.state).legal.some((l) => l.key === "mech:train:pick-up")).toBe(false);

    // At the cap: the same stop, the train at eight flatcars before it.
    const parent = before.state.run.map!.stops.find((s) => s.to.includes(stop.id) && before.state.run.map!.taken.includes(s.id))!;
    const capped = walkTo(start, parent.id).state;
    const full = cloneState(capped);
    full.run.mech = { ...full.run.mech, [TRAIN]: { ...runTrain(full), flatcars: t.cap } };
    const after = walkTo(full, stop.id);
    expect(runTrain(after.state).flatcars).toBe(t.cap);
    // The step that enters the stop pays the riders' scrip and nothing else.
    expect(after.entered.filter((e) => e.e === "gold").map((e) => (e.e === "gold" ? e.delta : 0))).toEqual([t.pickUpAtCap]);
  });

  it("promise 24: The Offer lists each card with its price beside the ways on; the card sold is gone for the run, its price paid, and the stop lists no more", () => {
    const { runSeed, stop } = seedWith(2, "deal");
    const act2 = toNextAct(beatBoss(newRun(game, { seed: seed(runSeed), difficulty: "regular" })).state);
    expect(act2.run.act).toBe(2);
    const at = walkTo(act2, stop.id).state;
    const legal = observe(game, at).legal;
    const offers = legal.filter((l) => l.key.startsWith("mech:train:offer:"));
    const ways = legal.filter((l) => l.action.t === "travel");
    expect([offers.length > 0, ways.length > 0]).toEqual([true, true]);
    // Each card of the deck the siding takes, once a name.
    const names = new Set(Object.values(at.run.deck).filter((c) => game.content.cards[c.card]!.type !== "junk").map((c) => `${c.card}:${c.tier}`));
    expect(offers).toHaveLength(names.size);
    const sold = Number(offers[0]!.key.split(":").at(-1));
    const card = at.run.deck[sold as never]!.card;
    const r = take(at, offers[0]!.key);
    expect(r.state.run.deck[sold as never]).toBeUndefined();
    expect(r.state.run.gold).toBe(at.run.gold + offerPrice(game, card));
    expect(r.events.filter((e) => e.e === "cardRemoved").map((e) => (e.e === "cardRemoved" ? e.card : 0))).toEqual([sold]);
    expect(r.state.run.map!.acted).toContain(stop.id);
    expect(observe(game, r.state).legal.some((l) => l.key.startsWith("mech:train:offer:"))).toBe(false);
  });

  it("promise 24: The Offer can be left: travelling on takes no card and pays nothing", () => {
    const { runSeed, stop } = seedWith(2, "deal");
    const act2 = toNextAct(beatBoss(newRun(game, { seed: seed(runSeed), difficulty: "regular" })).state);
    const at = walkTo(act2, stop.id).state;
    const on = observe(game, at).legal.find((l) => l.action.t === "travel")!;
    const r = take(at, on.key);
    const kept = (s: GameState) => Object.keys(s.run.deck).length;
    expect(r.events.some((e) => e.e === "cardRemoved")).toBe(false);
    expect(kept(r.state)).toBeGreaterThanOrEqual(kept(at));
    expect(r.state.run.map!.acted ?? []).not.toContain(stop.id);
  });

  it("promise 23: The Back Carriage takes the back carriage as row 10 comes; the Hangman Express's fight starts a carriage short; beating him brings it home", () => {
    const start = newRun(game, { seed: seed(SEEDS[0]!), difficulty: "regular" });
    // A stop of row 9 whose day ends after it is entered, not as it is (a Pick-up's does), so row 10's scene comes after.
    const nine = start.run.map!.stops.find((s) => s.row === 8 && s.kind !== "pickup")!;
    const before = walkTo(start, nine.id).state;
    const home = runTrain(before);
    expect(home.backCar).toBe("home");
    const ten = before.run.map!.stops.find((s) => s.row === 9 && before.run.map!.stops.find((x) => x.id === nine.id)!.to.includes(s.id))!;
    const taken = walkTo(before, ten.id);
    expect(taken.events.some((e) => e.e === "day" && (e.scenes ?? []).some((x) => x.scene === "a1-late"))).toBe(true);
    const flatcars = runTrain(taken.state).flatcars;
    expect(runTrain(taken.state).backCar).toBe("taken");
    // The boss's fight: a flatcar short.
    const last = taken.state.run.map!.stops.find((s) => s.kind === LAST_STOP)!;
    const boss = walkTo(taken.state, last.id).state;
    expect(fightTrain(boss).flatcars).toBe(flatcars - 1);
    // Beaten: the car is home, and the next act's fights start with every flatcar.
    const won = beatBoss(taken.state).state;
    expect(runTrain(won)).toMatchObject({ backCar: "home", flatcars });
  });
});
