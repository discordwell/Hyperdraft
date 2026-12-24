// The zine's page (content/map.ts `MAP`; story synthesis 6.1 to 6.3; mechanic synthesis 8), made by the core on dev
// seeds for each act as `content.map-made` reads it at the gate: no fault of its own, every stop on a way to the boss, a
// real choice on every route, and every kind on the maps of most runs. Then the page as the story writes it: the rows,
// the spacing, the hard fights, the pieces each kind deals and the follow-ups, the scenes by row; and the two breaks
// the gate's checks catch, a page with a fault (`content.map-made`) and one whose hard fights never stand beside a
// plain one (`content.board-ways`). Maps only, on the harness's scaffold with this page and the story's fights, so the
// test reads this unit's data alone: whole runs are pack.test.ts's. Act 4 is one road (LN613; content/park.ts), so the
// page's promises are read on the first three.

import { describe, expect, it } from "vitest";
import type { CaseDef, Game, MapRules, MapState } from "../../../packages/core/src/index.ts";
import { LAST_STOP, aheadOf, dealOnEntry, indexById, initialRun, kindPools, makeMap, mapFaults, minForks, rowOf, seed } from "../../../packages/core/src/index.ts";
import { seedsOf } from "../../../packages/sim/src/seeds.ts";
import { LIMITS } from "../../../harness/targets.ts";
import mapMade, { leastChoice, mapCensus, strandedStops, unmetRules } from "../../../packages/lint/src/map-made.ts";
import boardWays from "../../../packages/lint/src/board-ways.ts";
import type { Ctx } from "../../../packages/lint/src/types.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { plan } from "../bible/plan.ts";
import { page, story } from "../bible/story.ts";
import { caseDefOf, firstsOf } from "../content/act1.ts";
import { FIGHTS, FIGHT_KEYS, FIRST_OFFER_SCENE, NEWCOMER, fight } from "../content/keys.ts";
import { act4 } from "../content/park.ts";
import { AGAIN, FIRSTS, FOLLOWS, HARD, MAP, OWN_ROWS, PEOPLE, PLAIN, SCENES, SEAM_SCENES, STASH, STORY_ROWS, WEIGHTS, rowOfDay } from "../content/map.ts";
import { game as pack } from "../content/index.ts";

/** The four acts: the story's fights as cases (their rooms are the pack's), each act's first fights and boss, and Act 4's one road. */
function onPage(rules: MapRules): Game {
  const cases: CaseDef[] = FIGHT_KEYS.map((k) => caseDefOf(k, []));
  const acts = ([1, 2, 3] as const).map((a) => ({ ...scaffold.content.acts[0], act: a, coldOpens: firstsOf(a), boss: { variants: [], fallback: fight(`a${a}-boss`) } }));
  return { ...scaffold, content: { ...scaffold.content, cases: indexById(cases), people: indexById(PEOPLE), acts: [acts[0]!, acts[1]!, acts[2]!, act4().act], map: rules } };
}

const game = onPage(MAP);
const SEEDS = seedsOf("dev", 40);
const ACTS = [1, 2, 3] as const;
const mapOf = (g: Game, n: number, act: 1 | 2 | 3): MapState => makeMap(g, { ...initialRun(g, { seed: seed(n), difficulty: "regular" }), act }, act);
const MAPS: readonly (readonly [number, 1 | 2 | 3, MapState])[] = SEEDS.flatMap((n) => ACTS.map((a) => [n, a, mapOf(game, n, a)] as const));

const YARD = new URL("../../..", import.meta.url).pathname;
const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const ctx: Ctx = { gameId: "only-skating", plan, root: YARD, stamp, workers: 1, plant: null };

/** How many routes from the start reach each stop. */
function routesTo(map: MapState): Map<string, number> {
  const n = new Map<string, number>();
  for (const s of [...map.stops].sort((a, b) => a.row - b.row)) {
    if (s.row === 0) n.set(s.id, 1);
    for (const t of s.to) n.set(t, (n.get(t) ?? 0) + (n.get(s.id) ?? 0));
  }
  return n;
}

