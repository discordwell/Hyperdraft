// The proofs of what a player asks once two cards meet, by a question's id (wiki/questions.ts): floors of the pack's own cards
// (helpers/water.ts), played through the real `step`. test/helpers/proof.ts says what a proof is, and
// test/wiki-questions.test.ts plays them all.

import { expect } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { cardOf, faceAt, idOf, wholeCost } from "../../mechanics/fall/data.ts";
import { manaNow } from "../../mechanics/fall/mana.ts";
import { floorNow } from "../../mechanics/fall/own.ts";
import { fallView } from "../../mechanics/fall/observe.ts";
import { FALL_TUNING } from "../../mechanics/fall/tuning.ts";
import { game } from "../../content/index.ts";
import { shownStrikes } from "../../mechanics/fall/block.ts";
import { fallIn, nextFight, packWith, read } from "../helpers/fight.ts";
import { HUNT, grow, strike, withHunt } from "../helpers/hunt.ts";
import type { Proofs } from "../helpers/proof.ts";
import { refused } from "../helpers/proof.ts";
import type { Given } from "../helpers/water.ts";
import { Water } from "../helpers/water.ts";

/** The hunter's strikes on turn 2, which goes Through, and on turn 3, which does not (helpers/water.ts `lone`). */
const LIGHT = 4;
/** Cards to draw where a row must know which. */
const PLAIN = ["nip", "scraps", "krill", "moray", "settle", "goatfish"];
/** What the tests' own `let-go` costs (helpers/fight.ts). */
const LET_GO = 2;
const cost = (key: string): number => wholeCost(faceAt(cardOf(game, idOf(key))!, 0).cost);

/** A hunter that strikes twice on turn 2, for 4 and then for 9, and neither goes Through. */
const [FIRST, SECOND] = [4, 9];
const UNLIKE = withHunt(packWith(), { turns: [[grow(1)], [strike(FIRST - 1), strike(SECOND - 1)], [strike(1)]], frenzy: [[strike(1)]] });
/** What Maren loses to those two. */
function lost(given: Given, does: (w: Water) => unknown): number {
  const w = new Water({ ...given, hunt: HUNT }, UNLIKE);
  does(w);
  return w.hurt;
}

/** Four laid sources, for a Quake to sink. */
const SOURCES = ["source-heat", "source-heat", "source-heat", "source-heat"];

