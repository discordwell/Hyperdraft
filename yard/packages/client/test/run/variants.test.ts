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
import type { Game, NamedTuning } from "@yard/core";
import { noir } from "@yard/content-noir";
import { Store } from "../../src/shared/app/store.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import type { KeyValueStore } from "../../src/shared/session/save.ts";
import { memoryStore, readSave } from "../../src/shared/session/save.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";

const STEP: NamedTuning = { name: "step", title: "Step", about: "A test tuning: Jab hits harder.", sets: { "cards.jab.base.effect.0.amount": 7 } };
const tuned: Game = { ...noir, tunings: { base: noir.content, list: [{ name: "base", title: "Base", about: "The content as written.", sets: {} }, STEP] } };

function pageStore(storage: KeyValueStore | null, variant: string | null, moved: string[] = []): { readonly store: Store; readonly clock: ManualClock } {
  const clock = new ManualClock();
  const store = new Store({ game: tuned, clock, storage, strict: true, randomSeed: () => 7, variant, onVariant: (v) => moved.push(v) });
  store.setSettings({ speed: "instant" });
  return { store, clock };
}

/** Plays the first `n` legal actions of a session. */
function playSome(s: Session, n: number): void {
  for (let i = 0; i < n && s.obs().screen.view !== "over"; i++) {
    const r = s.act(s.obs().legal[0]!.key);
    if (!r.ok) throw new Error(r.reason);
  }
}

describe("a save names its variant", () => {
  function savedXl(): KeyValueStore {
    const storage = memoryStore();
    const s = Session.newRun(tuned, { seed: 9, difficulty: "regular", tuning: "step" }, { mode: "run", store: storage, profile: { ...NEW_CLIENT_PROFILE, runsPlayed: 2 } });
    playSome(s, 3);
    return storage;
  }

  it("is refused by a page of another variant with a sentence, its profile kept, and no crash", async () => {
    await assets();
    const storage = savedXl();
    const l = readSave(storage, tuned, "base");
    expect(l.kind).toBe("otherVariant");
    expect(l.kind === "otherVariant" ? [l.saved, l.page, l.profile.runsPlayed] : []).toEqual(["step", "base", 2]);
    const { store } = pageStore(storage, "base");
    expect(store.continueRun()).toBe(false);
    const title = render(store);
    expect(title).toContain("You have a run saved in Step.");
    expect(tagsWith(title, { "data-control": "open-variant" })[0]).toContain('href="?variant=step"');
    expect(tagsWith(title, { "data-control": "continue" })).toHaveLength(0);
  });
});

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
