// Act 1's plan of the Site (content/map.ts `PLAN`, content/fights.ts' pieces; synthesis 12.6, story 6.1 to 7.1), made by
// the core on many dev seeds as `content.map-made` reads it at the gate: no fault of its own, every stop on a way to the
// last fight, a real choice on every route, and every kind on the maps of most runs. Then each part of the plan as the
// bible writes it: the spine, the spacing, the three Hard rooms, the pieces each kind deals, the scenes by row, and the
// eight measured fights. Maps only, on the harness's scaffold with this plan and its pieces, so the test reads this
// unit's data alone: whole runs through the plan are the pack's tests (pack.test.ts), and the gate reads the pack.

import { describe, expect, it } from "vitest";
import type { CaseDef, Game, MapState } from "../../../packages/core/src/index.ts";
import { LAST_STOP, indexById, initialRun, kindPools, makeMap, mapFaults, mapView, minForks, rowOf, seed } from "../../../packages/core/src/index.ts";
import { seedsOf } from "../../../packages/sim/src/seeds.ts";
import { LIMITS } from "../../../harness/targets.ts";
import { leastChoice, strandedStops, unmetRules } from "../../../harness/checks/content/map-made.check.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { story } from "../bible/story.ts";
import type { ThingKey } from "../content/keys.ts";
import { FIGHT_KEYS, FIGHT_TIERS, THING_KEYS, fightId, thingId } from "../content/keys.ts";
import { BOSS, CASES, COLD_OPENS, FLAGS, FOLLOWS, HARD, HOST, LOOSE, OWN_ROWS, PIECES, hidersOf, pieceCaseId } from "../content/fights.ts";
import { PEOPLE, PLAN, SCENES } from "../content/map.ts";

/** Act 1 on this plan: its cases, flags, people and map, and the act's cold opens and boss from the pieces. */
const game: Game = {
  ...scaffold,
  content: {
    ...scaffold.content,
    cases: indexById(CASES),
    flags: indexById(FLAGS),
    people: indexById(PEOPLE),
    acts: [{ ...scaffold.content.acts[0], act: 1, coldOpens: COLD_OPENS, boss: { variants: [], fallback: BOSS } }],
    map: PLAN,
  },
};

const SEEDS = seedsOf("dev", 300);
const mapOf = (n: number): MapState => makeMap(game, initialRun(game, { seed: seed(n), difficulty: "regular" }), 1);
const MAPS: readonly (readonly [number, MapState])[] = SEEDS.map((n) => [n, mapOf(n)]);
const caseOf = (id: string): CaseDef => CASES.find((c) => c.id === id)!;

/** How many routes from the start reach each stop. */
function routesTo(map: MapState): Map<string, number> {
  const n = new Map<string, number>();
  for (const s of [...map.stops].sort((a, b) => a.row - b.row)) {
    if (s.row === 0) n.set(s.id, 1);
    for (const t of s.to) n.set(t, (n.get(t) ?? 0) + (n.get(s.id) ?? 0));
  }
  return n;
}

describe("Act 1's plan is made on every dev seed", () => {
  it("with no fault of its own, every stop on a way to the last fight, and a real choice on every route", () => {
    for (const [n, map] of MAPS) {
      expect(mapFaults(game, map), `seed ${n}`).toEqual([]);
      expect(strandedStops(map), `seed ${n}`).toEqual([]);
      const choice = leastChoice(map);
      expect(choice.forks, `seed ${n}`).toBeGreaterThanOrEqual(minForks(PLAN.rows));
      expect(choice.kindForks, `seed ${n}`).toBeGreaterThanOrEqual(1);
    }
  });

  // Regression (A1 r1, 2026-12-17): `content.map-made` read seeds 1 and 466 faulty, "a route meets 3 forks, fewer
  // than 4". About one try in six meets this plan, and those two seeds are met first at the core's tries 40 and 52, past
  // its old budget of 40 (core run/map.ts MAP_ATTEMPTS).
  it("with no fault on every seed the gate reads, seeds 1 and 466 among them", () => {
    const gate = Array.from({ length: LIMITS["map.seeds"].value }, (_, i) => i + 1);
    expect(gate).toEqual(expect.arrayContaining([1, 466]));
    const faulty = gate.flatMap((n) => {
      const faults = mapFaults(game, mapOf(n));
      return faults.length === 0 ? [] : [`seed ${n}: ${faults[0]}`];
    });
    expect(faulty).toEqual([]);
  });

  it("asks nothing a run cannot meet: each scene on a row of the act, each follow-up after a piece some stop deals", () => {
    expect(unmetRules(game)).toEqual([]);
  });

  it("puts every kind it names on the maps of most runs", () => {
    const line = LIMITS["map.kind-met"].value;
    for (const k of Object.keys(PLAN.kinds)) {
      const share = MAPS.filter(([, m]) => m.stops.some((s) => s.kind === k)).length / MAPS.length;
      expect(share, k).toBeGreaterThanOrEqual(line);
    }
  });
});

