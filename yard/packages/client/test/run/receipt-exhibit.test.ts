// Regression (Her Mark 5; the owner of a fight, BRIEF 5.24: "does that give you any reward?"): an exhibit a fight gave
// (Big Sal's ledger page, Mr. Ashworth's letter and seven more) showed in the Casebook and on the Ball's tile, never on
// the receipt of the fight that gave it. The receipt now keeps the flags the fight wrote and names its exhibits.

import { describe, expect, it } from "vitest";
import type { FlagId } from "@yard/core";
import { noir, wineCellarExample } from "@yard/content-noir";
import { exampleSession, firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";

describe("the receipt names the exhibit a fight gave", () => {
  it("keeps what the fight wrote as it closed", () => {
    const s = firstTurnSession(noir, "big_sals_back_office", { oneBlow: true, cards: Array.from({ length: 12 }, () => "jab") });
    s.act(s.obs().legal.find((l) => l.action.t === "play" && l.action.target !== null)!.key);
    expect(s.receipt?.flags).toEqual(["sal_page"]);
  });

  it("draws each exhibit by its name, its meaning a tooltip, and leaves a flag with no name off", async () => {
    await assets();
    const t = testStore();
    t.store.load(exampleSession(noir, "wine-cellar", wineCellarExample.script.filter((st) => "act" in st).length));
    t.clock.advance(400);
    t.store.timeline.finish();
    t.clock.advance(400);
    const session = t.store.currentSession()!;
    expect(t.store.getSnapshot().obs?.screen.view).toBe("reward");
    session.receipt = { ...session.receipt!, flags: ["sal_page", "cufflink"] as FlagId[] };
    t.store.goHub({ at: "office" });
    const markup = render(t.store);
    const shown = tagsWith(markup, { "data-receipt-exhibit": "sal_page" });
    expect(shown).toHaveLength(1);
    const sal = noir.content.flags["sal_page" as FlagId]!;
    expect(markup).toContain(`>${sal.name!.replace(/'/g, "&#x27;")}<`);
    expect(markup).toContain(`aria-label="${sal.name!.replace(/'/g, "&#x27;")}. ${sal.meaning.replace(/'/g, "&#x27;")}"`);
    expect(tagsWith(markup, { "data-receipt-exhibit": "cufflink" })).toHaveLength(0);
  });
});
