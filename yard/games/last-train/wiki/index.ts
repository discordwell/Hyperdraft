// The wiki's data for Last Train, on what the game declares (packages/wiki/src/pack.ts `packWiki`): its cards, fittings,
// foes and fights from its pack, its rules from its two modules (the train's, the ash's), its one status, and its words.
// This file adds what only a person writes, in the game's own words: what is true now, and no strategy.
//
// - `differ`: the front page, for a player who knows the genre: what is standard, then what is different, each with the
//   rules that give it in full. Its figures are read from the pack.
// - `lastAct`: the foes first met in Act 3, and its fights, have no page and are named nowhere on the site but behind a press on its plan page; an example
//   fought there calls its foe "the foe" (test/wiki-site.test.ts reads the built site for their names).
// - `drawn`, `pictures`: every card, fitting and foe is the art run's final, as the client shows it; the client draws its
//   glyphs in code, and the wiki shows those. A fight's place is its act's plate, which the finals name by the act.
// - `glyphs`, `partGlyphs`, `mechChips`, `hitGlyph`: a foe's intent as the fight draws it (client/facts.tsx `heldChip`).
// - `exampleWords`, `exampleStyle`: the examples in the game's words (./examples.ts).
// - `own`: where a foe stands, what the map holds and the run between fights (./parts.ts).
// - The glossary's terms and the questions are the game's registry (./terms.ts), read by the wiki's loader beside this
//   module.
//
// 2026-12-13, LN216 and LN217: the owner's words, "carriage" and "activate", as in terms.ts.

import { fileURLToPath } from "node:url";
import type { ModuleExample } from "../../../packages/core/src/index.ts";
import type { HitGlyph, MechChips } from "../../../packages/wiki/src/intents.ts";
import type { PackWikiData } from "../../../packages/wiki/src/pack.ts";
import { packBook } from "../../../packages/wiki/src/pack.ts";
import rulesFile from "../bible/rules.json" with { type: "json" };
import { CREDITS } from "../client/credits.ts";
import { foeSign, signNumber } from "../client/foe-signs.ts";
import { game } from "../content/index.ts";
import { examples } from "../examples/index.ts";
import { ashTuning } from "../mechanics/ash/tuning.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { numberWord } from "../mechanics/train/say.ts";
import { TRAIN } from "../mechanics/types.ts";
import { exampleStyle, exampleWords } from "./examples.ts";
import { STOPS, fightParts, foeParts, runParts } from "./parts.ts";

/** The rule sections by the player's words: the train's rules, and the ash's. */
const SECTION_TITLES: Readonly<Record<string, string>> = { train: "The train", ash: "Cinders" };

/** Each rule's number in the wiki's rule book, by its id (`train.lay`). */
const numberOf: ReadonlyMap<string, number> = new Map(packBook(game, SECTION_TITLES).rules.flatMap((r) => (r.id === undefined ? [] : [[r.id, r.n] as const])));

/** The rules an example shows, by their numbers: those bible/rules.json lists it under. */
function taught(id: string): number[] {
  const rows = (rulesFile as { readonly rules: readonly { readonly id: string; readonly examples?: readonly string[] }[] }).rules;
  return rows.filter((r) => r.examples?.includes(id) === true).flatMap((r) => (numberOf.has(r.id) ? [numberOf.get(r.id)!] : []));
}

/** The titles of the examples whose own title names a foe the site leaves out: what each shows, its foe unnamed. */
const TITLES: Readonly<Record<string, string>> = {
  "smoke-lifts": "A foe in the smoke shows its next move once a Headbutt hits it, next turn once your carriage does, and on a turn nothing hits it the move stays hidden",
  "aboard-boards": "Two foes leap aboard at the back: the first stands on your back carriage, the second on the carriage nearest it",
};

/** The rules' examples, each naming the rules it shows by their numbers in the wiki's book. */
const EXAMPLES: readonly ModuleExample[] = examples.map((e) => ({ ...e, title: TITLES[e.id] ?? e.title, teaches: e.teaches.length > 0 ? e.teaches : taught(e.id) }));

/** The rule numbers a front-page item cites, by rule id. */
const rules = (...ids: string[]): number[] =>
  ids.map((id) => {
    const n = numberOf.get(id);
    if (n === undefined) throw new Error(`the front page cites ${id}, which is no rule of the game's`);
    return n;
  });

const t = trainTuning(game);
const ash = ashTuning(game);
const eco = game.content.economy;
const STARTER = game.content.starterDeck;
const JUNK = game.content.cards[game.content.hardJunk]?.name;
const listed = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
/** The starter deck by count: "five Headbutts and five Braces". */
const DECK = listed([...new Set(STARTER)].map((id) => `${numberWord(STARTER.filter((x) => x === id).length)} ${game.content.cards[id]?.name ?? id}s`));

