# Harness unit HV-b: the checks your play of the third game asked for, and a soft lock found before you meet it

You sent the third game back because you could not say what the tally did, the pot played as bars, the mechanic was
thin, and you could wait in safety. The harness now holds every game to each of those, and the kept slice v0.5 fails
each as you found it:

1. **Every count a fight shows is explained by play.** A module declares each count it shows, with the sentence a
   player would say of it; the harness takes each count away on a copy of the fight and plays on, to see what it does.
   v0.5's days on the door stood in 32 fights and showed nothing in any of them.
2. **No two counts for one job.** v0.5's pot does the job of the bars and Fright together: raising both gives back what
   taking the pot away takes, on 38 of 61 steps. The bars and Fright, each needed for a catch, pass.
3. **A core mechanic's share of the pool**, held to the floors counted from Slay the Spire. v0.5's days (4 cards) and
   pot (3) are under five cards, and the pot, Hype and Fright have too few trophies.
4. **No safe place to wait.** A player that holds back everything that ends a fight for four turns loses 3 more health
   in v0.5's middle ordinary fight; its line is yours: hold the door, Lean on It, Duck, Put Up Bars.
5. **A soft lock is found before you meet it.** A first-time player plays every card it holds. On the build you played
   on 11 December, its first turn left 6 fights of 8 that no player wins from, though the searching player wins each
   from its start. On v0.5, after the mend, none.

Not done: the second and third games declare no counts yet, so the first three checks read nothing on them until their
next stage declares them; your log of the soft-locked run is not readable on today's engine (its start differs).

---

## For the maintainer

Branch `yard-hv-b` (builder B of unit HV), merged with `origin/yard-trunk` at `ceb441bec`. Log: `harness-HV-b.notes.md`
(the data shape, each theory before its run, where it was wrong).

### What was built, with its commits

