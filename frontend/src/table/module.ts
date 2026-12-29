/** What a card game gives the frame: `games/<id>/index.tsx`, default export `defineGame({...})`. Loaded when its page opens. */
import type { ComponentType, ReactElement, ReactNode } from 'react';
import { late } from '../anew';
import type { Beat, Board, Deck, Move, Page, Step, Who, Level } from './types';
import type { Table } from './useTable';
import type { Lesson } from './lesson-steps';
import type { Dealt } from './opening';
import type { Dies } from './kit/compare';
import type { Drifts } from './kit/drift';
import type { Way } from './kit/read';

export interface DoorTopProps {
  /** The strength played last. */
  level: Level;
  /** One was begun at this strength: it is remembered. */
  onLevel: (level: Level) => void;
  isNew: boolean;
  /** Its button stands with the strengths up there (Ways.tsx). */
  onLearn?: () => void;
  /** The tutorial is being dealt. */
  busy: boolean;
  /** While a deck that is ready is picked it lies aside, small, and this brings it back. */
  back?: () => void;
}

export type CardOf<B extends Board> = B['cards'][string];

/** How large a card is being drawn. `unit` is a card in play; `large` is the one held up to be read. */
export type FaceSize = 'tiny' | 'hand' | 'unit' | 'large';

export interface FaceProps<C = Board['cards'][string]> {
  id: string;
  /** Undefined when the card cannot be known: draw its back, or a "?". */
  card: C | undefined;
  size: FaceSize;
}

export interface BoardProps<B extends Board = Board> {
  /** The board on the screen: now, or the step being looked back at. */
  board: B;
  table: Table<B>;
}

/** The last page of a match in ready parts, for the game to place over its own board (`GameModule.Ending`). It fills the board's box, and
 * lies over nothing: no shade, no sheet. What is not placed is not there, so place `words`, `cause`, `again`, `back` and, where they are given, `decks` and `record`. */
export interface EndingProps<B extends Board = Board> {
  /** Null: nobody. */
  won: boolean | null;
  /** "You won", "Druid lost", "Nobody won". They stand in an `<h2>`; where they are drawn and not written, it has them as its `aria-label`. */
  words: string;
  /** "Druid's hero fell", "You gave up". */
  cause: string;
  /** The last blow in a line, "You attack Old Bluebeard with Retainer". Null: there was none, or somebody gave up. */
  told: ReactNode | null;
  /** The card that struck it. Null: no card of its own did. */
  did: { id: string; card: CardOf<B> } | null;
  /** The game's own `Story`. Null: it has none. */
  story: ReactElement | null;
  /** One small line: a sign for each of the last matches (`sign.ts` of the game), and how many were won in a row. Null in a watched match and in a run. */
  record: ReactElement | null;
  /** What most people press: "Again on Regular", "Again against Claude", "To the next match". It has the focus. `.t-end-again` in CSS. */
  again: ReactElement;
  /** "Other decks", `.t-end-decks`. Null inside a run. */
  decks: ReactElement | null;
  /** "Look back", `.t-end-back`. */
  back: ReactElement;
  /** "Turn 4 cost you the most", `.t-end-dearest`: it shows that turn again. Null after most matches, and at first after every one: it is worked out while the
   * page stands, so it needs a place of its own where its coming moves nothing. */
  dearest?: ReactElement | null;
  /** Somebody looked back and returned: everything stands there at once, nothing moves and nothing is heard. */
  seen: boolean;
  /** As it stands at the end. */
  board: B;
  table: Table<B>;
}

export interface Screen {
  title: string;
  /** One or two short sentences. */
  text: string;
  picture: ReactNode;
}

