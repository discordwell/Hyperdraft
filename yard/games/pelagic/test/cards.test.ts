// Every card in the offers and the starter's, plain and practised, let go once on a made-up floor: what comes of it is what
// its sentence says. The sentence stands above each, and what is expected was worked out from the sentence and the rules
// alone, never from the card's lines. A card with no row here fails.

import { describe, expect, it } from "vitest";
import { cardId } from "../../../packages/core/src/index.ts";
import { mechTextNow } from "../../../packages/core/src/mechanic.ts";
import { NAMED_CARDS } from "../content/cards.ts";
import { game } from "../content/index.ts";
import { NAMED_KEEPSAKES, SLICE_KEEPSAKES } from "../content/keepsakes.ts";
import { sliceCards } from "../content/pool.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { lineFaults } from "../mechanics/fall/lines.ts";
import { actWord, countSaid } from "../mechanics/fall/words.ts";
import type { Row } from "./helpers/water.ts";
import { Water, played } from "./helpers/water.ts";

type Rows = { readonly plain: readonly Row[]; readonly practised: readonly Row[] };

/** She ends her turn with this much mana unspent; what she has then is what was held, there being no source. */
const leaves = (w: Water, n: number): void => {
  w.s.mana = { glow: 0, drift: 0, heat: 0, any: n };
  w.take({ t: "endTurn", payload: "" });
};
const manaOf = (w: Water): number => w.s.mana.glow + w.s.mana.drift + w.s.mana.heat + w.s.mana.any;

const HAND = (n: number): string[] => ["nip", "scraps", "grouper", "rockfish", "krill"].slice(0, n).sort();

