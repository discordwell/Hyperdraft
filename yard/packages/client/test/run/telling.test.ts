// The story between cases on the client (office-and-city.md §1.1, §11.4): the step that ends a case's reward turns
// the day, and its telling is the case's how as the close scene, with the day's arrivals handed on or sent to the
// office; the journal keeps it, so a resumed run reopens on it; a day off's close is its picture with no words and no
// walk home follows it (BUILD-WORDS W4); the opening plays black every run and its panels until a profile has seen this
// intro, then the fight with the case's name over it (W3).

import { describe, expect, it } from "vitest";
import { caseId } from "@yard/core";
import { INTRO_VERSION, noir, noirStory } from "@yard/content-noir";
import { legalOf } from "../../src/shared/app/legal.ts";
import { exampleSession, firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { foundBox } from "../../src/run/hub/Close.tsx";
import { hisPlaces } from "../../src/shared/layout/his.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";
import { separate } from "../../src/run/hub/places.ts";
import { toldDayOff } from "../../src/shared/session/journal.ts";

describe("the close scene", () => {
  it("tells the closed case's how after its reward, the day's leads with it or at the office", async () => {
    await assets();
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
    const how = noirStory.cases.find((c) => c.case === "wine_cellar")!;
    expect([how.cracked[0], how.passed?.[0]]).toContain(snap.told!.scene!.lines[0]);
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
  it("tells a case that pays no card the same way, with its receipt beside the words", async () => {
    await assets();
    const { store, clock } = testStore();
    store.load(new Session(noir, firstTurnState(noir, "down_in_the_third", { oneBlow: true }), { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    store.press(legalOf(store.getSnapshot().obs!, "play").find((l) => l.action.target !== null)!.key);
    store.timeline.finish();
    clock.advance(400);
    const snap = store.getSnapshot();
    expect(snap.screen).toBe("board");
    expect(snap.hub.at).toBe("close");
    const how = noirStory.cases.find((c) => c.case === "down_in_the_third")!;
    expect([how.cracked[0], how.passed?.[0]]).toContain(snap.told!.scene!.lines[0]);
    const markup = render(store);
    expect(tagsWith(markup, { "data-region": "close-slip" })).toHaveLength(1);
    expect(markup).toContain("CASE CLOSED");
    expect(tagsWith(markup, { "data-paid-gold": String(snap.receipt!.gold) })).toHaveLength(1);
  });

  // Regression (a cold player, 2026-12-23): she put Dot's torn letter together, was paid a card made better, "and the game
  // went straight to card upgrades and then to day 10. What the letter said was never shown or told." The upgrade stands on
  // Study's page, and the end of the case was told as a day off spent studying.
  it("tells a case that pays work on the deck, and not a day off, after the work is done or left", async () => {
    await assets();
    for (const last of ["upgrade", "finishStudy"] as const) {
      const { store, clock } = testStore();
      store.load(new Session(noir, firstTurnState(noir, "four_pieces_of_a_letter", { oneBlow: true }), { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
      const next = () => {
        store.timeline.finish();
        clock.advance(400);
      };
      for (let i = 0; i < 6 && store.getSnapshot().obs!.screen.view === "encounter"; i++) {
        store.press(legalOf(store.getSnapshot().obs!, "play").find((l) => l.action.target !== null)!.key);
        next();
      }
      expect(store.getSnapshot().obs!.screen.view).toBe("study");
      store.press(legalOf(store.getSnapshot().obs!, last)[0]!.key);
      next();
      const snap = store.getSnapshot();
      expect(toldDayOff(snap.journal)).toBe(false);
      expect(snap.toldPlace).toBe(noir.content.cases[caseId("four_pieces_of_a_letter")]!.place.plate);
    }
  });
});

// BUILD-WORDS W6 (2026-12-09): a close is the case's place dimmed, the found thing in front, each speech beside its
// speaker's face, and a lead handed on as its pin and name, with no words of its own.
describe("the close in the new words", () => {

  it("sizes the found thing to the frame above its card, never cropped, at every size the game plays", () => {
    for (const [W, H] of [[1024, 768], [1024, 900], [1440, 768], [1440, 900]] as const) {
      for (const cardH of [0, 120, 230]) {
        const { head } = hisPlaces({ w: W, h: H });
        const b = foundBox(W, H, cardH, head);
        expect(b.w / b.h, `${W}x${H}`).toBeCloseTo(1672 / 941, 3);
        expect(b.x, `${W}x${H}`).toBeGreaterThanOrEqual(16);
        expect(b.x + b.w, `${W}x${H}`).toBeLessThanOrEqual(W - 16);
        expect(b.y, `${W}x${H}`).toBeGreaterThanOrEqual(head);
        expect(b.y + b.h, `${W}x${H}`).toBeLessThanOrEqual(H - 16);
        if (cardH > 0) expect(b.cardY + cardH, `${W}x${H} card ${cardH}`).toBeLessThanOrEqual(H - 16);
      }
    }
  });
});

describe("the pins", () => {
  it("part pins whose tags would meet, and pins from a building's sign, and leave the rest", () => {
    const sign = { x: 380, y: 300, w: 140, h: 36 };
    const out = separate([{ x: 100, y: 100 }, { x: 105, y: 100 }, { x: 800, y: 100 }, { x: 450, y: 310 }], [sign], 136, 76, 26);
    const meet = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.abs(a.x - b.x) < 136 && Math.abs(a.y - b.y) < 76;
    expect(meet(out[0]!, out[1]!)).toBe(false);
    expect(out[2]).toEqual({ x: 800, y: 100 });
    const b = { x: out[3]!.x - 68, y: out[3]!.y - 26, w: 136, h: 76 };
    expect(b.x < sign.x + sign.w && sign.x < b.x + b.w && b.y < sign.y + sign.h && sign.y < b.y + b.h).toBe(false);
  });
});

describe("the opening", () => {
  it("plays the freeze, four panels, black and Act 1's card on a new profile, then the fight; and the freeze, black and Act 1's card after", () => {
    const { store } = testStore();
    store.newRun("regular", { seed: 3 });
    const phases: string[] = [];
    for (let i = 0; i < 10 && store.getSnapshot().prologue !== null; i++) {
      const p = store.getSnapshot().prologue!;
      phases.push(p.phase === "panel" ? `panel${p.panel}` : p.phase);
      store.advancePrologue();
    }
    expect(phases).toEqual(["freeze", "panel0", "panel1", "panel2", "panel3", "black", "act"]);
    expect(store.getSnapshot().profile.introSeen).toBe(INTRO_VERSION);
    store.newRun("regular", { seed: 4 });
    expect(store.getSnapshot().prologue).toEqual({ phase: "freeze" });
    store.advancePrologue();
    expect(store.getSnapshot().prologue).toEqual({ phase: "black" });
    store.advancePrologue();
    // The words build's lookers (2026-12-09): a second run opened with no act card; it shows every run (W3).
    expect(store.getSnapshot().prologue).toEqual({ phase: "act" });
    store.advancePrologue();
    expect(store.getSnapshot().prologue).toBeNull();
    // BUILD-WORDS W3: no case card; the fight, the case's name over its first frame.
    expect(store.getSnapshot().screen).toBe("encounter");
    expect(store.getSnapshot().caseName).not.toBeNull();
  });
});