/** What `Inspect` shows about a card beside its face. */
export interface About {
  /** What it is called there, if not by the name on its card: "Sentinel Crane 2", where a side has two of them. */
  name?: string;
  text?: string;
  /** What is on it now, which its printed face cannot say (it has attacked, it wears a hat). */
  now?: string;
  /** What is told under it while the other side plays it. Null: nothing, the table shows it. Default: `text`. */
  announced?: string | null;
  /** Nothing on it is there to be read or weighed (a plain land): it is held up only in passing. */
  glance?: boolean;
  /** Words under the name: the kind of card, its class. */
  line?: string;
  flavour?: string;
  /** What it is made of now, drawn by the game under its words (the parts of a robot). */
  made?: ReactNode;
  /** Terms this card has that its text does not say; each is explained from `terms`. */
  terms?: string[];
  /** Those of all its terms that are told only once it is held open: here one mostly knows them by now, and its own words come first. */
  plain?: readonly string[];
  /** Its page in the wiki, when it has one: an anchor there. */
  wiki?: string;
}

/** CSS variables of the frame (`table.css` lists them with their defaults), and whatever else the game's own CSS reads. */
export type Theme = Partial<Record<
  | '--t-ground' | '--t-ink' | '--t-ink-2' | '--t-panel' | '--t-panel-ink' | '--t-line' | '--t-accent' | '--t-accent-ink'
  | '--t-good' | '--t-bad' | '--t-can' | '--t-aim' | '--t-turn' | '--t-turn-foe' | '--t-font' | '--t-display' | '--t-radius' | '--t-card-w',
  string
>> & Record<`--${string}`, string>;

/** A question that is laid out before it is answered (`GameModule.lays`). */
export interface Laying {
  /** How many answers are still due. */
  due: number;
  /** What is laid may be made as it is. */
  ready: boolean;
  /** What the big button says. */
  word: string;
  /** Each thing takes one, and a second press takes it back. */
  once?: boolean;
  /** The id of the move that says "no more", where fewer than are due are laid. Default: the one of kind `stop`. */
  stop?: string;
  /** Several alike, of which the server asks for one at a time: each thing that can be laid, and the answer that stands for it. */
  as?: ReadonlyMap<string, string>;
  /** All that the big button makes, where those are not the answers as they were pressed (the next of several alike is asked for once the first is made). */
  ids?: readonly string[];
}

export interface GameModule<B extends Board = Board> {
  id: string;
  name: string;
  /** One line for its door: what you do in it. */
  line: string;
  /** The game it grew out of, told in small letters on its door. */
  grewFrom?: string;
  /** Whose work it builds on and under what licence: told in small letters on its door. Its wiki has it as a page (`CREDITS` in src/wiki/entries.py). */
  credit?: ReactNode;
  theme: Theme;
  /** The address of a font stylesheet to load, if the game has its own. */
  fonts?: string;
  Board: ComponentType<BoardProps<B>>;
  Face: ComponentType<FaceProps<CardOf<B>>>;
  intro: readonly [Screen, Screen];
  /** The game's own hand for them, over the table; `onClose` when they are read. Default: a sheet, a page at a time (Intro.tsx). */
  Intro?: ComponentType<{ onClose: () => void }>;
  /** The tutorial behind the button on its door: the first steps of a real match, on the table itself. */
  lesson?: Lesson;
  /** Begins the tutorial of a game where that is no `lesson` in a match (the draft: its first pack). */
  learn?: () => Promise<Dealt>;

  /** Buttons for whoever plays it for the tenth time (`seasoned.ts`): a switch in the menu puts the moves of these kinds beside the big one, and until
   * then the page does without them. What they are, in a few words. */
  seasoned?: { kinds: readonly string[]; are: string };