describe("the page is made on dev seeds, as content.map-made reads it", () => {
  it("with no fault of its own in any act, every stop on a way to the boss, and a real choice on every route", () => {
    for (const [n, a, map] of MAPS) {
      const at = `seed ${n} act ${a}`;
      expect(mapFaults(game, map), at).toEqual([]);
      expect(strandedStops(map), at).toEqual([]);
      const choice = leastChoice(map);
      expect(choice.forks, at).toBeGreaterThanOrEqual(minForks(MAP.rows));
      expect(choice.kindForks, at).toBeGreaterThanOrEqual(1);
    }
  });

  it("asks nothing a run cannot meet: each scene on a row of its act, each follow-up after a piece some stop deals", () => {
    expect(unmetRules(game)).toEqual([]);
  });

  it("puts every kind it names on the maps of most runs", () => {
    const line = LIMITS["map.kind-met"].value;
    for (const k of Object.keys(MAP.kinds)) {
      const share = SEEDS.filter((n) => MAPS.some(([m, , map]) => m === n && map.stops.some((s) => s.kind === k))).length / SEEDS.length;
      expect(share, k).toBeGreaterThanOrEqual(line);
    }
  });

  it("passes the gate's check, content.map-made, over its own seeds", async () => {
    const v = await mapMade.run(game, ctx);
    expect([v.state, v.faults ?? []]).toEqual(["pass", []]);
  });

  // Each map with a fault is made forty times by the core before it stands, so the census reads three runs here.
  it("break: a page whose hard fights may stand only past the last row of stops makes maps with a fault, as content.map-made's census reads them", () => {
    const broken = onPage({ ...MAP, caseRows: { ...OWN_ROWS, ...Object.fromEntries(HARD.map((c) => [c, MAP.rows - 1])) } });
    const c = mapCensus(broken, 3);
    // Every act with a page; Act 4's one road holds no hard fight.
    expect(c.faulty).toBe(ACTS.length * c.runs);
    expect(c.firstFault!.faults.join("; ")).toMatch(/is a hard with no case|is a fight with no case/);
  });

  // The follow-ups' kind dealt as the map is made, and drawn nowhere, so no map itself shows the fault.
  it("break: follow-ups on a kind dealt as the map is made ask what no run can meet, caught by content.map-made", async () => {
    const { dealt: _, ...atMake } = MAP.kinds["again"]!;
    const broken = onPage({ ...MAP, kinds: { ...MAP.kinds, again: { ...atMake, weight: 0 } } });
    expect(unmetRules(broken).filter((x) => x.includes("stands in no kind dealt as the player enters"))).toHaveLength(AGAIN.length);
    const v = await mapMade.run(broken, ctx);
    expect(v.state).toBe("fail");
    expect((v.faults ?? []).map((f) => f.code)).toContain("content.map-unmet");
  });
});

