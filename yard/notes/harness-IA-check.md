# Harness unit IA, the checker (merge of builders A and B, and the attempt to refute their claims)

Rows LN384, LN385, LN386 (brief 5.47). Builder A: `harness-IA-a.md`; builder B: `harness-IA-b.md`. The unit's report:
`harness-IA.md`. The commands for the live runs: `harness-IA.commands.sh`.

## Progress

- Merged origin/yard-ia-b (5b136cbbe) into yard-ia-a (e4c09ed7e): no conflict (a8336e6df). origin/yard-trunk
  (656a68683) was already in yard-ia-a; its later heads are merged at the end (run records only).
- The merge's own lines (each builder's "for the checker"), c9995f867: cmd/advance.ts uses play-copy.ts `playNowLine`
  with `now` (its own deleted); run/keep.ts imports `keepPlayable` statically; run/verdict.ts `holdsStageOf` deleted,
  cmd/check.ts and cmd/advance.ts call the registry's `holdsStage` (one holding rule); test/hz-play-now.test.ts reads
  the new line; LN385 bound to harness/checks/registry.ts and LN386 to harness/run/play-copy.ts as B proposed, both
  lines gone from intake/carry.json. Typecheck clean, `yard ledger check` ok.
- Plants of my own: harness/test/ia-check.test.ts (claims 1 to 3), harness/test/stage/ia-check-play.test.ts (claim 5).
  Three defects found and mended (below): 124894392, and the merge's own, 79e37b459 (cmd/back.ts).
- Scratch copies of the four live run folders on the second machine (`/opt/yard-build/tmp/ia-a-check/runs`, lab and
  jobs left out), the withdraw and a read of the gate under the new rules (a scratch tool outside every checkout).

## Defects found, each red before and green after

1. Claim 3, refuted as built: with a failure that holds, what did not hold was not carried at the one fix round's gate.
   A stage with fights.every-fight-ends (holds) and screen.text-size, content.card-words (a band) and the session's
   judged fail (none hold) went round its whole ladder with all four in each round's why ("besides, failing and not
   holding the game: ..."), nothing on its row and no late note, until the holding one passed. The ruling: "at that
   round's end everything that still fails and does not hold is carried ... Only a holding failure opens a second fix
   round". Red: `ia-check.test.ts` "one fix round, then the three are carried ..." found `carried` empty after round 2.
   Mended (run/state.ts `carryOpen`, `addCarried`): past the first reading, a gate that holds still opens the ladder,
   and what does not hold is carried at that gate, each check once a loop (a late note at its owner, STATUS.md's row
   names it while the stage is still in rounds: cmd/advance.ts `openCell` reads the loop's carried, not the round's);
   the next round's why says "carried, not this round's work". Green: rounds counted r2 fix, r3 fix, r4 fix, r4 done;
   three carried at round 2, two late notes (the judged fail has no later stage, so it is open on the page), nothing
   carried twice.
2. Claim 2: a step back to the rules asked from Act 1 and carried filed no late note anywhere. `backOwner` looked only
   for a later rules stage (`clientFollows`), and none is left after stop 2, so the note went nowhere and only the stop
   page asked. Red: `ia-check.test.ts` "is carried while a later stage has run" (A3 asks back to A1 with G2 run) found
   `at: null`. Mended: after the last rules stage, the first later stage in the target's lane (F1, Acts 2 and 3).
3. The merge itself: the owner's send-back sent twice printed a kept-copy line before "Already sent back ...", and
   asked the play side for a copy, for words that send nothing. A's `yard back` asked for the copy before reading
   whether the words were already sent; it printed nothing only while B's `keepPlayable` was absent. Red:
   test/lanes-run/back.test.ts "run twice, the second does nothing" on the merged head. Mended (cmd/back.ts): the
   send-back is read dry first, and words already sent keep nothing. Green: back.test.ts 8 of 8.

A test changed with the rule (not a defect): test/lanes-run/hzck-rounds.test.ts read its band carried at round 3, the
round the gate check stopped holding; under defect 1's mend it is carried at the fix round's gate, round 2, once.

## Claims, one by one

1. Held. A stage at work keeps its round. Plant: the slice between the two parts of its round (status ready, part 1)
   when the owner sends the story back (T2), then T5's ladder ends on a holding failure and steps back to T3: no row
   says a result will not be read, the slice keeps its run id, owes one follow with both changes, its gate reads its
   own round and merges r2, then exactly one following round (r3, role following); only the owner naming T7 itself
   "again" writes the orphan row. (Note: T7 follows T4 only on its contract, graph.ts `onContract`, so the owner's
   send-back to T4 alone does not touch the slice at all.)
2. Held as A built it, not as the claim is worded. Carried while a later stage has run (A3 asks back to A1, G2 run):
   nothing reopened, the stage passes, the ask on the stop page with `pnpm yard back --game g --to A1 --note <your
   row>`, the row's "Open, carried" cell names it, the late note at F1 (after defect 2). Taken when nothing after the
   target ran. With a holding failure beside it while later work has run: A carries the ask and the holding failure
   opens the fix ladder; the step back is taken only at the ladder's end. The claim says "taken". I keep A's reading:
   the ruling makes a holding failure necessary for a step back the runner takes by itself, not sufficient, and a
   holding failure is mended by fix rounds first; taking the ask would have thrown only-skating's slice away again
   (its round 3 verdict holds a soft lock).
