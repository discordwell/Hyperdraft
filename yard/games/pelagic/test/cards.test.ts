// Every card, plain and practised, let go once on a made-up floor: what comes of it is what its sentence says. The sentence
// stands above each, and what is expected was worked out from the sentence and the rules alone, never from the card's
// lines. A card of the offers or the starter's with no row here fails; the rows of a step that is out are played too.

import { describe, expect, it } from "vitest";
import { cardId } from "../../../packages/core/src/index.ts";
import { mechTextNow } from "../../../packages/core/src/mechanic.ts";
import { NAMED_CARDS } from "../content/cards.ts";
import { game } from "../content/index.ts";
import { NAMED_KEEPSAKES, SLICE_KEEPSAKES } from "../content/keepsakes.ts";
import { cost } from "../content/pool/form.ts";
import { sliceCards } from "../content/pool.ts";
import { kinBlocks, shownStrikes, strikesOn } from "../mechanics/fall/block.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { joinsHunt } from "../mechanics/fall/foes.ts";
import { has } from "../mechanics/fall/floor.ts";
import { floorNow } from "../mechanics/fall/own.ts";
import { fallCanPlay } from "../mechanics/fall/play.ts";
import { manaNow } from "../mechanics/fall/mana.ts";
import { homeOf } from "../mechanics/fall/verbs/card.ts";
import { payProblem } from "../mechanics/fall/mana.ts";
import { lineFaults } from "../mechanics/fall/lines.ts";
import { actWord, countSaid } from "../mechanics/fall/words.ts";
import { fallRunOf } from "../mechanics/state.ts";
import { LINE_MOST } from "../mechanics/types.ts";
import { packWith } from "./helpers/fight.ts";
import type { Row } from "./helpers/water.ts";
import { Water, played } from "./helpers/water.ts";

type Rows = { readonly plain: readonly Row[]; readonly practised: readonly Row[] };

/** She ends her turn with this much mana unspent; what she has then is what was held, there being no source. */
const leaves = (w: Water, n: number): void => {
  w.s.mana = { glow: 0, drift: 0, heat: 0, any: n };
  w.take({ t: "endTurn", payload: "" });
};
/** Her turn ends and the next one starts with the mana that comes of itself. */
const passed = (w: Water): Water => (w.take({ t: "endTurn", payload: "" }), w);
const stung = (is: Readonly<Record<string, number>>) => (w: Water): void => expect(Object.fromEntries(Object.keys(is).map((k) => [k, w.mark(k, "stung")]))).toEqual(is);
/** Why the first card of her hand cannot be played, in the words its tip says. */
const whyNot = (w: Water): string | null => fallCanPlay(w.es, w.s, w.es.enc.piles.hand[0]!.uid);
const manaOf = (w: Water): number => w.s.mana.glow + w.s.mana.drift + w.s.mana.heat + w.s.mana.any;

const HAND = (n: number): string[] => ["nip", "scraps", "grouper", "rockfish", "krill"].slice(0, n).sort();

