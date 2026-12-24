// The lantern's rules, one by one, as docs/yard/mothlight/cards.md numbers them.

import { describe, expect, it } from "vitest";
import { game } from "../content/index.ts";
import { lanternOf, shortHand, wickOf } from "../mechanics/wick.ts";
import type { ActNo, GameState } from "../../../packages/core/src/index.ts";
import { cardTextAt, endTurnPlan, legalAction, mechOfferCards, offerTier, relicPool, rewardCards, step } from "../../../packages/core/src/index.ts";
import { mechOfferWeight } from "../../../packages/core/src/mechanic.ts";
import { cardKey } from "../content/cards.ts";
import { rest } from "../../../packages/core/src/run/off-duty.ts";
import { createLog } from "../../../packages/core/src/index.ts";
import { AFTER, begin, cocoon, costs, enc, fight, flame, hand, legal, lost, marks, nums, page, play, quiet, says, withEnergy } from "./table.ts";

const FILL = ["fold", "fold", "fold", "fold", "fold"];

describe("1. Lights", () => {
  /** Wins with this much energy left, and says what became of the lights. */
  const won = (energy: number, set: { relics?: string[]; lit?: number; first?: string; gold?: number }) => {
    const s = fight([set.first ?? "dust", "firefly", ...FILL], { relics: set.relics ?? [], lit: set.lit ?? 2, room: "1_shore", foes: [1] });
    if (set.gold !== undefined) s.run.gold = set.gold;
    const played = set.first === undefined ? s : play(s, "play:1");
    enc(played).player.energy = energy;
    const over = play(played, "play:2:e1");
    return { ...lanternOf(over.run), gold: over.run.gold };
  };

  // "A number on the page": three guests of three never felt what the dark gives the foes (2026-12-22).
  it("the dark costs a card of the first hand from Act 2 on, and of no other", () => {
    const hands = (room: string, lit: number) => {
      const s = fight(Array.from({ length: 20 }, () => "fold"), { room, lit });
      return [s, play(s, "endTurn:")].map((x) => page(x).hand.length);
    };
    expect([hands("1_pier", 0), hands("2_pier", 1), hands("2_pier", 0), hands("3_pier", 0)]).toEqual([[5, 5], [5, 5], [4, 5], [4, 5]]);
  });

  // Regression (2026-12-23): with a Heavy Candlestick's lost card a run on 42 health met 5 energy with 3 cards in hand, and was over in that first turn.
  it("takes no card from a hand that is short already, and says between fights what it will take", () => {
    const starts = (relics: string[]) => {
      const s = fight(Array.from({ length: 30 }, () => "fold"), { room: "2_pier", lit: 0, relics });
      expect(page(s).mech, relics.join()).toMatchObject({ wick: { dark: shortHand(game, s.run, []) } });
      return page(s).hand.length;
    };
    expect([[], ["clock"], ["candle"], ["clock", "candle"], ["owl"], ["clock", "owl"], ["chart"], ["plimsoll"]].map(starts)).toEqual([4, 4, 4, 4, 4, 4, 6, 6]);
  });

  it("leans to a card's kind, and not to one the deck has", () => {
    const weigh = mechOfferWeight(game, fight(["shoal", "prism", "red", ...FILL]).run)!, of = (k: string) => weigh(game.content.cards[cardKey(k)]!.id, { place: 0 } as never);
    expect(of("salt")).toBeGreaterThan(1);
    expect(of("shoal")).toBe(1);
  });

  // Regression (2026-12-23): its fights began with a card fewer and against stronger foes, for a dark its holder cannot leave.
  it("costs nothing to whoever holds the Dark Lantern, which can be nothing else", () => {
    const starts = (relics: string[]) => {
      const s = fight(Array.from({ length: 20 }, () => "fold"), { room: "3_pier", lit: 0, relics });
      return [page(s).hand.length, Math.max(...page(s).enemies.map((e) => e.statuses["grit"] ?? 0)) > 0];
    };
    expect([starts([]), starts(["dark"])]).toEqual([[4, true], [6, false]]);
  });

  it("sets the next fight's lights by the first row that applies", () => {
    expect(won(1, {})).toMatchObject({ lit: 3, last: "lit" });
    expect(won(2, {})).toMatchObject({ lit: 0, last: "out" });
    expect(won(2, { lit: 0 })).toMatchObject({ lit: 0, last: "dark" });
    expect(won(2, { first: "cover" })).toMatchObject({ lit: 2, last: "kept" });
    expect(won(2, { first: "cover+" })).toMatchObject({ lit: 3, last: "lit" });
    expect(won(1, { relics: ["dark"] })).toMatchObject({ lit: 0 });
    // Regression (a test player, 2026-12-22): with these two held, 37 fights of 38 were won lit and none asked for a thought.
    expect(won(2, { relics: ["doublewick"] })).toMatchObject({ lit: 0, last: "out" });
    expect(won(0, { first: "smoulder" })).toMatchObject({ lit: 0, last: "out" });
    expect(won(1, { relics: ["doublewick"], first: "smoulder" })).toMatchObject({ lit: 3, last: "lit" });
    expect(won(1, { relics: ["star"], lit: 1 })).toMatchObject({ lit: 1, last: "lit" });
  });

  it("heals 3 for each light a win puts out, up to most health, and says so before the blow", () => {
    const after = (energy: number, hp: number, set: { relics?: string[]; lit?: number; first?: string } = {}) => {
      const s = fight([set.first ?? "dust", "firefly", ...FILL], { relics: set.relics ?? [], lit: set.lit ?? 4, room: "1_shore", foes: [1] });
      s.run.hp = hp;
      const played = set.first === undefined ? s : play(s, "play:1");
      enc(played).player.energy = energy;
      const said = wickOf(page(played))!, over = play(played, "play:2:e1"), back = over.run.hp - played.run.hp, healed = said.won?.heals ?? 0;
      expect(back).toBe(Math.min(healed + AFTER, over.run.maxHp - played.run.hp));
      return healed;
    };
    expect(after(2, 30)).toBe(12);
    expect(after(1, 30)).toBe(0);
    expect(after(2, 30, { lit: 0 })).toBe(0);
    // A lantern that stays lit has no light to give.
    expect(after(2, 30, { first: "cover" })).toBe(0);
    const most = fight(FILL).run.maxHp;
    expect(after(2, most - 5)).toBe(5);
  });

  it("pays the Lamplighter a button only when the light would go out and the button is there", () => {
    const paid = won(2, { relics: ["fee"], gold: 100 });
    const kept = won(1, { relics: ["fee"], gold: 100 });
    expect(paid).toMatchObject({ lit: 2, last: "kept" });
    expect(kept.gold - paid.gold).toBe(1);
    expect(won(2, { relics: ["fee"], gold: 0 }).lit).toBe(0);
    expect(won(2, { relics: ["fee"], gold: 100, lit: 0 }).gold).toBe(kept.gold);
  });

  it("puts lights out at once, and what is out stays out", () => {
    const s = fight(["ends", "furnace+", "match", "cover", "keeper", ...FILL], { lit: 2 });
    const [low, high] = nums("match") as [number, number];
    const white = 3 + nums("furnace+")[0]! + nums("furnace+")[1]!;
    expect(flame(s)).toBe(3);
    expect(says(s, "Strike a Match")).toBe(`Gain ${low} Flame, or ${high} while your lantern is dark. Burns.`);
    expect(says(s, "Lightkeeper")).toBe(`Gain ${nums("keeper")[0]! + 2 * nums("keeper")[1]!} Block: ${nums("keeper")[0]}, ${nums("keeper")[1]} more for each light in your lantern.`);
    const one = play(s, "play:1");
    expect(page(one)).toMatchObject({ energy: 4, mech: { wick: { lit: 1 } } });
    const dark = play(one, "play:2");
    expect(flame(dark)).toBe(white);
    expect(page(dark).mech).toMatchObject({ wick: { lit: 0 } });
    expect(page(dark).hand.length).toBe(page(one).hand.length - 1);
    // In the dark it only draws.
    const out = play(s, "play:2");
    const drew = page(play(out, "play:1"));
    expect([drew.energy, drew.hand.length]).toEqual([2, page(out).hand.length + 1]);
    expect(flame(play(dark, "play:3"))).toBe(white + high);
    expect(flame(play(s, "play:3"))).toBe(3 + low);
  });

  it("draws a card more with the Owl Feather after a turn that ended on no energy, lit or dark", () => {
    for (const lit of [0, 1]) {
      const s = fight([...FILL, ...FILL, ...FILL], { relics: ["owl"], lit, hp: 200 }), spent = play(s, "play:1", "play:2", "play:3", "endTurn:");
      expect([hand(s), hand(spent), hand(play(spent, "endTurn:"))].map((h) => h.length)).toEqual([5, 6, 5]);
    }
  });

  it("reads the lights as a turn starts, for the Porch Lamp's first card", () => {
    const lit = fight([...FILL], { relics: ["porch"], lit: 1 });
    expect(costs(lit, "Cocoon")).toBe(0);
    expect(costs(play(lit, "play:1"), "Cocoon")).toBe(1);
    expect(costs(fight([...FILL], { relics: ["porch"] }), "Cocoon")).toBe(1);
  });

  it("lights three by resting on a Warm Stone, and upgrades what joins a lit deck with the Reading Lamp", () => {
    const s = play(fight(["firefly"], { relics: ["stone", "reading"], room: "1_shore", foes: [1] }), "play:1:e1");
    expect(lanternOf(s.run).lit).toBe(0);
    const tier = () => offerTier(game, s.run, "rare", () => 9999);
    expect(tier()).toBe(0);
    s.screen = { screen: "board" };
    rest({ game, state: s, log: createLog(false) });
    expect(lanternOf(s.run).lit).toBe(3);
    expect(tier()).toBe(1);
  });

  it("gives one rare card or relic in the first act, and any number after it", () => {
    const all = rewardCards(game);
    const rares = (deck: string[], relics: string[], act: ActNo) => {
      const run = { ...fight([...deck, ...FILL], { relics }).run, act };
      return [mechOfferCards(game, run, all).filter((c) => c.rarity === "rare").length > 0, relicPool(game, run, ["rare"]).length > 0];
    };
    expect(rares([], ["jar", "vane"], 1)).toEqual([true, true]);
    expect(rares(["sunrise"], ["jar"], 1)).toEqual([false, false]);
    expect(rares([], ["fireflyjar"], 1)).toEqual([false, false]);
    expect(rares(["sunrise"], ["fireflyjar"], 2)).toEqual([true, true]);
  });

  it("offers no second half of a pair that breaks the game in the first act, and every one after it", () => {
    const all = rewardCards(game), bare = (act: ActNo, ...deck: string[]) => {
      const names = mechOfferCards(game, { ...fight([...deck, ...FILL]).run, act }, all).map((c) => c.name);
      return (...cards: string[]) => cards.filter((c) => names.includes(c));
    };
    const pair = ["Moth Dance", "Daybreak", "Flying Cinders", "Tinderbox"];
    expect(bare(1)(...pair, "From the Ashes")).toEqual([...pair, "From the Ashes"]);
    expect(bare(1, "ashmoths+")(...pair, "From the Ashes", "Open the Jar")).toEqual(["From the Ashes", "Open the Jar"]);
    expect(bare(1, "dance")("From the Ashes", "Open the Jar", "Firefly Swarm", "Tinderbox")).toEqual(["Tinderbox"]);
    expect(bare(2, "ashmoths")(...pair)).toEqual(pair);
  });

  // A relic that was only half of a pair did nothing in most decks (2026-12-23).
  it("gives each relic that waits for a kind of card something in every deck", () => {
    const with_ = (relic: string, ...keys: string[]) => play(fight([...FILL, ...FILL], { room: "1_pier", relics: [relic] }), ...keys);
    expect([marks(with_("gaff"), 0), marks(with_("gaff"), 1)]).toEqual([{ bleeding: 2 }, { bleeding: 2 }]);
    expect(marks(with_("line"))).toEqual({ shaken: 1 });
    expect([page(with_("dial")).energy, page(play(quiet(with_("dial")), "endTurn:")).energy]).toEqual([4, 4]);
    expect(with_("table", "endTurn:").run.hp).toBe(with_("hook", "endTurn:").run.hp + 4);
    expect(page(with_("doublewick", "play:1")).block).toBe(cocoon() + 3);
  });

  it("offers a Dark Lantern run nothing that needs a light", () => {
    const { run } = fight(FILL, { relics: ["dark"] });
    const all = rewardCards(game);
    const offered = mechOfferCards(game, run, all);
    const cards = all.filter((c) => !offered.includes(c)).map((c) => c.name);
    expect(cards.sort()).toEqual(["Keep It Lit", "Lightkeeper"]);
    const pool = (relics: string[]) => relicPool(game, fight(FILL, { relics }).run, ["common", "uncommon", "rare", "boss"]);
    expect(pool(["jar"]).filter((r) => !pool(["dark"]).includes(r)).map((r) => game.content.relics[r]!.name).sort())
      .toEqual(["Dark Lantern", "Lamplighter's Fee", "North Star", "Porch Lamp", "Reading Lamp", "Warm Stone"]);
  });
});

