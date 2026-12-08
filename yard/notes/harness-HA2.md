# HA and HA2, checked and integrated

2026-12-08. The second game (delve, *The Buried Sun*) stopped at its style stage's gate (T6) on gaps in the harness.
Unit HA (commit efde838c) answered the asks of its first stages; unit HA2 answered what T6 could not pass. This is
the independent check of both and their integration on branch `yard-ha`. The checker wrote none of either unit.

Commits, in order on `yard-ha`:

| Commit | What |
|---|---|
| ee4bdd06 | HA2 as its builder left it, its paths named one by one. |
| 1fe6b221 | Fix to HA: a regate merges the trunk into the lane before its gate. |
| 720a9c12 | Fix to HA2: at a gate, references with no picked style fail vibrancy. |
| 34ffb563 | A test for HA2: T6's job holds the art check to `--measure`. |
| the last | This record, the checker's notes, DESIGN 2.6 and 7.3, the two units' rows in BUILD.md, a comment in `packages/core/src/manifest.ts`. |

## What a session will find

- **The answer for T6.** With the lane's `game.json` as it stands, T6's gate now fails, and says why: the references
  it reads record no picked style. Before the fix, the same gate would have ended the stage with vibrancy never read.
  When `game.json` names the style's own references by path, all three parts pass on the pictures (numbers below).
- **One thing the harness does not do yet.** A held lane runs its job and its gate on its own copy of the harness. It
  meets the trunk only at its stage's end, after the gate. So HA2 reaches T6 only after the trunk is merged into the
  graphics lane. That merge is one command (section "For the second game").

## Paths, by unit

