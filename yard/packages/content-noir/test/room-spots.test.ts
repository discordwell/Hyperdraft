// Where in the picture a room acts (SceneDef.at; screen T0, 2026-12-04; the
// screen's core ask item 4): the owner wants combat read by eye (BRIEF 5.4:
// "I want the combat to be visual"), so the room's chips stand on its hazard
// (the cellar's drain, Pier Nine's cold water, Tar Street's fire) and what it
// brings in comes out of it, not from the right edge. Every room that hurts
// you or brings someone in says where, inside its picture, and the observation
// and the events carry it.

import { describe, expect, it } from "vitest";
import type { CaseDef, GameEvent, Mark } from "@yard/core";
import { observe, opsIn, spendAction } from "@yard/core";
import { noir } from "../src/index.ts";
import { act, flatEvents, start } from "./verify/helpers.ts";

const x = (m: Mark) => (typeof m === "number" ? m : m.x);
const lift = (m: Mark) => (typeof m === "number" ? 0 : m.lift);

/** A room that hits you or brings an enemy in. */
const acts = (c: CaseDef) => (c.scene.pattern?.actions ?? []).some((a) => opsIn(a.effect).some((op) => op.op === "summon" || (op.op === "damage" && op.target.sel === "player")));

describe("a room that acts says where in its picture (SceneDef.at)", () => {
  it("every room that hurts you or brings someone in has a spot, inside the picture", () => {
    const rooms = Object.values(noir.content.cases).filter(acts);
    // The Jungle's Scene does nothing since batch B2 staged it (the second Buzzard is gone; the road kid stands from turn 1).
    expect(rooms.filter((c) => c.act === 1).map((c) => c.id).sort()).toEqual(["a_truck_off_pier_nine_act1", "rats_in_the_coal_cellar_act1", "smoke_over_tar_street", "wine_cellar"]);
    for (const c of rooms) {
      expect(c.scene.at, c.id).toBeDefined();
      const at = c.scene.at!;
      expect(x(at) > 0 && x(at) < 1 && lift(at) >= 0 && lift(at) < 0.82, `${c.id} at ${JSON.stringify(at)}`).toBe(true);
    }
  });

  it("the observation says where the room acts, and the cellar's rats come up out of the drain", () => {
    const deck = Array<string>(15).fill("duck");
    const s = start(noir, { case: "wine_cellar", deck, picks: [{ actor: "scene", turn: 1, action: "one_rat" }], coins: [{ wave: 0, later: true }] });
    const o = observe(noir, s);
    if (o.screen.view !== "encounter") throw new Error("not in the cellar");
    expect(o.screen.scene.at).toBe(0.9);
    expect(o.screen.scene.at).toEqual(o.screen.stage.place.ways.find((w) => w.id === "drain")!.at);
    const events = flatEvents(act(noir, s, spendAction([])).events) as readonly GameEvent[];
    const arrived = events.filter((e) => e.e === "arrived");
    expect(arrived.length).toBeGreaterThan(0);
    for (const e of arrived) if (e.e === "arrived") expect(e.from).toBe(0.9);
  });

  it("the coal cellar's rats come up its chute, the way the chute is", () => {
    const deck = Array<string>(15).fill("duck");
    const s = start(noir, { case: "rats_in_the_coal_cellar_act1", deck });
    const o = observe(noir, s);
    if (o.screen.view !== "encounter") throw new Error("not in the coal cellar");
    const chute = o.screen.stage.place.ways.find((w) => w.id === "chute")!.at;
    expect(o.screen.scene.at).toEqual(chute);
    const events = flatEvents(act(noir, s, spendAction([])).events) as readonly GameEvent[];
    const arrived = events.filter((e) => e.e === "arrived");
    expect(arrived.length).toBeGreaterThan(0);
    for (const e of arrived) if (e.e === "arrived") expect(e.from).toEqual(chute);
  });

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

  it("a room that acts nowhere in particular (the study's lights) has no spot", () => {
    const study = observe(noir, start(noir, { case: "ashworth_study", deck: Array<string>(10).fill("duck") }));
    if (study.screen.view !== "encounter") throw new Error("not in the study");
    expect(study.screen.scene.at).toBeNull();
  });
});
