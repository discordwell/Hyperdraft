# Mothlight on Hard: three players, whole runs

Each file holds one run a line: every fight with the health it began and ended at, the deck and relics held there, every offer and what was taken.

| File | Player | Build | Runs | Won | Lost in Act 1 / 2 / 3 |
|---|---|---|---|---|---|
| `beginner.jsonl` | beginner | `4286d7673` | 40 | 0 | 35 / 5 / 0 |
| `strongest.jsonl` | strongest | `54451fff8` | 20 | 4 | 1 / 6 / 9 |
| `habits.jsonl` | habits | `4286d7673` | 20 | 4 | 1 / 8 / 7 |

To play the same starts on another build, put its commit in place of COMMIT, from `yard/`:

```
# beginner: 40 starts
node packages/sim/bin/play-build.ts --game mothlight --commit COMMIT --player "--bot greedy --draft random" --habits full-rest-hard-gift-pass --seeds confirm --runs 40 --out beginner.jsonl

# strongest: 20 starts, from the fortieth
node packages/sim/bin/play-build.ts --game mothlight --commit COMMIT --player "strongest --bot t2 --ahead 4,4,600 --wish wick.won.lit=1.5" --draft own --opens moth_flint --acts --seeds confirm --from 40 --runs 20 --out strongest.jsonl

# with a person's habits: the same 20
node packages/sim/bin/play-build.ts --game mothlight --commit COMMIT --player "habits --bot t2 --ahead 4,4,600 --wish wick.won.lit=1.5" --acts --seeds confirm --from 40 --runs 20 --out habits.jsonl
```

## Where each run ended: beginner

| Seed | Act | Day | Fight | Health it came with |
|---|---|---|---|---|
| 2000003 | 2 | 3 | The Porch (normal) | 4 of 66 |
| 2000010 | 1 | 10 | The Master's Quay (boss) | 64 of 64 |
| 2000017 | 1 | 5 | Rope Walk (normal) | 25 of 64 |
| 2000024 | 1 | 8 | Gulls' Roost (elite) | 8 of 64 |
| 2000031 | 1 | 4 | Lamp Store (elite) | 14 of 64 |
| 2000038 | 1 | 4 | Harbour Mouth (elite) | 48 of 64 |
| 2000045 | 1 | 10 | The Master's Quay (boss) | 19 of 64 |
| 2000052 | 1 | 3 | Oyster Beds (normal) | 25 of 64 |
| 2000059 | 1 | 8 | The Lock (normal) | 10 of 64 |
| 2000066 | 1 | 8 | Harbour Bar (normal) | 9 of 64 |
| 2000073 | 1 | 4 | Lamp Store (elite) | 24 of 64 |
| 2000080 | 1 | 4 | Lamp Store (elite) | 30 of 64 |
| 2000087 | 1 | 4 | Harbour Mouth (elite) | 25 of 64 |
| 2000094 | 1 | 10 | Harbour Light (boss) | 45 of 64 |
| 2000101 | 1 | 6 | Seal Rocks (normal) | 22 of 64 |
| 2000108 | 1 | 4 | Old Jetty (normal) | 28 of 64 |
| 2000115 | 1 | 4 | Gulls' Roost (elite) | 38 of 64 |
| 2000122 | 1 | 4 | The Boatyard (elite) | 16 of 64 |
| 2000129 | 1 | 10 | The Master's Quay (boss) | 8 of 64 |
| 2000136 | 1 | 8 | Dry Dock (normal) | 29 of 64 |
| 2000143 | 1 | 6 | Tide Gate (normal) | 16 of 64 |
| 2000150 | 1 | 4 | The Tide Race (elite) | 33 of 64 |
| 2000157 | 1 | 5 | Gulls' Roost (elite) | 40 of 64 |
| 2000164 | 1 | 8 | Harbour Bar (normal) | 18 of 64 |
| 2000171 | 1 | 5 | Dry Dock (normal) | 20 of 64 |
| 2000178 | 1 | 8 | The Boatyard (elite) | 14 of 64 |
| 2000185 | 1 | 10 | The Master's Quay (boss) | 58 of 64 |
| 2000192 | 1 | 5 | Deep Channel (elite) | 22 of 64 |
| 2000199 | 1 | 3 | The Shoal (normal) | 25 of 64 |
| 2000206 | 2 | 2 | The Pulpit (normal) | 32 of 70 |
| 2000213 | 2 | 3 | The Stoup (normal) | 32 of 66 |
| 2000220 | 2 | 8 | Candlemas (elite) | 41 of 64 |
| 2000227 | 1 | 5 | Dry Dock (normal) | 22 of 64 |
| 2000234 | 1 | 4 | Rope Walk (normal) | 48 of 64 |
| 2000241 | 1 | 10 | The Master's Quay (boss) | 43 of 52 |
| 2000248 | 1 | 10 | The Master's Quay (boss) | 43 of 64 |
| 2000255 | 1 | 5 | Harbour Mouth (elite) | 23 of 64 |
| 2000262 | 1 | 6 | The Tide Race (elite) | 3 of 64 |
| 2000269 | 1 | 4 | Harbour Mouth (elite) | 34 of 64 |
| 2000276 | 2 | 2 | The Pulpit (normal) | 19 of 64 |

