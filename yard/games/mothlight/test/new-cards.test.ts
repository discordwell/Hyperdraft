// The cards that came on 2026-12-24: each does what no card before it did, so each is played here for what it is for.

import { describe, expect, it } from "vitest";
import { newRun, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { carriedWords, roadOf } from "../mechanics/road.ts";
import { lanternOf, wickOf } from "../mechanics/wick.ts";
import { begin, enc, fight, flame, hand, legal, lost, marks, nums, page, play, quiet, says, withEnergy } from "./table.ts";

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
  // Played before a foe with spines, any one hit felled it from full health, and Kingfisher stopped the game (test players, 2026-12-24).
  it.each(["beam", "swoop", "diver", "diver+", "firefly"])("takes one prick of a foe's spines for each hit of %s, and no prick for a prick", (card) => {
    const struck = (first: string) => {
      const s = play(withEnergy(fight([first, card, ...FILL], { room: "3_trench", foes: [112, 90] }), 3), first === "lookthere" ? "play:1:e1" : "play:1");
      enc(s).player.block = 0;
      const t = play(withEnergy(s, 3), "play:2:e1");
      return { foe: lost(t)[0]!, you: s.run.hp - t.run.hp };
    };
    const plain = struck("fold"), turned = struck("lookthere");
    expect(plain.you).toBeGreaterThan(0);
    expect(turned).toEqual({ foe: plain.foe + plain.you, you: 0 });
  });
  it("lets a prick thrown back by Turn the Wave be the end of it", () => {
    const laid = play(withEnergy(fight(["wave", "firefly", ...FILL], { room: "3_trench", foes: [112, 90] }), 3), "play:1");
    enc(laid).player.block = 20;
    const t = play(laid, "play:2:e1");
    expect([page(t).block, t.run.hp]).toEqual([17, laid.run.hp]);
    expect(lost(t)[0]! - lost(laid)[0]! - nums("firefly")[0]!).toBeLessThanOrEqual(6);
  });
});

describe("Bow Wave", () => {
  /** What is left over goes on to the next fight, met in this room. */
  const on = (won: ReturnType<typeof fight>, room: string, foes: number[] = []) => begin({ ...structuredClone(won), screen: { screen: "board" } } as never, room, foes);
  const waves = (s: ReturnType<typeof fight>) => roadOf(s.run).omens.map((o) => o.foes?.hit);
  it("sends what was left over of the blow that won on to every foe of the next fight, once", () => {
    const won = play(fight(["bow", ...FILL], { room: "1_shore", foes: [5] }), "play:1:e1");
    expect(waves(won)).toEqual([9]);
    expect(carriedWords(won.run.mech!["wick"] as never)).toContain("next fight: 9 damage to every foe");
    const next = on(won, "1_pool", []);
    expect(lost(next)).toEqual([9, 9]);
    expect(waves(play(next, "endTurn:"))).toEqual([9]);
    const over = enc(next);
    over.enemies.splice(1);
    over.enemies[0]!.hp = 1;
    expect(waves(play(next, legal(next).find((k) => /^play:\d+:e/.test(k)) ?? "endTurn:")).length).toBeLessThanOrEqual(1);
  });
  it("counts Flame and Exposed in the blow, and not again as it breaks", () => {
    const s = fight(["bow+", ...FILL], { room: "1_shore", foes: [5] });
    enc(s).player.statuses.grit = 6;
    enc(s).enemies[0]!.statuses.exposed = 1;
    const won = play(s, "play:1:e1");
    expect(waves(won)).toEqual([2 * (Math.floor(20 * 1.5) - 5)]);
    expect(lost(on(won, "2_deep", [])).filter((n) => n > 0)).toEqual(enc(on(won, "2_deep")).enemies.map(() => 50));
  });
  it("leaves nothing where the fight goes on, or is won by something else", () => {
    const two = play(fight(["bow", "beam", ...FILL], { room: "1_pool", foes: [5, 1] }), "play:1:e1");
    expect(waves(two)).toEqual([]);
    expect(waves(play(two, legal(two).find((k) => k.startsWith("play:2:"))!))).toEqual([]);
  });
  /** A run at sea with so much left over for the next foes, which then sails to the first of them. */
  const sails = (hit: number, lit: number) => {
    let s = play(newRun(game, { seed: seed(1), difficulty: "hard" }), "leaveRelic");
    const wick = s.run.mech!["wick"] as Record<string, unknown>;
    s.run.mech = { ...s.run.mech, wick: { ...wick, lit, last: lit > 0 ? "lit" : "dark", road: { ...roadOf(s.run), omens: [{ fights: 1, foes: { hit }, from: "Bow Wave", act: 1 }] } } } as never;
    s = play(s, legal(s).find((k) => k.startsWith("travel:"))!);
    return s;
  };
  it("wins the fight alone where nobody is left, and the lantern stays as it was", () => {
    for (const lit of [0, 2]) {
      const s = sails(9999, lit);
      expect(s.screen.screen, "won, and on to what it pays").not.toBe("encounter");
      expect([lanternOf(s.run).lit, waves(s)]).toEqual([lit, []]);
    }
    expect(sails(9, 2).screen.screen).toBe("encounter");
  });
  it("brings up who comes next bare, for nobody had a hand to hold back with", () => {
    const won = play(fight(["bow+", ...FILL], { room: "1_shore", foes: [1] }), "play:1:e1");
    roadOf(won.run).omens.forEach((o) => Object.assign(o.foes!, { hit: 999 }));
    const room = Object.values(game.content.cases).find((c) => c.act === 2 && c.tier === "normal" && c.enemies.length === 1 && ((c.mech?.["foes"] as { then?: unknown[] } | undefined)?.then ?? []).length > 0)!, next = on(won, room.id.replace("moth_", ""));
    expect(enc(next).enemies.map((e) => [e.hp === e.maxHp, e.block])).toEqual(enc(next).enemies.map(() => [true, 0]));
  });
});

