// The act's map of branching paths (src/run/map.ts): what its generator promises, each held over many seeds, and each
// promise's check shown failing on a map planted to break it.

import { describe, expect, it } from "vitest";
import type { CaseDef, Game, MapRules, MapState, MapStop } from "../../src/index.ts";
import { LAST_STOP } from "../../src/content.ts";
import { dealOnEntry, mapFaults, mapView, makeMap, minForks, nextStops, routeMeasure, rowOf, spacingOf, waitsAt } from "../../src/run/map.ts";
import { initialRun } from "../../src/run/new-run.ts";
import { enemyId, seed } from "../../src/ids.ts";
import { mkAct, mkCase, world } from "./world.ts";

const KINDS: MapRules["kinds"] = {
  fight: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 5 },
  elite: { does: { does: "fight", tier: "elite" }, word: "Elite fight", weight: 2 },
  rest: { does: { does: "rest" }, word: "Rest", weight: 2 },
  shop: { does: { does: "fence" }, word: "Shop", weight: 1 },
  study: { does: { does: "study" }, word: "Study", weight: 1 },
};

const RULES: MapRules = { kinds: KINDS, last: { word: "Last fight" }, rows: 6, width: [2, 4] };

/** The test world with a map, and a few more plain fights so a pool deals more than one. */
function mapGame(rules: MapRules): Game {
  const g = world({ cases: [mkCase("n1"), mkCase("n2"), mkCase("n3")] });
  return { ...g, content: { ...g.content, map: rules } };
}

const mapOf = (game: Game, s: number): MapState => makeMap(game, initialRun(game, { seed: seed(s), difficulty: "regular" }));

/** The rule sets the properties are held under: the defaults, a long and wide act, a narrow one with a spine stop, a game's own spacing. */
const SETS: readonly (readonly [string, MapRules])[] = [
  ["defaults", RULES],
  ["long and wide", { ...RULES, rows: 12, width: [2, 5] }],
  ["narrow, with a stop every path runs through", { ...RULES, rows: 8, width: [2, 3], spacing: { through: { 4: "rest" } } }],
  ["the game's own spacing", { ...RULES, rows: 7, spacing: { first: ["fight", "shop"], notTwice: ["elite"], from: { elite: 1 } } }],
  ["a last fork that is a choice", { ...RULES, rows: 7, spacing: { beforeLast: ["rest", "shop", "study"], lastFork: "rest" }, counts: { shop: { least: 1, most: 3 } } }],
];

const SEEDS = Array.from({ length: 300 }, (_, i) => i * 7919 + 1);

/** Where a drawing puts a stop (the shell's RunMap): its place along its row, its row down the page. */
function drawnAt(map: MapState, s: MapStop): { readonly x: number; readonly y: number } {
  const row = rowOf(map, s.row);
  return { x: (row.indexOf(s) + 1) / (row.length + 1), y: s.row };
}

/** Whether two segments cross at a point inside both (sharing an end is not a crossing). */
function cross(a: { x: number; y: number }, b: { x: number; y: number }, c: { x: number; y: number }, d: { x: number; y: number }): boolean {
  const side = (p: { x: number; y: number }, q: { x: number; y: number }, r: { x: number; y: number }) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
  const same = (p: { x: number; y: number }, q: { x: number; y: number }) => p.x === q.x && p.y === q.y;
  if (same(a, c) || same(a, d) || same(b, c) || same(b, d)) return false;
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}

