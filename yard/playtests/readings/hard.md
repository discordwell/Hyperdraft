# How hard is Hard

Whole runs on Hard, 24 December 2026, 19:13 UTC. Renewed whenever a game is counted again.

**How many of a beginner's runs end in Act 1:** Last Train 12 of 40, Harrow 15 of 40, Pelagic 33 of 40, Mothlight 16 of 40, Only Skating 9 of 40, Everybody Back In 5 of 38, Delve! 11 of 40, Hold Fast 51 of 96, PONDEROUS 14 of 40, Moult 72 of 72. A beginner wins 0 to 30 of 100 runs.

| Game | Strongest | By habit | Beginner | Build and day |
|---|---|---|---|---|
| Last Train | 15 of 20 (0 / 2 / 3) | 13 of 20 (3 / 4 / 0) | 5 of 40 (12 / 16 / 7) | `a8ee41b7e`, 24 Dec |
| Harrow | 9 of 20 (0 / 3 / 8) | 9 of 20 (1 / 3 / 7) | 1 of 40 (15 / 17 / 7) | `d7f74b14e` (strongest), 24 Dec; `339ec23b7` (by habit), 24 Dec; `8920fcf48` (beginner), 24 Dec |
| Pelagic | 9 of 20 (1 / 2 / 8) | 7 of 20 (2 / 7 / 4) | 0 of 40 (33 / 7 / 0) | `aa7fa108f` (strongest, by habit), 24 Dec; `2f8cee671` (beginner), 24 Dec |
| Mothlight | 10 of 20 (1 / 3 / 6) | 4 of 20 (1 / 8 / 7) | 0 of 40 (16 / 24 / 0) | `210c32ca6` (strongest, beginner), 24 Dec; `4286d7673` (by habit), 24 Dec |
| Only Skating | 14 of 20 (0 / 1 / 4 / 1) | 11 of 20 (2 / 2 / 4 / 1) | 12 of 40 (9 / 15 / 3 / 1) | `4dd27c423` (strongest, beginner), 24 Dec; `ab75af653` (by habit), 24 Dec |
| Everybody Back In | 5 of 20 (0 / 9 / 6) | 4 of 20 (3 / 8 / 5) | 0 of 38 (5 / 31 / 2) \* | `826ff2068`, 24 Dec |
| Delve! | 12 of 20 (0 / 6 / 2) | 12 of 20 (0 / 4 / 4) | 0 of 40 (11 / 25 / 4) | `1be741fbc` (strongest), 24 Dec; `826ff2068` (by habit, beginner), 24 Dec |
| Hold Fast | 92 of 96 (3 / 0 / 1) | 55 of 96 (3 / 12 / 26) | 0 of 96 (51 / 42 / 3) \* | `36ec94f6c`, 24 Dec |
| PONDEROUS | 22 of 40 (2 / 7 / 9) | 9 of 40 (5 / 9 / 17) | 1 of 40 (14 / 14 / 11) | `d1f34ca14`, 24 Dec |
| Put It Down | 49 of 96 (floor 11: 8, floor 13: 39) | 45 of 96 (floor 11: 10, floor 13: 41) | 1 of 96 (floors 4 to 7: 36, floors 9 to 11: 45, floor 13: 14) | `38ba350b3`, 24 Dec |
| Moult | 3 of 72 (28 / 26 / 15) \* | 4 of 72 (36 / 24 / 8) \* | 0 of 72 (72 / 0 / 0) | `f2b15f751`, 24 Dec |

"10 of 20 (0 / 2 / 8)": ten runs won, and of the lost ones none ended in Act 1, two in Act 2 and eight in Act 3. A fourth number is the last fight behind Act 3.

\*
- **Everybody Back In, beginner:** two more runs never ended: Quiet, Please, turn after turn.
- **Hold Fast, beginner:** makes the best move it sees half of the time and tries things out the other half. One who only tries a dozen things out each turn also wins none, and 86 of its 96 runs end in Act 1.
- **Moult, strongest:** its own player gives runs away: by hand all ten late fights set up from its decks were won. A better one is being made.
- **Moult, by habit:** the same player as the strongest, new to a beast's rule at the first meeting.

## Who plays

- **Strongest:** knows every foe before it meets it and plans the turn; in most games the best plan we have for the deck.
- **By habit:** fights as well, and between the fights chooses as people do. It improves cards at most rests, takes most hard fights and every gift, and passes more cards the longer the run goes on. A foe's own rule is new to it in the first fight. In Hold Fast it picks the parts that look good, in PONDEROUS it takes every card, in Put It Down it plans only the turn it is in.
- **Beginner:** plays the card that looks best now, one at a time, and takes cards by chance. A foe's own rule is new to it in the first fight. PONDEROUS and Put It Down have a newcomer of their own, and so has Hold Fast (see above).

How: `packages/sim/bin/play-build.ts` on the build named, a new seed each run; Hold Fast, PONDEROUS, Put It Down and Moult by the players in their own folders.
