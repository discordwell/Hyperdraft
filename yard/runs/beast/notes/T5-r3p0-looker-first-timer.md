# T5 r3 p0 looker-first-timer: notes

- 2026-12-11: started. Lane: yard-trunk-lanes/harness (branch yard/beast/T5), clean at 4b1fba001. Scratch: yard-trunk-lanes/beast/scratch/T5/r3/p0/looker-first-timer.
- Late notes read at start: LN6..LN41 (36 rows). LN41 is new since launch (round 3's fixer: what to leave open and how).
- Read: r2 looker-first-timer report (L1..L20), r2 fixer report (fixed list, open 1..9), verdicts/T5.json (bold.far-stronger untrusted 2.44, starter work credited to no card).
- Run A: seed 1005183 (dev index 740), hard, blind. Dir: scratch/run-1005183.
  - Fight 1 The Drain (2 Drain Hands + Hall Moth): won T4, one cell of 3, +9 gold, health 68/70.
  - Seen:
    1. Actions say "Surprise! #3 -> Hall Moth 3" while Enemies and the pen rows say "Hall Moth" (r2 L17 mended the rows, not the action targets).
    2. Start-of-turn Fright from things in the pen ("Drain Hands 2 loses 2 to Bleeding." at turn start) has no cause on screen; no note says each thing in the pen frightens the loose (promise 7). r2 listed it as a surprise, no number, not fixed.
    3. Shut leaves the action list when the forecast says it bursts; no line says shut is gone or why (fixer S7 said the refusal says why: only for a typed shut).
    4. Pot is hidden at 0 (r2 fix), so the first reward screen offers "Raise the Stakes: Double the pot" and "You Haven't Heard the Prize!: Frighten it by the pot plus 2" with the pot never shown or explained anywhere; same for Hype ("Hype Man: Gain 5 Hype").
    5. Riled counts read 2, 3, 4, 5 on things with the same rule ("hits half again as hard"): the count means nothing a player can read.
    6. Win line "They found my ankle and let go. ..." has no speaker.
    7. Unplayed cards are discarded at turn end, no line says so (hand of 3 left, the reshuffle made 11).
  - Fights 2-4: The Coat Rack (won T3, cell of 3, +9), The Tenant (won T2, cell of 1, +1), The Drains (won T2, cell of 2, +4); rest at 5b taken with no screen (heal 7 to 70); The Night Shift's Lockers (won T2, cell of 3, +9). Health 67/70, gold 52.
  - Picks: Hype Man, Mixed Company, Room for One More, A Week Goes By; now offered Last to Leave.
  - More:
    8. The Coat Rack: a hider. "Office Chair: ... intent hidden". Nothing says how to find it; aiming a Surprise at it showed "intends Roll Into 4" with no line in the log (happened: only the Bleeding lines). The fight is named for a coat rack and the Beast says "a coat rack following me", but no coat rack is in it: an Office Chair is.
    9. One-way map steps are walked with no map screen: 3b -> 4b fight, and 4b -> 5b Rest -> 6a: "You heal 7, to 70." with no rest screen. The player never sees he passed a rest.
    10. The Tenant: the scene says "This man ... reading the paper"; the fight is one Hall Moth; win line "I've shut his door for him, and he waved." (r2 L15, still open).
    11. Mixed Company is dead on every first turn (nothing is in the pen while cards are played on turn 1): "You put up 0 bars, to 0." Nothing on the card says the pen fills only at the press.
    12. Gus first named in the Lockers' win line (r2 L15, open).
  - Side by Side (Hard, won T2, cell of 2 +4, dare +5; relic offer blank "Crowd Pleaser: ", "Mixed Bag: ", no leave). Took Mixed Bag, The Unboxing. 8a rest auto (heal 4). Shop: bought RfOM, Take Cover, removed a Surprise. Cell Nine (won T2, cell of 3 paid +18: Mixed Bag doubles, nothing says why). Read: Last to Leave+. Boss won T3: Ready or Not 18 (blocked), Seek 24 (14 landed), Peek 18x2 shown, caged on T3 with 2 moths (+18, dare +5). Run A won, 56/70, 72 gold unspent, 8 cells.
  - More:
    13. "+18 gold" for a cell of three (3 squared is 9): the relic doubles it and no line says so; the relic has no words anywhere (T4-relic-words).
    14. Unboxing's text "Frighten it 3 for each Hype" never shows the number it would deal now (Hype 5 -> 15); a player must multiply.
    15. Boss LN74 held in play: 18, 24, 36 shown, each harder (Counted). Good.
    16. Walking past a Hard room prints its flag only at the next fight's start ("The Hall Monitor, loose ahead" at Cell Nine), naming a room the map only called "Hard fight" until passed (r2 L8, open: A4).
- Late notes re-read: LN6..LN41, none new.
- Run B: seed 1005190 (dev index 741), hard, blind. Dir: scratch/run-1005190. LOST on fight 1 (Two Guards), turn 6.
  - T1 Hello + Surprise NG1 + PUB x2 + Lean: NG1 12, NG2 7, 14 bars, none in. T2 Surprise NG1, Lean, Duck, Surprise NG2: forecast "two run in; the push will be 21 against 16 bars: it bursts". Typed shut refused: "the door cannot be shut: the pen will burst at the press, whatever the door" (good). Held: burst.
  - From then every press: "two run in; the push will be 21 against 0 bars: it bursts." The guards keep Fright 19 and 14 (5 past), push 21; the starter's most bars in one turn are 16 (PUB 6+6, Lean 2+2), and each PUB's Loud adds 2 push. The fight could not be won after the first burst. Health 63 -> 50 -> 42 -> 24 -> 11 -> 0 over four more turns. No line ever says the burst repeats, that their Fright never comes down, or that the fight is lost; the Riled note says "it hits half again as hard this turn", which reads as a one-turn price.
    17. (worst) The burst loop is hidden and run-ending for a new player on the first fight.
    18. Riled counts 6, 5, none, 4, 3, none: a count that changes with nothing a player does.
    19. "Night Guard 2: you take 12." beside "Night Guard 1: you take 12: 11 into Block, 1 off your health." -- the bare form is 12 off health; two forms for one event.
- Run C: seed 1005197 (dev index 742), hard, blind. Dir: scratch/run-1005197.
  - Two Guards won T3 (cell of 2, +4) by keeping them level and putting bars up first. The Tenant (moth) T2, The Prize Cupboard (chair) T1, The Coat Rack T2 (cell of 3), Stores "Stunt Mat: " (blank; in fight "The Stunt Mat takes the first forfeit this fight."), Lockers T1 (cell of 3, exact 21 vs 21), The Hall Monitor (Hard) T3 (cell of 2), relic Indoor Voice (blank offer), card Everybody Back In.
  - The Gym (rats + guard): 
    20. Indoor Voice silenced my first card each turn with no line: T2 "play Hello, Everybody! #10" printed nothing at all (happened: []), the rat stayed at 15. The relic's words are blank on the offer (T4-relic-words), and the fight's "This turn:" line names only the price ("makes your last card one louder"), never the quiet first card. I shut on one because the rat never ran in. content/relics.ts:32 says "Your first card each turn is quiet"; mechanics/pen/index.ts:150 scareAll(0) with no event.
    21. EBI row: "Night Guard: Fright 16 of nerve 14, 2 past it; pushes 11; runs in at the press, at Fright 17 once the chain has frightened it." The 17th point is Indoor Voice's end-of-turn noise, not the chain; "2 past it" with "pushes 11" (8+2=10) disagree in one row. The rat's row says nothing of the chain's +2 or the trophy's +1 it will take.
    22. The Gym's story: "Something in the gym is doing push-ups"; the room is a Rat Swarm and a Night Guard. Same class as the Tenant (a man -> a moth) and the Coat Rack (a coat rack -> an Office Chair): the probe pack builds every room from eight things (content/fights.ts header), the scene names another.
  - Rest of run C: three moths (T2, cell of 3), Cell Nine (T2, chain with EBI: drain hands ran in, moth chained in; rat next turn with Day One Hundred +3; cell of 3, +9), Rest (heal 17), boss T4: 18 (9 landed), Seek 18 blocked, Peek 13x2 (17 landed); boss at 74 of 75 after everything (one short), dare lost -> "The Stunt Mat takes the forfeit of 7 health."; caged with the two moths on T4. Run C WON, 44/70, 82 gold unspent, 11 cells.
    23. "at Fright N once the chain has frightened it" shows on every runner under Indoor Voice with no Everybody Back In played (three moths fight, the boss fight): the chain named is not in play.
    24. A thing's row under Indoor Voice reads its Fright before the trophy's +1 (boss "Fright 73 of nerve 75", "nerve left 2/75", runs nowhere), the forecast after it.
- Late notes re-read: LN6..LN41, none new.
- Code read for causes: pen/words.ts:391 (whereLine credits any frightAtRun > fright to the chain), :403 (past from s.past, push from the dry press), :437-438 (pot and Hype shown above 0 only), :443 (Indoor Voice line names the price only); pen/index.ts:142 (hider found, no event), :150 (Indoor Voice scareAll(0), no event), RULES burst/scarecrow/found (on no screen); content/relics.ts:32; content/statuses.ts:25; protocol names.ts lookupOf (actions always numbered).
- Report written: run/results/T5/r3/p0/looker-first-timer.md (N1..N14, worst 3 to 1). Final late-notes read: LN6..LN41 (36 rows), none new. No code changed, no ask filed. Done.
