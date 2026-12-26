// A kind dealt from beside it (content `StopKindDef.dealt` "beside"; the Beast's Unknowns, as asked, 2026-12-24: "from
// next door one sees what an Unknown is"; KEPT.md, bug 26): every such stop he could go to next holds, from the moment he comes
// to the stop before it, the fight he would have met on going in, and the map shows it.

import { describe, expect, it } from "vitest";
import type { CaseId, Game, GameState, MapRules, StopId } from "../../src/index.ts";
import { UNKNOWN_STOP, caseDef, legalActions, mapFaults, mapView, newRun, openStops, seed, step } from "../../src/index.ts";
import { dealBeside, dealOnEntry, makeMap } from "../../src/run/map.ts";
import { initialRun } from "../../src/run/new-run.ts";
import { PLAN, game as entered } from "../../../../games/stub-map/content/plan.ts";

/** The fixture with more of its hidden stops, dealt from beside. */
const kinds: MapRules["kinds"] = { ...PLAN.kinds, odd: { ...PLAN.kinds["odd"]!, weight: 8, dealt: "beside" } };
const of = (map: MapRules): Game => ({ ...entered, content: { ...entered.content, map } });
const beside = of({ ...PLAN, kinds });
const SEEDS = Array.from({ length: 12 }, (_, i) => i + 1);

/** Every state of a run walked by the first action listed, its ways chosen in turn, until it ends. */
function walk(n: number): GameState[] {
  let s = newRun(beside, { seed: seed(n), difficulty: "regular", hp: 5000 });
  const all = [s];
  for (let i = 0; i < 1500 && s.screen.screen !== "over"; i++) {
    const legal = legalActions(beside, s), ways = legal.filter((l) => l.action.t === "travel");
    const r = step(beside, s, (ways.length > 0 ? ways[(n + s.run.day) % ways.length]! : legal[0]!).action, { events: false });
    if (!r.ok) throw new Error("refused");
    s = r.state;
    all.push(s);
  }
  return all;
}
const walks = SEEDS.map(walk);

