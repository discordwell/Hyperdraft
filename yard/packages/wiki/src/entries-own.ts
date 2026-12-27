// What only a person can say of a game for its wiki (`wiki/entries.json`): `games/<id>/wiki/entries.ts` exports
// `entries: OwnEntries`. All of it may be left out, and everything is said by the id of what it is about, so nothing the
// rules know is written here a second time. Tips on play stand beside it, in `games/<id>/wiki/hints.ts` (hints.ts).
//
// Every line may link. The words and names of the game are found in it by themselves. `[c:coal_shovel]` says the name on a
// card's, a relic's, a foe's or an event's face and links to it, so a new name needs no line changed; `[Name]` links by that
// name, and `[[t:heat|steam]]` says what one likes.
//
// Browser-safe: it imports types only.

import type { Action, GameState } from "@yard/core";
import type { Address, DeckEntry, Entries, EventEntry, EventKind, Group, Mistake, PageEntry, Pic, Plan, Row, Section, SectionId, Side, Say, SignEntry, StopEntry } from "./entries.ts";

/**
 * Where a foe that no fight sends is met all the same: the game itself brings it into `fight`, and `from` makes of that
 * fight as it begins the moment just before. The table on its page is played from there, since a fight can add to its hits
 * and a move of its can need who is there with it. `ends`: which of the ways to end a turn is taken there, if not the first.
 */
export type ComesInto = { readonly fight: string; readonly from: (begun: GameState) => GameState; readonly ends?: (ways: readonly Action[]) => Action | undefined };

/** A foe as a person tells it. */
export type OwnFoe = {
  /** What makes it another foe than the rest, in one sentence. Absent: the rules' own first line on it. */
  readonly rule?: string;
  /** What helps against it, where the game has no `hints.ts` that says it. */
  readonly hint?: string;
  /** What it looks like, for the search. */
  readonly looks?: string;
  /** What it has its eye on, by the ids of `aims`, beside what its signs say (`aimOf`). */
  readonly aims?: readonly string[];
  readonly asks?: readonly string[];
  /** No table of its turns, in a fight or on its own page: what it does hangs on what is played, so a number told beforehand is not what comes. Its rule says it. */
  readonly turns?: false;
  readonly comesInto?: ComesInto;
  /** Where it comes from, and the page of that outside the game: a work it is taken from. */
  readonly from?: { readonly says: string; readonly page: string };
};

/** A relic with a story of its own: what is told of it, and the work it is taken from with that work's page outside the game. */
export type OwnRelic = { readonly told?: readonly string[]; readonly source?: { readonly says: string; readonly page: string } };

