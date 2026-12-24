// The proofs of what a newcomer asks on the first evening: the first hand, the wick and the lantern, what the foes do to
// you, the foes of the first act, and the first stops. They are written with test/helpers/proof.ts.

import { expect } from "vitest";
import type { CardUid, GameState } from "../../../../packages/core/src/index.ts";
import { newRun, seed } from "../../../../packages/core/src/index.ts";
import { turnEndOf } from "../../client/turn-end.ts";
import { game } from "../../content/index.ts";
import { AMBUSH_FLAME, BED, choices } from "../../content/road.ts";
import type { FoesView } from "../../mechanics/foes.ts";
import { WICK_TUNING, flameOf, lanternOf } from "../../mechanics/wick.ts";
import type { Proofs } from "../helpers/proof.ts";
import { DRAW, ENERGY, FILL, act, at, energyOf, keysOf, n, over } from "../helpers/proof.ts";
import type { Setup } from "../table.ts";
import { begin, enc, fight, flame, hand, legal, lost, marks, page, play, quiet, says, withEnergy } from "../table.ts";

const { spark, carry } = WICK_TUNING;
const { handCap: CAP, maxHp: MOST, restHeal } = game.content.economy;
/** The last number of a relic's words. */
const gives = (key: string): number => Number([...Object.values(game.content.relics).find((r) => r.id === `moth_${key}`)!.says!.matchAll(/\d+/g)].at(-1)![0]);
/** The first number on a card of the hand: what it deals now. */
const says1 = (s: GameState, name: string): number => Number(/\d+/.exec(says(s, name))![0]);
/** What a play takes from the foes, the first or that one. */
const took = (s: GameState, key: string, i = 0): number => lost(play(s, key))[i]! - lost(s)[i]!;
/** The health the end of this turn costs, up to the start of the next. */
const costs = (s: GameState): number => s.run.hp - play(s, "endTurn:").run.hp;
/** The number and the times of a foe's hit, as its sign shows them. */
function sign(s: GameState, i = 0): readonly [perHit: number, hits: number] {
  const hit = page(s).enemies[i]!.intent!.parts.find((p) => p.part === "hit");
  return hit?.part === "hit" ? [hit.perHit, hit.hits] : [0, 0];
}
const moveOf = (s: GameState, i = 0): string => page(s).enemies[i]!.intent!.name;
/** The number of a foe's rule on its plate; undefined where the plate has none now. */
const ruleOn = (s: GameState, id: string, i = 0): number | null | undefined => {
  const e = page(s).enemies[i]!;
  return (page(s).mech!["foes"] as unknown as FoesView).foes[e.uid]!.find((m) => m.id === id)?.n;
};
const heldBy = (s: GameState, id: string): string => (page(s).mech!["foes"] as unknown as FoesView).foes[page(s).enemies[0]!.uid]!.find((m) => m.id === id)?.says ?? "";
/** A hand of these alone, the rest of it left in the draw pile. */
function only(s: GameState, count: number): GameState {
  const { piles } = enc(s);
  piles.unseen = [...piles.unseen, ...piles.hand.slice(count).map((h) => h.uid)];
  piles.hand = piles.hand.slice(0, count);
  return s;
}
/** The last foe of a fight, about to fall to one hit. */
const nearlyWon = (cards: readonly string[], energy: number, set: Setup = {}): GameState => withEnergy(fight([...cards, ...FILL], { room: "1_shore", foes: [1], ...set }), energy);

const soots = (state: GameState): number => Object.values(state.run.deck).filter((c) => c.card === game.content.hardJunk).length;