const CARDS: Readonly<Record<string, Rows>> = {
  // ---- the starter --------------------------------------------------------------------------------------------------------
  grouper: {
    // Each trick gives him +1 power this turn.
    plain: [[{ floor: ["grouper"], hand: ["scraps"] }, (w) => w.cast("scraps"), { floor: ["grouper 3/3"] }]],
    // He can strike and still guard. Each trick gives him +1 power this turn. (The hunter strikes for 4 with Through, and 1 is lost at a guard.)
    practised: [
      [{ floor: ["grouper+"] }, (w) => w.end([["grouper+", "s>h"]]), { dealt: 2, hurt: 0 }],
      [{ floor: ["grouper+"], hand: ["scraps"] }, (w) => w.cast("scraps").end([["grouper+", "s>h"]]), { dealt: 3, hurt: 0 }],
    ],
  },
  goatfish: {
    // When he joins, look at your top two cards and take one.
    plain: [[{ hand: ["goatfish"], deck: ["nip", "scraps", "krill"] }, (w) => w.cast("goatfish").pick("scraps"), { hand: ["scraps"], deck: ["krill", "nip"], floor: ["goatfish 1/2"] }]],
    // When he joins or eats, look at your top two cards and take one. (After END TURN the dearest is taken, and then she draws two.)
    practised: [
      [{ hand: ["goatfish+"], deck: ["nip", "scraps", "krill"] }, (w) => w.cast("goatfish+").pick("nip"), { hand: ["nip"], deck: ["krill", "scraps"] }],
      [{ floor: ["goatfish+"], food: 2, deck: ["nip", "wreckfish", "krill", "scraps", "moray"] }, (w) => w.end([["goatfish+", "e"]]), { hand: ["krill", "scraps", "wreckfish"], floor: ["goatfish+ 3/4"].map((x) => x.replace("+", "")) }],
    ],
  },
  rockfish: {
    // A foe that hits it takes 1.
    plain: [[{ floor: ["rockfish^3"] }, (w) => w.end([["rockfish", "g>h"]]), { dealt: 1, hurt: 0 }]],
    // A foe that hits it takes 1 and is Stung 1. (Stung while the hunt's turn runs, it takes that as the next one starts.)
    practised: [[{ floor: ["rockfish+^3"] }, (w) => w.end([["rockfish+", "g>h"]]), { dealt: 1, also: (w) => expect(w.mark("hunter", "stung")).toBe(1) }]],
  },
  wreckfish: {
    // Young 3. When it joins, drop 2 food.
    plain: [
      [{ hand: ["wreckfish"] }, (w) => w.cast("wreckfish"), { floor: ["wreckfish 4/4"], food: 2, paid: 4 }],
      [{ hand: ["wreckfish"] }, (w) => w.cast("wreckfish", { young: true }), { floor: ["wreckfish 1/1"], food: 0, paid: 1 }],
      // Two food this turn and two the next: three are used up, it joins and drops 2, and the one left over is growth.
      [{ hand: ["wreckfish"], food: 4 }, (w) => w.cast("wreckfish", { young: true }).end().end([["wreckfish", "e"]]).end([["wreckfish", "e"]]), { floor: ["wreckfish 5/5"], food: 2 }],
    ],
    // Young 3. When it joins, drop 1 food for each of your sources.
    practised: [[{ hand: ["wreckfish+"], sources: ["source-glow", "source-drift", "source-heat"] }, (w) => w.cast("wreckfish+"), { floor: ["wreckfish 4/4"], food: 3 }]],
  },
  nip: {
    // 2 damage to a foe. If that sinks it, drop 1 more food. (A squid is 2/2 and leaves 2.)
    plain: [
      [{ hand: ["nip"], kin: ["kin-squid-1"] }, (w) => w.cast("nip", { at: "kin-squid-1" }), { kin: [], food: 3, spent: ["nip"] }],
      [{ hand: ["nip"] }, (w) => w.cast("nip", { at: "hunter" }), { dealt: 2, food: 0 }],
    ],
    // 2 damage to a foe, and 1 more for each trick before it this turn.
    practised: [[{ hand: ["nip+", "scraps", "scraps"] }, (w) => w.cast("scraps").cast("scraps").cast("nip+", { at: "hunter" }), { dealt: 4 }]],
  },
  scraps: {
    // Drop 2 food.
    plain: [[{ hand: ["scraps"] }, (w) => w.cast("scraps"), { food: 2 }]],
    // Drop 2 food, and 2 more if anything sank this turn.
    practised: [
      [{ hand: ["scraps+"] }, (w) => w.cast("scraps+"), { food: 2 }],
      [{ hand: ["scraps+", "nip"], kin: ["kin-squid-1"] }, (w) => w.cast("nip", { at: "kin-squid-1" }).cast("scraps+"), { food: 3 + 4 }],
    ],
  },

  // ---- Glow ------------------------------------------------------------------------------------------------------------------
  krill: {
    // Shoal. As it joins, a fry joins too if another follower joined this turn.
    plain: [
      [{ hand: ["krill"], floor: ["grenadier"] }, (w) => w.cast("krill"), { floor: ["grenadier 2/1", "krill 1/1"] }],
      [{ hand: ["krill", "grenadier"] }, (w) => w.cast("grenadier").cast("krill"), { floor: ["grenadier 2/1", "krill 1/1", "fry 1/1"] }],
    ],
    // Shoal. As it joins and as it sinks, a fry joins if another follower joined this turn.
    practised: [
      [{ hand: ["krill+", "grenadier"] }, (w) => w.cast("grenadier").cast("krill+"), { floor: ["grenadier 2/1", "krill 1/1", "fry 1/1"] }],
      [{ floor: ["krill+"], hand: ["rockfish", "let-go"] }, (w) => w.cast("rockfish").cast("let-go", { name: ["krill"] }), { floor: ["rockfish 2/2", "fry 1/1"] }],
      [{ floor: ["krill+", "rockfish"], hand: ["let-go"] }, (w) => w.cast("let-go", { name: ["krill"] }), { floor: ["rockfish 2/2"] }],
      // It joined this turn and nothing else did.
      [{ floor: ["rockfish"], hand: ["krill+", "let-go"] }, (w) => w.cast("krill+").cast("let-go", { name: ["krill"] }), { floor: ["rockfish 2/2"] }],
    ],
  },
  lanternfish: {
    // Rise. Each time it goes back to your hand, it comes back 1 bigger.
    plain: [
      [{ floor: ["lanternfish"], hand: ["undertow", "jet-away"] }, (w) => w.cast("undertow", { name: ["lanternfish"] }).cast("lanternfish").cast("jet-away", { name: ["lanternfish"] }).cast("lanternfish"), { floor: ["lanternfish 3/3"] }],
      [{ hand: ["lanternfish"] }, (w) => w.cast("lanternfish").end().rise("lanternfish").cast("lanternfish"), { floor: ["lanternfish 2/2"], paid: 0 }],
    ],
    // Rise. When any follower goes back to your hand, this grows 1, even in your hand.
    practised: [
      [{ floor: ["lanternfish+", "grenadier"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["grenadier"] }), { floor: ["lanternfish 2/2"] }],
      [{ floor: ["grenadier"], hand: ["undertow", "lanternfish+"] }, (w) => w.cast("undertow", { name: ["grenadier"] }).cast("lanternfish+"), { floor: ["lanternfish 2/2"] }],
      [{ floor: ["lanternfish+"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["lanternfish"] }).cast("lanternfish+"), { floor: ["lanternfish 2/2"] }],
    ],
  },
  "homesick-eel": {
    // Act: take a card you left at home to your hand.
    plain: [
      [{ floor: ["homesick-eel"], home: ["nip", "wreckfish"] }, (w) => w.act("homesick-eel", { name: ["wreckfish"] }), { hand: ["wreckfish"], paid: 0 }],
      // It is at home for the fight's end, and nobody can fetch it twice.
      [{ floor: ["homesick-eel", "homesick-eel"], home: ["nip"] }, (w) => w.act("homesick-eel", { name: ["nip"] }), { hand: ["nip"], also: (w) => expect(() => w.act("homesick-eel", { name: ["nip"] })).toThrow("refused") }],
      // The card is as it was at home, and is played from the hand as any other.
      [{ floor: ["homesick-eel"], home: ["wreckfish+"], sources: ["source-glow"] }, (w) => w.act("homesick-eel", { name: ["wreckfish+"] }).cast("wreckfish+"), { floor: ["homesick-eel 1/3", "wreckfish 4/4"], paid: 4, food: 1 }],
      // Whale Rib's two have come from home already, and are not there to be fetched.
      [{ floor: ["homesick-eel"], home: ["rockfish", "wreckfish", "nip"], keepsakes: ["whale-rib"] }, (w) => w.act("homesick-eel", { name: ["nip"] }), { hand: ["nip"], also: (w) => expect(homeOf(w.es, w.s)).toEqual([]) }],
    ],
    // Act: take a card you left at home to your hand. It costs 1 less for each turn this has stood. (It has stood one turn; then two, at 4 less 2.)
    practised: [
      [{ floor: ["homesick-eel+"], home: ["wreckfish"] }, (w) => w.act("homesick-eel+", { name: ["wreckfish"] }).cast("wreckfish"), { paid: 4 - 1 }],
      [{ floor: ["homesick-eel+"], home: ["wreckfish"] }, (w) => w.end().act("homesick-eel+", { name: ["wreckfish"] }).cast("wreckfish"), { paid: 4 - 2 }],
    ],
  },
  "little-fry": {
    // A fry joins. Draw a card.
    plain: [[{ hand: ["little-fry"] }, (w) => w.cast("little-fry"), { floor: ["fry 1/1"], hand: HAND(1) }]],
    // A fry joins. Draw a card. If it is not your first card this turn, do both again.
    practised: [
      [{ hand: ["little-fry+"] }, (w) => w.cast("little-fry+"), { floor: ["fry 1/1"], hand: HAND(1) }],
      [{ hand: ["little-fry+", "scraps"], deck: ["nip", "krill", "moray"] }, (w) => w.cast("scraps").cast("little-fry+"), { floor: ["fry 1/1", "fry 1/1"], hand: ["krill", "nip"] }],
    ],
  },
  moray: {
    // When it joins, your biggest other follower strikes now.
    plain: [[{ floor: ["grenadier", "wreckfish"], hand: ["moray"] }, (w) => w.cast("moray"), { dealt: 4, floor: ["grenadier 2/1", "wreckfish 4/4", "moray 3/2"] }]],
    // When it joins and each time it strikes, your biggest other follower strikes now.
    practised: [
      [{ floor: ["grenadier", "wreckfish"], hand: ["moray+"] }, (w) => w.cast("moray+"), { dealt: 4 }],
      [{ floor: ["moray+", "wreckfish"] }, (w) => w.end([["moray+", "s"]]), { dealt: 3 + 4 }],
    ],
  },
  bristlemouth: {
    // Shoal. +1/+1 for each other Bristlemouth on your floor. More will be offered.
    plain: [[{ floor: ["bristlemouth", "bristlemouth"], hand: ["bristlemouth"] }, (w) => w.cast("bristlemouth"), { floor: ["bristlemouth 3/3", "bristlemouth 3/3", "bristlemouth 3/3"] }]],
    // Shoal. +1/+1 for each other Bristlemouth on your floor or spent. More will be offered.
    practised: [[{ floor: ["bristlemouth"], spent: ["bristlemouth", "bristlemouth"], hand: ["bristlemouth+"] }, (w) => w.cast("bristlemouth+"), { floor: ["bristlemouth 2/2", "bristlemouth 4/4"] }]],
  },
  "bomber-worm": {
    // When it joins, Dazzle a foe.
    plain: [
      [{ hand: ["bomber-worm"], kin: ["kin-squid-1"] }, (w) => w.cast("bomber-worm", { at: "kin-squid-1" }), { floor: ["bomber-worm 1/2"], also: (w) => expect([w.mark("kin-squid-1", "dazzled"), w.mark("hunter", "dazzled")]).toEqual([1, 0]) }],
      // The hunter's next strike is halved: 4 is 2.
      [{ hand: ["bomber-worm"] }, (w) => w.cast("bomber-worm", { at: "hunter" }).end(), { hurt: 2 }],
    ],
    // When it joins and when it sinks, Dazzle a foe.
    practised: [
      [{ floor: ["bomber-worm+"], hand: ["let-go"], kin: ["kin-squid-1"] }, (w) => w.cast("let-go", { name: ["bomber-worm"] }), { floor: [], also: (w) => expect(w.mark("kin-squid-1", "dazzled") + w.mark("hunter", "dazzled")).toBe(1) }],
      [{ hand: ["bomber-worm+"], kin: ["kin-squid-1"] }, (w) => w.cast("bomber-worm+", { at: "kin-squid-1" }), { also: (w) => expect(w.mark("kin-squid-1", "dazzled")).toBe(1) }],
    ],
  },
  "spawning-run": {
    // Two fry join. This card costs 1 less for each that joined this turn.
    plain: [
      [{ hand: ["spawning-run"] }, (w) => w.cast("spawning-run"), { floor: ["fry 1/1", "fry 1/1"], paid: 2 }],
      [{ hand: ["spawning-run", "krill"] }, (w) => w.cast("krill").cast("spawning-run"), { floor: ["krill 1/1", "fry 1/1", "fry 1/1"], paid: 1 + 1 }],
    ],
    // Two fry join, Quick. This card costs 1 less for each that joined this turn.
    practised: [[{ hand: ["spawning-run+", "krill"] }, (w) => w.cast("krill").cast("spawning-run+").end([["fry", "s"], ["fry", "s"]]), { dealt: 2 }]],
  },
  "lantern-shark": {
    // Shoal. When three or more strike together, a fry joins in. (The shark has 2, +1 for each of the three others.)
    plain: [
      [{ floor: ["lantern-shark", "grenadier", "grenadier"] }, (w) => w.end([["lantern-shark", "s"], ["grenadier", "s"], ["grenadier", "s"]]), { dealt: 5 + 2 + 2 + 1, floor: ["lantern-shark 2/3", "grenadier 2/1", "grenadier 2/1", "fry 1/1"] }],
      [{ floor: ["lantern-shark", "grenadier"] }, (w) => w.end([["lantern-shark", "s"], ["grenadier", "s"]]), { dealt: 3 + 2 }],
    ],
    // Shoal. For every two that strike together, a fry joins in.
    practised: [
      [{ floor: ["lantern-shark+", "grenadier"] }, (w) => w.end([["lantern-shark+", "s"], ["grenadier", "s"]]), { dealt: 4 + 2 + 1 }],
      [{ floor: ["lantern-shark+", "grenadier", "grenadier", "grenadier"] }, (w) => w.end([["lantern-shark+", "s"], ["grenadier", "s"], ["grenadier", "s"], ["grenadier", "s"]]), { dealt: 7 + 6 + 2 }],
    ],
  },
  "herring-ball": {
    // When it joins, two fry join. When a fry sinks, this grows 1.
    plain: [
      [{ hand: ["herring-ball"] }, (w) => w.cast("herring-ball"), { floor: ["herring-ball 0/3", "fry 1/1", "fry 1/1"] }],
      [{ floor: ["herring-ball", "fry"], hand: ["let-go"] }, (w) => w.cast("let-go", { name: ["fry"] }), { floor: ["herring-ball 1/4"] }],
    ],
    // When it joins, two fry join. When a fry joins or sinks, this grows 1.
    practised: [
      [{ hand: ["herring-ball+"] }, (w) => w.cast("herring-ball+"), { floor: ["herring-ball 2/5", "fry 1/1", "fry 1/1"] }],
      [{ floor: ["herring-ball+", "fry"], hand: ["let-go"] }, (w) => w.cast("let-go", { name: ["fry"] }), { floor: ["herring-ball 1/4"] }],
    ],
  },
  pyrosome: {
    // Once a turn, what a follower does as it joins happens twice.
    plain: [
      [{ floor: ["pyrosome"], hand: ["wreckfish"] }, (w) => w.cast("wreckfish"), { food: 4 }],
      [{ floor: ["pyrosome"], hand: ["wreckfish", "wreckfish"] }, (w) => w.cast("wreckfish").cast("wreckfish"), { food: 6 }],
    ],
    // Once a turn, what a follower does as it joins happens twice. The same goes for sinking.
    // (Eelpout: 2 food left, Vent 2 twice out of 5 + 2, and the cannonball's own 2.)
    practised: [
      [{ floor: ["pyrosome+"], hand: ["wreckfish"] }, (w) => w.cast("wreckfish"), { food: 4 }],
      [{ floor: ["pyrosome+", "eelpout"], hand: ["let-go"], food: 5 }, (w) => w.cast("let-go", { name: ["eelpout"] }), { food: 3, dealt: 12 + 2 }],
    ],
  },
  "cleaner-shrimp": {
    // Rise. When it joins, another follower gets one more strike this turn.
    plain: [
      [{ floor: ["grenadier"], hand: ["cleaner-shrimp"] }, (w) => w.cast("cleaner-shrimp", { name: ["grenadier"] }).end([["grenadier", "s"]]), { dealt: 4 }],
      [{ floor: ["grenadier", "cleaner-shrimp"] }, (w) => { w.rise("cleaner-shrimp").cast("cleaner-shrimp", { name: ["grenadier"] }); expect(w.paid).toBe(1); w.end([["grenadier", "s"]]); }, { dealt: 4 }],
    ],
    // Rise. When it joins, another follower gets one more strike this turn, and can still guard.
    practised: [[{ floor: ["grenadier"], hand: ["cleaner-shrimp+"] }, (w) => w.cast("cleaner-shrimp+", { name: ["grenadier"] }).end([["grenadier", "s>h"]]), { dealt: 4 }]],
  },
  "comb-jelly": {
    // When it joins, gain 1 mana of any colour for each that joined this turn, counting itself. (Two fry, a jelly: 3. The run costs 2, she costs 2.)
    plain: [[{ hand: ["spawning-run", "comb-jelly"] }, (w) => w.cast("spawning-run").cast("comb-jelly"), { paid: 2 + 2 - 3 }]],
    // When it joins, gain 1 mana of any colour for each follower that joined or sank this turn, counting itself. (One fry sank for 2 mana.)
    practised: [[{ floor: ["fry"], hand: ["let-go", "comb-jelly+"] }, (w) => w.cast("let-go", { name: ["fry"] }).cast("comb-jelly+"), { paid: 2 + 2 - 2 }]],
  },
  "spawn-and-die": {
    // Sink a follower. A fry joins for each point of its power.
    plain: [[{ floor: ["wreckfish"], hand: ["spawn-and-die"] }, (w) => w.cast("spawn-and-die", { name: ["wreckfish"] }), { floor: Array(4).fill("fry 1/1") as string[], food: 3 }]],
    // Sink a follower. A fry joins for each point of its power and its toughness. (Eight join, two sink for room.)
    practised: [[{ floor: ["wreckfish"], hand: ["spawn-and-die+"] }, (w) => w.cast("spawn-and-die+", { name: ["wreckfish"] }), { floor: Array(6).fill("fry 1/1") as string[], food: 3 + 2 }]],
  },
  "follow-the-light": {
    // Whatever your followers did as they joined this turn, they do again.
    plain: [
      [{ hand: ["wreckfish", "follow-the-light"] }, (w) => w.cast("wreckfish").cast("follow-the-light"), { food: 4 }],
      [{ floor: ["wreckfish"], hand: ["follow-the-light"] }, (w) => w.cast("follow-the-light"), { food: 0 }],
    ],
    // Whatever your followers did as they joined this turn or last, they do again.
    practised: [[{ hand: ["wreckfish", "follow-the-light+"] }, (w) => w.cast("wreckfish").end().cast("follow-the-light+"), { food: 4 }]],
  },
  hatchetfish: {
    // Shoal. On a turn you play a trick, nothing can block it. (An isopod blocks what it lives through.)
    plain: [
      [{ floor: ["hatchetfish", "grenadier"], hand: ["scraps"], kin: ["kin-isopod-1"] }, (w) => w.cast("scraps").end([["hatchetfish", "s"], ["grenadier", "s"]]), { dealt: 3 }],
      [{ floor: ["hatchetfish"], kin: ["kin-isopod-1"] }, (w) => w.end([["hatchetfish", "s"]]), { dealt: 0 }],
    ],
    // Shoal. On a turn you play a trick, nothing can block any of your Shoal.
    practised: [
      [{ floor: ["hatchetfish+", "krill"], hand: ["scraps"], kin: ["kin-isopod-1"] }, (w) => w.cast("scraps").end([["hatchetfish+", "s"], ["krill", "s"]]), { dealt: 3 + 2 }],
      [{ floor: ["hatchetfish+", "grenadier"], hand: ["scraps"], kin: ["kin-isopod-1"] }, (w) => w.cast("scraps").end([["hatchetfish+", "s"], ["grenadier", "s"]]), { dealt: 3 }],
      // All have Shoal beside an Orange Roughy.
      [{ floor: ["hatchetfish+", "orange-roughy", "grenadier"], hand: ["scraps"], kin: ["kin-isopod-1"] }, (w) => w.cast("scraps").end([["hatchetfish+", "s"], ["orange-roughy", "s"], ["grenadier", "s"]]), { dealt: 4 + 5 + 4 }],
      [{ floor: ["hatchetfish+", "krill"], kin: ["kin-isopod-1"] }, (w) => w.end([["hatchetfish+", "s"], ["krill", "s"]]), { dealt: 3 }],
    ],
  },
  "light-up": {
    // All followers have +1 power this turn for each trick you played, this one too. Draw a card. (One that joins later has it too.)
    plain: [
      [{ floor: ["rockfish"], hand: ["scraps", "krill", "light-up", "moray"] }, (w) => w.cast("scraps").cast("krill").cast("light-up").cast("moray"), { floor: ["rockfish 4/2", "krill 3/1", "moray 5/2"], dealt: 4 }],
      [{ floor: ["rockfish"], hand: ["light-up"], deck: ["krill"] }, (w) => w.cast("light-up"), { floor: ["rockfish 3/2"], hand: ["krill"] }],
      [{ floor: ["rockfish"], hand: ["light-up"] }, (w) => w.cast("light-up").end(), { floor: ["rockfish 2/2"] }],
    ],
    // All followers have +1 power this turn for each card you played, this one too. Draw a card.
    practised: [[{ floor: ["rockfish"], hand: ["scraps", "krill", "light-up+"] }, (w) => w.cast("scraps").cast("krill").cast("light-up+"), { floor: ["rockfish 5/2", "krill 4/1"] }]],
  },
  "flashlight-fish": {
    // When you play a trick, a fry joins. (One that happens twice is played once.)
    plain: [
      [{ floor: ["flashlight-fish"], hand: ["scraps"] }, (w) => w.cast("scraps"), { floor: ["flashlight-fish 1/2", "fry 1/1"] }],
      [{ floor: ["flashlight-fish"], hand: ["same-again", "scraps"] }, (w) => w.cast("same-again").cast("scraps"), { floor: ["flashlight-fish 1/2", "fry 1/1", "fry 1/1"], food: 4 }],
    ],
    // When you play a trick or ink, a fry joins, Quick.
    practised: [[{ floor: ["flashlight-fish+"], hand: ["scraps", "nip"] }, (w) => w.cast("scraps").ink("nip:g").end([["fry", "s"], ["fry", "s"]]), { dealt: 2, floor: ["flashlight-fish 1/2", "fry 1/1", "fry 1/1"] }]],
  },
  "orange-roughy": {
    // All followers have Shoal. (It counts those that strike, and no other.)
    plain: [
      [{ floor: ["orange-roughy", "moray", "grenadier"] }, (w) => w.end([["orange-roughy", "s"], ["moray", "s"], ["grenadier", "s"]]), { dealt: 5 + 5 + 4 }],
      [{ floor: ["orange-roughy", "moray", "grenadier"] }, (w) => w.end([["orange-roughy", "s"], ["grenadier", "s"]]), { dealt: 4 + 3 }],
    ],
    // All followers have Shoal, and it counts those that sank this turn.
    practised: [
      [{ floor: ["orange-roughy+", "moray", "fry"], hand: ["let-go"] }, (w) => w.cast("let-go", { name: ["fry"] }).end([["orange-roughy+", "s"], ["moray", "s"]]), { dealt: 1 + 5 + 5 }],
      // A squid blocks the moray and both sink: the moray struck and sank, and is one.
      [{ floor: ["moray", "orange-roughy+"], kin: ["kin-squid-1"] }, (w) => w.end([["moray", "s"], ["orange-roughy+", "s"]]), { dealt: 4, kin: [], floor: ["orange-roughy 3/4"] }],
    ],
  },
  barreleye: {
    // Every second strike of yours in a turn draws you a card. (She draws two after.)
    plain: [
      [{ floor: ["barreleye", "moray"] }, (w) => w.end([["barreleye", "s"], ["moray", "s"]]), { hand: HAND(1 + 2) }],
      [{ floor: ["barreleye", "moray"] }, (w) => w.end([["moray", "s"]]), { hand: HAND(2) }],
      [{ floor: ["barreleye", "frilled-shark"] }, (w) => w.end([["frilled-shark", "s"]]), { hand: HAND(1 + 2) }],
      // A strike made now is one of them.
      [{ floor: ["barreleye", "moray"], hand: ["punch"] }, (w) => w.cast("punch", { name: ["moray"] }).end([["barreleye", "s"]]), { hand: HAND(1 + 2) }],
    ],
    // Every second strike of yours in a turn draws you a card, and this grows 1.
    practised: [
      [{ floor: ["barreleye+", "moray", "grenadier", "rockfish"] }, (w) => w.end([["barreleye+", "s"], ["moray", "s"], ["grenadier", "s"], ["rockfish", "s"]]), { hand: HAND(2 + 2), floor: ["barreleye 4/5", "moray 3/2", "grenadier 2/1", "rockfish 2/2"] }],
      [{ floor: ["barreleye+", "moray", "grenadier"] }, (w) => w.end([["barreleye+", "s"], ["moray", "s"], ["grenadier", "s"]]), { hand: HAND(1 + 2), floor: ["barreleye 3/4", "moray 3/2", "grenadier 2/1"] }],
    ],
  },
  "strawberry-squid": {
    // It strikes once for each card you drew this turn. (She drew two as it started.)
    plain: [
      [{ floor: ["strawberry-squid"] }, (w) => w.end([["strawberry-squid", "s"]]), { dealt: 2 }],
      [{ floor: ["strawberry-squid"], hand: ["little-fry"] }, (w) => w.cast("little-fry").end([["strawberry-squid", "s"]]), { dealt: 3 }],
      [{ floor: ["strawberry-squid"], turn: { drawn: 0 } }, (w) => w.end([["strawberry-squid", "s"]]), { dealt: 0 }],
    ],
    // It strikes once for each card you played or drew this turn.
    practised: [[{ floor: ["strawberry-squid+"], hand: ["little-fry"] }, (w) => w.cast("little-fry").end([["strawberry-squid+", "s"]]), { dealt: 3 + 1 }]],
  },
  "bait-ball": {
    // This round, all followers can strike and still guard.
    plain: [
      [{ floor: ["wreckfish^1", "rockfish"], hand: ["bait-ball"], kin: ["kin-light-1"] }, (w) => w.cast("bait-ball").end([["wreckfish", "s>h"], ["rockfish", "s>kin-light-1"]]), { dealt: 5 + 2, hurt: 0 }],
      [{ floor: ["wreckfish^1"], hand: ["bait-ball"] }, (w) => { w.cast("bait-ball").end([["wreckfish", "s>h"]]); expect(() => w.end([["wreckfish", "s>h"]])).toThrow(); }, { dealt: 5 }],
    ],
    // This round, all followers can strike and still guard. Each strike they stop draws you a card.
    practised: [
      [{ floor: ["wreckfish^1", "rockfish"], hand: ["bait-ball+"], kin: ["kin-squid-1"] }, (w) => w.cast("bait-ball+").end([["wreckfish", "s>h"], ["rockfish", "g>kin-squid-1"]]), { hurt: 0, hand: HAND(2 + 2) }],
      // A strike that goes on past its guard is not stopped: 4 less a fry's 1, less 1.
      [{ floor: ["fry"], hand: ["bait-ball+"] }, (w) => w.cast("bait-ball+").end([["fry", "s>h"]]), { dealt: 1, hurt: 2, hand: HAND(2) }],
    ],
  },

  // ---- Drift -----------------------------------------------------------------------------------------------------------------
  "sea-cucumber": {
    // Gulp 2. It keeps its growth all fight, wherever it goes.
    plain: [
      [{ floor: ["sea-cucumber"], food: 3 }, (w) => w.end([["sea-cucumber", "s"]]), { floor: ["sea-cucumber 2/4"], food: 1, dealt: 2 }],
      [{ floor: ["sea-cucumber^3"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["sea-cucumber"] }).cast("sea-cucumber"), { floor: ["sea-cucumber 3/5"] }],
      [{ floor: ["sea-cucumber^3"], hand: ["let-go", "the-bones-rise"] }, (w) => w.cast("let-go", { name: ["sea-cucumber"] }).cast("the-bones-rise", { name: ["sea-cucumber"] }), { floor: ["sea-cucumber 3/5"] }],
    ],
    // Gulp 2, or its power if more. It keeps its growth all fight, wherever it goes.
    practised: [
      [{ floor: ["sea-cucumber+^4"], food: 6 }, (w) => w.end([["sea-cucumber+", "s"]]), { floor: ["sea-cucumber 8/10"], food: 2, dealt: 8 }],
      [{ floor: ["sea-cucumber+"], food: 6 }, (w) => w.end([["sea-cucumber+", "s"]]), { floor: ["sea-cucumber 2/4"], food: 4 }],
      [{ floor: ["sea-cucumber+^3"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["sea-cucumber"] }).cast("sea-cucumber+"), { floor: ["sea-cucumber 3/5"] }],
    ],
  },
  "giant-larvacean": {
    // When it leaves your floor, drop 3 food.
    plain: [
      [{ floor: ["giant-larvacean"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["giant-larvacean"] }), { food: 3, hand: ["giant-larvacean"] }],
      [{ floor: ["giant-larvacean"], hand: ["let-go"] }, (w) => w.cast("let-go", { name: ["giant-larvacean"] }), { food: 2 + 3 }],
    ],
    // When it leaves your floor, drop 3 food. When any other follower does, drop 1.
    practised: [
      [{ floor: ["giant-larvacean+", "grenadier"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["grenadier"] }), { food: 1 }],
      [{ floor: ["giant-larvacean+"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["giant-larvacean"] }), { food: 3 }],
    ],
  },
  grenadier: {
    // When another follower sinks, it grows 1.
    plain: [
      [{ floor: ["grenadier", "fry"], hand: ["let-go"] }, (w) => w.cast("let-go", { name: ["fry"] }), { floor: ["grenadier 3/2"] }],
      [{ floor: ["grenadier"], hand: ["nip"], kin: ["kin-squid-1"] }, (w) => w.cast("nip", { at: "kin-squid-1" }), { floor: ["grenadier 2/1"] }],
    ],
    // When anything else sinks, on either side, it grows 1.
    practised: [[{ floor: ["grenadier+", "fry"], hand: ["nip", "let-go"], kin: ["kin-squid-1"] }, (w) => w.cast("nip", { at: "kin-squid-1" }).cast("let-go", { name: ["fry"] }), { floor: ["grenadier 4/3"] }]],
  },
  "swimming-cucumber": {
    // When it sinks, it goes on top of your deck.
    plain: [[{ floor: ["swimming-cucumber"], hand: ["let-go"], deck: ["nip"] }, (w) => w.cast("let-go", { name: ["swimming-cucumber"] }), { deck: ["swimming-cucumber", "nip"], spent: ["let-go"] }]],
    // When it sinks, it goes back to your hand.
    practised: [[{ floor: ["swimming-cucumber+"], hand: ["let-go"] }, (w) => w.cast("let-go", { name: ["swimming-cucumber"] }), { hand: ["swimming-cucumber+"], spent: ["let-go"] }]],
  },
  "feather-star": {
    // When it joins, look at the top three cards of your deck. Take one; the others go in your spent pile.
    plain: [[{ hand: ["feather-star"], deck: ["nip", "scraps", "grouper", "rockfish"] }, (w) => w.cast("feather-star").pick("scraps"), { hand: ["scraps"], spent: ["grouper", "nip"], deck: ["rockfish"], floor: ["feather-star 1/3"] }]],
    // When it joins, look at the top three cards of your deck. Take one; the others go in your spent pile, and it grows 1 for each follower among them.
    practised: [[{ hand: ["feather-star+"], deck: ["nip", "krill", "grouper", "rockfish"] }, (w) => w.cast("feather-star+").pick("nip"), { hand: ["nip"], spent: ["grouper", "krill"], floor: ["feather-star 3/5"] }]],
  },
  settle: {
    // Drop 3 food. If a follower sank this turn, draw a card.
    plain: [
      [{ hand: ["settle"] }, (w) => w.cast("settle"), { food: 3, hand: [] }],
      [{ hand: ["settle", "let-go"], floor: ["fry"] }, (w) => w.cast("let-go", { name: ["fry"] }).cast("settle"), { food: 1 + 3, hand: HAND(1) }],
    ],
    // Drop 1 food for each of your sources. If a follower sank this turn, draw a card.
    practised: [[{ hand: ["settle+", "let-go"], floor: ["fry"], sources: ["source-glow", "source-glow", "source-heat", "source-drift"] }, (w) => w.cast("let-go", { name: ["fry"] }).cast("settle+"), { food: 1 + 4, hand: HAND(1) }]],
  },
  sinking: {
    // Sink a follower. Two fry join. Draw a card for every 2 power it had, at least one.
    plain: [
      [{ floor: ["wreckfish"], hand: ["sinking"] }, (w) => w.cast("sinking", { name: ["wreckfish"] }), { floor: ["fry 1/1", "fry 1/1"], hand: HAND(2) }],
      [{ floor: ["fry"], hand: ["sinking"] }, (w) => w.cast("sinking", { name: ["fry"] }), { floor: ["fry 1/1", "fry 1/1"], hand: HAND(1) }],
    ],
    // Sink a follower. Two fry join. Draw a card for every 2 power it had, at least one. Your biggest grows 1 for each card.
    practised: [[{ floor: ["wreckfish", "rockfish"], hand: ["sinking+"] }, (w) => w.cast("sinking+", { name: ["wreckfish"] }), { floor: ["rockfish 4/4", "fry 1/1", "fry 1/1"], hand: HAND(2) }]],
  },
  "old-bones": {
    // Take a follower back from your spent pile. This card costs 1 less for each follower that sank this turn.
    plain: [
      [{ hand: ["old-bones"], spent: ["grenadier", "nip"] }, (w) => w.cast("old-bones", { name: ["grenadier"] }), { hand: ["grenadier"], paid: 2 }],
      [{ hand: ["old-bones", "let-go"], floor: ["fry"], spent: ["grenadier"] }, (w) => w.cast("let-go", { name: ["fry"] }).cast("old-bones", { name: ["grenadier"] }), { hand: ["grenadier"], paid: 2 + 1 }],
    ],
    // Take a follower back from your spent pile. For each that sank this turn, the dearest one left comes too.
    practised: [[{ hand: ["old-bones+", "let-go"], floor: ["fry"], spent: ["grenadier", "rockfish"] }, (w) => w.cast("let-go", { name: ["fry"] }).cast("old-bones+", { name: ["grenadier"] }), { hand: ["grenadier", "rockfish"] }]],
  },
  "splitting-star": {
    // Act: it splits in two, each half its size, rounded up. (A 3/3 makes two 2/2.)
    plain: [[{ floor: ["splitting-star^1"] }, (w) => w.act("splitting-star"), { floor: ["splitting-star 2/2", "splitting-star 2/2"] }]],
    // Act: it splits in two, each as big as it was.
    practised: [[{ floor: ["splitting-star+^1"] }, (w) => w.act("splitting-star+"), { floor: ["splitting-star 3/3", "splitting-star 3/3"] }]],
  },
  "sea-lily": {
    // When another follower joins, drop 1 food for each that joined this turn.
    plain: [
      [{ floor: ["sea-lily"], hand: ["rockfish", "grouper"] }, (w) => w.cast("rockfish").cast("grouper"), { food: 1 + 2 }],
      [{ hand: ["sea-lily"] }, (w) => w.cast("sea-lily"), { food: 0 }],
    ],
    // When another follower joins, drop 1 food for each that joined this turn or last.
    practised: [[{ floor: ["sea-lily+"], hand: ["rockfish"], last: { joined: 3 } }, (w) => w.cast("rockfish"), { food: 1 + 3 }]],
  },
  "bone-worm": {
    // As your turn starts, it eats your dearest spent card and grows by its cost. (A Lancetfish costs 4.)
    plain: [[{ floor: ["bone-worm"], spent: ["nip", "handsaw-fish"] }, (w) => w.end(), { floor: ["bone-worm 5/6"], spent: ["nip"] }]],
    // As your turn starts, it eats your dearest spent card and grows by its cost. As it sinks, all of them go to your hand.
    practised: [[{ floor: ["bone-worm+"], spent: ["nip", "handsaw-fish"], hand: ["let-go"], deck: ["scraps", "krill"] }, (w) => w.end().cast("let-go", { name: ["bone-worm"] }), { dealt: 5, hand: ["handsaw-fish", "krill", "scraps"] }]],
  },
  coelacanth: {
    // One joins free, from anywhere, for every four followers that sink in a fight. (Of several, one at each fourth.)
    plain: [
      [{ hand: ["coelacanth", "let-go"], floor: ["fry"], fight: { mysunk: 3 } }, (w) => w.cast("let-go", { name: ["fry"] }), { floor: ["coelacanth 7/6"], paid: 2, hand: [] }],
      [{ hand: ["let-go"], deck: ["nip", "coelacanth"], floor: ["fry"], fight: { mysunk: 3 } }, (w) => w.cast("let-go", { name: ["fry"] }), { floor: ["coelacanth 7/6"], deck: ["nip"] }],
      [{ hand: ["let-go"], spent: ["coelacanth"], floor: ["fry"], fight: { mysunk: 2 } }, (w) => w.cast("let-go", { name: ["fry"] }), { floor: [] }],
      [{ hand: ["coelacanth", "let-go"], deck: ["coelacanth"], spent: ["coelacanth"], floor: ["fry"], fight: { mysunk: 3 } }, (w) => w.cast("let-go", { name: ["fry"] }), { floor: ["coelacanth 7/6"] }],
      [{ hand: ["let-go"], deck: ["coelacanth"], spent: ["coelacanth"], floor: ["coelacanth", "fry"], fight: { mysunk: 7 } }, (w) => w.cast("let-go", { name: ["fry"] }), { floor: ["coelacanth 7/6", "coelacanth 7/6"] }],
      [{ hand: ["down-they-go"], deck: ["coelacanth", "coelacanth", "coelacanth"], floor: ["fry", "fry", "fry", "fry"], fight: { mysunk: 4 } }, (w) => w.cast("down-they-go", { name: ["fry", "fry", "fry", "fry"] }), { floor: ["coelacanth 7/6"] }],
    ],
    // One joins free, from anywhere, for every three followers that sink in a fight.
    practised: [
      [{ hand: ["let-go"], spent: ["coelacanth+"], floor: ["fry"], fight: { mysunk: 2 } }, (w) => w.cast("let-go", { name: ["fry"] }), { floor: ["coelacanth 7/6"] }],
      [{ hand: ["let-go"], deck: ["coelacanth+"], floor: ["coelacanth+", "fry"], fight: { mysunk: 5 } }, (w) => w.cast("let-go", { name: ["fry"] }), { floor: ["coelacanth 7/6", "coelacanth 7/6"] }],
    ],
  },
  "flapjack-octopus": {
    // When it joins, you can lay one more source this turn.
    plain: [
      [{ hand: ["flapjack-octopus", "source-glow", "source-drift"] }, (w) => w.cast("flapjack-octopus").cast("source-glow").cast("source-drift"), { sources: 2 }],
      [{ hand: ["source-glow", "source-drift"] }, (w) => expect(() => w.cast("source-glow").cast("source-drift")).toThrow(), { sources: 1 }],
    ],
    // You can lay one more source each turn. (Beside another that says so, two more.)
    practised: [
      [{ floor: ["flapjack-octopus+"], hand: ["source-glow", "source-drift", "source-heat"] }, (w) => { w.end().cast("source-glow").cast("source-drift"); expect(() => w.cast("source-heat")).toThrow(); }, { sources: 2 }],
      [{ floor: ["flapjack-octopus+", "flapjack-octopus+"], hand: ["source-glow", "source-drift", "source-heat"] }, (w) => w.end().cast("source-glow").cast("source-drift").cast("source-heat"), { sources: 3 }],
    ],
  },
  "handsaw-fish": {
    // When it sinks a kin, the kin comes to your hand, free this fight. (It guards against a squid of 2/2.)
    plain: [
      [
        { floor: ["handsaw-fish"], kin: ["kin-squid-1"], deck: ["nip", "scraps"] },
        (w) => w.end([["handsaw-fish", "g>kin-squid-1"]]),
        {
          kin: [],
          floor: ["handsaw-fish 4/3"],
          also: (w) => {
            expect(w.hand.length).toBe(3);
            w.cast(w.hand.find((k) => k !== "nip" && k !== "scraps")!);
            expect([w.floor[1]?.split(" ")[1], w.paid]).toEqual(["2/2", 0]);
          },
        },
      ],
    ],
    // When it sinks a kin, the kin comes to your hand, free this fight. Draw a card.
    practised: [
      [
        { floor: ["handsaw-fish+"], kin: ["kin-squid-1"], deck: ["nip", "scraps", "krill", "moray", "nip"] },
        (w) => w.end([["handsaw-fish+", "g>kin-squid-1"]]),
        // One card more than the plain one's three. The kin is hers in this fight alone.
        { kin: [], also: (w) => expect([w.hand.length, Object.values(w.state.run.deck).filter((c) => c.lifetime !== "encounter" && c.card.includes("squid"))]).toEqual([4, []]) },
      ],
    ],
  },
  "brittle-star": {
    // When it is hit, drop 2 food. (As a guard, and as a striker that is blocked.)
    plain: [
      [{ floor: ["brittle-star^1"] }, (w) => w.end([["brittle-star", "g>h"]]), { food: 2, hurt: 0 }],
      [{ floor: ["brittle-star"], kin: ["kin-isopod-1"] }, (w) => w.end([["brittle-star", "s"]]), { food: 2, dealt: 0 }],
    ],
    // When it is hit, drop 1 food for each damage it takes.
    practised: [
      [{ floor: ["brittle-star+^1"] }, (w) => w.end([["brittle-star+", "g>h"]]), { food: 4, floor: ["brittle-star 2/5"] }],
      [{ floor: ["brittle-star+"], kin: ["kin-isopod-1"] }, (w) => w.end([["brittle-star+", "s"]]), { food: 1 }],
      // Turn 3's strike of 8: it takes the 4 it has, and leaves 3 as it sinks.
      [{ floor: ["brittle-star+"] }, (w) => w.end().end([["brittle-star+", "g>h"]]), { food: 4 + 3, floor: [] }],
    ],
  },
  "tripod-fish": {
    // When food drops, it gulps 1 of it. (What a follower leaves as it sinks has dropped.)
    plain: [
      [{ floor: ["tripod-fish", "tripod-fish"], hand: ["scraps"], food: 1 }, (w) => w.cast("scraps"), { floor: ["tripod-fish 2/4", "tripod-fish 2/4"], food: 1 }],
      [{ floor: ["tripod-fish", "fry"], hand: ["let-go"] }, (w) => w.cast("let-go", { name: ["fry"] }), { floor: ["tripod-fish 2/4"], food: 0 }],
    ],
    // When food drops, it gulps 1 for each drop this turn.
    practised: [[{ floor: ["tripod-fish+"], hand: ["scraps", "scraps"] }, (w) => w.cast("scraps").cast("scraps"), { floor: ["tripod-fish 4/6"], food: 4 - 1 - 2 }]],
  },
  "stir-the-silt": {
    // Drop 1 food for each card you played this turn, this one too. Your biggest follower gulps 2. (With none, nobody eats.)
    plain: [
      [{ floor: ["rockfish"], hand: ["scraps", "krill", "stir-the-silt"] }, (w) => w.cast("scraps").cast("krill").cast("stir-the-silt"), { food: 2 + 3 - 2, floor: ["rockfish 4/4", "krill 1/1"] }],
      [{ hand: ["scraps", "stir-the-silt"] }, (w) => w.cast("scraps").cast("stir-the-silt"), { food: 2 + 2 }],
    ],
    // Drop 1 food for each card you played or drew this turn, this one too. Your biggest follower gulps 2. (Two drawn as the turn started, and Little Fry's.)
    practised: [[{ hand: ["little-fry", "stir-the-silt+"] }, (w) => w.cast("little-fry").cast("stir-the-silt+"), { food: 2 + 3 - 2, floor: ["fry 3/3"] }]],
  },
  chum: {
    // This fight: as your turn starts, drop 1 food for each health Maren lost last turn. (The hunter strikes for 4, then for 8.)
    plain: [
      [{ hand: ["chum"] }, (w) => w.cast("chum").end(), { hurt: 4, food: 4, spent: [] }],
      [{ hand: ["chum"] }, (w) => w.cast("chum").end().end(), { hurt: 12, food: 12 }],
      [{ floor: ["wreckfish^3"], hand: ["chum"] }, (w) => w.cast("chum").end([["wreckfish", "g>h"]]), { hurt: 0, food: 0 }],
      [{ hand: ["chum", "chum"] }, (w) => w.cast("chum").cast("chum").end(), { food: 8 }],
    ],
    // This fight: as your turn starts, drop 2 food for each health Maren lost last turn.
    practised: [
      [{ hand: ["chum+"] }, (w) => w.cast("chum+").end(), { hurt: 4, food: 8 }],
      // Beside the Ship's Stove, which burns what fell this turn as it ends: 3 damage for each.
      [{ hand: ["chum+"], keepsakes: ["kettle"] }, (w) => w.cast("chum+").end().end(), { hurt: 12, dealt: 3 * 8, food: 16 }],
    ],
  },
  "marine-snow": {
    // This fight: as your turn starts, drop 1 food, and 1 more each time.
    plain: [
      [{ hand: ["marine-snow"] }, (w) => w.cast("marine-snow").end().end().end(), { food: 1 + 2 + 3, spent: [] }],
      [{ hand: ["marine-snow", "marine-snow"] }, (w) => w.cast("marine-snow").cast("marine-snow").end().end(), { food: 2 + 4 }],
    ],
    // This fight: as your turn starts, drop 1 food, and 1 more each time. A follower gulps 1. (The biggest that can eat.)
    practised: [
      [{ floor: ["krill", "wreckfish"], hand: ["marine-snow+"] }, (w) => w.cast("marine-snow+").end().end(), { food: 0 + 1, floor: ["krill 1/1", "wreckfish 6/6"] }],
      [{ floor: ["krill", "giant-tube-worm^3"], hand: ["marine-snow+"] }, (w) => w.cast("marine-snow+").end(), { food: 0, floor: ["krill 2/2", "giant-tube-worm 3/7"] }],
      [{ hand: ["marine-snow+"] }, (w) => w.cast("marine-snow+").end(), { food: 1 }],
    ],
  },
  "paid-in-fish": {
    // This fight: each food can pay 1 mana of a cost, but none of its colours.
    plain: [
      // Seven mana and no colour: seven food pay all of it. It asks for its own Drift, and that no food pays.
      [{ hand: ["paid-in-fish", "sperm-whale"], food: 8, mana: { drift: 1, heat: 1 } }, (w) => w.cast("paid-in-fish").cast("sperm-whale"), { floor: ["sperm-whale 9/9"], food: 1, spent: [] }],
      [{ hand: ["swimming-cucumber", "paid-in-fish"], food: 9, mana: { drift: 1, any: 1 } }, (w) => w.cast("paid-in-fish"), { food: 9, also: (w) => expect(whyNot(w)).toBe("1 Drift short") }],
      // Her mana goes first, all of it, and food pays what is left: 7 less 2 is 5.
      [{ hand: ["paid-in-fish", "sperm-whale"], food: 6, mana: { drift: 1, heat: 2, any: 1 } }, (w) => w.cast("paid-in-fish").cast("sperm-whale"), { food: 6 - 5, also: (w) => expect(w.s.mana).toEqual({ glow: 0, drift: 0, heat: 0, any: 0 }) }],
      // One food too few for the whole one, and it comes young for one.
      [{ hand: ["paid-in-fish", "sperm-whale"], food: 6, mana: { drift: 2 } }, (w) => { w.cast("paid-in-fish"); expect(() => w.cast("sperm-whale")).toThrow("refused"); w.cast("sperm-whale", { young: true }); }, { food: 6 - 1, floor: ["sperm-whale 1/1"] }],
      [{ hand: ["everything-she-knows", "paid-in-fish"], food: 3, mana: { drift: 2 } }, (w) => w.cast("paid-in-fish"), { food: 3, also: (w) => expect(whyNot(w)).toBe("1 mana short") }],
      // Two of the same both work: a food is worth 2, and what is left of the last one is 1 more.
      [{ hand: ["paid-in-fish", "paid-in-fish", "sperm-whale", "jet-away"], food: 4, mana: { drift: 4 } }, (w) => w.cast("paid-in-fish").cast("paid-in-fish").cast("sperm-whale").cast("jet-away"), { food: 0 }],
      // Food is no mana: what counts the mana she leaves counts none of it.
      [{ hand: ["paid-in-fish"], food: 5, mana: { drift: 2 }, keepsakes: ["cracked-jar"] }, (w) => w.cast("paid-in-fish").end(), { food: 5 }],
      // What sinks leaves change, and so does whoever is cast with an Egg Case.
      [{ hand: ["paid-in-fish", "let-go", "jet-away"], floor: ["wreckfish"], food: 0, mana: { drift: 2, any: 2 } }, (w) => w.cast("paid-in-fish").cast("let-go", { name: ["wreckfish"] }).cast("jet-away"), {}],
    ],
    // This fight: each food can pay 2 mana of a cost, but none of its colours.
    practised: [
      // 7 is three food and a half; the half that is left over pays 1 more this turn, and nothing in the next.
      [{ hand: ["paid-in-fish+", "sperm-whale", "jet-away"], food: 5, mana: { drift: 2 } }, (w) => w.cast("paid-in-fish+").cast("sperm-whale").cast("jet-away"), { food: 1 }],
      [{ hand: ["paid-in-fish+", "sperm-whale", "jet-away"], food: 4, mana: { drift: 2 } }, (w) => w.cast("paid-in-fish+").cast("sperm-whale").end(), { food: 0, also: (w) => { w.s.mana.any = 0; expect(whyNot(w)).toBe("1 mana short"); } }],
      // The half is no mana either, and pays no colour.
      [{ hand: ["swimming-cucumber+", "paid-in-fish+", "sperm-whale"], food: 4, mana: { drift: 2 } }, (w) => w.cast("paid-in-fish+").cast("sperm-whale"), { food: 0, also: (w) => { expect(manaNow(w.s)).toBe(0); expect(whyNot(w)).toBe("1 Drift short"); } }],
      // The pairs that ran for ever as it was first drawn (it paid colours): each now stops at the colour. The practised cucumber comes back to the hand and leaves 2 food each time.
      [{ hand: ["swimming-cucumber+", "paid-in-fish+", "let-go"], food: 0, mana: { drift: 3, any: 1 }, keepsakes: ["egg-case", "picked-bones"] }, (w) => w.cast("paid-in-fish+").cast("swimming-cucumber+").cast("let-go", { name: ["swimming-cucumber+"] }), { hand: ["swimming-cucumber+"], also: (w) => { w.s.mana.drift = 0; w.s.mana.any = 0; expect(w.food).toBeGreaterThan(0); expect(whyNot(w)).toBe("1 Drift short"); } }],
    ],
  },
  "pelican-eel": {
    // Your followers grow 2 for each food they eat, not 1. (What is no meal is not doubled: the grenadier's 1.)
    plain: [
      [{ floor: ["pelican-eel", "wreckfish"], food: 4 }, (w) => w.end([["pelican-eel", "e"], ["wreckfish", "e"]]), { floor: ["pelican-eel 5/8", "wreckfish 8/8"], food: 0 }],
      [{ floor: ["pelican-eel", "grenadier", "fry"], hand: ["let-go"] }, (w) => w.cast("let-go", { name: ["fry"] }), { floor: ["pelican-eel 1/4", "grenadier 3/2"] }],
    ],
    // Your followers always grow twice as much.
    practised: [
      [{ floor: ["pelican-eel+", "wreckfish"], food: 2 }, (w) => w.end([["wreckfish", "e"]]), { floor: ["pelican-eel 1/4", "wreckfish 8/8"] }],
      [{ floor: ["pelican-eel+", "grenadier", "fry"], hand: ["let-go"] }, (w) => w.cast("let-go", { name: ["fry"] }), { floor: ["pelican-eel 1/4", "grenadier 4/3"] }],
    ],
  },
  "whiptail-gulper": {
    // Gulp 1. When another follower eats, its power doubles this turn. (1, 2, 4, and the food it gulps as it strikes.)
    plain: [
      [{ floor: ["whiptail-gulper", "krill", "wreckfish"], food: 5 }, (w) => w.end([["krill", "e"], ["wreckfish", "e"], ["whiptail-gulper", "s"]]), { dealt: 4 + 1, food: 0, floor: ["whiptail-gulper 2/5", "krill 3/3", "wreckfish 6/6"] }],
      [{ floor: ["whiptail-gulper"], food: 1 }, (w) => w.end([["whiptail-gulper", "s"]]), { dealt: 2 }],
    ],
    // Gulp 1. When any follower eats, its power doubles this turn. (Krill eats: 2. It gulps: 3, and that is a meal: 6.)
    practised: [[{ floor: ["whiptail-gulper+", "krill"], food: 3 }, (w) => w.end([["krill", "e"], ["whiptail-gulper+", "s"]]), { dealt: 6, floor: ["whiptail-gulper 2/5", "krill 3/3"] }]],
  },
  "basket-star": {
    // Gulp 1. Each turn, the first time a follower eats, draw a card.
    plain: [
      [{ floor: ["basket-star", "krill", "wreckfish"], food: 4 }, (w) => w.end([["krill", "e"], ["wreckfish", "e"]]), { hand: HAND(1 + 2) }],
      [{ floor: ["basket-star"], food: 1 }, (w) => w.end([["basket-star", "s"]]), { hand: HAND(1 + 2), dealt: 2 }],
      [{ floor: ["basket-star", "krill"], food: 4, deck: Array(8).fill("nip") as string[] }, (w) => w.end([["krill", "e"]]).end([["krill", "e"]]), { hand: Array(3 + 3).fill("nip") as string[] }],
    ],
    // Gulp 1. Each turn, the first time each follower eats, draw a card. (The wreckfish gulps for each shrimp, and is one follower.)
    practised: [
      [{ floor: ["basket-star+", "krill", "wreckfish"], food: 4 }, (w) => w.end([["krill", "e"], ["wreckfish", "e"]]), { hand: HAND(2 + 2) }],
      [{ floor: ["basket-star+", "wreckfish"], food: 4, hand: ["glass-shrimp", "glass-shrimp"] }, (w) => w.cast("glass-shrimp").cast("glass-shrimp"), { hand: HAND(1), food: 0 }],
    ],
  },
  gobble: {
    // A follower gulps the whole fall.
    plain: [
      [{ floor: ["krill", "wreckfish"], hand: ["gobble"], food: 7 }, (w) => w.cast("gobble", { name: ["krill"] }), { floor: ["krill 8/8", "wreckfish 4/4"], food: 0, dealt: 0 }],
      [{ floor: ["krill"], hand: ["gobble"], food: 150 }, (w) => w.cast("gobble", { name: ["krill"] }), { floor: ["krill 151/151"], food: 0 }],
    ],
    // A follower gulps the whole fall, then strikes now. (New as it is.)
    practised: [[{ hand: ["krill", "gobble+"], food: 7 }, (w) => w.cast("krill").cast("gobble+", { name: ["krill"] }), { floor: ["krill 8/8"], food: 0, dealt: 8 }]],
  },
  "cough-it-up": {
    // A follower loses what it has grown. Drop twice as much food.
    plain: [
      [{ floor: ["wreckfish^3", "krill^1"], hand: ["cough-it-up"] }, (w) => w.cast("cough-it-up", { name: ["wreckfish"] }), { floor: ["wreckfish 4/4", "krill 2/2"], food: 6 }],
      // A fry of 4/4 that took 1 is a fry of 1/1 that took 1. (An isopod blocks the Punch, and strikes for 1.)
      [{ floor: ["fry^2"], hand: ["punch", "cough-it-up"], kin: ["kin-isopod-1"] }, (w) => w.cast("punch", { name: ["fry"] }).cast("cough-it-up", { name: ["fry"] }), { floor: [], food: 6 + 1 }],
      // What a Lanternfish grew on its way through her hand is lost too: it starts again from 1.
      [{ floor: ["lanternfish"], hand: ["undertow", "undertow", "cough-it-up"] }, (w) => w.cast("undertow", { name: ["lanternfish"] }).cast("lanternfish").cast("cough-it-up", { name: ["lanternfish"] }).cast("undertow", { name: ["lanternfish"] }).cast("lanternfish"), { floor: ["lanternfish 2/2"], food: 2 }],
    ],
    // All followers lose what they have grown. Drop twice as much food.
    practised: [[{ floor: ["wreckfish^3", "krill^1"], hand: ["cough-it-up+"] }, (w) => w.cast("cough-it-up+"), { floor: ["wreckfish 4/4", "krill 1/1"], food: 8 }]],
  },
  "frilled-shark": {
    // It strikes three times. (3 each: an isopod that throws itself in front of the last blow has 4, and a shell of 1. The third goes on.)
    plain: [
      [{ floor: ["frilled-shark"] }, (w) => w.end([["frilled-shark", "s"]]), { dealt: 3 }],
      [{ floor: ["frilled-shark^2"], kin: ["kin-isopod-1"], health: 9 }, (w) => w.end([["frilled-shark", "s"]]), { dealt: 3, kin: [] }],
    ],
    // It strikes three times, and once more for every 3 it has grown.
    practised: [
      [{ floor: ["frilled-shark+^2"] }, (w) => w.end([["frilled-shark+", "s"]]), { dealt: 3 * 3 }],
      [{ floor: ["frilled-shark+^6"] }, (w) => w.end([["frilled-shark+", "s"]]), { dealt: 5 * 7 }],
    ],
  },

  // ---- Heat ------------------------------------------------------------------------------------------------------------------
  "vent-shrimp": {
    // When you Vent, it joins from your spent pile, free.
    plain: [
      [{ spent: ["vent-shrimp"], hand: ["boil-up"] }, (w) => w.cast("boil-up"), { floor: ["vent-shrimp 1/1"], paid: 2 }],
      [{ hand: ["boil-up", "vent-shrimp"] }, (w) => w.cast("boil-up"), { floor: [] }],
    ],
    // When you Vent, it joins free from your spent pile, hand or deck.
    practised: [
      [{ hand: ["boil-up", "vent-shrimp+"] }, (w) => w.cast("boil-up"), { floor: ["vent-shrimp 1/1"], hand: [], paid: 2 }],
      [{ hand: ["boil-up"], deck: ["nip", "vent-shrimp+"], spent: ["vent-shrimp+"] }, (w) => w.cast("boil-up"), { floor: ["vent-shrimp 1/1", "vent-shrimp 1/1"], deck: ["nip"] }],
    ],
  },
  eelpout: {
    // When it joins, and when it sinks, Vent 2. (Let Go takes its power, 2, off the hunter too; it leaves 2 food.)
    plain: [
      [{ hand: ["eelpout"], food: 3 }, (w) => w.cast("eelpout"), { dealt: 6, food: 1, floor: ["eelpout 2/2"] }],
      [{ floor: ["eelpout"], hand: ["let-go"], food: 3 }, (w) => w.cast("let-go", { name: ["eelpout"] }), { dealt: 2 + 6, food: 3 }],
    ],
    // When it joins, and when it sinks, Vent as much as its power.
    practised: [
      [{ hand: ["eelpout+"], food: 3 }, (w) => w.cast("eelpout+"), { dealt: 6, food: 1 }],
      [{ floor: ["eelpout+^1"], hand: ["let-go"], food: 3 }, (w) => w.cast("let-go", { name: ["eelpout"] }), { dealt: 3 + 9, food: 2 }],
    ],
  },
  "kitefin-shark": {
    // When it joins, the hunter takes 1 for each follower that sank this fight.
    plain: [[{ hand: ["kitefin-shark"], fight: { mysunk: 5, allsunk: 8 } }, (w) => w.cast("kitefin-shark"), { dealt: 5 }]],
    // When it joins, the hunter takes 1 for everything that sank this fight.
    practised: [[{ hand: ["kitefin-shark+"], fight: { mysunk: 5, allsunk: 8 } }, (w) => w.cast("kitefin-shark+"), { dealt: 8 }]],
  },
  "boil-up": {
    // Drop 1 food, then Vent 1. Do it again.
    plain: [[{ hand: ["boil-up"], food: 1 }, (w) => w.cast("boil-up"), { dealt: 6, food: 1 }]],
    // Drop 1 food, then Vent 1. Do it again, and once more for each follower that sank this turn.
    practised: [[{ hand: ["boil-up+", "let-go"], floor: ["fry"] }, (w) => w.cast("let-go", { name: ["fry"] }).cast("boil-up+"), { dealt: 1 + 9, food: 1 }]],
  },
  ventworm: {
    // As your turn ends, drop 1 food, then Vent half the fall, rounded up. (All of it at once.)
    plain: [
      [{ floor: ["ventworm", "vent-skate"], food: 4 }, (w) => w.end(), { dealt: 3 * 3, food: 4 + 1 - 3, floor: ["ventworm 1/4", "vent-skate 1/4", "pup 2/2"] }],
      [{ floor: ["ventworm"] }, (w) => w.end(), { dealt: 3, food: 0 }],
    ],
    // As your turn ends, drop 1 food, then Vent half the fall, rounded up. Your smallest grows as much.
    practised: [[{ floor: ["ventworm+", "fry"], hand: ["scraps"] }, (w) => w.cast("scraps").end(), { dealt: 6, food: 1, floor: ["ventworm 1/4", "fry 3/3"] }]],
  },
  "vent-skate": {
    // When you Vent, a 2/2 pup joins. (Boil Up Vents 1, twice.)
    plain: [
      [{ floor: ["vent-skate", "eelpout"], hand: ["let-go"], food: 2 }, (w) => w.cast("let-go", { name: ["eelpout"] }), { floor: ["vent-skate 1/4", "pup 2/2"] }],
      [{ floor: ["vent-skate"], hand: ["boil-up"] }, (w) => w.cast("boil-up"), { floor: ["vent-skate 1/4", "pup 2/2", "pup 2/2"] }],
      // With no food it is no Vent.
      [{ floor: ["vent-skate", "giant-tube-worm"] }, (w) => w.end(), { floor: ["vent-skate 1/4", "giant-tube-worm 0/4"] }],
    ],
    // When you Vent, a pup joins, as big as the food burned, at least 2/2.
    practised: [
      [{ floor: ["vent-skate+", "eelpout+^1"], hand: ["let-go"], food: 2 }, (w) => w.cast("let-go", { name: ["eelpout"] }), { floor: ["vent-skate 1/4", "pup 3/3"] }],
      [{ floor: ["vent-skate+"], hand: ["boil-up"] }, (w) => w.cast("boil-up"), { floor: ["vent-skate 1/4", "pup 2/2", "pup 2/2"] }],
    ],
  },
  cannonball: {
    // Sink a follower. Two fry join. The hunter takes the power it had.
    plain: [[{ floor: ["wreckfish^1"], hand: ["cannonball"] }, (w) => w.cast("cannonball", { name: ["wreckfish"] }), { dealt: 5, floor: ["fry 1/1", "fry 1/1"], food: 3, spent: ["cannonball", "wreckfish"] }]],
    // Sink a follower. Two fry join. The hunter takes the power and toughness it had.
    practised: [[{ floor: ["wreckfish^1"], hand: ["cannonball+"] }, (w) => w.cast("cannonball+", { name: ["wreckfish"] }), { dealt: 10, floor: ["fry 1/1", "fry 1/1"] }]],
  },
  "squat-lobster": {
    // When it joins, sink any sources. It grows 3 for each.
    plain: [
      [{ hand: ["squat-lobster"], sources: ["source-heat", "source-heat", "source-glow"] }, (w) => w.cast("squat-lobster", { name: ["source-heat", "source-heat"] }), { floor: ["squat-lobster 8/8"], sources: 1, spent: ["source-heat", "source-heat"] }],
      [{ hand: ["squat-lobster"], sources: ["source-heat"] }, (w) => w.cast("squat-lobster"), { floor: ["squat-lobster 2/2"], sources: 1 }],
    ],
    // When it joins, sink any sources. It grows 3 for each. When it sinks, lay them again.
    practised: [[{ hand: ["squat-lobster+", "let-go"], sources: ["source-heat", "source-heat", "source-glow"] }, (w) => w.cast("squat-lobster+", { name: ["source-heat", "source-heat"] }).cast("let-go", { name: ["squat-lobster"] }), { sources: 3, dealt: 8 }]],
  },
  "humboldt-squid": {
    // Before it strikes, it sinks your smallest other and grows by that one's power.
    plain: [[{ floor: ["humboldt-squid", "wreckfish", "fry"] }, (w) => w.end([["humboldt-squid", "s"]]), { dealt: 4, floor: ["humboldt-squid 4/4", "wreckfish 4/4"] }]],
    // Before it strikes, it sinks your smallest other and grows by that one's power plus toughness.
    practised: [[{ floor: ["humboldt-squid+", "wreckfish", "fry"] }, (w) => w.end([["humboldt-squid+", "s"]]), { dealt: 5, floor: ["humboldt-squid 5/5", "wreckfish 4/4"] }]],
  },
  "giant-tube-worm": {
    // It cannot eat. As your turn ends, Vent 1. It grows 1 for each food you Vent.
    plain: [
      [{ floor: ["giant-tube-worm"], food: 3 }, (w) => w.end(), { floor: ["giant-tube-worm 1/5"], dealt: 3, food: 2 }],
      // Two of them Vent 1 each, and each grows by both.
      [{ floor: ["giant-tube-worm", "giant-tube-worm"], food: 3 }, (w) => w.end(), { floor: ["giant-tube-worm 2/6", "giant-tube-worm 2/6"], dealt: 6, food: 1 }],
      [{ floor: ["giant-tube-worm"] }, (w) => w.end(), { floor: ["giant-tube-worm 0/4"], dealt: 0 }],
      [{ floor: ["giant-tube-worm", "krill"], hand: ["spout"], food: 3 }, (w) => w.cast("spout"), { floor: ["giant-tube-worm 2/6", "krill 1/1"], dealt: 6 }],
      [{ floor: ["giant-tube-worm"], hand: ["boil-up"] }, (w) => w.cast("boil-up"), { floor: ["giant-tube-worm 2/6"], dealt: 6 }],
      [{ floor: ["giant-tube-worm"], food: 3 }, (w) => expect(() => w.end([["giant-tube-worm", "e"]])).toThrow(), { food: 3 }],
    ],
    // It cannot eat. As your turn ends, Vent 1. When you Vent, it and your smallest other grow as much.
    practised: [[{ floor: ["giant-tube-worm+", "wreckfish", "krill"], hand: ["spout"], food: 3 }, (w) => w.cast("spout"), { floor: ["giant-tube-worm 2/6", "wreckfish 4/4", "krill 3/3"] }]],
  },
  "yeti-crab": {
    // Act: gain 1 mana of any colour, and 1 more if you Vented this turn. (Boil Up costs 2 and Vents twice.)
    plain: [
      [{ floor: ["yeti-crab"] }, (w) => w.act("yeti-crab"), { paid: -1 }],
      [{ floor: ["yeti-crab"], hand: ["boil-up"] }, (w) => w.cast("boil-up").act("yeti-crab"), { paid: 2 - 2 }],
    ],
    // Act: gain 1 mana of any colour, and 1 more for each Vent this turn.
    practised: [[{ floor: ["yeti-crab+"], hand: ["boil-up"] }, (w) => w.cast("boil-up").act("yeti-crab+"), { paid: 2 - 3 }]],
  },
  "trench-amphipod": {
    // When you lay a source, its power doubles this turn.
    plain: [
      [{ floor: ["trench-amphipod^2"], hand: ["source-glow"] }, (w) => w.cast("source-glow"), { floor: ["trench-amphipod 6/3"] }],
      [{ floor: ["trench-amphipod"], hand: ["nodule-field", "source-glow"] }, (w) => w.cast("nodule-field").cast("source-glow"), { floor: ["trench-amphipod 4/1"] }],
      [{ floor: ["trench-amphipod"], hand: ["source-glow"] }, (w) => w.cast("source-glow").end(), { floor: ["trench-amphipod 1/1"] }],
    ],
    // When you lay a source, it grows 1 and its power doubles this turn. (2, 4; 5, 10.)
    practised: [[{ floor: ["trench-amphipod+"], hand: ["nodule-field", "source-glow"] }, (w) => w.cast("nodule-field").cast("source-glow"), { floor: ["trench-amphipod 10/3"] }]],
  },
  spout: {
    // Drop 1 food, then Vent 2. Draw a card.
    plain: [
      [{ hand: ["spout"] }, (w) => w.cast("spout"), { dealt: 3, food: 0, hand: HAND(1) }],
      [{ hand: ["spout"], food: 1 }, (w) => w.cast("spout"), { dealt: 6, food: 0, hand: HAND(1) }],
      [{ hand: ["spout"], food: 2 }, (w) => w.cast("spout"), { dealt: 6, food: 1, hand: HAND(1) }],
    ],
    // Drop 1 food, then Vent 2, and 2 more for each Vent before it this turn. Draw a card. (Boil Up Vents twice and leaves the food as it was.)
    practised: [
      [{ hand: ["boil-up", "spout+"], food: 5 }, (w) => w.cast("boil-up").cast("spout+"), { dealt: 6 + 18, food: 0, hand: HAND(1) }],
      [{ hand: ["spout+"], food: 6 }, (w) => w.cast("spout+"), { dealt: 6, food: 5, hand: HAND(1) }],
    ],
  },
  jet: {
    // 4 damage to a foe. If you Vented this turn, it comes back to your hand.
    plain: [
      [{ hand: ["jet"] }, (w) => w.cast("jet", { at: "hunter" }), { dealt: 4, hand: [], spent: ["jet"] }],
      [{ hand: ["boil-up", "jet"], kin: ["kin-thread-1"] }, (w) => w.cast("boil-up").cast("jet", { at: "kin-thread-1" }), { dealt: 6, kin: [], hand: ["jet"], spent: ["boil-up"] }],
    ],
    // 4 damage to a foe, 1 more each time you play it again this fight. If you Vented this turn, it comes back to your hand.
    practised: [
      [{ hand: ["jet+"], turn: { vented: 1 } }, (w) => w.cast("jet+", { at: "hunter" }).cast("jet+", { at: "hunter" }).end().cast("jet+", { at: "hunter" }), { dealt: 4 + 5 + 6 }],
      // Happening twice, it is played once.
      [{ hand: ["same-again", "jet+"], turn: { vented: 1 } }, (w) => w.cast("same-again").cast("jet+", { at: "hunter" }).cast("jet+", { at: "hunter" }), { dealt: 4 + 4 + 5, hand: ["jet+"] }],
    ],
  },
  punch: {
    // A follower grows 1, then strikes now. (An isopod blocks, and strikes for 1; its shell takes 1 off.)
    plain: [
      [{ floor: ["wreckfish"], hand: ["punch"] }, (w) => w.cast("punch", { name: ["wreckfish"] }), { dealt: 5, floor: ["wreckfish 5/5"], also: (w) => expect(w.follower("wreckfish").damage).toBe(0) }],
      [{ floor: ["rockfish"], hand: ["punch"], kin: ["kin-isopod-1"] }, (w) => w.cast("punch", { name: ["rockfish"] }), { dealt: 0, kin: ["kin-isopod-1 1/2"], also: (w) => expect(w.follower("rockfish").damage).toBe(1) }],
    ],
    // A follower grows 1, then strikes now, and nothing blocks it.
    practised: [[{ floor: ["wreckfish"], hand: ["punch+"], kin: ["kin-isopod-1"] }, (w) => w.cast("punch+", { name: ["wreckfish"] }), { dealt: 5, kin: ["kin-isopod-1 1/4"] }]],
  },
  opah: {
    // It strikes once more for each Vent this turn. (Boil Up Vents 1, twice; Spout Vents 2, once.)
    plain: [
      [{ floor: ["opah"] }, (w) => w.end([["opah", "s"]]), { dealt: 3 }],
      [{ floor: ["opah"], hand: ["boil-up"] }, (w) => w.cast("boil-up").end([["opah", "s"]]), { dealt: 6 + 3 * 3 }],
      [{ floor: ["opah"], hand: ["spout"], food: 3 }, (w) => w.cast("spout").end([["opah", "s"]]), { dealt: 6 + 2 * 3 }],
    ],
    // It strikes once more for each food Vented this turn.
    practised: [[{ floor: ["opah+"], hand: ["spout"], food: 3 }, (w) => w.cast("spout").end([["opah+", "s"]]), { dealt: 6 + 3 * 3 }]],
  },
  "hot-plume": {
    // Vent the whole fall. Each kin takes 1 for every three food burned. (A squid sinks and leaves 2.)
    plain: [
      [{ hand: ["hot-plume"], food: 7, kin: ["kin-squid-1", "kin-thread-1"] }, (w) => w.cast("hot-plume"), { dealt: 21, kin: ["kin-thread-1 1/1"], food: 2 }],
      [{ hand: ["hot-plume"], food: 150, health: 1000 }, (w) => w.cast("hot-plume"), { dealt: 450, food: 0 }],
    ],
    // Vent the whole fall. Each kin takes 1 for each food burned.
    practised: [[{ hand: ["hot-plume+"], food: 2, kin: ["kin-squid-1", "kin-thread-1"] }, (w) => w.cast("hot-plume+"), { dealt: 6, kin: ["kin-thread-1 1/1"], food: 2 }]],
  },
  "scald-them": {
    // 2 damage to every foe. For each that sinks, Vent 1. (The hunter is one of them. Each of the two that sink leaves 2.)
    plain: [
      [{ hand: ["scald-them"], kin: ["kin-squid-1", "kin-thread-1", "kin-light-1"] }, (w) => w.cast("scald-them"), { kin: ["kin-thread-1 1/1"], dealt: 2 + 6, food: 4 - 2 }],
      [{ hand: ["scald-them"], food: 2 }, (w) => w.cast("scald-them"), { dealt: 2, food: 2, paid: 2 }],
    ],
    // 2 damage to every foe, and again if you Vented this turn. Vent 1 for each that sinks.
    practised: [
      [{ hand: ["boil-up", "scald-them+"], kin: ["kin-squid-1", "kin-thread-1", "kin-light-1"] }, (w) => w.cast("boil-up").cast("scald-them+"), { kin: [], dealt: 6 + 4 + 9, food: 2 + 3 + 2 - 3 }],
      [{ hand: ["scald-them+"], kin: ["kin-thread-1"] }, (w) => w.cast("scald-them+"), { kin: ["kin-thread-1 1/1"], dealt: 2 }],
    ],
  },
  "snapping-shrimp": {
    // When you play a trick, the hunter takes 1 for each trick this turn.
    plain: [[{ floor: ["snapping-shrimp"], hand: ["scraps", "scraps", "scraps"], kin: ["kin-squid-1"] }, (w) => w.cast("scraps").cast("scraps").cast("scraps"), { dealt: 1 + 2 + 3, kin: ["kin-squid-1 2/2"] }]],
    // When you play a trick, each foe takes 1 for each trick this turn.
    practised: [[{ floor: ["snapping-shrimp+"], hand: ["scraps", "scraps"], kin: ["kin-squid-1", "kin-isopod-1"] }, (w) => w.cast("scraps").cast("scraps"), { dealt: 1 + 2, kin: ["kin-isopod-1 1/3"] }]],
  },

  // ---- two and three colours --------------------------------------------------------------------------------------------------
  "glass-shrimp": {
    // Rise. When it joins, your biggest other follower gulps 2.
    plain: [[{ floor: ["grenadier", "wreckfish"], hand: ["glass-shrimp"], food: 3 }, (w) => w.cast("glass-shrimp"), { floor: ["grenadier 2/1", "wreckfish 6/6", "glass-shrimp 1/2"], food: 1 }]],
    // Rise. When it joins, each follower that has not eaten this turn gulps 1. (The shrimp is one of them.)
    practised: [[{ floor: ["grenadier", "wreckfish"], hand: ["glass-shrimp+"], food: 5 }, (w) => w.cast("glass-shrimp+"), { floor: ["grenadier 3/2", "wreckfish 5/5", "glass-shrimp 2/3"], food: 2 }]],
  },
  "snipe-eel": {
    // Rise. When it leaves your floor, a fry joins with all its growth.
    plain: [
      [{ floor: ["snipe-eel^2"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["snipe-eel"] }), { floor: ["fry 3/3"], hand: ["snipe-eel"] }],
      [{ floor: ["snipe-eel^2"] }, (w) => w.rise("snipe-eel"), { floor: ["fry 3/3"] }],
    ],
    // Rise. When it leaves your floor, two fry join, each with all its growth.
    practised: [[{ floor: ["snipe-eel+^2"], hand: ["let-go"] }, (w) => w.cast("let-go", { name: ["snipe-eel"] }), { floor: ["fry 3/3", "fry 3/3"] }]],
  },
  "sea-spider": {
    // Act: sink another follower. This grows by its toughness.
    plain: [[{ floor: ["sea-spider", "wreckfish^1", "fry"] }, (w) => w.act("sea-spider", { name: ["wreckfish"] }), { floor: ["sea-spider 7/8", "fry 1/1"], food: 3 }]],
    // Act: sink another follower. This grows by that one's power plus toughness.
    practised: [[{ floor: ["sea-spider+", "wreckfish"] }, (w) => w.act("sea-spider+", { name: ["wreckfish"] }), { floor: ["sea-spider 10/11"] }]],
  },
  "hot-light": {
    // Vent 1 for each follower that joined this turn, one at a time. (A Krill, then two more: three Vents of 1.)
    plain: [[{ hand: ["spawning-run", "krill", "hot-light"], food: 9 }, (w) => w.cast("krill").cast("spawning-run").cast("hot-light"), { dealt: 9, food: 6, also: (w) => expect(w.s.ledger.turn.vented).toBe(3) }]],
    // Vent 1 for each follower that joined or sank this turn, one at a time. (The cannonball took a fry's 1.)
    practised: [[{ hand: ["let-go", "krill", "hot-light+"], floor: ["fry"], food: 5 }, (w) => w.cast("let-go", { name: ["fry"] }).cast("krill").cast("hot-light+"), { dealt: 1 + 6, food: 5 + 1 - 2 }]],
  },
  nautilus: {
    // Rise. When it joins, draw a card for each time it joined this fight.
    plain: [
      [{ hand: ["nautilus"] }, (w) => w.cast("nautilus"), { hand: HAND(1) }],
      [{ hand: ["nautilus", "undertow"] }, (w) => w.cast("nautilus").cast("undertow", { name: ["nautilus"] }).cast("nautilus"), { hand: HAND(1 + 2) }],
    ],
    // Rise. When it joins, draw a card for each time it joined this fight. When any other joins again, draw a card.
    practised: [
      [{ hand: ["moray", "undertow", "jet-away"], floor: ["nautilus+"], deck: ["nip", "scraps", "krill", "settle"] }, (w) => w.cast("moray").cast("undertow", { name: ["moray"] }).cast("moray"), { hand: ["jet-away", "nip"] }],
      [{ hand: ["moray", "undertow", "jet-away"], floor: ["nautilus+"], deck: ["nip", "scraps", "krill", "settle"] }, (w) => w.cast("moray").cast("undertow", { name: ["moray"] }).cast("moray").cast("jet-away", { name: ["moray"] }).cast("moray"), { hand: ["nip", "scraps"] }],
      [{ hand: ["nautilus+", "undertow"] }, (w) => w.cast("nautilus+").cast("undertow", { name: ["nautilus+"] }).cast("nautilus+"), { hand: HAND(1 + 2) }],
    ],
  },
  "false-bottom": {
    // This fight: when a follower joins, the hunter takes 1 and your biggest grows 1.
    plain: [
      [{ floor: ["moray"], hand: ["false-bottom", "spawning-run"] }, (w) => w.cast("false-bottom").cast("spawning-run"), { dealt: 2, floor: ["moray 5/4", "fry 1/1", "fry 1/1"], spent: ["spawning-run"] }],
      [{ hand: ["false-bottom", "krill"] }, (w) => w.cast("false-bottom").end().cast("krill"), { dealt: 1, floor: ["krill 2/2"] }],
    ],
    // This fight: when a follower joins, the hunter takes 1 for each that joined this turn. Your biggest grows as much.
    practised: [[{ hand: ["false-bottom+", "rockfish", "grouper", "moray"] }, (w) => w.cast("false-bottom+").cast("rockfish").cast("grouper"), { dealt: 1 + 2, floor: ["rockfish 5/5", "grouper 2/3"] }]],
  },
  "octopus-squid": {
    // When a kin blocks or strikes it, Dazzle the kin. This goes to your hand, unhurt. (She draws two after.)
    plain: [[{ floor: ["octopus-squid"], kin: ["kin-squid-1"], deck: ["nip", "scraps"] }, (w) => w.end([["octopus-squid", "g>kin-squid-1"]]), { floor: [], hand: ["nip", "octopus-squid", "scraps"], spent: [] }]],
    // When a kin blocks or strikes it, Dazzle the kin. This goes to your hand, unhurt, and is free next turn.
    practised: [[{ floor: ["octopus-squid+"], kin: ["kin-squid-1"] }, (w) => w.end([["octopus-squid+", "g>kin-squid-1"]]).cast("octopus-squid+"), { floor: ["octopus-squid 3/2"], paid: 0 }]],
  },
  salp: {
    // When it joins, if there is food and room, it eats 1 and another Salp joins, which does the same.
    plain: [
      [{ hand: ["salp"], food: 2 }, (w) => w.cast("salp"), { floor: ["salp 2/2", "salp 2/2", "salp 1/1"], food: 0 }],
      [{ hand: ["salp"], food: 9, floor: ["fry", "fry", "fry", "fry"] }, (w) => w.cast("salp"), { floor: ["fry 1/1", "fry 1/1", "fry 1/1", "fry 1/1", "salp 2/2", "salp 1/1"], food: 8 }],
    ],
    // When it joins, if there is food and room, it eats 1 and another Salp joins, as grown as it, and does the same.
    practised: [[{ hand: ["salp+"], food: 2 }, (w) => w.cast("salp+"), { floor: ["salp 2/2", "salp 3/3", "salp 3/3"], food: 0 }]],
  },
  argonaut: {
    // When it joins, another follower that costs less leaves and joins again. (A Larvacean drops 3 as it leaves.)
    plain: [
      [{ floor: ["giant-larvacean^2", "wreckfish"], hand: ["argonaut"] }, (w) => w.cast("argonaut", { name: ["giant-larvacean"] }), { floor: ["wreckfish 4/4", "argonaut 2/3", "giant-larvacean 1/2"], food: 3 }],
      [{ floor: ["wreckfish"], hand: ["argonaut"] }, (w) => w.cast("argonaut"), { floor: ["wreckfish 4/4", "argonaut 2/3"], food: 0 }],
    ],
    // When it joins, all followers that cost less leave and join again. (A fry costs nothing it could be cast for.)
    practised: [[{ floor: ["giant-larvacean", "wreckfish", "giant-larvacean"], hand: ["argonaut+"] }, (w) => w.cast("argonaut+"), { floor: ["wreckfish 4/4", "argonaut 2/3", "giant-larvacean 1/2", "giant-larvacean 1/2"], food: 6 }]],
  },
  "king-crab": {
    // When a follower sinks, the hunter takes its power, at least 2. (And the cannonball's.)
    plain: [
      [{ floor: ["king-crab", "wreckfish"], hand: ["let-go"] }, (w) => w.cast("let-go", { name: ["wreckfish"] }), { dealt: 4 + 4 }],
      [{ floor: ["king-crab", "fry"], hand: ["let-go"] }, (w) => w.cast("let-go", { name: ["fry"] }), { dealt: 1 + 2 }],
      // Regression (the player of the bones, 2026-12-22): several sunk by one card, itself the last, and it heard only itself.
      [{ floor: ["king-crab", "wreckfish", "rockfish"], hand: ["down-they-go"] }, (w) => w.cast("down-they-go", { name: ["wreckfish", "rockfish", "king-crab"] }), { floor: [], dealt: 4 + 2 + 2 + 3 * 3 }],
    ],
    // When anything sinks, on either side, the hunter takes its power, at least 2.
    practised: [[{ floor: ["king-crab+"], hand: ["nip"], kin: ["kin-squid-1"] }, (w) => w.cast("nip", { at: "kin-squid-1" }), { dealt: 2 }]],
  },
  "sea-pigs": {
    // Every follower that sinks leaves food for all its toughness, growth too.
    plain: [[{ floor: ["sea-pigs", "wreckfish^2"], hand: ["let-go"] }, (w) => w.cast("let-go", { name: ["wreckfish"] }), { food: 6 }]],
    // Every follower that sinks leaves food for all its power and toughness, growth too.
    practised: [[{ floor: ["sea-pigs+", "wreckfish^2"], hand: ["let-go"] }, (w) => w.cast("let-go", { name: ["wreckfish"] }), { food: 12 }]],
  },
  "barrel-shrimp": {
    // When it joins, sink another follower. As your turns start, a fry joins.
    plain: [
      [{ floor: ["wreckfish", "grenadier"], hand: ["barrel-shrimp"] }, (w) => w.cast("barrel-shrimp", { name: ["wreckfish"] }).end(), { floor: ["grenadier 3/2", "barrel-shrimp 1/2", "fry 1/1"] }],
      [{ hand: ["barrel-shrimp"], floor: ["fry"] }, (w) => w.cast("barrel-shrimp", { name: ["fry"] }).end().end(), { floor: ["barrel-shrimp 1/2", "fry 1/1", "fry 1/1"] }],
    ],
    // When it joins, sink another follower. As your turns start, a fry joins, and 1 more per 3 toughness sunk.
    practised: [[{ floor: ["wreckfish^2"], hand: ["barrel-shrimp+"] }, (w) => w.cast("barrel-shrimp+", { name: ["wreckfish"] }).end(), { floor: ["barrel-shrimp 1/2", "fry 1/1", "fry 1/1", "fry 1/1"] }]],
  },
  "down-they-go": {
    // Sink any number of followers. For each, draw a card and Vent 1. (Each fry leaves the food it burns.)
    plain: [[{ floor: ["fry", "wreckfish", "fry"], hand: ["down-they-go"] }, (w) => w.cast("down-they-go", { name: ["fry", "fry"] }), { floor: ["wreckfish 4/4"], hand: HAND(2), dealt: 6, food: 0 }]],
    // Sink any number of followers. For each, draw a card, Vent 1 and gain 1 Heat mana.
    practised: [[{ floor: ["fry", "wreckfish", "fry"], hand: ["down-they-go+"] }, (w) => w.cast("down-they-go+", { name: ["fry", "fry"] }), { hand: HAND(2), dealt: 6, paid: 0, also: (w) => expect(w.s.mana.heat).toBe(2) }]],
  },
  "carve-the-marrow": {
    // Sink a follower. What it does as it joins happens twice. (A Wreckfish leaves 3 and drops 2.)
    plain: [[{ floor: ["wreckfish"], hand: ["carve-the-marrow"] }, (w) => w.cast("carve-the-marrow", { name: ["wreckfish"] }), { floor: [], food: 3 + 2 + 2 }]],
    // Sink a follower. What it does as it joins and as it sinks happens twice. (An Eelpout leaves 2, and Vents 2 four times.)
    practised: [
      [{ floor: ["wreckfish"], hand: ["carve-the-marrow+"] }, (w) => w.cast("carve-the-marrow+", { name: ["wreckfish"] }), { food: 3 + 2 + 2 }],
      [{ floor: ["eelpout"], hand: ["carve-the-marrow+"], food: 6 }, (w) => w.cast("carve-the-marrow+", { name: ["eelpout"] }), { dealt: 24, food: 6 + 2 - 8 }],
    ],
  },
  "immortal-jelly": {
    // Once a turn, when it sinks, it joins again.
    plain: [
      [{ floor: ["immortal-jelly^2"], hand: ["let-go"] }, (w) => w.cast("let-go", { name: ["immortal-jelly"] }), { floor: ["immortal-jelly 2/2"], dealt: 4 }],
      [{ floor: ["immortal-jelly"], hand: ["let-go", "let-go"] }, (w) => w.cast("let-go", { name: ["immortal-jelly"] }).cast("let-go", { name: ["immortal-jelly"] }), { floor: [] }],
    ],
    // Once a turn, when it sinks, it joins again, and so does the next follower to sink.
    practised: [[{ floor: ["immortal-jelly+", "rockfish"], hand: ["let-go", "let-go"] }, (w) => w.cast("let-go", { name: ["immortal-jelly"] }).cast("let-go", { name: ["rockfish"] }), { floor: ["immortal-jelly 2/2", "rockfish 2/2"] }]],
  },
  "the-bones-rise": {
    // A follower in your spent pile joins.
    plain: [[{ hand: ["the-bones-rise"], spent: ["wreckfish", "nip"] }, (w) => w.cast("the-bones-rise", { name: ["wreckfish"] }), { floor: ["wreckfish 4/4"], food: 2, paid: 4, spent: ["nip", "the-bones-rise"] }]],
    // A follower in your spent pile joins, and can act this turn.
    practised: [[{ hand: ["the-bones-rise+"], spent: ["wreckfish"] }, (w) => w.cast("the-bones-rise+", { name: ["wreckfish"] }).end([["wreckfish", "s"]]), { dealt: 4 }]],
  },
  "scale-worm": {
    // The first time you Vent each turn, drop 2 food.
    plain: [
      [{ floor: ["scale-worm"], hand: ["spout", "spout"], food: 2 }, (w) => w.cast("spout").cast("spout"), { dealt: 6 + 6, food: 2 }],
      [{ floor: ["scale-worm"], hand: ["boil-up", "boil-up"] }, (w) => w.cast("boil-up").end().cast("boil-up"), { food: 2 + 2 }],
    ],
    // Each time you Vent, drop 1 food.
    practised: [[{ floor: ["scale-worm+"], hand: ["spout", "spout"], food: 2 }, (w) => w.cast("spout").cast("spout"), { dealt: 6 + 6, food: 2 }]],
  },

  // ---- no colour ---------------------------------------------------------------------------------------------------------------
  "feel-around": {
    // Spend any cards from your hand. Draw as many, and one more.
    plain: [[{ hand: ["feel-around", "moray", "moray", "settle"] }, (w) => w.cast("feel-around", { name: ["moray", "moray"] }), { hand: [...HAND(3), "settle"].sort(), spent: ["feel-around", "moray", "moray"] }]],
    // Spend any cards from your hand. Draw as many, and one more for each trick this turn, this one too.
    practised: [[{ hand: ["feel-around+", "scraps", "moray"], deck: ["nip", "krill", "grouper", "settle"] }, (w) => w.cast("scraps").cast("feel-around+", { name: ["moray"] }), { hand: ["grouper", "krill", "nip"] }]],
  },
  "jet-away": {
    // You may take a follower back to your hand. The next strike at Maren misses.
    plain: [[{ floor: ["rockfish"], hand: ["jet-away"] }, (w) => w.cast("jet-away", { name: ["rockfish"] }).end(), { floor: [], hurt: 0 }], [{ hand: ["jet-away"] }, (w) => w.cast("jet-away").end(), { hurt: 0 }]],
    // Take any number of followers back to your hand. For each, one strike at Maren misses. (The hunter and a squid strike.)
    practised: [[{ floor: ["rockfish", "grouper"], hand: ["jet-away+"], kin: ["kin-squid-1"] }, (w) => w.cast("jet-away+", { name: ["rockfish", "grouper"] }).end(), { floor: [], hurt: 0 }]],
  },
  "bloody-belly": {
    // When it joins, it swallows the dearest trick in your hand. When it leaves, that trick happens, free.
    plain: [
      [{ hand: ["bloody-belly", "scraps", "boil-up", "undertow"] }, (w) => w.cast("bloody-belly"), { hand: ["scraps", "undertow"], dealt: 0 }],
      [{ hand: ["bloody-belly", "scraps", "boil-up", "undertow"] }, (w) => w.cast("bloody-belly").cast("undertow", { name: ["bloody-belly"] }), { dealt: 6, paid: 2, hand: ["bloody-belly", "scraps"] }],
    ],
    // When it joins, it swallows the dearest trick in your hand. When it leaves, that trick happens twice, free.
    practised: [[{ hand: ["bloody-belly+", "scraps", "boil-up", "undertow"] }, (w) => w.cast("bloody-belly+").cast("undertow", { name: ["bloody-belly"] }), { dealt: 12, paid: 2 }]],
  },
  "change-colour": {
    // Gain 1 mana of any colour. If you inked this turn, gain 1 more and draw a card.
    plain: [
      [{ hand: ["change-colour"] }, (w) => w.cast("change-colour"), { paid: -1, spent: ["change-colour"] }],
      [{ hand: ["change-colour", "nip"], deck: ["krill"] }, (w) => w.ink("nip:g").cast("change-colour"), { paid: -2, hand: ["krill"] }],
    ],
    // Gain 1 mana of any colour, or 2 if you inked this turn. Ink with other cards, and this comes back to your hand. (From the spent pile; not where it is of the ink itself, alone or beside others.)
    practised: [
      [{ hand: ["change-colour+", "nip"] }, (w) => w.cast("change-colour+").ink("nip:g"), { paid: -1, hand: ["change-colour+"], spent: ["nip"] }],
      [{ hand: ["change-colour+", "nip"] }, (w) => w.cast("change-colour+").ink("nip:g").cast("change-colour+"), { paid: -1 - 2 }],
      [{ hand: ["change-colour+"] }, (w) => w.ink("change-colour+:h"), { dealt: 1, hand: [], spent: ["change-colour+"] }],
    ],
  },
  grab: {
    // Hold a foe still: your biggest follower strikes it and is not struck back. (Held, the hunter is hit past the kin that would block.)
    plain: [
      [{ floor: ["krill", "wreckfish"], hand: ["grab"], kin: ["kin-squid-1"] }, (w) => w.cast("grab", { at: "hunter" }), { kin: ["kin-squid-1 2/2"], dealt: 4 }],
      [{ floor: ["krill", "wreckfish"], hand: ["grab"], kin: ["kin-squid-1"] }, (w) => w.cast("grab", { at: "kin-squid-1" }), { kin: [], dealt: 0, also: (w) => expect(w.follower("wreckfish").damage).toBe(0) }],
      [{ floor: ["krill"], hand: ["grab"], kin: ["kin-squid-1"] }, (w) => w.cast("grab", { at: "kin-squid-1" }), { kin: ["kin-squid-1 2/1"], floor: ["krill 1/1"] }],
    ],
    // Hold a foe still: your biggest follower strikes it and is not struck back. Draw a card.
    practised: [[{ floor: ["wreckfish", "krill"], hand: ["grab+"], kin: ["kin-isopod-1"] }, (w) => w.cast("grab+", { at: "kin-isopod-1" }), { kin: ["kin-isopod-1 1/1"], hand: HAND(1) }]],
  },
  coffinfish: {
    // It holds up to three mana you leave unspent, for your next turn. (Each of two holds three.)
    plain: [
      [{ floor: ["coffinfish"] }, (w) => leaves(w, 5), { also: (w) => expect(manaOf(w)).toBe(3) }],
      [{ floor: ["coffinfish"] }, (w) => leaves(w, 2), { also: (w) => expect(manaOf(w)).toBe(2) }],
      [{ floor: ["coffinfish", "coffinfish"] }, (w) => leaves(w, 8), { also: (w) => expect(manaOf(w)).toBe(6) }],
    ],
    // It holds all mana you leave unspent until you spend it.
    practised: [[{ floor: ["coffinfish+"] }, (w) => { leaves(w, 9); w.take({ t: "endTurn", payload: "" }); }, { also: (w) => expect(manaOf(w)).toBe(9) }]],
  },
  undertow: {
    // Take a follower back to your hand. It costs 2 less this turn. (Undertow costs nothing, a Wreckfish 4.)
    plain: [[{ floor: ["wreckfish"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["wreckfish"] }).cast("wreckfish"), { floor: ["wreckfish 4/4"], paid: 2 }]],
    // Take any number of followers back to your hand. They cost 1 less this turn.
    practised: [[{ floor: ["wreckfish", "rockfish", "moray"], hand: ["undertow+"] }, (w) => w.cast("undertow+", { name: ["wreckfish", "rockfish"] }).cast("wreckfish").cast("rockfish"), { floor: ["moray 3/2", "wreckfish 4/4", "rockfish 2/2"], paid: 3 + 1 }]],
  },
  "carry-stones": {
    // Take two of your sources back to your hand. You can lay two more this turn. (Two beside the one of every turn.)
    plain: [
      [{ hand: ["carry-stones", "source-glow"], sources: ["source-heat", "source-drift", "source-heat"] }, (w) => { w.cast("carry-stones", { name: ["source-heat", "source-drift"] }); expect([w.sources, w.hand]).toEqual([1, ["source-drift", "source-glow", "source-heat"]]); for (const k of w.hand) w.cast(k); }, { sources: 4, paid: 1 - 3 }],
      // She has one source laid: that one comes back, and she can lay two more all the same.
      [{ hand: ["carry-stones", "source-glow", "source-drift", "source-drift"], sources: ["source-heat"] }, (w) => { w.cast("carry-stones", { name: ["source-heat"] }).cast("source-glow").cast("source-heat").cast("source-drift"); expect(() => w.cast("source-drift")).toThrow(); }, { sources: 3 }],
    ],
    // Take any of your sources back to your hand. You can lay that many more this turn.
    practised: [
      [{ hand: ["carry-stones+"], sources: ["source-heat", "source-glow", "source-drift"] }, (w) => { w.cast("carry-stones+", { name: ["source-heat", "source-glow", "source-drift"] }); expect(w.sources).toBe(0); for (const k of w.hand) w.cast(k); }, { sources: 3, hand: [] }],
      // Regression (a stranger, 2026-12-24): let go on the water with none named it took none, and it and its mana were gone.
      [{ hand: ["carry-stones+"], sources: ["source-heat"] }, (w) => expect(() => w.cast("carry-stones+")).toThrow("refused"), { hand: ["carry-stones+"], sources: 1 }],
      [{ hand: ["carry-stones+", "source-glow", "source-drift"], sources: ["source-heat"] }, (w) => { w.cast("carry-stones+", { name: ["source-heat"] }).cast("source-heat").cast("source-glow"); expect(() => w.cast("source-drift")).toThrow(); }, { sources: 2 }],
    ],
  },
  "turncoat-octopus": {
    // When you play a trick, its power doubles this turn.
    plain: [
      [{ floor: ["turncoat-octopus"], hand: ["scraps", "scraps", "scraps"] }, (w) => w.cast("scraps").cast("scraps").cast("scraps"), { floor: ["turncoat-octopus 8/3"] }],
      [{ floor: ["turncoat-octopus"], hand: ["scraps"] }, (w) => w.cast("scraps").end(), { floor: ["turncoat-octopus 1/3"] }],
    ],
    // When you play a trick or ink, its power doubles this turn.
    practised: [[{ floor: ["turncoat-octopus+"], hand: ["scraps", "nip"] }, (w) => w.cast("scraps").ink("nip:g"), { floor: ["turncoat-octopus 4/3"] }]],
  },
  "says-who": {
    // This round the hunter's own rule does not count. Draw a card. What each rule comes to without it is in hush.test.ts.
    plain: [
      // The Oarfish takes 4 of a hit at most: a thrown Coelacanth lands with all of its 27.
      [{ hunt: "a2-oarfish", floor: ["coelacanth^20"], hand: ["says-who", "cannonball"] }, (w) => w.cast("says-who").cast("cannonball", { name: ["coelacanth"] }), { hand: HAND(1), dealt: 7 + 20, paid: 1 + 2 }],
      [{ hunt: "a2-oarfish", floor: ["coelacanth^20"], hand: ["cannonball"] }, (w) => w.cast("cannonball", { name: ["coelacanth"] }), { dealt: 4 }],
      // Brisinga strikes once more for each striker sent at her, and now for none of the five.
      [{ hunt: "a3-brisinga", floor: ["krill", "krill", "krill", "krill", "orange-roughy"], hand: ["says-who"] }, (w) => w.cast("says-who"), { also: (w) => expect(strikesOn(w.es, w.s, w.s.followers.map((f) => ({ follower: f.id, kind: "s" as const })))).toHaveLength(2) }],
      // Twice, or a second one: there is nothing left to cross out, and it is a card for a card.
      [{ hunt: "a1-humpback", hand: ["same-again", "says-who"] }, (w) => w.end().cast("same-again").cast("says-who").end(), { also: (w) => expect(floorNow(w.es, w.s)).toBe(3) }],
      // It is a trick that gives its card back: a Snapping Shrimp counts it.
      [{ hunt: "a1-gannets", floor: ["snapping-shrimp"], hand: ["says-who"] }, (w) => w.cast("says-who"), { hand: HAND(1), dealt: 1 }],
    ],
    // This round and the next, the hunter's own rule does not count. Draw a card.
    practised: [
      [{ hunt: "a2-oarfish", floor: ["moray^9"], hand: ["says-who+"] }, (w) => w.cast("says-who+").end([["moray", "s"]]).end([["moray", "s"]]), { dealt: 12 + 12 }],
      [{ hunt: "a2-oarfish", floor: ["moray^9"], hand: ["says-who"] }, (w) => w.cast("says-who").end([["moray", "s"]]).end([["moray", "s"]]), { dealt: 12 + 4 }],
      // After a plain one it is a round more, and no two more.
      [{ hunt: "a1-humpback", hand: ["says-who", "says-who+"] }, (w) => { const at = (): number => floorNow(w.es, w.s); w.end().end().cast("says-who").cast("says-who+"); expect([at(), (w.end(), at()), (w.end(), at())]).toEqual([6, 6, 3]); }, {}],
    ],
  },
  "no-vacancy": {
    // Close one or more of your empty places for this fight and the next. Draw a card for each.
    plain: [
      [{ hand: ["no-vacancy"], floor: ["grenadier"] }, (w) => w.cast("no-vacancy", { name: ["place 2", "place 5", "place 6"] }), { hand: HAND(3), paid: 1, also: (w) => expect(floorNow(w.es, w.s)).toBe(3) }],
      // One place is always left open, and one that is taken by somebody cannot be closed.
      [{ hand: ["no-vacancy"], floor: ["fry", "krill", "rockfish", "grouper", "moray"] }, () => 0, { also: (w) => {
        expect(() => w.cast("no-vacancy", { name: ["place 1", "place 2"] })).toThrow("refused");
        w.cast("no-vacancy", { name: ["place 6"] });
        expect([w.hand, floorNow(w.es, w.s)]).toEqual([HAND(1), 5]);
      } }],
      [{ hand: ["no-vacancy"], floor: ["fry", "krill", "rockfish", "grouper", "moray", "grenadier"] }, () => 0, { also: (w) => expect(whyNot(w)).toBe("none of your places is empty") }],
      [{ hand: ["no-vacancy"], shut: [2, 3, 4, 5, 6] }, () => 0, { also: (w) => expect(whyNot(w)).toBe("your last place stays open") }],
      // Twice: the second time it finds them closed, closes no others, and draws for none.
      [{ hand: ["same-again", "no-vacancy"] }, (w) => w.cast("same-again").cast("no-vacancy", { name: ["place 5", "place 6"] }), { hand: HAND(2), also: (w) => expect(floorNow(w.es, w.s)).toBe(4) }],
      // Two practised cucumbers that make room for one another, with Whale Ribs to pay and False Bottom to hit: as on any full floor it stops by itself, short of a hundred.
      [{ hand: ["no-vacancy", "false-bottom", "swimming-cucumber+", "swimming-cucumber+"], floor: [], sources: ["whale-ribs"], deck: ["nip", "scraps", "grouper", "rockfish", "krill", "moray", "settle", "goatfish"] }, (w) => { w.cast("no-vacancy", { name: ["place 2", "place 3", "place 4", "place 5", "place 6"] }).cast("false-bottom").cast("swimming-cucumber+"); expect(() => { for (let i = 0; i < LINE_MOST; i++) w.cast("swimming-cucumber+", { on: "swimming-cucumber+" }); }).toThrow("refused"); }, { floor: ["swimming-cucumber 2/1"], also: (w) => expect(w.dealt).toBeLessThan(LINE_MOST) }],
    ],
    // Close one or more of your empty places for this fight and the next. Draw a card for each closed so far.
    practised: [
      [{ hand: ["no-vacancy+", "no-vacancy+"] }, (w) => w.cast("no-vacancy+", { name: ["place 5", "place 6"] }).cast("no-vacancy+", { name: ["place 4"] }), { hand: HAND(2 + 3), paid: 2 }],
      // Those that hang since the fight before count too.
      [{ hand: ["no-vacancy+"], shut: [4, 6] }, (w) => w.cast("no-vacancy+", { name: ["place 5"] }), { hand: HAND(3), also: (w) => expect(floorNow(w.es, w.s)).toBe(3) }],
      [{ hand: ["same-again", "no-vacancy+"] }, (w) => w.cast("same-again").cast("no-vacancy+", { name: ["place 5", "place 6"] }), { hand: HAND(2) }],
    ],
  },
  "same-again": {
    // The next trick you play this turn happens twice.
    plain: [
      [{ hand: ["same-again", "scraps", "scraps"] }, (w) => w.cast("same-again").cast("scraps").cast("scraps"), { food: 4 + 2 }],
      [{ hand: ["same-again", "scraps"] }, (w) => w.cast("same-again").end().cast("scraps"), { food: 2 }],
      // It happens twice and is played once: a Snapping Shrimp counts two tricks.
      [{ floor: ["snapping-shrimp"], hand: ["same-again", "scraps"] }, (w) => w.cast("same-again").cast("scraps"), { dealt: 1 + 2, food: 4 }],
    ],
    // The next trick this turn happens once more for each trick before it. (Scraps, and Same Again.)
    practised: [[{ hand: ["scraps", "same-again+", "nip"] }, (w) => w.cast("scraps").cast("same-again+").cast("nip", { at: "hunter" }), { dealt: 3 * 2 }]],
  },
  cuttlefish: {
    // In the ink, it counts as every card still missing.
    plain: [
      [{ hand: ["cuttlefish"], fight: { inks: 2 } }, (w) => w.ink("cuttlefish:d"), { floor: ["ghost 0/3", "ghost 0/3", "ghost 0/3"], hand: [], spent: ["cuttlefish"], also: (w) => expect(w.s.ledger.fight).toMatchObject({ inks: 3, inkcards: 3 }) }],
      [{ hand: ["grouper", "cuttlefish", "nip"], fight: { inks: 2 } }, (w) => w.ink("grouper", "cuttlefish:h"), { floor: ["ghost 0/3"], dealt: 2, hand: ["nip"] }],
      // One colour for all of it, and nothing after it: another of its kind neither.
      [{ hand: ["cuttlefish"], fight: { inks: 1 } }, (w) => expect(() => w.ink("cuttlefish:gd")).toThrow(/refused/), { hand: ["cuttlefish"] }],
      [{ hand: ["cuttlefish", "cuttlefish+", "krill"], fight: { inks: 1 } }, (w) => { for (const last of ["krill", "cuttlefish+:g"]) expect(() => w.ink("cuttlefish:g", last)).toThrow(/refused/); }, {}],
      // On a full floor she says whose places its ghosts take, one for each.
      [{ floor: ["wreckfish", "wreckfish", "wreckfish", "wreckfish", "krill"], hand: ["cuttlefish"], fight: { inks: 1 } }, (w) => { expect(() => w.ink("cuttlefish:d")).toThrow(/refused/); w.ink("cuttlefish:d@krill"); }, { floor: ["wreckfish 4/4", "wreckfish 4/4", "wreckfish 4/4", "wreckfish 4/4", "ghost 0/3", "ghost 0/3"] }],
    ],
    // In the ink, it counts as every card still missing, each in the colour you pick.
    practised: [
      [{ hand: ["cuttlefish+"], fight: { inks: 2 } }, (w) => w.ink("cuttlefish+:gdh"), { floor: ["ghost 0/3"], dealt: 1, hand: [], also: (w) => expect(w.mark("hunter", "dazzled")).toBe(1) }],
      // Two of them for the third ink: one is enough, and the other waits for the fourth.
      [{ hand: ["cuttlefish+", "cuttlefish+"], fight: { inks: 2 } }, (w) => { w.ink("cuttlefish+:hhh"); expect(w.hand).toEqual(["cuttlefish+"]); w.end().ink("cuttlefish+:hhhh"); }, { dealt: 3 + 4 }],
      // Every ink twice, and Black Water counts what it stood for.
      [{ floor: ["vampire-squid"], hand: ["cuttlefish+", "black-water+"], fight: { inks: 2 } }, (w) => w.ink("cuttlefish+:hhg").cast("black-water+"), { dealt: 4 + 9, also: (w) => expect(w.mark("hunter", "dazzled")).toBe(2) }],
      [{ hand: ["cuttlefish+"], fight: { inks: 2 } }, (w) => expect(() => w.ink("cuttlefish+:gd")).toThrow(/refused/), { hand: ["cuttlefish+"] }],
    ],
  },
  "black-water": {
    // The hunter takes 3 for each time you inked this fight.
    plain: [
      [{ hand: ["black-water"], fight: { inks: 2, inkcards: 4 } }, (w) => w.cast("black-water"), { dealt: 6 }],
      [{ hand: ["black-water", "nip", "scraps"], fight: { inks: 1, inkcards: 1 } }, (w) => w.ink("nip:g", "scraps:g").cast("black-water"), { dealt: 6 }],
    ],
    // The hunter takes 3 for each card you inked with this fight.
    practised: [[{ hand: ["black-water+", "nip", "scraps"], fight: { inks: 1, inkcards: 1 } }, (w) => w.ink("nip:g", "scraps:g").cast("black-water+"), { dealt: 9 }]],
  },
  "vampire-squid": {
    // When you ink, it happens twice.
    plain: [
      [{ floor: ["vampire-squid"], hand: ["nip"], kin: ["kin-isopod-1"] }, (w) => w.ink("nip:h"), { dealt: 2, kin: [] }],
      [{ floor: ["vampire-squid"], hand: ["krill", "grouper"], fight: { inks: 1 } }, (w) => w.ink("krill", "grouper"), { floor: ["vampire-squid 2/4", "ghost 0/3", "ghost 0/3"], also: (w) => expect(w.mark("hunter", "dazzled")).toBe(2) }],
    ],
    // Your inks take one card fewer, at least one, and happen twice.
    practised: [
      [{ floor: ["vampire-squid+"], hand: ["nip", "scraps"], fight: { inks: 2 } }, (w) => w.ink("nip:h", "scraps:h"), { dealt: 4 }],
      [{ floor: ["vampire-squid+"], hand: ["nip"] }, (w) => w.ink("nip:h"), { dealt: 2 }],
      [{ floor: ["vampire-squid+", "vampire-squid+"], hand: ["nip"], fight: { inks: 2 } }, (w) => w.ink("nip:h"), { dealt: 2 }],
    ],
  },
  "nine-brains": {
    // This fight: when you draw a card, the hunter takes 1. Draw a card. (And for the two of each turn.)
    plain: [[{ hand: ["nine-brains", "little-fry"] }, (w) => w.cast("nine-brains").cast("little-fry").end(), { dealt: 1 + 1 + 2 }]],
    // This fight: when you draw a card, each foe takes 1. Draw a card.
    practised: [[{ hand: ["nine-brains+", "little-fry"], kin: ["kin-hagfish-1"] }, (w) => w.cast("nine-brains+").cast("little-fry"), { dealt: 1 + 1, kin: [] }]],
  },
  "leave-it-to-wait": {
    // Set aside a card from your hand. After half its cost in turns, you play it free. (4: two turns. 3: two as well.)
    plain: [
      [{ hand: ["leave-it-to-wait", "wreckfish"] }, (w) => { w.cast("leave-it-to-wait", { name: ["wreckfish"] }).end(); expect(w.floor).toEqual([]); w.end(); }, { floor: ["wreckfish 4/4"], food: 2, paid: 0 }],
      [{ hand: ["leave-it-to-wait", "moray"] }, (w) => { w.cast("leave-it-to-wait", { name: ["moray"] }).end(); expect(w.floor).toEqual([]); w.end(); }, { floor: ["moray 3/2"] }],
      [{ hand: ["leave-it-to-wait", "scraps"] }, (w) => w.cast("leave-it-to-wait", { name: ["scraps"] }).end(), { food: 2, spent: ["leave-it-to-wait", "scraps"] }],
    ],
    // Set aside a card from your hand. Next turn, you play it free. (It is played: a Snapping Shrimp hears one trick each turn.)
    practised: [
      [{ hand: ["leave-it-to-wait+", "wreckfish"] }, (w) => w.cast("leave-it-to-wait+", { name: ["wreckfish"] }).end(), { floor: ["wreckfish 4/4"], food: 2, paid: 0 }],
      [{ floor: ["snapping-shrimp"], hand: ["leave-it-to-wait+", "scraps"] }, (w) => w.cast("leave-it-to-wait+", { name: ["scraps"] }).end(), { dealt: 1 + 1, food: 2 }],
    ],
  },
  "shape-in-the-ink": {
    // This fight: when you ink, a copy of your biggest follower joins until your next turn ends. (It joins, and drops 2. It goes, and leaves nothing.)
    plain: [
      [{ floor: ["krill", "wreckfish^1"], hand: ["shape-in-the-ink", "nip"] }, (w) => { w.cast("shape-in-the-ink").ink("nip:g").end(); expect(w.floor).toEqual(["krill 1/1", "wreckfish 5/5", "wreckfish 5/5"]); w.end(); }, { floor: ["krill 1/1", "wreckfish 5/5"], food: 2 }],
      [{ hand: ["shape-in-the-ink", "nip"] }, (w) => w.cast("shape-in-the-ink").ink("nip:g"), { floor: [] }],
    ],
    // This fight: when you ink, a copy of your biggest follower joins, and stays.
    practised: [[{ floor: ["wreckfish^1"], hand: ["shape-in-the-ink+", "nip"] }, (w) => w.cast("shape-in-the-ink+").ink("nip:g").end().end(), { floor: ["wreckfish 5/5", "wreckfish 5/5"], food: 2 }]],
  },
  // ---- step 4: guests, Young, and what stings ------------------------------------------------------------------------------
  "alarm-jelly": {
    // When a foe strikes it, your biggest other follower strikes that foe.
    plain: [
      [{ floor: ["alarm-jelly", "wreckfish", "krill"] }, (w) => w.end([["alarm-jelly", "g>h"]]), { dealt: 4 }],
      // Beside smaller ones it is the biggest itself, with nothing to strike with: it calls another.
      [{ floor: ["alarm-jelly", "krill"] }, (w) => w.end([["alarm-jelly", "g>h"]]), { dealt: 1 }],
      [{ floor: ["alarm-jelly", "wreckfish"], kin: ["kin-squid-1"] }, (w) => w.end([["alarm-jelly", "g>kin-squid-1"]]), { kin: [], dealt: 0 }],
      // Another is struck, and it has nothing to say.
      [{ floor: ["alarm-jelly", "wreckfish"] }, (w) => w.end([["wreckfish", "g>h"]]), { dealt: 0 }],
    ],
    // Once a turn, when a foe strikes a follower, your biggest besides the Jelly strikes that foe.
    practised: [
      // Two are struck, and it calls once.
      [{ floor: ["alarm-jelly+", "wreckfish", "krill"], kin: ["kin-squid-1"] }, (w) => w.end([["krill", "g>h"], ["alarm-jelly", "g>kin-squid-1"]]), { dealt: 4, kin: ["kin-squid-1 2/2"] }],
      [{ floor: ["alarm-jelly+", "wreckfish", "krill"] }, (w) => w.end([["krill", "g>h"]]), { dealt: 4 }],
      [{ floor: ["alarm-jelly+", "wreckfish"] }, (w) => w.end([["alarm-jelly", "g>h"]]), { dealt: 4 }],
    ],
  },
  "trailing-threads": {
    // A foe is Stung 1 for each follower you have. Draw a card. (A guest aboard is one creature with its host.)
    plain: [
      [{ floor: ["krill", "fry", "ghost"], hand: ["trailing-threads"], kin: ["kin-squid-1"] }, (w) => w.cast("trailing-threads", { at: "hunter" }), { also: (w) => { stung({ hunter: 3, "kin-squid-1": 0 })(w); expect(w.hand.length).toBe(1); } }],
      [{ floor: ["krill", "fry"], hand: ["pilotfish", "trailing-threads"] }, (w) => w.board("krill", "pilotfish").cast("trailing-threads", { at: "hunter" }), { also: stung({ hunter: 2 }) }],
    ],
    // Each foe is Stung 1 for each follower you have. Draw a card.
    practised: [[{ floor: ["krill", "fry", "ghost"], hand: ["trailing-threads+"], kin: ["kin-squid-1"] }, (w) => w.cast("trailing-threads+"), { also: (w) => { stung({ hunter: 3, "kin-squid-1": 3 })(w); expect(w.hand.length).toBe(1); } }]],
  },
  pilotfish: {
    // Guest. Its host can strike and still guard. (4/4 and 1/1 are one 5/5.)
    plain: [
      [{ floor: ["wreckfish"], hand: ["pilotfish"] }, (w) => w.board("wreckfish", "pilotfish").end([["wreckfish", "s>h"]]), { dealt: 5, hurt: 0, floor: ["wreckfish 5/5"] }],
      // By itself it is a plain body.
      [{ hand: ["pilotfish"] }, (w) => w.cast("pilotfish"), { floor: ["pilotfish 1/1"], paid: 1 }],
      [{ floor: ["pilotfish", "wreckfish"] }, (w) => expect(() => w.end([["wreckfish", "s>h"]])).toThrow(), {}],
    ],
    // Guest. Its host has Gulp 2, and can strike and still guard.
    practised: [[{ floor: ["wreckfish"], hand: ["pilotfish+"], food: 3 }, (w) => w.board("wreckfish", "pilotfish+").end([["wreckfish", "s>h"]]), { dealt: 7, hurt: 0, food: 1, floor: ["wreckfish 7/7"] }]],
  },
  "anglers-mate": {
    // Guest. When its host strikes or guards, a fry joins. (It guards whether or not a strike meets it, and before one does; one that waits does neither.)
    plain: [
      [{ floor: ["wreckfish"], hand: ["anglers-mate"] }, (w) => w.board("wreckfish", "anglers-mate").end([["wreckfish", "s"]]), { dealt: 4, floor: ["wreckfish 4/5", "fry 1/1"] }],
      [{ floor: ["wreckfish"], hand: ["anglers-mate"] }, (w) => w.board("wreckfish", "anglers-mate").end([["wreckfish", "g>h"]]), { dealt: 0, floor: ["wreckfish 4/5", "fry 1/1"] }],
      [{ floor: ["krill"], hand: ["anglers-mate"] }, (w) => w.board("krill", "anglers-mate").end([["krill", "g>h"]]), { floor: ["fry 1/1", "anglers-mate 0/1"] }],
      [{ floor: ["wreckfish"], hand: ["anglers-mate"] }, (w) => w.board("wreckfish", "anglers-mate").end([["wreckfish", "w"]]), { floor: ["wreckfish 4/5"] }],
    ],
    // Guest. When its host strikes or guards, two fry join.
    practised: [
      [{ floor: ["wreckfish"], hand: ["anglers-mate+"] }, (w) => w.board("wreckfish", "anglers-mate+").end([["wreckfish", "s"]]), { dealt: 4, floor: ["wreckfish 4/5", "fry 1/1", "fry 1/1"] }],
      [{ floor: ["wreckfish"], hand: ["anglers-mate+"] }, (w) => w.board("wreckfish", "anglers-mate+").end([["wreckfish", "g>h"]]), { floor: ["wreckfish 4/5", "fry 1/1", "fry 1/1"] }],
    ],
  },
  viperfish: {
    // A kin you Dazzle strikes the hunter.
    plain: [[{ floor: ["viperfish"], hand: ["source-glow"], kin: ["kin-squid-1", "kin-isopod-1"] }, (w) => w.ink("source-glow"), { dealt: 2 + 1, kin: ["kin-squid-1 2/2", "kin-isopod-1 1/4"] }]],
    // A kin you Dazzle strikes every other foe.
    practised: [[{ floor: ["viperfish+"], hand: ["source-glow"], kin: ["kin-squid-1", "kin-thread-1"] }, (w) => w.ink("source-glow"), { dealt: 2 + 1, kin: ["kin-squid-1 2/1", "kin-thread-1 1/1"] }]],
  },
  "tongue-louse": {
    // Guest. Its host has Gulp 1 for each guest aboard. (On top of a Gulp of its own.)
    plain: [
      [{ floor: ["sea-cucumber"], hand: ["tongue-louse"], food: 5 }, (w) => w.board("sea-cucumber", "tongue-louse").end([["sea-cucumber", "s"]]), { dealt: 1 + 3, food: 2 }],
      [{ floor: ["wreckfish"], hand: ["tongue-louse"], food: 3 }, (w) => w.board("wreckfish", "tongue-louse").end([["wreckfish", "s"]]), { dealt: 6, food: 2, floor: ["wreckfish 6/6"] }],
      [{ floor: ["wreckfish"], hand: ["tongue-louse", "pilotfish"], food: 3 }, (w) => w.board("wreckfish", "tongue-louse", "pilotfish").end([["wreckfish", "s"]]), { dealt: 6 + 2, food: 1 }],
    ],
    // Guest. It gives its host Gulp 1 for each guest aboard, itself too. The host gulps as it guards too.
    practised: [[{ floor: ["wreckfish"], hand: ["tongue-louse+"], food: 3 }, (w) => w.board("wreckfish", "tongue-louse+").end([["wreckfish", "g>h"]]), { food: 2, floor: ["wreckfish 6/6"] }]],
  },
  pearlfish: {
    // Guest. As it joins, its host grows 1. When the host is gone, this gets all its growth. (By itself it is a plain body.)
    plain: [
      [{ floor: ["wreckfish^3"], hand: ["pearlfish", "sinking"] }, (w) => w.board("wreckfish", "pearlfish").cast("sinking", { name: ["wreckfish"] }), { floor: ["pearlfish 5/5", "fry 1/1", "fry 1/1"] }],
      [{ floor: ["wreckfish^3"], hand: ["pearlfish", "undertow"] }, (w) => w.board("wreckfish", "pearlfish").cast("undertow", { name: ["wreckfish"] }), { floor: ["pearlfish 5/5"], hand: ["wreckfish"] }],
      [{ floor: ["krill"], hand: ["pearlfish"] }, (w) => w.cast("pearlfish"), { floor: ["krill 1/1", "pearlfish 1/1"] }],
    ],
    // Guest. As it joins, its host grows 1. When the host is gone, this gets all its growth and boards your biggest. (Which grows 1 as well, for it has joined that one.)
    practised: [[{ floor: ["wreckfish^3", "krill", "rockfish"], hand: ["pearlfish+", "sinking"] }, (w) => w.board("wreckfish", "pearlfish+").cast("sinking", { name: ["wreckfish"] }), { floor: ["krill 1/1", "rockfish 8/8", "fry 1/1", "fry 1/1"] }]],
  },
  remora: {
    // Guest. When its host hurts the hunter, draw a card. (Then the turn's two.)
    plain: [
      [{ floor: ["wreckfish"], hand: ["remora"], deck: ["nip", "scraps", "krill", "moray", "settle"] }, (w) => w.board("wreckfish", "remora").end([["wreckfish", "s"]]), { dealt: 5, hand: ["krill", "nip", "scraps"] }],
      // A kin in its way is hurt, and not the hunter.
      [{ floor: ["krill"], hand: ["remora"], kin: ["kin-isopod-1"], deck: ["nip", "scraps", "krill", "moray", "settle"] }, (w) => w.board("krill", "remora").end([["krill", "s"]]), { dealt: 0, hand: ["nip", "scraps"] }],
    ],
    // Guest. When its host hurts the hunter, draw a card for every 3 damage, at least one.
    practised: [
      [{ floor: ["wreckfish^1"], hand: ["remora+"], deck: ["nip", "scraps", "krill", "moray", "settle"] }, (w) => w.board("wreckfish", "remora+").end([["wreckfish", "s"]]), { dealt: 6, hand: ["krill", "moray", "nip", "scraps"] }],
      [{ floor: ["krill"], hand: ["remora+"], deck: ["nip", "scraps", "krill", "moray", "settle"] }, (w) => w.board("krill", "remora+").end([["krill", "s"]]), { dealt: 2, hand: ["krill", "nip", "scraps"] }],
    ],
  },
  manta: {
    // Its guests do for all your followers what they do for it. (Their bodies are its own: 2/5 and 1/1 are one 3/6.)
    plain: [
      // Pilotfish: whoever strikes guards too. Aboard another host it serves that one alone.
      [{ floor: ["manta", "wreckfish^1"], hand: ["pilotfish"] }, (w) => w.board("manta", "pilotfish").end([["wreckfish", "s>h"], ["manta", "s"]]), { dealt: 5 + 3, hurt: 0, floor: ["manta 3/6", "wreckfish 5/5"] }],
      [{ floor: ["manta", "wreckfish", "krill"], hand: ["pilotfish"] }, (w) => { w.board("wreckfish", "pilotfish"); expect(() => w.end([["krill", "s>h"]])).toThrow(); }, {}],
      // Remora: each that hurts the hunter draws. (And the turn's two.)
      [{ floor: ["manta", "wreckfish", "rockfish"], hand: ["remora"], deck: ["nip", "scraps", "krill", "moray", "settle"] }, (w) => w.board("manta", "remora").end([["wreckfish", "s"], ["rockfish", "s"]]), { dealt: 4 + 2, hand: ["krill", "moray", "nip", "scraps"] }],
      // Fire Urchin: what strikes any of hers.
      [{ floor: ["manta", "wreckfish"], hand: ["fire-urchin"] }, (w) => w.board("manta", "fire-urchin").end([["wreckfish", "g>h"]]), { also: stung({ hunter: 2 }) }],
      // Cloak Anemone: it sinks for the first card that would, and that one grows 2; not for a fry or a ghost.
      [{ floor: ["manta", "krill"], hand: ["cloak-anemone"] }, (w) => w.board("manta", "cloak-anemone").end([["krill", "g>h"]]), { floor: ["manta 2/5", "krill 3/3"], food: 2 }],
      [{ floor: ["manta", "fry"], hand: ["cloak-anemone"] }, (w) => w.board("manta", "cloak-anemone").end([["fry", "g>h"]]), { floor: ["manta 2/7"] }],
      // Tongue Louse: everybody has Gulp 1, and 2 with a second guest aboard the Manta.
      [{ floor: ["manta", "wreckfish"], hand: ["tongue-louse"], food: 5 }, (w) => w.board("manta", "tongue-louse").end([["wreckfish", "s"]]), { dealt: 5, food: 4, floor: ["manta 3/6", "wreckfish 5/5"] }],
      [{ floor: ["manta", "wreckfish"], hand: ["tongue-louse", "pilotfish"], food: 5 }, (w) => w.board("manta", "tongue-louse", "pilotfish").end([["wreckfish", "s"]]), { dealt: 6, food: 3 }],
      // Angler's Mate: a fry for each that strikes or guards.
      [{ floor: ["manta", "wreckfish", "rockfish"], hand: ["anglers-mate"] }, (w) => w.board("manta", "anglers-mate").end([["wreckfish", "s"], ["rockfish", "s"]]), { dealt: 4 + 2, floor: ["manta 2/6", "wreckfish 4/4", "rockfish 2/2", "fry 1/1", "fry 1/1"] }],
      // Pearlfish: as it joins all grow 1. What the Manta had grown is its own to take.
      [{ floor: ["manta", "wreckfish"], hand: ["pearlfish"] }, (w) => w.board("manta", "pearlfish"), { floor: ["manta 4/7", "wreckfish 5/5"] }],
      [{ floor: ["manta", "wreckfish"], hand: ["pearlfish", "sinking"] }, (w) => w.board("manta", "pearlfish").cast("sinking", { name: ["manta"] }), { also: (w) => { expect(w.floor).toContain("pearlfish 2/2"); expect(w.floor).toContain("wreckfish 5/5"); } }],
    ],
    // Every guest does for all your followers what it does for its host.
    practised: [
      [{ floor: ["manta+", "wreckfish", "rockfish"], hand: ["pilotfish"] }, (w) => w.board("wreckfish", "pilotfish").end([["rockfish", "s"], ["manta", "s>h"]]), { dealt: 2 + 2, hurt: 0 }],
      [{ floor: ["manta+", "wreckfish", "krill"], hand: ["fire-urchin", "pearlfish"] }, (w) => w.board("wreckfish", "fire-urchin").board("manta", "pearlfish").end([["wreckfish", "w"], ["manta", "g>h"]]), { floor: ["manta 4/7", "wreckfish 5/7", "krill 2/2"], also: stung({ hunter: 2 }) }],
    ],
  },
  "loneliest-whale": {
    // +2/+2 for each empty place on your floor. (It stands on one of the six.)
    plain: [
      [{ hand: ["loneliest-whale"] }, (w) => w.cast("loneliest-whale"), { floor: ["loneliest-whale 11/11"], paid: 4 }],
      [{ floor: ["fry", "fry"], hand: ["loneliest-whale"] }, (w) => w.cast("loneliest-whale"), { floor: ["fry 1/1", "fry 1/1", "loneliest-whale 7/7"] }],
      [{ floor: ["fry", "fry", "fry", "fry", "fry"], hand: ["loneliest-whale"] }, (w) => w.cast("loneliest-whale"), { also: (w) => expect(w.floor).toContain("loneliest-whale 1/1") }],
      // A guest takes no place: 1/2 aboard it. A guard that sinks leaves one, and the whale is bigger at once.
      [{ floor: ["loneliest-whale"], hand: ["pilotfish"] }, (w) => w.board("loneliest-whale", "pilotfish"), { floor: ["loneliest-whale 12/12"] }],
      [{ floor: ["loneliest-whale", "fry"] }, (w) => w.end([["fry", "g>h"]]), { floor: ["loneliest-whale 11/11"] }],
    ],
    // All your followers have +2/+2 for each empty place on your floor. (Of two whales it holds once.)
    practised: [
      [{ floor: ["grenadier"], hand: ["loneliest-whale+"] }, (w) => w.cast("loneliest-whale+"), { floor: ["grenadier 10/9", "loneliest-whale 9/9"] }],
      [{ floor: ["loneliest-whale+", "loneliest-whale+"] }, () => undefined, { floor: ["loneliest-whale 9/9", "loneliest-whale 9/9"] }],
      [{ floor: ["loneliest-whale+"], hand: ["pilotfish"] }, (w) => w.board("loneliest-whale", "pilotfish"), { floor: ["loneliest-whale 12/12"] }],
    ],
  },
  "scaly-snail": {
    // Each hit on it is 1 smaller for each Heat source you have. (The hunter's 4 is 2, and 3 would sink it.)
    plain: [
      [{ floor: ["scaly-snail"], sources: ["source-heat", "source-heat", "source-glow"] }, (w) => w.end([["scaly-snail", "g>h"]]), { floor: ["scaly-snail 1/3"], hurt: 0, dealt: 0 }],
      [{ floor: ["scaly-snail"], sources: ["source-heat", "source-glow", "source-drift"] }, (w) => w.end([["scaly-snail", "g>h"]]), { floor: [], hurt: 0 }],
      // A source of two colours is a Heat source too.
      [{ floor: ["scaly-snail"], sources: ["source-heat", "warm-shallows"] }, (w) => w.end([["scaly-snail", "g>h"]]), { floor: ["scaly-snail 1/3"] }],
    ],
    // Each hit on it is 1 smaller for each Heat source you have. What that stops hits the striker.
    practised: [[{ floor: ["scaly-snail+"], sources: ["source-heat", "source-heat", "source-glow"] }, (w) => w.end([["scaly-snail", "g>h"]]), { floor: ["scaly-snail 1/3"], dealt: 2 }]],
  },
  "fire-urchin": {
    // Guest. What strikes its host is Stung 2.
    plain: [
      [{ floor: ["wreckfish"], hand: ["fire-urchin"] }, (w) => w.board("wreckfish", "fire-urchin").end([["wreckfish", "g>h"]]), { floor: ["wreckfish 4/6"], also: stung({ hunter: 2 }) }],
      [{ floor: ["krill"], hand: ["fire-urchin"], kin: ["kin-isopod-1"] }, (w) => w.board("krill", "fire-urchin").end([["krill", "s"]]), { also: stung({ hunter: 0, "kin-isopod-1": 1 }) }],
    ],
    // Guest. What strikes its host is Stung as much as it dealt, at least 2. (The hunter's 4; and 3 where the two have no more to take it with.)
    practised: [
      [{ floor: ["wreckfish"], hand: ["fire-urchin+"] }, (w) => w.board("wreckfish", "fire-urchin+").end([["wreckfish", "g>h"]]), { also: stung({ hunter: 4 }) }],
      [{ floor: ["krill"], hand: ["fire-urchin+"] }, (w) => w.board("krill", "fire-urchin+").end([["krill", "g>h"]]), { also: stung({ hunter: 3 }) }],
    ],
  },
  "hoff-crab": {
    // When it guards, it has +1/+1 for each other guard. (The hunter's 4 sinks a 2/4 and not a 3/5.)
    plain: [
      [{ floor: ["hoff-crab", "ghost"] }, (w) => w.end([["hoff-crab", "g>h"], ["ghost", "g>h"]]), { floor: ["ghost 0/3"] }],
      [{ floor: ["hoff-crab", "ghost", "ghost"] }, (w) => w.end([["hoff-crab", "g>h"], ["ghost", "g>h"], ["ghost", "g>h"]]), { floor: ["hoff-crab 1/3", "ghost 0/3", "ghost 0/3"] }],
      // A guard before another strike is a guard; and as big as that it strikes the kin back.
      [{ floor: ["hoff-crab", "ghost"], kin: ["kin-squid-1"] }, (w) => w.end([["hoff-crab", "g>kin-squid-1"], ["ghost", "g>h"]]), { kin: [] }],
    ],
    // When it guards, your guards each have +1/+1 for each other guard.
    practised: [[{ floor: ["ghost", "hoff-crab+", "fry"] }, (w) => w.end([["ghost", "g>h"], ["hoff-crab", "g>h"], ["fry", "g>h"]]), { floor: ["ghost 0/3", "hoff-crab 1/3", "fry 1/1"], hurt: 0 }]],
  },
  "deep-mantis-shrimp": {
    // It strikes once more for each guest it carries. (3/4 with 1/1 and 1/1 is 5/6, and Pearlfish has it grow 1.)
    plain: [
      [{ floor: ["deep-mantis-shrimp"] }, (w) => w.end([["deep-mantis-shrimp", "s"]]), { dealt: 3 }],
      [{ floor: ["deep-mantis-shrimp"], hand: ["pilotfish", "pearlfish", "remora"] }, (w) => { w.board("deep-mantis-shrimp", "pilotfish", "pearlfish"); expect(() => w.board("deep-mantis-shrimp", "remora")).toThrow(); w.end([["deep-mantis-shrimp", "s"]]); }, { dealt: 3 * 6 }],
    ],
    // It can carry three guests, and strikes once more for each.
    practised: [[{ floor: ["deep-mantis-shrimp+"], hand: ["pilotfish", "pearlfish", "tongue-louse"] }, (w) => w.board("deep-mantis-shrimp", "pilotfish", "pearlfish", "tongue-louse").end([["deep-mantis-shrimp", "s"]]), { dealt: 4 * 7 }]],
  },
  "jelly-bloom": {
    // Each foe is Stung 3, and each of your followers 1. Draw a card. (The foes take it as the hunt's turn starts, hers as her turn does; then it is 1 less.)
    plain: [[{ floor: ["krill", "wreckfish"], hand: ["jelly-bloom"], kin: ["kin-squid-1", "kin-isopod-1"] }, (w) => { w.cast("jelly-bloom"); stung({ hunter: 3, "kin-squid-1": 3, "kin-isopod-1": 3 })(w); expect(w.s.followers.map((f) => f.stung)).toEqual([1, 1]); expect(w.hand.length).toBe(1); w.end(); }, { dealt: 3, floor: ["wreckfish 4/4"], also: (w) => { stung({ hunter: 2, "kin-isopod-1": 2 })(w); expect([w.follower("wreckfish").damage, w.follower("wreckfish").stung]).toEqual([1, 0]); expect(() => w.foe("kin-squid-1")).toThrow(); } }]],
    // Each foe is Stung 3, each of your followers 1, and the hunter 1 more for each follower you have. Draw a card.
    practised: [[{ floor: ["krill", "rockfish"], hand: ["jelly-bloom+"], kin: ["kin-squid-1"] }, (w) => w.cast("jelly-bloom+"), { also: (w) => { stung({ hunter: 3 + 2, "kin-squid-1": 3 })(w); expect(w.hand.length).toBe(1); } }]],
  },
  "cloak-anemone": {
    // Guest. When its host would sink, this sinks instead, and the host grows 2. (It leaves the 2 food of its own body, and the host is unhurt.)
    plain: [
      [{ floor: ["wreckfish"], hand: ["cloak-anemone", "sinking"] }, (w) => w.board("wreckfish", "cloak-anemone").cast("sinking", { name: ["wreckfish"] }), { floor: ["wreckfish 6/6", "fry 1/1", "fry 1/1"], food: 2, also: (w) => expect(w.spent).toContain("cloak-anemone") }],
      [{ floor: ["krill"], hand: ["cloak-anemone"] }, (w) => w.board("krill", "cloak-anemone").end([["krill", "g>h"]]), { floor: ["krill 3/3"], food: 2 }],
    ],
    // Guest. When its host would sink, this sinks instead, goes to your hand, and the host grows 2.
    practised: [[{ floor: ["wreckfish"], hand: ["cloak-anemone+", "sinking"], deck: ["nip", "scraps", "krill"] }, (w) => w.board("wreckfish", "cloak-anemone+").cast("sinking", { name: ["wreckfish"] }), { floor: ["wreckfish 6/6", "fry 1/1", "fry 1/1"], food: 2, also: (w) => expect(w.hand).toContain("cloak-anemone+") }]],
  },
  "mauve-stinger": {
    // What hits it or blocks it is Stung 2. (An isopod takes 1 of its 2 as the hunt's turn starts.)
    plain: [
      [{ floor: ["mauve-stinger"] }, (w) => w.end([["mauve-stinger", "g>h"]]), { also: stung({ hunter: 2 }) }],
      [{ floor: ["mauve-stinger"], kin: ["kin-isopod-1"] }, (w) => w.end([["mauve-stinger", "s"]]), { also: stung({ hunter: 0, "kin-isopod-1": 1 }) }],
    ],
    // What hits or blocks it is Stung as much as this one's power, at least 2.
    practised: [
      [{ floor: ["mauve-stinger+^4"] }, (w) => w.end([["mauve-stinger", "g>h"]]), { also: stung({ hunter: 5 }) }],
      [{ floor: ["mauve-stinger+"] }, (w) => w.end([["mauve-stinger", "g>h"]]), { also: stung({ hunter: 2 }) }],
    ],
  },
  numb: {
    // A foe is Stung 3. This round its strikes are weaker by its Sting. (It takes the 3 first and has 2 as it strikes for 4; next round it strikes for 8, whole.)
    plain: [[{ hand: ["numb"] }, (w) => { w.cast("numb", { at: "hunter" }); stung({ hunter: 3 })(w); expect(shownStrikes(w.es).map((x) => x.amount)).toEqual([4 - 2]); w.end(); expect(w.hurt).toBe(4 - 2); w.end(); }, { hurt: 2 + 8, dealt: 3 + 2 }]],
    // A foe is Stung 3. Until the fight ends, its strikes are weaker by the Sting on it.
    practised: [[{ hand: ["numb+"] }, (w) => { w.cast("numb+", { at: "hunter" }).end(); expect(w.hurt).toBe(4 - 2); w.end(); }, { hurt: 2 + (8 - 1), dealt: 3 + 2 }]],
  },
  "blanket-octopus": {
    // Any Sting put on a follower is put on the hunter too. (3 of its own, and 1 for each of hers.)
    plain: [[{ floor: ["blanket-octopus", "krill"], hand: ["jelly-bloom"], kin: ["kin-squid-1"] }, (w) => w.cast("jelly-bloom"), { also: stung({ hunter: 3 + 1 + 1, "kin-squid-1": 3 }) }]],
    // Any Sting put on a follower is put on every foe too.
    practised: [[{ floor: ["blanket-octopus+", "krill"], hand: ["jelly-bloom"], kin: ["kin-squid-1"] }, (w) => w.cast("jelly-bloom"), { also: stung({ hunter: 5, "kin-squid-1": 5 }) }]],
  },
  "sea-nettle": {
    // When a follower hurts a foe, that foe is Stung 1. (Three strikes are 3, which the hunter takes as its turn starts.)
    plain: [
      [{ floor: ["sea-nettle", "fry", "fry"] }, (w) => w.end([["sea-nettle", "s"], ["fry", "s"], ["fry", "s"]]), { dealt: 3 + 3 }],
      [{ floor: ["sea-nettle", "rockfish"], kin: ["kin-isopod-1"] }, (w) => w.end([["rockfish", "s"]]), { dealt: 0, also: (w) => expect(w.mark("kin-isopod-1", "stung")).toBe(0) }],
    ],
    // When a follower hurts a foe, that foe is Stung 1, or 2 if nothing blocked.
    practised: [
      [{ floor: ["sea-nettle+", "fry"] }, (w) => w.end([["fry", "s"]]), { dealt: 1 + 2 }],
      [{ floor: ["sea-nettle+", "wreckfish"], kin: ["kin-isopod-1"] }, (w) => { w.end([["wreckfish", "s"]]); }, { dealt: 0 }],
    ],
  },
  "boxer-crab": {
    // When it hurts a foe, that foe's Sting doubles.
    plain: [[{ floor: ["boxer-crab"], stung: 3 }, (w) => w.end([["boxer-crab", "s"]]), { dealt: 1 + 6, also: stung({ hunter: 5 }) }]],
    // When it strikes, the Sting on every foe doubles. (Whatever blocks it.)
    practised: [[{ floor: ["boxer-crab+", "krill"], hand: ["trailing-threads+"], kin: ["kin-isopod-1"] }, (w) => w.cast("trailing-threads+").end([["boxer-crab", "s"]]), { dealt: 4, also: stung({ hunter: 3 }) }]],
  },
  mirrorbelly: {
    // A foe that hits it takes the whole hit too, and any Sting it gives. (All 8 of the heavy strike, though it can hold 4. A thread's strike stings what it hits for 2.)
    plain: [
      [{ floor: ["mirrorbelly"] }, (w) => w.end([["mirrorbelly", "g>h"]]), { dealt: 4 }],
      [{ floor: ["mirrorbelly", "wreckfish"] }, (w) => w.end([["wreckfish", "g>h"]]), { dealt: 0 }],
      [{ floor: ["ghost", "mirrorbelly"] }, (w) => w.end([["ghost", "g>h"]]).end([["mirrorbelly", "g>h"]]), { dealt: 8, floor: [] }],
      [{ floor: ["mirrorbelly"], kin: ["kin-thread-1"] }, (w) => w.end().end([["mirrorbelly", "g>kin-thread-1"]]), { dealt: 0, also: stung({ hunter: 0, "kin-thread-1": 2 }) }],
    ],
    // A foe that hits it takes the whole hit too, and any Sting it gives. While it guards, so does one that hits any of hers.
    // (The hunter strikes for 4, then for 8 and 5: with it on the 5, the 8 on the Wreckfish comes back as well.)
    practised: [
      [{ floor: ["mirrorbelly+", "wreckfish"] }, (w) => w.end([["wreckfish", "g>h"]]), { dealt: 0 }],
      [{ floor: ["mirrorbelly+", "ghost"] }, (w) => w.end([["mirrorbelly", "g>h"]]), { dealt: 4 }],
      [{ floor: ["ghost", "mirrorbelly+", "wreckfish"] }, (w) => { w.end([["ghost", "g>h"]]); const two = strikesOn(w.es, w.s, []).map((x) => x.amount); w.end([["wreckfish", "g>h"], ["mirrorbelly", "g>h2"]]); expect(two.length).toBe(2); expect(w.dealt).toBe(two[0]! + two[1]!); }, {}],
    ],
  },
  leatherback: {
    // Young 3. When it joins, foes take at once all their Sting has left to do. (4 is 4, 3, 2 and 1.)
    plain: [
      [{ hand: ["leatherback"], stung: 4 }, (w) => w.cast("leatherback"), { dealt: 10, floor: ["leatherback 4/6"], paid: 5, also: stung({ hunter: 0 }) }],
      // Young it says nothing; grown, it joins.
      [{ hand: ["leatherback", "trailing-threads"], floor: ["krill", "fry"], food: 3 }, (w) => { w.cast("leatherback", { young: true }).cast("trailing-threads", { at: "hunter" }); expect(w.dealt).toBe(0); w.end().end([["leatherback", "e"]]); expect(w.dealt).toBe(3 + 2); w.end([["leatherback", "e"]]); }, { dealt: 3 + 2 + 1, floor: ["krill 1/1", "fry 1/1", "leatherback 4/6"] }],
    ],
    // Young 3. When it joins, foes take at once all the damage their Sting would still do, and stay Stung.
    practised: [[{ hand: ["leatherback+"], stung: 4 }, (w) => w.cast("leatherback+"), { dealt: 10, also: stung({ hunter: 4 }) }]],
  },
  megamouth: {
    // Young 3. When it joins, your others each grow 1.
    plain: [
      [{ floor: ["krill", "rockfish"], hand: ["megamouth"] }, (w) => w.cast("megamouth"), { floor: ["krill 2/2", "rockfish 3/3", "megamouth 4/5"], paid: 5 }],
      [{ floor: ["krill"], hand: ["megamouth"] }, (w) => w.cast("megamouth", { young: true }), { floor: ["krill 1/1", "megamouth 1/1"], paid: 1 }],
    ],
    // Young 3. When it joins, your others each grow 1 for each that joined this turn, counting itself. (It joined too.)
    practised: [[{ floor: ["rockfish"], hand: ["megamouth+"], turn: { joined: 2 } }, (w) => w.cast("megamouth+"), { floor: ["rockfish 5/5", "megamouth 4/5"] }]],
  },
  "sixgill-shark": {
    // Young 4. When it joins, it strikes a kin and is not struck back.
    plain: [
      [{ hand: ["sixgill-shark"], kin: ["kin-squid-1", "kin-isopod-1"] }, (w) => w.cast("sixgill-shark", { at: "kin-isopod-1" }), { kin: ["kin-squid-1 2/2"], floor: ["sixgill-shark 5/5"], also: (w) => expect(w.follower("sixgill-shark").damage).toBe(0) }],
      [{ hand: ["sixgill-shark"] }, (w) => w.cast("sixgill-shark"), { dealt: 0, floor: ["sixgill-shark 5/5"], paid: 5 }],
    ],
    // Young 4. When it joins, it strikes each kin and is not struck back.
    practised: [[{ hand: ["sixgill-shark+"], kin: ["kin-squid-1", "kin-hagfish-1"] }, (w) => w.cast("sixgill-shark+"), { kin: [], also: (w) => expect(w.follower("sixgill-shark").damage).toBe(0) }]],
  },
  // ---- step 5: the rares ---------------------------------------------------------------------------------------------------
  siphonophore: {
    // It has every keyword your others have, and +2/+2 for each. (Two krill have one keyword between them.)
    plain: [
      [{ floor: ["siphonophore", "krill", "krill", "lanternfish"] }, () => 0, { floor: ["siphonophore 6/7", "krill 1/1", "krill 1/1", "lanternfish 1/1"] }],
      [{ floor: ["siphonophore"] }, () => 0, { floor: ["siphonophore 2/3"] }],
      // Shoal, Rise and Gulp are its own while it has them.
      [{ floor: ["siphonophore", "krill"] }, (w) => w.end([["siphonophore", "s"], ["krill", "s"]]), { dealt: 4 + 1 + 1 + 1 }],
      [{ floor: ["siphonophore", "lanternfish"], deck: ["nip", "scraps"] }, (w) => w.rise("siphonophore"), { floor: ["lanternfish 1/1"], hand: ["siphonophore"] }],
      [{ floor: ["siphonophore", "whiptail-gulper"], food: 3 }, (w) => w.end([["siphonophore", "s"]]), { dealt: 5, food: 2, floor: ["siphonophore 5/6", "whiptail-gulper 1/4"] }],
      [{ floor: ["siphonophore", "krill"], hand: ["sinking"] }, (w) => w.cast("sinking", { name: ["krill"] }), { floor: ["siphonophore 2/3", "fry 1/1", "fry 1/1"] }],
    ],
    // It has every keyword your others have or had this fight, and +2/+2 for each.
    practised: [
      [{ floor: ["siphonophore+"], hand: ["krill", "sinking"] }, (w) => w.cast("krill").cast("sinking", { name: ["krill"] }), { floor: ["siphonophore 4/5", "fry 1/1", "fry 1/1"] }],
      // This fight is longer than it has stood.
      [{ hand: ["krill", "sinking", "siphonophore+"] }, (w) => w.cast("krill").cast("sinking", { name: ["krill"] }).cast("siphonophore+"), { floor: ["fry 1/1", "fry 1/1", "siphonophore 4/5"] }],
    ],
  },
  hatching: {
    // Each of your fry becomes a copy of your biggest follower, without its growth.
    plain: [
      [{ floor: ["fry", "fry", "rockfish^3"], hand: ["hatching"] }, (w) => w.cast("hatching"), { floor: ["rockfish 2/2", "rockfish 2/2", "rockfish 5/5"], paid: 6 }],
      // It does what the rockfish does: a foe that hits it takes 1.
      [{ floor: ["fry", "rockfish^5"], hand: ["hatching"] }, (w) => w.cast("hatching").end([["rockfish", "g>h"]]), { dealt: 1 }],
      // Regression (the player of the crowd, 2026-12-22): who was aboard the biggest was left out of the copies.
      [{ floor: ["fry", "wreckfish", "rockfish"], hand: ["one-body", "hatching"] }, (w) => w.cast("one-body", { name: ["wreckfish", "rockfish"] }).cast("hatching"), { floor: ["wreckfish 6/6", "wreckfish 6/6"] }],
      // Becoming is not joining.
      [{ floor: ["fry", "wreckfish"], hand: ["hatching"] }, (w) => w.cast("hatching"), { floor: ["wreckfish 4/4", "wreckfish 4/4"], food: 0 }],
    ],
    // Each of your fry becomes a copy of your biggest follower, with all its growth.
    practised: [[{ floor: ["fry", "fry", "rockfish^3"], hand: ["hatching+"] }, (w) => w.cast("hatching+"), { floor: ["rockfish 5/5", "rockfish 5/5", "rockfish 5/5"] }]],
  },
  stargazer: {
    // When a strike nobody guards reaches Maren, all your followers that wait strike that foe. (The hunter strikes for 4 with Through on turn 2. The krill has 2 more for the two beside it.)
    plain: [
      [{ floor: ["stargazer", "wreckfish", "krill"] }, (w) => w.end(), { hurt: 4, dealt: 3 + 4 + 3 }],
      // One guards it: what gets past him reaches her, and nobody strikes.
      [{ floor: ["stargazer", "wreckfish", "krill"] }, (w) => w.end([["krill", "g>h"]]), { hurt: 2, dealt: 0 }],
      // Who struck, ate or Acted does not wait. One that joined this turn does.
      [{ floor: ["stargazer", "wreckfish", "krill", "elephant-seal"], food: 2 }, (w) => w.act("elephant-seal").end([["wreckfish", "s"], ["krill", "e"]]), { hurt: 4, dealt: 4 + 3 }],
      [{ hand: ["stargazer", "wreckfish"] }, (w) => w.cast("stargazer").cast("wreckfish"), { dealt: 0, also: (w) => { w.end(); expect(w.dealt).toBe(3 + 4); } }],
      // Each strike sets them off: one guarded and one not is once, and both let in twice.
      [{ floor: ["stargazer", "wreckfish"], hunt: "twice" }, (w) => { w.end(); expect([w.hurt, w.dealt]).toEqual([4, 7]); w.end(); }, { hurt: 4 + 8, dealt: 7 + 14 }],
      [{ floor: ["stargazer", "wreckfish", "ghost"], hunt: "twice" }, (w) => { w.end(); expect(w.dealt).toBe(7); w.end([["ghost", "g>h2"]]); }, { hurt: 4 + 4, dealt: 7 + 7 }],
      // A hunter that falls to the first makes no second.
      [{ floor: ["stargazer", "wreckfish"], hunt: "twice", health: 14 }, (w) => w.end().end(), { hurt: 4 + 4 }],
      // A kin that reaches her is struck, does not strike back, and the hunter is not.
      [{ floor: ["stargazer", "ghost"], kin: ["kin-squid-1"] }, (w) => w.end([["ghost", "g>h"]]), { kin: [], dealt: 0, floor: ["stargazer 3/4"] }],
      // Beside it the arm of It Grows Back takes what reaches her, and strikes as long as it stands: here the Stargazer joined first, so the arm strikes once more before the second one fells it.
      [{ floor: ["stargazer"], hand: ["it-grows-back"] }, (w) => w.cast("it-grows-back").end(), { hurt: 10 + 4, dealt: 3 + 6, floor: ["stargazer 3/4", "arm 6/6"] }],
      [{ floor: ["stargazer"], hand: ["it-grows-back"], hunt: "twice" }, (w) => w.cast("it-grows-back").end([["arm", "s"]]).end(), { hurt: 10 + 4 + 8, dealt: 6 + 3 + 9 + 9, floor: ["stargazer 3/4"] }],
    ],
    // When a strike nobody guards reaches Maren, all your followers that wait strike that foe. Once a turn they grow 1 first.
    practised: [
      [{ floor: ["stargazer+", "wreckfish", "krill"] }, (w) => w.end([["krill", "s"]]), { hurt: 4, dealt: 1 + 4 + 5, floor: ["stargazer 4/5", "wreckfish 5/5", "krill 1/1"] }],
      [{ floor: ["stargazer+", "wreckfish"], hunt: "twice" }, (w) => w.end().end(), { hurt: 12, dealt: 9 + 11 + 11, floor: ["stargazer 5/6", "wreckfish 6/6"] }],
    ],
  },
  "trade-teeth": {
    // This round a weaker follower trades power with the hunter's hardest strike. (It strikes for 4 on turn 2.)
    plain: [
      [{ floor: ["fry", "wreckfish"], hand: ["trade-teeth"] }, (w) => { w.cast("trade-teeth", { name: ["fry"] }); expect(shownStrikes(w.es).map((x) => x.amount)).toEqual([1]); expect(w.floor).toEqual(["fry 4/1", "wreckfish 4/4"]); w.end([["fry", "s"]]); }, { dealt: 4, hurt: 1, paid: 0, floor: ["fry 1/1", "wreckfish 4/4"] }],
      // The other strike is as it was, and so are both the turn after.
      [{ floor: ["fry"], hand: ["trade-teeth"], hunt: "twice" }, (w) => { w.end().cast("trade-teeth", { name: ["fry"] }); expect(shownStrikes(w.es).map((x) => x.amount)).toEqual([1, 4]); w.end().end(); }, { hurt: 4 + 5 + 11 }],
      // Nobody is weaker than a strike of 4.
      [{ floor: ["wreckfish"], hand: ["trade-teeth"] }, (w) => expect(whyNot(w)).toBe("none of yours has less power than its hardest strike, 4"), {}],
      [{ hand: ["trade-teeth"], first: "set", floor: ["fry"] }, (w) => expect(whyNot(w)).toBe("the hunter shows no strike this turn"), {}],
      // Happening twice it does no more: the hardest strike left is no stronger than she is now.
      [{ floor: ["fry"], hand: ["same-again", "trade-teeth"], hunt: "twice" }, (w) => { w.end().end().cast("same-again").cast("trade-teeth", { name: ["fry"] }); expect(shownStrikes(w.es).map((x) => x.amount)).toEqual([1]); }, { floor: ["fry 11/1"] }],
      // A Dazzle on it finds another strike, or takes nothing more off the one that is cut.
      [{ floor: ["fry"], hand: ["trade-teeth", "krill"], hunt: "twice" }, (w) => { w.end().ink("krill"); expect(shownStrikes(w.es).map((x) => x.amount)).toEqual([2, 4]); w.cast("trade-teeth", { name: ["fry"] }); expect(shownStrikes(w.es).map((x) => x.amount)).toEqual([1, 2]); w.end([["fry", "s"]]); }, { dealt: 4, hurt: 4 + 3 }],
    ],
    // This round a weaker follower trades power with the hunter's hardest strike. Its other strikes are cut to that number too.
    practised: [
      [{ floor: ["fry"], hand: ["trade-teeth+"], hunt: "twice" }, (w) => { w.end().cast("trade-teeth+", { name: ["fry"] }); expect(shownStrikes(w.es).map((x) => x.amount)).toEqual([1, 1]); w.end([["fry", "s"]]); }, { hurt: 4 + 2, dealt: 4 }],
      // Beside a Stargazer three strikes let through would cost 3 health: here two cost 2.
      [{ floor: ["fry", "stargazer"], hand: ["trade-teeth+"], hunt: "twice" }, (w) => { w.end(); expect(w.dealt).toBe(3 + 1); w.cast("trade-teeth+", { name: ["fry"] }).end(); }, { hurt: 4 + 2, dealt: 4 + 7 + 7 }],
    ],
  },
  "it-grows-back": {
    // Maren gives an arm, 10 health: a Quick 6/6, hit whenever she is. Win while it stands, and she has it back.
    plain: [
      [{ hand: ["it-grows-back"] }, (w) => w.cast("it-grows-back"), { hurt: 10, paid: 3, floor: ["arm 6/6"] }],
      // It strikes at once. What reaches her hits it, and wears off.
      [{ hand: ["it-grows-back"] }, (w) => w.cast("it-grows-back").end([["arm", "s"]]), { dealt: 6, hurt: 14, floor: ["arm 6/6"], also: (w) => expect(w.follower("arm").damage).toBe(0) }],
      // A guard's leavings hit it as hard as they hit her: 8 is too much for it, and her 10 are gone with it.
      [{ hand: ["it-grows-back"] }, (w) => w.cast("it-grows-back").end().end(), { hurt: 10 + 4 + 8, floor: [] }],
      // As it guards it takes that strike alone.
      [{ hand: ["it-grows-back"] }, (w) => w.cast("it-grows-back").end([["arm", "g>h"]]), { hurt: 10, floor: ["arm 6/6"] }],
      // Won while it stands.
      [{ hand: ["it-grows-back"], health: 6 }, (w) => w.cast("it-grows-back").end([["arm", "s"]]), { hurt: 0 }],
      [{ hand: ["it-grows-back", "cannonball"], health: 6 }, (w) => w.cast("it-grows-back").cast("cannonball", { name: ["arm"] }), { hurt: 10 }],
      // A copy strikes beside it, and gives nothing back.
      [{ hand: ["it-grows-back", "shape-in-the-ink", "nip"], health: 12 }, (w) => w.cast("it-grows-back").cast("shape-in-the-ink").ink("nip:g").end([["arm", "s"]]).end([["arm", "s"], ["arm", "s"]]), { hurt: 2 }],
      // Twice is two arms, and both come back; with no more than 10 health she keeps hers.
      [{ hand: ["same-again", "it-grows-back"], health: 12 }, (w) => { w.cast("same-again").cast("it-grows-back"); expect(w.hurt).toBe(20); w.end([["arm", "s"], ["arm", "s"]]); }, { hurt: 0 }],
      [{ hand: ["same-again", "it-grows-back"] }, (w) => { w.state.run.hp = 15; w.cast("same-again").cast("it-grows-back"); }, { hurt: 75, floor: ["arm 6/6"] }],
      [{ hand: ["it-grows-back"] }, (w) => { w.state.run.hp = 10; expect(whyNot(w)).toBe("an arm costs Maren 10 health, and she has 10"); }, { floor: [] }],
    ],
    // Maren gives an arm, 10 health: a Quick 6/6, 2 bigger for each 10 she lacks, hit whenever she is. Win while it stands, and she has it back.
    practised: [
      [{ hand: ["it-grows-back+"] }, (w) => w.cast("it-grows-back+"), { hurt: 10, floor: ["arm 8/8"] }],
      [{ hand: ["it-grows-back+"] }, (w) => { w.state.run.hp = 26; w.cast("it-grows-back+"); }, { floor: ["arm 18/18"] }],
      // The 8 that hit it make it no smaller, and she lacks 22 by then.
      [{ hand: ["it-grows-back+"] }, (w) => w.cast("it-grows-back+").end().end(), { hurt: 22, floor: ["arm 10/10"] }],
    ],
  },
  "the-shoal-turns": {
    // All followers strike now, new ones too. They can still act this turn. (Each krill has 1 more for each of the two others.)
    plain: [
      [{ floor: ["rockfish", "krill", "krill"], hand: ["the-shoal-turns"] }, (w) => { w.cast("the-shoal-turns"); expect(w.dealt).toBe(2 + 3 + 3); w.end([["rockfish", "s"], ["krill", "s"], ["krill", "s"]]); }, { dealt: 8 + 8 }],
      [{ hand: ["rockfish", "the-shoal-turns"] }, (w) => w.cast("rockfish").cast("the-shoal-turns"), { dealt: 2, paid: 2 + 5 }],
    ],
    // All followers strike now, new ones too. Each that hurts the hunter grows 1. They can still act this turn. (They strike one after another, and the isopod stops the first.)
    practised: [
      [{ floor: ["rockfish", "fry"], hand: ["the-shoal-turns+"], kin: ["kin-isopod-1"] }, (w) => w.cast("the-shoal-turns+"), { dealt: 1, floor: ["rockfish 2/2", "fry 2/2"], kin: ["kin-isopod-1 1/3"] }],
      // Regression (the player of the crowd, 2026-12-22): one that a kin stopped grew, because her keepsake hurt the hunter as it was hit.
      [{ floor: ["rockfish"], hand: ["the-shoal-turns+"], kin: ["kin-isopod-1"], keepsakes: ["spiny-shell"] }, (w) => w.cast("the-shoal-turns+"), { dealt: 2, floor: ["rockfish 2/2"] }],
    ],
  },
  "the-bloom": {
    // Six fry join. When a fry sinks this turn, the hunter takes 1.
    plain: [
      // Four find a place. The fifth and the sixth each send one down.
      [{ floor: ["rockfish", "krill"], hand: ["the-bloom"] }, (w) => w.cast("the-bloom"), { floor: ["rockfish 2/2", "krill 1/1", ...(Array(4).fill("fry 1/1") as string[])], dealt: 2, food: 2, paid: 5 }],
      // Sinking brings two for the one it sinks: five stand, one finds a place, and the last sends one down.
      [{ hand: ["the-bloom", "sinking"] }, (w) => w.cast("the-bloom").cast("sinking", { name: ["fry"] }), { dealt: 2 }],
      // This turn, and no longer; and they are new.
      [{ hand: ["the-bloom", "sinking"] }, (w) => w.cast("the-bloom").end().cast("sinking", { name: ["fry"] }), { dealt: 0 }],
      [{ hand: ["the-bloom"] }, (w) => expect(() => w.cast("the-bloom").end([["fry", "s"]])).toThrow(), {}],
    ],
    // Six fry join, Quick. When a fry sinks this turn, the hunter takes 1.
    practised: [
      [{ hand: ["the-bloom+"] }, (w) => w.cast("the-bloom+").end(Array(6).fill(["fry", "s"]) as [string, string][]), { dealt: 6 }],
      [{ hand: ["the-bloom+", "sinking"] }, (w) => w.cast("the-bloom+").cast("sinking", { name: ["fry"] }), { dealt: 2 }],
    ],
  },
  "black-swallower": {
    // When it joins, it swallows a kin and grows by its power. When it leaves, the kin comes back.
    plain: [
      [{ hand: ["black-swallower"], kin: ["kin-squid-1", "kin-isopod-1"] }, (w) => w.cast("black-swallower", { at: "kin-squid-1" }), { floor: ["black-swallower 4/5"], kin: ["kin-isopod-1 1/4"], food: 0, paid: 4 }],
      [{ hand: ["black-swallower"] }, (w) => w.cast("black-swallower"), { floor: ["black-swallower 2/3"] }],
      [{ hand: ["black-swallower", "sinking"], kin: ["kin-squid-1"] }, (w) => w.cast("black-swallower", { at: "kin-squid-1" }).cast("sinking", { name: ["black-swallower"] }), { floor: ["fry 1/1", "fry 1/1"], kin: ["kin-squid-1 2/2"] }],
      // Six more have come since: what it had inside finds no place on the hunt's side.
      [{ hand: ["black-swallower", "sinking"], kin: ["kin-isopod-1"] }, (w) => { w.cast("black-swallower", { at: "kin-isopod-1" }); for (let i = 0; i < 6; i++) joinsHunt(w.es, w.s, "kin-squid-1"); w.cast("sinking", { name: ["black-swallower"] }); }, { kin: Array.from({ length: 6 }, () => "kin-squid-1 2/2") }],
      [{ hand: ["black-swallower", "undertow"], kin: ["kin-squid-1"] }, (w) => w.cast("black-swallower", { at: "kin-squid-1" }).cast("undertow", { name: ["black-swallower"] }), { hand: ["black-swallower"], kin: ["kin-squid-1 2/2"] }],
    ],
    // When it joins, it swallows a kin and grows by its power. When it leaves, the kin joins you.
    practised: [[{ hand: ["black-swallower+", "sinking"], kin: ["kin-squid-1"] }, (w) => w.cast("black-swallower+", { at: "kin-squid-1" }).cast("sinking", { name: ["black-swallower"] }), { floor: ["fry 1/1", "fry 1/1", "kin-squid-1 2/2"], kin: [] }]],
  },
  "what-falls": {
    // Each follower gulps the whole fall, as if the others had not. (A tube worm cannot eat.)
    plain: [
      [{ floor: ["rockfish", "sea-cucumber", "giant-tube-worm"], hand: ["what-falls"], food: 3 }, (w) => w.cast("what-falls"), { floor: ["rockfish 5/5", "sea-cucumber 3/5", "giant-tube-worm 0/4"], food: 0, paid: 4 }],
      [{ floor: ["pelican-eel", "rockfish"], hand: ["what-falls"], food: 2 }, (w) => w.cast("what-falls"), { floor: ["pelican-eel 5/8", "rockfish 6/6"], food: 0 }],
    ],
    // Each follower gulps the whole fall, as if the others had not. The food stays.
    practised: [[{ floor: ["rockfish", "sea-cucumber"], hand: ["what-falls+"], food: 3 }, (w) => w.cast("what-falls+"), { floor: ["rockfish 5/5", "sea-cucumber 3/5"], food: 3 }]],
  },
  "ocean-sunfish": {
    // Young 6. Each food it eats counts three times, young or grown.
    plain: [
      [{ floor: ["ocean-sunfish"], food: 3 }, (w) => w.end([["ocean-sunfish", "e"]]), { floor: ["ocean-sunfish 14/14"], food: 1 }],
      // Three are nine: six are used up and three are growth.
      [{ hand: ["ocean-sunfish", "gobble"], food: 3 }, (w) => w.cast("ocean-sunfish", { young: true }).cast("gobble", { name: ["ocean-sunfish"] }), { floor: ["ocean-sunfish 11/11"], food: 0, paid: 1 + 3 }],
      [{ floor: ["ocean-sunfish", "pelican-eel"], food: 1 }, (w) => w.end([["ocean-sunfish", "e"]]), { floor: ["ocean-sunfish 14/14", "pelican-eel 1/4"] }],
    ],
    // Young 6. Each food it eats counts once for each follower, at least three times.
    practised: [
      [{ floor: ["ocean-sunfish+", "krill", "krill", "krill"], food: 2 }, (w) => w.end([["ocean-sunfish", "e"]]), { food: 0, floor: ["ocean-sunfish 16/16", "krill 1/1", "krill 1/1", "krill 1/1"] }],
      [{ floor: ["ocean-sunfish+"], food: 2 }, (w) => w.end([["ocean-sunfish", "e"]]), { floor: ["ocean-sunfish 14/14"] }],
    ],
  },
  "giant-oarfish": {
    // Young 4. When it sinks, it joins again as a 6/6, and the next time as a 6/3.
    plain: [
      [{ floor: ["giant-oarfish^2"], hand: ["let-go", "let-go", "let-go"] }, (w) => {
        w.cast("let-go", { name: ["giant-oarfish"] });
        expect(w.floor).toEqual(["giant-oarfish 6/6"]);
        w.cast("let-go", { name: ["giant-oarfish"] });
        expect(w.floor).toEqual(["giant-oarfish 6/3"]);
        w.cast("let-go", { name: ["giant-oarfish"] });
      }, { floor: [], food: 9, dealt: 8 + 6 + 6, spent: ["giant-oarfish", "let-go", "let-go", "let-go"] }],
      // What it lost is the body's and not the card's.
      [{ floor: ["giant-oarfish"], hand: ["sinking", "jet-away", "giant-oarfish"] }, (w) => w.cast("sinking", { name: ["giant-oarfish"] }).cast("jet-away", { name: ["giant-oarfish"] }).cast("giant-oarfish"), { floor: ["fry 1/1", "fry 1/1", "giant-oarfish 6/9"] }],
      // Young it says nothing.
      [{ hand: ["giant-oarfish", "let-go"] }, (w) => w.cast("giant-oarfish", { young: true }).cast("let-go", { name: ["giant-oarfish"] }), { floor: [] }],
    ],
    // Young 4. When it sinks, it joins again as a 9/6, and the next time as a 12/3.
    practised: [[{ floor: ["giant-oarfish+"], hand: ["let-go", "let-go", "let-go"] }, (w) => {
      w.cast("let-go", { name: ["giant-oarfish"] });
      expect(w.floor).toEqual(["giant-oarfish 9/6"]);
      w.cast("let-go", { name: ["giant-oarfish"] });
      expect(w.floor).toEqual(["giant-oarfish 12/3"]);
      w.cast("let-go", { name: ["giant-oarfish"] });
    }, { floor: [], dealt: 6 + 9 + 12 }]],
  },
  "greenland-shark": {
    // Each fight you win grows it 2 for the run. (The owner, 2026-12-24: nothing kept past a fight gets better by staying in one that is won.)
    plain: [
      [{ floor: ["greenland-shark"], health: 3 }, (w) => { const card = w.follower("greenland-shark").card!; w.end([["greenland-shark", "s"]]); expect(fallRunOf(w.state.run).grown).toEqual({ [card]: 2 }); }, {}],
      [{ floor: ["rockfish"], hand: ["greenland-shark"], health: 2 }, (w) => { w.end([["rockfish", "s"]]); expect(Object.values(fallRunOf(w.state.run).grown!)).toEqual([2]); }, {}],
      // One that sank in it too.
      [{ floor: ["greenland-shark", "rockfish"], hand: ["let-go"], health: 5 }, (w) => { w.cast("let-go", { name: ["greenland-shark"] }).end([["rockfish", "s"]]); expect(Object.values(fallRunOf(w.state.run).grown!)).toEqual([2]); }, {}],
    ],
    // Each fight you win grows it 2 for the run, a hard fight or a boss 4.
    practised: (["a1-first-fangs", "a1-shark", "boss-1"] as const).map((hunt, i) => [{ hunt, floor: ["rockfish"], hand: ["greenland-shark+"], health: 2 }, (w) => { w.end([["rockfish", "s"]]); expect([hunt, Object.values(fallRunOf(w.state.run).grown!)]).toEqual([hunt, [i === 0 ? 2 : 4]]); }, {}]),
  },
  "whale-fall": {
    // Every follower that sank this fight joins again, from your hand and your deck too.
    plain: [
      [{ hand: ["wreckfish", "lanternfish", "down-they-go", "whale-fall"], spent: ["grouper"] }, (w) => { w.cast("wreckfish").cast("lanternfish").cast("down-they-go", { name: ["wreckfish", "lanternfish"] }); expect(w.floor).toEqual([]); w.cast("whale-fall"); }, { also: (w) => expect([...w.floor].sort()).toEqual(["lanternfish 1/1", "wreckfish 4/4"]) }],
      // One she took back and gave to an ink lies there too, and never sank.
      [{ hand: ["rockfish", "jet-away", "whale-fall"] }, (w) => w.cast("rockfish").cast("jet-away", { name: ["rockfish"] }).ink("rockfish:h").cast("whale-fall"), { floor: [] }],
      // Regression (the player of the bones, 2026-12-22): once the spent pile was shuffled into her deck it found nobody.
      [{ hand: ["wreckfish", "sinking", "whale-fall"], deck: ["nip"] }, (w) => { w.cast("wreckfish").cast("sinking", { name: ["wreckfish"] }).end(); expect(w.es.enc.piles.discard).toHaveLength(0); w.cast("whale-fall"); }, { also: (w) => expect(w.floor).toContain("wreckfish 4/4") }],
      // The first to sink joins first, wherever each lies.
      [{ hand: ["rockfish", "wreckfish", "let-go", "let-go", "whale-fall"] }, (w) => w.cast("rockfish").cast("wreckfish").cast("let-go", { name: ["wreckfish"] }).cast("let-go", { name: ["rockfish"] }).cast("whale-fall"), { floor: ["wreckfish 4/4", "rockfish 2/2"] }],
    ],
    // Every follower that sank this fight joins again, Quick, from your hand and your deck too.
    practised: [[{ hand: ["rockfish", "sinking", "whale-fall+"] }, (w) => w.cast("rockfish").cast("sinking", { name: ["rockfish"] }).cast("whale-fall+").end([["rockfish", "s"]]), { dealt: 2 }]],
  },
  "old-seep-worm": {
    // Act: gain 2 Heat mana for each turn it has stood.
    plain: [
      [{ hand: ["old-seep-worm"] }, (w) => w.cast("old-seep-worm").end().act("old-seep-worm"), { paid: -2, also: (w) => expect(w.s.mana.heat).toBe(2) }],
      [{ hand: ["old-seep-worm"] }, (w) => w.cast("old-seep-worm").end().end().end().act("old-seep-worm"), { paid: -6, also: (w) => expect(w.s.mana.heat).toBe(6) }],
    ],
    // Act: gain 2 mana of any colour for each turn it has stood.
    practised: [[{ hand: ["old-seep-worm+"] }, (w) => w.cast("old-seep-worm+").end().end().act("old-seep-worm"), { paid: -4, also: (w) => expect(w.s.mana.heat).toBe(0) }]],
  },
  "pearl-octopus": {
    // Each turn, your first Vent sets off what followers and tricks in your arms do as turns start and end.
    plain: [
      // Ventworm drops 1 and burns 3 of the 5. The second Spout is no first time.
      [{ floor: ["pearl-octopus", "ventworm"], hand: ["spout", "spout"], food: 5 }, (w) => w.cast("spout").cast("spout"), { dealt: 6 + 9 + 6, food: 1 }],
      [{ floor: ["pearl-octopus", "bone-worm"], hand: ["spout"], spent: ["wreckfish"], food: 3 }, (w) => w.cast("spout"), { floor: ["pearl-octopus 1/4", "bone-worm 5/6"] }],
      [{ floor: ["pearl-octopus"], hand: ["marine-snow", "spout"], food: 3 }, (w) => { w.cast("marine-snow").cast("spout"); expect(w.food).toBe(3 + 1 - 2 + 1); w.end(); }, { food: 3 + 2 }],
    ],
    // Each turn, your first Vent twice sets off what followers and tricks in your arms do as turns start and end.
    practised: [[{ floor: ["pearl-octopus+", "bone-worm"], hand: ["spout"], spent: ["wreckfish", "moray"], food: 3 }, (w) => w.cast("spout"), { floor: ["pearl-octopus 1/4", "bone-worm 8/9"] }]],
  },
  "black-smoker": {
    // This fight: each food you Vent deals 1 more for each food Vented before it this turn.
    plain: [
      [{ hand: ["black-smoker", "spout", "spout", "spout"], food: 7 }, (w) => { w.cast("black-smoker").cast("spout").cast("spout"); expect(w.dealt).toBe(3 + 4 + 5 + 6); w.end().cast("spout"); }, { dealt: 18 + 3 + 4 }],
      // Those burned before it was played count.
      [{ hand: ["spout", "black-smoker", "spout"], food: 5 }, (w) => w.cast("spout").cast("black-smoker").cast("spout"), { dealt: 3 + 3 + 5 + 6 }],
      // Two of the same both work.
      [{ hand: ["black-smoker", "black-smoker", "spout"], food: 3 }, (w) => w.cast("black-smoker").cast("black-smoker").cast("spout"), { dealt: 3 + 5 }],
    ],
    // This fight: each food you Vent deals 1 more for each food Vented before it this fight.
    practised: [
      [{ hand: ["black-smoker+", "spout", "spout"], food: 5 }, (w) => w.cast("black-smoker+").cast("spout").end().cast("spout"), { dealt: 3 + 4 + 5 + 6 }],
      [{ hand: ["spout", "black-smoker+", "spout"], food: 5 }, (w) => w.cast("spout").end().cast("black-smoker+").cast("spout"), { dealt: 3 + 3 + 5 + 6 }],
    ],
  },
  "elephant-seal": {
    // Quick. Act: gain 1 mana of any colour for each it has grown.
    plain: [
      [{ floor: ["elephant-seal^3", "rockfish^2"] }, (w) => w.act("elephant-seal"), { paid: -3, floor: ["elephant-seal 7/8", "rockfish 4/4"] }],
      [{ hand: ["elephant-seal", "gobble"], food: 3 }, (w) => w.cast("elephant-seal").cast("gobble", { name: ["elephant-seal"] }).act("elephant-seal"), { floor: ["elephant-seal 7/8"], paid: 4 + 3 - 3 }],
    ],
    // Quick. Act: gain 1 mana of any colour for each your followers have grown.
    practised: [
      [{ floor: ["elephant-seal+^3", "rockfish^2"] }, (w) => w.act("elephant-seal"), { paid: -5, floor: ["elephant-seal 7/8", "rockfish 4/4"] }],
      [{ floor: ["rockfish^6"], hand: ["elephant-seal+"] }, (w) => w.cast("elephant-seal+").act("elephant-seal"), { paid: 4 - 6 }],
    ],
  },
  quake: {
    // Sink any of your sources. The hunter takes 3 for each.
    plain: [
      [{ hand: ["quake"], sources: ["source-heat", "source-glow", "source-drift"] }, (w) => w.cast("quake", { name: ["source-glow", "source-drift"] }), { dealt: 6, sources: 1, spent: ["quake", "source-drift", "source-glow"], paid: 3 }],
      // Regression (the player of the heat, 2026-12-22): it could be let go on no source, and was gone.
      [{ hand: ["quake"], sources: ["source-heat"] }, (w) => void expect(() => w.cast("quake")).toThrow("refused"), { hand: ["quake"], sources: 1, paid: 0 }],
    ],
    // Sink any of your sources. The hunter takes 3 for each. Then lay them all again. (Each gives its mana as it is laid, and each lay counts.)
    practised: [
      [{ hand: ["quake+"], sources: ["source-heat", "source-glow", "source-drift"] }, (w) => w.cast("quake+", { name: ["source-glow", "source-drift"] }), { dealt: 6, sources: 3, spent: ["quake+"], paid: 3 - 2 }],
      [{ floor: ["trench-amphipod"], hand: ["quake+"], sources: ["source-heat", "reef-edge"] }, (w) => w.cast("quake+", { name: ["source-heat", "reef-edge"] }), { floor: ["trench-amphipod 4/1", "fry 1/1"], dealt: 6 }],
    ],
  },
  "night-rise": {
    // This fight: all followers have Rise and join Quick.
    plain: [
      [{ hand: ["night-rise", "rockfish"] }, (w) => w.cast("night-rise").cast("rockfish").end([["rockfish", "s"]]), { dealt: 2 }],
      [{ hand: ["night-rise", "wreckfish"] }, (w) => { w.cast("night-rise").cast("wreckfish").rise("wreckfish").cast("wreckfish"); expect(w.paid).toBe(4 + 4 + 3); expect(() => w.rise("wreckfish")).toThrow("refused"); w.end().rise("wreckfish").cast("wreckfish"); }, { paid: 2 }],
      // Regression (the player of the tide, 2026-12-22): one that stood before it, taken off and joined again by the whale, was not Quick.
      [{ floor: ["rockfish"], hand: ["night-rise", "beaked-whale"] }, (w) => w.cast("night-rise").cast("beaked-whale").end([["rockfish", "s"]]), { dealt: 2 }],
      // A fry has no card to go back to her hand as: no Rise is said of it, and it cannot rise.
      [{ floor: ["rockfish", "fry"], hand: ["night-rise"] }, (w) => { w.cast("night-rise"); expect(() => w.rise("fry")).toThrow("refused"); }, { also: (w) => expect(w.s.followers.map((f) => has(w.es, w.s, f, "rise"))).toEqual([true, false]) }],
      // Its colour is paid less too.
      [{ hand: ["night-rise", "lanternfish"] }, (w) => w.cast("night-rise").cast("lanternfish").rise("lanternfish").cast("lanternfish"), { paid: 4 + 1 + 0 }],
    ],
    // This fight: all followers have Rise, join Quick, and cost 2 less each time they rise.
    practised: [
      [{ hand: ["night-rise+", "rockfish"] }, (w) => w.cast("night-rise+").cast("rockfish").end([["rockfish", "s"]]), { dealt: 2 }],
      [{ hand: ["night-rise+", "wreckfish"] }, (w) => w.cast("night-rise+").cast("wreckfish").rise("wreckfish").cast("wreckfish"), { paid: 4 + 4 + 2 }],
    ],
  },
  upwelling: {
    // Take any number of followers to your hand. For each, gain its cost as mana of any colour. (A rockfish 2, a wreckfish 4.)
    plain: [
      [{ floor: ["rockfish", "wreckfish", "krill"], hand: ["upwelling"] }, (w) => w.cast("upwelling", { name: ["rockfish", "wreckfish"] }), { floor: ["krill 1/1"], hand: ["rockfish", "wreckfish"], paid: 4 - 2 - 4 }],
      // One that was cast young gives its whole cost, and so does a copy, which has no hand to go to.
      [{ hand: ["ocean-sunfish", "upwelling"] }, (w) => w.cast("ocean-sunfish", { young: true }).cast("upwelling", { name: ["ocean-sunfish"] }), { floor: [], hand: ["ocean-sunfish"], paid: 1 + 4 - 6 }],
      [{ floor: ["fry", "wreckfish"], hand: ["hatching", "upwelling"] }, (w) => w.cast("hatching").cast("upwelling", { name: ["wreckfish", "wreckfish"] }), { floor: [], hand: ["wreckfish"], paid: 6 + 4 - 4 - 4 }],
      // Regression (the players of 2026-12-22): it could be let go on nobody, and was gone.
      [{ floor: ["krill"], hand: ["upwelling"] }, (w) => void expect(() => w.cast("upwelling")).toThrow("refused"), { hand: ["upwelling"], paid: 0 }],
    ],
    // Take any number of followers to your hand. For each, gain its cost as mana of any colour, and draw a card.
    practised: [[{ floor: ["rockfish", "wreckfish", "krill"], hand: ["upwelling+"] }, (w) => w.cast("upwelling+", { name: ["rockfish", "wreckfish"] }), { floor: ["krill 1/1"], hand: ["nip", "rockfish", "scraps", "wreckfish"], paid: 4 - 2 - 4 }]],
  },
  "beaked-whale": {
    // Young 4. Once a turn as it joins, your others leave and join again, still grown. (A larvacean drops 3 as it leaves, a wreckfish 2 as it joins.)
    plain: [
      [{ floor: ["wreckfish^2", "giant-larvacean"], hand: ["beaked-whale"] }, (w) => w.cast("beaked-whale"), { food: 5, paid: 5, also: (w) => expect([...w.floor].sort()).toEqual(["beaked-whale 5/5", "giant-larvacean 1/2", "wreckfish 6/6"]) }],
      [{ floor: ["wreckfish"], hand: ["beaked-whale", "gobble"], food: 4 }, (w) => { w.cast("beaked-whale", { young: true }); expect(w.food).toBe(4); w.cast("gobble", { name: ["beaked-whale"] }); }, { food: 2, also: (w) => expect([...w.floor].sort()).toEqual(["beaked-whale 5/5", "wreckfish 4/4"]) }],
      // Two whales do not send each other round for ever. The old one joins first, and has the larvacean leave; it has left once then, and is not sent again.
      [{ floor: ["beaked-whale", "giant-larvacean"], hand: ["beaked-whale"] }, (w) => w.cast("beaked-whale"), { food: 3 }],
    ],
    // Young 4. Once a turn as it joins, once as it strikes, your others leave and join again, still grown.
    practised: [
      [{ floor: ["wreckfish^2", "beaked-whale+"] }, (w) => w.end([["beaked-whale", "s"]]), { food: 2, dealt: 5 }],
      // Those that were told to strike beside it still do, once, whichever joined first; and a guard still guards.
      [{ floor: ["beaked-whale+", "wreckfish"] }, (w) => w.end([["beaked-whale", "s"], ["wreckfish", "s"]]), { food: 2, dealt: 5 + 4 }],
      // Regression (a run by hand, 2026-12-23): the Whale grew up on its meal, all the others joined again, and the one told to eat after it lost its meal without a word.
      [{ hand: ["beaked-whale", "rockfish"], food: 8 }, (w) => w.cast("beaked-whale", { young: true }).cast("rockfish").end().end([["beaked-whale", "e"]]).end([["beaked-whale", "e"], ["rockfish", "e"]]), { food: 2, also: (w) => expect(w.floor).toContain("rockfish 4/4") }],
      [{ floor: ["rockfish", "fry", "beaked-whale+", "krill"], kin: ["kin-isopod-1"] }, (w) => {
        const orders = [["rockfish", "s"], ["fry", "g>h"], ["beaked-whale", "s"], ["krill", "s"]] as const;
        const id = Object.fromEntries(w.s.followers.map((f) => [f.key, f.id]));
        const shown = kinBlocks(w.es, w.s, orders.flatMap(([k, o]) => (o === "s" ? [{ follower: id[k]!, kind: "s" as const }] : [])));
        expect(shown.map((b) => b.striker)).toEqual([id["krill"]]);
        w.end(orders);
      }, { dealt: 2 + 5, hurt: 4 - 1 - 1, food: 2 }],
    ],
  },
  "firefly-squid": {
    // When it joins, spent followers of cost 2 or less join, Quick. They sink as your turn ends.
    plain: [
      [{ floor: ["rockfish"], hand: ["firefly-squid"], spent: ["lanternfish", "grouper", "wreckfish", "nip"] }, (w) => { w.cast("firefly-squid"); expect(w.floor).toEqual(["rockfish 2/2", "firefly-squid 2/2", "lanternfish 1/1", "grouper 2/3"]); w.end(); }, { floor: ["rockfish 2/2", "firefly-squid 2/2"], spent: ["grouper", "lanternfish", "nip", "wreckfish"], food: 1 + 3 }],
      [{ hand: ["firefly-squid"], spent: ["grouper"] }, (w) => w.cast("firefly-squid").end([["grouper", "s"]]), { dealt: 2, floor: ["firefly-squid 2/2"], spent: ["grouper"] }],
      // They sink though it has gone before them.
      [{ hand: ["firefly-squid", "jet-away"], spent: ["grouper"] }, (w) => w.cast("firefly-squid").cast("jet-away", { name: ["firefly-squid"] }).end(), { floor: [], spent: ["grouper", "jet-away"], food: 3 }],
    ],
    // When it joins, and each turn, spent followers of cost 2 or less join, Quick. They sink as your turn ends.
    practised: [
      [{ hand: ["firefly-squid+"], spent: ["grouper", "wreckfish"] }, (w) => { w.cast("firefly-squid+").end([["grouper", "s"]]); expect(w.floor).toEqual(["firefly-squid 2/2", "grouper 2/3"]); w.end([["grouper", "s"]]); }, { dealt: 2 + 2, floor: ["firefly-squid 2/2", "grouper 2/3"], spent: ["wreckfish"] }],
      // The first turn's end sinks them, and her king crab hears each, every turn.
      [{ floor: ["king-crab"], hand: ["firefly-squid+"], spent: ["grouper", "rockfish"] }, (w) => w.cast("firefly-squid+").end().end(), { dealt: 2 * (2 + 2) }],
    ],
  },
  "the-feast": {
    // This fight: when a follower sinks, your others each grow 1.
    plain: [[{ floor: ["rockfish", "wreckfish", "fry", "krill"], hand: ["the-feast", "sinking", "sinking"] }, (w) => { w.cast("the-feast").cast("sinking", { name: ["wreckfish"] }); expect(w.floor).toEqual(["rockfish 3/3", "fry 2/2", "krill 2/2", "fry 2/2", "fry 2/2"]); w.end().cast("sinking", { name: ["fry"] }); }, { floor: ["rockfish 4/4", "krill 3/3", "fry 3/3", "fry 3/3", "fry 2/2", "fry 2/2"] }]],
    // This fight: when a follower sinks, your others each grow by its power.
    practised: [[{ floor: ["rockfish", "wreckfish", "krill"], hand: ["the-feast+", "sinking"] }, (w) => w.cast("the-feast+").cast("sinking", { name: ["wreckfish"] }), { floor: ["rockfish 6/6", "krill 5/5", "fry 5/5", "fry 5/5"] }]],
  },
  "lions-mane": {
    // When it joins, each foe is Stung 2. Sting on foes goes up 1 each turn, not down.
    plain: [
      [{ hand: ["lions-mane"], kin: ["kin-squid-1"] }, (w) => w.cast("lions-mane").end().end(), { dealt: 2 + 3, kin: [], also: stung({ hunter: 4 }) }],
      [{ floor: ["lions-mane"], stung: 3 }, (w) => w.end().end(), { dealt: 3 + 4, also: stung({ hunter: 5 }) }],
      // While it stands: 3, then 2.
      [{ floor: ["lions-mane"], hand: ["sinking"], stung: 3 }, (w) => w.cast("sinking", { name: ["lions-mane"] }).end().end(), { dealt: 3 + 2 }],
      // On foes. Hers wears off as ever.
      [{ floor: ["lions-mane"], hand: ["jelly-bloom"] }, (w) => w.cast("jelly-bloom").end(), { dealt: 3, also: (w) => expect([w.mark("hunter", "stung"), w.follower("lions-mane").stung]).toEqual([4, 0]) }],
      // Regression (the player of the tide, 2026-12-22): a leatherback beside it took the Sting that "no longer wears off".
      [{ floor: ["lions-mane"], hand: ["leatherback"], stung: 4 }, (w) => w.cast("leatherback"), { dealt: 10, also: stung({ hunter: 4 }) }],
    ],
    // When it joins, each foe is Stung 2. Sting on foes goes up 1 each turn, not down, even after it leaves.
    practised: [
      [{ hand: ["lions-mane+"], stung: 1 }, (w) => w.cast("lions-mane+").end().end(), { dealt: 3 + 4, also: stung({ hunter: 5 }) }],
      [{ hand: ["lions-mane+", "sinking"], stung: 1 }, (w) => w.cast("lions-mane+").cast("sinking", { name: ["lions-mane"] }).end().end(), { dealt: 3 + 4, also: stung({ hunter: 5 }) }],
    ],
  },
  "giant-squid": {
    // Young 5. When it joins, every Stung or Dazzled kin joins you.
    plain: [
      [{ hand: ["bomber-worm", "giant-squid"], kin: ["kin-squid-1", "kin-hagfish-1"] }, (w) => w.cast("bomber-worm", { at: "kin-squid-1" }).cast("giant-squid"), { floor: ["bomber-worm 1/2", "giant-squid 7/7", "kin-squid-1 2/2"], kin: ["kin-hagfish-1 2/2"], food: 0 }],
      [{ hand: ["trailing-threads+", "giant-squid", "gobble"], floor: ["krill"], kin: ["kin-squid-1", "kin-hagfish-1"], food: 5 }, (w) => { w.cast("trailing-threads+").cast("giant-squid", { young: true }); expect(w.kin).toHaveLength(2); w.cast("gobble", { name: ["giant-squid"] }); }, { floor: ["krill 1/1", "giant-squid 7/7", "kin-squid-1 2/2", "kin-hagfish-1 2/2"], kin: [] }],
    ],
    // Young 5. When it joins, every Stung or Dazzled kin joins you and strikes now.
    practised: [
      [{ hand: ["bomber-worm", "giant-squid+"], kin: ["kin-squid-1"] }, (w) => w.cast("bomber-worm", { at: "kin-squid-1" }).cast("giant-squid+"), { dealt: 2, floor: ["bomber-worm 1/2", "giant-squid 7/7", "kin-squid-1 2/2"], kin: [] }],
      // All are over before the first strikes, so none stands in another's way.
      [{ hand: ["trailing-threads+", "giant-squid+"], floor: ["krill"], kin: ["kin-hagfish-1", "kin-hagfish-1"] }, (w) => w.cast("trailing-threads+").cast("giant-squid+"), { dealt: 2 + 2, kin: [] }],
      // Regression (the player of the tide, 2026-12-22): grown as her turn ended, it gave them Quick when nobody could strike any more.
      [{ hand: ["giant-squid+", "gobble", "scraps", "bomber-worm"], kin: ["kin-squid-1"], food: 3 }, (w) => { w.cast("giant-squid+", { young: true }).cast("gobble", { name: ["giant-squid"] }).end().cast("scraps").cast("bomber-worm", { at: "kin-squid-1" }).end([["giant-squid", "e"]]); }, { dealt: 2, kin: [] }],
    ],
  },
  "eight-arms": {
    // This fight: the first other trick you play each turn happens twice. (So the one after it, the turn it comes.)
    plain: [
      [{ hand: ["eight-arms", "nip", "nip", "nip", "nip"] }, (w) => { w.cast("eight-arms").cast("nip", { at: "hunter" }); expect(w.dealt).toBe(4); w.cast("nip", { at: "hunter" }).end(); expect(w.dealt).toBe(4 + 2); w.cast("nip", { at: "hunter" }).cast("nip", { at: "hunter" }); }, { dealt: 6 + 4 + 2 }],
      // One was played before it: that was the first.
      [{ hand: ["nip", "eight-arms", "nip"] }, (w) => w.cast("nip", { at: "hunter" }).cast("eight-arms").cast("nip", { at: "hunter" }), { dealt: 2 + 2 }],
    ],
    // This fight: the first other trick you play each turn happens once more for each trick in your arms.
    practised: [
      [{ hand: ["eight-arms+", "nip"] }, (w) => w.cast("eight-arms+").end().cast("nip", { at: "hunter" }), { dealt: 2 * 2 }],
      // Marine Snow is the first other trick of that turn, and twice is two of it: three held, so the nip comes four times.
      [{ hand: ["eight-arms+", "marine-snow", "nip"] }, (w) => w.cast("eight-arms+").cast("marine-snow").end().cast("nip", { at: "hunter" }), { dealt: 2 * 4 }],
    ],
  },
  "one-body": {
    // Two followers become one: one place, both bodies, all they do.
    plain: [
      [{ floor: ["wreckfish", "rockfish^1", "krill"], hand: ["one-body"] }, (w) => w.cast("one-body", { name: ["wreckfish", "rockfish"] }), { floor: ["wreckfish 7/7", "krill 1/1"], paid: 1 }],
      // The rockfish in it still pricks, and the krill in it still has Shoal.
      [{ floor: ["wreckfish", "rockfish"], hand: ["one-body"] }, (w) => w.cast("one-body", { name: ["wreckfish", "rockfish"] }).end([["wreckfish", "g>h"]]), { dealt: 1, hurt: 0 }],
      [{ floor: ["wreckfish", "krill", "fry"], hand: ["one-body"] }, (w) => w.cast("one-body", { name: ["wreckfish", "krill"] }).end([["wreckfish", "s"], ["fry", "s"]]), { dealt: 5 + 1 + 1 }],
      // As with a guest: when the one sinks the other is unhurt and stands by itself.
      [{ floor: ["wreckfish", "rockfish"], hand: ["one-body", "let-go"] }, (w) => w.cast("one-body", { name: ["wreckfish", "rockfish"] }).cast("let-go", { name: ["wreckfish"] }), { dealt: 6, floor: ["rockfish 2/2"] }],
      // Regression (the player of the crowd, 2026-12-22): a young one in it never grew up, whatever it ate. The food is the first's need, then the other's, then growth; and all count as the sunfish counts them.
      [{ hand: ["ocean-sunfish", "leatherback", "one-body", "gobble"], food: 3 }, (w) => { w.cast("ocean-sunfish", { young: true }).cast("leatherback", { young: true }).cast("one-body", { name: ["ocean-sunfish", "leatherback"] }); expect(w.floor).toEqual(["ocean-sunfish 2/2"]); w.cast("gobble", { name: ["ocean-sunfish"] }); }, { floor: ["ocean-sunfish 12/14"] }],
      [{ hand: ["ocean-sunfish", "leatherback", "one-body", "gobble"], food: 3 }, (w) => w.cast("ocean-sunfish", { young: true }).cast("leatherback", { young: true }).cast("one-body", { name: ["leatherback", "ocean-sunfish"] }).cast("gobble", { name: ["leatherback"] }), { floor: ["leatherback 12/14"] }],
    ],
    // Any number of followers become one: one place, all their bodies, all they do.
    practised: [[{ floor: ["wreckfish", "rockfish", "krill", "fry"], hand: ["one-body+"] }, (w) => w.cast("one-body+", { name: ["wreckfish", "rockfish", "krill", "fry"] }), { floor: ["wreckfish 8/8"] }]],
  },
  "mimic-octopus": {
    // It joins as a copy of any creature, theirs too, growth and all. (It joins, so it does what a wreckfish does as it joins.)
    plain: [
      [{ floor: ["wreckfish^2"], hand: ["mimic-octopus"] }, (w) => w.cast("mimic-octopus", { name: ["wreckfish"] }), { floor: ["wreckfish 6/6", "wreckfish 6/6"], food: 2, paid: 4 }],
      [{ hand: ["mimic-octopus"], kin: ["kin-hagfish-1"] }, (w) => w.cast("mimic-octopus", { at: "kin-hagfish-1" }), { floor: ["kin-hagfish-1 2/2"], kin: ["kin-hagfish-1 2/2"] }],
      // Who is aboard is copied with it.
      [{ floor: ["wreckfish", "rockfish^1"], hand: ["one-body", "mimic-octopus"] }, (w) => w.cast("one-body", { name: ["wreckfish", "rockfish"] }).cast("mimic-octopus", { name: ["wreckfish"] }), { floor: ["wreckfish 7/7", "wreckfish 7/7"] }],
      // Off the floor it is the Mimic again.
      [{ floor: ["wreckfish"], hand: ["mimic-octopus", "undertow+"] }, (w) => w.cast("mimic-octopus", { name: ["wreckfish"] }).cast("undertow+", { name: ["wreckfish", "wreckfish"] }), { floor: [], hand: ["mimic-octopus", "wreckfish"] }],
      [{ hand: ["mimic-octopus"] }, (w) => w.cast("mimic-octopus"), { floor: ["mimic-octopus 0/1"] }],
    ],
    // It joins as a copy of any creature, theirs too, growth and all, and is Quick.
    practised: [[{ floor: ["rockfish^1"], hand: ["mimic-octopus+"] }, (w) => w.cast("mimic-octopus+", { name: ["rockfish"] }).end([["rockfish", "s"], ["rockfish", "s"]]), { dealt: 3 + 3 }]],
  },
  "everything-she-knows": {
    // Take every trick in your spent pile back to your hand. (It is not there yet itself.)
    plain: [[{ hand: ["everything-she-knows"], spent: ["nip", "scraps", "wreckfish", "source-glow"] }, (w) => w.cast("everything-she-knows"), { hand: ["nip", "scraps"], spent: ["everything-she-knows", "source-glow", "wreckfish"], paid: 4 }]],
    // Take every trick back from your spent pile. The next trick you play that costs mana is free.
    practised: [
      [{ floor: ["rockfish"], hand: ["everything-she-knows+"], spent: ["nip", "gobble"] }, (w) => w.cast("everything-she-knows+").cast("gobble", { name: ["rockfish"] }).cast("nip", { at: "hunter" }), { paid: 4 + 0 + 1 }],
      // Regression (the player of the heat, 2026-12-22): a Change Colour, which costs nothing, had it.
      [{ floor: ["rockfish"], hand: ["everything-she-knows+"], spent: ["change-colour", "gobble"] }, (w) => w.cast("everything-she-knows+").cast("change-colour").cast("gobble", { name: ["rockfish"] }), { paid: 4 - 1 + 0 }],
    ],
  },
  "open-arms": {
    // A kin joins you, and every other of its kind with it.
    plain: [
      [{ hand: ["open-arms"], kin: ["kin-squid-1", "kin-isopod-1", "kin-squid-1"] }, (w) => w.cast("open-arms", { at: "kin-squid-1" }), { floor: ["kin-squid-1 2/2", "kin-squid-1 2/2"], kin: ["kin-isopod-1 1/4"], food: 0, paid: 4 }],
      [{ hand: ["open-arms"], kin: ["kin-squid-1", "kin-isopod-1", "kin-squid-1"] }, (w) => w.cast("open-arms", { at: "kin-isopod-1" }), { floor: ["kin-isopod-1 1/4"], kin: ["kin-squid-1 2/2", "kin-squid-1 2/2"] }],
    ],
    // A kin joins you, and every other of its kind with it. They are Quick.
    practised: [[{ hand: ["open-arms+"], kin: ["kin-squid-1", "kin-squid-1"] }, (w) => w.cast("open-arms+", { at: "kin-squid-1" }).end([["kin-squid-1", "s"], ["kin-squid-1", "s"]]), { dealt: 4 }]],
  },
  "sperm-whale": {
    // Young 6. When it joins, it strikes now, and nothing blocks it.
    plain: [
      [{ hand: ["sperm-whale"], kin: ["kin-isopod-1"] }, (w) => w.cast("sperm-whale"), { dealt: 9, kin: ["kin-isopod-1 1/4"], paid: 7 }],
      [{ hand: ["sperm-whale", "gobble"], food: 6 }, (w) => { w.cast("sperm-whale", { young: true }); expect(w.dealt).toBe(0); w.cast("gobble", { name: ["sperm-whale"] }); }, { dealt: 9, floor: ["sperm-whale 9/9"], paid: 1 + 3 }],
      [{ hand: ["sperm-whale"] }, (w) => expect(() => w.cast("sperm-whale").end([["sperm-whale", "s"]])).toThrow(), { dealt: 9 }],
    ],
    // Young 6. When it joins, all followers strike now, and nothing blocks them.
    practised: [[{ floor: ["rockfish", "krill"], hand: ["sperm-whale+"], kin: ["kin-isopod-1"] }, (w) => w.cast("sperm-whale+"), { dealt: 9 + 2 + (1 + 2), kin: ["kin-isopod-1 1/4"] }]],
  },
};