  /** The door's picture: fills its box. Default: the painting of the first match's decks, or the ground. `going`: a match has been asked for and is on its way. `picks`: the decks lie there to be picked, and not only a `DoorTop`. `decks`: all there are to pick, for a door where they stand in the picture itself. */
  Picture?: ComponentType<{ you: string; foe: string; going?: boolean; picks?: boolean; decks?: Deck[]; ahead?: boolean }>;
  /** Paints that picture ahead, where the game draws it itself: the shelf stands until it is done, and the box that was pressed opens into the
   * picture and not into the ground. Whoever pressed waits for it: end it yourself when it takes long. */
  paints?: () => Promise<unknown>;
  /** What that picture needs hangs on where the things of the page stand, and workers paint it: while the game's box on the shelf is pointed at, or a finger
   * is on it, the door is put up once where nobody sees it (rehearse.tsx), and its `Picture` is told `ahead`. It then asks for what it will need, shows
   * nothing, and has `data-paints` on it until all of that is painted and kept. */
  rehearses?: true;
  /** The match is known and its page does not stand yet: what takes long to make is begun here. Nothing waits for it. */
  readies?: (page: Page<B>) => void;
  /** A deck's face card on the door. Default: its `art`. */
  DeckFace?: ComponentType<{ deck: Deck }>;
  /** A deck on the road, for a game whose decks have no painting (`art`): it fills its box, a circle of 28 px and more (cut round), or, `large`,
   * half the page, whose lower half lies in the dark behind the words. Default: the painting. */
  RoadDeck?: ComponentType<{ deck: Deck; large?: boolean }>;
  /** What stands large for the deck that is chosen, one component for as long as the door is open: a new `deck` was just chosen. `shown` is the one
   * that is pointed at, itself or its small picture below (a finger: the large one was tapped): `Deck.makes` says what is in it. `free`: nobody has
   * chosen it (`Deck.answers`), so it is not shown, and the frame lays a die on what stands there. Default: its picture. */
  DeckStands?: ComponentType<{ deck: Deck; free?: boolean; shown: Deck | null; yours: boolean }>;
  /** The words over the decks, a name and what one does with it, are those of the deck a mouse rests on or a finger holds, for as long as it does. For a
   * door where they have a place of their own, so that nothing moves away under the pointer (SCP, whose rooms are too small for a name). */
  tellsPointed?: true;
  /** A picture the game draws itself, for an `art` that is no file. It fills its box, about `width` px wide (the wiki shows cards and decks by it). */
  Art?: ComponentType<{ art: string; width: number }>;
  /** Something that stands first on the door, above the decks (Magic: the draft). */
  DoorTop?: ComponentType<DoorTopProps>;
  /** What there is between the matches of a run (`/draft/<id>/run/<run>`; default: the road, `road/`), and where the end of one of its matches leads
   * instead of a rematch. */
  Run?: ComponentType<{ id: string; onIntro: () => void }>;
  after?: (page: Omit<Page, 'steps'>) => { to: string; word: string } | null;
  /** Whether `DoorTop` goes on with this run: a match of it left standing is then not offered a second time beside it. */
  keepsRun?: (run: string) => boolean;
  /** What a card's own face says where it is read, and is not told again beside it (`kit/Inspect.tsx`): held up large out of the hand (`hand`), as it
   * lies among others in a pack, a choice or an open pile (`row`), or as it stands on the table. Its name, its kind (`About.line`), its text. Default: nothing, all of it is told. */
  says?: (card: CardOf<B>, where: Way) => readonly ('name' | 'line' | 'text')[];
  /** What each word on the cards means, for hover. The key is the word as it is printed. */
  terms?: Readonly<Record<string, string>>;
  /** The words a card's text is read for, with what each means there, where that is not `terms`: in a game whose keywords
   * are everyday verbs, a card that says "it burns the first thing" does not have Burns. */
  spoken?: Readonly<Record<string, string>>;
  /** Those of them that say what the table shows anyway ("Bench"): where a card is held open to be read they are told when they are touched. */
  plain?: readonly string[];
  about?: (card: CardOf<B>, id: string, board: B) => About;
  /** How the signs a card prints in a text or a cost ("{2}{W}") are drawn. Default: as they are written. */
  signs?: (text: string) => ReactNode;
  /** What a card does, in the signs that stand on it in place of its text: the wiki shows them over the sentence. */
  uses?: (card: { name: string; text: string }) => ReactNode;
  /** What it means to draw from an empty deck: said to who points at a deck. */
  emptyDeck?: string;
  /** Running out of cards costs nothing here: a deck that runs low says so without alarm. */
  calmDeck?: boolean;
  /** The game has a wiki page (`/draft/<id>/wiki`). */
  wiki?: boolean;
  /** Under which words what lies at a path of the board ("yard", "cells.2.doors") stands in the wiki's list of this table ("As a list"). What is
   * named so is told there also where the table does not draw it. Default: a `Pile` by its label, anything else "Yours" or "Theirs" by its side (lies.ts). */
  heads?: (zone: string, board: B) => string | undefined;
  /** Whether this move, refused, answers "Why can't it attack?" there (why.ts). Default: by its kind (attack, send, fire, strike, run). */
  strikes?: (move: Move, board: B) => boolean;
  /** What the board tells you of by name and not as a card of its own (the Prize cards you know), for the same list: `About.wiki` of each. */
  toldOf?: (board: B) => { name: string; cards: string[] }[];