describe("the page as the story writes it (6.3)", () => {
  it("is nine rows of stops, the story's rows 1 to 5, 7 to 9 and 11, then the boss; rows 6 and 10 are scenes", () => {
    expect([...STORY_ROWS]).toEqual([1, 2, 3, 4, 5, 7, 8, 9, 11]);
    expect(MAP.rows).toBe(9);
    expect([1.5, 2, 6, 7, 10, 11].map(rowOfDay)).toEqual([1, 1, 5, 5, 8, 8]);
    for (const [n, a, map] of MAPS) {
      const at = `seed ${n} act ${a}`;
      expect(rowOf(map, 9).map((s) => s.kind), at).toEqual([LAST_STOP]);
      for (let r = 1; r <= 7; r++) expect(rowOf(map, r).length, `${at} row ${r + 1}`).toBeGreaterThanOrEqual(2);
      for (let r = 1; r <= 7; r++) expect(rowOf(map, r).filter((s) => s.detour !== true).length, `${at} row ${r + 1}`).toBeLessThanOrEqual(4);
    }
  });

  it("starts every road of Act 1 on one stop, the run's own first fight, dealt from the act's three", () => {
    for (const [n, a, map] of MAPS.filter(([, x]) => x === 1)) {
      const first = rowOf(map, 0);
      expect(first.map((s) => s.kind), `seed ${n} act ${a}`).toEqual(["first"]);
      expect(firstsOf(a), `seed ${n} act ${a}`).toContain(first[0]!.case);
    }
    expect(firstsOf(1).length).toBe(3);
    const run = initialRun(game, { seed: seed(SEEDS[0]!), difficulty: "regular" });
    expect(rowOf(makeMap(game, run, 1), 0)[0]!.case).toBe(run.coldOpen);
  });

  // T2 round 5 (2026-12-20; `story.seams`, B5.14-seams): row 0 was one stop in every act, and core goes straight on
  // from a page with one way on, so Acts 2 and 3 started their first fight with no page after the boss. The same holds
  // on a whole run in pack.test.ts.
  it("opens Acts 2 and 3 on a fork of the act's first fights, each a stop of row 0 and none twice (story 6.3, 8.2, 8.3)", () => {
    expect(MAP.opens).toBe("fork");
    // The bible's seams put the page, its safe place, between each of these acts' opening and its first fight.
    for (const seam of story.seams.filter((x) => x.to === 2 || x.to === 3)) {
      const kinds = seam.steps.map((x) => x.kind);
      expect(kinds.slice(kinds.indexOf("opening")), `seam ${seam.from}-${seam.to}`).toEqual(["opening", "safe", "case"]);
    }
    expect([firstsOf(2).length, firstsOf(3).length]).toEqual([2, 2]);
    for (const [n, a, map] of MAPS.filter(([, x]) => x !== 1)) {
      const first = rowOf(map, 0);
      expect(first.map((s) => s.kind), `seed ${n} act ${a}`).toEqual(["first", "first"]);
      expect(first.map((s) => s.case).sort(), `seed ${n} act ${a}`).toEqual([...firstsOf(a)].sort());
    }
  });

  // 2026-12-22: an act ended in four Rests alike, a choice of nothing.
  it("ends on Rests and Shops: every road can rest before the boss, and a fork there is never between Rests alone", () => {
    for (const [n, a, map] of MAPS) {
      const byId = new Map(map.stops.map((s) => [s.id, s]));
      for (const s of rowOf(map, 7).filter((x) => x.detour !== true)) {
        const ends = s.to.map((t) => byId.get(t)!.kind);
        expect(ends, `seed ${n} act ${a} ${s.id}`).toContain("rest");
        if (ends.length > 1) expect(ends, `seed ${n} act ${a} ${s.id}`).toContain("shop");
      }
    }
  });

  // 2026-12-22: a run with 400 coin in hand met no Shop in the whole of Act 2.
  // The way down to the undercity is a road of its own, chosen past the fork's other ways, and is not held to it.
  it("keeps a Shop ahead of every stop of the first four rows, whichever side of the page she is on", () => {
    for (const [n, a, map] of MAPS) {
      const byId = new Map(map.stops.map((s) => [s.id, s]));
      for (const s of map.stops.filter((x) => x.row <= 3 && x.detour !== true)) expect([...aheadOf(map, s.id)].some((t) => byId.get(t)!.kind === "shop"), `seed ${n} act ${a} ${s.id}`).toBe(true);
    }
  });

  it("break: a page that asks for no Shop ahead has sides with none, which the page's own rule names", () => {
    const { shop: _, ...counts } = MAP.counts!;
    const { lastFork: __, ...spacing } = MAP.spacing!;
    const bare = onPage({ ...MAP, counts, spacing: { ...spacing, beforeLast: ["rest"] } });
    const faults = SEEDS.flatMap((n) => ACTS.flatMap((a) => mapFaults(game, mapOf(bare, n, a)))).filter((f) => f.includes("has no shop on any way on"));
    expect(faults.length).toBeGreaterThan(0);
  });

  it("never puts two hard fights, Stashes, Rests or Shops in a row along a road", () => {
    for (const [n, a, map] of MAPS) {
      const byId = new Map(map.stops.map((s) => [s.id, s]));
      for (const s of map.stops) if (["hard", "stash", "rest", "shop"].includes(s.kind)) for (const t of s.to) expect(byId.get(t)!.kind, `seed ${n} act ${a} ${s.id}>${t}`).not.toBe(s.kind);
    }
  });

  it("holds one to three hard fights an act, from the story's row 5, each reached by more than one road", () => {
    for (const [n, a, map] of MAPS) {
      const hard = map.stops.filter((s) => s.kind === "hard");
      expect(hard.length, `seed ${n} act ${a}`).toBeGreaterThanOrEqual(1);
      expect(hard.length, `seed ${n} act ${a}`).toBeLessThanOrEqual(3);
      const ways = routesTo(map);
      for (const s of hard) {
        expect(s.row, `seed ${n} act ${a} ${s.id}`).toBeGreaterThanOrEqual(4);
        expect(ways.get(s.id), `seed ${n} act ${a} ${s.id}`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("names each kind in the page's key (story strings page/key), and hides none", () => {
    const key = new Set((story.strings ?? []).filter((t) => t.path.startsWith("page/key/")).map((t) => t.text));
    for (const d of Object.values(MAP.kinds)) expect(key, d.word).toContain(d.word);
    expect(key).toContain(MAP.last.word);
    expect(Object.values(MAP.kinds).filter((d) => d.hidden === true)).toEqual([]);
    expect(Object.fromEntries(Object.entries(MAP.kinds).map(([k, d]) => [k, d.word]))).toEqual({ first: "Fight", fight: "Fight", again: "Fight", hard: "Hard fight", stash: "Stash", rest: "Rest", shop: "Shop", door: "Undercity", under: "Undercity", under_hard: "Undercity, hard fight" });
  });

  it("offers at a Stash three unlike things, one taken, none of them a part; at a Rest a rest or a fix; at a Shop Wheels's cart", () => {
    expect(MAP.kinds["stash"]!.does).toEqual({ does: "prize", oneOf: STASH });
    expect(STASH.shows).toBe(3);
    expect(MAP.kinds["rest"]!.does).toEqual({ does: "either", of: ["rest", "study"] });
    expect(MAP.kinds["shop"]!.does).toEqual({ does: "fence" });
  });

  it("keeps about two stops in three of a road's fights (weights the header sizes)", () => {
    expect(WEIGHTS.fight + WEIGHTS.again + WEIGHTS.hard).toBeGreaterThan(2 * (WEIGHTS.stash + WEIGHTS.rest + WEIGHTS.shop));
  });
});

describe("the fights each kind deals (story 7)", () => {
  const byKey = (keys: readonly string[]) => keys.map(fight).sort();
  // The undercity's fights stand on its own side road (undercity.test.ts), never on the page.
  const pageKeys = (pred: (k: string) => boolean) => byKey(Object.keys(page).filter((k) => FIGHTS[k]!.under !== true && pred(k)));

  it("deals the first fights, the plain pieces, the follow-ups and the hard fights, each from the story's page", () => {
    expect([...FIRSTS].sort()).toEqual(pageKeys((k) => FIGHTS[k]!.first));
    expect([...HARD].sort()).toEqual(pageKeys((k) => page[k]!.stop === "hard-fight"));
    const follows = story.scenes.filter((s) => s.follows !== undefined).map((s) => s.key);
    expect(follows).toHaveLength(7);
    expect([...AGAIN].sort()).toEqual(byKey(follows));
    expect([...PLAIN].sort()).toEqual(pageKeys((k) => page[k]!.stop === "fight" && !FIGHTS[k]!.first && k !== NEWCOMER && !follows.includes(k)));
  });

  it("deals a follow-up only after its first piece, the story's seven pairs, on a stop dealt as it is entered", () => {
    expect(FOLLOWS).toEqual(Object.fromEntries(story.scenes.filter((s) => s.follows !== undefined).map((s) => [fight(s.key), fight(s.follows!)])));
    expect(MAP.follows).toBe(FOLLOWS);
    expect(MAP.kinds["again"]!.dealt).toBe("entered");
    for (const k of ["first", "fight", "hard"]) expect(MAP.kinds[k]!.dealt, k).toBeUndefined();
    for (const [n, a, map] of MAPS) for (const s of map.stops) if (s.case !== null) expect(AGAIN, `seed ${n} act ${a} ${s.id}`).not.toContain(s.case);
  });

  it("deals Sisters on the Stair at a follow-up's stop once The Holy Stair has closed, and a plain piece before", () => {
    const [, , map] = MAPS.find(([, a, m]) => a === 1 && m.stops.some((s) => s.kind === "again" && s.row >= 2))!;
    const stop = map.stops.find((s) => s.kind === "again" && s.row >= 2)!;
    const run = initialRun(game, { seed: seed(SEEDS[0]!), difficulty: "regular" });
    const before = dealOnEntry(game, run, map, stop);
    expect(AGAIN).not.toContain(before);
    const pool = kindPools(game, 1, MAP).get("again")!;
    expect(pool).toContain(fight("a1-knees"));
    // With every plain piece of the act dealt here already, the follow-up whose first piece has closed is what is left.
    const dealt = Object.fromEntries(pool.filter((c) => !AGAIN.includes(c)).map((c, i) => [`x${i}`, c]));
    const after = dealOnEntry(game, { ...run, closed: [fight("a1-pilgrims")] }, { ...map, dealt }, stop);
    expect(after).toBe(fight("a1-knees"));
    expect(dealOnEntry(game, run, { ...map, dealt }, stop)).not.toBe(fight("a1-knees"));
  });

  // B5.27-map-made, the T4 verifier's finding 1 (2026-12-13): 17 of 20 greedy runs fought one fight twice in an act, at a
  // follow-up's stop that dealt a plain piece a fight of the map held, and where a kind's pool came round again on one
  // road. Every road of every act is walked, its follow-ups' stops dealt as a run that wins each fight would deal them.
  it("meets each fight once on a road: no stop holds a case its road met, and a follow-up's stop deals a fresh piece while one may stand there", () => {
    expect(MAP.once).toBe(true);
    const twice: string[] = [];
    // This game's fights open on nobody (the pack fills them), so each is its own foes, as core reads it.
    const foesIn = (c: string): string => game.content.cases[c as keyof typeof game.content.cases]!.enemies.map((e) => e.enemy as string).sort().join(" ") || c;
    for (const [n, a, map] of MAPS) {
      const byId = new Map(map.stops.map((s) => [s.id, s]));
      const pool = kindPools(game, a, MAP).get("again")!;
      const ahead = (id: string): Set<string> => {
        const out = new Set<string>();
        const todo = [...byId.get(id)!.to];
        for (let t = todo.pop(); t !== undefined; t = todo.pop()) {
          const x = byId.get(t)!;
          if (x.case !== null) out.add(x.case);
          todo.push(...x.to);
        }
        return out;
      };
      const walk = (road: readonly string[]): void => {
        const at = byId.get(road[road.length - 1]!)!;
        if (at.kind !== LAST_STOP) {
          for (const t of at.to) walk([...road, t]);
          return;
        }
        let run = initialRun(game, { seed: seed(n), difficulty: "regular" });
        let m: MapState = { ...map, taken: [], dealt: {} };
        const met = new Set<string>();
        let last: string | null = null;
        // Pieces a follow-up's stop dealt with none fresh that may stand there: the act's pieces at its row are all met or
        // ahead, so the road meets one again where the pool runs out, and nowhere else.
        const forced = new Set<string>();
        for (const id of road.slice(0, -1)) {
          const s = byId.get(id)!;
          m = { ...m, at: id, taken: [...m.taken, id] };
          let c = s.case;
          if (s.kind === "again") {
            c = dealOnEntry(game, run, m, s)!;
            m = { ...m, dealt: { ...m.dealt, [id]: c } };
            const later = ahead(id);
            // A piece with the foes she has just fought, or meets next, is no fresh one (`MapRules.apart`).
            const next = (t: string): string[] => (byId.get(t)!.case === null ? byId.get(t)!.to.flatMap(next) : [byId.get(t)!.case!]);
            const near = new Set([...(last === null ? [] : [last]), ...s.to.flatMap(next)].map(foesIn));
            const fresh = pool.filter((x) => !near.has(foesIn(x)) && (OWN_ROWS[x] ?? 0) <= s.row && (FOLLOWS[x] === undefined || run.closed.includes(FOLLOWS[x]!)) && !met.has(x) && !later.has(x));
            if ((met.has(c) || later.has(c)) && fresh.length > 0) twice.push(`seed ${n} act ${a} ${road.join(">")}: ${id} deals ${c}, and ${fresh[0]} was fresh`);
            if (fresh.length === 0) forced.add(c);
          } else if (c !== null && met.has(c) && !forced.has(c)) twice.push(`seed ${n} act ${a} ${road.join(">")}: ${id} holds ${c} again`);
          if (c === null) continue;
          if (last !== null && foesIn(last) === foesIn(c)) twice.push(`seed ${n} act ${a} ${road.join(">")}: ${id} holds ${c}, the foes of ${last} just fought`);
          last = c;
          met.add(c);
          run = { ...run, closed: [...run.closed, c] };
        }
      };
      for (const s of rowOf(map, 0)) walk([s.id]);
    }
    expect(twice.slice(0, 5)).toEqual([]);
  });

  it("stands each piece no lower than its own row, the story's row for it", () => {
    for (const [k, p] of Object.entries(page)) {
      if (FIGHTS[k]!.first || FIGHTS[k]!.under === true || k === NEWCOMER) continue;
      const s = story.scenes.find((x) => x.key === k)!;
      expect(OWN_ROWS[fight(k)], k).toBe(rowOfDay(s.day));
      expect(p.stop === "hard-fight" ? MAP.kinds["hard"] : MAP.kinds["fight"]).toBeDefined();
    }
    for (const [n, a, map] of MAPS) for (const s of map.stops) if (s.case !== null && OWN_ROWS[s.case] !== undefined) expect(OWN_ROWS[s.case]!, `seed ${n} act ${a} ${s.id}`).toBeLessThanOrEqual(s.row);
  });
});

describe("the scenes by row (story 7)", () => {
  it("play a later act's home as the run comes to its first row after the first fight, each act's midpoint and late scene to the rows after them", () => {
    expect(SCENES.map((s) => [s.id, s.act, s.row])).toEqual([
      ["a1-mid", 1, 5],
      ["a1-late", 1, 8],
      ["a2-home", 2, 1],
      ["a2-mid", 2, 5],
      ["a2-mid-any", 2, 5],
      ["a2-late", 2, 8],
      ["a3-home", 3, 1],
      ["a3-mid", 3, 5],
      ["a3-late", 3, 8],
    ]);
    expect(MAP.scenes).toBe(SCENES);
    // Velvet's waits for the gods' first offer (mechanics/debt/hub.ts `opens`; hub.test.ts), whatever row that stands on.
    expect(Object.keys(MAP.stopScenes!)).toEqual([FIRST_OFFER_SCENE]);
  });

  // A scene whose words went is its picture; one with neither is not played (content/map.ts `panelsOf`).
  it("say the story's words in order, two to a picture, each by its speaker; a scene with no words is its picture alone", () => {
    const said = (id: string) => (MAP.stopScenes![id] ?? SCENES.find((s) => s.id === id)!.panels).flatMap((slot) => {
      const says = slot[0].says;
      return says === null ? [] : "who" in says ? [says] : [...says];
    });
    for (const id of ["a1-home", "a2-mid"]) expect(said(id).map((l) => l.says), id).toEqual(story.scenes.find((s) => s.key === id)!.lines!.map((l) => l.text));
    expect(SCENES.find((s) => s.id === "a3-home")!.panels.map((slot) => slot[0].says)).toEqual([null]);
    for (const s of SCENES) for (const slot of s.panels) expect(slot[0].panel).toBe(`scene/${s.id}`);
  });

  // The owner, 2026-12-24: an act has several bosses, one drawn for each run. A run is shown its own, never another's.
  it("show a boss of Acts 1 and 2 to the runs that were dealt him alone, and to the others what stands there without him", () => {
    const asked = (id: string) => [...new Set([...SCENES.filter((s) => s.id === id).flatMap((s) => s.panels), ...Object.values(SEAM_SCENES).flatMap((s) => [...(s.opening ?? []), ...(s.closing ?? [])])].flat().filter((p) => p.panel === `scene/${id}`).flatMap((p) => p.when.map((c) => (c.cond === "boss" ? `${c.dealt ? "" : "not "}${c.case}` : c.cond))))];
    for (const [id, his] of [["a1-late", "a1_boss"], ["a1-close", "a1_boss"], ["a2-open", "a2_boss"], ["a2-mid", "a2_boss"], ["a2-late", "a2_boss"], ["a2-close", "a2_boss"]] as const) {
      expect(asked(id), id).toEqual([his]);
      if (id !== "a1-late" && id !== "a2-late") expect(asked(`${id}-any`), id).toEqual([`not ${his}`]);
    }
    for (const s of SCENES.filter((x) => x.act === 3)) expect(asked(s.id), s.id).toEqual([]);
    const ofBosses = story.spine.bosses.filter((b) => b.act < 3).map((b) => b.boss);
    const named = story.scenes.filter((s) => s.boss === undefined && s.slot !== "boss").flatMap((s) => [...(s.lines ?? []).map((l) => l.by), ...(s.names?.people ?? [])].filter((p) => (ofBosses as readonly string[]).includes(p)).map((p) => `${s.key}: ${p}`));
    expect(named).toEqual([]);
  });

  it("name every person who speaks in them, by the story's cast", () => {
    const names = PEOPLE.map((p) => p.name);
    // The dark gods speak in none of these scenes: only where a debt is let off, and in the ending.
    for (const n of ["Velvet", "Wheels", "Lord Alabaster", "Colonel Grimshaw", "Nibs", "Suet the Cook", "an Attendant"]) expect(names, n).toContain(n);
  });
});

describe("the hard fights stand on the page beside a plain one (content.board-ways)", () => {
  it("passes the gate's check: a hard fight is offered beside a plain way", async () => {
    const v = await boardWays.run(game, ctx);
    expect([v.state, v.faults ?? []]).toEqual(["pass", []]);
  });

  it("break: a page that never draws a hard fight leaves the hard fights unoffered, caught by content.board-ways", async () => {
    // Without the undercity too, whose own road ends on one.
    const { counts: _, detours: __, ...noCount } = MAP;
    const broken = onPage({ ...noCount, kinds: { ...MAP.kinds, hard: { ...MAP.kinds["hard"]!, weight: 0 } } });
    const v = await boardWays.run(broken, ctx);
    expect(v.state).toBe("fail");
    expect((v.faults ?? []).map((f) => f.code)).toEqual(["content.harder-unoffered"]);
  });
});