describe("the generator's promises, over many seeds", () => {
  for (const [name, rules] of SETS) {
    describe(name, () => {
      const game = mapGame(rules);
      const maps = SEEDS.map((s) => mapOf(game, s));

      it("keeps every promise and the game's spacing (mapFaults finds nothing)", () => {
        const broken = maps.flatMap((m, i) => mapFaults(game, m).map((f) => `seed ${SEEDS[i]}: ${f}`));
        expect(broken).toEqual([]);
      });

      it("is the same map for the same seed, and not one map for every seed", () => {
        expect(SEEDS.slice(0, 20).map((s) => mapOf(game, s))).toEqual(maps.slice(0, 20));
        expect(new Set(maps.map((m) => JSON.stringify(m.stops))).size).toBeGreaterThan(SEEDS.length / 2);
      });

      it("reaches every stop from the start, and every stop reaches the last fight (walked independently)", () => {
        for (const m of maps) {
          const byId = new Map(m.stops.map((s) => [s.id, s]));
          const seen = new Set<string>();
          const todo = nextStops({ stops: m.stops, at: null }).map((s) => s.id);
          while (todo.length > 0) {
            const id = todo.pop()!;
            if (seen.has(id)) continue;
            seen.add(id);
            todo.push(...byId.get(id)!.to);
          }
          expect(seen.size).toBe(m.stops.length);
          const last = m.stops.filter((s) => s.kind === LAST_STOP);
          expect(last).toHaveLength(1);
          for (const s of m.stops) {
            let at: MapStop = s;
            while (at.to.length > 0) at = byId.get(at.to[0]!)!;
            expect(at.id).toBe(last[0]!.id);
          }
        }
      });

      it("draws with no two paths crossing, stops placed along their rows as the shell's map places them", () => {
        for (const m of maps) {
          const byId = new Map(m.stops.map((s) => [s.id, s]));
          const segs = m.stops.flatMap((s) => s.to.map((t) => [drawnAt(m, s), drawnAt(m, byId.get(t)!)] as const));
          for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) expect(cross(segs[i]![0], segs[i]![1], segs[j]![0], segs[j]![1])).toBe(false);
        }
      });

      it("offers real choices: every route meets a fork every three rows and a fork between kinds", () => {
        for (const m of maps) {
          const r = routeMeasure(m);
          expect(r.forks).toBeGreaterThanOrEqual(minForks(rules.rows));
          expect(r.kindForks).toBeGreaterThanOrEqual(1);
          expect(r.routes).toBeGreaterThanOrEqual(2);
        }
      });

      it("holds the spacing along every path (walked independently)", () => {
        const sp = spacingOf(rules);
        for (const m of maps) {
          const byId = new Map(m.stops.map((s) => [s.id, s]));
          for (const s of m.stops) {
            if (s.kind === LAST_STOP) continue;
            for (const t of s.to) if (sp.notTwice.includes(s.kind)) expect(byId.get(t)!.kind, `${s.id}>${t}`).not.toBe(s.kind);
            expect(sp.from[s.kind] ?? 0).toBeLessThanOrEqual(s.row);
          }
          const through = sp.through;
          for (const [row, kind] of Object.entries(through)) expect(rowOf(m, Number(row)).map((s) => s.kind)).toEqual([kind]);
          if (through[0] === undefined) for (const s of rowOf(m, 0)) expect(sp.first).toContain(s.kind);
          if (through[rules.rows - 1] === undefined && sp.beforeLast.length > 0) for (const s of rowOf(m, rules.rows - 1)) expect(sp.beforeLast).toContain(s.kind);
        }
      });
    });
  }

  it("deals each fight a case of its own tier, every case of a pool before one comes again", () => {
    const game = mapGame(RULES);
    for (const s of SEEDS.slice(0, 50)) {
      const m = mapOf(game, s);
      const fights = m.stops.filter((x) => x.kind === "fight").map((x) => x.case!);
      for (const c of fights) expect(game.content.cases[c]!.tier).toBe("normal");
      for (const x of m.stops.filter((y) => y.kind === "elite")) expect(game.content.cases[x.case!]!.tier).toBe("elite");
      const pool = Object.values(game.content.cases).filter((c) => c.tier === "normal" && c.act === 1).length;
      expect(new Set(fights.slice(0, pool)).size).toBe(Math.min(pool, fights.length));
    }
  });
});

