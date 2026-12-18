/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Beast's client: the shell (packages/shell/src/game.ts) over the chassis with beast's pack, wired from what each file
// of the client exports (the table at the end of shape.tsx), its pages dressed as the video (dress.tsx). The shell's
// build reaches this module as `virtual:yard-game`. Its id, title and hook are the manifest's, which the build hands in
// (packages/shell/vite.config.ts): no line here carries the title or the hook, so changing either is one edit to
// game.json.

import type { GameClient, GameWords } from "../../../packages/shell/src/game.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { STARSTRUCK_BPS } from "../content/statuses.ts";
import { cageTuning } from "../mechanics/cage/tuning.ts";
import { cellPay } from "../mechanics/cage/value.ts";
import { MARKS } from "../mechanics/cage/words.ts";
import { art, stage } from "./art.tsx";
import { audio } from "./audio.ts";
import { cues } from "./beats.tsx";
import { HYPE_INTO } from "./cage.tsx";
import { CREDITS } from "./credits.ts";
import type { Dress } from "./dress.tsx";
import { DRESS } from "./dress.tsx";
import { engine } from "./engine.tsx";
import { facts, frames } from "./facts.tsx";
import { gestures } from "./gestures.tsx";
import { glyphs } from "./glyphs.tsx";
import { hardLine } from "./hard.ts";
import { INTRO } from "./intro.ts";
import type { Shape } from "./shape.tsx";
import { skins } from "./skin.tsx";
import { slice } from "./slice.tsx";
import { viewsOf } from "./views.tsx";

const env = import.meta.env as Readonly<Record<string, string | undefined>>;
/** The game the build is of. A test outside a build has no env, and reads beast's id for both the id and the title. */
const id = env["VITE_YARD_GAME"] ?? "beast";

const cage = cageTuning(game);

/** A share in basis points as a person says it: "half", "a quarter". */
function share(bps: number): string {
  const said: Readonly<Record<number, string>> = { 2500: "a quarter", 5000: "half", 7500: "three quarters", 10000: "all" };
  return said[bps] ?? `${bps / 100} percent`;
}

/** What his Block does, on the plate's shield and on a card that gains it (core turn.ts: it goes as his next turn starts; 2.6: a held door goes past it). */
const BLOCK_LINE = "Hits take Block before health. It lasts until your next turn, and it doesn't stop what holding the door costs.";

/**
 * Every string here is a player's, held to docs/yard/harness/WORDS.md: the game's own words, plain, with none of the
 * voice page's period words (docs/yard/beast/words/VOICE.md), and every number one the rules hold, read from the cage's
 * and the statuses' own tuning so no number here goes stale.
 *
 * `keywords` are the terms the cards' and the trophies' own words say (mechanics/cage/words.ts `cageCardText`, the
 * trophies' `says`), each a tooltip away: the shell marks a keyword wherever a card's or an offered trophy's words say
 * it, any case, with a plural s (packages/shell/src/ui/card/keywords.ts, ui/Offer.tsx), and nowhere else. Together they
 * give the cage's rules on the first hand (synthesis 2.1 to 2.6): Fright fills a thing's nerve and it runs in, the bars
 * must cover the push, and a short cage is held or bursts. A term only a plate says (a class's name, Hiding) is the
 * plate's own tooltip (cage.tsx), which a keyword here would never reach. Each count's line says what raises it and
 * what it does for him (LN172, LN174; synthesis 2.9).
 */