describe("the plan as the bible writes it (story 6.1 to 6.3, synthesis 12.6)", () => {
  it("is eleven rows of three or four rooms, the cold open, the middle room, the last guard post and the Rest row one room each, then the boss", () => {
    for (const [n, map] of MAPS) {
      expect(rowOf(map, 0).map((s) => s.kind), `seed ${n}`).toEqual(["open"]);
      expect(rowOf(map, 5).map((s) => s.kind), `seed ${n}`).toEqual(["middle"]);
      expect(rowOf(map, 9).map((s) => s.kind), `seed ${n}`).toEqual(["post"]);
      expect(rowOf(map, 10).map((s) => s.kind), `seed ${n}`).toEqual(["rest"]);
      expect(rowOf(map, 11).map((s) => s.kind), `seed ${n}`).toEqual([LAST_STOP]);
      for (const r of [1, 2, 3, 4, 6, 7, 8]) expect(rowOf(map, r).length, `seed ${n} row ${r + 1}`).toBeGreaterThanOrEqual(3);
    }
  });

  // T5 r5 triage F5: three or four Rest rooms off the one guard post, each only the way on to the boss, were a chooser
  // with one choice; the Rest row is now where every route meets (story 6.1's table), and its choice is sleep or a page.
  it("gives the Rest row under the stair one bunk room, reached from the last guard post, leading only to the boss", () => {
    for (const [n, map] of MAPS) {
      const row = rowOf(map, 10);
      expect(rowOf(map, 9)[0]!.to, `seed ${n}`).toEqual(row.map((s) => s.id));
      expect(row[0]!.to, `seed ${n}`).toEqual(rowOf(map, 11).map((s) => s.id));
    }
  });

  it("keeps Hard, Rest, Shop and Stores rooms off the bible's rows 2 and 3, and Unknown rooms off its row 1", () => {
    for (const [n, map] of MAPS) {
      for (const r of [1, 2]) for (const s of rowOf(map, r)) expect(["hard", "rest", "shop", "stores"], `seed ${n} ${s.id}`).not.toContain(s.kind);
      for (const s of rowOf(map, 0)) expect(s.kind, `seed ${n} ${s.id}`).not.toBe("odd");
    }
  });

  it("never puts two Hard, Rest, Shop or Stores rooms in a row along a path", () => {
    for (const [n, map] of MAPS) {
      const byId = new Map(map.stops.map((s) => [s.id, s]));
      for (const s of map.stops) if (["hard", "rest", "shop", "stores"].includes(s.kind)) for (const t of s.to) expect(byId.get(t)!.kind, `seed ${n} ${s.id}>${t}`).not.toBe(s.kind);
    }
  });

  it("marks three Hard rooms a floor, on the bible's rows 7 to 9 (LN33), each reached by more than one way (LN39)", () => {
    for (const [n, map] of MAPS) {
      const hard = map.stops.filter((s) => s.kind === "hard");
      expect(hard.length, `seed ${n}`).toBe(3);
      for (const s of hard) expect([6, 7, 8], `seed ${n} ${s.id}`).toContain(s.row);
      const ways = routesTo(map);
      for (const s of hard) expect(ways.get(s.id), `seed ${n} ${s.id}`).toBeGreaterThanOrEqual(2);
      // The three Hard pieces, each once: which to leave for the gate is a choice between them.
      expect(hard.map((s) => s.case).sort(), `seed ${n}`).toEqual([...HARD].sort());
    }
  });

  it("names each kind in the key's plain words, and hides only the Unknown room", () => {
    const words = Object.fromEntries(Object.entries(PLAN.kinds).map(([k, d]) => [k, d.word]));
    // The last guard post is worded Fight, as the cold open and the middle room are; its room is named on the plan (ask
    // T7-post-word: "Guard post" is the trade's talk, on the voice page's list, and a word the key does not have).
    expect(words).toEqual({ fight: "Fight", hard: "Hard fight", odd: "Unknown", stores: "Stores", rest: "Rest", shop: "Shop", open: "Fight", middle: "Fight", post: "Fight" });
    expect([PLAN.last.word, PLAN.unknown]).toEqual(["Boss", "Unknown"]);
    expect(Object.entries(PLAN.kinds).filter(([, d]) => d.hidden === true).map(([k]) => k)).toEqual(["odd"]);
    // T5 r8, looker-first-timer F6: a choice of two (LN319).
    expect(PLAN.kinds["stores"]!.does).toEqual({ does: "prize", relics: 2 });
    expect(Object.entries(PLAN.kinds).filter(([, d]) => d.named === true).map(([k]) => k)).toEqual(["middle", "post"]);
  });

  // 2026-12-12, beast LN125: the bunk room is one kind, sleep or a page, one or the other (story 6.4).
  it("offers sleep or a page at a Rest room, one or the other, as one kind (LN125)", () => {
    expect(PLAN.kinds["rest"]!.does).toEqual({ does: "either", of: ["rest", "study"] });
    const bunks = Object.entries(PLAN.kinds).filter(([, d]) => ["rest", "study", "either"].includes(d.does.does)).map(([k]) => k);
    expect(bunks).toEqual(["rest"]);
  });

  it("says ahead what each Rest room offers, both ways, from the act's start (LN22)", () => {
    for (const [n, map] of MAPS.slice(0, 20)) {
      const run = { ...initialRun(game, { seed: seed(n), difficulty: "regular" }), map };
      const rests = mapView(game, run)!.stops.filter((s) => s.kind === "rest");
      expect(rests.length, `seed ${n}`).toBeGreaterThan(0);
      for (const s of rests) expect(s.says, `seed ${n} ${s.id}`).toMatch(/^heal \d+ at most, or make \d+ cards? better$/);
    }
  });
});

