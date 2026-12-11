# T5 r2 p0 looker-first-timer: notes

- 2026-12-11: started. Lane: yard-trunk-lanes/harness (branch yard/beast/T5). Scratch: yard-trunk-lanes/beast/scratch/T5/r2/p0/looker-first-timer.
- Late notes read at start: LN6..LN40 (35 rows), no new rows.
- Read r1 triage + fixer reports (F1..F13 fixed; O1..O13 open). Lane clean at 653c1d7a4.
- Run A: seed 1005043 (dev index 720), hard, blind (no manual read). Dir: scratch/run-1005043.
  - Fight 1 Hall Moths, won T4 (nerve 70->62), one cell of 3, +9 gold.
  - Seen so far (first-timer):
    1. `[scene/a1-call]` internal key printed before the opening lines; first line unattributed ("No, no. After you.").
    2. Enemy row shows nerve as remaining ("nerve 1/8") while the Shaken note says "at half its nerve or more": reads backwards against the row (moths at "nerve 6/8" are not Shaken, the one at "1/8" is).
    3. Fright past a thing's nerve is never narrated (Loud on a thing at its nerve: no line), though it raises its push.
    4. Start-of-turn Fright from things in the pen: "Hall Moth 3 loses 2 to Bleeding." with no cause.
    5. "Day two." / "Day four." (door's chalk) against header "Act 1, day 1" (run day): two days on one screen.
    6. "Hand (it needs a target, and none can be aimed at now)": a loose thing at its nerve cannot be aimed at; no line says why; "it" for two cards.
    7. Riled shows in intents ("counts its Riled 4 by then") with no Note line, unlike Shaken.
    8. Hold vs shut: nothing on screen says what each does, nor that a cell pays by head count squared (+9 unexplained); "+0 gold" line after the fight still prints (T4-money-words).
    9. "Bleeding" still names Fright (T4-fright-say, open).
  - Fights 2-6 won (Tenant T2, Laundry T3, Two Chairs T2, Night Shift's Lockers T2 after a burst, A Thousand Eyes T2). Read: Last to Leave+. Relic: The One with the High Ceiling (blind). Nerve 56/70, gold 91.
  - More:
    10. Shut offered on a pen the forecast says bursts (Lockers T1, push 9 vs 8): shut did what hold does; nothing says a short pen cannot be shut (F4 mended it under the Ceiling only).
    11. Flag line on entering 7c: "you walked past Side by Side" -- the map called 7a only "Hard fight"; the name is new to the player and the line has no end stop.
    12. Relic offers still blank ("The One with the High Ceiling: ") on the offer and in show --all (T4-relic-words).
    13. Hand header "(it needs a target, and none can be aimed at now)" sits over cards that can be played (Wait For It) and Dead Air.
    14. Lone guard named "Night Guard" in Enemies, "Night Guard 3" in the pen and the actions; same for every thing (slot numbers).
    15. "The last of them are in" opens every fight: reads as "in the pen". It is dropped in A Thousand Eyes (more may come?) and nothing says so.
    16. Wait For It's Hype gain is not narrated; Hype does nothing visible until Megaphone.
    17. Dare: "a forfeit of 7" no unit; a dare played on the turn you shut is won at once (two dares won with one shut).
    18. Gus named only in the Lockers' win line; The Tenant still a man in the scene and a moth in the fight; Nan "Take one." with nothing offered (O2).
    19. Riled: "has 2 Riled" at the burst, "has 1 Riled" after it acts, "has no Riled" at turn start, then the intent "counts its Riled 5 by then". No Note line.
  - Run A won blind on Hard: 10 fights, boss caged T3, nerve 52/70 at the end, 58 gold unspent, 9 cells. 145 log lines.
  - Boss: Ready or Not 20 (10 through Block), then Seek 7 blocked, then Peek 4x2 (Shaken). Landed 10 in 3 turns.
  - More:
    20. "Side by Side" / "The Hall Monitor" flags promise a thing climbing to "the front gate"; nothing comes in this pack (Act 1 only); the map shows a Hard room's name only after it is passed, and never says passing one lets its thing loose ahead (LN22).
    21. "The last of them are in" shows only in normal-tier fights (core observe.ts fightThroughView: tier !== normal -> null), so its absence in Hard and boss fights reads as "more to come" and nothing comes.
    22. Shop is "Shop" on the map and "leave the hatch" in the action; nothing names a hatch.
    23. Read stop: "make 1 cards better".
    24. Megaphone's Hype Fright narrated as a bare "loses 2 to Bleeding" before the card's own line.
    25. Never Seen Anything Like It counts statuses that appear only at the end of the turn (Shaken is applied "by then"), so on turn 1 it frightens 0 + Loud; nothing on the card says so.
  - Not a defect: shut was listed at Cell Nine T2 (my own head -30 cut the list).
- Run B: seed 1005050 (dev index 721), hard, blind. Dir: scratch/run-1005050. Won: 11 fights, boss caged T3 via the pot (took 9), nerve 42/70, 109 gold unspent, relics Bullhorn + Double or Nothing, lost one dare on purpose (forfeit 7 = 7 nerve, "not an attack").
  - More:
    26. The pot: "Pot: 0" on every screen; nothing says what it does or how it fills. Only A Prize Nobody Asked For fills it; it was offered once in ~22 offers over two runs, while Raise the Stakes (doubles it) came 3 times and You Haven't Heard the Prize! twice. Raise the Stakes at pot 0: no line.
    27. A thing the pot brings "pushes 0; comes in at the press for the prize, taking 6": why its push drops by what it takes is not said.
    28. Under Everybody Back In a row reads "Fright 10 of nerve 8, 2 past it; pushes 10" (the chain's Fright at the press is in the push, not in the Fright or "past it").
    29. Barricade win line: "They've each got a cell of their own" after one door shut on three as one cell (cells 3 -> 4).
    30. Boss (LN74): moves 20, Seek 10, Peek 6x2: falls after the first; Shaken takes a quarter off from turn 2. Run A took 10, run B 9 from him; both caged him on turn 3.
- Run C: seed 1005057 (dev index 722), hard, blind, stopped after 7 fights at the Hall Monitor's relic offer (nerve 42/70). Dir: scratch/run-1005057. No hider dealt in three runs (coat_rack, crates never came).
  - More:
    31. The Hall Monitor's Shut the Door resolves with no line (only "you take 13"); next screen says "the door is shut on one whatever you choose" and offers shut alone. Cause: pen/index.ts:293 sets forcedShut with no emit (cut emits since F9).
    32. A held guard behind that shut door reads "does nothing now: it will not live to act" (T4-cage-words, open).
    33. Two dares played on the shutting turn both won (15 gold): any dare card played on a turn you shut is free.
    34. Raise the Stakes offered 5 times across three runs; A Prize Nobody Asked For once.
  - Code read for causes: fright.ts:18-19 (panic recorded, no emit); index.ts endTurn.menu (shut offered on a short pen without the Ceiling; press.ts makes it a hold/burst); map.ts beforeTheFight drops after-the-fight lines (Gus's intro, the book's rule); fights.ts his() drops the Counting Man's close "Ninety." (comment: A1's to place); core encounter.ts aimable (hp > 0 under staysAtZero) is the unaimable-at-nerve rule, said in synthesis 2.1 "As built" but in no rule of the manual or screen; protocol text.ts:313 sharedReason hoists a 2-card reason to the hand header.
- Late notes re-read: 35 rows, LN6..LN40, none new.
- Report written: run/results/T5/r2/p0/looker-first-timer.md (L1..L20, worst 3 to 1). Final late-notes read: LN6..LN40, none new. No code changed, no ask filed. Done.