export const PROOFS: Proofs = {
  // ---- the first hand ----------------------------------------------------------------------------------------------------
  "beam-less": {
    says: "fact", shows: "First Light's number, and what it does, first, after a free card and after one that costs 1",
    run: () => {
      const s = fight(["beam", "dust", "fold", "firefly", "fold", ...FILL]), free = play(s, "play:2"), paid = play(free, "play:3");
      expect([s, free, paid].map((x) => says1(x, "First Light"))).toEqual([2, 2, 1].map((left) => n("beam") + left * n("beam", 1)));
      expect([s, free, paid].map((x) => took(x, "play:1:e1"))).toEqual([2, 2, 1].map((left) => n("beam") + left * n("beam", 1)));
      expect(ENERGY).toBe(3);
    },
  },
  "flame-in-number": {
    says: "yes", shows: "First Light with the Flame of one light and with none: its words, and what it does",
    run: () => {
      const [dark, lit] = [0, 1].map((k) => fight(["beam", ...FILL], { lit: k })) as [GameState, GameState];
      const now = n("beam") + (ENERGY - 1) * n("beam", 1);
      expect([flame(dark), flame(lit)]).toEqual([0, spark]);
      expect([says1(dark, "First Light"), says1(lit, "First Light")]).toEqual([now, now + spark]);
      expect(took(lit, "play:1:e1")).toBe(now + spark);
    },
  },
  "burn-none": {
    says: "fact", shows: "Moult and Kindling as the only card in the hand, and with another beside them",
    run: () => {
      const plays = (key: string, count: number): GameState => {
        const s = play(only(fight([key, ...FILL, ...FILL]), count), "play:1");
        return count === 1 ? s : play(s, "chooseCard:2");
      };
      const [none, one] = [1, 2].map((k) => plays("moult", k)) as [GameState, GameState];
      expect([page(none).block, energyOf(none), page(none).pending]).toEqual([0, ENERGY - 1, null]);
      expect(page(one).block).toBeGreaterThan(0);
      expect([1, 2].map((k) => hand(plays("kindling", k)).length)).toEqual([n("kindling"), n("kindling")]);
    },
  },
  "hand-full": {
    says: "fact", shows: "Open the Jar with room in the hand for two, and with room for all",
    run: () => {
      const made = (held: number): readonly [fireflies: number, hand: number, thrown: number] => {
        const s = fight(["openjar", ...FILL, ...FILL, ...FILL]), { piles } = enc(s);
        while (piles.hand.length < held) piles.hand.push({ uid: (piles.window.shift() ?? piles.unseen.shift())!, paired: false });
        const o = play(s, "play:1");
        return [hand(o).filter((c) => c === "Firefly").length, hand(o).length, page(o).discard.filter((c) => c.name === "Firefly").length];
      };
      expect(made(DRAW)).toEqual([n("openjar", 1), DRAW - 1 + n("openjar", 1), 0]);
      expect(made(CAP - 1)).toEqual([2, CAP, 0]);
      expect(n("openjar", 1)).toBeGreaterThan(2);
    },
  },
  // ---- the wick ------------------------------------------------------------------------------------------------------------
  "wick-or-lantern": {
    says: "fact", shows: "a turn ended on 1 and a fight won on 1: the Flame of this fight and of the next, and the lights",
    run: () => {
      const ended = play(quiet(withEnergy(fight([...FILL, ...FILL]), 1)), "endTurn:");
      expect([flame(ended), page(ended).mech]).toMatchObject([spark, { wick: { lit: 0 } }]);
      const won = play(nearlyWon(["beam"], 2), "play:1:e1");
      expect([lanternOf(won.run).lit, flame(begin(won, "1_mast"))]).toEqual([1, carry]);
      // A fight whose turns ended on 1 and that is won on 2 leaves the lantern dark.
      const both = play(quiet(withEnergy(fight([...FILL, "firefly", ...FILL], { room: "1_shore" }), 1)), "endTurn:");
      enc(both).enemies[0]!.hp = 1;
      const dark = play(withEnergy(both, 2), "play:6:e1");
      expect([flame(both), lanternOf(dark.run).lit]).toEqual([spark, 0]);
    },
  },
  "two-is-flame": {
    says: "no", shows: "a turn ended on 1 and one ended on 2: the energy, the Flame and a hit of the next",
    run: () => {
      const next = (energy: number): GameState => play(quiet(withEnergy(fight([...FILL, "firefly", ...FILL]), energy)), "endTurn:");
      expect([1, 2].map((e) => energyOf(next(e)))).toEqual([ENERGY, ENERGY]);
      expect([1, 2].map((e) => flame(next(e)))).toEqual([spark, 0]);
      expect([1, 2].map((e) => took(next(e), "play:6:e1"))).toEqual([n("firefly") + spark, n("firefly")]);
    },
  },
  "win-no-wick": {
    says: "no", shows: "a fight won on 1 energy, dark before and lit before: the Flame the next one starts with",
    run: () => {
      const next = (lit: number): number => flame(begin(play(nearlyWon(["beam"], 2, { lit }), "play:1:e1"), "1_mast"));
      expect([next(0), next(1)]).toEqual([carry, flameOf(2)]);
      expect(flameOf(2)).toBeGreaterThan(carry);
      expect(next(0)).toBeLessThan(carry + spark);
      // Nothing of a turn's end came with it.
      const done = play(nearlyWon(["beam"], 2, { relics: ["storm"] }), "play:1:e1");
      expect([over(done), keysOf(done).includes("endTurn:")]).toEqual([true, false]);
    },
  },
  // ---- the lantern ---------------------------------------------------------------------------------------------------------
  "won-is-over": {
    says: "no", shows: "the last foe felled with 2 energy left and cards in the hand",
    run: () => {
      const s = nearlyWon(["beam"], 3), done = play(s, "play:1:e1");
      expect(legal(s).filter((k) => /^play:/.test(k)).length).toBeGreaterThan(1);
      expect([done.screen.screen, keysOf(done).filter((k) => /^(play|endTurn)/.test(k))]).toEqual(["reward", []]);
      expect([lanternOf(done.run).lit, lanternOf(play(nearlyWon(["beam"], 2), "play:1:e1").run).lit]).toEqual([0, 1]);
    },
  },
  "after-lesson": {
    says: "fact", shows: "a new run on both difficulties, and the lantern after its first win on 1 and on 2",
    run: () => {
      for (const difficulty of ["regular", "hard"] as const) expect(lanternOf(newRun(game, { seed: seed(1), difficulty }).run).lit).toBe(0);
      expect([1, 2].map((left) => lanternOf(play(nearlyWon(["beam"], left + 1), "play:1:e1").run).lit)).toEqual([1, 0]);
    },
  },
  "two-after-win": {
    says: "fact", shows: "the fight after a win on 1 and after a win on 2: the Flame it starts with, and a hit",
    run: () => {
      const next = (energy: number): GameState => begin(play(withEnergy(fight(Array.from({ length: 7 }, () => "firefly"), { room: "1_shore", foes: [1] }), energy), "play:1:e1"), "1_mast", [400]);
      const [lit, dark] = [next(1), next(2)];
      expect([flame(lit), flame(dark)]).toEqual([carry, 0]);
      expect([lit, dark].map((s) => took(s, legal(s)[0]!))).toEqual([n("firefly") + carry, n("firefly")]);
    },
  },
  "storm-not-lantern": {
    says: "no", shows: "the Block of a turn ended on 1 with the Storm Lantern, dark and lit, and on 2; and a win that lights the other",
    run: () => {
      // The foe's own hits are far more than the Block, so what they take less is the Block.
      const stops = (relics: readonly string[], lit: number, energy: number): number => {
        const s = withEnergy(fight([...FILL, ...FILL], { room: "1_shore", relics, lit }), energy);
        enc(s).enemies[0]!.statuses.grit = 30;
        return costs(s);
      };
      for (const lit of [0, 1]) expect(stops([], lit, 1) - stops(["storm"], lit, 1)).toBe(gives("storm"));
      expect(stops([], 0, 2) - stops(["storm"], 0, 2)).toBe(0);
      expect([1, 2].map((left) => lanternOf(play(nearlyWon(["beam"], left + 1, { relics: ["storm"] }), "play:1:e1").run).lit)).toEqual([1, 0]);
    },
  },
  "jar-and-wick": {
    says: "yes", shows: "a turn ended on 1 with the Oil Jar and without",
    run: () => {
      const next = (relics: readonly string[]): readonly number[] => { const s = play(quiet(withEnergy(fight([...FILL, ...FILL], { relics }), 1)), "endTurn:"); return [flame(s), energyOf(s)]; };
      expect([next(["jar"]), next([])]).toEqual([[spark, ENERGY + 1], [spark, ENERGY]]);
    },
  },
  "coal-next-turn": {
    says: "fact", shows: "Wing Dust played with Hot Coals: that turn, the two after it, and two with no card burned",
    run: () => {
      const s = quiet(fight(["dust", ...Array.from({ length: 25 }, () => "fold")], { relics: ["coal"] })), burned = play(s, "play:1");
      expect([energyOf(burned), page(burned).exhausted.length, hand(burned).length]).toEqual([ENERGY, 1, DRAW - 1 + n("dust")]);
      const turn = (x: GameState): readonly number[] => [energyOf(x), hand(x).length];
      const next = quiet(play(quiet(burned), "endTurn:")), then = play(next, "endTurn:");
      expect([turn(next), turn(then)]).toEqual([[ENERGY + 1, DRAW + 1], [ENERGY + 1, DRAW + 1]]);
      expect(turn(play(s, "endTurn:"))).toEqual([ENERGY, DRAW]);
    },
  },
  "dark-and-wick": {
    says: "yes", shows: "a turn ended on 1 with the Dark Lantern, and wins with it on 1 and on 2",
    run: () => {
      expect(flame(play(quiet(withEnergy(fight([...FILL, ...FILL], { relics: ["dark"] }), 1)), "endTurn:"))).toBe(spark);
      expect([1, 2].map((left) => lanternOf(play(nearlyWon(["beam"], left + 1, { relics: ["dark"] }), "play:1:e1").run).lit)).toEqual([0, 0]);
      expect(lanternOf(play(nearlyWon(["beam"], 2), "play:1:e1").run).lit).toBe(1);
    },
  },
  // ---- what the foes do to you -----------------------------------------------------------------------------------------------
  "over-foe-or-end": {
    says: "fact", shows: "the sign over two foes and End turn's number, before a Cocoon, after it, and with Bleeding",
    run: () => {
      const s = fight([...FILL, ...FILL], { room: "1_jetty" }), blocked = play(s, "play:1");
      const signs = (x: GameState): number => [0, 1].reduce((sum, i) => sum + sign(x, i)[0] * sign(x, i)[1], 0);
      expect(signs(blocked)).toBe(signs(s));
      expect([turnEndOf(s)!.lost, turnEndOf(blocked)!.lost]).toEqual([signs(s), signs(s) - n("fold")]);
      enc(blocked).player.statuses.bleeding = 3;
      expect([signs(blocked), turnEndOf(blocked)!.lost]).toEqual([signs(s), signs(s) - n("fold") + 3]);
      expect(costs(blocked)).toBe(turnEndOf(blocked)!.lost);
    },
  },
  "exposed-on-me": {
    says: "fact", shows: "1, 2 and no Exposed on you over the foes' next two turns",
    run: () => {
      const hurt = (exposed: number): number[] => {
        const s = fight([...FILL, ...FILL, ...FILL], { room: "1_shoal" });
        enc(s).player.statuses.exposed = exposed;
        const next = play(s, "endTurn:");
        return [costs(s), costs(next)];
      };
      const [plain, one, two] = [0, 1, 2].map(hurt) as [number[], number[], number[]];
      expect(one).toEqual(plain);
      expect(two).toEqual([Math.floor(plain[0]! * 1.5), plain[1]]);
      expect(two[0]).toBeGreaterThan(plain[0]!);
    },
  },
  "bleeding-past-block": {
    says: "fact", shows: "a turn ended behind Block for every hit and more, with 3 Bleeding on you and with none",
    run: () => {
      const s = withEnergy(fight([...FILL, ...FILL, ...FILL], { room: "1_shore" }), 9);
      const safe = play(s, "play:1", "play:2", "play:3", "play:4", "play:5");
      expect([page(safe).block > sign(safe)[0] * sign(safe)[1], costs(safe)]).toEqual([true, 0]);
      enc(safe).player.statuses.bleeding = 3;
      const next = play(safe, "endTurn:");
      expect([costs(safe), page(next).statuses["bleeding"]]).toEqual([3, 2]);
    },
  },
  // ---- the foes of the first act ---------------------------------------------------------------------------------------------
  "halved-already": {
    says: "fact", shows: "First Light on the Penny Clam as the first card and as the third: its words, and what it does",
    run: () => {
      const s = fight(["beam", "dust", "firefly", ...FILL], { room: "1_slip" }), full = n("beam") + (ENERGY - 1) * n("beam", 1);
      expect(says(s, "First Light")).toMatch(new RegExp(`^Deal ${Math.ceil(full / 2)} damage \\(halved\\)`));
      expect(took(s, "play:1:e1")).toBe(Math.ceil(full / 2));
      const open = play(s, "play:2", "play:3:e1");
      expect(says(open, "First Light")).not.toContain("halved");
      expect(took(open, "play:1:e1")).toBe(full);
    },
  },
  "clam-any-card": {
    says: "yes", shows: "First Light after Wing Dust, after a Cocoon too, and a hit after it",
    run: () => {
      const s = fight(["beam", "dust", "fold", "beam", "fold", ...FILL], { room: "1_slip" });
      const [one, two] = [play(s, "play:2"), play(s, "play:2", "play:3")];
      expect([ruleOn(s, "shut"), ruleOn(one, "shut"), ruleOn(two, "shut")]).toEqual([2, 1, undefined]);
      const deals = (left: number): number => n("beam") + left * n("beam", 1);
      expect([took(one, "play:1:e1"), took(two, "play:1:e1")]).toEqual([Math.ceil(deals(2) / 2), deals(1)]);
      expect(took(play(two, "play:1:e1"), "play:4:e1")).toBe(deals(0));
    },
  },
  "half-rounds-up": {
    says: "fact", shows: "hits of 5 and of 7 on a clam that is shut, and on one that is open",
    run: () => {
      const hits = (flames: number, first: readonly string[]): number => {
        const s = fight(["firefly", "dust", "dust", ...FILL], { room: "1_slip" });
        enc(s).player.statuses.grit = flames;
        return took(play(s, ...first), "play:1:e1");
      };
      const to = (whole: number): readonly number[] => [hits(whole - n("firefly"), []), hits(whole - n("firefly"), ["play:2", "play:3"])];
      expect([to(7), to(5)]).toEqual([[4, 7], [3, 5]]);
    },
  },
  "guard-takes-it": {
    says: "fact", shows: "Salt Spray and First Light beside a Bread Thief, in both orders: the first goes to the Bollard and can be aimed at nobody else",
    run: () => {
      const s = fight(["salt", "beam", "salt", ...FILL], { room: "1_jetty" });
      expect([legal(s).includes("play:1:e2"), legal(s).includes("play:2:e2")]).toEqual([false, false]);
      const marked = play(s, "play:1:e1");
      expect([marks(marked, 0), marks(marked, 1)]).toEqual([{ bleeding: n("salt") }, {}]);
      expect(lost(play(marked, "play:2:e2"))[1]).toBeGreaterThan(0);
      const hit = play(s, "play:2:e1");
      expect([lost(hit)[0]! > 0, lost(hit)[1]]).toEqual([true, 0]);
      expect(marks(play(hit, "play:1:e2"), 1)["bleeding"]).toBeGreaterThan(0);
      // The Guard is there again next turn.
      expect(ruleOn(play(hit, "endTurn:"), "guard")).toBeNull();
    },
  },
  "guard-every-foe": {
    says: "no", shows: "Ripples, and then where First Light can go",
    run: () => {
      const s = play(fight(["ripples", "beam", ...FILL], { room: "1_jetty" }), "play:1");
      expect(lost(s)).toEqual([n("ripples"), n("ripples")]);
      expect(legal(s).includes("play:2:e2")).toBe(false);
      const after = play(s, "play:2:e1");
      expect([lost(after)[0]! > n("ripples"), lost(after)[1]]).toEqual([true, n("ripples")]);
    },
  },
  "crab-starts-again": {
    says: "no", shows: "the move the Bottlecap starts four turns on, after turns of no card, one and two",
    run: () => {
      const starts = (plays: number): string[] => {
        let s = fight(Array.from({ length: 30 }, () => "fold"), { room: "1_shore" });
        return Array.from({ length: 4 }, () => {
          const name = moveOf(s);
          for (let i = 0; i < plays; i++) s = play(s, legal(s).find((k) => /^play:/.test(k))!);
          expect(moveOf(s) === name).toBe(plays % 3 === 0);
          s = play(s, "endTurn:");
          return name;
        });
      };
      const [a, b, c] = Object.values(game.content.enemies).find((e) => e.id === "moth_1_crab")!.pattern.actions.map((x) => x.name);
      for (const plays of [0, 1, 2]) expect(starts(plays)).toEqual([a, b, c, a]);
    },
  },
  "thief-which": {
    says: "fact", shows: "what it takes of a hand whose Slipstream has come down to 1, and of one where the last two cost the same",
    run: () => {
      const taken = (cards: string[], ...first: string[]) => {
        const s = fight([...cards, ...FILL], { room: "1_mast" }), foes = (x: GameState) => (enc(x).mech!["foes"] as unknown as { took: Record<string, CardUid[]> }).took;
        let at = first.length === 0 ? s : play(withEnergy(s, 9), ...first);
        // It takes nothing with its first move: the hand is laid as it is for the turn it does.
        const hand = structuredClone(enc(at).piles.hand);
        while (Object.keys(foes(play(at, "endTurn:"))).length === 0) { at = play(at, "endTurn:"); enc(at).piles.hand = structuredClone(hand); }
        const [uid] = Object.values(foes(play(at, "endTurn:"))).flat();
        return at.run.deck[uid!]!.card;
      };
      expect(taken(["fold", "jetty", "beam", "fold", "dust"])).toBe("moth_jetty");
      expect(taken(["dust", "beam", "fold", "beam", "dust"])).toBe("moth_beam");
    },
  },
  "thief-empty-hand": {
    says: "fact", shows: "the Bread Thief's Snatch with the hand played out, and with one card left in it",
    run: () => {
      const snatch = (left: number): GameState => {
        const s = play(fight([...FILL, ...FILL, ...FILL], { room: "1_mast" }), "endTurn:");
        expect(moveOf(s)).toBe("Snatch");
        return withEnergy(play(withEnergy(s, 9), ...page(s).hand.slice(left).map((h) => `play:${h.uid}`)), 0);
      };
      const [none, one] = [snatch(0), snatch(1)];
      expect([hand(none).length, hand(one).length]).toEqual([0, 1]);
      expect([ruleOn(play(none, "endTurn:"), "thief"), ruleOn(play(one, "endTurn:"), "thief")]).toEqual([null, 1]);
      expect(heldBy(play(one, "endTurn:"), "thief")).toContain("Cocoon");
      enc(none).player.block = 0;
      expect(costs(none)).toBe(sign(none)[0]);
    },
  },
  "seal-and-bleeding": {
    says: "no", shows: "the Harbour Seal losing 25 to Bleeding before its move, and 22 and more in your turn by Fishhook",
    run: () => {
      const s = fight([...FILL, ...FILL], { room: "1_steps", foes: [] }), stops = ruleOn(s, "flinches")!;
      enc(s).enemies[0]!.statuses.bleeding = stops + 3;
      const next = play(s, "endTurn:");
      expect(lost(next)[0]).toBe(stops + 3);
      expect(s.run.hp - next.run.hp).toBe(sign(s)[0]);
      const hooked = fight(["barb", ...FILL, ...FILL], { room: "1_steps", foes: [] });
      enc(hooked).enemies[0]!.statuses.bleeding = stops - n("barb");
      const bled = play(hooked, "play:1:e1");
      expect([lost(bled)[0], page(bled).enemies[0]!.intent!.hesitate, costs(bled)]).toEqual([stops, true, 0]);
    },
  },
  "arms-come-up": {
    says: "no", shows: "the Harbour Master hit by two Fireflies: its sign, what it does to you, and its arms next turn",
    run: () => {
      const s = fight(["firefly", "firefly", ...FILL, ...FILL], { room: "1_quay" }), [each, arms] = sign(s);
      expect(arms).toBe(ruleOn(s, "arms"));
      const hit = play(s, "play:1:e1", "play:2:e1");
      expect([sign(hit), costs(s), costs(hit)]).toEqual([[each, arms - 2], each * arms, each * (arms - 2)]);
      expect(ruleOn(play(hit, "endTurn:"), "arms")).toBe(arms);
    },
  },
  "king-and-lantern": {
    says: "yes", shows: "the Buoy King felled on 1, then again in the same turn on 1 and on 2, and again on 1 the turn after",
    run: () => {
      const s = play(nearlyWon(["beam", "firefly", "fold", "fold", "fold", "beam"], 2, { room: "1_beacon", lit: 1 }), "play:1:e1");
      const king = Object.values(game.content.enemies).find((e) => e.id === "moth_1_boss")!;
      expect(king.traits![0]!.says).toContain(`gets up once with ${page(s).enemies[0]!.hp} health`);
      const again = (from: GameState, card: number, energy: number): readonly [over: boolean, lit: number] => {
        const x = withEnergy(structuredClone(from), energy);
        Object.assign(enc(x).enemies[0]!, { hp: 1, block: 0 });
        const done = play(x, `play:${card}:e2`);
        return [over(done), lanternOf(done.run).lit];
      };
      expect([again(s, 2, 1), again(s, 2, 2)]).toEqual([[true, 1], [true, 0]]);
      expect(again(play(s, "endTurn:"), 6, 2)).toEqual([true, 1]);
    },
  },
  "ambush-flame": {
    says: "fact", shows: "an ambush in each act with a lit lantern, and an ordinary fight beside it; a fight with the Coral Crown, and one after an answer that says so",
    run: () => {
      for (const act of [1, 2, 3] as const) {
        const flames = (kind: string): number[] => page(at(kind, { act, lit: 2 })).enemies.map((e) => e.statuses["grit"] ?? 0);
        expect([...new Set(flames("ambush"))], `an ambush in act ${act}`).toEqual([AMBUSH_FLAME[act]]);
        expect([...new Set(flames("fight"))], `a fight in act ${act}`).toEqual([0]);
      }
      expect(page(at("ambush", { lit: 0 })).enemies[0]!.statuses["grit"]).toBe(AMBUSH_FLAME[1]);
      expect(page(fight(FILL, { room: "1_shore", lit: 2, relics: ["crown"] })).enemies[0]!.statuses["grit"]).toBe(gives("crown"));
      const fed = choices.flatMap((c) => c.answers.flatMap((a) => (a.does.some((x) => x.do === "omen" && x.omen.fights === 1 && x.omen.foes?.flame !== undefined) ? [{ act: c.act, choice: c.id, id: a.id }] : [])));
      expect(fed.length).toBeGreaterThan(1);
      for (const a of fed) expect(page(begin(act(at("dark", { act: a.act, choice: a.choice, lit: 2 }), `mech:wick:${a.id}`), "1_shore")).enemies[0]!.statuses["grit"]).toBeGreaterThan(0);
    },
  },
  // ---- cards ---------------------------------------------------------------------------------------------------------------
  "raft-all-block": {
    says: "yes", shows: "a Cocoon before Life Raft, after it, and with none, past a foe's hit",
    run: () => {
      const s = withEnergy(fight(["raft", ...FILL, ...FILL], { room: "1_pool", foes: [400, 400] }), 9), whole = n("raft") + n("fold");
      const kept = (...keys: string[]): number => page(play(s, ...keys, "endTurn:")).block;
      const takes = [0, 1].reduce((sum, i) => sum + sign(s, i)[0] * sign(s, i)[1], 0);
      expect([kept("play:2", "play:1"), kept("play:1", "play:2"), kept("play:2")]).toEqual([whole - takes, whole - takes, 0]);
      expect(whole).toBeGreaterThan(takes);
    },
  },
  "wave-whose-hit": {
    says: "fact", shows: "Turn the Wave with two foes who hit, with one of them still, and with Block that is gone after the first",
    run: () => {
      const room = (block: number, still: boolean): GameState => {
        const s = play(withEnergy(fight(["wave", ...FILL], { room: "1_pool", foes: [400, 400] }), 9), "play:1");
        enc(s).player.block = block;
        const { intent } = enc(s).enemies[1]!;
        if (still) enc(s).enemies[1]!.intent = { ...intent!, hesitate: true };
        return s;
      };
      const [left, right] = [0, 1].map((i) => sign(room(50, false), i)[0]) as [number, number];
      const back = (block: number, still = false): number[] => lost(play(room(block, still), "endTurn:"));
      expect([left > 0, right > 0]).toEqual([true, true]);
      expect(back(50)).toEqual([left, right]);
      expect(back(50, true)).toEqual([left, 0]);
      expect([back(left), back(left + 1)]).toEqual([[left, 0], [left, 1]]);
    },
  },
  "diver-last-foe": {
    says: "yes", shows: "Kingfisher on the last foe with 1, 2 and 3 energy, and First Light with 1",
    run: () => {
      const lit = (card: string, energy: number): number => lanternOf(play(nearlyWon([card], energy), "play:1:e1").run).lit;
      expect([1, 2, 3].map((e) => lit("diver", e))).toEqual([1, 0, 0]);
      expect([lit("beam", 1), lit("beam", 2)]).toEqual([0, 1]);
    },
  },
  // ---- between the fights ----------------------------------------------------------------------------------------------------
  "bed-and-rest": {
    says: "yes", shows: "a cove at 10 health with 30 buttons: the bed and then the rest, or an upgrade; and the rest first",
    run: () => {
      const s = at("cove", { hp: 10, gold: 30 }), night = Math.floor((MOST * restHeal) / 10_000), pays = Math.ceil((night * BED.asks) / BED.for);
      const bed = act(s, "mech:wick:bed");
      expect([bed.run.hp, bed.run.gold]).toEqual([10 + night, 30 - pays]);
      expect(keysOf(bed).sort()).toEqual(["offDuty:rest", "offDuty:study"]);
      expect(act(bed, "offDuty:rest").run.hp).toBe(10 + 2 * night);
      expect(act(bed, "offDuty:study").screen.screen).not.toBe("board");
      expect(keysOf(act(s, "offDuty:rest")).filter((k) => !k.startsWith("travel:"))).toEqual([]);
    },
  },
  "soot-from-hard": {
    says: "fact", shows: "the deck of a new run on both difficulties, after every answer that gives Soot, and after a win with the Star Chart",
    run: () => {
      expect((["regular", "hard"] as const).map((difficulty) => soots(newRun(game, { seed: seed(1), difficulty })))).toEqual([0, 1]);
      const sooty = choices.flatMap((c) => c.answers.flatMap((a) => a.does.flatMap((x) => (x.do === "soot" ? [{ act: c.act, choice: c.id, id: a.id, n: x.n }] : []))));
      expect(sooty.length).toBeGreaterThan(3);
      for (const a of sooty) { const s = at("dark", { act: a.act, choice: a.choice, hp: 40 }); expect([a.id, soots(act(s, `mech:wick:${a.id}`)) - soots(s)]).toEqual([a.id, a.n]); }
      expect([["chart"], []].map((relics) => soots(play(nearlyWon(["beam"], 2, { relics }), "play:1:e1")))).toEqual([1, 0]);
    },
  },
};
