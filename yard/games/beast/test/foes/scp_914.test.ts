// SCP-914 (mechanics/cage/foes/scp_914.ts): each turn it works on the last card he aimed at it, as its dial stands: a Wrong
// Copy on 1:1, and on the four others something else of the card, for this fight alone (mechanics/cage/made.ts).

import { describe, expect, it } from "vitest";
import { pieceCaseId } from "../../content/fights.ts";
import { read } from "../helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, moveOf, playIn } from "../helpers/foe-fight.ts";

/** The fight in its own room, which has a copy to bring in. */
const room = (row: readonly ThingPut[], hand: NonNullable<Parameters<typeof foeFight>[1]>, opts: FoeFightOpts = {}): FoeFight =>
  foeFight(row, hand, { hp: 70, ...opts, before: (es, c) => (Object.assign(es.enc, { caseId: pieceCaseId({ key: "a2_clockworks" }) }), opts.before?.(es, c)) });
const names = (f: FoeFight): string[] => read(f.s, f.game).enc.enemies.map((e) => f.game.content.enemies[e.enemy]!.name);

describe("SCP-914", () => {

  // Regression (2026-12-22): a copy walked out on turn 1 whatever he played, which no play could answer.
  it("left alone it puts nobody out: noise and what he aims at another are no aim at it", () => {
    const f = playIn(playIn(room(["scp_914", "copy"], ["hello", "surprise"]), 0), 1, 1);
    expect(moveOf(f, 0)).toMatch(/^1:1: mends/);
    expect(names(asShown(f).after)).toEqual(["SCP-914", "Wrong Copy"]);
  });
});
