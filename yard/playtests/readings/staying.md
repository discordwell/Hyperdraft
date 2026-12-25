# Does it pay to stay in a fight that is won?

Counted on Hard, read 00:07 UTC on 25 December 2026. The strongest test player was allowed to leave the last foe alive for up to ten turns whenever that helped it later. The same runs were played with and without.

**It does not win more runs.** Where it stays at all, it is mostly for a single turn, and a whole run gets about five turns longer at most.

| Game | Runs won without | With | Turns in a run | What it stays for |
|---|---|---|---|---|
| Mothlight | 7 of 20 | 7 of 20 | 46 to 51 | a win on exactly 1 energy, which lights the lantern |
| Everybody Back In | 4 of 18 | 5 of 18 | 46 to 51 | to win a turn later without being hurt; hardly ever for something it keeps |
| Only Skating | 13 of 19 | 13 of 19 | 55 to 57 | coin |
| Harrow, first half | 4 of 11 | 3 of 11 | 87 to 84 | health and coin: The Funhouse, where health changes places, and The Back Room at Dunphy's, which pays by the turn |
| Delve! | 12 of 20 | 11 of 20 | 46 to 45 | one more ore to dig |
| Hold Fast | 92 of 96 | 93 of 96 | 50 to 52 | wrecks and thrown containers; both have been changed since |
| Last Train | | | | Carry On in 9 of 301 fights, Breakfast Shovel in 2; both are being changed, whole runs follow then |
| Pelagic | | | | nothing: 2 of 119 fights, to avoid a wound |
| Moult | | | | next to nothing: 5 of 839 fights |
| PONDEROUS | | | | next to nothing: 1 of 492 fights |
| Put It Down | | | | nothing in its rules gets better by staying |

- **Where the numbers stand:** Harrow has nine starts to go and Only Skating one. Everybody Back In has 18 because two runs had not ended after an hour. A difference of one run is chance.
- **Without whole runs:** where the player stays in so few fights, only the won fights of its saved runs were looked at.
- How: `packages/sim` with `--stay 10`; Hold Fast, Moult, PONDEROUS and Put It Down by the players in their own folders. Builds: Mothlight 13874fc75, Everybody Back In 826ff2068, Only Skating 4dd27c423, Harrow d7f74b14e, Delve! 1be741fbc, Hold Fast 36ec94f6c, Last Train b3321a8ed, Pelagic e25ac95a0, Moult e39b02299, PONDEROUS d1f34ca14.
