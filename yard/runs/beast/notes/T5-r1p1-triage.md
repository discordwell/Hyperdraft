# T5 r1 p1 triage: notes

- Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/harness (branch yard/beast/T5)
- Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/beast/scratch/T5/r1/p1/triage
- Late notes read at start: LN6..LN40 (LN37 placed T5 is the one for this stage).

## Job numbers (run/jobs/T5/r1/p0, dev seeds 0-20)
- hundred-days: as-given tallyChanged a1 .0125 a2 .119 a3 .056; count-up .181/.375/.294; won equal (a3 .76 vs .79); a3 bosses 0/20 both. Fork stays open (owner).
- burst: gap ref-greedy hp: as-decided 3.08, braver 3.47, stays 5.64; burstTwice ref: 0, 0, .0105 (all < 1/20). stays: days deck cleared .70 (ref) vs 1.0; widest gap = stays. But stays drops ref clear .93->.87.
- strain: keptInHand as-decided .74, lower .66, higher .82(out of band >.8); plays-everything clears 0 acts in every arm except lower (.056). greedy acts: decided .51, lower .86, higher .19.
  size: act2 plainLostRouteWon: decided 1/1/1 of 160; size-higher 1/0/3; strain-higher 2/7/8; others 0. Act 1 starter turnsWon decided 4.79; lower 3.7; higher 5.55.
  act2 turnsWon (ref) decided plain 7.56 pot 4.99 days 7.02 hype 6.18 -> plain & days exceed 4.79.
- rattle: held .107 decided, .112 flat, .103 safe-free; all under 1/5 floor. Only days deck holds (.44). keter 0 all arms. classSpread decided .171, flat .179, safe-free .164. rattleDays/fight .29/.51/.11.
- dare: as-decided darePlayed .48 (dareTurns .63), daresWon .95, forfeit .60/fight, hpEnd 62.3 vs 63.1 plain, cards 16.55 vs 16.4 -> lessControl hp -0.8 cards +.15. two-for-cards: won .59, forfeit 3.84/fight, hpEnd 45.4 (-17.7). 
- megaphone: as-decided hype won 1.0 bursts .05 (pot .075), growth .768 (<1: below plain!); nearest won .41 bursts 1.2 growth .18.
- hidden: found before acting .354 (starter .41, plain .25), both arms identical (none arm only hides intents). Direction: if not > half, Found You! cheaper in as-decided and re-read.

## Player reports read (6): a, b, c, d, first-timer a, b. All won every run on Hard Act 1 (probe = Act 1 only).
Common defects: T5-out-shared (step mutates turnState.out; replay fails line 2) [all six]; boss idle LN74 [a,b,c,d,fta(?),ftb];
ref player never holds door LN90 [a,b,c,d,fta,ftb]; dare riskless / Last to Leave strong LN70 [a,b,d,fta,ftb], I Bet I Can [b];
Nan's choice missing [a,b,c,ftb]; relic words blank (T4-relic-words) [all]; beast_eyes flag leak fights.ts:157 [a,c,fta,ftb];
High Ceiling forecast says holds on short pen + offers shut [b,c]; High Ceiling strong [c]; Never Seen Anything dud [a,c];
gold unspent [a,c]; half-deck hand: no place cost LN88 [b,c,ftb]; I Bet I Can+ same face [b,c,fta,ftb];
Four night guards for three [b,d]; unknown stops count [a,b,fta]; Cut the Bars silent [d]; Day One Hundred silent at 0 [fta];
hold forecast lacks next-turn rattle [fta]; pot pull untold [fta]; hidden measure blind to arm [c,d,b].
Play held share: a .33-.50, b .39, c .40, d .45, fta ~.35, ftb .36-.50 vs job .107.

## Role
Shape play: players -> triage (me) -> fixer. Precedent delve T5 r1 triage: closed forks, wrote picks into tuning/words/plan.ts/forks.json (`settled` field), variant for open forks wired as game.tunings, test/variants.test.ts (every fork settled, <=2 open, open = variant), failing tests per finding in test/probes-findings.test.ts. Doing the same for beast.

## Baseline
- beast tests (no soak) at lane HEAD ba83dd7f3: 16 files, 271 pass, 2 expected fail.

