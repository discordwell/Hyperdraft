/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Beast's client: the shell (packages/shell/src/game.ts) over the chassis with beast's pack, wired from what each file
// of the client exports (the table at the end of shape.tsx), its pages dressed as the video (dress.tsx). The shell's
// build reaches this module as `virtual:yard-game`. Its id, title and hook are the manifest's, which the build hands in
// (packages/shell/vite.config.ts): no line here carries the title or the hook, so changing either is one edit to
// game.json.

import type { GameClient, GameWords } from "../../../packages/shell/src/game.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { dareTuning } from "../mechanics/dare/tuning.ts";
import { penTuning } from "../mechanics/pen/tuning.ts";
import { art, stage } from "./art.tsx";
import { cues } from "./beats.tsx";
import type { Dress } from "./dress.tsx";
import { DRESS } from "./dress.tsx";
import { engine } from "./engine.tsx";
import { facts, frames } from "./facts.tsx";
import { gestures } from "./gestures.tsx";
import { glyphs } from "./glyphs.tsx";
import { INTRO } from "./intro.ts";
import type { Shape } from "./shape.tsx";
import { skins } from "./skin.tsx";
import { slice } from "./slice.tsx";
import { viewsOf } from "./views.tsx";

const env = import.meta.env as Readonly<Record<string, string | undefined>>;
/** The game the build is of. A test outside a build has no env, and reads beast's id for both the id and the title. */
const id = env["VITE_YARD_GAME"] ?? "beast";

const pen = penTuning(game);
const dare = dareTuning(game);
/** The rattle by class, least first, as a person lists it: "1, 2 or 4". */
const rattles = [...new Set(Object.values(pen.rattle))].sort((a, b) => a - b);
const orList = (ns: readonly number[]): string => (ns.length <= 1 ? String(ns[0] ?? 0) : `${ns.slice(0, -1).join(", ")} or ${ns[ns.length - 1]!}`);

/** What his Block does, on the plate's shield and on a card that gains it (core turn.ts: it goes as his next turn starts). */
const BLOCK_LINE = "Hits take Block before health. It lasts until your next turn.";

/**
 * Every string here is a player's, held to docs/yard/harness/WORDS.md: the game's own words, plain, with none of the
 * voice page's period words (docs/yard/beast/words/VOICE.md), and every number one the rules hold.
 *
 * `keywords` are the terms the cards' own text says (mechanics/pen/words.ts `penCardOpText`, the dare's bet), each a
 * tooltip away: the shell marks a keyword wherever a card's text says it, any case, with a plural s
 * (packages/shell/src/ui/card/keywords.ts), and nowhere else. Together they give the pen's rules on the first hand (M1,
 * LN43): what a thing's Fright does at its nerve and past it, what the bars must meet, and what the door costs. A term
 * only a plate says (nerve, push, panic, a class, a status) is the plate's tooltip, which a keyword here would never
 * reach. The day's line follows the default variant's rule (as decided: the lock).
 */
export const words: GameWords = {
  intro: INTRO,
  title: env["VITE_YARD_TITLE"] ?? id,
  hook: env["VITE_YARD_HOOK"] ?? null,
  drawers: { deck: "Deck", map: "Map" },
  block: { word: "Block", line: BLOCK_LINE },
  keywords: {
    Frighten: "Gives it that much Fright. Once a thing's Fright reaches its nerve, it runs into the pen when you end your turn, and every point past its nerve makes it push the bars 1 harder.",
    Loud: "When you play the card, every loose thing takes this much Fright, its target too.",
    bar: "What the pen holds with. When you end your turn, the pen holds if its bars are at least what everything in it pushes with. If they're short, it bursts: the bars are gone, and everything in it gets out.",
    Block: BLOCK_LINE,
    pen: "The open cage in the room. Anything frightened to its nerve runs into it when you end your turn, and you win the fight once the last thing is shut in.",
    loose: "Anything not in the pen and not shut in a cell.",
    door: "The pen's door, which you set before you end your turn. Hold it, and everything in the pen loses its next move. Shut it, and if the bars hold, everything in the pen is caught in a cell and leaves the fight, taking the bars with it.",
    day:
      pen.hundredDays === "as-given"
        ? `The days chalked on the pen's door, one for each bar a thing held in the pen rattles off. When the door has ${pen.hundred} days on it, it locks by itself and catches everything behind it, whatever the bars.`
        : `The days chalked on the pen's door, one for each bar a thing held in the pen rattles off. Every ${pen.countUpEvery} days on it add a bar the rattle can't take.`,
    rattle: `As the things' turn ends, each thing held in the pen rattles ${orList(rattles)} bars off it, by its class, and a day is chalked on the door for each bar.`,
    pot: "A prize the things will run in for. When you end your turn, a loose thing the pot covers runs into the pen and takes what it was short of its nerve, and it pushes the bars that much less. The pot starts each fight empty.",
    // How Hype is gained, said first (the first-timer, T7 r3, 2026-12-12: a reward card's Hype tip said only "It does
    // nothing by itself", and Megaphone was offered twice before any card that gains it).
    Hype: "A count you build up in a fight: a card that says \"gain Hype\" adds to it. Cards that read Hype grow with it. It starts each fight at 0.",
    dare: `A bet on yourself. Win it and it pays ${dare.paysPerHead} prize money for each thing it bets on. Lose it and it hits you for ${dare.forfeit} at the start of your next turn, ${dare.step} more for each dare already open when you took it.`,
    Exhaust: "Once played, it's out until the fight ends.",
    kind: "Things with the same name are one kind.",
    status: "A chip under a thing, like Shaken or Riled.",
  },
  // What each kind of card means, by the word its face shows (table.tsx KIND_WORD): its kind tag's tooltip (LN160, ask
  // T7-kind-tip; the first-timer, T7 r1 p1: the tag's tooltip said the card's name again).
  // Each true of every card that wears it. Regression (the looker-rules, T7 r6, 2026-12-12): SKILL said "bars, Block,
  // cards or Hype" on Hello, Everybody! and Lights Out (their noise alone), Raise the Stakes (the pot), Jump Cut (the
  // days), Everybody Back In and Megaphone (a rule for the rest of the fight).
  kinds: {
    scare: "Its words frighten things, more than its Loud number does.",
    skill: "Any other card: bars, Block, cards, Hype, the pot, the days, a rule for the rest of the fight, or its Loud number alone.",
    junk: "It takes a place in your hand and can't be played.",
  },
};

/**
 * The client with its pages dressed as `dress` says (dress.tsx): the views drawn in its window and under its bar, and the
 * window handed to the shell (`GameClient.frame`), which draws the page round it, clips the stage to it and stands the
 * run's introduction in it.
 */
export const clientWith = (dress: Dress | null): GameClient<Shape> => ({
  ...client,
  views: viewsOf(dress),
  ...(dress === null ? {} : { frame: dress.frame }),
});

const client: Omit<GameClient<Shape>, "views" | "frame"> = {
  id,
  ns: namespaceOf(id),
  words,
  engine,
  skin: skins,
  art,
  glyphs,
  slice,
  cues,
  stage,
  // An aimed play with more than one thing to aim at is a drag onto it; every other play, a door setting, the play disc
  // and every other action are clicked (gestures.tsx).
  gestures,
  frames,
  facts,
  audio: null,
  hooks: null,
};

export default defineGame<Shape>(clientWith(DRESS));
