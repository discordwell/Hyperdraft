// The wiki's data for Last Train, on what the game declares (packages/wiki/src/pack.ts `packWiki`): its cards, fittings,
// foes and fights from its pack, its rules from its two modules (the train's, the ash's), its one status, and its words.
// This file adds what only a person writes, in the game's own words: what is true now, and no strategy.
//
// - `differ`: the front page, for a player who knows the genre: what is standard, then what is different, each with the
//   rules that give it in full. Its figures are read from the pack.
// - Act 3's foes and fights stand folded away until a reader asks, as every wiki's last act does, and in the game until a
//   run gets there. An example fought there calls its foe "the foe" and stands open (./examples.ts `unnamed`).
// - `comesBack`: the Devil's second half. His own page says that the fight goes on when he falls; the page of what he
//   comes back as opens in the game once it has stood in front of the player.
// - `drawn`, `pictures`: every card, fitting and foe is the art run's final, as the client shows it; the client draws its
//   glyphs in code, and the wiki shows those. A fight's place is its act's plate, which the finals name by the act.
// - `glyphs`, `partGlyphs`, `mechChips`, `hitGlyph`: a foe's move by the signs the fight draws it with (client/foe-signs.ts).
// - `exampleWords`, `exampleStyle`: the examples in the game's words (./examples.ts).
// - `own`: where a foe stands, what the map holds and the run between fights (./parts.ts).
// - The glossary's terms and the questions are the game's registry (./terms.ts), read by the wiki's loader beside this
//   module.
//
// 2026-12-13, LN216 and LN217: the owner's words, "carriage" and "activate", as in terms.ts.

import { fileURLToPath } from "node:url";
import type { ModuleExample } from "../../../packages/core/src/index.ts";
import type { ComesBack, PackWikiData } from "../../../packages/wiki/src/pack.ts";
import type { Manual } from "../../../packages/wiki/src/manual.ts";
import { enemiesSection, packManual } from "../../../packages/wiki/src/manual.ts";
import type { Model } from "../../../packages/wiki/src/model.ts";
import { packBook } from "../../../packages/wiki/src/pack.ts";
import rulesFile from "../bible/rules.json" with { type: "json" };
import { CREDITS } from "../client/credits.ts";
import { PART_GLYPHS, SIGN_SAYS, hitGlyph, mechChips } from "../client/foe-signs.ts";
import { game } from "../content/index.ts";
import { examples } from "../examples/index.ts";
import { ashTuning } from "../mechanics/ash/tuning.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { numberWord } from "../mechanics/train/say.ts";
import type { FoeData } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";
import { exampleStyle, exampleWords } from "./examples.ts";
import { letters } from "./letters.ts";
import { STOPS, fightParts, foeParts, runParts } from "./parts.ts";
import { BUCKS_TOO, OWN, STANDS } from "./road.ts";

/** The rule sections by the player's words: the train's rules, and the ash's. */
const SECTION_TITLES: Readonly<Record<string, string>> = { train: "The train", ash: "Cinders" };

/** Each rule's number in the wiki's rule book, by its id (`train.lay`). */
const numberOf: ReadonlyMap<string, number> = new Map(packBook(game, SECTION_TITLES).rules.flatMap((r) => (r.id === undefined ? [] : [[r.id, r.n] as const])));

/** The rules an example shows, by their numbers: those bible/rules.json lists it under. */
function taught(id: string): number[] {
  const rows = (rulesFile as { readonly rules: readonly { readonly id: string; readonly examples?: readonly string[] }[] }).rules;
  return rows.filter((r) => r.examples?.includes(id) === true).flatMap((r) => (numberOf.has(r.id) ? [numberOf.get(r.id)!] : []));
}

/** The titles of the examples whose own title names a foe of Act 3: what each shows, its foe unnamed. */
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

/** By a foe's id, what it comes back as when it falls (`then`). */
const COMES_BACK: ComesBack = Object.fromEntries(
  Object.values(game.content.enemies).flatMap((foe) => {
    const { then } = foe.mech![TRAIN] as unknown as FoeData;
    return then === undefined ? [] : [[foe.id, [then.foe]]];
  }),
);

/** A fight's place: its act's plate, under the art run's name for it (art-runs/yard-last-train, `bg.<act>.<place>`). */
const PLATE: Readonly<Record<number, string>> = { 1: "bg/low_country/line", 2: "bg/steerworks/flats", 3: "bg/over_the_moon/trestles" };
const PICTURES: Readonly<Record<string, string>> = Object.fromEntries(Object.values(game.content.cases).flatMap((c) => (PLATE[c.act] === undefined ? [] : [[c.place.plate, PLATE[c.act]!]])));

/**
 * The game's manual: every pack's, but that only the foes of its hard fights are told whole. With what each of Act 1's
 * does it was 12,086 words, over the 12,000 the owner asked for (2026-12-03), and with its third boss again.
 */
const manual = (model: Model): Manual => {
  const whole = packManual(model);
  const all = enemiesSection(model, "What the foes of a hard fight do, with rough odds where it is random. Every foe shows its next move over its head, and its own page has them all, a boss's too.", false);
  const bosses: ReadonlySet<string> = new Set(model.enemies.filter((e) => e.def.role === "boss").map((e) => e.def.name));
  const foes = { ...all, blocks: all.blocks.map((b) => (b.kind === "table" ? { ...b, rows: b.rows.map((r) => (bosses.has(r[0]!) ? [...r.slice(0, -1), ""] : r)) } : b)) };
  return { ...whole, sections: whole.sections.map((s) => (s.id === foes.id ? foes : s)) };
};

