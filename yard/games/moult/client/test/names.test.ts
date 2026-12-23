// "And the One Behind Him+" lost its + at the edge of the list one upgrades from, at 1440 by 900 (2026-12-23).

import { expect, it } from "vitest";
import { INITIAL } from "../pages/entry.tsx";
import type { One } from "../pages/whole.tsx";
import { BESIDE, layWhole } from "../pages/whole.tsx";

/** The widest names there are, in their own size, as the page's letters have them; and how wide the number of copies is after one. */
const WIDE = { "Made for a Bigger Woman": 12.94, "And the One Behind Him": 12.34, "When You've Finished": 11.16 }, COPIES = 1.7;

it("every name of a list stands whole in its column, with the + of a card made better and the number of its copies", () => {
  for (const [title, wide] of Object.entries(WIDE)) for (const n of [1, 3]) for (const [w, h, k, phone] of [[811, 700, 1, false], [676, 620, 0.833, false], [800, 330, 1, true], [630, 315, 1, true]] as const) {
    const card = { uid: 1, n, face: { title, upgraded: true, text: "Deal 12 damage.", cost: 1 } } as unknown as One;
    const { colW, e, title: size } = layWhole([card, card, card], { w, h }, k, phone, 40, 15.5);
    expect((wide + (n > 1 ? COPIES : 0)) * size * e, `${title} x${n} at ${w}`).toBeLessThanOrEqual(colW - (INITIAL + BESIDE) * e);
  }
});
