// The pool of 2026-12-13 (yard/notes/moth-pool-plan.md): every card does something when played, each new kind of
// effect does what its words say, the wick's two card words and its turn-end triggers work, and the three faces the
// wick words read as written. Each test plays the cards through `step` and reads the state.

import { describe, expect, it } from "vitest";
import type { ActionCardDef, CardUid, GameState, Op } from "../../../packages/core/src/index.ts";
import { cardTextAt, observe, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { arrange, choose, enc, endTurn, fight, handKeys, pileKeys, play, view } from "./helpers/fight.ts";

const fold = (n: number): string[] => Array(n).fill("fold");
const foe = (state: GameState, at = 0) => enc(state).enemies[at]!;
const me = (state: GameState) => enc(state).player;
/** A fight with these cards in hand, in this order, and Cocoons under them; against one foe of 53 health unless named. */
const holding = (hand: string[], o: { relics?: string[]; fight?: string; deck?: string[] } = {}) =>
  arrange(fight({ deck: [...hand, ...(o.deck ?? []), ...fold(8)], relics: o.relics ?? [], fight: o.fight ?? "1_deep" }), { hand });
const playAll = (state: GameState, ...keys: string[]) => keys.reduce((s, key) => play(s, key), state);

const playable = Object.values(game.content.cards).filter((c): c is ActionCardDef => c.type === "attack" || c.type === "skill");

describe("every card does something when played", () => {
  /**
   * What a play changed, leaving out the card itself and the energy it cost: health, Block, energy, statuses, every
   * foe, every pile and what waits for next turn.
   */
  function print(state: GameState, played: CardUid, paid: number) {
    const e = enc(state);
    const not = (uids: readonly CardUid[]) => uids.filter(uid => uid !== played);
    return JSON.stringify({
      hp: state.run.hp, energy: e.player.energy - paid, block: e.player.block, me: e.player.statuses,
      foes: e.enemies.map(x => [x.hp, x.block, x.statuses, x.intent]), hand: not(e.piles.hand.map(h => h.uid)),
      window: e.piles.window, unseen: e.piles.unseen, discard: not(e.piles.discard), exhausted: not(e.piles.exhausted), delayed: e.delayed,
    });
  }

  // Each card is played with 1 energy left after its cost, 2 Grit, a foe with 2 Bleeding, a Flashbulb Exhausted, a
  // Cocoon in the discard pile and three Cocoons beside it in hand: the state every card's words ask for.
  it.each(playable.flatMap(c => [[c.name, c, 0], [`${c.name}+`, c, 1]] as const))("%s", (_, card, tier) => {
    const key = `${String(card.id).replace(/^moth_/, "")}${tier > 0 ? "+" : ""}`;
    let state = arrange(fight({ deck: [key, "flash", ...fold(10)], fight: "3_beacon" }), { hand: [key, "fold", "fold", "fold"], discard: ["fold"], exhausted: ["flash"] });
    const face = tier > 0 ? card.upgraded : card.base;
    me(state).energy = face.cost + 1;
    me(state).statuses.grit = 2;
    foe(state).statuses.bleeding = 2;
    foe(state).hp = 500;
    const uid = enc(state).piles.hand[0]!.uid;
    const before = print(state, uid, face.cost);
    state = play(state, key.replace(/\+$/, ""));
    for (let answers = 0; enc(state).pending !== null && answers < 4; answers++) {
      const legal = observe(game, state).legal;
      const pick = legal.find(l => l.action.t === "chooseCard") ?? legal.find(l => l.action.t === "doneChoosing")!;
      const result = step(game, state, pick.action);
      if (!result.ok) throw new Error(result.rejected.reason);
      state = result.state;
    }
    expect(enc(state).pending).toBeNull();
    expect(print(state, uid, 0)).not.toBe(before);
  });
});

describe("the players can plan every card", () => {
  // A draw that waits on a choice is not seen as a draw by the search's closing line (packages/sim turn-search.ts
  // `closingLine` asks for hidden cards before the choice is answered): it plans with the cards one sample drew, and
  // c3 then threw "card 19 is not in the hand" replaying that plan on another sample (dev seed 11, Hard, the plan's
  // Kindling, which burned before it drew). So no card here draws after a choice.
  const PAUSES = new Set(["topdeck", "exhaustFromHand", "scry"]);
  const flat = (effect: readonly Op[]): Op[] => effect.flatMap(op => (op.op === "if" ? [op, ...flat(op.then), ...flat(op.else)] : [op]));
  it.each(playable.flatMap(c => [[c.name, c.base.effect], [`${c.name}+`, c.upgraded.effect]] as const))("%s draws nothing after a choice", (_, effect) => {
    const ops = flat(effect).map(op => op.op);
    const choice = ops.findIndex(op => PAUSES.has(op));
    expect(choice < 0 ? [] : ops.slice(choice + 1).filter(op => op === "draw")).toEqual([]);
  });
});

describe("each new kind of effect does what it says", () => {
  it("Grit from a card adds to each hit for the fight (Candle End, then Tern)", () => {
    const state = playAll(holding(["candle", "tern"]), "candle", "tern");
    expect(me(state).statuses.grit).toBe(3);
    expect(foe(state).hp).toBe(53 - 2 * (7 + 3));
    expect(pileKeys(state, "exhausted")).toEqual(["candle"]);
  });

  it("Kindle turns the energy left into Grit, Bellows doubles it, Plumb Line reads it", () => {
    // Kindle costs nothing, so all 3 energy turn into Grit.
    let state = play(holding(["kindle", "bellows", "plumb"]), "kindle");
    expect(me(state).statuses.grit).toBe(3);
    state = play(state, "bellows");
    expect(me(state).statuses.grit).toBe(6);
    state = play(state, "plumb");
    expect(foe(state).hp).toBe(53 - (6 + 5 * 6 + 6));
  });

  it("Pyre burns the cards chosen, then gains Grit for every card Exhausted", () => {
    let state = playAll(holding(["candle", "pyre", "fold", "fold", "fold"]), "candle", "pyre");
    state = choose(choose(state, "fold"), "fold");
    expect(me(state).statuses.grit).toBe(3 + 3);
    expect(pileKeys(state, "exhausted")).toEqual(["candle", "fold", "fold", "pyre"]);
  });

  it("Singe costs health for energy, and Moth to the Flame costs Bleeding for Grit once a fight", () => {
    const singed = play(holding(["singe"]), "singe");
    expect([singed.run.hp, me(singed).energy]).toEqual([60, 5]);
    const flame = play(holding(["mothflame"]), "mothflame");
    expect(me(flame).statuses).toMatchObject({ grit: 3, bleeding: 2 });
    expect(pileKeys(flame, "exhausted")).toEqual(["mothflame"]);
  });

  it("Flotsam puts the chosen card on top, so it is drawn next turn", () => {
    let state = choose(play(holding(["flotsam", "lens"]), "flotsam"), "lens");
    expect(me(state).energy).toBe(4);
    expect(handKeys(state)).toEqual([]);
    state = endTurn(state);
    expect(handKeys(state)[0]).toBe("lens");
  });

  it("delayed effects land as the next turn starts (Oil Flask, Low Tide, Nightjar, Night Watch)", () => {
    expect(me(endTurn(play(holding(["flask"]), "flask"))).energy).toBe(5);
    const tide = play(holding(["lowtide"]), "lowtide");
    expect(me(tide).block).toBe(6);
    expect(me(endTurn(tide)).energy).toBe(4);
    const jar = play(holding(["nightjar"]), "nightjar");
    expect(foe(jar).hp).toBe(53 - 9);
    expect(me(endTurn(jar)).energy).toBe(4);
    expect(handKeys(endTurn(play(holding(["watch"]), "watch")))).toHaveLength(7);
  });

  it("Last Drop and Lamp Wick read the energy left; Tallow refills the last one", () => {
    expect(me(play(holding(["lastdrop"]), "lastdrop")).energy).toBe(3);
    expect(me(playAll(holding(["fold", "fold", "lastdrop"]), "fold", "fold", "lastdrop")).energy).toBe(2);
    expect(me(playAll(holding(["fold", "lampwick"]), "fold", "lampwick")).statuses.grit).toBe(2);
    const tallow = playAll(holding(["fold", "fold", "tallow"]), "fold", "fold", "tallow");
    expect([me(tallow).energy, me(tallow).block]).toEqual([1, 6 + 6 + 5]);
    expect(me(endTurn(tallow)).statuses.grit).toBe(2);
  });

  it("Lamp Oil pays only early in a turn; Lantern Swing refunds only late", () => {
    expect(me(play(holding(["lampoil"]), "lampoil")).energy).toBe(5);
    expect(me(playAll(holding(["fold", "fold", "lampoil"]), "fold", "fold", "lampoil")).energy).toBe(1);
    const swing = playAll(holding(["wisp", "flash", "dust", "swing"]), "wisp", "flash", "dust", "swing");
    expect(me(swing).energy).toBe(3 + 1 - 1 + 1);
    expect(foe(swing).hp).toBe(53 - 5 - 9);
  });

  it("Kingfisher marks an unmarked foe, then strikes a marked one", () => {
    let state = play(holding(["kingfisher", "kingfisher"]), "kingfisher");
    expect([foe(state).hp, foe(state).statuses.exposed]).toEqual([53, 2]);
    state = play(state, "kingfisher");
    expect(foe(state).hp).toBe(53 - 16 * 1.5);
  });

  it("Sea Fire hits three times while Exposed and Shaken are on the foes, Corposant counts the statuses on its target", () => {
    expect(foe(play(holding(["seafire"]), "seafire")).hp).toBe(53 - 10);
    expect(foe(playAll(holding(["ghost", "seafire"]), "ghost", "seafire")).hp).toBe(53 - 3 * 10 * 1.5);
    const state = playAll(holding(["ghost", "glass", "corposant"]), "ghost", "glass", "corposant");
    // Exposed: each hit deals half again, rounded down.
    expect(foe(state).hp).toBe(53 - Math.floor(5 * 1.5) - (4 + 3 * 6) * 1.5);
  });

  it("Ash Flurry hits once for each card Exhausted, Moth Rain once for each energy, Dawn Chorus draws one for each", () => {
    expect(foe(playAll(holding(["flash", "dust", "ashflurry"]), "flash", "dust", "ashflurry")).hp).toBe(53 - 5 - 2 * 3);
    expect(foe(play(holding(["rain"]), "rain")).hp).toBe(53 - 3 * 4);
    expect(handKeys(play(holding(["chorus"]), "chorus"))).toHaveLength(3);
  });

  it("Gutter deals less for each energy left", () => {
    expect(foe(play(holding(["gutter"]), "gutter")).hp).toBe(53);
    expect(foe(playAll(holding(["lens", "lens", "lens", "gutter"]), "lens", "lens", "lens", "gutter")).hp).toBe(53 - 3 * 10 - 18);
  });

  it("Brine Lash reads the target's Bleeding, Salt the Wound doubles it, Shingle grows with the cards played", () => {
    const state = playAll(holding(["glass", "lash", "wound"]), "glass", "lash");
    expect(foe(state).hp).toBe(53 - 5 - (4 + 3 * 3));
    expect(foe(play(state, "wound")).statuses.bleeding).toBe(6);
    const shingle = holding(["fold", "fold", "shingle"]);
    me(shingle).energy = 5;
    expect(foe(playAll(shingle, "fold", "fold", "shingle")).statuses.bleeding).toBe(2 + 2);
  });

  it("Pocket keeps Driftwood, Moon Jar and Ship's Bell in hand through the turn's end", () => {
    expect(handKeys(endTurn(holding(["drift", "moonjar", "shipbell", "lens"])))).toEqual(expect.arrayContaining(["drift", "moonjar", "shipbell"]));
    expect(pileKeys(endTurn(holding(["lens"])), "discard")).toEqual(["lens"]);
  });

  it("Ship's Bell takes the foe's next move, and the foe moves again after it", () => {
    const rung = play(holding(["shipbell"]), "shipbell");
    expect(foe(rung).intent?.hesitate).toBe(true);
    expect(view(rung).enemies[0]!.intent?.hesitate).toBe(true);
    const after = endTurn(rung);
    expect(after.run.hp).toBe(64);
    expect(pileKeys(after, "exhausted")).toEqual(["shipbell"]);
    expect(endTurn(after).run.hp).toBeLessThan(64);
  });

  it("Hatch and Shatter add temporary cards to the hand; the added Flashbulbs Exhaust and are gone after the fight", () => {
    const hatched = play(holding(["hatch"]), "hatch");
    expect(handKeys(hatched)).toEqual(["swarm"]);
    expect(foe(play(hatched, "swarm")).hp).toBe(53 - 2 * 5);
    const shattered = play(holding(["shatter"]), "shatter");
    expect(view(shattered).hand.map(c => c.name)).toEqual(["Flashbulb", "Flashbulb"]);
    expect(pileKeys(playAll(shattered, "flash", "flash"), "exhausted")).toEqual(["flash", "flash"]);
    let won = play(holding(["shatter"], { fight: "1_shore" }), "shatter");
    foe(won).hp = 1;
    won = play(won, "flash");
    expect(won.screen.screen).not.toBe("encounter");
    expect(Object.values(won.run.deck).map(c => c.card)).not.toContain("moth_flash");
  });

  it("Cinder Coat now Exhausts, after counting the pile it joins", () => {
    const state = playAll(holding(["candle", "cinder"]), "candle", "cinder");
    expect(me(state).block).toBe(6 + 3 * 1);
    expect(pileKeys(state, "exhausted")).toEqual(["candle", "cinder"]);
  });
});

describe("the wick's card words", () => {
  it("Relight puts the card last Exhausted into the hand, never itself", () => {
    const state = playAll(holding(["bell", "relight"]), "bell", "relight");
    expect(handKeys(state)).toContain("bell");
    expect(pileKeys(state, "exhausted")).toEqual(["relight"]);
  });

  it("Ebb Tide puts the top card of the discard pile into the hand", () => {
    const state = playAll(holding(["glass", "ebb"]), "glass", "ebb");
    expect(handKeys(state)).toEqual(["glass"]);
    expect(pileKeys(state, "discard")).toEqual([]);
  });

  it("Relight sends the card to the discard pile when the hand is full", () => {
    const state = arrange(fight({ deck: ["relight", "lens", ...fold(12)], fight: "1_deep" }), { hand: ["relight", ...fold(10)], exhausted: ["lens"] });
    const after = play(state, "relight");
    expect(handKeys(after)).toEqual(fold(10));
    expect([pileKeys(after, "discard"), pileKeys(after, "exhausted")]).toEqual([["lens"], ["relight"]]);
  });

  it.each(["relight", "ebb"])("%s does nothing on an empty pile", key => {
    const after = play(holding([key, "fold"]), key);
    expect(handKeys(after)).toEqual(["fold"]);
    expect(pileKeys(after, "discard")).toEqual([]);
  });
});

describe("relics", () => {
  it("Ember Pot fires as the turn ends, for the energy left, beside the wick's Grit", () => {
    const one = endTurn(playAll(holding(["fold", "fold"], { relics: ["emberpot"] }), "fold", "fold"));
    expect([foe(one).hp, me(one).statuses.grit]).toEqual([53 - 4, 2]);
    expect(foe(endTurn(play(holding(["fold"], { relics: ["emberpot"] }), "fold"))).hp).toBe(53 - 8);
  });

  it("Wind Chime fires as the turn ends, for the cards played; Slack Water pays a short turn next turn", () => {
    const chimed = playAll(holding(["dust", "flash", "fold"], { relics: ["chime"] }), "dust", "flash", "fold");
    expect(foe(chimed).hp).toBe(53 - 5);
    expect(foe(endTurn(chimed)).hp).toBe(53 - 5 - 3 * 2);
    expect(me(endTurn(play(holding(["fold"], { relics: ["slack"] }), "fold"))).energy).toBe(4);
    expect(me(endTurn(playAll(holding(["dust", "flash", "fold"], { relics: ["slack"] }), "dust", "flash", "fold"))).energy).toBe(3);
  });

  it("Sounding Line gives Grit for each status put on a foe", () => {
    expect(me(play(holding(["saltfog"], { relics: ["sounding"], fight: "1_pool" }), "saltfog")).statuses.grit).toBe(4);
  });

  it("Slow Match lights turn 2; Tide Clock trades a card for 2 energy; Candle Stub carries 1", () => {
    const match = fight({ deck: fold(10), relics: ["slowmatch"], fight: "1_deep" });
    expect([me(match).energy, handKeys(match).length]).toEqual([3, 5]);
    const two = endTurn(match);
    expect([me(two).energy, handKeys(two).length]).toEqual([5, 7]);
    const clock = fight({ deck: fold(10), relics: ["tideclock"] });
    expect([me(clock).energy, handKeys(clock).length]).toEqual([5, 4]);
    expect(me(endTurn(fight({ deck: fold(10), relics: ["stub"], fight: "1_deep" }))).energy).toBe(4);
  });

  it("Lantern Hook keeps the leftmost card", () => {
    expect(handKeys(endTurn(holding(["lens", "fold"], { relics: ["lanternhook"] })))).toContain("lens");
  });

  it("Long Night keeps Exposed and Shaken on and hides the intents", () => {
    const state = endTurn(endTurn(play(holding(["ghost"], { relics: ["night"] }), "ghost")));
    expect(foe(state).statuses).toMatchObject({ exposed: 1, shaken: 1 });
    expect(view(state).enemies[0]!.intent).toBeNull();
  });

  it("the start-of-turn relics fire on what they read", () => {
    const pilot = fight({ deck: fold(10), relics: ["pilot", "barrel"], fight: "1_pool" });
    expect(me(pilot).statuses.grit).toBe(1);
    expect(enc(pilot).enemies.map(x => x.statuses.bleeding)).toEqual([1, 1]);
    const chimney = endTurn(playAll(holding(["candle", "candle"], { relics: ["chimney"] }), "candle", "candle"));
    expect(me(chimney).energy).toBe(4);
    let ash = holding(["flash", "candle", "kindling", "fold", "fold", "fold"], { relics: ["urn", "ashpan"] });
    ash = choose(choose(playAll(ash, "flash", "candle", "kindling"), "fold"), "fold");
    expect(pileKeys(ash, "exhausted")).toHaveLength(5);
    const urn = endTurn(ash);
    expect([me(urn).statuses.grit, handKeys(urn).length]).toEqual([3 + 1, 5 + 1]);
    const fog = holding(["fog+", "prism"], { relics: ["foglamp"] });
    expect(me(endTurn(playAll(fog, "fog", "prism"))).energy).toBe(4);
  });
});

describe("words", () => {
  const said = (id: string, tier: number) => cardTextAt({ game, combat: null }, game.content.cards[id as never]!, tier);

  it("the wick words the faces the renderer says badly, at both tiers", () => {
    expect([said("moth_shatter", 0), said("moth_shatter", 1)]).toEqual(["Add 2 temporary Flashbulbs to your hand.", "Add 2 temporary upgraded Flashbulbs to your hand."]);
    expect([said("moth_tallow", 0), said("moth_tallow", 1)]).toEqual(["Gain 5 Block. If you have no energy, gain 1 energy.", "Gain 8 Block. If you have no energy, gain 1 energy."]);
    expect([said("moth_pyre", 0), said("moth_pyre", 1)]).toEqual([
      "Exhaust up to 2 cards from your hand. Gain 1 Grit for each Exhausted card. Exhaust.",
      "Exhaust up to 3 cards from your hand. Gain 1 Grit for each Exhausted card. Exhaust.",
    ]);
  });

  // Regression (the pool's check, 2026-12-13): the wick's words for Echo Chamber replaced its face in hand too, where
  // every other face says what it would deal now, so the plays and the Grit before it no longer showed in its number
  // (and the words ran past the face at 1024 by 768).
  it("Echo Chamber in hand says what it deals now, with the plays and the Grit before it", () => {
    let state = holding(["dust", "wisp", "echo"]);
    enc(state).player.statuses = { ...enc(state).player.statuses, grit: 2 };
    state = playAll(state, "dust", "wisp");
    expect(view(state).hand.find(h => h.text.includes("3 times"))?.text).toBe("Deal 8 damage 3 times.");
  });

  it("Lantern Hook says what it keeps in words a person would say", () => {
    expect(game.content.relics["moth_lanternhook" as never]!.says).toBe("At the end of your turn, your leftmost card stays in your hand. Soot does not.");
  });

  it("Relight and Ebb Tide say what they take", () => {
    expect(said("moth_relight", 0)).toBe("Put the card you last Exhausted into your hand. Exhaust.");
    expect(said("moth_ebb", 1)).toBe("Put the top card of your discard pile into your hand. Draw 1 card. Exhaust.");
  });

  it("Slack Water says its own words", () => {
    expect(game.content.relics["moth_slack" as never]!.says).toBe("At the end of your turn, if you played 2 or fewer cards, gain 1 energy next turn.");
  });
});

describe("the rising tide", () => {
  // 2026-12-13, the pool's tuner: no foe grew over a fight, so a deck that blocked one cycle of a boss's moves blocked
  // them all. Low water, the third move, now gives the Act 2 boss 2 Grit and the Act 3 boss 4, and every hit after it
  // lands that much harder.
  const afterLowWater = (act: number) => {
    let state = fight({ deck: fold(10), fight: `${act}_beacon`, hp: 300 });
    for (let turn = 0; turn < 3; turn++) state = endTurn(state);
    return state;
  };

  it.each([[1, 0], [2, 2], [3, 4]] as const)("Act %i's boss gathers %i Grit at Low water", (act, grit) => {
    expect(foe(afterLowWater(act)).statuses.grit ?? 0).toBe(grit);
  });

  it("its next hit shows and lands the Grit", () => {
    const state = afterLowWater(3);
    expect(view(state).enemies[0]!.intent?.text).toContain(String(28 + 4));
    const hp = state.run.hp;
    expect(endTurn(state).run.hp).toBe(hp - (28 + 4));
  });
});
