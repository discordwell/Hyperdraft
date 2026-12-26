// Where a room itself hurts him, something of it comes at him and is there as it does. Regression (2026-12-25): at
// Ashworth's the house took 27 from him, the largest wound of the run's last fight, and nothing on the stage had moved; in
// the other rooms that strike it was the same.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { firstTurnState, saveSession } from "../../src/shared/hooks/fixtures.ts";
import { endTurnEmpty, mount } from "./stage-harness.ts";

/** Every fight whose room has a move that takes health from him; of those told in one house again and again, one. */
const rooms = Object.entries(noir.content.cases)
  .filter(([, c]) => (c.scene.pattern?.actions ?? []).some((a) => a.effect.some((e) => e.op === "attack" || (e.op === "damage" && e.target.sel === "player"))))
  .flatMap(([id, c], i, all) => (all.findIndex(([, o]) => o.name === c.name && o.act === c.act) === i ? [id] : []));

describe("a room that strikes", () => {
  it("is seen to, in every fight that has one", () => {
    const seen: Record<string, boolean | null> = {};
    for (const id of rooms) {
      const state = firstTurnState(noir, id, { hard: true });
      state.run.hp = state.run.maxHp = 400;
      const m = mount({ prune: true, painted: () => true });
      m.store.setSettings({ motion: "full" });
      m.store.load(saveSession(noir, state));
      m.settle();
      seen[id] = null;
      let from = m.cues.length;
      for (let turn = 0; turn < 5 && seen[id] === null && m.store.getSnapshot().screen === "encounter"; turn++) {
        m.run(1200);
        endTurnEmpty(m);
        for (let i = 0; i < 1200 && m.store.getSnapshot().busy; i++) {
          m.run(16);
          for (; from < m.cues.length; from++) {
            const { cue } = m.cues[from]!.d;
            if (cue.t !== "event" || cue.event.e !== "hit" || cue.event.target.unit !== "player" || cue.blow?.by !== null) continue;
            const t = m.cues[from]!.t;
            seen[id] = m.driver()!.director.fx.some((f) => f.kind === "room" && f.who === "augie" && f.t0 < t && Math.abs(f.lands - t) < 20);
          }
        }
      }
    }
    expect(seen).toEqual(Object.fromEntries(rooms.map((id) => [id, true])));
  });
});
