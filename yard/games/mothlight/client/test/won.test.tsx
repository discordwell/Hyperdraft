// The last page of a run that was won lies on the sea of its last fight too, once the scene for it is there (skin/scenes/end.ts).

import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import type { Shape } from "../engine.tsx";
import client from "../index.tsx";
import { keptAt } from "../road/ending.tsx";
import { HERS_AT } from "../road/home.ts";
import type { Mood } from "../skin/light.ts";
import { PAGE } from "../skin/light.ts";
import { HORIZON } from "../skin/night.ts";
import { seenFrom } from "../skin/scenes/end.ts";
import { along, gone } from "../skin/scenes/end-air.ts";

beforeAll(() => {
  vi.stubGlobal("document", {});
  vi.stubGlobal("location", { search: "" });
  vi.stubGlobal("WebGL2RenderingContext", class {});
});
afterAll(() => void vi.unstubAllGlobals());

const sceneOf = (form: "desk" | "phone", size: { readonly w: number; readonly h: number }, speed: "normal" | "instant") => {
  const fit = boxFor(size, form), store = new Store<Shape>({ randomSeed: () => 1, strict: false, game: client, clock: { now: () => 0, loop: () => undefined, frozen: () => true }, storage: null, replayer: createReplayer });
  if (!fit.ok) throw new Error("no box");
  store.setSettings({ speed });
  store.loadFixture(client.frames.scripted().find((f) => f.id === "ending-won-deals")!.save as Shape["state"]);
  const { model } = store.getSnapshot();
  expect(client.views.route(model, null as never).view).toBe("ending");
  const scene = client.views.stage(model, fit.box, "ending")!;
  return { ...scene, mood: scene.mood as unknown as Mood };
};

it.each([["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }]] as const)("has Pip alone at the left of it, over the words, on a %s", (form, size) => {
  const { figures, mood, rect } = sceneOf(form, size, "normal");
  expect(figures.map((f) => f.art)).toEqual(["hero"]);
  expect(figures[0]!.feet.x).toBeLessThan(rect.w * 0.25);
  expect(figures[0]!.feet.y).toBeLessThan(rect.h * 0.5);
  expect(mood.page).toBe(PAGE.open);
  expect(mood.home).toBeGreaterThan(0);
});

it("has all of it there at once where nothing is to move", () => expect(sceneOf("desk", { w: 1728, h: 934 }, "instant").mood.home).toBe(0));

it("brings the ferry in out of the far dark, never back, and has her close by and in the picture when her lamp is lit", () => {
  const way = Array.from({ length: 120 }, (_, i) => gone(i / 10));
  way.slice(1).forEach((s, i) => expect(s).toBeGreaterThan(way[i]!));
  const [, far] = along(gone(0)), [x, near] = along(gone(HERS_AT / 1000));
  expect(far).toBeLessThan(near * 2);
  // What a picture 4.63 to each side has of it there, the eye five before the glass.
  expect(Math.abs(x) * 5 / (5 - near)).toBeLessThan(4.63 / 2);
  // An hour on she lies there still.
  expect(gone(3600) - gone(12)).toBeLessThan(2);
});

// Regression (a film of the phone, 2026-12-24): the water went up with Pip's feet, on a phone past the eye itself, so for a
// second the near end of the sea stood in the middle of the picture with nothing under it.
it.each([["desk", 0.5, -0.484], ["phone", 0.39, -0.436], ["opened on a phone", 0.39, 0.54]] as const)("has the sea go down from the eye as it draws back, and fill the picture to its foot: %s", (_, free, water) => {
  const seen = Array.from({ length: 80 }, (_, i) => seenFrom({ ms: i * 50, free, water }));
  expect(seen[0]!.eye).toBe(HORIZON);
  seen.forEach(({ eye, ground }, i) => {
    // The sea begins 0.6 before the eye, the glass is 5 from it and its foot at -2.5.
    expect(eye - ((eye - ground) / 0.6) * 5).toBeLessThan(-2.5);
    if (i > 0) expect(eye - ground).toBeGreaterThanOrEqual(seen[i - 1]!.eye - seen[i - 1]!.ground);
  });
});

// Regression (2026-12-24, whoever built the scene): in a window of 1440 by 900 seven relics beside the ways on were dots of 4 px.
it.each([[129, 7], [420, 12], [421, 7], [0, 1]])("shows the relics large enough to know, with %i px beside the ways on and %i of them", (room, n) => {
  const { size, over } = keptAt(room, n);
  expect(size).toBeGreaterThanOrEqual(40);
  if (!over) expect(n * (size + 14)).toBeLessThanOrEqual(room);
});
