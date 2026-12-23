// What rides the train is laid by the outline of what it stands on (rail/outline.ts). One whose picture the line refused is
// read once it has come. Regression (2026-12-23, a line whose gateway refuses new connections for seconds or minutes): the
// first try's nothing was kept as the answer, and cows and fire had nowhere to stand for the rest of the fight.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AGAIN_MS } from "../../../../packages/shell/src/art/again.ts";
import { forgetComing } from "../../../../packages/shell/src/art/coming.ts";
import type { ArtTable } from "../../../../packages/shell/src/game.ts";
import { COMES_MS, layLine } from "../../../../packages/shell/test/fixture/line.ts";
import { Outlines } from "../rail/outline.ts";

const art: ArtTable = { picture: (key) => `${key}.webp`, figure: (key, pose) => `${key}.${pose}.webp`, standIn: () => () => "<svg/>" };
let line: ReturnType<typeof layLine>;

beforeEach(() => {
  vi.useFakeTimers();
  forgetComing();
  line = layLine();
  line.down = true;
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("reads an outline once its picture has come, and asks for nothing more when the stage has gone", async () => {
  const kept = new Outlines(art);
  const gone = new Outlines({ ...art });
  await Promise.all([kept.load("car_brace"), gone.load("car_bellows"), vi.advanceTimersByTimeAsync(COMES_MS)]);
  expect(kept.of("car_brace")).toBeNull();
  gone.destroy();
  line.down = false;
  await vi.advanceTimersByTimeAsync(AGAIN_MS[0]! + 4 * COMES_MS);
  expect(kept.of("car_brace")).not.toBeNull();
  expect(line.asked.map((a) => a.url).filter((u) => u.startsWith("car_bellows"))).toHaveLength(1);
});
