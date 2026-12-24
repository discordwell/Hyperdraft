// The seven cards that ask for a second kind (2026-12-24). In 380 counted runs on Hard no kind won by itself, and the
// decks that won mixed five or six; so each of these is of one kind and is at its best with another.

import { describe, expect, it } from "vitest";
import { cocoon, enc, fight, hand, lost, marks, nums, page, play, quiet, says, withEnergy } from "./table.ts";

const FILL = ["fold", "fold", "fold", "fold", "fold", "fold", "fold", "fold"];
const bleeding = (s: ReturnType<typeof fight>): number[] => page(s).enemies.map((e) => e.statuses["bleeding"] ?? 0);
const three = { room: "1_pier", foes: [400, 400, 400] };

describe("the cards that ask for a second kind", () => {
  it("Rock Salt marks a foe as it is played, and every foe as it burns", () => {
    const [, marked, burned] = nums("rocksalt") as [number, number, number], s = fight(["rocksalt", "kindling", ...FILL], three), foes = page(s).enemies.length;
    expect(foes).toBeGreaterThan(1);
    expect(bleeding(play(s, "play:1:e1"))).toEqual([marked, ...Array(foes - 1).fill(0)]);
    expect(bleeding(play(s, "play:2", "chooseCard:1"))).toEqual(Array(foes).fill(burned));
    // Upgraded, it counts what has burned, itself with it.
    expect(bleeding(play(fight(["rocksalt+", "kindling", ...FILL], three), "play:2", "chooseCard:1"))[0]).toBe(nums("rocksalt+")[2]! + nums("rocksalt+")[3]!);
  });

  it("St. Elmo's Fire comes back from the burned cards with the next turn, once, however often what is set happens", () => {
    for (const powers of [[], ["highwater"]]) {
      const s = withEnergy(fight(["elmo", "kindling", ...powers, ...FILL]), 6), set = powers.length === 0 ? s : play(s, "play:3");
      const burnt = play(set, "play:2", "chooseCard:1");
      expect(page(burnt).exhausted.map((c) => c.name)).toContain("St. Elmo's Fire");
      expect(page(burnt).nextTurn).toContain("Next turn, St. Elmo's Fire comes back to your hand.");
      const next = play(quiet(burnt), "endTurn:");
      expect(hand(next).filter((n) => n === "St. Elmo's Fire")).toHaveLength(1);
      expect(page(next).exhausted.map((c) => c.name)).not.toContain("St. Elmo's Fire");
    }
  });

  it("St. Elmo's Fire strikes every foe as it burns, and burns by itself on 1 energy left", () => {
    const [hits, , burns] = nums("elmo") as [number, number, number], s = fight(["elmo", "kindling", ...FILL], three), foes = page(s).enemies.length;
    const at = (energy: number, card = "elmo") => play(withEnergy(fight([card, ...FILL], three), energy), "play:1:e1");
    expect(lost(play(s, "play:2", "chooseCard:1"))).toEqual(Array(foes).fill(burns));
    expect(lost(at(3))).toEqual([hits, ...Array(foes - 1).fill(0)]);
    expect(page(at(3)).exhausted).toEqual([]);
    expect(lost(at(2))).toEqual([hits + burns, ...Array(foes - 1).fill(burns)]);
    expect(hand(play(quiet(at(2)), "endTurn:"))).toContain("St. Elmo's Fire");
    // Upgraded, on 2 as well.
    expect(page(at(3, "elmo+")).exhausted.map((c) => c.name)).toEqual(["St. Elmo's Fire"]);
  });

  it("St. Elmo's Fire goes round with Burn the Boats, a turn at a time", () => {
    let s = play(fight(["boats", "elmo", ...FILL]), "play:1");
    for (let turn = 0; turn < 3; turn++) {
      s = play(s, "play:2:e1");
      expect(hand(s)).not.toContain("St. Elmo's Fire");
      s = play(quiet(s), "endTurn:");
      expect(hand(s)).toContain("St. Elmo's Fire");
    }
  });

  it("Sandflies count the cards before them, and draw a card", () => {
    const [base, per] = nums("sandflies") as [number, number], s = withEnergy(fight(["sandflies", ...FILL]), 5);
    expect(marks(play(s, "play:1:e1"))).toEqual({ bleeding: base });
    expect(hand(play(s, "play:1:e1"))).toHaveLength(hand(s).length);
    expect(marks(play(s, "play:2", "play:3", "play:1:e1"))).toEqual({ bleeding: base + 2 * per });
  });

  it("Round the Lamp makes Fireflies brighter for the fight, and more so on 1 energy left", () => {
    const [made, some, more] = nums("round") as [number, number, number], fly = nums("firefly")[0]!;
    const told = (energy: number): string => { const s = play(withEnergy(fight(["round", ...FILL]), energy), "play:1"); expect(hand(s).filter((n) => n === "Firefly")).toHaveLength(made); return says(s, "Firefly"); };
    expect(told(3)).toContain(`Deal ${fly + some} damage`);
    expect(told(2)).toContain(`Deal ${fly + more} damage`);
  });

  it("Cold Current marks every foe, and has them bleed once more as the next turn starts", () => {
    const [marked] = nums("current") as [number], s = play(quiet(fight(["current", ...FILL])), "play:1");
    expect(bleeding(play(fight(["current", ...FILL], three), "play:1"))).toEqual(page(fight(["current", ...FILL], three)).enemies.map(() => marked));
    expect(page(s).nextTurn).toEqual(["Next turn, every foe bleeds at once."]);
    expect(lost(play(s, "endTurn:"))).toEqual([marked + marked - 1]);
    expect(page(play(fight(["current+", ...FILL]), "play:1")).nextTurn).toEqual(["Each of your next 2 turns, every foe bleeds at once."]);
  });

  it("Sandbar counts what is set for next turn, and sets some Block itself", () => {
    const [base, per, later] = nums("sandbar") as [number, number, number], s = withEnergy(fight(["sandbar", "ripples", "flare", ...FILL]), 5);
    expect(page(play(s, "play:1")).block).toBe(base);
    expect(page(play(s, "play:1")).nextTurn).toEqual([`Next turn, gain ${later} Block.`]);
    expect(page(play(s, "play:2", "play:3:e1", "play:1")).block).toBe(base + 2 * per);
  });

  it("Keelhaul makes Bleeding of half your Block, its own with it, rounded down", () => {
    const own = nums("keelhaul")[0]!, s = withEnergy(fight(["keelhaul", ...FILL]), 5);
    expect(marks(play(s, "play:1:e1"))).toEqual({ bleeding: Math.floor(own / 2) });
    enc(s).player.block = 21 - cocoon();
    expect(marks(play(s, "play:2", "play:1:e1"))).toEqual({ bleeding: Math.floor((21 + own) / 2) });
    expect(says(s, "Keelhaul")).toBe(`Gain ${own} Block. Apply ${Math.floor((21 - cocoon() + own) / 2)} Bleeding: half your Block.`);
  });
});
