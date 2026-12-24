// A story as data (DESIGN 6.2): what stage T2 writes in `games/<id>/bible/story.ts`, and what the fifteen story checks
// read. It holds the spine (the villain, each act's boss and why it must fall, the facts every run has to see), the
// cast with who introduces whom, every scene a run can show with its people, what it may say and the pictures it
// uses, the seams between acts, the named objects, the collectible, and which defaults of method the story takes.
//
// The same type carries a reading of a built game's content (content.ts), which holds only some of it. `carries` says
// which parts a story holds, so a check can tell "this story has no villain" from "this source cannot say".

export type PersonId = string;
export type FactId = string;
export type ObjectId = string;
export type SceneKey = string;
/** A cast painting by its file name: `person.dot`, `bust.dot`, `char.ragman.idle`. */
export type PictureKey = string;
export type Act = number;

/** The slots a run always sees. A group's members stand in for each other: a run sees one of them. */
export const SPINE_SLOTS = ["intro", "call", "cold-open", "office", "midpoint", "late", "boss", "cutscene", "ending"] as const;
export type SpineSlot = (typeof SPINE_SLOTS)[number];
/** The slots a run may or may not see, in an order the player chose. */
export type PoolSlot = "pool" | "follow-up" | "elite" | "street";
export type Slot = SpineSlot | PoolSlot;

export const isSpine = (slot: Slot): slot is SpineSlot => (SPINE_SLOTS as readonly string[]).includes(slot);

/** Who says a line: a person of the cast, or the narration (a case card, a caption, a headline). */
export type Speaker = PersonId | "narrator";

/** A line that hints at the genre turn (default 7), with the plain cover story said in the same scene, or null. */
export type Hint = { readonly cover: string | null };

/** A date, an age or a span a line states (rule 12): checked against the chronology. */
export type Dated =
  | { readonly person: PersonId; readonly age: number; readonly year?: number }
  | { readonly event: string; readonly year: number }
  | { readonly since: string; readonly years: number };

export type Line = {
  readonly by: Speaker;
  readonly text: string;
  /** Where in the scene it plays, for a reader: "as it opens", "when *Read the debts* fills". */
  readonly when?: string;
  readonly hint?: Hint;
  readonly dates?: readonly Dated[];
  /** The run flag it is said with, or, with "!" before it, without: a scene that turns on what the run has done holds both. */
  readonly only?: string;
  /** The scene of the boss it is said about, where an act has several: only a run dealt that one hears it. A line with none is said for any. */
  readonly boss?: SceneKey;
};

/** What an optional step pays at once when it fills (default 10). A flag it sets is not a pay. */
export type Pay = { readonly kind: "gold" | "heal" | "card" | "tip" | "piece"; readonly amount?: number };

export type Optional = { readonly name: string; readonly pays: readonly Pay[]; readonly sets?: readonly string[]; readonly lines?: readonly Line[] };

/**
 * A cast painting in a scene, the name shown over it (default: the picture's person), and the enemy kind it stands
 * for when it is a fighter.
 */
export type Shown = { readonly picture: PictureKey; readonly as?: string; readonly kind?: string };

