// Look, No Hooves, which gives up the hand for more passes, and does it again each turn with a Déjà Moo coupled.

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
