// The list of what each way of ending a case pays. Regression: a way that gives something besides gold, a card or a
// relic did not say so, and the two ways of One of Each read alike (2026-12-22).

import { beforeAll, describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, frameAt, render } from "./helpers.ts";

describe("what each way of ending a case pays", () => {
  beforeAll(assets);

  it("shows a card thrown out of the deck beside the gold", () => {
    const { store, clock } = testStore();
    store.setSettings({ speed: "instant" });
    store.load(firstTurnSession(noir, "one_of_each"));
    clock.advance(400);
    const page = render(store, frameAt(1728, 934));
    /** The row of the list that one way of ending it has, up to the next. */
    const row = (way: string): string => page.split("data-pays=").find((r) => r.includes(`aria-label="${way}. Pays`)) ?? "";
    expect(row("The living win")).toContain('data-sym="remove"');
    expect(row("The dead win")).toContain('data-sym="coin"');
    expect(row("The dead win")).not.toContain('data-sym="remove"');
  });
});