describe("the pieces each kind deals (story 7.1)", () => {
  const pools = kindPools(game, 1, PLAN);

  it("deals the cold opens from three, the middle room and the guard post from one each, and the Hard rooms from the three", () => {
    expect(pools.get("open")).toEqual([fightId("moths"), fightId("guards"), fightId("drain")]);
    expect(COLD_OPENS).toEqual(pools.get("open"));
    expect(pools.get("middle")!.map((c) => caseOf(c).name)).toEqual(["The Night Shift's Lockers"]);
    expect(pools.get("post")!.map((c) => caseOf(c).name)).toEqual(["Cell Nine"]);
    expect(pools.get("hard")!.map((c) => caseOf(c).name)).toEqual(["A Thousand Eyes", "The Hall Monitor", "Side by Side"]);
    expect(caseOf(BOSS).name).toBe("The Counting Man");
  });

  it("deals the pool's nine Fight and seven Unknown pieces as he enters, each no lower than the bible's row for it", () => {
    expect(pools.get("fight")!.map((c) => caseOf(c).name).sort()).toEqual(
      ["The Coat Rack", "The Laundry", "The Drains", "Two Chairs", "The Third Chair", "The Barricade", "The Showers", "A Thousand Crates", "The Gym"].sort(),
    );
    expect(pools.get("odd")!.map((c) => caseOf(c).name).sort()).toEqual(
      ["The Tenant", "The Prize Cupboard", "The Room With No Door", "The Padded Cell", "The Mirror", "One Wish", "Ten Thousand Years"].sort(),
    );
    expect([PLAN.kinds["fight"]!.dealt, PLAN.kinds["odd"]!.dealt, PLAN.kinds["hard"]!.dealt]).toEqual(["entered", "entered", undefined]);
    // Every pool piece of the bible stands from its own row (the bible's row less one), and no other piece has one.
    const pool = story.scenes.filter((s) => s.act === 1 && (s.slot === "pool" || s.slot === "elite" || s.slot === "follow-up"));
    expect(pool.length).toBe(19);
    const byScene = new Map(PIECES.map((p) => [p.scene, pieceCaseId(p)]));
    expect(Object.fromEntries(pool.map((s) => [byScene.get(s.key)!, s.day - 1]))).toEqual(OWN_ROWS);
    expect(PLAN.caseRows).toBe(OWN_ROWS);
    for (const [n, map] of MAPS) for (const s of map.stops) if (s.case !== null) expect(OWN_ROWS[s.case] ?? 0, `seed ${n} ${s.id}`).toBeLessThanOrEqual(s.row);
  });

  it("deals The Third Chair only after Two Chairs", () => {
    expect(FOLLOWS).toEqual({ [pieceCaseId({ key: "third_chair" })]: fightId("chairs") });
    expect(PLAN.follows).toBe(FOLLOWS);
  });

  it("sets a flag only for a Hard room walked past", () => {
    expect(PLAN.passed).toBe(LOOSE);
    expect(Object.keys(LOOSE).sort()).toEqual([...HARD].sort());
    expect(FLAGS.map((f) => f.id).sort()).toEqual(Object.values(LOOSE).sort());
  });
});

