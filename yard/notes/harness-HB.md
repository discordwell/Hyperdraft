# HB, the runner and the tests: what changed for a stage's author

2026-12-08, branch `yard-hb`. The art tools' part of HB (screens, outline, finals) is `harness-HB-art.md`. The
builder's log is `harness-HB-runner.notes.md`.

## What a stage finds now

1. **Its lane takes the trunk at every launch.** Before a launch's brief is written, `advance` merges the trunk into
   the stage's lane under the subject `merge(<game> <stage>): the trunk into the lane`, so a round's agents and its job
   run the harness the trunk holds now. A fix on the trunk no longer needs a merge by hand. The merge is a journal row
   (`trunk`, `when: launch`), not a printed line.
2. **A lane holding a round's uncommitted work is not touched.** Between the parts of a round (a workflow, then a job),
   the first part's work is uncommitted until the gate. The launch then goes out on the lane as it is, and prints:
   `T6 r2 launches without the trunk merged into its lane (graphics:<file> is not committed): it runs on the harness
   its lane holds, and its gate takes the trunk once it has committed the round's work`.
3. **Its gate takes the trunk too.** At the gate, once the checkpoint has committed the round's work, the lane takes
   the trunk before the checks are read (`gate.log`: "the lane took the trunk before its gate"). A gate reads the
   checks its end's loop will run.
4. **A merge that conflicts holds the launch.** The merge is undone (`git merge --abort`, never a half merge), the
   stage does not launch, and the line names the files: `T3 does not launch: merging the trunk into its lane conflicts
   in <files>; the merge was undone and the lane is as it was`. Merge it by hand in the lane (`pnpm yard stage where
   <stage> --game <id>`) under the same subject, then run `advance` again. At a gate, a conflict is undone, the gate
   reads the lane as it is, and its end refuses on the same conflict. A regate refuses as before.
5. **A loop at a stage's end leaves nothing.** After the loop, pass or fail: a process working in the lane that started
   since the loop did is stopped (a browser makes a group of its own and outlived a loop killed at its budget); a
   tracked file the loop changed is written back as the merged head holds it; a file it wrote that git does not ignore
   is removed. `stage-end.log` names each. The graphics loop itself puts back the two files the first game's client
   build rewrites (`packages/client/public/audio/CREDITS.md`, `src/audio/manifest.gen.ts`), so a run by hand leaves
   them too. The graphics loop records the first game's frames when they are missing (`loops/client.ts` recordFirst,
   X5's), so no end needs a file made by hand.