## Fork plan (draft)
- hundred-days: open (owner), variant count-up (variants/ + content tunings: answers T5-armplay for the open fork).
- burst: OPEN as variant `stays` (job's direction picks stays on today's reference player, but that player misses the hold (LN90) and the one deck that holds, days, bursts twice running 5.6% under stays > 1/20). Settles: rerun after F-hold.
- strain: closed as-decided (strain-higher out of band; strain-lower lets plays-everything clear .25 of plain24/days24 acts, against LN32). size: flat (ratio of Act 2 turns to the arm's own Act 1 starter turns 1.32-1.36 all arms; plain-vs-route 0-3/160 all arms): as-decided.
- rattle: closed as-decided on play (six seats 33-50% held, in band; Safe/Euclid held, Keter never); job flat & untrusted (LN90).
- dare: closed as-decided (two-for-cards -17.7 hp). Riskless dares -> finding.
- megaphone: closed as-decided (nearest .18 growth, 1.2 bursts/fight).
- hidden: direction says Found You! cheaper + re-read. Do the re-read in scratch.

## Probes (scratch probe.ts, dev seeds, 1 thread under the lock)
- boss fight at Act 1 size, reference player, 10 seeds: hp lost starter [20,43,24,21,70,39,38,29,19,19] (won 9/10); plain [0,0,3,9,0,0,0,0,0,4]; pot [0,0,0,0,0,0,3,3,15,0]; days [5,0,3,4,0,8,13,0,10,1]; hype [5,0,3,0,0,8,3,0,0,1]. Median 0 for plain/pot. LN74 holds as a defect.
- held share, reference, 5 seeds x 8 fights at Act 1: starter 0/83, plain 0/79, days 40/86.
- hidden re-read per its direction (Found You! Loud 2 -> 1): found before acting .314 (plain .158, starter .406) vs as decided .354 (reproduced exactly). The cut buys nothing: close as decided, Found You! unchanged.

## Findings plan (tests in yard/games/beast/test/probes-findings.test.ts)
F1 core step mutates input (T5-out-shared, core clone.ts) | F2 ref player never holds (value.ts) | F3 boss idle LN74 |
F4 Ceiling forecast "it holds" + shut offered on a short pen (promise 11) | F5 I Bet I Can+ same face | F6 flag meaning leaks id + "(story 6.2)" |
F7 "Four night guards" for three (story.ts:238) | F8 unknown count counts passed stops (T5-unknown-passed, core map.ts) |
F9 Cut the Bars untold | F10 Last to Leave = Steel Bars minus Loud, bet on one met by any won fight's last shut (LN70) | F11 Never Seen < Surprise on a Shaken thing (LN79)
Not defects: fta's short hand (promise 22's rounding, d agrees). Nan's choice: core has no run-start offer -> open for A4/harness.

## Written (lane, uncommitted)
- variants/ (as-decided, count-up, stays, index), content/index.ts `tunings`, bible/forks.json `settled` (settle.py in scratch), plan.ts comment, test/variants.test.ts (passes).
- test/probes-findings.test.ts: F1-F11, all 11 fail for their reasons (F1 diff is only turnState.out; F7 anchored to the line's start, barricade only).
- Suite: 11 failed (the findings) | 276 passed | 2 expected fail. tsc -p games/beast: see below.

## LN37 readings (scratch quiet.ts, finds.ts; dev seeds, 1 thread)
- (1) quiet deck (starter + LtL x2, Hold the Door x2, Take Cover x2, Lean; 24 adds 7 more quiet): plays-everything wins 64/80 fights at Act 2 (plain .49 in job) and 48/80 at Act 3, but clears 0/10 acts at both; greedy 0/10 and 9/10. One answer read (today's rule): it pays in health over an act. Not settled with more than one answer: open for the next T5 round.
- (2) starter + one card, Act 1 act, 20 seeds, reference: nothing 13/20 (24.4 hp), dead card 16 (21.3), Found You! 14 (17.3), Everybody Back In 5 (9.8), Head Count 16, Room for One More 20, Steel Bars 20, Take Cover 20. -> F12 (pile_in worse than no card).
- (5) cut finds: no reading shows the cut bought Hype's margin (Hype 0.77 of plain at Act 2; hype24 5.46 vs plain24 4.86 hp lost at Act 3) -> F10 give back 12/13/12; that also ends Last to Leave's dominance.
- (4) routes beside strongest plain & own deck with scalers swapped: not read this round (job has plain vs route only) -> open.
- Variants playable: session new --tuning count-up / stays both start (scratch sess-*).
- Tests now 13 (F1-F12, F10 two). All fail for their reasons; tsc clean.

## Final
- Report: run/results/T5/r1/p1/triage.md (gate, forks table, routes per arm, write-back, broken promises, F1-F12, O1-O13, lines carried).
- Late notes at last read: LN6-LN40 (35 rows), no new rows. Taken: LN7, LN13, LN32, LN37. Others not mine (their stages).
- Suite: 13 failed (findings) | 276 passed | 2 expected fail; tsc clean.
