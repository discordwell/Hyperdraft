// How each foe strikes (BRIEF 5.99, 2026-12-22: "a foe goes to the hero and does its own thing"): the table in
// skin/foes.ts, and a blow on its own clock.

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { blowsOf } from "../skin/cast.ts";
import { BLOW, FOE_BLOWS, Foes, OWN_MOVES, STILL, type Blow } from "../skin/foes.ts";
import { poseAt } from "../skin/motions.ts";

const foes = Object.keys(game.content.enemies);

describe("the foes' blows", () => {
  it("has a row for every foe of the game, and uses every blow", () => {
    expect(foes.filter((id) => !Object.hasOwn(FOE_BLOWS, id.replace("delve_", ""))), "foes with no blow in client/skin/foes.ts").toEqual([]);
    const used = new Set<string>([...Object.values(FOE_BLOWS).flat(), ...Object.values(OWN_MOVES)]);
    expect(Object.keys(BLOW).filter((b) => !used.has(b))).toEqual([]);
  });

  it("begins and ends each blow standing still, so that no foe jumps as it takes its idle picture again", () => {
    for (const [name, m] of Object.entries(BLOW)) for (const at of [0, 1]) expect(poseAt(m, at, 0, STILL), `${name} at ${at}`).toEqual(STILL);
  });

  it("is at its blow on the frame the hit lands, is drawn back for the next, and stands idle once it is home", () => {
    const wolf = blowsOf("enemy/delve_wolf"), hit = poseAt(BLOW[wolf[0]], .5, 0, STILL);
    const f = new Foes();
    f.begin("e1", wolf, 2, 1000, 1280);
    expect(f.body("e1", 1270, 0)).not.toEqual(hit);
    f.landed(1280, 400);
    expect(f.body("e1", 1280, 0)).toEqual(hit);
    expect(f.body("e1", 1500, 0)!.nod).toBeGreaterThan(hit.nod + 20);
    f.landed(1680, 400);
    expect(f.body("e1", 1680, 0)).toEqual(hit);
    // Its legs still go while it has ground to cover.
    expect(f.body("e1", 2400, 9)!.stride).not.toBe(0);
    expect(f.body("e1", 2400, 0)).toBeNull();
    expect(f.moving()).toBe(false);
  });

  it("never waits for a blow that does not come", () => {
    const f = new Foes();
    f.begin("e1", blowsOf("enemy/delve_bear"), 0, 0, 0);
    const seen: (Blow | null)[] = [];
    for (let t = 0; t <= 1000; t += 20) seen.push(f.body("e1", t, 0));
    expect(Math.max(...seen.map((b) => b?.tilt ?? 0))).toBeGreaterThan(40);
    expect(seen.at(-1)).toBeNull();
  });
});
