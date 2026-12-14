#!/bin/bash
# Harness unit HX, at its merge: what the session runs by hand, from the trunk's yard/ once yard-hx-a is merged there.
# Each line was read against the trunk's run folders at aff694c7a (2026-12-14). Run them in this order.
set -euo pipefail

# 1. The sixth game (only-skating). Its T4 round 2 was opened by the machine; the session read round 1's gate again by
#    hand at 05:54 and it merged at round 1 (journal "merge|T4|r1|regate1"), and its T5 job started at 05:58 under the
#    old harness. Nothing to run for T4. Its T5 job runs on; its gate makes the census again (the census now keeps what
#    each fight cost) and the pool census as a gate job, on the second machine once step 2 is done.

# 2. The second machine, for every game's measures (no restart: each job reads the file when it starts). The file lives
#    outside the repository, in the trunk's git folder; YARD_BOX is the session's ssh alias for the box.
box="${YARD_BOX:?set YARD_BOX to the ssh alias of the second machine}"
mkdir -p "$(git rev-parse --git-common-dir)/yard"
cat > "$(git rev-parse --git-common-dir)/yard/machines.json" <<EOF
{ "measures": "box",
  "machines": [{ "name": "box", "ssh": "$box", "root": "/opt/yard-build", "workers": 3,
                 "priority": ["nice", "-n", "19", "ionice", "-c3"], "path": "/opt/yard-build/node/bin" }] }
EOF

# 3. Builder A's asks (the runner and the machines), with the checker's amendment to the crashed worker.
pnpm yard ask --game only-skating --answer T3-jobs-starve-a-stage-end --by "harness HX" --how "harness HX-a: a stage end's lock claim is served before any measure's, measuring jobs run at nice 19 and yield a thread at each lab job's end, the stage end's budget counts other games' jobs as the machine's load, a loop past its budget is read again, and what still fails by the machine holds the stage with no round (machine-hold.test.ts; the HX check's hxck-machine.test.ts: a covered job on every slot, merged at round 1)"
pnpm yard ask --game only-skating --answer T3-worker-crash-is-machine --by "harness HX" --how "harness HX-a: a step whose worker was killed by a signal is run again alone; killed again with no failing test, pnpm game exits 75 and the stage holds as machine.worker-signal with no round. The HX check: a worker killed again running its own file alone is that file's failure and opens its round (loops/steps-crash.test.ts)"
pnpm yard ask --game last-train --answer T4-forks-lift --by "harness HX" --how "harness HX-a: T5's job runs the census chunk, which writes lab/lift.json, before the game's fork chunks"
pnpm yard ask --game only-skating --answer T4-forks-lift --by "harness HX" --how "harness HX-a: T5's job runs the census chunk, which writes lab/lift.json, before the game's fork chunks"
pnpm yard ask --game delve --answer HX-registry-afterall-hides-timeout --by "harness HX" --how "harness HX-a and HX-c: a job's progress file stands beside its chunks, so job.test.ts passes alone; the loop reads a file whose hook timed out as timed out though a later hook threw, and runs it again alone; registry.test.ts's afterAll does nothing when its beforeAll made nothing"

# 4. Builder A's binds, then their asks.
pnpm yard note --game last-train --bind LN212 --held "judge:T3's referee, T5's players, A2's seat, A3's fixer, A5's seat, A6's mid-check, F2's seat and F3's mid-check read their stage's result against it, row by row | told:This game's balance gets more care than a game's usual share, as cards that fire by themselves every turn are hard to balance." --carry T3,T5,A2,A3,A5,A6,F2,F3
pnpm yard note --game only-skating --bind LN268 --held "judge:T2's referee and W1's lookers read their stage's result against it, row by row | told:The game carries no notice that a character is someone's copyright." --carry T2,W1
pnpm yard note --game only-skating --bind LN272 --held "judge:T1's verifier, T6's referee, T7's lookers, G1's art lookers and G3's art lookers read their stage's result against it, row by row | told:The owner asks for Games Workshop's 1980s style to be copied, which the session declined on 2026-12-13 (BRIEF 5.39), so the style candidate of that decade is drawn from the wider punk-gothic science-fiction and skate-zine illustration of 1980s Britain and no Games Workshop picture or design is copied." --carry T1,T6,T7,G1,G3
pnpm yard note --game only-skating --bind LN321 --held "stop:Questions"
pnpm yard note --game only-skating --bind LN325 --held "judge:T3's referee, A1's verifier, A3's fixer and A4's fixer read their stage's result against it, row by row | told:A thing that is mostly upside is not handed over as take-or-leave: either a hard fight stands in front of it, or it is one of a couple the player picks between." --carry T3,A1,A3,A4
for x in last-train:LN212-holder only-skating:LN268-holder only-skating:LN272-holder only-skating:LN325-holder; do
  pnpm yard ask --game "${x%%:*}" --answer "${x#*:}" --by "harness HX" --how "harness HW-a's intake rule (2716fb1db), applied by HX-a: a row no measure reads is held by the seats of the stages that decide it, told to their briefs with the owner's words; the row is bound so"
done
pnpm yard ask --game only-skating --answer LN321-holder --by "harness HX" --how "harness HW-a's intake rule (2716fb1db), applied by HX-a: a verdict is asked again at each stop; the row is bound to the stop page's Questions"

# 5. Builder B's asks (content, rules and measures), as B wrote them.
bash notes/harness-HX-b.commands.sh

# 6. Builder C's asks (the shell, the scaffold and the text game).
pnpm yard ask --game delve --answer A1-text-intro --by "harness HX" --how "harness HX-c and the HX check: the text game and the seat's own session print the pack's intro (Content.intro) screen by screen before the first screen (protocol intro.test.ts, players session-intro.test.ts); a game whose intro lives only in client/intro.ts moves it into its pack"
pnpm yard ask --game beast --answer T5-text-intro --by "harness HX" --how "harness HX-c and the HX check: the text game and the seat's own session print the pack's intro (Content.intro) screen by screen before the first screen (protocol intro.test.ts, players session-intro.test.ts); a game whose intro lives only in client/intro.ts moves it into its pack"
pnpm yard ask --game beast --answer T5-shop-remove-ends --by "harness HX" --how "harness HX-c (e835ce390): the scaffold's shop says 'Ends your visit' under the removal's price where core's leaveIfOneWay would end it (removal-ends.test.tsx)"
pnpm yard ask --game beast --answer T7-rest-seen --by "harness HX" --how "harness HX-c (c8261d9a5): what a step healed before its fight began stands over the page the run went on to, pressed to go on (rest-seen.test.tsx); the map's move drawn first is not built"
pnpm yard ask --game beast --answer T5-used-up-pile --by "harness HX" --how "harness HX-c (614aaf24a): the text game's pile line names the used-up pile by Words.exhaust, 'Exhausted' where the game states none"
pnpm yard ask --game last-train --answer T6-train-figure --by "harness HX" --how "harness HX-c (5d15dbb85, ad254b215): StageFigure.rides (a rider carried by every move of its car), slides on and off, PlateModel.mark (a car's order) and StageScene.marked (brackets round each figure an intent names) (stage/train.test.ts, train-marks.test.ts)"
