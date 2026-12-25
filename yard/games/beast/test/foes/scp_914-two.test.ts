// SCP-914 (mechanics/cage/foes/scp_914.ts): nothing kept past a fight gets better by staying in it.

import { expect, it } from "vitest";
import { pieceCaseId } from "../../content/fights.ts";
import { cageIn, read } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, moveOf, playIn } from "../helpers/foe-fight.ts";

it("lets two Wrong Copies out in a fight: the third time on 1:1 it shows none, and none comes", () => {
  let f: FoeFight = foeFight(["scp_914"], ["surprise"], { hp: 400, pile: Array.from({ length: 70 }, () => "surprise" as const), before: (es) => void Object.assign(es.enc, { caseId: pieceCaseId({ key: "a2_clockworks" }) }) });
  const came = [cageIn(f.s, f.game).written], shows: string[] = [];
  for (let turn = 1; turn <= 11; turn++) {
    if (turn % 5 === 1) f = playIn({ ...f, hand: read(f.s, f.game).enc.piles.hand.map((h) => h.uid) }, 0, 0);
    if (turn % 5 === 1) shows.push(moveOf(f, 0).split(":").slice(0, -1).join(":"));
    f = asShown(f).after;
    if (turn % 5 === 1) came.push(cageIn(f.s, f.game).written);
  }
  expect([shows, came.map((n) => n - came[0]!)]).toEqual([["A Wrong Copy", "A Wrong Copy", "1:1"], [0, 1, 2, 2]]);
});
