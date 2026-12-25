// Variants in the browser (BUILD.md V1; owner 2026-12-06, BRIEF 5.11: "let me play both the loose and the extra loose
// ones"): a new run is played under the one the page's address names, else the game's default; a run plays
// its variant through a reload; the page's title and the run bar name a variant other than the default and the title the
// build's commit; a save names its variant and a page of another variant refuses it with a sentence, never a crash;
// "Play again" keeps the variant; a run's record names it and replays to the same final state.
//
// The first game has one tuning since 2026-12-08 (BRIEF 5.19, the owner: "we shouldn't have two selectors"), so its
// title offers none and its run bar marks none; the mechanism, which the harness's other games use, is held
// here on a test game: noir's content with a test tuning beside it.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { Store } from "../../src/shared/app/store.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";

describe("the first game's one tuning", () => {
  // The owner, 2026-12-08 (BRIEF 5.19): "we shouldn't have two selectors for 'sort of more powerful' and 'even more
  // powerful'": the title offers Regular and Hard alone, and the run bar marks no variant.
  it("offers no variant on the title and marks none on the run bar, whatever the address names", async () => {
    await assets();
    const clock = new ManualClock();
    const store = new Store({ game: noir, clock, storage: null, strict: true, randomSeed: () => 7, variant: "extra-loose", onVariant: () => {} });
    store.setSettings({ speed: "instant" });
    expect(store.getSnapshot().variant).toBe("as-told");
    const markup = render(store);
    expect(tagsWith(markup, { role: "radio" })).toHaveLength(0);
    expect(tagsWith(markup, { "data-region": "variants" })).toHaveLength(0);
    store.newRun("hard", { seed: 3, mode: "fixture" });
    clock.advance(5000);
    expect(store.getSnapshot().obs!.run.tuning?.isDefault).toBe(true);
    expect(render(store)).not.toContain("data-variant=");
  });
});