export type Scene = {
  readonly key: SceneKey;
  readonly title: string;
  readonly act: Act;
  readonly slot: Slot;
  /**
   * The day it comes, for a spine scene; fractions order one day's scenes (an act's opening cutscene is 0, its call
   * 0.5, its closing cutscene 13). For a pool scene, the first day it can come.
   */
  readonly day: number;
  /** Members of one group stand in for each other: a run sees exactly one (Act 1's three cold opens). */
  readonly group?: string;
  /** The boss's fight it goes with, by its scene: it plays only in a run dealt him (core run/deal.ts), and of its group in the place of the one that goes with nobody. */
  readonly boss?: SceneKey;
  /** It comes only after this scene has closed (a follow-up). */
  readonly follows?: SceneKey;
  readonly hard?: boolean;
  /** People it introduces in its own words, and who introduces them. */
  readonly meets?: readonly { readonly person: PersonId; readonly by: Speaker }[];
  /** Named objects it introduces. */
  readonly objects?: readonly ObjectId[];
  /** Facts it states in full. */
  readonly states?: readonly FactId[];
  /** What its words lean on, introduced before it or in it (rule 1). */
  readonly names?: { readonly people?: readonly PersonId[]; readonly objects?: readonly ObjectId[]; readonly facts?: readonly FactId[] };
  readonly shows?: readonly Shown[];
  /** The scene of the boss it is about, where its act has several: only a run dealt that one sees it. */
  readonly boss?: SceneKey;
  /** Its picture shows its act's own boss: a run dealt another of the act's hears its words without that picture. */
  readonly showsBoss?: true;
  /**
   * What its pictures show in place of a line (docs/yard/harness/WORDS.md rule 2: a fact the story needs is a picture):
   * a hint at the genre turn with its plain cover story, where the story once said it.
   */
  readonly drawn?: readonly { readonly what: string; readonly hint: Hint }[];
  /**
   * Its way in and its way out, for a case (L111). The way in is what the player is told before its first turn: since
   * the case card went (BUILD-WORDS W3, W5), the speech of the lead card that brings it, by whoever brought the lead, or
   * for a case no card brings, the line its fight opens on, by someone in the room; where nothing is said, the card's
   * title or the case's name over its first frame, as the screen's narration. The way out is its close, said by the
   * face beside it (empty where its picture carries it).
   */
  readonly opening?: Line;
  readonly close?: Line;
  readonly lines?: readonly Line[];
  readonly optional?: Optional;
  /** What is said once a choice of its stop is taken, by the choice; and by "again", in place of its way in, where the run has passed it before. */
  readonly answers?: Readonly<Record<string, readonly Line[]>>;
  /** Whether there is anyone to fight (default 8: no forced fight after a boss). */
  readonly fight?: boolean;
};

export type Role = "detective" | "villain" | "boss" | "ally" | "recurring" | "minor";

export type Person = {
  readonly id: PersonId;
  readonly name: string;
  readonly role: Role;
  readonly want?: string;
  readonly fear?: string;
  /** Lines the cast list gives the person; each must play somewhere (default 5). */
  readonly voice?: readonly string[];
  /** Where the person dies or leaves for good; nobody speaks after it (default 5). */
  readonly gone?: SceneKey;
  /**
   * Where the person is away for a while (lifted off with the back car, not yet ridden up alongside; ask last-train
   * T2-away-span): from the scene that takes them (absent: the run's start) to the scene that brings them back (absent:
   * the story's end), each span on its own. They do not speak in a scene a run shows between the two; they may in both.
   */
  readonly away?: readonly { readonly from?: SceneKey; readonly back?: SceneKey }[];
  readonly born?: number;
};

/** A link of the chain of who pays, stakes or answers to whom (default 4), read upward: `from` answers to `to`. */
export type Tie = { readonly from: PersonId; readonly to: PersonId; readonly how: "staked by" | "paid by" | "answers to" | "serves" };

export type Fact = {
  readonly id: FactId;
  readonly says: string;
  readonly tie?: Tie;
  /** What a boss did to someone the player cares about (default 3). */
  readonly harm?: { readonly by: PersonId; readonly to: PersonId };
};

export type Boss = { readonly act: Act; readonly boss: PersonId; readonly scene: SceneKey; readonly why: readonly FactId[] };

export type Spine = {
  readonly villain: PersonId | null;
  readonly bosses: readonly Boss[];
  /** The facts the outline says every run has to see. Each boss's `why` is added to it (DESIGN 6.2 rule 2's default). */
  readonly must: readonly FactId[];
  /** The genre turn: its fact, and the scene of the first thing nothing explains (defaults 2 and 7). */
  readonly turn: { readonly fact: FactId; readonly scene: SceneKey } | null;
};

export type SeamStep =
  | { readonly kind: "boss-close"; readonly scene: SceneKey }
  | { readonly kind: "rewards" }
  | { readonly kind: "closing"; readonly scene: SceneKey }
  | { readonly kind: "heal"; readonly regular: number; readonly hard: number }
  | { readonly kind: "act-card"; readonly words: string }
  | { readonly kind: "opening"; readonly scene: SceneKey }
  | { readonly kind: "safe"; readonly place: string }
  | { readonly kind: "case"; readonly scene: SceneKey };

/** Between two acts, in the order a run plays it, up to the first case of the next act. */
export type Seam = { readonly from: Act; readonly to: Act; readonly steps: readonly SeamStep[] };

export type StoryObject = {
  readonly id: ObjectId;
  readonly name: string;
  /** The hook (default 11): the words that name it, which must never name anything else. */
  readonly hook?: readonly string[];
  /** Who holds it at each seam, `<from>-<to>`, and at the end, `end`. */
  readonly held: Readonly<Record<string, string>>;
};

