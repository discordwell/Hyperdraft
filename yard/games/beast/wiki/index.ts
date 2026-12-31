// The wiki's data for Everybody Back In (stage W1), on what the game declares (packages/wiki/src/pack.ts `packWiki`):
// its cards, trophies, things and fights from its pack, its rules from its two modules (the cage's, the dare's), each
// status of its table, and its words. This file adds what only a person writes, in the game's own words: what is true
// now, and no strategy.
//
// - `differ`: the front page, for a player who knows the genre: what is standard, then what is different, each with the
//   rules that give it in full. Its figures are read from the game's tuning.
// - `sectionTitles`: the two modules' sections by the player's words.
// - `examples`, `exampleWords`: the rules' executable examples (examples/), each shown with the rules bible/rules.json
//   says it shows, and the sentences for what the cage and the dares show in them (./examples.ts).
// - `pictures`: the picture table, each thing's picture where it is named otherwise than its id; `files`, the photographs;
//   `drawings`, the people drawn in code where none is painted; `cardPictures`, what draws the cards' own shots.
// - `credits`, `licence`, `basedOn`: the client's own list (../client/credits.ts), the notice that the wiki is shared
//   under CC BY-SA 4.0 (./notice.ts), and the last boss's page linking its credit.
// - The glossary's terms are the game's registry (./terms.ts), read by the wiki's loader beside this module.

import { fileURLToPath } from "node:url";
import type { ModuleExample } from "../../../packages/core/src/index.ts";
import type { MechChips } from "../../../packages/wiki/src/intents.ts";
import type { PackWikiData } from "../../../packages/wiki/src/pack.ts";
import { packBook } from "../../../packages/wiki/src/pack.ts";
import rulesFile from "../bible/rules.json" with { type: "json" };
import { BOSSES_LATER } from "../client/acts.ts";
import { CREDITS } from "../client/credits.ts";
import { svg } from "../client/lines.ts";
import { ROOMS } from "../client/rooms.ts";
import shotsFile from "../client/skin/figures/film/shots.json" with { type: "json" };
import { GREY_MAN_DRAWN } from "../client/skin/shut_in.ts";
import { calledWhen } from "../content/act3/script.ts";
import { game } from "../content/index.ts";
import { UNMET } from "../content/undealt.ts";
import { firstOf } from "../content/units.ts";
import { examples } from "../examples/index.ts";
import { cageTuning } from "../mechanics/cage/tuning.ts";
import { dareTuning } from "../mechanics/dare/tuning.ts";
import { CAGE } from "../mechanics/types.ts";
import { exampleWords } from "./examples.ts";
import { letters } from "./letters.ts";
import { BASED_ON, LICENCE_LINE, NOTICE } from "./notice.ts";
import { caseParts, enemyParts, letIn, mapStops, onPageAlone, oneHandPays, runParts } from "./parts.ts";
import { READINGS, STRONG_DECK } from "./readings.ts";
import { WAS } from "./was.ts";

/** The rule sections by the player's words: the cage's rules, and the dares'. */
const SECTION_TITLES: Readonly<Record<string, string>> = { cage: "The cage", dare: "Dares" };

/** Each rule's number in the wiki's rule book, by its id (`cage.door`). */
const numberOf: ReadonlyMap<string, number> = new Map(packBook(game, SECTION_TITLES).rules.flatMap((r) => (r.id === undefined ? [] : [[r.id, r.n] as const])));

/** The rules an example shows, by their numbers: those bible/rules.json lists it under. */
function taught(id: string): number[] {
  const rows = (rulesFile as { readonly rules: readonly { readonly id: string; readonly examples?: readonly string[] }[] }).rules;
  return rows.filter((r) => r.examples?.includes(id) === true).flatMap((r) => (numberOf.has(r.id) ? [numberOf.get(r.id)!] : []));
}

/** The rules' examples, each naming the rules it shows by their numbers in the wiki's book. */
const EXAMPLES: readonly ModuleExample[] = examples.map((e) => (e.teaches.length > 0 ? e : { ...e, teaches: taught(e.id) }));

/** The rule numbers a front-page item cites, by rule id. */
const rules = (...ids: string[]): number[] =>
  ids.map((id) => {
    const n = numberOf.get(id);
    if (n === undefined) throw new Error(`the front page cites ${id}, which is no rule of the game's`);
    return n;
  });

