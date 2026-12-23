# A run around a fight of its own

From an opening to a last boss, for a game whose fight has ground, bodies or numbers that cards on a table do not have. The game writes a Book and gets
its rules; the package holds no count, no price and no word a player reads. Core's turn of cards has a run of its own and does not need this.

```ts
export const book: Book = {
  tongue, cards, starter: ["stick", "stick", "stick"], groups, door,          // what is fought with, who is fought, and the fight itself
  map: rows({ rows: 6, ends: [2], wide: [2, 3], whole: { 0: "fight", 5: "rest" }, others: { fight: { weight: 3 }, hard: { weight: 1, from: 2 } } }),
  numbers: { acts: 2, health: 40, rules: { offer: 3 }, foeHits: { hard: 1, regular: 0.7 } },
  offers: { uncommon: { fight: 35, hard: 60 }, rare: { start: 4, climb: 1, hard: 6 }, upgraded: [0, 0.3] },
  rest: [{ id: "sleep", does: [{ v: "mend", share: 0.4 }] }],
};
export const game = { content: book, rules: runOf(book) };                    // game.json names it, with "rules": "own"
```

**Copy [`test/ten-lines.ts`](test/ten-lines.ts):** that Book whole, with a fight that is one number against another. `runOf` refuses a Book that speaks of
what it does not hold and lists what is missing. `node packages/run/bin/runs.ts --game X --runs 60` plays it by
two players a person lies between: how many each won, how long a run is, where it ends. They fight one act ahead by the door's `value`
([`src/players.ts`](src/players.ts)) until the game gives its own, `export const pilots = { looks, knows }` in its `players/run.ts`.

## Two layers

**The shape** (`src/`) is in every run: a state that is a place and a queue of asks, plain JSON; a step that changes a copy and says what it did; dice by
stream, counted, so undo stops at whatever showed something hidden (`reveals`); verbs that are what they do and how they are said; and the door to the
fight, eleven functions behind which the run never looks (`fight-door.ts`).

**The parts** (`src/parts/`) are keys of the Book. A game that leaves one out does not have it, and no page or key speaks of it.

| Key | What comes with it |
|---|---|
| `map: rows({...})` | a chart of rows, what every way across it meets, how forks differ. Any `{ kinds, draw, ahead }` stands in for it |
| `offers` | one of so many cards after a fight |
| `gold`, `shop` | what a won fight pays, and where it goes |
| `artifacts`, `prizes` | what lasts: found, from hard fights, chosen at the opening and after a boss |
| `rest` | what a rest offers, one of them each time |
| `events`, `unknown` | short stories with a price and a gain, stops that show what they are on arrival |
| `waits` | beginnings of a fight that keep until a boss |

**A place of the game's own** is one entry of `places` (what can be done there, what an act does, what the page sees) and one of `stops` for how it is come
to; `asks` is the same for a question. What it keeps goes in `own`, which the run carries, hands to the fight and never reads. `begin` comes before the
first stop and `won` with every fight won. The types a game adds are said once, `Book<Mine>`.
[`test/own-places.ts`](test/own-places.ts) has a port, quiet water and a chart that is dealt whole; [`test/whole.ts`](test/whole.ts) has every part.

A page plays the rules through the shell's `Engine`. Let what it hashes for `contentHash` begin with `FORM` (`types.ts`): a run saved in another form is
then refused and not misread.
