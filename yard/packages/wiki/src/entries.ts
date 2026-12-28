// What a game's wiki knows, as one file beside the page: `wiki/entries.json`. One frame reads it in every game and knows
// none of them (the shell's src/wiki/frame/); a game brings its letters, its colours, its cards and its pictures.
//
// The owner, 2026-12-24: "Every game should have a wiki button and help so figure out a good consistent interface for
// that: every game wiki. … I like search features. … The wiki does need sections, like a how-to-play, card lists, event
// lists, that sort of thing. If it provides gameplay hints I think that's actually good." And of the design this follows:
// "yeah, solid".
//
// Three rules for whoever fills it:
//  1. What the game's rules know is read out of them (build-entries.ts); a person writes only what no rule says
//     (`games/<id>/wiki/entries.ts`, `games/<id>/wiki/hints.ts`).
//  2. A picture is never named for a card, a foe, a relic or a word: the address is enough, the page draws it.
//  3. What is still ahead stays behind one press: `waits` says of an entry what has to have been first.
//
// A game with rules of its own, or one that is not in TypeScript, writes the same file by itself. Everything but the
// name of the game may be missing; a section with nothing in it is not shown.
//
// Browser-safe: it imports nothing but types.

// ---- addresses and text ----------------------------------------------------------------------------------------------

/** What kinds of entries there are, by the letter an address begins with. */
export const KINDS = {
  c: "card", e: "foe", r: "relic", t: "word", v: "event", s: "stop", d: "deck",
  /** A page of the game's own that explains how one thing of it works. */
  u: "page",
} as const;
export type Kind = keyof typeof KINDS;

/** An entry's address: `c:coal_shovel`, `e:slag_ladle`, `r:…`, `t:heat`, `v:…`, `s:shop`, `d:…`, `u:…`. */
export type Address = `${Kind}:${string}`;

/** Words with links in them: `Gain 2 [[t:heat|Heat]].` */
export type Marked = string;

/** A picture the page draws: an entry's address, `glyph:<name>` for a sign of the game's, `frame:<name>` for one the wiki's frame brings itself (the shell's wiki/signs.tsx), or a key of the game's own table of pictures. */
export type Pic = string;

const LINK = /\[\[([a-z]:[^|\]]+)\|([^\]]+)\]\]/g;

/** The text in runs: plain words, and words that lead somewhere. */
export function runs(text: Marked): { readonly text: string; readonly to?: Address }[] {
  const out: { text: string; to?: Address }[] = [];
  let at = 0;
  for (const m of text.matchAll(LINK)) {
    if (m.index > at) out.push({ text: text.slice(at, m.index) });
    out.push({ text: m[2]!, to: m[1] as Address });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ text: text.slice(at) });
  return out;
}

/** The text as it is read, without its links. */
export const bare = (text: Marked): string => text.replace(LINK, "$2");

/** Where a text leads, each place once, in the order it is read. */
export const linksOf = (text: Marked): Address[] => [...new Set([...text.matchAll(LINK)].map((m) => m[1] as Address))];

// ---- what waits ------------------------------------------------------------------------------------------------------

/**
 * What is still ahead in the run, and so behind one press: until the player has reached act `act`, or each foe of `met`
 * has stood in front of them; `secret` waits for the press alone. With `unsaid` its name is not said before either: a
 * list shows that something stands there, a search says so and no more.
 */
export type Waits = { readonly act?: number; readonly met?: readonly string[]; readonly secret?: true; readonly unsaid?: true };

/** How far the player has come, over all their runs on this device. */
export type Reached = { readonly act: number; /** The foes met. */ readonly met: { has(id: string): boolean } };

/** As far as anybody can come: for a client without runs, where nothing is still ahead. */
export const ALL_SEEN: Reached = { act: Infinity, met: { has: () => true } };

/** Whether an entry is open by what the player has seen. */
export const isOpen = (w: Waits | undefined, at: Reached): boolean =>
  w === undefined || (w.secret !== true && (w.act === undefined || w.act <= at.act) && (w.met ?? []).every((id) => at.met.has(id)));

// ---- the entries -----------------------------------------------------------------------------------------------------

/** What every entry has. */
type Entry = {
  readonly id: string;
  readonly name: string;
  /** What tells it from another of the same name, said beside it: "of the Ferry Job". */
  readonly beside?: string;
  readonly waits?: Waits;
  /** What a player would type for it before they know the game's own word. Nothing shows them; the search finds by them. */
  readonly asks?: readonly string[];
  /** What it looks like, in a few words, for the search: "the little cook with a pan". */
  readonly looks?: string;
};

