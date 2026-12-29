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
| What each decision cost | `node scripts/school/road/measure.ts moult-1` | 3 minutes of a core a run, 17 at most |
| The curves | `python scripts/school/road/curve.py moult-1` | at once |
| Did a group learn? The question fixed beforehand (`docs/school/road-1.md`) | `python .../learned.py road-1` | at once |
| The runs in two small files, and back | `python .../pack.py road-1 docs/school/road-1` (`--open` lays them out again) | at once |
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

## What came out so far (29 December 2026)

**Our own players,** ten runs each on the same starts. Given away at a decision, of 100 chances to win that there were (95% margins, the runs as units):

| | In all | In fights | Won |
|---|---|---|---|
| `knows`, the strongest | 1.0 +-0.7 | 0.8 +-0.8 | 5 of 10 |
| `keen`, nearly as good | 1.5 +-0.7 | 1.3 +-0.6 | 5 of 10 |
| `genre`, knows such games and not this one | 3.8 +-0.8 | 3.3 +-1.0 | 1 of 10 |
| `blind`, a beginner | 4.1 +-1.1 | 4.1 +-1.6 | 0 of 10 |
| by lot | 11.9 +-2.7 | 12.8 +-3.9 | 0 of 10 |

The strongest, the genre player and the lot are clearly apart; the two best are not, nor are the genre player and the beginner.

**Is it true?** 246 decisions of these players, played to the real end of the run by a stronger player, 24 deals each. In runs of 100:

| | Said to cost | Lost in the end |
|---|---|---|
| Fights, 4 and more (30) | 11.4 | 14.7 +-8.7 |
| Between fights, 4 and more: the first 30 | 6.8 | 3.6 +-4.5 |
| ... and the 126 others there were | 7.4 | 6.9 +-2.9 |
| Said to cost nothing (60) | 0.1 | 0.6 +-2.2 |

Single kinds of choice are hints at best: roads lost about half of what was said (4.8 +-2.8 for 8.7), relics more (16.4 +-8.5 for 6.8), and cards, shops, events, rests and upgrades are open. So "gives away less" may be said, and "chooses cards better" may not.

**The first long run** (`docs/school/road-1.md`): 288 runs on Regular, twelve learners a group. Whoever keeps a page of beliefs has not been seen to learn: +0.30 +-0.71 against the newcomers, where below nothing would have been learning.

**The trial before it:** two learners a way, two runs each, the same runs for both ways, Sonnet at low effort. All eight came to the last boss. `none` gave away 4.0 +-2.0 and won 2 of 4, `review` 2.9 +-2.4 and won 3 of 4. That is too few to tell the two apart. It shows that everything works from end to end.

**The first long run** (`docs/school/road-1.md`): four groups of twelve learners, six runs each, 288 runs. Whoever keeps a page has not been seen to learn: +0.30 +-0.71 from the first three runs to the last three, against two groups of newcomers (below nothing would have been learning). He won 63 of 72 runs, they 57 and 51; that is a hint and was not the question.

**Where the measure is weak:** in the last fight. There a choice is worth what the quick player still wins after it, and two learners won from where he won 0 and 4 of 100.
