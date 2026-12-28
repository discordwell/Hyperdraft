// Whoever no landing reaches this turn says why, before and after a card is played (`LineView.unreached`): the page draws it
// where his LAND would stand (client/board-sign.tsx `NoLanding`).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { legalActions } from "../../../packages/core/src/index.ts";
import { FIGHT_KEYS } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { edit, endTurn, lineIn } from "./helpers/fight.ts";
import { spotFight, standing, tricksFor, unhurt, viewOf } from "./helpers/spots.ts";

const silent = (s: GameState): readonly number[] => viewOf(s).unreached.map((x) => x.foe);
const uids = (s: GameState): number[] => standing(s).map((e) => e.uid);

describe("who cannot be landed on", () => {
  // Regression (2026-12-23, a player on Hard): behind the Oathless's sword there was no LAND and not a word of why. He is in the last room.
  it("says why in every room of every fight, and says it before the first card as it does after", () => {
    const why = new Set<string>();
    for (const key of FIGHT_KEYS) {
      let s = spotFight(key);
      for (let turn = 1; turn <= 5 && s.screen.screen === "encounter"; turn++) {
        // The last boss wants something first.
        if (!legalActions(game, s).some((l) => l.action.t === "endTurn")) break;
        s = edit(game, unhurt(s), (es) => es.enc.enemies.forEach((e) => void (e.hp = 1)));
        const one = tricksFor(s, [[900, "flip"]]), { lands, thing, unreached } = viewOf(one), reached = new Set(lands.map((l) => l.foe)), at = `${key}, turn ${turn}`;
        expect(unreached.map((x) => x.foe), at).toEqual(uids(one).filter((uid) => !reached.has(uid)));
        for (const x of unreached) {
          expect([x.name, x.says], at).toEqual([expect.stringMatching(/./), expect.stringMatching(/^[A-Z].*\.$/)]);
          why.add(x.name);
        }
        expect(silent(s), `${at}, before a card`).toEqual(unreached.map((x) => x.foe));
        s = endTurn(game, one, lands.length > 0 ? `land:${lands[0]!.foe}` : thing != null ? "thing" : "ride").state;
      }
    }
    expect([...why]).toEqual(expect.arrayContaining(["Behind his sword", "Behind the pots", "Across the gap", "At the back"]));
  });
  // Regression (2026-12-24, two players): somebody had hold of her, and the page said that she could land on nobody but him, while the pot's LAND
  // stood there, worked, and got her loose.
  it("says of whoever has hold of her all that she can land on", () => {
    const with_ = new Set<string>();
    for (const key of FIGHT_KEYS) {
      const s = edit(game, tricksFor(unhurt(spotFight(key)), [[900, "flip"]]), (es) => void (lineIn(game, es.state).grabbedBy = es.enc.enemies.at(-1)!.uid as number));
      const { lands, thing, marks } = viewOf(s);
      expect([marks.heldTo?.him, marks.heldTo?.thing ?? null], key).toEqual([lands.length > 0, thing?.name ?? null]);
      if (thing != null) with_.add(key);
    }
    expect([...with_]).toContain("a2-boss");
  });
});
