// The runs before this one, on the page of its end: LAST RUNS and a cross said nothing, and people pressed the words (12-24).

import { createElement } from "react";
import { expect, test } from "vitest";
import type { PastRun } from "../../../../packages/shell/src/session/past.ts";
import { Before } from "../pages.tsx";
import { drawn } from "./drawn.tsx";

const run = (floor: number, won = false): PastRun => ({ won, difficulty: "hard", at: `2026-12-24T0${floor % 10}:00:00Z`, where: `on floor ${floor}`, by: won ? null : "The boy" });
const says = (runs: readonly PastRun[]): string => drawn({ w: 1440, h: 800 }, "desk", () => createElement(Before, { phone: false, runs }));

test("each says its floor without being pointed at, and with none before it nothing is there", () => {
  expect(says([run(9), run(13, true), run(4)]).replace(/<[^>]*>/g, " ").match(/\d+/g)).toEqual(["9", "13", "4"]);
  expect(says([])).toBe("");
});
