# T5 r10 p0 looker-rules: notes

## 2026-12-11 start
- Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/gameplay
- Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/delve/scratch/T5/r10/p0/looker-rules
- Late notes read: LN1..LN111 (LN111 added after the brief: round 10's one defect, the second Raise the Fold drops the mason 78.0% -> 21.5%; fixer's, probe per theory).
- Lens: rules + owner rows. Fix nothing.

## 06:00 progress
- Lane head 82671b52a (T5 r9 checkpoint + trunk), clean. Gate T5.json passes bold.far-stronger 1.2 (LtR +15.5, Cairn +12.9).
- Read r9 looker-rules R1-R8 and r9 fixer: R1 (liftedFirst, WALL_HOLD), R2 (first hand, road term once), R7 words, R8 done; LN110 tests + asks T5-first-minute/T5-smith-forge/T5-lightroom-want (A2/A3), T5-king-idles (A4) filed.
- Card words at t0/t1/t3 dumped (texts.txt): numbers match rules. Gap noted: Temper's and the Fold's words stop at 3 / 4 of the count (no "and more"), Drive Home says "and more".
- LN111 theory not in the brief's list: forge order FORGE_MASON raises "fold" first, each kind's lowest tier first, so the second Fold eats raises; seen on seed 1000003 (fold#14 raised to 2,3,4). Probe fold2.ts running: mason, m2f, m2f-forge (raise one Fold), m2f-lay (search never leaves two Folds standing), m2f-both, mpick (deck place), 100 dev seeds.

## 06:10 progress
- fold2-100 (100 dev seeds, Hard, strong player, lane head): mason 90%; m2f 50% (-40 [-48,-31]); mpick 82% (-8 [-15,-1], a deck place); m2f-lay (search never leaves two Folds standing) 65% (+15 [+8,+22] over m2f); m2f-forge 44% (-6 [-17,+5] vs m2f: forge theory not shown; confounded: first hand breaks a Fold tie by the shuffle, not by tier, so the stone Fold can open and the raised one is held out); m2f-both 25% (same confound plus my lay filter can strand the raised Fold). 204 of 890 forge raises in m2f went to the second Fold.
- fm-confirm (confirm 100-299, Fell, Hard, reference player): on rewards that are not copies of the road's own kind (rule course.count's "own kind"), the budget line fails for the cairn road (drive+swing 27.7%, drive+grain 27.2%) where LN110's chosen decks read 0.3%; mason fold+grain 6.2%, fold+cairn 0.4%; smith temper+cairn 0.4%, temper+grain 26.6%. Order line 24-35% everywhere.
- Finding forming: SECOND_FIGHT_DECKS and promise 34's built decks (T5 r8: two Cairns, two walls) are copies of each road's own kind, which promise 34's words and LN84 exclude.
- Running p34-100: mdead (dead draw control), cairn/mason seed alone vs seed + Grain@3 + Swing@6.
- Late notes: still LN1..LN111.

## 06:25 progress
- p34-100: mdead (dead Dazzle) 82% = mpick 82%: a never-laid card costs a deck place, no more. cairn seed 0%, cairn seed+Grain@3+Swing@6 0%; mason seed 0%, mason seed+Grain+Swing 0% (acts 0.36 -> 0.56). Promise 34's words ("rewards other than copies of its own kind", course.count: own kind = Cairns, drystone walls, worked edges) fail for cairn and mason; T5 r8/r9 read it with copies (two Cairns, two walls).
- foldtie.txt: deck with a tier-3 Fold and a stone Fold, 40 shuffles: first hand deals the raised one 15, the stone one 12, both 13 (tie by shuffle).
- strength.md: Raise the Fold in the starter -10.0 excess, -18 pts fights won (worst card): a Fold with one wall counts nothing, yet the first hand deals it first (fed = one wall), it rings every Work and keeps its block when flat.
- Running fold3-100: mason-q/m2f-q/m2f-lay-q (ring 0), m2f-ff (forge one Fold + first hand deals larger), m2f-ffl (+ lay filter).
- Late notes: LN1..LN111 unchanged.

## 06:40 progress
- fold3-100: mason rings silent 98% (+8 over mason); second Fold rings silent 95% (-3 [-7,+1]); m2f-ff (forge one Fold + first hand deals larger) 73% (+23 [+13,+33] over m2f); m2f-ffl (+ no two Folds standing) 82% = mpick (0 [-2,+2]).
- R1 theory: three plays (forge plan raises the second Fold; first hand deals either Fold; search stands two Folds) cost through noise; mended together the fall is a deck place's (8 pts).
- Report drafted at results/T5/r10/p0/looker-rules.md; waiting on the Cairn-first check (grain2.ts LIFTERS=cairn, 100 seeds).
- Late notes: LN1..LN111.

## 06:50 done
- Cairn-first (grain2.ts LIFTERS=cairn, 100 cairn-road runs): Cairn laid in 2,604 of 8,241 Works, never right of a card it lifts. LN89 holds.
- Report written: results/T5/r10/p0/looker-rules.md. Findings R1 (second Fold: three plays cost through noise; mended together = deck place), R2 (promise 34 / LN110 decks are copies of own kind; non-copy rewards 0% for cairn and mason; budget line 27% on cairn non-copy decks), R3 (first hand Fold tie by shuffle), R4 (Temper/Fold words stop at a count), R5 (forks.json light-room direction stale).
- Final late-notes read: LN1..LN111.
