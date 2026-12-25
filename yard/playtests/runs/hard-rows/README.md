# Only Skating and Harrow on Hard: the rows of whole runs

One line a run, written by `yard/packages/sim/bin/play-build.ts` on the build in the file's name, without the moves. Test players only.

| File | Player | Won |
|---|---|---|
| `only-skating/strongest-4dd27c423.jsonl` | `strongest --bot t2 --ahead 4,4,600 --max-steps 5000`, `--route bold` | 14 of 20 |
| `only-skating/strongest-ab75af653.jsonl` | the same | 16 of 20 |
| `only-skating/habits-ab75af653.jsonl` | `habits --bot t2 --ahead 4,4,600 --max-steps 5000` | 11 of 20 |
| `only-skating/habits-e381be605.jsonl` | the same | 11 of 20 |
| `only-skating/beginner-4dd27c423.jsonl` | `--bot greedy --draft random --habits full-rest-hard-gift-pass` | 12 of 40 |
| `only-skating/first-regular-af03501f4.jsonl` | `genre`, on Regular: a first run by somebody who knows such games and has never seen this one | 29 of 40 |
| `harrow/strongest-d7f74b14e.jsonl` | `strongest`, `--draft own` | 9 of 20 |
| `harrow/habits-d7f74b14e.jsonl` | `habits` | 12 of 20 |
| `harrow/strongest-f7918c032.jsonl` | `strongest`, `--draft own` | 21 of 40 |
| `harrow/habits-f7918c032.jsonl` | `habits` | 16 of 40 |
| `harrow/first-f7918c032.jsonl` | `genre`: a first run by somebody who knows such games and has never seen this one | 4 of 40 |
| `harrow/first-regular-f7918c032.jsonl` | the same, on Regular | 24 of 40 |
| `harrow/first-regular-807607d16.jsonl` | the same, on Regular, with nothing healed after a fight from Act 2 on | 22 of 40 |

All on `--seeds confirm --from 0`, so run k of every file has the seed 2000003 + 7k and two files can be laid side by side.

- `fights`: each fight with the act, the room, its kind (`tier`), health before and after (`hpIn`, `hpOut`), turns, the last turn that hurt (`lastHurt`), and the deck and relics held. Where `won` is false the run ended there; count that fight as `hpIn` lost.
- `cards`, `rests`, `forks`, `gifts`, `shelf`: what was offered and what was taken.
- `result`, `act`: how the run ended and in which act.

Twenty runs can be some twenty in a hundred off either way, so a yardstick is better fitted to the health the fights take than to the runs won.
