// A boss comes as his fight opens (encounter/BossComes.tsx): the page waits for his steps, his light and his name.
import { describe, expect, it } from "vitest";
import type { Action, GameState } from "@yard/core";
import { cloneState, legalActions, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { fxOf } from "../../src/encounter/fx/fx.ts";
import { firstTurnState, oneBlowLeft } from "../../src/shared/hooks/fixtures.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { memoryStore } from "../../src/shared/session/save.ts";
import { Session } from "../../src/shared/session/session.ts";
import { BOSS } from "../../src/shared/timeline/durations.ts";
import type { Mounted } from "../stage/stage-harness.ts";
import { mount } from "../stage/stage-harness.ts";

/** The state after `action`, which is legal. */
function after(state: GameState, action: Action): GameState {
  const r = step(noir, cloneState(state), action);
  if (!r.ok) throw new Error(r.rejected.reason);
  return r.state;
}

/** The reward on the eve of an act's last day, and the press that ends it. */
function eve(): { readonly state: GameState; readonly key: string } {
  const won = oneBlowLeft(firstTurnState(noir, "wine_cellar", { hard: true, seed: 5 }));
  won.run.day = noir.content.economy.daysPerAct - 1;
  const blow = legalActions(noir, won).find((l) => /^play:.*:e/.test(l.key))!;
  const state = after(won, blow.action);
  const key = legalActions(noir, state).find((l) => after(state, l.action).run.day === noir.content.economy.daysPerAct)!.key;
  return { state, key };
}

/** What is seen of him from the office's door on: his entrance as the page draws it, its effects made with the fight's first picture, and how long his name keeps the cards back. */
function comesIn(m: Mounted): { readonly phases: readonly string[]; readonly held: number } {
  expect(m.store.getSnapshot().screen).toBe("board");
  m.store.toDayCase();
  const phases: (string | null)[] = [];
  let dealt: number | null = null;
  for (let i = 0; i < 400 && dealt === null; i++) {
    m.run(16);
    const boss = m.store.getSnapshot().screen === "encounter" ? fxOf(m.store).getBoss() : null;
    if (phases.at(-1) !== boss) phases.push(boss);
    dealt = m.cues.find((c) => c.d.cue.t === "event" && c.d.cue.event.e === "cardMoved" && c.d.cue.event.to === "hand" && c.d.cue.within.includes("turnStart") && c.d.view.encounter?.turn === 1)?.t ?? null;
  }
  const his = m.cues.find((c) => c.d.cue.t === "event" && c.d.cue.event.e === "arrived" && noir.content.enemies[c.d.cue.event.def]?.role === "boss");
  expect(his).toBeDefined();
  return { phases: phases.filter((p) => p !== null), held: dealt! - his!.t };
}

const WHOLE = ["dark", "steps", "light", "name", "table"];

/** The reward of the eve answered on `m`, as far as his morning. */
function toHisMorning(m: Mounted, key: string): void {
  m.run(100);
  expect(m.store.press(key)).toBeNull();
  m.settle();
  expect(m.store.getSnapshot().dayCase).not.toBeNull();
}

describe("a boss comes", () => {
  // Regressions: his fight begins in the reward of the day before, and was squeezed into that reward's 600 ms, steps, hand and
  // all; and a boss the table of weights does not name (Captain Royce) was timed as any man. And (2026-12-24, a page opened
  // again at that reward): where it was the first fight the page drew, nothing of his entrance came, and nothing moved for as long.
  it("keeps the cards back until his name has stood, whoever he is, though his is the first fight the page draws", () => {
    const { state, key } = eve();
    const m = mount();
    m.store.load(new Session(noir, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    toHisMorning(m, key);
    const { phases, held } = comesIn(m);
    expect(held).toBeGreaterThanOrEqual(BOSS.light + BOSS.comes + BOSS.name);
    expect(phases).toEqual(WHOLE);
  });

  // Regression (2026-12-24): a run left on his morning is saved in his fight, and gone on with it stood there with his first
  // hand dealt, and he had been in the room all along.
  it("comes to whoever left the run on his morning and goes on with it, until he has done something there", () => {
    const { state, key } = eve();
    const storage = memoryStore();
    const before = mount({ storage });
    before.store.load(new Session(noir, state, { mode: "run", store: storage, profile: NEW_CLIENT_PROFILE }));
    toHisMorning(before, key);

    const m = mount({ storage });
    expect(m.store.continueRun()).toBe(true);
    m.settle();
    expect(m.store.getSnapshot()).toMatchObject({ screen: "board", hub: { at: "office" }, dayCase: before.store.getSnapshot().dayCase });
    expect(comesIn(m).phases).toEqual(WHOLE);
    m.settle();
    comesIn(before);
    before.settle();
    expect(m.store.getSnapshot().obs).toEqual(before.store.getSnapshot().obs);

    // From his first card on the run goes on where it stands.
    m.run(400);
    expect(m.store.press(m.store.getSnapshot().obs!.legal.find((l) => l.action.t === "play")!.key)).toBeNull();
    const later = mount({ storage });
    later.store.continueRun();
    later.settle();
    expect(later.store.getSnapshot()).toMatchObject({ screen: "encounter", dayCase: null });
  });
});
