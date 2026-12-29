# The first long run on the road: what will count, written before it

29 December 2026, 06:29 UTC. Moult on Regular, Sonnet at low effort, seed 2. Written before the first learner of `road-1` sat down. What was known: what five runs of learners gave away (one by itself, the first four of the trial), who had won two more, and fifty runs of our own players.

**The groups,** six learners each, six runs each. Learner n plays the same six runs in every group.

- `none`: a newcomer every time.
- `again`: the same once more, to the letter. How far it lies from `none` is what chance alone does.
- `review`: goes back over each run and keeps a page of beliefs.
- `other`: is given a page about another card game, which says so at its top.

**What is counted:** what a decision gave away, of 100 chances to win that there were (`curve.py`), over all decisions of a run while it is open. With the two judges as they lie in `judge.json` now, and `measure.ts` as it is now: neither is touched until the count is over.

**The question, one:** for each learner, runs 4 to 6 less runs 1 to 3; from that the same of the two newcomers with its number, taken together. Is this below nothing for `review`, with the whole of its 95% margin (six differences, Student's)? Then it has learned. Otherwise we say that it has not been seen to learn. `learned.py road-1` works it out, and was written before the runs too.

**What it can see:** what two runs of one of our own players give away differs from run to run with a spread of 1.0 to 1.1. If learners are like that, the margin of the answer will be about 1.1, where a learner gives away about 3; a true fall has to be about 1.5 to be seen four times in five. A smaller one is likely to be missed, and "not seen" is then no proof that there is none.

**Beside it, and only as hints:** the level of `review` and `other` over all six runs against the newcomers; fights by themselves; runs won. Whatever they say, none of them is called learning. No word about cards, events or shops by themselves: the proof does not carry it.

**Rules.** Nobody looks at what was given away before all 144 runs are played and measured. No runs are added because the answer is close. A learner that does not finish its runs is left out, with his number in every group, and that is said. Runs won may be looked at after two runs a learner, for one purpose: to decide whether another run is made on Hard. It changes nothing here.

## Added while the first runs were being played, from the trial alone

29 December 2026. Nothing of `road-1` had been looked at but whether its learners were playing. The question and how it is answered stay as they are above.

- **The margin will be wider than said.** The eight runs of the trial lie 1.4 from one another and not 1.0 to 1.1, so expect about 1.5; a true fall has to be about 2 of the 4 to be seen four times in five. With six learners a group only a great change can be seen.
- **The last fight is where the measure is weakest.** There a choice is worth what our quick player still wins, and some learners play that boss better than he does: two of the trial's runs began it at 0 and 4 of 100 and won. One such turn can count for a hundred. So the same figures without the last fight are given beside the answer, as one more hint, and not in its place (`learned.py road-1 --but-last`).

## Twelve learners a group, and not six

29 December 2026, 06:52 UTC, before learners 7 to 12 sat down and before anybody had looked at what the first six gave away, or at who of them had won.

- With six a group the likely answer was "not seen to learn", whatever is true. With twelve the margin should be about 0.9 to 1.0, and a fall of about 1.3 to 1.4 of 4 is seen four times in five.
- Learners 7 to 12 play in all four groups, six runs each, by the same rule for the seeds. That makes 288 runs and twelve differences.
- **The answer comes from all twelve together.** The first six by themselves are no answer and are not told as one.
- Twelve is the number. It is not raised again.
- Nobody looks before all 288 are played and measured. The rest stays as it is above.

## If the time runs out

29 December 2026, 08:17 UTC. The machines may go at 11:15, before the last runs would have been through. Nobody has looked at what was given away, or at who won.

- **The time counts, and nothing else:** what is played and measured by 10:50 UTC. If more time is given before then, this part falls away and the twelve stand as written above.
- **The answer then rests on the numbers whose six runs are through in all four groups.** A number that lacks one run in one group is left out in every group, whatever its other runs show. We say how many were left out and which. `learned.py` does it so. Below two whole numbers there is no answer.
- **What that may do to the answer:** whoever plays quickly is through sooner, and a run that is lost early is short. So the numbers that are left out are not drawn by lot. All runs are therefore hurried alike, `review` first, since only its runs have to wait for each other.
- The margin is Student's for as many numbers as are left: about 1.5 with six, 1.1 to 1.2 with nine, 0.9 with twelve. With six, only a fall of about 2 is seen four times in five.
- `none`, `again` and `other` keep nothing from run to run. From here on their runs are played side by side. What such a learner is told and shown stays the same to the letter.
- Runs are measured as they come in, by the same program and the same two judges. Nobody opens what comes out.

## The time is there after all

29 December 2026, 08:34 UTC. The machines stay until 13:30. So the cut at 10:50 is lifted. The reason is the longer time and nothing that was seen: nobody has looked at what was given away, or at who won.

- **Twelve learners a group, all 288 runs,** as settled before. The question, the measure, the two judges and the margin stay as they were.
- If something breaks and a run is missing, the rule above is the way out: its number is left out in every group, and we say so.
- **Changed on the way:** learners 1 to 6 of `none`, `again` and `other` played their runs 1 to 4 one after the other and play 5 and 6 side by side; learners 7 to 12 played 1 and 2 one after the other and play 3 to 6 side by side. They remember nothing from run to run, so what each of them is told and shown is the same either way. `review` plays one after the other throughout.

## The answer

29 December 2026, 11:25 UTC. All 288 runs are played and measured, no number is left out. They went onto the branch unopened (`9d536596f8`) before the question was asked.

**`review` has not been seen to learn.** From runs 1 to 3 to runs 4 to 6 its change is **+0.30 +-0.71** against that of the two newcomers with the same number. Below nothing would have been learning. A fall of more than about 0.4 of the 2.6 it gave away at first is outside the margin.

| Given away at a decision, of 100 chances | Runs 1 to 3 | Runs 4 to 6 | Won, runs 1 to 3 | Won, runs 4 to 6 |
|---|---|---|---|---|
| `none` | 2.41 | 2.77 | 31 of 36 | 26 of 36 |
| `again` | 2.72 | 2.75 | 26 of 36 | 25 of 36 |
| `other` | 2.77 | 2.85 | 27 of 36 | 28 of 36 |
| `review` | 2.61 | 3.12 | 32 of 36 | 31 of 36 |

`other` changed by -0.12 +-0.60. What chance alone does: `again` against `none`, to the letter the same, -0.33 +-0.52.

**Beside it, hints and no more:**

- Over all six runs `review` gave away +0.21 +-0.25 against the newcomers and `other` +0.15 +-0.31. Without the last fight it is +0.25 +-0.23 and +0.13 +-0.33, and the change of `review` +0.27 +-0.66.
- **`review` won more:** 63 of 72, the two newcomers 57 and 51, `other` 55. That is 12.5 +-11.4 of 100 more than the newcomers with the same numbers. It is one of several things looked at afterwards, its margin only just leaves nothing out, and the newcomers alone lie 8.3 +-15.3 apart. It did not grow: by run it won 10, 11, 11, 10, 12 and 9 of 12. Whether a page of one's own wins runs is worth a question of its own, fixed beforehand, on new seeds.
- The useless page won 1.4 +-16.1 more than the newcomers: nothing to be seen, and nothing ruled out.
- What a decision gave away goes with winning: 2.6 +-0.1 in the 226 runs won, 3.5 +-0.3 in the 62 lost. Yet `review` won more and gave away no less. So either its wins are luck, or it does something that the measure does not see.

**Why there may be little to see here.** A newcomer wins three of four runs on Regular and gives away less than our genre player (2.7 against 3.8). There is little left to learn that shows in wins, and 37 of the 62 lost runs were lost at the last stop, where the measure is weakest.

To count it again: `python scripts/school/road/pack.py road-1 docs/school/road-1 --open`, then `python scripts/school/road/learned.py road-1`.
