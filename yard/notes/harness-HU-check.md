# HU check: the independent check of harness unit HU, and its merge (2026-12-11)

The owner (BRIEF 5.27): "ultimately what I want to do is be able to one-shot these roguelikes." This seat built none of
HU-a, HU-b or HU-c. It merged them on `yard-hu-a`, made the changes each left for the checker, fixed the defects it
found (each with a test, red before and green after), and read each of the ten items on the fixture games and on
scratch copies of the live games, read only. The unit's report is `yard/notes/harness-HU.md`. The log, with each theory
written before its run: `yard/notes/hu-check.notes.md`. Scratch: `yard-hu-scratch/check/` (`tools/`, the pages in
`page/`).

## The merge

- `3110890dc` merged `origin/yard-hu-b`, `55ea6539f` merged `origin/yard-hu-c`. `origin/yard-trunk` (`ea07c502e`, the
  second game's G1 round 1 and its run records) was already in both. One conflict each, the ledger's rows: both sides
  added rows after `B5.29-fights-end`. Resolved by a union (every row of one side, the other side's own rows placed
  after the row they follow; scratch `tools/union-rows.mjs`): B's five rows, C's one, A's one. LN138 and LN139 differ
  between A's trunk merge and B's later one; the trunk's later text is kept. No row was bound twice; no other row was
  touched. `pnpm typecheck` clean and `pnpm yard ledger check` ok at the merge.
- `4a88c0fd2` merged `origin/yard-trunk` again at `ebae1145c` (BRIEF 5.32, rows LN152 to LN154, the third game's
  records, and the session's own mend of `screen.truth` and `screen.harder-way`, `5a5714a0c`). One conflict,
  `truth.check.ts`: the session had made the moment mend I made (defect 1) in nearly the same words; the trunk's text is
  kept, my test beside its `truth-moment.test.ts`. The trunk did not move again before the end.

## What each builder left for the checker, and what was done

| Asked by | What | Done |
|---|---|---|
| A | `screen.truth` held a frame at a step's moment to the step's last numbers (`truthProblems`) | `00eeb5a23` (defect 1 below) |
| A | `launch()` takes the machine's browser slot | `e041216a8`: `openInSlot` in `packages/lock` holds one slot while any browser the process opened is open, gives it back when the last disconnects or fails to start, takes none under a covering job; `launch()` uses it |
| A | WORDS.md's long speech; DESIGN.md 1.3 and 2.4 | `e0f14fac2` |
| A | the shared files (targets, rows, check-files, the stop group) | merged as written |
| B | the text game: a day gone straight on, a junk card's `says` | `2601bfecf`: each said only where the content states it |
| B | the text game: the board's `ahead`, a lead's `harder` mark | not done: neither has a game word yet, and the first game's text must not move; listed under "Not held" |
| B | the shell: `GamePageFacts.ahead`, drawn on the run page | `490fdaaaa` (defect 3 below) |
| B | the shell: `FactsTable.scenes` states an act's closing and opening | not needed in the shell: a game's `FactsTable.scenes` already returns any scene from the observation; the template's pack has one act. A game of several acts states its seams in its own client |
| B | the scaffold: `oneWay: "on"` and a plain lead beside its harder fight | `83f528156` (defect 2 below) |
| B | `screen.words-at-rest-fight` names `content.card-words` | `d2f2511ad`, `words-cause.test.ts` (red before) |
| B, C | the ledger rows | merged as written (`B5.21-one-way-board`, `B5.24-harder-offered`, `B5.21-card-words`, `B5.14-seam-shown`, `B5.29-wins-through`, `B5.29-growth-use`, `B5.4-tip-every-control`; A's `B5.4-stop-page`) |
| C | `yard art check` reads a batch with the kept finals | `6c4e7b70b`, `art-kept.test.ts` |
| C | core lines for asks answered in part (the map's money and relic words, `leaveRelic`, `StatusDef.onOff`, `CaseDef.told`, `ActDef` for a map, a card's amount now, an offer's terms, the forecast's reason, `MapView.hiddenKinds`) | not done: each is a feature of the core, not a defect; B built `HERO`, `EndTurnPayloads.name`, `run.carried` and the cold open among them; the rest are listed as not answered |

## Defects this seat found and fixed

Each with its test, red before and green after (read red by restoring the file's old text, or by construction).

1. **The third game's regate failed `screen.truth` on frames held at a step's moment** (`00eeb5a23`; the live session
   made the same mend on the trunk at 22:17 for ask T7-moment-truth-gate, `5a5714a0c`, and the last merge keeps the
   trunk's text, my test beside its own). The task's gap 6 read it as a stale record; builder A found the record fresh
   and the cause elsewhere, and I reproduced it on the third game's own facts (its graphics lane, read only, the fight
   frames copied to scratch): the check the gate reads held 50 of 125 moment pages to the step's last numbers ("the
   intent of e1 holds 10 and draws 6" on `burst`, the regate's own fault) and failed none of the 270 pages at rest.
   HT's T7-moment-truth mend reached the frames pass's own list (`gfx/run.ts frameProblems`) and not
   `truth.check.ts`. Now a moment page is counted and read at its step's end, as the frames pass reads it: no fault on
   those 395 pages. Test: `truth.test.ts`.
2. **Every new game would have failed T4's gate first** (`83f528156`). B's `content.board-ways` gates from T4, and the
   scaffold's pack, which `yard new` copies into every new game, failed it: 50 of 80 boards with one way and nothing
   else, its elite never beside a plain fight. My first mend (two pool leads to the cold open's fight) still failed: a
   lead to a case already closed is never dealt (core `leads.ts drawLead`). The pack now states `oneWay: "on"` and deals
   two plain leads, each to a fight of its own: 60 boards, none with one way, the elite beside a plain fight. Test:
   `board-ways.test.ts` (the pack as written passes; as it stood, fails).
3. **No lane could state what lies ahead** (`490fdaaaa`). B's `screen.map-shows-ahead` fails a lead board's run page
   with two ways or more that declares no `ahead` (T7, G2, G4, J1, F1, F6), and the shell had no field to declare it
   in: every game drawn from the template, and the second game, would have failed on a fact no lane could give. The
   shell carries it now (`page.ts AheadFacts`, `GamePageFacts.ahead`, `game.ts RunLayer.ahead`, handed over on the run
   page), and the template's run page draws each day ahead by glyph, day and name. Test: `ahead.test.tsx`; in the
   browser, item 8.
4. **A screen stage would have been held on content only A4 writes** (`6be978629`). B's `screen.seam-unshown` failed
   the screen gates on an act that ends with no scene. That is content, held from T5 by `content.act-seams`; a new game
   meets it there first, but the second game passed T5 before the check existed, and its G2 (graphics, after A1, before
   A4) would have failed on work no graphics lane can do: gap 4's own class. The screen check now names each bare seam
   and `content.act-seams` in its evidence and does not fail on it; the content check's own plant holds the rule.
   (The second game's A1 has since written both its seams: its lane's content passes `content.act-seams`.) Test:
   `scene-shown.test.ts`.
5. **A stop page's first screen named a workshop number** (`51e8cf2ba`). The second game's stop 1, written again from
   its run after G1, put "Promise 34 as worded fails for the cairn road and the mason" fifth on the first screen: the
   plan's own numbering. `PLAIN.ids` now folds an item that names a workshop thing by its number (promise 34, rule 120,
   finding 5, probe 3); a game's own numbered words (Lake Eel 1, day 3, act 2) stay. Test: `first.test.ts`.
6. **The template stopped every graphics loop once a run met days off on two kinds of row** (`6818dc30c`; found in the
   browser, item 8). The frames pass throws on a frame id met twice, and the template scripted rest, fence and study
   from every new kind of board row with days off; the scaffold's pack, once it dealt plain leads beside its days off
   (defect 2), met two such rows. Each day off is now scripted once. Test: `frames.test.tsx`.
7. **The template's own run page failed `screen.harder-way`** (`d5e66a8d2`; found in the browser, item 8). Once the
   pack offered its elite beside a plain fight, the elite's cell said "A hard fight" and nothing of the game's word for
   an elite or what it pays: 20 faults, and every game made from the template would have failed its slice's first gate
   on them. The cell's tooltip title now carries `Words.eliteLead` and the lead's reward; the fixture's screen gates
   pass in the browser. Test: `ahead.test.tsx`.

Three tests the scaffold's new pack moved, and why: `fights.test.ts` (the stub's elite now out-pays three plain fights,
not one), `harder-way.test.ts` (its one-way case takes the pack's `oneWay` out to read the content's case) and
`core/test/run/one-way.test.ts` (its fixture takes the pack's pool and rule out, so its boards still force days).

## The ten items

Each theory was written in the log before its run; where I was wrong is said.

### 1. The stop (`tools/item1-plant.test.ts`; the dry run)

- **The dry run to stop 1** (`harness/test/dryrun/stop-play.test.ts`, in the suite at the merged head, 43 of 43): T7's
  end records the copy at its merge commit, the page names the command and the address, and the real `yard play`
  started from the sparse trunk (cones `yard`, `docs/yard`, no art) serves the game and its picture.
- **My own planted client** imports two files no builder's test plants: a palette under `tools/` and a font under
  `fonts/`. `clientImports` finds both missing from the trunk's cones; `yard play --build` refuses with "it imports
  fonts/game, tools/palette, which this checkout's cones do not hold. `git sparse-checkout add fonts/game tools/palette`
  adds them"; T7's end, the stage before the stop, merges and says "the play copy for stop 1 is not built: the graphics
  lane lacks fonts/game, tools/palette". Found before the stop, by name. My theory (the copy built in the lane) was
  wrong: a graphics lane holds only the lanes' paths and the game's art run (`game-lanes.ts conesOf`), so a client that
  imports anything else builds nowhere; its own T7 loops would have failed first. Listed under "Not held".
- **The second game's stop page**, written from the trunk's run folder (copied to scratch, read only), with the
  graphics lane's recorded frames as its pictures: `page/delve-1.html`, screenshot `page/delve-1-first.png`. Read as
  the owner: the play line is one sentence ("In yard/, run pnpm yard play --game delve, then open
  http://127.0.0.1:4840/"), with "Built from the slice as it passed on 12 December." under it; he could play within a
  minute once a copy exists (the trunk has none for delve's stop 1, which he has already left). Six pictures, two lines
  of what changed ("Since you last looked, on 12 December, the cast and pilot was done for the first time." "Of your 42
  notes, 30 are in the build and 12 wait for a later stage."), five worst open, "Nothing waits on your answer." First
  screen: 268 words, then 262 after defect 5, whose fifth item, "Promise 34 as worded ...", needed the plan's numbering
  to be understood. No line left needs a check's or an ask's name; two still carry workshop words a person would not
  say cold ("every whole-run measure holds a road's card"), and the stop's standing is the lone tag "left". The third
  game's stop 1, written the same way: 285 words of 300; its one question to decide (the licence) carries
  "licence.md section 4" and "(forks F1, F2)": a decide line is not made plain nor trimmed.

### 2. The shrink (`tools/item2-plant.test.ts`, in the dry run)

My plant: the gameplay lane's T4 writes a content table of 60 lines, and T5's first round cuts it to 5. First as
`table.json`: not caught at all, T5 merged; P11 reads source files only (`guard.ts SOURCE` has no `.json`): I was
wrong that any tracked file counts. As `table.ts`: the round's checkpoint says it as it commits ("... shrank from 60 to
5 lines with no stated reason (P11); `pnpm yard stage checkpoint T5 --game probe --unit reasons --path ...
--shrinks ...="<why it shrank>"` states one"); at the end the gate holds ("T5's checks passed, and its end asks only
for what one line states, so no round is opened"), T5 stays at round 1 gating; the line run with a reason, the next
advance merges round 1 and opens no round 2. Stated in the round's result, the stage ends at once.

### 3. The regate (`tools/item3-plant.test.ts`)

My plant, at J1: a whole-game record and a resize sweep each stamped by other code. The gate makes the whole-game
record again ("not this tree's (it was made by other code (yard/loops/whole.ts and what it imports: 0123456789ab, now
ffb329e6f1af))", then "made again"); the sweep, whose step fails twice, is left unread with why; `afterGate` holds J1 at
round 1 with no fix round, and its halt names the record and the command, never `screen.resize-sweep`. On the third
game's real facts the regate's fault was no stale record: defect 1.

### 4. Content before screens (`tools/item4-plant.test.ts`, on the stub)

- A harder fight that pays nothing a word could draw (`elitePaysPlain`): `fights.harder-pays` fails ("Scaffold Pair
  (act 1): spendable gold 15, card choices 1; out-pays 0 of 3 plain fights"), and it gates T5; `screen.harder-way` on
  the marked page fails with "... pays nothing beyond a plain way that a word could draw: the content's, which
  fights.harder-pays holds at T5".
- A board with one way (`content.one-way-day`, `oneWay` taken out): `content.board-ways` fails (80 of 80 boards), and
  it gates T4 and T5; `screen.harder-way` on a page with one way and nothing else legal fails with "a page with one
  choice, which the run's own board offers (the content's: content.board-ways, held at T4 and T5)", its fix naming
  `oneWay: "on"`. As said. B's history read (delve's content before T7 r10 fails both at T5) is B's; not run again.

### 5. A day with one way (`tools/item5-text.ts`)

The text game on the scaffold's pack, the greedy player, 10 runs a difficulty: as written (`oneWay: "on"`), 73 boards
shown, none lists one action, 7 days gone straight on, each said ("“Scaffold elite” cannot wait past today: you go
straight to it."); with `oneWay` taken out, 80 boards, 7 list one action ("Today you can only follow Scaffold elite: on
Hard the act's first elite lead must be followed by day 4."). The fixture: `content.board-ways` passes the pack, 60
boards. The first game's play: its content states no `oneWay`; the trace gate at the merge reads 101 items, 0 differ.

### 6. The golden rule (`tools/item6-read.ts`, the facts read in place)

- The fixture: the plant `screen.ahead-unshown` fails; in the browser (item 8) the frame fixture's 10 lead-board run
  pages with two ways or more each declare and draw what lies ahead, and pass. A set with no run page that offers a
  choice fails `screen.ahead-unrecorded` (B's tests).
- What the three games read today: the first game (its own client's facts in the tuning lane, 408 frames) fails
  `screen.ahead-undeclared` on 135 lead-board run pages, and runs no harness stage; the second game (its graphics
  lane's facts from G1, build `0e2eb4d0e3a3`) fails it on 5 pages, one frame at every size, but its A1 lane has since
  put the run on a map (`content.map`), so its G2 reads the map's rule and its client must draw the map; the third game,
  70 run pages, each declaring its map: no fault.

### 7. Long fights from recorded runs

The gate itself, end to end, on the third game as the trunk holds it (this tree's `games/beast` equals the trunk's), its
run folder a scratch copy of the trunk's (`pnpm yard check --check fights.every-fight-ends --game beast --workers 1
--runs <scratch>`; 74 minutes on one worker). Theory: fails naming the walk, Cell Nine its fight 7, the measuring
player's 200 runs passing with slow fights listed, about 1.5 hours. Read: **fail**, one fault, `fights.never-ends`:
"Cell Nine (act 1, normal), in the walk run-hard-1001515 (results/T5/r3/p0/looker-screen.md), by the expert, its fight
7: the run's own player played 100 turns, and it was still going; a player 5 times as wide played 100 turns, and it
was still going. Neither side can finish it: from turn 82 the board at each turn's start comes back every 2 turns",
with the board at turn 101 (Rat Swarm and Drain Hands at nerve 0, Shaken 1, Hall Moth shut in). The measuring player's
own 200 Hard runs: 1,500 fights, none that cannot end, 28 the game's that end slowly (Cell Nine among them, 22 to 25
turns, won and lost), 7 the player's. The game's run folder named four walks; all four were read, one long fight in
them, the one that cannot end. Right on every count; the cost a little under my estimate.

### 8. The shell

- **The frame fixture in a browser** (build, frames pass and facts by hand at one worker, `YARD_GFX_PORT=5310`): my
  plant, a bare "Look" button on the template's run page, fails `screen.tip-every-control` (20 faults, every one the
  plant: four run pages at five sizes) and the template's own tips test. Clean, every screen gate the fixture can read
  passes (tip-every-control, clipping, map-shows-ahead, harder-way, truth, words-at-rest-fight, text-contrast,
  hand-veiled, dress, glyphs; 210 pages), after defects 6 and 7, which this run found.
- **The largest hand** the fixture scripts, fifteen cards, at 1024 by 768: the top card's name whole ("Scaffold Guard",
  not broken, not cut), the fourteen spines fanned with no name drawn (under 72 px in sight, the stated rule);
  `screen.clipping` passes.
- **A pressed control's tooltip**: `pnpm gfx:input --game stub-frame tip-press.spec.ts rest.spec.ts --workers=1`, 3 of
  3 (it closes at 1024 and at 1440; the page rests with every plate and intent shown).
- **The second game's client**, built from the trunk's delve with the merged shell, and from a scratch copy of
  `origin/yard-trunk` with the trunk's shell; five frames (fight, reward, run, hall-8, title) at 1024 and 1440: reward,
  run and title identical; fight and hall-8 differ on under 0.6% of their pixels, all in the hand's row: the disabled
  undo is drawn faded (C's T7-undo-look). Nothing is worse. (My first comparison used the graphics lane's old shots,
  which are the style before the voxel art: discarded.)

### 9. Every new check on its plant (`tools/item9.ts`, through the registry)

| Check | Class, stages | Plants | Reads |
|---|---|---|---|
| stop.page | gate: T8, J2, F8 | stop.wordy-first-screen, stop.copy-gone, stop.link-out | fail on each, its own code alone (copy-gone at the yard root, as its test makes it) |
| content.board-ways | gate: T4, T5, A1, A4, F1, F6 | content.one-way-day, content.harder-never-beside | fail; fail |
| content.card-words | band: T4, T5, T7, A3, F1 | content.card-words-long | fail |
| content.act-seams | gate: T5, A4, F1, F6 | content.seam-bare | fail |
| players.wins-through | gate: T5, A3, A6, F3 | players.nobody-wins | fail |
| players.growth-use | advisory: T5, A2, A3, A6, F3 | players.growth-unused | listed (one entry) |
| fights.harder-pays (now from T5) | gate: T5, A4, F1 | fights.elite-pays-plain | fail |
| content.map-made (a kind with no word) | gate: T4, A1, A3, A4, F1, F6 | map-cannot-be-met, map-kind-never-met | fail; fail |
| screen.map-shows-ahead (lead board) | gate: T7, G2, G4, J1, F1, F6 | screen.ahead-unshown (and the map's three) | fail on each |
| screen.scene-shown | gate: T7, G2, G4, J1, F1, F6 | scene-undrawn, scene-unrecorded (seam-unshown removed, defect 4) | fail; fail |
| screen.tip-every-control | gate: T7, G2, G4, J1, F1, F6 | screen.tip-missing; my own in the browser | fail; fail |
| screen.clipping (names, words past) | gate: T7, G2, G4, J1, F1, F6 | v2-name-broken, v2-card-words-past (and five older) | fail on each |
| fights.every-fight-ends (recorded runs) | gate: T5, A1, A3, A4, A6, A7, F1, F3, F4, F6 | HT's two; B's recorded-run test | see item 7 |

What would stop a stage a live game has passed: none. Every new gate runs at stages both live games have finished
(T4, T5) or at stages to come, and none at a finished stage re-runs. What each meets next, and whether its mend is
that stage's own lane:

- **The second game** (A1 running, G1 done; A2, G2, G5 next). A1 (gameplay): `content.board-ways` and
  `fights.every-fight-ends` with recorded runs; its lane's content already passes board-ways (385 map boards) and
  act-seams (read in place, only read). G2 (graphics): `screen.tip-every-control`, the new `screen.clipping` faults,
  and the map's rule of `screen.map-shows-ahead`: each the client's, its own lane. A3 (gameplay):
  `content.card-words` reads 20 faces over 40 words (Raise the Fold 79, Temper 78), a band its pool's lane can shorten; `players.wins-through` fails while its
  measuring player wins under 5 runs, which its tuning can mend. Right in each case. The one that was not,
  `screen.seam-unshown` at G2, is defect 4.
- **The third game** (T7 running, round 3; T8, A1, G1 next). Its next T7 gate: `screen.tip-every-control` and the new
  clipping faults (its own lane's client), and stop 1's copy at T7's end (its lane's manifest names its client). T8:
  `stop.page` (285 words of 300 today). A1: `fights.every-fight-ends` reads the looker's walk (item 7): a loop in its
  own rules, the gameplay lane's to mend. Right in each case.

### 10. The live games, read only (`yard-trunk/yard/runs/beast`, `.../delve`, their lanes)

Where they stand at the final merge: the second game passed stop 1 (T8) and runs A1 round 1, G1 done; the third runs
T7 round 3. What their next stages meet once the trunk holds this merge:

- **The briefs that change.** Every fix, fixer, integrator and tuner brief: a tracked source file shrunk by more than
  half is named in the result's new `shrinks` field with why, and the integrator answers a checkpoint's shrink line at
  once (A). The result schema of every shape carries `shrinks`. These reach the second game at A1's next round and A2,
  and the third at T7's next round. No other brief text changed; T5's job (B's `players.wins-through`, the census's
  trust) is read by neither game again until F3.
- **The gates.** The second game: A1's gate adds `content.board-ways` (its lane's content passes) and the recorded runs
  of `fights.every-fight-ends`; G2's adds `screen.tip-every-control` and the clipping faults, and reads the map's rule
  of `screen.map-shows-ahead` now its run travels on a map; A3's band `content.card-words` reads 20 faces over 40 words;
  `players.wins-through` at A3. The third game: T7's next gate adds `screen.tip-every-control` and the clipping faults,
  and no longer fails `screen.truth` on its moment frames (the trunk already had that); T7's end builds stop 1's copy;
  T8's `stop.page`; A1's `fights.every-fight-ends` fails Cell Nine from the looker's walk (item 7).
- **Records.** C's walker reads each control's tooltip, so every game's frame facts read as another walker's and the
  gate makes them again at its next gate (`--record`), as designed. A's code stamps make the frame facts, sweep and
  whole-game record of both games again once, at their next graphics gate.
- **By hand at the merge**: nothing for a stage to run. The session runs the suites, then files the answers and notes
  in the report's command list. No play copy exists yet for either game; the third game's T7 end makes its own.

## Suites at the merged head

At most two workers, on a machine shared with two live runs (load 9 to 58 from outside):

- **The first game's trace gate** at the merge of the three builders (`2b32eb786`, which holds every engine and player
  change of the unit; no later commit touches one): 101 items, 0 differ, identical (1,790 s on two workers).
- **`pnpm game --game four-dollars --workers 2`** at the final head: ok, 38 of 38 steps (476 s): the fast tests 5,122
  passed, 4 expected fails (the text digest among them, against the trunk's records); the harness tests 518 of 518; the
  screen check tests 256; the briefs 91; intake and the stop page 137; the story checks 53 and 1 skipped; the wiki check
  375 pages; the ledger ok; every typecheck. Its first run read 3 red in `core/test/run/one-way.test.ts`, B's contract
  test on the scaffold's pack, whose boards no longer force days since defect 2; the test now takes the pack's pool and
  rule out (`0d392b439`).
- `pnpm typecheck`: 37 projects clean. `pnpm yard ledger check`: ok.
- At one worker while item 7 ran: `harness/test` 518 (after two tests the scaffold moved, above);
  `harness/brief/test` 91; `harness/checks/story/test` 53 and 1 skipped; `harness/intake/test` 137;
  `harness/checks/screen/test` 256 after the last trunk merge; `harness/test/stage` 71; `harness/test/lanes-run` 25;
  `harness/test/dryrun` 43 of 43 (1,060 s).
- The shell's unit tests 350; the client template's 13; the lock's browser slots 6; `gfx:input` on the frame fixture
  3 of 3 (tip-press, rest); the frame fixture's facts and its screen gates in the browser, item 8.

## Not held

1. **A client that imports outside its lane's cones.** A graphics lane holds the lanes' paths and the game's art run;
   a client that imports anything else (my `tools/` and `fonts/` plant) is said at T7's end and the stage merges with
   no copy, so `stop.page` fails at T8. A lane's cones are not read from what its client imports.
2. **P11 reads source files only.** A data table (`.json`) shrunk by more than half passes unsaid (my first plant).
3. **A stop page's question to decide is not made plain**, nor trimmed to the budget: the third game's licence question
   carries "licence.md section 4" and "(forks F1, F2)" and stands at 285 words of 300. The standing is a lone tag
   ("left"), and PLAIN leaves workshop phrases with no id ("every whole-run measure holds a road's card").
4. **The text game says nothing of what lies ahead** on the board and marks no harder lead (B's lines): no game word
   for either yet, and the first game's text must not move.
5. **A game of several acts states its seam scenes in its own client**: the template's pack has one act, so the
   template scripts no frame on a step that ends an act (B's `FactsTable.scenes` line).
6. **Core lines for asks answered in part** (C's list): the map's money and trophy words (T4-money-words' rest),
   `leaveRelic` (T5-trophy-leave), a status's count (T5-status-count), a case's closing line by its speaker
   (T5-close-speaker), `ActDef` for a map (T4-map-act-leads), a card's amount now (T5-card-now), an offer's terms
   (T5-offer-gloss), the forecast's reason (T4-cage-words), the hidden kinds on the Ahead line (T7-unknown-ahead).
7. **A page check in a lane with no art** (delve's A1-page-art): the play copy's cone rule reaches the trunk's
   checkout and the copy, not a gameplay lane's page checks, which still examine nothing there.
8. **A gate that fails on what the harness cannot read** (A's class E) still fails into a round instead of holding.
9. **B's not built**: the routes over raises (T3-routes-tier), the census on a population inside a road's range
   (T5-census-smith), `measure.least-wins` on the boss and tier readings, a run log of another build replayed on its
   own build, the second game's driver's own runs.
10. **The first game's own board** fails the lead-board rule (135 pages, no `ahead` declared); it runs no harness stage
    now, and would meet it at the next.
11. **A process that holds the browser slot and starts a child that launches one, uncovered**, would wait on itself;
    no caller does so today (the loops and the gate set the cover in their own environment).
12. **Asks not answered**: the report lists each (22 of the second game's, 21 of the third's).
