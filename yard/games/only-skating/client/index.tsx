/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Only Skating's client: the shell (packages/shell/src/game.ts) over the chassis with the game's pack, wired from what
// each file of the client exports (the table at the end of shape.tsx; T7 r1, the architect's plan). The shell's build
// reaches this module as `virtual:yard-game`. Its id, title and hook are the manifest's, which the build hands in
// (packages/shell/vite.config.ts), so changing either is one edit to game.json. Its words' meanings are the game's terms
// (wiki/terms.ts, T7 r5), handed to the shell whole, so every rule word opens its popout and its wiki page (LN496), and
// it lays its pages out on the desk and on a phone (`forms`).

import type { Game } from "../../../packages/core/src/index.ts";
import { cardTextAt, relicText, topTier } from "../../../packages/core/src/index.ts";
import { later } from "../../../packages/shell/src/app/later.ts";
import type { GameClient, GameWords } from "../../../packages/shell/src/game.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import { termsOf as withStatusRows } from "../../../packages/wiki/src/game-terms.ts";
import type { GameTerms } from "../../../packages/wiki/src/registry.ts";
import { compileTerms, findTerms } from "../../../packages/wiki/src/registry.ts";
import { game } from "../content/index.ts";
import { blessingsOf } from "../mechanics/debt/blessings.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import { terms, termsFor } from "../wiki/terms.ts";
import { art, stage } from "./art.tsx";
import { audio } from "./audio.ts";
import { cues } from "./beats.tsx";
import { CREDITS } from "./credits.ts";
import type { Dress } from "./dress.tsx";
import { DRESS } from "./dress.tsx";
import { runSaid } from "./counted.ts";
import { engine } from "./engine.tsx";
import { facts, frames } from "./facts.tsx";
import { needs } from "./first.ts";
import { gestures } from "./gestures.tsx";
import { glyphs } from "./glyphs.tsx";
import { mapGlyphs } from "./grid.tsx";
import { hardLine, regularLine } from "./hard.ts";
import { heard } from "./heard.ts";
import { INTRO } from "./intro.ts";
import { look } from "./kept.ts";
import { viewsOf } from "./laid.tsx";
import { lesson } from "./lesson.ts";
import { nextPictures } from "./next.ts";
import { sent } from "./sent.ts";
import type { Shape } from "./shape.tsx";
import { FORMS_LAID, partyGlyph } from "./shape.tsx";
import { skins } from "./skin.tsx";
import { slice } from "./slice.tsx";
import { faceOf, meantBy } from "./table.tsx";
import { printedFace, upgradeFaces } from "./turn.tsx";
import { turn } from "./turns.ts";
import { WAY, WayStrip, stood } from "./way-back.tsx";
import { foePicture } from "./wiki.ts";

const env = import.meta.env as Readonly<Record<string, string | undefined>>;
/** The game the build is of. A test outside a build has no env, and reads this game's id for the id and the title. */
const id = env["VITE_YARD_GAME"] ?? "only-skating";

/**
 * Every rules text a player reads on a card or a thing offered: each card at each tier a run reaches, each board part,
 * each blessing's words. A text the line cannot word yet is left out.
 */
export function rulesTexts(g: Game): readonly string[] {
  const tc = { game: g, combat: null };
  const tiers = Array.from({ length: Math.max(1, topTier(g)) + 1 }, (_, t) => t);
  const safe = (f: () => string | null): string[] => {
    try {
      const t = f();
      return t === null ? [] : [t];
    } catch {
      return [];
    }
  };
  const blessings = (): string[] => {
    try {
      return blessingsOf(debtTuning(g)).map((b) => b.says);
    } catch {
      return [];
    }
  };
  return [...Object.values(g.content.cards).flatMap((c) => tiers.flatMap((t) => safe(() => cardTextAt(tc, c, t)))), ...Object.values(g.content.relics).flatMap((r) => safe(() => relicText(tc, r))), ...blessings()];
}

/**
 * The game's whole registry as the shell is handed it (T7 r5, unit words; LN496, LN606): its terms (wiki/terms.ts) over
 * its status table's rows (packages/wiki/src/game-terms.ts), so a status chip anchors its term as a kind on the bar or a
 * god's mark does. Every sentence the shell draws marks these terms (ui/Words.tsx): a hover opens the popout, a click
 * the term's page in the game's wiki panel. The wiki builds the same registry from the same file. The page itself takes
 * the file's `terms`, which are these at the pack's own tuning, and which a build gives it without the pages and the
 * questions (the shell's node/terms.ts): asked for through this function they all came before the title, 12 KB packed.
 */
export const registryOf = (g: Game): GameTerms => withStatusRows(g, termsFor(g));

/**
 * Every term the client can explain, by each word it is written as (its name and its forms), with its popout: what a
 * part of the client or a test reads one meaning by ("ride", "Grip", "debt").
 */
export function termsOf(g: Game): Readonly<Record<string, string>> {
  return Object.fromEntries(registryOf(g).terms.flatMap((t) => [t.name, ...(t.forms ?? [])].map((f) => [f, t.short] as const)));
}

/**
 * The terms the pack's rules text says, by the word as it says it, each with its popout: the shell's keywords, which mark
 * a card's words only for a game that gives no terms (ui/card/Card.tsx). This game gives its terms, so they mark its cards
 * as written (registry.ts: a capitalised form only as written), and the page has no keywords (`words` below); these stay
 * for the tests that hold a card's words to what explains them. A card says what it does in the rule's words and does not explain the mechanic (LN495): the popout and the wiki do.
 */
