// Every answer the wiki gives to a player's question (wiki/questions.ts), played: a question with no proof fails, a proof of
// no question fails, and an answer the engine belies fails by the question's own words.
//
// `says` is the way the answer goes ("Yes." and "No." open it, or it is a fact), held against the answer's own first word,
// so an answer turned round fails until its proof is looked at again. A proof shows what makes its answer true, the
// contrast included: one that would pass were the answer wrong proves nothing. Every number is read from the cards.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { cardTextAt, createLog, legalAction, makeMap, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { rest } from "../../../packages/core/src/run/off-duty.ts";
import { cardKey } from "../content/cards.ts";
import { game } from "../content/index.ts";
import { WICK_TUNING, flameOf, lanternOf } from "../mechanics/wick.ts";
import { QUESTIONS } from "../wiki/questions.ts";
import type { Setup } from "./table.ts";
import { AFTER, begin, costs, enc, fight, flame, hand, legal, lost, marks, nums, page, play, quiet, withEnergy } from "./table.ts";

type Proof = { readonly says: "yes" | "no" | "fact"; readonly shows: string; readonly run: () => void };

const FILL = ["fold", "fold", "fold", "fold", "fold"];
const { spark, carry } = WICK_TUNING;
const ENERGY = game.content.economy.energy;
const DRAW = game.content.tuning.draw;
const n = (key: string, i = 0): number => nums(key)[i]!;
/** Wins on the shore with a card that costs 1 or nothing, with this much energy before it is played. */
function won(energy: number, set: Setup & { readonly gold?: number; readonly first?: string; readonly last?: string } = {}) {
  const s = fight([set.first ?? "dust", set.last ?? "firefly", ...FILL], { lit: 2, room: "1_shore", foes: [1], ...set });
  if (set.gold !== undefined) s.run.gold = set.gold;
  const over = play(withEnergy(set.first === undefined ? s : play(s, "play:1"), energy), "play:2:e1");
  return { ...lanternOf(over.run), gold: over.run.gold };
}
const powers = (state: GameState): string[] => page(state).habits.map((c) => c.name);