describe("Drink the Lamp Dry", () => {
  const lamp = (card: string, flameNow: number, more: string[] = []) => {
    const s = fight([card, ...more, ...FILL]);
    enc(s).player.statuses.grit = flameNow;
    return withEnergy(s, 1);
  };
  it("costs a Flame more each time, comes back, and asks for as much as it takes", () => {
    let s = lamp("drink", 8);
    expect(says(s, "Drink the Lamp Dry")).toBe("Lose 2 Flame, 1 more each time you drink this turn. Gain 1 energy. Take this card back.");
    s = play(s, "play:1");
    expect([flame(s), enc(s).player.energy, hand(s).includes("Drink the Lamp Dry")]).toEqual([6, 2, true]);
    expect(says(s, "Drink the Lamp Dry")).toBe("Lose 3 Flame: 2, 1 more each time you drink this turn. Gain 1 energy. Take this card back.");
    s = play(s, "play:1");
    expect([flame(s), enc(s).player.energy]).toEqual([3, 3]);
    expect(legal(s)).not.toContain("play:1");
    expect(page(s).hand.find((c) => c.name === "Drink the Lamp Dry")!.why).toBe("It takes more Flame than you have.");
  });
  it("is dearer for every copy of it, and as cheap as ever the turn after", () => {
    const s = play(lamp("drink", 9, ["drink"]), "play:1", "play:2");
    expect(flame(s)).toBe(4);
    enc(s).player.statuses.grit = 20;
    const next = play(s, "endTurn:"), again = enc(next).piles.hand.map((h) => h.uid);
    expect(again.length).toBeGreaterThan(0);
    expect((next.screen as unknown as { enc: { mech: { wick: { sips?: number } } } }).enc.mech.wick.sips).toBeUndefined();
  });
  it("upgraded, lends the Flame until next turn", () => {
    const s = play(quiet(lamp("drink+", 10)), "play:1", "play:1");
    expect([flame(s), page(s).nextTurn]).toEqual([5, ["Next turn, gain 2 Flame.", "Next turn, gain 3 Flame."]]);
    expect(flame(play(withEnergy(s, 0), "endTurn:"))).toBe(10);
  });
});

describe("Owe the Ferryman", () => {
  it("gives energy now, and the next turn starts on 1, which counts as coming to it", () => {
    const s = play(quiet(withEnergy(fight(["pilotlight", "owe", ...FILL]), 3)), "play:1", "play:2");
    expect(enc(s).player.energy).toBe(4);
    expect(page(s).nextTurn).toEqual(["Next turn, you go down to 1 energy."]);
    const next = play(s, "endTurn:");
    expect([enc(next).player.energy, lost(next)[0]]).toEqual([1, 6]);
  });
  it("is paid before what else was set for that turn, whichever was set first", () => {
    const s = play(quiet(withEnergy(fight(["dusk", "owe", ...FILL]), 3)), "play:1", "play:2");
    expect(enc(play(s, "endTurn:")).player.energy).toBe(3);
  });
  it("upgraded, doubles the energy, and needs some", () => {
    expect(enc(play(withEnergy(fight(["owe+", ...FILL]), 3), "play:1")).player.energy).toBe(6);
    expect(legal(withEnergy(fight(["owe+", ...FILL]), 0))).not.toContain("play:1");
    expect(legal(withEnergy(fight(["owe", ...FILL]), 0))).toContain("play:1");
  });
  it("takes nothing of this turn's where a line is made to happen now", () => {
    const s = play(withEnergy(fight(["owe", "spring", ...FILL]), 2), "play:1", "play:2");
    expect(enc(s).player.energy).toBe(4);
    expect(enc(play(withEnergy(fight(["owe", ...FILL], { relics: ["dial"] }), 2), "play:1")).player.energy).toBe(4);
  });
  it("is one debt, however many are set", () => {
    const s = play(quiet(withEnergy(fight(["owe", "owe", ...FILL]), 1)), "play:1", "play:2");
    expect([enc(s).player.energy, enc(play(s, "endTurn:")).player.energy]).toEqual([5, 1]);
  });
});

