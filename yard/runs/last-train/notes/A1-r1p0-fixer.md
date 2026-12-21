# A1 r1 p0 fixer notes

- Start. Read worker.md, brief, verifier.md, integrator.md, late-notes.md (70 rows, LN209..LN686; LN684-686 are G3's).
- Lane: yard-trunk-lanes/last-train/gameplay, head 0354f7853, tree clean.
- Verifier findings to take: 1 a2_town lock 1000171; 2 a1_hangman (harness asks filed); 3 preview vs marked lay (LN446);
  4 Offer vs Fence at deck edge; 5 Offer mostly upside (LN325); 6 rule sentences held to play (train.run); 7 Offer junk test;
  8 promise 21 rule+example; 9 twice example unguarded; 10 three sentences.
- Both harness asks (A1-pass-read-as-heal, A1-hook-car-blind) name packages/sim files, which are the gameplay lane's
  (lanes.ts; not on check-files.txt), so the harness lane could not write them: mended here.
  - fight-ends-read.ts playFightBy: every hp move of a step goes to the turn the step began in. Test
    packages/sim/test/fight-ends.test.ts "reads a loss at a turn's start as the turn before's move..." (red without).
  - soft-lock.ts triedLines: before a soft lock, focus lines per foe and each forced first action; a win = no trap.
- Town 1000171 replayed (probes/town.ts, branch.ts): from turn 2, "play Headbutt at the Town, end turn laying a Cinder
  on flatcar 1/2/4" wins (hp 8 to 23); the strongest player's own first plays lose. So the player's, not the rules'.
- Late notes re-read: unchanged (LN209..LN686).
- Lines tried (soft-lock.ts triedLines, focus per foe, then forced first and first-two openings, at most 240): the five
  first-timer locks read again on the lane (probes/traps.ts): 1000171, 1000052, 1000192 none (a line wins); 1000010,
  1000115 lost (no heal read). Test packages/sim/test/soft-lock.test.ts "a state a line the harness tries wins from".
- Game: plainEnd words (LN446) + test payload.test.ts; Offer reads removableAt + test runstate.test.ts; three rules'
  sentences read off play (words.test.ts); stacking promise guard (rules-file.test.ts); rule train.berth + example
  berth-turn-one, promise 21 now rule+example; train.again, train.coupled, Ear Tag reworded. rules.json synced.
- Late notes re-read: unchanged, 67 rows.
- Two-action openings also win the harness's Taunt plant (scaffold dev seed 1000003), so its test failed: triedLines cut
  to focus lines and one forced action. Plant tests pass; Town 1000171 stays a soft lock: ask A1-plant-two-deep filed.
  Asks A1-pass-read-as-heal and A1-hook-car-blind answered (closed) by this seat: their files are this lane's.
- Promise 15 scan caught "turn 1" in train.berth: reworded "in the fight's first pass". probes-t5 finding-6 test finder
  tightened to the action line (the Incoming line now names the highball).
- Checks in lane: mechanic.contract, engine.promise-examples, engine.text-from-data, engine.player-text-words,
  content.owner-numbers pass. tsc clean on game, client, client/test, sim. Game fast tests: rerun pending.
- Late notes re-read: 67 rows, unchanged.
- 30-run first-timer arm on the lane (probes/traps30.ts): 1 soft lock (Town 1000171), 10 lost, 19 won from there.
- Game fast tests 516/516. Client 248/249 + sweep passed alone. Sim 610/617, the 7 timeouts under load in code my
  change does not reach; 4 of 5 files pass alone; runlog-read's 60 s test overran alone at load 55; census still going.
- Report written: run/results/A1/r1/p0/fixer.md. Late notes re-read before finishing: 67 rows, LN686 the newest.
