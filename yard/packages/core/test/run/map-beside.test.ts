// A kind dealt from beside it (content `StopKindDef.dealt` "beside"; the Beast's Unknowns, as asked, 2026-12-24: "from
// next door one sees what an Unknown is"): every such stop he could go to next holds, from the moment he comes to the
// stop before it, the fight he would have met on going in, and the map shows it. A kind dealt as it is entered is as it was.

import { describe, expect, it } from "vitest";
import type { CaseId, Game, GameState, MapRules, StopId } from "../../src/index.ts";
import { UNKNOWN_STOP, caseDef, legalActions, mapFaults, mapView, newRun, openStops, seed, step } from "../../src/index.ts";
import { dealBeside, dealOnEntry, makeMap } from "../../src/run/map.ts";
import { initialRun } from "../../src/run/new-run.ts";
import { PLAN, game as entered } from "../../../../games/stub-map/content/plan.ts";

/** The fixture with more of its hidden stops, dealt either way. */
const kinds = (dealt: "entered" | "beside"): MapRules["kinds"] => ({ ...PLAN.kinds, odd: { ...PLAN.kinds["odd"]!, weight: 8, dealt } });
const of = (map: MapRules): Game => ({ ...entered, content: { ...entered.content, map } });
const late = of({ ...PLAN, kinds: kinds("entered") });
const beside = of({ ...PLAN, kinds: kinds("beside") });
const SEEDS = Array.from({ length: 12 }, (_, i) => i + 1);

/** Every state of a run walked by the first action listed, its ways chosen in turn, until it ends. */
function walk(g: Game, n: number): GameState[] {
  let s = newRun(g, { seed: seed(n), difficulty: "regular", hp: 5000 });
  const all = [s];
  for (let i = 0; i < 1500 && s.screen.screen !== "over"; i++) {
    const legal = legalActions(g, s), ways = legal.filter((l) => l.action.t === "travel");
    const r = step(g, s, (ways.length > 0 ? ways[(n + s.run.day) % ways.length]! : legal[0]!).action, { events: false });
    if (!r.ok) throw new Error("refused");
    s = r.state;
    all.push(s);
  }
  return all;
}
const walks = new Map(SEEDS.map((n) => [n, walk(beside, n)] as const));
const odd = (s: GameState) => s.run.map!.stops.filter((x) => x.kind === "odd");
/** One state a stop: the last before he goes on. */
const boards = (n: number): GameState[] => walks.get(n)!.filter((s) => s.screen.screen === "board" && legalActions(beside, s).some((l) => l.action.t === "travel"));
/** The state as a save from before the rule has it: nothing dealt on a stop he has not been to. */
const older = (s: GameState): GameState => ({ ...s, run: { ...s.run, map: { ...s.run.map!, dealt: Object.fromEntries(Object.entries(s.run.map!.dealt ?? {}).filter(([id]) => s.run.map!.taken.includes(id as StopId))) } } });