describe("2. Coming to 1 energy", () => {
  it("when paying, gaining or spending brings the energy to 1, and not as a turn starts", () => {
    const s = fight(["pilotlight", "fold", "pilot+", "wisp", "cupped", ...FILL]);
    const each = nums("pilotlight")[2]!;
    const lamp = play(s, "play:1");
    expect(lost(lamp)).toEqual([0]);
    const one = play(lamp, "play:2");
    expect(lost(one)).toEqual([each]);
    expect(lost(play(one, "play:4"))).toEqual([each]);
    // Down to 1 again by spending.
    expect(lost(play(one, "play:4", "play:5"))).toEqual([2 * each]);
    expect(lost(play(play(s, "play:1"), "endTurn:"))).toEqual([0]);
  });

  it("counts at once, so a card counts what its own cost made", () => {
    const s = play(fight(["fold", "pilot+", ...FILL]), "play:1", "play:2:e1");
    expect(flame(s)).toBe(nums("pilot+")[1]);
    const [each] = nums("spark") as [number];
    expect(says(fight(["fold", "spark", ...FILL]), "Spark Shower")).toBe(`Deal ${each} damage, and again for each time you came to 1 energy this turn.`);
    expect(lost(play(fight(["fold", "spark", ...FILL]), "play:1", "play:2:e1"))).toEqual([2 * each]);
  });

  it("answers after the card's words, and not at all once the fight is won", () => {
    const s = fight(["pilotlight", "fold", "trim", ...FILL], { relics: ["trimmer"] });
    // The Trimmer draws after Trim's own two.
    const after = play(s, "play:1", "play:3");
    expect(page(after)).toMatchObject({ energy: 1, block: nums("pilotlight")[0]! + nums("trim")[0]! });
    expect(lost(after)).toEqual([nums("pilotlight")[2]]);
    const last = fight(["pilotlight", "beam"], { room: "1_shore", foes: [9] });
    expect(lanternOf(play(last, "play:1", "play:2:e1").run)).toMatchObject({ lit: 1 });
  });

  it("counts without a change of energy, from Candle Stub", () => {
    const s = fight(["pilotlight", "fold", "fold", "stump", "stump+", ...FILL]);
    const each = nums("pilotlight")[2]!;
    // At 0, the Stub gives one back and catches twice more.
    const lit = play(s, "play:1", "play:2", "play:3", "play:4");
    expect([lost(lit), page(lit).energy]).toEqual([[each * 4], 1]);
    expect(lost(play(s, "play:1", "play:2", "play:4"))).toEqual([each * 3]);
  });

  it("asks one question everywhere: Smoulder makes 0 count as 1, the Double Wick makes 2", () => {
    const s = play(fight(["smoulder", "fold", "fold", "pilot", ...FILL], { relics: ["storm"] }), "play:1", "play:2", "play:3", "play:4:e1");
    const glow = nums("pilot")[2]!;
    expect(page(s).energy).toBe(0);
    expect(flame(s)).toBe(glow);
    const enemies = page(s).enemies.length;
    expect(enemies).toBe(1);
    const next = play(s, "endTurn:");
    expect(flame(next)).toBe(glow + 2);
    const two = play(fight(["pilot", ...FILL], { relics: ["doublewick"] }), "play:1:e1");
    expect([page(two).energy, flame(two)]).toEqual([2, glow]);
    // The number itself does not change: a card that asks for 0 still finds 0.
    expect(page(play(fight(["smoulder", "fold", "stump", ...FILL]), "play:1", "play:2", "play:4", "play:5", "play:3")).energy).toBe(1);
  });

  it("puts a Shadow on the draw pile each time energy comes to 0 with Smoulder, and lets the turn end on 0 all the same", () => {
    const s = play(fight(["smoulder", "fold", "fold", "fold", "stump", ...FILL]), "play:1", "play:2", "play:3", "play:4");
    expect(page(s).window.map((c) => c.name)).toEqual(["Shadow"]);
    // The Stub gives 1 back, so the next Cocoon comes to 0 once more.
    enc(s).piles.hand.push({ uid: enc(s).piles.discard.pop()!, paired: false });
    const again = play(s, "play:5", "play:4");
    expect(page(again).window.map((c) => c.name)).toEqual(["Shadow", "Shadow"]);
    const next = play(quiet(again), "endTurn:");
    expect(flame(next)).toBe(2);
    expect(hand(next).filter((n) => n === "Shadow")).toHaveLength(2);
    // It starts a turn with energy, and has not come to 0.
    expect(page(next).window.map((c) => c.name)).not.toContain("Shadow");
  });

  it("lets what it sets off bring it about again, in order, till the draw pile ends", () => {
    const s = fight(["everlamp+", "wisp", "fold", "fold", "fold", "beam", "wake", "dust"], { relics: ["doublewick"] });
    enc(s).player.energy = 2 + costs(s, "Everburning Lamp")!;
    // Paying for the lamp landed on 2, before it stood. The next card lands on 1: a card burns for 1 energy, which lands on 2.
    const lit = play(s, "play:1", "play:3");
    expect(page(lit).exhausted.map((c) => c.name)).toEqual(["First Light", "Afterglow"]);
    expect(page(lit).energy).toBe(3);
  });

  it("burns one card a turn for the Everburning Lamp, however often you come to it", () => {
    const s = fight(["everlamp", "fold", "fold", "fold", "fold", "beam", "wake", "dust"]);
    enc(s).player.energy = 2 + costs(s, "Everburning Lamp")!;
    const lit = play(s, "play:1", "play:2");
    expect([page(lit).exhausted.length, page(lit).energy]).toEqual([1, 2]);
    const again = play(lit, "play:3");
    expect([page(again).exhausted.length, page(again).energy]).toEqual([1, 1]);
  });
});

