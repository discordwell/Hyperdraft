/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Beast's client: the shell (packages/shell/src/game.ts) over the chassis with beast's pack, wired from what each file
// of the client exports (the table at the end of shape.tsx), its pages dressed as the video (dress.tsx). The shell's
// build reaches this module as `virtual:yard-game`. Its id, title and hook are the manifest's, which the build hands in
// (packages/shell/vite.config.ts): no line here carries the title or the hook, so changing either is one edit to
// game.json.

import type { GameClient, GameWords } from "../../../packages/shell/src/game.ts";
import type { CardView } from "../../../packages/core/src/index.ts";
import { cardTextAt, relicText, topTier } from "../../../packages/core/src/index.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import { stoodAt } from "../../../packages/shell/src/session/stood.ts";
import { O5 } from "../content/her-name.ts";
import { game } from "../content/index.ts";
import { art, look, stage } from "./art.tsx";
import { later } from "../../../packages/shell/src/app/later.ts";
import { sayStruckOut } from "../../../packages/shell/src/ui/struck-out.tsx";
import { audio } from "./audio.ts";
import { numbers } from "./numbers.tsx";
import { cues } from "./beats.tsx";
import { UprightCover } from "./title-line.tsx";
import { CREDITS } from "./credits.ts";
import type { Dress } from "./dress.tsx";
import { DRESS } from "./dress.tsx";
import { facts, frames } from "./facts.tsx";
import { gestures } from "./gestures.tsx";
import { glyphs } from "./glyphs.tsx";
import { mapGlyphs, opened } from "./grid.tsx";
import { ON_HARD, hardLine } from "./hard.ts";
import { INTRO } from "./intro.tsx";
import { dealing, nextPictures, photosNow } from "./next.ts";
import { storySince } from "./seam.ts";
import { goesOn, runSaid } from "./ran.tsx";
import { sent } from "./sent.ts";
import type { Shape } from "./shape.tsx";
import { skins } from "./skin.tsx";
import { siteComes, stills } from "./skin/site.tsx";
import { slice } from "./slice.tsx";
import type { BeastFace } from "./table.tsx";
import { faceOf, playedGame } from "./table.tsx";
import { viewsOf } from "./views.tsx";
import { coached } from "./lesson.ts";
import { meantBy } from "./meant.ts";
import { cardFace, tipPage, upgradesFor, why } from "./wiki.tsx";
import { T, terms } from "../wiki/terms.ts";
import { turn } from "./turns.ts";
import { wearTurns } from "./skin/turns.ts";

const env = import.meta.env as Readonly<Record<string, string | undefined>>;
// The makers' page of his body (skin/body/try.ts): in a page server or a build made with `--mode makers`, and in no player's.
if ((import.meta.env.DEV || import.meta.env.MODE === "makers") && typeof location !== "undefined" && new URLSearchParams(location.search).has("him")) void import("./skin/body/try.ts").then((m) => m.tryHim());
// And the page of whoever comes for him in a body out of a painting (skin/body/try-foes.ts).
if ((import.meta.env.DEV || import.meta.env.MODE === "makers") && typeof location !== "undefined" && new URLSearchParams(location.search).has("foe")) void import("./skin/body/try-foes.ts").then((m) => m.tryFoes());
/** The game the build is of. A test outside a build has no env, and reads beast's id for both the id and the title. */
const id = env["VITE_YARD_GAME"] ?? "beast";

/** The words the cards and trophies say, each by the term that explains it (wiki/terms.ts). */
const WORDS: Readonly<Record<string, string>> = {
  Frighten: T.fright, Fright: T.fright, "extra push": T.panic, push: T.push, bar: T.bars, cage: T.cage, door: T.door, cell: T.cell, burst: T.burst, calm: T.calm,
  loose: T.loose, class: T.cls, Loud: T.loud, Quiet: T.quiet, Hype: T.hype, Block: T.block, Chill: T.creeped, Jumpy: T.spooked, Starstruck: T.starstruck,
  mark: T.mark, prize: T.prize, "prize money": T.money, "Used up": T.used, dare: T.dare,
};

/** What his Block does, on the plate's shield and on a card that gains it (core turn.ts: it goes as his next turn starts; 2.6: a held door goes past it). */
const BLOCK_LINE = "Hits take Block before health. It lasts until your next turn, and it doesn't stop what holding the door costs.";

