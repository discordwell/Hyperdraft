# What a change did to three players

From `yard/`: your files as they stand against the build players have now, or any two builds.

    node packages/sim/bin/three-rows.ts --game mothlight --tree
    node packages/sim/bin/three-rows.ts --game mothlight --commit b98fd8050 --was 00d1c45e2

**blind** is a first run: the hand from left to right, each card at the first foe, and the first answer to every question. **habits** plays its cards well, and between fights does as a person tends to: rests late, looks for hard fights. **careful** is the strongest player, told which cards are good on that build. The second line above printed:

                     won       ended in act 1 / 2 / 3     health lost a fight, act 1 / 2 / 3  the fights that ended most runs, of the runs that met them
    blind    before  0 of 40   32 / 7 / 0, 1 never ended  15.3 / 20.2 / -                     Deep Channel 11 of 40, Strike the Match 7 of 14
             after   0 of 40   32 / 7 / 0, 1 never ended  15.3 / 20.2 / -                     Deep Channel 11 of 40, Strike the Match 7 of 14
    habits   before  2 of 40   0 / 19 / 19                4.9 / 12.6 / 15.3                   Wake the Choir 14 of 35, Call Them Home 12 of 14
             after   2 of 40   0 / 21 / 17                5.0 / 12.9 / 15.0                   Wake the Choir 16 of 35, Call Them Home 11 of 13
    careful  before  35 of 40  0 / 4 / 1                  3.8 / 6.3 / 7.0                     Wake the Choir 4 of 40, Call Them Home 1 of 36
             after   34 of 40  0 / 4 / 2                  3.7 / 5.9 / 6.5                     Wake the Choir 4 of 40, Call Them Home 2 of 36

    blind: no difference 40 runs can show
    habits: no difference 40 runs can show
    careful: no difference 40 runs can show
    careful was told what the cards are worth from 400 runs on each side

- Read the lines under the table first. One names a change that luck alone would hardly make; where there is none, do not read one out of the table. With 40 runs a change shows when it moves about 8 to 12 of them, or about 1 health a fight in act 1 and 3 to 5 later. More runs show smaller ones: `--runs 120`.
- "Deep Channel 11 of 40": 40 runs met it, and it ended 11 of them. No number here is a target, and nothing passes or fails.
- It takes about five minutes on eight free threads. Where a game's runs are slow, habits and careful get fewer, eight at least, and "of 12" says so. A run still going after 15 minutes is given up; a line under the table counts those, and a won run takes longer than a lost one, so the wins may then be too few.
- The first time on new cards it plays up to ten minutes more for each build, to find the good ones; `--good "Salt Spray,Kindling"` names them instead. The last line says how many runs they were found from, the same number for both builds. Under 400 the careful player knows its cards less well, on both sides alike.
- Two commands may run at once: where one is playing what the other needs, the other waits for it. All the flags: `--help`.
