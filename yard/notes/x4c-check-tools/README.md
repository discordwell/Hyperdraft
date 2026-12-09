# The X4c check's tools

Run from `yard/`. None writes the repository but `plants.py`, which puts back each file it changes. The report is
`yard/notes/harness-X4c-check.md`; the progress notes `yard/notes/x4c-check.notes.md`.

- `typed.ts [--runs 1,2] [--fights 1,8,20] [--tiers 1,2,3,4] [--pieces warmth,colour] [--out FILE]`: the second game
  played through the text game, each action the searching player (t2) picks typed by the name the screen lists (a row
  the list does not name is typed as `endTurn:<card>@<block>,...`, as the screen says) and parsed back by the text
  game's parser. Every screen, `show --all`'s deck and piles, and every narration line are kept; each card a line names
  by its uid is held to core's `cardLabel`; any "+" mark and any "(rule ...)" is counted.
- `mend-forecast.ts`: Stowe at full health, 6 short and 50 short: the intent's part, the text game's line, what lands.
- `won-fight.ts [--seeds 0,1,...]`: fork `won-fight` on both arms over every place's fights x four decks, by t2 (the
  fork's measure, and how each fight ends), then turn by turn every winning-turn dig made with something told, owed or
  woken, put to the second arm's player. Needs the scratch game `games/x4cwon` (below).
- `arm-screen.ts`: the room's lines under each arm with an arrival told (the defect the check fixed in observe.ts).
- `gate.ts [name ...]`: `mechanic.contract` on delve, on the scratch arm under each switch, and on module plants (a tier
  word empty at the top, a mend naming a missing enemy, a say's bound out of range, a say writing the course's state).
- `delve-wiki.ts [--out DIR]`: the wiki's model, pages and manual built from delve's Game (delve has no wiki module
  yet): every card's tiers named by word, no cost anywhere.
- `fold/`: `template-fold.test.ts`, the client template's engine with delve's pack (by `vi.mock`), three whole runs by
  t2, the template's fold held to the engine's view after every step, and with no status table shown to differ. Run
  `node_modules/.bin/vitest run --config notes/x4c-check-tools/fold/vitest.config.ts`.
- `plants.py [--workers N] [name ...]`: 49 plants, one part of an X4c member, verb, fix or gate hold each, against the
  tests that should hold it. Never kill it mid-plant: the file's copy stays beside it (`<file>.x4c-plant`).
- `trace-shard.ts <yard> <shard> <shards>`: the trace gate's items by the sim's own `traceLine`, compared with the record by
  label (the X4b check's tool compares by index, which a record that leaves an item out shifts), skipping an item the
  record does not hold. Two shards at once are the gate's work on two workers, with no wait on the worker lock.
- `text-shard.ts <yard> <shard> <shards> [--skip LABEL]`: the full text digest's items by `textLine`, one shard, at any
  build; compare two builds' files. `--skip "run expert regular 1063010"` at the one-tuning trunk, where that item stalls.
- `saves.ts <yard> make|play <file>`: saves made by the build before X4c (the trunk), played on by the head.
- `x4cwon-arm.patch`: the builder's four steps for the arm (harness-X4c.md item 3) plus the job chunk they missed, as
  played in the scratch copy. To use the scratch game: copy `games/delve` to `games/x4cwon` (content, mechanics,
  players, bible, tsconfig.json, game.json with id `x4cwon`), apply the patch to that copy (its paths name delve's
  files), run the tools, and delete `games/x4cwon` after: it is not a game of the repository.