/** One side of a card's text: a card with one text has one side and no `side`. */
export type Side = { /** "Play", "Couple": as the game says it. */ readonly side?: string; readonly text: Marked; readonly cost?: string };

/** A card as found, and as it becomes: two tiers in most games, one where nothing can be bettered, more where it can be twice. */
export type Tier = {
  readonly name?: string;
  /** As it stands on the card: "2", or words and signs of the game's own ("2 Torpedoes", "{1}{B}"). */
  readonly cost?: string;
  /** The cost as one number, where it is no plain number itself: the list of cards is sorted and cut down by it. */
  readonly worth?: number;
  readonly text: readonly Side[];
};

/** Things that belong together, under a line that says why: "It makes Heat. These use it:". */
export type Row = { readonly head: string; readonly with: readonly Address[] };

export type CardEntry = Entry & {
  /** The word on its face: "Attack". */
  readonly kind: string;
  readonly rarity?: string;
  /** What it is about, by the id of a group. */
  readonly group?: string;
  readonly tiers: readonly [Tier, ...Tier[]];
  /** What it does, as one looks for it: "damage", "block", "draw". The list of cards can be cut down to one of them. */
  readonly does?: readonly string[];
  /** The ids of the words it uses, in the order they are read. */
  readonly words?: readonly string[];
  /** Those of them that stand on its face as signs: the symbols at its foot. */
  readonly face?: readonly string[];
  /** What goes well with it, at most three rows of five. */
  readonly goes?: readonly Row[];
  /** How many of it one starts with. */
  readonly starts?: number;
  /** What it costs in a shop. */
  readonly price?: string;
  /** The chance to have seen it at least once by the end of each act, on the usual way: 0 to 1. */
  readonly seen?: readonly number[];
  /** The rules of it to the letter, where its text leaves something open. */
  readonly exact?: readonly Marked[];
  /** What else its face shows, each with what it is called: a creature's attack and health, a cat's number. */
  readonly stats?: readonly { readonly label: string; readonly value: string | number }[];
  /** Its own picture, for a game whose page draws no card. */
  readonly art?: Pic;
  /** The line on its face that says nothing of play. */
  readonly flavor?: string;
  /** What its name is taken from, for whoever does not know it: the last line of its page. */
  readonly from?: string;
};

/** Cards that are about one thing: a build, a colour, a file of the game's. */
export type Group = { readonly id: string; readonly name: string; /** Its name on a small button. */ readonly chip?: string; /** What such a deck does, in one line. */ readonly line: string };

/** A sign as it stands over a foe, with its number, how often, on whom, and the sentence that explains it. */
export type TurnSign = {
  /** The sign's name in the game's table of signs. */
  readonly sign: string;
  readonly n?: string;
  /** How often: 3 for "3×5". */
  readonly times?: number;
  /** Whom it is for, where it is not the player: "each carriage". */
  readonly at?: string;
  readonly say: string;
  /** "hurts": it takes health. "quiet": it changes the numbers after it, and those show it. */
  readonly tone?: "hurts" | "quiet";
};

/** What a foe does in one turn. */
export type Turn = {
  readonly name?: string;
  readonly signs: readonly TurnSign[];
  /** What the player loses if they stop none of it; the most, where luck moves the number ("9 to 13"). */
  readonly takes?: number;
  /** What the other thing they guard loses (`Say.other`). */
  readonly takesOther?: number;
};

/**
 * What a foe does turn after turn. A foe with an order of its own has all of the turns; one that picks has the turns that
 * are sure, and `then` with what it picks from.
 */
export type Course = {
  readonly turns: readonly Turn[];
  readonly then?: { /** "Then one of these, never the same twice in a row." */ readonly line: string; readonly moves: readonly (Turn & { /** 0 to 1. */ readonly chance?: number })[] };
};

/** A foe in a fight. */
export type FightRow = {
  readonly foe: string;
  /** The turn it comes in, where it does not stand there from the first. */
  readonly from?: number;
  /** What brings it in, for one that no turn of a fight brings by itself: "Once nobody else is standing". Its turns are then told from its first. With `from` beside it, a turn does bring it, but only as this says: "Only on Hard". */
  readonly when?: string;
  /** Its health in this fight, where that goes by the fight (its page then says the least and the most). */
  readonly health?: { readonly regular: string; readonly hard?: string };
  readonly regular: Course;
  /** Left out where Hard changes nothing. */
  readonly hard?: Course;
};

