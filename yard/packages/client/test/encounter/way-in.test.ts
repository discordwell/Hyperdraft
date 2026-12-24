// He walks into a case with its table still away (stage/reach.ts `wayIn`): whatever the stage does, the table is there by
// the time he can press on it.

import { describe, expect, it } from "vitest";
import { SCHEMA, contentHash, initialRun, leadId, seed } from "@yard/core";
import { noir } from "@yard/content-noir";
import { fxOf } from "../../src/encounter/fx/fx.ts";
import { onFoot } from "../../src/run/on-foot.ts";
import { Director } from "../../src/stage/director.ts";
import { NO_LOOK } from "../../src/stage/look.ts";
import { wayIn } from "../../src/stage/reach.ts";
import type { StageScene } from "../../src/stage/scene.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import type { Mounted } from "../stage/stage-harness.ts";
import { firstEncounter, mount } from "../stage/stage-harness.ts";

const table = (m: Mounted) => fxOf(m.store).getTable();

/** He has just followed a lead from the map, and is on his way. */
function follows(): Mounted {
  const run = initialRun(noir, { seed: seed(4), difficulty: "regular", forced: {}, flags: [] });
  run.day = 6;
  run.leads = [{ lead: leadId("a1_the_ice_house"), lastDay: 11, soured: false }];
  const m = mount();
  m.store.load(new Session(noir, { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } }, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
  m.run(400);
  const lead = m.store.currentSession()!.obs().legal.find((l) => l.action.t === "follow")!;
  expect(m.store.press(lead.key)).toBeNull();
  wayIn(m.store).set("outside");
  while (m.store.getSnapshot().screen !== "encounter") m.run(16);
  return m;
}

describe("the way into a case", () => {
  it("lays the table before the first card is dealt, though no stage ever says that he may come", () => {
    const m = follows();
    const seen: (string | null)[] = [];
    let dealt: string | null | undefined;
    for (let i = 0; i < 600 && m.store.getSnapshot().busy; i++) {
      m.run(16);
      if (seen.at(-1) !== table(m)) seen.push(table(m));
      if (dealt === undefined && m.cues.some((c) => c.d.cue.t === "event" && c.d.cue.event.e === "cardMoved" && c.d.cue.event.to === "hand")) dealt = table(m);
    }
    expect(dealt).not.toBe("away");
    expect(seen).toEqual(["away", "laid", null]);
  });

  it("shows everything at once to whoever presses on", () => {
    const m = follows();
    expect(table(m)).toBe("away");
    m.store.timeline.end();
    expect(table(m)).toBeNull();
  });

  it("is walked by nobody who begins it on his back, in the diving dress or before a boss, nor in a run's first case", () => {
    const obs = firstEncounter().store.getSnapshot().obs!;
    const into = (id: string, day: number) => onFoot({ ...obs, run: { ...obs.run, day }, screen: { ...obs.screen, case: { ...(obs.screen as { case: object }).case, id } } } as typeof obs, noir.content);
    expect(into("the_pot", 4)).toBe(true);
    expect([into("the_pot", 1), into("ten_cards", 4), into("air", 4), into("the_ledger_cage", 12)]).toEqual([false, false, false, false]);
  });
});

describe("Augie on his way in", () => {
  const scene = (outside: boolean): StageScene => ({
    width: 1440, height: 810, act: 1, caseId: "c", plateKey: "bg/case/c", raining: false, picture: { x: 0, y: 0, w: 1440, h: 810 }, unit: 810, bandTop: 654, mirror: false, floor: 664,
    augie: { feet: { x: 500, y: 664 }, height: 330, pose: "lips", ...(outside ? { outside: true as const } : {}) },
    enemies: [], people: [], waiting: [], look: NO_LOOK, reducedMotion: false,
  });
  const env = { playPose: () => "book" as const, attackOf: () => null, playTarget: () => null, hasArt: () => false };

  it("waits outside the picture, walks to his place and stands there, each foot told as it comes down", () => {
    const d = new Director(env);
    d.place(scene(true), 0);
    d.place(scene(true), 100);
    const r = d.rigs.get("augie")!;
    expect(r.slot.at(200)).toBeLessThan(0);
    d.place(scene(false), 200);
    const { ms, lands } = d.walks(200)!;
    expect(lands.length).toBeGreaterThanOrEqual(2);
    expect(lands.at(-1)).toBeCloseTo(ms);
    expect(r.slot.at(200 + ms)).toBeCloseTo(500);
    expect(d.walks(200 + ms)).toBeNull();
  });

  it("stands at his place at once when he is pressed on, and does not walk in after it", () => {
    const d = new Director(env);
    d.place(scene(true), 0);
    d.snap();
    d.place(scene(false), 50);
    expect(d.rigs.get("augie")!.slot.at(60)).toBeCloseTo(500);
  });
});
