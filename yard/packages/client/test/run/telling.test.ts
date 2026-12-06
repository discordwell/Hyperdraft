// The story between cases on the client (office-and-city.md §1.1, §11.4): the step that ends a case's reward turns
// the day, and its telling is the case's how as the close scene, with the day's arrivals handed on or sent to the
// office; the journal keeps it, so a resumed run reopens on it; the opening plays its panels once a profile.

import { describe, expect, it } from "vitest";
import { noir, noirStory } from "@yard/content-noir";
import { legalOf } from "../../src/shared/app/legal.ts";
import { exampleSession } from "../../src/shared/hooks/fixtures.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";
import { fanOut } from "../../src/run/hub/places.ts";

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
  });
});

describe("the pins", () => {
  it("fan out pins closer than the gap round their middle and leave the rest", () => {
    const out = fanOut([{ x: 100, y: 100 }, { x: 105, y: 100 }, { x: 400, y: 100 }], 44);
    expect(Math.hypot(out[0]!.x - out[1]!.x, out[0]!.y - out[1]!.y)).toBeCloseTo(44, 5);
    expect(out[2]).toEqual({ x: 400, y: 100 });
  });
});

describe("the opening", () => {
  it("plays the freeze, the black line and four panels on a new profile, then the case card; and only the freeze after", () => {
    const { store } = testStore();
    store.newRun("regular", { seed: 3 });
    const phases: string[] = [];
    for (let i = 0; i < 10 && store.getSnapshot().prologue !== null; i++) {
      const p = store.getSnapshot().prologue!;
      phases.push(p.phase === "panel" ? `panel${p.panel}` : p.phase);
      store.advancePrologue();
    }
    expect(phases).toEqual(["freeze", "black", "panel0", "panel1", "panel2", "panel3"]);
    expect(store.getSnapshot().profile.introSeen).toBe(true);
    store.newRun("regular", { seed: 4 });
    expect(store.getSnapshot().prologue).toEqual({ phase: "freeze" });
    store.advancePrologue();
    expect(store.getSnapshot().prologue).toBeNull();
  });
});