export type OwnEntries = {
  readonly say?: Say;
  readonly sections?: Readonly<Partial<Record<SectionId, Section>>>;
  /** The pictures its dress draws itself (the shell's `WikiFrame.Pic`), by the names the page asks for them: no table of pictures has them. */
  readonly drawn?: readonly Pic[];
  readonly how?: NonNullable<Entries["how"]>;

  /** A word said to somebody who knows none of the others: one or two sentences, by the word's id. */
  readonly plain?: Readonly<Record<string, string>>;
  /** What a word is called on its page, by its id, where its term's name has a number's place in it ("Stung N") or is another word's too. */
  readonly called?: Readonly<Record<string, string>>;
  /** Of those, the ones everybody knows once a fight or two is over (entries.ts `WordEntry.known`). */
  readonly known?: readonly string[];
  /** By a word's id, the thing whose picture says best what it means: a card, a foe, a relic, an event or a stop. One that still waits is not shown with a word that does not. */
  readonly shows?: Readonly<Record<string, Address>>;
  /** The words that are needed first, in their order. */
  readonly first?: readonly string[];
  /** The words as they are listed, each group in its order. */
  readonly wordGroups?: readonly { readonly id: string; readonly name: string; readonly words: readonly string[] }[];
  /** A word's sign in the game's table of signs, where the term names none. */
  readonly wordSigns?: Readonly<Record<string, string>>;

  /** What cards are about, in their order on the page, and which group each card is in. */
  readonly groups?: readonly Group[];
  readonly groupOf?: (card: string) => string | undefined;
  /** A card's text as its sides, where it has more than one. Absent: one side, the text whole. */
  readonly sides?: (text: string) => readonly Side[];
  /** What a card costs at a tier as one number, where its face says it in signs or words (`Tier.worth`). */
  readonly worth?: (card: string, tier: number) => number | undefined;
  /** What a card does, as one looks for it: "damage", "draw". Absent: read from its core ops. */
  readonly does?: (card: string) => readonly string[];
  /** The words a card's face shows as signs and its text doesn't say, by their ids: the symbols at its foot. */
  readonly signsOn?: (card: string) => readonly string[];
  /** What goes with a card or a relic by what it makes and uses, before `hints.ts` `pairs` are added. */
  readonly goes?: (to: Address) => readonly Row[];
  /** Rows that stand before those, whoever says them: the boss that leaves a relic. */
  readonly goesToo?: (to: Address) => readonly Row[];
  /**
   * Without `goes`: the words, by id, that pair what gives them with what uses them, the nearest pairs first, each with the
   * head over the ones that give it and over the ones that use it. Absent: every word that both have, as "These give Flame".
   */
  readonly pairsBy?: Readonly<Record<string, readonly [gives: string, uses: string]>>;
  /** Cards, relics, foes and the terms' own pages that have no entry, each with the reason: a page may be told as a stop. A card no run is offered (core `Content.notOffered`) has none by itself, and no row names one of these. */
  readonly without?: Readonly<Record<Address, string>>;
  /** Where a rule's old address leads that a sign of the game's still names, if not to the word with the fewest rules that has it (made/moved.ts). */
  readonly moved?: Readonly<Partial<Record<Address, Address>>>;
  /** Things that are called by a word of every day, "More": a text that opens a sentence with it does not mean them. */
  readonly everyday?: readonly Address[];
  /** By an entry's address: what it looks like, for the search; what else a player would type for it; and what tells it from another of the same name. */
  readonly looks?: Readonly<Partial<Record<Address, string>>>;
  /** What the drawing of a sign looks like, by its name in the game's table of signs: `drag: "an anchor on a chain"`. Whoever does not know its name finds it so, and the word it is the sign of. */
  readonly signLooks?: Readonly<Record<string, string>>;
  /** What a renamed thing was called until lately, by its address: whoever types the old name finds it (`looks`), and no page says it. It can go again after a month. */
  readonly once?: Readonly<Partial<Record<Address, string>>>;
  readonly asks?: Readonly<Partial<Record<Address, readonly string[]>>>;
  readonly beside?: Readonly<Partial<Record<Address, string>>>;

  /** What a card's name is taken from, by the card's id: the last line of its page. */
  readonly cardsFrom?: Readonly<Record<string, string>>;
  readonly foes?: Readonly<Record<string, OwnFoe>>;
  readonly relics?: Readonly<Record<string, OwnRelic>>;
  /** What foes have their eye on, by id: "your front carriage". */
  readonly aims?: Readonly<Record<string, string>>;
  /** What a sign over a foe has its eye on, by an id of `aims`; read from each of its turns. */
  readonly aimOf?: (sign: { readonly sign: string; readonly at?: string }) => string | undefined;
  /** The lines of a foe's rules that tell what waits behind a press of its own: a second life. */
  readonly later?: (line: string, foe: string) => boolean;
  /** Where a line of a foe's rules stands, if not among them: at the head of its page (`told`), or nowhere, for the table of its turns shows it (`tabled`). */
  readonly lineIs?: (line: string, foe: string) => "told" | "tabled" | undefined;
  /** A fight's state as it stands with nothing that hides what a foe does next (smoke over it), which the tables of turns are read from. */
  readonly unhidden?: (state: GameState) => GameState;
  /** Foes whose name is not said before they have stood there, beside those that another comes back as (`PackWikiData.comesBack`). */
  readonly unsaid?: readonly string[];
  /** Where a fight stands, if not on the road, by its id. */
  readonly where?: Readonly<Record<string, string>>;
  /** A fight that is told as an event, by its id, and that event's id: a room where nobody trades blows. It gets no turns. */
  readonly toldIn?: Readonly<Record<string, string>>;
  /** What brings a foe into a fight it does not open, where the pack's own waves say too little of it (`FightRow.when`). */
  readonly when?: (fight: string, foe: string) => string | undefined;
  /** What else is true of a fight, by its id. Absent: what the wiki has for its page (`WikiOwn.caseParts`). */
  readonly fightLines?: (fight: string) => readonly string[];

  readonly events?: readonly EventEntry[];
  readonly eventKinds?: readonly EventKind[];
  readonly stops?: readonly StopEntry[];

  /** Pages beside those of its terms: the people one meets who are no foes, or not yet. */
  readonly pages?: readonly PageEntry[];
  readonly plans?: readonly Plan[];
  readonly mistakes?: readonly Mistake[];
  /** Questions beside those of the game's terms. */
  readonly questions?: Entries["asks"];
  /** The page a question of the terms stands on, where that is not the page they give it. */
  readonly questionsOn?: Readonly<Partial<Record<Address, Address>>>;
  readonly decks?: readonly DeckEntry[];
  /** Signs of the game's page with their names and lines. What foes show beside them is added, with the names and lines the wiki has for it. */
  readonly signs?: readonly SignEntry[];
};

/** Whether a thing has an entry of its own in the game's wiki: everything has but for what is left out by name (`without`). */
export const standsIn = (own: Pick<OwnEntries, "without">, to: Address): boolean => own.without?.[to] === undefined;
