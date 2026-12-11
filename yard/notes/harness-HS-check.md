# HS check: the independent check of harness unit HS, and its merge (2026-12-11)

The owner, 2026-12-10 (BRIEF 5.29): "Maybe when you're playing and you notice that a card is bad, that's good data."
"Play smart. Try to figure out a theory for why this stuff does it." "It means that he has to do things to threaten
you, the player." This seat built none of HS-a, HS-b or HS-c. It merged them, made the changes each left for the
checker, fixed the small defects it found (each with a test, red before and green after), and read each item on the
fixture games and on scratch copies of the live games, read only. The unit's report is `yard/notes/harness-HS.md`. The
progress log is `yard/notes/hs-check.notes.md`. Scratch: `yard-hs-scratch/check/` (tools, readings, copies).

Every number names its player. "Census's strongest" is the ladder's search rung (t2 on the prior run policy, beam 10,
ore priced at 1). "Lane strong" is the second game's own driver (`notes/delve-balance/drive.ts --beam 60 --ore-share 3
--forge drive,wall,chisel,mattock,pick,sledge,brace`). "Harness strong" is t2 at beam 60 with `tuning.runWorth` 3
passed to the course's value (A's runWorth, on a scratch wrap of the trunk's delve).

## The merge

- `a8aee74d8` merged `origin/yard-hs-b`, `a697a654b` merged `origin/yard-hs-c`, both with no conflict.
  `3ed3a554c` merged `origin/yard-trunk` (the live games' records and delve's LN110 row): the ledger conflicted where
  both sides appended rows, and was merged by row id from the merge base (C's four rows and LN110 kept; no row changed
  on both sides). `9e4483bee` merged it again at the end (the third game's slice round 4, the core's `aimable`
  member, the live games' records), with no conflict and no ledger change, and `5149ab654` once more (Her Mark's Act 3):
  one conflict, the core's `events.ts` imports, resolved by keeping both (`EffectSource` for a loss's source, A's;
  `KitPiece`, the trunk's).
- The ledger, read row by row on both sides (`tools/rowdiff.py`): A touched no row; B bound LN74 (boss-threatens), LN75
  and LN77 (growth-pays), LN79, LN81, LN85, LN86, LN88 (dud-census), LN90 (player-cause); C added B5.29-page-says,
  -renders, -look-alike and -round-kept. No row was bound twice. `pnpm yard ledger check`: ok.
- `67f3302e8`: the second game's LN106 and LN87 held by `page.says-true`, LN107 by `page.every-card-renders` (C's merge
  note; both checks hold game rows). LN87 is the owner's "it sometimes did not go away": the page's own copy of which
  light leaves (WHY F1, F2) is what `page.says-true` stops.

## What each builder left for the checker, and what was done

| Asked by | What | Done |
|---|---|---|
| A | `mechanic.contract` runs `growthOrderFaults` | `e2062f6f6`, with a test (an upward-only cairn fails `search.one-order`; red without the line) |
| A | `walkStep` credits a loss whose event names its card or relic | `7643530d2`, with a test (red before: the loss went to Bleeding) |
| A | `bold.far-stronger` words a reward row as a reward card added to the starter | `0705898dc`, with a test (red before) |
| A | T4 and T5 texts name runWorth, sim:growth and sim:cause | T4 in `31340b4b7` (growth in every order, runWorth). T5 in `2857715d9`: the player's reading named, within its 500 words; `sim:growth` is not named (a command no check reads) |
| A | harvest's and the lab's playOut count a stall apart | not done (not built) |
| B | A's reading where B's checks read it | compatible as written (tool "player-cause" at `runs/<game>/lab/player-cause.json`); nothing wrote it at a stage: fixed (defect 6) |
| B | A's selective drafter as the growth table arm | not done: B's `table` drafter is selective already (takes the offered card of highest pay above 0); A's `lift` also needs the pay's interval above 0 |
| B | A's wider player as the census's strongest | not done: no harness player yet plays delve as the lane's strong player does (below) |
| B | a turn that raises a foe's own strength is booked | `f32e9a1af`: `FoeTurn.raised`, `didOf` "raised", with a test (red before: idle) |
| C | `harness/scaffold/client/test` in `pnpm typecheck` | `eec22df0b`, and `tools/words`, also missing; `loops/typecheck.test.ts` fails a project left out (red before) |
| C | the referee writes its two lists apart | `5014e6fc3`: a finding's `of: gate|tuning` in the shapes' result schema (`common.js`, pasted to 9 shapes) and in a referee's brief; test (red before) |
| C | LN106, LN107 bound | `67f3302e8` |

## Defects this seat found and fixed

1. **A live T5 would have been stranded at its end** (`97111132f`). C's stage end refuses a merge whose rules turn the
   game's client red where the trunk's rules leave it green. A game's client is the graphics lane's (`lanes.ts`), so a
   gameplay stage refused for it can mend nothing, and the stage that can (T7) comes after T5. Measured on the second
   game's slice lane (`yard/delve/T5` at `c50265e35`, copied read only): its client suite is red on 70 of 268 tests
   with the lane's rules, 44 on the trunk; 42 are red only with the lane's rules. Now a stage whose lanes cannot write
   the client merges, and its own red is written once as a maintainer's late note placed at the next stage that draws
   the game (T7 from T5), naming the lines. A stage that can write the client is refused as before. Test:
   `harness/test/client-suite.test.ts` (red before: the end refused).
2. **A player-cause reading never went stale** (`8f165722c`). `playerTrust` took `runs/<game>/lab/player-cause.json`
   whatever content it was read on, so a reading kept after the game changed held every census, growth and boss
   reading untrusted (or trusted) for good. `pnpm sim:cause` now writes the content hash it read, and a reading of
   other content is set aside and said to be stale. Test: `harness/test/dud-census.test.ts` (red before).
3. **A boss that raises its own strength read as idle** (`f32e9a1af`, B's note).
4. **Two TypeScript projects were in no typecheck** (`eec22df0b`): the client template's test project and
   `tools/words` (clean).
5. **A referee could not write which list a finding is on** (`5014e6fc3`): the judge line reads `of`, the result
   schema had no such field and no brief asked for it.
6. **No stage made the player-cause reading** (`36c8b5d75`, `739101aba`, `2857715d9`). B's checks hold a census,
   growth or boss reading untrusted when `runs/<game>/lab/player-cause.json` names the player, and A's command writes
   it, but nothing ran the command at a stage. On the second game the census's player is the cause (12.5% of turns
   beaten), so its T5 gate would have failed eight cards and passed growth on that player's numbers. Now T5's job
   reads it before the census (`causeChunk`, about a minute on delve), a gate that reads those checks makes it when
   missing or stale (`readOrMakeTrust`), and T5's text says that while it names the player the cause no reading moves a
   card. Tests: `harness/test/dud-census.test.ts` (the gate makes it only when missing or stale),
   `harness/test/strength-run.test.ts` (the job's command).

## The nine items

### 1. The search

- **Own plant, the fixture's cairn** (`tools/item1a.ts`). A stone weighs its place. Deck S, S, G: growing in every
  order, a beam of 1 lays the guard under the two strikes (leaf 42.2); upward only, beams 1 and 2 lay S, S, G (41.0),
  and a beam of 20 finds it. Deck S, S+, G, G: 47.6 against 42.8 and 44.6. `setupMisses`: 0 in every order, 6 and 12
  upward. `growthOrderFaults`: none in every order, `search.one-order` upward. Held.
- **The second game, the plain play** (`tools/cairn-first.ts`, the run's first Work, 200 dev seeds, Hard, the Cairn
  in the first hand in 143). On the trunk (insertion growth, `grownInto`), lane strong, harness strong and the census's
  strongest each lay it leftmost in 143 of 143; WHY's three seeds lay it on block 1. On the build WHY read (`f4ed0f17b`,
  rightward), lane strong lays it leftmost 88, right of another card 6 and keeps it in hand 49; the census's strongest
  67, 24 and 52. `growthOrderFaults` fails that build: 460 pairs. Held.
- **What the bare starter wins** (Hard, dev 0 to 199, takes none, the trunk's build at T4 r4): lane strong 91 of 200
  (45.5%, 61 s); harness strong 18 of 200 (9.0%; A read the same). WHY's 61.0% and 88.5% were on the older build.
  My theory before: lane strong near 88%, harness strong near it. Wrong twice: the build moved (LN98's dealing and T4
  r4), and the harness's player forges in the module's own order where the lane's names its order (10 forge acts a
  run against the owner's 16.4). The harness's strongest player is still far weaker than the lane's: see "not held".
- **The first game**: the trace gate at the merged head (`node packages/sim/bin/trace.ts --workers 2 --game
  four-dollars`): 101 items, 0 differ, identical (1007 s on two workers). The text digest's sample
  (`packages/sim/test/text-digest.test.ts`): 2 of 2 held. My theory before: unchanged, since its module has no `grow`,
  its starter tier is 0, no caller names a loss's source, no fight reaches 100 turns, and no foe of it puts a status
  on itself that a check of it reads. Held.

### 2. The player-is-the-cause reading (`tools/item2.ts`, `readFightsCause` on 12 fixture fights)

- The player's fault (the guard read by an upward-only player at a beam of 1): verdict player, 43 of 77 turns beaten
  (55.8%), a fight's value 2.83 to 22.42, [+4.5, +34.6]. Fails, as it must.
- The card's fault (the guard made a dud, heft 0, read by an every-order player at a beam of 5): verdict trusted, 0 of
  64 turns beaten, the headline unmoved. Passes.
- Control: the same dud read by the upward player is "player" too (71%): LN90 holds a bad player's number even on a
  true dud.

### 3. The dud census

- **The second game as the trunk holds it** (656 s on two workers, 0.349 thread-hours; both players win 0 of 200 Hard
  runs, so pay is in fights a run). A place costs 1.43 fights (strongest) and 1.31 (expert). Eight cards fail for the
  strongest: Raise the Fold (dealt into the first hand in 100% of fights where an even deal gives 52%; dealt as any
  other card it pays +0.50), Lampstone (89% against 80%; +1.03 dealt normally), Hone, Topple, Burst the Vein, Mattock,
  Sledge, and Pick passes as feeding the forge in act 1. Light the Room pays +0.67 (LN98 deals it as any other card
  now). Struck Lode pays +1.85. No card changes sign between the players. The first-hand rule "lowers the deck" for
  the starter's own Cairn (-0.61) and Lampstone (-0.64).
- **Does it name Light the Room's cause without being told?** On the build WHY read (`f4ed0f17b`, the old first-hand
  rule; 77 s), Light the Room pays +0.23 [-0.08, +0.53] and passes, and the census names the first-hand rule: dealt
  first it lowers the deck by 0.32 [-0.53, -0.11], Struck Lode by 0.62. On the build the owner played (`2e351b611`,
  content `bcb6d3d9`, 51 s), it fails Light the Room as a dud (-0.87 strongest, -1.40 expert) and names its cause: "it
  adds -1.7 damage a turn up to turn 3 and +45.9 after, and half the fights are over by turn 3"; the first-hand rule
  is a small part there (dealt normally -0.72). So it finds a cause unprompted, but which one depends on its player:
  WHY's mended player put most of the cost on the first hand.
- **Struck Lode as a resource card.** With the trunk's player (ore priced at 1) it stands by plain pay (+1.85): the
  wrong reason, the one WHY found. With a player that digs (the trunk's delve with `tuning.runWorth` 3 passed to the
  course's value, the census's strongest at beam 10; 152 s, 0.082 thread-hours) the starter wins 25 of 200, a place
  costs 9.5 points of runs won, Pick fails (-1.88 fights, -3.0 points), Light the Room passes on the fights line
  (+0.24 [-0.31, +0.80]; runs won -2.0 [-4.4, +0.4]), and Struck Lode's pay is -0.24 [-0.85, +0.37] but it stands
  because it feeds the run (act 2 raises +1.50 [+0.96, +2.03]): LN81's reason. My theory before: Lode stands by
  "feeds", Light the Room fails. Half wrong: Light the Room passes the fights line while its runs won sit in the noise.
- **The player is the cause on the second game.** `pnpm sim:cause` of the census's strongest on the trunk's delve
  (200 runs, 60 s): 954 of 7662 turns beaten by a search five times as wide (12.5%, mean 56 HP), runs won 0 either
  way; verdict player. The worst turns lay no card where the wider search lays a whole row (A's loss plateau). Nothing
  wrote this reading at a stage, so the T5 gate would have acted on eight duds its player is the cause of (fixed:
  `36c8b5d75`, `739101aba`, below).
- **The first game, whose pool the owner accepted** (the strongest only, 100 runs an arm: 10,200 runs, 5050 s on two
  workers, 2.598 thread-hours; the full census, both players at 200 runs, is about four times that, ~10 thread-hours).
  The census's player (the reference rung) wins 0 of 100 Hard runs from the bare starter; a place costs 0.26 [+0.09,
  +0.43] fights a run. Three cards fail: Night Shift +0.05 [-0.12, +0.22], Follow the Trail +0.06 [-0.09, +0.21],
  Stack the Deck +0.08 [-0.07, +0.23]. Each is under the line by a few hundredths with its interval across it, and
  each draws or finds cards, which the census read in the starter alone (no routes measure of this content), where
  there is little to find. I cannot defend any of the three to him as a dud: the line is proposed (†), the margin is
  inside the noise, and the deck they are meant for was not read. No first-hand rule is found. My theory before: the
  starter wins about 40%, 10 to 20 fail. Wrong on both: it wins none, and three fail.

### 4. Taking cards pays

- **The second game as the trunk holds it** (105 s, 0.057 thread-hours): it passes. "table beat taking none": +1.17
  [+0.83, +1.52] fights by act 2's end, act 2's boss beaten 31.5% against 0%; every first offer -1.30, at random -1.33;
  runs won 0% and 0.5%. The table takes Temper, Struck Lode and the Cairn, which give a player that prices ore at 1 the
  raises it never digs for. The next card costs 1.43 fights dead and 1.20 live; five cost 5.18 dead and 0.07 live.
- **With a player that digs** (the same wrap as above; 109 s): it fails, "No drafter beats taking none by the act's
  end: growing the deck does not pay". Act 2's boss beaten 40.5% taking none, 17.5% every first offer, 19.5% at
  random, 17% by the table; runs won 12.5% against 0.5%. That is the failure the unit asked for, with its reason and
  the next cards' cost printed. Today the live gate reads the first player, and with the player-cause reading made
  (below) it reads untrusted, so the stage acts on neither.
- **The first game** (40 runs an arm: the 100-run reading made 31 of 100 chunks in 30 minutes on the loaded machine
  and was stopped; 400 runs, 0.546 thread-hours): it passes. By act 2's end, every first offer +2.35 [+1.20, +3.51]
  fights, at random +1.31 [+0.53, +2.09], the census's table +5.54 [+4.16, +6.92] (act 2's boss beaten 22.5% against
  0%, runs won 12.5% against 0%). A live card added is worth 0.63 fights, a dead one costs 0.45. That is a game where
  taking cards pays, as LN77 asks; no theory was written for this reading before it ran.

### 5. The boss reading

- **The last boss as the owner played it.** The build he played (`2e351b611`), his five recorded runs read for their
  boards (67 boards; `YARD_HUMAN_RUNS` at his run logs), each played again three times by the census's strongest
  (`tools/item5-owner.ts`). Aldous Stowe is met on two of his boards, 6 fights, 10 turns after the two of set-up: 0%
  idle. His turns read "- S br h", "- - r", "- S br h", "- - r b", "- S br b", "- S br" (- nothing, S a shown move
  stopped, b a change on the board, r his strength raised, h a hit). Counting no raise, 2 of 10 (20%), under the 25%
  line either way. **It does not fail the boss the owner called idle**: it counts his board moves and his raises as
  threats, where the owner, holding the warmth, the song and the dew, met none of it as one. My theory before: fails.
  Wrong. The older `fights.boss-acts` (a careless player) fails him at 63% (B's reading).
- **His words as patterns** (`tools/item5-judge.ts`, read by the check itself): "pauses two turns, then does nothing"
  fails, also with one first-turn kill in fifty; a boss that sets up two turns and ramps, with one first-turn kill in
  fifty, passes; one that starts at once and burns slowly passes.
- **A boss felled on its first turn in one run of fifty** passes (B's test and mine).
- **The second game as the trunk holds it** (264 fights, 10 s): every boss and elite 0% idle; the King, read in the
  lab, 4%.

### 6. The screen (`loops/.cache/hs-check/`, `tools/item6.ts`, `browser/look.mjs`; scratch games removed after)

My own three breaks of the frame fixture, each read by its check, then built as a scratch shell game and driven in
headless Chromium at 1024x768 and 1440x900 (port 4911, one browser):

- **A page with its own wrong rule**: the fight page draws each card's cost from its upgraded face (C's plant uses the
  base face). In the browser an un-upgraded Scaffold Look's mark says 0 and its play takes 3 to 2. `page.says-true`
  fails: `page.says-wrong` on Scaffold Look in hand, 15 of 498 claims not held. The fixture as it is: 498 of 498.
- **A card kind the page cannot draw**: the reward page takes each offered card's picture from a table with no line
  for Scaffold Heavy (C's plant breaks the fight page). In the browser the page is blank with the throw; a Strike on
  offer draws. `page.every-card-renders` fails: `page.threw` on Heavy offered and Junk offered.
- **Two look-alike cards**: Scaffold Brace made to exhaust (C's plant uses Heavy). In the browser Guard and Brace wear
  the guard glyph and open "Gain # Block."; `page.look-alike` lists the pair from the words and from the page.

All three stopped.

### 7. The runner (dry run)

- A pass carrying three findings (T3, T5, A3) files three notes, each placed at its stage, each with its own id, once
  on a second advance. A test now (`7ba662a1f`).
- A fail naming none of the gate's words is refused (C's test, passing). Two fails in a row on findings that name none
  of the gate's words (judged files an older advance wrote) keep the round: T3 round 4 revises, `kept|T3|r3` is
  journaled, no fresh drafts (my test, `7ba662a1f`). A fail from a new advance cannot name a finding of tuning: it is
  refused without `--unmet`.
- The regate's two tests pass.
- Note ids: the live run folders (`yard-trunk/yard/runs`, read only) read clean, 0 clashes past LN109 (delve's newest
  is LN110). A planted clash (LN110 in both games' notes, scratch `runs-clash/`) fails `pnpm yard ledger check`: "LN110
  is a late note of beast and delve".

### 8. Every new check on its plant, and the live games

`tools/item8.ts` runs each new check on each registered plant through the registry:

| Check | Class, stages | Plant | Reads |
|---|---|---|---|
| content.dud-census | band: T5, A3, A6, F3 | content.dud-card; content.dealt-first-dud | fail; fail (with content.first-hand-rule) |
| balance.growth-pays | band: T5, A3, A6, F3 | balance.growth-never-pays | fail |
| content.boss-threatens | band: T5, A4, F1, F3 | content.boss-waits | fail (content.boss-idle) |
| content.player-cause | advisory: T5, A2, A3, A6, F3 | content.player-is-cause | listed (an advisory); the three checks above read untrusted on it |
| page.says-true | gate: T7, A1, A3, G2, G4, J1, F1, F6 | page.says-own-rule | fail |
| page.every-card-renders | gate: the same | page.card-throws | fail |
| page.look-alike | advisory: T4, T7, A3, F1 | page.look-alike-pack | listed |
| mechanic.contract (search.one-order) | gate: T4 | none registered; its test | fail |

Stages a live game has passed: none of the new checks gates a stage either game has finished. `search.one-order` is
T4's, which both have passed, and it passes both (delve grows by insertion; beast and the first game have no growth).
Both games are in T5 and meet the three band checks at their gate; their mends (retuning cards, the starter) are T5's
own work. The page gates are T7's: delve's T7 (pending, round 9) meets a client that declares no claim and throws on
every Drive Home page, and that is the stage whose lane can mend it. Two would have stranded or misled a live T5, both
fixed: the client suite at T5's end (defect 1), and band checks acted on though their player is the cause (defect 6).
On delve the three bands now read untrusted at T5 and are listed, never acted on: that is LN90's rule, and the mend
(a stronger player) is the harness's, not the stage's.

### 9. The live games, read only

Both are in T5 (delve round 9, beast round 3). What their next stages meet once the trunk holds this merge:

- **T5, both games** (the lanes take the trunk at their gate):
  - the brief: T5's text (B's four readings, and the player's reading named), and a referee's `found` items with
    `of: gate|tuning`;
  - the job: the strength measure, then the player-cause reading of the census's player, then the census, the growth
    measure and the boss reading, each written into the run folder (`run/lab/`); about 15 minutes of worker time on
    delve;
  - the gate: `content.dud-census`, `balance.growth-pays`, `content.boss-threatens` (bands), `content.player-cause`
    (advisory). Each is made at the gate when missing or stale. On delve the player-cause reading names the player
    (12.5% of turns beaten), so the three bands read untrusted, and the stage lists them as "no change may be made from
    its reading": no card is retuned from them, as delve's LN105 says. Beast, on 10 runs (115 s on two workers):
    verdict player, 7 of 200 judged turns beaten (3.5%, line 2%; 114 more stop at a draw and are not judged), mean
    gain 46 HP, runs won 0.80 both ways. If its 200-run reading agrees, beast's bands read untrusted too, though its
    player wins 80% and the wider one no more. The line (2% of turns, by more than 1 HP) is WHY ask 1's, built by A;
    it is the one number to review here. The 200-run reading costs about 38 minutes on beast, beside its census.
  - the end: delve's slice lane at `c50265e35` turns 42 client tests red that the trunk's rules leave green. The end
    merges and writes a late note placed at T7 naming them (`97111132f`); before the fix it would have been refused,
    and T5 could not have mended the client.
- **T7, both games**: `page.says-true` and `page.every-card-renders` gate it. Delve's client declares no claim and
  throws on every Drive Home page (C's reading), and T7 is the stage whose lane can mend it. Beast copies the template
  again.
- **By hand at the merge**: nothing is needed for a stage to run. The session files the notes and answers below. A
  round of delve's T5 already past its job reads the new readings when its gate makes them.

## Suites at the merged head

At `3ed3a554c`, each run alone at one worker; again at `9e4483bee` and at `5149ab654`, after the last merges of the
trunk (harness/test 458 of 458; the rest the same counts; the text digest's sample 2 of 2 at `5149ab654`; every later
commit is notes). The first game's trace was read at the merged head before the trunk brought Her Mark's Act 3, which
changes that game's content on purpose:

- `harness/test` 457 of 457 (57 files); `harness/brief/test` 90; `harness/checks/story/test` 50 and 1 skipped;
  `harness/intake/test` 129; `harness/test/dryrun` 38; `harness/test/stage` 68; `harness/test/lanes-run` 25;
  `harness/checks/screen/test` 229; `harness/stop/test` 71.
- The builders' sim and discover tests and `loops/typecheck.test.ts`: 56 of 56 (12 files).
- `pnpm typecheck`: red only in `games/delve/client` and its test project, the trunk's own (`table.tsx`'s operation
  table names "follow" and lacks "hitStanding": WHY note 13, delve's LN107).
- `pnpm yard ledger check`: ok; against the live run folders, 0 note-id clashes.
- One earlier run of the dry-run suite failed "advance run twice changes nothing" while I edited T5's text under it (a
  brief changed between the two advances); run again after the edits, 38 of 38.

## Not held

1. **The harness's players are still far weaker than a good player on the second game.** On the trunk's build, bare
   starter, Hard, dev 0 to 199: the lane's own strong player wins 91 of 200; the harness's best (t2 at beam 60, ore at
   3 through runWorth) 18; the census's player 0 (25 with runWorth at beam 10). Two causes, each measured: the sim's
   run policy forges in the module's own order (10 forge acts a run against the owner's 16.4), and at a narrow beam
   the search lays no card where a wider one lays a row (12.5% of turns). Until mended, every census, growth and boss
   reading of that game is held untrusted. Not built.
2. **The boss reading passes Aldous Stowe**, the boss the owner called idle, on his own boards. LN74 is held by
   `content.boss-threatens` and the older `fights.boss-acts` together, and only the older one fails him.
3. **`balance.growth-pays` passes the second game for its weak player** (the table drafter's gain is ore the player
   does not dig). Held untrusted today; it fails for a player that digs.
4. **Light the Room's cause depends on the player**: the census's player names its late pay, WHY's mended player the
   first hand. Neither is the owner's word, and only a mended player can say which.
5. **A stall in harvest's whole runs and the lab's `playOut`** is still counted as survived or lost (A's note).
6. **WHY asks 1 to 11** are answered as `harness-HS.md` lists; ask 2's reading (`pnpm sim:growth`) is a command, held
   by no check.
