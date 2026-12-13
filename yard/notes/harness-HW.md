# Harness unit HW: stages that wait for the harness, measures that say where they are, referees that are heard

You want to one-shot these games and you do not playtest for defects. Against the eight gaps, the harness now:
1. Reads the money a count pays, and plays a card after the cards it needs, as a person would. A stage whose only
   failing band waits on the harness waits, says what for, and goes on by itself when the fix lands, spending no
   round. Your third game can go on: its count faults left are its own, and its held-back readings should now count.
2. Shows how far every long measure has got. A part far behind the rest is named stuck with the command that replays
   it, and past a harder line the measure stops with that as its fault; long gate measures run in the background.
3. Ends every story, style, mechanic and pool stage by its referee's lists: its own faults fixed in the same round and
   checked by a second reader, tuning notes sent to their stage, your readings on the next stop page.
4. Lets the mechanic check walk a game where beaten enemies stay on the board.
5. Holds a stage, naming the test and spending no round, when a test of the harness or of another game fails.
6. Fails any art reading taken by an older measure, with no pictures needed. All five games' readings are current.
7. Gives every game one reference script and one name search, and finds a web address in any research file.
8. Answers 90 of the 180 open asks to it; 9 are set aside; 81 wait.

The check fixed six faults, among them a referee's note that could be lost and an honest slow part that could be cut.
Still not done: the measuring player now and then ends a turn with nothing played; a short measure or the simulator's
own tools can still hang without being named; the text game shows no intro.

---

## For the maintainer

Branch `yard-hw-a`: builder A's commits, builder B's (merged with no conflict), builder C's (`4788d9e93`), the trunk
(`62829c17b`), and the checker's lines and mends. The independent check, each reading with its theory:
`yard/notes/harness-HW-check.md` (log `hw-check.notes.md`). The builders' reports: `harness-HW-a.md` (in this branch),
B's and C's on `yard-hw-b` and `yard-hw-c` (`yard/notes/harness-HW-b.md`, `harness-HW-c.md`); the plan:
`harness-HW-plan.md`.

### What was built, with its commits

| Gap | What | Commits |
|---|---|---|
| 1 | Counts: core `CountMove` `pays` and `charges`; the reading's plain player plays a count's makers before its reader (sim `makers-first.ts`); share probes a card again with the count's reader in hand | B `e33ac7886`, `83af9ea86` |
| 1 | The search keeps one line of each outcome (`T2Params.distinct`), and the measuring player sets it | B `27452b443`; check `43adf076a` |
| 1 | A band whose every item waits on asks to the harness holds the stage (ASKS_HOLD), says which asks, and is read again when they close; `--regate` gives a band round back | A `76dedcd2b`, `7e8599370` |
| 2 | Every discover tool and `sim:cause` writes a progress file; stuck past Q3 + 3 IQR (at least 3 Q3), stopped past Q3 + 10 IQR (at least 20 Q3 and 3 times the slowest finished), exit 3 with a replay; `pnpm discover:chunks status|missing|one` | B `45f16ebf9`, `dd9b862a8`; check `248775a21`, `ba897fc6d` (out of the run's record) |
| 2 | The runner reads them: STATUS.md "Measures running", `yard status`, `yard wait`; a gate's long measures run as a job in the lane (MEASURES_HOLD); a stopped measure halts the run (STUCK_HOLD) | A `da7b6019b`, `7e8599370` |
| 3 | A referee's finding is `{ what, worst, of: gate, tuning or owner, stage? }`; several.js gains Fix and Confirm; tuning carried as a late note at its stage; owner readings on the stop page; drops journaled and asked | A `734c5ce8f`, `5aa7ac133`; check `9fb7f0416` |
| 4 | The contract probe fells a room through `defeatEnemies` where foes stay at 0; the held-falls plant reads the held count; a hold-then-let walk | B `d960ef558`, `b153cd391` |
| 5 | A stage end failing only on tests not the game's holds (TEST_HOLD); the intake test derives its lists | A `5849f00ef`; check `2dde8d011` |
| 6 | The method is hashed over the code the measure runs; `methods.test.ts` (no picture); `restamp.ts`; the four live games restamped | C `30072bd85`; check `d81508c28` |
| 7 | `tools/research/refs.py` (one script, a seal, `verify`), `names.py` (five sources), tags, belongs, titles, parity mends; `research.names-searched` at T2 | C `03e719fa6`, `9ba11b33e`, `d114328e7`, `e41d72eef`; A `476824a76`; check `bae62e7bb` |
| 8 | The asks: B's rules and content, C's screen and words, A's intake rule (a row no measure reads held by its stages' seats) and a process older than its round | B, C, A as their reports list; A `2716fb1db`, `610c64267`; check `101f1c162` |

