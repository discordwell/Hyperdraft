// The lines a fight's page hangs on (margins.ts): nothing of its layout lies nearer to a side of the page than the margin,
// and her hand lies about the page's middle. The owner's look, 2026-12-23: "a few nits in the interface"; the hand sat 48 px
// left of the middle at every size of a desk, and the wall ended on a black strip of its next stone.
//
// From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/margins.test.tsx

import { describe, expect, it } from "vitest";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { sortLayout } from "../../../../packages/shell/src/ui/Sort.tsx";
import { lookHead } from "../corner.tsx";
import { lengthOn } from "../kerb.tsx";
import { cornerSizes, marginOf } from "../margins.ts";
import { phoneCard, phoneLayoutOf, phoneRow } from "../phone/table.ts";
import { handRoom, handRules, handScale, layoutOf } from "../table.tsx";
import { rowOf } from "./hand-boxes.ts";

const FOES = Array.from({ length: 5 }, (_, i) => ({ uid: i + 1, enemy: "trooper" }));
const PAGES = [[1728, 934], [1440, 900], [1024, 768], [844, 390], [712, 300]] as const;

describe.each(PAGES)("a fight at %i by %i", (w, h) => {
  const phone = h < 500, fits = boxFor({ w, h }, phone ? "phone" : "desk");
  if (!fits.ok) throw new Error(`${w} by ${h} has no box`);
  const { box } = fits, W = box.size.w, margin = marginOf(W, phone);

  it.each([1, 3, 5])("with %i foes keeps the margin and lays her hand about the middle", (n) => {
    const l = (phone ? phoneLayoutOf : layoutOf)(box, FOES.slice(0, n), "holy-ground");
    for (const f of l.foes) expect(f.plate.x + f.plate.w, `foe ${f.uid}`).toBeLessThanOrEqual(W - margin);
    const k = phone ? 1 : handScale(l), room = phone ? l.hand.w : handRoom(l), rules = phone ? { ...phoneRow(phoneCard(box), 150), middle: W / 2 - l.hand.x } : handRules(l);
    // The owner's sheet, 2026-12-24: two cards left stood at the left of an empty row laid for five.
    // Five in the lowest window need all of the row between the piles for their words, and lie about its middle.
    for (const cards of w === 1024 ? [1, 2, 3, 4] : [1, 2, 3, 4, 5]) {
      const { spots } = rowOf(cards, room, rules), first = spots[0]!, last = spots.at(-1)!;
      expect(Math.abs(l.hand.x + (k * (first.x + last.x + last.w)) / 2 - W / 2), `${cards} cards`).toBeLessThanOrEqual(1);
      expect(first.x).toBeGreaterThanOrEqual(0);
      expect(last.x + last.w).toBeLessThanOrEqual(room);
    }
  });

  // Regression (played, 2026-12-24): the signs stood over PEEK and DONE of a look at the draw pile, where a tap on DONE opened the map.
  it.skipIf(!phone).each([1, 3, 8, 10])("ends PEEK and DONE of a look at %i cards before the signs over it", (n) => {
    const l = sortLayout(box, n), padding = Number(/padding-right: (\d+)px/.exec(lookHead(W))![1]);
    expect(l.left + l.width - padding).toBeLessThanOrEqual(cornerSizes(W, true).x);
    expect(l.width - padding, "room for its line beside them").toBeGreaterThan(400);
  });

  // Three men before the Pay Wagon with a Bailiff behind it had their numbers 51 to 78 px beside them (2026-12-23).
  it.skipIf(phone)("has each foe's health under his middle, however many stand there", () => {
    for (const row of [FOES.slice(0, 3), FOES, FOES.map((f, i) => ({ ...f, enemy: ["trooper", "trooper", "trooper", "pay_wagon", "bailiff_spin"][i]! }))])
      for (const f of layoutOf(box, row, "holy-ground").foes) {
        const mid = f.plate.x + f.plate.w / 2;
        expect(Math.abs(mid - f.feet.x), `foe ${f.uid} of ${row.length}`).toBeLessThanOrEqual(row.length > 4 ? 40 : 1);
      }
  });

  // The first of three Bailiffs stood so near the end of the stone that is hers that his marks were two thirds of the others' (2026-12-23).
  it.skipIf(phone)("gives each of three Bailiffs as much of the stone as the others, for his bar and the marks over it", () => {
    const { foes, u } = layoutOf(box, ["bailiff_grind", "bailiff_hands", "bailiff_flip"].map((enemy, i) => ({ uid: i + 1, enemy })), "holy-ground");
    for (const f of foes) expect([f.plate.w, f.plate.w >= 160 * u], `foe ${f.uid}`).toEqual([foes[0]!.plate.w, true]);
  });

  it("ends each stretch of the wall on a joint or well inside a stone", () => {
    const { plate } = layoutOf(box, FOES, "holy-ground").hero;
    for (const wide of [W, plate.w, W - plate.w]) {
      const stones = wide / (lengthOn(wide) / 2), over = stones - Math.floor(stones + 1e-9);
      expect(over < 1e-6 || over >= 0.25 || stones < 1, `${wide} px hold ${stones} stones`).toBe(true);
    }
  });
});
