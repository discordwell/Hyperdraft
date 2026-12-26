# Does it pay to stay in a fight that is won?

Counted on Hard, read 01:21 UTC on 25 December 2026. The strongest test player was allowed to leave the last foe alive for up to ten turns whenever that helped it later. The same runs were played with and without.

**It does not win more runs.** Where it stays at all, it is mostly for a single turn, and a whole run gets about five turns longer at most.

| Game | Runs won without | With | Turns in a run | What it stays for |
|---|---|---|---|---|
| Mothlight | 7 of 20 | 7 of 20 | 46 to 51 | a win on exactly 1 energy, which lights the lantern |
| Everybody Back In | 4 of 18 | 5 of 18 | 46 to 51 | to win a turn later without being hurt; hardly ever for something it keeps |
| Only Skating | 14 of 20 | 14 of 20 | 56 to 58 | coin, and a god still owed: a landing in the fight pays him |
| Harrow | 9 of 20 | 10 of 20 | 87 to 88 | health and coin: The Funhouse, where health changes places, and The Back Room at Dunphy's, which pays by the turn |
| Delve! | 12 of 20 | 11 of 20 | 46 to 45 | one more ore to dig |
| Hold Fast | 92 of 96 | 93 of 96 | 50 to 52 | wrecks and thrown containers; on 872047b15 it stays about a third less often, for a wreck still adrift |
| Last Train | | | | nothing that it keeps, since Carry On and Breakfast Shovel were changed: 10 of 298 fights, to avoid a wound |
| Pelagic | | | | nothing: 2 of 119 fights, to avoid a wound |
| Moult | | | | next to nothing: 5 of 839 fights |
| PONDEROUS | | | | next to nothing: 1 of 492 fights |
| Put It Down | | | | nothing in its rules gets better by staying |

- **Where the numbers stand:** Everybody Back In has 18 because two runs had not ended after an hour. A difference of one run is chance.
- **Only Skating's gods:** the player of the whole runs did not count what a god is still owed. Asked again with that counted, it stays in 19 of the 174 won fights that end with a god owed, eleven of them for one or two turns, where it stayed in 5. No whole runs were played with it.
- **Without whole runs:** where the player stays in so few fights, only the won fights of its saved runs were looked at.
- How: `packages/sim` with `--stay 10`; Hold Fast, Moult, PONDEROUS and Put It Down by the players in their own folders. Builds: Mothlight 13874fc75, Everybody Back In 826ff2068, Only Skating 4dd27c423, Harrow d7f74b14e, Delve! 1be741fbc, Hold Fast 36ec94f6c, Last Train a9323cf6c, Pelagic e25ac95a0, Moult e39b02299, PONDEROUS d1f34ca14.