  /** How a step reads, from its verb on: "plays Fireball on Leper Gnome". The frame puts the name before it, and turns the
   * verb for "You". Empty for what is no news: the log leaves it out. After "· " it has
   * no name put before it: a thing did it. Default: "Warrior: " and the step's label. */
  tell?: (step: Step<B>, before: B) => string;
  /** How one of the server's beats is shown (`Beat`), given the board as the beats before it left it. Null: it is not.
   * Default: as it came, if it has something the frame can draw. `met`: how often its side has used or played the same card before in this match. */
  beat?: (raw: Record<string, unknown>, board: B, step: Step<B>, met?: number) => Beat | null;
  /** When, in a beat (or in a step without beats) of yours that shows a blow, the blow lands: ms after it begins to be shown,
   * `has` being how long it lasts. The frame's sounds of a hit, the numbers that fly off and what dies wait for that moment.
   * Null: it shows none. Default: for a beat or step of kind attack, strike or fight, when the frame's own blow lands. */
  lands?: (of: Beat | Step<B>, has: number) => number | null;
  /** Whether the card the other side uses in this step is to be read, when it is new to the match. No: it only burns, is
   * discarded, pays for something; it is held up just long enough to be known. 'little': it is a land, and has little more than a second however much it says, unless it does something to the person.
   * Null: not even that, the board shows it going where it goes. Default: yes. */
  reads?: (step: Step<B>) => boolean | 'little' | null;
  /** Whether this step of theirs only goes on with what their `last` one began (the card says "throw two away", and this throws them): the two are
   * told as one movement, with nothing waited for between them. True: whomever it falls on (their spell was read, and now it happens), and
   * also where `last` was your own (you fire, and this is their answer), or this is yours to theirs (they attack, and you have said who blocks).
   * A number: as true, and it is told in so much of the pace (0.1: a tenth). For what is done over and over (four attackers step forward, five of
   * them borrow): each is still seen, and heard if the game says so. `steps`: the match, of which these are two.
   * 'yours': as true, and what comes of it has the time of a deed of yours: they were asked and let your attack go on, and it lands as soon as one that
   * nobody could answer. The time told whom they were waiting for, 1.3 s against 0.4 (Yu-Gi-Oh!, 29 December 2026).
   * Default, and for undefined: what is picked or chosen (`ANSWERS` in pace.ts), which still has its time when it falls on you. */
  goesOn?: (step: Step<B>, last: Step<B>, steps: readonly Step<B>[]) => boolean | number | 'yours' | undefined;
  /** How their card goes while it is read, from where it is held up toward what it is for, in the hand of this table (`kit/drift.ts`). Default: `slides`. */
  drifts?: Drifts;
  /** How long what this step brought is still at it on the board (a creature is woven, a small one grows into a giant), as a part of the pace:
   * neither their `next` step begins before that nor is your turn called (no `next`: this very step calls it). Default: none. What dies or is taken off the table is waited for anyway. */
  leaves?: (step: Step<B>, before: B, next?: Step<B>) => number;
  /** Cards that are drawn together leave the deck so many ms apart, and each is heard as it lies down: for a game whose hand is filled up, where "why did two come?" is asked. Default: all but at once. */
  drawsApart?: number;
  /** How far apart several come to the table that nobody played (`outOf`: two Pokémon out of a deck), in ms, where each is worth a look. Default: 85. */
  apart?: number;
  /** How the match went, on its last page, in place of its last move. `onRound` looks back at a step. `dearest`: the turn that the page says cost the most, once it says so: one page names one. */
  Story?: ComponentType<{ steps: readonly Step<B>[]; onRound: (n: number) => void; dearest?: number | null }>;
  /** The last page in the game's own stuff, over its own board, which stays lit. It comes when `ends` is over, together with the sound of the end.
   * Default: a sheet. */
  Ending?: ComponentType<EndingProps<B>>;
  /** Why the match ended, in words: "Warrior's hero fell". `whose` names a side: "Your", "Warrior's". Default: the server's words. */
  cause?: (over: NonNullable<Page['over']>, last: Step<B>, page: Omit<Page<B>, 'steps'>, whose: (side: Who) => string) => string;
  /** How long the board shows the last blow, in ms, before the last page comes. Default: 1300. */
  ends?: (steps: readonly Step<B>[]) => number;
  /** A line about the other side begins with "They", and not with the name of its deck: where a deck is called like a card, "Gardevoir attacks" was told
   * of a Mimikyu. An AI that sits there keeps its own name. */
  they?: true;
  /** What the strip and the banner call this turn. Default: "Turn 4". */
  turnName?: (board: B) => string;