| Unit | Paths | Owned |
|---|---|---|
| HA (efde838c) | every path in its BUILD.md row, its tests, `yard/notes/harness-HA.notes.md` | yes |
| HA (efde838c) | `docs/yard/harness/{BUILD,DESIGN}.md` | no unit lists docs; every unit writes its row and design lines |
| HA (efde838c) | `yard/notes/owner-late-notes.md` (the maintainer's note of 11:40) | the maintainer's file, committed with HA; no unit owns it |
| HA2 (ee4bdd06) | every path in its BUILD.md row and its tests, `yard/tools/art/check/references.test.ts` (HA's test, extended), `yard/harness/test/dryrun/dryrun.test.ts`, `yard/notes/harness-HA2.notes.md` | yes |
| HA2 (ee4bdd06) | `docs/yard/harness/{BUILD,DESIGN}.md` | as HA |
| the checker | `harness/run/stage.ts`, `harness/cmd/advance.ts`, `harness/test/lanes-run/regate.test.ts`, `harness/test/dryrun/{registry,session}.ts` (HA's fix); `harness/checks/art/run.ts`, `tools/art/check/check.test.ts`, `harness/stages/T6.revise.md` (HA2's fix); `harness/test/jobs.test.ts` (HA2's test); `packages/core/src/manifest.ts` (a comment HA2 left stale); docs and notes | the integrator's |

## What each check proved

Every suite was run again at this head by the checker. All but HA 5's clock and HA 6 also got a fault planted in their code (next section).

| Item | Check run again | Result |
|---|---|---|
| HA 1. The second game's references recorded, undecided before a pick | `tools/art/check` tests (references.test.ts) | 32 pass, 12 skipped; with `YARD_ART_RUNS` on the first game's art run, 42 pass, 1 skipped (delve's plant folder is not in this worktree) |
| HA 2. Stop page opens on title, hook, villain | intake and stop page suite; `yard stop 1 --game delve` on a copy of delve's run | 66 pass; the page opens on *The Buried Sun*, the hook, then Aldous Stowe, then the one page |
| HA 3. `advance --regate` | lanes-run suite | 8 pass with the new test; the fix below |
| HA 4. Runs read on the build that wrote them | harness suite (on-build.test.ts, owner-runs.test.ts) | 104 pass (105 with the new job test) |
| HA 5. Chronology, places from the manifest, parity, clock | story suite; parity.test.ts | 40 pass, 1 skipped; 2 pass. `parityTables` has no caller outside its test (see the asks) |
| HA 6. Her Mark's bible | story suite | as above |
| HA 7. Stage texts of T1, T2, T6, T3 | brief suite (stage-texts.test.ts) | 61 pass |
| HA2 1. References read from the manifest's path | references.test.ts; T6's gate on delve | pass; numbers below |
| HA2 2. T6's job | jobs.test.ts; `yard job T6 --game delve --round 2` on the scratch copy | 9 pass, 10 with the new test; done, a fixed set of 31, one chunk |
| HA2 3. Pose coverage; `yard ask` | check.test.ts; asks.test.ts; `yard ask` on a copy of delve's run | pass; answering twice changes nothing; assigning a harness ask is refused |
| HA2 4. An ask blocks only the stage named | asks.test.ts; the dry run (28 pass, 330 s) | pass |
| HA2 5. A batch read in part fails | check.test.ts (controls and the registered plant) | pass |
| HA2 6. Judgment seats on the strongest model | shapes.test.ts | pass |
| HA2 7. A plant reads the game's own folder | check.test.ts | pass |
| HA2 8. T4's text, T5's job | jobs.test.ts; `yard job T5 --game delve --bill` | pass; refused: forks.json does not exist yet |

## Plants

Each plant was one edit, the check that should catch it, then the edit removed and the file compared with git's. The
first table is nineteen plants in the two units' code against their own tests. Eighteen were caught. One was caught
by no test, and a test now catches it.

| Plant | Where | Caught by |
|---|---|---|
| The regate takes a lane that changed since its checkpoint | `harness/cmd/advance.ts` | regate.test.ts |
| The regate does not give back the fix round's count | `harness/cmd/advance.ts` | regate.test.ts |
| The story section after the marks page | `harness/stop/page.ts` | page.test.ts and story.test.ts (3 tests) |
| An older build's run read with the live tree's engine | `harness/run/on-build.ts` | on-build.test.ts |
| A lost commit read anyway | `harness/run/on-build.ts` | on-build.test.ts |
| A null chronology read as present | `packages/lint/src/story/dates.ts` | story.test.ts |
| Places from the manifest dropped | `harness/checks/story/run.ts` | story.test.ts |
| The game's own parity table dropped | `harness/reference/parity.ts` | parity.test.ts |
| T6's judge left without its stage text | `harness/stages/T6.judge.md` removed | stage-texts.test.ts |
| A path in `art.references` read as a bare name | `tools/art/check/game.ts` | references.test.ts |
| Every enemy asked for idle only | `tools/art/check/game.ts` | check.test.ts |
| A picture the check cannot place, ignored by the batch verdict | `tools/art/check/rules.ts` | check.test.ts |
| The same, ignored by the gate's verdict | `harness/checks/art/run.ts` | check.test.ts |
| A plant ignores the art run's plants.json | `harness/checks/art/run.ts` | check.test.ts |
| The referee off the strongest model | `harness/brief/cast.ts` | shapes.test.ts |
| A job spec with both seeds and a fixed set | `harness/cmd/job.ts` | jobs.test.ts |
| Every open ask to the lane blocks, named or not | `harness/run/asks.ts` | asks.test.ts |
| The same at the gate's call | `harness/cmd/advance.ts` | the dry run's ask test |
| `yard art check --measure` exits 1 on a failing batch | `harness/cmd/art.ts` | **no test**; jobs.test.ts "its command exits 0 on a batch that fails" now catches it (34ffb563) |

The two defects below were plants the units' tests stayed green on, because the code held them. Each fix's test was
checked the same way: the fix removed, its test fails; the fix back, it passes.

| Fix removed | Where | Caught by |
|---|---|---|
| The regate does not merge the trunk | `harness/cmd/advance.ts` | regate.test.ts, "reads the gate again on the check the trunk fixed" |
| Vibrancy with no pick left undecided at a gate | `harness/checks/art/run.ts` | check.test.ts, "fails vibrancy at a gate whose references record no picked style" |

## Defects found

1. **A regate read the lane's old checks (HA; fixed, 1fe6b221).** A lane's gate runs `yard check` from the lane's
   own tree (`gateInLane`), and the lane meets the trunk only at its stage's end. So a regate after a fix to a check
   read the same old check and failed again. DESIGN 2.6 said it gates "at the current trunk", which held only for
   fixes to a stage's end. The end's trunk merge is now one function, and the regate runs it first under the end's
   own subject. A conflict refuses the regate. Test: regate.test.ts, "reads the gate again on the check the trunk
   fixed". It fails without the merge.
2. **The style stage could end without reading its floor (HA2; fixed, 720a9c12).** The lane's `game.json` names a
   bare `delve.json`. HA2 reads a bare name in the harness's folder, where HA recorded T1's measures with no picked
   style. Vibrancy then read undecided, `run/state.ts` lists an undecided band, and `endListed` ends the stage. On a
   copy of delve's state T6 ends done, outcome listed, merged. Every stage these bands gate keeps a style,
   so at a gate that reading is now the fault `art.no-pick`, which names the file read and the fix. T6's revise text
   said such a line was an ask. It now says to name the style's file by path. Test: check.test.ts, "fails vibrancy at
   a gate whose references record no picked style". It reads undecided without the fix.
3. **Reported, not fixed: a held lane runs the harness it branched with.** A stage's job is launched in the lane
   (`launchOf`) and its gate runs there, both before the trunk is merged in at the stage's end. A fix to the harness
   reaches a running stage only by a regate (now) or by merging the trunk into the lane by hand. Whether every gate
   should run at the trunk merged in is a choice about what "gated on the code it wrote" means. It is the
   maintainer's call.

## The proof on the second game

A scratch copy, read only, of: this branch's `yard/`; the graphics lane's `yard/games/delve/game.json`,
`docs/yard/delve/` and its art run (finals, plants, the packet, the synthesis, draft-2's raw pictures), with round 2's
uncommitted work; and the trunk's `yard/runs/delve`. The gate ran as `gateInLane` runs it:
`yard check --stage T6 --game delve`. What `advance` decides was read by calling `afterGate` on a copy of the run's
state with each verdict file.

| Reading | Hue (red plus orange) | Vibrancy | Busyness | What advance does |
|---|---|---|---|---|
| HA2 as built, `game.json` as the lane has it | pass: 1.2% against T1's 15.7% (43 references) | undecided: no picked style | undecided: no accepted screens | ends T6 **listed**, floor never read |
| This head, `game.json` as the lane has it | pass, as above | **fail** `art.no-pick` | undecided | round 3, role band: "bands open: art.vibrancy-and-busyness 1 out" |
| This head, `game.json` names `docs/yard/delve/style/references.json` | pass: 1.2% against 14.2% (direction B's 23 pictures) | pass: chroma 28.3, inside 11.7 to 33.7; strong colour 72.2% against the floor of 66.7% | pass: the busiest plate 3.6% (`bg.salt.ground`) against 6.6%, 0 of 3 over | ends T6 **passed**; stage end follows |

The decided reading is about the pictures: the cast's colour and the three bare grounds. No ask blocks T6 under the
new rule. The job measures the same 31 pictures.

What no check reads: the composed screens. Round 2's referee measured the composed Salt fight at 11.9% and the Noon
Hall at 14.7% in the figure band, over the 10.55% of the busiest screen the owner accepted (F2). The gate measures
plates, not composed screens, so it passes T6 with F2 unread. That is ask T6-screens, still open.

What the maintainer sees today:

- `pnpm yard advance --game delve --regate T6 --why "..."` is refused: "T6 is running at round 2; a regate reads
  again the round a failed gate closed (round 1), before the fix round it opened is launched". Round 2 has run (its
  workflow, wf_569686a9-6b9, completed), so the plain `advance` is the way on.
- `pnpm yard advance --game delve` collects round 2's result and prints T6's job: `launch T6 r2 part 2 job
  (amend-packet): cd "<the graphics lane>/yard" && pnpm yard job T6 --game delve --round 2 --out ...`.
- Without the trunk merged into the lane, that job says "no job is defined for T6", and the gate reads the lane's old
  checks: both art bands fail "examined 0", as in round 1.

## The second game's asks

Seventeen asks, all open in the trunk's `runs/delve/asks.jsonl`. The checker may not write there. The commands are in
the last section. After them:

| Ask | To | After the commands | How |
|---|---|---|---|
| T1-story-table | harness | answered | the story checks read a game's telling and its words' folders from its manifest (HA) |
| T1-ln5-scope | harness | answered | LN5 scoped to four-dollars in rows.json (HA) |
| T1-ln4-holder | harness | answered | LN4 is a brief line carried at T2, T3 and T6 (HA) |
| T1-parity | harness | **left open** | HA's `parityTables` reads the game's table, but no check calls it: the check that marks a screen list's lines is not built |
| T1-refs | harness | answered | recorded by record.ts (HA); the game's own file is read once picked (HA2) |
| T1-clock | harness | answered | on the trunk by da35a63b; guard.ts's header corrected (HA) |
| T1-art-poses | graphics | answered | in the harness, as T6-poses |
| T2-chronology | harness | answered | a bible with no chronology reads (HA) |
| T2-stop-page | harness | answered | the stop page opens on title, hook and villain (HA) |
| T6-refs | harness | answered | the gate reads the file the manifest names, by path, in the lane (HA2); no copy in the harness's folder |
| T6-poses | harness | answered | coverage asks every pose the game's plan paints (HA2) |
| T6-partial | harness | answered | the batch fails and names each picture it cannot place, with its plant (HA2) |
| T6-strongest | harness | answered | judges, synthesis, revise and referee of T2, T6, T3 on the strongest model (HA2) |
| T6-plant | harness | answered | a plant reads the folder the art run's plants.json names (HA2); the lane writes that file |
| T6-outline | harness | left open | answered with what it needs in harness-HA2.notes.md section 7 |
| T6-screens | harness | left open | as above; it also decides which stage first holds composed screens |
| T6-finals | harness | left open | as above |

## Look ahead

Read on the scratch copy with each stage's gate, as HA2 read it. Each row matches HA2's.

| Stage | What its gate reads on delve | What is missing |
|---|---|---|
| T3 | no check registered: the session judges by hand | X4, the contract check |
| T4 | no check registered; its stage text exists (HA2) and tells it to write `bible/forks.json` | the checks for "an example a promise" and "every break caught" |
| T5 | no check registered; `yard job T5` refuses until `forks.json` exists | the play seats' texts |
| T7 | six screen checks fail "examined 0 of a least of 5": only the first game's client draws frames | X5, the client shell |
| T8 | `players.c0` advisory, passes; stop 1 opens on title, hook, villain and the one page, and finds no screens in `art-runs/yard-delve/style/print/screens/` | the lane's picked screens copied there |

## The loops

| Loop | At this head | Note |
|---|---|---|
| `pnpm game --workers 4`, first run | green, 187.7 s wall | bench before: 1.44 times slower; after: 1.55 (load 13 on 16 cores, all from outside the harness). The fast tests waited for the machine's worker lock, 8 of 8 slots held by other runs' sims; once they held slots they took 73.0 s. |
| `pnpm game --workers 4`, second run | green, 325.8 s wall | bench before 1.55, after 2.25 (budget scale capped at 2, so 180 s). The fast tests waited from the start with 0 slots, every slot held by other runs' census and frame sims; their own time was 86.8 s, the harness tests 49.8 s. |
| harness tests (in `pnpm game`) | 105 pass | the `--measure` test among them |
| stage tests | 25 pass, 50 s | |
| lanes-run tests | 8 pass, 48 s | the new regate test among them |
| machine tests | 39 pass, 41 s | |
| harness dry run | 28 pass, 330 s | |
| `yard ledger check` | ok | also a step of `pnpm game` |

`pnpm game`'s own work fits its budget: its longest step took 73 to 87 s against 90 s at ordinary load. Its wall
did not, both times, for a reason outside this branch: the shared worker lock was full. Neither run was alone on
the machine, and the other runs' sims held every slot for minutes at a time.

## Open

- The finding in Defects 3: a held lane runs the harness it branched with.
- A game's references live in `docs/yard/<game>/style/`, outside the check files (DESIGN 3.7). A later theme-phase
  stage of the graphics lane (T7) could edit the file its own bands read. Not guarded.
- HA2 went past the maintainer's note on asks. The note kept the rule ("an open ask to a lane blocks that lane's next
  stage end") and asked that the launch say which asks a stage must close. HA2 made an ask block only once a session
  names its stage with `yard ask --assign`. An ask an agent files names no stage (head.md's format has none), so it
  now blocks nothing, and the only reminder is STATUS.md's list of unowned asks. T6 does not need the change: step 2
  below closes T1-art-poses either way. Going back to the old rule, keeping HA2's launch line and brief section, is
  a change to `asksOf` and `blockingAsks` in `harness/run/asks.ts`. The maintainer's call.
- X4 (T3's contract check) and X5 (T7's client shell). T6-outline, T6-screens and T6-finals.
- T1-parity: the parity check that reads `parityTables`.

## For the second game

Run these in order. Each command is in the trunk's `yard/` folder unless it says otherwise.

1. Merge `yard-ha` into `yard-trunk` and push it. It is a fast-forward from the trunk at 99032af4.
2. Answer the asks the harness has closed:

   ```
   pnpm yard ask --game delve --answer T6-poses --by "harness HA2" --how "coverage asks each enemy for every pose the game's pose plan paints (tools/art/check/game.ts; yard/games/<id>/style/poses.json, default idle, attack, hit)"
   pnpm yard ask --game delve --answer T1-art-poses --by "harness HA2" --how "answered in the harness as T6-poses"
   pnpm yard ask --game delve --answer T6-refs --by "harness HA2" --how "the art check and the gate read the file game.json's art.references names, by its path from the repository's root, in the lane they run in (tools/art/check/game.ts referencesAt); the game names docs/yard/delve/style/references.json"
   pnpm yard ask --game delve --answer T1-refs --by "harness HA" --how "recorded by tools/art/check/record.ts as the fallback before a pick; after the pick the game's own file is read (HA2)"
   pnpm yard ask --game delve --answer T6-partial --by "harness HA2" --how "a batch holding a picture the check cannot place, or a deciding part that read nothing, fails and names each file; plant harness/plants/art/partial-read.plant.ts"
   pnpm yard ask --game delve --answer T6-strongest --by "harness HA2" --how "the judges, synthesis, revise and referee of T2, T6 and T3 run on the strongest model (harness/brief/cast.ts JUDGMENT); a shape's result names each seat's model"
   pnpm yard ask --game delve --answer T6-plant --by "harness HA2" --how "an art plant reads the folder the art run's plants.json names (harness/checks/art/run.ts plantFolder); the graphics lane writes art-runs/yard-delve/plants.json"
   pnpm yard ask --game delve --answer T1-story-table --by "harness HA" --how "the story checks read a game's telling and its words' folders from its manifest (harness/checks/story/run.ts placesOf)"
   pnpm yard ask --game delve --answer T1-ln5-scope --by "harness HA" --how "harness/ledger/rows.json scopes LN5 game:four-dollars"
   pnpm yard ask --game delve --answer T1-ln4-holder --by "harness HA" --how "LN4 is a brief line carried at T2, T3 and T6 (harness/intake/carry.json)"
   pnpm yard ask --game delve --answer T1-clock --by "harness HA" --how "answered on the trunk by da35a63b; harness/run/guard.ts's header corrected"
   pnpm yard ask --game delve --answer T2-chronology --by "harness HA" --how "a bible with no chronology reads; a dated line is the finding story.no-chronology (packages/lint/src/story/dates.ts)"
   pnpm yard ask --game delve --answer T2-stop-page --by "harness HA" --how "a stop page opens on the title, the hook and the villain, then at the theme the one page and the screens (harness/stop/story.ts, page.ts)"
   ```

   Leave T1-parity, T6-outline, T6-screens and T6-finals open. They are asks to the harness and block nothing.
3. Give the stage the trunk's harness. Its job and gate run in the lane. The merge touches none of round 2's
   uncommitted files.

   ```
   git -C "$(pnpm -s yard stage where T6 --game delve)" merge --no-ff --no-edit -m "merge(delve T6): the trunk into the lane" yard-trunk
   ```

4. Tell the stage what its next round owes. This is the harness's way, not doing the stage by hand (LN17):

   ```
   pnpm yard note --game delve --by maintainer --placed T6 "Name the style's own references by path in game.json (art.references: docs/yard/delve/style/references.json); write yard/games/delve/style/poses.json from packet section 8 and art-runs/yard-delve/plants.json ({\"art.discarded-dull\": \"style/draft-2/raw\"}); copy the picked composed screens into art-runs/yard-delve/style/print/screens/; and take round 2's referee F2 to F5 (the Salt and Noon Hall fights over the busy line, the step further, the Salt's hue resting on the card row, Wren's health)."
   ```

5. `pnpm yard advance --game delve`. It collects round 2 and prints T6's job line. Run that line as printed (it
   starts with `cd` into the lane), then `pnpm yard advance --game delve --launched T6=job`.
6. The gate fails `art.vibrancy-and-busyness` on `art.no-pick` and opens round 3 (role band). Hue passes. Launch
   round 3 as `advance` prints it. Its revise and referee run on the strongest model. Then run `advance` as usual.
   When round 3 names the file by path, the gate reads the three numbers above, and the stage ends: the trunk merged
   in, `pnpm gfx` in the lane, the trunk fast-forwarded and pushed, then T3 launches.

To end T6 today without a round 3, change the one line in the lane's `yard/games/delve/game.json` by hand before
step 5 and skip step 4. The gate then passes and T6 ends. That is a `by hand` edit of the stage's work, and the
referee's F2 stays unread.