const PROOFS: Readonly<Record<string, Proof>> = {
  // ---- the wick and energy ----------------------------------------------------------------------------------------------
  "wick-two": {
    says: "fact", shows: "turns ended with 0 to 3 energy",
    run: () => {
      const ends = (energy: number) => flame(play(quiet(withEnergy(fight([...FILL, ...FILL]), energy)), "endTurn:"));
      expect([0, 1, 2, 3].map((e) => ends(e))).toEqual([0, spark, 0, 0]);
    },
  },
  "wick-keep": {
    says: "fact", shows: "the energy of the turn after one ended on 1, and after one ended on all of it",
    run: () => {
      const next = (energy: number) => play(quiet(withEnergy(fight([...FILL, ...FILL]), energy)), "endTurn:");
      expect([page(next(1)).energy, flame(next(1))]).toEqual([ENERGY, spark]);
      expect(page(next(ENERGY)).energy).toBe(ENERGY);
    },
  },
  "catch-end": {
    says: "no", shows: "a Pilot Light in play as a turn ends with the energy it had, and as a card brings the energy to 1",
    run: () => {
      const s = play(fight(["pilotlight", ...FILL, ...FILL]), "play:1");
      const ended = play(quiet(withEnergy(structuredClone(s), 1)), "endTurn:");
      expect([lost(ended), flame(ended)]).toEqual([[0], spark]);
      expect(lost(play(s, "play:2"))).toEqual([n("pilotlight", 2)]);
    },
  },
  "catch-own": {
    says: "yes", shows: "Spark Shower played with 2 energy, and with 3",
    run: () => {
      const hit = (energy: number) => lost(play(withEnergy(fight(["spark", ...FILL]), energy), "play:1:e1"));
      expect([hit(2), hit(3)]).toEqual([[2 * n("spark")], [n("spark")]]);
    },
  },
  "catch-again": {
    says: "yes", shows: "a Pilot Light through 1, 0 and 1 again",
    run: () => {
      const s = play(fight(["pilotlight", "fold", "fold", "wisp", ...FILL]), "play:1", "play:2");
      expect(lost(s)).toEqual([n("pilotlight", 2)]);
      const again = play(s, "play:3", "play:4");
      expect([page(again).energy, lost(again)]).toEqual([1, [2 * n("pilotlight", 2)]]);
    },
  },
  "energy-after": {
    says: "fact", shows: "Lantern Spark played with 2 energy, and with 1",
    run: () => {
      const gives = (energy: number) => flame(play(withEnergy(fight(["pilot", ...FILL]), energy), "play:1:e1"));
      expect([gives(2), gives(1)]).toEqual([n("pilot", 2), 0]);
    },
  },
  "spend-one": {
    says: "fact", shows: "the two cards that spend all but 1, with 1 energy and with 2",
    run: () => {
      const may = (energy: number) => legal(withEnergy(fight(["pour", "cupped", "fold"]), energy)).filter((k) => /^play:[12]/.test(k)).length;
      expect([may(1), may(2)]).toEqual([0, 2]);
    },
  },
  // ---- the lantern ------------------------------------------------------------------------------------------------------
  "win-energy": {
    says: "fact", shows: "a last foe felled by a card that costs 1, with 2 energy and with 1",
    run: () => expect([2, 1].map((energy) => won(energy, { last: "beam" }).last)).toEqual(["lit", "out"]),
  },
  "win-bleed": {
    says: "fact", shows: "a foe that bleeds out after a turn ended on 1, and on 2",
    run: () => {
      const after = (energy: number) => {
        const s = withEnergy(fight([...FILL, ...FILL], { room: "1_shore", foes: [3] }), energy);
        enc(s).enemies[0]!.statuses.bleeding = 3;
        return lanternOf(play(s, "endTurn:").run);
      };
      expect([after(1), after(2)]).toMatchObject([{ lit: 1, last: "lit" }, { lit: 0 }]);
    },
  },
  "win-miss": {
    says: "fact", shows: "three lights, a win with 2 energy, and then one with 1",
    run: () => {
      expect(won(2, { lit: 3 })).toMatchObject({ lit: 0, last: "out" });
      expect(won(1, { lit: 0 })).toMatchObject({ lit: 1, last: "lit" });
    },
  },
  "win-heals": {
    says: "fact", shows: "two lights, and a win with 2 energy left at 40 health",
    run: () => {
      const s = withEnergy(fight(["beam", ...FILL], { lit: 2, room: "1_shore", foes: [1] }), 3);
      s.run.hp = 40;
      const over = play(s, "play:1:e1").run;
      expect(lanternOf(over)).toMatchObject({ lit: 0, last: "out", healed: 6 });
      expect(over.hp).toBe(46 + AFTER);
    },
  },
  "beacon-takes": {
    says: "fact", shows: "the last fight of Act 1 won with two lights in the lantern, and 1 energy left",
    run: () => {
      const s = withEnergy(fight(["beam", ...FILL], { lit: 2, room: "1_quay", foes: [1] }), 2);
      const over = play(s, "play:1:e1").run;
      expect(lanternOf(over)).toMatchObject({ lit: 1, last: "given", gave: 6 });
      expect(over.maxHp - s.run.maxHp).toBe(6);
    },
  },
  "foes-dark": {
    says: "fact", shows: "the first fight of Act 2 with the lantern dark, and with one light",
    run: () => {
      const first = (lit: number) => page(fight(FILL, { room: "2_shore", lit })).enemies[0]!.statuses["grit"] ?? 0;
      expect([first(0), first(1)]).toEqual([5, 0]);
    },
  },
  "hand-dark": {
    says: "fact", shows: "the first hand of a fight of Act 2 with the lantern dark, and with one light",
    run: () => {
      const first = (lit: number) => page(fight([...FILL, ...FILL], { room: "2_shore", lit })).hand.length;
      expect([first(0), first(1)]).toEqual([4, 5]);
    },
  },
  "cover-dark": {
    says: "no", shows: "wins with 2 energy after Keep It Lit, dark and lit, and upgraded",
    run: () => {
      const after = (first: string, lit: number) => won(2, { first, lit }).lit;
      expect([after("cover", 0), after("cover", 2), after("cover+", 0), after("cover+", 2)]).toEqual([0, 2, 1, 3]);
    },
  },
  "lights-flame": {
    says: "no", shows: "Burn Both Ends with two lights: the Flame after it, and the lights after a win that would keep them",
    run: () => {
      const s = fight(["ends", "furnace", ...FILL], { lit: 2 });
      expect(flame(s)).toBe(flameOf(2));
      const one = play(s, "play:1");
      expect([flame(one), page(one).mech]).toMatchObject([flameOf(2), { wick: { lit: 1 } }]);
      const none = play(one, "play:2");
      expect([flame(none), page(none).mech]).toMatchObject([flameOf(2) + n("furnace") + n("furnace", 1), { wick: { lit: 0 } }]);
      expect(won(1, { first: "ends", lit: 2 }).lit).toBe(2);
    },
  },
  "rest-lantern": {
    says: "no", shows: "a rest with three lights in the lantern",
    run: () => {
      const s = play(withEnergy(fight(["firefly"], { room: "1_shore", foes: [1], lit: 2 }), 1), "play:1:e1");
      s.run.hp = 1;
      s.screen = { screen: "board" };
      rest({ game, state: s, log: createLog(false) });
      expect(s.run.hp).toBeGreaterThan(1);
      expect(lanternOf(s.run).lit).toBe(3);
    },
  },
  // ---- damage and Block --------------------------------------------------------------------------------------------------
  "flame-block": {
    says: "yes", shows: "Breakwater with Flame and without",
    run: () => {
      const deals = (lit: number) => lost(play(fight(["jetty", ...FILL], { lit }), "play:1:e1"))[0]!;
      expect(deals(2) - deals(0)).toBe(flameOf(2));
    },
  },
  "flame-power": {
    says: "no", shows: "a Pilot Light with the Flame of three lights, beside a card's hit",
    run: () => {
      const s = play(fight(["pilotlight", "fold", "firefly", ...FILL], { lit: 3 }), "play:1", "play:2");
      expect([flame(s), lost(s)]).toEqual([flameOf(3), [n("pilotlight", 2)]]);
      expect(lost(play(s, "play:3:e1"))).toEqual([n("pilotlight", 2) + n("firefly") + flameOf(3)]);
    },
  },
  "flame-bleed": {
    says: "no", shows: "a foe with 4 Bleeding through a turn's end, with Flame and Exposed about and without",
    run: () => {
      const bleeds = (lit: number, exposed: number) => {
        const s = quiet(fight([...FILL, ...FILL], { lit }));
        Object.assign(enc(s).enemies[0]!.statuses, { bleeding: 4, exposed });
        return lost(play(s, "endTurn:"));
      };
      expect([bleeds(0, 0), bleeds(3, 2)]).toEqual([[4], [4]]);
    },
  },
  "flame-next": {
    says: "yes", shows: "Ripples set with no Flame, the turn ended on 1 and on 2",
    run: () => {
      const lands = (energy: number) => lost(play(quiet(withEnergy(play(fight(["ripples", ...FILL, ...FILL]), "play:1"), energy)), "endTurn:"));
      expect([lands(1), lands(2)]).toEqual([[2 * n("ripples") + spark], [2 * n("ripples")]]);
    },
  },
  "flame-gone": {
    says: "fact", shows: "Flame gained in a fight that is won, and the next fight after it with a light and without",
    run: () => {
      const next = (energy: number) => {
        const s = play(fight(["match", "firefly", ...FILL], { room: "1_shore", foes: [1] }), "play:1");
        expect(flame(s)).toBeGreaterThan(carry);
        return flame(begin(play(withEnergy(s, energy), "play:2:e1"), "1_beacon"));
      };
      expect([next(1), next(2)]).toEqual([carry, 0]);
    },
  },
  "flame-own": {
    says: "no", shows: "Lantern Spark with 1 energy left, and a Firefly after it",
    run: () => {
      const s = play(withEnergy(fight(["pilot", "firefly", ...FILL]), 2), "play:1:e1");
      expect([lost(s), flame(s)]).toEqual([[n("pilot")], n("pilot", 2)]);
      expect(lost(play(s, "play:2:e1"))).toEqual([n("pilot") + n("firefly") + n("pilot", 2)]);
    },
  },
  "block-own": {
    says: "yes", shows: "Breakwater with no Block before it",
    run: () => {
      const s = play(fight(["jetty", ...FILL]), "play:1:e1");
      expect([lost(s), page(s).block]).toEqual([[n("jetty")], n("jetty")]);
    },
  },
  "block-kept": {
    says: "no", shows: "Block after Shell Bash, after Sea Wall at the end of a turn, and after Break the Dam",
    run: () => {
      const s = fight(["fold", "shellback", "wall", "breakers", "still", ...FILL]);
      enc(s).player.energy = 9;
      const shell = play(s, "play:1", "play:2:e1");
      expect([page(shell).block, lost(shell)]).toEqual([n("fold"), [n("shellback") + n("fold")]]);
      const wall = play(shell, "play:3");
      // Dead Calm keeps the Block through the turn's end, so what Sea Wall left of it is still there.
      const calm = play(wall, "play:5");
      const block = page(calm).block;
      const next = play(calm, "endTurn:");
      expect(lost(next)[0]! - lost(wall)[0]!).toBe(block);
      expect(page(next).block).toBe(block);
      expect(page(play(shell, "play:4")).block).toBe(0);
    },
  },
  "block-next": {
    says: "fact", shows: "the Block at the start of the turn after a Cocoon, a Life Raft and a Dead Calm",
    run: () => {
      const next = (first: string) => {
        const s = play(quiet(withEnergy(fight([first, "fold", ...FILL, ...FILL]), 9)), "play:1", "play:2");
        return [page(s).block, page(play(s, "endTurn:")).block];
      };
      expect(next("fold")).toEqual([2 * n("fold"), 0]);
      for (const keeps of ["raft", "still"]) { const [had, has] = next(keeps); expect([keeps, has]).toEqual([keeps, had]); }
      // No other card of the pool keeps what is there.
      const keep = Object.values(game.content.cards).filter((c) => /\bBlock stays?\b|Block stay for/.test(cardTextAt({ game, combat: null }, c, 0))).map((c) => c.id);
      expect(keep.sort()).toEqual([cardKey("raft"), cardKey("still")].sort());
    },
  },
  "end-order": {
    says: "fact", shows: "a turn ended against two foes that bleed: each foe's bleeding and its attack, in the order they come",
    run: () => {
      const s = fight([...FILL, ...FILL], { room: "1_pier", foes: [40, 40] });
      for (const e of enc(s).enemies) e.statuses.bleeding = 2;
      const ended = step(game, s, legalAction(game, s, "endTurn:")!.action);
      if (!ended.ok) throw new Error(ended.rejected.reason);
      const seen: string[] = [];
      const read = (x: unknown): void => {
        const e = x as { readonly label?: string; readonly children?: readonly unknown[]; readonly e?: string; readonly cause?: string; readonly attack?: boolean };
        if (e.children !== undefined && e.label !== undefined) seen.push(e.label);
        if (e.cause === "bleeding") seen.push("bleeds");
        if (e.e === "hit" && e.attack === true) seen.push("hits");
        e.children?.forEach(read);
      };
      ended.events.filter((b) => b.block === "enemyTurn").forEach((b) => b.children.forEach(read));
      const [left, right] = page(s).enemies.map((e) => e.name);
      expect(seen).toEqual([left, "bleeds", "hits", right, "bleeds", "hits"]);
    },
  },
  "end-anchor": {
    says: "yes", shows: "a foe's attack on the turn the wick lights, with Wall of Light and without",
    run: () => {
      const hurt = (first: string) => {
        const s = withEnergy(play(fight([first, ...FILL, ...FILL], { room: "1_shore" }), "play:1"), 1);
        const intent = enc(s).enemies[0]!.intent!;
        const before = s.run.hp;
        expect(intent).toBeDefined();
        enc(s).enemies[0]!.statuses.grit = 20;
        // What the foe takes, with the Block that stood before the turn ended put back.
        return before - play(s, "endTurn:").run.hp + page(s).block;
      };
      expect(hurt("dust") - hurt("anchor")).toBe(n("anchor"));
    },
  },
  // ---- burning ----------------------------------------------------------------------------------------------------------
  "burn-boat": {
    says: "no", shows: "Paper Boat played, and Paper Boat burned by Kindling",
    run: () => {
      const s = fight(["boat", "kindling", "fold", ...FILL, ...FILL]);
      const played = play(s, "play:1");
      expect([page(played).hand.length, page(played).block, page(played).discard.map((c) => c.name)]).toEqual([DRAW - 1, n("boat"), ["Paper Boat"]]);
      const burned = play(s, "play:2", "chooseCard:1");
      expect(page(burned).hand.length).toBe(DRAW - 2 + n("boat", 1) + n("kindling"));
      expect(page(burned).block).toBe(0);
    },
  },
  "burn-soot": {
    says: "no", shows: "Soot burned by Kindling in a fight that is then won",
    run: () => {
      const s = play(fight(["kindling", "soot", "firefly", ...FILL], { room: "1_shore", foes: [1] }), "play:1", "chooseCard:2");
      expect(page(s).exhausted.map((c) => c.name)).toContain("Soot");
      expect(Object.values(play(s, "play:3:e1").run.deck).map((c) => c.card)).toContain(cardKey("soot"));
    },
  },
  "burn-power": {
    says: "no", shows: "a Power and a Cocoon played under Burn the Boats",
    run: () => {
      const s = play(fight(["boats", "smoulder", "fold", ...FILL]), "play:1", "play:2", "play:3");
      expect([powers(s), page(s).exhausted.map((c) => c.name)]).toEqual([["Burn the Boats", "Smoulder"], ["Cocoon"]]);
    },
  },
  "burn-back": {
    says: "yes", shows: "the same card burned in a fight that is then won, and at a shop",
    run: () => {
      const inDeck = (s: GameState) => Object.values(s.run.deck).filter((c) => c.card === cardKey("fold")).length;
      const s = fight(["kindling", "fold", "firefly", "beam"], { room: "1_shore", foes: [1] });
      expect(inDeck(play(s, "play:1", "chooseCard:2", "play:3:e1"))).toBe(inDeck(s));
      const at = atShop();
      const key = observe(game, at).legal.map((l) => l.key).find((k) => k.startsWith("removeCard:"))!;
      const uid = Number(key.split(":")[1]);
      const card = at.run.deck[uid as never]!.card;
      const count = (x: GameState) => Object.values(x.run.deck).filter((c) => c.card === card).length;
      expect(count(act(at, key))).toBe(count(at) - 1);
    },
  },
  // ---- marks --------------------------------------------------------------------------------------------------------------
  "mark-twice": {
    says: "no", shows: "Salt the Wound with 1 energy left under Feeding Frenzy, and Easy Target with its two kinds",
    run: () => {
      const s = play(fight(["shoal", "salt", "buoy", ...FILL]), "play:1", "play:2:e1");
      expect(marks(s)["bleeding"]).toBe(n("shoal") + n("salt") + n("salt", 2));
      expect(lost(s)).toEqual([n("shoal", 1)]);
      expect(lost(play(withEnergy(s, 1), "play:3:e1"))).toEqual([3 * n("shoal", 1)]);
    },
  },
  "mark-own": {
    says: "yes", shows: "Easy Target on a foe with no marks, and on one that is Shaken",
    run: () => {
      const draws = (shaken: number) => {
        const s = fight(["buoy", ...FILL, ...FILL, ...FILL]);
        enc(s).enemies[0]!.statuses.shaken = shaken;
        return page(play(s, "play:1:e1")).hand.length - (DRAW - 1);
      };
      expect([draws(0), draws(1)]).toEqual([2, 3]);
    },
  },
  "exposed-long": {
    says: "fact", shows: "Exposed put on by a card: the stacks left as each turn after it starts",
    run: () => {
      const starts = (stacks: number) => {
        let s = quiet(play(fight(["buoy", ...FILL, ...FILL, ...FILL, ...FILL]), "play:1:e1"));
        enc(s).enemies[0]!.statuses.exposed = stacks;
        const seen: number[] = [];
        for (let i = 0; i < 3; i++) { s = quiet(play(s, "endTurn:")); seen.push(marks(s)["exposed"] ?? 0); }
        return seen;
      };
      expect([starts(1), starts(2)]).toEqual([[1, 0, 0], [2, 1, 0]]);
    },
  },
  "exposed-shaken": {
    says: "fact", shows: "a hit on a foe that is Exposed, and an attack by one that is Shaken",
    run: () => {
      const hit = (exposed: number) => { const s = fight(["firefly", ...FILL]); enc(s).enemies[0]!.statuses.exposed = exposed; return lost(play(s, "play:1:e1"))[0]!; };
      expect(hit(1)).toBe(Math.floor(hit(0) * 1.5));
      const hurt = (shaken: number) => { const s = fight([...FILL, ...FILL], { room: "1_shore" }); enc(s).enemies[0]!.statuses.shaken = shaken; return s.run.hp - play(s, "endTurn:").run.hp; };
      expect(hurt(0)).toBeGreaterThan(0);
      expect(hurt(1)).toBe(Math.floor((hurt(0) * 2) / 3));
    },
  },
  "power-twice": {
    says: "yes", shows: "two Pilot Lights as the energy comes to 1",
    run: () => {
      const s = play(withEnergy(fight(["pilotlight", "pilotlight", "fold", ...FILL]), 4), "play:1", "play:2", "play:3");
      expect([powers(s), lost(s)]).toEqual([["Pilot Light", "Pilot Light"], [2 * n("pilotlight", 2)]]);
    },
  },
  "lost-marks": {
    says: "yes", shows: "a foe with all three marks through a turn in which Hush takes its move",
    run: () => {
      const s = withEnergy(fight(["hush", ...FILL, ...FILL], { room: "1_shore" }), 5);
      Object.assign(enc(s).enemies[0]!.statuses, { bleeding: 3, exposed: 2, shaken: 2 });
      const next = play(s, "play:1:e1", "endTurn:");
      expect(next.run.hp).toBe(s.run.hp);
      expect([marks(next), lost(next)]).toEqual([{ bleeding: 2, exposed: 1, shaken: 1 }, [3]]);
    },
  },
  // ---- cost, staying, twice, later ----------------------------------------------------------------------------------------
  "stays-cost": {
    says: "no", shows: "Groundswell kept two turns, played, and drawn again",
    run: () => {
      const full = game.content.cards[cardKey("groundswell")]! as unknown as { base: { cost: number } };
      let s = quiet(fight(["groundswell", "fold", "fold", "fold", "fold"]));
      for (let i = 0; i < 2; i++) s = quiet(play(s, "endTurn:"));
      expect(costs(s, "Groundswell")).toBe(full.base.cost - 2);
      s = quiet(play(s, "play:1", "endTurn:"));
      expect(costs(s, "Groundswell")).toBe(full.base.cost);
    },
  },
  "free-made": {
    says: "yes", shows: "a Cocoon under Moth Dance, paid for, and free under Burn the Boats",
    run: () => {
      const paid = play(withEnergy(fight(["dance", "fold", ...FILL]), 9), "play:1", "play:2");
      expect(lost(paid)).toEqual([0]);
      const s = play(withEnergy(fight(["dance", "boats", "fold", ...FILL]), 9), "play:1", "play:2");
      // Moth Dance answers the free card, and Burn the Boats the card that burns.
      expect(lost(play(s, "play:3"))[0]! - lost(s)[0]!).toBe(n("dance", 1) + n("boats"));
    },
  },
  "free-spend": {
    says: "yes", shows: "Cupped Hands under Moth Dance",
    run: () => expect(lost(play(withEnergy(fight(["dance", "cupped", ...FILL]), 5), "play:1", "play:2"))).toEqual([n("dance", 1)]),
  },
  "later-block": {
    says: "no", shows: "Hold On Tight's two lots of Block over a turn",
    run: () => {
      const s = play(quiet(fight(["mooring", ...FILL, ...FILL])), "play:1");
      expect([page(s).block, page(play(s, "endTurn:")).block]).toEqual([n("mooring"), n("mooring", 1)]);
    },
  },
  "stays-firefly": {
    says: "no", shows: "Fireflies made, and the hand Dead Calm keeps after the turn",
    run: () => {
      const s = play(withEnergy(fight(["openjar", "still", ...FILL, ...FILL]), 9), "play:1");
      expect(hand(s)).toContain("Firefly");
      const next = play(s, "play:2", "endTurn:");
      expect(hand(next)).not.toContain("Firefly");
      expect(hand(next).length).toBe(3 + DRAW);
    },
  },
  "twice-own": {
    says: "yes", shows: "Twin Stars and then Breakwater",
    run: () => {
      const s = play(fight(["twins", "jetty", ...FILL]), "play:1", "play:2:e1");
      expect([lost(s), page(s).block]).toEqual([[n("jetty") + 2 * n("jetty")], 2 * n("jetty")]);
    },
  },
};