  /** It deals the first hand itself, for the eye and for the ear (`deal`, which the frame lets be heard 0.45 s after the match has begun). Default: the
   * frame deals it out of `zone:you.library` or `zone:you.deck`, a card at a time, each heard as it lies down (`dealt`). */
  dealsItself?: boolean;
  /** The first hand stands in the middle first, large, each card whole beside the next, until a press or a key takes it down into the hand: nobody plays before that. Where each of its cards has been in a
   * first hand on this browser before, it goes down by itself after 1.2 s. `.t-play[data-looks]` until then: there each card says in words what it does (decided by the coordinator, 29 December 2026), in
   * whatever shape the game's CSS gives it for that time. Not in a tutorial. */
  looksAtHand?: true;
  /** So many ms a match begins with something of the game's own, before the first hand leaves its deck, counted from when the board stands (nothing of it is `data-arriving`, nor `data-begins`: it can be seen, and what it begins with waits);
   * a press or a key ends the wait. Together with the deal it is over in about two seconds.
   * With `dealsItself` its own deal is in it: they do not begin, and you are not called, before it is over. */
  opening?: number;

  /** Whose turn it is, for the light along the table's edge (kit/Turns.tsx). Default: the board's `active`; a board that does
   * not say it is lit for whoever has to act. */
  whose?: (board: B) => Who | null;
  /** What the strip says while it is your move, where there is more to say than that. Default: "Your choice" over a question, whoever's turn it is, else "Your turn". */
  yourMove?: (board: B) => string | undefined;
  /** What is called out when your turn begins (the first time it is your move in a turn). Null: nothing. Empty: it is heard and not written, where the table itself says whose turn it is. Default: "Your turn". The same words stand in full twice in a match, then for a breath (`.t-banner[data-brief]`). */
  banner?: (board: B) => string | null;
  /** The same as their turn begins, when yours has ended. Null: nothing. Empty: as `banner`. Default: "Their turn". */
  theirBanner?: (board: B) => string | null;
  /** Whoever begins the match is called out too, once the hands are dealt, and is heard as at every other turn. Default: your first turn begins with the sound of the match,
   * and theirs without a word: "nobody says who begins" (Yu-Gi-Oh!, 29 December 2026). */
  callsFirst?: true;
  /** The sign at the change of turns in your game's own stuff, in place of the plate: a lantern, a hook of the crane. It comes, is read and goes within `ms`, wherever it likes;
   * nobody waits for it and it takes no press. It comes also where `words` are empty (`banner: () => ''`). Default: a plate of the same stuff as your panels (`.t-stuff`),
   * which `.t-banner` and `.t-banner[data-to=foe]` place and dress. A board that has a scene of its own for it listens to `t-turn` instead (it bubbles from `.t-play`; `detail`:
   * `to`, `ms`, `brief`). The light, the sound (`turn`, `theirs`) and the big button that turns over go with any of them. */
  TurnSign?: ComponentType<{ to: Who; words: string; brief: boolean; ms: number }>;

