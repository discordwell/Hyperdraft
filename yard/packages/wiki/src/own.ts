// What a game's wiki says in its own words, beside what the builder computes from its data: the manual's opening and
// layout, and the few lines of the pages that tell how its run works. The builder holds no game: the first game's lines
// are its own data (noir/own.ts), and any other game's are written from its words table (pack.ts `ownOf`) until its
// wiki module states its own.

import type { ActNo, CardId, Difficulty, EncounterState, EnemyUid, Game } from "@yard/core";
import type { Called } from "./behaviour.ts";
import type { Manual } from "./manual.ts";
import type { Model } from "./model.ts";
import type { Question } from "./registry.ts";

/** A rule a line cites, from the page that holds it: `rule(n)` links "rule n", `refs(ns)` links each number alone. */
export type Cite = { readonly rule: (n: number) => string; readonly refs: (ns: readonly number[]) => string };

/** The lines of the pages a game words itself, each a sentence or two, "" for none. */
export type OwnLines = {
  readonly quickStart?: string;
  /** The title and the line under it of the page `runParts` make, where they tell something else than the map, its stops and its pay. */
  readonly run?: { readonly title: string; readonly lede: string };
  /** After "All N relics." on the relics page. */
  readonly relics: string;
  /** After the cards page's note on upgrades. */
  readonly cards: string;
  /** What heads a card's words at each of its tiers, in the game's word for them; absent, "Tiers". */
  readonly tiers?: string;
  /** The rarity legend's second sentence: what offers which rarity. */
  readonly rarity: (c: Cite) => string;
  readonly intents: (c: Cite) => string;
  /** Under the figures an enemy may wear: why it wears them. */
  readonly drawnAs: (c: Cite) => string;
  /** The fights' page's lede. */
  readonly cases: (c: Cite) => string;
  /** The fold over a fight's own page, by its act. */
  readonly caseFold: (act: number) => string;
  /** The people page's lede. */
  readonly people: string;
  /** The examples page's lede. */
  readonly examples: string;
  /** The flags page's title, in the game's words; absent, "Flags" (W1 r2, looker-screen 10: the workshop's word). */
  readonly flags?: string;
  /**
   * When the moves come that only the fight itself sets, as what opens the sentence that names them: "While the fall is
   * empty: ", for every foe of the game or for each move of each foe (behaviour.ts `Called`). Absent, the page can say no
   * more than "When the fight calls for it, instead: ", which nine of Delve!'s foes said of a move (2026-12-22).
   */
  readonly called?: Called;
};

/**
 * A kind of stop on a map game's map: its glossary entry (`stop-<id>`, its line in the game's words) and the words the
 * front page's basics name it by, each linked to that entry with its tooltip (W1 r2, looker-first-timer 5: no stop kind
 * in the basics had a link or a tooltip, L103). Only the basics link them: a stop's name is a common word elsewhere.
 */
export type OwnStop = { readonly id: string; readonly name: string; readonly line: string; readonly said: readonly string[] };

/**
 * A part a game writes on a page beside what the builder computes: a heading and its sentences, in its own words. `act`:
 * the act it tells of, where it tells of one (a later act's events): the manual, which tells nothing past Act 1, leaves a
 * later act's part out, and the run's page folds the acts it holds back.
 *
 * `place`, for a part of an enemy's page: `first`, before the moves the kit lists; `moves`, in place of them and of the
 * order the kit gives, for a game whose module does more on a turn than a move's words say (Pelagic, 2026-12-22: "Strike
 * 4" lands for 5, since the hunter Grew on turn 1, and the page said both). Absent, after them. The enemy's health, its
 * traits and its own rules stand whatever the place.
 *
 * `signs`: the pictures the fight's page shows for what the part tells, in their order, over its sentences.
 *
 * `painted`: paintings under its sentences, by art key, each with its caption.
 *
 * `siteAlone`: the manual leaves it out, for it says all of it in another place.
 */
export type OwnPart = { readonly title: string; readonly lines: readonly string[]; readonly act?: number; readonly siteAlone?: true; readonly place?: "first" | "moves"; readonly signs?: readonly OwnSign[]; readonly painted?: readonly { readonly art: string; readonly says: string }[] };
/** One picture of a game's page with its number and what it says: `glyphs`, names of the client's glyph set. */
export type OwnSign = { readonly glyphs: readonly string[]; readonly n: string; readonly says: string };

