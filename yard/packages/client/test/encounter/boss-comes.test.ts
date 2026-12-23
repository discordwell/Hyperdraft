// A boss comes as his fight opens (encounter/BossComes.tsx): the page waits for his steps, his light and his name.
import { describe, expect, it } from "vitest";
import type { Action, GameState } from "@yard/core";
import { cloneState, legalActions, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { fxOf } from "../../src/encounter/fx/fx.ts";
import { firstTurnState, oneBlowLeft } from "../../src/shared/hooks/fixtures.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import { BOSS } from "../../src/shared/timeline/durations.ts";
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

describe("a boss comes", () => {
  // Regressions: his fight begins in the reward of the day before, and was squeezed into that reward's 600 ms, steps, hand and
  // all; and a boss the table of weights does not name (Captain Royce) was timed as any man.
  it("keeps the cards back until his name has stood, whoever he is", () => {
    const { state, key } = eve();
    const m = mount();
    m.store.load(new Session(noir, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    m.run(100);
    expect(m.store.press(key)).toBeNull();
    m.settle();
    m.store.toDayCase();
    const fx = fxOf(m.store);
    const phases: (string | null)[] = [];
    let dealt: number | null = null;
    for (let i = 0; i < 400 && dealt === null; i++) {
      m.run(16);
      if (phases.at(-1) !== fx.getBoss()) phases.push(fx.getBoss());
      dealt = m.cues.find((c) => c.d.cue.t === "event" && c.d.cue.event.e === "cardMoved" && c.d.cue.event.to === "hand" && c.d.cue.within.includes("turnStart") && c.d.view.encounter?.turn === 1)?.t ?? null;
    }
    const his = m.cues.find((c) => c.d.cue.t === "event" && c.d.cue.event.e === "arrived" && noir.content.enemies[c.d.cue.event.def]?.role === "boss");
    expect(his).toBeDefined();
    expect(dealt! - his!.t).toBeGreaterThanOrEqual(BOSS.light + BOSS.comes + BOSS.name);
    expect(phases.filter((p) => p !== null)).toEqual(["dark", "steps", "light", "name", "table"]);
  });
});