describe("3. Spend all but 1", () => {
  it("leaves 1, counts what went, comes to 1 once and cannot be played with 1 or less", () => {
    const s = fight(["cupped", "pour", "ripples", "pilotlight", "fold", ...FILL]);
    expect(page(play(s, "play:1"))).toMatchObject({ energy: 1, block: 2 * nums("cupped")[1]! });
    expect(flame(play(s, "play:2"))).toBe(2 * nums("pour")[1]!);
    expect(lost(play(s, "play:4", "play:1"))).toEqual([nums("pilotlight")[2]]);
    const one = play(s, "play:4", "play:5");
    expect(legal(one)).not.toContain("play:1");
  });

  it("Floodgates takes the last energy too, for one blow, so Flame counts once and the wick stays dark", () => {
    const s = play(fight(["sluice+", "sluice+", "match", "fold", "fold", ...FILL]), "play:3");
    const n = nums("sluice+")[0]!, had = page(s).energy, more = flame(s), out = play(s, "play:1");
    expect(page(out).energy).toBe(0);
    expect(lost(out)).toEqual([n * had + more]);
    expect(page(out).nextTurn).toEqual([`Next turn, deal ${n * had + more} damage to every foe.`]);
    expect(legal(out)).not.toContain("play:2");
    expect(flame(play(quiet(out), "endTurn:"))).toBe(more);
  });

  it("has nothing left to spend the second time when it happens twice", () => {
    const s = fight(["twins", "cupped", ...FILL]);
    expect(page(play(s, "play:1", "play:2"))).toMatchObject({ energy: 1, block: 2 * nums("cupped")[1]! });
  });
});

describe("4. Cards made in a fight", () => {
  it("makes no Firefly for a full hand, and one played burns", () => {
    const s = fight(["swarm+", "openjar", "fold", "fold", "fold", ...FILL]);
    const [, made] = nums("openjar") as [number, number];
    const jar = play(s, "play:2");
    expect(hand(jar).filter((n) => n === "Firefly")).toHaveLength(made);
    const uid = page(jar).hand.find((c) => c.name === "Firefly")!.uid;
    const flew = play(jar, `play:${uid}:e1`);
    expect(lost(flew)).toEqual([nums("firefly")[0]]);
    expect(page(flew).exhausted.map((c) => c.name)).toEqual(["Firefly"]);
    const swarm = play(flew, "play:1");
    expect(hand(swarm).filter((n) => n === "Firefly")).toHaveLength(made - 1 + 3);
    expect(says(swarm, "Firefly")).toBe(`Deal ${nums("firefly")[0]! + nums("swarm+")[0]!} damage. Burns. Gone when your turn ends.`);
    const full = fight(["draw", ...FILL].slice(1));
    for (let k = 0; k < 4; k++) enc(full).piles.hand.push({ ...enc(full).piles.hand[0]! });
    expect(hand(full)).toHaveLength(9);
  });

  it("lets a Firefly live only in the hand: gone at the turn's end, whatever keeps the hand, and gone from the top of the pile", () => {
    for (const relics of [[], ["coat"]]) {
      const s = play(fight(["openjar", ...FILL], { relics }), "play:1");
      const deck = Object.keys(s.run.deck).length;
      const next = play(s, "endTurn:");
      expect(hand(next)).not.toContain("Firefly");
      expect(page(next).exhausted).toEqual([]);
      expect(page(next).discard.map((c) => c.name)).not.toContain("Firefly");
      expect(Object.keys(next.run.deck)).toHaveLength(deck - nums("openjar")[1]!);
    }
    const top = play(fight(["openjar", "soundings", ...FILL, ...FILL]), "play:1", "play:2");
    const uid = page(top).hand.find((c) => c.name === "Firefly")!.uid;
    const put = play(top, `chooseCard:${uid}`);
    expect(page(put).window.map((c) => c.name)).not.toContain("Firefly");
  });

  it("puts the wisp's Shadow on the draw pile, and takes it out when the fight is won", () => {
    const s = play(fight(["wisp", "beam", "fold", "fold", "fold", "wake"], { room: "1_shore", foes: [10] }), "play:1");
    expect(page(s).window.map((c) => c.name)).toEqual(["Shadow"]);
    const won = play(s, "play:2:e1");
    expect(Object.values(won.run.deck).map((c) => c.card)).not.toContain("moth_shadow");
  });
});

describe("5. Burning", () => {
  it("makes you choose one, lets you stop at none where it says up to, and goes on with an empty hand", () => {
    const must = play(fight(["moult", "soot", "fold"]), "play:1");
    expect(legal(must)).toEqual(["chooseCard:2", "chooseCard:3"]);
    const [bare, each] = nums("moult") as [number, number];
    expect(page(play(must, "chooseCard:2")).block).toBe(bare + each);
    const may = play(fight(["moult+", "soot", "fold"]), "play:1");
    expect(legal(may)).toContain("doneChoosing");
    expect(page(play(may, "chooseCard:2", "chooseCard:3")).block).toBe(bare + 2 * each);
    expect(legal(play(may, "doneChoosing"))).toContain("endTurn:");
  });

  // A run whose deck had burned down to one Shed Skin blocked every blow with it and could be neither won nor lost (2026-12-22).
  it("gives Shed Skin's Block for a card burned now, and none for burning nothing", () => {
    expect(page(play(fight(["moult+", "soot", "fold"]), "play:1", "doneChoosing")).block).toBe(0);
    expect(page(play(fight(["moult"]), "play:1")).block).toBe(0);
  });

  it("does a burned card's own words however it burns, the count first, then relics, then Powers", () => {
    const words = ["boat", "driftwood+", "letters+", "fold", "fold"];
    const chosen = play(fight(["moult", ...words, ...FILL]), "play:1", "chooseCard:3");
    expect(page(chosen)).toMatchObject({ energy: 2 + nums("driftwood+")[1]!, block: nums("moult")[0]! + nums("moult")[1]! });
    expect(lost(chosen)).toEqual([nums("driftwood+")[2]]);
    const unseen = play(fight(["sootfall", ...FILL.slice(1), "boat", "letters+", ...FILL]), "play:1");
    expect(page(unseen).exhausted.map((c) => c.name)).toEqual(["Paper Boat", "Letters Home"]);
    expect(page(unseen).energy).toBe(2 + nums("letters+")[1]!);
    expect(flame(unseen)).toBe(nums("letters+")[0]);
    // Boat 2, Letters 1, from a hand of four.
    expect(page(unseen).hand).toHaveLength(7);
    const played = play(fight(["boats", "driftwood", ...FILL], { relics: ["rope"] }), "play:1", "play:2:e1");
    expect(page(played)).toMatchObject({ energy: nums("driftwood")[1]!, block: 2 });
  });

  // A guest played Letters Home as the card that happens twice, was told that it did, and got it once (2026-12-22).
  it("does what a card says as it burns twice, where the card happens twice", () => {
    const s = fight(["twins", "letters", ...FILL, ...FILL]);
    const once = play(s, "play:2"), twice = play(s, "play:1", "play:2");
    expect([flame(once), flame(twice)]).toEqual([nums("letters")[0], 2 * nums("letters")[0]!]);
    expect(page(twice).exhausted.map((c) => c.name)).toEqual(["Twin Stars", "Letters Home"]);
  });

  it("offers no second copy of a Power that does nothing twice", () => {
    const all = rewardCards(game), run = (deck: string[]) => ({ ...fight([...deck, ...FILL]).run, act: 2 as const });
    const gone = (deck: string[]) => { const offered = mechOfferCards(game, run(deck), all); return all.filter((c) => !offered.includes(c)).map((c) => c.name).sort(); };
    expect(gone([])).toEqual([]);
    expect(gone(["third", "smoulder+", "pilotlight", "boats"])).toEqual(["Every Third Wave", "Smoulder"]);
  });

  it("fixes the cards first when several burn, and counts them for \"as many\"", () => {
    const s = play(fight(["bonfire+", "boat", "fold", "fold", "fold", ...FILL, ...FILL]), "play:1");
    expect(page(s).exhausted.map((c) => c.name)).toEqual(["Paper Boat", "Cocoon", "Cocoon", "Cocoon", "Beach Fire"]);
    expect(page(s).hand).toHaveLength(7);
    expect(page(s).energy).toBe(4);
  });

  it("draws back each burn with Tinderbox, its own included", () => {
    const s = play(fight(["tinder", "kindling", "fold", "fold", "fold", ...FILL, ...FILL]), "play:1", "chooseCard:3");
    expect(page(s).hand).toHaveLength(4);
    // Kindling burns one and itself: its own draws, and two more.
    expect(page(play(s, "play:2", "chooseCard:4")).hand).toHaveLength(2 + nums("kindling")[0]! + 2);
  });

  // Regression (a test player, 2026-12-22): each Firefly drew a card as it burned, and with From the Ashes the turn never ended.
  it("draws nothing for a Firefly, with Tinderbox", () => {
    const s = play(fight(["tinder", "ashmoths", "fold", "fold", "fold", ...FILL, ...FILL]), "play:1", "chooseCard:3", "play:2", "chooseCard:4", "chooseCard:5");
    const flies = page(s).hand.filter((c) => c.name === "Firefly");
    expect(flies.length).toBeGreaterThan(1);
    expect(page(play(s, `play:${flies[0]!.uid}:e1`)).hand).toHaveLength(page(s).hand.length - 1);
  });

  it("leaves a Power in play with Burn the Boats, and burns Soot as the Ash Pan draws it", () => {
    const s = play(fight(["boats", "smoulder", "fold", "fold", "fold"]), "play:1", "play:2");
    expect(page(s).habits.map((c) => c.name)).toEqual(["Burn the Boats", "Smoulder"]);
    const pan = fight(["soot", "fold", "fold", "soot", "fold", "beam", "wake", "dust"], { relics: ["ashpan"] });
    expect(hand(pan)).toEqual(["Cocoon", "Cocoon", "Cocoon", "First Light", "Afterglow"]);
    expect(page(pan).exhausted.map((c) => c.name)).toEqual(["Soot", "Soot"]);
  });

  it("takes the energy of each turn with Burn the Boats, so that only what gives energy lights the wick", () => {
    const s = play(fight(["boats", "fold", "fold", "fold", "fold", "driftwood", ...FILL]), "play:1");
    expect([page(s).energy, costs(s, "Cocoon")]).toEqual([0, 0]);
    const next = play(quiet(s), "endTurn:");
    expect([page(next).energy, page(next).mech]).toMatchObject([0, { wick: { caught: 0 } }]);
    const wood = play(next, `play:${page(next).hand.find((c) => c.name === "Driftwood")!.uid}:e1`);
    expect([page(wood).energy, page(wood).mech]).toMatchObject([1, { wick: { caught: 1 } }]);
    expect(flame(play(quiet(wood), "endTurn:"))).toBe(2);
    expect(page(play(quiet(wood), "endTurn:")).energy).toBe(0);
    // Under Smoulder the 0 each turn comes to is a catch.
    const coal = play(quiet(play(fight(["boats", "smoulder", ...FILL, ...FILL]), "play:2", "play:1")), "endTurn:");
    expect(page(coal).mech).toMatchObject({ wick: { caught: 1 } });
  });

  it("gives the Everburning Lamp nothing from an empty draw pile", () => {
    const s = fight(["everlamp", "fold", "fold"]);
    enc(s).player.energy = 2 + costs(s, "Everburning Lamp")!;
    expect(page(play(s, "play:1", "play:2")).energy).toBe(1);
  });
});

