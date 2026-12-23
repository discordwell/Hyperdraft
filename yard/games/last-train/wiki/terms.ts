// Last Train's terms (packages/wiki/src/registry.ts): the one list its wiki's glossary and pages, the shell's marked
// words and popouts, and the ask box read. Each is a word the game's cards, fittings, foes, pages or rules say with one
// meaning; the questions a player asks about them, each answered in a line a test plays, are questions.ts.
//
// - A page is whole by itself: it says what the thing is in plain words first, then what it costs, when it happens and
//   what stops it, with no other page open (the owner's Mac session, ADDENDUM-11, 2026-12-22).
// - 2026-12-13, LN216 and LN217: the owner's words on his eight cards are "carriage" and "activate", so every page says
//   those. A place on the train with no card is an "empty carriage" (the id `flatcar`, which the client links).
// - Every number is read from the pack (`trainTuning`, `ashTuning`, the economy, the foes, the cards), never typed.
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
import { FOES, PRESS, STRENGTH } from "../content/foes.ts";
import { game } from "../content/index.ts";
import type { CardKey, FittingKey, FoeKey } from "../content/keys.ts";
import { ashTuning } from "../mechanics/ash/tuning.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { cardData, flatActs } from "../mechanics/train/data.ts";
import { LONG_SIDING_DRAW } from "../mechanics/train/index.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { numberWord } from "../mechanics/train/words.ts";
import type { Act, ActKind, Cond, FoeData, Hears, Tally } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";
import { runLines } from "./parts.ts";
import { QUESTIONS, STARTS_WITH } from "./questions.ts";

const GAME = "last-train";

/** Every term's id, so the readings and the rows name one list. A status's is the status's id: Strength's, and Flagged's. */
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
  wide: "wide-open",
  alight: "alight",
  cows: "cows-aboard",
  cinder: "cinder",
  ash: "ash",
  dead: "dead-carriage",
  turnStart: "start-of-turn",
  turnEnd: "end-of-turn",
  energy: "energy",
  block: "block",
  strength: STRENGTH,
  flagged: "exposed",
  later: "next-turn",
  intent: "intent",
  ahead: "ahead",
  alongside: "alongside",
  aboard: "aboard",
  aim: "aim",
  inWay: "in-the-way",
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
  money: "money",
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
const TALLY_TERMS: Readonly<Record<Tally, TermId>> = {
  repeatsRun: T.repeat,
  repeatsTurn: T.repeat,
  drawnPast: T.pastHand,
  named: T.intent,
  cinders: T.cinder,
  cardsPlayed: T.play,
  heatCars: T.heat,
  heatRun: T.heat,
  hitCars: T.pass,
};
/** What a listening carriage hears, by what it hears (`Hears`). */
const HEARS_TERMS: Readonly<Record<Hears, readonly TermId[]>> = {
  carHit: [],
  thirdDraw: [],
  thirdPast: [T.pastHand],
  carHeat: [T.heat],
  lost: [T.loose],
  cardPlayed: [T.play],
  burned: [T.cinder],
  stopped: [T.block],
};
/** What an "if" reads of the train. */
const COND_TERMS: Readonly<Record<Cond["is"], TermId>> = { heat: T.heat, repeated: T.repeat };
/** A carriage activated by a card: a repeat (Flywheel counts it). */
const ACTIVATES: Says = { makes: [T.activate, T.repeat] };