/** Who stands together, and what each does: the numbers are the fight's own, as they come if nobody falls. */
export type FightEntry = {
  readonly id: string;
  readonly name: string;
  readonly act: number;
  /** "first" the ones a run opens with, "hard" the hard ones, "boss" an act's last. */
  readonly kind: "first" | "plain" | "hard" | "boss";
  /** Where, if not on the road: "at the fence", "on the way to the depot". */
  readonly where?: string;
  /** The event it is told as, by its id: its rows say who stands in it, and hold no turns. */
  readonly event?: string;
  readonly rows: readonly FightRow[];
  /** The other ways this fight can open, each whole like `rows`: luck picks one of them all as it begins, and what follows is sure. */
  readonly or?: readonly (readonly FightRow[])[];
  /** What else is true of this fight: who comes once these have fallen, how it grows late in the act. */
  readonly lines?: readonly Marked[];
  readonly waits?: Waits;
};

export type FoeEntry = Entry & {
  readonly act: number;
  readonly role: "plain" | "hard" | "boss" | "helper";
  /** "42", or "40 to 44". */
  readonly health: { readonly regular: string; readonly hard?: string };
  /** What makes it another foe than the rest, in one sentence. */
  readonly rule: string;
  /** What helps against it: one line, said by somebody of that world, that points at a door and does not walk through it. */
  readonly hint?: string;
  /** What it has its eye on, by the ids of `Entries.aims`. */
  readonly aims?: readonly string[];
  /** Its rules to the letter. */
  readonly exact?: readonly Marked[];
  /** What is said of it only behind a press of its own: a second life, a last form. */
  readonly later?: readonly Marked[];
  /** What the game's own book tells of it, a paragraph each: a bestiary's leaf, a file's page. It is read for its own sake. */
  readonly told?: readonly Marked[];
  /** Where it comes from, and the page of that outside the game. */
  readonly from?: { readonly says: string; readonly page: string };
  /** The fights it stands in, the likeliest first. A foe that stands in none has `alone`. */
  readonly fights: readonly string[];
  readonly alone?: Omit<FightRow, "foe" | "health">;
  readonly words?: readonly string[];
};

/** Every course the wiki tells: each foe's in each fight on both difficulties, and that of a foe no fight sends. */
export const coursesIn = (e: Pick<Entries, "fights" | "foes">): readonly Course[] =>
  [...e.fights.flatMap((f) => [f.rows, ...(f.or ?? [])].flat()), ...e.foes.flatMap((f) => f.alone ?? [])].flatMap((r) => [r.regular, ...(r.hard === undefined ? [] : [r.hard])]);
/** Every sign in a course, over all its turns. */
export const signsIn = (c: Course): readonly TurnSign[] => [...c.turns, ...(c.then?.moves ?? [])].flatMap((t) => t.signs);

export type RelicEntry = Entry & {
  readonly text: Marked;
  readonly rarity?: string;
  readonly price?: string;
  /** It is found from this act on. */
  readonly from?: number;
  readonly words?: readonly string[];
  readonly goes?: readonly Row[];
  readonly seen?: readonly number[];
  readonly exact?: readonly Marked[];
  /** What is told of it, and the work it is taken from with that work's page outside the game. */
  readonly told?: readonly Marked[];
  readonly source?: { readonly says: string; readonly page: string };
};

/** One way through an event: what it asks, what it gives, and where it leads (whom one then fights, what follows from it later). */
export type Way = { /** By which a page leads to this one alone (`wayAt`), and which has it found by its own name: a step of a case, which stands on the page. */ readonly id?: string; /** What stands before its name: "Turn 3", "On Hard". */ readonly when?: string; readonly name: string; readonly asks?: Marked; readonly gives: Marked; readonly leads?: readonly Address[] };

