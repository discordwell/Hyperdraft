# A1 r1 p0 unit-7-rules notes

- 2026-12-12T02:45:35Z start. Unit: rules (architect unit 10). Lane: yard-trunk-lanes/gameplay (head 28b40f2dc, architect shape uncommitted). Scratch: yard-trunk-lanes/delve/scratch/A1/r1/p0/unit-7-rules. Paths: games/delve/bible/sync-rules.ts, bible/rules.json, test/rules.test.ts, test/examples.test.ts.
- 02:49Z late notes read: LN1..LN150 (136 rows), none new for rules. Other units run beside me (no notes from them yet at 02:45Z).
- Wrote bible/sync-rules.ts (syncRules pure + main; --check), test/rules.test.ts (parse, rulesFileFaults empty, every example named by a rule, file as sync writes it, sentences <= TARGETS text.rule-sentence and no workshop words, two syncRules unit tests), test/examples.test.ts (each example through runExample, titled id: title; rules; promises N from rules.json). tsc on delve: my files clean; errors only in core run.ts/rewards.ts (other units').
- sync-rules --check at base: one fault, course.forge drafted in the file and not yet in the course module (course unit adds it).
- Waiting on: examples-core (parseRulesFile, rulesFileFaults, runExample), course/noise sentences, three example units.
- 02:54Z fizzle census tool in scratch (tools/setup-census.sh, patch-work.ts, census.ts): a copy of the pack with work.ts counting each op's resolution in the end-of-turn step's Work only (observe's forecast Work discarded at commit); search rung (delve has no fitted policy, so strongOf = search: --bot t2 --policy prior), Hard, dev seeds, one lock slot. Smoke: 1 run, 55 end turns, counts sane. Final census waits for the course/run units.
- sim:loops is blind on delve: loops.ts counts only play actions and ends turns with an empty payload. Filed ask A1-loops-blind (to harness). Full 20000-trial run going to scratch loops-full.txt.
- late notes re-read: no new rows (LN150 last).
- 02:56Z sim:loops --game delve (20000 trials): 0 loops, 52 s. longestTurn on delve lays 0 plays a turn (checked): blind, as ask A1-loops-blind says. No delve op draws, discards or returns a card, so a turn is bounded by the course's blocks.
- Second use (stack.second-use) from the numbers: course.count increments 1,2,3 (Drive Home 1+c(c+1)/2; Fold (w-1)w/2; Temper k(k+1)=2,6,12) rise; course.spike grows +1 a fire (equal steps, holds "at least"); course.tier holds at every start tier but lake-iron (3): a first lift to roots-metal gives +12 M, the second +10 M (dig +3 then +2): the ladder's last-step jump (LN20 (7)) against magnitudePast 10. Tuning, A3's.
- 03:22Z all nine other units in. sync-rules wrote 5 sentences (course.fold-strike, first-hand, snaps, forge; noise.act-count); --check now in step. rules.test 8/8 (added: a promise's named test exists). examples.test 47/48 examples: temper-forecast red (spikes' example wants Temper@-1 in core's forecast; course leaves -1 fires out pending A1-forecast-bounds). Not my path: reported for the integrator.
- tsc delve clean. Checks in lane: mechanic.contract pass (7), engine.promise-examples pass (34), text-from-data pass, player-text-words pass, owner-numbers pass.
- Fizzle census (search rung = delve's strongest; Hard; dev): bare 200 runs (all lost Act 1, 5379 Works) + four 50-run arms with road decks added (12576 Works in all). Only tier ops fizzle: Hone 8.4%, Chisel 6.6%, Cairn 1.2% (all tier 4.0%), topple 1 of 84, hitPer (Burst) 1 of 302; every other op 0.
- Second use through the real step (scratch second-use.ts): Pick lifted once/twice: wood 2/3, stone 3/4, bluesilver 4/12, lake-iron 12/10 (falls), roots-metal 10/10.
- Search rung, bare, real pack: 60 of 60 Hard runs lost in Act 1, 3.3 fights a run (map run). For A2.
- Late notes re-read: 136 rows, none new.
- 03:23Z report written: results/A1/r1/p0/unit-7-rules.md. Final late-notes read: 136 rows, none new.
