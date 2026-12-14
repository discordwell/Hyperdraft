# Harness HZ-b notes

Builder B of unit HZ (brief 5.46, rows LN377 to LN382). Owns packages/discover, sim, players; checks content, balance,
bold, fights, players; harness/targets.ts; the ledger rows its checks hold. Builds items (3) changed-only measures,
(4) one way on, (5) a stronger card is no fault.

## Progress

- 2026-12-14 start. Branch yard-hz-b at 3e2efec85; origin/yard-trunk merged (ef4da3c4e, brief 5.46).

## For builder A: how a gate asks for changed-only measures, and what it is told back (proposed 2026-12-14)

A reads this; B builds it. Say in harness-HZ-a.notes.md if a field is wanted otherwise.

- **No flag for changed-only.** Every measure tool (discover:census, growth, boss, pool-seen, strength, tiers; sim:cause
  through cause-chunk.ts; fight-ends through ends-chunk.ts) reads the result it is about to replace (the file at its
  `--out`) and keeps each reading in it whose content it rests on is unchanged. A tool with no result there makes all.
- **`--full`** (A's part: gate.ts puts it in every measure chunk's command on a stage's first round, item 2): no
  reading stands on other content than the tree's. A reading whose stamp (below) is the tree's exactly is kept, being
  the same reading a fresh play makes (the plays are deterministic; a replay check proves it each time, below); every
  other is made again. Without `--full`, a reading whose own content is unchanged but whose shared content changed (a
  starter card, a foe, the economy: what every run meets) stands when a small paired sample says the change moved the
  measure's readings within the measure's own noise, else it is made again, and the log says which.
- **Engine or measuring players changed**: every reading made again in both modes, `whyAll` says which hash moved.
- **What a reading rests on** (the data shape, `packages/discover/src/standing.ts`):
  `RestsOn = { engine, players, base, own }`: `engine` and `players` the hashes the results already carry; `base` the
  content every run meets (everything but the reward pool's own cards, which count by how an offer draws them: id,
  kind, rarity, place); `own` the definitions of the reading's own cards and every card they name, read to the end
  (a census arm's added cards; a strength row's card; a boss reading's fight: its case and the foes it fields).
- **What the tool tells back**: the result file and its `--summary` line gain `making`:
  `{ version: 1, mode: "full" | "changed", whyAll: string | null, made: string[], stood: { id, on, at }[],
     sample: { arms, seeds, shift, noise, moved: boolean, verdict: string } | null, replay: { arms, same: boolean },
     lines: string[] }`
  `made` the readings made on this content; `stood` those kept, each with the content hash it was read on (`on`) and
  when (`at`); `sample` the paired sample when shared content changed; `replay` the check that a kept reading played
  again on this tree is the same; `lines` the log in words, which A's runner writes to the stage's log and the stop
  page. Reader for A: `makingOf(file)` in @yard/discover (null for a result made before this).
- A standing reading is never shown as fresh: the census page and the check's message name every standing reading's
  content and date.

## Step 1: what a fix round that changes three cards makes again today

Read: every measure keys its chunk cache by a salt holding the whole content's hash (discover bins: census
`census|<contentHash>|<engine>|<players>`, growth, boss, pool-seen alike; strength and tiers `strengthSalt(hash, engine)`;
routes and look the bare content hash). The gate's job is keyed by `measuresStamp` (gate.ts: content, engine, players,
measuring player, commands), and `seedChunks` hands a later round only chunks of the same key. A check reads a result
whose `contentHash` is not the tree's as stale (lab-result.ts readLab), so nothing of an older content is read.

