// SCP-2303, the Thirsty Ink (mechanics/cage/foes/ink.ts): each card he keeps frightens it as his turn ends, before the door is judged.

import { describe, expect, it } from "vitest";
import type { CardUid } from "../../../../packages/core/src/index.ts";
import { game as pack } from "../../content/index.ts";
import { SHEET } from "../../mechanics/cage/foes/ink.ts";
import type { FoeFight, Told } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, shown } from "../helpers/foe-fight.ts";

const blanks = (t: Pick<Told, "signs">) => t.signs.filter((x) => x.kind === "blanks");
const blank = (f: FoeFight, foe: number, ...cards: readonly number[]) => ({ foe: f.things[foe], kind: "blanks", on: { cards: cards.map((i) => f.hand[i]) }, n: SHEET });

describe("SCP-2303, the Thirsty Ink", () => {
  it.each([false, true])("takes 4 Fright for each card left as his turn ends, on Hard too, and nobody else takes any (hard %s)", (hard) => {
    const f = foeFight(["ink", "security"], ["duck", "put_up_bars", "duck"], { hard });
    expect(blanks(shown(f))).toEqual([blank(f, 0, 0, 1, 2)]);
    const end = asShown(playIn(f, 1));
    expect(blanks(end)).toEqual([blank(f, 0, 0, 2)]);
    expect(end.said).toContain(`SCP-2303 takes ${2 * SHEET} Fright: 2 cards are left in your hand.`);
    expect([0, 1].map((i) => lineOf(end.after, i).fright)).toEqual([2 * SHEET, 0]);
  });

  it("minds no card from inside the cage, and none that nobody can play, and an empty hand does nothing", () => {
    const caged = asShown(foeFight([{ key: "ink", in: true }, "security"], ["duck", "duck"], { bars: 7 }));
    expect([blanks(caged), caged.does]).toEqual([[], "shut"]);
    expect(blanks(asShown(playIn(foeFight(["ink", "security"], ["put_up_bars"]), 0)))).toEqual([]);
    const junk = foeFight(["ink", "security"], ["put_up_bars", "duck"], {
      before: (es) => void Object.assign(es.run.deck[Math.min(...Object.keys(es.run.deck).map(Number)) as CardUid]!, { card: pack.content.hardJunk }),
    });
    expect(blanks(asShown(junk))).toEqual([blank(junk, 0, 1)]);
  });

  it("counts the cards Wait For It keeps, and each of two takes it for every card", () => {
    const kept = asShown(playIn(foeFight(["ink", "security"], ["wait_for_it", "duck", "duck"]), 0));
    expect(blanks(kept).map((x) => ("cards" in x.on ? x.on.cards.length : 0))).toEqual([2]);
    const two = asShown(foeFight(["ink", "ink"], ["duck"]));
    expect([0, 1].map((i) => lineOf(two.after, i).fright)).toEqual([SHEET, SHEET]);
  });

  it("beside the Legal Grub the same cards frighten the one and cost him health with the other", () => {
    const end = asShown(foeFight(["ink", "grub"], ["duck", "duck", "duck"], { hard: true }));
    expect(end.signs.map((x) => [x.kind, x.n])).toEqual([["blanks", SHEET], ["cuts", 2]]);
  });
});
