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
- 23:40 page.says-true and page.every-card-renders pass (gate). core-share's one fault: content.share-relics on used up (scratch share-faults.txt). Slow player (never holds) dies in fights 1-2 with any deck: holding is the play.
- Report drafted in scratch (report-draft.md). Fit round 1 at 359 of 637 labels. Look-alike rerunning.
- Late notes read again: 134 rows, none new.
- 00:40 Fit done (5,789 s this session): 975 labels from 60 runs; round 1 lambda 3, round 2 lambda 1000. Split-half where it matters 91.8% of 316 (card 80.6% of 103, board 97.5% of 204, fence 88.9% of 9), trust.split-half 60. Held out: value lost 6.29 with the prior, 4.84 with the fit, 8.63 random. Written players/run-policy.json; players/fit replaced by the new record (360 KB; labels 32 MB in scratch fit/).
- Look-alike rerun: 3 pairs (Gift Card x2, Give It Away/Bargain Bin). page.every-card-renders pass.
- Beast suite 1193 pass; tsc clean (beast, sim). Harness jobs/counts tests pass.
- Fire census by the refit drafter running (scratch coverage-refit.*).
- 01:05 Fire census by the refit drafter (scratch coverage-refit.json, 500 T2 runs, 497 won, 0 problems): 7 cards never played (default 27, A2's fit 25): Quiet on Set!, Musical Chairs, Going Live, Group Photo, Like and Subscribe (lookahead below a skip), Squeeze In and Nightmare Fuel (lookahead above, weight 0, module worth below a skip). Trophies never fired: 9 boss + Crowd Pleaser, Double or Nothing.
- Report written: run/results/A3/r1/p1/fixer.md. Late notes at last read: 134 rows, none new. No process of mine left running.
