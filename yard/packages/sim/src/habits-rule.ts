// The habits of a strong person as plain numbers, and the questions they answer (2026-12-22). This file imports nothing
// and knows no engine: a game of any kind can take it as it is, say what stands before its player in plain facts, and be
// told what a person with these habits does. habits.ts asks the same questions for the sim's players, so the numbers are
// written here and nowhere else.
//
//   at a rest       heal, or make a card better?                      isCareful(HABITS.full, "rest", { hp, maxHp, roll })
//   at a fork       round the hard fight, or into it?                 isCareful(HABITS.full, "hard", { hp, maxHp, roll })
//   at a gift       leave what has a price, or take it?               isCareful(HABITS.full, "gift", { hp, maxHp, roll })
//   at a reward     pass every card, or take one?                     passes(HABITS.full, { act, place })
//   before a foe    does the player know the foe's own rule?          knows(HABITS.full, { met, hides })
//
// Ask only where both answers are open: a rest with nothing to make better, or a fork with no way round, is no question.
// Nor is a hard fight that will still be there tomorrow: ask on the last day it can be had, not on every day before it.
// Nor is a gift the run took in this act and is offered again, at the next stop or at every one: that is the player's own choice.
// A `roll` is the caller's, in [0, 1). Key it by the run and the place in it, and a run plays the same way twice.

/** The decisions with a careful side and a bold one: a rest, a hard fight with a way round it, a gift that has a price. */
export type Habit = "rest" | "hard" | "gift";

/**
 * How often a habit does the careful thing (heals, goes round, leaves the gift): under a share of full health always and
 * over it never; or by steps, each a share of full health and the chance under it, the first that fits.
 */
export type Careful = number | readonly (readonly [under: number, chance: number])[];

/** What one player does. A decision left out is no habit's: the player under it takes it by its own lights. */
export type Habits = { readonly [K in Habit]?: Careful } & {
  /** Every gift that may be left is one, and a board of leads has its rests and hard fights too. Absent: the gifts a game names, on a map. */
  readonly everywhere?: true;
  /** The share of card rewards passed, by act; a later act's is the last. Absent: the habits have no say in cards. */
  readonly pass?: readonly number[];
  /** A foe's own rule is not known in the first fight against it. */
  readonly meets?: true;
  /** Lays a source of mana whenever one can be laid, before anything else of the turn. */
  readonly lays?: true;
};

/**
 * The whole person. A whole run comes out at about 82 of 100 rests that make cards better: the
 * steps are by health because a person who is hurt heals more, and a run that is worn down heals more than that.
 */
const FULL = {
  rest: [[0.25, 0.7], [0.5, 0.25], [0.95, 0.14]],
  hard: [[Infinity, 0.14]],
  gift: 0,
  everywhere: true,
  pass: [0.15, 0.29, 0.47],
  meets: true,
} as const satisfies Habits;

/**
 * The players `--habits` names. `giftless` is the whole person who walks past every gift. `newcomer` goes on somebody new,
 * who plays one card at a time (`--bot greedy --draft random`): such a player never sees what a source of mana pays.
 * `genre` is somebody who knows such games and not this one (genre.ts): rests when hurt, takes the hard fight when well.
 */
export const HABITS = {
  bold: { rest: 0.2, hard: 0.25, gift: 0 },
  full: FULL,
  giftless: { ...FULL, gift: [[Infinity, 1]] },
  newcomer: { everywhere: true, meets: true, lays: true },
  genre: { rest: 0.5, hard: 0.6, everywhere: true, meets: true },
} as const satisfies Record<string, Habits>;

/** One of `HABITS`, and after it the habits to leave out: "full-gift", "full-pass-meets". It shows what a habit costs. */
export type HabitsName = keyof typeof HABITS | `${keyof typeof HABITS}-${string}`;

export const isHabits = (s: string): s is HabitsName => named(s) !== null;

export const habitsOf = (name: HabitsName): Habits => named(name)!;

/** The habits a player has or lacks one by one. */
const EACH = ["rest", "hard", "gift", "pass", "meets", "lays"] as const;

function named(name: string): Habits | null {
  const [whole = "", ...out] = name.split("-");
  if (!Object.hasOwn(HABITS, whole)) return null;
  const who: Habits = HABITS[whole as keyof typeof HABITS];
  if (new Set(out).size < out.length || !out.every((o) => EACH.some((h) => h === o && who[h] !== undefined))) return null;
  return Object.fromEntries(Object.entries(who).filter(([k]) => !out.includes(k)));
}

/** Whether the player does the careful thing here: heals, goes round the hard fight, leaves the gift. Ask it of a habit the player has. */
export function isCareful(who: Habits, habit: Habit, at: { readonly hp: number; readonly maxHp: number; readonly roll: number }): boolean {
  const careful = who[habit] ?? 0;
  if (typeof careful === "number") return at.hp < careful * at.maxHp;
  return at.roll < (careful.find(([under]) => at.hp < under * at.maxHp)?.[1] ?? 0);
}

/**
 * Whether the player passes a card reward of this act (1 is the first). `place` is where the offer stands among the
 * offers it could have been (`placeOf`), so the passes fall on what the player likes least; a caller who cannot say what
 * it likes gives a roll, and they fall by chance.
 */
export function passes(who: Habits, at: { readonly act: number; readonly place: number }): boolean {
  if (who.pass === undefined) return false;
  return at.place < (who.pass[Math.min(at.act, who.pass.length) - 1] ?? 0);
}

/**
 * Where an offer stands among `others` like it, in [0, 1), 0 the worst: `worse` of them the player likes less, and
 * `alike` as much, among which the roll places it. Every place is as likely as another for an offer like any other.
 */
export const placeOf = (offer: { readonly others: number; readonly worse: number; readonly alike: number; readonly roll: number }): number =>
  (offer.worse + offer.roll * (offer.alike + 1)) / (offer.others + 1);

/** Whether the player knows all a foe does: it has met the foe in this run, or the foe `hides` nothing the screen does not say. */
export const knows = (who: Habits, foe: { readonly met: boolean; readonly hides: boolean }): boolean => who.meets !== true || foe.met || !foe.hides;
