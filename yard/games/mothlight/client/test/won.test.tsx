// The last page of a run that was won lies on the sea of its last fight too, once the scene for it is there (skin/scenes/end.ts).

import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import type { Shape } from "../engine.tsx";
import client from "../index.tsx";
import { HERS_AT } from "../road/home.ts";
import type { Mood } from "../skin/light.ts";
import { PAGE } from "../skin/light.ts";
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