describe("6. Costs that change", () => {
  it("shows what a card costs now, never under 0", () => {
    const s = fight(["shellback+", "stream", "hush", "ripples", "fold", ...FILL]);
    expect([costs(s, "Shell Bash"), costs(s, "Slipstream"), costs(s, "Hush")]).toEqual([1, 4, 2]);
    const set = play(s, "play:4", "play:5");
    expect([costs(set, "Shell Bash"), costs(set, "Slipstream"), costs(set, "Hush")]).toEqual([1, 2, 1]);
    enc(set).player.block = 15;
    expect(costs(set, "Shell Bash")).toBe(0);
    const low = fight(["low", "sunrise+", "foam+", "fold", "fold"]);
    expect(costs(low, "Deep Water")).toBe(0);
    enc(low).piles.exhausted.push(...enc(low).piles.hand.splice(3).map((h) => h.uid));
    expect(costs(low, "Daybreak")).toBe(2);
    expect(costs(fight(["low", ...FILL]), "Deep Water")).toBe(1);
  });

  it("makes everything free with Burn the Boats, and a free card is one for which 0 was paid", () => {
    const s = play(fight(["boats", "dance", "still", "fold", "fold", ...FILL], { relics: ["vane"] }), "play:1");
    expect(costs(s, "Dead Calm")).toBe(0);
    // Moth Dance does not answer its own play; the Firefly Whistle does.
    const dance = play(s, "play:2");
    expect(lost(dance)).toEqual([0]);
    expect(page(dance).hand).toHaveLength(7);
    expect(lost(play(dance, "play:4"))).toEqual([nums("dance")[1]! + nums("boats")[0]!]);
  });
});

describe("7. Turns a card stayed", () => {
  it("counts the turn ends it was in the hand for, whatever kept it, and starts again when it leaves", () => {
    const s = fight(["swell", "groundswell", "mirror+", "swell+", "fold", ...FILL, ...FILL]);
    const [first, more] = nums("swell") as [number, number];
    expect(says(s, "Growing Wave")).toContain(`Deal ${first} damage`);
    const later = play(s, "endTurn:", "endTurn:");
    expect(says(later, "Growing Wave")).toBe(`Stays. Deal ${first + 2 * more} damage: ${first}, ${more} more for each turn it stayed.`);
    expect([costs(later, "Groundswell"), costs(later, "Mirror Bay")]).toEqual([1, 0]);
    expect(lost(play(later, "play:4:e1"))).toEqual([4 * nums("swell+")[0]!]);
    const again = play(later, "play:1:e1");
    enc(again).piles.discard = enc(again).piles.discard.filter((u) => u !== 1);
    enc(again).piles.hand.unshift({ uid: 1 as never, paired: false });
    expect(says(again, "Growing Wave")).toBe(`Stays. Deal ${first} damage, ${more} more for each turn it stayed.`);
  });
});

describe("8. What is set for next turn", () => {
  it("is one line a card, its numbers fixed as it is set, Flame read as it lands", () => {
    const s = fight(["flare+", "under+", "tonight", "fold", "fold", ...FILL, ...FILL]);
    const set = play(s, "play:1:e1", "play:2:e1");
    const [flare, under] = [nums("flare+")[0]!, nums("under+")[0]! + nums("under+")[1]!];
    expect(page(set).nextTurn).toEqual(["Next turn, draw 2 cards and gain 1 energy.", `Next turn, deal ${under} damage.`]);
    expect(lost(set)).toEqual([flare + under]);
    const next = play(quiet(play(set, "play:3")), "endTurn:");
    expect(page(next)).toMatchObject({ energy: 4, nextTurn: [] });
    expect(page(next).hand).toHaveLength(7);
    expect(flame(next)).toBe(nums("tonight")[1]);
    expect(lost(next)).toEqual([flare + 2 * under]);
  });

  // "Each of your next 2 turns, deal 0 damage to every foe": the foe on the board had just come (a guest, 2026-12-22).
  it("says what a later blow will do to a foe that nothing hurts this turn", () => {
    const s = fight(["beam", "ripples", "ripples+", ...FILL], { room: "2_deep", foes: [1], lit: 1 });
    const after = play(s, "play:1:e1");
    expect(says(after, "Ripples")).toMatch(/^Deal 0 damage to every foe\. Next turn, deal [1-9]\d* damage again\.$/);
    expect(page(play(after, "play:2")).nextTurn[0]).toMatch(/^Next turn, deal [1-9]/);
  });

  it("puts \"each of your next 2 turns\" back once", () => {
    const s = play(fight(["ripples+", "mooring+", ...FILL, ...FILL]), "play:1", "play:2");
    expect(page(s).nextTurn).toEqual([`Each of your next 2 turns, deal ${nums("ripples")[0]} damage to every foe.`, `Each of your next 2 turns, gain ${nums("mooring")[1]} Block.`]);
    const one = play(s, "endTurn:");
    expect(page(one)).toMatchObject({ block: nums("mooring")[1] });
    expect(page(one).nextTurn).toHaveLength(2);
    const two = play(one, "endTurn:");
    expect(page(two).nextTurn).toEqual([]);
    expect(lost(two)[0]! - lost(one)[0]!).toBeGreaterThanOrEqual(nums("ripples")[0]!);
  });

  it("fixes Comet Tail as the turn ends, itself counted", () => {
    const s = play(fight(["comet", "fold", ...FILL, ...FILL], { relics: ["star"] }), "play:1", "play:2", "play:3");
    expect(lost(s)).toEqual([0]);
    expect(lost(play(quiet(s), "endTurn:"))).toEqual([3 * nums("comet")[1]! + 2]);
  });

  it("does every line now with Now and Later and leaves the list, or only draws", () => {
    const s = fight(["ripples", "spring", "mooring", ...FILL, ...FILL]);
    expect(page(play(s, "play:2")).hand).toHaveLength(6);
    const now = play(s, "play:1", "play:3", "play:2");
    const [wave] = nums("ripples") as [number];
    expect(lost(now)).toEqual([2 * wave]);
    expect(page(now)).toMatchObject({ block: nums("mooring")[0]! + nums("mooring")[1]! });
    expect(page(now).nextTurn).toHaveLength(2);
    expect(lost(play(quiet(now), "endTurn:"))).toEqual([3 * wave + 2]);
  });

  it("happens twice under Twice Tomorrow and is still one line; the Fast Clock does the first of each turn now as well", () => {
    const open = fight(["highwater", "ripples", "low", ...FILL, ...FILL], { relics: ["table"] });
    enc(open).player.energy = 2;
    const s = play(open, "play:1", "play:2");
    expect(page(s).nextTurn).toHaveLength(2);
    const next = play(quiet(s), "endTurn:");
    const [wave] = nums("ripples") as [number];
    // The first came as it was set for the turn after, with nothing left to light the wick.
    expect(lost(next)).toEqual([3 * wave]);
    expect(page(next).hand).toHaveLength(7);
    const dial = play(fight(["ripples", "ripples", "fold", ...FILL, ...FILL], { relics: ["dial"] }), "play:1", "play:2", "play:3");
    expect([lost(dial), page(dial).nextTurn.length]).toEqual([[3 * wave], 2]);
    enc(dial).player.energy = 0;
    const next2 = play(quiet(dial), "endTurn:");
    expect(lost(next2)).toEqual([5 * wave]);
  });

  it("counts Night Watch's line for the To-Do List as the turn ends", () => {
    const s = play(fight(["vigil+", "fold", "fold", ...FILL, ...FILL], { relics: ["table", "wave"].slice(0, 1) }), "play:1", "play:2");
    enc(s).enemies[0]!.intent = null;
    const next = play(s, "endTurn:");
    expect(page(next)).toMatchObject({ energy: 5 });
    expect(page(next).hand).toHaveLength(7);
    enc(next).player.energy = 1;
    const paid = page(play(next, "endTurn:"));
    expect([paid.energy, paid.hand.length]).toEqual([5, 7]);
  });
});

