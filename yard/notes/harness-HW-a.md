# Harness HW, builder A: the runner

The owner wants to one-shot these games (BRIEF 5.27), and a stage stopped by a gap in the harness is unblocked in the
harness (5.18, 5.20). Builder A's part: the runner never spends a round a lane cannot use, says what a long measure is
doing, and carries every referee finding somewhere. Branch `yard-hw-a`; log `yard/notes/harness-HW-a.notes.md`; plan
`yard/notes/harness-HW-plan.md`. The trunk was merged at `e84eb7c2c` (`34f9db578`).

## What was built, item by item

| Item | What | Commit |
|---|---|---|
| 1. HW-1, a band that waits on the harness | An open item may name a failed band beside its asks to the harness (`placeOpen.onHarness`). A failed band whose every item is such, with no item of the lane's own, holds the stage at its gate (`ASKS_HOLD`, `StageState.waitsOn`): no round opened or counted. `advance`, STATUS.md ("Waits on: the harness: <asks> (<bands>)") and the stop page say which asks and how they are answered. The first advance after the last ask closes reads the gate again at the trunk, by itself, with no round spent. A band with a fault of the lane's own still opens its round, for that band alone. `--regate` now gives back a band round as it gives back a fix round. The brief says an item may name both. | `76dedcd2b`, `7e8599370` |
| 2. HW-3, a several stage ends by its referee | A referee's `found` item is `{ what, worst, of: "gate" \| "tuning" \| "owner", stage? }` (`run/referee.ts`), read from the result's `agents`, never its prose. `gate`: `shapes/several.js` gains Fix (a `fixer` seat, duty `gate-fixer`, in the lane, a test where one can hold it) and Confirm (a second reader whose `open` is the round's `open`); a result without `gateTaken` (launched before) has its gate findings read as open items, so a look round takes them. `tuning`: at the stage's end a late note placed at the named stage, once. `owner`: asked on the next stop page among its questions, default "as read". A tuning finding with no stage, the stage itself, or a stage already done: not carried, a `referee` journal row says why, and the stop page asks it. The judge line prints the three lists. | `734c5ce8f`, `5aa7ac133` |
| 3. HW-2b, long measures run as a job and say where they are | `run/progress.ts` reads builder B's progress file (path agreed in both notes files: `--progress`, else `--out` with `.progress.json`). `yard job` writes `<chunks>/progress.json` naming its chunks' tool files. A gate whose checks read a long measure (`jobs/gate.ts GATE_MEASURES`: strength, tiers, player cause, census before growth, boss, fight ends) starts them as `yard job <stage> --spec` in the lane (`MEASURES_HOLD`, plan and chunks under the ignored `runs/<g>/jobs/<s>/r<n>/gate/`), returns at once, and says what it waits on; its checks run at the first advance after the job's process is gone. STATUS.md ("## Measures running"), `yard status` and `yard wait` print each measure's count, its oldest running chunk with arm, seeds and age, and a stuck chunk with the command that plays it alone. `yard wait` exits 3 on a chunk newly named stuck. A measure stopped past its hard bound (`lab.chunk-stuck`) halts the run naming the chunk (`STUCK_HOLD`), no round. | `da7b6019b`, `7e8599370` |
| 4. HW-5, a harness test's failure holds the stage | `stage.ts failingTests` reads `pnpm game`'s failed sections; a failing test outside the game's folders and its lanes' paths, whose failure names no folder of the game, is `harness.test-failing`: the end holds (`TEST_HOLD`), the halt names each test and the regate, no round. `apply.test.ts` reads each stage's carried lines from the ledger and carry.json; the derivation equals the hand-pinned G4 and W1 lists at the merge's head. | `5849f00ef` |
| 5. `yard new`'s proof under load | What the loop already does: `rerunTimeouts` runs again alone a vitest step whose every failure is a timeout. What was missing: a step that fails otherwise under load stood failed, and the proof ran the loop once. Now the proof runs `pnpm game --rerun-failed-alone` (`steps.ts rerunFailures`: every failed step's files alone, on one worker), and its evidence names the load it began at and each step that passed only alone. | `50c9ffd14` |
| 6a. HW-intake | `intake/rules.ts`: an instruction with no gate kind and a guideline are held as made by the seats of the stages that decide them (`none`, proxy from `readersOf`, the rule told to those stages' briefs with the owner's words); a verdict is asked again at each stop (`stop:Questions`). Only a row a measure reads waits on a check. The ledger's `judge:` holder takes `| told:<line>`. DESIGN 1.5's table says so. The 17 rows are bound by the commands below (run on scratch copies: each rebinds; the ledger check is ok; harness-pending falls from 59 to 42). | `2716fb1db` |
| 6b. HV-NH7a | Each launch records its round in the lane's record by this machine's clock; at the end a process in the lane older than the round is foreign (its kill line, `PROCESS_HOLD`, no round), never the round's own fault. | `610c64267` |
| HW-7, A's part | T2's synthesis and revision search each proposed name with C's `names.py` and record what the game does with it. | `476824a76` |

