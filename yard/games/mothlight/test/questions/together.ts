// The proofs of what happens when two cards, or a card and a rule, meet. They are written with test/helpers/proof.ts.

import { expect } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { newRun, seed } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { WickView } from "../../mechanics/wick.ts";
import { roadOf } from "../../mechanics/road.ts";
import { flameOf, lanternOf, wickOf } from "../../mechanics/wick.ts";
import type { Proofs } from "../helpers/proof.ts";
import { DRAW, ENERGY, FILL, energyOf, n } from "../helpers/proof.ts";
import type { Setup } from "../table.ts";
import { begin, costs, enc, fight, flame, hand, legal, lost, marks, page, play, quiet, says, withEnergy } from "../table.ts";

/** Three foes whose one rule is how hard they hit. */
const THREE = "1_nets";
const LIT = flameOf(1);
const blockOf = (s: GameState): number => page(s).block;
const burnedNames = (s: GameState): string[] => page(s).exhausted.map((c) => c.name);
/** How often you have come to 1 energy this turn. */
const caught = (s: GameState): number => (page(s).mech as unknown as { readonly wick: WickView }).wick.caught;
/** What these plays take from the first foe, or from that one. */
const took = (s: GameState, keys: readonly string[], i = 0): number => lost(play(s, ...keys))[i]! - lost(s)[i]!;
const end = (s: GameState): GameState => play(s, "endTurn:");
/** What the turn's end and the next one's start take from the first foe, which makes no move. */
const lands = (s: GameState): number => lost(end(quiet(s)))[0]! - lost(s)[0]!;
/** The uids of the Fireflies in the hand. */
const flies = (s: GameState): number[] => page(s).hand.filter((c) => c.name === "Firefly").map((c) => c.uid);
/** The lantern after a fight won with a Firefly on this much energy, these cards played before it. */
function won(first: readonly string[], energy: number, set: Setup = {}) {
  let s = withEnergy(fight([...first, "firefly", ...FILL], { room: "1_shore", foes: [1], ...set }), 9);
  first.forEach((_, i) => { s = play(s, `play:${i + 1}`); });
  return lanternOf(play(withEnergy(s, energy), `play:${first.length + 1}:e1`).run);
}
/** The health you lose as this turn ends, up to the start of the next. */
const hurt = (s: GameState): number => s.run.hp - end(s).run.hp;

