// The Extra Dog (mechanics/cage/foes/extra_dog.ts): it sits while it has company, and left alone it hits three times.

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { enemyParts } from "../../wiki/parts.ts";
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
    const f = foeFight([{ key: "extra_dog", move: "Fetch" }], [], { hard });
    expect(moveOf(f, 0)).toBe(`Fetch ${n}x3`);
    const turn = asShown(f);
    expect(turn).toMatchObject({ signs: [], lost: 3 * n });
    // And again the next turn, while nothing has come to sit with it.
    expect(moveOf(turn.after, 0)).toBe(`Fetch ${n}x3`);
  });

  it("the card that would leave it alone shows it getting up, if the door will hold", () => {
    const row = ["extra_dog", { key: "monitor", fright: 28 }] as const;
    const f = playIn(foeFight(row, ["surprise"], { bars: 13 }), 0, 1);
    expect(moveOf(f, 0)).toBe("Fetch 8x3");
    expect(asShown(f)).toMatchObject({ does: "shut", lost: 24 });
    // The bars will not hold it, so it is loose again before the dog looks round.
    const short = playIn(foeFight(row, ["surprise"], { bars: 12 }), 0, 1);
    expect(moveOf(short, 0)).toBe("Sit and Stare 0");
    expect(kinds(asShown(short))).toEqual(["sits"]);
  });

  // Its wiki page said "Alternates Sit and Stare and Fetch, starting with Sit and Stare" (2026-12-22).
  it("has its rule on its wiki page where a thing with an order has its order", () => {
    const [does] = enemyParts(game, "beast_a3_extra_dog").filter((p) => p.place === "moves");
    expect(does?.title).toBe("What it does");
    expect(does?.lines[0]).toBe("Its moves are Sit and Stare 0 and Fetch 8x3, in no set order.");
    expect(does?.lines[1]).toContain("sits while anything else is loose");
    expect(enemyParts(game, "beast_a3_kennel_dog").every((p) => p.place === undefined)).toBe(true);
  });

  it("two of them keep each other sitting", () => {
    expect(asShown(foeFight(["extra_dog", "extra_dog"]))).toMatchObject({ does: "none", lost: 0 });
  });

  it("shut in with its company it is only a big push: 14 beside the Hall Monitor's 13", () => {
    const turn = press(foeFight([{ key: "extra_dog", in: true }, { key: "monitor", in: true }, "security"], [], { bars: 27 }));
    expect([turn.does, turn.heads, kinds(turn)]).toEqual(["shut", 2, []]);
  });
});
