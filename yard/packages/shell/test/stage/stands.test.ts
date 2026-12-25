// What a stage stands there with, and what it is still sent for (stage/app.ts `stands`, `ready`). A page that comes waits
// for the first (app/whole.ts). Regression (a first visit filmed on a line of 130 KB a second, 2026-12-24): it waited for
// every pose. A blow's picture comes behind all others, so a fight whose foes, cards and land were here stood drawn under
// a still picture of the page before it for 1.6 s on a desk and for 4.7 s on a phone.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { forgetComing, toCome } from "../../src/art/coming.ts";
import type { ArtTable, StageTable } from "../../src/game.ts";
import { COMES_MS, layLine } from "../fixture/line.ts";
import { fixtureTable, scene } from "./fixture.ts";
import { made } from "./stage-app.ts";

beforeEach(() => {
  vi.useFakeTimers();
  forgetComing();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("stands with its place and each figure in its idle, and without the poses they strike in", async () => {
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
  // The blow's picture is on its way: the stage stands, and the page waits for nothing.
  expect([asked().toSorted(), over, toCome()]).toEqual([["duelist.attack.webp", "duelist.idle.webp", "road.webp"], { stands: true, ready: false }, []]);
  await vi.advanceTimersByTimeAsync(4 * COMES_MS);
  expect(over).toEqual({ stands: true, ready: true });
});
