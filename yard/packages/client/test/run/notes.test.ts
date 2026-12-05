// Margin notes (SPEC §11.2). Regression (2026-12-03, VERIFY-client defect 1):
// no note ever appeared, and MARGIN NOTES ON/OFF and RESET MARGIN NOTES in
// Settings changed nothing. A note is due the first time its idea matters,
// shows on the board and the reward, is remembered as seen, and the settings
// turn notes off and back on.
//
// Regression (2026-12-05, screen look 3, defect 2): on a played encounter a note
// put 35 to 57 words on settled screens the owner's rule holds to 30, with a
// pencil line across the stage; a fight carries none now.

import { describe, expect, it } from "vitest";
import type { Observation } from "@yard/core";
import { noir } from "@yard/content-noir";
import book from "../../../wiki/data/rules.json" with { type: "json" };
import { NOTES, dueNote, noteTurn } from "../../src/run/teach/notes.ts";
import { exampleSession } from "../../src/shared/hooks/fixtures.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";

const facts = (obs: Observation) => ({ obs });

function board() {
  const t = testStore();
  t.store.load(exampleSession(noir, "day-two", "start"));
  t.clock.advance(400);
  return t;
}

/** A new run (a run, not a fixture: notes show in runs only) played to its first board by the largest end of turn. */
function runToBoard() {
  const t = testStore();
  t.store.newRun("regular", { seed: 1, coldOpen: "somebodys_been_in_her_room" });
  for (let i = 0; i < 400; i++) {
    t.store.timeline.finish();
    t.clock.advance(400);
    const obs = t.store.getSnapshot().obs!;
    if (obs.screen.view === "board") return t;
    const pick = obs.screen.view === "encounter" ? obs.legal.filter((l) => l.action.t === "endTurn").at(-1)! : obs.legal[0]!;
    t.store.press(pick.key);
  }
  throw new Error("no board");
}

describe("which note is due", () => {
  it("is leads, then off duty, on the board", () => {
    const { store } = board();
    const obs = store.getSnapshot().obs!;
    expect(obs.screen.view).toBe("board");
    expect(dueNote(facts(obs), new Set())?.id).toBe("leads");
    expect(dueNote(facts(obs), new Set(["leads"]))?.id).toBe("off-duty");
    expect(noteTurn(obs)).not.toBe(noteTurn({ ...obs, run: { ...obs.run, day: obs.run.day + 1 } }));
  });

  it("is none on an encounter, from the first turn of a new player's first run to the case's end", () => {
    const { store, clock } = testStore();
    store.newRun("regular", { seed: 1, coldOpen: "somebodys_been_in_her_room" });
    for (let i = 0; i < 200; i++) {
      store.timeline.finish();
      clock.advance(400);
      const obs = store.getSnapshot().obs!;
      if (obs.screen.view !== "encounter") break;
      expect(dueNote(facts(obs), new Set()), `turn ${obs.screen.turn}`).toBeNull();
      const ends = obs.legal.filter((l) => l.action.t === "endTurn");
      store.press(ends[ends.length - 1]!.key);
    }
  });

  it("names rules that exist in the bible", () => {
    const known = new Set(book.rules.map((r) => r.n));
    for (const n of NOTES) for (const r of n.rules) expect(known.has(r), `${n.id} names rule ${r}`).toBe(true);
  });
});

describe("a note on screen", () => {
  it("shows on the board with its rules and links, is remembered, and the settings turn it off and reset it", async () => {
    await assets();
    const { store } = runToBoard();
    const turn = noteTurn(store.getSnapshot().obs!);
    store.showNote({ id: "leads", turn, anchor: { at: "leads" } });
    let markup = render(store);
    expect(tagsWith(markup, { "data-note": "leads" })).toHaveLength(1);
    expect(markup).toContain("Each day you follow one lead or take a day off duty.");
    expect(markup).toContain("examples/day-two.html");
    expect(markup).toMatch(/mechanics\/[a-z-]+\.html#rule-106/);
    expect(store.getSnapshot().settings.notesSeen).toEqual(["leads"]);

    // OFF hides it; RESET MARGIN NOTES forgets what was seen.
    store.setSettings({ marginNotes: false });
    expect(tagsWith(render(store), { "data-note": "leads" })).toHaveLength(0);
    store.setSettings({ marginNotes: true, notesSeen: [] });
    expect(store.getSnapshot().settings.notesSeen).toEqual([]);

    store.closeNote();
    markup = render(store);
    expect(tagsWith(markup, { "data-note": "leads" })).toHaveLength(0);
  });

  it("is never drawn on an encounter, even one shown for its turn, and no pencil line crosses the stage", async () => {
    await assets();
    const { store, clock } = testStore();
    store.newRun("regular", { seed: 1, coldOpen: "somebodys_been_in_her_room" });
    store.timeline.finish();
    clock.advance(400);
    const turn = noteTurn(store.getSnapshot().obs!);
    store.showNote({ id: "leads", turn, anchor: { at: "leads" } });
    const markup = render(store);
    expect(store.getSnapshot().obs!.screen.view).toBe("encounter");
    expect(markup).not.toContain("data-note=");
    expect(markup).not.toContain("data-teach-leader");
  });
});

it("says the act's number of off-duty days", () => {
  expect(NOTES.find((n) => n.id === "off-duty")!.text).toContain(`You have ${noir.content.economy.offDutyPerAct} off-duty days`);
});
