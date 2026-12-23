// Who she meets more than once, and what each of them does for a living. The lines themselves are in events.ts and
// story.ts. How each one talks is written here once, for whoever writes the next line of theirs.

export type Person = {
  readonly name: string;
  /** What stands under the name on a page. */
  readonly trade: string;
};

const people = {
  /** Her old squire. Whole, polite, grateful sentences, the way he was taught to answer. Says ma'am. What he tells her about her left side is right. */
  loy: { name: "Perkin Loy", trade: "Dame Gunnora Tull" },
  /** Buys plate. Weights, halves and prices; no adjective but a dealer's. Wants a shell with no crack in it, and has one customer for those. */
  pask: { name: "Hamo Pask", trade: "Plate by the pound" },
  /** Lets locked rooms. Rules of the house, and what is extra. Calls a guest by the number on the door. Wants room Nine back. */
  cheale: { name: "Mrs Cheale", trade: "Rooms, by the three days" },
  /** Owns eleven acres of the King. Talks of him as land: drainage, a slope, his father's time. If the King casts, it all comes off. */
  walkelin: { name: "Sir Walkelin Fettiplace", trade: "Eleven acres, south side" },
  /** Breaks up what others have killed. Paid by the pound and in the middle of it. Says what she wants moved. */
  thrupp: { name: "Annis Thrupp", trade: "Breaker" },
  /** Sets plate and takes off limbs. Quotes for both. */
  lugg: { name: "Ivo Lugg", trade: "Plates set, limbs off" },
  /** Has the list. Sorry for whoever is not on it, and would like it if everybody were. Speaks in full, and slowly, as he writes. */
  clerk: { name: "The Clerk of the Door", trade: "Writes down who goes in" },
  /** As big as a cathedral. Has not been able to get a word in for twenty years. */
  king: { name: "The King", trade: "The King" },
} as const satisfies Record<string, Person>;

export type PersonId = keyof typeof people;
export const PEOPLE: Readonly<Record<PersonId, Person>> = people;
