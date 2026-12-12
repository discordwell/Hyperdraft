// The golden rule's gate against the three ways the HO check tried to pass it wrongly: one path hidden while every stop
// shows, a stop drawn with no kind, and a game whose content declares its map while its client draws the map in its own
// markup and hands no declaration to the page. The last passed before: no page declared a map, so the gate read the run
// as one with no map and asked nothing of it.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Game } from "../../../../packages/core/src/index.ts";
import mapCheck from "../map-shows-ahead.check.ts";
import { mapFrame } from "../../../plants/screen/map-base.ts";
import { baseFrameV2, plantRoot } from "../../../plants/screen/base.ts";
import { GRID_NAMES } from "../facts.ts";
import type { TestRoot } from "./ctx.ts";
import { faultsOf, onFrames, testRoot } from "./ctx.ts";

let t: TestRoot;
beforeEach(() => {
  t = testRoot("stub");
});
afterEach(() => t.remove());

const codes = (v: { faults?: readonly { code: string }[] }) => new Set((v.faults ?? []).map((f) => f.code));
/** A game whose run is travelled on a map: its content declares one (core content.ts `MapRules`). */
const MAPPED = { content: { map: { kinds: { fight: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 1 } }, last: { word: "Boss" }, rows: 4, width: [2, 3] } } } as unknown as Game;
/** A game with no map: the lead board. */
const BOARD = { content: {} } as unknown as Game;

describe("screen.map-shows-ahead, planted three ways", () => {
  it("fails one path hidden while every stop shows", async () => {
    const f = mapFrame("plant/map-one-path-hidden", (p) => {
      p.map = { ...p.map!, paths: p.map!.paths.map((x, i) => (i === 0 ? { ...x, shown: false } : x)) };
    });
    const v = await onFrames(mapCheck, t.ctx, [f]);
    expect(v.state).toBe("fail");
    expect(codes(v)).toEqual(new Set(["screen.map-path-unseen"]));
    expect(v.faults).toHaveLength(GRID_NAMES.length);
  });

  it("fails a stop drawn with no kind", async () => {
    const f = mapFrame("plant/map-no-kind", (p) => {
      p.map = { ...p.map!, stops: p.map!.stops.map((s, i) => (i === 0 ? { ...s, kind: null as unknown as string } : s)) };
    });
    const v = await onFrames(mapCheck, t.ctx, [f]);
    expect(v.state).toBe("fail");
    expect(codes(v).has("screen.map-kind-wrong")).toBe(true);
    expect(v.faults!.find((x) => x.code === "screen.map-kind-wrong")!.message).toMatch(/draws no kind/);
  });

  it("fails a game that declares its map in its content when no page declares it (drawn in the game's own markup)", async () => {
    const v = await mapCheck.run(MAPPED, plantRoot(t.ctx, "own-markup", [baseFrameV2("between"), baseFrameV2("fight")]));
    expect(v.state).toBe("fail");
    expect(codes(v)).toEqual(new Set(["screen.map-undeclared"]));
    expect(v.faults![0]!.message).toMatch(/travelled on a map/);
  });

  // Ask delve T7-map-gate-zero (harness unit HU-b): a game with no map travels by its board, and a set with no run page
  // offering a choice of ways read nothing of the rule; it passed here before, with nothing examined.
  it("fails a game with no map whose recorded pages offer no choice of ways", async () => {
    const v = await mapCheck.run(BOARD, plantRoot(t.ctx, "board", [baseFrameV2("between"), baseFrameV2("fight")]));
    expect(v.state).toBe("fail");
    expect(codes(v)).toEqual(new Set(["screen.ahead-unrecorded"]));
    expect(v.examined).toBe(0);
  });
});
