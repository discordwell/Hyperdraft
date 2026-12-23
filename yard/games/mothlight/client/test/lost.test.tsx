// The last page of a run that was lost lies on the sea it was lost on (2026-12-23: a drawing of another sea came up over it).

import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { fight, play } from "../../test/table.ts";
import type { Shape } from "../engine.tsx";
import client from "../index.tsx";
import { PAGE } from "../skin/light.ts";

beforeAll(() => {
  vi.stubGlobal("document", {});
  vi.stubGlobal("location", { search: "" });
  vi.stubGlobal("WebGL2RenderingContext", class {});
});
afterAll(() => void vi.unstubAllGlobals());

const storeOf = () => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: false, game: client, clock: { now: () => 0, loop: () => undefined, frozen: () => true }, storage: null, replayer: createReplayer });
  store.setSettings({ speed: "instant" });
  return store;
};

it.each([["desk", { w: 1440, h: 900 }], ["phone", { w: 844, h: 390 }]] as const)("leaves Pip and who is left of the fight where they stood, in the dark, on a %s", (form, size) => {
  const fit = boxFor(size, form);
  if (!fit.ok) throw new Error("no box");
  const state = fight(["fold", "fold", "fold", "fold", "fold"], { room: "1_steps" }), store = storeOf();
  state.run.hp = 1;
  store.loadFixture(state);
  const before = client.views.stage(store.getSnapshot().model, fit.box, "fight")!;
  expect(before.figures.length).toBeGreaterThan(1);
  const ends = store.getSnapshot().legal.find((l) => l.action.t === "endTurn")!.key;
  store.press(ends);
  const { model } = store.getSnapshot();
  expect(client.views.route(model, null as never).view).toBe("ending");
  const after = client.views.stage(model, fit.box, "ending")!, places = (s: typeof before) => s.figures.map(({ id, art, feet, height, faces }) => ({ id, art, feet, height, faces }));
  expect(places(after)).toEqual(places(before));
  expect(after.mood).toMatchObject({ page: PAGE.open, dark: 1, alive: 0 });

  // Taken up again later, nobody remembers who was left: everyone who was in it stands there.
  const later = storeOf();
  later.loadFixture(play(state, ends));
  expect(client.views.stage(later.getSnapshot().model, fit.box, "ending")!.figures.map((f) => f.art)).toEqual(["hero", ...new Set(before.figures.slice(1).map((f) => f.art))]);
});