export const PROOFS: Proofs = {
  // ---- strikes, and what counts them
  "shoal-many-strikes": {
    says: "no",
    plays: [
      [{ floor: ["krill", "frilled-shark"] }, (w) => w.end([["krill", "s"], ["frilled-shark", "s"]]), { dealt: 1 + 1 + 3 }],
      [{ floor: ["krill", "wreckfish"] }, (w) => w.end([["krill", "s"], ["wreckfish", "s"]]), { dealt: 1 + 1 + 4 }],
    ],
  },
  "strike-now-once": {
    says: "no",
    plays: [
      [{ floor: ["frilled-shark"], hand: ["punch"] }, (w) => w.cast("punch", { name: ["frilled-shark"] }), { dealt: 2 }],
      [{ floor: ["frilled-shark"], hand: ["punch"] }, (w) => w.cast("punch", { name: ["frilled-shark"] }).end([["frilled-shark", "s"]]), { dealt: 2 + 3 * 2 }],
      [{ floor: ["frilled-shark"], hand: ["moray"] }, (w) => w.cast("moray"), { dealt: 1 }],
      // An Opah that would strike three times as the turn ends.
      [{ floor: ["opah"], hand: ["boil-up", "moray"] }, (w) => w.cast("boil-up").cast("moray"), { dealt: 6 + 3 }],
      [{ floor: ["opah"], hand: ["boil-up"] }, (w) => w.cast("boil-up").end([["opah", "s"]]), { dealt: 6 + 3 * 3 }],
    ],
  },
  // An Isopod waits on turn 2 and strikes on turn 3. A Hagfish of 3/4 strikes on turn 2; its Sting takes 2 of it before that.
  "guard-hurts": {
    says: "yes",
    plays: [
      [{ floor: ["sea-nettle", "goatfish^2"], kin: ["kin-isopod-1"] }, (w) => w.end().end([["goatfish", "g>kin-isopod-1"]]), { also: (w) => expect(w.mark("kin-isopod-1", "stung")).toBe(1) }],
      [{ floor: ["sea-nettle", "goatfish^2"], kin: ["kin-isopod-1"] }, (w) => w.end().end(), { also: (w) => expect(w.mark("kin-isopod-1", "stung")).toBe(0) }],
      [{ floor: ["boxer-crab", "fry"], hand: ["trailing-threads"], kin: ["kin-hagfish-3"] }, (w) => w.cast("trailing-threads", { at: "kin-hagfish-3" }).end([["boxer-crab", "g>kin-hagfish-3"]]), { also: (w) => expect(w.mark("kin-hagfish-3", "stung")).toBe(2 * (2 - 1)) }],
      [{ floor: ["boxer-crab", "fry"], hand: ["trailing-threads"], kin: ["kin-hagfish-3"] }, (w) => w.cast("trailing-threads", { at: "kin-hagfish-3" }).end(), { also: (w) => expect(w.mark("kin-hagfish-3", "stung")).toBe(2 - 1) }],
    ],
  },
  // The hunter then takes its Sting, which falls by 1: Stung 2 has done 2 and is 1, Stung 1 has done 1 and is gone.
  "crab-or-nettle": {
    says: "fact",
    plays: [
      [{ floor: ["sea-nettle", "boxer-crab"] }, (w) => w.end([["boxer-crab", "s"]]), { dealt: 1 + 2, also: (w) => expect(w.mark("hunter", "stung")).toBe(1) }],
      [{ floor: ["boxer-crab", "sea-nettle"] }, (w) => w.end([["boxer-crab", "s"]]), { dealt: 1 + 1, also: (w) => expect(w.mark("hunter", "stung")).toBe(0) }],
    ],
  },
  // ---- Young
  "young-revived": {
    says: "no",
    plays: [
      [{ hand: ["wreckfish", "let-go", "the-bones-rise"] }, (w) => w.cast("wreckfish", { young: true }).cast("let-go", { name: ["wreckfish"] }), { floor: [], food: 1 }],
      [{ hand: ["wreckfish", "let-go", "the-bones-rise"] }, (w) => w.cast("wreckfish", { young: true }).cast("let-go", { name: ["wreckfish"] }).cast("the-bones-rise", { name: ["wreckfish"] }), { floor: ["wreckfish 4/4"], food: 1 + 2 }],
      [{ hand: ["wreckfish", "let-go", "whale-fall"] }, (w) => w.cast("wreckfish", { young: true }).cast("let-go", { name: ["wreckfish"] }).cast("whale-fall"), { floor: ["wreckfish 4/4"], food: 1 + 2 }],
    ],
  },
  // A Wreckfish needs 3 and eats 2 at a time.
  "pelican-young": {
    says: "no",
    plays: [
      [{ floor: ["pelican-eel"], hand: ["wreckfish"], food: 2 }, (w) => w.cast("wreckfish", { young: true }).end().end([["wreckfish", "e"]]), { floor: ["pelican-eel 1/4", "wreckfish 1/1"], food: 0 }],
      [{ floor: ["pelican-eel"], hand: ["wreckfish"], food: 4 }, (w) => w.cast("wreckfish", { young: true }).end().end([["wreckfish", "e"]]).end([["wreckfish", "e"]]), { floor: ["pelican-eel 1/4", "wreckfish 6/6"], food: 2 }],
      [{ hand: ["wreckfish"], food: 4 }, (w) => w.cast("wreckfish", { young: true }).end().end([["wreckfish", "e"]]).end([["wreckfish", "e"]]), { floor: ["wreckfish 5/5"], food: 2 }],
    ],
  },
  "small-cost": {
    says: "no",
    plays: [
      [{ hand: ["wreckfish", "argonaut"] }, refused((w) => w.cast("wreckfish", { young: true }).cast("argonaut", { name: ["wreckfish"] })), {}],
      [{ hand: ["krill", "false-bottom", "argonaut"] }, (w) => w.cast("false-bottom").cast("krill").cast("argonaut", { name: ["krill"] }), { dealt: 1 + 1 + 1 + 1 }],
      [{ hand: ["wreckfish", "upwelling"] }, (w) => w.cast("wreckfish", { young: true }).cast("upwelling", { name: ["wreckfish"] }), { hand: ["wreckfish"], paid: 1 + cost("upwelling") - cost("wreckfish") }],
    ],
  },
  // ---- guests, and several in one
  "guest-host-strikes": {
    says: "yes",
    plays: [
      [{ floor: ["wreckfish"], hand: ["remora"] }, (w) => w.board("wreckfish", "remora").end([["wreckfish", "s"]]), { dealt: 4 + 1 }],
      [{ floor: ["wreckfish"], hand: ["remora"] }, refused((w) => w.cast("remora").end([["remora", "s"]])), {}],
      [{ hand: ["wreckfish", "remora"] }, refused((w) => w.cast("wreckfish").board("wreckfish", "remora").end([["wreckfish", "s"]])), {}],
    ],
  },
  "guest-counts": {
    says: "no",
    plays: [
      [{ floor: ["wreckfish"], hand: ["remora", "trailing-threads"] }, (w) => w.board("wreckfish", "remora").cast("trailing-threads", { at: "hunter" }), { also: (w) => expect(w.mark("hunter", "stung")).toBe(1) }],
      [{ floor: ["wreckfish"], hand: ["remora", "trailing-threads"] }, (w) => w.cast("remora").cast("trailing-threads", { at: "hunter" }), { also: (w) => expect(w.mark("hunter", "stung")).toBe(2) }],
      [{ floor: ["krill", "wreckfish"], hand: ["remora"] }, (w) => w.board("wreckfish", "remora").end([["krill", "s"], ["wreckfish", "s"]]), { dealt: 1 + 1 + 5 }],
    ],
  },
  "one-body-home": {
    says: "no",
    plays: [
      [{ floor: ["wreckfish", "kitefin-shark"], hand: ["one-body", "undertow"] }, (w) => w.cast("one-body", { name: ["kitefin-shark", "wreckfish"] }).cast("undertow", { name: ["kitefin-shark"] }), { hand: ["kitefin-shark"], floor: ["wreckfish 4/4"], food: 2 }],
      [{ floor: ["wreckfish", "kitefin-shark"], hand: ["one-body", "undertow"] }, (w) => w.cast("one-body", { name: ["wreckfish", "kitefin-shark"] }).cast("undertow", { name: ["wreckfish"] }), { hand: ["wreckfish"], floor: ["kitefin-shark 3/2"], food: 0 }],
      [{ floor: ["wreckfish", "kitefin-shark"], hand: ["one-body", "let-go"] }, (w) => w.cast("one-body", { name: ["wreckfish", "kitefin-shark"] }).cast("let-go", { name: ["wreckfish"] }), { spent: ["let-go", "one-body", "wreckfish"], floor: ["kitefin-shark 3/2"], dealt: 4 + 3 + 1 }],
    ],
  },
  // ---- off the floor and back
  "rejoin-rested": {
    says: "yes",
    plays: [
      [{ floor: ["yeti-crab"], hand: ["argonaut"] }, refused((w) => w.act("yeti-crab").end([["yeti-crab", "g>h"]])), {}],
      [{ floor: ["yeti-crab"], hand: ["argonaut"] }, (w) => w.act("yeti-crab").cast("argonaut", { name: ["yeti-crab"] }).end([["yeti-crab", "g>h"]]), { hurt: LIGHT - 3 - 1 }],
      [{ floor: ["yeti-crab"], hand: ["argonaut"] }, refused((w) => w.act("yeti-crab").cast("argonaut", { name: ["yeti-crab"] }).end([["yeti-crab", "s"]])), {}],
    ],
  },
  // A Krill Stung 1 sinks as the next turn starts.
  "sting-home": {
    says: "yes",
    plays: [
      [{ floor: ["krill"], hand: ["jelly-bloom", "undertow"] }, (w) => w.cast("jelly-bloom").end(), { floor: [], spent: ["jelly-bloom", "krill"] }],
      [{ floor: ["krill"], hand: ["jelly-bloom", "undertow"] }, (w) => w.cast("jelly-bloom").cast("undertow", { name: ["krill"] }).cast("krill").end(), { floor: ["krill 1/1"] }],
    ],
  },
  // Jelly Bloom has Stung the hunter 3 as well, which is all that it loses.
  "sting-no-hit": {
    says: "no",
    plays: [
      [{ floor: ["brittle-star"], hand: ["jelly-bloom"] }, (w) => w.cast("jelly-bloom").end(), { food: 0, also: (w) => expect(w.follower("brittle-star").damage).toBe(1) }],
      [{ floor: ["brittle-star^1"] }, (w) => w.end([["brittle-star", "g>h"]]), { food: 2 }],
      [{ floor: ["rockfish"], hand: ["jelly-bloom"] }, (w) => w.cast("jelly-bloom").end(), { dealt: 3, also: (w) => expect(w.follower("rockfish").damage).toBe(1) }],
      [{ floor: ["rockfish"] }, (w) => w.end([["rockfish", "g>h"]]), { dealt: 1 }],
    ],
  },
  "jelly-both-turns": {
    says: "no",
    plays: [
      [{ floor: ["immortal-jelly"], hand: ["let-go"] }, (w) => { w.cast("let-go", { name: ["immortal-jelly"] }); expect(w.floor).toEqual(["immortal-jelly 2/2"]); w.end([["immortal-jelly", "g>h"]]); }, { floor: [], spent: ["immortal-jelly", "let-go"], hurt: LIGHT - 2 - 1 }],
      [{ floor: ["immortal-jelly"] }, (w) => w.end([["immortal-jelly", "g>h"]]), { floor: ["immortal-jelly 2/2"], hurt: LIGHT - 2 - 1 }],
      // As the next turn starts it is ready again.
      [{ floor: ["immortal-jelly"], hand: ["let-go"], deck: ["let-go", ...PLAIN] }, (w) => w.cast("let-go", { name: ["immortal-jelly"] }).end().cast("let-go", { name: ["immortal-jelly"] }), { floor: ["immortal-jelly 2/2"] }],
    ],
  },
  "coelacanth-itself": {
    says: "yes",
    plays: [
      [{ floor: ["fry", "fry", "fry", "coelacanth"], hand: ["let-go", "let-go", "let-go", "let-go"] }, (w) => { for (const k of ["fry", "fry", "fry"]) w.cast("let-go", { name: [k] }); expect(w.floor).toEqual(["coelacanth 7/6"]); w.cast("let-go", { name: ["coelacanth"] }); }, { floor: ["coelacanth 7/6"] }],
      [{ floor: ["coelacanth"], hand: ["let-go"], fight: { mysunk: 2 } }, (w) => w.cast("let-go", { name: ["coelacanth"] }), { floor: [], spent: ["coelacanth", "let-go"] }],
      // The fourth and, after three fry, the eighth.
      [{ floor: ["fry", "fry", "fry", "coelacanth"], hand: ["let-go", "let-go", "let-go", "let-go", "let-go"], fight: { mysunk: 3 } }, (w) => { w.cast("let-go", { name: ["coelacanth"] }); for (const k of ["fry", "fry", "fry", "coelacanth"]) w.cast("let-go", { name: [k] }); }, { floor: ["coelacanth 7/6"] }],
    ],
  },
  "fetched-home-again": {
    says: "no",
    shows: "a Wreckfish left at home comes to her hand, the fight is won, and in the next one it lies in no pile",
    run: () => {
      const w = new Water({ floor: ["homesick-eel"], hand: ["nip"], home: ["wreckfish"], deck: ["scraps"], health: 2 });
      w.act("homesick-eel", { name: ["wreckfish"] });
      expect(w.hand).toEqual(["nip", "wreckfish"]);
      w.cast("nip", { at: "hunter" });
      const { piles } = read(w.game, nextFight(w.game, w.state, HUNT)).enc;
      expect([...piles.hand.map((h) => h.uid), ...piles.discard, ...piles.unseen, ...piles.window].map((uid) => w.state.run.deck[uid as never]!.card)).not.toContain("wreckfish");
      expect(Object.values(w.state.run.deck).map((c) => c.card)).toContain("wreckfish");
    },
  },
  "fish-pays-last": {
    says: "no",
    shows: "with three mana and seven food Sperm Whale takes all three mana and four of the food; and a Swimming Cucumber, all Drift, cannot be paid with the three left",
    run: () => {
      const w = new Water({ hand: ["paid-in-fish", "sperm-whale", "swimming-cucumber"], food: 7, mana: { drift: 2, heat: 3 } });
      w.cast("paid-in-fish").cast("sperm-whale");
      expect([w.food, manaNow(w.s)]).toEqual([3, 0]);
      refused((x) => x.cast("swimming-cucumber"))(w);
    },
  },
  "hush-ring": {
    says: "fact",
    shows: "in the ring's third turn it leaves three places; crossed out there are six, two more join, and as the next turn starts three are left",
    run: () => {
      const w = new Water({ hunt: "a1-humpback", hand: ["says-who", "krill", "krill"], floor: ["moray^9", "rockfish^9", "goatfish^9"], deck: PLAIN }).end().end();
      expect([floorNow(w.es, w.s), w.s.followers.length]).toEqual([3, 3]);
      w.cast("says-who").cast("krill").cast("krill");
      expect([floorNow(w.es, w.s), w.s.followers.length]).toEqual([6, 6]);
      w.end();
      expect([floorNow(w.es, w.s), w.s.followers.length]).toEqual([3, 3]);
    },
  },
  "hush-put-off": {
    says: "no",
    shows: "the Fire Body is brought under half in the round its rule is crossed out and stays whole; a turn later it breaks in two",
    run: () => {
      const w = new Water({ hunt: "boss-2d", health: 20, hand: ["says-who"] }).cast("says-who").end();
      expect(w.kin).toEqual([]);
      w.end();
      expect(w.kin).toEqual(["kin-half-2 14/20"]);
    },
  },
  "vacancy-opens": {
    says: "fact",
    shows: "two places are closed and the fight is won; the next opens with four, and the one after it with six",
    run: () => {
      const places = (s: GameState): number => floorNow(read(w.game, s), fallIn(w.game, s));
      const w: Water = new Water({ hand: ["no-vacancy", "nip"], health: 2 });
      w.cast("no-vacancy", { name: ["place 5", "place 6"] }).cast("nip", { at: "hunter" });
      expect(w.state.screen.screen).toBe("reward");
      const next = nextFight(w.game, w.state, HUNT);
      expect(places(next)).toBe(FALL_TUNING.floor - 2);
      const after = new Water({ hand: ["nip"], shut: [5, 6], health: 2 }).cast("nip", { at: "hunter" });
      expect(places(nextFight(w.game, after.state, HUNT))).toBe(FALL_TUNING.floor);
    },
  },
  "worm-eaten-card": {
    says: "no",
    plays: [
      [{ floor: ["bone-worm"], spent: ["wreckfish"], deck: ["let-go", ...PLAIN] }, (w) => { w.end(); expect(w.floor).toEqual(["bone-worm 5/6"]); w.cast("let-go", { name: ["bone-worm"] }); }, { hand: ["nip"], spent: ["bone-worm", "let-go"] }],
      [{ floor: ["bone-worm+"], spent: ["wreckfish"], deck: ["let-go", ...PLAIN] }, (w) => w.end().cast("let-go", { name: ["bone-worm+"] }), { hand: ["nip", "wreckfish"], spent: ["bone-worm+", "let-go"] }],
    ],
    run: () => {
      const w = new Water({ floor: ["bone-worm"], spent: ["wreckfish"], deck: ["nip", "scraps"], health: 2 });
      w.end();
      const { piles } = w.es.enc;
      const of = (uid: unknown): string => w.state.run.deck[uid as never]!.card;
      expect([...piles.hand.map((h) => h.uid), ...piles.discard, ...piles.unseen, ...piles.window].map(of)).not.toContain("wreckfish");
      w.cast("nip", { at: "hunter" });
      expect(w.state.screen.screen).toBe("reward");
      const next = read(w.game, nextFight(w.game, w.state, HUNT)).enc.piles;
      expect([...next.hand.map((h) => h.uid), ...next.unseen, ...next.window].map(of)).toContain("wreckfish");
    },
  },
  "bones-inked": { says: "yes", plays: [[{ hand: ["wreckfish", "the-bones-rise"] }, (w) => w.ink("wreckfish:d").cast("the-bones-rise", { name: ["wreckfish"] }), { floor: ["ghost 0/3", "wreckfish 4/4"], paid: cost("the-bones-rise") }]] },
  "copy-food": {
    says: "yes",
    plays: [
      // The Wreckfish and its twin each drop 2 as they join; the first to be let go is the card, the second the copy.
      [{ hand: ["wreckfish", "let-go", "let-go"], keepsakes: ["twin-pearl"] }, (w) => { w.cast("wreckfish").cast("let-go", { name: ["wreckfish"] }); expect([w.food, w.spent]).toEqual([2 + 2 + 3, ["let-go", "wreckfish"]]); w.cast("let-go", { name: ["wreckfish"] }); }, { food: 2 + 2 + 3 + 3, spent: ["let-go", "let-go", "wreckfish"] }],
      [{ hand: ["wreckfish", "let-go", "let-go", "kitefin-shark"], keepsakes: ["twin-pearl"] }, (w) => w.cast("wreckfish").cast("let-go", { name: ["wreckfish"] }).cast("let-go", { name: ["wreckfish"] }).cast("kitefin-shark"), { dealt: 4 + 4 + 2 }],
    ],
  },
  // ---- what counts as what
  "source-played": {
    says: "yes",
    plays: [
      [{ hand: ["source-glow", "stir-the-silt"] }, (w) => w.cast("source-glow").cast("stir-the-silt"), { food: 2 }],
      [{ hand: ["source-glow", "stir-the-silt"] }, (w) => w.cast("stir-the-silt"), { food: 1 }],
      [{ hand: ["source-glow", "scraps", "nip"], keepsakes: ["moon-snail-collar"] }, (w) => w.cast("source-glow").cast("scraps").cast("nip", { at: "hunter" }), { paid: -1 + 1 + 1 - 2 }],
      [{ hand: ["source-glow", "scraps", "nip"], keepsakes: ["moon-snail-collar"] }, (w) => w.cast("scraps").cast("nip", { at: "hunter" }), { paid: 1 + 1 }],
    ],
  },
  "source-no-follower": {
    says: "no",
    plays: [
      [{ floor: ["king-crab"], hand: ["quake", "settle", "coelacanth"], sources: SOURCES }, (w) => w.cast("quake", { name: SOURCES }).cast("settle"), { sources: 0, dealt: 3 * 4, floor: ["king-crab 1/3"], hand: ["coelacanth"] }],
      [{ floor: ["king-crab", "fry", "fry", "fry", "fry"], hand: ["down-they-go", "coelacanth"], deck: PLAIN }, (w) => w.cast("down-they-go", { name: ["fry", "fry", "fry", "fry"] }), { dealt: 4 * (2 + 3), floor: ["king-crab 1/3", "coelacanth 7/6"] }],
    ],
  },
  // Beside a Moon Snail Collar: the third card played gives 2 mana.
  "free-join-played": {
    says: "no",
    plays: [
      [{ hand: ["boil-up", "stir-the-silt"], spent: ["vent-shrimp"], floor: ["ghost", "ghost"] }, (w) => { w.cast("boil-up"); expect(w.floor).toContain("vent-shrimp 1/1"); expect(w.food).toBe(0); w.cast("stir-the-silt"); }, { food: 2 }],
      [{ hand: ["boil-up", "nip", "scraps"], spent: ["vent-shrimp"], keepsakes: ["moon-snail-collar"] }, (w) => { w.cast("boil-up").cast("nip", { at: "hunter" }); expect(w.paid).toBe(2 + 1); w.cast("scraps"); }, { paid: 2 + 1 + 1 - 2 }],
      [{ hand: ["vent-shrimp", "boil-up", "nip"], keepsakes: ["moon-snail-collar"] }, (w) => w.cast("vent-shrimp").cast("boil-up").cast("nip", { at: "hunter" }), { paid: 1 + 2 + 1 - 2 }],
    ],
  },
  "sunk-last-turn": {
    says: "no",
    plays: [
      [{ floor: ["krill"], deck: ["old-bones", "settle", ...PLAIN] }, (w) => { w.end([["krill", "g>h"]]); expect(w.spent).toEqual(["krill"]); w.cast("old-bones", { name: ["krill"] }); expect(w.paid).toBe(cost("old-bones")); w.cast("settle"); }, { hand: ["krill"] }],
      [{ floor: ["krill"], hand: ["let-go", "old-bones", "settle"] }, (w) => { w.cast("let-go", { name: ["krill"] }).cast("old-bones", { name: ["krill"] }); expect(w.paid).toBe(LET_GO + cost("old-bones") - 1); w.cast("settle"); }, { hand: ["krill", "nip"] }],
    ],
  },
  "look-no-draw": {
    says: "no",
    plays: [
      [{ hand: ["nine-brains", "goatfish"], deck: PLAIN }, (w) => { w.cast("nine-brains"); expect(w.dealt).toBe(1); w.cast("goatfish").pick("krill"); }, { dealt: 1, hand: ["krill", "nip"] }],
      [{ hand: ["nine-brains", "little-fry"], deck: PLAIN }, (w) => w.cast("nine-brains").cast("little-fry"), { dealt: 1 + 1 }],
    ],
  },
  // In a hunt of the pack's own, where she draws three; the hunter's kin are none of Nine Brains' and block one that strikes.
  "turn-draw-counts": {
    says: "yes",
    plays: [[{ hunt: "a1-tiger", hand: ["nine-brains"], deck: PLAIN }, (w) => w.cast("nine-brains").end(), { dealt: 1 + FALL_TUNING.draw.perTurn }]],
    run: () => {
      const w = new Water({ hunt: "a1-tiger", floor: ["strawberry-squid"], deck: PLAIN });
      w.end();
      expect([w.hand.length, w.kin, w.dealt]).toEqual([FALL_TUNING.draw.perTurn, [], 0]);
      w.end([["strawberry-squid", "s"]]);
      expect(w.dealt).toBe(FALL_TUNING.draw.perTurn * 1);
    },
  },
  "vent-is-one": {
    says: "no",
    plays: [
      [{ floor: ["vent-skate"], hand: ["hot-plume"], food: 3 }, (w) => w.cast("hot-plume"), { dealt: 3 * 3, floor: ["vent-skate 1/4", "pup 2/2"] }],
      [{ floor: ["vent-skate"], hand: ["boil-up"] }, (w) => w.cast("boil-up"), { dealt: 2 * 3, floor: ["vent-skate 1/4", "pup 2/2", "pup 2/2"] }],
      [{ floor: ["opah"], hand: ["hot-plume"], food: 3 }, (w) => w.cast("hot-plume").end([["opah", "s"]]), { dealt: 3 * 3 + 2 * 3 }],
    ],
  },
  // ---- as it joins
  "again-no-joining": {
    says: "no",
    plays: [
      [{ hand: ["false-bottom", "wreckfish", "follow-the-light", "comb-jelly"] }, (w) => { w.cast("false-bottom").cast("wreckfish").cast("follow-the-light"); expect([w.food, w.dealt]).toEqual([2 + 2, 1]); const paid = w.paid; w.cast("comb-jelly"); expect(w.paid - paid).toBe(cost("comb-jelly") - 2); }, { dealt: 1 + 1 }],
      [{ hand: ["false-bottom", "wreckfish", "octopus-garden"] }, (w) => w.cast("false-bottom").cast("wreckfish").cast("octopus-garden"), { food: 2 + 2, dealt: 1 }],
      [{ hand: ["false-bottom", "wreckfish", "undertow"] }, (w) => w.cast("false-bottom").cast("wreckfish").cast("undertow", { name: ["wreckfish"] }).cast("wreckfish"), { food: 2 + 2, dealt: 1 + 1 }],
    ],
  },
  "hatched-no-joining": { says: "no", plays: [[{ floor: ["wreckfish", "fry", "fry"], hand: ["false-bottom", "hatching"] }, (w) => w.cast("false-bottom").cast("hatching"), { floor: ["wreckfish 4/4", "wreckfish 4/4", "wreckfish 4/4"], food: 0, dealt: 0 }]] },
  "fry-before-pyrosome": {
    says: "yes",
    plays: [
      [{ floor: ["pyrosome"], hand: ["little-fry", "wreckfish", "wreckfish"] }, (w) => { w.cast("little-fry").cast("wreckfish"); expect(w.food).toBe(2 * 2); w.cast("wreckfish"); }, { food: 2 * 2 + 2 }],
      [{ floor: ["pyrosome"], hand: ["grenadier", "wreckfish"] }, (w) => w.cast("grenadier").cast("wreckfish"), { food: 2 * 2 }],
    ],
  },
  "weight-and-pyrosome": {
    says: "no",
    plays: [
      [{ floor: ["pyrosome"], hand: ["wreckfish"], keepsakes: ["divers-weight"] }, (w) => w.cast("wreckfish"), { food: 3 * 2 }],
      [{ hand: ["wreckfish"], keepsakes: ["divers-weight"] }, (w) => w.cast("wreckfish"), { food: 3 * 2 }],
      [{ floor: ["pyrosome"], hand: ["wreckfish"] }, (w) => w.cast("wreckfish"), { food: 2 * 2 }],
    ],
  },
  // ---- ink
  "glow-which-strike": {
    says: "fact",
    run: () => {
      const half = Math.floor(FIRST / 2);
      expect(lost({}, (w) => w.end())).toBe(FIRST + SECOND);
      // The second is the bigger, so the light lies there until she puts it on the first.
      expect(lost({ hand: ["krill"] }, (w) => w.ink("krill").end())).toBe(FIRST + Math.floor(SECOND / 2));
      expect(lost({ hand: ["krill"] }, (w) => w.ink("krill").end([], ["h"]))).toBe(half + SECOND);
      // Behind a guard that stops one of them the light lies on the other, until she puts it on the one that is stopped.
      expect(lost({ hand: ["krill"], floor: ["fry"] }, (w) => w.end([["fry", "g>h"]]))).toBe(SECOND);
      expect(lost({ hand: ["krill"], floor: ["fry"] }, (w) => w.ink("krill").end([["fry", "g>h"]]))).toBe(Math.floor(SECOND / 2));
      expect(lost({ hand: ["krill"], floor: ["fry"] }, (w) => w.ink("krill").end([["fry", "g>h"]], ["h"]))).toBe(SECOND);
      expect(lost({ hand: ["krill"], floor: ["fry"] }, (w) => w.ink("krill").end([["fry", "g>h2"]]))).toBe(half);
      expect(lost({ hand: ["krill", "bomber-worm"] }, (w) => w.ink("krill").cast("bomber-worm", { at: "hunter" }).end())).toBe(half + Math.floor(SECOND / 2));
    },
  },
  "jet-and-glow": {
    says: "yes",
    run: () => {
      const hand = ["jet-away", "krill"];
      expect(lost({ hand }, (w) => w.cast("jet-away").end())).toBe(SECOND);
      expect(lost({ hand }, (w) => w.cast("jet-away").ink("krill").end())).toBe(Math.floor(SECOND / 2));
      expect(lost({ hand }, (w) => w.ink("krill").cast("jet-away").end())).toBe(Math.floor(SECOND / 2));
    },
  },
  "ink-no-sinking": {
    says: "no",
    plays: [
      [{ hand: ["krill", "old-bones"] }, (w) => { w.ink("krill"); expect([w.spent, w.food]).toEqual([["krill"], 0]); w.cast("old-bones", { name: ["krill"] }); }, { hand: ["krill"], paid: cost("old-bones") }],
      [{ floor: ["krill"], hand: ["let-go", "old-bones"] }, (w) => w.cast("let-go", { name: ["krill"] }).cast("old-bones", { name: ["krill"] }), { food: 1, paid: LET_GO + cost("old-bones") - 1 }],
    ],
  },
  "shape-one-copy": {
    says: "no",
    plays: [
      [{ floor: ["vampire-squid", "wreckfish"], hand: ["shape-in-the-ink", "grouper"] }, (w) => w.cast("shape-in-the-ink").ink("grouper"), { floor: ["vampire-squid 2/4", "wreckfish 4/4", "ghost 0/3", "ghost 0/3", "wreckfish 4/4"] }],
      [{ floor: ["wreckfish"], hand: ["shape-in-the-ink", "krill", "goatfish"], fight: { inks: 1 } }, (w) => w.cast("shape-in-the-ink").ink("krill", "goatfish"), { floor: ["wreckfish 4/4", "wreckfish 4/4"] }],
    ],
  },
  "doubled-ink-once": {
    says: "no",
    plays: [
      [{ floor: ["vampire-squid"], hand: ["source-heat", "black-water"] }, (w) => { w.ink("source-heat"); expect(w.dealt).toBe(2 * FALL_TUNING.ink.hunter); w.cast("black-water"); }, { dealt: 2 * FALL_TUNING.ink.hunter + 3 }],
      [{ floor: ["vampire-squid"], hand: ["krill", "moray", "goatfish"] }, (w) => w.ink("krill").end().ink("moray", "goatfish"), { spent: ["goatfish", "krill", "moray"] }],
      [{ floor: ["vampire-squid"], hand: ["krill", "moray", "goatfish"] }, refused((w) => w.ink("krill").end().ink("moray", "goatfish", "nip:g")), {}],
    ],
  },
  // ---- tricks
  "bottle-free-trick": {
    says: "yes",
    plays: [
      [{ hand: ["change-colour", "scraps"], keepsakes: ["message-in-a-bottle"] }, (w) => { w.cast("change-colour"); expect(w.paid).toBe(-2); w.cast("scraps"); }, { food: 2, paid: -2 + 1 }],
      [{ hand: ["change-colour", "scraps"], keepsakes: ["message-in-a-bottle"] }, (w) => w.cast("scraps"), { food: 2 + 2, paid: 0 }],
    ],
  },
  "doubled-trick-once": {
    says: "no",
    plays: [
      [{ floor: ["grouper"], hand: ["same-again", "scraps"] }, (w) => { w.cast("same-again"); expect(w.floor).toEqual(["grouper 3/3"]); w.cast("scraps"); }, { food: 2 + 2, floor: ["grouper 4/3"] }],
      [{ floor: ["grouper"], hand: ["scraps"], keepsakes: ["message-in-a-bottle"] }, (w) => w.cast("scraps"), { food: 2 + 2, floor: ["grouper 3/3"] }],
      // It hits for each trick of the turn: 1 for the first, 2 for the second.
      [{ floor: ["snapping-shrimp"], hand: ["same-again", "scraps"] }, (w) => w.cast("same-again").cast("scraps"), { food: 2 + 2, dealt: 1 + 2 }],
    ],
  },
  "doubled-nip": {
    says: "fact",
    plays: [
      [{ hand: ["same-again", "nip"], kin: ["kin-squid-1", "kin-squid-1"] }, (w) => w.cast("same-again").cast("nip", { at: "kin-squid-1" }), { kin: ["kin-squid-1 2/2"], dealt: 2 }],
      [{ hand: ["same-again", "nip"], kin: ["kin-isopod-1", "kin-squid-1"] }, (w) => w.cast("same-again").cast("nip", { at: "kin-isopod-1" }), { kin: ["kin-isopod-1 1/2", "kin-squid-1 2/2"], dealt: 0 }],
    ],
  },
  "held-twice": {
    says: "fact",
    plays: [
      [{ hand: ["same-again", "marine-snow"] }, (w) => { w.cast("same-again").cast("marine-snow").end(); expect(w.food).toBe(2 * 1); w.end(); }, { food: 2 * (1 + 2) }],
      [{ hand: ["marine-snow"] }, (w) => { w.cast("marine-snow").end(); expect(w.food).toBe(1); w.end(); }, { food: 1 + 2 }],
      [{ hand: ["false-bottom", "krill"], keepsakes: ["message-in-a-bottle"] }, (w) => w.cast("false-bottom").cast("krill"), { dealt: 1 + 1, floor: ["krill 3/3"] }],
    ],
  },
  // Each costs 2 or less, and so is played as the next turn starts.
  "wait-aims": {
    says: "fact",
    plays: [
      [{ hand: ["leave-it-to-wait", "nip"], kin: ["kin-squid-1"] }, (w) => w.cast("leave-it-to-wait", { name: ["nip"] }).end(), { kin: ["kin-squid-1 2/2"], dealt: 2 }],
      [{ floor: ["rockfish", "wreckfish"], hand: ["leave-it-to-wait", "punch"] }, (w) => w.cast("leave-it-to-wait", { name: ["punch"] }).end(), { floor: ["rockfish 2/2", "wreckfish 5/5"], dealt: 5 }],
      [{ floor: ["wreckfish", "rockfish"], hand: ["leave-it-to-wait", "cannonball"] }, (w) => w.cast("leave-it-to-wait", { name: ["cannonball"] }).end(), { floor: ["wreckfish 4/4", "fry 1/1", "fry 1/1"], dealt: 2 }],
      [{ floor: ["krill", "wreckfish", "rockfish"], hand: ["leave-it-to-wait+", "one-body"] }, (w) => w.cast("leave-it-to-wait+", { name: ["one-body"] }).end(), { floor: ["krill 1/1", "wreckfish 6/6"] }],
    ],
  },
  // Bloody-Belly has swallowed the dearest trick, a Black Water; Warm Silt sinks her, and lets it out.
  "belly-not-played": {
    says: "no",
    plays: [
      [
        { floor: ["grouper"], hand: ["bloody-belly", "black-water", "same-again", "scraps", "warm-silt"], fight: { inks: 1 }, deck: PLAIN },
        (w) => {
          w.cast("bloody-belly").cast("same-again").cast("warm-silt", { name: ["bloody-belly"] });
          expect([w.dealt, w.floor, w.food]).toEqual([3, ["grouper 3/3"], 3]);
          w.cast("scraps");
        },
        { food: 3 + 2 + 2, dealt: 3, floor: ["grouper 4/3"] },
      ],
    ],
  },
  "fry-before-trick": {
    says: "yes",
    plays: [
      [{ floor: ["flashlight-fish"], hand: ["trailing-threads"] }, (w) => w.cast("trailing-threads", { at: "hunter" }), { floor: ["flashlight-fish 1/2", "fry 1/1"], also: (w) => expect(w.mark("hunter", "stung")).toBe(2) }],
      [{ floor: ["wreckfish"], hand: ["trailing-threads"] }, (w) => w.cast("trailing-threads", { at: "hunter" }), { also: (w) => expect(w.mark("hunter", "stung")).toBe(1) }],
    ],
  },
  "light-up-later": {
    says: "yes",
    plays: [
      [{ floor: ["wreckfish"], hand: ["light-up", "little-fry", "krill"] }, (w) => w.cast("light-up").cast("little-fry").cast("krill"), { floor: ["wreckfish 5/4", "fry 2/1", "krill 2/1", "fry 2/1"] }],
      [{ hand: ["light-up", "spawning-run+"] }, (w) => w.cast("light-up").cast("spawning-run+").end([["fry", "s"], ["fry", "s"]]), { dealt: 2 * 2 }],
    ],
  },
  "numb-by-then": {
    says: "fact",
    plays: [
      [{ hand: ["numb"] }, (w) => { w.cast("numb", { at: "hunter" }); expect(w.mark("hunter", "stung")).toBe(3); w.end(); }, { dealt: 3, hurt: LIGHT - 2 }],
      [{ stung: 3 }, (w) => w.end(), { dealt: 3, hurt: LIGHT }],
    ],
  },
  "gazer-let-past": {
    says: "no",
    plays: [
      [{ floor: ["stargazer", "wreckfish", "fry"] }, (w) => w.end([["fry", "g>h"]]), { dealt: 0, hurt: LIGHT - 1 - 1 }],
      [{ floor: ["stargazer", "wreckfish", "fry"] }, (w) => w.end(), { dealt: 3 + 4 + 1, hurt: LIGHT }],
    ],
  },
  "gazer-first-kills": {
    says: "no",
    run: () => {
      expect(lost({ floor: ["stargazer", "wreckfish"], health: 7 }, (w) => w.end())).toBe(FIRST);
      expect(lost({ floor: ["stargazer", "wreckfish"] }, (w) => w.end())).toBe(FIRST + SECOND);
    },
  },
  "teeth-dazzled": {
    says: "fact",
    run: () => {
      const w = new Water({ floor: ["fry"], hand: ["krill", "trade-teeth"], hunt: HUNT }, UNLIKE);
      w.ink("krill");
      expect(shownStrikes(w.es).map((x) => x.amount)).toEqual([FIRST, Math.floor(SECOND / 2)]);
      w.cast("trade-teeth", { name: ["fry"] });
      expect(w.floor).toEqual([`fry ${SECOND}/1`]);
      expect(shownStrikes(w.es).map((x) => x.amount)).toEqual([Math.floor(FIRST / 2), 1]);
    },
  },
  "arm-guards": {
    says: "no",
    plays: [[{ hand: ["it-grows-back"] }, (w) => w.cast("it-grows-back").end([["arm", "g>h"]]), { floor: ["arm 6/6"], hurt: 10 }]],
  },
  "arm-sinks": {
    says: "fact",
    plays: [
      [{ hand: ["it-grows-back", "let-go"], health: 6 }, (w) => w.cast("it-grows-back").cast("let-go", { name: ["arm"] }), { hurt: 10 }],
      [{ hand: ["it-grows-back"], health: 6 }, (w) => w.cast("it-grows-back").end([["arm", "s"]]), { hurt: 0 }],
    ],
  },
  "chum-guarded": {
    says: "no",
    plays: [
      // The hunter strikes for 4 with Through: past a 1/1, which stops 1 and loses it 1 for its own, 2 go on to Maren. The 1/1 leaves its own food as it sinks.
      [{ floor: ["wreckfish^3"], hand: ["chum"] }, (w) => w.cast("chum").end([["wreckfish", "g>h"]]), { hurt: 0, food: 0 }],
      [{ floor: ["fry"], hand: ["chum"] }, (w) => w.cast("chum").end([["fry", "g>h"]]), { hurt: 2, food: 2 + 1 }],
    ],
  },
  "cuttle-alone": {
    says: "yes",
    plays: [
      [{ hand: ["cuttlefish"], fight: { inks: 2 } }, (w) => { w.ink("cuttlefish:d"); expect(fallView(w.es, w.s).ink.takes).toBe(4); }, { floor: ["ghost 0/3", "ghost 0/3", "ghost 0/3"], hand: [] }],
      [{ hand: ["grouper", "cuttlefish"], fight: { inks: 2 } }, (w) => w.ink("grouper", "cuttlefish:h"), { floor: ["ghost 0/3"], dealt: 2 }],
    ],
  },
  "tide-dry-turn": {
    says: "fact",
    plays: [
      [{ hand: ["king-tide", "source-glow", "krill"], sources: ["source-glow"] }, (w) => {
        w.cast("king-tide").take({ t: "endTurn", payload: "" });
        // What she lays gives nothing, and the ink is there.
        w.cast("source-glow").ink("krill");
        const { glow, drift, heat, any } = w.s.mana;
        expect(glow + drift + heat + any).toBe(0);
      }, { sources: 3, spent: ["krill"] }],
    ],
  },
  "manta-later": {
    says: "yes",
    plays: [
      [{ floor: ["manta"], hand: ["pilotfish", "wreckfish"] }, (w) => { w.board("manta", "pilotfish").cast("wreckfish").end([["manta", "s>h"]]); w.end([["wreckfish", "s>h"]]); }, { dealt: 3 + 4 }],
      [{ floor: ["manta"], hand: ["pearlfish", "wreckfish"] }, (w) => w.board("manta", "pearlfish").cast("wreckfish"), { floor: ["manta 4/7", "wreckfish 4/4"] }],
    ],
  },
  // The hunter strikes for 4: a 1/1 sinks of it.
  "manta-anemone": {
    says: "fact",
    plays: [
      [{ floor: ["manta", "krill"], hand: ["cloak-anemone"] }, (w) => w.board("manta", "cloak-anemone").end([["krill", "g>h"]]), { floor: ["manta 2/5", "krill 3/3"] }],
      [{ floor: ["manta", "fry"], hand: ["cloak-anemone"] }, (w) => w.board("manta", "cloak-anemone").end([["fry", "g>h"]]), { floor: ["manta 2/7"] }],
    ],
  },
  "whale-company": {
    says: "fact",
    plays: [
      [{ hand: ["loneliest-whale"] }, (w) => w.cast("loneliest-whale"), { floor: ["loneliest-whale 11/11"] }],
      [{ hand: ["loneliest-whale", "little-fry"] }, (w) => w.cast("loneliest-whale").cast("little-fry"), { floor: ["loneliest-whale 9/9", "fry 1/1"] }],
    ],
  },
  // The hunter strikes for 4: a 1/4 with no shell sinks of it.
  "kin-keeps-words": {
    says: "yes",
    plays: [
      [{ hand: ["open-arms"], kin: ["kin-isopod-1"] }, (w) => w.cast("open-arms", { at: "kin-isopod-1" }).end([["kin-isopod-1", "g>h"]]), { floor: ["kin-isopod-1 1/4"] }],
      [{ floor: ["sea-nettle"] }, (w) => w.end([["sea-nettle", "g>h"]]), { floor: [] }],
      [{ hand: ["open-arms"], kin: ["kin-thread-1"] }, (w) => w.cast("open-arms", { at: "kin-thread-1" }).end([["kin-thread-1", "g>h"]]), { also: (w) => expect(w.mark("hunter", "stung")).toBe(2) }],
    ],
  },
};