export type EventEntry = Entry & {
  /** The kind of event it is, by the id of `Entries.eventKinds`. */
  readonly kind: string;
  readonly act?: number;
  readonly pic?: Pic;
  /** What is said there, word for word. */
  readonly says?: { readonly by?: string; readonly text: string };
  readonly text?: Marked;
  /** Every choice. */
  readonly ways?: readonly Way[];
  /** What holds for it beside its choices: "You can always walk on." */
  readonly note?: string;
};
/** A kind of event: where one meets it, and the stop on the map that holds it. */
export type EventKind = { readonly id: string; readonly name: string; readonly line?: string; readonly stop?: string; readonly pic?: Pic; /** There is one of these for every fight: they are listed by name alone, and none is shown beside another. */ readonly byName?: true };

/** A stop on the map: what it is, and what one can do there. */
export type StopEntry = Entry & { readonly line: string; readonly pic?: Pic; readonly text?: readonly Marked[]; /** The word that explains it further. */ readonly word?: string };

export type WordEntry = Entry & {
  /** Its sign in the game's table of signs. */
  readonly sign?: string;
  /** What it means without another of the game's words in it, in one or two sentences. */
  readonly plain?: string;
  /** Everybody knows it once a fight or two is over: its own page says it, and the box beside a card or a stop leaves it out. */
  readonly known?: true;
  readonly short: Marked;
  /** The rules of it to the letter, a line each. */
  readonly exact?: readonly Marked[];
  /** Rules of it that give away how the game ends, behind a press of their own, as a foe's (`FoeEntry.later`). */
  readonly later?: readonly Marked[];
  /** Among which it is listed, by the id of `Entries.wordGroups`. */
  readonly group?: string;
  /** One of those that are needed first: 1 is the first of them. */
  readonly first?: number;
  /** The thing whose picture shows best what it means: a card, a foe, a relic, an event or a stop, never another word. */
  readonly shows?: Address;
};

export type DeckEntry = Entry & { readonly line: string; readonly text?: readonly Marked[]; readonly cards: readonly { readonly id: string; readonly n: number }[]; readonly pic?: Pic };
/** `pic`: a picture of whom or what it is about. `under`: the head it is listed under at the end of how to play, "Who you meet". */
export type PageEntry = Entry & { readonly text: readonly Marked[]; readonly pic?: Pic; readonly under?: string };

/** A small question with its answer, on the page of what it is about. */
export type Ask = { readonly id: string; readonly on: Address; readonly q: string; readonly a: Marked; /** Other ways to ask the same. Nothing shows them. */ readonly also?: readonly string[] };

/** A sign that stands on the page, without its number: the list of signs says them all. */
export type SignEntry = {
  readonly sign: string;
  readonly name: string;
  readonly line: string;
  readonly to?: Address;
  /** The head it stands under with the others of its kind: "On a card". Absent: it stands over a foe. */
  readonly under?: string;
  /** What its drawing looks like, for whoever does not know what it is called: "a clenched fist". Nothing shows it; the search finds by it. */
  readonly looks?: string;
};

/** One step of how a turn or a run goes. What it speaks of stands beside it: cards, foes, signs, drawn by the game itself. */
export type Step = { readonly head: string; readonly text: Marked; readonly shows?: readonly Pic[]; /** One picture twice as wide as high that fills the step's place, instead of what it `shows`. */ readonly scene?: Pic };

export type How = {
  /** One line under the head. */
  readonly line?: string;
  /** How a turn goes, four to eight steps. */
  readonly turn: readonly Step[];
  /** What makes it hard. */
  readonly hard?: readonly Step[];
  /** How a run goes. */
  readonly run?: readonly Step[];
  /** What runs won on Hard add to the next one there, one at a time, in their order (the shell's `GameClient.harder`): the page says of each which one it is, "Hard +2". */
  readonly harder?: readonly Step[];
};

/**
 * How far UNDO goes, the last thing every game's wiki tells of how a run goes (the owner, 2026-12-26: "you don't need to say
 * for regular difficulty that you can constantly undo that can be hidden in the wiki"). The rule is the shell's (session/way.ts).
 */
export const UNDOES: Step = {
  head: "UNDO",
  text: "UNDO takes back your last step. On Regular you can go back to the start of the fight, or to when you came to a shop or an event. On Hard it stops where something new was shown to you, such as a card you drew or a foe's turn. Hold it to see how far back it goes.",
  shows: ["frame:undo"],
};

/** What a run can be about. */
export type Plan = { readonly name: string; readonly text: readonly Marked[]; /** The group of cards it is built on. */ readonly group?: string; /** What to look for first. */ readonly begins?: readonly Address[] };
export type Mistake = { readonly head: string; readonly text: Marked; readonly pic?: Pic };