// MapSpacing.lastFork (Mothlight's road, 2026-12-22): a row of nothing but rests before the last fight made its fork a
// choice between the same thing twice.
describe("MapSpacing.lastFork: the last fork is a choice", () => {
  const rules = (lastFork: boolean): MapRules => ({ ...RULES, rows: 7, spacing: { beforeLast: ["rest", "shop", "study"], ...(lastFork ? { lastFork: "rest" } : {}) } });
  const ends = (m: MapState) => rowOf(m, 5).map((s) => ({ id: s.id, kinds: s.to.map((t) => m.stops.find((x) => x.id === t)!.kind) }));
  const holds = (m: MapState) => ends(m).every(({ kinds }) => kinds.includes("rest") && (kinds.length === 1 || new Set(kinds).size > 1));

  it("every way can still end on the kind it names, and every fork there leads to something else as well", () => {
    for (const s of SEEDS) expect(holds(mapOf(mapGame(rules(true)), s)), `seed ${s}`).toBe(true);
    expect(SEEDS.filter((s) => !holds(mapOf(mapGame(rules(false)), s))).length).toBeGreaterThan(SEEDS.length / 4);
  });

  it("names a stop that leads to none of the kind, and one that leads to nothing else", () => {
    const game = mapGame(rules(true));
    const m = SEEDS.map((s) => mapOf(game, s)).find((x) => ends(x).some(({ kinds }) => kinds.length > 1))!;
    const row = (kind: string): MapState => ({ ...m, stops: m.stops.map((s) => (s.row === 6 ? { ...s, kind, case: null } : s)) });
    const fork = ends(m).find(({ kinds }) => kinds.length > 1)!;
    expect(mapFaults(game, row("shop"))).toContain(`${fork.id} leads to no rest before the last fight`);
    expect(mapFaults(game, row("rest"))).toContain(`${fork.id} leads to nothing but rest before the last fight`);
  });
});

// MapSpacing.forks (Mothlight, 2026-12-24): of 200 beginners the second room of Act 2 ended 45 of the 85 who came to it, with
// no way to health before it.
describe("MapSpacing.forks: a kind every way can turn to on an early row, in the acts it names", () => {
  const inAct = (act: 1 | 2): Game => mapGame({ ...RULES, rows: 7, spacing: { from: { rest: 4 }, forks: [{ row: 1, kind: "rest", acts: [act] }] } });
  const game = inAct(1), other = inAct(2);
  const ends = (m: MapState) => rowOf(m, 0).map((s) => s.to.map((t) => m.stops.find((x) => x.id === t)!.kind));

  it("each stop before the row leads to one and to something else, before the row the kind stands from, and no other act has it", () => {
    for (const s of SEEDS) {
      const m = mapOf(game, s);
      expect(mapFaults(game, m), `seed ${s}`).toEqual([]);
      expect(ends(m).every((k) => k.includes("rest") && (k.length === 1 || new Set(k).size > 1)), `seed ${s}`).toBe(true);
      expect(m.stops.filter((x) => x.kind === "rest" && (x.row === 2 || x.row === 3)), `seed ${s}`).toEqual([]);
      expect(rowOf(mapOf(other, s), 1).some((x) => x.kind === "rest"), `seed ${s}`).toBe(false);
    }
  });

  it("names a stop that leads to none of the kind", () => {
    const m = mapOf(game, 1), bare = { ...m, stops: m.stops.map((s) => (s.row === 1 ? { ...s, kind: "shop", case: null } : s)) };
    expect(mapFaults(game, bare)).toContain("1a leads to no rest on row 2");
  });
});

/** Every case a road meets twice, over every road of the map (stops bound as the map was made). */
function roadRepeats(m: MapState): string[] {
  const byId = new Map(m.stops.map((s) => [s.id, s]));
  const out: string[] = [];
  const walk = (s: MapStop, met: ReadonlySet<string>): void => {
    if (s.case !== null && met.has(s.case)) out.push(`${s.id} holds ${s.case} again`);
    const now = s.case === null ? met : new Set([...met, s.case]);
    for (const t of s.to) walk(byId.get(t)!, now);
  };
  for (const s of rowOf(m, 0)) walk(s, new Set());
  return out;
}

