# A3 r3 p0: premise

Seat `premise`, the solo of stage A3 (the pool) of `delve`, round 3, a premise round. Lane: the gameplay lane at
`6d17f0495`. Notes: `run/notes/A3-r3p0-premise.md`. A path that starts with neither `yard/` nor `run/` is from
`yard/games/delve/`.

## 1. In short

- **The assumption both rounds made is false.** They took what fails A3's gate for a fault of the pool, to be mended
  with the pool's means, and took the client for another lane's, to be asked for and waited on.
- **The probes** changed nothing and read three things: the fire census's own file, the history of `page.says-true`,
  and the seven failing client tests at the lane's head. None of the three is a fault of a card.
- **What held the stage is mended.** The seven tests of `client/` that failed the stage's end pass, with three new
  tests. The client's whole suite: 22 files, 560 tests pass, 1 expected fail.
- **Two real defects were under the seven tests.** A released save could not open after any change of content. And
  Temper's chip on the fight page read 0 worked edges beside a Work that lifted.
- **Nothing the lab measures moved.** No file under `mechanics/`, `content/` or `yard/packages/` changed, so the content
  hash and the engine hash stand, and the gate reads its measures as they are. No card, keepsake, foe or place was
  added, renamed or dropped, so the art handoff is not written again.
- **No step back.** The false assumption sends work to no earlier stage: the mend was this lane's.

## 2. The assumption

Round 1 and round 2 failed the same two gates, `content.fire-census` and `page.says-true`, and round 2's end then failed
the loop at the merged head. Both rounds wrote the same reading of each:

| What failed | What both rounds assumed | Where they said it |
|---|---|---|
| `content.fire-census` | A card that never fires is one no player chooses, because the drafter weighs it under a skip. A refit of the drafter is the mend. | `run/results/A3/r1/p1/fixer.md` section 3; `run/results/A3/r2/p0/fixer.md` F2 |
| `page.says-true` | The Lift control is the client's, so it is an ask to graphics and the stage goes on. | `run/results/A3/r2/p0/fixer.md` F10; ask `A3-lift-says` |
| the client's suite | The pool's changes made seven client tests false. The client is the graphics lane's, so each is an ask and the stage ends with them open. | `run/results/A3/r2/p0/confirm.md` F10; asks `A3-released-hash`, `A3-client-temper-bar`, `A3-client-rise-note` |

In one sentence: **the gate reads the pool, the pool's means mend it, and what is the client's can wait on an ask.**

## 3. The probes, and what each showed

Each probe ran before any file changed.

**Probe 1, the fire census.** I read `run/lab/coverage.json` beside `players/run-policy.json`, both as round 2 left them.

- All 16 cards on the never-played list were laid in the census's own sampled fights, 136 to 815 times each.
- All 16 are weighed below a skip by the installed fit, from -3.3 (Staggered Stones) to -30.5 (Lamp Niche).
- No card weighed above a skip is on the list.
- 46 other cards weighed at or under a skip were laid in whole runs, but only 1 to 115 times each. Those plays are the
  random and greedy runs, which reach few rewards.

So the list is the drafter's table read back. It is not a list of cards that do nothing. Round 1 fitted twice and left
22 on it. Round 2 fitted once in part and left 16. A fit that weighs each card alone will always weigh a partner card
under a skip (ask `A3-fit-partner`, to the harness, open). No card's numbers and no further refit empties the list.

**Probe 2, `page.says-true`.** I read the check's history.

- All 67 faults are one kind, `page.says-unclaimed`, on one control, the fight page's Lift. The 67 are the same in round
  1 and round 2.
- The Lift control has been in the client since T7 (`41ecdb33c`, 2026-12-09).
- The fault kind entered the check at `9b34c446f` (2026-12-12, ask `A1-says-unclaimed`).
- The check last passed on this game before that (`run/verdicts/check.page.says-true.json`, content `2506a6befbc5ae28`).

So the check was widened and the client as it stood then failed it. No change to the pool raised the fault, and none
could mend it.

**Probe 3, the stage's end.** I ran the three failing test files at the lane's head:
`node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/map-run.test.tsx test/engine.test.tsx test/fight.test.tsx`.

- 7 failed and 178 passed: the same 7 as `run/results/A3/r2/stage-end.log`.
- The three harness suites that log also lists timed out under load and passed when run alone. The 7 are all that held
  the stage.
- `game.json` gives the gameplay lane `client/**` since `d8474ca2d` (2026-12-17). The three asks to graphics could not
  be answered while A3 held the stage, and A3 could not end while they were open.

**Read.** The assumption is false in each part. The two gates read the drafter and the client. Both are carried on to
the stages that own them. The stage was held by seven tests that the pool's own changes made false, in a folder this
lane now holds.

## 4. What was mended

### 4.1 A released save opens on any head (`test/map-run.test.tsx`, three tests)

- **Cause.** `client/engine.tsx` kept its table of released content hashes under the head's own hash. Round 1 wrote the
  head's hash in by hand. Round 2 changed the content, the hash moved, and every save from the shelf's build opened as
  another build's. Every later change of content would do the same.
- **Mend.** The table is by variant. `migrateSave` opens a released hash on the head's content whatever its hash is.
  What it guards is what a save names: `namesHeld` refuses a save that names a card, a keepsake, a foe or a fight the
  pack no longer holds.
- **Tests.** The three failing tests pass unchanged. New: "opens a released save that names a card or a keepsake the
  pack no longer holds as another build's". It fails without `namesHeld`.

### 4.2 Temper's chip reads what the Work does (`test/engine.test.tsx`, two tests)

The late note asks which of two things happened. Both did.

