// A plate's bar (ui/plate/Fill.tsx). Regression (the Beast's and Delve's fights looked at frame by frame, 2026-12-23): a
// bar was at its new length on the blow's contact, so what the blow took was never seen.

import { expect, it } from "vitest";
import { fillTo } from "../src/ui/plate/Fill.tsx";

it("a blow's part runs out and a gain runs in, and a run under way goes on through the page's other draws", () => {
  const full = fillTo(null, 1, 1);
  expect(full.runs).toBeNull();
  const hurt = fillTo(full, 0.6, 0.6);
  expect(hurt.runs).toBe("down");
  expect(fillTo(hurt, 0.6, 0.6)).toBe(hurt);
  expect(fillTo(hurt, 0.8, 0.8).runs).toBe("up");
});