3. Refuted, mended (defect 1). Rounds now: one fix round for all four; at its gate the three are carried and named;
   the holding one alone opens rounds 3 and 4.
4. The table read whole (B's report, "The whole table"). Every check guarding the public repository or another
   maker's work holds: art.public-paths (secret), research.names and research.names-searched (maker),
   research.entries, page.credits-shown, audio.report on audio.bed-licence (licence). art.likeness is about two of the
   game's own people looking alike, not another maker's likeness, so letting it go is right. No check reads a moved
   release pin (run/pin.ts guards it). Ones I would decide otherwise, none built here: players.wins-through, a census
   where the measuring player wins zero runs is the one reading of "cannot be won at all" the harness has, so I would
   split a zero-win fault code off and hold on it alone; page.credits-shown holds on the wiki's missing credits too,
   which I would keep (the wiki is public). Nothing I read holds wrongly.
5. Held. Plant: stop 1's copy made at T7's end, then the trunk loses its client: `playNowLine` names the stop's copy
   with "the trunk holds no client now", `keepPlayable` before a send-back keeps it as it is, and `pnpm yard play
   --game plant` serves it from the trunk's checkout. A tag that never held a client registers nothing and adds no
   worktree. B's own test registers a tag's client in a scratch checkout outside every lane.
6. See "The live runs" below.
7. Held. No check was added, and no check's class or stages changed (`git diff origin/yard-trunk -- harness/checks`:
   the `holds` line in each check, audio.report's own code, three plants). No file under packages, games, loops, tools
   or runs differs from the trunk, so the first game's trace and text digest cannot move; B ran the trace gate (101
   items, 0 differ) at d40488a80. A stage a live game has passed is not read again by anything in this unit.

## The live runs (claim 6)

On scratch copies of the four run folders on the second machine (the trunk at fefa12514; lab and jobs left out), with
no lanes (`--repo` a folder outside every repository, so no lane is parked or started), and the gate read again by the
runner's own `afterGate` on each stage's last verdict file (a scratch tool outside every checkout). The details are in
`harness-IA.md`, "The live runs". In short:

- only-skating: the commands file's two withdraw lines do what its comment says: T3 back to round 2 (done), T4 to
  round 1 (done), T5 to round 3 at its gate with wf_ce63b729-e72, T7 to round 1 running with wf_5064ef57-6f1 (its own
  again), T3 round 3 set aside; run again, "Already withdrawn". Read again under the new rules, T5's ask is carried
  (late note at A1, the first ask on stop 1's page), its soft lock holds and opens fix round 4, and players.wins-through
  and content.counts-explained are carried at once (A3, A6). Next: T5 round 4 launches; T7 round 1 is awaited.
- beast, last-train, delve: no runner step back to withdraw (`yard withdraw` refuses, saying so). beast's T7 round 10
  and last-train's T5 round 2 are past their first reading and, read on their last verdicts, pass with what does not
  hold carried; last-train's T7 and delve's A3 have no verdict yet and get one round at their first reading.
- The commands file, mended: its second `pnpm yard play --game beast` line would have started a second server on the
  port the register line's server holds (it is a comment now, saying to stop the first); the only-skating comment now
  says what round 3's verdict holds (a soft lock) and what is carried at once.

## What ran (the second machine, two workers or one, one call at a time; nothing but git, an editor and three single
## test files on this Mac)

- `tsc -p harness/tsconfig.json` clean and `yard ledger check` ok at 102a25c41 (and tsc again at 79e37b459).
- harness/test whole at 102a25c41: 102 of 103 files; the one red is research.test.ts, the research tools' Python on
  the second machine (no PIL), the base's and both builders'. The 22 files that read the runner, again at that head:
  22 of 22.
- harness/test/dryrun at 102a25c41: 4 of 5 files; dryrun.test.ts's three long tests ran past 300 s beside the other
  worker. Alone, one worker, a longer timeout: 3 of 3 (955 s). The replay test also alone as a copy at 1e5e49c72: green
  (214 s).
- harness/test/lanes-run: the 13 files that read the runner at 102a25c41: 9 of 13, the 4 others ran past 300 s (and
  back.test.ts's later tests fell with its first). Alone, one worker: ia-follow 3 of 3 (35 s), hz-rounds green (29 s);
  back.test.ts red on defect 3 and hzck-rounds on the rule's new round, both green at 79e37b459 (49 s, 31 s). The six
  other files at 79e37b459: 6 of 6.
- harness/intake/test: 17 of 19 files; stop/test/story.test.ts reads an art run's pictures (LFS pointers on the box),
  the base's; bind.test.ts red beside the other worker and green alone.
- harness/brief/test: 8 of 8 files (1 skipped).
- harness/test/stage whole at 79e37b459: 10 of 10 files (B's ia-play.test.ts and my ia-check-play.test.ts among them;
  the bench's load-scaled budgets passed too, the machine quiet by then).
- On this Mac, one file each: ia-check.test.ts and ia-rounds.test.ts (18 of 18), the red runs of defects 1 and 2.
- Not run: the pixel-reading art checks (no pictures on the box; this unit changes none), `pnpm game` and the trace
  gate (no file under packages, games, loops, tools or runs differs from the trunk: B's trace gate at d40488a80, 101
  items, 0 differ, stands).
