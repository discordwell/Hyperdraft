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

`yard/notes/harness-IA.commands.sh`, block by block, from the trunk's yard/ once yard-ia-a is merged.