/** The game's wiki data, built on its pack (packages/wiki/bin/which-game.ts). */
export const wikiData: PackWikiData = {
  letters,
  comesBack: COMES_BACK,
  differ: {
    lede: "Last Train is a roguelike deckbuilder. You play Daisy, and you build a train out of your cards: a card you couple becomes a carriage, and it works for you every turn.",
    standard: [
      `You start with ${numberWord(STARTER.length)} cards: ${DECK}.${JUNK === undefined ? "" : ` On Hard the deck also holds the ${JUNK}, which never leaves it.`}`,
      `Each turn you have ${numberWord(eco.energy)} energy and draw ${numberWord(game.content.tuning.draw)} cards. When you end your turn, the cards left in your hand go to your discard pile.`,
      "Foes show what they will do before they act. Block takes a hit before you do, and what is left of it goes when your next turn starts.",
      `After a fight you heal ${eco.healAfterCase.regular} health (${eco.healAfterCase.hard} on Hard), take some money, and take one of ${numberWord(eco.offerSize ?? 0)} cards or skip them.`,
      "Fittings are this game's relics: each one changes a rule for the rest of the run. You find them in hard fights, at a Wreck and in the shop.",
      "There are three acts. Each is a map of stops with a boss at its end. A stop is a fight, a hard fight, a Pick-up, a Wreck, a Station, a Shop or an Unknown. If you lose all your health the run is over.",
    ],
    different: [
      {
        title: "Your cards become a train",
        text: "You can couple a card on an empty carriage instead of playing it. It activates as you end your turn, and at the start of every turn from then on. It stays on your train, out of your draw, until the fight ends or its carriage is destroyed.",
        rules: rules("train.cars", "train.lay", "train.coupled"),
      },
      {
        title: "The train works every turn",
        text: "At the start of each turn, after you draw, every carriage activates, from the front to the back. A carriage costs nothing once its card is coupled. It also activates the turn you couple it, before the foes act.",
        rules: rules("train.run", "train.whistle"),
      },
      {
        title: "Play it or couple it",
        text: `Every card says what it does played and what it does coupled. Most do more when you play them, once, and less when they are coupled, every turn. Both cost the same, but coupling a card never costs less than ${t.layFloor} unless it says so.`,
        rules: rules("train.lay"),
      },
      {
        title: "Heat",
        text: "Some cards generate Heat and others spend it. It stays from turn to turn until you spend it or the fight ends. A carriage can spend the Heat that a carriage ahead of it has just generated.",
        rules: rules("train.heat", "train.spend"),
      },
      {
        title: "Drag",
        text: "Foes put Drag on your train. Your back carriages sit out, as many as you have Drag. It never wears off: a Highball clears it, and so does beating every foe ahead and alongside.",
        rules: rules("train.sit-out"),
      },
      {
        title: "Highball",
        text: `For ${t.highball} energy as you end your turn, your whole train activates once more, past the Drag. It puts a Cinder in your discard pile for every carriage that activated. One still in your hand as your turn ends burns you for ${ash.burn}. Playing it for ${ash.costs} energy gets rid of it.`,
        rules: rules("train.highball", "ash.throw", "ash.play", "ash.burn"),
      },
      {
        title: "Wide open",
        text: `For ${t.wideOpen} energy more, your whole train is set alight first. An alight carriage activates twice, not once. As your next turn ends it burns up: it is destroyed and deals ${t.burnUp} damage to every foe, and its card comes back to your hand.`,
        rules: rules("train.wide", "train.alight"),
      },
      {
        title: "Foes ahead, alongside and aboard",
        text: "Most foes ahead put Drag on your train. A foe alongside goes for a carriage or for you. Some foes climb aboard a carriage, and it does nothing until you beat them.",
        rules: rules("train.foes", "train.sit-out"),
      },
      {
        title: "Your sight",
        text: "Your carriages hit the foe your sight is on. You can move the sight to another foe at any time in your turn, for nothing. Until you do, they hit the foe with the least health. A card you play hits the foe you aim it at.",
        rules: rules("train.aim", "train.in-the-way"),
      },
      {
        title: "Cows aboard",
        text: "Some cards put cows aboard a carriage. Each cow adds 1 to every damage and Block number on that carriage. When the carriage is destroyed, its cows climb aboard the next one.",
        rules: rules("train.cows"),
      },
      {
        title: "Carriages get destroyed",
        text: `Your Block takes a hit on a carriage first. If any of the hit gets past, the carriage takes up to ${t.hold} of it and is destroyed, and you take the rest. Its card goes to your discard pile, so you can draw it and couple it again.`,
        rules: rules("train.car-hit", "train.leaves"),
      },
      {
        title: "The train grows",
        text: `You start a run with ${numberWord(t.startFlatcars)} carriages. ${OWN ? `A rider you take at a Pick-up on the map brings one more, up to ${numberWord(t.cap)}. A rider's carriage has a rule of its own for the card on it. On a full train it takes the place of a plain one, and you get ${t.pickUpAtCap} money. ${STANDS} ${BUCKS_TOO}` : `A rider you take at a Pick-up on the map brings one more, up to ${numberWord(t.cap)}, and to a full train ${t.pickUpAtCap} money instead.`} Some fittings add a carriage or take one, and the limit moves with it. The First-Class Berth, a boss's fitting, starts every fight with a card you chose on one of your first three.`,
        rules: rules("train.cars", "train.pick-up", "train.pick-up-cap", "train.fitting-cars", "train.berth"),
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
  glyphs: SIGN_SAYS,
  partGlyphs: PART_GLYPHS,
  mechChips,
  hitGlyph,
  // What the game takes from elsewhere, the same list its client's credits page draws (../client/credits.ts).
  credits: CREDITS,
  own: { caseParts: fightParts, enemyParts: foeParts, runParts: runParts(), stops: STOPS, manual },
};