/** An enemy's own parts by where they stand on its page. `moves` with none: the kit lists its moves and their order. */
export function placed(parts: readonly OwnPart[]): { readonly first: readonly OwnPart[]; readonly moves: readonly OwnPart[]; readonly after: readonly OwnPart[] } {
  return { first: parts.filter((p) => p.place === "first"), moves: parts.filter((p) => p.place === "moves"), after: parts.filter((p) => p.place === undefined) };
}

/** `WikiOwn.foe`: "Kin", and "One of Carmine's pack." */
export type OwnFoe = { readonly role: string; readonly line: string };

/** The fight as a foe comes to make its move, as a reader of its sentence sees it: who it is, and the moves it has made so far in it, by name. */
export type ReadAt = { readonly enc: EncounterState; readonly uid: EnemyUid; readonly made: readonly string[] };

/**
 * A game's own reading of each sentence that says when a foe's rule puts a move in (core `Mechanic.foePuts`), by the
 * sentence itself: whether it says that move comes now. It is written from the words, and calls nothing of the rule's, so
 * the check (simulate.ts "put") holds the one against the other. A sentence that is changed has no reading until somebody
 * reads it again, and the check says so. `"made"`: it holds, and the foe has made that move already, in the player's own
 * turn (Delve!'s King's Miner, whose pick strikes in her Work), so its own turn does nothing more.
 */
export type Readings = Readonly<Record<string, (at: ReadAt) => boolean | "made">>;

/** What things were called before their names of today, by their ids: a card's, a relic's, a glossary entry's (`TermFacts.id`). */
export type Was = { readonly [K in "cards" | "relics" | "terms"]?: Readonly<Record<string, string>> };