describe("a kind dealt from beside it", () => {
  it("is shown by its case from the stop before it on, holds it on going in and once walked past, and further off stays unknown", () => {
    const seen = { next: 0, far: 0, past: 0, into: 0 };
    for (const [i, states] of walks.entries()) {
      const known = new Map<string, CaseId>();
      for (const s of states) {
        const map = s.run.map!, view = mapView(beside, s.run)!, next = new Set(openStops(beside, s.run).map((x) => x.id));
        for (const x of map.stops.filter((y) => y.kind === "odd")) {
          const v = view.stops.find((y) => y.id === x.id)!, kase = map.dealt?.[x.id], key = `${s.run.act}/${x.id}`;
          if (next.has(x.id) || map.taken.includes(x.id)) expect(kase, `seed ${i + 1}, ${x.id}`).toBeDefined();
          if (kase === undefined) {
            seen.far++;
            expect(v).toMatchObject({ kind: UNKNOWN_STOP, says: "" });
            expect([v.name, v.case]).toEqual([undefined, undefined]);
            continue;
          }
          seen[map.passed.includes(x.id) ? "past" : "next"]++;
          expect(v).toMatchObject({ kind: "odd", case: kase, name: caseDef(beside.content, kase).name });
          expect(known.get(key) ?? kase).toBe(kase);
          known.set(key, kase);
          if (s.screen.screen !== "encounter" || map.at !== x.id) continue;
          seen.into++;
          expect(s.screen.enc.caseId).toBe(kase);
        }
      }
      expect(mapFaults(beside, states[0]!.run.map!)).toEqual([]);
    }
    for (const k of ["next", "far", "past", "into"] as const) expect(seen[k], k).toBeGreaterThan(5);
  });

  it("walked past was not met: the next stop of the kind is dealt as if it had never been", () => {
    let told = 0;
    for (let n = 1; n <= 30; n++) {
      const run = initialRun(beside, { seed: seed(n), difficulty: "regular" }), map = makeMap(beside, run);
      // Where both of the kind's cases may stand: below that row there is one alone.
      const high = map.stops.filter((s) => s.kind === "odd" && s.row >= Math.max(...Object.values(PLAN.caseRows!))), a = high[0], b = high.at(-1);
      if (a === undefined || b === undefined || a.row === b.row) continue;
      const bare = dealOnEntry(beside, run, map, b)!;
      const past = { ...map, passed: [a.id], dealt: { [a.id]: bare } };
      expect(dealOnEntry(beside, run, past, b)).toBe(bare);
      expect(dealOnEntry(beside, run, { ...past, passed: [], taken: [a.id] }, b)).not.toBe(bare);
      told++;
    }
    expect(told).toBeGreaterThan(10);
  });

  // Two of the rest in a row are what a list under `apart` keeps from him: a neighbour's room must not use the list up.
  it("holds a room of its kind's list where on entering it would, though its neighbour shows the one that is left", () => {
    const [room] = (PLAN.kinds["odd"]!.does as { readonly cases: readonly CaseId[] }).cases;
    const g = of({ ...PLAN, kinds, caseRows: {}, some: { odd: { bps: 10000, rooms: [[room!]] } } });
    let pairs = 0;
    for (let n = 1; n <= 60; n++) {
      const run = initialRun(g, { seed: seed(n), difficulty: "regular" }), map = (run.map = makeMap(g, run));
      const at = map.stops.find((a) => a.to.filter((id) => map.stops.find((x) => x.id === id)!.kind === "odd").length > 1);
      if (at === undefined) continue;
      pairs++;
      map.at = at.id;
      map.taken.push(at.id);
      dealBeside(g, run);
      for (const x of openStops(g, run).filter((y) => y.kind === "odd")) expect(map.dealt![x.id]).toBe(room);
    }
    expect(pairs).toBeGreaterThan(5);
  });

  it("is dealt as an act opens on one", () => {
    const g = of({ ...PLAN, kinds, spacing: { ...PLAN.spacing, through: { 5: "mid", 9: "late" }, first: ["odd"] } });
    let shown = 0;
    for (const n of SEEDS) {
      const s = newRun(g, { seed: seed(n), difficulty: "regular" });
      if (s.run.map!.at !== null) continue;
      for (const x of openStops(g, s.run)) {
        shown++;
        expect(s.run.map!.dealt?.[x.id]).toBeDefined();
      }
    }
    expect(shown).toBeGreaterThan(0);
  });

  it("in a save from before the rule is dealt with the next step, or on going straight in", () => {
    let stepped = 0, into = 0;
    for (const states of walks)
      for (const s of states) {
        const map0 = s.run.map!, next = openStops(beside, s.run).filter((x) => x.kind === "odd");
        const old = { ...s, run: { ...s.run, map: { ...map0, dealt: Object.fromEntries(Object.entries(map0.dealt ?? {}).filter(([id]) => map0.taken.includes(id as StopId))) } } };
        if (next.length === 0 || s.screen.screen === "over") continue;
        const legal = legalActions(beside, old), way = legal.find((l) => l.action.t === "travel" && l.action.stop === next[0]!.id);
        const r = step(beside, old, (way ?? legal[0]!).action, { events: false });
        if (!r.ok) throw new Error("refused");
        const map = r.state.run.map!;
        if (way !== undefined) {
          into++;
          expect(map.dealt![next[0]!.id]).toBe(map0.dealt![next[0]!.id]);
        } else if (map.at === map0.at && r.state.run.act === s.run.act) {
          stepped++;
          for (const x of next) expect(map.dealt![x.id]).toBe(map0.dealt![x.id]);
        }
      }
    expect(stepped).toBeGreaterThan(20);
    expect(into).toBeGreaterThan(5);
  });
});
