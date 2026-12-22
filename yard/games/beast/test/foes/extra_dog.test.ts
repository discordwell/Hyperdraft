// The Extra Dog (mechanics/cage/foes/extra_dog.ts): it sits while it has company, and left alone it hits three times.

import { describe, expect, it } from "vitest";
import { asShown, foeFight, moveOf, playIn, press } from "../helpers/foe-fight.ts";

const kinds = (x: { readonly signs: readonly { readonly kind: string }[] }): string[] => x.signs.map((s) => s.kind);

describe("the Extra Dog", () => {
  it("sits with 0 on it while anything else is loose, and does nothing", () => {
    const f = foeFight(["extra_dog", "kennel_dog"]);
    const turn = asShown(f);
    const without = asShown(foeFight(["kennel_dog"]));
    expect([moveOf(f, 0), kinds(turn), turn.lost]).toEqual(["Fetch 0", ["sits"], without.lost]);
    expect(turn.said).toEqual(["The Extra Dog sits and stares, and does nothing."]);
  });

  it.each([[false, 8], [true, 9]] as const)("alone it hits 8 three times, 9 on Hard (hard %s)", (hard, n) => {
    const f = foeFight(["extra_dog"], [], { hard });
    expect(moveOf(f, 0)).toBe(`Fetch ${n}x3`);
    expect(asShown(f)).toMatchObject({ signs: [], lost: 3 * n });
  });

  it("the card that would leave it alone shows it getting up, if the door will hold", () => {
    const row = ["extra_dog", { key: "kennel_dog", fright: 11 }] as const;
    const f = playIn(foeFight(row, ["surprise"], { bars: 7 }), 0, 1);
    expect(moveOf(f, 0)).toBe("Fetch 8x3");
    expect(asShown(f)).toMatchObject({ does: "shut", lost: 24 });
    // The bars will not hold it, so it is loose again before the dog looks round.
    const short = playIn(foeFight(row, ["surprise"], { bars: 6 }), 0, 1);
    expect(moveOf(short, 0)).toBe("Fetch 0");
    expect(kinds(asShown(short))).toEqual(["sits"]);
  });

  it("two of them keep each other sitting", () => {
    expect(asShown(foeFight(["extra_dog", "extra_dog"]))).toMatchObject({ does: "none", lost: 0 });
  });

  it("shut in with its company it is only a big push: 14 beside the Kennel Dog's 7", () => {
    const turn = press(foeFight([{ key: "extra_dog", in: true }, { key: "kennel_dog", in: true }, "security"], [], { bars: 21 }));
    expect([turn.does, turn.heads, kinds(turn)]).toEqual(["shut", 2, []]);
  });
});