function act(state: GameState, key: string): GameState {
  const entry = legalAction(game, state, key);
  if (!entry) throw new Error(`No ${key} among ${observe(game, state).legal.map((l) => l.key).join(", ")}`);
  const result = step(game, state, entry.action);
  if (!result.ok) throw new Error(result.rejected.reason);
  return result.state;
}
/** A run at the first shop of a chart, with gold. */
function atShop(): GameState {
  for (let i = 1; i <= 200; i++) {
    const state = act(newRun(game, { seed: seed(i), difficulty: "regular" }), "leaveRelic");
    const map = makeMap(game, state.run, 1);
    const shop = map.stops.find((s) => s.kind === "shop");
    const before = map.stops.find((s) => shop !== undefined && s.kind === "fight" && s.to.includes(shop.id));
    if (shop === undefined || before === undefined) continue;
    state.run.gold = 500;
    state.run.map = { ...map, at: before.id, taken: [before.id] };
    return act(state, `travel:${shop.id}`);
  }
  throw new Error("no chart has a shop");
}

const asked = Object.entries(QUESTIONS).flatMap(([on, qs]) => qs.map((q) => ({ on, ...q })));
/** The way an answer goes, by its first word. */
const saysOf = (a: string): Proof["says"] => (/^Yes\b/.test(a) ? "yes" : /^No\b/.test(a) ? "no" : "fact");

describe("the questions a page answers, each answer played", () => {
  it("each question has one id, one proof, and each proof a question", () => {
    const ids = asked.map((x) => x.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i), "ids given twice").toEqual([]);
    expect(ids.filter((id) => !(id in PROOFS)), "questions with no proof").toEqual([]);
    expect(Object.keys(PROOFS).filter((id) => !ids.includes(id)), "proofs of no question").toEqual([]);
  });

  for (const { on, id, q, a } of asked) {
    const proof = PROOFS[id];
    if (proof === undefined) continue;
    it(`${on} ${id}: ${q} ${a}`, () => {
      expect(proof.says, "the way the answer goes").toBe(saysOf(a));
      proof.run();
    });
  }
});
