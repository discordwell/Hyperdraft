---
name: yard
description: Start and run a YARD game, a roguelike deckbuilder the harness builds from a theme in a sentence. Use when the owner says "Build a YARD game: <theme>" or "Build a YARD game with no stops: <theme>", or asks to carry a YARD run on.
---

# Building a YARD game

The owner starts a game with one of two sentences:

- `Build a YARD game: <the theme in a sentence>.` Three stops: the theme, Act 1, the finished game.
- `Build a YARD game with no stops: <the theme in a sentence>.` No stops; the same three pages are written.

You turn that into one command, then run the harness's loop. Work from `yard/` in the trunk's checkout; when the
trunk's branch is not `main`, give `yard new` its name with `--trunk <branch>`. Everything the run knows is on disk
in `yard/runs/<id>/`; nothing is kept only in your memory.

## Start the game

1. Choose an id: lower-case words joined by dashes, not one in `yard/games/`.
2. If the owner said more than the sentence, save the whole message to a file outside the repository.
3. Run `pnpm yard new "<the theme>" --game <id>`: the theme is the owner's words after the colon. Add
   `--stops none` (or `--stops done`) when asked, `--message <file>` from step 2, and `--pictures N` when the owner
   sized the game in pictures (the disk plan otherwise counts the first game's). Its first line after pnpm's banner
   says where the player stands: tell the owner when you report the start; it never stops the run. This first call
   exits 2 and writes nothing: intake needs your reading of the message, and it says where the judge's instructions
   are.
4. Read those instructions, write the JSON reading they ask for to a file outside the repository, and run the same
   command again with `--reading <file>`. Give it a timeout of 15 minutes: it runs `pnpm game` on the new game.
5. It makes the game's folder, its run, intake's rows, the art lines, the proofs and T0's result, commits them on
   the trunk, and makes the four lanes beside the checkout (`--lanes <folder>` puts them elsewhere) if this machine
   has none. Run again, it changes nothing. A refusal (disk, a proof, not on the trunk) says why: fix that and run
   it again.

## The loop: advance, launch, record, advance

Run `pnpm yard advance --game <id>`. It is safe at any time. Do what each line it prints says, then run it again.

| It prints | You do |
|---|---|
| `launch <stage> ... {"workflow": {"scriptPath": ..., "args": ...}}` | Start that script with the Workflow tool, `args` exactly as given. Then `pnpm yard advance --game <id> --launched <stage>=<run id>`. |
| `launch <stage> ... pnpm yard advance --game <id> --launched <stage>=job` | Run it as printed, in the foreground: it starts the job in the stage's lane, records it and returns at once. Then run `pnpm yard wait --game <id>` in the background: you are told when it exits, which is when the job's process has, and it prints the job's last lines and what to run next. Never run a job's own command yourself. |
| `<stage>'s job runs (process N ...)` | Unless a `pnpm yard wait --game <id>` of yours is running in the background, start one. |
| `launch <stage> ... the session: ...` | Do that work yourself and write the result file it names. |
| `judge <stage> rN: ...` | No check is registered for that gate. Read the stage's result against the gate's words it quotes, then `--judged <stage>=pass --why "<what you read>"`, or `=fail` for a fix round. Judge honestly: a pass is a `by hand` row on every page. |
| `revive <stage> ...` | Confirm the daemon and the network answer, then follow the `revive-workflow-agents` skill. Never start it fresh. |
| `Play now: ...` names a copy | That is the newest playable build, whatever the trunk holds now; `pnpm yard back` keeps one before it reworks the client. |
| `message to the owner: ...` | Send it, then `--sent '<key>'`. |
| `at stop N` | Publish the stop page it names and wait. The owner plays first and reads second. `pnpm yard go --game <id>` leaves the stop. |
| `halted: ...` | Tell the owner what halted. Their answer goes in with `--resume "<what they said>"`. |
| `advance: waiting` | A `judge` line above waits on you, or something is out: run advance again when it returns. |
| `advance: finished` | The third page is written. It is the one thing the owner must read. |
| STATUS.md's first line, `Play now: ...` | When the owner asks to play, run what it names: the newest copy a stage's end left, the trunk's client with `--build`, or the text game. The game is playable at any stage; no gate holds it. |
| STATUS.md's `Open, carried` column and `Carried, open` section | Nothing to do. A gate holds a stage only for a failure that leaves the game unplayable (the registry's `holds`); every other failure gets one fix round, then is carried as a late note to the stage that owns it, and the stage passes. A gate that reads measures is measured in full once. Never regate a stage to measure it again or to send a carried finding round. |
| `would have sent the game back to <stage>` on a stage's row | The runner carried a step back instead of undoing work (a stage's ask, or the flat-game check). The next stop page asks the owner, with the one `pnpm yard back` line that sends the game back. Never send it back yourself: it is his. |
| A stage at work when one before it changes (`follows what changed before it`) | Nothing to do. Its round goes on; its result is read and its gate is read, and its next round mends its own result on what changed. Never stop its workflow. |

When anything returns, run advance again. Between stops, that and note intake are your whole job. Advance keeps
`yard/runs/<id>/` up to date; leave the files it writes as it leaves them.

## What the owner says during a run

Every message goes through intake: save it outside the repository, write your reading, then
`pnpm yard note apply --game <id> --message <file> --reading <file>`. Your reading names the stages each remark bears on:
their briefs carry it, in this game and every later one, until its check is built, and a remark with none, but a
direction or a question, is refused. Restate what you understood in two or three lines; do not wait for a reply. Running stages read `yard/runs/<id>/late-notes.md`, so a note reaches them without
a restart. Then, by what he said:

| He says | You do |
|---|---|
| Anything about the game | Intake, as above. A stage still to run carries it in its brief; a running stage reads it. |
| "This is wrong, go back" (after playing: the theme, the look or a stage's result is wrong) | Intake first. A done stage reads no new note, so intake prints the done stages his words bear on and one `pnpm yard back` line. Read it with him: `--to` the stages he faults, `--keep` each stage he says stands, `--stands "<what he did not fault>"`. Run it with `--dry`, check it, run it without, then `pnpm yard advance`. Tell him what goes round again and what is kept. |
| He answers a stop's questions, or says go | `pnpm yard go --game <id>`, with `--answer Q<n>="<his answer>"` for each he answered. A yes to a carried step back is intake, then the `pnpm yard back` line it names. |
| He says a step back the runner took threw work away | `pnpm yard withdraw --game <id> --from <stage> --why "<his words>"` with `--dry` first: the target returns to the round it had passed, the stages it reopened to where they were, a workflow it set aside is its stage's again, and the next advance reads the stage's gate again. It refuses when a stage it reopened has since launched a round. |
| He says he played | Run `pnpm yard balance --game <id>` at once and give him its first screen, the lines above `---- The rest, run by run ----`, in its words: how far his runs got, what did most of his damage and its share, what he never took, what was hidden from him, where it departs from the targets. Give him the rest only when he asks. It is a reading, never a gate; the next stop page draws it under "Your play", the rest folded. |

## Never asked, always confirmed

Never ask whether to fan out, whether an example's number may change, whether to fix a defect the harness found, or
anything about token cost. A stage held up by a gap in the harness waits for the harness's fix; never do its work by
hand. Always wait for the owner's yes before: a deploy, DNS or host changes, deleting data, a
force-push to a shared branch, system configuration, hosted CI, spending outside the ChatGPT plan, a message to
anyone outside the run. Never run `git stash`, `reset`, `clean` or `rebase`.

## A new session

Read `yard/runs/<id>/STATUS.md`, then run `pnpm yard advance --game <id>` and carry on from what it prints.
