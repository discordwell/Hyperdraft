// The train's rules, one an entry, at the tuning's numbers: the wiki's and the text game's (the module's `rules`), and what
// a tip on the screen reads.

import type { MechRule } from "../../../../packages/core/src/index.ts";
import { UNDER } from "../../content/events/wreck.ts";
import { FITTINGS } from "../../content/fittings.ts";
import type { AshTuning, TrainTuning } from "../types.ts";
import { ASH_TUNING } from "../ash/tuning.ts";
import { mostWith } from "./carriages.ts";
import { numberWord } from "./say.ts";
import { TRAIN_TUNING } from "./tuning.ts";

/** The train's rules at the given numbers, each with its text. No rule names a turn's number (promise 15). */
function rulesAt(t: TrainTuning = TRAIN_TUNING, a: AshTuning = ASH_TUNING): readonly MechRule[] {
  const floor = t.layFloor <= 0 ? "" : `, but coupling never costs less than ${t.layFloor} unless the card says so`;
  const hitCar =
    t.carHit === "loose"
      ? `A hit on a carriage meets your Block. If any of it gets past, the carriage takes up to ${t.hold} of it and is destroyed, and you take the rest.`
      : `A hit on a carriage meets your Block; what gets past comes off the carriage's ${t.hold} Hold, and at 0 the carriage is destroyed. You take what its Hold could not.`;
  const chain = t.chain === "none" ? "A carriage that another activates sets off nothing of its own." : "A carriage that another activates may activate others, but a Coupling Rod never sets off a Coupling Rod that one set off.";
  const limitWith = (key: "old_flatcar" | "flying_switch"): string => numberWord(mostWith(t, FITTINGS[key].rules));
  return [
    { id: "train.cars", text: `Your train is the locomotive, then carriages numbered from 1, then the caboose. A run starts with ${numberWord(t.startFlatcars)} empty carriages, and each Pick-up brings one more, up to ${numberWord(t.cap)}. A card you couple loads one for the rest of the fight.` },
    { id: "train.lay", text: `Each card in your hand can be played, or coupled on an empty carriage. Either way it costs its cost${floor}. Until you end your turn you can take a card you coupled back, if your hand has room for it.` },
    { id: "train.coupled", text: "A coupled card stays on the train and out of your draw until the fight ends or its carriage is destroyed. It goes back into your deck when the fight ends." },
    { id: "train.leaves", text: "A carriage is destroyed when it leaves your train, whichever way it went: hit, burned up, hooked, pulled off by a foe, or uncoupled. Its card goes to your discard pile and comes round again, unless it burned up, a card put it in your hand, or the hook holds it." },
    { id: "train.run", text: "At the start of each turn, after you draw, the train makes its pass: the locomotive, then every loaded carriage from carriage 1 to the last, then the caboose." },
    { id: "train.again", text: `A carriage that activates does what its card says, at once. One that activates again in the same turn is a repeat, whatever set it off: a card, Cowbell, being alight or a Highball. A card sets a given carriage off at most once in a chain. A chain is all that follows from one carriage activating, one card you play, or one carriage being destroyed. ${chain}` },
    { id: "train.sit-out", text: "A carriage a foe stands on does not activate. Drag: the back carriages, as many as the Drag, sit out each pass. A carriage that a card or a foe makes sit out a pass misses its own turn in it, once; another card can still activate it." },
    { id: "train.aim", text: "Your carriages hit the foe your sight is on. You can move the sight to another foe at any time in your turn, for nothing, and it stays there until you move it or that foe falls. Until you set it, your carriages hit the foe with the least health. A card you play hits the foe you aim it at." },
    { id: "train.in-the-way", text: "While a foe stands in the way, a carriage's hit on one foe lands on it first: on the one your sight is on, or else on the one in the way with the least health. A card you play reaches past it, and so does a hit on every foe." },
    { id: "train.whistle", text: t.firesAtCoupling ? "When you end your turn, each card you coupled activates once, front to back." : "Cards you couple first activate on the next pass." },
    { id: "train.turn-end", text: "As your turn ends, in this order: the cards you coupled activate, a Highball or Wide open makes its pass, Runaway Boiler burns you, carriages whose time is up burn up, the Cinders in your hand burn, and the foes act." },
    { id: "train.highball", text: `Highball: pay ${t.highball} energy as you end your turn, and the train makes one more pass. Drag holds no carriage back in it, and is gone after it. It puts one Cinder in your discard pile for every carriage that activated in it.` },
    { id: "train.wide", text: `Wide open: a Highball with your whole train set alight first. It costs ${t.highball + t.wideOpen} energy.` },
    { id: "train.alight", text: `An alight carriage activates twice in each pass, and the second is a repeat. As your next turn ends it burns up: it is destroyed and deals ${t.burnUp} damage to every foe, and its card comes back to your hand as the turn after starts. Setting it alight again changes nothing.` },
    { id: "train.cows", text: "Each cow aboard a carriage adds 1 to every damage and Block number on its Couple side, every time that number is dealt or gained. When the carriage is destroyed its cows climb onto the next one behind, or else the one ahead. With no carriage left they wait in the cab. As your turn ends, they climb aboard the front card you coupled this turn. A carriage has room for 99 cows, and any more wait in the cab too." },
    { id: "train.flagged", text: "A Flagged foe takes half again as much damage from every hit, for as many turns as it says. Flagged for 2 turns is this turn and the next." },
    { id: "train.rattled", text: "A Rattled foe deals a quarter less with every hit, for as many turns as it says. Rattled for 2 turns is this turn and the next." },
    { id: "train.later", text: "Nothing your train gives you is lost. Cards it draws and energy it gives as your turn ends are there as your next turn starts." },
    { id: "train.heat", text: "Heat stays between turns and costs nothing to hold. Heat and Drag are gone when the fight ends." },
    { id: "train.spend", text: "A card that spends Heat, Block or a Cinder you do not have does nothing, unless it says what it does without." },
    { id: "train.foes", text: "Foes act on the train. A foe ahead adds Drag. A foe alongside goes for a carriage or for you. A foe aboard climbs onto a carriage. Some set a carriage alight." },
    { id: "train.car-hit", text: hitCar },
    { id: "train.smoke", text: "You can't see what a foe in the smoke will do until something hits it this turn." },
    { id: "train.end", text: "The fight ends when the last foe falls. It ends when a boss falls too: what the boss brought leaves with it, but a house it threw has to be beaten or run into. Coupled and hooked cards go back into your deck." },
    { id: "train.pick-up", text: "Two riders wait at each Pick-up, and you can stop for one. A rider brings a carriage, and helps you for the rest of the run. The one you leave is at the act's next Pick-up." },
    { id: "train.pick-up-cap", text: `At ${numberWord(t.cap)} carriages your train is full${t.ridersCarriages ? `: a rider's carriage takes the place of a plain one, and you get ${t.pickUpAtCap} money` : `, and a rider brings ${t.pickUpAtCap} money instead`}.` },
    { id: "train.fitting-cars", text: `A fitting that adds a carriage or takes one moves that limit too. With ${FITTINGS.old_flatcar.name} it is ${limitWith("old_flatcar")}, with ${FITTINGS.flying_switch.name} or ${FITTINGS.gravity_yard.name} ${limitWith("flying_switch")}. What a rider brings stays the same. The boxcars of ${FITTINGS.long_siding.name} hold no card and don't count.` },
    ...(t.backCar === "short" ? [{ id: "train.back-car", text: "Once the Hangman takes your back carriage, your train is a carriage short until you beat the Hangman Express." }] : []),
    { id: "train.wreck", text: `A Wreck has a loose common fitting you can take. Or go under it for ${UNDER.health} health, and choose 1 of ${UNDER.of} better ones.` },
    { id: "train.bill", text: "What the Devil gives you costs a bill of sale. It is nailed to the card whose carriage has activated most so far, among the cards you have added to your deck. If that card leaves your deck, the bill goes to the next. As Act 3 starts, the Devil takes each card with a bill on it, and a carriage for each." },
    { id: "train.sell-back", text: "The shop buys one card from you at each visit, for half its price, but none you started with." },
    { id: "train.berth", text: "The First-Class Berth's card starts each fight coupled on its carriage, beside your whole first hand, so its carriage activates in the fight's first pass. It couples after a Carry On and the card that one brings. Once that carriage is destroyed, the Berth does no more in that fight." },
  ];
}

/** The train's rules, each with its text. */
export function trainRules(): readonly MechRule[] {
  return rulesAt(TRAIN_TUNING);
}
