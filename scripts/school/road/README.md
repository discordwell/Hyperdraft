# The school on the road

The same as `scripts/school`, for a roguelike: an agent that has never seen Moult plays whole runs of it, one after the other, and what it may keep from run to run is what is tried out. What each of its decisions gave away is
what is measured: a turn of a fight, a card taken or left, a road, a shop, a rest.

Moult and not Everybody Back In, because it has quick players of its own with a sense of how a fight stands (`yard/games/moult/players`): a whole run played on takes 2 seconds here, where the strongest player of the other takes minutes.
Regular and not Hard, because on Hard nobody but the strongest ever wins and there is nothing to give away.

Once: a checkout of the branch `yard-trunk` with `pnpm install` in its folder `yard/` (`YARD` names that folder; `~/yard/yard` without it). Runs lie in `~/hands/school/road/<run>`.

| What | Command | How long |
|---|---|---|
| Let them play | `python scripts/school/road/play.py moult-1 --ways none,review --learners 2 --runs 2` | 15 to 30 minutes a run; hardly any processor |
| What each decision cost | `node scripts/school/road/measure.ts moult-1` | 1 to 3 minutes of a core a run |
| The curves | `python scripts/school/road/curve.py moult-1` | at once |
| Our own players on the same scale | `node .../measure.ts --bots knows,blind,lot --runs 16`, `python .../curve.py --bots knows,genre,blind,lot` | |
| Is the scale true? | `node .../proof.ts` | |
| The judge, anew (after the game's rules changed) | `node .../gather.ts --runs 6000`, then `node .../judge.ts fit` | 4 hours of a core |

Every command goes on where it stood when it is given again.
