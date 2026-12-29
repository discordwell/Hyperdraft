# The school on the road

The same as `scripts/school`, for a roguelike: an agent that has never seen Moult plays whole runs of it, one after the other, and what it may keep from run to run is what is tried out. What each of its decisions gave away is
what is measured: a turn of a fight, a card taken or left, a road, a shop, a rest.

Moult and not Everybody Back In, because it has quick players of its own with a sense of how a fight stands (`yard/games/moult/players`): a whole run played on takes 2 seconds here, where the strongest player of the other takes minutes.
Regular and not Hard, because on Hard nobody but the strongest ever wins and there is nothing to give away.

Once: a checkout of the branch `yard-trunk` with `pnpm install` in its folder `yard/` (`YARD` names that folder; `~/yard/yard` without it). Runs lie in `~/hands/school/road/<run>`.

| What | Command | How long |
|---|---|---|
| Let them play | `python scripts/school/road/play.py moult-1 --ways none,review --learners 2 --runs 2` | 20 to 45 minutes a run; a learner needs 450 MB and hardly any processor |
| ... with a page somebody else wrote | `play.py moult-1 --ways other --page other=scripts/school/road/pages/other.md` (this one is of no use to them) | |
| What each decision cost | `node scripts/school/road/measure.ts moult-1` | 2 to 7 minutes of a core a run |
| The curves | `python scripts/school/road/curve.py moult-1` | at once |
| Our own players on the same scale | `node .../measure.ts --bots knows,keen,blind,lot --runs 10`, then `python .../curve.py --bots knows,keen,genre,blind,lot` | 2 minutes of a core a run |
| ... the one who knows the genre plays first | in `yard/`: `node packages/sim/bin/play-build.ts --game moult --tree --player genre --regular --acts --seeds confirm --runs 10 --out ~/hands/school/road/bots/genre.jsonl` | 30 seconds of a core a run |
| Is the scale true? | `node .../proof.ts` | 1 to 2 minutes of a core a decision |
| The judge, anew (after the game's rules changed) | `node .../gather.ts --runs 6000`, then `node .../judge.ts fit` | 4 hours of a core, and a minute |

Every command goes on where it stood when it is given again. A learner whose `play.py` was broken off plays on by himself; the next `play.py` waits for him.

## How it is measured

- A choice and the others there were are played on from the same page by a quick player, in the same deals of all that the page hides: a turn to the end of its fight, a choice between fights to the next map. There a judge says how
  often such a run is won. In a fight the others are what five players of our own would do; between fights, everything there is.
- **There are two judges,** fitted on different runs. The one names the best choice, the other says what it is worth. With one judge alone the strongest player seems to throw away runs at every card, for it is asked again about what it liked too well.
- **The judge learns from runs that stray:** the same player fights them all, and what it holds is left to chance (`gather.ts`). Otherwise a thin deck is blamed for what a poor player did.
- **A cost is told as a part of the chance there was.** In runs of a hundred alone a beginner looks more careful than somebody who knows such games, because he soon has nothing left to give away.
