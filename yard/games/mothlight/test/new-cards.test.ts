// The cards that came on 2026-12-24: each does what no card before it did, so each is played here for what it is for.

import { describe, expect, it } from "vitest";
import { roadOf } from "../mechanics/road.ts";
import { lanternOf, wickOf } from "../mechanics/wick.ts";
import { begin, enc, fight, flame, legal, lost, marks, page, play, quiet, says, withEnergy } from "./table.ts";

const FILL = ["fold", "fold", "fold", "fold", "fold"];
/** Flame on each foe, in the board's order. */
const foesWith = (s: ReturnType<typeof fight>, ...flames: number[]) => (flames.forEach((n, i) => void (enc(s).enemies[i]!.statuses.grit = n)), s);

describe("Moth to a Flame", () => {
  it("takes the foe's Flame before it strikes, so the blow has it", () => {
    const s = foesWith(fight(["toflame", ...FILL], { room: "1_pool" }), 6, 4);
    expect(says(s, "Moth to a Flame")).toBe("Take all the Flame a foe has. Then deal 13 damage.");
    const hit = play(s, "play:1:e1");
    expect([lost(hit), flame(hit), marks(hit, 0), marks(hit, 1)["grit"]]).toEqual([[19, 0], 6, {}, 4]);
  });
  it("upgraded, takes every foe's", () => {
    const hit = play(foesWith(fight(["toflame+", ...FILL], { room: "1_pool" }), 6, 4), "play:1");
    expect([lost(hit), flame(hit), marks(hit, 0), marks(hit, 1)]).toEqual([[23, 23], 10, {}, {}]);
  });
});

describe("Leave a Light On", () => {
  /** Wins with this much energy and the card in the hand; what the lantern has then, and the next fight's Flame. */
  const won = (energy: number, cards: string[], set: { lit?: number; relics?: string[] } = {}) => {
    const s = withEnergy(fight(["firefly", ...cards, ...FILL], { room: "1_shore", foes: [1], ...set }), energy), said = wickOf(page(s))!;
    const { run } = play(s, "play:1:e1"), next = begin({ ...structuredClone(play(s, "play:1:e1")), screen: { screen: "board" } } as never, "1_pier");
    return { left: said.won?.left ?? said.each * energy, lit: lanternOf(run).lit, omens: roadOf(run).omens.map((o) => o.you?.flame), flame: flame(next) };
  };
  it("makes each energy left 2 Flame in the next fight, and says how much before the blow", () => {
    expect(won(3, ["leftlight"], { lit: 2 })).toEqual({ left: 6, lit: 0, omens: [6], flame: 6 });
    // The light a win on 1 keeps gives its own on top.
    expect(won(1, ["leftlight"], { lit: 2 })).toEqual({ left: 2, lit: 3, omens: [2], flame: 6 });
    expect(won(0, ["leftlight"], { lit: 2 })).toEqual({ left: 0, lit: 0, omens: [], flame: 0 });
    expect(won(3, ["fold"], { lit: 2 })).toMatchObject({ left: 0, omens: [], flame: 0 });
  });
  it("upgraded, keeps the lantern lit on any energy but none, by one light and no more", () => {
    expect(won(3, ["leftlight+"], { lit: 2 })).toEqual({ left: 6, lit: 3, omens: [6], flame: 10 });
    expect(won(0, ["leftlight+"], { lit: 2 })).toMatchObject({ lit: 0, omens: [] });
  });
  it("is one card in the hand, however many of it there are", () => {
    expect(won(2, ["leftlight", "leftlight", "leftlight+"])).toMatchObject({ left: 4, lit: 1 });
  });
  it("gives the Flame to a Dark Lantern too, which stays dark", () => {
    expect(won(3, ["leftlight+"], { relics: ["dark"] })).toMatchObject({ left: 6, lit: 0, flame: 6 });
  });
  it("does nothing for a win once it is played", () => {
    const s = play(withEnergy(fight(["firefly", "leftlight", ...FILL], { room: "1_shore", foes: [1] }), 3), "play:2");
    expect([page(s).block, wickOf(page(s))!.each, roadOf(play(s, "play:1:e1").run).omens]).toEqual([10, 0, []]);
  });
});

describe("Look Over There", () => {
  const turned = (mine: number, card = "lookthere") => {
    const s = fight([card, ...FILL], { room: "1_pier" });
    enc(s).player.statuses.grit = mine;
    return play(withEnergy(s, 3), "play:1:e1");
  };
  it("has the foes hit whoever has the most Flame, itself among them, and says who that will be", () => {
    const s = turned(0), first = enc(s).enemies[0]!.uid;
    expect([marks(s)["grit"], wickOf(page(s))!.lured]).toEqual([5, first]);
    const after = play(s, "endTurn:");
    expect(after.run.hp).toBe(s.run.hp);
    expect(lost(after)[0]).toBeGreaterThan(5);
    expect(lost(after)[1]).toBe(0);
    // The turn after, they strike you again.
    expect(wickOf(page(after))!.lured).toBeNull();
    expect(play(after, "endTurn:").run.hp).toBeLessThan(after.run.hp);
  });
  it("is you where you have as much, counting what ending the turn on 1 energy gives you first", () => {
    expect(wickOf(page(turned(5)))!.lured).toBe("you");
    expect(play(turned(5), "endTurn:").run.hp).toBeLessThan(500);
    // 4 is less than its 5, but the wick gives 2 before they strike.
    expect(typeof wickOf(page(withEnergy(turned(4), 2)))!.lured).toBe("number");
    expect(wickOf(page(withEnergy(turned(4), 1)))!.lured).toBe("you");
    expect(typeof wickOf(page(withEnergy(turned(4, "lookthere+"), 1)))!.lured).toBe("number");
  });
  it("turns nothing where no foe moves", () => {
    const s = quiet(turned(0));
    expect(lost(play(s, "endTurn:"))).toEqual([0, 0]);
  });
});

it("a guard takes the first card you aim, so that card can be aimed at nobody else", () => {
  const s = withEnergy(fight(["beam", "beam", ...FILL], { room: "1_dock" }), 3), aims = (of: typeof s, card: number) => legal(of).filter((k) => k.startsWith(`play:${card}:`));
  expect(aims(s, 1)).toHaveLength(1);
  const hit = play(s, aims(s, 1)[0]!);
  expect(lost(hit).filter((n) => n > 0)).toHaveLength(1);
  expect(aims(hit, 2)).toHaveLength(enc(s).enemies.length);
});
