# The labs of the ten card games

Scripts the builders wrote to measure bots and decks, lay out scenes and look at boards, with the tables they printed.
They are kept so that nobody has to write them again; they are not part of the game and nobody keeps them working.

- Each folder is one lab. `loose/` holds what lay beside them.
- `$LEAD` stands for the lead's folder, `$WORKERS` for the machines' ssh settings, `worker1` to `worker4` for rented machines.
- What came out of them is in the game: decks in `src/cards/<game>`, bots and what they learned in `src/ai/<game>`, what is
  known about each game in `docs/cards/<game>.md`.
- Not kept: recorded matches and training data. The scripts make them again.
- Unfinished work of a branch is on `saved/cards-<name>`.
