// What is said here beside the wiki's own sentences: the numbers of the moment under a word, and nothing else.

const hands = (n: number): string => (n === 1 ? "1 hand" : `${n} hands`);
export const NOW = {
  caught: (who: string, grip: number, pull: number, caught: boolean): string => `${who}: grip ${grip} of pull ${pull}${caught ? ", caught" : ""}.`,
  held: (what: string, by: number): string => `${what}: ${hands(by)} on it.`,
  none: "Nothing is held now.",
  /** So many ships of which the same is true. */
  times: (who: string, n: number): string => (n === 1 ? who : `${who} ×${n}`),
} as const;
