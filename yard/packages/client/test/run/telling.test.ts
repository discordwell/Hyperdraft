// The story between cases on the client (office-and-city.md §1.1, §11.4): the step that ends a case's reward turns
// the day, and its telling is the case's how as the close scene, with the day's arrivals handed on or sent to the
// office; the journal keeps it, so a resumed run reopens on it; a day off's close is its picture with no words and no
// walk home follows it (BUILD-WORDS W4); the opening plays black every run and its panels until a profile has seen this
// intro, then the fight with the case's name over it (W3).

import { describe, expect, it } from "vitest";
import { INTRO_VERSION, noir, noirStory } from "@yard/content-noir";
import { legalOf } from "../../src/shared/app/legal.ts";
import { exampleSession } from "../../src/shared/hooks/fixtures.ts";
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

  // BUILD-WORDS W4 (seams.pictures.md): walking the beat closes on a dotted loop out from the office's sign and home; a
  // followed lead's walk is a line from its case home.
  it("walks home from a followed lead on a line, and from walking the beat on a loop", async () => {
    await assets();
    const { store, clock } = testStore();
    store.load(exampleSession(noir, "wine-cellar", "end"));
    store.timeline.finish();
    clock.advance(400);
    store.press(legalOf(store.getSnapshot().obs!, "takeCard")[0]!.key);
    store.timeline.finish();
    clock.advance(400);
    store.goHub({ at: "walk" });
    expect(tagsWith(render(store), { "data-region": "walk", "data-walk": "home" })).toHaveLength(1);
    const journal = store.currentSession()!.journal;
    const last = journal.at(-1)!;
    journal.push({ ...last, key: "walkBeat", t: "walkBeat", name: "Walk the beat" });
    store.goHub({ at: "office" });
    store.goHub({ at: "walk" });
    expect(tagsWith(render(store), { "data-region": "walk", "data-walk": "beat" })).toHaveLength(1);
  });

  // BUILD-WORDS W4 (first-run.new.md 96 to 98): Rest, then Augie asleep on the cot with his shoes on, with no words, and
  // the next morning in the office with no walk home between.
  it("closes a day off on its picture with no words, and goes home with no walk", async () => {
    await assets();
    const { store, clock } = testStore();
    store.load(exampleSession(noir, "rest-and-walk-the-beat", "start"));
    clock.advance(400);
    const rest = legalOf(store.getSnapshot().obs!, "offDuty").find((l) => l.action.what === "rest")!;
    store.press(rest.key);
    store.timeline.finish();
    clock.advance(400);
    const snap = store.getSnapshot();
    expect(snap.hub.at).toBe("close");
    expect(snap.toldPlace).toBe("dayoff/cot");
    expect(toldDayOff(snap.journal)).toBe(true);
    const markup = render(store);
    expect(tagsWith(markup, { "data-region": "close", "data-day-off": "true" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-region": "close-card" })).toHaveLength(0);
    expect(markup).not.toMatch(/data-words="story"/);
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
  it("plays the freeze, black, four panels and Act 1's card on a new profile, then the fight; and the freeze, then black, then the fight after", () => {
    const { store } = testStore();
    store.newRun("regular", { seed: 3 });
    const phases: string[] = [];
    for (let i = 0; i < 10 && store.getSnapshot().prologue !== null; i++) {
      const p = store.getSnapshot().prologue!;
      phases.push(p.phase === "panel" ? `panel${p.panel}` : p.phase);
      store.advancePrologue();
    }
    expect(phases).toEqual(["freeze", "black", "panel0", "panel1", "panel2", "panel3", "act"]);
    expect(store.getSnapshot().profile.introSeen).toBe(INTRO_VERSION);
    store.newRun("regular", { seed: 4 });
    expect(store.getSnapshot().prologue).toEqual({ phase: "freeze" });
    store.advancePrologue();
    expect(store.getSnapshot().prologue).toEqual({ phase: "black" });
    store.advancePrologue();
    expect(store.getSnapshot().prologue).toBeNull();
    // BUILD-WORDS W3: no case card; the fight, the case's name over its first frame.
    expect(store.getSnapshot().screen).toBe("encounter");
    expect(store.getSnapshot().caseName).not.toBeNull();
  });
});