// ---- the whole -------------------------------------------------------------------------------------------------------

/**
 * The sections, in the order of the shelf. The first eight are the ones of every game (the owner's Mac, 2026-12-24:
 * "Keep: the eight sections"); a game of ready decks has them as a ninth, after its cards.
 */
export const SECTIONS = ["how", "cards", "decks", "foes", "relics", "events", "words", "hints", "plan"] as const;
export type SectionId = (typeof SECTIONS)[number];
/** What a game says of a section: its own name for it ("Fittings"), the one of a narrow shelf, its picture, the line under its head. */
export type Section = { readonly name?: string; readonly short?: string; readonly pic?: Pic; readonly line?: string; /** Of the events: the places one can stop stand after them, where the name on the shelf is not theirs. */ readonly stopsLast?: true };

/** The section an entry stands in. */
export const SECTION_OF: Readonly<Record<Kind, SectionId>> = { c: "cards", e: "foes", r: "relics", t: "words", v: "events", s: "events", d: "decks", u: "how" };

/** The game's own words for what every game has. */
export type Say = {
  /** One of them, and several: "fitting", "fittings". */
  readonly relic?: readonly [one: string, many: string];
  /** A card that has been bettered: "Upgraded". */
  readonly upgraded?: string;
  readonly money?: string;
  /** What the player guards beside their own health: "to the train". */
  readonly other?: string;
  /** The acts by name, with the ground their foes stand on. */
  readonly acts?: readonly { readonly name: string; readonly ground?: Pic }[];
  /** A rarity's name where it is not its id. */
  readonly rarities?: Readonly<Record<string, string>>;
  /** How one comes by a relic of a rarity: "from hard fights". */
  readonly relicHow?: Readonly<Record<string, string>>;
  /** Who says the hints, and their picture. */
  readonly helper?: { readonly name: string; readonly pic?: Pic };
  /** What wears off a foe as it is beaten, where that is not health: "Fright to break". A game that names it to its rules (words.ts `healthLost`, `health`) has it from there. */
  readonly health?: string;
  /** The head over the signs that stand over a foe: "Over a thing". */
  readonly over?: string;
  /** What to type, shown in the empty search one after another: "a card's name", "how do I stop a cannon". */
  readonly examples?: readonly string[];
};

/** Which build of the wiki file this is: a page asks for no newer one than it can read. */
export const ENTRIES_V = 1;

export type Entries = {
  readonly v: typeof ENTRIES_V;
  readonly game: { readonly id: string; readonly title: string; /** What it is, in one sentence. */ readonly hook?: string };
  readonly say: Say;
  readonly sections: Readonly<Partial<Record<SectionId, Section>>>;
  readonly how: How | null;
  readonly cards: readonly CardEntry[];
  readonly groups: readonly Group[];
  readonly decks: readonly DeckEntry[];
  readonly foes: readonly FoeEntry[];
  readonly fights: readonly FightEntry[];
  /** What foes have their eye on, by id: "your front carriage". */
  readonly aims: Readonly<Record<string, string>>;
  readonly relics: readonly RelicEntry[];
  readonly events: readonly EventEntry[];
  readonly eventKinds: readonly EventKind[];
  readonly stops: readonly StopEntry[];
  readonly words: readonly WordEntry[];
  readonly wordGroups: readonly { readonly id: string; readonly name: string }[];
  readonly signs: readonly SignEntry[];
  readonly pages: readonly PageEntry[];
  /** Addresses that lead to another entry, each with that entry's: a page of the game's own that an event or a stop tells. Whoever opens the first is shown the second. */
  readonly moved: Readonly<Partial<Record<Address, Address>>>;
  /**
   * What players of other games say for what this one calls otherwise, each word with the one it leads to as well: `{ mana: "energy" }`.
   * Absent, the search has the roguelikes' (monster is foe, armor is block); with none in it, it takes every word for itself.
   */
  readonly same?: Readonly<Record<string, string>>;
  readonly asks: readonly Ask[];
  readonly plans: readonly Plan[];
  readonly mistakes: readonly Mistake[];
};

/** A game's wiki with nothing in it yet. */
export const noEntries = (game: Entries["game"]): Entries => ({
  v: ENTRIES_V, game, say: {}, sections: {}, how: null, cards: [], groups: [], decks: [], foes: [], fights: [], aims: {}, relics: [], events: [], eventKinds: [],
  stops: [], words: [], wordGroups: [], signs: [], pages: [], moved: {}, asks: [], plans: [], mistakes: [],
});

