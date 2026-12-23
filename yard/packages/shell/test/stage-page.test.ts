// The page a game's stage stands on (app/App.tsx `stagePage`). Regression (played, 2026-12-21): a new run's first fight
// opened behind the introduction's pictures, its foes already standing when they closed. From yard/:
//   node_modules/.bin/vitest run --config packages/shell/vitest.config.ts test/stage-page.test.ts

import { describe, expect, it } from "vitest";
import { begun, stagePage } from "../src/app/App.tsx";

describe("the page a stage stands on", () => {
  it("is still the title's under a run's introduction, where the stage stands there, and else the page's own", () => {
    expect(stagePage("fight", true, ["title", "run", "fight"])).toBe("title");
    expect(stagePage("fight", false, ["title", "run", "fight"])).toBe("fight");
    expect(stagePage("fight", true, ["fight"])).toBe("fight");
  });
});

// Regression (played, 2026-12-23): the guide's first words stood where the plates came in half a second later, and moved.
describe("a fight's guide", () => {
  it("waits until every fighter has come to its place once", () => {
    const scene = { figures: [{ id: "hero", kind: "fighter" }, { id: "e1", kind: "fighter" }, { id: "x", kind: "waiting" }] } as unknown as Parameters<typeof begun>[2];
    expect(begun(false, "fight", scene, new Set())).toBe(false);
    expect(begun(false, "fight", scene, new Set(["hero"]))).toBe(false);
    expect(begun(false, "fight", scene, new Set(["hero", "e1"]))).toBe(true);
    // One on its way to another place leaves the words where they stand.
    expect(begun(true, "fight", scene, new Set(["hero"]))).toBe(true);
    expect(begun(true, "reward", scene, new Set(["hero", "e1"]))).toBe(false);
    expect(begun(false, "fight", scene, null)).toBe(true);
  });
});