const DOOR = cageTuning(game).doorPrice;
const FORFEIT = dareTuning(game).forfeit;
const STEP = dareTuning(game).step;
/** What a Hard fight walked past sets (content/map.ts `PLAN.passed`): its flag's meaning, the same for every Hard room. */
const LOOSE_AHEAD = Object.values(game.content.map?.passed ?? {}).length > 0;
/** The trophies a Lockers stop offers (content/map.ts, the kind that `does: "prize"`). */
const STORES = Object.values(game.content.map?.kinds ?? {}).flatMap((k) => (k.does.does === "prize" ? [k.does.relics ?? 0] : []))[0];

/** The photographs the game is played in (client/skin/photo-files.ts), by the keys the wiki names them by: a path from the repo's root each. */
const FILM = "yard/games/beast/client/skin";
const HALLS: Readonly<Record<number, string>> = { 1: "hall_1", 2: "hall_2", 3: "hall_3" };
const LAST: readonly string[] = BOSSES_LATER.cases.last;
/** The place each fight stands in, as the client has it (client/art.tsx `stage`). */
const placeOf = (id: string, act: number): string => (LAST.includes(id) ? "containment" : (ROOMS[id] ?? HALLS[act]!));
const PLACES = new Set([...Object.values(HALLS), ...Object.values(game.content.cases).map((c) => placeOf(c.id, c.act))]);

type Standing = { readonly stands: { readonly file: string } };
/** Who has a photograph of himself standing there, by his kind (client/skin/figures/film/shots.json); of several alike, the first. */
const SHOTS = shotsFile as unknown as Readonly<Record<string, Standing>>;
const standing = (id: string): string | null => {
  const kind = firstOf(id).replace(/^beast_(?:a[23]_)?/, ""), its = SHOTS[kind] ?? SHOTS[`${kind}-1`] ?? SHOTS[firstOf(id).replace(/^beast_/, "")];
  return its === undefined ? null : its.stands.file;
};

/**
 * The picture table (W1 r1, looker-rules F1, looker-screen 1: no page showed a picture): each key the wiki names whose
 * picture is named otherwise: every fight's place, by its photograph (2026-12-28: they had stood as drawn plates, all of an act's the
 * same one, since the game itself was filmed); and the people the style drew, by their figures. A card has its own shot
 * (`cardPictures`), as in the game.
 */
const PICTURES: Readonly<Record<string, string>> = {
  ...Object.fromEntries(Object.values(game.content.cases).map((c) => [c.place.plate, `place/${placeOf(c.id, c.act)}`])),
  "person/beast_keeper": "char/keeper/idle",
  "person/beast_runner": "char/runner/idle",
  // The Doorman comes back in one shape, whomever he brings (2026-12-26, BRIEF 5.69).
  "char/beast_a3_gate_chains/idle": "char/beast_a3_gate_two/idle",
  "char/beast_a3_gate_fire/idle": "char/beast_a3_gate_two/idle",
};

const FILES: Readonly<Record<string, string>> = {
  "bg/cells/hall": `${FILM}/rooms/film/hall_1.webp`, "bg/offices/filing": `${FILM}/rooms/film/hall_2.webp`, "bg/yard/gate": `${FILM}/rooms/film/hall_3.webp`,
  ...Object.fromEntries([...PLACES].map((room) => [`place/${room}`, `${FILM}/rooms/film/${room}.webp`])),
  ...Object.fromEntries(Object.keys(game.content.relics).map((id) => [`relic/${id}`, `${FILM}/trophies/film/${id.replace(/^beast_/, "")}.webp`])),
  ...Object.fromEntries(Object.keys(game.content.enemies).flatMap((id) => { const file = standing(id); return file === null ? [] : [[`char/${id}/idle`, `${FILM}/figures/film/${file}.webp`]]; })),
};

/** The Grey Man, of whom no final is painted, on his own page as the game's story draws him (2026-12-22). */
const DRAWINGS: Readonly<Record<string, string>> = {
  "char/beast_grey/idle": svg({ w: 320, h: 568 }, GREY_MAN_DRAWN.body, GREY_MAN_DRAWN.box),
};

/**
 * The intent chips' glyphs, by the names and titles the client gives them (client/glyphs.tsx `glyphs`), each with what it
 * means on a thing's intent (W1 r2, looker-rules F3, looker-screen 3: every chip was an empty pill, and the glossary's
 * "hesitate" stood for a boss's call). The drawings stay the client's: its glyph set is a React module the wiki's build
 * cannot load (ask W1-glyph-module), so until it can, a chip shows its glyph's name in words.
 */