Each defect's test, red on the code before and green after: `harness/test/lanes-run/asks-hold.test.ts` (round 2 opened),
`lanes-run/referee.test.ts` (T2 closed at round 1 with nothing carried), `lanes-run/gate-measures.test.ts` (the check ran
in line), `lanes-run/foreign-test.test.ts` (a fix round), `lanes-run/process-round.test.ts` (a premise round),
`loops/steps.test.ts` and `harness/test/new-proof.test.ts` (an assertion failure stood failed), and the unit tests in
`open-asks.test.ts`, `progress.test.ts`, `brief/test/shapes.test.ts`, `intake/test/{intake,bind}.test.ts`.

## Each ask answered, in one sentence (the session runs these from the trunk's `yard/` after the merge)

First the 17 binds (each `--carry` keeps the stages the row is told to now):

- `pnpm yard note --game last-train --bind LN209 --held "judge:the session at T0, T6's referee, G1's art lookers and G3's art lookers read their stage's result against it, row by row | told:This session builds the whole game, its pictures and screens included." --carry T0,T6,G1,G3`
- `pnpm yard note --game last-train --bind LN210 --held "judge:T1's verifier, T2's referee, T6's referee, T7's lookers, A4's fixer, G1's art lookers and W1's lookers read their stage's result against it, row by row | told:The hero is a cow who died in a slaughterhouse, went to Cow Hell, stole a train there and is escaping Cow Hell on it." --carry T1,T2,T6,T7,A4,G1,W1`
- `pnpm yard note --game last-train --bind LN211 --held "judge:T2's referee, T4's verifier, T7's lookers, A3's fixer, A4's fixer, F5's lookers and W1's lookers read their stage's result against it, row by row | told:The game's names and lines are full of cow puns." --carry T2,T4,T7,A3,A4,F5,W1`
- `pnpm yard note --game last-train --bind LN219 --held "judge:T3's referee, T4's verifier, A4's fixer and G1's art lookers read their stage's result against it, row by row | told:Enemies act on the train itself: they board it, attack particular carriages, damage the track ahead or race alongside." --carry T3,T4,A4,G1`
- `pnpm yard note --game last-train --bind LN220 --held "judge:T2's referee, T3's referee, A4's fixer, F1's lookers, G1's art lookers and G3's art lookers read their stage's result against it, row by row | told:The three bosses are a rival train that steals the rearmost carriage, a moving factory city that makes ever more dangerous enemies, and the Devil himself riding beside the train." --carry T2,T3,A4,F1,G1,G3`
- `pnpm yard note --game last-train --bind LN221 --held "judge:T6's referee, T7's lookers, G1's art lookers, G2's lookers, G3's art lookers and G4's lookers read their stage's result against it, row by row | told:The look is supernatural Western meeting industrial Gothic, with the whole train drawn side-on and moving through the underworld." --carry T6,T7,G1,G2,G3,G4`
- `pnpm yard note --game last-train --bind LN225 --held "stop:Questions"`
- `pnpm yard note --game only-skating --bind LN257 --held "judge:the session at T0 reads its stage's result against it | told:A sixth game is built." --carry T0`
- `pnpm yard note --game only-skating --bind LN258 --held "judge:T1's verifier, T2's referee, T6's referee and T3's referee read their stage's result against it, row by row | told:The game is set in the grim dark far future, and what the player does there is skate." --carry T1,T2,T6,T3`
- `pnpm yard note --game only-skating --bind LN259 --held "judge:T1's verifier, T2's referee and T3's referee read their stage's result against it, row by row | told:The Imperial Guard is after the skater, and what it wants is the skater's loot." --carry T1,T2,T3`
- `pnpm yard note --game only-skating --bind LN260 --held "judge:T1's verifier, T2's referee and T3's referee read their stage's result against it, row by row | told:The Orks are after the skater, and what they want is to eat the skater." --carry T1,T2,T3`
- `pnpm yard note --game only-skating --bind LN261 --held "judge:T1's verifier, T2's referee and T3's referee read their stage's result against it, row by row | told:Trazyn is against the skater, and what he wants is the skater off ground he counts as his; it is not a literal lawn." --carry T1,T2,T3`
- `pnpm yard note --game only-skating --bind LN265 --held "stop:Questions"`
- `pnpm yard note --game only-skating --bind LN267 --held "judge:T1's verifier, T6's referee, T7's lookers, G1's art lookers and G3's art lookers read their stage's result against it, row by row | told:The style's finish is that of the fan film Astartes: its weight, grit and cinematic light, on the game's own designs." --carry T1,T6,T7,G1,G3`
- `pnpm yard note --game only-skating --bind LN269 --held "judge:T1's verifier, T2's referee, T6's referee, T7's lookers, G1's art lookers and G3's art lookers read their stage's result against it, row by row | told:The game's parties are the well-understood tropes of the grim dark far future (armoured knights of a fanatic empire, its conscript infantry, skeletal metal undead, green brutes and dark gods who sell power), each drawn so a player knows the trope at a glance, in a design that is the game's own." --carry T1,T2,T6,T7,G1,G3`
- `pnpm yard note --game only-skating --bind LN271 --held "judge:T1's verifier, T6's referee, T7's lookers, G1's art lookers and G3's art lookers read their stage's result against it, row by row | told:The owner allows the style to be the 1980s one rather than the modern one, built as a style candidate drawn from the punk-gothic science-fiction illustration of 1980s Britain and its skate-zine ink, shown beside the fan-film finish at the style stage, with no Games Workshop picture or design copied." --carry T1,T6,T7,G1,G3`
- `pnpm yard note --game only-skating --bind LN273 --held "judge:T1's verifier, T2's referee, T3's referee, A3's fixer and A4's fixer read their stage's result against it, row by row | told:The game holds many factions, as many parties after the skater as it can carry, each with its own want and each the game's own on a well-understood trope of the grim dark far future, with none of Warhammer 40,000's own factions taken." --carry T1,T2,T3,A3,A4`

