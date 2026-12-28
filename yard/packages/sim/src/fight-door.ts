// ONE DOOR TO A FIGHT OF ANY GAME (BRIEF 5.172, 2026-12-25), for players that think: a program that plays hundreds of runs
// and a language model that plays a few. Behind it stands the core's engine or a game's own (HOLD FAST, PONDEROUS); a
// player on this side never looks into a position (`S`), so one look ahead serves every game.
//
// THE RULE OF THE DOOR: nothing that comes through it says more than a person at the page knows. A position as the run
// holds it knows what comes: the order of the pile, the dice, what each foe does next. So a player never plays on from it.
// It asks `might` for a position that MIGHT be the one it stands in, and plays that one; another seed is another.
//
//   might(s, n)    the same page, all that it hides dealt again by `n`: the cards still in the pile, every roll to come, and
//                  what the foes do after the move they show now, which each chooses among the moves its box names. What
//                  comes of it hangs on the page and `n` alone. Two lines played from one deal have the same luck.
//
// `might` is where a door can cheat, so it is what a door is tested on: two positions that look alike to a person and
// differ in all that is hidden give the same deals.
//
// No import: a door is laid on older builds too.

/** A choice of the turn by its key, as the game's own page and logs have it. */
export type Key = string;
export type Over = "won" | "lost" | null;

/** Somebody on the board as a player counts it: health, and what stands before the health now. */
export type Body = { readonly id: string; readonly name: string; readonly health: number; readonly most: number; readonly guard: number };

/** What the page shows, in plain numbers and words: enough for a language model to choose by, and for a rule of thumb. */
export type Seen = {
  readonly turn: number;
  readonly you: Body;
  readonly foes: readonly (Body & {
    /** What it does as this turn ends, in the page's words, and the damage of it that the page adds up. */
    readonly does: string;
    readonly hits: number;
    /** The moves its box names, in the page's words. */
    readonly moves: readonly string[];
  })[];
  /** What it costs to act: energy left, hands still free; and of how many. */
  readonly acts: { readonly left: number; readonly of: number };
  /** Cards in hand by the names on them, and how many of each lie in the pile (in no order) and among the spent. */
  readonly hand: readonly string[];
  readonly pile: Readonly<Record<string, number>>;
  readonly spent: Readonly<Record<string, number>>;
  /** All else the page says of the board, a line each. */
  readonly more: readonly string[];
};

export type FightDoor<S> = {
  /** The game's id. */
  readonly game: string;
  might(s: S, n: number): S;
  /**
   * What may be done now, the turn's end among it; none when the fight is over. In the page's order. A line played on a deal
   * takes its keys from the deal's own `legal`, never from the list of the position it was dealt from.
   */
  legal(s: S): readonly Key[];
  /**
   * The ends of the turn one step longer than this one, where `legal` lists only the short ones: Delve!'s turn is the row of
   * cards laid as it ends, and there are thousands of rows. `play` takes every one. Absent: `legal` has them all.
   */
  longer?(s: S, end: Key): readonly Key[];
  /**
   * The keys of `legal` that somebody who knows the game would weigh, for whoever tries many: Ponderous sends each ship to any of
   * sixty places, and a dozen of them have a reason. Absent: `legal` is short enough.
   */
  likely?(s: S): readonly Key[];
  /** Keys of `legal` that spend what is wanted for a later fight: neither `likely` nor `turns` nor `quick` has them but where you die without. Absent: there are none. */
  saves?(s: S): readonly Key[];
  /**
   * The next keys of the game's own quick player, up to the turn's end or to the first that shows something new (a card drawn): what a
   * line is played on with. It goes by the page and by `n`, its dice, and by no number counted in whole runs.
   */
  quick?(s: S, n: number): readonly Key[];
  /** The few whole turns that the game's own search thinks best, best first: each up to its end or to the first key that shows something new. */
  turns?(s: S, n: number, few: number): readonly (readonly Key[])[];
  /** How good this position is by that player's reckoning, in points of health; best asked where a turn has just ended. */
  worth?(s: S): number;
  /** The position after it. `s` stays as it was. A turn's end plays the foes' turn and gives the next one's hand. */
  play(s: S, key: Key): S;
  /** Whether this key ends the turn. */
  ends(key: Key): boolean;
  over(s: S): Over;
  /** The numbers a search asks at every leaf, without the words of `seen`: your health and what is left of all the foes', each with the most it can be. */
  health(s: S): { readonly you: number; readonly youMax: number; readonly foes: number; readonly foesMax: number };
  /**
   * Who stands against you, none when the fight is over: each by a name that no other has. `kind`: the name without its number, where numbers go by
   * the order in which they come. The number of whoever comes in later is another's on the next deal, so a look over many deals tells them by this.
   */
  foes(s: S): readonly (Pick<Body, "id" | "name" | "health"> & { readonly kind?: string })[];
  /**
   * The same fight dealt for, and played by, somebody so quick that every way to begin this turn can be played to the fight's end: they are put
   * in order by that. Absent, or null where nobody is so quick: by `worth` as the turn ends.
   */
  swift?(s: S): { might(s: S, n: number): S; quick(s: S, n: number): readonly Key[] } | null;
  /** Whether the run is won with this fight, so that health is worth nothing after it. Absent: that cannot be told here. */
  last?(s: S): boolean;
  /** After a fight that is won: what it leaves you besides health and pay, in the page's words (a lit lantern); "" for nothing. */
  leaves?(s: S): string;
  /** Equal for two positions from which the same can come: a search looks at the second no more. */
  alike(s: S): string;
  /** What the key does, in the page's words. */
  says(s: S, key: Key): string;
  seen(s: S): Seen;
};