const GLYPHS: NonNullable<PackWikiData["glyphs"]> = {
  hit: { title: "Hit", line: "It hits you for N. Your Block takes the hit first." },
  cut: { title: "Cuts the bars", line: "It cuts N bars off the cage." },
  call: { title: "Calls one in", line: "It calls one more thing into the room." },
  heal: { title: "Fright off", line: "It takes N Fright off itself." },
  hesitate: { title: "Does nothing", line: "It does nothing this turn." },
  lost: { title: "Skips its move", line: "It makes no move this turn." },
  mend: { title: "Fright off", line: "It takes N Fright off itself." },
  grows: { title: "Hits harder each time", line: "This hit is N more each time it comes." },
};

/**
 * The chips the fight draws for a thing's move on the cage, as the client does (client/facts.tsx `partChips`): a guard's
 * cut with its bars, a boss's call; the cage's other moves draw none.
 */
const mechChips: MechChips = (op) => {
  if (op.id !== CAGE) return [];
  if (op.ev === "cut") return [{ glyph: "cut", n: typeof op.n === "number" ? String(op.n) : "X", family: "case" }];
  if (op.ev === "call") return [{ glyph: "call", n: "", family: "board" }];
  return [];
};

/** The game's wiki data, built on its pack (packages/wiki/bin/which-game.ts). */
export const wikiData: PackWikiData = {
  letters,
  differ: {
    // W1 r1: the Site is the game's place, with its capital (looker-first-timer 9: "the site" read as this wiki), and the
    // lede is also the home page's tile, so it says nothing of "this page" (looker-first-timer 10).
    lede: "Everybody Back In is a roguelike deckbuilder. You play the Beast, and everything in the Site has got out. You don't beat them: you scare them into your cage and shut them in. If you have played a deckbuilder before, most of it will be familiar.",
    standard: [
      "Each turn you draw 5 cards, play them for their text, then end your turn.",
      // W1 r2, looker-rules F8: a hider shows no intent until a card is aimed at it (rule 17), and the map has Unknown
      // stops; looker-first-timer 5: the basics named Lockers and never said what it is.
      "Things show their intents before they act, but one that hides shows its intent only once a card is aimed at it. Block stops their hits until your next turn.",
      "After a fight you take one of a few cards or skip them. Your health carries over. Three acts, each ending in a boss. Lose all your health and the run is over.",
      `Each act is a map of stops: Fights, Hard fights, Unknown stops, most of them rooms one hand long, Rests, Shops and Lockers, which offer a choice of ${STORES} trophies. Trophies are this game's relics.`,
    ],
    different: [
      {
        title: "Nothing is killed",
        text: "Your cards Frighten things. A thing breaks at the number shown on it and runs into your cage, after the card that did it. Almost no card can be aimed at a thing in the cage.",
        rules: rules("cage.nerve", "cage.run-in"),
      },
      {
        title: "Every card is free",
        // W1 r2, looker-rules F8: not every card in a hand can be played (one that picks its own thing waits for one that fits).
        text: "There is no energy: playing a card costs nothing, and no card is played twice in a turn, unless something gives it back to you.",
        rules: rules("cage.hand"),
      },
      {
        title: "Loud cards scare everything",
        // W1 r1 (looker-rules F8, looker-first-timer surprise 4): Quiet cards frighten what their words say; only their
        // noise is none.
        text: "When a card has done its act, everything not shut in takes the card's Loud number as Fright, in the cage or out. What the card itself frightens has it in its number already. A card with no Loud number on it is quiet: it frightens only what its words say.",
        rules: rules("cage.loud"),
      },
      {
        title: "Bars against push",
        text: "Things in the cage push its bars, each with the push shown on it. Fright past what a thing breaks at is extra push: in the cage every point of it pushes one harder. Calming the cage takes that off: Duck takes half, and any other card that calms takes it all.",
        rules: rules("cage.push", "cage.panic"),
      },
      {
        title: "The door shuts as your turn ends",
        text: "If your bars cover the push in the cage, the door shuts on everything in it: one cell, out of the fight. The cell takes every bar. An empty cage keeps its bars.",
        rules: rules("cage.door"),
      },
      {
        title: "Short on bars",
        text: `You choose. Hold the door: you lose ${DOOR} health for each bar short, and Block does not stop it. Or let the cage burst: everything in it gets out at half the Fright it breaks at, or at what it had if that is less, and hits half again as hard for each time it got out. Its hits break the bars first, a bar for each point, and only the rest reaches you. Bars it does not break stay up.`,
        rules: rules("cage.short", "cage.cornered"),
      },
      {
        title: "Their turn",
        text: "Everything not shut in acts on the things' turn, but what waits in the cage behind a door you kept open.",
        rules: rules("cage.their-turn"),
      },
      {
        title: "A boss's name",
        text: "A boss's name hangs in lit letters over the door. Frighten the boss enough in one turn to put them all out, and it is off the air: it loses its next move. The next turn they are lit again.",
        rules: rules("cage.off-air"),
      },
      {
        title: "The last door wins",
        // W1 r2, looker-first-timer 4: a room that clears may bring more in, and the fight goes on.
        text: "A fight is won when its last thing is shut in and no more are left to come in: some rooms bring in more as they clear. As the fight is won, each cell pays prize money by the square of how many are in it, and the fullest cell counts the cards you choose from: one more than it held.",
        rules: rules("cage.win"),
      },
      {
        title: "Dares",
        // W1 r1 (looker-rules F16): a dare lost by the door that clears the room lands its forfeit at the next fight. W1 r2
        // (looker-first-timer 6): "when you took it" read as the forfeit.
        text: `A dare card bets on the next door you shut: that it holds a number of things or more, that the bars hold it with only a few to spare, or that the cage is calm. Won, it pays prize money. Lost, you lose ${FORFEIT} health at the start of the next turn, and ${STEP} more for each other dare open when you played this one. Lost as the room ends, the forfeit lands at the start of your next fight; in the run's last fight nothing is owed.`,
        rules: rules("dare.bet", "dare.won", "dare.lost", "dare.step", "dare.cleared"),
      },
      {
        title: "Your deck keeps the basics",
        text: "Every deck keeps its last Put Up Bars, its last Duck and its last Hello, Everybody!, so the Shop never takes them out. The first hand of a fight holds a Quiet Block card when your deck has one.",
        rules: rules("cage.kept", "cage.first-hand"),
      },
      // W1 r1, looker-first-timer surprises 1 to 3: what changed outcomes in Act 1 that the front page did not say.
      {
        title: "Hype and Chills",
        text: "Hype does nothing by itself: only the cards and trophies that name it use it. Each Chill frightens its thing 1 every turn, with your first card.",
        rules: rules("cage.hype"),
      },
      ...(LOOSE_AHEAD
        ? [
            {
              title: "A Hard fight you pass waits for you",
              // W1 r2, looker-first-timer surprise 1: going past is taking another stop on its row, whether or not a path
              // led to it (core run/map.ts `travel`).
              text: `If you take any other stop on a Hard fight's row of the map, whether or not your path led to it, its thing gets out. You may meet it in a Fight further on, and if you don't, it waits at the front gate at the end of Act 3. ${letIn(game)}`,
              // The map's own, which no module's rule states (content/map.ts `PLAN.passed`).
              rules: [],
            },
          ]
        : []),
    ],
  },
  sectionTitles: SECTION_TITLES,
  examples: EXAMPLES,
  exampleWords,
  // The rules that have an example: the floor the build never drops below (`pnpm wiki:check --game beast --raise-baseline`).
  baseline: fileURLToPath(new URL("./coverage.json", import.meta.url)),
  pictures: PICTURES,
  files: FILES,
  drawings: DRAWINGS,
  cardPictures: "yard/games/beast/client/skin/plain/cards.ts",
  glyphs: GLYPHS,
  mechChips,
  // What the game takes from elsewhere, the same list its client's credits page draws (../client/credits.ts), then the
  // notice of the licence its SCP-derived text and pictures, and this wiki, are shared under (./notice.ts).
  credits: [...CREDITS, NOTICE],
  licence: LICENCE_LINE,
  basedOn: BASED_ON,
  undealt: UNMET,
  // What the cage keeps in its own data, on the fight's and the thing's pages, and the run between fights for the manual
  // (./parts.ts; W1 r1, looker-rules F3, F4 and F9). The flags page is named for what it holds, in the game's words, not
  // the workshop's (W1 r2, looker-screen 10).
  own: {
    pays: (id) => oneHandPays(game, id),
    caseParts: (id) => caseParts(game, id),
    enemyParts: (id) => enemyParts(game, id),
    onPageAlone: (id) => onPageAlone(game, id),
    runParts: runParts(game),
    stops: mapStops(game),
    was: WAS,
    readings: READINGS,
    strongDeck: STRONG_DECK,
    // The only move the game itself sets that no thing's own rule puts in is a Giant Limb's, on the last turn of the act.
    lines: { flags: "What the run remembers", called: calledWhen },
    // Act 3's script sets it as the last fight ends, and its words name nobody: it stands in that act's fold.
    flagActs: { beast_a3_spider_kept: 3 },
  },
};