/** The file as it was read: what is missing in it is empty. Null where it is no such file, or a newer one than this page knows. */
export function readEntries(raw: unknown): Entries | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Partial<Entries>;
  if (r.v !== ENTRIES_V || typeof r.game?.id !== "string" || typeof r.game.title !== "string") return null;
  const none = noEntries(r.game);
  const out: Record<string, unknown> = { ...none };
  for (const [k, empty] of Object.entries(none)) {
    const got = (r as Record<string, unknown>)[k];
    if (got === undefined || got === null) continue;
    if (Array.isArray(empty) === Array.isArray(got)) out[k] = got;
  }
  // A file without words of its own for this has the roguelikes', so what is missing here stays missing (`Entries.same`).
  if (typeof r.same === "object" && r.same !== null && !Array.isArray(r.same)) out["same"] = r.same;
  return out as Entries;
}

// ---- finding one -----------------------------------------------------------------------------------------------------

/** Any entry, with the address it stands at. */
export type AnyEntry =
  | { readonly kind: "c"; readonly to: Address; readonly it: CardEntry }
  | { readonly kind: "e"; readonly to: Address; readonly it: FoeEntry }
  | { readonly kind: "r"; readonly to: Address; readonly it: RelicEntry }
  | { readonly kind: "t"; readonly to: Address; readonly it: WordEntry }
  | { readonly kind: "v"; readonly to: Address; readonly it: EventEntry }
  | { readonly kind: "s"; readonly to: Address; readonly it: StopEntry }
  | { readonly kind: "d"; readonly to: Address; readonly it: DeckEntry }
  | { readonly kind: "u"; readonly to: Address; readonly it: PageEntry };

/** Every entry of a wiki, in the order of its sections. */
export function allEntries(e: Entries): AnyEntry[] {
  const as = <K extends Kind, T extends { readonly id: string }>(kind: K, xs: readonly T[]) => xs.map((it) => ({ kind, to: `${kind}:${it.id}` as Address, it }));
  return [...as("u", e.pages), ...as("c", e.cards), ...as("d", e.decks), ...as("e", e.foes), ...as("r", e.relics), ...as("s", e.stops), ...as("v", e.events), ...as("t", e.words)] as AnyEntry[];
}

/** A hint as something to lead to: a way a run can go, or what one gets wrong at first. It is no entry, for it is about others; `to` is its place on the page of the hints. */
export type HintAt = { readonly to: string; readonly head: string; readonly text: readonly Marked[]; readonly about: readonly Address[]; readonly pic?: Pic };

/** The place of a hint on their page, by its head. */
export const hintAt = (head: string): string => `/hints?hint=${slugged(head)}`;

/** The hints of a wiki, in the order of their page. */
export function hintsOf(e: Entries): HintAt[] {
  const hint = (head: string, text: readonly Marked[], about: readonly Address[], pic?: Pic): HintAt => ({ to: hintAt(head), head, text, about: [...new Set([...about, ...text.flatMap(linksOf)])], ...(pic === undefined ? {} : { pic }) });
  return [...e.plans.map((p) => hint(p.name, p.text, p.begins ?? [])), ...e.mistakes.map((m) => hint(m.head, [m.text], [], m.pic))];
}

/** A sign as something to lead to: `to` is its place among the signs, on the page of the words. */
export type SignAt = { readonly to: string; readonly of: SignEntry };

/** The place of a sign on the page of the words. One drawing may stand there under two names. */
export const signAt = (s: SignEntry): string => `/words?sign=${slugged(`${s.name} ${s.sign}`)}`;

/** The word that a sign is the sign of: whatever is asked of the one is said by the other. */
export const wordOfSign = (e: Entries, s: SignEntry): Address | null => (e.words.some((w) => `t:${w.id}` === s.to && w.sign === s.sign) ? s.to! : null);

/** The signs of a wiki that have no word, in the order of their page. */
export const signsOf = (e: Entries): SignAt[] => e.signs.filter((s) => wordOfSign(e, s) === null).map((of) => ({ to: signAt(of), of }));

/** An entry's part of a web address: `slag_ladle` is `slag-ladle`. */
export const slugged = (id: string): string => id.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const PATHS: Readonly<Record<Kind, string>> = { c: "cards", e: "foes", r: "relics", t: "words", v: "events", s: "stops", d: "decks", u: "pages" };

