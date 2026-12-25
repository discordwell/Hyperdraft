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
import { REST_DARK_MS, restHold, restLine as restWords, wordsIn } from "../../src/shared/app/store.ts";
import { READ_MS_PER_WORD } from "../../src/shared/timeline/durations.ts";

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

  // Regression (Her Mark 4a's look, finding 6): Rest's beat held 1.2 s in every act, so its line (story v3 10.1, 12 and
  // 13 words in Acts 2 and 3) was gone before it could be read. It holds the heal's rise and the line's reading time.
  // The words table (2026-12-09) leaves Rest's close a picture with no words (BUILD-WORDS W4), so the beat holds the dark
  // he lies down in alone, and a line put back would hold its reading time again.
  it("holds Rest's line on screen for the time it takes to read, in every act", async () => {
    for (const act of [1, 2, 3]) expect(restHold(act)).toBe(REST_DARK_MS + wordsIn(restWords(act)) * READ_MS_PER_WORD);
    await assets();
    const { store, clock } = testStore();
    store.setSettings({ speed: "normal" });
    store.load(exampleSession(noir, "rest-and-walk-the-beat", "start"));
    clock.advance(400);
    store.goHub({ at: "office" });
    const rest = legalOf(store.getSnapshot().obs!, "offDuty").find((l) => l.action.what === "rest")!;
    expect(store.press(rest.key)).toBeNull();
    clock.advance(restHold(1) - 100);
    expect(store.getSnapshot().resting).toBe(true);
    for (const w of restWords(1)) expect(render(store)).toContain(w.replace(/'/g, "&#x27;"));
    clock.advance(200);
    // His night's picture comes with the beat's end, and the office he left is not seen again between them.
    expect(store.getSnapshot()).toMatchObject({ resting: false, hub: { at: "close" } });
  });
});
