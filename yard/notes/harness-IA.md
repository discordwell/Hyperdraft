# Harness unit IA: what changed (2026-12-15)

The owner (BRIEF 5.47, rows LN384 to LN386): "you keep making builds and then throwing them the fuck away because of
some stupid gate. Be less excessive about the gates." "And the beast was playable." What the harness does now that it
did not this morning:

- No build is thrown away. A stage at work (between its parts, running, or at its gate) when a stage before it steps
  back or is sent back keeps its round: its result is read when it returns and its gate is read, and the next round it
  opens starts from that result and mends it on what changed ("following": the fix seats with a mend duty). A stage
  that had finished goes round following too. Only the owner's own send-back that names a stage to be made again sets
  its round aside.
- The runner does not send a game back by itself when that would undo work. A result that asks for a step back, or
  the flat-game check, while a stage after the target has run (besides the asking stage and what it needs) is carried:
  a late note at the first later stage that owns the work, an ask first on the next stop page with the `pnpm yard
  back` line that sends it, and the stage's row on STATUS.md names it as open; the stage goes on. A fix ladder's end,
  which only a failure that holds the game reaches, still steps back, and the work it reopens keeps its round.
- A gate holds a stage only for what leaves the game unplayable. Every check states whether its failure holds and
  under which clause of LN385 (a red loop, a fight that cannot end, a run that cannot end, a screen that does not
  load, a secret or machine path, another maker's name, a licence). 12 of 114 checks hold, 6 of them only on named
  faults; before, every one of 64 gates held. Every stage: what does not hold gets one fix round; at that round's
  gate what still fails is carried, each a late note at the stage that owns it, named on STATUS.md and the stop page;
  only a holding failure opens more rounds, fresh drafts, a premise attack or a step back. The session's judged fail
  holds nothing. A tuning stage keeps its loop and carries such gates at its end.
- A playable game stays playable. Every play copy is kept until a newer one is made; `pnpm yard play --game <id>`
  serves the newest whatever the trunk holds, and STATUS.md's first line names it, with which build and how old. A
  send-back that will rework the client keeps a copy of the build as it stands first, when none exists. `pnpm yard
  play --game <id> --register <commit or tag>` builds a copy of any commit in a scratch checkout outside every lane.
- A step back already taken can be taken back: `pnpm yard withdraw --game <id> --from <stage> --why "<line>"
  [--dry]`. The target returns to the round it passed, the stages it reopened to their round and status, a workflow set
  aside is its stage's again, and the gate of the stage that stepped back is read again under the rules as they are.

## Who built what

- Builder A (`yard-ia-a`, `harness-IA-a.md`): the runner: rounds that follow, carried step backs, one fix round for
  every stage, the withdraw, the runner's call for a kept copy.
- Builder B (`yard-ia-b`, `harness-IA-b.md`): every check's holding fact and the registry's refusals, three plants of
  holding faults, the play copies (newest, registered, kept) and the "Play now" line.
- The check (`harness-IA-check.md`): the merge and the lines each builder left for the other's files, two defects
  (what does not hold was not carried while a holding failure kept the stage in rounds; a step back to the rules asked
  in Act 1 filed its note nowhere), plants of its own for each claim, the commands file mended.

## What the session runs at the merge

`yard/notes/harness-IA.commands.sh`, block by block, from the trunk's yard/ once yard-ia-a is merged. yard-ia-a holds
origin/yard-trunk at c2db97ab8; since then the trunk takes run records only, under yard/runs, which this branch does not
touch, so no conflict is expected. After the merge: `pnpm typecheck` (or `tsc -p harness/tsconfig.json`) and `pnpm yard
ledger check`. A lane branched before the merge gates with its own older harness, whose verdict files have no `holds`:
the runner then reads the trunk's registry, so its gate is read under the new rules all the same.

## Still not held

- A result's ask for a step back beside a failure that holds is carried while later work has run, and the holding
  failure opens fix rounds; the step back is taken only at the fix ladder's end. The maintainer's line reads as if the
  holding failure alone takes it at once; this keeps the slice instead (only-skating's round 3 is that case).
- A failure of the measuring player to win any run (players.wins-through on zero wins) does not hold: the check has
  one fault code for few wins and none, and "a run that cannot be won at all" is read by no check.
- The art redo loop (G1, G3) keeps its rounds (builder A set it aside: it throws no build away).
- beast's v0.5 copy is not built yet: its command is in the commands file, for the trunk's own machine.

## The live runs, read on scratch copies of their run folders (2026-12-15, the trunk at fefa12514)

Each folder copied to the second machine (its lab and jobs left out), the commands file's withdraw run there with no
lanes, and the gate read again by the runner's own `afterGate` on the stage's last verdict file and result (the
measures standing, as the lane's next gate reads them; a scratch tool outside every checkout).

- only-skating. `pnpm yard withdraw --game only-skating --from T5 --why ...` (dry, then real, then again: "Already
  withdrawn"): T3 round 3 (running) back to round 2 (done); T4 round 2 back to round 1 (done); T5 round 4 back to round
  3 at its gate, wf_ce63b729-e72 its own again; T7 round 2 back to round 1 running, wf_5064ef57-6f1 its own again; T3
  round 3 set aside (its workflow wf_d8e72c50-98b is the session's to stop: already stopped). T5's gate read again:
  the ask to go back to T3 is carried (T7 had run): a late note at A1 and the first ask on stop 1's page, with
  `pnpm yard back --game only-skating --to T3 --note <your row>`; fights.every-fight-ends fails on a soft lock (The Pay
  Wagon, seed 1000087), which holds, so T5 opens round 4, a fix round; players.wins-through goes to A3 and the band
  content.counts-explained to A6 as late notes, at once. Next: T5 round 4 launches in the gameplay lane; T7 round 1's
  workflow is awaited and read when it returns.
- beast. No step back of the runner's to withdraw (T5 round 9 was passed by regate). T7 round 10 (wf_6e148294-f21,
  following) is awaited. Read on its last verdict file (round 9's), its gate would pass round 10 with art.screens
  carried, end the owner's send-back of LN170 to LN187, and make T8, stop 1's page, ready. v0.5: `pnpm yard play --game
  beast --register beast-v0.5` (the tag's client and its own `yard play --copy` exist at dc11ed96e; not built here,
  since the second machine holds no lanes).
- last-train. Nothing to withdraw. T5 round 2 (a fix round) is past its first reading: read on its last verdict file,
  players.wins-through goes to A3 and its three bands to A6, and T5 passes. T7 round 1 (wf_14c63637-552) has no verdict
  yet: its first reading gets one look-fix round for what does not hold.
- delve. Nothing to withdraw. A3 round 1 has no verdict yet: its first reading gets one critics-revision round for what
  does not hold, then carries and passes.

What a live game must change to use this unit: nothing in its own files. Each run takes the new rules at its next gate.