/** A source is the same at both its sides. */
const SOURCES: Readonly<Record<string, readonly Row[]>> = {
  // Glow. / Drift. / Heat.
  "source-glow": [[{ hand: ["source-glow"] }, (w) => w.cast("source-glow"), { paid: -1, sources: 1 }]],
  "source-drift": [[{ hand: ["source-drift"] }, (w) => w.cast("source-drift"), { paid: -1, sources: 1 }]],
  "source-heat": [[{ hand: ["source-heat"] }, (w) => w.cast("source-heat"), { paid: -1, sources: 1 }]],
  // As you lay it, a fry joins. From next turn it gives Glow.
  "reef-edge": [[{ hand: ["reef-edge"] }, (w) => w.cast("reef-edge"), { paid: 0, sources: 1, floor: ["fry 1/1"] }]],
  // As you lay it, drop 2 food. From next turn it gives Drift.
  "drop-off": [[{ hand: ["drop-off"] }, (w) => w.cast("drop-off"), { paid: 0, sources: 1, food: 2 }]],
  // As you lay it, Vent 2. From next turn it gives Heat.
  "hot-seep": [
    [{ hand: ["hot-seep"], food: 3 }, (w) => w.cast("hot-seep"), { paid: 0, sources: 1, dealt: 6, food: 1 }],
    [{ hand: ["hot-seep"] }, (w) => w.cast("hot-seep"), { sources: 1, dealt: 0 }],
  ],
  // Glow or Drift. It gives no mana the turn you lay it. When you lay it, your newest follower has Rise this turn.
  "dim-water": [
    [{ hand: ["dim-water", "rockfish"] }, (w) => w.cast("rockfish").cast("dim-water", { name: ["rockfish"] }).cast("rockfish"), { floor: ["rockfish 2/2"], paid: 2 + 1 }],
    [{ hand: ["dim-water"], floor: ["rockfish"] }, (w) => w.cast("dim-water"), { floor: ["rockfish 2/2"], hand: [] }],
  ],
  // As you lay it, you can sink a follower to draw a card. From next turn it gives Drift or Heat.
  "warm-silt": [
    [{ hand: ["warm-silt"], floor: ["fry", "moray"] }, (w) => w.cast("warm-silt", { name: ["fry"] }), { paid: 0, floor: ["moray 3/2"], hand: HAND(1) }],
    [{ hand: ["warm-silt"], floor: ["fry"] }, (w) => w.cast("warm-silt"), { floor: ["fry 1/1"], hand: [] }],
  ],
  // You can lay one more source this turn. From next turn it gives any colour.
  "nodule-field": [[{ hand: ["nodule-field", "source-glow"] }, (w) => w.cast("nodule-field").cast("source-glow"), { paid: -1, sources: 2 }]],
  // As you lay it, what your newest follower did as it joined happens again. From next turn it gives Glow.
  // As you lay it, gain 5 mana of any colour. Your sources skip their next turn. After that it gives Drift.
  "king-tide": [
    [{ hand: ["king-tide"], sources: ["source-glow", "warm-silt"] }, (w) => w.cast("king-tide"), { paid: -5, sources: 3, also: (w) => { expect(manaOf(passed(w))).toBe(0); expect(w.es.enc.turn).toBe(3); expect(payProblem(w.es, w.s, cost(1))).not.toBeNull(); passed(w); expect(w.s.mana).toEqual({ glow: 1, drift: 1, heat: 0, any: 0 }); } }],
    // Two of them are two such turns, one after the other, and the stones go dry with the rest.
    [{ hand: ["king-tide", "king-tide"], sources: ["source-glow"], keepsakes: ["cairn"] }, (w) => { w.s.stones = { n: 1, colours: ["heat"] }; w.cast("king-tide").cast("king-tide"); }, { paid: -10, also: (w) => expect([1, 2, 3].map(() => manaOf(passed(w)))).toEqual([0, 0, 4]) }],
    // A source laid in the dry turn gives none, and what a follower held for her is there.
    [{ floor: ["coffinfish"], hand: ["king-tide", "source-glow"] }, (w) => passed(w.cast("king-tide")), { also: (w) => { expect(manaOf(w)).toBe(3); expect(manaOf(w.cast("source-glow"))).toBe(3); expect(manaOf(passed(w))).toBe(2 + 3); } }],
  ],
  "octopus-garden": [[{ hand: ["octopus-garden", "wreckfish"] }, (w) => w.cast("wreckfish").cast("octopus-garden"), { food: 4, paid: 4 }]],
  // As you lay it, a foe is Stung 2. From next turn it gives Glow or Heat.
  "warm-shallows": [[{ hand: ["warm-shallows"], kin: ["kin-squid-1"] }, (w) => w.cast("warm-shallows", { at: "kin-squid-1" }), { paid: 0, sources: 1, also: stung({ hunter: 0, "kin-squid-1": 2 }) }]],
  // Gives 1 Heat mana each turn. It also stands on your floor as a 0/3 that can guard.
  "mussel-bed": [
    [{ hand: ["mussel-bed"] }, (w) => w.cast("mussel-bed"), { paid: -1, sources: 1, floor: ["mussel-bed 0/3"] }],
    [{ hand: ["mussel-bed"] }, (w) => w.cast("mussel-bed").end([["mussel-bed", "g>h"]]), { hurt: 0, dealt: 0 }],
  ],
  // Gives 1 mana of any colour each turn. Each follower that sinks in your turn gives 1 more.
  "whale-ribs": [
    [{ hand: ["whale-ribs"] }, (w) => w.cast("whale-ribs"), { paid: -1, sources: 1 }],
    [{ floor: ["fry", "krill"], hand: ["sinking", "sinking"], sources: ["whale-ribs"] }, (w) => w.cast("sinking", { name: ["fry"] }).cast("sinking", { name: ["krill"] }), { paid: 1 - 1 + 1 - 1 }],
    [{ floor: ["fry"], hand: ["sinking", "whale-ribs"] }, (w) => w.cast("sinking", { name: ["fry"] }).cast("whale-ribs"), { paid: 1 - 1 }],
  ],
};

