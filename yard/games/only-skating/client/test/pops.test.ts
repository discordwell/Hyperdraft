// Regression (2026-12-24, a landing that had three parts at work): the lowest of them lay over Scuff's eyes.
import { expect, it } from "vitest";
import { popsAt } from "../pops.tsx";

it("the parts at work stand clear of her face on a desk, and all on the stage on a phone", () => {
  const desk = { feet: { x: 285, y: 410 }, height: 172 };
  expect(popsAt(desk, 0).y + 44).toBeLessThanOrEqual(desk.feet.y - desk.height);
  const phone = { feet: { x: 130, y: 215 }, height: 95 };
  expect(popsAt(phone, 0).y - 2 * 50).toBeGreaterThanOrEqual(0);
});
