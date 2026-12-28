// Where in the picture a room acts (SceneDef.at; screen T0, 2026-12-04; the
// screen's core ask item 4): the owner wants combat read by eye (BRIEF 5.4:
// "I want the combat to be visual"), so the room's chips stand on its hazard
// (the cellar's drain, Pier Nine's cold water, Tar Street's fire) and what it
// brings in comes out of it, not from the right edge. Every room that hurts
// you or brings someone in says where, inside its picture, and the observation
// and the events carry it.

import { describe, expect, it } from "vitest";
import { observe, spendAction } from "@yard/core";
import { noir } from "../src/index.ts";
import { act, flatEvents, start } from "./verify/helpers.ts";

describe("a room that acts says where in its picture (SceneDef.at)", () => {

  // Regression (2026-12-24): the Ragpicker who waits at Dot's window came in with no word of the window, and crouched in the
  // air under its sill.
  it("who waits by a way comes in by it as it says", () => {
    const s = start(noir, { case: "somebodys_been_in_her_room", deck: Array<string>(15).fill("duck") });
    const o = observe(noir, s);
    if (o.screen.view !== "encounter") throw new Error("not in her room");
    const sill = o.screen.stage.place.ways.find((w) => w.id === "window")!.at;
    const arrived = flatEvents(act(noir, s, spendAction([])).events).flatMap((e) => (e.e === "arrived" ? [e["from"]] : []));
    expect(arrived).toEqual([{ x: 0.9, lift: 0.3, comes: (sill as { readonly comes?: unknown }).comes }]);
    expect(arrived[0]).toHaveProperty("comes.how", "jumps");
  });
});
