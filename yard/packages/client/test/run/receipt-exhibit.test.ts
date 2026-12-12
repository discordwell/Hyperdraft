// Regression (Her Mark 5; the owner of a fight, BRIEF 5.24: "does that give you any reward?"): an exhibit a fight gave
// (Big Sal's ledger page, Mr. Ashworth's letter and seven more) showed in the Casebook and on the Ball's tile, never on
// the receipt of the fight that gave it. The receipt now keeps the flags the fight wrote and names its exhibits.

import { describe, expect, it } from "vitest";
import type { EventBlock, FlagId, Observation } from "@yard/core";
import { noir, wineCellarExample } from "@yard/content-noir";
import { exampleSession, firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { receiptOf } from "../../src/shared/session/receipt.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";

const flag = (id: string) => ({ e: "flag", flag: id as FlagId });

/** A victory's close as the closing step logs it, with these flag events under the close. */
const won = (flags: readonly string[]): EventBlock[] => [
  { block: "encounterEnd", label: "close", children: [{ e: "encounterEnded", result: "victory", way: "cracked" }, ...flags.map(flag)] } as unknown as EventBlock,
];

/** The case's first turn, its optional step filled or not. */
function before(caseId: string, filled: boolean): Observation {
  const o = firstTurnSession(noir, caseId).obs();
  if (o.screen.view !== "encounter" || o.screen.optional === null) throw new Error(`${caseId}: no optional step`);
  return { ...o, screen: { ...o.screen, optional: { ...o.screen.optional, filled } } };
}

describe("the receipt names the exhibit a fight gave", () => {
  it("keeps the flags the close wrote, and the optional step's when it filled on an earlier turn", () => {
    const o = firstTurnSession(noir, "big_sals_back_office").obs();
    expect(receiptOf(won(["sal_page"]), o, o)?.flags).toEqual(["sal_page"]);
    expect(receiptOf(won([]), o, o)?.flags).toBeUndefined();
    // The pin under the seats (the Last Rally's optional step) writes A brass lamp pin as it fills.
    const filled = before("union_hall_the_last_rally", true);
    expect(receiptOf(won([]), filled, filled)?.flags).toEqual(["lapel_lamp"]);
    const open = before("union_hall_the_last_rally", false);
    expect(receiptOf(won([]), open, open)?.flags).toBeUndefined();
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
