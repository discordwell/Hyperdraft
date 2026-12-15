# Harness unit HZ, builder B: the measures and the checks

Brief 5.46 (rows LN377 to LN382): gates and measures do not hold a playable game back. Builder B builds (3) after a
fix round only the changed content is measured, (4) one way on is fine, (5) a stronger card is no fault. Builder A
builds (1), (2) and (6) (`yard-hz-a`, notes/harness-HZ-a.md). Branch `yard-hz-b`, cut from `yard-hy-b` at
`3e2efec85`; origin/yard-trunk merged at `ef4da3c4e`.

## The interface with builder A (agreed 2026-12-14, notes/harness-HZ-b.notes.md; A built on it)

- Changed only is every measure tool's default: a tool reads the result it is about to replace at its `--out` and keeps
  each reading whose content is unchanged. A's gate puts `--full` on a stage's first gate job.
- `--full`: nothing stands on changed shared content. A reading whose stamp is the tree's exactly is still kept, since a
  play makes the same reading (a replay of kept arms proves it each making).
- Told back: each result carries `making` (`version`, `mode`, `whyAll`, `made: {id, why}[]`, `stood: {id, on, at,
  same}[]`, `sample`, `replay`, `lines`), and the tool's `--summary` line carries it too. `makingOf` (@yard/discover)
  reads it at the boundary; A's `run/measured.ts toldOf` parses the same fields.

## The data shape: what a reading rests on

```ts
// packages/discover/src/standing.ts
RestsOn = { how, own, base, engine, players }   // each a short hash
//   how     the tool, the arm or row, its player, its seeds: asked another way it is another reading
//   own     the definitions of the cards it adds or reads by name, and every card those name, read to the end
//           (a drafting arm: every card of the pool, since it may take any)
//   base    what every run meets: the content but the reward pool's own cards, each of which counts only by how an
//           offer draws it (id, kind, rarity, place); a pool card named by the rest of the content is base
//   engine, players   the hashes every result already carried
ReadOn = { on: contentHash, at: ISO }   // the content a reading was played on
ContentParts.fight(case)                // a lab fight's own content: its case and the foes it names, read to the end
ContentPrint                            // each card's, case's, foe's and content part's own hash, to name what changed
```

Fates (`fateOf`): same (kept exactly), own changed (made again), asked another way (made again), shared changed
(the paired sample decides; in full, made again). `allWhy`: no earlier result, the engine or the players changed, or
an unstamped earlier result whose content cannot be found: all made, the log says which.

Set aside: keying the chunk cache by the stamp alone (the caches are git-ignored and do not travel with a run; the
result file does, so readings are kept from it); a reading resting on the cards its runs actually met (a run is
offered nearly every pool card over 200 runs, and the offered-only card decides nothing there, so the offer's face is
the base's and the card's numbers are not); a per-reading paired sample (one sample decides for every shared reading).

## Built

- Step 1, today, read and run (box, probe pack, 40 runs an arm, 2 workers): every measure salts its chunk cache with
  the whole content's hash, so a round that retunes three reward cards played all 76 census chunks again (0 cached,
  229 s), though 13 of 16 first-wave arms could not have changed. Theory right.
- (3) Changed-only census and growth (`src/arm-standing.ts` ArmStander, `census-read.ts` measureCensus `stand`): each
  arm kept from the result at `--out` when its stamp stands. Plants (`packages/discover/test/standing.test.ts`, 6 of 6
  on the box at `28984bd9d`, each census in its own worker thread: an earlier form played every round's census on one
  thread, where census.ts keeps the first pack loaded under a reference, so its "kept equals fresh" compared one pack
  with itself; found by the sample read below reading 0.000 on a starter change, mended in `28984bd9d`):
  three cards make exactly their three first-wave arms again, each kept arm the very runs a fresh census plays and the
  judged census equal; one card makes one arm; a starter card and a foe every run meets run the paired sample; a
  change no run reads (the pack renamed) moves nothing and every arm stands, the page naming the content it was read
  on; asked in full, nothing stands on it; an engine change makes all and says why. The sample: up to 4 readings
  (each a card's arm against the dead card's) on the first 3 blocks of seeds, played again on the new content and
  paired by seed with their kept runs; a reading moved when its shift passes the half-width of its own interval over
  every run it was read on; any moved, every shared arm is made again.
