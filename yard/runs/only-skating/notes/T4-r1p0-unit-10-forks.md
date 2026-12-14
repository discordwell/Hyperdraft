# T4 r1 p0 unit-10-forks: notes

- Lane: yard-trunk-lanes/only-skating/gameplay. Scratch: yard-trunk-lanes/only-skating/scratch/T4/r1/p0/unit-10-forks.
- Paths: players/{forks,measures,decks,record}.ts, bible/forks.json (job only), test/{forks,measures}.test.ts.
- Read worker.md, brief, architect report, late notes (LN257..LN361, 50 rows).
- 18:30 Read last-train's players/ (forks, record, measures, decks, tests) as the pattern; T5.job.ts forksJob, job.ts parseSpec;
  sim makeBot (t2, p4 LookaheadBot hub rollouts), drafter lift; discover ROUTE_SHAPE, lab playOut, shaped.
- Pack still the scaffold; every sibling stub throws. Plan: write players/* + tests against the contract content now;
  time one chunk per fork when the pack is whole.
- Route partner decks: sim7.py ROUTES (page pack): long_rail=pop_out, tre_flip=roll_away, method_air=hang_on,
  indy=tail_grab, crooked=crooked_grind, fs180=frontside_180, three60=three_sixty, scout=scout_the_spot,
  nose_guard=shrine_nose, bearings=bell_metal_bearings, trucks=organ_pipe_trucks, grip_tape=slate_grip_tape.
- Routes fights: 6 elites + 3 bosses. Parties in fights: 15.
- 18:35 Wrote players/decks.ts, record.ts, measures.ts, forks.ts; tsc clean on my files (a sibling's ride.test.ts has errors).
  test/measures.test.ts: 24 pass. Next: test/forks.test.ts, then wait for the pack to time one chunk a fork.
- Choices: every arm plays base runs (tag run) so LN315's readings are on every arm; parties' neutral read on the pool's
  first 16 seeds (all for ride-pays); dummies on the pool's first 48 seeds, hands on the first 12, so a job cut into
  chunks reads them once; route grow orders for draw-grows are mine (decks.ts ROUTE_DECKS.grows).
- 18:45 test/forks.test.ts written: 25 pass, the 5 "on the pack" fail: content/keys.ts `fight(k)` returns caseId(k) and the
  page's keys have hyphens ("a1-sacks"), which core's isContentId refuses. Contract change needed (integrator's).
  record.ts reads a case's spec through `fightSpecOf` (by the id `fight` gives), so it works with either fix.
- Recorder tried on test/helpers/fixture.ts (scratch try-fixture.ts): fights, 720s, let-offs, Winded, neutral reads and a
  run all record. Waiting on act3 and the keys fix to time chunks on the pack.
- 18:40 forks.test loads the pack in beforeAll (a pack that will not load fails only that block). Job runner: chunks run
  one after another, each holding `workers` slots; wall = sum(chunk thread-s)/workers. Scratch: ids-hook.mjs (scratch-only
  load hook that makes the page keys valid case ids) and time-units.ts (times one unit of each kind a fork).
  Waiting on act3.ts (Monitor).
- 18:55 act3 was built (my "not built" grep matched a comment). Pack loads with the scratch id hook. Unit timing, one
  thread, machine's 8 slots otherwise held (scratch time-all.log): reference run 1.3-3.3 s (neutral read on), lookahead
  run 31.8 s, dummy 0.1-1.2 s, fight under 0.2 s. Estimated job: about 41,000 thread-s, 62% fork offer's lookahead.
  Threads now dealt units in turn (forks.ts `dealt`/`gather`) so the lookahead spreads over every thread.
- 19:20 Bailiffs now counted from the debt's standing list and its events (a boss's first come in as the fight opens,
  before any step). playRun takes an optional `from` state. Dead-gift replays checked on a planted run (scratch
  try-dead.ts: 11 plain fights replayed with Nerve dead). CLI chunks run for offer, step-720, ride-pays, gift-size
  (scratch chunk-*.json). Job: chunkThreadSeconds 1500 (mean), workers 4, wallBudget kept. forks.test passes whole (31)
  under a scratch vitest config that fixes the case ids; in the lane 26 pass and the pack block waits on keys.ts.
  Running the T4 gate in the lane.
- 19:35 T4 gate with the scratch id hook: all ten pass. Filed ask T4-forks-lift. Report written:
  run/results/T4/r1/p0/unit-10-forks.md. Late notes still 50 rows (LN257..LN361).
