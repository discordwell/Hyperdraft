// The calendar's day 11 in an act with a late case (rule 107; Her Mark 4b, W13, 2026-12-10): the late case's picture
// with its name, from the content, under the pointer, as a lead's last day stands; an act with none leaves day 11 as
// any day. Rendered to markup in Node.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ActDef, CaseDef, GameState } from "@yard/core";
import { contentHash, dealtAct, initialRun, SCHEMA, seed } from "@yard/core";
import { noir } from "@yard/content-noir";
import { Calendar } from "../../src/run/Calendar.tsx";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { Store } from "../../src/shared/app/store.ts";
import { saveSession } from "../../src/shared/hooks/fixtures.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { assets, tagsWith } from "../encounter/helpers.ts";

/** The calendar of a board in `act` on `day`, and the late case this run was dealt there (core run/deal.ts). */
function calendar(act: ActDef, day: number): { readonly markup: string; readonly late: CaseDef | null } {
  const run = initialRun(noir, { seed: seed(1), difficulty: "regular", forced: {}, hp: noir.content.economy.maxHp, gold: 0, relics: [], flags: [] });
  run.act = act.act;
  run.day = day;
  const late = dealtAct(act, run).lateCase;
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
  const store = new Store({ game: noir, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1 });
  store.setSettings({ speed: "instant" });
  store.load(saveSession(noir, state));
  const obs = store.getSnapshot().obs!;
  if (obs.screen.view !== "board") throw new Error("not a board");
  const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Calendar, { board: obs.screen, content: noir.content, narrow: false, turned: false })));
  return { markup, late: late === undefined ? null : noir.content.cases[late]! };
}

describe("the calendar's late case", () => {
  const withOne = noir.content.acts.find((a) => a.lateCase !== undefined)!;
  const withNone = noir.content.acts.find((a) => a.lateCase === undefined)!;

  it("marks day 11 with the late case's picture and its name, until the day is past", async () => {
    await assets();
    const { markup: before, late } = calendar(withOne, 5);
    if (late === null) throw new Error("no late case");
    const cell = tagsWith(before, { "data-day": "11" });
    expect(cell).toHaveLength(1);
    expect(cell[0]).toContain(`data-late-case="${late.id}"`);
    expect(tagsWith(before, { "data-what": "late-case" })).toHaveLength(1);
    // Its name is the content's, under the pointer and read out: no new string.
    expect(before).toContain(`aria-label="${late.name.replace(/'/g, "&#x27;")}: "`);
    // Day 12 keeps the boss's burst.
    expect(tagsWith(before, { "data-what": "boss" })).toHaveLength(1);
    // Once past, what the day went on (none in this journal), not the late case. On the day itself it is fought, and no board comes.
    expect(tagsWith(calendar(withOne, 12).markup, { "data-what": "late-case" })).toHaveLength(0);
  });

  it("leaves day 11 unmarked in an act with no late case", async () => {
    await assets();
    const none = calendar(withNone, 5).markup;
    expect(tagsWith(none, { "data-what": "late-case" })).toHaveLength(0);
    expect(tagsWith(none, { "data-day": "11" })[0]).not.toContain("data-late-case");
  });
});