Theory, before running: a round that retunes three reward cards makes every chunk of every measure again. On the probe
pack (14 reward cards) with one player and 40 runs an arm in blocks of 10, the census's first wave is 16 arms (base,
dead, 14 cards) of 4 chunks, 64 chunks, and the second wave reads each failing card grown; the second census after the
three-card change reads 0 chunks from its cache and plays them all, though 13 of 16 first-wave arms (all but the three
cards') could not have changed. Fixture: packages/discover/test/fixtures/round.ts (YARD_HZ_ROUND=three).

Read on the box (95c9a338's parent, 2026-12-14): the probe pack's census, strongest player, 40 runs an arm, blocks of 10,
2 workers: 76 chunks (64 first wave, 12 grown) in 229 s. After the three-card change on the same cache: 76 chunks,
0 cached, 229 s. The first content again: 76 of 76 from the cache. Theory right.

## Step 2: changed-only arms (built: src/standing.ts, src/arm-standing.ts; census and growth bins)

- c?: standing.test.ts 6 of 6 on the box (38 s, greedy player): three cards make three first-wave arms again, each
  kept arm the very runs a fresh census plays; one card one arm; starter and foe changes run the paired sample; a
  rename every run meets moves nothing and the arms stand, the page naming the content they were read on; asked in
  full nothing stands on it; an engine change makes all and says why.
- Theory for the bin on the probe pack after the three-card change, changed only: the three cards' arms (12 chunks),
  the replay (2 one-block arms), and the grown arms (they draft the whole pool by the census's table, so any pool
  change makes them again: grown:dead and each failing card's, about 12 chunks): about 26 of 76 chunks, a third of
  the time, about 80 s against 229.
- Read (box, 2026-12-14): full 76 chunks in 302 s (the box busier than at step 1); after the three-card change,
  changed only, 26 chunks played in 98 s, 32% of the full measure's time. The 26 were as the theory said: the three
  cards' arms, the two replays (base, dead: the same), and the grown arms (grown:dead, k13 and k14 grown). The log
  first named the grown arms "asked another way" (their table moved); a pool change is the deeper cause, so the own
  stamp is now read before the asking.

## Items (4) and (5) (2856ac337)

- (4) Reproduced on the scaffold (the stub's pack) with `oneWay` unstated: content.board-ways failed `content.one-way`
  on 20 of 80 boards (forced days 120 and 132). A map (stub-map) never failed it: board-walk.ts reads a map's ways with
  no walk, and a map goes on by itself from a stop of one way. Now: no fault, the count named in the evidence; rows
  [B5.24-harder-offered] only; the plant content.one-way-day deleted (it planted what is now fine). B5.21-one-way-board
  narrowed (a page that draws one way on as if it were a choice) and LN379 wait on `screen.harder-way`, whose
  `screen.one-way` fault is that page: binding it needs a line in that check (for the checker). content.map-made's
  fork every three rows (B5.27, the owner's golden rule) is left: a stretch "locks you in for a little bit".
- (5) bold.far-stronger advisory: each far stronger card an entry with its reading and fix in the evidence, state pass;
  faults only where the reading cannot be made (no result, stale, unread, a module hiding the damage, a plan's unheld
  kept card). Target strength.far-stronger advisory. LN70 narrowed; LN380 bound to balance.no-cruise (rows LN296,
  LN380), whose plant (a pick that wins every Hard run by itself) still fails it (hzb-rows.test.ts).

## Strength, the whole measures, the history (c480ec0c5, 060466a6a)

- Strength and tiers keyed by fight (Pool.fightContent): fight-standing.test.ts 2 of 2 on the box.
- Boss, pool-seen: wholeMaking; sim:cause and sim:ends take --full and write a making (bins only: src/ is in the
  players' stamp). census.ts reverted byte for byte (it is in the players' stamp); stamps packed beside it.
- bin/was.ts: an unstamped result's content found in the last 40 commits of the game's folder. On hz-b's history:
  last-train found (0.3 s), beast and only-skating not (their lane checkpoints are not on this branch; on the lanes
  they are).
- Live games (fates.ts, scratch): beast r7 to r8 6 own arms and 100 shared; last-train T4 r1 to T5 r1 25 own and 84
  shared; only-skating r1 to r2 7 own and 58 shared. Every round changed shared content (tuning, foes, words).
- Box suites at c480ec0c5: typecheck clean; pnpm game --game stub running (picture tests fail there, as said).
- Local single files (Mac, one worker): board-ways 4/4, bold-far-stronger 14/14, hzb-rows 3/3, no-cruise 4/4,
  ledger 31/31, registry 11/11. live-games.test.ts 1 failed (away-runs.test.ts names beast: the base's, only-skating's
  open ask T5-away-runs-live); gate-measures-cover.test.ts 1 failed (GATE_MEASURES lacks HY-b's two checks: the
  base's, HY-b's line for the checker). Neither file is B's.
- 4e6640894: a dud on a kept arm names the content it was read on (dud-census), the making in its evidence.
- Box, c480ec0c5: typecheck clean (35 s). pnpm game --game stub --workers 2: 4 of 37 steps failed in 2,013 s, none
  in B's files: fast tests 2 of 6,463 (lock.test.ts "a folder it cannot write": the box runs as root; runlog-read: a
  115 s timeout under load); harness tests 9 (gate-measures-cover and live-games: the base's; runs.test.ts a 120 s hook
  timeout, 24 of 24 alone on the Mac; research.test.ts 7: the research tools' Python on the box); intake and stop
  (bind.test.ts a 10 s hook timeout, 13 of 13 alone on the Mac; stop story.test.ts: an art run's pictures); art check
  tests (pictures, LFS pointers on the box). Story and art tool steps passed run again alone.

## A test that read one round for every round (found 2026-12-14, mended)

- standing.test.ts played every round's census on this thread under one reference; census.ts keeps the first game a
  thread loads under a reference, so every census played the first round's pack: the decisions (made, kept) were
  right, being read from the stamps, but "a kept arm is what a fresh census plays" compared the first pack with itself,
  and every paired sample read a shift of 0. Found by a scratch read of the sample on the starter and foe rounds (both
  0.000). Mended: each census in its own worker thread, the round named before it starts (as fight-standing.test.ts
  already did). The bin-level read on the box (step 2) ran each census in its own process and is not touched by it.
- Theory for the sample on the probe pack, 40 runs an arm (packages/discover/test/fixtures/sample-read.ts), before
  running: the starter round (Strike hits 7) re-deals nearly every run; on 30 runs a reading's shift has about twice
  the spread of the measure's own interval, so the sample reads moved and every shared arm is made again. The foe round
  (the boss's foe +10 health) changes runs only from the boss on: moved too, less surely. The rename: 0, they stand.
- Final: trace gate by its tool at 802941d0a 101 items, 0 differ; at 6a89de02d (trunk 5be829035 merged) typecheck
  clean, ledger ok, my files 15/15 and 36/36. Report at yard/notes/harness-HZ-b.md.