describe("a kind dealt from beside it", () => {
  it("is shown by its case from the stop before it on, and further off stays unknown", () => {
    const seen = { next: 0, far: 0, past: 0 };
    for (const n of SEEDS)
      for (const s of walks.get(n)!) {
        const map = s.run.map!, view = mapView(beside, s.run)!, next = new Set(openStops(beside, s.run).map((x) => x.id));
        for (const x of odd(s)) {
          const v = view.stops.find((y) => y.id === x.id)!, kase = map.dealt?.[x.id];
          if (next.has(x.id) || map.taken.includes(x.id)) expect(kase, `seed ${n}, ${x.id}`).toBeDefined();
          if (kase === undefined) {
            seen.far++;
            expect(v).toMatchObject({ kind: UNKNOWN_STOP, says: "" });
            expect([v.name, v.case]).toEqual([undefined, undefined]);
            continue;
          }
          seen[map.passed.includes(x.id) ? "past" : "next"]++;
          expect(v).toMatchObject({ kind: "odd", case: kase, name: caseDef(beside.content, kase).name });
        }
        const far = view.stops.filter((v) => v.kind === UNKNOWN_STOP && v.been === undefined).length;
        expect(view.hidden).toBeLessThanOrEqual(far);
      }
    for (const k of ["next", "far", "past"] as const) expect(seen[k], k).toBeGreaterThan(20);
  });

  it("holds what the same seed deals on entering it, but for a case its neighbour was dealt first", () => {
    let same = 0, moved = 0;
    for (const n of SEEDS)
      for (const s of boards(n)) {
        const next = openStops(beside, s.run).filter((x) => x.kind === "odd");
        for (const [i, x] of next.entries()) {
          const r = step(late, older(s), { t: "travel", stop: x.id }, { events: false });
          if (!r.ok) throw new Error("refused");
          const then = r.state.run.map!.dealt![x.id], now = s.run.map!.dealt![x.id];
          if (then === now) same++;
          else {
            moved++;
            expect(next.slice(0, i).map((y) => s.run.map!.dealt![y.id])).toContain(then);
          }
        }
      }
    expect(same).toBeGreaterThan(20);
    expect(moved).toBeLessThan(same);
  });

  it("keeps the case it showed, on going in and after it is walked past", () => {
    for (const n of SEEDS) {
      const known = new Map<string, CaseId>();
      for (const s of walks.get(n)!) {
        for (const [id, c] of Object.entries(s.run.map!.dealt ?? {})) {
          const key = `${s.run.act}/${id}`;
          expect(known.get(key) ?? c).toBe(c);
          known.set(key, c);
        }
        if (s.screen.screen !== "encounter") continue;
        const at = s.run.map!.stops.find((x) => x.id === s.run.map!.at);
        if (at?.kind === "odd") expect(s.screen.enc.caseId).toBe(s.run.map!.dealt![at.id]);
      }
    }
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
      // Gone into, it was met; and a kind dealt on entering counts every case dealt, as it did.
      expect(dealOnEntry(beside, run, { ...past, passed: [], taken: [a.id] }, b)).not.toBe(bare);
      expect(dealOnEntry(late, run, past, b)).not.toBe(bare);
      told++;
    }
    expect(told).toBeGreaterThan(10);
  });

  // Two of the rest in a row are what a list under `apart` keeps from him: a neighbour's room must not use the list up.
  it("holds a room of its kind's list where on entering it would, though its neighbour shows the one that is left", () => {
    const [room] = (PLAN.kinds["odd"]!.does as { readonly cases: readonly CaseId[] }).cases;
    const g = of({ ...PLAN, kinds: kinds("beside"), caseRows: {}, some: { odd: { bps: 10000, rooms: [[room!]] } } });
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
    const g = of({ ...PLAN, kinds: kinds("beside"), spacing: { ...PLAN.spacing, through: { 5: "mid", 9: "late" }, first: ["odd"] } });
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
    let stepped = 0, entered = 0;
    for (const n of SEEDS)
      for (const s of walks.get(n)!) {
        const next = openStops(beside, s.run).filter((x) => x.kind === "odd"), old = older(s);
        if (next.length === 0 || s.screen.screen === "over") continue;
        const legal = legalActions(beside, old), into = legal.find((l) => l.action.t === "travel" && l.action.stop === next[0]!.id);
        const r = step(beside, old, (into ?? legal[0]!).action, { events: false });
        if (!r.ok) throw new Error("refused");
        const map = r.state.run.map!;
        if (into !== undefined) {
          entered++;
          expect(map.dealt![next[0]!.id]).toBe(s.run.map!.dealt![next[0]!.id]);
        } else if (map.at === s.run.map!.at && r.state.run.act === s.run.act) {
          stepped++;
          for (const x of next) expect(map.dealt![x.id]).toBe(s.run.map!.dealt![x.id]);
        }
      }
    expect(stepped).toBeGreaterThan(20);
    expect(entered).toBeGreaterThan(5);
  });
});

describe("a kind dealt as it is entered", () => {
  it("is dealt on no stop he has not gone into, and stays unknown until then", () => {
    let unknown = 0;
    for (const n of SEEDS) {
      const first = newRun(late, { seed: seed(n), difficulty: "regular" }).run.map!, other = newRun(beside, { seed: seed(n), difficulty: "regular" }).run.map!;
      expect(other.stops).toEqual(first.stops);
      for (const s of walk(late, n)) {
        const map = s.run.map!, view = mapView(late, s.run)!;
        for (const id of Object.keys(map.dealt ?? {})) expect(map.taken).toContain(id);
        for (const x of odd(s)) {
          if (map.taken.includes(x.id)) continue;
          unknown++;
          expect(view.stops.find((v) => v.id === x.id)).toEqual({ id: x.id, kind: UNKNOWN_STOP, row: x.row, col: x.col, ...(map.passed.includes(x.id) ? { been: "passed" } : {}), says: "" });
        }
      }
    }
    expect(unknown).toBeGreaterThan(20);
  });

  it("and either way the map keeps the generator's promises", () => {
    for (const g of [late, beside]) for (const n of SEEDS) expect(mapFaults(g, newRun(g, { seed: seed(n), difficulty: "regular" }).run.map!)).toEqual([]);
  });
});
