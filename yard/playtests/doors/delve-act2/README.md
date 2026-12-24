# Delve! on Hard: what the runs of our test players brought into Act 2

- `runs.jsonl`: 60 whole runs, one a line: 20 of the strongest player on 1be741fbc and 40 of the beginner on 826ff2068. `act2` holds the health, gold, keepsakes and cards as Act 2 began, its first fight and what that took; it is null where the run ended in Act 1.
- `strongest-act2.json`: 20 boards at the first fight of Act 2. `beginner-act2.json`: 28 of the beginner's 29; in one the pack changed as the fight began.

What the three first fights of Act 2 took of them:

| First fight | Strongest | Beginner |
|---|---|---|
| Crawlers (`delve_fight_10`) | 43.8 health, 4 met, 1 run ended | 49.9 health, 14 met, 8 runs ended |
| Watch on the Shelf (`delve_fight_11`) | 14.3, 9 met, none ended | 36.1, 7 met, 2 ended |
| Out of the Lake (`delve_fight_8`) | 15.7, 7 met, 1 ended | 14.8, 8 met, none ended |

To put another fight before the same packs, change `case` and play them, from `yard/`:

    node packages/sim/bin/play-build.ts --game delve --commit COMMIT --positions FILE --seeds confirm --runs 2 --acts \
      --player "strongest --bot t2 --ahead 8,8,300,3" --out ROWS.jsonl

The beginner is `--player "--bot greedy --draft random" --habits full-rest-hard-gift-pass`. It plays on Hard unless told otherwise.