- **The pool changed the rule.** Under the shipped bar (`mechanics/course/tuning.ts` `temperBar` "card", round 2) a
  card works an edge and no metal does. The tests laid bluesilver Picks as worked edges. They now lay Keld's Heirlooms,
  and one asserts that a bluesilver Pick beside them counts for nothing.
- **The client lost the rule.** `client/turn.tsx` `scalesOf` counted worked edges by the metal alone
  (`mechanics/course/standing.ts` `isWorked`), which is false for every card under the shipped bar. It also ran its dry
  Work without the keepsakes held. So the chip read 0 beside a Work that lifted, for Keld's Heirloom, Keld's Mark, the
  Anvil, Hone and Keld's Stamp.
- **Mend.** The dry Work is laid as `mechanics/course/forecast.ts` lays it, with the keepsakes held. A Temper it fired
  holds this Work's lift as its number, so the chip's tiers are that number, and its count is the one count
  `temperTiers` gives that lift for.
- **The page's words followed the rule.** Temper's chip line and the `worked` keyword both said "bluesilver or better".
  Both now say the game's own sentence (`mechanics/course/ops/edges.ts` `workedRuleWords`), and the chip says Temper
  reads the row to its right. `client/test/words.test.tsx` pinned the old keyword and reads the game's sentence now.
- **Tests.** The two failing tests pass. New: "reads Temper's count with the keepsakes held, as the Work does: Keld's
  Stamp works the Picks" (fails without the keepsakes on the dry run), and "reads the edges a Keld's Mark works in the
  same Work, as the Work counts them" (fails without the lift read).

### 4.3 The Rise note (`test/fight.test.tsx`, two tests)

The tests pinned the note's old words, "this foe". They read the note from `game.statuses` now, so the pool rewords a
note and the tests follow. No client code changed for this.

### 4.4 What I ran

| Run | Result |
|---|---|
| The three files before any edit | 7 failed, 178 passed |
| Typecheck of the game, the client and the client's tests | clean |
| `map-run`, `engine` and `words` files after the mend | 57 of 57 pass |
| `fight.test.tsx` alone | 142 pass, 1 expected fail |
| The client's whole suite, once, on the final tree | 22 files; 560 pass, 1 expected fail |
| `git diff --quiet` on `mechanics/`, `content/` and `yard/packages/` | no change |

## 5. The gate's five lines

This round changed no card, cap or route, and ran no measure. Each line stands as round 2 left it
(`run/results/A3/r2/p0/fixer.md`):

- The pack's tests and the modules' checks: no gating fault. The client's suite is green again.
- The fire census's list: 16 cards and Lucky Coin, each explained by probe 1 and round 2's F2.
- The caps removed and kept: as round 2's F17 lists them.
- The bold list: as round 2 built it.
- The routes: `bold.routes` passes with three.

## 6. Decisions

1. **The released-hash table is by variant, with a check of what a save names.** The other way was to write the new
   head's two hashes into the old table, as round 1 did. That fails the next stage that changes the content. To
   overrule: key `RELEASED` by the head's hash again in `client/engine.tsx`.
2. **No engine change for Temper's count.** The clean mend is a count the Work reports itself, which the open ask
   `T7-temper-counts` wants. I built it and took it out: one line under `mechanics/` moves the lab's engine hash, and
   the gate would then make the census, growth, strength, routes, pool-seen and fight-ends readings again, which this
   round is told not to do. To overrule: add an optional `counted(card, count)` to `BasePort` in `mechanics/types.ts`,
   call it in `mechanics/course/work.ts` `temperLift`, and read it in `client/turn.tsx`.
3. **The `worked` keyword and Temper's chip say the game's full sentence.** It is longer than the line it replaces. The
   other way was a shorter sentence of the client's own, which is how the page came to say what the game does not. To
   overrule: shorten `workedRuleWords` in `mechanics/course/ops/edges.ts`, the one place both read.
4. **The Lift control's claims are left to the screens stage.** This lane holds the client now and could draw them.
   They are a new part of the fight page, not a test the pool broke, and the stage's bar this round is the seven tests.
5. **Rise's note keeps "its holder".** The note is the pool's, judged in round 2. The tests follow it.

## 7. Asks

- Answered by this round and closed with `pnpm yard ask --answer`: `A3-released-hash`, `A3-client-temper-bar`,
  `A3-client-rise-note`.
- `A3-keyword-words` stays open: its third part (`worked`) is done here; `edge`, `Cairn` and `lit` are not.
- `T7-temper-counts` stays open: decision 2.
- `A3-lift-says`, `A3-fit-partner`, `A3-share-laid`, `A3-bench-draw` and `A3-counts-later` stay open, untouched.
- None filed.

## 8. Done and open

**Done.**
- The assumption written down and tested by three probes before any change.
- The seven client tests mended at their causes, with three new tests, each shown to fail without its part of the mend.
- Two defects a player would meet mended: a released save lost at every change of content, and Temper's chip reading 0.
- The client's suite run once on the final tree.

**Open, worst first.**
1. `page.says-true` fails on the fight page's Lift control, 67 scripted frames (ask `A3-lift-says`).
2. `content.fire-census` lists 16 cards and Lucky Coin, because the drafter weighs each card alone (ask
   `A3-fit-partner`).
3. The client reads Temper's count back from its lift. The Work should report the count (ask `T7-temper-counts`,
   decision 2).
4. Three keyword lines still say what the game does not: `edge`, `Cairn` and `lit` (ask `A3-keyword-words`).

**Not done.**
- The whole-game loop (`pnpm game --game delve`) was not run: the stage's end runs it at the merged head. What the
  trunk holds beyond the lane is the Beast's audio and run records.
- No check of the gate was run and no measure was made again.

Late notes: 199 rows, LN1 to LN426, unchanged from my first read to my last.