describe("9. Block that stays, and what Block stops", () => {
  it("keeps all Block for a turn, or two, and two Rafts do not add up", () => {
    const s = fight(["raft", "raft", "raft+", ...FILL, ...FILL], { room: "1_beacon" });
    const one = play(quiet(play(s, "play:1", "play:2")), "endTurn:");
    const [each] = nums("raft") as [number];
    expect(page(one).block).toBe(2 * each);
    expect(page(play(quiet(one), "endTurn:")).block).toBe(0);
    const two = play(quiet(play(s, "play:3")), "endTurn:");
    expect([page(two).block, page(play(quiet(two), "endTurn:")).block]).toEqual([each, each]);
  });

  it("keeps hand and Block through Dead Calm, in which no foe moves", () => {
    const s = play(withEnergy(fight(["still", "fold", "beam", "wake", "dust", ...FILL, ...FILL]), 4), "play:1", "play:2", "endTurn:");
    expect(s.run.hp).toBe(500);
    expect(page(s).block).toBe(nums("still")[0]! + cocoon());
    // What is held back comes harder.
    expect(page(s).enemies.map((e) => e.statuses["grit"])).toEqual(page(s).enemies.map(() => 3));
    expect(hand(s).slice(0, 3)).toEqual(["First Light", "Afterglow", "Wing Dust"]);
  });

  it("turns back what Block stops, and the Little Anvil pays for a whole attack stopped", () => {
    const s = fight(["wave", "wave+", "fold", "fold", "fold", ...FILL], { relics: ["whale"] });
    const hit = page(s).enemies[0]!.intent!.parts.reduce((n, p) => n + (p.part === "hit" ? p.perHit * p.hits : 0), 0);
    enc(s).player.block = 100;
    const back = play(s, "play:1", "play:2", "endTurn:");
    expect(lost(back)).toEqual([hit * 3]);
    // One Flame's worth from ending on 1 energy, one from the bone.
    expect(flame(back)).toBe(4);
    const hurt = fight(["wave", ...FILL], { relics: ["whale"] });
    expect(flame(play(hurt, "play:1", "endTurn:"))).toBe(hit <= 5 ? 2 : 0);
  });
});

describe("10. Happens twice", () => {
  it("does the words twice for one play and one cost, and reads \"with 1 energy left\" again", () => {
    const s = play(fight(["twins", "pilot", "wake", ...FILL]), "play:4", "play:1", "play:2:e1");
    expect(page(s)).toMatchObject({ energy: 1, mech: { wick: { played: 3 } } });
    const [blow, , glow] = nums("pilot") as [number, number, number];
    // The Flame of the first time is in the second blow.
    expect(lost(s)).toEqual([2 * blow + glow]);
    expect(flame(s)).toBe(2 * glow);
  });

  // A player who set Twin Stars before the third card of Every Third Wave got one doubling for both (2026-12-22).
  it("keeps Twin Stars for the next card where a card happens twice without it", () => {
    const third = play(fight(["third", "twins", "fold", "fold", "fold", ...FILL], { relics: ["star"] }), "play:1", "play:2", "play:3");
    expect([page(third).block, page(third).mech]).toMatchObject([2 * cocoon(), { wick: { twice: 1 } }]);
    expect(page(play(third, "play:4")).block).toBe(4 * cocoon());
    const candle = play(fight(["twins", "fold", "fold", "fold", ...FILL], { relics: ["candle"] }), "play:2", "play:1", "play:3");
    expect([page(candle).block, page(candle).mech]).toMatchObject([3 * cocoon(), { wick: { twice: 1 } }]);
    expect(page(play(candle, "play:4")).block).toBe(5 * cocoon());
    // A Power lasts the whole fight, and the candle passes it over for the next card.
    const power = play(fight(["fold", "red", "match", "fold", "fold", ...FILL], { relics: ["candle"] }), "play:1", "play:2");
    expect(page(power).habits).toHaveLength(1);
    // A card that spends down to 1 has nothing to spend again: the candle leaves it alone, and Twin Stars does not know better.
    const words = play(fight(["fold", "cupped", "fold", ...FILL], { relics: ["candle"] }), "play:2");
    expect(page(words)).toMatchObject({ energy: 1, block: 2 * nums("cupped")[1]! });
  });

  it("goes on to the foe with the most health when the first has fallen, and stops when the fight is won", () => {
    const s = play(fight(["twins", "beam", ...FILL], { room: "1_pier", foes: [5, 90] }), "play:1", "play:2:e1");
    const [flat, left] = nums("beam") as [number, number];
    expect(lost(s)).toEqual([flat + left * 2]);
  });

  it("leaves a second copy of a Power for this fight", () => {
    const s = play(fight(["twins", "spray", "fold", ...FILL]), "play:1", "play:2", "play:3");
    expect(page(s).habits.map((c) => c.name)).toEqual(["Spray", "Spray"]);
    const [own, each] = nums("spray") as [number, number];
    expect(page(s).block).toBe(2 * own + cocoon());
    expect(lost(s)).toEqual([2 * each]);
  });

  it("wins a fight with a second copy of a Power still in play", () => {
    const s = play(fight(["twins", "smoulder", "firefly", ...FILL], { room: "1_shore", foes: [1] }), "play:4", "play:5", "play:1", "play:2");
    expect(page(s).habits).toHaveLength(2);
    // 1 energy left, on the lantern's count.
    const won = play(s, "play:3:e1");
    expect(lanternOf(won.run)).toMatchObject({ lit: 1 });
    expect(Object.values(won.run.deck).filter((c) => c.card === "moth_smoulder")).toHaveLength(1);
  });

  it("doubles every third card of the turn, plays before it counted; upgraded it counts on", () => {
    const s = play(fight(["third", "dust", "fold", "fold", "fold", ...FILL], { relics: ["star", "clock"] }), "play:1", "play:2", "play:3");
    expect(page(s).block).toBe(2 * cocoon());
    expect([s, play(s, "play:4")].map((x) => wickOf(page(x))!.third)).toEqual([3, 2]);
    const on = play(fight(["third+", "fold", "fold", "fold", "fold", ...FILL], { relics: ["star"] }), "play:1", "endTurn:");
    const first = page(on).hand[0]!.uid;
    const second = page(on).hand[1]!.uid;
    expect(page(play(on, `play:${first}`)).block).toBe(cocoon());
    expect(page(play(on, `play:${first}`, `play:${second}`)).block).toBe(3 * cocoon());
  });

  it("doubles the card that lands on 1 with the Black Candle, and burns it", () => {
    const s = fight(["fold", "fold", "stump", "fold", "fold", ...FILL], { relics: ["candle"] });
    const lit = play(s, "play:1", "play:2");
    expect(page(lit)).toMatchObject({ energy: 1, block: 3 * cocoon() });
    expect(page(play(lit, "play:4"))).toMatchObject({ energy: 0, block: 4 * cocoon() });
    // Once a turn: with 2 energy counted as 1 as well, two cards a turn happened twice and one long turn won every fight (a first player, 2026-12-22).
    const wick = fight(["fold", "fold", "fold", "fold", "fold", ...FILL], { relics: ["candle", "doublewick"] });
    expect(page(play(wick, "play:1", "play:2"))).toMatchObject({ energy: 1, block: 3 * cocoon() + 6 });
    expect([page(s), page(play(s, "play:1")), page(lit), page(play(lit, "play:4"))].map((p) => p.exhausted.length)).toEqual([0, 0, 1, 1]);
    // Every Third Wave doubles its own card for nothing, so the candle is kept for another.
    const third = play(fight(["third", "fold", "stump", "dust", "fold", ...FILL], { relics: ["candle", "star"] }), "play:1", "play:4", "play:2");
    expect(page(third).mech).toMatchObject({ wick: { third: 3 } });
    expect(page(third).exhausted.map((c) => c.name)).toEqual(["Wing Dust"]);
  });
});

describe("11. New counts", () => {
  it("counts the other cards in the hand, the draw pile, the deck, all Bleeding, and what the hand lacks", () => {
    const ink = fight(["squid", ...FILL]);
    expect(marks(play(ink, "play:1:e1"))).toEqual({ shaken: 1, bleeding: nums("squid")[1]! + 4 });
    expect(lost(play(fight(["low", ...FILL, ...FILL]), "play:1:e1"))).toEqual([nums("low")[0]! + 6]);
    expect(lost(play(fight(["low+", "fold"]), "play:1:e1"))).toEqual([2 * nums("low+")[0]!]);
    const shells = fight(["shells+", ...FILL], { room: "1_pier" });
    enc(shells).enemies[1]!.statuses.bleeding = 4;
    expect(page(play(shells, "play:1:e1")).block).toBe(4 + nums("shells+")[0]!);
    const up = fight(["updraft+", "fold", ...FILL.slice(0, 3), ...FILL]);
    enc(up).player.statuses.grit = 3;
    const drew = play(up, "play:1");
    expect([page(drew).hand.length, flame(drew)]).toEqual([6, 2]);
    expect(page(fight(FILL, { relics: ["plimsoll"] })).energy).toBe(4);
    // It paid under 18 cards, which most runs hold till Act 2 without a thought (a count of the rules, 2026-12-24); 14 is three more than a run begins with.
    expect([14, 15].map((n) => page(fight(Array.from({ length: n }, () => "fold"), { relics: ["plimsoll"] })).energy)).toEqual([4, 3]);
    expect(page(fight([...FILL, ...FILL, ...FILL, ...FILL, ...FILL, "fold"], { relics: ["plimsoll"] })).hand).toHaveLength(7);
  });

  it("strikes for each card drawn once a card has been played", () => {
    const s = play(fight(["chorus", "soundings", ...FILL, ...FILL, ...FILL]), "play:1");
    // The two it draws itself came before it stood.
    expect(lost(s)).toEqual([0]);
    const drew = play(s, "play:2");
    expect(lost(play(drew, legal(drew)[0]!))).toEqual([3 * nums("chorus")[1]!]);
  });

  // Regression (a test player, 2026-12-22): with enough draw in the deck the hand a turn starts with won the fight by itself.
  it("strikes for no card a turn starts with, and Flame adds nothing", () => {
    const after = (chorus: string) => {
      const s = fight([chorus, "dust", "wisp", "fold", "fold", ...FILL, ...FILL], { lit: 3 });
      const stands = play(s, "play:1");
      return [lost(play(stands, "play:2")), nums(chorus)[1]!] as const;
    };
    // The Dust draws one.
    expect(after("chorus")[0]).toEqual([after("chorus")[1]]);
    // The turn after, the hand comes in while it stands.
    const next = play(quiet(play(fight(["chorus+", ...FILL, ...FILL, ...FILL, ...FILL], { lit: 3 }), "play:1")), "endTurn:");
    expect(lost(next)).toEqual([0]);
  });
});

