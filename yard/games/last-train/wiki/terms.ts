// Last Train's terms (packages/wiki/src/registry.ts): the one list its wiki's glossary and pages, the shell's marked
// words and popouts, and the ask box read. Each is a word the game's cards, fittings, foes, pages or rules say with one
// meaning; the questions a player asks about them, each answered in a line a test plays, are questions.ts.
//
// - A page is whole by itself: it says what the thing is in plain words first, then what it costs, when it happens and
//   what stops it, with no other page open (the owner's Mac session, ADDENDUM-11, 2026-12-22).
// - 2026-12-13, LN216 and LN217: the owner's words on his eight cards are "carriage" and "activate", so every page says
//   those. A place on the train with no card is an "empty carriage" (the id `flatcar`, which the client links).
// - Every number is read from the pack (`trainTuning`, `ashTuning`, the economy, the foes, the cards), never typed.
// - `makes` and `reads` are read from the words each card, fitting and foe is written in (reads.ts).
// - Nothing here names a foe first met in the last act: the wiki keeps those out (packages/wiki/src/ask.ts `spoilerFoe`).

import { goldRange } from "../../../packages/core/src/index.ts";
import type { GameTerm, GameTerms, Ref } from "../../../packages/wiki/src/registry.ts";
import { thingNames } from "../../../packages/wiki/src/registry.ts";
import { rolesOf } from "../../../packages/wiki/src/roles.ts";
import { UNDER } from "../content/events/wreck.ts";
import { FITTINGS } from "../content/fittings.ts";
import { FOES, PRESS } from "../content/foes.ts";
import { EAR_TAG } from "../content/words.ts";
import { RIDERS, RIDER_KEYS } from "../content/riders.ts";
import { game } from "../content/index.ts";
import type { CardKey, FittingKey, FoeKey } from "../content/keys.ts";
import { ashTuning } from "../mechanics/ash/tuning.ts";
import { riderWords } from "../mechanics/road/terms.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { numberWord } from "../mechanics/train/say.ts";
import type { ActKind, FoeData } from "../mechanics/types.ts";
import { PAGES } from "./pages.ts";
import { HOOKED, ONE_WAITS, bossNames, runLines } from "./parts.ts";
import { QUESTIONS, STARTS_WITH } from "./questions.ts";
import type { TermId } from "./reads.ts";
import { CLIMBS_AGAIN, T, actOn, cardsThat, fittingNumber, limitWith, numberOn, reading } from "./reads.ts";
import { BUCKS_TOO, OWN, STANDS } from "./road.ts";

export { T, reading } from "./reads.ts";

const GAME = "last-train";

const roles = rolesOf(game, reading);
type Row = Omit<GameTerm, "id" | "makes" | "reads"> & { readonly id: TermId };
const row = (r: Row): GameTerm => ({ ...r, makes: roles.makes(r.id) as Ref[], reads: roles.reads(r.id) as Ref[] });

// ---- the pack's numbers and names -------------------------------------------------------------------------------------

const t = trainTuning(game);
const ash = ashTuning(game);
const eco = game.content.economy;
const draws = numberWord(game.content.tuning.draw);
const START = numberWord(t.startFlatcars);
const MOST = numberWord(t.cap);
const card = (k: CardKey): string => KINDS[k].name;
const fit = (k: FittingKey): string => FITTINGS[k].name;
const foe = (k: FoeKey): string => FOES[k].name;
/** A foe's name inside a sentence, where its article is no capital: "Beat the Hangman Express". */
const inside = (name: string): string => name.replace(/^The /, "the ");
/** "The Hangman Express", or with more: "The Hangman Express, the Night Mail or Old Joe". */
const either = (names: readonly string[]): string => [names.slice(0, -1).map((x, i) => (i === 0 ? x : inside(x))).join(", "), names.length > 1 ? inside(names.at(-1)!) : names[0]!].filter((x) => x !== "").join(" or ");
/** Names in a list that opens a sentence. */
const listed = (xs: readonly string[]): string => {
  const said = xs.map((x, i) => (i === 0 ? x : inside(x)));
  return said.length < 2 ? (said[0] ?? "") : `${said.slice(0, -1).join(", ")} and ${said.at(-1)}`;
};
/** What a tier of fight pays, as its range: "10 to 20". */
const pays = (tier: "normal" | "elite" | "boss"): string => {
  const { lo, hi } = goldRange(eco, tier);
  return lo < hi ? `${lo} to ${hi}` : `${lo}`;
};
/** The foes met before the last act that stand at a place on the line and hold no part in a boss's fight. */
const foesAt = (place: FoeData["at"]): string => listed(Object.values(FOES).filter((f) => f.act < 3 && f.data.at === place && f.data.role === undefined).map((f) => f.name));
const town = FOES.company_town.data.town!;
/** What a rest at a station heals, as a share of full health: a third. */
const REST = Math.round(10000 / eco.restHeal) === 3 ? "a third" : `${Math.round(eco.restHeal / 100)}%`;
const mended = (bps: number): string => (bps >= 10000 ? "all the health you have lost" : `${bps / 100}% of the health you have lost`);

/** The cards with an act of one of these kinds on either line, as a list. */
const cardsWith = (...kinds: readonly ActKind[]): string => listed(cardsThat(...kinds));
/** The foes met before the last act with a word to the train that starts so. */
const foesThat = (word: string): readonly string[] => [...new Set(Object.values(FOES).filter((f) => f.act < 3 && [...(f.first === undefined ? [] : [f.first]), ...f.cycle].some((m) => m.does.some((d) => "train" in d && d.train.startsWith(word)))).map((f) => f.name))];
const DRAGS = foesThat("drag");
const LIGHTS = foesThat("light:");
/** What a coupled Buckshot deals, once, and how many times. */
const SHOT = { n: numberOn("buckshot", "coupled", "hit"), times: actOn("buckshot", "coupled", "hit").times ?? 1 };
const PUNCH = numberOn("headbutt", "played", "hit");
/** What a coupled Slingshot adds to a Cinder. */
const SLUNG = (actOn("slingshot", "coupled", "while") as { readonly n?: number }).n;
/** A hit on a Flagged foe: half again as much, the odd half lost (core's `takesMore`). */
const flagged = (n: number): number => Math.floor(n * 1.5);
/** A Rattled foe's hit: a quarter less, what is over a whole number lost (core's `dealsLess`). */
const rattled = (n: number): number => Math.floor(n * 0.75);
const HARD_JUNK = game.content.cards[game.content.hardJunk]!.name;
const WIDE = t.highball + t.wideOpen;
/** What a Highball costs with and without Bigger Whistle, and Wide open, which the fitting does not change. */
const CHEAP = fittingNumber("bigger_whistle", "highballCost");
const LEVER = { highball: `${t.highball} energy, or ${CHEAP} with ${fit("bigger_whistle")}`, wide: `${WIDE} energy, with ${fit("bigger_whistle")} too` };