/** What one act makes and reads, by its kind (mechanics/types.ts `Act` says what each does). */
const ACT_TERMS: { readonly [K in ActKind]: (a: Extract<Act, { readonly do: K }>) => Says } = {
  hit: (a) => joined((a.fells ?? []).map(saysOf)),
  hitAll: () => NONE,
  hitPer: (a) => ({ reads: [TALLY_TERMS[a.per]] }),
  blast: () => ({ reads: [T.heat] }),
  ram: () => ({ reads: [T.block] }),
  block: () => ({ makes: [T.block] }),
  blockPer: (a) => ({ makes: [T.block], reads: [TALLY_TERMS[a.per]] }),
  flag: () => ({ makes: [T.flagged] }),
  draw: () => ({ makes: [T.pastHand] }),
  drawPer: (a) => ({ makes: [T.pastHand], reads: [TALLY_TERMS[a.per]] }),
  energy: () => ({ makes: [T.energy] }),
  heat: (a) => ({ makes: [T.heat], ...(a.ifAhead === undefined ? {} : { reads: [T.heat] }) }),
  heatPer: (a) => ({ makes: [T.heat], reads: [TALLY_TERMS[a.per]] }),
  doubleHeat: () => ({ makes: [T.heat], reads: [T.heat] }),
  boiler: () => ({ reads: [T.heat] }),
  spend: (a) => joined([{ reads: [T.heat] }, ...a.then.map(saysOf), ...(a.else ?? []).map(saysOf)]),
  fire: () => ACTIVATES,
  fireAll: () => ACTIVATES,
  swap: (a) => (a.fire ? ACTIVATES : NONE),
  again: () => ACTIVATES,
  loose: () => ({ makes: [T.loose] }),
  uncouple: (a) => joined([{ makes: [T.uncouple, T.loose] }, ...(a.then ?? []).map(saysOf)]),
  highball: () => ({ makes: [T.highball, T.cinder], reads: [T.drag] }),
  cows: () => ({ makes: [T.cows] }),
  light: () => ({ makes: [T.alight] }),
  burn: (a) => joined([{ reads: [T.cinder, T.ash] }, ...a.each.map(saysOf), ...(a.else ?? []).map(saysOf)]),
  throw: () => ({ makes: [T.cinder, T.ash] }),
  if: (a) => joined([{ reads: [COND_TERMS[a.when.is]] }, ...a.then.map(saysOf), ...(a.else ?? []).map(saysOf)]),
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
  bigger_whistle: { reads: [T.highball, T.wide] },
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
      ...(words.includes("hook") ? [T.hook, T.loose, T.strength] : []),
      ...(words.includes("pull") ? [T.loose] : []),
      ...(words.includes("town") ? [T.model] : []),
      ...(words.some((w) => w.startsWith("light:")) ? [T.alight] : []),
      ...(data?.inWay === true ? [T.inWay] : []),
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

/** The cards with an act of one of these kinds on either line, but those that only answer to one. */
const cardsWith = (...kinds: readonly ActKind[]): string => listed(Object.values(KINDS).filter((k) => [...k.played[0], ...k.coupled[0]].flatMap((a) => flatActs([a])).some((a) => kinds.includes(a.do))).map((k) => k.name));
/** The foes met before the last act with a word to the train that starts so. */
const foesThat = (word: string): readonly string[] => Object.values(FOES).filter((f) => f.act < 3 && [...(f.first === undefined ? [] : [f.first]), ...f.cycle].some((m) => m.does.some((d) => "train" in d && d.train.startsWith(word)))).map((f) => f.name);
const DRAGS = foesThat("drag");
const LIGHTS = foesThat("light:");
/** The first hit a line prints, and how many times it lands. */
const hitOf = (k: CardKey, face: "played" | "coupled"): { readonly n: number; readonly times: number } => {
  const a = flatActs(KINDS[k][face][0]).find((x) => x.do === "hit");
  if (a?.do !== "hit") throw new Error(`wiki/terms.ts: ${k}'s ${face} line has no hit`);
  return { n: a.n, times: a.times ?? 1 };
};
const SHOT = hitOf("buckshot", "coupled");
const PUNCH = hitOf("headbutt", "played").n;
/** A hit on a Flagged foe: half again as much, the odd half lost (core's `takesMore`). */
const flagged = (n: number): number => Math.floor(n * 1.5);
const HARD_JUNK = game.content.cards[game.content.hardJunk]!.name;
const WIDE = t.highball + t.wideOpen;
/** What a Highball costs, and Wide open, with and without Bigger Whistle. */
const LEVER = { highball: `${t.highball} energy, or ${t.biggerWhistle} with ${fit("bigger_whistle")}`, wide: `${WIDE} energy, or ${t.biggerWhistle + t.wideOpen} with ${fit("bigger_whistle")}` };

export const terms: GameTerms = {
  game: GAME,
  names: thingNames(game),
  terms: [
    // ---- the train --------------------------------------------------------------------------------------------------
    row({
      id: T.train,
      name: "train",
      kind: "term",
      forms: ["(?<=[Yy]our )train", "(?<=[Tt]he whole )train", "(?<=[Yy]our whole )train"],
      short: "The locomotive, then your carriages, then the caboose. Each carriage takes one card.",
      page: [
        `You start a run with ${START} empty carriages. Each Pick-up adds one, up to ${MOST}.`,
        "At the start of each turn, after you draw, the train makes its pass: every carriage with a card on it activates, from front to back, unless a foe stands on it or Drag holds it.",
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
      page: ["With no fitting for it, it does nothing in the pass.", "Foes never hit it. A hit lands on a carriage or on you.", "Its cab holds any cows that have no carriage to stand on, until you couple a card."],
      rules: ["train.run", "train.cars"],
    }),
    row({
      id: T.caboose,
      name: "caboose",
      kind: "term",
      forms: ["caboose"],
      short: "The back of your train. It holds no card and does nothing in the pass.",
      page: ["Your back carriage is the last card on the train, not the caboose.", "Foes never hit it. A hit lands on a carriage or on you."],
      rules: ["train.run", "train.cars"],
    }),
    row({
      id: T.carriage,
      name: "carriage",
      kind: "keyword",
      forms: ["carriages?"],
      short: "A place on your train for one card. Lay a card on an empty one and it couples when you end your turn. It does its Couple line then, and again in every pass.",
      page: [
        `You start a run with ${START}, numbered from the locomotive back. Each Pick-up adds one, up to ${MOST}.`,
        `${fit("long_siding")} adds ${numberWord(t.longSiding)} more, even past ${MOST}. ${fit("flying_switch")} takes one away.`,
        "A loaded carriage costs no more energy. It activates once as its card couples, then once in each pass, unless a foe stands on it or Drag holds it.",
        "The card stays on the train, and out of your draw, until the fight ends or its carriage is destroyed.",
        "It is destroyed when any of a hit on it gets past your Block, when it burns up, when a foe hooks it or pulls it off, or when a card of yours takes it off.",
        "Cows can climb aboard a carriage and make its damage and Block bigger. Set alight, it activates twice in each pass, and then it burns up.",
        "An empty carriage does nothing, takes no hits and doesn't count for Drag.",
      ],
      rules: ["train.cars", "train.lay", "train.coupled", "train.leaves", "train.run", "train.pick-up-cap"],
    }),
    // ---- what you do with a card -------------------------------------------------------------------------------------
    row({
      id: T.play,
      name: "Play",
      kind: "keyword",
      forms: ["Play(?=:| or couple)"],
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
        `Laying costs the same as playing, but never less than ${t.layFloor}: a card that costs 0 to play costs ${t.layFloor} to lay. With ${fit("flying_switch")} the card you lay nearest the locomotive each turn is free.`,
        "Until you end your turn you can take it back, and its energy with it.",
        "When you end your turn the card couples and activates at once.",
        `With ${fit("swing_coupling")} you can also lay a card on a carriage that has one. It couples there at once, and the old card is back in your hand.`,
      ],
      rules: ["train.lay", "train.whistle"],
    }),
    row({
      id: T.couple,
      name: "Couple",
      kind: "keyword",
      forms: ["[Cc]ouple[sd]?", "(?<![Tt]he )[Cc]oupling"],
      short: "What the card does as a carriage. Lay it on an empty carriage, and it couples when you end your turn. It activates then, and in every pass after.",
      page: [
        "To couple a card, lay it on an empty carriage and end your turn.",
        "It activates once as it couples, before the foes act, then once in each pass.",
        "It rides until the fight ends or its carriage is destroyed. Then you can draw its card again, unless the hook holds it.",
      ],
      rules: ["train.lay", "train.whistle", "train.coupled", "train.run"],
    }),
    // ---- the carriages at work --------------------------------------------------------------------------------------
    row({
      id: T.pass,
      name: "pass",
      kind: "keyword",
      forms: ["pass(?:es)?"],
      short: "At the start of your turn, after you draw, each carriage activates, from the front of the train to the back.",
      page: [
        "The locomotive goes first, then carriage 1, carriage 2 and so on to the last.",
        "Order matters. A carriage that makes Heat should ride ahead of the one that spends it.",
        "A carriage sits out the pass if a foe stands on it, or if Drag reaches it. An alight carriage activates twice.",
        "A Highball makes one more pass as you end your turn, and so does Wide open.",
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
        "A carriage activates as it couples, once in each pass, and once more in a Highball. An alight one activates twice in a pass.",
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
      short: "A carriage activating again in the same turn, whatever set it off.",
      page: [
        `A card can do it, or ${fit("brass_bell")}, or a Highball. So can being alight.`,
        "The first time a carriage activates in a turn is no repeat. Every time after that is one.",
        "A turn starts with its pass. So a carriage that activated in the pass repeats in a Highball that same turn.",
        `${card("flywheel")} hits harder for each repeat this turn. ${card("trip_hammer")}, played, hits twice if there has been one.`,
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
        "Drag holds your back carriages, as many as your Drag. A Highball runs past it.",
        "A foe standing on a carriage holds it in a Highball too, until you beat the foe.",
        "A carriage that sits out still rides: it can be hit, and it still counts as your front or back carriage.",
        `${card("dead_mans_switch")} and ${card("powder_car")} work even then: each goes off when its carriage is destroyed.`,
      ],
      rules: ["train.sit-out", "train.highball"],
    }),
    // ---- Heat, Drag, the lever and the ash ---------------------------------------------------------------------------
    row({
      id: T.heat,
      name: "Heat",
      kind: "keyword",
      forms: ["Heat"],
      short: "Steam in your boiler. Some cards make it and others spend it. It stays from turn to turn and is gone when the fight ends.",
      page: [
        "Holding it costs nothing, and there is no most.",
        "A card that asks for a number of Heat spends all of it or none. If you have less, it does nothing, unless the card says what it does without.",
        "In a pass, Heat made by a carriage is there for every carriage behind it.",
        `Only ${card("runaway_boiler")} makes it hurt. On a turn you play it or it activates, you take 1 damage for every ${t.boilerEvery} Heat left at the end, once the cards you laid and any Highball have run.`,
      ],
      rules: ["train.heat", "train.spend"],
    }),
    row({
      id: T.drag,
      name: "Drag",
      kind: "keyword",
      forms: ["Drag(?! (?:it|the card|a card|onto|up))"],
      short: "Your back carriages, as many as your Drag, sit out each pass. A Highball clears it.",
      page: [
        "Foes put it on your train, and it adds up: with 2 Drag your last two carriages do nothing in the pass.",
        "It counts carriages with a card on them, a dead carriage too. It never counts an empty one.",
        "It never wears off. A Highball clears all of it, and so does Wide open, and so does beating every foe ahead and alongside.",
        "It holds the pass only. It never stops a Highball, a card as it couples, or a carriage that a card you play activates.",
      ],
      rules: ["train.sit-out", "train.foes", "train.highball", "train.heat"],
    }),
    row({
      id: T.highball,
      name: "Highball",
      kind: "keyword",
      forms: ["[Hh]ighball(?:s|ed|ing)?", "HIGHBALL"],
      short: `One more pass as you end your turn, for ${t.highball} energy. Drag holds no carriage back in it, and is gone after it. It throws a Cinder onto your next draw for every ${numberWord(ash.per)} carriages that activated.`,
      page: [
        `It costs ${LEVER.highball}.`,
        "It runs after the cards you laid have coupled, and before the foes act.",
        "Every carriage activates in order, Drag or no Drag, and then all your Drag is gone. A carriage a foe stands on still sits out.",
        "A carriage that has already activated this turn repeats in it.",
        `It throws one Cinder for every ${numberWord(ash.per)} carriages that activated, rounded up: three carriages throw ${numberWord(Math.ceil(3 / ash.per))}. ${fit("spark_arrestor")} throws ${numberWord(ash.arrestor)} fewer.`,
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
      short: `Your whole train is set alight, and then it makes one more pass as you end your turn. It costs ${WIDE} energy.`,
      page: [
        `It costs ${LEVER.wide}.`,
        "It is a Highball with every carriage set alight first, so each carriage activates twice in it, past the Drag.",
        "The cards you laid this turn have coupled by then, so they are set alight too.",
        `As your next turn ends the whole train burns up. Each carriage is destroyed, and each deals ${t.burnUp} damage to every foe.`,
        "It throws Cinders and clears your Drag as a Highball does.",
        "You need a card on your train, or one you lay this turn.",
      ],
      rules: ["train.wide", "train.highball", "train.alight"],
    }),
    row({
      id: T.alight,
      name: "alight",
      kind: "keyword",
      forms: ["[Aa]light"],
      short: `On fire. The carriage activates twice in each pass. As your next turn ends it burns up: it is destroyed, and every foe takes ${t.burnUp} damage.`,
      page: [
        "Its second time in a pass comes right after its first, and is a repeat.",
        `Wide open sets your whole train alight, and ${card("kerosene")} sets part of it alight.${LIGHTS.length === 0 ? "" : ` Some foes set a carriage alight too, such as ${inside(LIGHTS[0]!)}.`}`,
        "Whoever sets it alight, the carriage has your next turn, and burns up at the end of it.",
        "Setting it alight again changes nothing.",
        "When it burns up its card goes to your discard pile, and you can draw it and lay it again.",
        "Take the carriage off your train before then, and nothing burns.",
        "Drag and a foe standing on it still hold it. Then it does nothing, and it burns up all the same.",
      ],
      rules: ["train.alight", "train.wide", "train.leaves"],
    }),
    row({
      id: T.cows,
      name: "cows aboard",
      kind: "keyword",
      forms: ["[Cc]ows? (?:climbs? )?aboard"],
      short: "Each cow aboard a carriage adds 1 to every damage and Block number on its Couple side.",
      page: [
        `It adds 1 each time the number is dealt. ${card("buckshot")} coupled deals ${SHOT.n} damage ${SHOT.times === 3 ? "three times" : `${SHOT.times} times`}. With 2 cows aboard it deals ${SHOT.n + 2} damage ${SHOT.times === 3 ? "three times" : `${SHOT.times} times`}.`,
        `${cardsWith("cows")} put cows aboard.`,
        "Cows change damage and Block only, not the Heat a carriage makes or the cards it draws.",
        "When the carriage is destroyed, its cows climb onto the next one behind, or else the one ahead. With no carriage left they wait in the cab for the next card you couple.",
        "They leave when the fight ends.",
      ],
      rules: ["train.cows", "train.leaves"],
    }),
    row({
      id: T.cinder,
      name: "Cinder",
      kind: "keyword",
      forms: ["Cinders?"],
      short: `A dead card that lands on top of your draw pile. It can't be played. Still in your hand as your turn ends, it burns up and costs you ${ash.burn} health.`,
      page: [
        `A Highball throws one for every ${numberWord(ash.per)} carriages that activated in it, and some cards throw them too.`,
        "They land at the start of your next turn, before you draw, so each one takes the place of a card.",
        `One still in your hand as your turn ends burns up before the foes act, and costs you ${ash.burn} health (${ash.gloves} with ${fit("asbestos_gloves")}).`,
        `You can lay one for ${t.layFloor}. It becomes a dead carriage and doesn't burn you. If that carriage is destroyed, the Cinder goes to your discard pile and you can draw it again.`,
        `${cardsWith("burn")} burn Cinders in your hand for something good, and those cost you no health.`,
        `Coupled, ${card("ash_blanket")} gives you Block for every Cinder that burns.`,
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
        `Some cards turn it to your good. ${cardsWith("burn")} burn Cinders in your hand for damage or Heat, and ${card("ash_blanket")} gives you Block for them.`,
      ],
      rules: ["ash.throw", "ash.burn", "ash.apart"],
    }),
    row({
      id: T.dead,
      name: "dead carriage",
      kind: "term",
      forms: ["dead carriages?"],
      short: "A Cinder, or any card that can't be played, riding on your train. It does nothing, but it takes up the place.",
      page: [
        `It costs ${t.layFloor} to lay.`,
        "It counts as a carriage for everything done to your train: Drag, the hook, a foe climbing on, and a hit it can soak up.",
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
      short: `Your Block goes, Cinders land, your energy fills up, you draw ${draws} cards, and the train makes its pass.`,
      page: [
        "1. The Block you have left is gone.",
        "2. The Cinders you are owed land on top of your draw pile.",
        `3. Your energy goes back to ${eco.energy}, and any your train gave you as last turn ended is added.`,
        `4. You draw ${draws} cards, and any your train drew you as last turn ended.`,
        "5. The train makes its pass, so a carriage that draws or gives energy helps you this turn.",
      ],
      rules: ["train.run", "ash.throw", "train.later"],
    }),
    row({
      id: T.turnEnd,
      name: "end of turn",
      kind: "term",
      forms: ["[Ee]nd of (?:your |the |this |a )?turn", "(?:[Ee]nd|ends|ending|ended) (?:your|the|this) turn", "(?<=your )turn ends", "(?<=next )turn ends"],
      short: "The cards you laid couple and activate, a Highball or Wide open makes its pass, what is on fire burns, and then the foes act.",
      page: [
        "1. The cards you laid couple, then each activates once, from front to back.",
        "2. If you called a Highball, the train makes one more pass. For Wide open every carriage is set alight first.",
        `3. ${card("runaway_boiler")}'s damage lands, if you played it or it activated this turn.`,
        "4. Carriages set alight last turn burn up.",
        "5. The Cinders in your hand burn, and you lose health for them.",
        "6. The rest of your hand goes to your discard pile, and energy you didn't use is gone.",
        "7. Each foe makes the move it showed.",
      ],
      rules: ["train.turn-end", "train.whistle", "train.highball"],
    }),
    row({
      id: T.later,
      name: "kept for next turn",
      kind: "term",
      forms: ["(?<=\\d )more cards? next turn", "(?<=\\d )more energy next turn", "kept for next turn"],
      short: "Cards your train draws and energy it gives as your turn ends are there when your next turn starts.",
      page: [
        `A carriage that draws a card as you end your turn gives you one more to draw next turn, on top of your ${draws}.`,
        `Energy works the same way: 1 energy given as your turn ends makes ${eco.energy + 1} next turn.`,
        "It is so for a card as it couples, for a Highball and for Wide open, and while the foes act.",
      ],
      rules: ["train.later", "train.turn-end"],
    }),
    row({
      id: T.energy,
      name: "energy",
      kind: "term",
      forms: ["[Ee]nergy"],
      short: `What you spend to play cards, lay them and call a Highball. You get ${eco.energy} each turn, and what you don't use is gone.`,
      page: [
        `It goes back to ${eco.energy} at the start of each turn.`,
        `Playing a card costs the number on the card. Laying it costs the same, and never less than ${t.layFloor}.`,
        `A Highball costs ${t.highball}, and Wide open ${WIDE}.`,
        "A carriage costs nothing after you have laid it.",
        "Energy a carriage gives as your turn ends is there next turn.",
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
      page: [`You draw ${draws} cards at the start of each turn, one fewer with ${fit("long_siding")}, and hold ${numberWord(eco.handCap)} at most.`, "Cinders and a Berth's card go on top of it, so you draw them first.", "A card riding on your train is not in it."],
      rules: ["ash.throw", "train.berth", "train.coupled"],
    }),
    row({
      id: T.discard,
      name: "discard pile",
      kind: "term",
      forms: ["discard pile"],
      short: "Where cards go once they are played. They come back when your draw pile runs out.",
      page: ["The rest of your hand goes there too when you end your turn.", "So does a carriage that is destroyed: you draw its card again later in the fight."],
      rules: ["train.leaves"],
    }),
    row({
      id: T.pastHand,
      name: "past your hand",
      kind: "term",
      forms: ["past your hand"],
      short: `Cards you draw this turn after the ones you start it with. ${card("whistle_stop")} counts them.`,
      page: [`The ${draws} cards you draw as the turn starts don't count, or ${numberWord(game.content.tuning.draw - LONG_SIDING_DRAW)} with ${fit("long_siding")}. Neither do cards kept from last turn.`, "Every card a card or a carriage draws you after that does."],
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
      forms: ["[Dd]estroy(?:ed|s)?", "[Kk]nocked loose"],
      short: "The carriage is off your train, whichever way it went. Its card goes to your discard pile, and you can draw it and lay it again.",
      page: [
        "A carriage is destroyed when any of a hit on it gets past your Block.",
        "It is destroyed when it burns up too, when a foe hooks it or pulls it off, and when a card of yours uncouples or destroys it.",
        `Hit, the carriage soaks up as much as ${t.hold} of what gets past your Block, and you take the rest.`,
        "Its place is empty again, and its cows climb onto the next carriage.",
        `${card("dead_mans_switch")} and ${card("powder_car")} go off when their own carriage is destroyed, whichever way it went.`,
      ],
      rules: ["train.leaves", "train.car-hit"],
    }),
    row({
      id: T.uncouple,
      name: "uncouple",
      kind: "keyword",
      forms: ["[Uu]ncouple[sd]?", "[Uu]ncoupling"],
      short: "Take a carriage off your train and put its card back in your hand.",
      page: [
        "Its place is empty again, and you can play the card or lay it somewhere else, for its cost.",
        "It counts as destroyed.",
        `With ${fit("swing_coupling")} you can lay a card on a carriage that has one, and the old card is back in your hand at once.`,
      ],
      rules: ["train.leaves"],
    }),
    row({
      id: T.front,
      name: "front carriage",
      kind: "term",
      forms: ["front carriages?"],
      short: "The first card on your train, counting from the locomotive.",
      page: ["It activates first in every pass.", "Empty carriages don't count: with carriage 1 empty, the card on carriage 2 is your front carriage."],
      rules: ["train.run", "train.foes"],
    }),
    row({
      id: T.rear,
      name: "back carriage",
      kind: "term",
      forms: ["back carriages?", "rear(?:most)? carriages?"],
      short: "The last card on your train. Drag, the hook and many foes reach for it first.",
      page: ["The caboose behind it doesn't count, and neither do empty carriages.", "A dead carriage can be the back one, and then it takes what comes."],
      rules: ["train.sit-out", "train.foes"],
    }),
    // ---- foes --------------------------------------------------------------------------------------------------------
    row({
      id: T.intent,
      name: "next move",
      kind: "term",
      forms: ["next move", "[Ii]ntents?", "(?<=foes? (?:is|are) )going for"],
      short: "What a foe will do when you end your turn, shown over its head.",
      page: [
        "The number is the damage of each hit, its Strength counted in.",
        "If it goes for a carriage, the hit lands there: on your front one, your back one, or the one the foe stands on.",
        "Front and back are read once the cards you laid have coupled, before any foe acts. A card you lay at the back becomes the back carriage.",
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
        `${listed(DRAGS)} lay Drag from ahead.${LIGHTS.length === 0 ? "" : ` ${listed(LIGHTS)} set${LIGHTS.length === 1 ? "s" : ""} your carriages alight.`} Their hits land on you, not on your carriages.`,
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
      forms: ["[Ff]oes? aboard", "climbs (?:onto|on)(?= your)", "stands on(?= (?:it|a carriage))"],
      short: "A foe that climbs onto one of your carriages. That carriage does nothing until you beat the foe.",
      page: [
        `${foesAt("aboard")} climb aboard, each onto the carriage it is going for or the one nearest it. It climbs once, early in the fight, and never again.`,
        "The carriage it stands on sits out every pass and every Highball, and can't be activated.",
        "Set your sight on it, and your other carriages hit it until it falls.",
        "With no carriage to climb onto, it hits you. It also hits you once you take its carriage off the train.",
      ],
      rules: ["train.foes", "train.sit-out", "train.aim"],
    }),
    row({
      id: T.aim,
      name: "sight",
      kind: "term",
      forms: ["(?<=[Yy]our |[Tt]he )sight(?! of)"],
      short: "The mark on the foe your carriages hit. You can move it to another foe at any time in your turn, for nothing.",
      page: [
        "It stays on that foe, turn after turn, until you move it or the foe falls.",
        "Until you set it, your carriages hit the foe with the least health.",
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
        `The models of ${inside(foe("company_town"))} stand in the way, and shield it from your carriages.`,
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
      short: "The foe takes half again as much damage from every hit, for as many turns as it says.",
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
      short: `What ${inside(foe("company_town"))} builds out of its own health. It builds one whenever fewer than ${numberWord(t.townModels)} stand, and each is tougher than the last.`,
      page: [
        `The first has ${town.hp} health, and each after it ${town.step} more.`,
        "They stand in the way, so your carriages hit them before the Town. A card you play can hit the Town past them.",
        "Each costs the Town as much health as the model has, so every model you beat brings the Town nearer its fall.",
        `With ${numberWord(t.townModels)} standing, or too little health left for the next, the Town shells you and your back carriage for ${town.shell} each instead.`,
        `You don't have to beat them. When ${inside(foe("company_town"))} falls, the fight is won and they go with it.`,
      ],
      rules: ["train.end", "train.in-the-way"],
    }),
    row({
      id: T.smoke,
      name: "smoke",
      kind: "term",
      forms: ["[Ss]moke"],
      short: "A foe in the smoke hides its next move. Hit it, and you see the move for the rest of your turn.",
      page: ["Any hit will do: a carriage's in the pass or a card you play.", `With ${fit("headlamp")} you always see it.`],
      rules: ["train.smoke"],
    }),
    row({
      id: T.colour,
      name: "colour",
      kind: "term",
      forms: ["colours?"],
      short: "A card's colour says what it is for. Yellow makes Heat, blue hits, green brings cards and energy, cream guards you or works the train, and lilac deals in Cinders and fire.",
      page: [`${fit("pressure_gauge")} counts the colours riding on your train, a carriage that sits out included. It pays once a turn.`, "A dead carriage has no colour."],
      rules: [],
    }),
    // ---- the run -----------------------------------------------------------------------------------------------------
    row({
      id: T.fitting,
      name: "fitting",
      kind: "term",
      forms: ["[Ff]ittings?"],
      short: "A part for your train that works by itself for the rest of the run.",
      page: [`A hard fight and a Find each offer you ${numberWord(eco.eliteRelicOffer)}. You can take one or leave them.`, `The shop sells ${numberWord(eco.fence.relics)}.`],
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
      id: T.money,
      // 2026-12-22: the game's one word for it since the lane of that day; it was "scrip".
      name: "money",
      kind: "term",
      forms: ["[Mm]oney"],
      short: "What fights pay you and the shop takes.",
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
      forms: ["a carriage short", "back carriage taken"],
      short: `Late in Act 1 ${inside(foe("hangman"))} takes your back carriage, with Buck in it. Beat that foe and the carriage comes back.`,
      page: ["Until then your train is one carriage short in every fight."],
      rules: ["train.back-car"],
    }),
    row({
      id: T.hard,
      name: "Hard",
      kind: "term",
      forms: ["Hard(?! fight)", "HARD"],
      short: `The harder way to play: tougher foes, less healing, and an ${HARD_JUNK} in your deck.`,
      page: [
        "Every foe has more health, and each of its hits does 1 more.",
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
        `Block takes a hit first. If the hit lands on a carriage, the carriage takes up to ${t.hold} of what is left, and you take the rest.`,
        `Each Cinder you still hold as your turn ends costs you ${ash.burn}.`,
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
    [`t:${T.carriage}`]: ["flatcar", "flatcars", "slot", "slots", "empty space", "how many carriages", "longer train", "room on the train", "car", "cars", "wagon", "wagons", "coach", "coaches", "coupled card", "coupled cards", "laid card", "card on the train", "cards on the train"],
    [`t:${T.play}`]: ["play a card", "playing a card", "use a card"],
    [`t:${T.lay}`]: ["put a card on the train", "put on a carriage", "place a card", "take a card back", "undo a lay"],
    [`t:${T.couple}`]: ["attach", "hitch", "connect", "add to the train", "hook up"],
    [`t:${T.pass}`]: ["loop", "order of carriages", "what order", "which order", "run order"],
    [`t:${T.activate}`]: ["fire", "fires", "trigger", "triggers", "triggered", "go off", "goes off", "work again"],
    [`t:${T.repeat}`]: ["again in the same turn", "activate twice", "second activation"],
    [`t:${T.sitOut}`]: ["did nothing", "does nothing", "not working", "stopped working", "isn't working", "didn't work", "didn't do anything", "asleep", "greyed out"],
    [`t:${T.heat}`]: ["steam", "fuel", "boiler", "firebox"],
    [`t:${T.drag}`]: ["slowed", "slow", "slowing", "brake", "brakes"],
    [`t:${T.highball}`]: ["whistle", "run again", "whole train again", "full speed", "run the train again", "lever"],
    [`t:${T.wide}`]: ["third notch", "last notch", "whole train alight", "whole train on fire", "all on fire"],
    [`t:${T.alight}`]: ["on fire", "burning", "burn up", "burns up", "burning carriage", "set on fire", "flames", "put out a fire"],
    [`t:${T.cows}`]: ["cow", "cows", "cow on my carriage", "cows on the train", "in the cab"],
    [`t:${T.cinder}`]: ["junk", "junk card", "junk cards", "curse", "useless card", "unplayable", "clogged", "clogging"],
    [`t:${T.energy}`]: ["mana", "action points", "energy points"],
    [`t:${T.turnStart}`]: ["hand size", "how many cards", "draw each turn", "beginning of the turn"],
    [`t:${T.turnEnd}`]: ["order of events", "turn order", "when do foes act", "when do enemies act", "after my turn"],
    [`t:${T.later}`]: ["drawn at the end of my turn", "energy at the end of my turn", "next turn's energy", "next turn's cards", "extra cards next turn"],
    [`t:${T.deck}`]: ["my cards", "all my cards", "starting deck", "starter deck", "starting cards", "deck size"],
    [`t:${T.drawPile}`]: ["deck runs out", "run out of cards", "reshuffle", "shuffled", "shuffle"],
    [`t:${T.block}`]: ["shield", "shields", "armor", "armour", "defend", "defense", "defence", "protect", "block damage"],
    [`t:${T.loose}`]: ["lost my card", "lost a card", "lose a carriage", "lost a carriage", "fell off", "falls off", "knocked off", "knocked loose", "knock loose", "come loose", "broken", "breaks", "car destroyed", "destroy a car", "soak", "soaks"],
    [`t:${T.uncouple}`]: ["detach", "take a carriage off", "take a car off", "remove a carriage", "take off the train", "move a carriage", "swap a card out"],
    [`t:${T.intent}`]: ["intent", "going to do", "will it do", "telegraph", "icon over"],
    [`t:${T.ahead}`]: ["in front of the train", "blocking the track", "foe in front", "enemy in front"],
    [`t:${T.alongside}`]: ["beside the train", "next to the train", "riding beside"],
    [`t:${T.aboard}`]: ["boarded", "boards", "boarder", "climbed on", "climbs on", "on top of my", "standing on my", "get him off", "get off my"],
    [`t:${T.aim}`]: ["shoot", "shoot at", "target", "targets", "targeting", "who do they hit", "choose who", "attack first", "hit first", "aim", "crosshair", "cross-hair"],
    [`t:${T.inWay}`]: ["shielded", "guarding", "protected by", "bodyguard", "can't reach"],
    [`t:${T.strength}`]: ["getting stronger", "stronger", "hits harder", "hitting harder", "damage goes up"],
    [`t:${T.flagged}`]: ["flag", "flags", "vulnerable", "exposed", "takes more damage"],
    [`t:${T.hook}`]: ["stole my card", "steals my card", "stole my carriage", "took my card", "took my carriage", "takes my carriage"],
    [`t:${T.rear}`]: ["last carriage", "last car", "rear carriage"],
    [`t:${T.front}`]: ["first carriage", "first car"],
    [`t:${T.smoke}`]: ["hidden intent", "hidden move", "can't see what", "question mark", "fog"],
    [`t:${T.colour}`]: ["color", "colors", "yellow", "blue", "green", "cream", "white", "lilac", "purple"],
    [`t:${T.fitting}`]: ["relic", "relics", "artifact", "artifacts", "trinket", "equipment", "parts"],
    [`t:${T.money}`]: ["scrip", "gold", "coins", "cash", "currency", "get paid"],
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