export const PROOFS: Proofs = {
  // ---- what happens twice ------------------------------------------------------------------------------------------------
  "twins-two": {
    says: "no", shows: "three Fireflies after one Twin Stars and after two, and a third card of a turn with a Twin Stars before it",
    run: () => {
      const one = play(fight(["twins", "firefly", "firefly", "firefly", ...FILL]), "play:1");
      expect([["play:2:e1"], ["play:2:e1", "play:3:e1"]].map((k) => took(one, k))).toEqual([2 * n("firefly"), 3 * n("firefly")]);
      const two = play(fight(["twins", "twins", "firefly", "firefly", "firefly", ...FILL]), "play:1", "play:2");
      expect([["play:3:e1"], ["play:3:e1", "play:4:e1"], ["play:3:e1", "play:4:e1", "play:5:e1"]].map((k) => took(two, k))).toEqual([2, 4, 5].map((k) => k * n("firefly")));
      // Every Third Wave doubles the first Firefly, and Twin Stars waits for the second.
      const third = play(fight(["third", "twins", "firefly", "firefly", ...FILL]), "play:1", "play:2");
      expect([took(third, ["play:3:e1"]), took(third, ["play:3:e1", "play:4:e1"])]).toEqual([2 * n("firefly"), 4 * n("firefly")]);
    },
  },
  "twice-later": {
    says: "yes", shows: "Dusk Oil alone and after Twin Stars: the Block now, and the energy of the next turn",
    run: () => {
      const s = quiet(fight(["twins", "dusk", ...FILL, ...FILL]));
      const gives = (...keys: string[]) => { const x = play(s, ...keys); return [blockOf(x), enc(x).delayed.length, energyOf(end(x)) - ENERGY]; };
      expect([gives("play:2"), gives("play:1", "play:2")]).toEqual([[n("dusk"), 1, n("dusk", 1)], [2 * n("dusk"), 2, 2 * n("dusk", 1)]]);
    },
  },
  "letters-twice": {
    says: "yes", shows: "Letters Home alone and after Twin Stars, and Paper Boat after Twin Stars where every card burns",
    run: () => {
      const s = fight(["twins", "letters", ...FILL, ...FILL]);
      const gives = (...keys: string[]) => { const x = play(s, ...keys); return [flame(x), page(x).hand.length - (DRAW - keys.length), burnedNames(x).filter((c) => c === "Letters Home").length]; };
      expect([gives("play:2"), gives("play:1", "play:2")]).toEqual([[n("letters"), 1, 1], [2 * n("letters"), 2, 1]]);
      const boat = play(fight(["boats", "twins", "boat", ...FILL, ...FILL]), "play:1", "play:2");
      expect(page(play(boat, "play:3")).hand.length - (page(boat).hand.length - 1)).toBe(2 * n("boat", 1));
    },
  },
  "letters-played": {
    says: "yes", shows: "Letters Home played, and burned by Kindling",
    run: () => {
      const s = fight(["letters", "kindling", ...FILL, ...FILL]), played = play(s, "play:1");
      expect([flame(played), page(played).hand.length, energyOf(played), burnedNames(played)]).toEqual([n("letters"), DRAW, ENERGY - costs(s, "Letters Home")!, ["Letters Home"]]);
      expect(costs(s, "Letters Home")).toBeGreaterThan(0);
      const burned = play(s, "play:2", "chooseCard:1");
      expect([flame(burned), energyOf(burned)]).toEqual([n("letters"), ENERGY]);
    },
  },
  "pour-twice": {
    says: "no", shows: "Pour the Oil and Cupped Hands with 4 energy, alone and after Twin Stars, which is used up",
    run: () => {
      const s = withEnergy(fight(["twins", "pour", "cupped", "firefly", ...FILL]), 4);
      const gives = (...keys: string[]) => { const x = play(s, ...keys); return [flame(x), blockOf(x), energyOf(x)]; };
      expect(gives("play:2")).toEqual([3 * n("pour", 1), 3 * n("pour", 2), 1]);
      expect(gives("play:1", "play:2")).toEqual(gives("play:2"));
      expect(gives("play:3")).toEqual([0, 3 * n("cupped", 1), 1]);
      expect(gives("play:1", "play:3")).toEqual(gives("play:3"));
      expect(took(play(s, "play:1", "play:3"), ["play:4:e1"])).toBe(n("firefly"));
    },
  },
  "shoal-twice": {
    says: "yes", shows: "Salt Spray under Feeding Frenzy, alone, after Twin Stars, and as the third card of a turn",
    run: () => {
      const s = play(withEnergy(fight(["shoal", "twins", "salt", ...FILL]), 9), "play:1");
      expect([took(s, ["play:3:e1"]), took(s, ["play:2", "play:3:e1"])]).toEqual([n("shoal", 1), 2 * n("shoal", 1)]);
      const third = play(withEnergy(fight(["third", "shoal", "salt", ...FILL]), 9), "play:1", "play:2");
      expect(took(third, ["play:3:e1"])).toBe(2 * n("shoal", 1));
    },
  },
  "third-counts": {
    says: "yes", shows: "Fireflies after Every Third Wave played as the first card of a turn, and as the second",
    run: () => {
      const cards = ["third", "fold", "firefly", "firefly", ...FILL], each = (s: GameState) => [took(s, ["play:3:e1"]), took(s, ["play:3:e1", "play:4:e1"])];
      const first = play(fight(cards), "play:1"), second = play(fight(cards), "play:2", "play:1");
      expect(each(second)).toEqual([2 * n("firefly"), 3 * n("firefly")]);
      expect(each(first)).toEqual([n("firefly"), 3 * n("firefly")]);
    },
  },
  // ---- burning -----------------------------------------------------------------------------------------------------------
  "boats-boat": {
    says: "yes", shows: "Paper Boat played with Burn the Boats in play, and without",
    run: () => {
      const s = fight(["boats", "boat", ...FILL, ...FILL]), under = play(s, "play:1");
      const gives = (x: GameState) => { const y = play(x, "play:2"); return [blockOf(y), page(y).hand.length - (page(x).hand.length - 1), lost(y)[0]! - lost(x)[0]!]; };
      expect([gives(s), gives(under)]).toEqual([[n("boat"), 0, 0], [n("boat"), n("boat", 1), n("boats")]]);
    },
  },
  "tinder-own": {
    says: "yes", shows: "Tinderbox played on a Cocoon, on a Firefly, and Wing Dust played with it in play and without",
    run: () => {
      const s = fight(["tinder", "dust", "firefly", "fold", "fold", ...FILL, ...FILL]);
      const holds = (burns: number) => page(play(s, "play:1", `chooseCard:${burns}`)).hand.length - (DRAW - 2);
      expect([holds(4), holds(3)]).toEqual([1, 0]);
      const box = play(s, "play:1", "chooseCard:4"), drew = (x: GameState) => page(play(x, "play:2")).hand.length - (page(x).hand.length - 1);
      expect(drew(withEnergy(box, 2)) - drew(withEnergy(s, 2))).toBe(1);
    },
  },
  "grate-firefly": {
    says: "yes", shows: "a turn ended with an Ember Grate, four Cocoons and a card that stays in the hand, with three Fireflies beside them and without",
    run: () => {
      const s = withEnergy(fight(["openjar", "letters", "fold", "fold", "fold", ...FILL, ...FILL], { relics: ["grate"] }), 3), made = play(s, "play:1");
      const gives = (x: GameState) => { const y = end(quiet(withEnergy(x, 0))); return [flame(y), burnedNames(y).filter((c) => c === "Firefly").length, hand(y).includes("Letters Home")]; };
      expect(page(made).hand).toHaveLength(4 + n("openjar", 1));
      // Letters Home stays, and Open the Jar burns where it wasn't played.
      expect([gives(structuredClone(s)), gives(made)]).toEqual([[4, 0, true], [3 + n("openjar", 1), n("openjar", 1), true]]);
    },
  },
  "driftwood-flame": {
    says: "yes", shows: "Driftwood burned by Kindling before three foes, with the Flame of one light and with none",
    run: () => {
      const burned = (lit: number) => lost(play(fight(["driftwood", "kindling", ...FILL, ...FILL], { room: THREE, lit }), "play:2", "chooseCard:1"));
      expect([burned(0), burned(1)]).toEqual([0, LIT].map((k) => [1, 2, 3].map(() => n("driftwood", 2) + k)));
    },
  },
  "burn-played": {
    says: "no", shows: "Echo Chamber, Slipstream and Comet Tail after Kindling burned a Cocoon, and after a Cocoon played",
    run: () => {
      const s = withEnergy(fight(["kindling", "fold", "echo", "stream", "comet", ...FILL, ...FILL]), 9);
      const burned = play(s, "play:1", "chooseCard:2"), played = play(s, "play:2", "play:1", "chooseCard:3");
      expect(took(burned, ["play:3:e1"])).toBe(n("echo"));
      expect([costs(s, "Slipstream"), costs(burned, "Slipstream"), costs(played, "Slipstream")]).toEqual([4, 3, 2]);
      expect([lands(withEnergy(play(burned, "play:5"), 0)), lands(withEnergy(play(played, "play:5"), 0))]).toEqual([2 * n("comet", 1), 3 * n("comet", 1)]);
    },
  },
  // ---- the wick and energy -----------------------------------------------------------------------------------------------
  "smoulder-both": {
    says: "yes", shows: "a Pilot Light as the energy goes from 2 to 1 and to 0, with Smoulder in play and without",
    run: () => {
      const s = play(withEnergy(fight(["pilotlight", "smoulder", "fold", "fold", ...FILL]), 9), "play:1");
      const down = (x: GameState) => ["play:3", "play:4"].map((_, i, keys) => { const y = play(withEnergy(x, 2), ...keys.slice(0, i + 1)); return [energyOf(y), caught(y), lost(y)[0]]; });
      expect(down(s)).toEqual([[1, 1, n("pilotlight", 2)], [0, 1, n("pilotlight", 2)]]);
      expect(down(play(s, "play:2"))).toEqual([[1, 1, n("pilotlight", 2)], [0, 2, 2 * n("pilotlight", 2)]]);
    },
  },
  "smoulder-zero": {
    says: "yes", shows: "Low Flight down to 0 energy and to 1, and Candle Stub at 0, with Smoulder in play",
    run: () => {
      const s = play(fight(["smoulder", "swoop", "stump", ...FILL]), "play:1");
      expect([1, 2].map((e) => took(withEnergy(s, e), ["play:2:e1"]))).toEqual([2 * n("swoop"), n("swoop")]);
      expect(energyOf(play(withEnergy(s, 0), "play:3"))).toBe(n("stump", 1));
      expect(energyOf(play(withEnergy(s, 1), "play:3"))).toBe(1);
    },
  },
  "everlamp-order": {
    says: "no", shows: "Lantern Spark down to 1 energy with Everburning Lamp in play, and without",
    run: () => {
      const s = withEnergy(fight(["everlamp", "pilot", ...FILL, ...FILL]), 9), lamp = play(s, "play:1");
      const gives = (x: GameState) => { const y = play(withEnergy(x, 2), "play:2:e1"); return [flame(y) - flame(x), energyOf(y), page(y).exhausted.length]; };
      expect([gives(s), gives(lamp)]).toEqual([[n("pilot", 2), 1, 0], [n("pilot", 2), 2, 1]]);
    },
  },
  "catch-free": {
    says: "no", shows: "a Firefly at 1 energy under Pilot Light, and a Cocoon that brings the energy to 1",
    run: () => {
      const s = play(fight(["pilotlight", "firefly", "fold", ...FILL]), "play:1");
      const free = play(withEnergy(structuredClone(s), 1), "play:2:e1"), paid = play(withEnergy(s, 2), "play:3");
      expect([energyOf(free), caught(free), lost(free)]).toEqual([1, 0, [n("firefly")]]);
      expect([energyOf(paid), caught(paid), lost(paid)]).toEqual([1, 1, [n("pilotlight", 2)]]);
    },
  },
  // ---- the lantern -------------------------------------------------------------------------------------------------------
  "furnace-win": {
    says: "yes", shows: "fights won on 1 energy and on 2 after White Flame put out three lights",
    run: () => {
      expect(won(["furnace"], 1, { lit: 3 })).toMatchObject({ lit: 1, last: "lit" });
      expect(won(["furnace"], 2, { lit: 3 }).lit).toBe(0);
      expect(won(["dust"], 1, { lit: 3 }).lit).toBe(4);
    },
  },
  "match-dark": {
    says: "yes", shows: "Strike a Match with two lights and with one, alone, after White Flame, and after Burn Both Ends",
    run: () => {
      const gives = (first: string | null, lit: number) => {
        const s = fight([first ?? "fold", "match", ...FILL, ...FILL], { lit }), x = first === null ? s : play(s, "play:1");
        return flame(play(x, "play:2")) - flame(x);
      };
      expect([gives(null, 2), gives("furnace", 2), gives("ends", 2), gives("ends", 1)]).toEqual([n("match"), n("match", 1), n("match"), n("match", 1)]);
    },
  },
  "leftlight-lantern": {
    says: "fact", shows: "fights won with two lights on 0, 1 and 3 energy, with the card held, with it held upgraded and with it played",
    run: () => {
      const after = (key: string, energy: number, ...first: string[]) => {
        const s = withEnergy(fight([key, "firefly", ...FILL], { room: "1_shore", foes: [1], lit: 2 }), 9);
        return lanternOf(play(withEnergy(first.length === 0 ? s : play(s, ...first), energy), "play:2:e1").run).lit;
      };
      expect([0, 1, 3].map((e) => after("leftlight", e))).toEqual([0, 3, 0]);
      expect([0, 1, 3].map((e) => after("leftlight+", e))).toEqual([0, 3, 3]);
      expect(after("leftlight+", 3, "play:1")).toBe(0);
    },
  },
  "leftlight-two": {
    says: "no", shows: "the Flame of the next fight after a win on 3 energy with one held, with two and with none",
    run: () => {
      const next = (...held: string[]) => {
        const { run } = play(withEnergy(fight(["firefly", ...held, ...FILL], { room: "1_shore", foes: [1] }), 3), "play:1:e1");
        return roadOf(run).omens.map((o) => o.you?.flame);
      };
      expect([next(), next("leftlight"), next("leftlight", "leftlight")]).toEqual([[], [3 * n("leftlight", 1)], [3 * n("leftlight", 1)]]);
    },
  },
  "bow-counted": {
    says: "fact", shows: "the wave left by a blow with 6 Flame on an Exposed foe, breaking over foes with none, with Block and Exposed",
    run: () => {
      const blow = fight(["bow", ...FILL], { room: "1_shore", foes: [5] });
      Object.assign(enc(blow).player.statuses, { grit: 6 });
      Object.assign(enc(blow).enemies[0]!.statuses, { exposed: 1 });
      const won = play(blow, "play:1:e1"), left = Math.floor((n("bow") + 6) * 1.5) - 5;
      expect(roadOf(won.run).omens.map((o) => o.foes?.hit)).toEqual([left]);
      const next = begin({ ...structuredClone(won), screen: { screen: "board" } } as never, "2_deep");
      expect(lost(next)[0]).toBe(left);
    },
  },
  "bow-wins": {
    says: "fact", shows: "the next stop met with a wave that fells everyone, with two lights and with none",
    run: () => {
      for (const lit of [0, 2]) {
        const s = play(newRun(game, { seed: seed(1), difficulty: "hard" }), "leaveRelic"), wick = s.run.mech!["wick"] as Record<string, unknown>;
        s.run.mech = { ...s.run.mech, wick: { ...wick, lit, last: lit > 0 ? "lit" : "dark", road: { ...roadOf(s.run), omens: [{ fights: 1, foes: { hit: 9999 }, from: "Bow Wave", act: 1 }] } } } as never;
        const next = play(s, legal(s).find((k) => k.startsWith("travel:"))!);
        expect([next.screen.screen === "encounter", lanternOf(next.run).lit]).toEqual([false, lit]);
      }
    },
  },
  "drink-price": {
    says: "no", shows: "the words on it after two sips of one and one of another, and the turn after",
    run: () => {
      const s = fight(["drink", "drink", "fold", "fold", "fold"], { room: "1_shore", foes: [400] }), price = (of: GameState): number => Number(/Lose (\d+) Flame/.exec(says(of, "Drink the Lamp Dry"))![1]);
      enc(s).player.statuses.grit = 40;
      const drunk = play(quiet(s), "play:1", "play:1", "play:2");
      expect([price(s), price(drunk)]).toEqual([n("drink"), n("drink") + 3]);
      expect(price(end(drunk))).toBe(n("drink"));
    },
  },
  "owe-more": {
    says: "yes", shows: "the energy of the next turn with Dusk Oil played before it and after it",
    run: () => {
      for (const order of [["play:1", "play:2"], ["play:2", "play:1"]]) expect(enc(play(quiet(withEnergy(fight(["owe", "dusk", ...FILL]), 3)), ...order, "endTurn:")).player.energy).toBe(1 + n("dusk", 1));
    },
  },
  "owe-wins": {
    says: "no", shows: "the energy the next fight starts with after a win in the same turn",
    run: () => {
      const won = play(fight(["owe", "firefly", ...FILL], { room: "1_shore", foes: [1] }), "play:1", "play:2:e1");
      const start = (s: GameState): number => enc(begin({ ...structuredClone(s), screen: { screen: "board" } } as never, "1_pier")).player.energy;
      expect(start(won)).toBe(enc(fight(FILL, { room: "1_pier" })).player.energy);
    },
  },
  "blowout-which": {
    says: "fact", shows: "the health and the misses left after each turn against three foes that strike, with three lights put out and Block up",
    run: () => {
      const s = play(withEnergy(fight(["blowout", ...FILL, ...FILL, ...FILL], { room: THREE, lit: 3 }), 9), "play:1", "play:2"), misses = (of: GameState): number => wickOf(page(of))!.misses;
      expect(misses(s)).toBe(3);
      let now = s, spent = 0;
      for (let turn = 0; turn < 6 && misses(now) > 0; turn++) {
        const blows = page(now).enemies.flatMap((e) => e.intent?.parts ?? []).reduce((sum, p) => sum + (p.part === "hit" ? p.hits : 0), 0), next = play(now, "endTurn:");
        spent = Math.min(misses(now), blows);
        expect(misses(now) - misses(next)).toBe(spent);
        if (blows <= misses(now)) expect(next.run.hp).toBe(now.run.hp);
        now = next;
      }
      expect(misses(now)).toBe(0);
    },
  },
  "toflame-own-hit": {
    says: "yes", shows: "the card on a foe with 6 Flame and on one with none, and a Firefly after it",
    run: () => {
      const on = (grit: number) => {
        const s = fight(["toflame", "firefly", ...FILL], { room: "1_shore" });
        enc(s).enemies[0]!.statuses.grit = grit;
        return s;
      };
      const [bright, dim] = [play(on(6), "play:1:e1"), play(on(0), "play:1:e1")];
      expect([lost(bright), lost(dim)]).toEqual([[n("toflame") + 6], [n("toflame")]]);
      expect([flame(bright), marks(bright)["grit"]]).toEqual([6, undefined]);
      expect(lost(play(bright, "play:2:e1"))[0]! - lost(bright)[0]!).toBe(n("firefly") + 6);
    },
  },
  "decoy-tie": {
    says: "fact", shows: "the turn's end with as much Flame as the foe and with one less",
    run: () => {
      const ends = (mine: number) => {
        const s = fight(["lookthere", ...FILL], { room: "1_pool" });
        enc(s).player.statuses.grit = mine;
        const set = play(withEnergy(s, 9), "play:1:e1"), after = play(set, "endTurn:");
        return [set.run.hp > after.run.hp, lost(after).some((x) => x > 0)];
      };
      expect([ends(n("lookthere")), ends(n("lookthere") - 1)]).toEqual([[true, false], [false, true]]);
    },
  },
  "decoy-wick": {
    says: "yes", shows: "the same Flame, one less than the foe's, with the turn ended on 2 energy and on 1",
    run: () => {
      const ends = (energy: number) => {
        const s = fight(["lookthere", ...FILL], { room: "1_pool" });
        enc(s).player.statuses.grit = n("lookthere") - 1;
        const set = withEnergy(play(withEnergy(s, 9), "play:1:e1"), energy), after = play(set, "endTurn:");
        return [(page(set).mech!["wick"] as unknown as WickView).lured === "you", set.run.hp > after.run.hp];
      };
      expect([ends(2), ends(1)]).toEqual([[false, false], [true, true]]);
    },
  },
  "decoy-thief": {
    says: "yes", shows: "the Bread Thief's theft with its blow turned on itself",
    run: () => {
      const took = (x: GameState) => Object.keys((enc(x).mech!["foes"] as unknown as { took: object }).took).length;
      // The turn in which it robs: the card is laid into that hand.
      let s = fight(["lookthere", ...FILL, ...FILL, ...FILL], { room: "1_mast" });
      const [card] = structuredClone(enc(s).piles.hand);
      while (took(play(s, "endTurn:")) === 0) s = play(s, "endTurn:");
      const { piles } = enc(s);
      for (const pile of [piles.unseen, piles.discard]) { const i = pile.indexOf(card!.uid); if (i >= 0) pile.splice(i, 1); }
      piles.hand = [card!, ...piles.hand.filter((h) => h.uid !== card!.uid)];
      const plain = play(s, "endTurn:"), turned = play(withEnergy(s, 9), "play:1:e1", "endTurn:");
      expect([took(plain), took(turned)]).toEqual([1, 1]);
      expect([plain.run.hp < s.run.hp, turned.run.hp]).toEqual([true, s.run.hp]);
      expect(lost(turned)[0]).toBeGreaterThan(lost(s)[0]!);
    },
  },
  // ---- marks -------------------------------------------------------------------------------------------------------------
  "drift-each": {
    says: "no", shows: "Drift Net before three foes, with three kinds of mark on you and Flame",
    run: () => {
      const s = fight(["drift", ...FILL], { room: THREE, lit: 1 }), mine = { bleeding: 5, exposed: 1, shaken: 2 };
      Object.assign(enc(s).player.statuses, mine);
      const x = play(s, "play:1");
      expect([0, 1, 2].map((i) => marks(x, i))).toEqual([mine, mine, mine]);
      expect(page(x).statuses).toMatchObject({ bleeding: 0, exposed: 0, shaken: 0, grit: LIT });
    },
  },
  "prism-shoal": {
    says: "yes", shows: "Prism on one of three foes under Feeding Frenzy, and Red Buoy, which marks one alone",
    run: () => {
      const s = play(withEnergy(fight(["shoal", "prism", "buoy", ...FILL, ...FILL], { room: THREE }), 9), "play:1");
      expect(lost(play(s, "play:2:e1"))).toEqual([1, 2, 3].map(() => 2 * n("shoal", 1)));
      expect(lost(play(s, "play:3:e1"))).toEqual([2 * n("shoal", 1), 0, 0]);
    },
  },
  "red-each": {
    says: "yes", shows: "Echo Chamber as the third card and a Firefly, on a foe with the Bleeding Red Tide puts on it, and with it gone",
    run: () => {
      const s = play(withEnergy(fight(["red", "fold", "echo", "firefly", ...FILL]), 9), "play:1", "play:2"), more = n("red") * n("red", 1);
      expect(marks(s)).toEqual({ bleeding: n("red") });
      expect([took(s, ["play:3:e1"]), took(s, ["play:4:e1"])]).toEqual([2 * (n("echo") + more), n("firefly") + more]);
      enc(s).enemies[0]!.statuses.bleeding = 0;
      expect([took(s, ["play:3:e1"]), took(s, ["play:4:e1"])]).toEqual([2 * n("echo"), n("firefly")]);
    },
  },
  "red-power": {
    says: "no", shows: "Moth Dance and Pilot Light on a foe that bleeds, with Red Tide in play and without",
    run: () => {
      const deals = (red: boolean) => {
        const s = play(withEnergy(fight(["dance", "pilotlight", "red", "match", "fold", ...FILL]), 9), "play:1", "play:2", ...(red ? ["play:3"] : []));
        enc(s).enemies[0]!.statuses.bleeding = 10;
        return [took(s, ["play:4"]), took(withEnergy(s, 2), ["play:5"])];
      };
      expect([deals(false), deals(true)]).toEqual([1, 2].map(() => [n("dance", 1), n("pilotlight", 2)]));
    },
  },
  "sting-block": {
    says: "no", shows: "Nettle Sting on a foe with no Block, with 8, and with 8 against one light's Flame",
    run: () => {
      const gives = (block: number, lit = 0) => { const s = fight(["sting", ...FILL], { lit }); enc(s).enemies[0]!.block = block; const x = play(s, "play:1:e1"); return [lost(x)[0], marks(x)["bleeding"]]; };
      const half = (health: number) => [health, Math.floor(health / 2)];
      expect([gives(0), gives(8), gives(8, 1)]).toEqual([half(n("sting")), half(n("sting") - 8), half(n("sting") - 8 + LIT)]);
    },
  },
  // ---- damage and Block --------------------------------------------------------------------------------------------------
  "exposed-flame": {
    says: "yes", shows: "Kingfisher on a foe with Exposed and on one without, with one light's Flame and with none",
    run: () => {
      const hits = (exposed: number, lit: number) => { const s = fight(["diver", ...FILL], { lit }); enc(s).enemies[0]!.statuses.exposed = exposed; return took(s, ["play:1:e1"]); };
      const base = n("diver");
      expect([hits(0, 0), hits(0, 1), hits(1, 0), hits(1, 1)]).toEqual([base, base + LIT, Math.floor(1.5 * base), Math.floor(1.5 * (base + LIT))]);
      // Flame added after Exposed would come to less.
      expect(Math.floor(1.5 * (base + LIT))).not.toBe(Math.floor(1.5 * base) + LIT);
    },
  },
  "wall-clears": {
    says: "yes", shows: "Sea Wall and a Cocoon through a turn's end, a foe's hit and none, and with Mooring Line",
    run: () => {
      const s = play(withEnergy(fight(["wall", "fold", "mooring", ...FILL, ...FILL], { room: "1_shore" }), 9), "play:1", "play:2");
      const block = n("wall") + n("fold");
      expect(blockOf(s)).toBe(block);
      const bare = structuredClone(s);
      enc(bare).player.block = 0;
      const hit = hurt(bare);
      expect(hit).toBeGreaterThan(0);
      const next = end(s), still = end(quiet(structuredClone(s)));
      expect([lost(next)[0], blockOf(next)]).toEqual([block - hit, 0]);
      expect([lost(still)[0], blockOf(still)]).toEqual([block, 0]);
      const moored = end(quiet(play(s, "play:3")));
      expect([lost(moored)[0], blockOf(moored)]).toEqual([block + n("mooring"), n("mooring", 1)]);
    },
  },
  "wave-all": {
    says: "fact", shows: "a foe's hard hit into the Block of Turn the Wave and a Cocoon, played before it and after, and with Flame",
    run: () => {
      const back = (keys: string[], lit = 0) => {
        const s = fight(["wave", "fold", ...FILL, ...FILL], { room: "1_shore", lit });
        enc(s).enemies[0]!.statuses.grit = 40;
        return lost(end(withEnergy(play(s, ...keys), 0)))[0];
      };
      const own = n("wave"), all = own + n("fold");
      expect([back(["play:1"]), back(["play:1", "play:2"]), back(["play:2", "play:1"]), back(["play:2", "play:1"], 2), back(["play:2"])]).toEqual([own, all, all, all, 0]);
    },
  },
  "spray-power": {
    says: "fact", shows: "Spray and its upgrade, as Anchor Light is played, and as it, a Storm Lantern and a Cocoon give Block after that",
    run: () => {
      const spray = play(withEnergy(fight(["spray", "anchor", ...FILL]), 9), "play:1");
      expect(took(spray, ["play:2"])).toBe(n("spray", 1));
      const at = (key: string) => play(withEnergy(fight([key, "anchor", "match", "fold", ...FILL], { relics: ["storm"] }), 9), "play:1", "play:2");
      const plain = at("spray"), better = at("spray+"), deals = n("spray", 1);
      expect(blockOf(play(plain, "play:3")) - blockOf(plain)).toBe(n("anchor"));
      expect([took(plain, ["play:3"]), took(better, ["play:3"])]).toEqual([0, deals]);
      expect(took(plain, ["play:4"])).toBe(deals);
      // The turn ends on 1: the wick's Flame has Anchor Light give Block, and the Storm Lantern gives its own.
      expect([lands(withEnergy(structuredClone(plain), 1)), lands(withEnergy(structuredClone(better), 1))]).toEqual([0, 2 * deals]);
    },
  },
  "spray-next": {
    says: "yes", shows: "Mooring Line and a Cocoon under Spray, as each is played and as the next turn starts",
    run: () => {
      const s = play(withEnergy(fight(["spray", "mooring", "fold", ...FILL, ...FILL]), 9), "play:1");
      const gives = (key: string) => [took(s, [key]), lands(withEnergy(play(s, key), 0))];
      expect([gives("play:2"), gives("play:3")]).toEqual([[n("spray", 1), n("spray", 1)], [n("spray", 1), 0]]);
    },
  },
  // ---- what is set for next turn -----------------------------------------------------------------------------------------
  "highwater-two": {
    says: "no", shows: "Ripples' second blow with no High Water in play, with one and with two",
    run: () => {
      const s = withEnergy(fight(["highwater", "highwater", "ripples", ...FILL, ...FILL, ...FILL]), 9);
      const again = (...keys: string[]) => lands(withEnergy(play(s, ...keys, "play:3"), 0));
      expect([again(), again("play:1"), again("play:1", "play:2")]).toEqual([1, 2, 3].map((k) => k * n("ripples")));
    },
  },
  "highwater-before": {
    says: "yes", shows: "Ripples set before High Water and after it, and the cards of the next hand",
    run: () => {
      const s = fight(["highwater", "ripples", ...FILL, ...FILL, ...FILL]);
      const next = (...keys: string[]) => { const x = quiet(withEnergy(play(s, ...keys), 0)), y = end(x); return [lost(y)[0]! - lost(x)[0]!, page(y).hand.length - DRAW]; };
      expect([next("play:2"), next("play:2", "play:1"), next("play:1", "play:2")]).toEqual([[n("ripples"), 0], [2 * n("ripples"), 2], [2 * n("ripples"), 2]]);
    },
  },
  "under-last": {
    says: "no", shows: "Undertow after two things set the same turn, a turn after them, and a turn after Ripples and after its upgrade",
    run: () => {
      const same = play(withEnergy(fight(["dusk", "mooring", "under", ...FILL]), 9), "play:1", "play:2");
      expect(took(same, ["play:3:e1"])).toBe(n("under") + 2 * n("under", 1));
      const later = (...set: string[]) => {
        const s = fight([...set, ...FILL.slice(set.length), "under", ...FILL]);
        return took(end(quiet(withEnergy(play(s, ...set.map((_, i) => `play:${i + 1}`)), 0))), ["play:6:e1"]);
      };
      expect([later("dusk", "mooring"), later("ripples"), later("ripples+")]).toEqual([n("under"), n("under"), n("under") + n("under", 1)]);
    },
  },
  "later-win": {
    says: "fact", shows: "the last foe felled as a turn starts by Ripples and by Sea Wall, the turn before ended on 1 energy and on 2",
    run: () => {
      const wins = (key: string, hp: number, energy: number) => {
        const over = end(quiet(withEnergy(play(fight([key, ...FILL, ...FILL], { room: "1_shore", foes: [hp], lit: 1 }), "play:1"), energy)));
        expect(over.screen.screen).not.toBe("encounter");
        return lanternOf(over.run);
      };
      for (const [key, hp] of [["ripples", n("ripples") + LIT + 1], ["wall", 1]] as const) {
        expect(wins(key, hp, 1)).toMatchObject({ lit: 2, last: "lit" });
        expect(wins(key, hp, 2)).toMatchObject({ lit: 0, last: "out" });
      }
    },
  },
  "comet-before": {
    says: "yes", shows: "Comet Tail alone, with a Cocoon before it, with one after it, and with both",
    run: () => {
      const s = fight(["fold", "comet", "fold", ...FILL, ...FILL]), next = (...keys: string[]) => lands(withEnergy(play(s, ...keys), 0));
      expect([next("play:2"), next("play:1", "play:2"), next("play:2", "play:3"), next("play:1", "play:2", "play:3")]).toEqual([1, 2, 2, 3].map((k) => k * n("comet", 1)));
    },
  },
  "comet-flame": {
    says: "fact", shows: "Comet Tail as one of four cards, with one light's Flame and with none, and Echo Chamber after three",
    run: () => {
      const at = (lit: number) => play(withEnergy(fight(["fold", "fold", "fold", "comet", "echo", ...FILL, ...FILL], { lit }), 9), "play:1", "play:2", "play:3");
      const comet = (lit: number) => lands(withEnergy(play(at(lit), "play:4"), 0));
      expect([comet(0), comet(1)]).toEqual([4 * n("comet", 1), 4 * n("comet", 1) + LIT]);
      expect(took(at(1), ["play:5:e1"]) - took(at(0), ["play:5:e1"])).toBe(3 * LIT);
    },
  },
  "spring-comet": {
    says: "fact", shows: "Comet Tail as the second card, Spring Tide after it, and a Cocoon after that",
    run: () => {
      const s = play(fight(["fold", "comet", "spring", "fold", ...FILL, ...FILL]), "play:1", "play:2");
      expect(lost(s)).toEqual([0]);
      const spring = play(s, "play:3");
      expect(lost(spring)).toEqual([2 * n("comet", 1)]);
      expect(lands(withEnergy(play(spring, "play:4"), 0))).toBe(4 * n("comet", 1));
    },
  },
  // ---- many cards --------------------------------------------------------------------------------------------------------
  "echo-first": {
    says: "no", shows: "Echo Chamber as the first card of a turn, the second and the third",
    run: () => {
      const s = fight(["echo", "fold", "fold", ...FILL]);
      expect([[], ["play:2"], ["play:2", "play:3"]].map((keys) => took(play(s, ...keys), ["play:1:e1"]))).toEqual([0, 1, 2].map((k) => k * n("echo")));
    },
  },
  "chorus-firefly": {
    says: "no", shows: "Open the Jar, Wing Dust, and an upgraded Kingfisher that comes back, under Dawn Chorus",
    run: () => {
      const s = play(withEnergy(fight(["chorus", "openjar", "dust", "diver+", ...FILL, ...FILL], { room: THREE, foes: [1, 400, 400] }), 9), "play:1");
      const gives = (key: string) => { const x = play(s, key); return [page(x).hand.length - page(s).hand.length + 1, lost(x).at(-1)! - lost(s).at(-1)!]; };
      expect(gives("play:2")).toEqual([n("openjar", 1), 0]);
      expect(gives("play:3")).toEqual([1, n("chorus", 1)]);
      // Two cards drawn, and itself back.
      const back = play(s, "play:4:e1");
      expect([hand(back).includes("Kingfisher"), page(back).hand.length - page(s).hand.length + 1]).toEqual([true, 3]);
      expect(lost(back).at(-1)! - lost(s).at(-1)!).toBe(2 * n("chorus", 1));
    },
  },
  "round-later": {
    says: "yes", shows: "a Firefly already in the hand, one made after Round the Lamp, one a turn later, and one after a second Round the Lamp",
    run: () => {
      const s = withEnergy(fight(["firefly", "round", "openjar", "round", "fold", "openjar", ...FILL, ...FILL]), 9), one = play(s, "play:2");
      expect([took(s, ["play:1:e1"]), took(one, ["play:1:e1"])]).toEqual([n("firefly"), n("firefly") + n("round", 1)]);
      const made = play(one, "play:3");
      expect(took(made, [`play:${flies(made).at(-1)!}:e1`])).toBe(n("firefly") + n("round", 1));
      expect(took(play(made, "play:4"), ["play:1:e1"])).toBe(n("firefly") + 2 * n("round", 1));
      const next = play(end(quiet(withEnergy(made, 0))), "play:6");
      expect(took(next, [`play:${flies(next)[0]!}:e1`])).toBe(n("firefly") + n("round", 1));
    },
  },
  "soundings-firefly": {
    says: "no", shows: "Soundings with a Firefly put on the draw pile and with a Cocoon, and the hand after the turn",
    run: () => {
      const s = play(fight(["firefly", "soundings", "salt", "fold", "fold", ...FILL, "wake", "beam", "match", ...FILL]), "play:2");
      const after = (uid: number) => { const x = play(s, `chooseCard:${uid}`), { piles } = enc(x); return { pile: piles.window.length + piles.unseen.length, burned: burnedNames(x), next: hand(end(quiet(x))) }; };
      const fly = after(1), kept = after(3);
      expect([fly.pile, fly.burned, fly.next.includes("Firefly")]).toEqual([kept.pile - 1, [], false]);
      expect(kept.next).toContain("Salt Spray");
      expect(fly.next.slice(0, DRAW - 1)).toEqual(kept.next.filter((c) => c !== "Salt Spray").slice(0, DRAW - 1));
    },
  },
};