Then:

- `pnpm yard ask --game last-train --answer T1-loop-w1-ln238 --by "harness HW" --how "harness HW-a (5849f00ef): harness/intake/test/apply.test.ts reads each stage's carried brief lines from the ledger and carry.json, never a list pinned by hand, and a stage end whose loop fails only on tests that are not the game's holds the stage naming each test, with no round (run/stage.ts harness.test-failing, TEST_HOLD)"`
- For each of last-train's LN209-, LN210-, LN211-, LN219-, LN220-, LN221-holder and only-skating's LN257-, LN258-, LN259-, LN260-, LN261-, LN267-, LN269-, LN271-, LN273-holder: `pnpm yard ask --game <game> --answer <id> --by "harness HW" --how "harness HW-a (2716fb1db): intake holds a row no measure reads by the seats of the stages that decide it, told to their briefs with the owner's words, and names no census check after it; the row is bound so (judge holder, its told line carried to the stages it bears on)"`.
- For last-train's LN225-holder and only-skating's LN265-holder: `pnpm yard ask --game <game> --answer <id> --by "harness HW" --how "harness HW-a (2716fb1db): a verdict is asked again at each stop, its default 'it still is' (stop/read.ts verdictQuestions), and the row is bound to the stop page's Questions; no band anchored on it is a check any unit writes"`.

Gaps that are no ask, answered by commit above: HW-1, HW-2b, HW-3, HW-5, HW-intake, HV-NH7a, item 5.

