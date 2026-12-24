// On Hard undo never crosses a reveal (SPEC §6.9, §16; Regular: undo-far.soak.test.ts): random legal actions with
// random undos. An undo restores the observation from before the step, the
// undone step of a case held no reveal, and redoing the same action gives the
// same observation and the same events.

import { describe, expect, it } from "vitest";
import type { Observation } from "@yard/core";
import { noir } from "@yard/content-noir";
import { rand, randomPolicy } from "@yard/sim";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { reveals } from "../../src/shared/session/undo.ts";
import { eventsOf } from "../../src/shared/preview/preview.ts";

describe("undo", () => {
  it("takes back only steps that revealed nothing, and a redo matches", () => {
    let undos = 0;
    // As many random runs as show twenty of them: how far one gets moves with the fights.
    for (let seed = 1; seed < 60 && undos <= 20; seed++) {
      const s = Session.newRun(noir, { seed, difficulty: "hard" }, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });
      const r = rand(seed * 13);
      const history: { readonly before: Observation; readonly key: string; readonly after: Observation; readonly events: unknown }[] = [];
      for (let i = 0; i < 400 && s.obs().screen.view !== "over"; i++) {
        if (s.undoDepth() > 0 && r.chance(0.3)) {
          const last = history.pop()!;
          expect(s.undo()).not.toBe(false);
          undos++;
          expect(s.obs()).toEqual(last.before);
          const redo = s.act(last.key);
          expect(redo.ok).toBe(true);
          if (!redo.ok) return;
          expect(s.obs()).toEqual(last.after);
          expect(redo.replay.events).toEqual(last.events);
          // Between two cases a day may turn after what he chose, and its own things come to the page (undo-stops.soak.test.ts).
          if (last.before.screen.view === "encounter") for (const { e } of eventsOf(redo.replay.events)) expect(reveals(e)).toBe(false);
          history.push(last);
          continue;
        }
        const before = s.obs();
        const key = randomPolicy(r, before.legal).key;
        const c = s.act(key);
        expect(c.ok).toBe(true);
        if (!c.ok) return;
        history.push({ before, key, after: s.obs(), events: c.replay.events });
        if (s.undoDepth() === 0) history.length = 0;
      }
    }
    expect(undos).toBeGreaterThan(20);
  });
});