export const terms: GameTerms = {
  game: GAME,
  names: thingNames(game),
  // Which of the player's cards a piece on offer works with goes by these words (packages/wiki speaks.ts).
  goes: [T.heat, T.cinder, T.cows, T.loose, T.alight, T.highball, T.flagged, T.rattled, T.block, T.money],
  kinds: [
    // Whatever makes a carriage work once more than the train's one pass makes it repeat, and says "activate".
    { forms: ["[Rr]epeat(?:s|ed)?"], says: "(?<!\\b(?:[Ww]hen|[Ii]f|[Tt]ime) (?:your train|a carriage|it) )(?<!n't |still )\\b[Aa]ctivates?\\b(?! every other time)|\\b[Hh]ighballs?\\b(?! costs)" },
    { forms: ["extra cards?"], says: "\\b[Dd]raws? (?:you )?(?:a card|\\d|that many|until)" },
  ],
  terms: [
    // ---- the train --------------------------------------------------------------------------------------------------
    row({
      id: T.train,
      name: "train",
      kind: "term",
      forms: ["(?<=[Yy]our )train", "(?<=[Tt]he whole )train", "(?<=[Yy]our whole )train"],
      short: "The locomotive, then your carriages, then the caboose. Each carriage takes one card.",
      page: [
        `You start a run with ${START} empty carriages, and Buck brings one more at the first switch. Each Pick-up adds one, up to ${MOST}. Point at your train to see how many it has.`,
        "At the start of each turn, after you draw, the train makes its pass: every loaded carriage activates, from front to back, unless a foe stands on it or Drag holds it.",
        `The cards you coupled go back into your deck when a fight ends, and the next one starts with empty carriages. Only a ${card("carry_on")}, with the top card of your draw pile ahead of it, and the card in a ${fit("first_class_berth")} start each fight coupled.`,
      ],
      rules: ["train.cars", "train.run", "train.coupled"],
    }),
    row({
      id: T.locomotive,
      name: "locomotive",
      kind: "term",
      forms: ["locomotives?"],
      short: "The front of your train. It goes first, and only your fittings give it anything to do.",
      page: ["With no fitting for it, it does nothing in the pass.", "Foes never hit it. A hit lands on a carriage or on you.", "Its cab holds any cows that have no carriage to stand on, until you couple a card."],
      rules: ["train.run", "train.cars"],
    }),
    row({
      id: T.caboose,
      name: "caboose",
      kind: "term",
      forms: ["caboose"],
      short: "The back of your train. It holds no card and does nothing.",
      page: ["Point at it and it says how many carriages you have, how many you can have, and why.", "Your back carriage is the last card on the train, not the caboose.", "Foes never hit it. A hit lands on a carriage or on you."],
      rules: ["train.run", "train.cars"],
    }),
    row({
      id: T.carriage,
      name: "carriage",
      kind: "keyword",
      forms: ["carriages?"],
      short: "A place on your train for one card. The card you couple there activates as you end your turn, then at the start of every turn.",
      page: [
        `You start a run with ${START}, numbered from the locomotive back. Buck brings one more at the first switch, and so does each rider from a Pick-up, until you have ${MOST}. Then your train is full, and ${OWN ? `a rider's carriage takes the place of a plain one, and you get ${t.pickUpAtCap} money` : `a rider brings ${t.pickUpAtCap} money instead`}.`,
        ...(OWN ? [`A rider's carriage has a rule of its own for the card on it, and the sign over it is that rider's face. ${STANDS} ${BUCKS_TOO}`] : []),
        `${HOOKED} takes your back one, and you have it again once that foe is beaten.`,
        `A fitting that adds a carriage or takes one moves the limit too. With ${fit("old_flatcar")} you can have ${limitWith("old_flatcar")}, with ${fit("flying_switch")} or ${fit("gravity_yard")} ${limitWith("flying_switch")}. Your riders bring as many as without it.`,
        `The boxcars of ${fit("long_siding")} ride behind your train and take hits. They hold no card and don't count.`,
        "Point at your caboose, at a carriage's number or at an empty carriage to see how many you have, how many you can have, and why.",
        "A carriage with a card on it is loaded, whether the card works or not. It costs no more energy. It activates once as you end the turn you couple it, then once in each pass, unless a foe stands on it or Drag holds it.",
        "The card stays on the train, and out of your draw, until the fight ends or its carriage is destroyed.",
        "It is destroyed when any of a hit on it gets past your Block, when it burns up, when a foe hooks it or pulls it off, or when a card of yours takes it off.",
        "Cows aboard a carriage make its damage and Block bigger. Set alight, it activates twice in each pass, and then it burns up.",
        "An empty carriage does nothing, takes no hits and doesn't count for Drag.",
      ],
      rules: ["train.cars", "train.lay", "train.coupled", "train.leaves", "train.run", "train.pick-up", "train.fitting-cars"],
    }),
    // ---- what you do with a card -------------------------------------------------------------------------------------
    row({
      id: T.play,
      name: "Play",
      kind: "keyword",
      forms: ["Play(?=:| or couple| lines?\\b)"],
      short: "What the card does from your hand, at once. The card then goes to your discard pile.",
      page: [
        "It costs the number on the card.",
        "Half of an odd number is rounded down, unless the card says up.",
        "Its hits land on the foe you aim it at. If that foe falls before the last hit, the rest go to the foe your train would hit.",
        "The card goes to your discard pile, and you draw it again later in the fight.",
        "Coupling a card isn't playing it.",
        "Play a card for what you need now. Couple it for a little every turn.",
      ],
      rules: ["train.lay", "train.aim"],
    }),
    row({
      id: T.couple,
      name: "Couple",
      kind: "keyword",
      forms: ["[Cc]ouple[sd]?", "(?<![Tt]he )[Cc]oupling"],
      short: "What the card does once you put it on an empty carriage. It activates as you end your turn, then at the start of every turn.",
      page: [
        "Drag the card onto an empty carriage, or tap the card and then the carriage. Until you end your turn you can take it back, and its energy with it.",
        `Coupling costs the same as playing, but never less than ${t.layFloor} unless the card says so: a card that costs 0 to play costs ${t.layFloor} to couple. With ${fit("flying_switch")} the first card you couple each turn is free.`,
        "It activates once as you end your turn, before the foes act, then once in each pass. A card that another card couples in your turn activates there and then.",
        `With ${fit("swing_coupling")} you can also couple a card on a carriage that has one. The old card is back in your hand at once.`,
        "A line that waits for something, such as one with a whenever in it, works all the time it is coupled and needs no activation. Only a foe standing on the carriage stops it, or Drag, for what happens in the pass it sits out. The cards you draw as your turn starts come before the pass, so a carriage that Drag holds still counts them.",
        `A line that changes a rule, such as ${card("dead_ringers")}' or ${card("cowpower")}'s, works for as long as it is coupled. Neither Drag nor a foe on its carriage stops it.`,
        "It rides until the fight ends or its carriage is destroyed. Then you can draw its card again, unless the hook holds it.",
      ],
      rules: ["train.lay", "train.whistle", "train.coupled", "train.run"],
    }),
    row({
      id: T.firstCoupled,
      name: "the first cards you couple",
      kind: "term",
      forms: ["(?<=[Tt]he )first \\w+ cards you couple each fight(?= work)"],
      short: "Cards you couple in the same turn count from front to back. One that starts the fight coupled counts too, and so does one that is already upgraded. A card you couple is still plain as you end that turn, and works as if upgraded from then on.",
      page: [
        `A card that starts the fight coupled, such as the one in a ${fit("first_class_berth")}, comes before any you couple yourself. It doesn't activate as it couples, so it works as if upgraded from its first pass.`,
      ],
      rules: ["train.lay"],
    }),
    // ---- the carriages at work --------------------------------------------------------------------------------------
    row({
      id: T.freeCoupled,
      name: "cards that cost nothing to couple",
      kind: "term",
      forms: ["(?<=[Tt]he )first \\w+ cards you couple each fight(?= cost)"],
      short: "Only cards you couple yourself count. One that starts the fight coupled, or that another card couples, doesn't use one up.",
      page: ["Take such a card back before you end your turn, and you have the free one back too."],
      rules: ["train.lay"],
    }),
    row({
      id: T.firstCard,
      name: "the front card you coupled",
      kind: "term",
      forms: ["(?<=[Tt]he )front card you coupled this turn", "(?<=[Tt]he )front one(?= activates once more)"],
      short: "Of the cards you couple in one turn, the one nearest the locomotive. It doesn't matter which you put down first.",
      page: [
        `${fit("salt_lick")}'s cows climb aboard that card, and ${fit("sand_dome")} has it activate once more.`,
        `A card that starts the fight coupled comes before any you couple yourself. The card ${card("carry_on")} brings comes before ${card("carry_on")} itself, and the one in a ${fit("first_class_berth")} after both.`,
      ],
      rules: ["train.lay", "train.berth"],
    }),
    row({
      id: T.pass,
      name: "pass",
      kind: "keyword",
      forms: ["pass(?:es)?", "just(?= (?:generated|gained|did))", "(?<=[Tt]ime )your train activates"],
      short: "Your train activating, from the front to the back: as each turn starts, and with each Highball.",
      page: [
        "The locomotive goes first, then carriage 1, carriage 2 and so on to the last.",
        "Order matters. A carriage that generates Heat should ride ahead of the one that spends it.",
        "A carriage sits out the pass if a foe stands on it, or if Drag holds it. An alight carriage activates twice.",
        "What your train just did is what it did in the pass going on, up to there, or else in the last one.",
        "As you end your turn, the cards you coupled make a pass of their own.",
        "A Highball is one more pass as you end your turn, and so is Wide open.",
      ],
      rules: ["train.run", "train.sit-out", "train.highball"],
    }),
    row({
      id: T.activate,
      name: "activate",
      kind: "keyword",
      forms: ["[Aa]ctivate[sd]?", "[Aa]ctivating", "[Aa]ctivations?"],
      short: "The carriage does its Couple line now. It costs no energy.",
      page: [
        "A carriage activates as you end the turn you couple it, once in each pass, and once more in a Highball. An alight one activates twice in a pass.",
        "Some cards activate a carriage again, on top of its own turn.",
        "A carriage a foe stands on can't be activated.",
        "All that one card sets off is a chain. In one chain a card can't activate the same carriage twice, so two cards that activate each other soon stop.",
      ],
      rules: ["train.again", "train.run", "train.whistle", "train.highball", "train.sit-out"],
    }),
    row({
      id: T.repeat,
      name: "repeat",
      kind: "keyword",
      forms: ["[Rr]epeat(?:s|ed)?(?: activations?)?"],
      short: "A carriage activating again in the same turn, whatever set it off. A card that counts repeats counts its own.",
      page: [
        `A card can do it, or ${fit("brass_bell")}, or a Highball. So can being alight.`,
        "The first time a carriage activates in a turn is no repeat. Every time after that is one.",
        "A turn starts with its pass. So a carriage that activated in the pass repeats in a Highball that same turn.",
        `${card("flywheel")} hits for each repeat. ${card("trip_hammer")}, played, hits twice if there has been one.`,
      ],
      rules: ["train.again"],
    }),
    row({
      id: T.swap,
      name: "swap",
      kind: "term",
      forms: ["[Ss]wap(?:s|ped)?"],
      short: "Two carriages trade places on your train. A card that names none swaps the one ahead of it and the one behind it.",
      page: [
        "Each takes along its card, its cows, its fire and any foe standing on it.",
        `${card("coupling_rod")} at an end of your train has carriages on one side only, and swaps the two nearest it there. With only one other carriage nothing swaps, and that one activates.`,
        "In a pass, a carriage swapped to a place the pass has gone by misses its turn. One that has had its turn gets no second one.",
      ],
      rules: ["train.run"],
    }),
    row({
      id: T.move,
      name: "move",
      kind: "term",
      forms: ["(?<=[Yy]ou can )move(?= your carriages)", "(?<=first (?:two )?you )move(?= (?:each turn )?activates?)"],
      short: "Take a coupled carriage to another place on your train, for nothing. Another carriage standing there comes to its place.",
      page: [
        "Drag the carriage, or tap it and then the place. You can do it as often as you like in your turn, and no foe acts in between.",
        "It takes along its cows, its fire and any foe standing on it. The foes hit what stands at the place they are going for as they act.",
        `${card("moove_over")} lets you: played for one turn, coupled for as long as it rides, and then the first carriage you move each turn activates too. A boxcar stays where it is.`,
      ],
      rules: ["train.cars", "train.run"],
    }),
    row({
      id: T.loaded,
      name: "loaded",
      kind: "term",
      forms: ["loaded"],
      short: "A carriage with a card on it. A dead carriage is loaded too.",
      page: ["Every carriage is loaded when your train has none empty.", "A foe standing on a carriage, or Drag, changes nothing: the carriage is loaded all the same."],
      rules: ["train.cars"],
    }),
    row({
      id: T.sitOut,
      name: "sit out",
      kind: "keyword",
      forms: ["[Ss]its? out", "[Ss]itting out", "sat out"],
      short: "The carriage doesn't activate. A foe stands on it, Drag holds it, or a card or a foe makes it miss once.",
      page: [
        "Drag holds your back carriages, as many as your Drag. A Highball runs past it.",
        "A foe standing on a carriage holds it in a Highball too, until you beat the foe.",
        "One that a card or a foe makes sit out misses one turn of its own, a Highball's if that pass comes first. Another card can still activate it in that pass, and it misses no second turn for it.",
        "A carriage that sits out still rides: it can be hit, and it still counts as your front or back carriage.",
        `${card("dead_mans_switch")} and ${card("powder_car")} work even then: each goes off when its carriage is destroyed. So does a line that changes a rule, such as ${card("dead_ringers")}'. Point at the carriage, and it says what goes on.`,
      ],
      rules: ["train.sit-out", "train.highball"],
    }),
    // ---- Heat, Drag, the lever and the ash ---------------------------------------------------------------------------
    row({
      id: T.heat,
      name: "Heat",
      kind: "keyword",
      forms: ["Heat"],
      short: "Steam in your boiler, which some cards generate and others spend. It stays from turn to turn.",
      page: [
        "Holding it costs nothing, and there is no most. It is gone when the fight ends.",
        "A card that asks for a number of Heat spends all of it or none. If you have less, it does nothing, unless the card says what it does without.",
        "In a pass, the Heat a carriage generates is there at once for every carriage behind it.",
        `Only ${card("runaway_boiler")} makes it hurt. On a turn you play it or it activates, you take 1 damage for every ${t.boilerEvery} Heat left at the end, once the cards you coupled have activated and any Highball is over.`,
      ],
      rules: ["train.heat", "train.spend"],
    }),
    row({
      id: T.drag,
      name: "Drag",
      kind: "keyword",
      forms: ["Drag(?! (?:it|the card|a card|onto|up))"],
      short: "Your back carriages, as many as your Drag, sit out until a Highball clears it. It is gone too once no foe stands ahead or alongside.",
      page: [
        "Foes put it on your train, and it adds up: with 2 Drag your last two carriages don't activate in the pass.",
        "It counts loaded carriages, a dead carriage too. It never counts an empty one.",
        "It never wears off. A Highball clears all of it, and so does Wide open, and so does beating every foe ahead and alongside.",
        "It holds the pass only. It never stops a Highball, a card you just coupled as you end your turn, or a carriage that a card you play activates.",
      ],
      rules: ["train.sit-out", "train.foes", "train.highball", "train.heat"],
    }),
    row({
      id: T.highball,
      name: "Highball",
      kind: "keyword",
      forms: ["[Hh]ighball(?:s|ed|ing)?", "HIGHBALL"],
      short: `Your train activates again as your turn ends, for ${t.highball} energy. It clears Drag, and puts a Cinder in your discard pile for each carriage that activated.`,
      page: [
        `It costs ${LEVER.highball}.`,
        "It comes after the cards you coupled this turn have activated, and before the foes act.",
        "Every carriage activates in order, Drag or no Drag, and then all your Drag is gone. A carriage a foe stands on still sits out.",
        "A carriage that has already activated this turn repeats in it.",
        `It drops one Cinder for every carriage that activated: three carriages drop three. With ${fit("spark_arrestor")} it drops ${numberWord(fittingNumber("spark_arrestor", "fewerCinders"))} fewer.`,
        "Drag a foe adds after the Highball, in that same turn, holds your next pass.",
        `Playing ${card("open_her_up")} is a Highball too: at once, for the card's own cost.`,
      ],
      rules: ["train.highball", "train.sit-out", "ash.throw"],
    }),
    row({
      id: T.wide,
      name: "Wide open",
      kind: "keyword",
      forms: ["[Ww]ide open", "WIDE OPEN"],
      short: `A Highball with your whole train set alight first. It costs ${WIDE} energy.`,
      page: [
        `It costs ${LEVER.wide}.`,
        "Every carriage is alight as the pass begins, so each activates twice in it, past the Drag.",
        "The cards you coupled this turn are set alight too.",
        `As your next turn ends the whole train burns up. Each carriage is destroyed and deals ${t.burnUp} damage to every foe, and its card comes back to your hand.`,
        "It drops Cinders and clears your Drag as a Highball does.",
        "You need a card on your train, or one you couple this turn.",
      ],
      rules: ["train.wide", "train.highball", "train.alight"],
    }),
    row({
      id: T.alight,
      name: "alight",
      kind: "keyword",
      forms: ["[Aa]light", "(?<=every )fire(?= on your train)", "(?<=[Ii]ts )fire(?= goes out)", "(?<=[Tt]heir )fires(?= go out)"],
      short: `Each time your train activates, the carriage activates twice. Set off by a card or by another carriage, it activates once. As your next turn ends it burns up: it is destroyed and deals ${t.burnUp} damage to every foe, and its card comes back to your hand.`,
      page: [
        "Its second time in a pass comes right after its first, and is a repeat.",
        `Wide open sets your whole train alight. ${cardsWith("light")} set carriages alight too, and so do some foes${LIGHTS.length === 0 ? "" : `, such as ${inside(LIGHTS[0]!)}`}.`,
        "Whoever sets it alight, the carriage has your next turn, and burns up at the end of it.",
        "Setting it alight again changes nothing.",
        `With ${card("rolling_blaze")} coupled it activates three times in each pass, not twice.`,
        `${card("fire_drill")} puts the fires out when you play it, and makes them last longer when it is coupled. ${fit("fire_bucket")} puts out the first ${numberWord(fittingNumber("fire_bucket", "spareFires"))} each fight that would burn a carriage up, and ${fit("fireproof_paint")} keeps your front carriage from burning up.`,
        "Its card lies in your discard pile until your next turn starts, and then it is in your hand, if there is room. You draw as many cards as ever beside it.",
        "Take the carriage off your train before then, and nothing burns.",
        "Drag and a foe standing on it still hold it. Then it does nothing, and it burns up all the same.",
      ],
      rules: ["train.alight", "train.wide", "train.leaves"],
    }),
    row({
      id: T.cows,
      name: "cows aboard",
      kind: "keyword",
      forms: ["[Cc]ows?(?: (?:(?:climbs? )?aboard|in the cab))?", "(?<=(?:in|to) the )cab"],
      short: "Each cow aboard a carriage adds 1 to every damage and Block number on its Couple line. A cow waiting in the cab adds nothing yet: as your turn ends, it climbs aboard the front card you coupled this turn. Daisy drives. She isn't one of them.",
      page: [
        `It adds 1 each time the number is dealt. ${card("buckshot")} coupled deals ${SHOT.n} damage ${SHOT.times === 3 ? "three times" : `${SHOT.times} times`}. With 2 cows aboard it deals ${SHOT.n + 2} damage ${SHOT.times === 3 ? "three times" : `${SHOT.times} times`}.`,
        `${cardsWith("cows")} put cows aboard. A cow you get with no carriage to stand on waits in the cab. As your turn ends, it climbs aboard the front card you coupled this turn.`,
        `Cows change damage and Block only, not the Heat a carriage generates or the cards it draws. ${card("cowpower")} has them add to those too.`,
        "When the carriage is destroyed, its cows climb aboard the next one behind, or else the one ahead. With no carriage left they go to the cab.",
        "They leave when the fight ends.",
      ],
      rules: ["train.cows", "train.leaves"],
    }),
    row({
      id: T.cinder,
      name: "Cinder",
      kind: "keyword",
      forms: ["Cinders?"],
      // 2026-12-23: the first sentence is the owner's own. 26 December 2026: so is the 1 energy.
      short: `If you still hold it when your turn ends, it burns you for ${ash.burn} and is gone. Play it for ${ash.costs} energy and it's gone too. The Cinders you have are those in your hand and those in your discard pile.`,
      page: [
        `A Highball puts one in your discard pile for every carriage that activated in it. ${cardsWith("throw")} give you them too: the card says whether they go in your discard pile or your hand.`,
        "They are shuffled into your draw pile with the rest of your discard pile. One you draw is one of the cards of that draw.",
        `One you play is gone for the rest of the fight, and it doesn't burn you. It counts as a card you played.`,
        `By itself a Cinder you play does nothing else. With ${fit("asbestos_gloves")} it deals ${fittingNumber("asbestos_gloves", "playCinders")} damage, and with a coupled ${card("slingshot")} ${SLUNG} more.`,
        `With ${fit("ash_pan")} Cinders cost nothing to play, and one you still hold burns away without hurting you.`,
        `One still in your hand as your turn ends burns before the foes act, and costs you ${ash.burn} health (${fittingNumber("asbestos_gloves", "softCinders")} with ${fit("asbestos_gloves")}).`,
        `You can couple one for ${t.layFloor}. It becomes a dead carriage and doesn't burn you. If that carriage is destroyed, the Cinder goes to your discard pile and you can draw it again.`,
        `${cardsWith("burn")} burn Cinders for something good, those in your hand first and then those in your discard pile. They cost you no health.`,
        `Coupled, ${card("ash_blanket")} gives you Block for every Cinder that burns.`,
        "A card that couples cards from your discard pile passes over the Cinders in it.",
        "All of them are gone when the fight ends.",
      ],
      rules: ["ash.throw", "ash.play", "ash.have", "ash.burn", "ash.gone"],
    }),
    row({
      id: T.dead,
      name: "dead carriage",
      kind: "term",
      forms: ["dead carriages?"],
      short: `A Cinder, an ${EAR_TAG.name} or a boxcar riding on your train. It does nothing, but it takes up the place.`,
      page: [
        `It costs ${t.layFloor} to couple.`,
        "It counts as a carriage for everything done to your train: Drag, the hook, a foe climbing on, and a hit it can soak up.",
        "At the back of the train it stands in for a carriage you want to keep.",
        `While ${card("dead_ringers")} is coupled it does what the carriage ahead of it does.`,
        "A boxcar is one too, but no card of yours: once it's destroyed, it's gone for the fight.",
      ],
      rules: ["train.cars", "train.sit-out", "train.car-hit"],
    }),
    // ---- the turn ----------------------------------------------------------------------------------------------------
    row({
      id: T.turnStart,
      name: "start of turn",
      kind: "term",
      forms: ["[Ss]tart of (?:your|each|the|this|a)(?: next)? turn", "(?<=[Tt]he )start of turn", "(?:next )?turn (?:starts|begins)"],
      short: `Your Block goes, your energy fills up, you draw ${draws} cards, and your train activates.`,
      page: [
        "1. The Block you have left is gone.",
        `2. You get ${eco.energy} energy, on top of any you kept and any your train gave you as last turn ended.`,
        `3. You draw ${draws} cards, and any your train drew you as last turn ended.`,
        "4. The train makes its pass, so a carriage that draws or gives energy helps you this turn.",
      ],
      rules: ["train.run", "train.later"],
    }),
    row({
      id: T.turnEnd,
      name: "end of turn",
      kind: "term",
      forms: ["[Ee]nd of (?:your |the |this |a )?turn", "(?:[Ee]nd|ends|ending|ended) (?:your|the|this) turn", "(?<=your )turn ends", "(?<=next )turn ends"],
      short: "The cards you coupled activate, the lever does its part, your hand goes, and then the foes act.",
      page: [
        "1. Each card you coupled activates once, from front to back.",
        "2. If you called a Highball, the train makes one more pass. For Wide open every carriage is set alight first.",
        `3. ${card("runaway_boiler")}'s damage lands, if you played it or it activated this turn.`,
        "4. Carriages set alight last turn burn up.",
        "5. The Cinders in your hand burn, and you lose health for them.",
        "6. The rest of your hand goes to your discard pile, and energy you didn't use is gone, unless something says you keep them.",
        "7. Each foe makes the move it showed.",
      ],
      rules: ["train.turn-end", "train.whistle", "train.highball"],
    }),
    row({
      id: T.later,
      name: "kept for next turn",
      kind: "term",
      forms: ["(?<=\\d )more cards? next turn", "(?<=\\d )more energy next turn", "kept for next turn"],
      short: "Cards drawn and energy given as your turn ends, or while the foes act, are there when your next turn starts.",
      page: [
        `A carriage that draws a card as you end your turn gives you one more to draw next turn, on top of your ${draws}.`,
        `Energy works the same way: 1 energy given as your turn ends makes ${eco.energy + 1} next turn.`,
        "It is so for a card you just coupled, for a Highball and for Wide open, and while the foes act.",
      ],
      rules: ["train.later", "train.turn-end"],
    }),
    row({
      id: T.energy,
      name: "energy",
      kind: "term",
      forms: ["[Ee]nergy"],
      short: `What you spend to play cards, couple them and Highball. You get ${eco.energy} each turn, and what you don't use is gone unless something says you keep it.`,
      page: [
        `Playing a card costs the number on the card. Coupling it costs the same, and never less than ${t.layFloor} unless the card says so.`,
        `A Highball costs ${t.highball}, and Wide open ${WIDE}.`,
        "A carriage costs nothing once its card is coupled.",
        `Energy a carriage gives as your turn ends is there next turn. With a coupled ${card("carry_on")}, so is what you don't use.`,
      ],
      rules: ["train.lay", "train.highball", "train.wide", "train.later"],
    }),
    row({
      id: T.deck,
      name: "deck",
      kind: "term",
      forms: ["(?<=[Yy]our )deck"],
      short: "Every card you own. Each fight starts with all of them in your draw pile, and you have them all back when it ends.",
      page: [
        `You start a run with ${STARTS_WITH}.`,
        `After a fight you can take one of ${numberWord(eco.offerSize ?? 0)} cards. The shop sells more.`,
        "The shop takes a card out for a price, and buys one at half its price, but none you started with. The engine shed at a station upgrades one.",
        "A Cinder is yours only until the fight ends.",
      ],
      rules: [],
    }),
    row({
      id: T.drawPile,
      name: "draw pile",
      kind: "term",
      forms: ["draw pile", "(?<=your next )draw(?= pile|\\b)", "(?<=you )shuffle"],
      short: "The cards you have still to draw. When it runs out, your discard pile is shuffled and becomes the new one.",
      page: [`You draw ${draws} cards at the start of each turn, one more with ${fit("mailbag")}, and hold ${numberWord(eco.handCap)} at most.`, "A card riding on your train is not in it."],
      rules: ["ash.shuffle", "train.berth", "train.coupled"],
    }),
    row({
      id: T.discard,
      name: "discard pile",
      kind: "term",
      forms: ["discard pile"],
      short: "Where cards go once they are played, and the rest of your hand as your turn ends. They come back when your draw pile runs out.",
      page: ["A carriage that is destroyed sends its card there too: you draw it again later in the fight."],
      rules: ["train.leaves"],
    }),
    row({
      id: T.extraCard,
      name: "extra card",
      kind: "keyword",
      forms: ["extra cards?"],
      short: "Any card you draw after your turn's first hand. One kept for next turn counts as you draw it, before you have it.",
      page: [`The ${draws} cards you draw as your turn starts are not extra, and neither are any more a card or a fitting adds to them, such as ${fit("mailbag")}. A card kept from last turn is not one again: it counted as it was drawn.`, "Every card a card or a carriage draws you after that is, one drawn in the pass too."],
      rules: [],
    }),
    row({
      id: T.upgraded,
      name: "upgraded",
      kind: "keyword",
      forms: ["[Uu]pgrade[sd]?", "[Uu]pgrading"],
      short: "A better version of the card, marked +. Its Play and Couple lines do more, or it costs less.",
      page: [
        "A card can be upgraded once. It stays so for the rest of the run.",
        "The engine shed at a station upgrades a card, and so do some of the people you meet by the line. Some cards are upgraded already when you are offered them.",
        `${card("tune_up")} and ${card("twice_cooked")} upgrade a card for one fight. It is marked + until the fight ends, and then it is what it was.`,
        "A carriage that works as if upgraded does what its upgraded card would, for as long as whatever makes it do so rides the train.",
      ],
      rules: [],
    }),
    // ---- hits, on you and on the train -------------------------------------------------------------------------------
    row({
      id: T.block,
      name: "Block",
      kind: "keyword",
      forms: ["Block"],
      short: "Stops damage from hits on you and on your carriages, 1 for 1. What is left is gone when your next turn starts.",
      page: [
        "A hit takes your Block first. Only what gets past it hurts. Health you lose to a card or a Cinder goes past it.",
        "It guards your carriages too. If your Block stops all of a hit on a carriage, the carriage stays on the train.",
        `It is gone when your next turn starts, just before your carriages make more in the pass. ${card("iron_hide")} keeps it, and so does ${fit("shock_absorber")}, up to what it says.`,
      ],
      rules: ["train.car-hit"],
    }),
    row({
      id: T.loose,
      // 2026-12-22: the game's one word for it since the lane of that day; it was "knocked loose".
      name: "destroyed",
      kind: "keyword",
      forms: ["[Dd]estroy(?:ed|s)?", "[Kk]nocked loose"],
      short: "The carriage is off your train, whichever way it went. Its card goes to your discard pile, unless it was hooked, uncoupled or burned up.",
      page: [
        "A carriage is destroyed when any of a hit on it gets past your Block.",
        "It is destroyed when it burns up too, when a foe hooks it or pulls it off, and when a card of yours uncouples or destroys it.",
        `Hit, the carriage soaks up as much as ${t.hold} of what gets past your Block, and you take the rest.`,
        "Its place is empty again, and its cows climb aboard the next carriage.",
        `${card("dead_mans_switch")} and ${card("powder_car")} go off when their own carriage is destroyed, whichever way it went.`,
      ],
      rules: ["train.leaves", "train.car-hit"],
    }),
    row({
      id: T.uncouple,
      name: "uncouple",
      kind: "keyword",
      forms: ["[Uu]ncouple[sd]?", "[Uu]ncoupling"],
      short: "Take a carriage off your train and put its card back in your hand. It counts as destroyed.",
      page: [
        "Its place is empty again, and you can play the card or couple it somewhere else, for its cost.",
        `With ${fit("swing_coupling")} you can couple a card on a carriage that has one, and the old card is back in your hand at once.`,
      ],
      rules: ["train.leaves"],
    }),
    row({
      id: T.front,
      name: "front carriage",
      kind: "term",
      forms: ["front carriages?"],
      short: "The first card on your train, counting from the locomotive; one you couple counts once your turn ends.",
      page: ["It activates first in every pass.", "Empty carriages don't count: with carriage 1 empty, the card on carriage 2 is your front carriage.", "Your two front carriages are the first two cards."],
      rules: ["train.run", "train.foes"],
    }),
    row({
      id: T.rear,
      name: "back carriage",
      kind: "term",
      forms: ["back carriages?", "rear(?:most)? carriages?"],
      short: "The last card on your train; one you couple counts once your turn ends. Drag, the hook and many foes go for it first.",
      page: ["The caboose behind it doesn't count, and neither do empty carriages.", "A dead carriage can be the back one, and then it takes what comes.", `So can an empty boxcar of ${fit("long_siding")}: a card that destroys your back carriage destroys the boxcar.`],
      rules: ["train.sit-out", "train.foes"],
    }),
    row({
      id: T.beside,
      name: "the carriage ahead or behind",
      kind: "term",
      // The owner's own Double Shift says "the preceding carriage" (mechanics/train/cards.ts `OWNER_WORDS`).
      forms: ["preceding carriage", "carriages? (?:right )?(?:ahead|behind)", "carriages on either side"],
      short: "The next loaded carriage on that side. Ahead is towards the locomotive, behind is towards the caboose.",
      page: ["Empty carriages between the two are passed over.", "The preceding carriage is the one ahead.", "Your front carriage has none ahead of it, and your back carriage none behind. A card that needs one does nothing there."],
      rules: ["train.run"],
    }),
    row({
      id: T.third,
      name: "third carriage",
      kind: "term",
      forms: ["third carriage"],
      short: "The third card on your train, counting from the locomotive.",
      page: ["Empty carriages don't count. With fewer than three cards on your train, it is the back one."],
      rules: ["train.foes"],
    }),
    row({
      id: T.middle,
      name: "middle carriage",
      kind: "term",
      forms: ["middle carriage"],
      short: "The card halfway along your train.",
      page: ["Empty carriages don't count. With an even number of cards on your train, it is the one of the middle two nearer the locomotive."],
      rules: ["train.foes"],
    }),
    row({
      id: T.newest,
      name: "coupled last",
      kind: "term",
      forms: ["(?<=carriage you )coupled last"],
      short: "The newest carriage on your train: the last card you coupled, this turn's too.",
      page: ["Couple two cards in a turn, and it is the second, wherever you put it."],
      rules: ["train.whistle", "train.foes"],
    }),
    row({
      id: T.hardest,
      name: "hits hardest",
      kind: "term",
      forms: ["(?<=carriage that )hits hardest", "(?<=one that )hits hardest"],
      short: "The carriage that would deal the most damage if it activated now.",
      page: [
        "It has the largest damage number over it. Point at a carriage to see its number, or press DETAILS to see them all.",
        "All its hits together count, and its cows, but not what a foe's Block takes. A hit on every foe counts once. A card you couple this turn counts too.",
        "If two deal as much, or none deals any, it is the one nearest the locomotive.",
      ],
      rules: ["train.foes"],
    }),
    row({
      id: T.blocker,
      name: "gained the most Block",
      kind: "term",
      forms: ["gained the most Block"],
      short: "The carriage that gave you the most Block the last time your train activated.",
      page: ["If two gave as much, it is the one nearer the caboose. If none gave any, it is your back carriage.", "A Highball is a pass, so it counts too."],
      rules: ["train.foes"],
    }),
    // ---- foes --------------------------------------------------------------------------------------------------------
    row({
      id: T.intent,
      name: "next move",
      kind: "term",
      forms: ["next move", "[Ii]ntents?", "(?<=foes? (?:is|are) )going for", "(?<=[Ff]oe that )goes for", "(?<=[Ff]oe )goes for"],
      short: "What a foe will do when you end your turn, shown over its head.",
      page: [
        "The number is the damage of each hit, its Strength counted in.",
        "A foe goes for a carriage to hit it, to climb aboard it, or to do something else to it. The carriage is marked on your train.",
        "Front and back are read as the foes act: a card you couple at the back is the back carriage by then.",
        "If two foes go for the same carriage and the first destroys it, the second's hit lands on you.",
        "With no such carriage, the hit lands on you.",
      ],
      rules: ["train.foes", "train.smoke"],
    }),
    row({
      id: T.ahead,
      name: "ahead",
      kind: "term",
      forms: ["[Ff]oes? ahead"],
      short: "A foe in front of your train. Most put Drag on it, so your back carriages sit out.",
      page: [
        `${listed(DRAGS)} put Drag on your train.${LIGHTS.length === 0 ? "" : ` ${listed(LIGHTS)} set${LIGHTS.length === 1 ? "s" : ""} your carriages alight.`} Their hits land on you, not on your carriages.`,
        `The models of ${inside(foe("company_town"))} stand ahead too, and in the way: your carriages hit them first. They add no Drag, and every other hit of theirs lands on your back carriage.`,
        "Drag stays until you Highball, or until no foe is left ahead or alongside.",
      ],
      rules: ["train.foes", "train.sit-out", "train.aim"],
    }),
    row({
      id: T.alongside,
      name: "alongside",
      kind: "term",
      forms: ["[Ff]oes? alongside"],
      short: "A foe riding beside your train. It goes for one of your carriages, or for you.",
      page: [`${foesAt("alongside")} ride alongside.`, "Your Block meets a hit on a carriage. If any gets past, the carriage is destroyed."],
      rules: ["train.foes", "train.car-hit"],
    }),
    row({
      id: T.aboard,
      name: "aboard",
      kind: "term",
      forms: ["[Ff]oes? (?:to climb |can climb )?aboard", "(?<=destroyed or )boarded", "(?<!They )climbs? aboard", "stands on(?= (?:it|a carriage))", "thrown off", "throw the foe off"],
      short: "A foe standing on one of your carriages. That carriage doesn't activate until you beat the foe.",
      page: [
        `${foesAt("aboard")} climb aboard, each the carriage it is going for, or the nearest one it can.`,
        "The carriage it stands on sits out every pass and every Highball, and can't be activated.",
        "Set your sight on it, and your other carriages hit it until it falls.",
        "With no carriage to stand on, it hits you. So it does once its carriage is off the train, or once you throw it off.",
        `A foe thrown off a carriage stands beside your train until it climbs aboard again. ${listed(CLIMBS_AGAIN)} climb aboard again when that move comes round, and so do some foes of Act 3. The others climb once.`,
      ],
      rules: ["train.foes", "train.sit-out", "train.aim"],
    }),
    row({
      id: T.aim,
      name: "sight",
      kind: "term",
      forms: ["(?<=[Yy]our |[Tt]he )sight(?! of)", "your train aims at"],
      short: "Your carriages hit the foe it is on. Press another foe to move it there, at any time in your turn, for nothing. Unless you set it, it goes to the foe with the least health.",
      page: [
        "It stays on that foe, turn after turn, until you move it or the foe falls.",
        "Each hit looks for its foe as it lands. When a foe falls, the next hit goes to the next one.",
        "A card you play hits the foe you aim it at, wherever the sight is.",
        "A foe in the way takes your carriages' hits first. While one stands, you can't set the sight on a foe behind it.",
      ],
      rules: ["train.aim", "train.in-the-way"],
    }),
    row({
      id: T.inWay,
      name: "in the way",
      kind: "term",
      forms: ["in the way"],
      short: "A foe in the way takes your carriages' hits before any other foe.",
      page: [
        `The models of ${inside(foe("company_town"))} stand in the way, and shield it from your carriages. So does the house it throws.`,
        "With two in the way, your carriages hit the one your sight is on, or else the one with the least health.",
        "A card you play reaches past them to the foe you aim it at.",
        "A hit on every foe lands on them all, a carriage's too.",
        "If your sight was on a foe behind them, it is on that foe again once the way is clear.",
      ],
      rules: ["train.in-the-way", "train.aim"],
    }),
    row({
      id: T.strength,
      name: "Strength",
      kind: "status",
      forms: ["Strength"],
      short: "Each of the foe's hits does that much more. It never wears off.",
      page: [`Most foes gain 1 with every move they make, and 1 more for each ${PRESS} they already have. So a long fight gets harder, and then much harder: Block alone holds for a while, not for ever.`, "The number over a foe already counts it.", `${foe("hangman")} also gains ${t.hangmanStep} for each card its hook holds, and loses that when the ${foe("hook_car")} falls.`],
      rules: [],
    }),
    row({
      id: T.flagged,
      name: "Flagged",
      kind: "status",
      forms: ["Flag(?:ged)?"],
      short: "The foe takes half again as much damage from every hit, for as many turns as it says. This turn is the first.",
      page: [
        `A hit of ${PUNCH} does ${flagged(PUNCH)}. An odd half is lost: a hit of 5 does ${flagged(5)}.`,
        "It counts for every hit: a card you play, a carriage, and a carriage that burns up.",
        "Flagged for 2 turns is this turn and the next. A turn is counted once the foes have acted.",
        "Flag the foe again, and the turns add up.",
        `${cardsWith("flag")} does it: played, to the foe you choose; coupled, to the foe your sight is on.`,
      ],
      rules: ["train.flagged"],
    }),
    row({
      id: T.rattled,
      name: "Rattled",
      kind: "status",
      forms: ["Rattle[ds]?"],
      short: "The foe's hits deal a quarter less, for as many turns as it says. This turn is the first.",
      page: [
        `Its hit of 8 does ${rattled(8)}. Anything over a whole number is lost: its hit of 10 does ${rattled(10)}.`,
        "It counts for every hit of the foe's, on you and on a carriage.",
        "The number over the foe already counts it.",
        "Rattled for 2 turns is this turn and the next. A turn is counted once the foes have acted.",
        "Rattle the foe again, and the turns add up.",
      ],
      rules: ["train.rattled"],
    }),
    row({
      id: T.hook,
      name: "hook",
      kind: "term",
      forms: ["(?<=[Tt]he )hook(?! [Cc]ar)", "hooked"],
      short: `The ${foe("hook_car")} lifts your back carriage off the train and keeps its card until you beat it.`,
      page: [
        "It takes one every other turn.",
        `Each card it holds gives ${inside(foe("hangman"))} ${t.hangmanStep} Strength.`,
        `Beat the ${foe("hook_car")} and every card it held drops into your discard pile, and ${inside(foe("hangman"))} loses the Strength those cards gave it.`,
        `Beat ${inside(foe("hangman"))} and the fight is won. The ${foe("hook_car")} goes with it, and every card on the hook is back in your deck.`,
      ],
      rules: ["train.leaves", "train.end"],
    }),
    row({
      id: T.model,
      name: "model",
      kind: "term",
      forms: ["models?"],
      short: `What ${inside(foe("company_town"))} builds out of its own health. It builds one whenever fewer than ${numberWord(t.townModels)} stand.`,
      page: [
        `The first has ${town.hp} health, and each after it ${town.step} more.`,
        "They stand in the way, so your carriages hit them before the Town. A card you play can hit the Town past them.",
        "Each costs the Town as much health as the model has, so every model you beat brings the Town nearer its fall.",
        "Each turn the Town mends those still standing, out of its own health. So what you do to a model you don't beat is done to the Town, and the model goes on hitting you.",
        `You don't have to beat them. When ${inside(foe("company_town"))} falls, they go with it. Only the house it throws has to be beaten or run into.`,
        "The Town builds none while that house is on its way or on the line.",
      ],
      rules: ["train.end", "train.in-the-way"],
    }),
    row({
      id: T.smoke,
      name: "smoke",
      kind: "term",
      forms: ["[Ss]moke"],
      short: "A foe in the smoke hides its next move. Hit it, and you see the move for the rest of your turn.",
      page: ["Any hit will do: a carriage's in the pass or a card you play."],
      rules: ["train.smoke"],
    }),
    row({
      id: T.colour,
      name: "colour",
      kind: "term",
      forms: ["colours?"],
      short: "What a card is mostly for: yellow Heat, blue damage, green cards and energy, white Block and the train, lilac Cinders and burning, pink cows.",
      page: [`${fit("pressure_gauge")} counts the colours riding on your train, a carriage that sits out included. It gives its Block and its energy once a turn.`, "A dead carriage has no colour."],
      rules: [],
    }),
    // ---- the run -----------------------------------------------------------------------------------------------------
    row({
      id: T.fitting,
      name: "fitting",
      kind: "term",
      forms: ["[Ff]ittings?"],
      short: "A part for your train that works by itself for the rest of the run.",
      page: [`A hard fight offers you ${numberWord(eco.eliteRelicOffer)}. You can take one or leave them.`, `A boss offers you ${numberWord(eco.offerSize)} of its own, bigger than the others, and most of them take something too. No shop sells one.`, "A Wreck has one there for the taking, or a better one if you go under for it.", `The shop sells ${numberWord(eco.fence.relics)}.`],
      rules: [],
    }),
    row({
      id: T.berth,
      name: "Berth",
      kind: "term",
      forms: ["(?:First-Class )?Berths?"],
      short: "A boss's fitting that starts every fight with one card of your deck coupled, free, on a carriage you chose.",
      page: ["You choose the card and one of your first three carriages when you get the Berth. If that card leaves your deck, you can choose again.", "It stands there before the first pass of every fight, and takes no card from your first hand. A Carry On and the card it brings couple before it, and take the cows in the cab.", "Once that carriage is destroyed, the Berth does no more in that fight."],
      rules: ["train.berth"],
    }),
    row({
      id: T.money,
      // 2026-12-22: the game's one word for it since the lane of that day; it was "scrip".
      name: "money",
      kind: "term",
      forms: ["[Mm]oney"],
      short: "What fights pay you and the shop takes.",
      page: [`You start a run with ${eco.startGold}.`, `A fight pays ${pays("normal")}, a hard fight ${pays("elite")} and a boss ${pays("boss")}.`, "The shop buys one card from you a visit, at half its price, but none you started with."],
      rules: ["train.sell-back"],
    }),
    row({
      id: T.pickUp,
      name: "Pick-up",
      kind: "term",
      forms: ["Pick-ups?"],
      short: "A stop where two riders wait, and you can stop for one.",
      page: [OWN ? "A rider brings one more carriage for the rest of the run, with a rule of its own for the card on it." : "A rider brings one more carriage, and helps you for the rest of the run.", "The one you leave is at the act's next Pick-up, beside another.", `A train takes ${MOST} carriages at most. Once yours is full, ${OWN ? `a rider's carriage takes the place of a plain one, and you get ${t.pickUpAtCap} money` : `a rider brings ${t.pickUpAtCap} money instead of a carriage`}. The stop on the map and each rider's ticket say so before you choose.`],
      rules: ["train.cars", "train.pick-up", "train.pick-up-cap", "train.fitting-cars"],
    }),
    row({
      id: T.rider,
      name: "rider",
      kind: "term",
      forms: ["[Rr]iders?"],
      short: OWN ? "Someone you stop for at a Pick-up. A rider brings one more carriage, with a rule of its own for the card on it." : "Someone you stop for at a Pick-up. A rider brings one more carriage, and helps you for the rest of the run.",
      page: [`Three wait along each act, two at a time. The one you leave is at the act's next Pick-up, beside the third.`, ...RIDER_KEYS.filter((k) => RIDERS[k].act < 3).map((k) => `${RIDERS[k].name.replace(/^The /, "The ")}, in Act ${RIDERS[k].act}: ${riderWords(game, k)}`)],
      rules: ["train.pick-up", "train.pick-up-cap"],
    }),
    row({
      id: T.water,
      name: "CowTrain station",
      kind: "term",
      forms: ["(CowTrain )?[Ss]tations?", "[Ww]ater tower", "[Ee]ngine shed"],
      short: `A stop where you heal ${REST} of your full health, or upgrade a card. You choose one of the two.`,
      page: [`Take on water, and you heal ${REST} of your full health.`, "Or have the engine shed upgrade a card, for the rest of the run.", `There is always one just before an act's boss. When the act ends you heal once more: ${mended(eco.bossHealMissing.regular)}, or ${eco.bossHealMissing.hard / 100}% of it on Hard.`],
      rules: [],
    }),
    row({
      id: T.shop,
      name: "Shop",
      kind: "term",
      forms: ["[Ss]hop"],
      short: `Sells ${numberWord(eco.fence.cards)} cards and ${numberWord(eco.fence.relics)} fittings, and takes one card a visit out of your deck for good, for a price.`,
      page: [`Taking a card out costs ${eco.removal.base} the first time, and ${eco.removal.step} more each time after.`, `Cards cost ${eco.cardPrice.common}, ${eco.cardPrice.uncommon} or ${eco.cardPrice.rare} by how rare they are, and fittings ${eco.relicPrice.common}, ${eco.relicPrice.uncommon} or ${eco.relicPrice.rare}. One fitting is always a common one for ${eco.fence.cheapRelic}.`],
      rules: [],
    }),
    row({
      id: T.wreck,
      name: "Wreck",
      kind: "term",
      forms: ["Wrecks?"],
      short: "A stop beside somebody's wrecked train, with no fight. Take the loose fitting, or go under for a better one.",
      page: ["You see the loose fitting before you choose. It costs nothing.", `Going under costs ${UNDER.health} health, and you choose 1 of ${UNDER.of} uncommon or rare fittings.`, "A fitting you leave can turn up again later in the run."],
      rules: ["train.wreck"],
    }),
    row({
      id: T.unknown,
      name: "Unknown",
      kind: "term",
      forms: ["Unknown(?: stops?)?"],
      short: "A stop the map doesn't name. You see what it is when you reach it, and then you choose what to do.",
      page: ["Each choice says what it asks and what it gives. You can always keep rolling, and that costs nothing.", "It is never a fight you didn't choose."],
      rules: [],
    }),
    row({
      id: T.bill,
      name: "bill of sale",
      kind: "term",
      forms: ["[Bb]ills? of sale"],
      short: "What an offer at an Unknown stop costs you. As Act 3 starts, the card it is on and a carriage are taken.",
      page: [
        "It goes on the card whose carriage has activated most so far, among those you have added to your deck. You are told which before you answer, and the map says it after.",
        "If that card leaves your deck, the bill goes to the next.",
        "You can say no, and it costs nothing.",
      ],
      rules: ["train.bill"],
    }),
    row({
      id: T.hardFight,
      name: "hard fight",
      kind: "term",
      forms: ["[Hh]ard fights?"],
      short: "A tougher fight that pays more money and a fitting.",
      page: [`It pays ${pays("elite")} money, where a plain fight pays ${pays("normal")}.`, `It offers you ${numberWord(eco.eliteRelicOffer)} fittings, and you can take one or leave them.`],
      rules: [],
    }),
    row({
      id: T.backCar,
      name: "a carriage short",
      kind: "term",
      forms: ["a carriage short", "back carriage taken"],
      short: `${HOOKED} takes your back carriage, with Buck in it. Beat that foe and the carriage comes back.`,
      page: ["Until then your train is one carriage short in every fight."],
      rules: ["train.back-car"],
    }),
    row({
      id: T.hard,
      name: "Hard",
      kind: "term",
      forms: ["Hard(?! fight)", "HARD"],
      short: `The harder way to play: tougher foes, less healing, and an ${HARD_JUNK} in your deck, a card that does nothing.`,
      page: [
        "Nearly every hit does more, and in Acts 1 and 2 the foes have more health. From Act 2 on some fights bring more foes, and some foes have a rule of their own there, which a sign on them says.",
        `On Hard you heal ${eco.healAfterCase.hard} after a fight, not ${eco.healAfterCase.regular}.`,
        `Between the acts of a Hard run you heal ${mended(eco.bossHealMissing.hard)}, not ${mended(eco.bossHealMissing.regular).replace("the health you have lost", "of it")}.`,
      ],
      rules: [],
    }),
    // ---- the run ----------------------------------------------------------------------------------------------------
    // 2026-12-22: the four a player meets on every screen between fights and the wiki in the game had no page for (its
    // hosted twin says them on its front page). None marks the bare word: "for the rest of this fight" is no rule.
    row({
      id: T.map,
      name: "map",
      kind: "term",
      forms: ["(?<=[Tt]he )map", "Day(?= \\d)"],
      short: "Where the train can go next. You take one stop a day, and the lines show which stops can come after it.",
      page: [`A row is a day, and day ${eco.daysPerAct} of an act is its boss.`, ...runLines("The map")],
      rules: [],
    }),
    row({
      id: T.fight,
      name: "fight",
      kind: "term",
      forms: ["(?<=[Aa]fter (?:a|each) )fight", "(?<=[Aa] plain )fight"],
      short: `A stop with foes. Beat them all, and you heal ${eco.healAfterCase.regular} health (${eco.healAfterCase.hard} on Hard), get ${pays("normal")} money and pick a card.`,
      page: ["The map shows where a fight's foes will be before you choose it: ahead, alongside or aboard.", ...runLines("After a fight")],
      rules: ["train.end"],
    }),
    row({
      id: T.boss,
      name: "boss",
      kind: "term",
      forms: ["[Bb]oss(?:es)?"],
      short: `The foe at the end of an act. Beat it, and the train rolls on to the next act. On the way you heal ${mended(eco.bossHealMissing.regular)}, or ${eco.bossHealMissing.hard / 100}% of it on Hard.`,
      page: [
        `${either(bossNames(1))} waits at the end of Act 1, and ${inside(either(bossNames(2)))} at the end of Act 2. Beat the last one, in Act 3, and you have won the run.`,
        ...ONE_WAITS,
        `A boss pays ${pays("boss")} money and offers you rare cards only. The last one pays nothing.`,
      ],
      rules: [],
    }),
    row({
      id: T.health,
      name: "health",
      kind: "term",
      forms: ["Health(?= \\d)"],
      short: "Yours lasts the whole run, and the run ends when it reaches 0. A foe falls when its own does.",
      page: [
        `You start a run with ${eco.maxHp}. A new fight doesn't fill it up.`,
        `You heal ${eco.healAfterCase.regular} after a fight (${eco.healAfterCase.hard} on Hard) and ${REST} of your full health at a station. Between two acts you heal ${mended(eco.bossHealMissing.regular)} (${eco.bossHealMissing.hard / 100}% of it on Hard).`,
        `Block takes a hit first. If the hit lands on a carriage, the carriage takes up to ${t.hold} of what is left, and you take the rest.`,
        `Each Cinder you still hold as your turn ends costs you ${ash.burn}.`,
      ],
      rules: [],
    }),
  ],
  questions: QUESTIONS,
  pages: PAGES,
  /**
   * The words a player brings for a page before they know the game's own (registry.ts `GameTerms.asks`). Each says its
   * page and no other.
   */
  asks: {
    [`t:${T.locomotive}`]: ["engine", "loco"],
    [`t:${T.carriage}`]: ["flatcar", "flatcars", "slot", "slots", "empty space", "how many carriages", "longer train", "room on the train", "car", "cars", "wagon", "wagons", "coach", "coaches", "coupled card", "coupled cards", "laid card", "card on the train", "cards on the train", "train full", "carriage limit", "most carriages", "max carriages", "maximum carriages", "full train", "train is full"],
    [`t:${T.pickUp}`]: ["more carriages"],
    [`t:${T.backCar}`]: ["carriage taken", "missing carriage", "carriage is missing", "fewer carriages", "one carriage fewer", "one less carriage", "lost my back carriage", "train is shorter"],
    [`t:${T.play}`]: ["play a card", "playing a card", "use a card"],
    [`t:${T.couple}`]: ["lay", "lay a card", "put a card on the train", "put on a carriage", "place a card", "take a card back", "undo a lay", "undo", "attach", "hitch", "connect", "add to the train", "hook up"],
    [`t:${T.pass}`]: ["loop", "order of carriages", "what order", "which order", "run order", "start of turn effect"],
    [`t:${T.activate}`]: ["fire", "fires", "trigger", "triggers", "triggered", "go off", "goes off", "work again", "infinite"],
    [`t:${T.repeat}`]: ["again in the same turn", "activate twice", "second activation", "retrigger"],
    [`t:${T.swap}`]: ["trade places"],
    [`t:${T.move}`]: ["move a carriage", "move my carriages", "reorder my train", "drag a carriage", "rearrange my train"],
    [`t:${T.sitOut}`]: ["did nothing", "does nothing", "not working", "stopped working", "isn't working", "didn't work", "didn't do anything", "asleep", "greyed out", "carriage not working"],
    [`t:${T.heat}`]: ["steam", "fuel", "boiler", "firebox", "number by the flame"],
    [`t:${T.drag}`]: ["slowed", "slow", "slowing", "brake", "brakes", "remove drag"],
    [`t:${T.highball}`]: ["whistle", "run again", "whole train again", "full speed", "run the train again", "lever", "extra turn", "overdrive"],
    [`t:${T.wide}`]: ["third notch", "last notch", "whole train alight", "whole train on fire", "all on fire", "all in"],
    [`t:${T.alight}`]: ["on fire", "burning", "burn up", "burns up", "burning carriage", "set on fire", "flames", "put out a fire", "burn", "put out fire"],
    [`t:${T.cows}`]: ["cow", "cows", "cow on my carriage", "cows on the train", "in the cab"],
    [`t:${T.cinder}`]: ["ash", "ashes", "junk", "junk card", "junk cards", "curse", "useless card", "unplayable", "clogged", "clogging", "poison", "get rid of cinders"],
    [`t:${T.dead}`]: ["decoy"],
    [`t:${T.energy}`]: ["mana", "action points", "energy points"],
    [`t:${T.turnStart}`]: ["hand size", "how many cards", "draw each turn", "beginning of the turn"],
    [`t:${T.turnEnd}`]: ["order of events", "turn order", "when do foes act", "when do enemies act", "after my turn", "skip a turn", "end turn"],
    [`t:${T.later}`]: ["drawn at the end of my turn", "energy at the end of my turn", "next turn's energy", "next turn's cards", "extra cards next turn"],
    [`t:${T.deck}`]: ["my cards", "all my cards", "starting deck", "starter deck", "starting cards", "deck size"],
    [`t:${T.upgraded}`]: ["make a card better", "improve a card", "better card", "plus card", "level up a card"],
    [`t:${T.extraCard}`]: ["past your hand", "cards I draw this turn"],
    [`t:${T.beside}`]: ["next carriage", "previous carriage", "carriage in front of it", "neighbour"],
    [`t:${T.hardest}`]: ["strongest carriage", "best carriage"],
    [`t:${T.blocker}`]: ["most Block", "best Block carriage"],
    [`t:${T.unknown}`]: ["event", "events", "question mark on the map", "random stop", "question mark"],
    [`t:${T.rider}`]: ["companion", "passenger", "passengers"],
    [`t:${T.drawPile}`]: ["deck runs out", "run out of cards", "reshuffle", "shuffled", "shuffle"],
    [`t:${T.block}`]: ["shield", "shields", "armor", "armour", "defend", "defense", "defence", "protect", "block damage", "protect my carriages"],
    [`t:${T.loose}`]: ["lost my card", "lost a card", "lose a carriage", "lost a carriage", "fell off", "falls off", "knocked off", "knocked loose", "knock loose", "come loose", "broken", "breaks", "car destroyed", "destroy a car", "soak", "soaks"],
    [`t:${T.uncouple}`]: ["detach", "take a carriage off", "take a car off", "remove a carriage", "take off the train", "swap a card out", "take a card off the train"],
    [`t:${T.intent}`]: ["intent", "going to do", "will it do", "telegraph", "icon over", "arrow on carriage", "what will the enemy do"],
    [`t:${T.ahead}`]: ["in front of the train", "blocking the track", "foe in front", "enemy in front"],
    [`t:${T.alongside}`]: ["beside the train", "next to the train", "riding beside"],
    [`t:${T.aboard}`]: ["boarded", "boards", "boarder", "climbed on", "climbs on", "on top of my", "standing on my", "get him off", "get off my", "enemy on my train"],
    [`t:${T.aim}`]: ["shoot", "shoot at", "target", "targets", "targeting", "who do they hit", "choose who", "attack first", "hit first", "aim", "crosshair", "cross-hair", "overkill"],
    [`t:${T.inWay}`]: ["shielded", "guarding", "protected by", "bodyguard", "can't reach", "can't hit the one behind", "taunt"],
    [`t:${T.strength}`]: ["getting stronger", "stronger", "hits harder", "hitting harder", "damage goes up", "fist", "enemy gets stronger"],
    [`t:${T.flagged}`]: ["flag", "flags", "vulnerable", "exposed", "takes more damage"],
    [`t:${T.rattled}`]: ["rattle", "rattles", "weak", "weaken", "weakened", "shaken", "hits softer", "deals less damage"],
    [`t:${T.hook}`]: ["stole my card", "steals my card", "stole my carriage", "took my card", "took my carriage", "takes my carriage", "stolen carriage"],
    [`t:${T.rear}`]: ["last carriage", "last car", "rear carriage"],
    [`t:${T.front}`]: ["first carriage", "first car"],
    [`t:${T.smoke}`]: ["hidden intent", "hidden move", "can't see what", "fog"],
    [`t:${T.colour}`]: ["color", "colors", "yellow", "blue", "green", "cream", "white", "lilac", "purple"],
    [`t:${T.fitting}`]: ["relic", "relics", "artifact", "artifacts", "trinket", "equipment", "parts"],
    [`t:${T.money}`]: ["scrip", "gold", "coins", "cash", "currency", "get paid"],
    [`t:${T.water}`]: ["heal", "healing", "health back", "recover", "campfire", "how do I heal", "rest", "smith", "where do I upgrade"],
    [`t:${T.shop}`]: ["store", "merchant", "buy", "vendor", "cash cow", "remove a card", "delete a card", "get rid of a card", "thin my deck", "sell", "sell a card", "selling", "price", "prices", "shop prices"],
    [`t:${T.wreck}`]: ["treasure", "chest", "find"],
    [`t:${T.bill}`]: ["bill", "contract", "deal", "the offer", "the Devil's offer"],
    [`t:${T.hardFight}`]: ["elite", "elites"],
    [`t:${T.hard}`]: ["difficulty", "hard mode", "harder"],
    [`t:${T.map}`]: ["chart", "route", "path", "which way", "rows", "where am I", "day"],
    [`t:${T.fight}`]: ["reward", "rewards", "prize", "what do I get", "card choice", "skip the card"],
    [`t:${T.boss}`]: ["end of the line", "end of the act", "next act", "final boss", "last boss"],
    [`t:${T.health}`]: ["hp", "life", "hit points", "die", "dying", "game over", "lose the run"],
    "u:train.end": ["win a fight", "beat a fight", "fight end", "win the fight"],
    // What a player wants a card for, on the page of the first one to look for.
    "c:headbutt": ["attack card"],
    "c:powder_car": ["aoe"],
    "c:mail_car": ["draw more cards"],
    "c:dining_car": ["more energy"],
    "c:baggage_car": ["keep my hand"],
    "c:get_off_my_train": ["kick enemy off"],
    // A foe by the short of its name, as a player asks of it. The Devil has none: the wiki keeps the last act to itself.
    "e:yard_bull": ["bull", "the bull"],
    "e:rail_gang": ["gang", "the gang"],
    "e:committee_man": ["committee"],
    "e:repo_man": ["repo man", "repo"],
    "e:brand_inspector": ["inspector", "the inspector"],
    "e:hangman": ["hangman"],
    "e:riverboat_queen": ["queen", "the queen", "riverboat", "steamboat", "boat"],
    "e:medicine_show": ["doctor", "the doctor", "sulfur", "quack", "medicine show", "bottle", "bottles"],
    "e:company_town": ["the town"],
    "e:bessemer": ["bessemer", "furnace"],
    "e:copy_works": ["copies", "the copies", "copy", "iron copy"],
    "e:town_model": ["model t", "t-bone", "t bone"],
    "e:company_house": ["the house", "thrown house", "house call"],
  },
};