/** An entry's place behind the game's own address: `/foes/slag-ladle`. */
export const pathOf = (to: Address): string => `/${PATHS[to[0] as Kind]}/${slugged(to.slice(2))}`;

/** A way as it is called on a page. */
export const wayName = (w: Pick<Way, "when" | "name">): string => (w.when === undefined ? w.name : `${w.when}: ${w.name}`);
/** Where one way of an event is told, before its others: `v:down_the_stairs?way=cellar`. */
export const wayAt = (to: string, way: string): string => `${to}?way=${encodeURIComponent(way)}`;
/** Such an address taken apart again; `way` null: the whole of the entry. */
export function wayIn(page: string): { readonly to: string; readonly way: string | null } {
  const [to = "", query = ""] = page.split("?");
  return { to, way: new URLSearchParams(query).get("way") };
}

/** What a path names: an entry, a section, or nothing this wiki has. */
export function placeOf(path: string, among: ReadonlyMap<string, Address>): { readonly to: Address } | { readonly section: SectionId } | null {
  const [first = "", second = ""] = path.replace(/^[#/]+/, "").split(/[/?]/);
  if (second !== "") {
    const to = among.get(`/${first}/${slugged(second)}`);
    if (to !== undefined) return { to };
  }
  return (SECTIONS as readonly string[]).includes(first) ? { section: first as SectionId } : null;
}

// ---- what is wrong with one ------------------------------------------------------------------------------------------

/** How long a plain word may take, in letters: two sentences. */
const PLAIN_MOST = 190;

/**
 * What is missing in a wiki, leads nowhere or stands there twice: a line each, for whoever makes the file. Advice; a page
 * draws what it is given.
 */
export function entryFaults(e: Entries): string[] {
  const out: string[] = [];
  const all = allEntries(e);
  const at = new Map<string, AnyEntry>();
  const paths = new Map<string, Address>();
  for (const x of all) {
    if (at.has(x.to)) out.push(`${x.to}: stands there twice`);
    at.set(x.to, x);
    const path = pathOf(x.to);
    if (paths.has(path)) out.push(`${x.to}: has the same web address as ${paths.get(path)}`);
    paths.set(path, x.to);
    if (x.it.name.trim() === "") out.push(`${x.to}: has no name`);
  }
  for (const [w, to] of Object.entries(e.same ?? {})) if (![w, to].every((x) => /^[a-z]+$/.test(x))) out.push(`same: "${w}" to "${to}" is not one word for another, both in small letters`);
  const leads = (where: string, tos: readonly string[]): void => { for (const to of tos) if (!at.has(to)) out.push(`${where}: nothing stands at ${to}`); };
  const texts = (where: string, ...xs: readonly (Marked | undefined)[]): void => {
    for (const x of xs) {
      if (x === undefined) continue;
      leads(where, linksOf(x));
      if (/\[\[|\]\]/.test(bare(x))) out.push(`${where}: a link in it is broken: ${x.slice(0, 60)}`);
      for (const r of runs(x)) if (r.text === r.to) out.push(`${where}: reads out the address ${r.to}`);
    }
  };
  const words = (where: string, ids: readonly string[] | undefined): void => leads(where, (ids ?? []).map((id) => `t:${id}`));
  const rows = (where: string, xs: readonly Row[] | undefined): void => { for (const r of xs ?? []) leads(where, r.with); };
  const groups = new Set(e.groups.map((g) => g.id));
  for (const c of e.cards) {
    const where = `c:${c.id}`;
    for (const t of c.tiers) texts(where, ...t.text.map((s) => s.text));
    texts(where, ...(c.exact ?? []));
    words(where, c.words);
    rows(where, c.goes);
    if (c.group !== undefined && !groups.has(c.group)) out.push(`${where}: no group has the id ${c.group}`);
    for (const s of c.stats ?? []) if (s.label.trim() === "" || `${s.value}`.trim() === "") out.push(`${where}: a number on its face has no name, or a name has none`);
  }
  for (const r of e.relics) { texts(`r:${r.id}`, r.text, ...(r.exact ?? [])); words(`r:${r.id}`, r.words); rows(`r:${r.id}`, r.goes); }
  const fights = new Map(e.fights.map((f) => [f.id, f]));
  for (const f of e.fights) {
    if (f.rows.length === 0 && (f.lines ?? []).length === 0) out.push(`fight ${f.id}: nobody stands in it, and nothing says what happens there`);
    leads(`fight ${f.id}`, [...[f.rows, ...(f.or ?? [])].flat().map((r) => `e:${r.foe}`), ...(f.event === undefined ? [] : [`v:${f.event}`])]);
    texts(`fight ${f.id}`, ...(f.lines ?? []));
  }
  for (const f of e.foes) {
    const where = `e:${f.id}`;
    texts(where, ...(f.exact ?? []), ...(f.later ?? []), ...(f.told ?? []));
    words(where, f.words);
    if (f.rule.trim() === "") out.push(`${where}: no sentence says what makes it another foe than the rest`);
    if (f.fights.length === 0 && f.alone === undefined) out.push(`${where}: nothing says what it does turn by turn`);
    for (const id of f.fights) if (!(fights.get(id)?.rows.some((r) => r.foe === f.id) ?? false)) out.push(`${where}: does not stand in the fight ${id}`);
    for (const a of f.aims ?? []) if (e.aims[a] === undefined) out.push(`${where}: nothing says what it means to have an eye on ${a}`);
  }
  const kinds = new Set(e.eventKinds.map((k) => k.id));
  for (const v of e.events) {
    const where = `v:${v.id}`;
    texts(where, v.text, ...(v.ways ?? []).flatMap((w) => [w.asks, w.gives]));
    leads(where, (v.ways ?? []).flatMap((w) => w.leads ?? []));
    if (!kinds.has(v.kind)) out.push(`${where}: no kind of event has the id ${v.kind}`);
    if (v.text === undefined && (v.ways ?? []).length === 0) out.push(`${where}: says neither what it does nor what one can choose`);
  }
  for (const k of e.eventKinds) if (k.stop !== undefined) leads(`events ${k.id}`, [`s:${k.stop}`]);
  for (const s of e.stops) { texts(`s:${s.id}`, ...(s.text ?? [])); words(`s:${s.id}`, s.word === undefined ? [] : [s.word]); }
  for (const w of e.words) {
    texts(`t:${w.id}`, w.short, ...(w.exact ?? []), ...(w.later ?? []));
    if (w.shows !== undefined && !/^[cervs]:/.test(w.shows)) out.push(`t:${w.id}: is shown by ${w.shows}, which has no picture of its own`);
    leads(`t:${w.id}`, w.shows === undefined ? [] : [w.shows]);
    if (w.plain !== undefined && w.plain.length > PLAIN_MOST) out.push(`t:${w.id}: its plain words take ${w.plain.length} letters, more than two sentences`);
    if (w.plain !== undefined && /\[|\b[a-z]:\w/.test(w.plain)) out.push(`t:${w.id}: its plain words read out an address: ${w.plain.slice(0, 60)}`);
  }
  for (const d of e.decks) { texts(`d:${d.id}`, ...(d.text ?? [])); leads(`d:${d.id}`, d.cards.map((c) => `c:${c.id}`)); }
  for (const p of e.pages) texts(`u:${p.id}`, ...p.text);
  for (const [was, to] of Object.entries(e.moved)) {
    leads(`${was}, moved`, to === undefined ? [] : [to]);
    if (at.has(was)) out.push(`${was}: stands there and is said to have moved`);
  }
  for (const s of e.signs) if (s.to !== undefined) leads(`sign ${s.sign}`, [s.to]);
  const asked = new Set<string>();
  for (const a of e.asks) {
    if (asked.has(a.id)) out.push(`question ${a.id}: stands there twice`);
    asked.add(a.id);
    leads(`question ${a.id}`, [a.on]);
    texts(`question ${a.id}`, a.a);
  }
  for (const s of [...(e.how?.turn ?? []), ...(e.how?.hard ?? []), ...(e.how?.run ?? []), ...(e.how?.harder ?? [])]) { texts(`how, ${s.head}`, s.text); leads(`how, ${s.head}`, (s.shows ?? []).filter((x) => /^[a-z]:/.test(x))); }
  for (const p of e.plans) { texts(`plan ${p.name}`, ...p.text); leads(`plan ${p.name}`, p.begins ?? []); if (p.group !== undefined && !groups.has(p.group)) out.push(`plan ${p.name}: no group has the id ${p.group}`); }
  for (const m of e.mistakes) texts(`mistake, ${m.head}`, m.text);
  return out;
}