export function keywordsOf(g: Game): Readonly<Record<string, string>> {
  const c = compileTerms(registryOf(g));
  return Object.fromEntries(rulesTexts(g).flatMap((text) => findTerms(c, text).map((h) => [text.slice(h.start, h.end), h.term.short] as const)));
}

/** What a trick is, on its face's kind tag (table.tsx `faceOf`: a card that prints a symbol). */
const TRICK = "A trick: it puts its symbols on the bar and its points in your line. Nothing hits until the line lands.";
/** What a plain card is, on its face's kind tag: a card that prints no symbol. */
const PLAIN = "A plain card, not a trick: it puts no symbol on the bar. It adds damage, which the multiplier doesn't touch.";

/** What a card that stays in play is, on its face's kind tag. */
const STAYS = "A Style: it stays in play until the fight ends.";

/** Block, whose word and popout the plate's shield says. */
const blockTerm = terms.terms.find((t) => t.id === "block") ?? { name: "Block", short: "A hit takes Block before it takes health." };

/**
 * Every string here is a player's, held to docs/yard/harness/WORDS.md and the game's voice page, in the pack's names.
 * The title and the hook are the manifest's; the introduction is the pack's (intro.ts).
 */
export const words: GameWords = {
  intro: INTRO,
  title: env["VITE_YARD_TITLE"] ?? id,
  hook: env["VITE_YARD_HOOK"] ?? null,
  // The map is "Map", never the zine (VOICE.md: a control's words stay plain).
  drawers: { deck: "Deck", draw: "Draw pile", discard: "Discard pile", map: "Map" },
  keywords: {},
  terms,
  block: { word: blockTerm.name, line: blockTerm.short },
  // A face's kind tag, by the kind its face shows (table.tsx `faceOf`: `trick` for a card that prints a symbol, `style` for
  // one that stays in play, `plain` for one that prints none, else the card's type).
  kinds: { trick: TRICK, plain: PLAIN, style: STAYS, attack: TRICK, skill: PLAIN, junk: "It takes a place in your hand, and nothing plays it." },
  credits: CREDITS,
  hard: hardLine(game.content),
  ...(regularLine(game.content) === null ? {} : { regular: regularLine(game.content)! }),
};

/**
 * The client with its pages dressed as `dress` says (dress.tsx): the views drawn in its window and under its bar, and the
 * window handed to the shell (`GameClient.frame`). This game has none (DRESS is null).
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
  // UNDO: where each page of a run stood, and the strips its list is of (way-back.tsx).
  // On our own map whoever waits in the undercity stands there; a page that draws signs alone has the undercity's own, as the plan page has (wiki/plan.ts).
  stopGlyphs: () => ({ ...mapGlyphs(), door: partyGlyph("undercity"), under: partyGlyph("undercity") }),
  stood,
  wayBack: { Line: WayStrip, ...WAY },
  slice,
  // What each moment looks like (beats.tsx), and what it sounds like (heard.ts).
  cues: heard(cues),
  stage,
  // The gesture table (gestures.tsx): a card dragged onto the stage or its foe, the line dragged onto a foe to land,
  // the kicktail sticker clicked to ride on or end the turn, every other action clicked.
  gestures,
  // Her hand lays its own row round the card looked at (hand-row.ts); the shell moves each card there (ui/hand/moves.ts).
  handMoves: { way: 0, waits: "hand" },
  // The tutorial, for whoever asks for it on the title or in Settings: six positions (lesson.ts).
  lesson,
  frames,
  facts,
  // The desk and a phone held on its side (LN4011 to LN4014; the architect's decision 3).
  forms: FORMS_LAID,
  // His window is 1728 by 934 (the owner, 2026-12-22): every page fills it, with no plain band at its sides.
  fillsWindow: true,
  // The title is one picture: it has no edge inside a window of 21 by 9 either (lead, 2026-12-24).
  titleFills: 2400,
  // One page rides past and the next comes (turns.ts).
  turn,
  // A fight's page comes when it can stand there whole; until then the one before it stays (first.ts).
  needs,
  // The first one too: they step up and the cards are dealt.
  comesIn: true,
  // A card's upgrades in its held explanation, the shell's one way for every game (LN528): a right click on an offered
  // or chosen card, or a finger's hold, shows each tier above it as the card it becomes (turn.tsx `upgradeFaces`).
  upgradesOf: (face) => upgradeFaces(face),
  // A card of a look at the draw pile (Scout's) is the card it is in her hand, with its picture and its number.
  sort: { face: (c) => faceOf(c as unknown as Parameters<typeof faceOf>[0]) },
  // Its own sounds over one track (audio.ts).
  audio,
  // What she meets next is fetched behind the page (next.ts).
  nextPictures,
  // Where a run stands and what beat her, for the runs the shell remembers (end.tsx).
  runSaid,
  // What the page of a run she kept is told by, the gods' gifts with it (kept.ts).
  kept: { look },
  sent,
  hooks: null,
  // `frame`: the wiki every game has, in this game's dress, which comes with it.
  wiki: { cardFace: printedFace, meant: meantBy, foes: { key: foePicture }, frame: later(async () => (await import("./skin-wiki.tsx")).DRESS) },
};

export default defineGame<Shape>(clientWith(DRESS));