/** A fight's place: its act's plate, under the art run's name for it (art-runs/yard-last-train, `bg.<act>.<place>`). */
const PLATE: Readonly<Record<number, string>> = { 1: "bg/low_country/line", 2: "bg/steerworks/flats" };
const PICTURES: Readonly<Record<string, string>> = Object.fromEntries(Object.values(game.content.cases).flatMap((c) => (PLATE[c.act] === undefined ? [] : [[c.place.plate, PLATE[c.act]!]])));

/** What each glyph of an intent means, by the client's name for it (client/glyphs.tsx); the drawings are the client's. */
const GLYPHS: NonNullable<PackWikiData["glyphs"]> = {
  hit: { title: "Hit", line: "It hits you for the number beside it. Your Block takes the hit first." },
  "car-hit": { title: "Hits a carriage", line: "It hits the carriage it is going for, for the number beside it. If any of the hit gets past your Block, the carriage is destroyed." },
  guard: { title: "Block", line: "It gains the number beside it in Block." },
  drag: { title: "Lays Drag", line: "It adds the number beside it to your Drag." },
  board: { title: "Climbs aboard", line: "It climbs onto one of your carriages, which then sits out." },
  hook: { title: "Hooks a carriage", line: "It takes your back carriage off the train." },
  pull: { title: "Pull", line: "It takes the carriage that hit hardest in your last pass off the train, into your discard pile." },
  light: { title: "Sets a carriage alight", line: "It sets one of your carriages alight. That carriage activates twice in your next pass, and burns up as that turn ends." },
  build: { title: "Builds", line: "It builds a model out of its own health. If it can't, it hits you and your back carriage for the number beside it." },
  freeze: { title: "Freezes a carriage", line: "It freezes one of your carriages, which sits out your next pass." },
  turn: { title: "Turns the train", line: "It turns your train end for end: your back carriage is now at the front." },
  rob: { title: "Takes money", line: "It takes the number beside it from your money, if any of its hit gets past your Block." },
  halve: { title: "Halves your Heat", line: "It lets out half of your Heat." },
  tip: { title: "Tips a carriage", line: "It destroys the carriage it stands on." },
  cut: { title: "Cuts a carriage off", line: "It destroys your back carriage, unless you Highball this turn." },
  kick: { title: "Kicks a carriage off", line: "It destroys the carriage it stands on and steps onto the one ahead. On your front carriage it hits you instead." },
  arrive: { title: "Arrives", line: "It calls in a helper. While the helper stands, it hits you instead." },
};
const PART_GLYPHS: Readonly<Record<string, string>> = { hit: "hit", block: "guard" };

/** What follows the number of a word that hits once for that much of each thing it counts. */
const FOR_EACH: Readonly<Record<string, string>> = { bill: " a carriage", pack: " each" };
/** The chips the fight draws for a foe's word to the train (client/foe-signs.ts). */
const mechChips: MechChips = (op) => {
  const sign = op.id === TRAIN ? foeSign(op.ev) : null;
  if (sign === null) return [];
  const n = signNumber(op.ev, typeof op.n === "number" ? op.n : 0);
  return [{ glyph: sign.glyph, n: n === null ? "" : `${n}${FOR_EACH[op.ev] ?? ""}`, family: sign.glyph === "build" ? "board" : "harm" }];
};
/** A hit on a carriage has a glyph of its own (`car:rear`, `car:front`, `car:mine`). */
const hitGlyph: HitGlyph = (flags) => (flags.some((f) => f.startsWith("car:")) ? "car-hit" : null);