describe("12. What watches your plays", () => {
  it("Spray answers each time a card gives Block, and only a card until it is upgraded", () => {
    const s = play(fight(["spray", "cupped", ...FILL], { relics: ["star"] }), "play:1", "play:2");
    const [own, each] = nums("spray") as [number, number];
    expect(page(s).block).toBe(own + 2 * nums("cupped")[1]!);
    expect(lost(s)).toEqual([2 * each]);
    const rope = (up: string) => lost(play(fight(["spray" + up, "cover", ...FILL], { relics: ["rope"] }), "play:1", "play:2"));
    expect([rope(""), rope("+")]).toEqual([[each], [2 * each]]);
  });

  it("Wall of Light reads how much Flame came once it is upgraded", () => {
    const gained = (up: string) => page(play(fight(["anchor" + up, "match", ...FILL]), "play:1", "play:2")).block;
    expect([gained(""), gained("+")]).toEqual([2 * nums("anchor")[0]!, nums("anchor+")[0]! * (nums("anchor+")[1]! + nums("match")[1]!)]);
  });

  it("the Paper Lantern pays for the fourth card, the Kite for the first free one, the Nest for each Cocoon", () => {
    const paper = fight(["dust", "dust", "dust", "dust", "dust", ...FILL, ...FILL], { relics: ["paper"] });
    expect(page(play(paper, "play:1", "play:2", "play:3")).energy).toBe(3);
    expect(page(play(paper, "play:1", "play:2", "play:3", "play:4")).energy).toBe(4);
    const kite = fight(["dust", "dust", "fold", "fold", "fold", ...FILL], { relics: ["vane"] });
    expect(hand(kite)).toContain("Firefly");
    expect(page(play(kite, "play:1")).hand).toHaveLength(7);
    expect(page(play(kite, "play:1", "play:2")).hand).toHaveLength(7);
    expect(hand(play(fight(["fold", "beam"], { relics: ["warmnest"] }), "play:1"))).toEqual(["First Light", "Firefly"]);
  });
});

describe("13. Marks", () => {
  it("is one mark for each kind a card puts on, and none from a Power or a relic", () => {
    const s = play(fight(["shoal", "salt", "prism+", ...FILL], { relics: ["line"] }), "play:1");
    const [[first, blow], [salt, , more]] = [nums("shoal"), nums("salt")] as [[number, number], [number, number, number]];
    expect([marks(s), lost(s)]).toEqual([{ bleeding: first, shaken: 1 }, [0]]);
    // Bleeding twice, for the 1 energy left, is one kind.
    const salted = play(s, "play:2:e1");
    expect([marks(salted), lost(salted), flame(salted)]).toEqual([{ bleeding: first + salt + more, shaken: 1 }, [blow], 4]);
    const lamp = play(fight(["shoal", "match", ...FILL], { relics: ["lamp", "line"] }), "play:1", "play:2");
    expect([marks(lamp), lost(lamp)]).toEqual([{ bleeding: first + 6, shaken: 1 }, [0]]);
  });

  // A foe's own Flame gave Urchin Spines a hit more, and Easy Target a card (2026-12-22).
  it("counts Bleeding, Exposed and Shaken, and not the Flame a foe has", () => {
    for (const [grit, exposed] of [[0, 0], [3, 0], [3, 1]] as const) {
      const s = fight(["spines", "buoy", "sparkle", "spines+", ...FILL, ...FILL]);
      Object.assign(enc(s).enemies[0]!.statuses, { grit, exposed });
      const each = Math.floor(nums("spines")[0]! * (exposed ? 1.5 : 1));
      expect(lost(play(s, "play:1:e1"))).toEqual([each * (1 + exposed)]);
      expect(lost(play(s, "play:4:e1"))).toEqual([Math.floor(nums("spines+")[0]! * (exposed ? 1.5 : 1)) * (2 + exposed)]);
      expect(page(play(s, "play:2:e1")).hand).toHaveLength(4 + 2);
      expect(page(play(s, "play:3:e1")).energy).toBe(3 + 1 + exposed);
    }
  });

  it("bleeds at once for its Bleeding, which then falls by one", () => {
    const s = play(fight(["barb", "rust+", ...FILL]), "play:1:e1");
    const [n] = nums("barb") as [number];
    expect([marks(s), lost(s)]).toEqual([{ bleeding: n - 1 }, [n]]);
    const [blow, each] = nums("rust+") as [number, number];
    expect(lost(play(s, "play:2:e1"))).toEqual([n + blow + (n - 1) * each + n - 1]);
  });

  it("moves your marks to every foe, copies one foe's to the others, and moves a fallen foe's on, doubled", () => {
    const s = fight(["drift", "prism", "firefly", ...FILL], { room: "1_pier", foes: [90, 80], relics: ["gaff"] });
    Object.assign(enc(s).player.statuses, { shaken: 2, exposed: 1 });
    // The Hook's own two, set aside.
    for (const e of enc(s).enemies) e.statuses.bleeding = 0;
    const given = play(s, "play:1");
    expect([marks(given), marks(given, 1), page(given).statuses]).toMatchObject([{ shaken: 2, exposed: 1 }, { shaken: 2, exposed: 1 }, { shaken: 0, exposed: 0 }]);
    Object.assign(enc(given).enemies[1]!.statuses, { shaken: 0, exposed: 0 });
    const all = play(given, "play:2:e1");
    expect(marks(all, 1)).toEqual(marks(all));
    enc(all).enemies[0]!.hp = 1;
    const fell = play(all, "play:3:e1");
    const [exposed, bleeding] = nums("prism") as [number, number];
    expect(marks(fell)).toEqual({ shaken: 6, exposed: 3 * (1 + exposed), bleeding: 3 * bleeding });
  });

  // Regression (a stranger, 2026-12-23): "It gives me Block, so I dropped it beside my moth. It went back to my hand without a
  // word. It wants a foe, even with nothing to move."
  it("asks for no foe where a card gives what you have to all of them", () => {
    const s = fight(["drift", "drift+", ...FILL], { room: "1_pier" });
    expect(legal(s)).toEqual(expect.arrayContaining(["play:1", "play:2"]));
    expect(page(play(s, "play:1")).block).toBe(nums("drift")[0]!);
    enc(s).player.statuses.shaken = 2;
    expect(marks(play(s, "play:2"))).toEqual({ shaken: 4 });
  });

  it("adds Red Tide beside Flame, before Exposed, and counts Nettle Sting by half the health it took", () => {
    const s = fight(["red", "beam", "sting", ...FILL], { relics: ["clock"] });
    enc(s).enemies[0]!.statuses.exposed = 1;
    const cut = play(s, "play:1", "play:2:e1");
    // First Light with 3 energy left, 1 for each Bleeding; half as much again.
    const [flat, left] = nums("beam") as [number, number];
    expect(lost(cut)).toEqual([Math.floor((flat + 3 * left + nums("red")[0]!) * 1.5)]);
    const guarded = fight(["sting", ...FILL]);
    enc(guarded).enemies[0]!.block = 4;
    expect(marks(play(guarded, "play:1:e1"))).toEqual({ bleeding: (nums("sting")[0]! - 4) / 2 });
  });

  it("lets no mark on a foe fade under the Permanent Ink, and yours as ever", () => {
    const s = fight([...FILL, ...FILL], { relics: ["bell"] });
    expect(marks(s)).toEqual({ bleeding: 3 });
    enc(s).enemies[0]!.statuses.exposed = 1;
    enc(s).player.statuses.shaken = 1;
    const next = play(s, "endTurn:");
    expect(marks(next)).toMatchObject({ bleeding: 3, exposed: 1 });
    expect(page(next).statuses.shaken ?? 0).toBe(0);
  });
});

describe("14. Prices other than energy", () => {
  // It threw all your Block before a foe had struck, and blocking was all there was to do (three guests of three, 2026-12-23).
  it("throws the Block the foes leave as a turn starts, twice where the Sea Wall is upgraded, and says beforehand how much", () => {
    for (const [up, times] of [["", 1], ["+", 2]] as const) {
      const s = play(fight(["wall" + up, ...FILL], { relics: ["star"], room: "1_steps", foes: [400] }), "play:1", "play:2", "play:3");
      const has = nums("wall")[0]! + 2 * cocoon();
      const incoming = endTurnPlan(game, s, "")!.total;
      expect(incoming, "a blow that leaves some of it").toBeGreaterThan(0);
      expect(incoming).toBeLessThan(has);
      for (const [state, left] of [[s, has - incoming], [quiet(structuredClone(s)), has]] as const) {
        expect(page(state).habits[0]!.text).toContain(`the Block you have left (${left} now)`);
        expect(lost(play(state, "endTurn:"))).toEqual([times * left]);
      }
    }
  });

  it("refuses a card whose price is not there", () => {
    const s = fight(["updraft", "match", ...FILL]);
    expect(legal(s)).not.toContain("play:1");
    expect(legal(play(s, "play:2"))).toContain("play:1");
  });

  it("gives up all Block for two more damage each on everyone, and gains it back upgraded", () => {
    const s = fight(["breakers+", "fold", ...FILL], { room: "1_pier" });
    const [flat] = nums("breakers+") as [number];
    expect(lost(play(s, "play:1"))).toEqual([flat, flat]);
    const broke = play(s, "play:2", "play:1");
    expect([page(broke).block, lost(broke)]).toEqual([0, [flat + 2 * cocoon(), flat + 2 * cocoon()]]);
    expect(page(broke).nextTurn).toEqual([`Next turn, gain ${cocoon()} Block.`]);
  });
});

