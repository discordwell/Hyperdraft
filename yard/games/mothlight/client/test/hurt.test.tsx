// How little health is left is told by Pip itself, to the eye and to the ear: 7 of 64 looked and sounded like 64 (2026-12-23).

import * as THREE from "three";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { fight } from "../../test/table.ts";
import { audio } from "../audio/index.ts";
import { failsNow, wingsHeard } from "../audio/hurt.ts";
import type { Shape } from "../engine.tsx";
import { faintAt } from "../faint.tsx";
import { TRIES, falteringAt, falters } from "../falter.ts";
import client from "../index.tsx";
import { makePip } from "../skin/pip.ts";
import { wornBy } from "../skin/tells.ts";

// A browser as far as Pip asks for one: a canvas its wings are painted on, and a page the sea may be drawn behind.
beforeAll(() => {
  const pen: object = new Proxy({}, { get: () => () => pen, set: () => true });
  vi.stubGlobal("document", { createElement: () => ({ getContext: () => pen }) });
  vi.stubGlobal("Path2D", class {});
  vi.stubGlobal("location", { search: "" });
  vi.stubGlobal("WebGL2RenderingContext", class {});
});
afterAll(() => void vi.unstubAllGlobals());

/** The page a state opens on, still. */
function modelOf(state: GameState) {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: false, game: client, clock: { now: () => 0, loop: () => undefined, frozen: () => true }, storage: null, replayer: createReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  return store.getSnapshot().model;
}
const room = (hp: number): GameState => {
  const state = fight(["fold", "fold", "fold", "fold", "fold"], { room: "1_steps" });
  Object.assign(state.run, { hp, maxHp: 64 });
  return state;
};

it("stands well, a little worn under two thirds of its health, and hurt under a third, in a fight and between two", () => {
  expect([64, 43, 42, 22, 21, 7].map((hp) => wornBy(hp, 64))).toEqual([0, 0, 1, 1, 2, 2]);
  const box = boxFor({ w: 1440, h: 900 });
  if (!box.ok) throw new Error("no box");
  const m = modelOf(room(15));
  for (const page of ["fight", "reward", "run"] as const) expect(client.views.stage(m, box.box, page)?.figures.find((f) => f.art === "hero")?.mood, page).toMatchObject({ worn: 2, health: 15 / 64 });
});

it("hangs its wings lower and stands smaller at each step, and is whole again when it is healed", () => {
  const pip = makePip();
  const tall = (worn: number) => {
    let high = -Infinity;
    // Over some seconds of flight, for a wing beats.
    for (let time = 0; time < 4; time += 0.03) {
      pip.worn(worn);
      pip.animate(time, 0, 0);
      pip.root.updateMatrixWorld(true);
      high = Math.max(high, new THREE.Box3().setFromObject(pip.root).max.y);
    }
    return high;
  };
  const [well, little, hurt, healed] = [tall(0), tall(1), tall(2), tall(0)];
  expect(little).toBeLessThan(well - 0.02);
  expect(hurt).toBeLessThan(little - 0.08);
  expect(healed).toBe(well);
});

it("tries its wings when it is badly hurt, is lifted a little and sinks as they let go, and only then", () => {
  falters(0);
  const [{ at, ms }] = TRIES, [rests, tries, lets] = [at - 100, at + 260, at + ms + 60].map(falteringAt);
  expect(rests).toEqual({ up: 0, sags: 0 });
  expect(tries!.up).toBeGreaterThan(0.7);
  expect(lets).toMatchObject({ up: 0 });
  expect(lets!.sags).toBeGreaterThan(0.7);
  const pip = makePip(), body = pip.joints.flight;
  const stands = (worn: number, how: ReturnType<typeof falteringAt>) => (pip.worn(worn, 0, how), pip.animate(1, 0, 0), body.position.y);
  expect(stands(2, tries!)).toBeGreaterThan(stands(2, rests!) + 0.02);
  expect(stands(2, lets!)).toBeLessThan(stands(2, rests!) - 0.02);
  for (const worn of [0, 1]) expect(stands(worn, tries!)).toBe(stands(worn, rests!));
});

it("lets its wings be heard to give out while it is hurt in a fight, and nowhere else", () => {
  const heard = (state: GameState, page: "fight" | "reward" | "run" = "fight", hp?: number) => {
    const m = modelOf(state);
    return wingsHeard(page, client.engine.observe(state), hp === undefined ? m.view : { ...m.view!, hp });
  };
  expect(heard(room(15))).toBe(true);
  expect(heard(room(40))).toBe(false);
  // By the health the page shows: a blow on its way has not landed, and a cure is felt as it comes.
  expect(heard(room(15), "fight", 40)).toBe(false);
  expect(heard(room(40), "fight", 15)).toBe(true);
  expect(heard(room(15), "fight", 0)).toBe(false);
  for (const page of ["reward", "run"] as const) expect(heard(room(15), page)).toBe(false);
  // Nor once the last foe is down.
  const view = modelOf(room(15)).view!;
  expect(wingsHeard("fight", client.engine.observe(room(15)), { ...view, encounter: { ...view.encounter!, enemies: [] } })).toBe(false);
});

it("goes dull round Pip while it is hurt in a fight, and is clear again as it is healed", () => {
  const m = modelOf(room(15)), obs = client.engine.observe(room(15));
  const dull = (hp: number, page: "fight" | "reward" = "fight") => (audio.hush!(page, obs, { ...m, view: { ...m.view!, hp } }), audio.muffled!(page, obs));
  expect([dull(40), dull(15), dull(9), dull(40), dull(9), dull(9, "reward")]).toEqual([false, true, true, false, true, false]);
  expect(failsNow()).toBe(false);
});

// From film, 2026-12-24: at 2 of 64 health the sea, the light and the picture's edge stood as at full health.
it("lets the night close in below a third of all health, deeper the less is left, and not once the run is lost", () => {
  expect([64, 40, 22].map((hp) => faintAt(hp, 64))).toEqual([0, 0, 0]);
  expect(faintAt(15, 64)).toBeGreaterThan(0.2);
  expect(faintAt(2, 64)).toBeGreaterThan(faintAt(15, 64));
  expect(faintAt(0, 64)).toBe(0);
});