### Each ask, by id

**Answered, 90.** The second game (`delve`), 18: A1-forecast-bounds, A1-fence-one-choice, G2-fence-one-way, G2-fence-buy,
G2-after-raise, A3-tick-credit, A3-block-strip, A3-move-foe, A3-guard-stays, T3-routes-tier, A3-seeds,
G2-keepsake-leave, A1-forecast-words, A1-story-command, A1-loops-blind, LN294-holder, A1-scene-narration,
LN306-holder. The third (`beast`), 18: T5-count-money, T5-noise-order, T4-gated-makers, T5-search-order,
T5-leaf-after-end, T4-cleared-stays, T4-held-falls-masked, T4-probe-held, T5-loss-read-as-lock, T5-lock-healthy,
T5-growth-table, T4-count-same-step, T5-relic-value, T5-trophy-leave, T4-zero-pay, T4-look-alike-fate, T4-hero-lost,
T4-row-counts. The fourth (`last-train`), 33: T1-loop-w1-ln238, LN209-, LN210-, LN211-, LN219-, LN220-, LN221-,
LN225-holder, T3-run-after-draw, T4-after-draw, T3-lose-for-run, T6-stale-anchors, T1-refs-tool, T1-sources-address,
T1-lint-common-word, T1-refs-seal, T1-refs-batch, T1-tags-no-map, T2-names-parity-row, LN222-holder,
T6-foe-ahead-facing, T6-car-coverage, T6-screen-readings, LN304-, LN305-, LN308-, LN309-, LN311-, LN312-holder (the
last six bound by the check with HW-intake's rule). The sixth (`only-skating`), 21: LN257-, LN258-, LN259-, LN260-,
LN261-, LN265-, LN267-, LN269-, LN271-, LN273-holder, T1-threat-loot, T6-stale-anchors, T1-data-address, T1-tags-bare,
T1-lint-owner, T1-titles-table, T1-parity-empty, T1-titles-name-left, T1-cite-carry, T2-names-parity-row,
T1-ln274-holder, LN266-holder, LN270-holder, LN317-holder, LN319-holder.

**Set aside, 9**: beast's LN152-, LN153-, LN170-, LN171-, LN173-, LN176-, LN179-holder (each names the old mechanic,
whose general fault a check holds since HV); delve's LN240-holder (the game's own pool); last-train's
T1-rendered-route (the owner's question at stop 1).

**Not answered, 81, every one the harness's.** Delve 30: A1-route-carry, A1-text-intro (the pack's data exists; the text
game prints none), A3-bench-keepsakes, A3-fit-partner, A3-no-cruise, A3-offer-lean, A3-relic-words, A3-run-keepsakes,
A3-scaler-as-run-plays (the census and far-stronger), G2-names-art, G2-run-history, G2-seed, T5-census-smith, LN136-,
LN137-, LN138-, LN139-, LN140-, LN141-, LN146-, LN147-, LN233-, LN234-, LN235-, LN237-, LN238-, LN295-, LN296-,
LN297-, LN298-holder (the censuses). Beast 15: T1-questions-answered (its T3 half), T3-refill-line, T4-cage-words,
T4-incoming-hold, T4-map-act-leads, T4-nan-order, T5-card-now, T5-end-turn-full-hand (its fault seen once in 635
turns), T5-kept-page, T5-offer-gloss, T5-target-slot, T5-text-intro, T7-pen-source, T7-rest-seen, T7-step-clump.
Last-train 19: LN212-, LN214-, LN215-, LN218-, LN223-, LN224-holder, T1-train-growth-reading, T2-away-span,
T2-herd-count, T2-scene-stop, T2-trouble-mark, T3-drawn-this-turn, T4-counts-reading, T4-fell-to-win, T4-forks-lift,
T4-l62-probe-heat, T6-moving-ground, T6-train-figure, T6-train-stage. Only-skating 17: LN262-, LN263-, LN268-, LN272-holder, T2-ending-by-fact, T2-party-mark, T2-tip, T3-fixture,
T3-hub-at-stop, T3-hub-refuse, T3-line-goal, T6-map-shut, T6-pose-lift, and LN321-, LN323-, LN324-, LN325-holder, filed
while the check ran (the same class as HW-intake's rows: the generator below binds them the same way).

### What each live game's next stages meet, and must change

- **The third game (beast), T5 first.** Its lane merges the trunk with one conflict, `packages/sim/src/soft-lock.ts`
  (its own T5 r5 wrote `stillHealthy`, the same rule as this unit's `healthyAt`). Then `content.counts-explained` still
  fails, now on the game's own faults: the dares' claims lack `pays`, and the big noise shows in 15 of 31 fights. Its
  measuring player reads trusted (1.1% of turns beaten on 40 runs, line 2%), so the census, the growth measure and the
  boss reading are read. Every lab reading is remade as a job; its test `it.fails` on the held-falls plant passes now.
- **The second game (delve).** A3's next gate makes its measures as a job (`pnpm yard wait --game delve`) and names the
  tier reading; its forecast pin reads "health"; G4 meets `screen.money-always-shown` (LN294) on its client.
- **The fourth game (last-train).** T5's gate makes its measures as a job; T7 meets both screen checks (money, an
  installed card in its carriage); its research's `measure_refs.py` retires for `tools/research/refs.py`.
- **The sixth game (only-skating).** T3's next round has the fixer and confirm seats; T5 reads a boss that takes loot.
- **The first game.** Nothing it plays moved: its trace gate reads 101 items, 0 differ, and its text digest is equal.

### The commands, from `yard/` on the trunk after the merge, in this order

**First, with the merge commit**, the two live games' pins of the old faults (each passes after, on a scratch copy; left
as they are, every other game's stage end holds on them):

```
perl -0pi -e 's/it\.fails\("break: a progress that counts what the dare holds/it("break: a progress that counts what the dare holds/' games/beast/test/game.test.ts
perl -pi -e 's/After it: HP /After it: health /g' games/delve/test/probes-r3.test.ts
```

**The third game's T5**: answer its asks and place its note (their lines are in the full list below, `--game beast`),
then merge the trunk into its lane by hand, then read round 6's gate again:

```
cd "$(pnpm -s yard stage where T5 --game beast)"
git merge --no-ff yard-trunk -m "merge(beast T5): the trunk into the lane"
git checkout --theirs yard/packages/sim/src/soft-lock.ts
printf '\n/** The lane'"'"'s name for the same rule (its T5 r5), as its test reads it: half his most health. */\nexport const stillHealthy = (from: GameState, _start: GameState): boolean => healthyAt(from);\n' >> yard/packages/sim/src/soft-lock.ts
git add yard/packages/sim/src/soft-lock.ts && git commit --no-edit
cd -
pnpm yard advance --game beast --regate T5 --why "the counts reading reads money and plays a reader after its makers, and the measuring player keeps one line of each outcome (asks T5-count-money, T5-noise-order, T5-search-order; harness HW)"
pnpm yard wait --game beast
pnpm yard advance --game beast
```

**Then every other line**, binds before asks (all 124 ran twice on copies of the four run folders and the ledger: 0
failures, the second run changing nothing): the file `yard/notes/harness-HW.commands.sh` in this branch, one command a
line, run in order from `yard/`.