| Item | What | Commits |
|---|---|---|
| 1, shape | Core `Mechanic.counts` and `CountDef` (read, set, the sentence, its claims: raised by a card or the turn, what it does and where in the turn, the core mechanic it belongs to); `CountMove`, `CountGate` in engine terms | `99332b64c` |
| 1, readings | sim `counts.ts` (each count taken away on every step it stands on; moves read on what the engine counts; stand-ins by a fine ladder, alone and together, judged on where the step leaves the fight), `share.ts` (each card's and trophy's role by probes), `wait.ts` (two waiters, the safer kept), `first-timer.ts` (bot kind `first`, kept out of the trace's skills) | `99332b64c`, `07184886a`, `7eda67ab7` |
| 1a | `content.counts-explained` (band, LN172, target `counts.explained`, control): no maker, shows nothing in at least one fight a run, or its sentence contradicted; read on the plain and the first-time player | `99332b64c`, `07184886a` |
| 1b | `content.count-twice` (band, LN174, `counts.one-job`, control): a count another (or two together) gives back on half its moving steps, and that does not work through it | `99332b64c`, `07184886a` |
| 1c | `content.core-share` (band, LN177, `share.strict`, `share.relics`, `share.together` reference-matched; `share.wide` advisory): strict, trophies, together; floors overruled in `plan.shareFloors` with a reason; leans in `plan.leans` | `99332b64c` |
| 1d | `fights.safe-wait` (band, LN180, `wait.cost`, control): per tier, the waiter's middle fight must cost one health a waited turn, the mean clear of its noise | `99332b64c`, `7eda67ab7` |
| 2 | `fights.every-fight-ends` holds LN154: the first-time player's fights not won are played on from turn 2 by the strongest and a wider player; a recorded run that stops inside a fight is played on from where it stops; soft lock = cut at the cap, both lose with the board repeating or the player's work undone every turn, or the strongest wins from the start while the hero was healthy. Client logs (manifest id, client schema, empty cold open) read as the engine's; an older engine's log played loose | `740dc78a3` |
| asks | A3-kept-verdict (`plan.kept`, bold/kept.ts) `985ce2ebc`; narration (`Line.narrated`, `Content.narration`) `e21cb2685`; T7-lost-cells `1ce2555e2`; HU-NH9a (boss reading) `6201314e3`; G-probe-held (the hold-then-let-go walk) `667ab7575`; T4-money-words `233c76e6d`; rows B5.19-elite-pay, LN195 to brief holders `16358e089`; stage texts T3, T4 `a9a8ea0d5` | |

Plants: `content.count-idle`, `content.count-twice`, `content.share-thin` (on the watch fixture,
`plants/content/counts-base.ts`), `fights.wait-free` (Hide, on `plants/fights/wait-base.ts`'s growing foe),
`fights.taunt-lock`, `mechanic.held-falls`. Tests: `harness/test/counts-checks.test.ts`, `safe-wait.test.ts`,
`fight-ends.test.ts` (two more), `bold-far-stronger.test.ts` (two more), `boss-threatens.test.ts` (one more),
`mechanic-contract.test.ts` (one more), `packages/sim/test/soft-lock.test.ts`, `packages/core/test/run/narration.test.ts`,
`lost-close.test.ts` (red before, green after).

### What each new check reads on the games today (theory written before each run, in the notes)

| Game | counts-explained | count-twice | core-share | safe-wait | soft lock (first-timer) |
|---|---|---|---|---|---|
| beast v0.5 (tag, counts declared in a scratch copy) | **fail**: days 0 of 32 fights; Everybody Back In 12 of 45 | **fail**: pot = bars + Fright, 38 of 61 | **fail**: days 4, pot 3 cards; pot, Hype, Fright trophies | **fail**: normal, middle fight 3.0 over 4 turns; boss undecided | 0 of 8 |
| beast, the owner's 11 Dec build (3c759ab2) | not read | not read | not read | not read | **6 of 8 soft locks** |
| beast (trunk, T5 r4 pen) | fail: declares no count | fail: declares none | fail: no core named | **fail**: normal, middle fight 3.0; boss undecided | not read |
| delve (trunk) | fail: declares no count | fail: declares none | fail: no core named | pass: normal 45.0 in the middle fight; elite, boss unread (the plain player loses them) | not read |
| four-dollars (Drunk declared) | fail: Drunk shows in 11 of 101 fights (a player under three drinks never sees a miss) | pass | fail: Drink 10 of 109 strict passes; 2 trophies seen of the research's 9; together fails (only Drink declared) | pass: middle fight 27.0 normal, 92.0 elite, 17.0 boss | not read |

Where I was wrong: the pot is given back by neither the bars nor Fright alone, only both; Drunk reads as unexplained;
the probes see 2 of the first game's 9 Drink trophies; with the mean, v0.5 passed (d): its waiter loses a few fights
the plain player wins while its middle fight costs nothing, so (d) reads the middle fight.

### Each ask, answered (one sentence each)

- **A3-kept-verdict**: a card the plan names in `kept` with the owner's kept row of the game is read apart by
  `bold.far-stronger` and `bold.spike-proved`, which fail only on the others (`985ce2ebc`).
- **LN154, LN153, T7-abandoned-run**: the gate plays on from where a recorded run stops and from the first-time
  player's turn 2, and fails a soft lock with the run named (`740dc78a3`); LN153 (a means every deck holds) is the third
  game's content, A1's to write, and the gate holds it by what it finds.
- **G2-narrated-line, G2-scene-narrated**: a Line may be narrated, the observation carries it, and a content that marks
  its narration keeps the hero's own cutscene words under his name (`e21cb2685`); **A1-scene-narration** is builder C's
  (`text.ts sceneLine` prints a narrated line plain).
- **LN172, LN175**: `content.counts-explained` (`99332b64c`); LN175 (Hype understood) is the third game's verdict on
  v0.5, read by the same check (Hype passes there).
- **LN177**: `content.core-share` (`99332b64c`). **LN180**: `fights.safe-wait`. **LN174**: `content.count-twice`.
- **G-probe-held**: the contract's probe holds the state across two turns and lets it go (`667ab7575`).
- **T7-lost-cells**: a module's run state closes on a lost fight too (`1ce2555e2`).
- **HU-NH9a**: the boss reading is untrusted under `measure.least-wins` (`6201314e3`); the tier reading is not built.
- **B5.19-elite-pay**, **LN195**: bound to their brief lines (`16358e089`).
- **T4-money-words**: the map's prize, shop, study and a fight's pay say `Words.money` and `Words.relic`, and one card
  bettered is one card (`233c76e6d`); a game with no such words reads as before.
- Not answered (each the harness's): A1-route-carry, T5-relic-value, T3-refill-line, A3-fit-partner, T3-routes-tier,
  T5-census-smith, A1-loops-blind, A1-forecast-bounds, A3-tick-credit, T7-pen-source, A1-fence-one-choice,
  G2-fence-one-way, G2-fence-buy, G2-after-raise, T7-rest-seen, A3-relic-words, T5-search-order, G2-keepsake-leave,
  T5-trophy-leave, LN136 to LN141, LN146, LN147, A3-run-keepsakes, A3-bench-keepsakes, A3-guard-stays, A3-block-strip,
  A3-move-foe, A1-forecast-words, A1-story-command, T1-questions-answered, HU-NH9b, HU-NH9c,
  T4-map-act-leads, A3-seeds, A3-offer-lean, B5.14-office, L26.

### What the checker must merge

- `harness/checks/types.ts` (shared): `Plan.shareFloors`, `Plan.leans`, `Plan.kept`.
- `harness/ledger/rows.json`: LN172, LN174, LN177, LN180, LN154 bound to checks; B5.19-elite-pay, LN195 to briefs.
- `harness/targets.ts`: targets `counts.explained`, `counts.one-job`, `share.*`, `wait.cost`; limits `counts.runs`,
  `counts.steps`, `share.probes`, `wait.turns`, `wait.runs`, `fights.first-runs`.
- Builder C: `text.ts sceneLine` and the shell draw a line marked narrated with no name (A1-scene-narration); a fight
  page's count could anchor a tooltip with its `CountDef.says`.
- Builder A: a log is read on its own build (`run/on-build.ts`, HU-NH9b) so the owner's soft-locked log is read; the
  protocol's replay should accept a client's header (manifest id, schema times a hundred plus its own) as sim's
  `shellLog` does.

### What each live game must change (one sentence each, for its next stage)

- **delve (A3)**: declare each count its modules show in `counts` (ore, the walls, the lights, the Cracks, the told)
  with `mechanic` naming each road, and name Struck Lode in `plan.kept` with LN80.
- **beast (T4)**: the pen and the dare declare each count in `counts` with its sentence and claims and core mechanic,
  and each module's `run.close` must read a lost fight's state (it now runs on a loss).
- **four-dollars**: nothing; its trace and text digest are unchanged (below).

### Suites at the final head

At most two workers, on a machine whose eight worker slots the live runs held throughout:

- **The first game's trace gate** (`node packages/sim/bin/trace.ts --workers 2`, at `233c76e6d`, the last change to
  the engine, the sim or the mechanics): **101 items, 0 differ, identical** (3,535 s). Its text digest sample
  (`packages/sim/test/text-digest.test.ts`): 2 of 2, equal to the record. The first game's records did not move.
- `pnpm game --game four-dollars --workers 2`: every step ok; fast tests 5,337 passed, 4 expected fail; harness tests
  538 of 538; the ledger ok; every typecheck. Three files timed out under load: two the loop ran again alone (pass),
  and `checks/screen/test/registry.test.ts` (a hook's 10 s), which passes alone (2 of 2).
- `pnpm game` on the fixtures: stub (a runner test timed out under load, passes alone), stub-map and stub-frame: exit 0.
- `pnpm typecheck`: clean. `pnpm yard ledger check`: ok; the registry refuses no check.
- The dry run (`harness/test/dryrun`, one worker): 43 of 43.