// MapRules.once (only-skating T4 fixer, 2026-12-13; B5.27-map-made): a road meets each fight once in an act where the
// pool allows. Five plain fights over six rows: a pool dealt row by row comes round again on one road.
describe("MapRules.once: a road meets each fight once", () => {
  const pool = ["n1", "n2", "n3", "n4", "n5"].map((x) => mkCase(x));
  const five = (rules: MapRules): Game => {
    const g = world({ cases: pool });
    return { ...g, content: { ...g.content, map: rules } };
  };
  const rules: MapRules = { ...RULES, kinds: { ...KINDS, fight: { ...KINDS["fight"]!, does: { does: "fight", tier: "normal", cases: pool.map((c) => c.id) } } }, rows: 6, width: [2, 3], spacing: { first: ["fight"], notTwice: ["elite", "rest", "shop", "study"], from: { fight: 0, elite: 2, rest: 2, shop: 1, study: 1 } } };
  const seeds = SEEDS.slice(0, 120);

  it("without it a road meets a fight twice on most maps; with it on none, and every map keeps its other promises", () => {
    const loose = five(rules);
    expect(seeds.filter((s) => roadRepeats(mapOf(loose, s)).length > 0).length).toBeGreaterThan(seeds.length / 2);
    const once = five({ ...rules, once: true });
    for (const s of seeds) {
      const m = mapOf(once, s);
      expect(roadRepeats(m), `seed ${s}`).toEqual([]);
      expect(mapFaults(once, m), `seed ${s}`).toEqual([]);
    }
  });

  it("names a road that meets one fight twice", () => {
    const once = five({ ...rules, once: true });
    const m = mapOf(once, 1);
    const a = rowOf(m, 1)[0]!;
    const b = m.stops.find((x) => x.id === a.to[0])!;
    const kase = m.stops.find((x) => x.case !== null && x.kind === "fight")!.case;
    const planted: MapState = { ...m, stops: m.stops.map((x) => (x.id === a.id || x.id === b.id ? { ...x, kind: "fight", case: kase } : x)) };
    expect(mapFaults(once, planted)).toContain(`${b.id} holds ${kase}, which a road to it has met already`);
    expect(mapFaults(five(rules), planted).some((f) => f.includes("has met already"))).toBe(false);
  });

  it("a fight dealt as it is entered from a pool a bound kind shares deals none the road took or holds ahead", () => {
    const kinds: MapRules["kinds"] = { ...KINDS, fight: { does: { does: "fight", tier: "normal", cases: ["n1", "n2", "n3"].map((x) => mkCase(x).id) }, word: "Fight", weight: 5 }, again: { does: { does: "fight", tier: "normal", cases: ["n1", "n2", "n3"].map((x) => mkCase(x).id) }, word: "Fight", weight: 0, dealt: "entered" } };
    const g = five({ ...RULES, kinds });
    const run = initialRun(g, { seed: seed(1), difficulty: "regular" });
    // A road of three: a fight holding n1, then the stop dealt as entered, then a fight holding n2.
    const stops: MapStop[] = [
      { id: "1a", row: 0, col: 0, kind: "fight", case: mkCase("n1").id, to: ["2a"] },
      { id: "2a", row: 1, col: 0, kind: "again", case: null, to: ["3a"] },
      { id: "3a", row: 2, col: 0, kind: "fight", case: mkCase("n2").id, to: ["4a"] },
      { id: "4a", row: 3, col: 0, kind: LAST_STOP, case: null, to: [] },
    ];
    const m: MapState = { act: 1, stops, at: "2a", taken: ["1a", "2a"], passed: [] };
    expect(dealOnEntry(g, run, m, stops[1]!)).toBe(mkCase("n3").id);
  });
});