/** The collectible (default 6): a kit built from what a run found, spent at one act's boss. */
export type Collectible = {
  readonly act: Act;
  readonly kinds: readonly string[];
  /** The piece every run holds, outside the cap. */
  readonly fixed: { readonly kind: string; readonly scene: SceneKey; readonly name: string };
  /** Pieces besides the fixed one. */
  readonly cap: number;
  /** The boss tops a kit up to this many besides the fixed one. */
  readonly floor: number;
  /** Pieces at the finale, the fixed one counted: the promise. */
  readonly promised: readonly [number, number];
  /** Pieces an optional step of an earlier act puts in the kit when the act starts. */
  readonly carried: readonly { readonly scene: SceneKey; readonly kind: string; readonly name: string }[];
  /** Pieces a case gives. An elite's always goes in; another's only when the kit lacks that kind and has room. */
  readonly finds: readonly { readonly scene: SceneKey; readonly kind: string; readonly name: string; readonly elite: boolean }[];
};

/** The defaults of method (DESIGN 6.2). The five gates are not in this list: a story cannot drop them. */
export const METHOD = ["2", "3", "4", "5", "6", "7", "8", "10", "11", "12"] as const;
export type MethodDefault = (typeof METHOD)[number];
export type Taken = { readonly taken: true } | { readonly taken: false; readonly because: string };

/** The parts of a story a source can hold. */
export type Part = "names" | "facts" | "spine" | "cast" | "wants" | "pictures" | "lines" | "openings" | "optional" | "seams" | "objects" | "collectible" | "chronology" | "hints";

export type Story = {
  readonly game: string;
  readonly carries: ReadonlySet<Part>;
  readonly spine: Spine;
  readonly cast: readonly Person[];
  readonly facts: readonly Fact[];
  readonly scenes: readonly Scene[];
  /**
   * Each cast painting and the one person it shows, or the enemy kind whose members wear it (any label that names no
   * person of the cast, or only `members`). `look`: drawn in the same look as that picture (a fighter wearing a
   * person's face), so it is not a second look.
   */
  readonly pictures: readonly { readonly key: PictureKey; readonly person?: PersonId; readonly kind?: string; readonly members?: readonly string[]; readonly look?: PictureKey }[];
  /** Paintings shown outside any scene, by a table that says what stands for what (the client's catalog). */
  readonly elsewhere: readonly (Shown & { readonly where: string })[];
  readonly seams: readonly Seam[];
  readonly objects: readonly StoryObject[];
  readonly collectible: Collectible | null;
  readonly chronology: { readonly now: number; readonly events: Readonly<Record<string, number>> } | null;
  /**
   * The story's own word budget for a cutscene, its screens together, which the seams check prints against. A sentence
   * has none (docs/yard/harness/WORDS.md rule 6): the panel's budget, which no rule read, left with the last bible that
   * set it (BUILD-WORDS W12).
   */
  readonly limits: { readonly cutsceneWords: number } | null;
  readonly method: Readonly<Record<MethodDefault, Taken>>;
  /** Player-facing strings beyond the scenes' lines (button words, tooltips, the client's and the wiki's text), by where they are. */
  readonly strings: readonly { readonly path: string; readonly text: string; readonly story: boolean }[];
  /**
   * One person under two entries, as the story rules it (rule 9's exception): a painting may carry both names, and the
   * check prints the pair with its reason instead of failing it. The first game's butler is Graves (its ruling 11), and
   * Ashworth's Reflection is his own figure, silvered (ruling 12). Each name as a label shows it (a person's name, or an
   * enemy kind's id where its painting has no person).
   */
  readonly onePerson?: readonly OnePerson[];
};

/** Two entries of one person, and why the story makes them one (`Story.onePerson`). */
export type OnePerson = { readonly names: readonly [string, string]; readonly why: string };

/** The bible as an author writes it: every part, and no `carries` (it carries all). */
export type Bible = Omit<Story, "carries" | "strings" | "elsewhere"> & { readonly strings?: Story["strings"]; readonly elsewhere?: Story["elsewhere"] };

export const ALL_PARTS: ReadonlySet<Part> = new Set<Part>(["names", "facts", "spine", "cast", "wants", "pictures", "lines", "openings", "optional", "seams", "objects", "collectible", "chronology", "hints"]);

export const fromBible = (b: Bible): Story => ({ ...b, carries: ALL_PARTS, strings: b.strings ?? [], elsewhere: b.elsewhere ?? [] });
