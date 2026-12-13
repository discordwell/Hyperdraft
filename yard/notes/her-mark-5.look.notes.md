# Her Mark 5: the look by play (notes)

Run: 2026-12-12, worktree `yard-her-acts` at 86213ac7d (the tuning wave's final report, `her-mark-5.md`). I change no
code. Report: `her-mark-5-look.md`. Scratch: `yard-hm-scratch/tune/look/` (driver, shots, saves; the frozen art
materialized from the LFS cache into `art/`, since `yard-wb` is gone and the worktrees hold pointers only).

## Log
- 17:15 read worker.md, the wave's report (her-mark-5.md), the 4d report's first screen, numbers and Open, the 4d look
  and its notes for method, BRIEF 5.2 to 5.4, 5.10, 5.19, 5.23 to 5.29. Load 13 to 34.
- Setup: wiki:build ok (375 pages, 18 s); client:build with the frozen art copied from the LFS cache (773 keys: 676
  real, 97 drawn; content 20155c758bc85603). The build copied to `look/dist`; driver `look/driver.ts` serves it on 4961,
  commands on 4962. One Chromium, 1440x900, fresh profile. Fight reads come from the screen's own aria-labels
  (`digest.js`, `d.sh`); every press is a Playwright mouse click on the control (`p.sh` play, `s.sh` spend band,
  `e.sh` END TURN, `follow.sh`, `leads.sh`).
- Blind run (Hard, by hand, every choice mine): the HARD tooltip on the new-run screen says two of Hard's eight marks
  ("Enemies come in a turn earlier, and you have to follow the first lead ringed in red."); the Hangover in the starting
  hand is met cold. Intro (photo, the 1921 paper) then the cold open.
  - Day 1 Somebody's Been in Her Room: 3 turns, 70 -> 63 (+3 heal), took Sucker Punch. A spent card's symbols go on
    the open step and spill into the next one when it opens; a symbol no step takes is lost (the log says so).
  - Day 2 Ninth Street Shakedown (boot): 4 turns, the Mugger's Grit grows +2 a turn (3, 5, 7, 9: a real clock); Mack and
    a second Mugger arrive turn 3. HP 60 -> 63. Took Cross-Reference.
  - Day 3 A Wedding Band (book: my deck had 2 book cards for a 3-book step; spent cards reshuffle, so it filled on the
    second cycle): the Runner rival (meter 0 of 3, "Close the case before this fills.") killed turn 2. 4 turns, 63 -> 61
    (+3). The receipt names "Sorkin's pawn tickets" with the Casebook's folder (small type). Took Mutual Friend.
  - Day 4 The Cook Won't Go Down (rats): 3 turns, 0 HP. Took Back Alley Rules (a Habit: a kill gives 1 energy and a card).
  - Day 5 Mr. Ashworth's Letter by the Study: killed the Butler (rival "burns the letter 0 of 4") on turn 1 with Mutual
    Friend + two Jabs; 3 turns, 67 -> 57 (+3). Got Mr. Ashworth's letter (the wave says the reference never does). The
    optional cufflink (1 key) went unfilled: the 2-card spend limit and the cabinet taking keys first. Took Bathtub Gin.
  - Day 6 Smoke Over Tar Street (the Fire, no enemies, 5 then 8 a turn): 4 turns, 60 -> 57 (+3). Took a second Gin.
  - Day 7 Big Sal's Back Office (Hard's forced elite, 80 HP): 9 turns, 60 -> 4 HP, won by one Jab (exactly 9 on 9 HP).
    Sal's Count the Money (+10 Block, +4 Grit) and the Mugger's +2 Grit a turn outgrew my damage: forecasts 12, 16 and the
    Mugger 7, 9, 11, 13, 22. I saw it coming every turn (the heart tag's "ending the turn now leaves N" was exact,
    21 then 4). A blind death here would have been a known death. Pay: 30 gold, Big Sal's ledger page named on the
    receipt, a relic of two (Iron Liver, Flashlight), five cards (took The Long Con).
  - The Flashlight's "if your window holds 2 or more cards" has no tooltip on the reward; the fight never says "window"
    (the scry panel says "The top of your draw pile"). The manual defines it (rule 85).
  - Day 8 rest (+21, 30% of 70) to 28; day 9 a day off is refused ("You can't take a day off two days running"), so The
    Brakeman's Tab at 28 HP: 2 turns, 28 -> 22 (+3) = 25. A Hunch (4 symbols in one spend: 1 wild) closed it. Its optional
    step (1 book, 3 HP) went unfilled though I spent a book: rule 42 needs the optional step's FIRST toggle (a small
    arrow glyph beside the tile, tip "OPTIONAL STEP FIRST / Your symbols go here first this turn."). I met the toggle only
    on day 11. The book was dropped with no "lost" line in the log (other turns print "1 spent symbol lost").
  - Day 10 rest to 46; day 11 the Jungle (forced, one way on from the office door): 6 turns, 46 -> 33 (+3). FIRST + a
    book filled Learn the chalk marks (a second card pick, shown on the receipt as a dashed card). The log printed
    "Flag set: *tuesday_taught*: Old Tuesday taught you the chalk marks." (an internal id in player text).
    Back Alley Rules ("Whenever an enemy is defeated on your turn") fired twice when Not a bull made two Debtors flee in
    the Vault, at the end of my turn: the energy was wasted and the two cards drawn were discarded. A flee is not a
    defeat by the card's words.
  - Day 12 the Ragman's Vault (sal_page + Sorkin's tickets): 36 HP in. Debtors, a rat, then the Ragman (242 HP) after the
    tickets; "Interest due in 5" (a clock chip ⏱5 under the steps: "In 5 turns the Ragman starts gaining 2 Grit every
    turn"), then Grit 4, 6, 8 ... 14; Two Hooks 2x10 at Grit 8. Won on turn ~11 at 11 HP (+3 = 14) by The Long Con's
    Bleeding (4 a turn, stacking to 32) with Talk Him Down (10 Block) and Filing System (2 Block a spend). The forecast
    "It will not live to act" was right. Held symbols (rule 28: boot, boot and a Floor wild) filled the loft stairs the
    moment he fell. A real threat on every one of his turns; I knew why each HP went.
  - Act 1 blind on Hard: won, 14 of 70 HP left, 349 gold unspent (I never went to the Fence: each day was a lead or a
    rest). Deaths I could have had: Big Sal at 4 HP (seen coming), the Vault at 11.
  - Boss relic: Retainer (energy, one fewer card per pick). The 1-2 seam: "You heal 50, to 64" (90% of the missing).
  - Act 2 day 1 Section Four (rockfall, no enemies): 4 turns, 64 -> 58 (+3). Day 2: my follow tool pressed FOLLOW on a
    lead pop left open from the listing, so I played The Steward's Report, not the Gilded Bell (my tool's fault, not
    the game's): 5 turns, 61 -> 52 (+3); Walt Pacek's reports on the receipt. Day 3 the Fence: Inside Man (25), Flurry
    (50), removed a Jab (75); the Hangover shows in the removal list greyed with "This card cannot be removed."
  - Day 4 Rosa Hears Things: 5 turns, 55 -> 53 (+3); filled Rosa's tip with FIRST (the hot tip); The special police's
    pay. (Day 2's Steward's Report: Back Alley Rules fired again when a Miner fled at "The men who won't say his
    name".)
  - Day 5 Pour Night (the hot tip's elite, today only; Gus 88 HP, the pour meter "If it fills: ... asks 6", Miner,
    detective, then a Union Man and a Torpedo): 6 turns, 56 -> 29 (+3) = 32. Turn 5 forecast was -35 (Trowel 10x2 +
    Spray 5x3) against 29 HP: Everybody Freeze the turn before and Telegraphed's window bonus (28 into Exposed 3) put
    Gus under his Bleeding, and he died at his turn's start. Pay: 30 gold, a relic of two, 4 cards (took Airtight
    Case+). No exhibit, as the 4d report says. A harder fight whose pay I saw on the pop before choosing.
  - Day 6 rest (Act 2's cot is in the office; the map shows only the Fence's sign) to 53. Day 7 The Hill Account (the
    letter put 1 on the deposit books before the fight; the Bouncer's Bar the Door made it 6): 5 turns, 53 -> 39 (+3).
    Drunk 4 killed the symbols of two cards; the label ends "(rule 168)". C. Ashworth's signature. Day 8 rest to 63.
  - Day 9 Coyle's Furnace (Hard's forced elite; Coyle 80 HP; the Bookkeeper's pages fell with him on turn 2): turn 3 I
    hit Coyle from 50 to 20 and took 6; turn 4 the board was the stoker 12, the dick 10, two Torpedos 5x3 each (the
    tell had shown them coming) after Coyle's Sermon gave every enemy +2 Grit: -52 against 32 HP. My hand had no attack
    for Coyle at 10 HP (his last step's symbols were already held), and all the Block I could raise left -35. Died.
  - Blind run result: lost on Hard in Act 2, day 9, at Coyle's Furnace (the act's forced elite), 63 -> 0 in 4 turns.
    I knew why: a 52-point turn of four attackers with Grit, which I had fed by spending turn 3 on damage. Room 9
    ("Sign it where it says witness."), then YOU LOST with a tile a day. Four Act 1 tiles are black (no picture: A
    Wedding Band, The Cook Won't Go Down, Mr. Ashworth's Letter, The Brakeman's Tab); their labels are right.
- Second run (Hard, by hand, what the first taught: kill the bosses before their Grit stacks, use FIRST on optional
  steps, spend two unplaceable cards for the Floor's wild, take scaling, rest before the elite):
  - Day 1 Night Court (a new cold open; the intro did not replay on the same profile): 4 turns, 70 -> 69.
  - Day 2 Ninth Street: 3 turns, 64. Day 3 The Brakeman's Tab with FIRST (the notebook's 3 HP; the receipt shows
    +3 twice): 4 turns, 59. Day 4 A Wedding Band with one book card in the deck: two Floor wilds filled Sorkin's
    tickets; 6 turns, 48 (a misaimed Twist the Knife cost me a turn).
  - Day 5 rest to 69; day 6 Big Sal: Goon dead turn 1, Sal 80 -> 21 by turn 3 and dead on turn 4 before his second
    Count the Money; 69 -> 51 (+3). Blind it was 9 turns and 56 HP. Pay: Umbrella (8 Block a fight), Airtight Case.
  - Day 7 the Fence (Sucker Punch, a Jab removed). Day 8 Twelve Dollars and a Watch (the Peacoat 77 HP, Laugh It Off
    +12 Block +3 Grit, two Goons): 5 turns, 54 -> 26 (+3); a real fight. Pay: Rap Sheet, Bad Temper (+3 Grit a turn).
  - Day 9 rest to 50; day 10 The Ragman's Cart: 2 turns; day 11 the Jungle with FIRST: 4 turns, no HP lost.
  - Day 12 the Vault again: Bad Temper and Airtight Case took the Ragman from 242 to 0 in four of his turns (Grit 15:
    Sucker Punch 27 x 3); he hit for 10 a turn. 54 -> 37 (+3). Act 1 cleared at 40 HP.
  - Act 1 once known is easy, as the owner said: the cases cost 0 to 14 HP, the two elites 18 and 28, the boss 17.
  - I stopped the second run at the 1-2 seam (save `saves/run2-a1-end.raw`) to keep room for the four boss looks.
- Bosses from the session driver (`look/findboss.ts`: the expert plays a Hard seed headless and writes the state at
  turn 1 of Sluice Gate Nine, Ashworth's Mirrors and the house; the browser loads it with `y.loadSave`). Seeds
  1063003 (Hale at 27/70; the bot then lost), 1063052 (Hale 70/70, Mirrors 70/70, house bell_candle_chant 70/70, won),
  1063010 (Hale 63/70, Mirrors 50/70, house bell_candle_chant 52/70, lost there). The priced expert holds Smoked
  Glasses on 1063052 and 1063010 (energy; enemy intents hidden).
  - Hale, 1063003 by hand (27 HP, Retainer, intents seen): turn 1 Hale "Open the Gate: Advance 1 and gains 1 Grit",
    each Diver "Stand Between: Mayor Hale gains 12 Block" (24 a turn, all my early damage went into it). Turn 2 the
    forecast was -46 (Gavel 19, two Shoves 7, the Deep Shift's Dig 10, the water 3) against 27. Bar Brawl+, a Haymaker
    on the Deep Shift and 15 Block left 13 HP; Hale still 231. Stopped there: a deck that meets him hurt dies, and the
    screen says so a turn ahead.
  - Hale, 1063052 by hand (70 HP, Glasses: "Not known if you end now ... their hits are not counted"): killed both
    Divers and the Deep Shift by turn 3 (Throw Him Out+'s 18 to all); he hit me for 25 on turn 2, unseen; Bad Temper+
    (+4 Grit a turn) made Haymaker+ 116 and Theory 20 x 6; won on turn 8 at 45 (+3). The gate, the men and the book all
    filled by turn 5. A real fight; the threat came early, before his gate closed.
  - Tip-Off's "put 2 cards on top": in a ten-card hand a click on a card's ON TOP band centre lands on the next card's
    band (the bands overlap; only a strip shows); the left strip works.
  - Graves at the Mirrors, 1063010 by hand (50 HP, Glasses, Lamp Pin: spend limit 1 all fight, the player's own boss
    relic): Lamplighters, a Masked Guest, Graves 110 HP on turn 2; he hit me 20 in one blow on turn 3 (unseen under
    the Glasses), 50 -> 18 by turn 3. Two Bad Temper+ (+8 Grit a turn) took Graves on turn 4 with Theory+ before his
    step opened; the Defeat Graves tile showed its check at once and filled when its beat opened. Then the room refilled
    with two Faceless Guests a wave, 31, 46, 69, 103 HP (each wave half again): what repeats costs more, as ruled. With
    one spend a turn the last two steps (4 and 4 symbols) took 7 more turns of nothing but a kill and a card; won on
    turn 11 at 18 (+3). It ended; it dragged because of my own relic. "Crime Scene went back to your hand: a spend
    slot closed." says why on screen.
  - The house, bell, candle, chant (1063052 by hand, 70 HP, Glasses, three Bad Temper+): Ushers and the Mirror (7 a
    turn and 4 Bleeding); the four rites in 3 turns (two cards a turn, wilds), Alderman Ashworth 286 HP then; he hit 6,
    14, 7; Grit 14 -> 38 put him down on his fourth turn (Haymaker+ 264). Back through the glass asked 6 and filled from
    held symbols. Won, 70 -> 49, 7 turns. The run log ends "[panel.ledger]", "[panel.end.court] ...",
    "[panel.last_image]" (panel keys in the log lines).
  - The house, bell, candle, chalk (1063066 by hand, 27 HP, Violin Case: one spend a turn, Drunk 4): the scene alone
    took 11 a turn (Mirror 7, 4 Bleeding); two Ushers' Hush made Back through the glass ask 6; turn 3's forecast -27
    against 13 HP with one rite of four begun. Stopped there: a hurt deck dies in the house, and sees it coming.
- The headless expert (sim.makeBot with skillSpec("expert"), the same spec parseFlags gives `--skill expert`; my own
  step loop with core.step) on Hard, trace-range seeds 1063003 + 7i, i < 12: won 1 of 12 (1063052). Met Hale with 27,
  63, 51, 26, 49, 27, 29, 70, 17, 69, 48 HP (mean 43); Hale killed 3 of 11; 7 of the 8 that reached Act 3 died there,
  four on days 10 and 11 before the house, three in the house. Measured, 12 seeds; it is not the wave's dev or confirm
  pool and not playMeasuredRun, so a pointer, not a finding.
- 18:50 closed the browser and both servers (4961, 4962 free); the finders are done.
