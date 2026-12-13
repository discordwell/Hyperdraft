# T5 r5 p1 player-model-b notes

- 2026-12-13 start. Lane: yard-trunk-lanes/harness (branch yard/beast/T5). Scratch: yard-trunk-lanes/beast/scratch/T5/r5/p1/player-model-b.
- Late notes read at start: LN6..LN256 (last row LN256). 

## Run 1: seed 1036753 (dev index 5250), Hard, as-decided. Dir scratch/run1.
- F1 Two Guards (14/5 each): T1 PUB x2, S G1, Duck (took 7). T2 Hello, S G2 x2, S G1 -> both in, push 18 vs 12; Duck calm -> 10 vs 12, shut on two. Won T2, 63/70. Took Turn It Up. Nan: Party Popper (first loud card each turn draws).
- F2 Coat Rack (chair hidden 8/3, moths 8/4): T1 PUB x2, Hello (Popper drew S), S chair, Duck -> shut on one (12 bars spent on push 3: a cell takes every bar). T2 PUB, S M2, TIU (drew Buffering), Duck -> shut M2 alone (M3 would have cost a 4-health held door). T3 PUB x2, S M3 -> shut. 59/70. +3 prize (three cells of one) vs +4 for one cell of two.
- Words: enemy list "nerve left 8/14" falls while cage list "Fright 6 of nerve 14" rises: one bar told two ways. Fright logged "loses N nerve to X".
- Map legend: "Fight, 0 prize money and a card" yet a fight pays +3/+4 prize money at its end.
- F3 Prize Cupboard (chair): PUB, S x2 (Popper drew PUB), PUB -> shut T1. Took Hype Man.
- F4 Barricade (3 guards 14/5): T1 Hello (drew TIU), TIU, HM, LIH, Duck x2 (took 5). T2 PUB x2, S G1 (Popper drew PUB), PUB, S G2, S G3 -> 21 vs 25, shut on three. +9. Hype 8 read by nothing. Took Lights Out. Close line "each got a cell of their own" for a cell of three (known T5-barricade-close).
- F5 Drains (rat 19/7, moth 8/4): T1 PUB x2, Hello (drew HM), HM, S rat -> moth in exactly, Duck, shut on one; took 4. T2 LIH, S rat -> 19 exactly, 7 vs 7, shut. Took Previously On.
- F6 Lockers (chair, hands, moth): LIH, PUB, Hello (drew Lights Out), HM, S hands -> all three in, 14 vs 13, held the door for 2. +9. Log said "You lose 2 nerve." then "You hold the door, and lose 2 health." (player's health called nerve). Took You Won a House!.
- F7 Hard Hall Monitor (Keter 38/13 + guard 14/5): T1 LIH, PUB, HM (drew TIU), TIU (drew Hello), Hello, S guard, S Mon -> guard shut alone; took 8. T2 PrevOn (drew S), PUB, S Mon (drew PUB), PUB, Duck; took 1. T3 PUB, LO (drew S), S x2 -> 38 exactly, 13 vs 18, shut. +2 prize, trophy Biscuit Tin, card Double Take (over Crowd Barrier). Kept YWaH unplayed for the boss.
- Shop 8c (one way on from 7b, went straight): Unboxing 15, Take Cover 10, Creepy Mask 10, removed a Surprise 15. Buffering not removable.
- 9d Stores: only Confetti Cannon offered (reads Big Reveal / Cool Down, which I did not hold). Took it.
- F10 Cell Nine (rat 19/7, hands 10/4, moth 8/4; Hype 3 from Tin): T1 PUB, TIU (drew LO + HM), S rat, LO, HM -> hands+moth in, 10 vs 6, TC, held for 8. T2 PrevOn (drew PUB), PUB, Hello (drew PUB) -> rat in 7 vs 6, PUB -> 12, shut. Took Cool Down.
- Row 11: three Rests, the same stop three times (a chooser with one real choice). Rested 31 -> 52.
- Boss Counting Man (Hard: 75/23 Keter + 2 moths 8/4): T1 HM (drew PUB), PUB, S moth2, Duck -> moth2 shut. T2 PUB, Hello (drew PrevOn; moth3 in), PrevOn, TIU, S x2 boss, LIH, Duck -> moth3 shut; boss 21. T3 PUB, LO (drew CM), CM (Spooked), DT (32->66), YWaH -> boss 74/75, loses next move. T4: bars 6, no Duck, every loud card would tip him with panic 6+ (push 29): played PUB only, took 17. T5: LIH, TC, Cool Down -> Block 45 (see bug); TIU tipped him (76, panic 1, push 24), drew Duck + PrevOn (drew PUB + LO); PUB -> 25, Duck -> 23 vs 25, shut. Run won, 29/70, deck 21.
- BUG/words: Cool Down with Confetti Cannon: "You spend 5 Hype. You gain 33 Block" — 3 per Hype held (11), not per Hype spent as the card says. rules.ts spendHype returns all and comments it is meant; the card's words "for each Hype spent" are then false, and the pair is a Block engine that keeps half its fuel (LN139/LN141 class).
- Spooked never wore off across turns (it is a cage mark: ends at a cage). With the boss at 74/75 Spooked, every loud card in hand was a tip with doubled panic: a dead hand for a turn.
- "The Counting Man loses its next move." and "The Counting Man takes the prize, and loses its next move." both printed for one prize.
- Run 1 report: scratch/run1/report.json, check passes (8 observations, 37 picks). Replay/summary work.

## Run 2: seed 1036760 (dev index 5251), Hard, --arm left:cornered-half. Dir scratch/run2.
- Probe (copy probe2): T1 Hello + Duck vs three moths with no bars: all three end at 4/8 and the end of turn says "Hall Moth N has Cornered +2" for each, then at turn 2 "has Cornered +3" again; next intents 12 each (36 incoming). The end-turn line never warns of it before the press.
- Under the arm the screen says "It got out once." and "Cornered: it got out of your cage" for a thing that never entered the cage (words of the burst reused).
- F1 Hall Moths: T1 Duck only (Hello would corner all three). T2 PUB x2, S x2 on M1, Duck -> shut one (M2/M3 at 2, under half). T3 PUB, S M2 -> shut. T4 PUB, S M3 -> shut. 4 turns, 56/70. Took Turn It Up; Nan: Biscuit Tin (to read the Show this run).
- F2 Laundry (3 moths): T1 PUB, TIU, S x2 M1, Duck -> shut one, others at 3 (under half). T2 PUB x2, S M2, S M3, Duck -> 12 vs 12 shut two. 53/70. Took Steel Bars.
- F3 Coat Rack: T1 PUB x2, S chair (reveal; chair to 6/8 -> Cornered +2, hit 7), Duck; took 10. T2 Steel, TIU, S M2, S M3 -> all three in (chair from noise), 14 vs 22, shut on three. 43/70. Took Found You!.
- Arm effect so far: spread noise (Hello) is a liability on any turn it cannot finish; Fright is spent one thing at a time; the cell taking every bar then bites (three cells of one).
- F4 Padded Cell (hands): PUB, FY -> shut T1. Skipped Peer Pressure / Selfie / Lights Out (Lights Out is a liability under the arm).
- Shop 5c: no Hype reader offered; bought Previously On, Turn It Up.
- F6 Lockers: hand had no bars (Buffering, FY, Hello, Duck, S). FY chair, Duck, held for 6 (no bars at all). T2 PUB, Steel, TIU x2, PUB, PrevOn (3 draws), S moth, S hands -> 12 vs 22 shut. 32/70. Took Steel Bars.
- F7 Hard Side by Side (two rat swarms 19/7): T1 Steel, PUB, S each (both 7/19, under half), Duck; took 13 (19/70). T2 PUB, TIU x2, PrevOn, Steel, Hello, FY R1, S R2, Duck -> 14 vs 32 shut both. Trophy Stick of Chalk, card Jump Scare. Rest 8c -> 40.
- F9 Mirror (2 moths): T1 PUB, Steel, TIU, FY M1, Duck -> shut one (16 bars on push 4). T2 PUB, Hello, S M2 -> moth in, push 9 vs 6. I typed "End turn: shut the door on one" (not on the list); the driver applied "End turn: the cage bursts (1 gets out)" [96]: the cage module's endTurn.read maps any "shut..." to press, and press bursts when short. Took 9, moth Cornered. T3 TIU, PrevOn, PUB, S, Duck -> shut. Took Crowd Barrier.
- F10 Cell Nine (rat, hands, moth): T1 PUB x2, CB (12), Duck x2 -> 24 bars; took 9 (22). T2 PUB, Steel, TIU (drew Buffering) -> 40 bars, only two Surprises: any cell takes all 40 bars; S moth (in), S rat (9/19, under half) -> shut moth alone; took 12 (10/70). T3 TIU (drew FY, no bars) pushed rat to 10/19 and hands to 5/10 (half): no bars in hand or pile reach, incoming 15 (20 Cornered) vs 10 health. Hello, S rat -> both in, 12 short, hold not offered; burst; died on turn 3. Run lost at row 10.
- Run 2 read: under left:cornered-half a setup turn (bars first, Fright spread) is punished; the strong line is Fright one thing at a time, so the cell taking every bar bites every fight (16 bars for push 4, 40 for push 5). The arm's Cornered is told as "It got out once" / "it got out of your cage".
- Run 2 report: scratch/run2/report.json, check passes (6 observations, 33 picks).

## Run 3: seed 1036767 (dev index 5252), Hard, --arm hype-rule:aimed. Dir scratch/run3. Aim: the Show with the Tin.
- F1 Two Guards: T1 PUB, S G1, Duck x2 (took 2). T2 PUB x2, Hello, S G2, S G1 -> G1 shut alone. T3 PUB, S G2 -> 18 (panic 4) vs 6, held for 6. 53/70. Took Last to Leave. Nan: Biscuit Tin (to read aimed + Tin, LN139).
- Under aimed the card faces still say "Frighten a thing 5"; the Hype bonus is logged as a second "loses N nerve to Surprise!" with no word of Hype.
- F2 Coat Rack (Hype 3): Surprise is 8 aimed on things of nerve 8: every aimed card overshoots by its Hype into panic. T1 PUB, Hello, S chair, S M2, Duck -> held for 2. T2 M3 at 6/8: a Surprise would make push 11 vs 6 with no Duck: waited (PUB), took 6. T3 Hello, Duck -> shut. 45/70. Took Turn It Up.
- F3 Barricade (3 guards): T1 PUB x2, Last to Leave (22 bars), Duck; took 13 (32/70). T2 Hello, S x3 at Hype 3 -> all in at 15, 18 vs 22; Turn It Up played LAST (at Hype 6 first, the three Surprises would have pushed 30 vs 22). Shut on three, dare won (+10), +9. Took The Unboxing.
- Arm effect so far: aimed + Tin lifts every starter Surprise by 3 from turn 1, but on Act 1's small things that lift is overshoot (panic), so a Hype maker goes after the aimed cards unless a big thing is the target.
- F5 Drains (rat 19/7, moth 8/4; Hype 3): LtL, S rat x2, S moth (rat in at exactly 19 on the third card), Duck -> 11 vs 10, held 2, dare won. Took Squeeze In.
- F6 Lockers: T1 PUB, LtL, TIU (no Fright drawn), PUB, Duck; took 10. T2 Hype 6: S is 11 aimed; Hello, S hands, S chair -> 25 vs 28 shut on two (panic 18 of the 25), dare won; moth left at 7/8. T3 PUB, S moth (push 15), Duck -> shut. 35/70. Took Double Take.
- Double Take under aimed: the Hype is added before the doubling: (Fright + Hype) x 2 (a moth at 4 went to 15 at Hype 3).
- F7 Laundry: T1 PUB, Hello, DT M1, Duck -> shut one. T2 no bars in hand (TIU drew S): any aimed card would send both moths in at 17+ against 0 bars: played nothing, took 12 (20/70). T3 PUB, S M2, Duck -> shut. T4 PUB, TIU tipped M3, Duck -> shut. Took Jump Scare.
- Shop 8b: Cool Down 15, Confetti Cannon 50, Found You! 10. Rest 9a -> 41.
- F10 Cell Nine: T1 PUB, S moth, FY hands, DT rats (6+... -> 13/19), Duck -> 8 vs 6, held 4. T2 PUB, TIU, Hello -> rats 18/19 (no bars for push 7 with aimed overshoot): waited, took 5. T3 PUB, Unboxing (Hype 6: 6+18+6, panic 30), Duck -> 7 vs 12 shut. Took Steel Bars. Rest -> 49.
- Boss: T1 LtL, Unboxing (19), Jump Scare (18) -> boss 37; took 9. T2 TIU, FY (17), S (12) -> boss 67 and both moths in by noise at exactly 8, 8 vs 10 shut, dare won; took 9. T3 PUB, S tipped him (78, panic 4, push 27), Squeeze In put up 27 (the push with its panic), Duck -> 23 vs 33, shut. Won T3, 31/70, deck 20.
- Squeeze In reads the push with panic in it, then Duck takes the panic off the push and leaves the bars: an overshoot becomes free bars (one use a fight).
- Run 3 read (aimed): on Act 1's small things (nerve 8-14) aimed + Tin is overshoot: I held a Hype maker back or waited a turn three times rather than send a thing in at 2-3x its nerve. On the boss it pops: Unboxing 19, Jump Scare 18, FY 17, S 12 at Hype 3-6, boss caged on turn 3 (run 1, named arm, same kind of deck plus Popper: turn 5).
- Run 3 report: scratch/run3/report.json, check passes (4 observations, 31 picks).
- Counts (script over the logs): doors on one 12/9/9 of 16/13/15; held 2/1/4 (10/6/14 health); panic points 40/47/120 (aimed triples it); Duck 11/13/15.
- Asks checked: "You lose N nerve" is T4-hero-lost (open), not filed again. endTurn.read and Cool Down+Cannon are gameplay-lane findings (fixer), not asks.
- Gate started in the lane at 2fee7ea3371f (background), log scratch/gate.log; it is remaking growth (and likely census) for the lane's run folder.
- Report written: run/results/T5/r5/p1/player-model-b.md. Fork leans: door-price two-a-bar, cell-bars every, hype-rule named, push third (inferred), left nothing, draw-back put-back, gate no reading.
- Gate done (exit 1): fail gate fights.every-fight-ends (4 first-time player's lost fights read as soft locks: boss 'push undone every turn', Gym 'nothing says why'); fail band content.counts-explained (Hype shows nothing in 137 fights; Cornered; big noise; dares timing); untrusted dud-census, growth-pays, boss-threatens; the rest pass. Verdicts: yard-trunk-lanes/beast/scratch/checks/beast/verdicts/T5.json.
- Theory for the gate fail: the cage empties at each turn's end by rule and a door takes every bar, so fight-ends-read.ts work-undone reads push/bars as undone work on any lost fight. Filed ask T5-loss-read-as-lock (harness).
- Report updated with the gate and the ask.
