// Last Train's terms (packages/wiki/src/registry.ts): the one list its wiki's glossary and pages, the shell's marked
// words and popouts, and the ask box read. Each is a word the game's cards, fittings, foes, pages or rules say with one
// meaning; the questions a player asks about them, each answered in a line a test plays, are questions.ts.
//
// - A page is whole by itself: it says what the thing is, what it costs, when it happens and what stops it, with no other
//   page open (the owner's Mac session, ADDENDUM-11, 2026-12-22).
// - 2026-12-13, LN216 and LN217: the owner's words on his eight cards are "carriage" and "activate", so every page says
//   those. Since 2026-12-21 the whole game does: the place a card rides is a "carriage", empty or loaded, and one that
//   activates again in a turn is a "repeat" ("flatcar", "car" and "fire" are gone from its lines, and are a player's words).
// - Every number is read from the pack (`trainTuning`, `ashTuning`, the economy, the foes), never typed.
// - `makes` and `reads` are read from the cards' acts (`ACT_TERMS`, a row for every kind of act the train knows, so a new
//   one states its terms here), the fittings (`FITTING_TERMS`) and the foes' words to the train (`foeRoles`).
// - Nothing here names a foe first met in the last act: the wiki keeps those out (packages/wiki/src/ask.ts `spoilerFoe`).

import type { CardDef, EnemyDef, RelicDef } from "../../../packages/core/src/index.ts";
import { goldRange } from "../../../packages/core/src/index.ts";
import type { GameTerm, GameTerms, Ref } from "../../../packages/wiki/src/registry.ts";
import { thingNames } from "../../../packages/wiki/src/registry.ts";
import type { RoleOf, RoleReading } from "../../../packages/wiki/src/roles.ts";
import { rolesOf } from "../../../packages/wiki/src/roles.ts";
import { FITTINGS } from "../content/fittings.ts";
import { FOES, STRENGTH } from "../content/foes.ts";
import { game } from "../content/index.ts";
import type { CardKey, FittingKey, FoeKey } from "../content/keys.ts";
import { ashTuning } from "../mechanics/ash/tuning.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { cardData } from "../mechanics/train/data.ts";
import { LONG_SIDING_DRAW } from "../mechanics/train/index.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { numberWord } from "../mechanics/train/words.ts";
import type { Act, ActKind, FoeData, Hears, Tally } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";
import { runLines } from "./parts.ts";
import { QUESTIONS, STARTS_WITH } from "./questions.ts";

const GAME = "last-train";

/** Every term's id, so the readings and the rows name one list. Strength's is its status's id. */
export const T = {
  train: "train",
  locomotive: "locomotive",
  caboose: "caboose",
  carriage: "carriage",
  play: "play",
  lay: "lay",
  couple: "couple",
  pass: "pass",
  activate: "activate",
  repeat: "repeat",
  sitOut: "sit-out",
  heat: "heat",
  drag: "drag",
  highball: "highball",
  cinder: "cinder",
  ash: "ash",
  dead: "dead-carriage",
  turnStart: "start-of-turn",
  turnEnd: "end-of-turn",
  energy: "energy",
  block: "block",
  strength: STRENGTH,
  intent: "intent",
  ahead: "ahead",
  alongside: "alongside",
  aboard: "aboard",
  aim: "aim",
  loose: "knocked-loose",
  uncouple: "uncouple",
  hook: "hook",
  rear: "back-carriage",
  front: "front-carriage",
  backCar: "carriage-short",
  model: "model",
  smoke: "smoke",
  deck: "deck",
  drawPile: "draw-pile",
  discard: "discard-pile",
  pastHand: "past-your-hand",
  colour: "colour",
  fitting: "fitting",
  berth: "berth",
  scrip: "scrip",
  pickUp: "pick-up",
  water: "water",
  shop: "shop",
  find: "find",
  offer: "the-offer",
  hardFight: "hard-fight",
  hard: "hard",
  map: "map",
  fight: "fight",
  boss: "boss",
  health: "health",
} as const;
type TermId = (typeof T)[keyof typeof T];

// ---- the reading: what makes and reads each term, from the pack's data ------------------------------------------------

type Says = { readonly makes?: readonly TermId[]; readonly reads?: readonly TermId[] };
const NONE: Says = {};

/** The count a card reads, by its tally (mechanics/types.ts `Tally`). */
const TALLY_TERMS: Readonly<Record<Tally, TermId>> = { repeatsRun: T.repeat, repeatsTurn: T.repeat, drawnPast: T.pastHand, named: T.intent, cinders: T.cinder };
/** What a listening carriage hears, by what it hears (`Hears`). */
const HEARS_TERMS: Readonly<Record<Hears, readonly TermId[]>> = { carHit: [], thirdDraw: [], thirdPast: [T.pastHand], carHeat: [T.heat], lost: [T.loose] };
/** A carriage activated on top of the pass: a repeat, once it has activated this turn (mechanics/train/run.ts `fireCar`), whether a card, a bell or a highball does it. */
const ACTIVATES: Says = { makes: [T.activate, T.repeat] };

