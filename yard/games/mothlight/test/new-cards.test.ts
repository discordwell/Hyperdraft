// The cards that came on 2026-12-24: each does what no card before it did, so each is played here for what it is for.

import { describe, expect, it } from "vitest";
import { cardKey } from "../content/cards.ts";
import { game } from "../content/index.ts";
import { roadOf } from "../mechanics/road.ts";
import { lanternOf, wickOf } from "../mechanics/wick.ts";
import { enc, fight, flame, hand, legal, lost, marks, nums, page, play, quiet, says, withEnergy } from "./table.ts";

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
  /** Wins with this much energy and the cards in the hand: the lantern as it was said before the blow, and as it is then. */
  const won = (energy: number, cards: string[], set: { lit?: number; relics?: string[] } = {}) => {
    const s = withEnergy(fight(["firefly", ...cards, ...FILL], { room: "1_shore", foes: [1], ...set }), energy), { run } = play(s, "play:1:e1");
    return { said: wickOf(page(s))!.won?.lit ?? 0, lit: lanternOf(run).lit, omens: roadOf(run).omens };
  };
  const lit = (n: number) => ({ said: n, lit: n, omens: [] });
  it("lights the lantern on any energy but none, and upgraded on none too, by one light", () => {
    expect([0, 1, 2, 3].map((e) => won(e, ["leftlight"], { lit: 2 }))).toEqual([lit(0), lit(3), lit(3), lit(3)]);
    expect([0, 1, 2, 3].map((e) => won(e, ["leftlight+"], { lit: 2 }))).toEqual([lit(3), lit(3), lit(3), lit(3)]);
    expect(won(3, ["fold"], { lit: 2 })).toEqual(lit(0));
  });
  it("is one card in the hand, however many of it there are", () => {
    expect(won(2, ["leftlight", "leftlight", "leftlight+"])).toEqual(lit(1));
  });
  it("does nothing once it is played, nor for a lantern that is never lit, whose run is not offered it", () => {
    const s = play(withEnergy(fight(["firefly", "leftlight", ...FILL], { room: "1_shore", foes: [1] }), 3), "play:2");
    expect(wickOf(page(s))!.won!.lit).toBe(0);
    expect(won(3, ["leftlight+"], { relics: ["dark"] })).toEqual(lit(0));
    expect((game.content.cards[cardKey("leftlight")] as { mech: Record<string, { light?: true }> }).mech["wick"]!.light).toBe(true);
  });
  // "This leads to optimal play being unfun" (the owner, 2026-12-24, of a rule like it): it gave Flame for each energy saved up.
  it("is worth the same however long you stay and save up", () => {
    expect(won(9, ["leftlight"], { lit: 2 })).toEqual(won(1, ["leftlight"], { lit: 2 }));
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
  const [blow] = nums("bow") as [number];
  const three = (card: string, foes = [5, 90, 90]) => fight([card, ...FILL], { room: "1_nets", foes });
  it("sends what is left over of the blow that felled a foe on to every other, twice of it upgraded", () => {
    expect(lost(play(three("bow"), "play:1:e1"))).toEqual([blow - 5, blow - 5]);
    expect(lost(play(three("bow+"), "play:1:e1"))).toEqual([2 * (blow - 5), 2 * (blow - 5)]);
    expect(lost(play(three("bow", [blow, 90, 90]), "play:1:e1"))).toEqual([0, 0]);
    expect(lost(play(three("bow", [90, 90, 90]), "play:1:e1"))).toEqual([blow, 0, 0]);
  });
  it("counts Flame and Exposed in the blow, and not again as it rolls on; Block stops it", () => {
    const s = three("bow+");
    enc(s).player.statuses.grit = 6;
    enc(s).enemies[0]!.statuses.exposed = 1;
    enc(s).enemies[1]!.statuses.exposed = 1;
    enc(s).enemies[2]!.block = 10;
    const left = 2 * (Math.floor((blow + 6) * 1.5) - 5);
    expect(lost(play(s, "play:1:e1"))).toEqual([left, left - 10]);
  });
  it("hits who comes in as the last of them falls, and where nobody comes the fight is won and nothing of it is kept", () => {
    const room = Object.values(game.content.cases).find((c) => c.act === 2 && c.tier === "normal" && c.enemies.length === 1 && ((c.mech?.["foes"] as { then?: unknown[] } | undefined)?.then ?? []).length > 0)!;
    const after = (card: string) => play(withEnergy(fight([card, ...FILL], { room: room.id.replace("moth_", ""), foes: [1] }), 2), "play:1:e1"), took = (s: ReturnType<typeof fight>) => enc(s).enemies.reduce((n, e) => n + e.maxHp - e.hp - e.block, 0);
    // The Block it comes behind takes part of it.
    expect(took(after("bow")) - took(after("beam"))).toBeGreaterThan(0);
    const won = play(fight(["bow+", ...FILL], { room: "1_shore", foes: [1] }), "play:1:e1");
    expect([won.screen.screen === "encounter", roadOf(won.run).omens]).toEqual([false, []]);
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
  const after = (s: ReturnType<typeof fight>) => [page(s).block, enc(s).enemies.map((e) => e.block), [0, 1].map((i) => marks(s, i)["exposed"] ?? 0)];
  it("takes over all of a foe's Block, and leaves one with none Exposed", () => {
    const s = walls("eaten", 0, 30);
    expect(after(play(s, "play:1:e2"))).toEqual([30, [0, 0], [0, 0]]);
    expect(after(play(s, "play:1:e1"))).toEqual([0, [0, 30], [1, 0]]);
  });
  it("is a card's Block, which Spray hears", () => {
    expect(lost(play(withEnergy(walls("eaten", 30), 3), "play:2", "play:1:e1"))[1]).toBeGreaterThan(0);
  });
  it("upgraded, does to each foe what is true of that foe", () => {
    expect(after(play(walls("eaten+", 12, 30), "play:1"))).toEqual([42, [0, 0], [0, 0]]);
    expect(after(play(walls("eaten+", 0, 30), "play:1"))).toEqual([30, [0, 0], [1, 0]]);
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

// "This leads to optimal play being unfun" (the owner, 2026-12-24): whoever can win does not stay for what the run keeps.
it("heals, pays and keeps nothing for the run in the middle of a fight, but only as it is won", () => {
  const { cards, relics } = game.content;
  const inFight = [
    ...Object.values(cards).map((c) => [c.name, c] as const),
    ...Object.values(relics).map((r) => [r.name, r.passives.triggers.filter((t) => t.on !== "caseClosed")] as const),
  ];
  expect(inFight.filter(([, data]) => /"op":"(heal|reward)"/.test(JSON.stringify(data))).map(([name]) => name)).toEqual([]);
});
