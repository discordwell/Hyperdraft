# Last Train: decks at the doors of its four light rooms

The deck, relics, health and the run's own state as they stood at the door of an ordinary fight, from whole runs of our test players on Hard on b3321a8ed, one door a run. Every deck of an act is laid before every room of that act, so the rooms can be held against each other too.

- `last-train-light.json`: The Company Band (`a2_band`) 28 decks; The Hounds (`a3_hounds`), The Night Mail (`a3_mail`) and Vultures (`a3_birds`) the same 27. From runs of the strongest player and of the one with a person's habits.
- `last-train-light-beginner.json`: 22 decks for The Company Band, the same 11 for the other three. From runs of the beginner.

To play them, from `yard/`:

    node packages/sim/bin/play-build.ts --game last-train --commit COMMIT --positions playtests/decks/last-train-light.json \
      --player "strongest --bot t2 --max-steps 5000" --route bold --acts --seeds confirm --runs 2 --out ROWS.jsonl

    node packages/sim/bin/play-build.ts --game last-train --commit COMMIT --positions playtests/decks/last-train-light-beginner.json \
      --player "--bot greedy --draft random" --habits full-rest-hard-gift-pass --acts --seeds confirm --runs 4 --out ROWS.jsonl

It plays on Hard unless told otherwise. `--runs 2` deals each deck twice.
