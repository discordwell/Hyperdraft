// Whoever no landing reaches this turn says why, before and after a card is played (`LineView.unreached`): the page draws it
// where his LAND would stand (client/board-sign.tsx `NoLanding`).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { FIGHT_KEYS } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { spotFight, standing, tricksFor, unhurt, viewOf } from "./helpers/spots.ts";

const silent = (s: GameState): readonly number[] => viewOf(s).unreached.map((x) => x.foe);
const uids = (s: GameState): number[] => standing(s).map((e) => e.uid);

describe("who cannot be landed on", () => {
  // Regression (2026-12-23, a player on Hard): behind the Oathless's sword there was no LAND and not a word of why.
  it("says why in every fight, and says it before the first card as it does after", () => {
    const why = new Map<string, string>();
    for (const key of FIGHT_KEYS) {
      const s = unhurt(spotFight(key)), one = tricksFor(s, [[5, "flip"]]);
      const { lands, unreached } = viewOf(one);
      const reached = new Set(lands.map((l) => l.foe));
      expect(unreached.map((x) => x.foe), key).toEqual(uids(one).filter((uid) => !reached.has(uid)));
      for (const x of unreached) {
        expect(x.name, key).not.toBe("");
        expect(x.says, `${key}: ${x.name}`).toMatch(/^[A-Z].*\.$/);
        why.set(key, x.name);
      }
      expect(silent(s), `${key}, before a card`).toEqual(unreached.map((x) => x.foe));
    }
    expect([...why.keys()], "some do have one who can't be reached").toEqual(expect.arrayContaining(["a3-blind", "a3-boss", "a2-pots", "a2-gap"]));
  });
});
