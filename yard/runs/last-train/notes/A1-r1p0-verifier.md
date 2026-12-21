# A1 r1 p0 verifier notes

- Lane: yard-trunk-lanes/last-train/gameplay (named by `pnpm yard stage where`). Scratch: the seat's scratch (by `pnpm yard stage scratch`).
- Late notes read at start: LN209-225, LN275-280, LN284-290, LN304-305, LN307-313, LN328, LN330, LN342, LN357, LN360, LN363, LN368, LN371, LN374-375, LN377-382, LN387, LN394-395, LN405, LN408-409, LN411, LN413-414, LN684-686. Placed A1: LN360. Brief's own rows: LN214, LN215, LN218.

## 16:20 progress
- Lane head 0354f7853, tree clean. Working copy of yard/ in scratch (wc), git-initialised there, for deliberate breaks.
- Gate verdicts (scratch checks/last-train/verdicts/A1.json, 15:58): 10/11 pass, fights.every-fight-ends fails on 5 first-timer soft locks.
- Replayed seed 1000010 (Hangman) with the reading's own playFightLog + stallWhy: count-resets x4 on the Hangman's health, which only falls 77->27 (no heal event). Cause: the train's pass hits land in the same step after turnStarted; playFightBy counts them in the new turn's opening count AND its moved set, so a turn whose hits all land in Stoke Up's Block reads as "health came back". Harness reading fault -> ask to harness. 3 of the 4 Hangman locks are lost from the fight's start too (lost positions). 1000052 (Hangman, hook took the Berth's Brace on turn 1) and 1000171 (Town) are won-from-start, lost-from-turn-2: soft locks by trapOf rule 67 whatever the reading.
- In the 1000010 replay the strongest player never hit the Hook Car (28/28 all fight) while the hook took a car every other turn.
- Mutation run started (probes/mutate.py, 37 breaks).
- Late notes re-read 16:20: no new rows past LN686.

## 16:40 progress
- Re-ran at head with --runs into my scratch: mechanic.contract pass 6, engine.promise-examples pass 24, engine.text-from-data pass 63, engine.player-text-words pass 238. tsc on the game clean.
- Breaks so far: 27 of 29 caught. Survived: offer-junk (The Offer's refusal of junk, i.e. Hard's Ear Tag "never leaves your deck", held by no test); stop-no-day-check (equivalent: map.at moves on travel, so the day test in stopActHere is redundant; not a finding).
- Findings drafted: (1) gate fails fights.every-fight-ends; 4 of 5 locks carry the harness misread (count-resets from start-of-turn pass hits) -> ask to harness; (2) The Offer vs the Fence's removal differ at the deck's edge (Offer takes the last attack, rule 135 refuses), missed by the sibling-edges measure, no `edge`; (3) LN325/LN541: The Offer pays a common's 50 to take a starter where the Fence charges 75+ to remove one: a removal plus scrip, take-or-leave; (4) LN446: text game's Incoming is the plain end's (words lack core `Words.plainEnd`), differs on 6 of 22 ends with lays/boiler (unit-6's count); (5) offer-junk untested; (6) promise 21 (Berth, "first draw", "turn 1") held by a test, no rule/example; (7) nit: train.again's second sentence hard to say aloud; (8) LN538: shop 5 cards at a normal fight's odds (base problem, one line).
- Late notes re-read 16:40: still 67 rows, LN686 last.

## 17:10 progress
- Breaks done: 40, 36 caught. Survived: offer-junk; stop-no-day-check (equivalent); rules-drift-both (train.run's sentence reversed in words.ts and rules.json alike: nothing fails; only 3 rules are read against play); rules-drop-example (promise 4 loses couple-twice in rules.json: sync and rulesFileFaults accept it).
- Repro LN446 in the text game (Hard seed 3, turn 1): Incoming "5, 5 after your Block and cars"; "End turn: lay Brace" then took 3.
- Scripted line (attack the Hook Car first, Block, no lays) from the first-timer's turn-2 states: 1000052 won (21 hp), 1000010 won (11 hp), 1000115 lost, 1000192 lost; Town 1000171 lost (attack-first and block-first). So the a1_hangman fault is the harness's (misread + its player never fells the Hook Car); a2_town stays the fixer's.
- Filed asks A1-pass-read-as-heal and A1-hook-car-blind (gameplay -> harness).
- Late notes re-read 17:10: 67 rows, no new.

## 17:25 done
- Report written: run/results/A1/r1/p0/verifier.md. The Offer offers the last attack where the Fence refuses it (probe edge.ts: "Sell Headbutt (50 scrip)" vs Fence braces only).
- Late notes re-read before finishing: 67 rows, last LN686. No browser or server started; no background job left.