// MapRules.apart: a reader of one page saw the same fight on two stops of a row, and met the same room twice running
// under two names.
describe("MapRules.apart: no fight stands beside or right after one with the same foes", () => {
  const room = (id: string, enemies: number): CaseDef => ({ ...mkCase(id), enemies: Array.from({ length: enemies }, () => ({ enemy: enemyId("goon"), cast: null, ownStep: null })) });
  // Six cases of four rooms: n1 and n5 are one room under two names, and so are n2 and n6.
  const pool = [room("n1", 1), room("n2", 2), room("n3", 3), room("n4", 4), room("n5", 1), room("n6", 2)];
  const foes = (c: string | null) => pool.find((x) => x.id === c)?.enemies.length ?? null;
  const rules: MapRules = { ...RULES, kinds: { ...KINDS, fight: { ...KINDS["fight"]!, does: { does: "fight", tier: "normal", cases: pool.map((c) => c.id) } } }, rows: 6, width: [2, 3], spacing: { first: ["fight"], notTwice: ["elite", "rest", "shop", "study"], from: { fight: 0, elite: 2, rest: 2, shop: 1, study: 1 } } };
  const of = (r: MapRules): Game => {
    const g = world({ cases: pool });
    return { ...g, content: { ...g.content, map: r } };
  };
  /** Pairs of plain fights with one room: on a row, or one after the other on a road past stops that are no fight. */
  const repeats = (m: MapState): string[] => {
    const byId = new Map(m.stops.map((s) => [s.id, s]));
    const next = (id: string): MapStop[] => byId.get(id)!.to.flatMap((t) => (byId.get(t)!.case === null ? next(t) : [byId.get(t)!]));
    return m.stops.flatMap((s) => (foes(s.case) === null ? [] : [...rowOf(m, s.row).filter((x) => x.col > s.col), ...next(s.id)].filter((x) => foes(x.case) === foes(s.case)).map((x) => `${s.id} ${x.id}`)));
  };

  it("without it most maps show one; with it none, and every map keeps its other promises", () => {
    const seeds = SEEDS.slice(0, 120);
    expect(seeds.filter((s) => repeats(mapOf(of(rules), s)).length > 0).length).toBeGreaterThan(seeds.length / 2);
    const g = of({ ...rules, apart: true });
    for (const s of seeds) {
      const m = mapOf(g, s);
      expect(repeats(m), `seed ${s}`).toEqual([]);
      expect(mapFaults(g, m), `seed ${s}`).toEqual([]);
    }
  });

  it("a fight dealt as it is entered has not the foes just fought, nor those beside it or next on its road", () => {
    const g = of({ ...rules, apart: true, kinds: { ...rules.kinds, again: { does: { does: "fight", tier: "normal", cases: pool.map((c) => c.id) }, word: "Fight", weight: 0, dealt: "entered" } } });
    const stops: MapStop[] = [
      { id: "1a", row: 0, col: 0, kind: "fight", case: pool[0]!.id, to: ["2a", "2b"] },
      { id: "2a", row: 1, col: 0, kind: "again", case: null, to: ["3a"] },
      { id: "2b", row: 1, col: 1, kind: "fight", case: pool[1]!.id, to: ["3a"] },
      { id: "3a", row: 2, col: 0, kind: "fight", case: pool[2]!.id, to: ["4a"] },
      { id: "4a", row: 3, col: 0, kind: LAST_STOP, case: null, to: [] },
    ];
    for (let n = 1; n <= 20; n++) {
      const run = initialRun(g, { seed: seed(n), difficulty: "regular" });
      expect(dealOnEntry(g, run, { act: 1, stops, at: "2a", taken: ["1a", "2a"], passed: [] }, stops[1]!), `seed ${n}`).toBe(pool[3]!.id);
    }
  });
});