- The sample on the planted rounds (`packages/discover/test/fixtures/sample-read.ts`, box, 40 runs an arm, greedy
  player). Theory first: the starter round re-deals nearly every run, so moved; the foe round (the boss's foe +10
  health) moved too, less surely; the rename 0. Read: the starter moved (the bare starter against the dead card by
  0.757, noise 0.254; card k03 by 1.660, noise 0.404), all 9 arms made again; the foe did not (the most, -0.051
  against 0.498), all 9 kept and marked as read on the earlier content; the rename 0.000, kept. Wrong on the foe: the
  greedy player's runs seldom reach the boss, so few runs change. On 30 runs a reading's shift spreads about twice as
  wide as the measure's own interval, so a change that re-deals most runs reads as moved: the sample keeps readings
  where a change leaves most runs as they were, and makes them again otherwise.
- Time for a three-card round on the probe pack's census (box, strongest player, 40 runs an arm, 2 workers): full 76
  chunks in 302 s; changed only 26 chunks in 98 s (32%). Theory written before: 26 chunks, a third. The 26: the three
  cards' arms (12), two one-block replays (base, dead: the same), and the grown arms (12: they draft the whole pool by
  the census's table, so any pool change makes them again).
- (3) Strength and tiers (`src/fight-standing.ts`, `Pool.fightContent`): each lab fight is keyed by the cards its deck
  holds and its case (`ContentParts.fight`), not the whole content, so a fix round plays only its cards' and cases'
  fights; the making names the cards made again and why (own, the starter, a case). Plants
  (`fight-standing.test.ts`, 2 of 2): three cards play 3 of 6 decks' fights, the kept fights equal a fresh play; a foe
  plays only the fights of the one case it stands in.
- (3) Boss, pool-seen, sim:cause, sim:ends: their readings rest on the whole content (whole runs that draft from every
  card), so they are made whole whenever it changed, and the making says so and names what changed (`wholeMaking`,
  `printChanges`); kept whole while nothing did. sim:cause and sim:ends take `--full`.