describe("15. What a card says", () => {
  // Regression (a stranger, 2026-12-23): "First Light says Deal 13 damage, then 10, then 7. Order is the whole puzzle, and why
  // the number moves stands only in the box I get by pointing."
  it("says in the hand why a number moves, wherever the printed card does", () => {
    const why = /for each|: .*(Block|Bleeding|Flame)|doubled/;
    for (const card of rewardCards(game).map((c) => String(c.id).replace("moth_", "")).concat("beam", "wake")) for (const key of [card, `${card}+`]) {
      const s = fight([key, "fold", "salt", "fold", "fold", ...FILL], { lit: 2, foes: [400], room: "1_beacon" }), def = game.content.cards[cardKey(card)]!;
      const counts = (text: string): number => text.split(why).length - 1, printed = cardTextAt({ game, combat: null }, def, key.endsWith("+") ? 1 : 0);
      const rule = (text: string) => text.match(/for each [^.,:]+/g);
      for (const now of [s, play(s, "play:2"), play(s, "play:2", "play:3:e1")]) expect(rule(says(now, def.name)), def.name).toEqual(rule(printed));
      for (const now of [s, play(s, "play:2", "play:3:e1")]) expect(counts(says(now, def.name)) > 0, `${def.name}: ${says(now, def.name)}`).toBe(counts(printed) > 0 || / equal to (your Block|half your Block|the|its Bleeding)| plus your /.test(printed));
    }
  });
  // Regression (a stranger, 2026-12-23): First Light said "1 less for each energy you spend first", two cards later "3 more for
  // each energy left". "I thought the lit wick had made it another card, and read it three times."
  it("says one sentence of a card all through a fight, and only what it comes to moves", () => {
    const s = fight(["beam", "wake", "fold", "fold", "match", ...FILL], { foes: [400] }), [flat, left] = nums("beam") as [number, number], [first, more] = nums("wake") as [number, number];
    const at = (state: GameState) => [says(state, "First Light"), says(state, "Afterglow")];
    const beam = (n: number) => `Deal ${n} damage: ${flat}, ${left} more for each energy left.`, wake = (n: number) => `Deal ${n} damage: ${first}, ${more} more for each card you play first.`;
    expect(at(s)).toEqual([beam(flat + 2 * left), `Deal ${first} damage, ${more} more for each card you play first.`]);
    const one = play(s, "play:3"), two = play(one, "play:4");
    expect(at(one)).toEqual([beam(flat + left), wake(first + more)]);
    // With nothing left to count it is the card as printed.
    expect(at(two)).toEqual([`Deal ${flat} damage, ${left} more for each energy left.`, wake(first + 2 * more)]);
    // Flame is in what it comes to, and changes no word.
    const lit = play(s, "play:5");
    expect(at(lit)).toEqual([beam(flat + (page(lit).energy - 1) * left + flame(lit)), wake(first + more + flame(lit))]);
  });
  // Regression (a stranger, 2026-12-23): "The card face never says that the number is already halved."
  it("says that a shut clam halves it, and no longer once the clam has opened", () => {
    const s = fight(["beam", "fold", "fold", "wake", "fold", ...FILL], { room: "1_slip", foes: [400] }), [flat, left] = nums("beam") as [number, number];
    expect(says(s, "First Light")).toMatch(new RegExp(`^Deal ${Math.ceil((flat + 2 * left) / 2)} damage \\(halved\\): ${flat}, ${left} more for each energy left`));
    expect(says(play(s, "play:2", "play:3"), "First Light")).toMatch(new RegExp(`^Deal ${flat} damage, `));
  });
  it("says what it counts while that comes to nothing", () => {
    const s = fight(["echo", "fold", "kiln", "fold", "fold", ...FILL]);
    expect(says(s, "Echo Chamber")).toBe(`Deal ${nums("echo")[0]} damage, once for each card you play first.`);
    expect(says(s, "Stoke the Fire")).toContain("Gain 1 Flame for each card burned this fight.");
    expect(says(play(s, "play:4"), "Echo Chamber")).toBe(`Deal ${nums("echo")[0]} damage, once for each card you play first.`);
    expect(says(play(s, "play:4", "play:2"), "Echo Chamber")).toBe(`Deal ${nums("echo")[0]} damage twice: once for each card you play first.`);
  });

  it("counts Flame and Exposed in what a card deals when it burns", () => {
    const s = fight(["match", "driftwood", "kindling", "fold", "fold", ...FILL]);
    const lit = play(s, "play:1");
    enc(lit).enemies[0]!.statuses.exposed = 1;
    const said = Number(/deal (\d+) damage to every foe/.exec(says(lit, "Driftwood"))![1]);
    expect(said).toBeGreaterThan(nums("driftwood")[2]!);
    expect(lost(play(lit, "play:3", "chooseCard:2"))).toEqual([said]);
  });

  it("does no less upgraded, however soon it is played", () => {
    const deals = (card: string, turns: number, energy: number) => {
      let s = quiet(fight([card, "fold", "fold", "fold", "fold"], { relics: ["coat"] }));
      for (let i = 0; i < turns; i++) s = quiet(play(s, "endTurn:"));
      enc(s).player.energy = energy;
      const out = play(s, legal(s).find((k) => k.startsWith("play:1"))!, ...(card === "feed" ? ["chooseCard:2"] : card === "feed+" ? ["chooseCard:2", "doneChoosing"] : []));
      return card.startsWith("feed") ? flame(out) - flame(s) : lost(out)[0]!;
    };
    for (const turns of [0, 1, 2, 3]) for (const card of ["swell", "sootfall"]) expect(deals(card + "+", turns, 3), `${card} after ${turns}`).toBeGreaterThanOrEqual(deals(card, turns, 3));
    for (const energy of [1, 3]) expect(deals("feed+", 0, energy)).toBeGreaterThanOrEqual(deals("feed", 0, energy));
  });
});

describe("Small things", () => {
  it("takes a Good Catch that felled its foe back to the hand", () => {
    const s = play(fight(["diver+", "fold", ...FILL], { room: "1_pier", foes: [5, 90] }), "play:1:e1");
    expect(hand(s)).toContain("Good Catch");
    expect(page(s).energy).toBe(3);
  });

  it("counts the energy a card gives after its blow when that blow wins the fight", () => {
    const won = (cards: string[], energy: number, ...keys: string[]) =>
      lanternOf(play(withEnergy(fight([...cards, ...FILL], { room: "1_shore", foes: [5], lit: 2 }), energy), ...keys).run);
    // Good Catch: 1 energy pays for it, and felling the foe gives 1 back.
    expect(won(["diver"], 1, "play:1:e1")).toMatchObject({ lit: 3, last: "lit" });
    expect(won(["diver"], 2, "play:1:e1")).toMatchObject({ lit: 0, last: "out" });
  });

  it("gives Safe and Sound's energy back at 12 Block, its own counted", () => {
    const left = (card: string, block: number): number => {
      const s = fight([card, ...FILL]);
      enc(s).player.block = block;
      return page(play(s, "play:1")).energy;
    };
    expect([left("reef", 6), left("reef", 7), left("reef+", 3), left("reef+", 4)]).toEqual([2, 3, 2, 3]);
  });

  it("makes of two cards as many Fireflies as From the Ashes says, and burns no third", () => {
    for (const [card, each] of [["ashmoths", 2], ["ashmoths+", 3]] as const) {
      const s = play(fight([card, "fold", "fold", "fold", ...FILL]), "play:1", "chooseCard:2", "chooseCard:3");
      expect([card, hand(s).filter((c) => c === "Firefly").length, page(s).exhausted.length]).toEqual([card, 2 * each, 2]);
    }
  });

  it("pays for Letters Home played as for Letters Home burned", () => {
    const read = play(fight(["letters", ...FILL, ...FILL]), "play:1");
    expect([flame(read), page(read).hand.length, page(read).energy]).toEqual([nums("letters")[0], 5, 2]);
  });

  it("draws one card with Wing Dust, and another where it was held until 1 energy was left", () => {
    const s = fight(["dust", ...FILL, ...FILL]), held = (energy: number, up = "") => page(play(withEnergy(fight(["dust" + up, ...FILL, ...FILL]), energy), "play:1")).hand.length - page(s).hand.length + 1;
    expect([held(3), held(2), held(1), held(0), held(3, "+"), held(1, "+")]).toEqual([1, 1, 2, 1, 2, 3]);
  });

  it("sends First Light and Afterglow to every foe through the Wide Lens, with no foe chosen", () => {
    const s = fight(["beam", "wake", ...FILL], { room: "1_pier", relics: ["lens"] });
    const [flat, left] = nums("beam") as [number, number];
    expect(says(s, "First Light")).toBe(`Deal ${flat + 2 * left} damage to every foe: ${flat}, ${left} more for each energy left.`);
    expect(lost(play(s, "play:1"))).toEqual([flat + 2 * left, flat + 2 * left]);
    const [after] = nums("wake") as [number];
    expect(lost(play(s, "play:2"))).toEqual([after, after]);
  });

  it("gives energy for the Seesaw after a turn of three cards, and Block after one of four", () => {
    const at = (s: ReturnType<typeof fight>) => [page(s).energy, page(s).block];
    const next = (...keys: string[]) => at(play(fight(["dust", ...FILL, ...FILL], { relics: ["float"] }), ...keys, "endTurn:"));
    expect(at(fight(FILL, { relics: ["float"] }))).toEqual([3, 0]);
    expect([next("play:1", "play:2", "play:3"), next("play:1", "play:2", "play:3", "play:4")]).toEqual([[4, 0], [3, 5]]);
  });

  it("gives what asks for nothing on turn 1, and not again", () => {
    const relics = ["shell", "kite", "wick", "flame", "tide", "spyglass"];
    const s = fight([...FILL, ...FILL, ...FILL], { relics, room: "1_pier", foes: [] });
    expect(page(s)).toMatchObject({ energy: 4, block: 10, statuses: { grit: 2 } });
    expect([hand(s).length, lost(s), marks(s)]).toEqual([7, [9, 9], { exposed: 2 }]);
    expect(page(play(s, "endTurn:"))).toMatchObject({ energy: 3, statuses: { grit: 2 } });
    const hurt = fight(["firefly", ...FILL], { relics: ["honey"], room: "1_shore", foes: [1] });
    hurt.run.hp = 30;
    expect(play(hurt, "play:1:e1").run.hp).toBe(33 + AFTER);
  });

  // Regression (page-run on seed 1, 2026-12-22): no event told of the Soot, so the page's deck was a card short and the player never heard of it.
  it("puts the Sooty Gloves's Soot in the deck for good after a win, and says so", () => {
    const before = fight(["firefly", ...FILL], { relics: ["chart"], room: "1_shore", foes: [1] });
    const won = step(game, before, legalAction(game, before, "play:1:e1")!.action);
    if (!won.ok) throw new Error("refused");
    const soot = Object.values(won.state.run.deck).filter((c) => c.card === "moth_soot");
    expect(soot.map((c) => c.lifetime)).toEqual(["run"]);
    expect(JSON.stringify(won.events)).toContain(JSON.stringify({ e: "cardGained", card: soot[0]!.uid, def: "moth_soot", tier: 0, lifetime: "run" }));
  });
});