/** The game's wiki data, built on its pack (packages/wiki/bin/which-game.ts). */
export const wikiData: PackWikiData = {
  lastAct: "left out",
  differ: {
    lede: "Last Train is a roguelike deckbuilder. You play Daisy, and you build a train out of your cards: a card you lay on your train becomes a carriage, and it works for you every turn.",
    standard: [
      `You start with ${numberWord(STARTER.length)} cards: ${DECK}.${JUNK === undefined ? "" : ` On Hard the deck also holds the ${JUNK}, which never leaves it.`}`,
      `Each turn you have ${numberWord(eco.energy)} energy and draw ${numberWord(game.content.tuning.draw)} cards. When you end your turn, the cards left in your hand go to your discard pile.`,
      "Foes show what they will do before they act. Block takes a hit before you do, and what is left of it goes when your next turn starts.",
      `After a fight you heal ${eco.healAfterCase.regular} health (${eco.healAfterCase.hard} on Hard), take some money, and take one of ${numberWord(eco.offerSize ?? 0)} cards or skip them.`,
      "Fittings are this game's relics: each one changes a rule for the rest of the run. You find them in hard fights, at a Wreck and in the shop.",
      "There are three acts. Each is a map of stops with a boss at its end. A stop is a fight, a hard fight, a Pick-up, a Wreck, Water, a Shop or an Unknown. If you lose all your health the run is over.",
    ],
    different: [
      {
        title: "Your cards become a train",
        text: "You can lay a card on an empty carriage instead of playing it. It couples when you end your turn, and from then on it works for you. It stays on your train, out of your draw, until the fight ends or its carriage is destroyed.",
        rules: rules("train.cars", "train.lay", "train.coupled"),
      },
      {
        title: "The train works every turn",
        text: "At the start of each turn, after you draw, the train makes its pass: every carriage activates, from the front to the back. A carriage costs nothing after you have laid it. It also activates once as it couples, before the foes act.",
        rules: rules("train.run", "train.whistle"),
      },
      {
        title: "Play it or lay it",
        text: `Every card says what it does played and what it does coupled. Most do more when you play them, once, and less when they are coupled, every turn. Both cost the same, but laying a card never costs less than ${t.layFloor}.`,
        rules: rules("train.lay"),
      },
      {
        title: "Heat",
        text: "Some cards make Heat and others spend it. It stays from turn to turn until you spend it or the fight ends. In a pass, a carriage can spend the Heat that a carriage ahead of it has just made.",
        rules: rules("train.heat", "train.spend"),
      },
      {
        title: "Drag",
        text: "Foes lay Drag on your train. Your last carriages sit out the pass, as many as you have Drag. It never wears off: a Highball clears it, and so does beating every foe ahead and alongside.",
        rules: rules("train.sit-out"),
      },
      {
        title: "Highball",
        text: `For ${t.highball} energy as you end your turn, the train makes one more pass, past the Drag. It throws a Cinder onto your next draw for every ${numberWord(ash.per)} carriages that activated. A Cinder can't be played, and one still in your hand as your turn ends burns you for ${ash.burn}.`,
        rules: rules("train.highball", "ash.throw", "ash.burn"),
      },
      {
        title: "Wide open",
        text: `For ${t.wideOpen} energy more, your whole train is set alight before that pass. An alight carriage activates twice in every pass. As your next turn ends it burns up: it is destroyed, and deals ${t.burnUp} damage to every foe.`,
        rules: rules("train.wide", "train.alight"),
      },
      {
        title: "Foes ahead, alongside and aboard",
        text: "Most foes ahead lay Drag. A foe alongside goes for a carriage or for you. A foe aboard climbs onto a carriage, and that carriage does nothing until you beat the foe.",
        rules: rules("train.foes", "train.sit-out"),
      },
      {
        title: "Your sight",
        text: "Your carriages hit the foe your sight is on. You can move the sight to another foe at any time in your turn, for nothing. Until you do, they hit the foe with the least health. A card you play hits the foe you aim it at.",
        rules: rules("train.aim", "train.in-the-way"),
      },
      {
        title: "Cows aboard",
        text: "Some cards put cows aboard a carriage. Each cow adds 1 to every damage and Block number on that carriage. When the carriage is destroyed, its cows climb onto the next one.",
        rules: rules("train.cows"),
      },
      {
        title: "Carriages get destroyed",
        text: `Your Block takes a hit on a carriage first. If any of the hit gets past, the carriage takes up to ${t.hold} of it and is destroyed, and you take the rest. Its card goes to your discard pile, so you can draw it and lay it again.`,
        rules: rules("train.car-hit", "train.leaves"),
      },
      {
        title: "The train grows",
        text: `You start a run with ${numberWord(t.startFlatcars)} carriages. A rider you take at a Pick-up on the map brings one more, up to ${numberWord(t.cap)}. The First-Class Berth, a boss's fitting, starts every fight with a card you chose on one of your first three.`,
        rules: rules("train.cars", "train.pick-up", "train.pick-up-cap", "train.berth"),
      },
    ],
  },
  sectionTitles: SECTION_TITLES,
  examples: EXAMPLES,
  exampleWords,
  exampleStyle,
  // The rules that have an example: the floor the build never drops below (`pnpm wiki:check --game last-train --raise-baseline`).
  baseline: fileURLToPath(new URL("./coverage.json", import.meta.url)),
  drawn: "glyphs",
  pictures: PICTURES,
  glyphs: GLYPHS,
  partGlyphs: PART_GLYPHS,
  mechChips,
  hitGlyph,
  // What the game takes from elsewhere, the same list its client's credits page draws (../client/credits.ts).
  credits: CREDITS,
  own: { caseParts: fightParts, enemyParts: foeParts, runParts: runParts(), stops: STOPS },
};