const CARDS: Readonly<Record<string, Rows>> = {
  // ---- the starter --------------------------------------------------------------------------------------------------------
  grouper: {
    // When you play a trick, he has +1 power this turn.
    plain: [[{ floor: ["grouper"], hand: ["scraps"] }, (w) => w.cast("scraps"), { floor: ["grouper 3/3"] }]],
    // When you play a trick, he has +1 power this turn, and can strike and still guard. (The hunter strikes for 4 with Through, and 1 is lost at a guard.)
    practised: [[{ floor: ["grouper+"], hand: ["scraps"] }, (w) => w.cast("scraps").end([["grouper+", "s>h"]]), { dealt: 3, hurt: 0 }]],
  },
  goatfish: {
    // When he joins, look at the top two cards of your deck and take one.
    plain: [[{ hand: ["goatfish"], deck: ["nip", "scraps", "krill"] }, (w) => w.cast("goatfish").pick("scraps"), { hand: ["scraps"], deck: ["krill", "nip"], floor: ["goatfish 1/2"] }]],
    // When he joins or eats, look at the top two cards of your deck and take one. (After END TURN the dearest is taken, and then she draws two.)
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
    // 2 damage to a foe, and 1 more for each trick you played before it this turn.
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
    // Shoal. When it joins, a fry joins too if another follower joined this turn.
    plain: [
      [{ hand: ["krill"], floor: ["grenadier"] }, (w) => w.cast("krill"), { floor: ["grenadier 2/1", "krill 1/1"] }],
      [{ hand: ["krill", "grenadier"] }, (w) => w.cast("grenadier").cast("krill"), { floor: ["grenadier 2/1", "krill 1/1", "fry 1/1"] }],
    ],
    // Shoal. When it joins and when it sinks, a fry joins too if another follower joined this turn.
    practised: [
      [{ hand: ["krill+", "grenadier"] }, (w) => w.cast("grenadier").cast("krill+"), { floor: ["grenadier 2/1", "krill 1/1", "fry 1/1"] }],
      [{ floor: ["krill+"], hand: ["rockfish", "cannonball"] }, (w) => w.cast("rockfish").cast("cannonball", { name: ["krill"] }), { floor: ["rockfish 2/2", "fry 1/1"] }],
      [{ floor: ["krill+", "rockfish"], hand: ["cannonball"] }, (w) => w.cast("cannonball", { name: ["krill"] }), { floor: ["rockfish 2/2"] }],
      // It joined this turn and nothing else did.
      [{ floor: ["rockfish"], hand: ["krill+", "cannonball"] }, (w) => w.cast("krill+").cast("cannonball", { name: ["krill"] }), { floor: ["rockfish 2/2"] }],
    ],
  },
  lanternfish: {
    // Rise. Each time it goes back to your hand, it comes back 1 bigger.
    plain: [
      [{ floor: ["lanternfish"], hand: ["undertow", "jet-away"] }, (w) => w.cast("undertow", { name: ["lanternfish"] }).cast("lanternfish").cast("jet-away", { name: ["lanternfish"] }).cast("lanternfish"), { floor: ["lanternfish 3/3"] }],
      [{ hand: ["lanternfish"] }, (w) => w.cast("lanternfish").end([["lanternfish", "r"]]).cast("lanternfish"), { floor: ["lanternfish 2/2"] }],
    ],
    // Rise. Each time any follower goes back to your hand, this grows 1, in your hand too.
    practised: [
      [{ floor: ["lanternfish+", "grenadier"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["grenadier"] }), { floor: ["lanternfish 2/2"] }],
      [{ floor: ["grenadier"], hand: ["undertow", "lanternfish+"] }, (w) => w.cast("undertow", { name: ["grenadier"] }).cast("lanternfish+"), { floor: ["lanternfish 2/2"] }],
      [{ floor: ["lanternfish+"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["lanternfish"] }).cast("lanternfish+"), { floor: ["lanternfish 2/2"] }],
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
    // Shoal. It has +1/+1 for each other Bristlemouth on your floor. Own one, and more are offered.
    plain: [[{ floor: ["bristlemouth", "bristlemouth"], hand: ["bristlemouth"] }, (w) => w.cast("bristlemouth"), { floor: ["bristlemouth 3/3", "bristlemouth 3/3", "bristlemouth 3/3"] }]],
    // Shoal. It has +1/+1 for each other Bristlemouth on your floor or in your spent pile. Own one, and more are offered.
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
      [{ floor: ["bomber-worm+"], hand: ["cannonball"], kin: ["kin-squid-1"] }, (w) => w.cast("cannonball", { name: ["bomber-worm"] }), { floor: [], also: (w) => expect(w.mark("kin-squid-1", "dazzled") + w.mark("hunter", "dazzled")).toBe(1) }],
      [{ hand: ["bomber-worm+"], kin: ["kin-squid-1"] }, (w) => w.cast("bomber-worm+", { at: "kin-squid-1" }), { also: (w) => expect(w.mark("kin-squid-1", "dazzled")).toBe(1) }],
    ],
  },
  "spawning-run": {
    // Two fry join. It costs 1 less for each follower that joined this turn.
    plain: [
      [{ hand: ["spawning-run"] }, (w) => w.cast("spawning-run"), { floor: ["fry 1/1", "fry 1/1"], paid: 2 }],
      [{ hand: ["spawning-run", "krill"] }, (w) => w.cast("krill").cast("spawning-run"), { floor: ["krill 1/1", "fry 1/1", "fry 1/1"], paid: 1 + 1 }],
    ],
    // Two fry join, and they are Quick. It costs 1 less for each follower that joined this turn.
    practised: [[{ hand: ["spawning-run+", "krill"] }, (w) => w.cast("krill").cast("spawning-run+").end([["fry", "s"], ["fry", "s"]]), { dealt: 2 }]],
  },
  "lantern-shark": {
    // Shoal. When three or more followers strike together, a fry joins the strike. (The shark has 2, +1 for each of the three others.)
    plain: [
      [{ floor: ["lantern-shark", "grenadier", "grenadier"] }, (w) => w.end([["lantern-shark", "s"], ["grenadier", "s"], ["grenadier", "s"]]), { dealt: 5 + 2 + 2 + 1, floor: ["lantern-shark 2/3", "grenadier 2/1", "grenadier 2/1", "fry 1/1"] }],
      [{ floor: ["lantern-shark", "grenadier"] }, (w) => w.end([["lantern-shark", "s"], ["grenadier", "s"]]), { dealt: 3 + 2 }],
    ],
    // Shoal. When two or more followers strike together, a fry joins the strike for every two.
    practised: [
      [{ floor: ["lantern-shark+", "grenadier"] }, (w) => w.end([["lantern-shark+", "s"], ["grenadier", "s"]]), { dealt: 4 + 2 + 1 }],
      [{ floor: ["lantern-shark+", "grenadier", "grenadier", "grenadier"] }, (w) => w.end([["lantern-shark+", "s"], ["grenadier", "s"], ["grenadier", "s"], ["grenadier", "s"]]), { dealt: 7 + 6 + 2 }],
    ],
  },
  "herring-ball": {
    // When it joins, two fry join. When one of your fry sinks, the ball grows 1.
    plain: [
      [{ hand: ["herring-ball"] }, (w) => w.cast("herring-ball"), { floor: ["herring-ball 0/3", "fry 1/1", "fry 1/1"] }],
      [{ floor: ["herring-ball", "fry"], hand: ["cannonball"] }, (w) => w.cast("cannonball", { name: ["fry"] }), { floor: ["herring-ball 1/4"] }],
    ],
    // When it joins, two fry join. When one of your fry joins or sinks, the ball grows 1.
    practised: [
      [{ hand: ["herring-ball+"] }, (w) => w.cast("herring-ball+"), { floor: ["herring-ball 2/5", "fry 1/1", "fry 1/1"] }],
      [{ floor: ["herring-ball+", "fry"], hand: ["cannonball"] }, (w) => w.cast("cannonball", { name: ["fry"] }), { floor: ["herring-ball 1/4"] }],
    ],
  },
  pyrosome: {
    // Each turn, the first thing a follower does as it joins happens twice.
    plain: [
      [{ floor: ["pyrosome"], hand: ["wreckfish"] }, (w) => w.cast("wreckfish"), { food: 4 }],
      [{ floor: ["pyrosome"], hand: ["wreckfish", "wreckfish"] }, (w) => w.cast("wreckfish").cast("wreckfish"), { food: 6 }],
    ],
    // Each turn, the first thing a follower does as it joins happens twice, and so does the first thing one does as it sinks.
    // (Eelpout: 2 food left, Vent 2 twice out of 5 + 2, and the cannonball's own 2.)
    practised: [
      [{ floor: ["pyrosome+"], hand: ["wreckfish"] }, (w) => w.cast("wreckfish"), { food: 4 }],
      [{ floor: ["pyrosome+", "eelpout"], hand: ["cannonball"], food: 5 }, (w) => w.cast("cannonball", { name: ["eelpout"] }), { food: 3, dealt: 12 + 2 }],
    ],
  },
  "cleaner-shrimp": {
    // When it joins, another follower strikes once more this turn.
    plain: [[{ floor: ["grenadier"], hand: ["cleaner-shrimp"] }, (w) => w.cast("cleaner-shrimp", { name: ["grenadier"] }).end([["grenadier", "s"]]), { dealt: 4 }]],
    // Rise. When it joins, another follower strikes once more this turn.
    practised: [[{ floor: ["grenadier"], hand: ["cleaner-shrimp+"], deck: ["nip", "scraps"] }, (w) => w.cast("cleaner-shrimp+", { name: ["grenadier"] }).end([["grenadier", "s"], ["cleaner-shrimp+", "r"]]), { dealt: 4, hand: ["cleaner-shrimp+", "nip", "scraps"] }]],
  },
  "comb-jelly": {
    // When it joins, gain 1 mana of any colour for each follower that joined this turn. (Two fry, a jelly: 3. The run costs 2, she costs 2.)
    plain: [[{ hand: ["spawning-run", "comb-jelly"] }, (w) => w.cast("spawning-run").cast("comb-jelly"), { paid: 2 + 2 - 3 }]],
    // When it joins, gain 1 mana of any colour for each follower that joined or sank this turn. (One fry sank for 2 mana.)
    practised: [[{ floor: ["fry"], hand: ["cannonball", "comb-jelly+"] }, (w) => w.cast("cannonball", { name: ["fry"] }).cast("comb-jelly+"), { paid: 2 + 2 - 2 }]],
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
    // Whatever your followers did as they joined this turn or last turn, they do again.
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
      [{ floor: ["hatchetfish+", "krill"], kin: ["kin-isopod-1"] }, (w) => w.end([["hatchetfish+", "s"], ["krill", "s"]]), { dealt: 2 }],
    ],
  },
  "light-up": {
    // This turn, all followers have +1 power for each trick you have played, this one too. (One that joins later has it too.)
    plain: [
      [{ floor: ["rockfish"], hand: ["scraps", "krill", "light-up", "moray"] }, (w) => w.cast("scraps").cast("krill").cast("light-up").cast("moray"), { floor: ["rockfish 4/2", "krill 3/1", "moray 5/2"], dealt: 4 }],
      [{ floor: ["rockfish"], hand: ["light-up"] }, (w) => w.cast("light-up").end(), { floor: ["rockfish 2/2"] }],
    ],
    // This turn, all followers have +1 power for each card you have played, this one too.
    practised: [[{ floor: ["rockfish"], hand: ["scraps", "krill", "light-up+"] }, (w) => w.cast("scraps").cast("krill").cast("light-up+"), { floor: ["rockfish 5/2", "krill 4/1"] }]],
  },
  "flashlight-fish": {
    // When you play a trick, a fry joins. (One that happens twice is played once.)
    plain: [
      [{ floor: ["flashlight-fish"], hand: ["scraps"] }, (w) => w.cast("scraps"), { floor: ["flashlight-fish 1/2", "fry 1/1"] }],
      [{ floor: ["flashlight-fish"], hand: ["same-again", "scraps"] }, (w) => w.cast("same-again").cast("scraps"), { floor: ["flashlight-fish 1/2", "fry 1/1", "fry 1/1"], food: 4 }],
    ],
    // When you play a trick or ink, a fry joins, and it is Quick.
    practised: [[{ floor: ["flashlight-fish+"], hand: ["scraps", "nip"] }, (w) => w.cast("scraps").ink("nip:g").end([["fry", "s"], ["fry", "s"]]), { dealt: 2, floor: ["flashlight-fish 1/2", "fry 1/1", "fry 1/1"] }]],
  },
  "orange-roughy": {
    // All followers have Shoal. (It counts those that strike, and no other.)
    plain: [
      [{ floor: ["orange-roughy", "moray", "grenadier"] }, (w) => w.end([["orange-roughy", "s"], ["moray", "s"], ["grenadier", "s"]]), { dealt: 5 + 5 + 4 }],
      [{ floor: ["orange-roughy", "moray", "grenadier"] }, (w) => w.end([["orange-roughy", "s"], ["grenadier", "s"]]), { dealt: 4 + 3 }],
    ],
    // All followers have Shoal, and Shoal counts those that sank this turn as well.
    practised: [
      [{ floor: ["orange-roughy+", "moray", "fry"], hand: ["cannonball"] }, (w) => w.cast("cannonball", { name: ["fry"] }).end([["orange-roughy+", "s"], ["moray", "s"]]), { dealt: 1 + 5 + 5 }],
      // A squid blocks the moray and both sink: the moray struck and sank, and is one.
      [{ floor: ["moray", "orange-roughy+"], kin: ["kin-squid-1"] }, (w) => w.end([["moray", "s"], ["orange-roughy+", "s"]]), { dealt: 4, kin: [], floor: ["orange-roughy 3/4"] }],
    ],
  },
  barreleye: {
    // Every third strike your followers make in a turn draws you a card. (She draws two after.)
    plain: [
      [{ floor: ["barreleye", "moray", "grenadier"] }, (w) => w.end([["barreleye", "s"], ["moray", "s"], ["grenadier", "s"]]), { hand: HAND(1 + 2) }],
      [{ floor: ["barreleye", "moray", "grenadier"] }, (w) => w.end([["barreleye", "s"], ["moray", "s"]]), { hand: HAND(2) }],
      [{ floor: ["barreleye", "frilled-shark"] }, (w) => w.end([["frilled-shark", "s"]]), { hand: HAND(1 + 2) }],
      // A strike made now is one of them.
      [{ floor: ["barreleye", "moray"], hand: ["punch"] }, (w) => w.cast("punch", { name: ["moray"] }).end([["barreleye", "s"], ["moray", "s"]]), { hand: HAND(1 + 2) }],
    ],
    // Every second strike your followers make in a turn draws you a card.
    practised: [
      [{ floor: ["barreleye+", "moray", "grenadier", "rockfish"] }, (w) => w.end([["barreleye+", "s"], ["moray", "s"], ["grenadier", "s"], ["rockfish", "s"]]), { hand: HAND(2 + 2) }],
      [{ floor: ["barreleye+", "moray", "grenadier"] }, (w) => w.end([["barreleye+", "s"], ["moray", "s"], ["grenadier", "s"]]), { hand: HAND(1 + 2) }],
    ],
  },
  "strawberry-squid": {
    // It strikes once for each card you drew this turn. (She drew two as it started.)
    plain: [
      [{ floor: ["strawberry-squid"] }, (w) => w.end([["strawberry-squid", "s"]]), { dealt: 2 }],
      [{ floor: ["strawberry-squid"], hand: ["little-fry"] }, (w) => w.cast("little-fry").end([["strawberry-squid", "s"]]), { dealt: 3 }],
      [{ floor: ["strawberry-squid"], turn: { drawn: 0 } }, (w) => w.end([["strawberry-squid", "s"]]), { dealt: 0 }],
    ],
    // It strikes once for each card you drew or played this turn.
    practised: [[{ floor: ["strawberry-squid+"], hand: ["little-fry"] }, (w) => w.cast("little-fry").end([["strawberry-squid+", "s"]]), { dealt: 3 + 1 }]],
  },
  "bait-ball": {
    // This round, all followers can strike and still guard.
    plain: [
      [{ floor: ["wreckfish^1", "rockfish"], hand: ["bait-ball"], kin: ["kin-light-1"] }, (w) => w.cast("bait-ball").end([["wreckfish", "s>h"], ["rockfish", "s>kin-light-1"]]), { dealt: 5 + 2, hurt: 0 }],
      [{ floor: ["wreckfish^1"], hand: ["bait-ball"] }, (w) => { w.cast("bait-ball").end([["wreckfish", "s>h"]]); expect(() => w.end([["wreckfish", "s>h"]])).toThrow(); }, { dealt: 5 }],
    ],
    // This round, all followers can strike and still guard, and each strike they stop draws you a card.
    practised: [
      [{ floor: ["wreckfish^1", "rockfish"], hand: ["bait-ball+"], kin: ["kin-squid-1"] }, (w) => w.cast("bait-ball+").end([["wreckfish", "s>h"], ["rockfish", "g>kin-squid-1"]]), { hurt: 0, hand: HAND(2 + 2) }],
      // A strike that goes on past its guard is not stopped: 4 less a fry's 1, less 1.
      [{ floor: ["fry"], hand: ["bait-ball+"] }, (w) => w.cast("bait-ball+").end([["fry", "s>h"]]), { dealt: 1, hurt: 2, hand: HAND(2) }],
    ],
  },

  // ---- Drift -----------------------------------------------------------------------------------------------------------------
  "sea-cucumber": {
    // Gulp 2. It keeps what it has grown wherever it goes this fight.
    plain: [
      [{ floor: ["sea-cucumber"], food: 3 }, (w) => w.end([["sea-cucumber", "s"]]), { floor: ["sea-cucumber 2/4"], food: 1, dealt: 2 }],
      [{ floor: ["sea-cucumber^3"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["sea-cucumber"] }).cast("sea-cucumber"), { floor: ["sea-cucumber 3/5"] }],
      [{ floor: ["sea-cucumber^3"], hand: ["cannonball", "the-bones-rise"] }, (w) => w.cast("cannonball", { name: ["sea-cucumber"] }).cast("the-bones-rise", { name: ["sea-cucumber"] }), { floor: ["sea-cucumber 3/5"] }],
    ],
    // Gulp 2. It gulps as much as its power, if that is more. It keeps what it has grown wherever it goes this fight.
    practised: [
      [{ floor: ["sea-cucumber+^4"], food: 6 }, (w) => w.end([["sea-cucumber+", "s"]]), { floor: ["sea-cucumber 8/10"], food: 2, dealt: 8 }],
      [{ floor: ["sea-cucumber+"], food: 6 }, (w) => w.end([["sea-cucumber+", "s"]]), { floor: ["sea-cucumber 2/4"], food: 4 }],
      [{ floor: ["sea-cucumber+^3"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["sea-cucumber"] }).cast("sea-cucumber+"), { floor: ["sea-cucumber 3/5"] }],
    ],
  },
  "giant-larvacean": {
    // When it leaves your floor, for any reason, drop 3 food.
    plain: [
      [{ floor: ["giant-larvacean"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["giant-larvacean"] }), { food: 3, hand: ["giant-larvacean"] }],
      [{ floor: ["giant-larvacean"], hand: ["cannonball"] }, (w) => w.cast("cannonball", { name: ["giant-larvacean"] }), { food: 2 + 3 }],
    ],
    // When it leaves your floor, drop 3 food. When any other follower leaves it, drop 1.
    practised: [
      [{ floor: ["giant-larvacean+", "grenadier"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["grenadier"] }), { food: 1 }],
      [{ floor: ["giant-larvacean+"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["giant-larvacean"] }), { food: 3 }],
    ],
  },
  grenadier: {
    // When another follower sinks, it grows 1.
    plain: [
      [{ floor: ["grenadier", "fry"], hand: ["cannonball"] }, (w) => w.cast("cannonball", { name: ["fry"] }), { floor: ["grenadier 3/2"] }],
      [{ floor: ["grenadier"], hand: ["nip"], kin: ["kin-squid-1"] }, (w) => w.cast("nip", { at: "kin-squid-1" }), { floor: ["grenadier 2/1"] }],
    ],
    // When anything else sinks, on either side, it grows 1.
    practised: [[{ floor: ["grenadier+", "fry"], hand: ["nip", "cannonball"], kin: ["kin-squid-1"] }, (w) => w.cast("nip", { at: "kin-squid-1" }).cast("cannonball", { name: ["fry"] }), { floor: ["grenadier 4/3"] }]],
  },
  "swimming-cucumber": {
    // When it sinks, it goes on top of your deck.
    plain: [[{ floor: ["swimming-cucumber"], hand: ["cannonball"], deck: ["nip"] }, (w) => w.cast("cannonball", { name: ["swimming-cucumber"] }), { deck: ["swimming-cucumber", "nip"], spent: ["cannonball"] }]],
    // When it sinks, it goes back to your hand.
    practised: [[{ floor: ["swimming-cucumber+"], hand: ["cannonball"] }, (w) => w.cast("cannonball", { name: ["swimming-cucumber"] }), { hand: ["swimming-cucumber+"], spent: ["cannonball"] }]],
  },
  "feather-star": {
    // When it joins, look at the top three cards of your deck. Take one; the others go in your spent pile.
    plain: [[{ hand: ["feather-star"], deck: ["nip", "scraps", "grouper", "rockfish"] }, (w) => w.cast("feather-star").pick("scraps"), { hand: ["scraps"], spent: ["grouper", "nip"], deck: ["rockfish"], floor: ["feather-star 1/3"] }]],
    // When it joins, look at the top three cards of your deck. Take one; the others go in your spent pile, and it grows 1 for each follower among them.
    practised: [[{ hand: ["feather-star+"], deck: ["nip", "krill", "grouper", "rockfish"] }, (w) => w.cast("feather-star+").pick("nip"), { hand: ["nip"], spent: ["grouper", "krill"], floor: ["feather-star 3/5"] }]],
  },
  undertow: {
    // Take a follower back to your hand. It costs 2 less this turn. (Undertow costs 1, a Wreckfish 4.)
    plain: [[{ floor: ["wreckfish"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["wreckfish"] }).cast("wreckfish"), { floor: ["wreckfish 4/4"], paid: 1 + 2 }]],
    // Take any number of followers back to your hand. They cost 1 less this turn.
    practised: [[{ floor: ["wreckfish", "rockfish", "moray"], hand: ["undertow+"] }, (w) => w.cast("undertow+", { name: ["wreckfish", "rockfish"] }).cast("wreckfish").cast("rockfish"), { floor: ["moray 3/2", "wreckfish 4/4", "rockfish 2/2"], paid: 1 + 3 + 1 }]],
  },
  settle: {
    // Drop 3 food. If a follower sank this turn, draw a card.
    plain: [
      [{ hand: ["settle"] }, (w) => w.cast("settle"), { food: 3, hand: [] }],
      [{ hand: ["settle", "cannonball"], floor: ["fry"] }, (w) => w.cast("cannonball", { name: ["fry"] }).cast("settle"), { food: 1 + 3, hand: HAND(1) }],
    ],
    // Drop 1 food for each of your sources. If a follower sank this turn, draw a card.
    practised: [[{ hand: ["settle+", "cannonball"], floor: ["fry"], sources: ["source-glow", "source-glow", "source-heat", "source-drift"] }, (w) => w.cast("cannonball", { name: ["fry"] }).cast("settle+"), { food: 1 + 4, hand: HAND(1) }]],
  },
  sinking: {
    // Sink a follower. Draw a card for every 2 power it had, at least one.
    plain: [
      [{ floor: ["wreckfish"], hand: ["sinking"] }, (w) => w.cast("sinking", { name: ["wreckfish"] }), { floor: [], hand: HAND(2) }],
      [{ floor: ["fry"], hand: ["sinking"] }, (w) => w.cast("sinking", { name: ["fry"] }), { floor: [], hand: HAND(1) }],
    ],
    // Sink a follower. Draw a card for every 2 power it had, at least one. Another follower grows 1 for each.
    practised: [[{ floor: ["wreckfish", "rockfish"], hand: ["sinking+"] }, (w) => w.cast("sinking+", { name: ["wreckfish"] }), { floor: ["rockfish 4/4"], hand: HAND(2) }]],
  },
  "old-bones": {
    // Take a follower back from your spent pile. It costs 1 less for each follower that sank this turn.
    plain: [
      [{ hand: ["old-bones"], spent: ["grenadier", "nip"] }, (w) => w.cast("old-bones", { name: ["grenadier"] }), { hand: ["grenadier"], paid: 2 }],
      [{ hand: ["old-bones", "cannonball"], floor: ["fry"], spent: ["grenadier"] }, (w) => w.cast("cannonball", { name: ["fry"] }).cast("old-bones", { name: ["grenadier"] }), { hand: ["grenadier"], paid: 2 + 1 }],
    ],
    // Take a follower back from your spent pile, and the dearest one left there for each follower that sank this turn.
    practised: [[{ hand: ["old-bones+", "cannonball"], floor: ["fry"], spent: ["grenadier", "rockfish"] }, (w) => w.cast("cannonball", { name: ["fry"] }).cast("old-bones+", { name: ["grenadier"] }), { hand: ["grenadier", "rockfish"] }]],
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
    // When another follower joins, drop 1 food for each that joined this turn or last turn.
    practised: [[{ floor: ["sea-lily+"], hand: ["rockfish"], last: { joined: 3 } }, (w) => w.cast("rockfish"), { food: 1 + 3 }]],
  },
  "bone-worm": {
    // As your turn starts, it eats the dearest card in your spent pile and grows by its cost. (A Lancetfish costs 4.)
    plain: [[{ floor: ["bone-worm"], spent: ["nip", "handsaw-fish"] }, (w) => w.end(), { floor: ["bone-worm 5/6"], spent: ["nip"] }]],
    // As your turn starts, it eats the dearest card in your spent pile and grows by its cost. When it sinks, all it ate goes to your hand.
    practised: [[{ floor: ["bone-worm+"], spent: ["nip", "handsaw-fish"], hand: ["cannonball"], deck: ["scraps", "krill"] }, (w) => w.end().cast("cannonball", { name: ["bone-worm"] }), { dealt: 5, hand: ["handsaw-fish", "krill", "scraps"] }]],
  },
  coelacanth: {
    // When four followers have sunk in a fight, it joins free, from wherever it is.
    plain: [
      [{ hand: ["coelacanth", "cannonball"], floor: ["fry"], fight: { mysunk: 3 } }, (w) => w.cast("cannonball", { name: ["fry"] }), { floor: ["coelacanth 7/6"], paid: 2, hand: [] }],
      [{ hand: ["cannonball"], deck: ["nip", "coelacanth"], floor: ["fry"], fight: { mysunk: 3 } }, (w) => w.cast("cannonball", { name: ["fry"] }), { floor: ["coelacanth 7/6"], deck: ["nip"] }],
      [{ hand: ["cannonball"], spent: ["coelacanth"], floor: ["fry"], fight: { mysunk: 2 } }, (w) => w.cast("cannonball", { name: ["fry"] }), { floor: [] }],
    ],
    // Each time four followers have sunk in a fight, it joins free, from wherever it is, or a copy does.
    practised: [
      [{ hand: ["cannonball"], spent: ["coelacanth+"], floor: ["fry"], fight: { mysunk: 7 } }, (w) => w.cast("cannonball", { name: ["fry"] }), { floor: ["coelacanth 7/6"] }],
      [{ hand: ["cannonball"], floor: ["coelacanth+", "fry"], fight: { mysunk: 7 } }, (w) => w.cast("cannonball", { name: ["fry"] }), { floor: ["coelacanth 7/6", "coelacanth 7/6"] }],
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
    // When it sinks a kin, that kin comes to your hand as a card, free to play this fight. (It guards against a squid of 2/2.)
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
    // When it sinks a kin, that kin comes to your hand as a card, free to play this fight and yours for the run.
    practised: [
      [
        { floor: ["handsaw-fish+"], kin: ["kin-squid-1"], deck: ["nip", "scraps"] },
        (w) => w.end([["handsaw-fish+", "g>kin-squid-1"]]),
        { kin: [], also: (w) => expect(Object.values(w.state.run.deck).filter((c) => c.lifetime !== "encounter" && c.card.includes("squid")).length).toBe(1) },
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
      [{ floor: ["tripod-fish", "tripod-fish"], hand: ["scraps"], food: 1 }, (w) => w.cast("scraps"), { floor: ["tripod-fish 2/3", "tripod-fish 2/3"], food: 1 }],
      [{ floor: ["tripod-fish", "fry"], hand: ["cannonball"] }, (w) => w.cast("cannonball", { name: ["fry"] }), { floor: ["tripod-fish 2/3"], food: 0 }],
    ],
    // When food drops, it gulps 1 for each time food has dropped this turn.
    practised: [[{ floor: ["tripod-fish+"], hand: ["scraps", "scraps"] }, (w) => w.cast("scraps").cast("scraps"), { floor: ["tripod-fish 4/5"], food: 4 - 1 - 2 }]],
  },
  "stir-the-silt": {
    // Drop 1 food for each card you have played this turn, this one too.
    plain: [[{ hand: ["scraps", "krill", "stir-the-silt"] }, (w) => w.cast("scraps").cast("krill").cast("stir-the-silt"), { food: 2 + 3 }]],
    // Drop 1 food for each card you have played or drawn this turn, this one too. (Two as the turn started, and Little Fry's.)
    practised: [[{ hand: ["little-fry", "stir-the-silt+"] }, (w) => w.cast("little-fry").cast("stir-the-silt+"), { food: 2 + 3 }]],
  },
  "marine-snow": {
    // For the rest of the fight, as your turn starts, drop 1 food, and 1 more than the last time.
    plain: [
      [{ hand: ["marine-snow"] }, (w) => w.cast("marine-snow").end().end().end(), { food: 1 + 2 + 3, spent: [] }],
      [{ hand: ["marine-snow", "marine-snow"] }, (w) => w.cast("marine-snow").cast("marine-snow").end().end(), { food: 2 + 4 }],
    ],
    // For the rest of the fight, as your turn starts, drop 1 food, and 1 more than the last time. A follower gulps 1 of it. (The biggest that can eat.)
    practised: [
      [{ floor: ["krill", "wreckfish"], hand: ["marine-snow+"] }, (w) => w.cast("marine-snow+").end().end(), { food: 0 + 1, floor: ["krill 1/1", "wreckfish 6/6"] }],
      [{ floor: ["krill", "giant-tube-worm^3"], hand: ["marine-snow+"] }, (w) => w.cast("marine-snow+").end(), { food: 0, floor: ["krill 2/2", "giant-tube-worm 3/6"] }],
      [{ hand: ["marine-snow+"] }, (w) => w.cast("marine-snow+").end(), { food: 1 }],
    ],
  },
  "pelican-eel": {
    // Your followers grow 2 for each food they eat, not 1. (What is no meal is not doubled: the grenadier's 1.)
    plain: [
      [{ floor: ["pelican-eel", "wreckfish"], food: 4 }, (w) => w.end([["pelican-eel", "e"], ["wreckfish", "e"]]), { floor: ["pelican-eel 5/8", "wreckfish 8/8"], food: 0 }],
      [{ floor: ["pelican-eel", "grenadier", "fry"], hand: ["cannonball"] }, (w) => w.cast("cannonball", { name: ["fry"] }), { floor: ["pelican-eel 1/4", "grenadier 3/2"] }],
    ],
    // Whatever makes your followers grow makes them grow twice as much.
    practised: [
      [{ floor: ["pelican-eel+", "wreckfish"], food: 2 }, (w) => w.end([["wreckfish", "e"]]), { floor: ["pelican-eel 1/4", "wreckfish 8/8"] }],
      [{ floor: ["pelican-eel+", "grenadier", "fry"], hand: ["cannonball"] }, (w) => w.cast("cannonball", { name: ["fry"] }), { floor: ["pelican-eel 1/4", "grenadier 4/3"] }],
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
      // A fry of 3/3 that took 1 is a fry of 1/1 that took 1.
      [{ floor: ["fry^2"], hand: ["punch", "cough-it-up"] }, (w) => w.cast("punch", { name: ["fry"] }).cast("cough-it-up", { name: ["fry"] }), { floor: [], food: 4 + 1 }],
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
    // When you Vent, it joins free from your spent pile, your hand or your deck.
    practised: [
      [{ hand: ["boil-up", "vent-shrimp+"] }, (w) => w.cast("boil-up"), { floor: ["vent-shrimp 1/1"], hand: [], paid: 2 }],
      [{ hand: ["boil-up"], deck: ["nip", "vent-shrimp+"], spent: ["vent-shrimp+"] }, (w) => w.cast("boil-up"), { floor: ["vent-shrimp 1/1", "vent-shrimp 1/1"], deck: ["nip"] }],
    ],
  },
  eelpout: {
    // When it sinks, Vent 2. (The cannonball takes its power, 2, off the hunter too; it leaves 2 food.)
    plain: [[{ floor: ["eelpout"], hand: ["cannonball"], food: 3 }, (w) => w.cast("cannonball", { name: ["eelpout"] }), { dealt: 2 + 6, food: 3 }]],
    // When it sinks, Vent as much as its power.
    practised: [[{ floor: ["eelpout+^1"], hand: ["cannonball"], food: 3 }, (w) => w.cast("cannonball", { name: ["eelpout"] }), { dealt: 3 + 9, food: 2 }]],
  },
  "kitefin-shark": {
    // When it joins, the hunter takes 1 for each follower that sank this fight.
    plain: [[{ hand: ["kitefin-shark"], fight: { mysunk: 5, allsunk: 8 } }, (w) => w.cast("kitefin-shark"), { dealt: 5 }]],
    // When it joins, the hunter takes 1 for everything that sank this fight, on either side.
    practised: [[{ hand: ["kitefin-shark+"], fight: { mysunk: 5, allsunk: 8 } }, (w) => w.cast("kitefin-shark+"), { dealt: 8 }]],
  },
  "boil-up": {
    // Drop 1 food, then Vent 1. Do it again.
    plain: [[{ hand: ["boil-up"], food: 1 }, (w) => w.cast("boil-up"), { dealt: 6, food: 1 }]],
    // Drop 1 food, then Vent 1. Do it again, and once more for each follower that sank this turn.
    practised: [[{ hand: ["boil-up+", "cannonball"], floor: ["fry"] }, (w) => w.cast("cannonball", { name: ["fry"] }).cast("boil-up+"), { dealt: 1 + 9, food: 1 }]],
  },
  ventworm: {
    // As your turn ends, Vent all the food you dropped this turn, and what your followers left as they sank.
    plain: [[{ floor: ["ventworm", "fry"], hand: ["scraps", "cannonball"], food: 4 }, (w) => w.cast("scraps").cast("cannonball", { name: ["fry"] }).end(), { dealt: 1 + 3 * 3, food: 4 }]],
    // As your turn ends, Vent all the food you dropped this turn, and what your followers left as they sank. Your smallest follower grows 1 for each.
    practised: [[{ floor: ["ventworm+", "fry"], hand: ["scraps"] }, (w) => w.cast("scraps").end(), { dealt: 6, floor: ["ventworm 1/4", "fry 3/3"] }]],
  },
  "vent-skate": {
    // When you Vent 2 or more at once, a 2/2 pup joins.
    plain: [
      [{ floor: ["vent-skate", "eelpout"], hand: ["cannonball"], food: 2 }, (w) => w.cast("cannonball", { name: ["eelpout"] }), { floor: ["vent-skate 1/4", "pup 2/2"] }],
      [{ floor: ["vent-skate"], hand: ["boil-up"] }, (w) => w.cast("boil-up"), { floor: ["vent-skate 1/4"] }],
    ],
    // When you Vent 2 or more at once, a pup joins, as big as the food burned.
    practised: [[{ floor: ["vent-skate+", "eelpout+^1"], hand: ["cannonball"], food: 2 }, (w) => w.cast("cannonball", { name: ["eelpout"] }), { floor: ["vent-skate 1/4", "pup 3/3"] }]],
  },
  cannonball: {
    // Sink a follower. The hunter takes damage equal to its power.
    plain: [[{ floor: ["wreckfish^1"], hand: ["cannonball"] }, (w) => w.cast("cannonball", { name: ["wreckfish"] }), { dealt: 5, floor: [], food: 3, spent: ["cannonball", "wreckfish"] }]],
    // Sink a follower. The hunter takes damage equal to its power and its toughness.
    practised: [[{ floor: ["wreckfish^1"], hand: ["cannonball+"] }, (w) => w.cast("cannonball+", { name: ["wreckfish"] }), { dealt: 10, floor: [] }]],
  },
  "squat-lobster": {
    // When it joins, sink any number of your sources. It grows 3 for each.
    plain: [
      [{ hand: ["squat-lobster"], sources: ["source-heat", "source-heat", "source-glow"] }, (w) => w.cast("squat-lobster", { name: ["source-heat", "source-heat"] }), { floor: ["squat-lobster 8/8"], sources: 1, spent: ["source-heat", "source-heat"] }],
      [{ hand: ["squat-lobster"], sources: ["source-heat"] }, (w) => w.cast("squat-lobster"), { floor: ["squat-lobster 2/2"], sources: 1 }],
    ],
    // When it joins, sink any number of your sources. It grows 3 for each. When it sinks, lay them all again.
    practised: [[{ hand: ["squat-lobster+", "cannonball"], sources: ["source-heat", "source-heat", "source-glow"] }, (w) => w.cast("squat-lobster+", { name: ["source-heat", "source-heat"] }).cast("cannonball", { name: ["squat-lobster"] }), { sources: 3, dealt: 8 }]],
  },
  "humboldt-squid": {
    // When it strikes, it first sinks your smallest other follower and grows by that one's power.
    plain: [[{ floor: ["humboldt-squid", "wreckfish", "fry"] }, (w) => w.end([["humboldt-squid", "s"]]), { dealt: 4, floor: ["humboldt-squid 4/4", "wreckfish 4/4"] }]],
    // When it strikes, it first sinks your smallest other follower and grows by that one's power and toughness.
    practised: [[{ floor: ["humboldt-squid+", "wreckfish", "fry"] }, (w) => w.end([["humboldt-squid+", "s"]]), { dealt: 5, floor: ["humboldt-squid 5/5", "wreckfish 4/4"] }]],
  },
  "giant-tube-worm": {
    // It cannot eat. When you Vent, it grows 1 for each food burned.
    plain: [
      [{ floor: ["giant-tube-worm", "krill"], hand: ["spout"], food: 3 }, (w) => w.cast("spout"), { floor: ["giant-tube-worm 2/5", "krill 1/1"], dealt: 6 }],
      [{ floor: ["giant-tube-worm"], hand: ["boil-up"] }, (w) => w.cast("boil-up"), { floor: ["giant-tube-worm 2/5"], dealt: 6 }],
      [{ floor: ["giant-tube-worm"], food: 3 }, (w) => expect(() => w.end([["giant-tube-worm", "e"]])).toThrow(), { food: 3 }],
    ],
    // It cannot eat. When you Vent, it and your smallest other follower grow 1 for each food burned.
    practised: [[{ floor: ["giant-tube-worm+", "wreckfish", "krill"], hand: ["spout"], food: 3 }, (w) => w.cast("spout"), { floor: ["giant-tube-worm 2/5", "wreckfish 4/4", "krill 3/3"] }]],
  },
  "yeti-crab": {
    // Act: gain 1 mana of any colour, and 1 more if you Vented this turn. (Boil Up costs 2 and Vents twice.)
    plain: [
      [{ floor: ["yeti-crab"] }, (w) => w.act("yeti-crab"), { paid: -1 }],
      [{ floor: ["yeti-crab"], hand: ["boil-up"] }, (w) => w.cast("boil-up").act("yeti-crab"), { paid: 2 - 2 }],
    ],
    // Act: gain 1 mana of any colour, and 1 more for each time you Vented this turn.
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
    // Vent 2. If that was the last of the food, draw a card.
    plain: [
      [{ hand: ["spout"], food: 2 }, (w) => w.cast("spout"), { dealt: 6, food: 0, hand: HAND(1) }],
      [{ hand: ["spout"], food: 1 }, (w) => w.cast("spout"), { dealt: 3, food: 0, hand: HAND(1) }],
      [{ hand: ["spout"], food: 3 }, (w) => w.cast("spout"), { dealt: 6, food: 1, hand: [] }],
      // With no food it is no Vent.
      [{ hand: ["spout"] }, (w) => w.cast("spout"), { dealt: 0, hand: [] }],
      // What a Scale Worm puts back comes after.
      [{ floor: ["scale-worm"], hand: ["spout"], food: 2 }, (w) => w.cast("spout"), { food: 2, hand: HAND(1) }],
    ],
    // Vent 2, and 2 more for each time you Vented before it this turn. If that was the last of the food, draw a card. (Boil Up Vents twice and leaves the food as it was.)
    practised: [
      [{ hand: ["boil-up", "spout+"], food: 6 }, (w) => w.cast("boil-up").cast("spout+"), { dealt: 6 + 18, food: 0, hand: HAND(1) }],
      [{ hand: ["spout+"], food: 6 }, (w) => w.cast("spout+"), { dealt: 6, food: 4, hand: [] }],
    ],
  },
  jet: {
    // 3 damage to a foe. If you Vented this turn, it comes back to your hand.
    plain: [
      [{ hand: ["jet"] }, (w) => w.cast("jet", { at: "hunter" }), { dealt: 3, hand: [], spent: ["jet"] }],
      [{ hand: ["boil-up", "jet"], kin: ["kin-thread-1"] }, (w) => w.cast("boil-up").cast("jet", { at: "kin-thread-1" }), { dealt: 6, kin: [], hand: ["jet"], spent: ["boil-up"] }],
    ],
    // 3 damage to a foe, and 1 more for each time you have played it this fight. If you Vented this turn, it comes back to your hand.
    practised: [
      [{ hand: ["jet+"], turn: { vented: 1 } }, (w) => w.cast("jet+", { at: "hunter" }).cast("jet+", { at: "hunter" }).end().cast("jet+", { at: "hunter" }), { dealt: 3 + 4 + 5 }],
      // Happening twice, it is played once.
      [{ hand: ["same-again", "jet+"], turn: { vented: 1 } }, (w) => w.cast("same-again").cast("jet+", { at: "hunter" }).cast("jet+", { at: "hunter" }), { dealt: 3 + 3 + 4, hand: ["jet+"] }],
    ],
  },
  punch: {
    // A follower takes 1 damage, then strikes now. (An isopod blocks, and strikes for 1. What the damage sinks strikes nobody.)
    plain: [
      [{ floor: ["wreckfish"], hand: ["punch"] }, (w) => w.cast("punch", { name: ["wreckfish"] }), { dealt: 4, also: (w) => expect(w.follower("wreckfish").damage).toBe(1) }],
      [{ floor: ["wreckfish"], hand: ["punch"], kin: ["kin-isopod-1"] }, (w) => w.cast("punch", { name: ["wreckfish"] }), { dealt: 0, kin: ["kin-isopod-1 1/1"], also: (w) => expect(w.follower("wreckfish").damage).toBe(2) }],
      [{ floor: ["krill"], hand: ["punch"] }, (w) => w.cast("punch", { name: ["krill"] }), { dealt: 0, floor: [], food: 1 }],
    ],
    // A follower takes 1 damage, then strikes now, and nothing blocks it.
    practised: [[{ floor: ["wreckfish"], hand: ["punch+"], kin: ["kin-isopod-1"] }, (w) => w.cast("punch+", { name: ["wreckfish"] }), { dealt: 4, kin: ["kin-isopod-1 1/4"] }]],
  },
  opah: {
    // It strikes once more for each time you Vented this turn. (Boil Up Vents 1, twice; Spout Vents 2, once.)
    plain: [
      [{ floor: ["opah"] }, (w) => w.end([["opah", "s"]]), { dealt: 3 }],
      [{ floor: ["opah"], hand: ["boil-up"] }, (w) => w.cast("boil-up").end([["opah", "s"]]), { dealt: 6 + 3 * 3 }],
      [{ floor: ["opah"], hand: ["spout"], food: 3 }, (w) => w.cast("spout").end([["opah", "s"]]), { dealt: 6 + 2 * 3 }],
    ],
    // It strikes once more for each food you Vented this turn.
    practised: [[{ floor: ["opah+"], hand: ["spout"], food: 3 }, (w) => w.cast("spout").end([["opah+", "s"]]), { dealt: 6 + 3 * 3 }]],
  },
  "hot-plume": {
    // Vent the whole fall. Each kin takes 1 for every three food burned. (A squid sinks and leaves 2.)
    plain: [
      [{ hand: ["hot-plume"], food: 7, kin: ["kin-squid-1", "kin-thread-1"] }, (w) => w.cast("hot-plume"), { dealt: 21, kin: ["kin-thread-1 1/1"], food: 2 }],
      [{ hand: ["hot-plume"], food: 150, health: 1000 }, (w) => w.cast("hot-plume"), { dealt: 450, food: 0 }],
      // The Kettle's first Vent burns 1 more than there is.
      [{ hand: ["hot-plume"], food: 7, keepsakes: ["kettle"] }, (w) => w.cast("hot-plume"), { dealt: 24, food: 0 }],
    ],
    // Vent the whole fall. Each kin takes 1 for each food burned.
    practised: [[{ hand: ["hot-plume+"], food: 2, kin: ["kin-squid-1", "kin-thread-1"] }, (w) => w.cast("hot-plume+"), { dealt: 6, kin: ["kin-thread-1 1/1"], food: 2 }]],
  },
  "scald-them": {
    // 2 damage to each kin. For each that sinks, Vent 1. (Each of the two leaves 2.)
    plain: [[{ hand: ["scald-them"], kin: ["kin-squid-1", "kin-thread-1", "kin-light-1"] }, (w) => w.cast("scald-them"), { kin: ["kin-thread-1 1/1"], dealt: 6, food: 4 - 2 }]],
    // 2 damage to each kin, and again if you Vented this turn. For each that sinks, Vent 1.
    practised: [
      [{ hand: ["boil-up", "scald-them+"], kin: ["kin-squid-1", "kin-thread-1", "kin-light-1"] }, (w) => w.cast("boil-up").cast("scald-them+"), { kin: [], dealt: 6 + 9, food: 2 + 3 + 2 - 3 }],
      [{ hand: ["scald-them+"], kin: ["kin-thread-1"] }, (w) => w.cast("scald-them+"), { kin: ["kin-thread-1 1/1"], dealt: 0 }],
    ],
  },
  "snapping-shrimp": {
    // When you play a trick, the hunter takes 1 for each trick you have played this turn.
    plain: [[{ floor: ["snapping-shrimp"], hand: ["scraps", "scraps", "scraps"], kin: ["kin-squid-1"] }, (w) => w.cast("scraps").cast("scraps").cast("scraps"), { dealt: 1 + 2 + 3, kin: ["kin-squid-1 2/2"] }]],
    // When you play a trick, each foe takes 1 for each trick you have played this turn.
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
    // Rise. When it leaves your floor, a fry joins with all it had grown.
    plain: [
      [{ floor: ["snipe-eel^2"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["snipe-eel"] }), { floor: ["fry 3/3"], hand: ["snipe-eel"] }],
      [{ floor: ["snipe-eel^2"] }, (w) => w.end([["snipe-eel", "r"]]), { floor: ["fry 3/3"] }],
    ],
    // Rise. When it leaves your floor, two fry join, each with all it had grown.
    practised: [[{ floor: ["snipe-eel+^2"], hand: ["cannonball"] }, (w) => w.cast("cannonball", { name: ["snipe-eel"] }), { floor: ["fry 3/3", "fry 3/3"] }]],
  },
  "sea-spider": {
    // Act: sink another follower. This grows by its toughness.
    plain: [[{ floor: ["sea-spider", "wreckfish^1", "fry"] }, (w) => w.act("sea-spider", { name: ["wreckfish"] }), { floor: ["sea-spider 7/8", "fry 1/1"], food: 3 }]],
    // Act: sink another follower. This grows by its power and its toughness.
    practised: [[{ floor: ["sea-spider+", "wreckfish"] }, (w) => w.act("sea-spider+", { name: ["wreckfish"] }), { floor: ["sea-spider 10/11"] }]],
  },
  "hot-light": {
    // Vent 1 for each follower that joined this turn, one at a time. (A Krill, then two more: three Vents of 1.)
    plain: [[{ hand: ["spawning-run", "krill", "hot-light"], food: 9 }, (w) => w.cast("krill").cast("spawning-run").cast("hot-light"), { dealt: 9, food: 6, also: (w) => expect(w.s.ledger.turn.vented).toBe(3) }]],
    // Vent 1 for each follower that joined or sank this turn, one at a time. (The cannonball took a fry's 1.)
    practised: [[{ hand: ["cannonball", "krill", "hot-light+"], floor: ["fry"], food: 5 }, (w) => w.cast("cannonball", { name: ["fry"] }).cast("krill").cast("hot-light+"), { dealt: 1 + 6, food: 5 + 1 - 2 }]],
  },
  nautilus: {
    // Rise. When it joins, draw a card for each time it has joined this fight.
    plain: [
      [{ hand: ["nautilus"] }, (w) => w.cast("nautilus"), { hand: HAND(1) }],
      [{ hand: ["nautilus", "undertow"] }, (w) => w.cast("nautilus").cast("undertow", { name: ["nautilus"] }).cast("nautilus"), { hand: HAND(1 + 2) }],
    ],
    // Rise. When it joins, draw a card for each time it has joined this fight. When any other follower joins again, draw a card.
    practised: [
      [{ hand: ["moray", "undertow", "jet-away"], floor: ["nautilus+"], deck: ["nip", "scraps", "krill", "settle"] }, (w) => w.cast("moray").cast("undertow", { name: ["moray"] }).cast("moray"), { hand: ["jet-away", "nip"] }],
      [{ hand: ["moray", "undertow", "jet-away"], floor: ["nautilus+"], deck: ["nip", "scraps", "krill", "settle"] }, (w) => w.cast("moray").cast("undertow", { name: ["moray"] }).cast("moray").cast("jet-away", { name: ["moray"] }).cast("moray"), { hand: ["nip", "scraps"] }],
      [{ hand: ["nautilus+", "undertow"] }, (w) => w.cast("nautilus+").cast("undertow", { name: ["nautilus+"] }).cast("nautilus+"), { hand: HAND(1 + 2) }],
    ],
  },
  "false-bottom": {
    // For the rest of the fight, when a follower joins, the hunter takes 1.
    plain: [
      [{ hand: ["false-bottom", "spawning-run"] }, (w) => w.cast("false-bottom").cast("spawning-run"), { dealt: 2, spent: ["spawning-run"] }],
      [{ hand: ["false-bottom", "krill"] }, (w) => w.cast("false-bottom").end().cast("krill"), { dealt: 1 }],
    ],
    // For the rest of the fight, when a follower joins, the hunter takes 1 for each that joined this turn.
    practised: [[{ hand: ["false-bottom+", "rockfish", "grouper", "moray"] }, (w) => w.cast("false-bottom+").cast("rockfish").cast("grouper"), { dealt: 1 + 2 }]],
  },
  "octopus-squid": {
    // When a kin blocks it or strikes it, Dazzle that kin and take this back to your hand unhurt. (She draws two after.)
    plain: [[{ floor: ["octopus-squid"], kin: ["kin-squid-1"], deck: ["nip", "scraps"] }, (w) => w.end([["octopus-squid", "g>kin-squid-1"]]), { floor: [], hand: ["nip", "octopus-squid", "scraps"], spent: [] }]],
    // When a kin blocks it or strikes it, Dazzle that kin and take this back to your hand unhurt. It costs nothing next turn.
    practised: [[{ floor: ["octopus-squid+"], kin: ["kin-squid-1"] }, (w) => w.end([["octopus-squid+", "g>kin-squid-1"]]).cast("octopus-squid+"), { floor: ["octopus-squid 3/2"], paid: 0 }]],
  },
  salp: {
    // When it joins, if there is food and room, it eats 1 and another Salp joins.
    plain: [
      [{ hand: ["salp"], food: 2 }, (w) => w.cast("salp"), { floor: ["salp 2/2", "salp 2/2", "salp 1/1"], food: 0 }],
      [{ hand: ["salp"], food: 9, floor: ["fry", "fry", "fry", "fry"] }, (w) => w.cast("salp"), { floor: ["fry 1/1", "fry 1/1", "fry 1/1", "fry 1/1", "salp 2/2", "salp 1/1"], food: 8 }],
    ],
    // When it joins, if there is food and room, it eats 1 and another Salp joins, as grown as this one.
    practised: [[{ hand: ["salp+"], food: 2 }, (w) => w.cast("salp+"), { floor: ["salp 2/2", "salp 3/3", "salp 3/3"], food: 0 }]],
  },
  argonaut: {
    // When it joins, another follower that costs less leaves and joins again. (A Larvacean drops 3 as it leaves.)
    plain: [
      [{ floor: ["giant-larvacean^2", "wreckfish"], hand: ["argonaut"] }, (w) => w.cast("argonaut", { name: ["giant-larvacean"] }), { floor: ["wreckfish 4/4", "argonaut 2/3", "giant-larvacean 1/2"], food: 3 }],
      [{ floor: ["wreckfish"], hand: ["argonaut"] }, (w) => w.cast("argonaut"), { floor: ["wreckfish 4/4", "argonaut 2/3"], food: 0 }],
    ],
    // When it joins, each follower that costs less leaves and joins again. (A fry costs nothing it could be cast for.)
    practised: [[{ floor: ["giant-larvacean", "wreckfish", "giant-larvacean"], hand: ["argonaut+"] }, (w) => w.cast("argonaut+"), { floor: ["wreckfish 4/4", "argonaut 2/3", "giant-larvacean 1/2", "giant-larvacean 1/2"], food: 6 }]],
  },
  "king-crab": {
    // When a follower sinks, the hunter takes damage equal to its power, at least 2. (And the cannonball's.)
    plain: [
      [{ floor: ["king-crab", "wreckfish"], hand: ["cannonball"] }, (w) => w.cast("cannonball", { name: ["wreckfish"] }), { dealt: 4 + 4 }],
      [{ floor: ["king-crab", "fry"], hand: ["cannonball"] }, (w) => w.cast("cannonball", { name: ["fry"] }), { dealt: 1 + 2 }],
    ],
    // When anything sinks, on either side, the hunter takes damage equal to its power, at least 2.
    practised: [[{ floor: ["king-crab+"], hand: ["nip"], kin: ["kin-squid-1"] }, (w) => w.cast("nip", { at: "kin-squid-1" }), { dealt: 2 }]],
  },
  "sea-pigs": {
    // When your followers sink, they leave food for all their toughness, growth and all.
    plain: [[{ floor: ["sea-pigs", "wreckfish^2"], hand: ["cannonball"] }, (w) => w.cast("cannonball", { name: ["wreckfish"] }), { food: 6 }]],
    // When your followers sink, they leave food for all their power and toughness, growth and all.
    practised: [[{ floor: ["sea-pigs+", "wreckfish^2"], hand: ["cannonball"] }, (w) => w.cast("cannonball", { name: ["wreckfish"] }), { food: 12 }]],
  },
  "barrel-shrimp": {
    // When it joins, sink another follower. From then on, a fry joins as each of your turns starts.
    plain: [
      [{ floor: ["wreckfish", "grenadier"], hand: ["barrel-shrimp"] }, (w) => w.cast("barrel-shrimp", { name: ["wreckfish"] }).end(), { floor: ["grenadier 3/2", "barrel-shrimp 1/2", "fry 1/1"] }],
      [{ hand: ["barrel-shrimp"], floor: ["fry"] }, (w) => w.cast("barrel-shrimp", { name: ["fry"] }).end().end(), { floor: ["barrel-shrimp 1/2", "fry 1/1", "fry 1/1"] }],
    ],
    // When it joins, sink another follower. From then on, a fry joins as each of your turns starts, and one more for every 3 toughness that one had.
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
    // Sink a follower. What it does as it joins and as it sinks happens twice. (An Eelpout leaves 2 and Vents 2, twice.)
    practised: [
      [{ floor: ["wreckfish"], hand: ["carve-the-marrow+"] }, (w) => w.cast("carve-the-marrow+", { name: ["wreckfish"] }), { food: 3 + 2 + 2 }],
      [{ floor: ["eelpout"], hand: ["carve-the-marrow+"], food: 6 }, (w) => w.cast("carve-the-marrow+", { name: ["eelpout"] }), { dealt: 12, food: 6 + 2 - 4 }],
    ],
  },
  "immortal-jelly": {
    // The first time it sinks each turn, it joins again.
    plain: [
      [{ floor: ["immortal-jelly^2"], hand: ["cannonball"] }, (w) => w.cast("cannonball", { name: ["immortal-jelly"] }), { floor: ["immortal-jelly 2/2"], dealt: 4 }],
      [{ floor: ["immortal-jelly"], hand: ["cannonball", "cannonball"] }, (w) => w.cast("cannonball", { name: ["immortal-jelly"] }).cast("cannonball", { name: ["immortal-jelly"] }), { floor: [] }],
    ],
    // The first time it sinks each turn, it joins again, and so does the next follower to sink.
    practised: [[{ floor: ["immortal-jelly+", "rockfish"], hand: ["cannonball", "cannonball"] }, (w) => w.cast("cannonball", { name: ["immortal-jelly"] }).cast("cannonball", { name: ["rockfish"] }), { floor: ["immortal-jelly 2/2", "rockfish 2/2"] }]],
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
      [{ floor: ["scale-worm"], hand: ["spout", "spout"], food: 2 }, (w) => w.cast("spout").cast("spout"), { dealt: 6 + 6, food: 0 }],
      [{ floor: ["scale-worm"], hand: ["boil-up", "boil-up"] }, (w) => w.cast("boil-up").end().cast("boil-up"), { food: 2 + 2 }],
    ],
    // Each time you Vent, drop 1 food.
    practised: [[{ floor: ["scale-worm+"], hand: ["spout", "spout"], food: 2 }, (w) => w.cast("spout").cast("spout"), { dealt: 6 + 3, food: 1 }]],
  },

  // ---- no colour ---------------------------------------------------------------------------------------------------------------
  "feel-around": {
    // Put any number of cards from your hand in the spent pile. Draw as many, and one more.
    plain: [[{ hand: ["feel-around", "moray", "moray", "settle"] }, (w) => w.cast("feel-around", { name: ["moray", "moray"] }), { hand: [...HAND(3), "settle"].sort(), spent: ["feel-around", "moray", "moray"] }]],
    // Put any number of cards from your hand in the spent pile. Draw as many, and one more for each trick you have played this turn, this one too.
    practised: [[{ hand: ["feel-around+", "scraps", "moray"], deck: ["nip", "krill", "grouper", "settle"] }, (w) => w.cast("scraps").cast("feel-around+", { name: ["moray"] }), { hand: ["grouper", "krill", "nip"] }]],
  },
  "jet-away": {
    // You may take a follower back to your hand. The next strike at Maren misses.
    plain: [[{ floor: ["rockfish"], hand: ["jet-away"] }, (w) => w.cast("jet-away", { name: ["rockfish"] }).end(), { floor: [], hurt: 0 }], [{ hand: ["jet-away"] }, (w) => w.cast("jet-away").end(), { hurt: 0 }]],
    // Take any number of followers back to your hand. For each, one strike at Maren misses. (The hunter and a squid strike.)
    practised: [[{ floor: ["rockfish", "grouper"], hand: ["jet-away+"], kin: ["kin-squid-1"] }, (w) => w.cast("jet-away+", { name: ["rockfish", "grouper"] }).end(), { floor: [], hurt: 0 }]],
  },
  "bloody-belly": {
    // When it joins, it swallows the dearest trick in your hand. When it leaves your floor, that trick happens, free.
    plain: [
      [{ hand: ["bloody-belly", "scraps", "boil-up", "undertow"] }, (w) => w.cast("bloody-belly"), { hand: ["scraps", "undertow"], dealt: 0 }],
      [{ hand: ["bloody-belly", "scraps", "boil-up", "undertow"] }, (w) => w.cast("bloody-belly").cast("undertow", { name: ["bloody-belly"] }), { dealt: 6, paid: 2 + 1, hand: ["bloody-belly", "scraps"] }],
    ],
    // When it joins, it swallows the dearest trick in your hand. When it leaves your floor, that trick happens twice, free.
    practised: [[{ hand: ["bloody-belly+", "scraps", "boil-up", "undertow"] }, (w) => w.cast("bloody-belly+").cast("undertow", { name: ["bloody-belly"] }), { dealt: 12, paid: 2 + 1 }]],
  },
  "change-colour": {
    // Gain 1 mana of any colour, or 2 if you inked this turn.
    plain: [
      [{ hand: ["change-colour"] }, (w) => w.cast("change-colour"), { paid: -1, spent: ["change-colour"] }],
      [{ hand: ["change-colour", "nip"] }, (w) => w.ink("nip:g").cast("change-colour"), { paid: -2 }],
    ],
    // Gain 1 mana of any colour. When you ink, this comes back to your hand. (From the spent pile, and where it is the ink itself.)
    practised: [
      [{ hand: ["change-colour+", "nip"] }, (w) => w.cast("change-colour+").ink("nip:g"), { paid: -1, hand: ["change-colour+"], spent: ["nip"] }],
      [{ hand: ["change-colour+"] }, (w) => w.ink("change-colour+:h"), { dealt: 1, hand: ["change-colour+"], spent: [] }],
    ],
  },
  grab: {
    // Hold a kin still: your biggest follower strikes it and is not struck back.
    plain: [
      [{ floor: ["krill", "wreckfish"], hand: ["grab"], kin: ["kin-squid-1"] }, (w) => w.cast("grab", { at: "kin-squid-1" }), { kin: [], dealt: 0, also: (w) => expect(w.follower("wreckfish").damage).toBe(0) }],
      [{ floor: ["krill"], hand: ["grab"], kin: ["kin-squid-1"] }, (w) => w.cast("grab", { at: "kin-squid-1" }), { kin: ["kin-squid-1 2/1"], floor: ["krill 1/1"] }],
    ],
    // Hold a kin still: your biggest follower and each that has grown strike it, and none is struck back. (An isopod has 4, and its shell takes 1 off each.)
    practised: [
      [{ floor: ["krill^1", "wreckfish", "krill"], hand: ["grab+"], kin: ["kin-isopod-1"] }, (w) => w.cast("grab+", { at: "kin-isopod-1" }), { kin: [], floor: ["krill 2/2", "wreckfish 4/4", "krill 1/1"] }],
      [{ floor: ["wreckfish", "krill"], hand: ["grab+"], kin: ["kin-isopod-1"] }, (w) => w.cast("grab+", { at: "kin-isopod-1" }), { kin: ["kin-isopod-1 1/1"] }],
      // The biggest has grown too: it is one, and strikes once.
      [{ floor: ["moray^1"], hand: ["grab+"], kin: ["kin-isopod-1"] }, (w) => w.cast("grab+", { at: "kin-isopod-1" }), { kin: ["kin-isopod-1 1/1"], floor: ["moray 4/3"] }],
    ],
  },
  coffinfish: {
    // It holds up to three mana you leave unspent, for your next turn. (Each of two holds three.)
    plain: [
      [{ floor: ["coffinfish"] }, (w) => leaves(w, 5), { also: (w) => expect(manaOf(w)).toBe(3) }],
      [{ floor: ["coffinfish"] }, (w) => leaves(w, 2), { also: (w) => expect(manaOf(w)).toBe(2) }],
      [{ floor: ["coffinfish", "coffinfish"] }, (w) => leaves(w, 8), { also: (w) => expect(manaOf(w)).toBe(6) }],
    ],
    // It holds all the mana you leave unspent, turn after turn, until you want it.
    practised: [[{ floor: ["coffinfish+"] }, (w) => { leaves(w, 9); w.take({ t: "endTurn", payload: "" }); }, { also: (w) => expect(manaOf(w)).toBe(9) }]],
  },
  "carry-stones": {
    // Take two of your sources back to your hand. You can lay two more this turn. (Two beside the one of every turn.)
    plain: [
      [{ hand: ["carry-stones", "source-glow"], sources: ["source-heat", "source-drift", "source-heat"] }, (w) => { w.cast("carry-stones", { name: ["source-heat", "source-drift"] }); expect([w.sources, w.hand]).toEqual([1, ["source-drift", "source-glow", "source-heat"]]); for (const k of w.hand) w.cast(k); }, { sources: 4, paid: 1 - 3 }],
      // She has one source laid: that one comes back, and she can lay two more all the same.
      [{ hand: ["carry-stones", "source-glow", "source-drift", "source-drift"], sources: ["source-heat"] }, (w) => { w.cast("carry-stones", { name: ["source-heat"] }).cast("source-glow").cast("source-heat").cast("source-drift"); expect(() => w.cast("source-drift")).toThrow(); }, { sources: 3 }],
    ],
    // Take any number of your sources back to your hand. You can lay that many more this turn.
    practised: [
      [{ hand: ["carry-stones+"], sources: ["source-heat", "source-glow", "source-drift"] }, (w) => { w.cast("carry-stones+", { name: ["source-heat", "source-glow", "source-drift"] }); expect(w.sources).toBe(0); for (const k of w.hand) w.cast(k); }, { sources: 3, hand: [] }],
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
  "same-again": {
    // The next trick you play this turn happens twice.
    plain: [
      [{ hand: ["same-again", "scraps", "scraps"] }, (w) => w.cast("same-again").cast("scraps").cast("scraps"), { food: 4 + 2 }],
      [{ hand: ["same-again", "scraps"] }, (w) => w.cast("same-again").end().cast("scraps"), { food: 2 }],
      // It happens twice and is played once: a Snapping Shrimp counts two tricks.
      [{ floor: ["snapping-shrimp"], hand: ["same-again", "scraps"] }, (w) => w.cast("same-again").cast("scraps"), { dealt: 1 + 2, food: 4 }],
    ],
    // The next trick you play this turn happens once more for each trick you played before it. (Scraps, and Same Again.)
    practised: [[{ hand: ["scraps", "same-again+", "nip"] }, (w) => w.cast("scraps").cast("same-again+").cast("nip", { at: "hunter" }), { dealt: 3 * 2 }]],
  },
  "black-water": {
    // The hunter takes 3 for each ink this fight.
    plain: [
      [{ hand: ["black-water"], fight: { inks: 2, inkcards: 4 } }, (w) => w.cast("black-water"), { dealt: 6 }],
      [{ hand: ["black-water", "nip", "scraps"], fight: { inks: 1, inkcards: 1 } }, (w) => w.ink("nip:g", "scraps:g").cast("black-water"), { dealt: 6 }],
    ],
    // The hunter takes 3 for each card you have inked with this fight.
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
    // For the rest of the fight, when you draw a card, the hunter takes 1. (And for the two of each turn.)
    plain: [[{ hand: ["nine-brains", "little-fry"] }, (w) => w.cast("nine-brains").cast("little-fry").end(), { dealt: 1 + 2 }]],
    // For the rest of the fight, when you draw a card, the hunter takes 1 for each card you drew this turn. (Her third; the next turn's first and second. Two drawn by one card are two as well.)
    practised: [
      [{ hand: ["nine-brains+", "little-fry"] }, (w) => w.cast("nine-brains+").cast("little-fry").end(), { dealt: 3 + 1 + 2 }],
      [{ floor: ["wreckfish"], hand: ["nine-brains+", "sinking"] }, (w) => w.cast("nine-brains+").cast("sinking", { name: ["wreckfish"] }), { dealt: 3 + 4, hand: HAND(2) }],
    ],
  },
  "leave-it-to-wait": {
    // Set a card from your hand aside. After as many turns as half its cost, you play it for nothing. (4: two turns. 3: two as well.)
    plain: [
      [{ hand: ["leave-it-to-wait", "wreckfish"] }, (w) => { w.cast("leave-it-to-wait", { name: ["wreckfish"] }).end(); expect(w.floor).toEqual([]); w.end(); }, { floor: ["wreckfish 4/4"], food: 2, paid: 0 }],
      [{ hand: ["leave-it-to-wait", "moray"] }, (w) => { w.cast("leave-it-to-wait", { name: ["moray"] }).end(); expect(w.floor).toEqual([]); w.end(); }, { floor: ["moray 3/2"] }],
      [{ hand: ["leave-it-to-wait", "scraps"] }, (w) => w.cast("leave-it-to-wait", { name: ["scraps"] }).end(), { food: 2, spent: ["leave-it-to-wait", "scraps"] }],
    ],
    // Set a card from your hand aside. Next turn you play it for nothing, whatever it costs. (It is played: a Snapping Shrimp hears one trick each turn.)
    practised: [
      [{ hand: ["leave-it-to-wait+", "wreckfish"] }, (w) => w.cast("leave-it-to-wait+", { name: ["wreckfish"] }).end(), { floor: ["wreckfish 4/4"], food: 2, paid: 0 }],
      [{ floor: ["snapping-shrimp"], hand: ["leave-it-to-wait+", "scraps"] }, (w) => w.cast("leave-it-to-wait+", { name: ["scraps"] }).end(), { dealt: 1 + 1, food: 2 }],
    ],
  },
  "shape-in-the-ink": {
    // For the rest of the fight, when you ink, a copy of your biggest follower joins until your next turn ends. (It joins, and drops 2. It goes, and leaves nothing.)
    plain: [
      [{ floor: ["krill", "wreckfish^1"], hand: ["shape-in-the-ink", "nip"] }, (w) => { w.cast("shape-in-the-ink").ink("nip:g").end(); expect(w.floor).toEqual(["krill 1/1", "wreckfish 5/5", "wreckfish 5/5"]); w.end(); }, { floor: ["krill 1/1", "wreckfish 5/5"], food: 2 }],
      [{ hand: ["shape-in-the-ink", "nip"] }, (w) => w.cast("shape-in-the-ink").ink("nip:g"), { floor: [] }],
    ],
    // For the rest of the fight, when you ink, a copy of your biggest follower joins, and stays.
    practised: [[{ floor: ["wreckfish^1"], hand: ["shape-in-the-ink+", "nip"] }, (w) => w.cast("shape-in-the-ink+").ink("nip:g").end().end(), { floor: ["wreckfish 5/5", "wreckfish 5/5"], food: 2 }]],
  },
};

/** A source is the same at both its sides. */
const SOURCES: Readonly<Record<string, readonly Row[]>> = {
  // Glow. / Drift. / Heat.
  "source-glow": [[{ hand: ["source-glow"] }, (w) => w.cast("source-glow"), { paid: -1, sources: 1 }]],
  "source-drift": [[{ hand: ["source-drift"] }, (w) => w.cast("source-drift"), { paid: -1, sources: 1 }]],
  "source-heat": [[{ hand: ["source-heat"] }, (w) => w.cast("source-heat"), { paid: -1, sources: 1 }]],
  // Glow. It gives no mana the turn you lay it. When you lay it, a fry joins.
  "reef-edge": [[{ hand: ["reef-edge"] }, (w) => w.cast("reef-edge"), { paid: 0, sources: 1, floor: ["fry 1/1"] }]],
  // Drift. It gives no mana the turn you lay it. When you lay it, drop 2 food.
  "drop-off": [[{ hand: ["drop-off"] }, (w) => w.cast("drop-off"), { paid: 0, sources: 1, food: 2 }]],
  // Heat. It gives no mana the turn you lay it. When you lay it, Vent 2.
  "hot-seep": [
    [{ hand: ["hot-seep"], food: 3 }, (w) => w.cast("hot-seep"), { paid: 0, sources: 1, dealt: 6, food: 1 }],
    [{ hand: ["hot-seep"] }, (w) => w.cast("hot-seep"), { sources: 1, dealt: 0 }],
  ],
  // Glow or Drift. It gives no mana the turn you lay it. When you lay it, your newest follower has Rise this turn.
  "dim-water": [[{ hand: ["dim-water"], floor: ["grenadier", "rockfish"], deck: ["nip", "scraps"] }, (w) => w.cast("dim-water").end([["rockfish", "r"]]), { floor: ["grenadier 2/1"], hand: ["nip", "rockfish", "scraps"] }]],
  // Drift or Heat. It gives no mana the turn you lay it. When you lay it, you can sink a follower to draw a card.
  "warm-silt": [
    [{ hand: ["warm-silt"], floor: ["fry", "moray"] }, (w) => w.cast("warm-silt", { name: ["fry"] }), { paid: 0, floor: ["moray 3/2"], hand: HAND(1) }],
    [{ hand: ["warm-silt"], floor: ["fry"] }, (w) => w.cast("warm-silt"), { floor: ["fry 1/1"], hand: [] }],
  ],
  // Any colour. It gives no mana the turn you lay it. You can lay one more source this turn.
  "nodule-field": [[{ hand: ["nodule-field", "source-glow"] }, (w) => w.cast("nodule-field").cast("source-glow"), { paid: -1, sources: 2 }]],
  // Glow. It gives no mana the turn you lay it. When you lay it, what your newest follower did as it joined happens again.
  "octopus-garden": [[{ hand: ["octopus-garden", "wreckfish"] }, (w) => w.cast("wreckfish").cast("octopus-garden"), { food: 4, paid: 4 }]],
};

const OFFERED = sliceCards(NAMED_CARDS);
const KEYS = Object.keys(OFFERED);

const hold = (row: Row): void => {
  const { is, said } = played(row);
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
  for (const k of KEYS) {
    const rows = CARDS[k];
    for (const [i, row] of (rows?.plain ?? SOURCES[k] ?? []).entries()) it(`${OFFERED[k]!.name}, ${i + 1}`, () => hold(row));
    for (const [i, row] of (rows?.practised ?? []).entries()) it(`${OFFERED[k]!.name}, practised, ${i + 1}`, () => hold(row));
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
      "When it joins, gain 1 mana of any colour for each follower that joined this turn (3 now).",
      "Rise. When it joins, draw a card for each time it has joined this fight (1 now).",
    ]);
  });

  it("every sentence that counts what the fight counts is found", () => {
    const counts = /for (?:each|every|everything)[^.,]*(?:this turn|last turn|this fight|your sources|Bristlemouth[^.,]*)/;
    const missed = Object.entries(NAMED_CARDS).flatMap(([k, c]) => c.data.faces.flatMap((f) => (counts.test(f.text) && countSaid(f.text) === null ? [`${k}: ${f.text}`] : [])));
    expect(missed).toEqual([]);
  });
});
