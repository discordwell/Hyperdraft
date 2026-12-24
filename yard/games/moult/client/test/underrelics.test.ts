import { describe, expect, it } from "vitest";
import { betterWith, cardFace, underRelics } from "../pack.tsx";

// Regression (the lead, 2026-12-23): with the Hungry Snail's Tongue the deck's Plate said "Gain 0 Shell" with nothing to say why, and its upgrade beside it "Gain 7 Shell", which it would not have done.
describe("a card of hers with her relics", () => {
  const plate = cardFace("plate")!;
  it("names the relic that changes it, and what is printed on it", () => {
    const { face, printed, by } = underRelics(plate, ["wedge", "rasp"]);
    expect(face.text).toContain("0 Shell");
    expect(printed).toBe(plate.text);
    expect(by).toEqual(["Hungry Snail's Tongue"]);
  });
  it("is made better under the same relics", () => {
    expect(betterWith(plate, ["rasp"])!.text).toContain("0 Shell");
    expect(betterWith(plate, [])!.text).toContain("7 Shell");
  });
  it("is as printed where no relic touches it", () => expect(underRelics(plate, ["wedge"]).by).toEqual([]));
});
