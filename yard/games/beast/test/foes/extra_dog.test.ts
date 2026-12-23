// The Extra Dog (mechanics/cage/foes/extra_dog.ts): it sits while it has company, and left alone it hits three times.

import { describe, expect, it } from "vitest";
import { hardBlowIn } from "../../mechanics/cage/port.ts";
import { read } from "../helpers/cage-fixture.ts";
import { asShown, foeFight, moveOf, playIn, press } from "../helpers/foe-fight.ts";

const kinds = (x: { readonly signs: readonly { readonly kind: string }[] }): string[] => x.signs.map((s) => s.kind);

describe("the Extra Dog", () => {
  it("sits with 0 on it while anything else is loose, and does nothing", () => {
    const f = foeFight(["extra_dog", "monitor"]);
    const turn = asShown(f);
    const without = asShown(foeFight(["monitor"]));
    expect([moveOf(f, 0), kinds(turn), turn.lost]).toEqual(["Sit and Stare 0", ["sits"], without.lost]);
    expect(turn.said).toEqual(["The Extra Dog sits and stares, and does nothing."]);
  });

  it.each([[false, 8], [true, 9]] as const)("alone it hits 8 three times, 9 on Hard (hard %s)", (hard, n) => {
    const f = foeFight([{ key: "extra_dog", move: "Get Up" }], [], { hard });
    expect(moveOf(f, 0)).toBe(`Get Up ${n}x3`);
    const turn = asShown(f);
    expect(turn).toMatchObject({ signs: [], lost: 3 * n });
    // And again the next turn, while nothing has come to sit with it.
    const { enc } = read(turn.after.s, f.game);
    const more = hard ? hardBlowIn(f.game, f.game.content.cases[enc.caseId]!, enc.enemies[0]!.enemy, 3, enc.turn) : 0;
    expect(moveOf(turn.after, 0)).toBe(`Get Up ${n + more}x3`);
  });

  it("the card that would leave it alone shows it getting up, if the door will hold", () => {
    const row = ["extra_dog", { key: "monitor", fright: 28 }] as const;
    const f = playIn(foeFight(row, ["surprise"], { bars: 13 }), 0, 1);
    expect(moveOf(f, 0)).toBe("Get Up 8x3");
    expect(asShown(f)).toMatchObject({ does: "shut", lost: 24 });
    // The bars will not hold it, so it is loose again before the dog looks round.
    const short = playIn(foeFight(row, ["surprise"], { bars: 12 }), 0, 1);
    expect(moveOf(short, 0)).toBe("Sit and Stare 0");
    expect(kinds(asShown(short))).toEqual(["sits"]);
  });

  it("two of them keep each other sitting", () => {
    expect(asShown(foeFight(["extra_dog", "extra_dog"]))).toMatchObject({ does: "none", lost: 0 });
  });

  it("shut in with its company it is only a big push: 14 beside the Hall Monitor's 13", () => {
    const turn = press(foeFight([{ key: "extra_dog", in: true }, { key: "monitor", in: true }, "security"], [], { bars: 27 }));
    expect([turn.does, turn.heads, kinds(turn)]).toEqual(["shut", 2, []]);
  });
});
