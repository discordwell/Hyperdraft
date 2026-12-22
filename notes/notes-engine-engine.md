# join lane: notes (~/wt/engine, pelagic/engine)
- All five lanes, value, pelagic/main and players/moves are merged. Old ink module, rival, unbuilt and the tests of the old design document are gone.
- 07:23 SPEED, same random player, same script, events off, both engines in turn on this machine: a turn 0.23-0.31 ms, play/pelagic-b 0.61-0.80 ms (starter and mixed decks). More than twice as fast.
- 07:20 whole runs by the bot: sim-runs --game pelagic --bot t2 --runs 8 --run misc=1 --run take=-8 --run takeDay=0: 8 of 8 on Regular reach Carmine and win. Without those three weights the sim's own table (another game's) takes no card.
- Played by hand, seed 11, Hard: fights 1 to 3 (kept in /tmp/play/a.cmds).

08:25 (join, last stretch)
- pelagic/main be1e8bb2e and pelagic/value a35273764 are merged. HEAD a96ae029a.
- roster: every animal has its own figure; crew list is six names. The line on the orders says "you win" / "and you go down" (FallView.ends). A blow is told before the rise it brings (foeTakes `told`). Joining cards count their own joining on the card.
- Frenzy: Through on every strike, in words.ts, terms.ts, observe.ts, rules.md.
- Tests on the worker at a96ae029a: games/pelagic core protocol players without soak: 176 files, 1979, all pass. art: 13 pass. tsc clean outside client/.
- Red on the trunk too: sim text-digest, sim spread (both cases, a6ec18b3a too).
- Speed: 0.19-0.39 ms a turn against 0.46-0.74 for play/pelagic-b, turn about.
- Bot, Regular, dev 0..8 before the frenzy change: 8 of 8 won, about 0.3 health a fight. After it: seed 1000024 lost in act 3.

08:42 (join, done)
- HEAD ac8808d94: pelagic/main 761324f39 merged; a line that brings several has each join, be answered and make room before the next (fries, raise_*, rejoin_all/cheap, an ink's ghosts).
- Worker at ac8808d94: pelagic, core, protocol, players, wiki without soak: 205 files, 2400 pass, 1 skipped. art 13, audio 18. tsc clean outside client/.
- Bot, Hard, dev 0..4 at a96ae029a: 4 of 4 reach Carmine, 2 win.

09:20 (mend: the faults of the three checks)
- Baseline ac8808d94: games/pelagic/test 32 files, 1003 pass (27 s). Repeats: `PELAGIC=~/wt/engine/yard python3 ~/coordinator/twin/cases.py`, ~/coordinator/law/{k,i,h,f}.ts, /tmp/pt/*.cmds.
- Decided: a copy shares the 99 of what it copies (by line and first bearer), so every chain ends; named things are followed to their new body, then picked anew; Shoal counts every other follower that has struck this turn; a Rake is no strike, so nothing "when it is hit" hears it.

09:32 (mend)
- Lead's answers of 09:20 taken: a Rake is a hit and no strike (Ev.raked, name `raked`; cards that say "strikes" have `if not raked`); the 99 is per line, all bearers together (`ledger.used[line.id]`), told as `most`; past 100000 steps or 200 deep nothing more answers, told, nothing throws.
- First set committed with tests (fall, foes, round, together). The baseline with the new tests stands in /tmp/base (all of them fail there).
- Left: 15 untold events, 18 Silt, 20 Dazzled blow, 21 grown card in hand, 22 payProblem and heading, 23 try, 24 names, 25 refusals; then merge pelagic/main, twin (/tmp/twin2), bot runs, times, text fight.

10:02 (mend)
- Committed since: core/protocol (HitAnswer.amount, MechAbout.sure, cardHead's `now`), what a card gives is told (events becomes, given+gives, heals, missed; test/told.test.ts), refusals name the strikes, "all strike/eat/guard X". pelagic/main a90567ce7 merged (88d776934; rules.md the one conflict).
- After the merge core, protocol, wiki, players: 1434 pass, 2 fail, the two known of the trunk (chassis-lines board people; wiki people page of Harrow). told.test.ts uses the water's own hunt (w.game).
- Twin (/tmp/twin2, ref.py brought to the lead's answers): cards 12: 1598 of 1598 same; turns 700+900+900: 7 differ, 3 mended (Salp under Carve the Marrow; a cucumber on top while its own play still runs), 4 not faults (Argonaut twice by Pyrosome follows the named one, by decision; the twin forgets a Squat Lobster's source).
- Law scripts (copy in /tmp/law, w.ts reads the water's game): what is left bad was bad by its own expectation at ac8808d94 or is the lead's decision (Rake, 99+1 as the told mark).
- Times, both trees by turns, machine busy: a whole turn 0.45-0.84 ms now, 0.61-1.07 at ac8808d94 (/tmp/speed.ts).
- Text fight by hand, Hard, seed 808, A Curtain of Threads: won turn 6, 8 lost (/tmp/pf.cmds).
- Bot runs: sim-runs with value's flags (--probes 1 --distinct 1 --max-steps 6000 --policy games/pelagic/players/run-policy.json), /tmp/runs-hard.txt.

10:16 (mend, done) fd37ae5ad: bot Hard dev 0..10 (value's flags) 10 of 10 win, 294 s a run a thread; spendExtra: what rose goes last. plan.test.ts (from the trunk) takes minutes on this machine.