export type WikiOwn = {
  /** The manual, from the model: the game's own title, opening and sections. */
  readonly manual: (model: Model) => Manual;
  readonly lines: OwnLines;
  /** The card filter's name for each deck (a card's archetype), by id; a deck not named is its id with a capital. */
  readonly deckNames: Readonly<Record<string, string>>;
  /**
   * What kind of card one is by the game's own word, as its face says it, by the card's id: "Trick" (Only Skating,
   * 2026-12-23: every card of its wiki was an attack or a skill, words the game has nowhere). The cards page filters by it.
   * Absent, the chassis's types.
   */
  readonly cardType?: (card: CardId) => string;
  /** The symbols the card filter offers, in order; empty, the symbols the cards carry. */
  readonly symbols: readonly string[];
  /** A table shown at the head of a rule's section, by the rule's number. */
  readonly ruleTables: Readonly<Record<number, (model: Model) => string>>;
  /** The rule whose text leads the flags page, or null. */
  readonly flagsRule: number | null;
  /**
   * The act a flag is of, by the flag's id, for one the flags page cannot place: nothing in the content sets it (the
   * game's module does) and its words name nobody met in that act. One of an act the wiki folds away stands in its fold.
   */
  readonly flagActs?: Readonly<Record<string, ActNo>>;
  /**
   * True: the masthead and the front page's heading draw the title as the manifest writes it (W1 r1 p1, looker-screen 3;
   * delve's LN672: "Delve!"). Absent: in capitals, as the display face sets every other game's.
   */
  readonly titleAsWritten?: boolean;
  /** The old names the search still finds, each answered with the new one ("Shim: now Step Up"); no page has them (2026-12-24). */
  readonly was?: Was;
  /**
   * What a fight's page shows that its game keeps in its own module's data, by the case's id: an optional step the
   * module judges, what its cells pay (W1 r1, looker-rules F3: the third game's steps were on no page). None: nothing.
   */
  readonly caseParts?: (caseId: string, game: Game) => readonly OwnPart[];
  /**
   * When a fight's next lot comes on a setting, as a sentence ends, where that isn't once the room is clear: "as soon as
   * only one still stands". Absent or null: the kit's. Regression (Only Skating's lead, 2026-12-25): in seven of its rooms
   * the next ones come to the last who stands on Hard, and the pages said "once nobody else is standing".
   */
  readonly nextLot?: (caseId: string, on: Difficulty) => string | null;
  /** Its readings of the sentences that say when a foe's own rule puts a move in. A game with no such foe has none. */
  readonly readings?: Readings;
  /**
   * The deck every fourth fight of the behaviour check is played with, each card upgraded, for a game with a foe whose
   * sentence no starter deck can bring about (2026-12-22, the Beast's SCP-682 grows back at 40 Fright in one turn, and in
   * 4,800 moves against the starter deck it never took as much). Absent: every fight has the starter deck.
   */
  readonly strongDeck?: readonly CardId[];
  /** What an enemy's page shows from its game's module data, by its id: how hard it pushes, whether it hides (looker-rules F4). */
  readonly enemyParts?: (enemyId: string) => readonly OwnPart[];
  /**
   * Of those, the sentences the manual leaves to the page, for it says them in a section of their own or promises nothing past Act 1
   * (2026-12-28: the Beast's said the same three sentences under three things, and how each is in Acts 2 and 3).
   */
  readonly onPageAlone?: (enemyId: string) => ReadonlySet<string>;
  /**
   * A foe in the game's own words: what kind of foe it is, and who it is in a sentence. A game that gives it tells every
   * foe's moves itself (`OwnPart` placed `moves`), so no page of its site shows the kit's intent chips, their key or their
   * filter, nor the kit's words for a move (Pelagic, 2026-12-22: "HIT 3" stood on the tile of a hunter whose page says a
   * strike for 4). Null: one that none of its fights sends has no page. Absent: the kit's, from the foe's role and its moves.
   */
  readonly foe?: (enemyId: string) => OwnFoe | null;
  /** Cards that nothing gives any more and only a saved run still holds: no page has them (its entries leave them out by `without`). */
  readonly gone?: readonly string[];
  /**
   * A foe's health where the game's own module sets it and its definition does not have it: in one fight, or on its own
   * page where `caseId` is null. Absent or null: the kit's, from the definition. Regression (2026-12-23, Only Skating): the
   * page of a fight gave three Bailiffs 20 health each, and they stood there at 160.
   */
  readonly health?: (enemyId: string, caseId: string | null) => string | null;
  /** What winning a fight gives, by the case's id, in the game's own words; absent or null, the kit's (cases.ts `paysText`). */
  readonly pays?: (caseId: string) => string | null;
  /**
   * The run between fights, each part a section of the manual after its start (looker-rules F9) and of the run's own page,
   * `run.html` (W1 r1 p1, looker-rules F10: delve's events, rests, Trader and rewards had no page). None: neither.
   */
  readonly runParts?: readonly OwnPart[];
  /**
   * What gives the game's end away, behind a press wherever the site says it and left out of the manual: rules by their
   * ids, each whole (`true`) or from the words given on, and glossary terms by theirs.
   */
  readonly held?: { readonly rules?: Readonly<Record<string, true | string>>; readonly terms?: readonly string[] };
  /** The map's kinds of stop, in the glossary and linked from the front page's basics. None: a game with no map. */
  readonly stops?: readonly OwnStop[];
  /**
   * Each term's page lines by its id, the mechanic's page (registry.ts `GameTerm.page`): shown under its line in the
   * glossary, so a status's page and how a player comes by it are on the site (W1 r1, looker-screen 13; LN4001).
   */
  readonly termPages?: Readonly<Record<string, readonly string[]>>;
  /** The questions each term's page answers, by its id (registry.ts `GameTerms.questions`), after its lines in the glossary. */
  readonly termQuestions?: Readonly<Record<string, readonly Question[]>>;
  /** The questions any other page answers, by its id (registry.ts `pageOf`): a card's `c:<id>`, a relic's `r:<id>`, a foe's `e:<id>`, a rule's `u:<id>`. */
  readonly pageQuestions?: Readonly<Record<string, readonly Question[]>>;
};

/** A rule's text as it stands open, and the rest of it that is held back until asked (`WikiOwn.held`), "" for none. */
export function heldApart(own: Pick<WikiOwn, "held">, rule: { readonly id?: string; readonly text: string }): { readonly open: string; readonly held: string } {
  const from = rule.id === undefined ? undefined : own.held?.rules?.[rule.id];
  if (from === undefined) return { open: rule.text, held: "" };
  const at = from === true ? 0 : rule.text.indexOf(from);
  if (at < 0) throw new Error(`the wiki holds rule ${rule.id} back from “${String(from)}” on, which it does not say`);
  return { open: rule.text.slice(0, at).trimEnd(), held: rule.text.slice(at) };
}