## Where each run ended: strongest

| Seed | Act | Day | Fight | Health it came with |
|---|---|---|---|---|
| 2000283 | 2 | 3 | The Pulpit (normal) | 2 of 64 |
| 2000290 | 3 | 5 | Noon Hole (elite) | 23 of 84 |
| 2000297 | won | | | |
| 2000304 | 3 | 5 | The Wreck (normal) | 2 of 60 |
| 2000311 | won | | | |
| 2000318 | 2 | 7 | Candlemas (elite) | 34 of 74 |
| 2000325 | 2 | 5 | Bell Loft (normal) | 13 of 52 |
| 2000332 | 2 | 10 | The Two Choirs (boss) | 14 of 70 |
| 2000339 | 1 | 10 | The Fog Bank (boss) | 10 of 64 |
| 2000346 | 3 | 2 | Feather Rock (normal) | 3 of 66 |
| 2000353 | 2 | 8 | The Reliquary (normal) | 4 of 68 |
| 2000360 | won | | | |
| 2000367 | won | | | |
| 2000374 | 3 | 5 | The Still Point (elite) | 4 of 64 |
| 2000381 | 3 | 3 | Moon Pools (normal) | 1 of 80 |
| 2000388 | 2 | 10 | The Organ Loft (boss) | 7 of 76 |
| 2000395 | 3 | 8 | The Still Point (elite) | 19 of 51 |
| 2000402 | 3 | 10 | The Light That Walks (boss) | 27 of 64 |
| 2000409 | 3 | 8 | Last Pier (normal) | 1 of 86 |
| 2000416 | 3 | 4 | Sunken Moon (elite) | 31 of 78 |

## Where each run ended: habits

| Seed | Act | Day | Fight | Health it came with |
|---|---|---|---|---|
| 2000283 | 2 | 3 | The Pulpit (normal) | 2 of 64 |
| 2000290 | 2 | 8 | Locked Doors (elite) | 13 of 72 |
| 2000297 | won | | | |
| 2000304 | 3 | 8 | The Long Drop (normal) | 36 of 62 |
| 2000311 | 3 | 3 | Pale Water (normal) | 5 of 64 |
| 2000318 | won | | | |
| 2000325 | 2 | 6 | Locked Doors (elite) | 11 of 52 |
| 2000332 | 2 | 4 | Organ Pit (elite) | 8 of 70 |
| 2000339 | 1 | 7 | Fish Market (normal) | 3 of 64 |
| 2000346 | 2 | 8 | Bell Loft (normal) | 6 of 64 |
| 2000353 | 2 | 7 | The Crypt (normal) | 4 of 64 |
| 2000360 | 3 | 8 | Black Kelp (normal) | 8 of 66 |
| 2000367 | won | | | |
| 2000374 | 3 | 2 | Moon Pools (normal) | 5 of 64 |
| 2000381 | 3 | 2 | Feather Rock (normal) | 49 of 82 |
| 2000388 | 2 | 10 | The Organ Loft (boss) | 16 of 64 |
| 2000395 | won | | | |
| 2000402 | 3 | 1 | Midnight Sound (normal) | 50 of 66 |
| 2000409 | 3 | 6 | The Long Drop (normal) | 1 of 74 |
| 2000416 | 2 | 10 | The Two Choirs (boss) | 41 of 70 |
