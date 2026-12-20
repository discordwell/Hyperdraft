# A4 r1 p0 fixer notes

Lane: the gameplay lane of beast (yard/games/beast/...). Scratch: the seat's scratch folder (pnpm yard stage scratch).

## Start

- Read worker.md, the brief, the integrator's report and notes. No notes of mine before this.
- The integrator's found list (of: gate, stage A4): optional steps unbuilt (A1-optional-steps); audio.test.ts expects one boss (A4-audio-bosses); story.seams reads no safe place (A4-seams-safe, harness); no browser for frame facts (A4-gate-browser, harness); checkpoint leaves git rm uncommitted (A4-checkpoint-removed, harness). Tuning (A6): no player wins.
- Plan: read late notes; check lanes for audio/; build the optional steps (judge, page line, pay, or-prize choice, bots); read LN319/LN325 against the stage's result.

## Progress (after compaction)
- Steps built: types (StepJudge/StepPay/CageStep/StepOwed), data.ts readStep + cage check faults, cage/steps.ts (judge, pay, or-prize hub, tip), index.ts wiring (run.close, hub, value, observe), words.ts stepLine, audio cue step, act1/2/3 cases carry steps via cageStep.
- Core: map.ts keeps a fight dealt ahead (tip) on entry and names it on the plan; state.ts doc.
- games/beast/test/steps.test.ts: 15 pass.
- Next: client (fight-page step line, reward-page hub offer), suite, gate, sims, report.
- Client: StepChip in CageCounts (cage.tsx), BonusOffer on the reward page (views.tsx rewardParts.bonus), step beat (beats.tsx), parity wait A1-optional-steps dropped. client/test/bonus.test.tsx (3). engine.test.tsx ends test counts the bonus heal (tenant's Stay for tea pays as hold clears). Client suite: 450, 448 green before the engine test fix; engine test 21 green after.
- Next: pnpm game, gate, sims, report.
- pnpm game (1st): client 450 green; fast tests: 5 examples red (tenant room's bonus now pays: step:1 + heal) and one real defect: tenant-burst showed step:1 though the moth burst out. Cause: clean judged on `cornered`, which a door clears for a thing shut. Fix: CageState.escaped (bursts' count, never lowered), burst() adds; clean reads it. Examples updated (past-nerve, panic-duck, hold-door at 60 hp -> 63, dare-owed-lands final 70). Others red under load were timeouts rerun green; audio.test.ts:209 is graphics' (A4-audio-bosses).
- Examples + steps green (73). Fast tests (beast, core, protocol, sim, wiki; 251 files): one red, packages/sim/test/runlog-read.test.ts timeout (87 s alone vs 60 s; noir content, no map; not touched).
- Sims 40 dev each: random 40/0/0 both; greedy Regular 3/33/4, Hard 15/25/0; none won, none capped.
- Probe (12 greedy dev runs): 146 fights, 76 with a step, 62 step pays, 21 offers, 15 taken.
- A1-optional-steps answer refused (declined already).
- Report drafted at run/results/A4/r1/p0/fixer.md; gate (yard check --stage A4) running, boss measure slow.
- yard check --stage A4 (inline measures) too slow (boss measure > 50 min), stopped; stage gate A4 run (its parent hit my 50 min timeout; the check child finished and wrote verdicts, moved to scratch verdicts-A4.json).
- Gate: every reading gate passes; every-fight-ends unread (measures job) as integrator. Bands: boss-threatens unread, core-share as before, counts-explained NEW fail: share reading credits held Running Commentary's Hype reading to every card; probe states now hold it as greedy goes further. Probe: with steps stripped, Hype converters 5; with steps 104. Left to band round (open, band content.counts-explained).
- pnpm game run 2 in progress.
- pnpm game run 2: 41 of 42 green; the red is audio.test.ts:209 (graphics, A4-audio-bosses); timeouts reran green alone (runlog-read included).
- Report written: run/results/A4/r1/p0/fixer.md. Done; returning the result.