- An earlier result made before changed-only measures (every live game's) is stamped from its content: given with
  `--was <module>#<export>`, or found in the checkout's last 40 commits of the game's folder (`bin/was.ts`: the pack
  read from git into the lab's `was-cache/` beside links to the yard's packages, its hash matched, the folder removed).
  Read on the trunk's history: last-train's census content found at `dc1df935ad64` in 0.3 s.
- census.ts is left byte for byte (the stamps are packed beside it, `packStamped`): it is part of the players' stamp,
  and a change there would have sent every game's measures cold at the merge. Nothing under packages/sim/src or
  packages/core changed, so no engine or players hash moves.
- (4) One way on is fine (`content.board-ways`): reproduced on the scaffold with `oneWay` unstated, which failed
  `content.one-way` on 20 of 80 boards (forced days 120 and 132); now passes, the count named in the evidence. A map
  (stub-map) never failed it (board-walk reads a map's ways with no walk). The check holds B5.24-harder-offered alone;
  its plant content.one-way-day is deleted (it planted what is now fine). B5.21-one-way-board is narrowed to the page
  (one way drawn as if it were a choice), which `screen.harder-way`'s `screen.one-way` fault reads; it and LN379 wait
  on that check (pending, `check:gate:screen.harder-way`) until the checker adds the row to it.
- (5) A stronger card is no fault: `bold.far-stronger` is advisory. Each far stronger card (in the starter, at a tier,
  or doing the starter's work) is an entry, its reading and fix in the evidence ("for tuning, no fault (LN380)"); it
  fails only where the reading cannot be made. Target `strength.far-stronger` advisory. LN70 narrowed; LN380 bound to
  `balance.no-cruise` (rows LN296, LN380), which still fails its plant, a pick that wins every Hard run by itself
  (`harness/test/hzb-rows.test.ts`); a planted far stronger card passes, listed.

## For the checker

| Claim | Held by |
|---|---|
| Three cards make three arms again; kept arms equal a fresh census | `packages/discover/test/standing.test.ts` |
| One card one arm; starter or foe runs the sample; full keeps nothing shared; engine makes all | standing.test.ts |
| A standing arm is shown with its content, never as fresh | standing.test.ts (the census page) |
| Strength fights kept by cards and case; a foe replays its case only | `packages/discover/test/fight-standing.test.ts` |
| One way on passes and is named; harder fight alone still fails | `harness/test/board-ways.test.ts` |
| Far stronger is an advisory entry; run winner fails no-cruise; rows bound | `harness/test/bold-far-stronger.test.ts`, `harness/test/hzb-rows.test.ts` |

Lines for the checker's merge (files not B's):

- `harness/checks/screen/harder-way.check.ts`: `rows: [ROW, "B5.21-one-way-board", "LN379"]`; the `screen.one-way`
  fault's row `"B5.21-one-way-board"`, and its message and fix no longer name `content.board-ways` (the content's one
  way on is fine; the page goes straight on, or draws the one way as going on). Then bind both rows to it
  (`holder: { kind: "check", id: "screen.harder-way" }`).
- `harness/jobs/T5.job.ts`: `full: true` on `causeChunk` and `endsChunk` (sim:cause and sim:ends take `--full` now).
- `harness/run/measured.ts toldOf` may read `makingOf` from @yard/discover.
- `harness/stages/T4.md` line 13: the gate reads that the pack's harder fights stand beside plain ones; a day with
  one way on is fine (LN379). `harness/stages/A3.revise.md`: a card `bold.far-stronger` lists is a reading, not a
  fault (LN380). `docs/yard/harness/DESIGN.md` 1711: `bold.far-stronger`, advisory. `harness/scaffold/content/index.ts`
  line 122's comment names `content.board-ways` and B5.21 for `oneWay`.

## The first game

No file under packages/core, packages/mechanics, packages/sim/src or games/ changed; census.ts is as it was. The
first game's trace and text digest: see Suites.

## Each live game (read only, the trunk's run folders and the lanes)

Read with `fates.ts` (scratch): each census result's arms, their stamps on the content the result was read on (found
in the lane's history) and on the content of the round after it, as the next making would weigh them. No live result
names what it rests on yet; each is stamped from its content found in the history (`bin/was.ts`), so none is made
again for that alone. A round of 20 chunks an arm (200 runs, blocks of 10). The last round's own change stands in for
the next round's, which is unknown:

| Game | Census result | The last round changed | Made again (own) | Shared: the sample decides | Full measure |
|---|---|---|---|---|---|
| beast | 106 arms, content c83523d0 (T5 r8) | r7 to r8: one pool card (Turn It Up), tuning, relics, map, intro | 6 arms, 120 chunks (the card's 2, the 4 grown) | 100 arms, 2,000 chunks; the sample about 18 | 2,120 chunks |
| last-train | 109 arms, content 54995f7f (T4 r1) | T4 r1 to T5 r1: Armour Plate, Ash Hopper, tuning, relics, people, acts | 25 arms, 500 chunks (4 cards, 2 dealt-any, 19 grown) | 84 arms, 1,680 chunks | 2,180 chunks |
| only-skating | 65 arms, content 74eabd86 (T5 r1) | r1 to r2: Frontside 180, twelve foes, intro, tuning | 7 arms, 140 chunks (the card's 2, the 5 grown) | 58 arms, 1,160 chunks | 1,300 chunks |
| delve | none yet (A3 r1's census, 3,920 chunks, running) | | | | 3,920 chunks |

Every past round changed shared content (tuning, a foe, words every run meets), so at each next round the paired
sample decides for nearly every arm: within the noise, a round costs the own arms plus about 18 sample chunks (beast
about 140 of 2,120, 7%); past it, the whole census once, and the log says which reading moved. Strength and tiers are
made once more at their next making (their fights are keyed anew; minutes: beast 2, only-skating 4, last-train 18,
delve 25), and after it by fight. Growth keeps its dead and live arms by their cards and makes its three drafting arms
again on any pool change (they take from the whole pool). The boss reading, pool-seen, player-cause and fight-ends are
made whole on any change, as before (delve's player-cause took about 2 hours at its last making).

One more full making comes first, and it is not this unit's: the trunk's merge of unit HY (`5be829035`) changed
packages/core/src/text (render.ts, words.ts), which the engine's stamp reads, so every live game's measures are made
whole once at their next making, each saying "the engine changed"; changed only after that.

What each live game needs: nothing. At its next gate the measures read the result there and stamp it from the lane's
history; a lane whose last 40 commits of the game's folder no longer hold that content makes every arm once, and the
log says so.

## Not built

- A paired sample for the whole-content measures (player-cause, fight-ends, boss, pool-seen): they are made whole on
  any content change. Delve's player-cause took about 2 hours at its last making.
- The census's grown arms are made again on any pool change (they draft by the whole table).
- A trophy's strength (beast's open ask T5-trophy-strength): LN380 makes a stronger trophy no fault; a trophy that wins
  a run by itself is read by no check (`balance.no-cruise` reads cards).
- The sample's noise is each reading's own interval over the kept runs; a shift inside it on a sample of 30 runs may
  still be a real move the sample is too small to show. The log says the sample's size and the largest shift.

## Suites

On the second machine (2 workers; at most one call of B's at a time; other programs' suites beside it):

- `c480ec0c5`: `node loops/typecheck.ts` clean (35 s). `pnpm game --game stub --workers 2`: 4 of 37 steps failed
  (2,013 s); `--game stub-map`: 4 of 38 (1,725 s); `--game stub-frame`: 4 of 35 (1,835 s). The same failures each
  time, none in B's files: the art check and research tests (pictures are LFS pointers there; the research tools'
  Python); the stop page's story test (an art run's pictures); `lock.test.ts` "a folder it cannot write" (the box runs
  as root); `runlog-read.test.ts` (a 60 s timeout under load; 12 of 12 alone on the Mac); `runs.test.ts` and
  `intake/test/bind.test.ts` (hook timeouts under load; 24 of 24 and 13 of 13 alone on the Mac);
  `gate-measures-cover.test.ts` (GATE_MEASURES lacks HY-b's two checks: HY-b's line for the checker) and
  `live-games.test.ts` (away-runs.test.ts names beast: only-skating's open ask T5-away-runs-live), both the base's.
  The story and art tool steps passed when run again alone.
- `28984bd9d`: typecheck clean (31 s); standing.test.ts 6 of 6 and fight-standing.test.ts 2 of 2; the sample read
  above.
- `28984bd9d`: `pnpm game --game four-dollars --workers 2`: 4 of 38 steps failed (1,705 s), the same files as above
  and `page-checks.test.ts` (a 10 s hook timeout under load; 12 of 12 alone on the Mac). The first game's text digest
  (`packages/sim/test/text-digest.test.ts`, a fast test) passed in every loop. `runlog-read.test.ts` alone on the box:
  11 of 12 (its 60 s test took 84 s beside another program's suite); 12 of 12 alone on the Mac.
- The trace gate's test files timed out on the box (600 s and 2,400 s, one test worker, two trace threads), as they
  did for HY-b; the gate run by its own tool with no time limit: see the last line of this section.
- On the Mac, one file at a time with one worker: board-ways.test.ts 4 of 4, bold-far-stronger.test.ts 14 of 14,
  hzb-rows.test.ts 3 of 3, no-cruise.test.ts 4 of 4, ledger.test.ts 31 of 31, registry.test.ts 11 of 11; `pnpm yard
  ledger check` ok.

Not run on the box: a test that reads a picture's pixels (the art checks, the art tool's finals, the stop page's
composed screens); this builder changed none of them.
- The trace gate by its own tool (`node packages/sim/bin/trace.ts --workers 2 --game four-dollars`, no time limit) at
  `802941d0a` (every change of this unit, before the trunk's last merge): 101 items, 0 differ, identical (2,870 s on
  two workers). The first game's trace did not move.
- At `6a89de02d` (origin/yard-trunk `5be829035` and origin/yard-hy-b `cbba2a084` merged): typecheck clean; `pnpm yard
  ledger check` ok; standing, fight-standing, census and hyck-census tests 15 of 15; board-ways, bold-far-stronger,
  hzb-rows, no-cruise, gate-measures-cover and hyb-no-inline 36 of 36 (gate-measures-cover is green now that the
  trunk carries HY-b's two GATE_MEASURES lines).
