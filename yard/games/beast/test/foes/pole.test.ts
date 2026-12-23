// The Thing up the Flagpole (mechanics/cage/foes/pole.ts): one card gives it 6 Fright at most, 5 on Hard.

import { describe, expect, it } from "vitest";
import { legalActions } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { KIND_KEYS, kindId } from "../../mechanics/cage/cards.ts";
import { famOf } from "../../mechanics/cage/ops/index.ts";
import { act, cageIn, frightOf, read, thingAt } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const fright = (f: FoeFight, i: number): number => frightOf(f.s, thingAt(f.s, i, f.game), f.game);

describe("the Thing up the Flagpole", () => {
  it.each([[false, 6], [true, 5]] as const)("takes 6 Fright from one card at most, 5 on Hard, its act and its noise together (hard %s)", (hard, most) => {
    const f = foeFight(["pole", "monitor"], ["jump_scare", "over_shoulder", "surprise", "encore"], { hard });
    // 10, 2 more on every loose thing, and Loud 3.
    const big = playIn(f, 0, 0);
    expect([fright(big, 0), fright(big, 1)]).toEqual([most, 5]);
    expect(big.signs).toEqual([{ foe: f.things[0], kind: "caps", on: { thing: f.things[0] }, n: most }]);
    expect(big.said).toEqual([`The Thing up the Flagpole takes ${most} Fright, the most one card gives it.`]);
    // Two hits of 4, and Loud 1.
    expect(fright(playIn(f, 1, 0), 0)).toBe(most);
    // Encore's 3 is all its own, and the next card has its own share.
    const small = playIn(f, 3);
    expect([fright(small, 0), small.signs]).toEqual([3, []]);
    expect(fright(playIn(small, 0, 0), 0)).toBe(3 + most);
  });

  // Regression (the foes' critic, 2026-12-22): what the cap kept off counted as past its nerve, and Surprise!+ sent it on.
  it("what is over its most is lost: a card that sends on what is past a nerve sends none of it", () => {
    // Surprise!+: 8, and a noise of 1 that makes no panic.
    const far = playIn(foeFight(["pole", "monitor"], [["surprise", 1]], { hard: true }), 0, 0);
    expect([fright(far, 0), fright(far, 1)]).toEqual([5, 1]);
    const near = foeFight([{ key: "pole", fright: lineOf(foeFight(["pole"], [], { hard: true }), 0).nerve - 2 }, "monitor"], [["surprise", 1]], { hard: true });
    expect(fright(playIn(near, 0, 0), 1)).toBe(3 + 1);
  });

  it("a big scare still lands whole on the thing beside it", () => {
    expect(fright(playIn(foeFight(["pole", "monitor"], ["jump_scare"], { hard: true }), 0, 1), 1)).toBe(15);
  });

  it("takes as little in the cage: a Loud 7 gives it 5 panic", () => {
    const f = foeFight([{ key: "pole", in: true }, "monitor"], [["lights_out", 0]], { hard: true, before: (_es, c) => void (c.louder = 1) });
    const g = playIn(f, 0);
    expect([lineOf(g, 0).panic, fright(g, 1)]).toEqual([5, 10]);
  });

  it("Creeped Out's Fright and the Chalk's are no card's, and come on top", () => {
    const creeped = foeFight(["pole", "monitor"], ["jump_scare"], { hard: true, before: (es, c) => void (famOf(c, "dread").creep = { [String(es.enc.enemies[0]!.uid)]: { none: 4 } }) });
    expect(fright(playIn(creeped, 0, 0), 0)).toBe(9);
    const chalk = foeFight(["pole", "monitor"], ["jump_scare"], { hard: true, before: (_es, c) => void (c.chalk.ready = 4) });
    expect(fright(playIn(chalk, 0, 0), 0)).toBe(9);
  });

  it("a typed noise is no card's, and a card that runs a thing in now runs it in", () => {
    const typed = playIn(foeFight(["pole", "typewriter"], ["lights_out"], { hard: true, before: (_es, c) => void (c.louder = 1) }), 0);
    expect(fright(typed, 0)).toBe(5);
    expect(fright(asShown(typed).after, 0)).toBe(15);
    const last = playIn(foeFight([{ key: "pole", fright: 16 }, "monitor"], ["last_one"], { hard: true }), 0);
    expect(cageIn(last.s, last.game).inCage).toEqual([last.things[0]]);
  });

  it("no card of the game gives it more, whatever it does", () => {
    // Its Creeped Out is no card's Fright, and one that runs it in now does.
    const others = /creep|runAll|runNow/i;
    const over: string[] = [];
    let played = 0;
    for (const k of KIND_KEYS)
      for (const tier of [0, 1]) {
        const def = game.content.cards[kindId(k)]!;
        if (def.type === "junk" || (tier > 0 ? def.upgraded : def.base).effect.some((o) => o.op === "mech" && others.test(o.ev))) continue;
        played += 1;
        const f = foeFight([{ key: "pole", fright: 8 }, "monitor"], [[k, tier], "encore", "duck"], { hard: true });
        for (const l of legalActions(f.game, f.s).filter((x) => x.key.startsWith(`play:${f.hand[0]}`))) {
          const after = { ...f, s: act(f.s, l.key, f.game).state };
          if (read(after.s, after.game).enc.enemies.length === 2 && fright(after, 0) > 13) over.push(`${k} ${tier}: ${fright(after, 0)}`);
        }
      }
    expect(over).toEqual([]);
    expect(played).toBeGreaterThan(150);
  });

  it("asks that and no more: its hover says so, four full cards run it in, five on Hard, and his draws cost nothing (2026-12-22)", () => {
    for (const [hard, cards] of [[false, 4], [true, 5]] as const) {
      let f: FoeFight = foeFight(["pole", "monitor"], [...Array.from({ length: 5 }, () => "jump_scare" as const), "head_count", "head_count"], { hard });
      expect(lineOf(f, 0).foe?.says).toBe(`One card frightens it by ${hard ? 5 : 6} at most, however hard it hits.`);
      f = playIn(playIn(f, 5), 6);
      expect([lineOf(f, 0).marks, viewOf(f).push]).toEqual([[], 0]);
      for (let i = 0; i < cards - 1; i++) f = playIn(f, i, 0);
      expect(cageIn(f.s, f.game).inCage).toEqual([]);
      expect(cageIn(playIn(f, cards - 1, 0).s, f.game).inCage).toContain(f.things[0]);
    }
  });
});
