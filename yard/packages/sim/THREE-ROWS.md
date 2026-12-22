# What a change did to three players

From `yard/`: your files as they stand against the build players have now, or any two builds.

    node packages/sim/bin/three-rows.ts --game only-skating --tree
    node packages/sim/bin/three-rows.ts --game only-skating --commit f856f7a86 --was d941f3805

**blind** is a first run: the hand from left to right, each card at the first foe, and the first answer to every question. **habits** plays its cards well, and between fights does as a person tends to: rests late, looks for hard fights. **careful** is the strongest player, told which cards are good on that build. The second line above printed:

                 won       ended in act 1 / 2 / 3 / 4  health lost a fight, act 1 / 2 / 3 / 4  the fights that ended most runs, of the runs that met them
    blind    before  0 of 40   32 / 8 / 0 / 0              11.2 / 17.6 / - / -                     The Pay Wagon 14 of 22, The Floating Man 3 of 5
             after   0 of 40   34 / 6 / 0 / 0              11.8 / 18.2 / - / -                     The Pay Wagon 11 of 17, The Bell Tower 6 of 19
    habits   before  7 of 40   1 / 19 / 13 / 0             5.2 / 11.0 / 16.7 / -                   Suet the Cook 10 of 30, The Huntsman 3 of 32
             after   2 of 40   1 / 21 / 13 / 3             5.2 / 11.5 / 13.7 / 39.0                Suet the Cook 8 of 26, The Oathless 5 of 12
    careful  before  10 of 40  0 / 11 / 19 / 0             4.7 / 8.5 / 13.3 / -                    The Oathless 6 of 20, The Forewarned 4 of 15
             after   10 of 40  0 / 11 / 19 / 0             5.1 / 10.2 / 14.9 / 16.7                The Oathless 7 of 16, The Huntsman 4 of 28

    habits: no difference 40 runs can show

- Read the lines under the table first. One names a change that luck alone would hardly make; where there is none, do not read one out of the table: 7 against 2 above can be luck. With 40 runs a change shows when it moves about 8 to 12 of them, or about 1 health a fight in act 1 and 3 to 5 later. More runs show smaller ones: `--runs 120`.
- "The Pay Wagon 14 of 22": 22 runs met it, and it ended 14 of them. No number here is a target, and nothing passes or fails.
- It takes about five minutes on eight free threads. Where a game's runs are slow, habits and careful get fewer, eight at least, and "of 12" says so.
- The first time on new cards it plays up to ten minutes more, to find the good ones; `--good "Hardflip,Late Flip"` names them instead. All the flags: `--help`.
