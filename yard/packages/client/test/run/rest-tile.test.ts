// Regression (2026-12-03, VERIFY-client-b): while Rest's beat played, the REST
// tile under the morgue panel already read the next state, while the run bar
// still showed the HP before the rest. The tiles read the board shown.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { legalOf } from "../../src/shared/app/legal.ts";
import { exampleSession } from "../../src/shared/hooks/fixtures.ts";
import { assets, render } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";

/** The REST tile's line in the markup. */
const restLine = (markup: string): string | null => /<span class="ttl">REST<\/span><span class="say">([^<]*)<\/span>/.exec(markup)?.[1] ?? null;

describe("the REST tile", () => {
  it("keeps the day it is drawn on while Rest's beat plays", async () => {
    await assets();
    const { store, clock } = testStore();
    store.setSettings({ speed: "normal" });
    // Day 10 at 40 of 70 HP; resting heals to 61 (the wiki's example).
    store.load(exampleSession(noir, "rest-and-walk-the-beat", "start"));
    clock.advance(400);
    const before = restLine(render(store));
    expect(before).toBe("Heal 21, to 61 of 70.");
    const rest = legalOf(store.getSnapshot().obs!, "offDuty").find((l) => l.action.what === "rest")!;
    expect(store.press(rest.key)).toBeNull();
    clock.advance(50);
    const snap = store.getSnapshot();
    expect(snap.resting).toBe(true);
    // The run bar and the board still show day 10 at 40 HP; so does the tile.
    expect(snap.shown?.run.hp).toBe(40);
    expect(restLine(render(store))).toBe(before);
    store.timeline.finish();
    clock.advance(2000);
    // The next day has no off duty left.
    expect(restLine(render(store))).toBe("Heal at the morgue.");
  });
});
