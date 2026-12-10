// screen.map-shows-ahead (BRIEF 5.27, harness unit HN-B): the golden rule of a map of branching paths. It fails its
// plants (a map that draws only the next row; stops drawn as pictures alone), passes the contract page's map as the
// shell's walker read it, reads only what is ahead of where the player stands, fails a page that draws a map its game
// does not declare, and asks nothing of a run with no map.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import mapCheck, { aheadOf } from "../map-shows-ahead.check.ts";
import nextRowOnly from "../../../plants/screen/map-next-row-only.plant.ts";
import kindUnsaid from "../../../plants/screen/map-kind-unsaid.plant.ts";
import { mapFrame } from "../../../plants/screen/map-base.ts";
import { baseFrameV2 } from "../../../plants/screen/base.ts";
import { GRID_NAMES } from "../facts.ts";
import type { TestRoot } from "./ctx.ts";
import { faultsOf, onFrames, onPlant, testRoot } from "./ctx.ts";

let t: TestRoot;
beforeEach(() => {
  t = testRoot("stub");
});
afterEach(() => t.remove());

const codes = (v: { faults?: readonly { code: string }[] }) => new Set((v.faults ?? []).map((f) => f.code));

describe("screen.map-shows-ahead", () => {
  it("fails a map that draws only the next row: every later stop and every path is unseen", async () => {
    const v = await onPlant(mapCheck, nextRowOnly, t.ctx);
    expect(v.state).toBe("fail");
    expect(codes(v)).toEqual(new Set(["screen.map-stop-unseen", "screen.map-path-unseen"]));
    // Six stops past the first row and ten paths, at every size.
    expect(v.faults).toHaveLength((6 + 10) * GRID_NAMES.length);
    expect(v.faults![0]!.message).toMatch(/stop c \(elite\) is ahead and not drawn/);
  });

  it("fails stops that do not say their kind in words", async () => {
    const v = await onPlant(mapCheck, kindUnsaid, t.ctx);
    expect(v.state).toBe("fail");
    expect(codes(v)).toEqual(new Set(["screen.map-kind-unsaid"]));
    expect(v.faults![0]!.message).toMatch(/stop a does not say its kind \("Fight"\)/);
  });

  it("passes the contract page's map, every stop and path drawn, seen and named, at every size", async () => {
    const v = await onFrames(mapCheck, t.ctx, [mapFrame("contract/map")]);
    expect(faultsOf(v)).toEqual([]);
    expect(v.state).toBe("pass");
    expect(v.examined).toBe(GRID_NAMES.length);
  });

  it("reads only what is ahead: past the player's stop, a stop and path behind may go undrawn", async () => {
    const page = baseFrameV2("map").pages[GRID_NAMES[0]!]!;
    const m = page.game!.map!;
    expect(aheadOf({ ...m, at: "d" })).toEqual({ stops: ["f", "g", "boss"], paths: [["d", "f"], ["d", "g"], ["f", "boss"], ["g", "boss"]] });
    const behind = mapFrame("plant/map-past-d", (p) => {
      p.game = { ...p.game!, map: { ...m, at: "d" } };
      p.map = { stops: p.map!.stops.filter((s) => ["f", "g", "boss"].includes(s.id)), paths: p.map!.paths.filter((x) => ["d>f", "d>g", "f>boss", "g>boss"].includes(x.id)) };
    });
    const v = await onFrames(mapCheck, t.ctx, [behind]);
    expect(faultsOf(v)).toEqual([]);
  });

  it("fails a stop drawn as another kind, and one cut by the window", async () => {
    const f = mapFrame("plant/map-wrong", (p) => {
      p.map = { ...p.map!, stops: p.map!.stops.map((s) => (s.id === "c" ? { ...s, kind: "fight" } : s.id === "boss" ? { ...s, clip: "window" as const } : s)) };
    });
    const v = await onFrames(mapCheck, t.ctx, [f]);
    expect(faultsOf(v).filter((x) => x.startsWith("screen.map-kind-wrong"))).toHaveLength(GRID_NAMES.length);
    expect(v.faults!.find((x) => x.code === "screen.map-stop-unseen")!.message).toMatch(/stop boss \(boss\) is ahead and drawn where it cannot be seen \(cut by window\)/);
  });

  it("fails a page that draws a map's stops and declares no map", async () => {
    const f = mapFrame("plant/map-undeclared", (p) => {
      const { map: _drop, ...rest } = p.game!;
      p.game = rest;
    });
    const v = await onFrames(mapCheck, t.ctx, [f]);
    expect(codes(v)).toEqual(new Set(["screen.map-undeclared"]));
  });

  it("asks nothing of a run with no map: pages that declare and draw none pass, with nothing examined", async () => {
    const v = await onFrames(mapCheck, t.ctx, [baseFrameV2("between"), baseFrameV2("fight")]);
    expect(v.state).toBe("pass");
    expect(v.examined).toBe(0);
    expect(v.evidence).toMatch(/no run page declares a map of branching paths/);
  });
});