/** What one act makes and reads, by its kind (mechanics/types.ts `Act` says what each does). */
const ACT_TERMS: { readonly [K in ActKind]: (a: Extract<Act, { readonly do: K }>) => Says } = {
  hit: () => NONE,
  hitAll: () => NONE,
  hitPer: (a) => ({ reads: [TALLY_TERMS[a.per]] }),
  blast: () => ({ reads: [T.heat] }),
  ram: () => ({ reads: [T.block] }),
  block: () => ({ makes: [T.block] }),
  blockPer: (a) => ({ makes: [T.block], reads: [TALLY_TERMS[a.per]] }),
  draw: () => ({ makes: [T.pastHand] }),
  energy: () => ({ makes: [T.energy] }),
  heat: (a) => ({ makes: [T.heat], ...(a.ifAhead === undefined ? {} : { reads: [T.heat] }) }),
  doubleHeat: () => ({ makes: [T.heat], reads: [T.heat] }),
  boiler: () => ({ reads: [T.heat] }),
  spend: (a) => joined([{ reads: [T.heat] }, ...a.then.map(saysOf), ...(a.else ?? []).map(saysOf)]),
  fire: () => ACTIVATES,
  fireAll: () => ACTIVATES,
  swap: (a) => (a.fire ? ACTIVATES : NONE),
  loose: () => ({ makes: [T.loose] }),
  uncouple: (a) => joined([{ makes: [T.uncouple] }, ...(a.then ?? []).map(saysOf)]),
  highball: () => ({ makes: [T.highball, T.cinder, T.repeat], reads: [T.drag] }),
  aim: () => ({ makes: [T.aim] }),
  burn: (a) => joined([{ reads: [T.cinder, T.ash] }, ...a.each.map(saysOf), ...(a.else ?? []).map(saysOf)]),
  throw: () => ({ makes: [T.cinder, T.ash] }),
  on: (a) => joined([{ reads: HEARS_TERMS[a.hears] }, ...a.then.map(saysOf)]),
};
function saysOf(a: Act): Says {
  return (ACT_TERMS[a.do] as (x: Act) => Says)(a);
}
function joined(xs: readonly Says[]): Says {
  return { makes: xs.flatMap((x) => x.makes ?? []), reads: xs.flatMap((x) => x.reads ?? []) };
}
const rolesIn = (s: Says): RoleOf[] => [...new Set(s.makes ?? [])].map((term): RoleOf => ({ term, role: "makes" })).concat([...new Set(s.reads ?? [])].map((term) => ({ term, role: "reads" })));

/** A card's: both its lines' acts at the tier. A card that can't be played (the Cinder, Hard's Ear Tag) is a dead carriage once laid. */
function cardRoles(def: CardDef, tier: number): RoleOf[] {
  if (def.type === "junk") return rolesIn({ makes: [T.dead] });
  const d = cardData(def);
  if (d === null) throw new Error(`${def.name} carries no train data`);
  const at = tier > 0 ? 1 : 0;
  return rolesIn(joined([...d.played[at], ...d.coupled[at]].map(saysOf)));
}

/** What each fitting makes and reads (mechanics/train and mechanics/ash act each, by its key). */
const FITTING_TERMS: Readonly<Record<FittingKey, Says>> = {
  brass_bell: ACTIVATES,
  big_stack: { makes: [T.heat] },
  brass_boiler: { reads: [T.heat] },
  pressure_gauge: { makes: [T.energy], reads: [T.colour] },
  headlamp: { reads: [T.smoke, T.intent] },
  long_siding: { makes: [T.carriage] },
  swing_coupling: { makes: [T.uncouple], reads: [T.lay] },
  flying_switch: { reads: [T.lay, T.carriage] },
  berth_1: { makes: [T.berth] },
  berth_2: { makes: [T.berth] },
  berth_3: { makes: [T.berth] },
  bigger_whistle: { reads: [T.highball] },
  spark_arrestor: { reads: [T.highball, T.cinder] },
  asbestos_gloves: { reads: [T.cinder] },
  ash_pan: { makes: [T.heat], reads: [T.dead, T.cinder] },
};
const fittingRoles = (def: RelicDef): RoleOf[] => rolesIn(FITTING_TERMS[def.id as string as FittingKey] ?? NONE);

/** A foe's, from its words to the train; its Strength on itself is core's op. */
function foeRoles(def: EnemyDef): RoleOf[] {
  const words = def.pattern.actions.flatMap((a) => a.effect).flatMap((o) => (o.op === "mech" && o.id === TRAIN ? [o.ev] : []));
  const data = def.mech?.[TRAIN] as unknown as FoeData | undefined;
  return rolesIn({
    makes: [
      ...(words.includes("drag") ? [T.drag] : []),
      ...(words.includes("hook") ? [T.hook, T.strength] : []),
      ...(words.includes("pull") ? [T.loose] : []),
      ...(words.includes("town") ? [T.model] : []),
      ...(data?.smoke === true ? [T.smoke] : []),
    ],
  });
}

/** The pack read for its terms: its cards' acts, its fittings, its foes' words; core's own Block op (a foe's) makes Block. */
export const reading: RoleReading = { block: T.block, card: cardRoles, trophy: fittingRoles, foe: foeRoles };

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
/** What a rest at Water heals, as a share of full health: a third. */
const REST = Math.round(10000 / eco.restHeal) === 3 ? "a third" : `${Math.round(eco.restHeal / 100)}%`;
const mended = (bps: number): string => (bps >= 10000 ? "all the health you have lost" : `${bps / 100}% of the health you have lost`);

