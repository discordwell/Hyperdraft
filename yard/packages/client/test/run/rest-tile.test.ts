// Regression (2026-12-03, VERIFY-client-b): while Rest's beat played, the REST
// tile under the morgue panel already read the next state, while the run bar
// still showed the HP before the rest. The day off's place (office-and-city.md
// §5: Act 1's cot in the office) reads the board shown.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { legalOf } from "../../src/shared/app/legal.ts";
import { exampleSession } from "../../src/shared/hooks/fixtures.ts";
import { assets, render } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";

/** Rest as the cot draws it: its heal a symbol and a number, its words the tooltip; or "closed" when no day off may be taken. */
const restLine = (markup: string): string | null => {
  if (/data-dayoff="rest"[^>]*data-closed="true"/.test(markup)) return "closed";
  const line = /aria-label="Rest\. ([^"]*)"/.exec(markup)?.[1]?.replace(/&#x27;/g, "'");
  const gives = /data-dayoff="rest"[^]*?class="fact-n"[^>]*>([^<]*)</.exec(markup)?.[1];
  return gives === undefined || line === undefined ? null : `${gives} ${line}`;
};

describe("Rest at the cot", () => {
  it("keeps the day it is drawn on while Rest's beat plays", async () => {
    await assets();
    const { store, clock } = testStore();
    store.setSettings({ speed: "normal" });
    // Day 10, with more missing than a Rest heals (the wiki's example).
    store.load(exampleSession(noir, "rest-and-walk-the-beat", "start"));
    clock.advance(400);
    store.goHub({ at: "office" });
    const before = restLine(render(store));
    const { run, screen } = store.getSnapshot().obs!;
    if (screen.view !== "board") throw new Error("no board to rest from");
    // The words table's words (2026-12-09).
    expect(before).toBe(`+${screen.restHeals} The cot. You heal ${screen.restHeals} HP. It takes today and one of your days off.`);
    const rest = legalOf(store.getSnapshot().obs!, "offDuty").find((l) => l.action.what === "rest")!;
    expect(store.press(rest.key)).toBeNull();
    clock.advance(50);
    const snap = store.getSnapshot();
    expect(snap.resting).toBe(true);
    // The run bar and the office still show day 10 and its HP; so does the cot.
    expect(snap.shown?.run.hp).toBe(run.hp);
    expect(restLine(render(store))).toBe(before);
    store.timeline.finish();
    clock.advance(2000);
    // The next day has no off duty left.
    store.goHub({ at: "office" });
    expect(restLine(render(store))).toBe("closed");
  });
});