const OFFERED = sliceCards(NAMED_CARDS);
const KEYS = Object.keys(OFFERED);

const WHOLE = packWith();
const hold = (row: Row): void => {
  const { is, said } = played(row, WHOLE);
  expect(is).toEqual(said);
};

describe("the pool's lines", () => {
  it("every card in the offers says its lines in words the engine knows", () => {
    const faults = Object.entries(OFFERED).flatMap(([k, c]) => c.data.faces.flatMap((f) => f.rule.flatMap((l) => lineFaults(l).map((why) => `${k}: ${l}: ${why}`))));
    expect(faults).toEqual([]);
  });

  it("every Act has a word for its button, and nothing else has", () => {
    const wrong = Object.entries(NAMED_CARDS).flatMap(([k, c]) => c.data.faces.flatMap((f) => (f.rule.some((l) => l.startsWith("act:")) === (actWord(f) !== null) ? [] : [k])));
    expect(wrong).toEqual([]);
  });

  it("a source says that it gives from next turn on where it gives nothing the turn it is laid, and no other does", () => {
    // Regression (a stranger's play, 2026-12-23): Whale Ribs said "from next turn", was left in the hand as worth nothing yet, and gives as it is laid.
    const says = Object.entries(NAMED_CARDS).flatMap(([k, c]) => (c.data.source === undefined ? [] : [[k, /rom next turn|After that it gives/.test(c.data.faces[0].text), c.data.source.rested === true] as const]));
    expect(says.filter(([, said, rested]) => said !== rested)).toEqual([]);
    expect(says.filter(([, , rested]) => rested).length).toBeGreaterThan(5);
  });

  it("so does every keepsake in the offers", () => {
    const faults = Object.entries(SLICE_KEEPSAKES).flatMap(([k, r]) => r.data.fall.rule.flatMap((l) => lineFaults(l).map((why) => `${k}: ${l}: ${why}`)));
    expect(faults).toEqual([]);
    expect(Object.keys(NAMED_KEEPSAKES).length).toBeGreaterThan(Object.keys(SLICE_KEEPSAKES).length);
  });
});

