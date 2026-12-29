# A run around a fight of its own

From an opening to a last boss, for a game whose fight has ground, bodies or numbers that cards on a table do not have. The game writes a Book and gets
its rules; the package holds no count, no price and no word a player reads. Core's turn of cards has a run of its own and does not need this.

```ts
export const book: Book = {
  tongue, cards, starter: ["stick", "stick", "stick"], groups, door,          // what is fought with, who is fought, and the fight itself
  map: rows({ rows: 6, ends: [2], wide: [2, 3], whole: { 0: "fight", 5: "rest" }, others: { fight: { weight: 3 }, hard: { weight: 1, from: 2 } } }),
  numbers: { acts: 2, health: 40, rules: { offer: 3 }, foeHits: { hard: 1, regular: 0.7 } },
  offers: { uncommon: { fight: 35, hard: 60 }, rare: { start: 4, climb: 1, hard: 6 }, boss: "rare", upgraded: [0, 0.3] },
  rest: [{ id: "sleep", does: [{ v: "mend", share: 0.4 }] }],
};
export const game = { content: book, rules: runOf(book) };                    // game.json names it, with "rules": "own"
```

**Copy [`test/ten-lines.ts`](test/ten-lines.ts):** that Book whole, with a fight that is one number against another. `runOf` refuses a Book that speaks of
what it does not hold, a card or an event that is named and not there as much as a part, and lists all that is missing.
`node packages/run/bin/runs.ts --game X --runs 60` plays it by
two players a person lies between: how many each won, how long a run is, where it ends, and whether the deck matters. They fight one act ahead by the door's `value`
([`src/players.ts`](src/players.ts)) until the game gives its own, `export const pilots = { looks, knows }` in its `players/run.ts`.

## Two layers

**The shape** (`src/`) is in every run: a state that is a place and a queue of asks, plain JSON; a step that changes a copy and says what it did; dice by
stream, counted, so undo stops at whatever showed something hidden (`reveals`; `undoSpan` says what one press takes back); verbs that are what they do and how they are said; and the door to the
fight, eleven functions behind which the run never looks (`fight-door.ts`). Outside a fight nothing takes the health under 1: a run is lost in a fight, or where
a place of the game's own says `w.end(false)`. It is won with the last act's boss, or by `w.end(true)` on a map that has none.

**The parts** (`src/parts/`) are keys of the Book. A game that leaves one out does not have it: no page of it comes, and what the tally counts of it stays 0.

| Key | What comes with it |
|---|---|
| `map: rows({...})` | a chart of rows, its stops by weight, what every way across it meets, how forks differ. Any `{ kinds, draw, ahead }` stands in for it |
| `offers` | one of so many cards after a fight, one at least of the `build` the deck has least of, or of the one it has most of once it holds `offers.leans` of it, and the first of a run out of `offers.first`, each of another `build`; no second one of a card that is `single`, here or in a shop; after a boss only where `offers.boss` says of what rarity |
| `gold`, `shop` | what a won fight pays, and where it goes |
| `artifacts`, `prizes` | what lasts, and where it comes from: `find`, `hard` fights, the `opening`, after a `boss`. What `prizes` leaves out gives none |
| `rest` | what a rest offers, one of them each time |
| `events`, `unknown` | short stories with a price and a gain, stops that show what they are on arrival |
| `waits` | beginnings of a fight that keep until a boss |

**A place of the game's own** is one entry of `places` (what can be done there, what an act does, what the page sees) and one of `stops` for how it is come
to; `asks` is the same for a question. What it keeps goes in `own`, which the run carries, hands to the fight and never reads. `begin` comes before the
first stop, `came` with every stop come to, `won` with every fight won and `parted` with every card that leaves the deck for good. The types a game adds are said once, `Book<Mine>`, and the Book then owes what they name: `rows` takes its stops too.
[`test/own-places.ts`](test/own-places.ts) has a port, quiet water and a chart that is dealt whole; [`test/whole.ts`](test/whole.ts) has every part.

A page plays the rules through the shell's `Engine`, and three of its lines are for a run saved by an earlier build: `schema: SCHEMA` refuses one saved in
another form, `contentHash` is `printOf(book, run, FOES)`, and `migrateSave: (saved) => carried(book, run, saved)` goes on with it under the new numbers, or
begins its fight again where the fight's own state has changed its form ([`src/carry.ts`](src/carry.ts)). The form is told by the keys of the fight as it
begins: a list by name in there (where each of them stands) keeps all those names until the fight is over, or a fight that has lost one begins again too.
`node loops/carried.ts --game ID` plays runs and names what does not come back as it was.