describe("Moth-Eaten", () => {
  const walls = (card: string, ...blocks: number[]) => {
    const s = fight([card, "spray", ...FILL], { room: "1_pool" });
    enc(s).enemies.forEach((e, i) => void (e.block = blocks[i] ?? 0));
    return s;
  };
  it("goes only to a foe with Block, and takes it all over", () => {
    const s = walls("eaten", 0, 30);
    expect(legal(s).filter((k) => k.startsWith("play:1"))).toEqual(["play:1:e2"]);
    const eaten = play(s, "play:1:e2");
    expect([page(eaten).block, enc(eaten).enemies.map((e) => e.block)]).toEqual([30, [0, 0]]);
  });
  it("is a card's Block, which Spray hears", () => {
    expect(lost(play(withEnergy(walls("eaten", 30), 3), "play:2", "play:1:e1"))[1]).toBeGreaterThan(0);
  });
  it("upgraded, eats every foe's", () => {
    const eaten = play(walls("eaten+", 12, 30), "play:1");
    expect([page(eaten).block, enc(eaten).enemies.map((e) => e.block)]).toEqual([42, [0, 0]]);
  });
  it("says why where nobody has any, or a guard stands before those who have", () => {
    const why = (s: ReturnType<typeof fight>) => page(s).hand.find((c) => c.name.startsWith("Moth-Eaten"))!.why;
    expect(why(walls("eaten"))).toBe("No foe has any Block.");
    expect(why(walls("eaten+"))).toBe("No foe has any Block.");
    const s = fight(["eaten", ...FILL], { room: "1_dock" }), guard = page(s).enemies.findIndex((e) => e.name === "Bollard");
    enc(s).enemies.forEach((e, i) => void (e.block = i === guard ? 0 : 9));
    expect(why(s)).toBe("Bollard stands in front, and has no Block.");
  });
});

describe("Blow Out the Lamp", () => {
  const dark = (card: string, lit: number, room = "1_pier") => play(fight([card, ...FILL], { room, lit }), "play:1");
  it("makes one hit miss for each light, however hard, and says so before the turn ends", () => {
    const s = fight(["fold", ...FILL], { room: "1_pier" }), hits = 500 - play(s, "endTurn:").run.hp;
    expect(hits).toBeGreaterThan(0);
    const blown = dark("blowout", 9);
    expect(lanternOf(blown.run)).toBeDefined();
    expect([wickOf(page(blown))!.lit, wickOf(page(blown))!.misses]).toEqual([0, 9]);
    const after = play(blown, "endTurn:");
    expect(after.run.hp).toBe(500);
    expect(wickOf(page(after))!.misses).toBeLessThan(9);
  });
  it("runs out", () => {
    const one = dark("blowout", 1), all = dark("blowout", 9);
    expect(play(one, "endTurn:").run.hp).toBeLessThan(play(all, "endTurn:").run.hp);
  });
  it("leaves your Block to the hits that land", () => {
    const s = play(withEnergy(fight(["blowout", ...FILL], { room: "1_pier", lit: 9 }), 3), "play:1", "play:2");
    expect(play(s, "endTurn:").run.hp).toBe(500);
  });
  it("upgraded, gives 3 Flame for each that misses", () => {
    const blown = dark("blowout+", 2), after = play(blown, "endTurn:");
    expect(flame(after) - flame(blown)).toBe(6);
  });
  it("is dark with a dark lantern", () => {
    expect(legal(fight(["blowout", ...FILL]))).not.toContain("play:1");
  });
});

it("a guard takes the first card you aim, so that card can be aimed at nobody else", () => {
  const s = withEnergy(fight(["beam", "beam", ...FILL], { room: "1_dock" }), 3), aims = (of: typeof s, card: number) => legal(of).filter((k) => k.startsWith(`play:${card}:`));
  expect(aims(s, 1)).toHaveLength(1);
  const hit = play(s, aims(s, 1)[0]!);
  expect(lost(hit).filter((n) => n > 0)).toHaveLength(1);
  expect(aims(hit, 2)).toHaveLength(enc(s).enemies.length);
});