export const words: GameWords = {
  intro: INTRO,
  title: env["VITE_YARD_TITLE"] ?? id,
  hook: env["VITE_YARD_HOOK"] ?? null,
  // G2: the cover's two drawers (history.tsx); the history unit settles their words.
  drawers: { deck: "Deck", map: "Map", videos: "Past videos", book: "The Site's book", draw: "Draw pile", discard: "Discard pile" },
  block: { word: "Block", line: BLOCK_LINE },
  keywords: {
    Frighten: "Gives it that much Fright. The moment a thing's Fright reaches its nerve, it runs into the cage.",
    Fright: "What fills a thing's nerve. Once it reaches the nerve, the thing runs into the cage, and every point past it is panic.",
    nerve: "How much Fright a thing takes before it runs into the cage. The bar under it fills with its Fright.",
    panic: "Fright past a thing's nerve. Each point of it makes the thing push the bars 1 harder, and calming the cage takes it off.",
    push: "How hard what is in the cage pushes on the bars: each thing's own push, which its class sets, and its panic.",
    bar: `What the cage holds with. As your turn ends with something in the cage, the door shuts on it if the bars cover the push, and the cell takes every bar, or only those it needs where a card or trophy says so. If they're short, you hold the door for ${cage.doorPrice} health for each bar short, or the cage bursts.`,
    cage: "The open cage in the room. A thing runs into it the moment its Fright reaches its nerve. No card can aim at a thing in it, but every Loud card still reaches it.",
    door: "The cage's door. When it shuts, everything in the cage goes into one cell, out of the fight, and a new cage stands open.",
    cell: `Where a shut door puts what was in the cage, out of the fight. When you win the fight, each cell pays prize money: ${cellPay({ heads: 1, classes: [] }, false)} for a cell of one, ${cellPay({ heads: 2, classes: [] }, false)} for two, ${cellPay({ heads: 3, classes: [] }, false)} for three.`,
    loose: "In the room: not in the cage and not shut in a cell.",
    class: "How hard a thing is to hold. Its mark under it shows its class, and the harder the class, the harder it pushes the bars.",
    Loud: "When the card has done its act, everything not shut in takes this much Fright, in the cage or out, its own target too.",
    Quiet: "It makes no noise: nothing takes Fright from it but what its words say.",
    "big noise": `The Loud of your cards of Loud ${cage.bigLoud} or more played this turn, added up. It is gone when the turn ends.`,
    // How Hype is gained, said first (the first-timer, T7 r3, 2026-12-12: a reward card's Hype tip said only "It does
    // nothing by itself", and Megaphone was offered twice before any card that gains it). LN175: understood as built.
    // "at 0" alone was false while The Biscuit Tin was held (G2 r1 p1, the first-timer, 2026-12-17). Turn It Up turns it
    // into cards drawn, which the line left out (G2 r2 p0, the first-timer 7, 2026-12-17).
    Hype: `A count you build up in a fight: a card that says "gain Hype" adds to it. It never falls by itself, and the cards that name it turn it into ${HYPE_INTO}. It starts each fight at 0, unless a trophy gives you some.`,
    Block: BLOCK_LINE,
    Cornered: `It got out when the cage burst. Each of its hits lands ${share(cage.cornerBps)} again as hard for each time it got out, until you cage it.`,
    Spooked: MARKS.spooked.tip,
    // As the pack's note says it since T5 r9 (content/statuses.ts): it lasts the thing's next turn, whatever it does then.
    Starstruck: `Its hits next turn are ${share(10000 - STARSTRUCK_BPS)} softer.`,
    prize: MARKS.prize.tip,
    "prize money": "The run's money. Cells and won dares pay it, and the shop takes it.",
    "Used up": "Once played, it's out until the fight ends.",
    dare: "A bet on your next door. The next door that shuts judges it, held or not, and a burst before it loses it. Won, it pays the prize money it names. Lost, it takes the health it names at the start of your next turn.",
    forfeit: "What a lost dare costs you: health, taken at the start of your next turn.",
  },
  // What each kind of card means, by the word its face shows (table.tsx KIND_WORD): its kind tag's tooltip (LN160, ask
  // T7-kind-tip; the first-timer, T7 r1 p1: the tag's tooltip said the card's name again). Each true of every card that
  // wears it: a scare names one thing and a skill names none (test/words.test.tsx; test/tips.test.tsx reads every tag).
  kinds: {
    scare: "You pick one loose thing for it.",
    skill: "It needs no pick: it works on the cage, on you, on your cards or on the whole room.",
    junk: "It takes a place in your hand and can't be played.",
  },
  // What the game takes from elsewhere (credits.ts; LN230, LN356): the shell's credits page, reached from the title and
  // the settings.
  credits: CREDITS,
  // What Hard does, from the pack's economy (hard.ts; LN230), on the new-run page.
  hard: hardLine(game.content.economy),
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
  // An aimed card is dragged onto a loose thing, any other card onto the stage; each end of the turn is its own control,
  // and every other action is clicked (gestures.tsx).
  gestures,
  frames,
  facts,
  // The game's sound (audio.ts; L47, LN202): its synthesized effects, a bed under every page, and the rules that choose them.
  audio,
  hooks: null,
};

export default defineGame<Shape>(clientWith(DRESS));
