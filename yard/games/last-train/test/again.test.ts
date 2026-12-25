// Look, No Hooves, which gives up the hand for more passes, and does it again each turn with a Déjà Moo coupled; and a
// carriage that activates every other time beside one that sets it off.

import { expect, it } from "vitest";
import { turnAhead } from "../mechanics/train/forecast.ts";
import { marksAt } from "../mechanics/train/marks.ts";
import { noHandSaid } from "../mechanics/train/words.ts";
import { idle, scene } from "./helpers/scene.ts";
import { read } from "./helpers/train-fixture.ts";

// 24 December, a stranger: with a Déjà Moo coupled every hand was gone, and the page spoke of the next turn's alone; and it
// said two passes beside a card that says four, where the first of them won the fight.
it("the card held, the card played and the turn ahead say the same of the next turns' hands and passes, and so it is", () => {
  for (const [cars, always] of [[["headbutt"], false], [["deja_moo", "headbutt"], true]] as const) {
    const s = scene({ hand: ["look_no_hooves"], cars });
    const played = s.play("look_no_hooves");
    const { starts } = turnAhead(played.game, played.s, "")!;
    expect([marksAt(s.game, s.s, read(s.s, s.game).enc.piles.hand[0]!.uid, null).next, played.shown.starts]).toEqual([starts, starts]);
    expect(/\beach turn\b/.test(noHandSaid(starts)!)).toBe(always);
    const next = played.end();
    expect([next.hand.length, next.end().hand.length > 0]).toEqual([0, !always]);
    const won = scene({ hand: ["look_no_hooves"], cars, foes: [idle(1)] }).play("look_no_hooves");
    expect(turnAhead(won.game, won.s, "")).toMatchObject({ won: true, starts: { passes: starts.passes } });
  }
});

// 25 December 2026, a careful reader: Double Shift set the Gun off in the pass it sat out, and it never had a turn of its own again.
it("a Buffalo Gun with Double Shift behind it still has every other turn of its own", () => {
  const hit = 13;
  let s = scene({ cars: ["buffalo_gun", "double_shift"], foes: [idle(200)] });
  const dealt = [1, 2, 3, 4].map(() => {
    const was = s.foes[0]!;
    s = s.end();
    return was - s.foes[0]!;
  });
  expect(dealt).toEqual([2 * hit, hit, 2 * hit, hit]);
});