  /** The move on the big button by your hand (`Controls`): it ends the turn, the attack, the answering. Default: the one
   * of kind end_turn, end, pass or done, or the only one that starts at nothing. */
  endMove?: (moves: Move[]) => Move | undefined;
  /** Its word. Default: "End turn", or the move's label when it ends something else. */
  endWord?: (move: Move, board: B) => string;
  /** What it does, said under the pointer or a held finger where its word does not say it all. Default: nothing. */
  endSays?: (move: Move, board: B) => string | undefined;
  /** A sign on it, under its word: what else it does. Default: none. */
  endSign?: (move: Move, board: B) => ReactNode;
  /** Whether a move ends the turn as well: while it is pointed out the big button makes it, with that word on it, for that is what it
   * would do anyhow. Default: none does, and the button puts back what is held. */
  endsToo?: (move: Move) => boolean;
  /** What the button says that gives the answer pointed out on the board: short, since the answer is seen there. Default: the move's label. */
  pickWord?: (move: Move, board: B) => string | undefined;
  /** Whether a move whose last answer a finger has pointed out is made by the big button too, with `pickWord` on it, and not only by a second touch: nothing else on the
   * page says how it is made (five games' new players on a phone, 2026-12-27). `false`: the game says it where it is touched. Undefined, the default: the
   * button makes it, with a word for its kind ("Attack"), where there is one (`doesOf` in kit/acting.ts). */
  fires?: (move: Move, board: B) => boolean | undefined;
  /** Whether one click on a thing that answers the game's question, or whose one use asks for nothing (a hero's power), is the whole move: Undo
   * takes it back. `touch`: it is a finger, which has seen nothing yet of what it does. Default: the first click points it out, or takes the
   * thing up, and the button or the next one does it. */
  atOnce?: (move: Move, board: B, touch: boolean) => boolean;
  /** Whether a card let go on this answer still asks for it: it stays up, and a press there does it. For what one hardly ever means: a Burst Lightning
   * let go on the open table burned one's own creature, which lay nearest (2026-12-24). It is never found by being near either. Words instead of true
   * say why, where it was let go ("It is yours. Press it if you mean it"). Default: letting go answers. */
  asksFirst?: (move: Move, board: B) => boolean | string;
  /** One of several ways to make a move, under a finger: whether the first touch on it shows what it does and the second does it, as it always is where something unknown is turned up. For an amount
   * that costs: 1, 2 and 3 at Finance's pump borrowed at the first touch, and nothing had shown what they give (2026-12-29). Default: the first touch does it. */
  showsWay?: (move: Move) => boolean;
  /** Whether a card let go on its place, with one way left to go on (the only monster there is to be given up for it), takes that by itself:
   * Undo takes it back. Default: it is asked for, as with several. */
  sole?: (move: Move, board: B) => boolean;
  /** What a card that has been put where it goes, or has had its first answer, asks for next ("Find which?"). It stands where the big button
   * is, and the place of Undo takes the card back. Default: nothing, and the big button puts it back. */
  wants?: (held: string, board: B, picked: readonly string[]) => string | undefined;
  /** The word on the button that says yes ("Both"), where a question has one answer on the board beside letting it be ("Neither"). Undefined: no such
   * button, the thing itself is touched. Default: none; the game that says a word has a place for the button beside Undo and the big one. */
  yesWord?: (move: Move, board: B) => string | undefined;
  /** What it says while a card that may be aimed at one thing more is held: the move is made without that. Default: "Done". */
  stopWord?: (move: Move, board: B) => string;
  /** A kind of move that takes one card of several ("back under", before the first turn): a click marks its card, a second
   * click takes the mark off, and the big button makes it for each that is marked, before its own move. `word`: what the
   * button then says ("Put back 2"). `most`: so many must go and no more, and there is no move of its own ("Throw away 2" at the end of a turn);
   * until as many are marked the button says how many are (`word(1, 2)`). Where it is one, it is pointed out and given like anything else. */
  gathers?: { kind: string; word: (n: number, most: number) => string; most?: (board: B) => number };
  /** A question that comes again and again for the same things ("put 6 damage counters on their Bench"), or null. It is laid out
   * first: a press on a thing lays one more there, `play.lay(id, true)` takes one back, Undo the last, and the big button
   * makes them all, one after another. Only that is final. `laid`: how many lie on each thing. */
  lays?: (board: B, laid: ReadonlyMap<string, number>) => Laying | null;
  /** Answers that stand ready with a move and are given with it in one press: how many damage counters an Ability takes along. What the move
   * comes to is foreseen with them. `fewer`: how many fewer than the most of a thing are wanted (`play.takeFewer`). Default: none, each is asked. */
  brings?: (move: Move, board: B, fewer: ReadonlyMap<string, number>) => readonly string[];
  /** Whether the question that is open stands between two answers of such a press: Undo takes back all of it. */
  between?: (board: B) => boolean;
  /** While something is still to be chosen (a second target, how much, with what) what is held over its target shows what every way comes to alike; of several amounts, what the least does. Default: nothing is shown until one move is meant. */
  partly?: boolean;
  /** Of a card that wants a second target the first is given by the first touch, for nothing is shown of it alone. Default: pointed out first. */
  firstAtOnce?: boolean;
  /** The question that is open, over what the page holds out for it because it lies nowhere on the board. Default: "Choose one". */
  question?: (board: B) => ReactNode;
  /** The card whose question stands open. When it was let go `on` one of the answers, that is the answer; null when it only lay down there. */
  asking?: (board: B, on: string) => string | null;
  /** What a mode or a number choice of a move is called. Default: the move's label. Null: it is left out where there is another way. */
  modeName?: (move: Move, board: B) => ReactNode;
  /** What this move of a held card, which wants a target, does whatever it is aimed at: the strip that lists its other uses names this one too, and
   * makes way for the aiming when it is pressed. Default: nothing, only what is lit tells of it. */
  aimName?: (move: Move, board: B) => string | undefined;
  /** A thing on the board whose one use is drawn on it, as a hero's power is: pressed, it shows what it does, and pressed again it does it.
   * No menu with one line comes up; pressed anywhere else, it is put back. `touch`: it is a finger. `play.again` is that use while it is held. */
  again?: (id: string, board: B, touch: boolean) => boolean;
  /** Of a thing that can do nothing now, and for another reason in each of its ways: the one that is said when it is touched, short, for it
   * stands there alone. Held, it is read with all of them. Default: each way with its reason, a line each. */
  refusal?: (own: readonly Move[]) => string;
  /** The spot that answers for another one, to a card that is held and cannot go to that itself: the cell for a door before it.
   * `spots`: those it can go to ("place:cell/2", "thing:k7"), each with its moves. What answers is lit and takes the card as the spot itself does. */
  leads?: (spot: string, spots: ReadonlyMap<string, readonly Move[]>, board: B, held: string) => string | null;
  /** A finger's first touch on a place shows what comes of it and the second does it, also where there is only that one place: with one free square the first touch
   * had played the card, and the second fell on "End turn" (Minecraft, 29 December 2026). Default: the only place there is is shown as the card is taken up, and the next touch does it. */
  showsFirst?: true;
  /** Nothing is spent here, and all of it can be changed back (the cards of the road): what a finger holds goes to the first thing it touches. */
  lightly?: true;
  /** Who a press on a place takes up while nothing is held, and the place it is then aimed at: on a rock whoever digs there (Minecraft, 27 December
   * 2026: "pressing a block does nothing and says nothing"). A second press there does it. Or why nobody can, which is said. Default: nothing. */
  comesFor?: (place: string, moves: readonly Move[], board: B) => { id: string; to: string } | { why: string } | null;
  /** Moves that a press on a thing makes at once, one after another, in place of taking it up: while one of yours is held for an attack, the
   * next one pressed goes along with it (Finance, 2026-12-24). `held`: what is held already, by its own hand and with nothing chosen yet.
   * What is held can go to the pressed thing itself: that comes first, and this is not asked. Whoever would go along with what is held keeps the
   * light of what can be used. Default: none. */
  together?: (pressed: string, held: string | null, moves: readonly Move[], board: B) => readonly Move[];
  /** Your moves as a hand is to find them: another `placement` for one, or one once more from a card of the hand that something on the table
   * takes (`source`). They keep their `id`: what is made is the server's own move. Default: as they came. */
  moves?: (all: Move[], board: B) => Move[];
  /** Whether a card out of the hand that is let go on the board where nothing takes it goes home, as it does in Hearthstone. Default: it stays up and goes on being aimed, by presses. */
  goesHome?: boolean;
  /** What is said when a card out of the hand is let go on the board where nothing takes it and nothing there says why: where it goes. Default: nothing. */
  elsewhere?: (spots: ReadonlyMap<string, readonly Move[]>, board: B) => string | null;
  /** What several of the ways to make a move have in common: they stand together under it, and it is said once. */
  modeGroup?: (move: Move, board: B) => string | undefined;

