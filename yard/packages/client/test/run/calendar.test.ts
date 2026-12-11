// The calendar's day 11 in an act with a late case (rule 107; Her Mark 4b, W13, 2026-12-10): the late case's picture
// with its name, from the content, under the pointer, as a lead's last day stands; an act with none leaves day 11 as
// any day. Rendered to markup in Node.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CaseId, Content, GameState } from "@yard/core";
import { contentHash, initialRun, SCHEMA, seed } from "@yard/core";
import { noir } from "@yard/content-noir";
import { Calendar } from "../../src/run/Calendar.tsx";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { Store } from "../../src/shared/app/store.ts";
import { saveSession } from "../../src/shared/hooks/fixtures.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { assets, tagsWith } from "../encounter/helpers.ts";

/** The calendar of an act-2 board on `day`, drawn from `content`. */
function calendar(content: Content, day: number): string {
  const run = initialRun(noir, { seed: seed(1), difficulty: "regular", forced: {}, hp: noir.content.economy.maxHp, gold: 0, relics: [], flags: [] });
  run.act = 2;
  run.day = day;
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
  const store = new Store({ game: noir, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1 });
  store.setSettings({ speed: "instant" });
  store.load(saveSession(noir, state));
  const obs = store.getSnapshot().obs!;
  if (obs.screen.view !== "board") throw new Error("not a board");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Calendar, { board: obs.screen, content, narrow: false, turned: false })));
}

/** Act 2 with `late` as its late case, or with none. */
const withLate = (late: CaseId | null): Content => {
  const acts = noir.content.acts.map((a) => {
    if (a.act !== 2) return a;
    const { lateCase: _, ...rest } = a;
    return late === null ? rest : { ...rest, lateCase: late };
  });
  return { ...noir.content, acts: acts as unknown as Content["acts"] };
};

describe("the calendar's late case", () => {
  const late = Object.values(noir.content.cases).find((c) => c.act === 2 && c.tier === "normal")!;

  it("marks day 11 with the late case's picture and its name, until the day is past", async () => {
    await assets();
    const before = calendar(withLate(late.id), 5);
    const cell = tagsWith(before, { "data-day": "11" });
    expect(cell).toHaveLength(1);
    expect(cell[0]).toContain(`data-late-case="${late.id}"`);
    expect(tagsWith(before, { "data-what": "late-case" })).toHaveLength(1);
    // Its name is the content's, under the pointer and read out: no new string.
    expect(before).toContain(`aria-label="${late.name.replace(/'/g, "&#x27;")}: "`);
    // Day 12 keeps the boss's burst.
    expect(tagsWith(before, { "data-what": "boss" })).toHaveLength(1);
    // Day 11 itself: today, still marked; once past, what the day went on (none in this journal), not the late case.
    expect(tagsWith(calendar(withLate(late.id), 11), { "data-what": "late-case" })).toHaveLength(1);
    expect(tagsWith(calendar(withLate(late.id), 12), { "data-what": "late-case" })).toHaveLength(0);
  });

  it("leaves day 11 unmarked in an act with no late case", async () => {
    await assets();
    const none = calendar(withLate(null), 5);
    expect(tagsWith(none, { "data-what": "late-case" })).toHaveLength(0);
    expect(tagsWith(none, { "data-day": "11" })[0]).not.toContain("data-late-case");
  });
});
