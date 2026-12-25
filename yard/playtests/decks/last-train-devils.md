# Last Train: 17 decks at the Devil's door, on the large step

`last-train-devils.json` holds the deck, relics, health and the run's own state of every run of our strongest test player that came to a last fight on Hard, twenty runs on eba4a7baa62. What the fight then took is beside it.

| start | last fight | health at the door | cards | improved | health it took | turns |
|---|---|---|---|---|---|---|
| 2000038 | The Devil in the Moon | 55 | 18 | 11 | 5 | 4 |
| 2000017 | The Devil in the Moon | 63 | 18 | 9 | 43 | 4 |
| 2000003 | The Devil Himself | 41 | 28 | 7 | 41, lost | 4 |
| 2000010 | The Devil in the Moon | 36 | 22 | 12 | 34 | 12 |
| 2000024 | The Devil Himself | 68 | 22 | 13 | 0 | 3 |
| 2000059 | The Devil in the Moon | 65 | 22 | 9 | 6 | 5 |
| 2000031 | The Devil Himself | 30 | 24 | 12 | 3 | 20 |
| 2000052 | The Devil Himself | 80 | 24 | 12 | 0 | 4 |
| 2000066 | The Devil Himself | 50 | 25 | 10 | 2 | 5 |
| 2000094 | The Devil on the Midnight Special | 40 | 21 | 8 | 18 | 7 |
| 2000073 | The Devil in the Moon | 80 | 23 | 11 | 8 | 5 |
| 2000080 | The Devil on the Midnight Special | 80 | 24 | 12 | 1 | 4 |
| 2000108 | The Devil Himself | 49 | 22 | 11 | 39 | 10 |
| 2000122 | The Devil in the Moon | 66 | 23 | 9 | 41 | 11 |
| 2000115 | The Devil in the Moon | 80 | 24 | 11 | 0 | 7 |
| 2000129 | The Devil in the Moon | 54 | 26 | 16 | 54, lost | 3 |
| 2000136 | The Devil in the Moon | 59 | 21 | 11 | 57 | 8 |

To play them, from `yard/`:

    node packages/sim/bin/play-build.ts --game last-train --commit COMMIT --positions playtests/decks/last-train-devils.json \
      --player "strongest --bot t2 --max-steps 5000" --route bold --acts --seeds confirm --runs 2 --out ROWS.jsonl

It plays on Hard unless told otherwise. `--runs 2` deals each deck twice. Any deck serves for all three of his ways: put `a3_devil`, `a3_devil_table` or `a3_devil_moon` in `case`.