/** A name as a pattern that matches it and nothing else. */
const escape = (x: string): string => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Each card whose name another card's or a trophy's words say, marked there as that card, its tooltip the card's own
 * words (ask A3-marks-terms): Empty the Warehouse names the cards
 * that stay. Read from the cards' words, so a card is said by its name as it stands. The shell marks a keyword in any
 * case (ui/card/keywords.ts), so a name that other words say in lower case as plain words is left out: Put Up Bars
 * was, while Squeeze In said "Put up bars equal to the push" (it says "as many bars as" now, mechanics/cage/words.ts).
 * Only the words that hold a name's letters are read for it: all of them for each name was half of the script's own start (2026-12-23).
 */
function namedCards(): Record<string, string> {
  const at = { game, combat: null };
  const cards = Object.values(game.content.cards);
  const texts = [
    ...cards.flatMap((d) => Array.from({ length: topTier(game) + 1 }, (_, tier) => ({ name: d.name, text: cardTextAt(at, d, tier) }))),
    ...Object.values(game.content.relics).map((d) => ({ name: d.name, text: relicText(at, d) })),
  ].map((x) => ({ ...x, plain: x.text.toLowerCase() }));
  const named = cards.filter((d) => {
    const name = d.name.toLowerCase(), others = texts.filter((x) => x.name !== d.name && x.plain.includes(name)).map((x) => x.text);
    const said = (flags: string) => others.flatMap((t) => [...t.matchAll(new RegExp(`(?<![\\w-])${escape(d.name)}s?(?![\\w-])`, flags))].map((m) => m[0]));
    const exact = said("g");
    return exact.length > 0 && said("gi").length === exact.length;
  });
  return Object.fromEntries(named.map((d) => [d.name, `A card: ${cardTextAt(at, d, 0)}`]));
}

/**
 * Every string here is a player's, held to docs/yard/harness/WORDS.md: the game's own words, plain, with none of the
 * voice page's period words (docs/yard/beast/words/VOICE.md), and every number one the rules hold, read from the cage's
 * and the statuses' own tuning so no number here goes stale.
 *
 * `keywords` are the terms the cards' and the trophies' own words say (mechanics/cage/words.ts `cageCardText`, the
 * trophies' `says`), each a tooltip away: the shell marks a keyword wherever a card's or an offered trophy's words say
 * it, any case, with a plural s (packages/shell/src/ui/card/keywords.ts, ui/Offer.tsx), and nowhere else. A term only a
 * plate says (Hiding) is the plate's own tooltip (cage.tsx), which a keyword here would never reach.
 */