  /** Whether a card that goes from one zone to another (null: nowhere to be seen) has died. Zones are paths in the
   * board, "you.minions". A card of theirs that goes back to their hand is nowhere to be seen either, and has not died.
   * Default: it left any zone but a hand or a library for a graveyard, a discard pile or nowhere. */
  dies?: Dies;
  /** Out of what a thing comes that is new on the board and was neither held up nor seen anywhere: a pile (`zone:foe.graveyard`) or a thing
   * (`thing:<id>`, who made it), and it flies from there and comes down. Null, and by default: it shows where it stands. */
  outOf?: (id: string, step: Step<B>, before: B, now: B) => string | null;
  /** How heavily a card goes down on the table, 0 to 1. Default: by its cost, level or strength (`kit/carry.ts`). */
  heavy?: (card: CardOf<B> | undefined, id: string, board: B) => number;
  /** Whether a step's own line says already that a card of this name is gone: the record does not say it again under it. */
  saysGone?: (step: Step<B>, name: string) => boolean;
}

/** What is told of a card beside its face: by the game, or the text it was sent with. */
export const saysOf = (game: Pick<GameModule, 'says'>, card: Board['cards'][string], where: Way): readonly string[] => game.says?.(card, where) ?? [];
export const aboutOf = (game: Pick<GameModule, 'about'>, card: Board['cards'][string], id: string, board: Board): About =>
  game.about?.(card, id, board) ?? { text: typeof card.text === 'string' ? card.text : undefined };

