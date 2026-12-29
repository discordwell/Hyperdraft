# Finance, evened: how it was counted (29 December 2026)

`pack.sh` compiles the rules of this tree into `core.tgz`; `cand.sh PREFIX LEVEL MATCHES SEED LIST..` plays the lists of `cand/LIST.json` (cards more or less than in `DECKS`) with them and
writes a line a match to `PREFIX-LIST.jsonl`; the same command again goes on where it stopped. `PAIRS`, `PROCS` and `SECS` are read from the environment.

| What | Command |
|---|---|
| The list as it stands, on Regular, with other deals | `PROCS=4 scripts/table/even/cand.sh try regular 7500 3000000 new` |
| The list before 29 December, on Hard | `PROCS=4 scripts/table/even/cand.sh try hard:tries=60 1000 3000000 old2` (`hard` alone: the site's 240 tries, five times as slow) |
| Wins, early ends, turns of 20 and more, by pairing | `python3 scripts/table/even/lines.py scripts/table/even/try-*.jsonl` (`DECK="Old Money"` before it: for that deck) |
| What stood there of a great turn, which cards, the turns themselves | `seen.py ROWS "Quick Money" 20 4`, `which.py ROWS`, `show.py ROWS "Quick Money" 9 24 4` |
| What the best turn could have taken, with the cards as they lie | `PROG=reach.py scripts/table/even/run.sh OUT --n 1200 --deck "Quick Money"` |
| Many changes at once, and what each is worth | `cloud.py`, `reach.py --swaps`, then `worth.py`, `foes.py`, `fit.py` |

`old.json`, `E*.json`, `N*.json` and `O*.json` are written against the list as it stood when they were tried (the first ones against the served list, N against E2), not against today's.