describe("Act 1's cases", () => {
  it("are each won by clearing the room, with no step, and built from the probe's eight things", () => {
    const things = new Set(THING_KEYS.map(thingId));
    for (const c of CASES) {
      expect(c.beats, c.id).toEqual([]);
      expect(c.waves, c.id).toEqual([]);
      expect(c.enemies.length, c.id).toBeGreaterThan(0);
      for (const e of c.enemies) expect(things.has(e.enemy), `${c.id} ${e.enemy}`).toBe(true);
    }
    expect(new Set(CASES.map((c) => c.id)).size).toBe(CASES.length);
  });

  it("hold the eight measured fights under keys.ts' ids, with the things and tiers keys.ts writes for them", () => {
    const want: Readonly<Record<string, readonly ThingKey[]>> = {
      moths: ["moth", "moth", "moth"], guards: ["guard", "guard"], drain: ["hands", "hands", "moth"], chairs: ["chair", "chair", "guard"],
      drains: ["rats", "moth"], eyes: ["eyes", "moth"], monitor: ["monitor", "guard"], boss: ["counting", "moth", "moth"],
    };
    for (const k of FIGHT_KEYS) {
      const c = caseOf(fightId(k));
      expect(c, k).toBeDefined();
      expect(c.enemies.map((e) => e.enemy), k).toEqual(want[k]!.map(thingId));
      expect(c.tier, k).toBe(FIGHT_TIERS[k]);
    }
  });

  it("take each name from the bible, its way in from the bible unless its row's scene says it, and its way out", () => {
    for (const p of PIECES) {
      const s = story.scenes.find((x) => x.key === p.scene)!;
      const c = caseOf(pieceCaseId(p));
      expect(c.name).toBe(s.title);
      if (p.kind === "middle" || p.kind === "post") expect(c.opening, p.key).toBeNull();
      else expect(c.opening?.says, p.key).toBe(s.opening!.text);
      if (s.close?.by === "player") expect(c.told, p.key).toBe(s.close.text);
    }
  });

  it("say which of their things hide where the bible hides one: the coat rack, and a thing among a thousand crates", () => {
    const hiding = CASES.filter((c) => hidersOf(c).length > 0);
    expect(hiding.map((c) => c.name)).toEqual(["The Coat Rack", "A Thousand Crates"]);
    for (const c of hiding) for (const e of hidersOf(c)) expect(c.enemies.map((x) => x.enemy), c.id).toContain(e);
    expect(hidersOf(caseOf(fightId("moths")))).toEqual([]);
  });
});

describe("the scenes by row (story 7.1)", () => {
  // A4 r1 (ask T5-gus-early): Gus is met in a scene of his own on the row after the middle room, and the Counting Man's
  // "Ninety." is said on the Rest row, where it had been Cell Nine's close, a line no screen plays.
  it("play Cell One as he comes to the first row he chooses on, Shut Out to the bible's row 3, the middle room's and the guard post's to their rows, the end locker after the middle room and Ninety on the Rest row", () => {
    expect(SCENES.map((s) => [s.id, s.row])).toEqual([
      ["a1-home", 1],
      ["a1-shut-out", 2],
      ["a1-mid", 5],
      ["a1-locker", 6],
      ["a1-late", 9],
      ["a1-ninety", 10],
    ]);
    expect(PLAN.scenes).toBe(SCENES);
  });

  // 2026-12-11, beast LN119: the call is told once, as the intro's third picture; no row's scene says it again.
  it("tell the call nowhere on the plan: it is the intro's third picture, so no row's scene says its lines again", () => {
    const call = story.scenes.find((s) => s.key === "a1-call")!;
    expect(SCENES.map((s) => s.id)).not.toContain("a1-call");
    const said = SCENES.flatMap((s) => s.panels.flatMap((slot) => {
      const says = slot[0].says;
      return says === null ? [] : "who" in says ? [says.says] : says.map((l) => l.says);
    }));
    for (const l of call.lines!) expect(said, l.text).not.toContain(l.text);
  });

  it("say the bible's lines in order, two to a picture, each by its speaker; the middle room's stop before the fight", () => {
    const said = (id: string) => SCENES.find((s) => s.id === id)!.panels.flatMap((slot) => {
      const says = slot[0].says;
      return says === null ? [] : "who" in says ? [says] : [...says];
    });
    const home = story.scenes.find((s) => s.key === "a1-home")!;
    expect(said("a1-home").map((l) => l.says)).toEqual(home.lines!.map((l) => l.text));
    expect(said("a1-home").map((l) => l.who)).toEqual(home.lines!.map((l) => (l.by === "player" ? HOST : { by: "person", person: `beast_${l.by}` })));
    const mid = story.scenes.find((s) => s.key === "a1-mid")!;
    expect(said("a1-mid").map((l) => l.says)).toEqual([mid.opening!.text]);
    for (const s of SCENES) for (const slot of s.panels) expect(slot[0].panel).toBe(`scene/${s.id}`);
  });

  it("name every person who speaks in them", () => {
    expect(PEOPLE.map((p) => [p.id, p.name])).toEqual([
      ["beast_trader", "Nan"],
      ["beast_boss_2", "the Director"],
      ["beast_keeper", "Ruth"],
      ["beast_guard", "Gus"],
    ]);
  });
});
