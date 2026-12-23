// The page a game's stage stands on (app/App.tsx `stagePage`). Regression (played, 2026-12-21): a new run's first fight
// opened behind the introduction's pictures, its foes already standing when they closed. From yard/:
//   node_modules/.bin/vitest run --config packages/shell/vitest.config.ts test/stage-page.test.ts

import { describe, expect, it } from "vitest";
import { stagePage } from "../src/app/App.tsx";

describe("the page a stage stands on", () => {
  it("is still the title's under a run's introduction, where the stage stands there, and else none until it closes", () => {
    expect(stagePage("fight", true, ["title", "run", "fight"])).toBe("title");
    expect(stagePage("fight", false, ["title", "run", "fight"])).toBe("fight");
    expect(stagePage("fight", true, ["fight"])).toBeNull();
    expect(stagePage("fight", false, ["fight"])).toBe("fight");
    expect(stagePage("run", false, ["fight"])).toBeNull();
  });
});