6. **The run's folder is committed by `advance`.** At the end of each advance, `yard/runs/<game>/` is committed on
   the trunk, by its path alone, under the trunk's lock, as `run(<game>): the run's record at <time>`. Do not commit
   it by hand. The next stage end's push carries it. A key or a token in it commits nothing, and advance prints where
   it is. A checkout not on the trunk commits nothing and says so. No lane holds `yard/runs/`, so a lane's merge never
   conflicts on it, and a stage end whose trunk moved only in run folders while its loop ran keeps the loop's pass
   (two games' advances commit while each other's loops run).
7. **The plan is `yard/games/<game>/bible/plan.ts`.** T4 writes it from the mechanic's synthesis (its export `plan`,
   a `Plan` of `harness/checks/types.ts`: `counts` is what a check's least reads); T3's synthesis gives the plan a
   section of its own; T5 writes the closed forks back into it. `loadPlan` reads it there and nowhere else.
8. **The style packet is `docs/yard/<game>/style/packet-<style>.md`**, which the art tool names `packetPath`. T6's
   synthesis and revise write it there, and T7 keeps it there. The catalog's lookup (`packetFile`, the art part of HB)
   reads the graphics lane's copy in `yard/games/<game>/style/` first, then this file, then a style stage's one
   `packet.md`.
9. **The screen list's marks are data**, `yard/games/<game>/bible/screens.json`: `{ "marks": [{ "table", "screen",
   "mark": "ours" | "changed" | "absent", "why" }] }`, one entry a line of each parity table, the screen's text as the
   table spells it. T2's synthesis writes it; a game whose story stage ended before (the second game) has T4 write it
   from the synthesis's screen list. The gate `parity.screen-list` (T2, G2) reads the reference game's table and the
   game's own (`<docs>/research/parity.json`) against it; its plant is `parity.unmarked-line`.

## For the second game now

- Its packet is at `docs/yard/delve/style/packet.md`, which the catalog reads as a style stage's one packet; T7's text
  asks for `packet-print.md`, the name the stage texts give.
- Its screen marks: T4 writes `bible/screens.json` from section 9 of `docs/yard/delve/story/synthesis.md`. Its marks
  name the founder's table `docs/yard/delve/research/parity.json` (the synthesis names `parity.md`), and Spire's line 4
  is "Top bar (every screen)" in the table.
- Answer the asks this unit closed, once the trunk holds it (a session in the trunk's `yard/`):

  ```
  pnpm yard ask --game delve --answer T3-plan-path --by "harness HB" --how "one path, yard/games/<id>/bible/plan.ts: harness/cmd/check.ts planPath, the scaffold's brief and the gameplay lane's bible/** agree; T4's stage text writes it from the mechanic's synthesis, T3's synthesis gives the plan a section, T5 writes the closed forks back"
  pnpm yard ask --game delve --answer T1-parity --by "harness HB" --how "the gate parity.screen-list (T2, G2) reads the reference game's table and the game's own, <docs>/research/parity.json, against the marks in bible/screens.json (harness/reference/parity.ts); T4 writes delve's marks from its synthesis's section 9"
  ```

## Open

- **One art tools' test still reads the second game.** The art builder moved `tools/art/catalog.test.ts` and
  `tools/art/check/{check,screens}.test.ts` to fixture games (86e38f25) and took them off the lint's list.
  `tools/art/check/references.test.ts` reads the second game's research references, which no fixture holds yet; the
  lint carries it by name (`NOT_YET` in `harness/test/live-games.test.ts`) and fails once it no longer names a live
  game.
- **The client build's rewrite, at its cause.** `packages/client/tools/audio/music.ts --ensure` rebuilds every music
  bed missing from `public/audio/` (git ignores the beds, so every fresh lane) and then writes the credits and the
  manifest again, a bed fetched afresh with the day's date. The cause is the graphics lane's: `--ensure` should keep a
  bed's manifest entry when the rebuilt file matches its pinned hash. The loop puts the files back until then.
- **The frames record's time.** In a lane with no `loops/.cache`, recording the first game's frames takes a few
  minutes inside `pnpm gfx`'s budget. The cache is the lane's own and stays, so it is paid once a lane.

## Plants

Each plant: one edit, the test that must catch it, then the file put back and compared.

| Plant | Where | Caught by |
|---|---|---|
| The loop's leavings not cleared | `harness/run/stage.ts` (afterLoop removed) | stage.test.ts, "is no process and no changed file" |
| A run-folder-only trunk move reruns the loop | `stage.ts` onlyRunFolders | stage.test.ts, "is not run again when the trunk moved only in run folders" |
| A dirty lane merged | `stage.ts` trunkIntoHeld | stage.test.ts, "does not touch a lane holding the uncommitted work" |
| A conflict left half merged | `stage.ts` trunkIntoLane | stage.test.ts, "undoes a merge that conflicts" |
| No merge at a launch | `harness/cmd/advance.ts` | launch-trunk.test.ts, "takes the trunk before a clean lane's brief" |
| No merge at a gate | `advance.ts` | launch-trunk.test.ts, "leaves a lane holding a round's uncommitted work as it is" |
| The loop's kept files not put back | `loops/client.ts` runPlan | client.test.ts, "puts each kept file back" |
| A shell client's words read at `<module>/src` | `harness/checks/story/run.ts` | story.test.ts, "reads the words of a client the shell draws" |
| The plan read at `games/<id>/plan.ts` | `harness/cmd/check.ts` | stage-texts.test.ts, "put the plan where the checks read it" |
| A game's own parity table dropped | `harness/reference/parity.ts` | parity.test.ts (four tests) |
| A line unmarked | `parity.unmarked-line` | parity.test.ts, "is red on its plant" |
| A test naming a live game | `harness/plants/lint/names-live-game.txt` | live-games.test.ts: its four code lines named, neither comment |

## Checks run at the head

See the last section of `harness-HB-runner.notes.md`.