/** What this turn is called: "Turn 4", "Day 3". */
export const turnIn = <B extends Board>(game: Pick<GameModule<B>, 'turnName'>, board: B): string => game.turnName?.(board) ?? `Turn ${board.turn}`;

/** How long the last blow is seen before the end is told, ms: then the last page comes, and with it what the end sounds like. */
export const endsIn = (game: Pick<GameModule, 'ends'>, steps: Table['steps']): number => game.ends?.(steps) ?? 1300;

/** Keeps the board's type inside the module and forgets it outside, where every game is the same. */
export function defineGame<B extends Board>(game: GameModule<B>): GameModule {
  return game as unknown as GameModule;
}

const found = import.meta.glob<{ default: GameModule }>('./games/*/index.tsx');

export function hasModule(id: string): boolean {
  return `./games/${id}/index.tsx` in found;
}

const here = new Map<string, GameModule>();
/** A game that has been loaded, at once: a page that knows its game stands with its first picture. */
export const gameHere = (id: string | null): GameModule | undefined => (id === null ? undefined : here.get(id));

export async function loadGame(id: string): Promise<GameModule | null> {
  const load = found[`./games/${id}/index.tsx`];
  if (!load) return null;
  const game = (await late(load)()).default;
  here.set(id, game);
  return game;
}

const OPENING = /^(mulligan|deal|setup)/;

/** Whose turn the board says it is; `null` where it does not, or where both still see to their opening hands. */
export function turnOf<B extends Board>(board: B, game: Pick<GameModule<B>, 'whose'>): Who | null {
  const { phase, ask } = board as Board & { phase?: unknown; ask?: { kind?: string } | null };
  if (OPENING.test(String(phase ?? '')) || OPENING.test(ask?.kind ?? '')) return null;
  return (game.whose ? game.whose(board) : board.active) ?? null;
}