describe('MapRules.apart "foe": no foe of a fight comes again in the next on a road', () => {
  // Ask classic, 2026-12-23: Moult's Heap came alone and then beside a Widow, two line-ups and one beast twice running.
  const room = (id: string, ...foes: string[]): CaseDef => ({ ...mkCase(id), enemies: foes.map((f) => ({ enemy: enemyId(f), cast: null, ownStep: null })) });
  const pool = [room("n1", "heap"), room("n2", "heap", "widow"), room("n3", "crab"), room("n4", "crab", "gull"), room("n5", "eel"), room("n6", "eel", "eel")];
  const rules: MapRules = { ...RULES, kinds: { ...KINDS, fight: { ...KINDS["fight"]!, does: { does: "fight", tier: "normal", cases: pool.map((c) => c.id) } } }, rows: 6, width: [2, 3], spacing: { first: ["fight"], notTwice: ["elite", "rest", "shop", "study"], from: { fight: 0, elite: 2, rest: 2, shop: 1, study: 1 } } };
  const of = (r: MapRules): Game => {
    const g = world({ cases: pool });
    return { ...g, content: { ...g.content, map: r } };
  };
  const foes = (c: string | null): string[] => pool.find((x) => x.id === c)?.enemies.map((e) => e.enemy as string) ?? [];
  const twice = (m: MapState): string[] => {
    const byId = new Map(m.stops.map((s) => [s.id, s]));
    const next = (id: string): MapStop[] => byId.get(id)!.to.flatMap((t) => (byId.get(t)!.case === null ? next(t) : [byId.get(t)!]));
    return m.stops.filter((s) => s.case !== null).flatMap((s) => next(s.id).filter((x) => foes(x.case).some((f) => foes(s.case).includes(f))).map((x) => `${s.id} ${x.id}`));
  };

  it("where `true` lets one beast come twice running in two line-ups", () => {
    const seeds = SEEDS.slice(0, 80);
    expect(seeds.filter((s) => twice(mapOf(of({ ...rules, apart: true }), s)).length > 0).length).toBeGreaterThan(0);
    const g = of({ ...rules, apart: "foe" });
    for (const s of seeds) {
      const m = mapOf(g, s);
      expect(twice(m), `seed ${s}`).toEqual([]);
      expect(mapFaults(g, m), `seed ${s}`).toEqual([]);
    }
  });

  it("and a fight dealt as it is entered keeps to it", () => {
    const g = of({ ...rules, apart: "foe", kinds: { ...rules.kinds, again: { does: { does: "fight", tier: "normal", cases: pool.slice(0, 5).map((c) => c.id) }, word: "Fight", weight: 0, dealt: "entered" } } });
    const stops: MapStop[] = [
      { id: "1a", row: 0, col: 0, kind: "fight", case: pool[0]!.id, to: ["2a"] },
      { id: "2a", row: 1, col: 0, kind: "again", case: null, to: ["3a"] },
      { id: "3a", row: 2, col: 0, kind: "fight", case: pool[2]!.id, to: ["4a"] },
      { id: "4a", row: 3, col: 0, kind: LAST_STOP, case: null, to: [] },
    ];
    for (let n = 1; n <= 20; n++) {
      const run = initialRun(g, { seed: seed(n), difficulty: "regular" });
      expect(dealOnEntry(g, run, { act: 1, stops, at: "2a", taken: ["1a", "2a"], passed: [] }, stops[1]!), `seed ${n}`).toBe(pool[4]!.id);
    }
  });
});

describe("a kind declared only for a row every path runs through", () => {
  it("stands there though it is never drawn elsewhere (weight 0), with its own pool", () => {
    // HP-A: a game's spine stop (a cold open, a midpoint) is a kind of its own, weight 0 so no other row draws it; the
    // generator threw "weights sum to 0" on it.
    const game = mapGame({ ...RULES, rows: 8, kinds: { ...KINDS, spine: { does: { does: "fight", tier: "normal", cases: ["n3" as never] }, word: "Fight", weight: 0 } }, spacing: { through: { 0: "spine", 4: "spine" } } });
    for (const s of SEEDS.slice(0, 100)) {
      const m = mapOf(game, s);
      expect(mapFaults(game, m)).toEqual([]);
      expect([rowOf(m, 0), rowOf(m, 4)].map((r) => r.map((x) => [x.kind, x.case]))).toEqual([[["spine", "n3"]], [["spine", "n3"]]]);
      expect(m.stops.filter((x) => x.kind === "spine")).toHaveLength(2);
    }
  });
});

