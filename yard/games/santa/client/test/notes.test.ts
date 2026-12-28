// The owner, 2026-12-25: "the "pick from four cards" straight up doesn't work; the fourth card is invisible to the right of the screen". Eye Drops offers a
// fourth card, and the page had room for three.

import { expect, it } from "vitest";
import { notesAt } from "../desk.tsx";

it("every card that is offered hangs whole on the page, and none over another", () => {
  for (const [phone, wide, card] of [[false, 1440, 178], [true, 844, 124]] as const) for (let n = 1; n <= 6; n++) {
    const { x, step, s } = notesAt(n, phone), said = `${n} cards, ${phone ? "phone" : "desk"}`;
    expect(x, said).toBeGreaterThanOrEqual(0);
    expect(x + (n - 1) * step + card * s, said).toBeLessThanOrEqual(wide);
    expect(step, said).toBeGreaterThan(card * s);
  }
});
