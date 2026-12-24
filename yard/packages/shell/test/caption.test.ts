// Lines said over the stage (src/ui/Caption.tsx): when what is said counts as wrapped, which is when its speaker's long
// name gives it room. The room itself is read in a browser (gfx/input/caption.touch.spec.ts).

import { expect, it } from "vitest";
import { wraps } from "../src/ui/Caption.tsx";

const line = (top: number, bottom: number) => ({ top, bottom });

it("counts a line said as wrapped once a part of it stands under the rest, and not for a mark that stands a little lower in it", () => {
  expect(wraps([])).toBe(false);
  expect(wraps([line(10, 28)])).toBe(false);
  // Two runs on one line, the second a smaller face that sits lower.
  expect(wraps([line(10, 28), line(14, 28)])).toBe(false);
  expect(wraps([line(10, 28), line(28, 46)])).toBe(true);
});