export const words: GameWords = {
  intro: INTRO,
  title: env["VITE_YARD_TITLE"] ?? id,
  hook: env["VITE_YARD_HOOK"] ?? null,
  // 2026-12-27: what the last fight's page says before the gate opens, or the tape runs back.
  over: { won: "Everybody's back in.", lost: "They got you." },
  // G2: the cover's two drawers (history.tsx); the history unit settles their words.
  drawers: { deck: "Deck", map: "Map", videos: "Past videos", book: "The Site's book", draw: "Draw pile", discard: "Discard pile" },
  block: { word: "Block", line: BLOCK_LINE },
  keywords: {
    ...namedCards(),
    // One explanation of each word, read in one go (2026-12-23): its page's in the wiki, for a card marks the wiki's terms.
    ...Object.fromEntries(Object.entries(WORDS).map(([word, id]) => [word, terms.terms.find((t) => t.id === id)!.short])),
    "Gone for good": "Once played, it's out of your deck for the rest of the run.",
  },
  // What the game takes from elsewhere (credits.ts; LN230, LN356): the shell's credits page, reached from the title and
  // the settings.
  credits: CREDITS,
  // What Hard does, from the pack's economy (hard.ts; LN230), and what Regular is, for the title.
  regular: "Easier fights. Good for a first run.",
  hard: hardLine(game.content.economy),
  // The one line under a way to begin, HARD's (as asked, 2026-12-24).
  starts: { hard: ON_HARD },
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
  // The game's terms (wiki/terms.ts), marked in every sentence the shell and the client draw (ui/Words.tsx).
  words: { ...words, terms },
  // The in-game wiki's cards and foes drawn as the game draws them, the fight a refused action's Why sends, the page of a
  // tooltip the shell draws from the game's words (wiki.tsx). `frame`: the wiki every game is
  // to have, in this game's dress, which comes with it.
  wiki: { cardFace, meant: meantBy, why, thingPage: tipPage, foes: { stills, key: look.figureArt }, frame: later(async () => (await import("./skin-wiki.tsx")).DRESS) },
  // A card offered shows its upgrades in the shell's held explanation (the explanation grammar's rule 7; wiki.tsx).
  upgradesOf: (face, m) => upgradesFor(face, m?.obs == null ? game : playedGame(m.obs)),
  better: "own",
  coached,
  // Its first fight comes in as every later one does (2026-12-24: that was the lesson's end, which no longer lies before it).
  comesIn: true,
  engine: dealing,
  // "Why did I lose?" (packages/lookback): the workers it is worked out in, made when a player presses it.
  lookback: () => new Worker(new URL("./lookback.worker.ts", import.meta.url), { type: "module" }),
  skin: skins,
  art,
  // The page of a run kept looks for money's sign as `gold`, and for the plan's marks. Regression (a player on a phone, 2026-12-28): it wrote
  // "Gold +2", and a square of dashes stood for the fights every way leads through and for the boss.
  glyphs: { ...glyphs, gold: glyphs.prize },
  stopGlyphs: () => mapGlyphs(),
  // The way back's lines have the signs of the plan of their act: Act 3's last stop is the gate (2026-12-24).
  stood: (o) => stoodAt<Shape>({ stopGlyphs: () => mapGlyphs(undefined, o.run.act) }, o.run.map === undefined ? o : { ...o, run: { ...o.run, map: opened(o.run.map) } }),
  slice,
  cues,
  stage,
  // An aimed card is dragged onto a loose thing, any other card onto the stage; each end of the turn is its own control,
  // and every other action is clicked (gestures.tsx).
  gestures,
  // The cards beside the one that is up go aside by the hand's own row (fight.tsx).
  handMoves: { way: 0 },
  frames,
  facts,
  // The game's sound (audio.ts; L47, LN202): its synthesized effects, a bed under every page, and the rules that choose them.
  audio,
  // The numbers of a blow, as large as it is and there to be read (numbers.tsx; 2026-12-23).
  numbers,
  hooks: null,
  // The shared look at the draw pile (Sneak Peek; the shell's ui/Sort.tsx) shows its cards in the faces the hand wears,
  // and says where the kept cards go.
  sort: { face: (c, o): BeastFace => ({ ...faceOf(c as unknown as CardView, c.uid, o), looked: true }), line: () => LOOK_ASKS, lineTip: (choice) => LOOK_LINE(choice.cards.length) },
  nextPictures,
  // A fight comes with the Site it is drawn in, and is not drawn under the story before that is here. Regression (a line of
  // 130 KB a second, 2026-12-24): its hand asked for the Site's 460 KB beside the story's first picture, which came 2 s later for it.
  needs: (page, obs) => {
    if (page !== "fight") return null;
    photosNow(obs);
    return siteComes();
  },
  storySince: (m) => storySince(m.history?.scenes),
  sent,
  // The kit's stage 2 (2026-12-19): the owner asked to play beast on a phone, by touch alone, held sideways (phone/).
  forms: ["desk", "phone"],
  // His window is 1728 by 934 (the owner's brief, 2026-12-22): every page fills it.
  fillsWindow: true,
  settleMs: 500,
  // The title's own picture, on a phone held upright: the hall he films in, and him in it, waving.
  cover: { scene: UprightCover, early: true },
  // How far a run got and what beat him, as the browser remembers it (ran.tsx).
  runSaid,
  goesOn,
  renamed: { "O-5": O5 },
  turn,
};

/** The look's words on the page: the choice alone. Where the kept cards go is under the pointer on it (the owner's rule, 2026-12-23). */
const LOOK_ASKS = "Keep or discard";

/**
 * What the look's line says under the pointer: the cards kept wait on top for the next hand, as a card put back does (cage.put-back), so a card's
 * draw after the look (Sneak Peek's own) takes from under them. Regression (the check of the look, 2026-12-20): the
 * shell's line said the card on the left is drawn first, and Sneak Peek's draw took another card.
 */
const LOOK_LINE = (n: number): string => (n === 1 ? "If you keep it, it waits for your next hand." : "The cards you keep wait for your next hand, the left one first.");

// The page's own sheet for how one page becomes the next; a test draws no page.
if (typeof document !== "undefined") wearTurns(document);
// O5's name in every label a voice reads (../content/her-name.ts).
if (typeof document !== "undefined") sayStruckOut(document);

export default defineGame<Shape>(clientWith(DRESS));
