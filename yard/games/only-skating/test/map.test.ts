// The map of an act: what lies on every road of it, over many runs, and what a run meets that walks one.

import { expect, it } from "vitest";
import type { ActNo, MapState } from "../../../packages/core/src/index.ts";
import { LAST_STOP, aheadOf, gameForRun, initialRun, makeMap, observe, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { run } from "./helpers/stops.ts";

const MAPS: readonly MapState[] = Array.from({ length: 20 }, (_, i) => i + 1).flatMap((n) => ([1, 2, 3] as const).map((act) => makeMap(game, { ...initialRun(game, { seed: seed(n), difficulty: "regular" }), act }, act)));
/** The kinds of the stops with these ids. */
const kinds = (map: MapState, ids: Iterable<string>): string[] => [...ids].map((id) => map.stops.find((s) => s.id === id)!.kind);

// Regression (2026-12-22): a run with 400 coin met no Shop in all of Act 2, and an act ended in four Rests alike, a choice of nothing. The way
// down to the undercity is a road of its own, chosen past the others, and is held to neither.
it("every road has a Shop ahead of its first four rows and a Rest before the boss, and the last fork is never between Rests alone", () => {
  for (const map of MAPS)
    for (const s of map.stops.filter((x) => x.detour !== true)) {
      if (s.row <= 3) expect(kinds(map, aheadOf(map, s.id)), s.id).toContain("shop");
      const next = kinds(map, s.to);
      if (s.row !== 7) continue;
      expect(next, s.id).toContain("rest");
      if (next.length > 1) expect(next, s.id).toContain("shop");
    }
});

// Regression (2026-12-13): 17 of 20 runs fought one fight twice in an act.
it("no road of an act holds a fight twice", () => {
  for (const map of MAPS)
    for (const s of map.stops.filter((x) => x.case !== null)) expect([...aheadOf(map, s.id)].filter((id) => id !== s.id && map.stops.find((x) => x.id === id)!.case === s.case), s.id).toEqual([]);
});

// 5.133, the owner, 2026-12-24: an act has several bosses, one of them dealt to the run and seen from its first step.
it("at an act's end a run meets the boss its map has shown from the first step, who is another in another run", () => {
  const bosses = [1, 2, 3].map(() => new Set<string>());
  for (let n = 1; n <= 8; n++) {
    const shown = new Map<ActNo, string>(), met = new Map<ActNo, string>();
    for (const s of run(n)) {
      if (s.screen.screen === "board" && !shown.has(s.run.act)) shown.set(s.run.act, observe(gameForRun(game, s.run), s).run.map!.stops.find((x) => x.kind === LAST_STOP)!.case as string);
      if (s.screen.screen === "encounter") met.set(s.run.act, s.screen.enc.caseId);
    }
    expect(met).toEqual(shown);
    for (const act of [1, 2, 3] as const) bosses[act - 1]!.add(met.get(act)!);
  }
  expect(bosses.map((b) => b.size > 1)).toEqual([true, true, true]);
});

// 5.14, the owner, 2026-12-06: "instead of going from a force battle to a force battle". The fight after a boss began with no map before it
// (until 2026-12-20), and so did the one at the end of a road with one way on.
it("she goes into every fight from the map, by a press of her own", () => {
  for (const n of [1, 2, 3]) {
    let last = "";
    for (const s of run(n)) {
      if (s.screen.screen === "encounter") expect(last, `run ${n}, act ${s.run.act}, ${s.screen.enc.caseId}`).toBe("board");
      last = s.screen.screen;
    }
  }
});
