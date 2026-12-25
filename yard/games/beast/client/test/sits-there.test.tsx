// Regression (filmed, 2026-12-25): in a room where everything sleeps the sleepers walked in from the side, with their steps.
import * as THREE from "three";
import { expect, it } from "vitest";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { ONE_HAND } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { cues } from "../beats.tsx";
import { cageOf } from "../card-now.ts";
import { counted } from "../engine.tsx";
import type { BeastState, Model } from "../shape.tsx";
import { makeCast } from "../skin/cast.ts";
import { stanced } from "../skin/foe-acts.ts";
import { standing } from "../table.tsx";

it("whoever sleeps in a room one hand long is there before anybody has come, with no way in and no step; whoever is awake comes in", () => {
  const rooms = ONE_HAND.flat().map((caseId) => counted(encounterState(game, { caseId, difficulty: "regular", soured: false, deck: [], relics: [], flags: [], hp: 70 }, 3) as unknown as BeastState));
  for (const obs of rooms) {
    const asleep = cageOf(obs)!.oneHand!.asleep, all = obs.screen.view === "encounter" ? obs.screen.enemies : [];
    expect(standing({ obs, shown: null, view: { encounter: { turn: 0, enemies: [] } } } as unknown as Model).map((e) => e.uid)).toEqual(asleep);
    for (const e of all) expect(cues.beats({ t: "event", event: { e: "arrived", enemy: e.uid, def: e.enemy, hp: e.hp, cast: null, from: null }, within: [] } as never, { obs, before: null, level: "light" } as never).length === 0).toBe(asleep.includes(e.uid as never));
  }
});

// Regression (filmed, 2026-12-25): the men stood for the first third of a second, and only then sat down.
it("whoever sleeps there sits from the first picture he is in", () => {
  for (const key of ["enemy/beast_guard", "enemy/beast_a2_security", "enemy/beast_grey"]) {
    const f = makeCast(stanced(key, "sleeps"));
    const high = (time: number): number => { f.root.position.set(0, 0, 0); f.root.rotation.set(0, 0, 0); f.root.scale.set(1, 1, 1); f.animate(time, 0, 0); f.root.updateMatrixWorld(true); return new THREE.Box3().setFromObject(f.root, true).max.y; };
    const first = high(1);
    expect(Math.abs(high(4) - first), key).toBeLessThan(0.06);
  }
});