Not answered: **HV-NH5 (HU-NH9b)**, a recorded log of another build played on its own build. Left: the reading of
fights that cannot end (`checks/fights/every-fight-ends.check.ts`, builder B's) groups recorded logs by the build their
header names and reads each group with `run/on-build.ts onBuild`, a `BuildReader` running that build's `sim:ends
--recorded`; and the protocol replay takes a client's header (C's). `run/on-build.ts` already does this for the owner's
runs on the stop page.

## For the checker: other builders' files

- `harness/intake/test/apply.test.ts`: C's notes say C binds LN294 to `screen.money-always-shown` and pins G4's list
  with it. Take mine: the list is derived, so LN294 leaves G4's brief list by itself once G4's checks print it.
- Builder B's in-gate fight readings (`checks/fights/run.ts`, `fight-ends-read.ts`) pass no progress file; the runner
  reads every `runs/<g>/lab/*.progress.json` anyway, so nothing is needed for status. Their measures made in line are
  now made by the gate's job first (`jobs/gate.ts GATE_MEASURES` lists each check's measures from their own calls: a
  check that comes to make another measure is added there).
- The referee's `of` and `stage` are asked by the generic brief (`brief/generate.ts`), so `T3.*.md` (B) and
  `T6.*.md` (C) need no line; add one only if a stage's referee should name a particular stage.
- C's T6-screen-readings asks `harness/cmd/art.ts` to print each screen's readings before a game has an accepted line:
  not done here.

## The first game

Nothing of it moved: this branch's own commits change `yard/harness`, `yard/loops` (an opt-in flag) and DESIGN 1.5
alone; no file of core, sim, protocol, players, content-noir or `games/four-dollars` changed, so its trace and its text
digest are the trunk's.

## Not built

HV-NH5 (above). T6-screen-readings' printing in `cmd/art.ts`. A tool of the session's (`missing.ts`, `one.ts`,
`trace.ts`) is builder B's `pnpm discover:chunks status|missing|one` and sim's `--watch`; the runner prints its replay
command. A pre-existing leak, one line: a stage job's plan (`results/<s>/r<n>/p<k>.job.json`) is tracked with this
machine's absolute paths (the account's home folder) in the public repository; the gate job's plan lives under the
ignored `jobs/`.

## Suites at this head (at most two workers, the machine shared with the live runs)

- `pnpm typecheck`: 42 projects clean (this worktree is sparse; delve's client imports
  `art-runs/yard-delve/final/voxel/manifest.json`, so that folder was added to its cones first).
- `pnpm yard ledger check`: ok.
- `harness/test` 568 of 568; `harness/brief/test` passed; `harness/intake/test` passed; `harness/test/stage` 81 of 81;
  `harness/test/dryrun` 43 of 43 (1,343 s, one worker); `loops/steps.test.ts` 7 of 7.
- `harness/test/lanes-run` 43 of 44: `gate-records.test.ts` passed its 300 s limit while the dry run held the machine's
  worker lock (its stage end's loop waits on it), passed alone in 243 s then, and in 3.9 s once the dry run had ended;
  at the branch's base, the same 3.95 s. A wait on the lock, not this change.

## What each live game's session does at the merge

- **The third game (beast), T5 first.** It stands at round 7, a band round opened by round 6's gate, not launched. Its
  round-6 items name no band (they could not, before HW-1), so the hold cannot read them; once builder B's answers of
  T5-count-money and T5-noise-order are filed (B's report gives the lines), give the band round back and read round
  6's gate again at the trunk:
  1. `pnpm yard ask --game beast --answer T5-count-money ...` and `... T5-noise-order ...` (B's lines).
  2. `pnpm yard advance --game beast --regate T5 --why "the counts reading reads the money a step pays and plays a reader after the cards that raise it (asks T5-count-money, T5-noise-order; harness HW-b)"`. Its measures run first as a job in the lane; the line says so.
  3. `pnpm yard wait --game beast` in the background, then `pnpm yard advance --game beast` when it exits.
  If content.counts-explained passes, round 6's two counts items (their asks now answered) open one look round, whose
  fixer confirms the band; the items still waiting on T5-search-order and the rest stay listed, and the three untrusted
  bands are listed as before. If the band still fails, a band round follows, its items now able to name the band beside
  a harness ask.
- **The fourth game (last-train)**, T4 running: its next several stage (A3) mends its referee's gate findings in the
  round; its closed T2's and T6's referee findings were carried by hand already (LN275 to LN279). Its rows bound by
  the commands above.
- **The sixth game (only-skating)**, T6 running with the old several shape: its referee's findings of the gate are read
  at its gate as open items, so a look round takes them, rather than closing with them unfixed; its rows bound above.
- **The second game (delve)**, A3 gating: its next gate's long measures run as a job (`pnpm yard wait --game delve`).
