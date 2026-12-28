// What the page says about runs kept, for the shell's own button and page (Keep.tsx, Kept.tsx) and for those of a client of a game's own.

export const KEEP_WORDS = {
  keep: { title: "Keep this run", line: "It stays in this browser, with its map, its fights and its deck, until you delete it." },
  open: { title: "Look at this run", line: "You kept it. Its mark in your last runs opens it too." },
  file: { title: "Save as a file", line: "The whole run, as a file on your device." },
  full: "There is no room left for this run in this browser. Save it as a file, or delete one you kept.",
  shut: "This browser does not let the game store anything. Save the run as a file.",
} as const;

export const DELETE_WORDS = { ask: { title: "Delete", line: "Take this run out of this browser. It asks once more." }, sure: { title: "Delete this run?", line: "It is gone for good." } } as const;

/** What the page of a run says in place of its story, or under it. */
export const TOLD_WORDS = {
  coming: "Reading the run",
  old: "The game has changed since. How this run went, step by step, can't be told any more.",
  noLines: "This browser had no room for the steps of this run. Only how it ended is known.",
  part: "The game has changed since. This run can be told only as far as this.",
  late: "You began this run on an older version of the game. How its first part went, step by step, can't be told any more.",
  why: "You played your last fight on an older version of the game. Why you lost it can't be worked out any more.",
} as const;
