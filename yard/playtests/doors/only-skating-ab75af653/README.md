# Only Skating ab75af653, Hard: boards at two doors of Act 3

From twenty whole runs of the strongest test player (new seeds, 16 won). Each board holds the deck, relics, health and the run's own state as they stood at that door.

- `first3.json`: 19 boards at the first fight of Act 3.
- `boss3.json`: 17 boards at the last fight, one for each run that came there. `case` says which of the three ways of Lord Alabaster it was.

To put another fight before them, change `case` and play them, from `yard/`:

    node packages/sim/bin/play-build.ts --game only-skating --commit COMMIT \
      --player "strongest --bot t2 --ahead 4,4,600 --max-steps 5000" --positions FILE --seeds confirm --runs 2 --acts --out ROWS.jsonl

It plays on Hard unless told otherwise; `--runs 2` deals each board twice.
