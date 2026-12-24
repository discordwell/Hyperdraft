# Last Train: 84 decks at the doors of four fights

`last-train-doors.json` holds the deck, relics, health and the run's own state as they stood at the door, from whole runs of our test players on Hard:

- `a3_devil_moon`: 27 decks at the last door, from runs of the player with habits. The same 27 serve for his other two ways: put `a3_devil` or `a3_devil_table` in `case`.
- `a3_drovers` 18, `a3_saws` (the Trestle Gang) 18 and `a2_second` (Model Two) 21: every deck that met them in twenty runs of the strongest player and twenty of the one with habits on a8ee41b7e.

To play them, from `yard/`:

    node packages/sim/bin/play-build.ts --game last-train --commit COMMIT --positions playtests/decks/last-train-doors.json \
      --player "strongest --bot t2 --max-steps 5000" --route bold --acts --seeds confirm --runs 2 --out ROWS.jsonl

It plays on Hard unless told otherwise. `--runs 2` deals each deck twice.
