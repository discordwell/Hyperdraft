# Her Mark 4d, integrate: notes

Part: the integrator of stage 4, wave d (the last story wave: C1, C1p, C12, C13, K7, K8 and wave c's eight items).
Branch `yard-her-acts`, worktree `yard-her-acts`, from a85603efa (the split note; every part's work uncommitted in the
tree). Scratch: `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hm-scratch/acts-d/integrate/`.

## Progress

- 12:34 read worker.md, poteto SKILL.md, the split, the three parts' notes, wave c's report and integrate notes. 99
  tracked files changed, 13 untracked. Load 6.7. The records' dates: the trace 10:31 (engine's second record, content as
  of 08:56), the text digest 10:32, the frames 09:38 (screen's second record, 153cb73587dac0ba). Every source changed
  after 10:02 is a spec (`hub.spec.ts`) or the bible's prose (`02-story.md`): the records are on the tree's content.
- 12:35 to 12:39 commits, every changed path sorted to its unit (`integrate/split/stage.py` stages a file's
  intermediate version as base a85603efa plus chosen zero-context hunks, `drop=` leaving out added lines of a mixed
  hunk; the working tree untouched): 2971b84d6 (the words tools' ternary, ruling 15), 5fb33f908 (item 5, the Diver, with
  screen's chip and story's flood test; chips.test.ts its named-Block hunk), 5bbfe69d2 (item 3, the Rewrite; the moved
  pins in content-noir, protocol, wiki and the client), 61a9cdc83 (item 2; flags.ts and act1-leads.test.ts without C1's
  lines), ceba36158 (C1, with screen's chips.spec.ts), 2ed2e0a63 (item 4), 3e6dcfca1 (C13), ba8dbc9e0 (K7), 550af9c80
  (item 1 and C12; catalog.ts, catalog.gen.ts and the art tables their item-1 and C12 hunks), dfb4a4272 (item 5's hat),
  24817a7aa (the frames' tags and targets), 2ae88df06 (engine's records), 9a0063979 (the words table, last). No path is
  on `harness/check-files.txt` or in a hands-off folder. Before the table's commit the five words checks pass and
  `rekey.ts --dry-run` plans nothing (`integrate/words-1.log`); after it, rekey still plans nothing.
- 12:39 `trace.ts --write --workers 2` started (the re-record). 12:39 to 12:46 `pnpm game --workers 2` beside it (load 13
  to 22): 37 of 38 steps in 371.6 s; the red step is the harness tests' `harness/test/fights.test.ts:48`
  (`fights.harder-pays` on four-dollars), engine's listed reading: since item 2 named nine exhibits, the sim's pay model
  (`packages/sim/src/fight-pay.ts payOf`) counts each as a named thing a plain fight pays, and four elites (The School
  on Cable Street, Twelve Dollars and a Watch, Benny's Envelope, Pour Night) no longer out-pay every plain fight of
  their act. Her Mark's receipt shows no flag (`client/src/run/Reward.tsx`): an exhibit is met in the Casebook and on
  the Ball's tile, not on the reward screen. Not changed here (guarded test, a design call): listed. The story check
  tests pass (50, 1 skipped); fast tests 4,960 pass.
- 12:42 scratch worktrees `integrate/wt` (the head, for plants) and later `integrate/wt-base` (a85603efa, the base for
  the story checks): sparse (`yard`, `docs`), `pnpm install --offline --frozen-lockfile` (1 s). `loops/frames.jsonl`
  copied into wt (ignored by git).
- 12:47 to 12:53 plants (`integrate/plants/run.py`, `make.py` writes plants.json; baseline.py ran each command
  unplanted first: all pass; the words tools' tests take `--config tools/words/vitest.config.ts`, which pnpm game does
  not run). 39 plants: 35 caught at once, 4 green:
  - Dot at 0.04 in the Roofs' last beat (screen's finding by eye): the step-out test read 0.04 as behind him (left of
    every spot). Added: she never stands between Augie and a step's subject (939d8aaff); replanted, caught.
  - The bible healing 80% on Hard, and its cufflink paying 15: nothing held the bible's numbers to the content. Added
    `games/four-dollars/test/bible.test.ts` (in pnpm game's fast tests; b2dc76fae); replanted, both caught.
  - joe_named's meaning changed under the text digest: the digest's sample never closes Clean Hands, so the plant
    missed its sample (not a missing test; the trace's digests carry the content hash). Replanted on ragman_paying,
    which both sampled runs pass on Act 1's day 9: caught.
  Story-check plants: Gorski's own figure back (one-face-one-person lists "Matt Gorski keeps 2 looks") and Pocket the
  cufflink paying nothing (optional-step-pays lists it): both caught. Worktree clean after each (but the two new tests
  copied in).
- 12:54 story checks, head and base (`--stage T2` and the two gates outside it, `--runs` into scratch;
  `integrate/cmp-checks.py`, `cmp-checks-1.txt`).
- 12:55 `pnpm game:frames --workers 2`: "unchanged game (cee962d339a3bfc0); from the cache": screen's 09:38 record is
  the record of this content. The wiki's coverage baseline: unchanged (172 of 193, none newly covered).
- 12:56 `pnpm gfx --workers 2` (port 4883, YARD_ART_OUT B-frozen-words3, browser lock) started.
- 13:08 the trace re-recorded: 101 items in 1,725.5 s on 2 workers, byte-identical to engine's record (2ae88df06):
  every item's play and digest. Against the base (a85603efa): 23 kept, 78 moved (engine's attribution stands). The text
  digest's sample re-recorded (9.9 s): its header's commit only.
- 13:10 pnpm gfx's frames pass (250.8 s): 408 frames, 852 pictures, 22 failing, the same 22 screen found (each a base
  class; none at a screen this wave changed). Item 6, `gfx/known.ts`: `integrate/known/candidates.ts` matched every
  entry's check and words, its `where` set aside, against the report's findings; each candidate looked at. Kept and
  re-keyed: the Bag Man's Bouncer (`run/newcomer/regular/1056017/487`, its twin entry folded in) and the told Pale
  Crawler under Augie's coat in Act 3's coal cellar (`run/expert/regular/1056003/424`). Not re-keyed: the Lamplighter's
  Round's crowded row (789) against the wine cellar's entries (another case), the house's Guest (564) against the
  Spur's (a retired case). 38 cut (`integrate/known/removed.txt`), 7 untouched. 2e01bd266.
- Looked at: the ending's doorstep at 1024 (Ida's and Dot's lines beside their faces), the Roofs' last beat (Dot a step
  upstage, clear of Augie's lunge), Sluice Gate Nine (the hat at the gate's foot, small).
- 13:27 `pnpm gfx` done (1,854.9 s, load to 82): typecheck, unit tests, build, facts (2,040 pages, 0 mismatches, 22
  of 22 plants), drawn (21) pass; frames 22 failing, the base's classes. Browser lock released, port 4883 closed.
- 13:30 `pnpm gfx:input` (155.6 s): the resize sweep fails on the map's pin jump (wave c's class) and the fight (the
  record's first three-enemy turn start is now the Ball's beat 2; the third fighter's chips step 50 to 56 px where the
  window explains 48 to 49); the scry sweep passes; 3 plants caught. 13:31 the input specs on their own (10.5 min, load
  38): 250 passed, 2 failed, 2 skipped: `scry.spec.ts:251` ("1" then "2" read as 2 under load; passes alone) and
  `notes.spec.ts:129` at 1024 (alone too: the base's note placement at the Ball's beat 2).
- 13:41 `pnpm typecheck`: every project but `games/delve/client` (the trunk's). `pnpm gfx --id` the two re-keyed frames:
  both read as known, green (80.7 s).
- 13:42 to 13:53 `pnpm game --workers 2` at the head (load 32 to 61): 37 of 38 in 524.8 s; the loop ran three timeouts
  again alone (each passed); `owner-runs.test.ts` timed out at 60 s and passes alone (50.6 s); the red step is
  `fights.test.ts:48` as before. 72be62903 (the text digest's header).
- 13:55 the words tools run twice (census, sections, rekey, join, bible): no file changed either time; the five checks
  pass, rekey plans nothing (3,077 rows, 2,330 entries); every `plan:` entry is `new: null`, 7 `new:` lines wait on
  pictures. The words tools' tests: 79 pass.
- 13:58 report written (`her-mark-4d.md`).