describe("each card does what its sentence says", () => {
  it("each has its row here", () => {
    expect(KEYS.filter((k) => CARDS[k] === undefined && SOURCES[k] === undefined)).toEqual([]);
  });
  for (const [k, { name }] of Object.entries(NAMED_CARDS)) {
    const rows = CARDS[k];
    for (const [i, row] of (rows?.plain ?? SOURCES[k] ?? []).entries()) it(`${name}, ${i + 1}`, () => hold(row));
    for (const [i, row] of (rows?.practised ?? []).entries()) it(`${name}, practised, ${i + 1}`, () => hold(row));
  }
});

describe("a count beside its words", () => {
  it("a card in her hand says its count as it stands, and elsewhere its sentence alone", () => {
    const w = new Water({ hand: ["kitefin-shark"], fight: { mysunk: 4 } });
    const def = game.content.cards[cardId(idOf("kitefin-shark"))]!;
    const { cardText } = game.rules.mechanics.defining;
    expect(mechTextNow(w.es, w.es.enc.piles.hand[0]!.uid, cardText!(game, def, 0)!)).toBe("When it joins, the hunter takes 1 for each follower that sank this fight (4 now).");
    expect(cardText?.(game, def, 0)).toBe("When it joins, the hunter takes 1 for each follower that sank this fight.");
  });

  it("what a follower does as it joins counts its own joining", () => {
    const w = new Water({ hand: ["comb-jelly", "nautilus"], turn: { joined: 2 } });
    const said = w.es.enc.piles.hand.map(({ uid }) => {
      const def = game.content.cards[w.es.run.deck[uid]!.card]!;
      return mechTextNow(w.es, uid, game.rules.mechanics.defining.cardText!(game, def, 0)!);
    });
    expect(said).toEqual([
      "When it joins, gain 1 mana of any colour for each that joined this turn (3 now), counting itself.",
      "Rise. When it joins, draw a card for each time it joined this fight (1 now).",
    ]);
  });

  it("every sentence that counts what the fight counts is found", () => {
    const counts = /for (?:each|every|everything)[^.,]*(?:this turn|last turn|this fight)/;
    // Chum's is counted as a turn starts: what stands before is another turn's.
    const missed = Object.entries(NAMED_CARDS).flatMap(([k, c]) => c.data.faces.flatMap((f) => (counts.test(f.text) && k !== "chum" && countSaid(f.text) === null ? [`${k}: ${f.text}`] : [])));
    expect(missed).toEqual([]);
  });
});
