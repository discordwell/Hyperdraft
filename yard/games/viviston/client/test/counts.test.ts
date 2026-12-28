// What an open page counts while a fight stands under it.
import { expect, it } from "vitest";
import { counts, fighting } from "../bar.ts";

// Regression (2026-12-26): the map and the signs, opened in a fight, showed 6 containers while the bar of the fight had 5.
it("a page opened in a fight has the numbers of that fight, and those of the run again after it", () => {
  const run = { blood: 60, bloodMax: 70, containers: 8, lights: 22, day: 13, page: { at: "fight" } };
  counts.says({ blood: 62, containers: 6 });
  expect(fighting(run, counts.now())).toEqual({ ...run, blood: 62, containers: 6 });
  counts.says(null);
  expect(fighting(run, counts.now())).toBe(run);
});
