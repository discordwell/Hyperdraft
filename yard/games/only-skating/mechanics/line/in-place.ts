// Whoever never leaves its place, on its track, on its pole or in its arch, and what it does to her from there as the others close in.
// Regression (a reader new to it, 2026-12-28): "The Gatehouse Clock closes in for 7" was said of a tower.
// The words are the blow the stage plays (client/beats.tsx `LINE_EV.rode`): the clock leans, the wagon's colonel blows his trumpet, a sign whips down.

/** By the foe's id, after its name and before "for 7". */
const FROM_THERE: Readonly<Record<string, string>> = {
  pay_wagon: "blasts you with its trumpet",
  town_clock: "leans over and hits you",
  // Its hammers are a rule of their own.
  giant: "swings once more",
  no_spin: "whips down and hits you",
  no_grind: "whips down and hits you",
  no_hands: "whips down and hits you",
  no_flip: "whips down and hits you",
};
/** One foe who is several: they do it. */
const MANY: ReadonlySet<string> = new Set(["weeper"]);
/** Whose name is that of a kind: "the Two-for-One closes in". */
const A_KIND: ReadonlySet<string> = new Set(["skinner", "heel", "two_for_one", "two_for_one_half"]);
export const staysPut = (enemy: string): boolean => FROM_THERE[enemy] !== undefined;

/** The only one who stands. `held`: Velvet, hanging where she was stopped: what has hold of her reaches out. */
export type Closer = { readonly name: string; readonly enemy: string; readonly held?: boolean };
/** What is done to her for a turn without a landing, inside a sentence: by all of them, or by the only one who stands. */
export function closes(alone: Closer | null): string {
  if (alone === null || MANY.has(alone.enemy)) return "they close in";
  const name = A_KIND.has(alone.enemy) ? `the ${alone.name}` : alone.name.replace(/^The /, "the ");
  return alone.held === true ? `something reaches out of ${name} and hits you` : `${name} ${FROM_THERE[alone.enemy] ?? "closes in"}`;
}
