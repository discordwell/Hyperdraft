# A3 r1 p1 fixer notes

Lane: the gameplay lane of beast (branch `yard/beast/A3`), head at start `6d1fcfa8f`.

## Start
- Read worker.md, the brief, the integrator report (`run/results/A3/r1/p1/integrator.md`).
- Integrator findings to fix (its section 6): drafter stale, Dread and Crowd clear no act, counts-explained, core-share,
  look-alike, same-play cards, Counting Man slow, forks.ts playUnit throw, Reading Glasses words, Found Footage cost.
- 22:12 Fixed forks.ts: playAct extracted; a fight start that is the run's end (forfeit owed) is the act lost there (record.ts lostAtStart). Test forks.test.ts "a forfeit owed ... loses the act at that fight" (fails without: "playFight: the start is not a fight").
- 22:12 Read action words: "read: make cards better" (no count; Reading Glasses makes 4). Tests probes-r9 R5, probes-r7 F8 updated. Ask to graphics to file: client offerWords says "Make a card better"/"Pick one card".
- 22:40 Look-alike: MORE says barsByHeads, barsByUsed, scareByUsed with their floors (Packed House, Bars on the House, Bargain Bin). Gift Card vs Check the Locks/Encore left.
- 22:45 Going Live in the census's Volume deck (players/census.ts); census-routes test names it.
- 23:20 Dread theories, 10 dev seeds each, act of Act 2's size, reference player (scratch act-var.ts, av-*.txt). Base 0/10, 3.6 fights, 40 health a run paid at held doors, never bursts. Bars on makers 0/10 (4.9 fights); stacks doubled 0/10 (3.2 fights, held 45: more run-ins, more holds); draw on makers 0/10 (hits down, holds up); a flat 14-bar card 0/10 (4.7), two 0/10 (5.1); control (Free Samples, prizes) 0/10; Under the Covers as bars of all the stacks (built, measured, reverted) 0/10 (3.9), two 0/10 (4.6); kitchen sink 1/10 (6.1, dies at the boss), plain-fright 1/10 (6.2). The Dread's cards act below plain cards in an act: open, with these theories.
- counts-explained faults (scratch counts-faults.txt): big noise turn (Echo Chamber), Starstruck shows 23<24, On Camera shows 2 and never hurts, Creeped Out claims turn, Used up turn 10 (the give-away's hand pick is a choice step, which sim counts.ts reads as the turn).
- (times above after 22:12 were off; the clock reads 22:45 now.)
- 22:40 sim counts.ts: a choice a card's play pauses for (Give It Away's pick) is that card's, not the turn's. Test counts.test.ts "Give It Away's pick raises Used up as a card, never as the turn" (fails without: turn 8).
- 22:40 Count claims: big noise claims the turn (Echo Chamber's carry; claims test adds it), Creeped Out claims the card alone (the reading's deck holds no turn maker; ask to file), On Camera claims Hype only. Rerun: only Starstruck (21 of 24) and On Camera (2) left, both shows-nothing.
- 22:44 Starstruck a third softer tried for L116 and the count: showed in 21, not more; reverted.
- 22:46 Refit started: sim:fit --hard --policy prior, dir scratch fit/, write players/run-policy.json, 4 workers (log scratch fit.log).
- 22:50 Asks filed: A3-read-offer, A3-starstruck-line (graphics); A3-count-turn-makers, A3-count-feeds, A3-share-heard (harness).
- 22:50 Look-alike: Lights Flicker says "and then it has none" (not "and is gone"); words.test.ts regression (fails without: Packed House, Bars on the House, Flicker pairs). Gift Card (true pair) and Give It Away/Bargain Bin (the check reads "used up" in a count's words as leaving) left.
- 22:52 Crowd theories (10 seeds): base 0/10 (eyes 6), Act 3 payers 0/10 (boss), three Plus Ones 0/10, with Packed House 0/10 (6.4 fights, held 15, hits 65: dies at the boss). Open.
- 22:53 Fit restarted with 6 workers (resumes its 31 labels); round 1 has 637 labels.
- Checks in the lane, my head: text-from-data, player-text-words, promise-examples, owner-numbers, mechanic.contract, scales-said, map-made pass (gate); card-words, count-twice pass (band).
- Late notes read again: 134 rows, none new.
- 23:05 Dread more: Double Feature in 0/10 (3.2 fights), two 0/10 (3.1); Squeeze In 0/10 (3.9), two 0/10 (4.7, held 23, hits 47). Traces (scratch act-trace.ts): the Dread's cash-in and landings run the whole room in on one turn with a starter's bars up, and the reference player holds for 20 to 42; a plain deck runs things in one or two at a time and holds for 2 to 14.
- Filed A3-fate-count-words (harness).
