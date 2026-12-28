// The numbers of a run that its rules (index.ts), the page and the wiki's answers (../wiki/questions.ts, which cannot read index.ts) all have from here.

export const STARTER = ["brace", "brace", "shove", "shove", "toolbox", "grip", "grip", "wax", "middle", "geton"];
/** The floors of an act with somebody or something on them; the one over them is its last fight. On the last of these nobody is home: the highest with people on it is the one below. */
export const FLOORS = 12;
/** The acts of a run, and the hours of the day they are: seven to noon, noon to five (../under.md has the third). */
export const ACTS = 2;
/** How many times what is written on them they want it (`wants` in ../fight/door.ts goes by the floor besides). */
export const HITS = { regular: 0.45, hard: 1.2 } as const;
/** `turn`, `out` and `rest.minutes` are minutes; `draws`: keys a turn; `door`: the floor of the open door; `lies`: how many lost pianos are to be seen. */
export const BOOK = { rungs: 16, keys: STARTER.length, hours: 5, turn: 3, draws: 5, out: 20, rest: { rungs: 3, minutes: 20 }, door: 5, last: FLOORS - 1, lies: 3 } as const;
