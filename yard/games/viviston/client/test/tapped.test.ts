// A finger on the map (`tapped.ts`).
import { expect, it } from "vitest";
import { UNREAD, tapOn } from "../tapped.ts";

// Regression (2026-12-26): a tap meant to put a stop's sheet away fell on the fight beside it, that one's sheet came with "Go" in the same place, the next tap was on it, and four days were gone.
it("a tap beside an open sheet only puts it away, and nothing sets out before the sheet can have been read", () => {
  expect(tapOn("s3", "s4", 5000)).toBe("closes");
  expect(tapOn("s3", null, 5000)).toBe("closes");
  // On the very middle of another stop it opens that one: to compare two each had to be tapped twice (a player, 2026-12-28).
  expect([tapOn("s3", "s4", 5000, true), tapOn("s3", "s4", 0, true), tapOn("s3", null, 5000, true), tapOn("s4", "s4", UNREAD, true)]).toEqual(["looks", "looks", "closes", "goes"]);
  expect(tapOn(null, "s4", 0)).toBe("looks");
  expect(tapOn("s4", "s4", UNREAD - 1)).toBeNull();
  expect(tapOn("s4", "s4", UNREAD)).toBe("goes");
});
