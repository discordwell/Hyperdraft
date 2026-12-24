// A fall that comes late. Regression (a player's film, 2026-12-23): the giant, struck soon after a fight began, took the
// blow upright, stood there with no health and turned black, because the painting of his fall was still on its way. Until
// it has come his standing body falls by its joints, and a fall begun so ends so.
import { beforeEach, expect, it, vi } from "vitest";
import { noir } from "@yard/content-noir";
import type { ActorView as View } from "../../src/stage/actors.ts";
import type { Rig } from "../../src/stage/director.ts";
import type { Sample } from "../../src/stage/rig.ts";

/** The bodies that have come, of everybody's in every pose: only a build knows which there are. */
const here = new Set<string>();
vi.mock("../../src/stage/body.ts", async (real) => ({ ...(await real<object>()), isMade: () => true, bodyState: (file: string) => (here.has(file) ? "ready" : "coming") }));
const { ActorView } = await import("../../src/stage/actors.ts");
const { realArt } = await import("./art-geometry.ts");
const { assetErrors } = await import("../../src/shared/assets/resolve.ts");

const r = { who: 1, kind: "fighter", role: "elite", side: -1, height: 400, clip: null } as unknown as Rig;
const at = (pose: string) => ({ x: 900, y: 590, ground: 590, rotation: 0, skew: 0, body: null, sx: 1, sy: 1, pose, from: null, drain: 0 }) as unknown as Sample;
const stands = (v: View, pose: string) => {
  const s = v.stance(r, at(pose), (f) => here.has(f))!;
  return { file: s.file, does: s.does };
};

let sal: View;
beforeEach(async () => {
  await realArt(noir.content);
  here.clear();
  here.add("char.big_sal.idle");
  sal = new ActorView();
  sal.load("big_sal", "elite", 1, "measures");
});

it("falls by the joints of the body he stands in while his painted fall is on its way, and to the end by them", () => {
  expect(sal.acts("defeat")).toBe(true);
  expect(stands(sal, "defeat")).toEqual({ file: "char.big_sal.idle", does: "defeat" });
  here.add("char.big_sal.defeat");
  expect(stands(sal, "defeat")).toEqual({ file: "char.big_sal.idle", does: "defeat" });
});

it("falls as he is painted once that has come", () => {
  here.add("char.big_sal.defeat");
  expect(sal.acts("defeat")).toBe(false);
  expect(stands(sal, "defeat")).toEqual({ file: "char.big_sal.defeat", does: "" });
});

// Regression (somebody who plays him, 2026-12-24): of the marked man on the last car up the hill, who stands by in a body of
// his own, the stage asked for a painting in which he fights. There is none, and the page told of an error.
it("asks of somebody who only stands by for the painting of him that there is", () => {
  const told = assetErrors.length;
  new ActorView().load("marked_man", "person", 3, "measures");
  expect(assetErrors.slice(told)).toEqual([]);
});