describe("When every card that can hurt a foe has burned", () => {
  // Regression (2026-12-22): such a deck, with three cards that block left, stood a hundred turns before a foe that could not get through.
  const burnt = (hp: number, ...rest: string[]) => {
    const s = play(quiet(fight(["kindling", "beam", "fold", "fold", "fold", ...rest], { room: "1_shore", foes: [hp] })), "play:1");
    return play(s, "chooseCard:2");
  };
  it("a Firefly comes each turn, and only then", () => {
    const s = play(burnt(400), "endTurn:");
    expect(hand(s)).toEqual(["Cocoon", "Cocoon", "Cocoon", "Firefly"]);
    expect(hand(play(quiet(s), "endTurn:")).filter((c) => c === "Firefly")).toHaveLength(1);
    for (const armed of ["beam", "salt", "openjar"]) expect(hand(play(burnt(400, armed), "endTurn:")), armed).not.toContain("Firefly");
    expect(hand(play(quiet(fight(["fold", "fold", "fold"], { foes: [400] })), "endTurn:"))).not.toContain("Firefly");
  });
  it("the one energy kept each turn wins the fight in the end", () => {
    let s = play(burnt(146), "endTurn:"), turns = 1;
    while (turns < 40) {
      const uid = (name: string, i = 0) => page(s).hand.filter((c) => c.name === name)[i]!.uid;
      s = play(quiet(s), `play:${uid("Firefly")}:e1`);
      if (s.screen.screen !== "encounter") break;
      s = play(s, `play:${uid("Cocoon")}`, `play:${uid("Cocoon", 1)}`, "endTurn:");
      turns++;
    }
    expect(s.screen.screen).not.toBe("encounter");
    expect(turns).toBeLessThan(15);
  });
});

describe("What a beacon gives, for something given up", () => {
  it("the Heavy Stone makes a free card cost 1, wherever its cost is shown", () => {
    const all = ["mirror", "stream", "fold", "firefly", "match", ...FILL], s = fight(all, { relics: ["ballast"] }), plain = fight(all);
    const shift = page(plain).hand.map((c, i) => [c.cost, page(s).hand[i]!.cost]);
    for (const [was, now] of shift) expect(now).toBe(was === 0 ? 1 : was);
    expect(new Set(shift.map(([was]) => was)).size).toBeGreaterThan(2);
    expect(page(s).energy).toBe(page(plain).energy + 1);
  });
  it("the Hungry Fire burns what the turn's end throws away for a Flame each, and what stays does not burn", () => {
    const after = (...relics: string[]) => {
      const s = play(quiet(withEnergy(fight([...FILL, ...FILL], { relics }), 2)), "play:1", "play:2", "endTurn:");
      return [enc(s).piles.exhausted.length, flame(s)];
    };
    const [, plain] = after();
    expect(after("grate")).toEqual([3, plain! + 3]);
    expect(after("grate", "coat")).toEqual([0, plain]);
  });
  it("under the Hungry Fire no card is left for a foe that hits harder for each", () => {
    const [plain, s] = [[], ["grate"]].map((relics) => play(withEnergy(fight([...FILL, ...FILL], { relics, room: "2_deep" }), 0)));
    const total = (state: typeof s) => endTurnPlan(game, state!, "")!.total;
    expect(s!.run.hp - play(s!, "endTurn:").run.hp).toBe(total(s));
    expect(total(s)).toBeLessThan(total(plain));
  });
  it("the Burning Shield adds your Flame to the Block of a card, and takes half of it as a turn starts", () => {
    const s = withEnergy(fight([...FILL, ...FILL], { relics: ["glass"] }), 2);
    enc(s).player.statuses.grit = 7;
    const once = play(s, "play:1");
    expect(page(once).block).toBe(cocoon() + 7);
    expect(flame(play(quiet(play(once, "play:2")), "endTurn:"))).toBe(4);
  });
  it("the Spoiled Bait takes a fifth of the health of every foe, those who come later too, and the pay of the fights", () => {
    const foe = (state: ReturnType<typeof fight>) => page(state).enemies[0]!;
    const s = begin(fight(FILL, { relics: ["wreck"] }), "2_shore"), plain = begin(fight(FILL), "2_shore");
    expect([foe(plain).hp, foe(s).maxHp]).toEqual([foe(plain).maxHp, foe(plain).maxHp]);
    expect(foe(s).hp).toBe(foe(plain).hp - Math.floor(foe(plain).hp / 5));
    const next = (state: typeof s) => { enc(state).enemies[0]!.hp = 1; enc(state).enemies[0]!.statuses.bleeding = 5; return foe(play(state, "endTurn:")); };
    const [late, whole] = [next(s), next(plain)];
    expect([late.name, late.hp]).toEqual([whole.name, whole.hp - Math.floor(whole.hp / 5)]);
    const pay = (relics: string[]) => { const at = fight(["beam", ...FILL], { relics, room: "1_shore", foes: [1] }); return play(at, "play:1:e1").run.gold - at.run.gold; };
    expect(pay([])).toBeGreaterThan(0);
    expect(pay(["wreck"])).toBe(0);
  });
  it("the Anchor Chain keeps your Block for your next turn", () => {
    const kept = (relics: string[]) => { const s = fight([...FILL, ...FILL], { relics }); enc(s).player.block = 21; return page(play(quiet(s), "endTurn:")).block; };
    expect([kept([]), kept(["chain"])]).toEqual([0, 21]);
  });
});

// Three lanterns to set out with, each for a kind that had none to begin with (2026-12-24).
describe("The Red Lantern, the Turning Lamp and the Bullseye Lantern", () => {
  it("the Red Lantern marks every foe each time energy comes to 1, and not on the way past it", () => {
    const s = fight(["fold", "fold", "stump", ...FILL], { relics: ["port"], hp: 400 }), bleeding = (x: GameState) => page(x).enemies.map((_, i) => marks(x, i)["bleeding"] ?? 0);
    expect(bleeding(play(s, "play:1"))).toEqual(page(s).enemies.map(() => 0));
    expect(bleeding(play(s, "play:1", "play:2"))).toEqual(page(s).enemies.map(() => 2));
    // Down to 0, and the Stub brings it back to 1 and counts twice more.
    expect(bleeding(play(s, "play:1", "play:2", "play:4", "play:3"))).toEqual(page(s).enemies.map(() => 8));
  });

  it("the Turning Lamp comes round on turns 3 and 6, and on none between", () => {
    let s = quiet(fight([...FILL, ...FILL, ...FILL], { relics: ["turning"], hp: 400 }));
    const turns = [[page(s).energy, page(s).hand.length]];
    for (let i = 0; i < 6; i++) { s = play(quiet(s), "endTurn:"); s.run.hp = s.run.maxHp; turns.push([page(s).energy, page(s).hand.length]); }
    const [plain, round] = [turns[0]!, [turns[0]![0]! + 2, turns[0]![1]! + 1]];
    expect(turns).toEqual([plain, plain, round, plain, plain, round, plain]);
  });

  it("the Bullseye Lantern starts with 2 Flame, and counts Flame twice in what is played down to 1 energy, says so on the card, and in nothing else", () => {
    expect(flame(fight(FILL, { relics: ["bullseye"] }))).toBe(2);
    const of = (relics: string[], energy: number) => {
      const s = withEnergy(fight(["beam", ...FILL], { relics, room: "1_shore", foes: [400] }), energy);
      enc(s).player.statuses.grit = 5;
      return { left: energy - costs(s, "First Light")!, says: says(s, "First Light"), lost: lost(play(s, "play:1:e1"))[0]! };
    };
    for (const energy of [1, 2, 3]) {
      const plain = of([], energy), with_ = of(["bullseye"], energy);
      expect(with_.lost - plain.lost, `${plain.left} left`).toBe(plain.left === 1 ? 5 : 0);
      expect(with_.says).toContain(`${with_.lost} damage`);
    }
  });
});

