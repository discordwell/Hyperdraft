// What a stage stands there with, and what it is still sent for (stage/app.ts `stands`, `ready`; stage/Stage.tsx).

import { createElement } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { LOOK_MS, QUIET_LOOKS, askFor, forgetComing, toCome } from "../../src/art/coming.ts";
import type { ArtTable, StageProps, StageTable } from "../../src/game.ts";
import { CANVAS, StandardStage } from "../../src/stage/Stage.tsx";
import { tiny } from "../fixture/game.tsx";
import { COMES_MS, layLine } from "../fixture/line.ts";
import { boxAt, testStore } from "../helpers.ts";
import { mounted } from "../mounted.ts";
import { fixtureTable, scene } from "./fixture.ts";
import { made } from "./stage-app.ts";

beforeEach(() => forgetComing());
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

// Regression (a first visit filmed on a line of 130 KB a second, 2026-12-24): a fight whose foes, cards and land were here stood under a still
// picture of the page before it, for 4.7 s on a phone, until the picture of a blow had come.
it("stands with its place and each figure in its idle, and without the poses they strike in", async () => {
  vi.useFakeTimers();
  const line = layLine();
  vi.stubGlobal("requestAnimationFrame", () => 0);
  vi.stubGlobal("cancelAnimationFrame", () => {});
  const art: ArtTable = { picture: (key) => `${key}.webp`, figure: (who, pose) => `${who}.${pose}.webp`, standIn: () => (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size.w}" height="${size.h}"/>` };
  const table: StageTable = { ...fixtureTable(), poses: () => ["idle", "attack"], backdrop: () => ({ picture: "road" }) };
  const { stage } = await made(() => {}, { table, art });
  stage.layout(1440, 900, 1, scene([]));
  const over = { stands: false, ready: false };
  void stage.stands().then(() => (over.stands = true));
  void stage.ready().then(() => (over.ready = true));
  expect(over).toEqual({ stands: false, ready: false });
  const asked = (): readonly string[] => line.asked.map((a) => a.url);
  while (!asked().includes("duelist.attack.webp")) await vi.advanceTimersByTimeAsync(COMES_MS / 4);
  expect([asked().toSorted(), over, toCome()]).toEqual([["duelist.attack.webp", "duelist.idle.webp", "road.webp"], { stands: true, ready: false }, []]);
  await vi.advanceTimersByTimeAsync(4 * COMES_MS);
  expect(over).toEqual({ stands: true, ready: true });
  vi.unstubAllGlobals();
});

// Regression (a first visit measured, 2026-12-24): a title with a stage on it asked for the canvas's ten scripts as it mounted, and its own
// pictures came behind them.
it("sends for its canvas behind the page's own pictures", async () => {
  const { store } = testStore({ game: tiny });
  store.newRun("regular", { seed: 1 });
  vi.stubGlobal("Image", class {});
  vi.stubGlobal("location", { search: "" });
  const want = vi.spyOn(CANVAS, "want").mockResolvedValue(true);
  const scene = tiny.views.stage(store.getSnapshot().model!, boxAt(1440, 900), "fight")!;
  const hero = askFor("assets/hero.webp");
  await mounted(createElement(StandardStage, { scene, table: tiny.stage, art: tiny.art, motion: () => "full", jump: null } as unknown as StageProps));
  await new Promise((r) => setTimeout(r, LOOK_MS * (QUIET_LOOKS + 1)));
  expect(want).not.toHaveBeenCalled();
  hero();
  await vi.waitFor(() => expect(want).toHaveBeenCalledOnce());
});