describe("each promise's check fails a map planted to break it", () => {
  const game = mapGame(RULES);
  const base = mapOf(game, 1);
  const edit = (f: (stops: MapStop[]) => MapStop[]): MapState => ({ ...base, stops: f(base.stops.map((s) => ({ ...s, to: [...s.to] }))) });

  it("a stop no path reaches", () => {
    const row1 = rowOf(base, 1);
    const cut = row1[row1.length - 1]!.id;
    const planted = edit((stops) => stops.map((s) => (s.row === 0 ? { ...s, to: s.to.filter((t) => t !== cut).length > 0 ? s.to.filter((t) => t !== cut) : [row1[0]!.id] } : s)));
    expect(mapFaults(game, planted)).toContain(`${cut} cannot be reached`);
  });

  it("two paths that cross", () => {
    const row0 = rowOf(base, 0);
    const row1 = rowOf(base, 1);
    const planted = edit((stops) => stops.map((s) => (s.id === row0[0]!.id ? { ...s, to: [row1[row1.length - 1]!.id] } : s.id === row0[row0.length - 1]!.id ? { ...s, to: [row1[0]!.id] } : s)));
    expect(mapFaults(game, planted).some((f) => f.includes("cross"))).toBe(true);
  });

  it("two harder fights in a row", () => {
    const row2 = rowOf(base, 2);
    const s = row2[0]!;
    const planted = edit((stops) => stops.map((x) => (x.id === s.id || x.id === s.to[0] ? { ...x, kind: "elite" } : x)));
    expect(mapFaults(game, planted).some((f) => f.includes("two in a row"))).toBe(true);
  });

  it("a map that is one line", () => {
    const line: MapStop[] = [];
    for (let r = 0; r < RULES.rows; r++) line.push({ id: `${r + 1}a`, row: r, col: 0, kind: r === RULES.rows - 1 ? "rest" : "fight", case: r === RULES.rows - 1 ? null : base.stops.find((s) => s.kind === "fight")!.case, to: [r + 1 < RULES.rows ? `${r + 2}a` : `${RULES.rows + 1}a`] });
    line.push({ id: `${RULES.rows + 1}a`, row: RULES.rows, col: 0, kind: LAST_STOP, case: null, to: [] });
    const faults = mapFaults(game, { ...base, stops: line });
    expect(faults.some((f) => f.includes("forks, fewer than"))).toBe(true);
    expect(faults).toContain("a route meets no fork whose ways on differ in kind");
  });

  it("a first row that is not plain fights, and no rest before the last fight", () => {
    const planted = edit((stops) => stops.map((s) => (s.row === 0 ? { ...s, kind: "shop", case: null } : s.row === RULES.rows - 1 ? { ...s, kind: "fight", case: base.stops.find((x) => x.kind === "fight")!.case } : s)));
    const faults = mapFaults(game, planted);
    expect(faults.some((f) => f.includes("in the first row"))).toBe(true);
    expect(faults.some((f) => f.includes("before the last fight"))).toBe(true);
  });
});

