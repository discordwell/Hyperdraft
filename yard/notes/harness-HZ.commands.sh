#!/bin/bash
# Harness unit HZ (brief 5.46, LN377 to LN382): what the session runs by hand, from the trunk's yard/, once yard-hz-a
# and yard-hz-b are merged there. Each run goes on under the new rules without losing a result: no measure that is
# running or finished is started again, and no round is opened by the change itself. Read the comments: most games need
# only their next advance.
set -euo pipefail

# What changes for every run, with no command:
# - The slice (T7) needs the mechanic in text (T4) and the style (T6), not the probes (T5). A pending T7 whose T4 and
#   T6 are done becomes launchable at the next advance, in the graphics lane, while T5 holds the gameplay lane.
# - A measured gate's round keeps the flag its job was started with: a gate job running now (started before `--full`
#   existed) is read on its tree when it ends, never started again. A stage with no earlier round's gate result counts
#   that job as its full measure; a stage with one is past its full measure and its job reads as changed only.
# - A stage whose loop has spent a round (state.json written before `loop.read`) is past its first reading: at its next
#   gate a gate check still failing holds it, and every band or advisory still failing is carried as a late note to
#   the tuning stage that owns it (A6, or F3 for a check only F3 reads), and the stage passes.

# 0. The rows builder A's work holds, bound as units HX and HY bound theirs (each command writes the ledger row and the
#    intake carry, and is safe to run twice). Run once, for any one game: the rows are every game's.
pnpm yard note --game delve --bind LN377 --held "default:harness/run/measured.ts | example:a measured gate's first round asks its measures in full (--full); one fix round follows, asked as changed only; a band or advisory still failing after it is carried as a late note to the tuning stage that owns it and the stage passes, while a gate check still failing holds it (harness/test/lanes-run/hz-rounds.test.ts)"
pnpm yard note --game delve --bind LN381 --held "edge:T4>T7"
pnpm yard note --game delve --bind LN378 --held "default:packages/discover/src/standing.ts | example:after a fix round a census, growth or strength reading whose own cards and shared content are unchanged is kept and marked with the content it was read on, and only the changed content's readings are made again (packages/discover/test/standing.test.ts)"
pnpm yard note --game delve --bind LN382 --held "default:harness/run/play-copy.ts | example:every stage end whose merge changes the game's own files builds the newest play copy again, and STATUS.md opens with how to play the game now: that copy, the trunk's client by pnpm yard play --build, or the text game (harness/test/stage/play-copy.test.ts, harness/test/hz-play-now.test.ts)"

# 1. delve: A3 round 1 is gating on its running measures job. That job is A3's full measure. When it ends, the gate is
#    read; a failing check opens one fix round, after which what still fails (but a gate check) is carried to A6.
#    Nothing is run again; T7 and T8 are done.
pnpm yard advance --game delve

# 2. beast: T5 round 9 (a fix round) is ready, its launch printed and held for this unit; round 6's gate job made its full
#    measure, so round 9's gate job is asked as changed only (the trunk's merge of unit HY moved the engine's stamp, so
#    its measures make every reading once and say "the engine changed"). Its loop has spent rounds, so it is past its
#    first reading: at round 9's gate a failing gate check holds T5, and each band or advisory still failing is carried
#    (content.counts-explained, content.dud-census, players.growth-use to A6; content.pool-seen-census and
#    content.boss-threatens to F3) and T5 passes. T7 round 10 (following the owner's send-back) is launchable now: this
#    advance prints its launch line beside T5's.
pnpm yard advance --game beast

# 3. last-train: T5 round 1's measures job has finished (jobs/T5/r1/gate/b35525f6450d.json), with seven measures: it
#    was started before unit HY added what a run shows of its pool to T5's gate, so its spec is not the one the trunk
#    asks now and this advance starts the round's gate job again under the new stamp, as the trunk's code alone would.
#    It is asked as the stage's full measure with its old job's flag (no --full): the census, growth and boss readings
#    on unchanged content are kept from lab/ and say so; strength and tiers are made once more (their fights are keyed
#    anew), pool-seen is made (none was), and the player's reading and fight ends are made whole again. An advance of the old code still
#    measuring in line for it is let end (or stopped by its own id) before this line, so two never read one gate; if
#    that one has read the gate meanwhile, this advance goes on from where it left T5. A failing
#    check opens one fix round. T7 round 1 is launchable now. The early slice built by hand on the branch
#    last-train-early-slice is T7's start: its architect takes from it what lies in the slice's paths, and the rest is
#    the gameplay lane's.
pnpm yard note --game last-train --by maintainer --placed T7 "T7's first agent starts the slice from the branch last-train-early-slice, which holds an early slice built by hand: in the slice's lane it takes from that branch's head (named by its commit in decisions) every file in the slice's own paths (the client, the game's art and audio folders, its art run, docs/yard/last-train/style), runs the drawing loop on it, and files each other part of that branch (mechanics, core, sim, content, players, bible, tests of those) as an ask to gameplay naming the commit, never merging it into the graphics lane."
pnpm yard advance --game last-train

# 4. only-skating: T5 round 3 (a look-fix round after round 2's gate) is ready, its launch printed and held for this
#    unit; round 1's gate job made its full
#    measure, so round 3's gate job is asked as changed only, and the stage is past its first reading. At round 3's gate
#    the bands that failed before are carried if they still fail:
#    content.counts-explained, content.dud-census and fights.safe-wait to A6, content.boss-threatens to F3; the
#    advisories content.pool-seen-census to F3 and players.growth-use to A6. bold.far-stronger is an advisory that lists
#    a far stronger card and passes (LN380), so it is not carried. A failing gate check holds T5. T7 is launchable now.
pnpm yard advance --game only-skating

# Each advance that starts or waits on a job says so; run `pnpm yard wait --game <id>` in the background for each.
