// Margin notes (SPEC §11.2). Regression (2026-12-03, VERIFY-client defect 1):
// no note ever appeared, and MARGIN NOTES ON/OFF and RESET MARGIN NOTES in
// Settings changed nothing. A note is due the first time its idea matters,
// shows beside its element on the encounter, the board and the reward, is
// remembered as seen, and the settings turn notes off and back on.

import { describe, expect, it } from "vitest";
import type { Observation } from "@yard/core";
import { noir } from "@yard/content-noir";
import book from "../../../wiki/data/rules.json" with { type: "json" };
import type { NoteFacts } from "../../src/run/teach/notes.ts";
import { NOTES, dueNote, noteTurn } from "../../src/run/teach/notes.ts";
import { exampleSession } from "../../src/shared/hooks/fixtures.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";

const facts = (obs: Observation, over: Partial<NoteFacts> = {}): NoteFacts => ({ obs, firstRun: true, spend: null, stagedKinds: 0, drinkPastFree: false, ...over });

function firstTurn() {
  const t = testStore();
  t.store.newRun("regular", { seed: 1, coldOpen: "somebodys_been_in_her_room" });
  t.clock.advance(1000);
  t.store.timeline.finish();
  t.clock.advance(400);
  return t;
}

describe("which note is due", () => {
  it("is spending on the first turn of the first run, and nothing once it is seen and nothing else matters", () => {
    const { store } = firstTurn();
    const obs = store.getSnapshot().obs!;
    expect(dueNote(facts(obs), new Set())?.id).toBe("spending");
    expect(dueNote(facts(obs, { firstRun: false }), new Set())?.id).not.toBe("spending");
    expect(dueNote(facts(obs), new Set(["spending", "arrivals", "intents"]))).toBeNull();
  });

  it("puts the current decision first: a staged spend that loses a symbol beats spending", () => {
    const { store } = firstTurn();
    const obs = store.getSnapshot().obs!;
    expect(dueNote(facts(obs, { spend: { lost: 1, floorWilds: 0 } }), new Set())?.id).toBe("current-step");
    expect(dueNote(facts(obs, { drinkPastFree: true, spend: { lost: 1, floorWilds: 0 } }), new Set())?.id).toBe("drinking");
  });

  it("is leads, then off duty, on the board", () => {
    const { store, clock } = testStore();
    store.load(exampleSession(noir, "day-two", "start"));
    clock.advance(400);
    const obs = store.getSnapshot().obs!;
    expect(obs.screen.view).toBe("board");
    expect(dueNote(facts(obs), new Set())?.id).toBe("leads");
    expect(dueNote(facts(obs), new Set(["leads"]))?.id).toBe("off-duty");
    expect(noteTurn(obs)).not.toBe(noteTurn({ ...obs, run: { ...obs.run, day: obs.run.day + 1 } }));
  });

  it("names rules that exist in the bible", () => {
    const known = new Set(book.rules.map((r) => r.n));
    for (const n of NOTES) for (const r of n.rules) expect(known.has(r), `${n.id} names rule ${r}`).toBe(true);
  });
});

describe("a note on screen", () => {
  it("shows beside its element with its rules and links, is remembered, and the settings turn it off and reset it", async () => {
    await assets();
    const { store } = firstTurn();
    const turn = noteTurn(store.getSnapshot().obs!);
    store.showNote({ id: "spending", turn, anchor: { at: "clip" } });
    let markup = render(store);
    expect(tagsWith(markup, { "data-note": "spending" })).toHaveLength(1);
    expect(markup).toContain("A card you do not play can go in the clip.");
    expect(markup).toContain("examples/hunch-and-floor.html");
    expect(markup).toMatch(/mechanics\/[a-z-]+\.html#rule-21/);
    expect(markup).toContain('data-teach-leader="true"');
    expect(store.getSnapshot().settings.notesSeen).toEqual(["spending"]);

    // OFF hides it; RESET MARGIN NOTES forgets what was seen.
    store.setSettings({ marginNotes: false });
    expect(tagsWith(render(store), { "data-note": "spending" })).toHaveLength(0);
    store.setSettings({ marginNotes: true, notesSeen: [] });
    expect(store.getSnapshot().settings.notesSeen).toEqual([]);

    store.closeNote();
    markup = render(store);
    expect(tagsWith(markup, { "data-note": "spending" })).toHaveLength(0);
  });

  it("never shows in the guided cellar or a fixture", async () => {
    await assets();
    const { store } = testStore();
    store.newRun("regular", { seed: 1, mode: "fixture", coldOpen: "somebodys_been_in_her_room" });
    store.timeline.finish();
    const turn = noteTurn(store.getSnapshot().obs!);
    store.showNote({ id: "spending", turn, anchor: { at: "clip" } });
    expect(tagsWith(render(store), { "data-note": "spending" })).toHaveLength(0);
  });
});

it("says the act's number of off-duty days", () => {
  expect(NOTES.find((n) => n.id === "off-duty")!.text).toContain(`You have ${noir.content.economy.offDutyPerAct} off-duty days`);
});
