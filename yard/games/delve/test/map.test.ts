// The run on its map (A1, the unit run; mechanic synthesis 12.1, story 6 and 8; LN28, LN46, LN122): what content/map.ts,
// the acts' seams and the bosses' openings make of a run, through the core's own run layer.

import { describe, expect, it } from "vitest";
import type { EndingPanel, GameState, MapState } from "../../../packages/core/src/index.ts";
import {
  LAST_STOP,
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
import { FIGHTS, MIDPOINT, fightId } from "../content/fights.ts";
import { KIT } from "../content/kit.ts";
import { COLD_OPENS, MIDDLES } from "../content/map.ts";
import { SEEDS } from "../content/seeds.ts";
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

  it("six rows: the cold open alone first, three stops on each row the player chooses in, the middle fight alone on row 4, the bunk alone before the boss", () => {
    for (let n = 1; n <= 50; n++)
      for (const map of mapsOf(n)) {
        const act = map.act - 1;
        expect(map.stops.filter((s) => s.row === 0).map((s) => s.case)).toEqual([fightId(COLD_OPENS[act]!)]);
        expect(map.stops.filter((s) => s.row === 3).map((s) => s.case)).toEqual([fightId(MIDDLES[act]!)]);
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

  it("the first minute's fight stays the run's first: the first choice made, the run goes straight into Wolves at the Door", () => {
    const s = intoFirstFight(game, newRun(game, { seed: seed(3), difficulty: "hard" }));
    if (s.screen.screen !== "encounter") throw new Error("not a fight");
    expect(s.screen.enc.caseId).toBe(fightId(1));
    expect(FIGHTS.find((f) => f.n === 1)!.name).toBe("Wolves at the Door");
  });

  it("the meadow's middle fight is the Walking Rocks, where the story's midpoint has the rocks cornering Marl", () => {
    expect([MIDPOINT.fell, FIGHTS.find((f) => f.n === MIDPOINT.fell)!.name]).toEqual([2, "Walking Rocks"]);
  });
});

describe("what each stop shows and does (LN28, LN46)", () => {
  it("the harder way says what it pays before it is chosen, the ore of a harder fight among it", () => {
    for (let n = 1; n <= 20; n++) {
      const s = boardAt(n, 1, () => null, 1);
      for (const v of mapView(game, s.run)!.stops.filter((x) => x.kind === "vein")) {
        expect(v.says).toMatch(/\d+ gold/);
        expect(v.says).toMatch(/\d+ bluesilver ore/);
        expect(v.modules?.some((m) => m.what === "ore" && m.n > 0)).toBe(true);
      }
    }
    expect(rules.kinds["vein"]!.word).toBe("Hard fight");
  });

  it("Keld's bench offers a Cairn, a Drystone Wall or a Lampstone, which may be left; the one taken joins at the starter's tier", () => {
    const n = Array.from({ length: 200 }, (_, i) => i + 1).find((k) => mapsOf(k)[0]!.stops.some((s) => s.row === 1 && s.kind === "bench"));
    if (n === undefined) throw new Error("no seed of 200 has a bench on act 1's second row");
    const s = boardAt(n, 1, (map) => map.stops.find((x) => x.row === 0)!.id, 2);
    const bench = s.run.map!.stops.find((x) => x.row === 1 && x.kind === "bench")!;
    const at = step(game, s, legalAction(game, s, `travel:${bench.id}`)!.action);
    if (!at.ok || at.state.screen.screen !== "reward") throw new Error("the bench opened no choice");
    const choice = at.state.screen.queue[0]!;
    if (choice.choice !== "card") throw new Error("the bench's choice is not of cards");
    // Regression (A1 r1 verifier break C12): compared with `BENCH` itself, the test passed on any bench. A3 r1 (the
    // synthesis 6): the three standing kinds a road counts, the wall and the Lampstone found nowhere else (LN77).
    expect(choice.options).toEqual(["cairn", "wall", "lamp"].map((k) => ({ card: kindId(k as never), tier: foundTier(game) })));
    expect(legalAction(game, at.state, "skipCard")).not.toBeNull();
    const before = Object.keys(at.state.run.deck).length;
    const took = step(game, at.state, legalAction(game, at.state, `takeCard:${kindId("cairn")}`)!.action);
    if (!took.ok) throw new Error("the Cairn was not taken");
    const added = Object.values(took.state.run.deck).filter((c) => c.card === kindId("cairn"));
    expect([Object.keys(took.state.run.deck).length - before, added.map((c) => c.tier)]).toEqual([1, [foundTier(game)]]);
  });

  it("the trader sells cards and removes one for gold: gold has a use (LN28)", () => {
    expect(rules.kinds["door"]!.does).toEqual({ does: "fence" });
    expect(rules.kinds["door"]!.word).toBe("Trader");
  });

  it("the boss's row goes straight into its fight, which opens on its own line (WORDS rule 8; LN46; ask T7-boss-opening)", () => {
    const said: string[] = [];
    for (const act of ACTS) {
      const s = boardAt(5, act, (map) => map.stops.find((x) => x.row === 5)!.id, 7);
      const x = sim(s);
      startDay(x);
      if (s.screen.screen !== "encounter") throw new Error(`act ${act}: the boss's day did not go straight to its fight (${s.screen.screen})`);
      expect(caseDef(game.content, s.screen.enc.caseId).tier).toBe("boss");
      const v = observe(game, s).screen;
      if (v.view !== "encounter") throw new Error("not a fight");
      said.push(`${v.stage.line?.name}: ${v.stage.line?.says}`);
    }
    expect(said).toEqual(["Wren: You're not walking over my house.", "The Mason: This stair comes up under your house. I'm nearly done.", "The King: Every night I'll come up, until there's nothing left on my roof."]);
  });
});

describe("the story on the map: scenes by row, the seams and the ending (story 6.1 and 8; ask T7-act-seam; LN40)", () => {
  it("the spine's scenes play as the run comes to their rows: the call at an act's top, the middle fight's, the late band's", () => {
    const at = (act: 1 | 2 | 3, day: number) => dayScenes(game, { ...initialRun(game, { seed: seed(1), difficulty: "regular" }), act, day }, []).map((x) => x.scene);
    expect(ACTS.map((act) => [1, 2, 3, 4, 5, 6, 7].map((day) => at(act, day)))).toEqual([
      [[], [], [], ["a1.mid"], ["a1.mid.after"], ["a1.late"], []],
      [["a2.call"], [], [], ["a2.mid"], ["a2.mid.after"], ["a2.late"], []],
      [["a3.call"], [], [], ["a3.mid"], ["a3.mid.after"], ["a3.late"], []],
    ]);
  });

  it("an act ends on its closing picture, then the next act's card opens on its picture (Rubble, the Caves; the Door, No Roof)", () => {
    const seams: string[][] = [];
    for (const act of [1, 2] as const) {
      const s = boardAt(5, act, (map) => map.stops.find((x) => x.kind === LAST_STOP)!.id, 7);
      const x = sim(s);
      x.log.open("day", "the boss's rewards taken");
      endDay(x);
      x.log.close();
      const lines = (panels: readonly EndingPanel[]) => panels.flatMap((p) => p.lines.map((l) => `${l.name}: ${l.says}`));
      const events = flat(x.log.take());
      const ended = events.find((e) => e.e === "actEnded");
      const started = events.find((e) => e.e === "actStarted");
      if (ended?.e !== "actEnded" || started?.e !== "actStarted") throw new Error(`act ${act}: no seam`);
      seams.push([...lines(ended.panels), "|", ...lines(started.panels)]);
      expect(s.run.act).toBe(act + 1);
    }
    expect(seams[0]).toEqual([
      "Wren: The Great Tor falls apart into blocks.",
      "Wren: Under where it stood, the hole goes on down into the dark.",
      "Marl: Caves first, then his country. Bring plenty of light.",
      "|",
      "Wren: Under the meadow is a cave so big your light can't find the far side.",
      "Wren: A stair winds up through it, half built.",
      "Marl: That's coming up under the meadow. Under your house.",
    ]);
    expect(seams[1]![0]).toBe("Wren: The Mason lies at the foot of his stair, and you cut Marl loose.");
    expect(seams[1]).toContain("Keld: We held the cellar. Now go and get him.");
  });

  it("each act's end is drawn on its own picture: Rubble, the Door, the Last Block (ask G1-seam-pictures)", () => {
    const panels = (slots: readonly (readonly { readonly panel: string }[])[] | undefined) => [...new Set((slots ?? []).flatMap((s) => s.map((x) => x.panel)))];
    const [a1, a2, a3] = game.content.acts;
    expect([panels(a1!.closing), panels(a2!.closing), panels(a3!.ending)]).toEqual([["panel/rubble"], ["panel/the_door"], ["panel/the_last_block"]]);
    expect([panels(a2!.opening), panels(a3!.opening)]).toEqual([["scene/a2.open"], ["scene/a3.open"]]);
  });

  it("the ending shows a picture for each keeper's thing the kit holds, and none for one it lacks", () => {
    const run = initialRun(game, { seed: seed(1), difficulty: "regular" });
    const says = (flags: readonly string[]) => endingPanels(game, { ...run, act: 3, flags: flags as never }).flatMap((p) => p.lines.map((l) => l.says));
    const bare = says([]);
    expect(bare[0]).toBe("You climb back up to his door with the keystone.");
    expect(bare.at(-1)).toBe("That night, nothing comes up out of the ground.");
    expect(bare).not.toContain("The menders' bucket sits by the step.");
    const kept = says([KIT.dew, KIT.warmth]);
    expect(kept.filter((l) => !bare.includes(l))).toEqual(["The menders' bucket sits by the step.", "His shield leans by the bunk."]);
  });

  it("the text game names the stops by the map's words and the harder way's pay, with no lead", () => {
    const text = renderObservation(observe(game, boardAt(7, 1, (map) => map.stops.find((x) => x.row === 0)!.id, 2)));
    expect(text).toMatch(/^Map \(7 rows/m);
    // A3 r1 (the pool's offers, synthesis 6): a harder fight offers a keepsake too (economy `eliteRelicOffer` 1).
    expect(text).toMatch(/Ahead: .*Hard fight, \d+ gold, a keepsake, a card and \d+ bluesilver ore/);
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
  it("the run opens on the first morning's choice, before any fight: the three seeds in order, at the starter's tier", () => {
    for (const difficulty of ["regular", "hard"] as const) {
      const s = newRun(game, { seed: seed(4), difficulty });
      if (s.screen.screen !== "reward") throw new Error(`${difficulty}: the run did not open on its first choice`);
      expect(s.screen.opening).toBe(true);
      const choice = s.screen.queue[0]!;
      expect(choice).toEqual({ choice: "card", options: SEEDS.flatMap((x) => x.cards).map((k) => ({ card: kindId(k), tier: foundTier(game) })), opening: true });
    }
  });
});
