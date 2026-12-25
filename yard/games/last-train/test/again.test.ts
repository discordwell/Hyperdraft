// The three cards of 24 December 2026 that keep something back for a later turn: Déjà Moo, which has a foe do its turn again
// and a carriage your card's Play line; You're Hired, which puts a foe that falls on the train; and Look, No Hooves, which
// gives up the hand for more passes. Every turn here is held to what the page said of it (helpers/scene.ts).

import { describe, expect, it } from "vitest";
import type { CardUid } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import type { Scene } from "./helpers/scene.ts";
import { idle, scene } from "./helpers/scene.ts";
import { turnAhead } from "../mechanics/train/forecast.ts";
import { marksAt } from "../mechanics/train/marks.ts";
import type { TrainView } from "../mechanics/train/view.ts";
import { noHandSaid, passesSaid } from "../mechanics/train/words.ts";
import { read } from "./helpers/train-fixture.ts";
const dealt = (s: Scene): number => s.foes.reduce((n, hp) => n + 200 - hp, 0);
const viewOf = (s: Scene): TrainView => (observe(s.game, s.s).screen as unknown as { readonly mech: { readonly train: TrainView } }).mech.train;
const uidIn = (s: Scene, k: string): CardUid => read(s.s, s.game).enc.piles.hand.find((h) => String(s.s.run.deck[h.uid]!.card).endsWith(k))!.uid;

describe("Look, No Hooves", () => {

  // Regression (a stranger's look, 2026-12-24): played with a Déjà Moo coupled it takes every hand from then on, and the page
  // spoke of the next turn alone, as it does without one.
  it("says whether it is the next turn's hand that is gone or every one, held and played, and by which carriages", () => {
    const starts = (s: Scene) => { const own = turnAhead(s.game, s.s, "")!.starts; expect(own).toEqual(viewOf(s).starts); return own; };
    const once = scene({ hand: ["look_no_hooves"], cars: ["headbutt"] }).play("look_no_hooves");
    expect([starts(once).after.hand, noHandSaid(starts(once))]).toEqual([true, "You draw no hand next turn."]);
    const s = scene({ hand: ["look_no_hooves", "deja_moo"], cars: ["deja_moo", "headbutt"] });
    const always = { hand: false, passes: 4, dealt: true, after: { hand: false, passes: 4 }, keeps: [1] };
    expect(marksAt(s.game, s.s, uidIn(s, "look_no_hooves"), null).next).toEqual(always);
    expect(starts(s.play("look_no_hooves"))).toEqual(always);
    const later = starts(s.play("look_no_hooves").end());
    expect([later, noHandSaid(later)]).toEqual([{ ...always, dealt: false }, "You draw no hand next turn: carriage 1 does that each turn, unless you Highball."]);
    const two = s.play("look_no_hooves").lay("deja_moo", 3);
    expect(noHandSaid(starts(two))).toBe("You draw no hand next turn. After it carriages 1 and 3 do the same each turn, unless you Highball.");
    expect(passesSaid(starts(two))).toBe("Your train activates four times as each turn starts.");
  });

  // Regression (a stranger's look, 2026-12-24): it said two passes, beside a card that says four.
  it("the turn ahead says every pass the next turn starts with, one it wins in too", () => {
    const s = scene({ hand: ["look_no_hooves"], cars: ["headbutt"], foes: [idle(5)] }).play("look_no_hooves");
    const ahead = turnAhead(s.game, s.s, "")!;
    expect([ahead.won, ahead.starts.passes]).toEqual([true, 4]);
  });
});