export const terms: GameTerms = {
  game: GAME,
  names: thingNames(game),
  terms: [
    // ---- the train --------------------------------------------------------------------------------------------------
    row({
      id: T.train,
      name: "train",
      kind: "term",
      forms: ["(?<=[Yy]our )train(?!'s hits)", "(?<=[Tt]he whole )train"],
      short: "The locomotive, then your carriages, then the caboose. You lay your cards on the carriages, and they work for you every turn.",
      page: [
        `You start a run with ${START} carriages. Each Pick-up adds one, up to ${MOST}.`,
        "At the start of each turn, after you draw, the train makes its pass: every carriage activates once, from front to back, unless a foe stands on it or Drag holds it.",
        "Every fight starts with empty carriages. The cards you coupled go back into your deck when a fight ends.",
      ],
      rules: ["train.cars", "train.run", "train.coupled"],
    }),
    row({
      id: T.locomotive,
      name: "locomotive",
      kind: "term",
      forms: ["locomotives?"],
      short: "The front of your train. It goes first in every pass, and only your fittings give it anything to do.",
      page: ["With no fitting for it, it does nothing in the pass.", "Foes never hit it. A hit lands on a carriage or on you."],
      rules: ["train.run", "train.cars"],
    }),
    row({
      id: T.caboose,
      name: "caboose",
      kind: "term",
      forms: ["caboose"],
      short: "The back of your train. It holds no card and does nothing in the pass.",
      page: ["The back carriage is the last one with a card on it, not the caboose.", "Foes never hit it. A hit lands on a carriage or on you."],
      rules: ["train.run", "train.cars"],
    }),
    row({
      id: T.carriage,
      name: "carriage",
      kind: "keyword",
      // "The hook car falls" (words.ts `drop`) names the foe, not a carriage of yours.
      forms: ["carriages?", "flatcars?", "(?<![Hh]ook )cars?"],
      short: "A place on your train for one card. Lay a card on an empty one and it couples when you end your turn. It does its Couple line then, and again in every pass.",
      page: [
        `You start a run with ${START}, numbered from the locomotive back. Each Pick-up adds one, up to ${MOST}.`,
        `${fit("long_siding")} adds ${numberWord(t.longSiding)} more, even past ${MOST}. ${fit("flying_switch")} takes one away.`,
        "A loaded carriage costs no more energy. It activates once as its card couples, then once in each pass, unless a foe stands on it or Drag holds it.",
        "The card stays on the train, and out of your draw, until the fight ends or something takes it off.",
        `Five things take one off: a hit that gets past your Block, the hook, a foe that pulls it off, a card of yours that says so, or a card you lay on it with ${fit("swing_coupling")}.`,
        "An empty carriage does nothing, takes no hits and doesn't count for Drag.",
      ],
      rules: ["train.cars", "train.lay", "train.coupled", "train.leaves", "train.run", "train.pick-up-cap"],
    }),
    // ---- what you do with a card -------------------------------------------------------------------------------------
    row({
      id: T.play,
      name: "Play",
      kind: "keyword",
      forms: ["Play(?=:| or couple| for \\d+, or couple)"],
      short: "What the card does when you use it from your hand. It happens at once, and the card goes to your discard pile.",
      page: [
        "It costs the number on the card.",
        "Its hits land on the foe you aim it at. If that foe falls before the last hit, the rest go to the foe your train would hit.",
        "The card goes to your discard pile, and you draw it again later in the fight.",
        "Play a card for what you need now. Lay it for a little every turn.",
      ],
      rules: ["train.lay", "train.aim"],
    }),
    row({
      id: T.lay,
      name: "lay",
      kind: "keyword",
      forms: ["[Ll]ays?(?! (?:\\d+ |a |more )?(?:Drag|claim))", "[Ll]aid(?! on the train)", "[Ll]aying"],
      short: `Put a card from your hand on an empty carriage. It costs the number on the card, and never less than ${t.layFloor}. It couples when you end your turn.`,
      page: [
        "Drag the card onto an empty carriage, or tap the card and then the carriage.",
        `With ${fit("swing_coupling")} you can lay a card on a loaded carriage too. It couples at once and activates when you end your turn, and the old card is back in your hand to use this turn.`,
        `Laying costs the same as playing, but never less than ${t.layFloor}: a card that costs 0 to play costs ${t.layFloor} to lay. With ${fit("flying_switch")} the card you lay nearest the locomotive each turn is free.`,
        "Until you end your turn you can take it back, and its energy with it.",
        "When you end your turn the card couples and activates, before the foes act.",
      ],
      rules: ["train.lay", "train.whistle"],
    }),
    row({
      id: T.couple,
      name: "Couple",
      kind: "keyword",
      forms: ["[Cc]ouple[sd]?", "(?<![Tt]he )[Cc]oupling"],
      short: "What the card does on a carriage. Lay it on an empty one, and it couples when you end your turn. It activates then, and in every pass after.",
      page: [
        "To couple a card, lay it on an empty carriage and end your turn.",
        "It activates once as it couples, before the foes act, then once in each pass.",
        "It rides until the fight ends or something takes it off the train. Then you can draw its card again, unless the hook holds it.",
      ],
      rules: ["train.lay", "train.whistle", "train.coupled", "train.run"],
    }),
    // ---- the carriages at work --------------------------------------------------------------------------------------
    row({
      id: T.pass,
      name: "pass",
      kind: "keyword",
      forms: ["pass(?:es)?"],
      short: "At the start of your turn, after you draw, each carriage activates once, from the front of the train to the back.",
      page: [
        "The locomotive goes first, then carriage 1, carriage 2 and so on to the last.",
        "Order matters. A carriage that makes Heat should ride ahead of the one that spends it.",
        "A carriage sits out the pass if a foe stands on it, or if Drag reaches it.",
        "A highball runs the whole train again at the end of your turn.",
      ],
      rules: ["train.run", "train.sit-out", "train.highball"],
    }),
    row({
      id: T.activate,
      name: "activate",
      kind: "keyword",
      forms: ["[Aa]ctivate[sd]?", "[Aa]ctivating", "[Aa]ctivations?", "[Ff]ire[sd]?(?! Brand)", "[Ff]iring"],
      short: "The carriage does its Couple line now. It costs no energy.",
      page: [
        "A carriage activates as you end the turn you laid it, once in each pass, and once more in a highball.",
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
      forms: ["[Rr]epeats?"],
      short: "A carriage that activates again in the same turn, whatever sets it off.",
      page: [
        `A card, ${fit("brass_bell")} and a highball can each do it. In a highball every carriage that has already activated this turn is a repeat.`,
        "The first time a carriage activates in a turn is no repeat, even when a card sets it off.",
        `${card("flywheel")} hits harder for each one.`,
      ],
      rules: ["train.again"],
    }),
    row({
      id: T.sitOut,
      name: "sit out",
      kind: "keyword",
      forms: ["[Ss]its? out", "[Ss]itting out", "sat out"],
      short: "The carriage does nothing this pass. A foe stands on it, or Drag reaches it.",
      page: [
        "Drag holds your back carriages, as many as your Drag. A highball runs past it.",
        "A foe standing on a carriage holds it in a highball too, until you beat the foe.",
        "A carriage that sits out still rides: it can be hit, and it still counts as your front or back carriage.",
        `Two cards work even then: ${card("dead_mans_switch")} goes off when it leaves the train, and a ${card("semaphore")} that has activated once goes on aiming your train.`,
      ],
      rules: ["train.sit-out", "train.highball"],
    }),
    // ---- Heat, Drag, the highball and the ash ------------------------------------------------------------------------
    row({
      id: T.heat,
      name: "Heat",
      kind: "keyword",
      forms: ["Heat"],
      short: "Steam in your boiler. Some cards make it and others spend it. It stays from turn to turn and is gone when the fight ends.",
      page: [
        "Holding it costs nothing, and there is no most.",
        "A card spends only what its line says. If you hold less, it spends none and does nothing, unless the card says what it does without.",
        "In a pass, Heat made by a carriage is there for every carriage behind it.",
        `Only ${card("runaway_boiler")} makes it hurt. On a turn you play it or it activates, you take 1 damage for every ${t.boilerEvery} Heat left at the end, once the cards you laid and any highball have run.`,
      ],
      rules: ["train.heat", "train.spend"],
    }),
    row({
      id: T.drag,
      name: "Drag",
      kind: "keyword",
      forms: ["Drag(?! (?:it|the card|a card|onto|up))"],
      short: "Your back carriages, as many as your Drag, sit out each pass. A highball clears it.",
      page: [
        "Foes put it on your train, and it adds up: with 2 Drag your last two carriages do nothing in the pass.",
        "It counts only carriages with a card on them. A dead carriage counts as one.",
        "It never wears off. A highball clears all of it, and so does beating every foe ahead and alongside.",
        "It holds the pass only. It never stops a highball, a card as it couples, or a carriage that a card you play activates.",
      ],
      rules: ["train.sit-out", "train.foes", "train.highball", "train.heat"],
    }),
    row({
      id: T.highball,
      name: "highball",
      kind: "keyword",
      forms: ["[Hh]ighball(?:s|ed|ing)?", "HIGHBALL"],
      short: `Every carriage activates again, past the Drag. The Drag is gone, and each carriage that ran throws a Cinder. HIGHBALL does it as you end your turn, for ${t.highball} energy. A card that says "Highball now" does it at once.`,
      page: [
        `Call it as you end your turn. It costs ${t.highball} energy, or ${t.biggerWhistle} with ${fit("bigger_whistle")}.`,
        "It runs after the cards you laid have coupled, and before the foes act.",
        "Every carriage activates in order, Drag or no Drag, and then all your Drag is gone. A carriage a foe stands on still sits out.",
        "Drag a foe adds after the highball, in that same turn, holds your next pass.",
        `Each carriage that ran throws one Cinder onto your next draw. ${fit("spark_arrestor")} throws ${numberWord(ash.arrestor)} fewer.`,
        `Playing ${card("open_her_up")} is a highball too: at once, for the card's own cost.`,
      ],
      rules: ["train.highball", "train.sit-out", "ash.throw"],
    }),
    row({
      id: T.cinder,
      name: "Cinder",
      kind: "keyword",
      forms: ["Cinders?"],
      short: `A dead card that lands on top of your draw pile. It can't be played. Still in your hand when you end your turn, it burns you for ${ash.burn}.`,
      page: [
        "A highball throws one for each carriage that ran, and some cards throw them too.",
        "They land at the start of your next turn, before you draw, so each one takes the place of a card.",
        `One still in your hand when you end your turn burns away, and costs you ${ash.burn} health as your next turn starts (${ash.gloves} with ${fit("asbestos_gloves")}).`,
        `You can lay one for ${t.layFloor}. It becomes a dead carriage and doesn't burn you. If a hit destroys its carriage, it goes to your discard pile and you can draw it again.`,
        `${listed((["ash_hopper", "clinkers_rake", "spark_shower"] as const).map(card))} burn Cinders in your hand for something good, and those cost you no health.`,
        "All of them are gone when the fight ends.",
      ],
      rules: ["ash.throw", "ash.burn", "ash.gone"],
    }),
    row({
      id: T.ash,
      name: "Ash",
      kind: "keyword",
      forms: ["Ash", "ash"],
      short: "What running the train hard leaves behind. It comes as Cinders: dead cards on top of your next draw.",
      page: [
        "Highballs make it, and so do a few cards.",
        "It costs you cards in your next hand, and health if you hold them. It never touches a carriage, your Heat or your Drag.",
        `Three lilac cards turn it to your good: ${listed((["ash_hopper", "clinkers_rake", "spark_shower"] as const).map(card))} burn Cinders in your hand for damage or Heat.`,
      ],
      rules: ["ash.throw", "ash.burn", "ash.apart"],
    }),
    row({
      id: T.dead,
      name: "dead carriage",
      kind: "term",
      forms: ["dead (?:carriage|car)s?"],
      short: "A carriage with a Cinder on it, or any card that can't be played. It does nothing, but it takes up the place.",
      page: [
        `It costs ${t.layFloor} to lay.`,
        "It counts as a loaded carriage for everything done to your train: Drag, the hook, a foe climbing on, and a hit it can soak up.",
        "At the back of the train it stands in for a carriage you want to keep.",
        `${fit("ash_pan")} makes ${t.ashPan} Heat each pass from every Cinder riding on your train.`,
      ],
      rules: ["train.cars", "train.sit-out", "train.car-hit"],
    }),
    // ---- the turn ----------------------------------------------------------------------------------------------------
    row({
      id: T.turnStart,
      name: "start of turn",
      kind: "term",
      forms: ["[Ss]tart of (?:your|each|the|this|a)(?: next)? turn", "(?<=[Tt]he )start of turn", "(?:next )?turn (?:starts|begins)"],
      short: `Your Block goes, Cinders burn and land, your energy fills up, you draw ${draws} cards, and the train makes its pass.`,
      page: [
        "1. The Block you have left is gone.",
        `2. Each Cinder you were holding burns you for ${ash.burn}. Then new Cinders land on top of your draw pile.`,
        `3. Your energy goes back to ${eco.energy}.`,
        `4. You draw ${draws} cards.`,
        "5. The train makes its pass, so a carriage that draws or gives energy helps you this turn.",
      ],
      rules: ["train.run", "ash.throw", "ash.burn"],
    }),
    row({
      id: T.turnEnd,
      name: "end of turn",
      kind: "term",
      forms: ["[Ee]nd of (?:your |the |this |a )?turn", "(?:[Ee]nd|ends|ending|ended) (?:your|the|this) turn", "(?<=your )turn ends"],
      short: "The cards you laid couple and activate, then the highball runs if you called one, then the foes act.",
      page: [
        "1. The cards you laid couple, then each activates once, from front to back.",
        "2. If you called a highball, the whole train runs again.",
        `3. ${card("runaway_boiler")}'s damage lands, if you played it or it activated this turn.`,
        "4. Your hand goes to your discard pile, and energy you didn't use is gone.",
        "5. Each foe does what its intent shows.",
      ],
      rules: ["train.whistle", "train.highball"],
    }),
    row({
      id: T.energy,
      name: "energy",
      kind: "term",
      forms: ["[Ee]nergy"],
      short: `What you spend to play cards, lay them and call a highball. You get ${eco.energy} each turn, and what you don't use is gone.`,
      page: [`It goes back to ${eco.energy} at the start of each turn.`, `Playing a card costs the number on the card. Laying it costs the same, and never less than ${t.layFloor}.`, `A highball costs ${t.highball}.`, "A carriage costs nothing after you have laid it."],
      rules: ["train.lay", "train.highball"],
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
        "The shop takes a card out for a price, and The Offer in Act 2 pays you for one. The engine shed at Water makes one better.",
        "A Cinder is yours only until the fight ends.",
      ],
      rules: [],
    }),
    row({
      id: T.drawPile,
      name: "draw pile",
      kind: "term",
      forms: ["draw pile", "(?<=your next )draw(?= pile|\\b)"],
      short: "The cards you have still to draw. When it runs out, your discard pile is shuffled and becomes the new one.",
      page: [`You draw ${draws} cards at the start of each turn, one fewer with ${fit("long_siding")}, and hold ${numberWord(eco.handCap)} at most.`, "Cinders and a Berth's card go on top of it, so you draw them first.", "A card riding as a carriage is not in it."],
      rules: ["ash.throw", "train.berth", "train.coupled"],
    }),
    row({
      id: T.discard,
      name: "discard pile",
      kind: "term",
      forms: ["discard pile"],
      short: "Where cards go once they are played. They come back when your draw pile runs out.",
      page: ["The rest of your hand goes there too when you end your turn.", "So does the card of a carriage that is destroyed or pulled off your train: you draw it again later in the fight."],
      rules: ["train.leaves"],
    }),
    row({
      id: T.pastHand,
      name: "past your hand",
      kind: "term",
      forms: ["past your hand"],
      short: `Cards you draw this turn after the ones you start it with. ${card("whistle_stop")} counts them.`,
      page: [`The ${draws} cards you draw as the turn starts don't count, or ${numberWord(game.content.tuning.draw - LONG_SIDING_DRAW)} with ${fit("long_siding")}.`, "Every card a card or a carriage draws you after that does."],
      rules: [],
    }),
    // ---- hits, on you and on the train -------------------------------------------------------------------------------
    row({
      id: T.block,
      name: "Block",
      kind: "keyword",
      forms: ["Block"],
      short: "Stops damage, 1 for 1, from hits on you and on your carriages. What is left is gone when your next turn starts.",
      page: [
        "A hit takes your Block first. Only what gets past it hurts.",
        "It guards your carriages too. If your Block stops all of a hit on a carriage, the carriage stays on the train.",
        "It doesn't stop a Cinder's burn.",
        "It is gone when your next turn starts, just before your carriages make more in the pass.",
      ],
      rules: ["train.car-hit"],
    }),
    row({
      id: T.loose,
      // 2026-12-22: the game's one word for it since the lane of that day; it was "knocked loose".
      name: "destroyed",
      kind: "keyword",
      forms: ["[Dd]estroy(?:s|ed)?"],
      short: "The carriage comes off your train and its card goes to your discard pile. You can draw it and lay it again.",
      page: [
        "It happens when any of a hit on the carriage gets past your Block.",
        `Playing ${card("dead_mans_switch")} destroys your back carriage too.`,
        `The carriage soaks up as much as ${t.hold} of what gets past, and you take the rest.`,
        "The carriage is empty again, and you can lay another card there.",
        `For ${card("dead_mans_switch")}'s Couple every way off the train counts as destroyed: a hit, the hook, a pull or an uncoupling.`,
      ],
      rules: ["train.car-hit", "train.leaves"],
    }),
    row({
      id: T.uncouple,
      name: "uncouple",
      kind: "keyword",
      forms: ["[Uu]ncouple[sd]?", "[Uu]ncoupling"],
      short: "Take a carriage off your train and put its card back in your hand.",
      page: ["You can play the card this turn, or lay it again, for its cost.", `With ${fit("swing_coupling")} you can lay a card on a loaded carriage. The old card is back in your hand at once.`],
      rules: ["train.leaves"],
    }),
    row({
      id: T.front,
      name: "front carriage",
      kind: "term",
      forms: ["front (?:car|carriage)s?"],
      short: "The first carriage with a card on it, counting from the locomotive.",
      page: ["It activates first in every pass.", "Empty carriages don't count. If carriage 1 is empty and carriage 2 has a card, carriage 2 is your front carriage."],
      rules: ["train.run", "train.foes"],
    }),
    row({
      id: T.rear,
      name: "back carriage",
      kind: "term",
      forms: ["(?:back|rear(?:most)?) (?:car|carriage)s?"],
      short: "The last carriage with a card on it. Drag, the hook and many foes reach for it first.",
      page: ["The caboose behind it doesn't count, and neither do empty carriages.", "A dead carriage can be the back one, and then it takes what comes."],
      rules: ["train.sit-out", "train.foes"],
    }),
    // ---- foes --------------------------------------------------------------------------------------------------------
    row({
      id: T.intent,
      name: "intent",
      kind: "term",
      forms: ["[Ii]ntents?", "(?<=foes? (?:is|are) )going for"],
      short: "What a foe will do when you end your turn.",
      page: [
        "The number is the damage of each hit, its Strength counted in.",
        "If the foe is going for a carriage, the hit lands there: your front one, your back one, or the one it stands on.",
        "Front and back are read once the cards you laid have coupled, before any foe acts. A card you lay at the back becomes your back carriage.",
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
      short: "A foe in front of your train. Most lay Drag on you, so your back carriages sit out each pass.",
      page: [
        `${foesAt("ahead")} stand ahead. They lay Drag, and their hits land on you, not on your carriages.`,
        `The models of ${inside(foe("company_town"))} stand ahead too. They add no Drag, and every other hit of theirs lands on your back carriage.`,
        "Your carriages hit a foe ahead before one alongside.",
        "Drag stays until you highball, or until no foe is left ahead or alongside.",
      ],
      rules: ["train.foes", "train.sit-out", "train.aim"],
    }),
    row({
      id: T.alongside,
      name: "alongside",
      kind: "term",
      forms: ["[Ff]oes? alongside"],
      short: "A foe riding beside your train. It goes for one of your carriages, or for you.",
      page: [`${foesAt("alongside")} ride alongside.`, "Your Block meets a hit on a carriage. If any gets past, the carriage is destroyed.", "Your carriages reach it after a foe on a carriage and a foe ahead."],
      rules: ["train.foes", "train.car-hit", "train.aim"],
    }),
    row({
      id: T.aboard,
      name: "aboard",
      kind: "term",
      forms: ["[Ff]oes? aboard", "climbs (?:onto|on)(?= your)", "stands on(?= (?:it|a car|a carriage))"],
      short: "A foe that climbs onto one of your carriages. That carriage does nothing until you beat the foe.",
      page: [
        `${foesAt("aboard")} climb aboard. The first move of each is the climb, onto the carriage it is going for or the one nearest it. It never climbs again.`,
        "The carriage it stands on sits out every pass and every highball, and can't be activated.",
        "Your carriages hit a foe standing on a carriage before any other.",
        "With no carriage to climb onto, it hits you. It also hits you once you take its carriage off the train.",
      ],
      rules: ["train.foes", "train.sit-out", "train.aim"],
    }),
    row({
      id: T.aim,
      name: "aim",
      kind: "term",
      forms: ["(?:[Tt]he|[Yy]our) train's hits", "[Yy]our (?:cars|carriages)' hits"],
      short: "Your carriages choose their own target: first a foe standing on a carriage, then a foe ahead, then one alongside.",
      page: [
        "A card you play hits the foe you aim it at. Only carriages choose for themselves.",
        "With foes on two carriages, they hit the one nearest the locomotive. A foe aboard with no carriage under it comes last.",
        `${card("semaphore")} changes it. Played, your train hits the foe you chose until it falls. Coupled, it hits the foe with the least health.`,
        "They choose again for each hit. When a foe falls, the next hit goes to the next foe.",
      ],
      rules: ["train.aim"],
    }),
    row({
      id: T.strength,
      name: "Strength",
      kind: "status",
      forms: ["Strength"],
      short: "Each of the foe's hits does that much more. It never wears off.",
      page: ["Most foes gain 1 with every move they make, so a long fight gets harder.", "The number in a foe's intent already counts it.", `${foe("hangman")} also gains ${t.hangmanStep} for each card its hook holds, and loses that when the ${foe("hook_car")} falls.`],
      rules: [],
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
        "You can't win the fight without beating it, so you never lose a card for good.",
      ],
      rules: ["train.leaves", "train.end"],
    }),
    row({
      id: T.model,
      name: "model",
      kind: "term",
      forms: ["models?"],
      short: `What ${inside(foe("company_town"))} builds. It builds one whenever fewer than ${numberWord(t.townModels)} stand, and each is tougher than the last.`,
      page: [
        `The first has ${town.hp} health, and each after it ${town.step} more.`,
        "They stand ahead, so your carriages hit them before the Town.",
        `With ${numberWord(t.townModels)} standing, the Town shells you and your back carriage for ${town.shell} each instead.`,
        `You don't have to beat them. When ${inside(foe("company_town"))} falls, the fight is won.`,
      ],
      rules: ["train.end"],
    }),
    row({
      id: T.smoke,
      name: "smoke",
      kind: "term",
      forms: ["[Ss]moke"],
      short: "You can't see what a foe in the smoke will do until something hits it this turn.",
      page: ["Any hit will do: a carriage's in the pass or a card you play.", `With ${fit("headlamp")} you always see it.`],
      rules: ["train.smoke"],
    }),
    row({
      id: T.colour,
      name: "colour",
      kind: "term",
      forms: ["colours?"],
      short: "A card's colour says what it is for. Yellow makes Heat, blue hits, green brings cards and energy, cream guards you or works the train, and lilac deals in Cinders.",
      page: [`${fit("pressure_gauge")} counts the colours riding on your train, a carriage that sits out included.`, "A dead carriage has no colour."],
      rules: [],
    }),
    // ---- the run -----------------------------------------------------------------------------------------------------
    row({
      id: T.fitting,
      name: "fitting",
      kind: "term",
      forms: ["[Ff]ittings?"],
      short: "A part for your train that works by itself for the rest of the run.",
      page: [`A hard fight and a Find each offer you ${numberWord(eco.eliteRelicOffer)}, and you take one.`, `The shop sells ${numberWord(eco.fence.relics)}.`],
      rules: [],
    }),
    row({
      id: T.berth,
      name: "Berth",
      kind: "term",
      forms: ["Berths?"],
      short: "A fitting that couples one card of your deck on its carriage, free, at the start of every fight.",
      page: ["You choose the card when you get the Berth. If that card leaves your deck, you can choose another.", "It starts each fight on top of your draw pile. You draw it, and it couples free before the first pass.", "It is one of the first cards you draw, so your first hand has one fewer to play."],
      rules: ["train.berth"],
    }),
    row({
      id: T.scrip,
      // 2026-12-22: the game's one word for it since the lane of that day; only the Cash Cow still says "scrip".
      name: "money",
      kind: "term",
      forms: ["[Mm]oney", "[Ss]crip"],
      short: "Fights pay it, and the shop takes it. The Cash Cow calls it scrip.",
      page: [`You start a run with ${eco.startGold}.`, `A fight pays ${pays("normal")}, a hard fight ${pays("elite")} and a boss ${pays("boss")}.`, "The Offer buys a card from you, once, in Act 2."],
      rules: ["train.offer"],
    }),
    row({
      id: T.pickUp,
      name: "Pick-up",
      kind: "term",
      forms: ["Pick-ups?"],
      short: "A stop where riders climb aboard with a carriage of their own. Your train is one carriage longer for the rest of the run.",
      page: [`Your train takes ${MOST} carriages at most. At ${MOST}, the riders pay you ${t.pickUpAtCap} money instead.`],
      rules: ["train.cars", "train.pick-up-cap"],
    }),
    row({
      id: T.water,
      name: "Water",
      kind: "term",
      forms: ["Water(?: tower)?", "water tower", "[Ee]ngine shed"],
      short: `A stop where you heal ${REST} of your full health, or make one card better. You choose one of the two.`,
      page: [`Take on water, and you heal ${REST} of your full health.`, "Or work on a card in the engine shed, and it is better for the rest of the run.", "There is always one just before an act's boss."],
      rules: [],
    }),
    row({
      id: T.shop,
      name: "Shop",
      kind: "term",
      forms: ["[Ss]hop"],
      short: `Sells ${numberWord(eco.fence.cards)} cards and ${numberWord(eco.fence.relics)} fittings, and takes a card out of your deck for good, for a price.`,
      page: [`Taking a card out costs ${eco.removal.base} the first time, and ${eco.removal.step} more each time after. The shop takes one a visit.`, `Cards cost ${eco.cardPrice.common}, ${eco.cardPrice.uncommon} or ${eco.cardPrice.rare} by how rare they are, and fittings ${eco.relicPrice.common}, ${eco.relicPrice.uncommon} or ${eco.relicPrice.rare}.`],
      rules: [],
    }),
    row({
      id: T.find,
      name: "Find",
      kind: "term",
      forms: ["Find(?=,|\\.| stop| each| offers|s)", "Finds"],
      short: "A stop with two fittings and no fight. Take one, or leave both.",
      page: ["A fitting you leave can turn up again later in the run."],
      rules: [],
    }),
    row({
      id: T.offer,
      name: "The Offer",
      kind: "term",
      forms: ["The Offer"],
      short: "A stop in Act 2 that buys one card from your deck for what the shop would ask for it.",
      page: [
        `A starter or common card brings ${eco.cardPrice.common} money, an uncommon one ${eco.cardPrice.uncommon} and a rare one ${eco.cardPrice.rare}.`,
        "The card is gone for the rest of the run. You can sell none and roll on.",
        "The map shows it as Unknown until you reach it.",
      ],
      rules: ["train.offer"],
    }),
    row({
      id: T.hardFight,
      name: "hard fight",
      kind: "term",
      forms: ["[Hh]ard fights?"],
      short: "A tougher fight that pays more money and a fitting. Acts 1 and 3 have them.",
      page: [`It pays ${pays("elite")} money, where a plain fight pays ${pays("normal")}.`, `It offers you ${numberWord(eco.eliteRelicOffer)} fittings, and you can take one or leave them.`],
      rules: [],
    }),
    row({
      id: T.backCar,
      name: "a carriage short",
      kind: "term",
      forms: ["a carriage short"],
      short: `Late in Act 1 ${inside(foe("hangman"))} takes one carriage off your train. Beat that foe and the carriage comes back.`,
      page: ["Until then your train has room for one carriage fewer in every fight.", "None of your cards go with it."],
      rules: ["train.back-car"],
    }),
    row({
      id: T.hard,
      name: "Hard",
      kind: "term",
      forms: ["Hard(?! fight)", "HARD"],
      short: `The harder way to play: tougher bosses and hard fights, less healing, and an ${game.content.cards[game.content.hardJunk]!.name} in your deck.`,
      page: [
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
      short: "Where the train can go next. You take one stop a day, and the lines from it show which stops you can take after it.",
      page: [`A row is a day, and day ${eco.daysPerAct} of an act is its boss.`, ...runLines("The map")],
      rules: [],
    }),
    row({
      id: T.fight,
      name: "fight",
      kind: "term",
      forms: ["(?<=[Aa]fter (?:a|each) )fight", "(?<=[Aa] plain )fight"],
      short: `A stop with foes. Beat them all, and you heal ${eco.healAfterCase.regular} health, get ${pays("normal")} money and pick a card.`,
      page: ["The map shows where a fight's foes will be before you choose it: ahead, alongside or aboard.", ...runLines("After a fight")],
      rules: ["train.end"],
    }),
    row({
      id: T.boss,
      name: "boss",
      kind: "term",
      forms: ["[Bb]oss(?:es)?"],
      short: "The foe at the end of an act. Beat it, and the train rolls on to the next act.",
      page: [
        `${foe("hangman")} waits at the end of Act 1, and ${inside(foe("company_town"))} at the end of Act 2. Beat the last one, in Act 3, and you have won the run.`,
        `A boss pays ${pays("boss")} money and offers you rare cards only. The last one pays nothing.`,
        `After it you heal ${mended(eco.bossHealMissing.regular)}.`,
        `On Hard a boss has ${(eco.hard.eliteBossHp - 10000) / 100}% more health.`,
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
        `You heal ${eco.healAfterCase.regular} after a fight, ${REST} of your full health at Water, and ${mended(eco.bossHealMissing.regular)} after a boss.`,
        `Block takes a hit first. If the hit is on a carriage, the carriage takes up to ${t.hold} of what is left, and you take the rest.`,
        `Each Cinder you still hold when you end your turn costs you ${ash.burn}.`,
      ],
      rules: [],
    }),
  ],
  questions: QUESTIONS,
  /**
   * The words a player brings for a page before they know the game's own (registry.ts `GameTerms.asks`). Each says its
   * page and no other.
   */
  asks: {
    [`t:${T.locomotive}`]: ["engine", "loco"],
    [`t:${T.carriage}`]: ["slot", "slots", "empty space", "how many carriages", "longer train", "room on the train", "free flatcar", "car", "cars", "wagon", "wagons", "coach", "coaches", "coupled card", "coupled cards", "laid card", "card on the train", "cards on the train"],
    [`t:${T.play}`]: ["play a card", "playing a card", "use a card"],
    [`t:${T.lay}`]: ["put a card on the train", "put on a carriage", "place a card", "take a card back", "undo a lay"],
    [`t:${T.couple}`]: ["attach", "hitch", "connect", "add to the train", "hook up"],
    [`t:${T.pass}`]: ["loop", "order of carriages", "what order", "which order", "run order"],
    [`t:${T.activate}`]: ["fire", "fires", "trigger", "triggers", "triggered", "go off", "goes off", "work again"],
    [`t:${T.sitOut}`]: ["did nothing", "does nothing", "not working", "stopped working", "isn't working", "didn't work", "didn't do anything", "asleep", "greyed out"],
    [`t:${T.heat}`]: ["steam", "fuel", "boiler", "firebox"],
    [`t:${T.drag}`]: ["slowed", "slow", "slowing", "brake", "brakes"],
    [`t:${T.highball}`]: ["whistle", "run again", "whole train again", "full speed", "run the train again"],
    [`t:${T.cinder}`]: ["junk", "junk card", "junk cards", "curse", "useless card", "unplayable", "clogged", "clogging"],
    [`t:${T.energy}`]: ["mana", "action points", "energy points"],
    [`t:${T.turnStart}`]: ["hand size", "how many cards", "draw each turn", "beginning of the turn"],
    [`t:${T.turnEnd}`]: ["order of events", "turn order", "when do foes act", "when do enemies act", "after my turn"],
    [`t:${T.deck}`]: ["my cards", "all my cards", "starting deck", "starter deck", "starting cards", "deck size"],
    [`t:${T.drawPile}`]: ["deck runs out", "run out of cards", "reshuffle", "shuffled", "shuffle"],
    [`t:${T.block}`]: ["shield", "shields", "armor", "armour", "defend", "defense", "defence", "protect", "block damage"],
    [`t:${T.loose}`]: ["knocked loose", "knock loose", "come loose", "lost my card", "lost a card", "lose a carriage", "lost a carriage", "fell off", "falls off", "knocked off", "broken", "breaks", "car destroyed", "destroy a car", "soak", "soaks"],
    [`t:${T.uncouple}`]: ["detach", "take a carriage off", "take a car off", "remove a carriage", "take off the train", "move a carriage", "swap a card out"],
    [`t:${T.intent}`]: ["next move", "going to do", "will it do", "telegraph", "icon over"],
    [`t:${T.ahead}`]: ["in front of the train", "blocking the track", "foe in front", "enemy in front"],
    [`t:${T.alongside}`]: ["beside the train", "next to the train", "riding beside"],
    [`t:${T.aboard}`]: ["boarded", "boards", "boarder", "climbed on", "climbs on", "on top of my", "standing on my", "get him off", "get off my"],
    [`t:${T.aim}`]: ["shoot", "shoot at", "target", "targets", "targeting", "who do they hit", "choose who", "attack first", "hit first"],
    [`t:${T.strength}`]: ["getting stronger", "stronger", "hits harder", "hitting harder", "damage goes up"],
    [`t:${T.hook}`]: ["stole my card", "steals my card", "stole my carriage", "took my card", "took my carriage", "takes my carriage"],
    [`t:${T.rear}`]: ["last carriage", "last car"],
    [`t:${T.backCar}`]: ["lost a carriage for good", "one carriage fewer", "missing carriage"],
    [`t:${T.front}`]: ["first carriage", "first car"],
    [`t:${T.smoke}`]: ["hidden intent", "can't see what", "question mark", "fog"],
    [`t:${T.colour}`]: ["color", "colors", "yellow", "blue", "green", "cream", "white", "lilac", "purple"],
    [`t:${T.fitting}`]: ["relic", "relics", "artifact", "artifacts", "trinket", "equipment", "parts"],
    [`t:${T.scrip}`]: ["gold", "coins", "cash", "currency", "get paid"],
    [`t:${T.water}`]: ["heal", "healing", "health back", "recover", "upgrade", "upgrades", "upgrading", "make a card better", "improve a card", "campfire"],
    [`t:${T.shop}`]: ["store", "merchant", "buy", "vendor", "cash cow", "remove a card", "delete a card", "get rid of a card", "thin my deck"],
    [`t:${T.find}`]: ["treasure", "chest"],
    [`t:${T.offer}`]: ["sell", "sell a card", "selling"],
    [`t:${T.hardFight}`]: ["elite", "elites"],
    [`t:${T.hard}`]: ["difficulty", "hard mode", "harder"],
    [`t:${T.map}`]: ["chart", "route", "path", "which way", "rows", "where am I", "day"],
    [`t:${T.fight}`]: ["reward", "rewards", "prize", "what do I get", "card choice", "skip the card"],
    [`t:${T.boss}`]: ["end of the line", "end of the act", "next act", "final boss", "last boss"],
    [`t:${T.health}`]: ["hp", "life", "hit points", "die", "dying", "game over", "lose the run"],
    "u:train.end": ["win a fight", "beat a fight", "fight end", "win the fight"],
    // A foe by the short of its name, as a player asks of it. The Devil has none: the wiki keeps the last act to itself.
    "e:yard_bull": ["bull", "the bull"],
    "e:rail_gang": ["gang", "the gang"],
    "e:committee_man": ["committee"],
    "e:repo_man": ["repo man", "repo"],
    "e:brand_inspector": ["inspector", "the inspector"],
    "e:hangman": ["hangman"],
    "e:company_town": ["the town"],
    "e:town_model": ["model t", "t-bone", "t bone"],
  },
};