// delve ADDENDUM 10 item 7 (2026-12-19): a stop that is the one way on waits for the player's press where the game says
// so (`MapRules.waits`): the act's last fight, and a rest that would mend nothing. Absent, nothing waits.
describe("the stops that wait (MapRules.waits)", () => {
  const stop = (kind: string): MapStop => ({ id: "s", row: 1, col: 0, kind, case: null, to: [] }) as unknown as MapStop;
  const run = (hp: number) => ({ ...initialRun(mapGame(RULES), { seed: seed(1), difficulty: "regular" }), hp, maxHp: 50 });

  it("waits at the last fight and at a rest that would mend nothing, where the game says so", () => {
    const game = mapGame({ ...RULES, waits: ["last", "idle"] });
    expect(waitsAt(game, run(50), stop(LAST_STOP))).toBe(true);
    expect(waitsAt(game, run(50), stop("rest"))).toBe(true);
    expect(waitsAt(game, run(20), stop("rest"))).toBe(false);
    expect(waitsAt(game, run(50), stop("fight"))).toBe(false);
    expect(waitsAt(game, run(50), stop("shop"))).toBe(false);
  });

  it("waits nowhere where the game does not say so", () => {
    const game = mapGame(RULES);
    for (const kind of [LAST_STOP, "rest", "fight"]) expect(waitsAt(game, run(50), stop(kind)), kind).toBe(false);
    expect(waitsAt(mapGame({ ...RULES, waits: ["last"] }), run(50), stop("rest"))).toBe(false);
  });

  // beast LN676 (2026-12-20): with only one way on, the run walked into the next room without showing the map. "rooms":
  // every stop that is the one way on once the player has stood on a stop of the act; the act's first is still taken.
  it("waits at every stop after the act's first where the game says rooms", () => {
    const game = mapGame({ ...RULES, waits: ["rooms"] });
    const on = (at: string | null) => ({ ...run(20), map: { ...mapOf(game, 1), at } }) as unknown as ReturnType<typeof run>;
    for (const kind of [LAST_STOP, "rest", "fight", "shop", "elite"]) expect(waitsAt(game, on("s0"), stop(kind)), kind).toBe(true);
    for (const kind of [LAST_STOP, "fight"]) expect(waitsAt(game, on(null), stop(kind)), `${kind}, the act's first`).toBe(false);
  });

  // Regression (2026-12-23): told by the act's number, the wait held a run that opens in Act 2 on a fight of its own
  // (last-train's Slag Run) on its map, with no fight on the page.
  it("waits at the first stop of an act come to from another where the game says acts, and never at a run's first", () => {
    const game = mapGame({ ...RULES, waits: ["acts"] });
    const on = (act: 1 | 2, at: string | null, closed: readonly string[]) => ({ ...run(20), act, closed, map: { ...mapOf(game, 1), at } }) as unknown as ReturnType<typeof run>;
    expect(waitsAt(game, on(2, null, ["c"]), stop("fight"))).toBe(true);
    expect(waitsAt(game, on(1, null, []), stop("fight")), "the run's first").toBe(false);
    expect(waitsAt(game, on(2, null, []), stop("fight")), "the first of a run opened in Act 2").toBe(false);
    expect(waitsAt(game, on(2, "s0", ["c"]), stop("fight")), "a stop after the first").toBe(false);
  });
});

// delve ADDENDUM-12 part 1 (2026-12-19; LN541): the last act's boss wins the run and pays nothing (rule 102), so its stop
// promises nothing; an earlier act's last fight still says its tier's gold, as a range where the game gives one.
describe("what the last fight's stop promises", () => {
  const twoActs = (gold: Game["content"]["economy"]["gold"]): Game => {
    const g = world({ cases: [mkCase("boss2", { tier: "boss" })], acts: [mkAct({ act: 1 }), mkAct({ act: 2, boss: "boss2" })], economy: { gold } });
    return { ...g, content: { ...g.content, map: RULES } };
  };
  const lastOf = (game: Game, act: 1 | 2) => {
    const run = { ...initialRun(game, { seed: seed(3), difficulty: "regular" }), act };
    const v = mapView(game, { ...run, map: makeMap(game, run, act) })!;
    return v.stops.find((s) => s.kind === LAST_STOP)!;
  };

  it("says an earlier act's boss gold as its range, and nothing for the last act's", () => {
    const game = twoActs({ normal: { min: 10, max: 20 }, elite: { min: 25, max: 35 }, boss: { min: 95, max: 105 } });
    const first = lastOf(game, 1);
    expect(first.says).toMatch(/^95 to 105 gold/);
    expect(first.pays).toMatchObject({ gold: 100, goldRange: { min: 95, max: 105 } });
    const last = lastOf(game, 2);
    expect(last.says).toBe("");
    expect(last.pays).toEqual({ gold: 0, relic: false, card: false, takes: [] });
  });

  it("promises nothing at the last act's boss with flat gold too", () => {
    expect(lastOf(twoActs({ normal: 15, elite: 30, boss: 100 }), 2).says).toBe("");
  });
});
