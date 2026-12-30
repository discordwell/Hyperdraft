// The page of a run of MAKE THEM WORK! as data (docs/yard/players/DATA.md): all that whoever plays may know at a moment. The text (tell.ts) is made out of it and out of nothing else.
// Every sentence in it is one that the game's page has, on the board or in the note one reads as one points at a thing.

export type Thing = { readonly name: string; readonly says: string };

/** What a turn's end comes to, as its button says it. */
export type Button = {
  /** The hours his row hands over, what is then left of the boss's week or that it wins, what it costs him, and who sleeps tomorrow or what tomorrow costs. */
  readonly gives: string; readonly left: string; readonly costs?: string; readonly then?: string;
  /** Its note: what it does, who does what to him, his own work, and who makes tomorrow so. */
  readonly note?: readonly string[];
  readonly wins?: true; readonly loses?: true;
};

/** Somebody in the fight. */
export type Someone = {
  /** How the acts call them, and by what they are known in the acts' ids. */
  readonly name: string; readonly id: number; readonly step?: number; readonly many?: number;
  /** What stands over their head: the patience they cost, the hours they hand over, or what else comes of them. `was`: the same number yesterday, crossed out. */
  readonly does?: string; readonly was?: number;
  /** Their week, of those who are not in his row: the hours still free, how many of them once the turn is over, and all of them. `weeks`: so many more after this one. */
  readonly week?: { readonly free: number; readonly then?: number; readonly of: number; readonly weeks?: number };
  /** Their cans, of those in his row. */
  readonly cans?: number;
  /** The words that stand on them now: "goes first", "signs", "BOSS", "2 times", "z z". */
  readonly on?: readonly string[];
  /** Whoever works whenever this one does. */
  readonly outdoneBy?: readonly string[];
  /** What it says when one points at them. */
  readonly note: readonly string[];
};

/** What one act would do now, as the page shows it while a card is held. */
export type Tried = {
  /** What is otherwise on the board at once: "now +12 h", who signs, sits down or goes home, steps, cans and hours. */
  readonly now?: readonly string[];
  /** The two buttons then, where they say something else. */
  readonly end?: Button; readonly night?: Button;
  readonly wins?: true;
  /** A new card is drawn then, so that it can't be undone. */
  readonly draws?: string;
};

export type HandCard = {
  readonly name: string; readonly id: string; readonly like?: string;
  /** Absent for one that can't be played. */ readonly cost?: number;
  readonly says: string; readonly note?: string;
  /** Why nothing can be done with it now. */ readonly cannot?: string;
};

export type FightPage = {
  readonly place: "fight"; readonly name: string; readonly day: number; readonly boss: string; readonly last?: true;
  /** What makes the noise of this fight. */ readonly noise?: string;
  readonly late?: string;
  readonly patience: { readonly now: number; readonly most: number; readonly then?: number; readonly note: string }; readonly shrug?: number;
  readonly energy: { readonly now: number; readonly turn: number; /** What it costs to relocate somebody now. */ readonly relocates: number };
  /** The night bus is outside. */ readonly horn?: { readonly can: boolean; readonly note: string };
  readonly end?: Button; readonly night?: Button;
  readonly upstairs?: { readonly says: string; readonly boss?: Someone & { readonly comes: string }; /** The first of them comes down next. */ readonly others: readonly Someone[] };
  /** From left to right, as they work. `first`: whom his hours go to, and after them from left to right. */
  readonly room: { readonly table: readonly Thing[]; readonly who: readonly Someone[] };
  readonly row: { readonly table: readonly Thing[]; readonly who: readonly Someone[]; readonly seats?: Thing };
  readonly asked?: { readonly by: string; readonly says: string; readonly answers: readonly [Answer, Answer] };
  /** The cards that stay until he has won. */ readonly stays?: readonly Thing[];
  readonly review?: string;
  readonly hand: readonly HandCard[]; /** Who started the last fight, and has the day off. */ readonly off?: readonly Thing[];
  readonly piles: { readonly draw: readonly string[]; readonly gone: readonly string[] };
  readonly over?: "won" | "lost";
};
/** `gnome`: he stands beside it, and answers so if nobody does. `silent`: this is what counts if he gives none. */
export type Answer = { readonly says: string; readonly gnome?: string; readonly silent?: string };

export type CardOn = { readonly name: string; readonly cost?: number; readonly says: string; readonly rarity?: string; readonly better?: { readonly cost?: number; readonly says: string }; /** What of his it has to do with. */ readonly works?: readonly string[] };
export type Offer = {
  /** The act that takes it; absent where it can't be had now. */ readonly act?: string;
  readonly name: string; readonly card?: CardOn; readonly thing?: Thing; readonly price?: number; readonly sale?: true;
  /** What is said under it, line by line. */ readonly says?: readonly string[];
  readonly cannot?: string;
};
export type Line = CardOn & { readonly n?: number; readonly rests?: true };
export type Stop = { readonly id: string; readonly hour: string; readonly name: string; readonly kind: string; readonly says: string; readonly to?: readonly string[]; readonly open?: true; readonly been?: true };
export type Calendar = { readonly city: string; readonly land?: Thing; readonly day: string; readonly sight?: string; readonly boss: Thing; readonly stops: readonly Stop[] };

export type Between = { readonly place: string; readonly title: string; readonly says?: readonly string[]; readonly offers?: readonly Offer[]; readonly list?: readonly Line[] };
export type Act = {
  readonly id: string; readonly says: string; readonly kind: string; /** The card it plays, by its id in the hand. */ readonly card?: string;
  /** Not in the text's list, and without a number there: just like one of it, or one of many ways to relocate somebody or to pair two of a long row. Those many have a `tried` where it was asked for. */ readonly unlisted?: true;
  /** For UNDO: what it takes back. */ readonly undoes?: string; readonly tried?: Tried;
};
export type MtwPage = {
  readonly version: 1; readonly line?: number;
  readonly run: {
    readonly act: number; readonly acts: number; readonly difficulty: string; readonly patience: { readonly now: number; readonly most: number }; readonly money: number;
    readonly wears: readonly Thing[]; readonly bag?: readonly Thing[]; /** What still comes or goes: money, somebody who is learning something, what the next fight begins with. */ readonly later?: readonly Thing[];
    readonly deck: number; readonly list?: readonly Line[]; readonly crossed?: readonly string[]; readonly starts?: string;
  };
  readonly at: FightPage | Between; readonly acts: readonly Act[]; readonly map?: Calendar; readonly rules?: readonly Thing[]; /** What the game's own words mean. */ readonly words?: readonly Thing[];
};
