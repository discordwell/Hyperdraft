// The story between cases (office-and-city.md §1.1, §11.4): the step that ends a case turns the day, and tells how it
// was closed, with the day's arrivals handed on or sent to the office; the journal keeps it, so a resumed run reopens on it.

import { beforeAll, describe, expect, it } from "vitest";
import { caseId } from "@yard/core";
import { noir, noirStory } from "@yard/content-noir";
import { legalOf } from "../../src/shared/app/legal.ts";
import { exampleSession, firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";
import { shown } from "../shared/stands.ts";
import { testStore } from "../shared/store-runs.ts";
import { toldDayOff } from "../../src/shared/session/journal.ts";

/** The page of a case one blow from closed, and that blow. */
function lastBlow(id: string) {
  const { store, clock } = shown(firstTurnState(noir, id, { oneBlow: true }));
  const press = (key: string) => {
    store.press(key);
    store.timeline.finish();
    clock.advance(400);
  };
  const blow = () => press(legalOf(store.getSnapshot().obs!, "play").find((l) => l.action.target !== null)!.key);
  return { store, press, blow };
}
const how = (id: string) => (({ cracked, passed }) => [cracked[0], passed?.[0]])(noirStory.cases.find((c) => c.case === id)!);

beforeAll(assets);

describe("the close scene", () => {
  it("tells the closed case's how after its reward, the day's leads with it or at the office", () => {
    const { store, clock } = testStore();
    store.load(exampleSession(noir, "wine-cellar", "end"));
    store.timeline.finish();
    clock.advance(400);
    expect(store.getSnapshot().obs!.screen.view).toBe("reward");
    store.press(legalOf(store.getSnapshot().obs!, "takeCard")[0]!.key);
    store.timeline.finish();
    clock.advance(400);
    const snap = store.getSnapshot();
    expect(snap.screen).toBe("board");
    expect(snap.hub.at).toBe("close");
    expect(how("wine_cellar")).toContain(snap.told!.scene!.lines[0]);
    // Every lead that arrived is told once: by the scene (a follow-up, or a what handed on) or by an office passage.
    const arrived = snap.obs!.screen.view === "board" ? snap.obs!.screen.leads.map((l) => l.lead as string) : [];
    const told = [...snap.told!.scene!.leads, ...snap.told!.office.flatMap((p) => p.leads)];
    for (const l of told) expect(arrived).toContain(l);
    expect(new Set(told).size).toBe(told.length);
    expect(tagsWith(render(store), { "data-region": "close" })).toHaveLength(1);
    // The journal keeps the telling for the notebook and a resume.
    expect(snap.journal.at(-1)!.told).toEqual(snap.told);
    // A case's close is walked home from (Close.tsx), with its words and its card.
    expect(toldDayOff(snap.journal)).toBe(false);
    expect(tagsWith(render(store), { "data-day-off": "true" })).toHaveLength(0);
  });

  // Regression (a player's log, 2026-12-22): a case that offers no card (Down in the Third, Strand at My Door) has no
  // reward screen, and it ended on "last press, black, tomorrow's office. No slip, no word from him, no picture."
  it("tells a case that pays no card the same way, with its receipt beside the words", () => {
    const { store, blow } = lastBlow("down_in_the_third");
    blow();
    const snap = store.getSnapshot();
    expect(snap.screen).toBe("board");
    expect(snap.hub.at).toBe("close");
    expect(how("down_in_the_third")).toContain(snap.told!.scene!.lines[0]);
    const markup = render(store);
    expect(tagsWith(markup, { "data-region": "close-slip" })).toHaveLength(1);
    expect(markup).toContain("CASE CLOSED");
    expect(tagsWith(markup, { "data-paid-gold": String(snap.receipt!.gold) })).toHaveLength(1);
  });

  // Regression (a cold player, 2026-12-23): she put Dot's torn letter together, was paid a card made better, "and the game
  // went straight to card upgrades and then to day 10. What the letter said was never shown or told." The upgrade stands on
  // Study's page, and the end of the case was told as a day off spent studying.
  it("tells a case that pays work on the deck, and not a day off, after the work is done or left", () => {
    for (const last of ["upgrade", "finishStudy"] as const) {
      const { store, press, blow } = lastBlow("four_pieces_of_a_letter");
      for (let i = 0; i < 6 && store.getSnapshot().obs!.screen.view === "encounter"; i++) blow();
      expect(store.getSnapshot().obs!.screen.view).toBe("study");
      press(legalOf(store.getSnapshot().obs!, last)[0]!.key);
      const snap = store.getSnapshot();
      expect(toldDayOff(snap.journal)).toBe(false);
      expect(snap.toldPlace).toBe(noir.content.cases[caseId("four_pieces_of_a_letter")]!.place.plate);
    }
  });
});
