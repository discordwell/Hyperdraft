// SCP-914 (mechanics/cage/foes/scp_914.ts): on 1:1 it copies, so a Wrong Copy walks out only where he aimed at it.

import { describe, expect, it } from "vitest";
import { pieceCaseId } from "../../content/fights.ts";
import { cageIn, read } from "../helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, moveOf, playIn } from "../helpers/foe-fight.ts";

/** The fight in its own room, which has a copy to bring in. */
const room = (row: readonly ThingPut[], hand: NonNullable<Parameters<typeof foeFight>[1]>, opts: FoeFightOpts = {}): FoeFight =>
  foeFight(row, hand, { hp: 70, ...opts, before: (es, c) => (Object.assign(es.enc, { caseId: pieceCaseId({ key: "a2_clockworks" }) }), opts.before?.(es, c)) });
const names = (f: FoeFight): string[] => read(f.s, f.game).enc.enemies.map((e) => f.game.content.enemies[e.enemy]!.name);

describe("SCP-914", () => {
  it("aimed at on 1:1, it shows the copy at once and puts one out, however many cards were aimed", () => {
    const f = room(["scp_914"], ["surprise", "surprise"]);
    expect(moveOf(f, 0)).toBe("1:1: mends 8");
    const once = playIn(f, 0, 0);
    expect(moveOf(once, 0)).toBe("A Wrong Copy: calls one more in");
    const turn = asShown(playIn(once, 1, 0));
    expect([names(turn.after), moveOf(turn.after, 0), turn.lost]).toEqual([["SCP-914", "Wrong Copy"], "Fine 3x3", 0]);
  });

  // Regression (2026-12-22): a copy walked out on turn 1 whatever he played, which no play could answer.
  it("left alone it puts nobody out: noise and what he aims at another are no aim at it", () => {
    const f = playIn(playIn(room(["scp_914", "copy"], ["hello", "surprise"]), 0), 1, 1);
    expect(moveOf(f, 0)).toMatch(/^1:1: mends/);
    expect(names(asShown(f).after)).toEqual(["SCP-914", "Wrong Copy"]);
  });

  it("on any other setting an aim changes nothing", () => {
    const f = playIn(room([{ key: "scp_914", move: "Rough" }], ["surprise"]), 0, 0);
    expect(moveOf(f, 0)).toBe("Rough 8");
    expect(names(asShown(f).after)).toEqual(["SCP-914"]);
  });

  it("with its move taken no copy walks out, on that turn or the next", () => {
    const f = playIn(playIn(room(["scp_914"], ["surprise", "prize"]), 0, 0), 1, 0);
    const { after } = asShown(f);
    expect([names(after), moveOf(after, 0)]).toEqual([["SCP-914"], "Fine 3x3"]);
  });

  it("brings another each time its dial is back on 1:1, and each is one of the fight's things once it is in", () => {
    let f: FoeFight = room(["scp_914"], ["surprise"], { hp: 70, pile: Array.from({ length: 30 }, () => "surprise" as const) });
    const written = cageIn(f.s, f.game).written;
    f = asShown(playIn(f, 0, 0)).after;
    for (let turn = 2; turn <= 5; turn++) f = asShown(f).after;
    expect(moveOf(f, 0)).toMatch(/^1:1/);
    const hand = read(f.s, f.game).enc.piles.hand.map((h) => h.uid);
    f = asShown(playIn({ ...f, hand }, 0, 0)).after;
    expect([names(f), cageIn(f.s, f.game).written - written]).toEqual([["SCP-914", "Wrong Copy", "Wrong Copy"], 2]);
  });
});
