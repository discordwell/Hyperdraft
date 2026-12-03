# Notes, haiku-3 (seed 103, regular)

## Encounter 1: Somebody's Been in Her Room (cold open, day 1)
- Case: landlady (1 lips), loose floorboard (2 lens/book), down the stairs (defeat all, or 3 boot/key). Enemies: Ragpicker 1 (14 HP). Scene: Ragpicker 2 arrives.
- Turn 1 [1-4]: Jab, Jab on R1 (12 dmg, R1 at 2 HP), Duck, spent Snoop + Shot of Rye -> landlady filled, floorboard 1/2. Scene brought Ragpicker 2.
- Turn 2 [5-7]: Rough Up on R2 (9, Exposed), Gumshoe on R2 (4 x1.5 = 6) killed R2. Spent Duck + Case File -> floorboard filled, stairs 1/3. Bruise joined deck from R1's Rags.
- Confusion/wording to check: rule 33/28 says a symbol step's leftover symbols are lost; "1 spent symbol lost" line at [7] was clear. Log line [7] shows the enemy turn and Bruise joining the deck, so the Rags intent's Bruise appears in the log after my spend, not before.
- Observation: Scene line "Dot's Room; does nothing" vs. Rags on the enemy line: the Scene reads as passive, but the Scene did arrive a Ragpicker on turn 1. Unclear from screen that the Scene arrival is a one-time event.
- Turn 3 [8+]: R1 at 2 HP, step 3 1/3. Plan: Jab R1 to finish the case.

## Encounter 1 result
- Won at [19] (line 8 close, reward at [9] Fire Escape). HP never below 68 in the cold open (HP 70 at end). Picks: Fire Escape [9], Brass Tacks [19].
- Confusion: the spend syntax with optional step ("optional step first") was clear once listed.
- Observation [9]/[19] reward screens show no rarity, so common vs uncommon is unreadable on the screen. Manual says rarity matters for pity; no on-screen tell.

## Day 2: The Brakeman's Tab (lens lead)
- Case "Chalk on the Water Tower", Yard Bull 1 (16 HP). Won at [18] turn 3, HP 70.
- Used Floor-free plan; Case File spent for lens/book fill plus optional "Copy it" step (flag *mark_copied*). Optional-step spend was clear.
- Observation [17]: the turn-2 Yard Bull Block (8) persisted on the board after Lantern Up, shown on the screen only as "Block 8". Fine.
- Pick: Brass Tacks at [19]. Took over Low Blow and Applejack (Low Blow Exposed needs Grit; I had 0 Grit so it reads weak).

## Day 3: study
- [20]-[22] Study upgraded Jab twice. "finish studying" then rejected at [22] because Study ended after 2 upgrades and the day changed. Stop message was correct but a bit confusing (it said the screen changed from study to board).

## Day 4: Cook Won't Go Down (lips lead), Down in the Wine Cellar
- Won at [33] turn 3 with Shot of Rye spent as the final lips.
- Observation [26]: Shot of Rye spent for lips; "Sewer Rat: you take 2" appeared after the case spend, with no note that an unplayed enemy bites after my turn. Expected.
- [28]-[30] Snoop scry prompts: scry reveals one card at a time with "(1 more to reveal)". Clear. Window/discard choice clear.
- Pick: Stakeout? No: Applejack taken at [34] over Stakeout and Cold Feet. Cold Feet's text mentions "the rival's meter" with no rival on the board.

## Day 5: Sorkin Writes Everything Down (book lead, rival)
- Rival "The runner reaches the Ragman: Set *ragman_warned*. Meter 0 of 3". The screen does not say what filling the meter does (flag only) or that Advance intents fill it; rule 60 in the manual says Advance fills it.
- Step 2 needed 2 book; my deck has one book card (Case File). Used Floor wilds (spend 2 cards that put nothing on a step) twice to fill book steps.
- [53] Floor wild: "2 spent symbols lost" then "The Floor: 1 wild". Good.
- [53] Rival meter full: the screen shows "Flag set: ragman_warned" and "Scene: Ragpicker 3 arrives"; no explanation of the flag.
- [58] Turn 5 enemy-free board: screen showed "Stalling: you lose 1 HP at the end of the enemy turn (no enemy on the board)". Manual rule 153 says "in which no enemy was ever on the board": ambiguous whether "ever" means that enemy turn or the whole encounter. The encounter had enemies earlier, and Stalling still appeared. Wording issue.
- Win at [58] with Case File spent (lens + book -> silver buyer). Flag sorkin_tickets set.

## Days 5-8 (log 35-111)
- [35]-[58] Sorkin (book lead): won by spending Case File for lens+book on the silver buyer. Floor wilds (lines 53, 57) filled book steps: the Floor gave a wild when I spent 2 cards that put nothing on a step. Readable on the screen.
- [59] Shoe Leather; [60]-[72] Fire Bell (boot): Scene "The Fire" escalates 2, 4, 6, 8 per turn. Intent shows the number, but the manual's Act 1 section has no Fire entry, so I could not know the escalation pattern from the manual. Missing info.
- [73] Day 6 leads expired together: Gray Homburg vanished, Big Sal soured, Her Employer's Letter went cold with letter_burned. Expected per the manual; I just had not planned to lose three leads with one day.
- [74]-[85] Ninth Street Shakedown: Pickpocket killed by Double Cross (Paired, 14). Mugger killed with Brass Tacks, Snoop scry + draw of Jab+ at [81]-[85]. Scry prompts interrupt batches, clear each time.
- [87]-[99] Big Sal's Back Office (soured elite, 56 HP): Goons and Big Sal grit increased quickly.
- [106]-[109] Observation, the turn-7 intent: "Big Sal 1: intends Shakedown 18" with Incoming 28 and no breakdown on the screen. I could only derive 18 from Grit 3 + Heat's extra Grit + my Exposed 2 (manual rule 47 says statuses count). The screen does not show Heat's Grit gain or my Exposed factor. Missing information.
- Observation [87]/[98]: Big Sal showed "does nothing" as an intent for a turn when Call the Boys was blocked by "up to 2" goons. Manual rule 155 says an action that does nothing shows no intent unless it is Hesitate. The screen shows "does nothing" in its place, not nothing. Wording.
- Observation [63]: "Scene: you take 6 (not an attack)". Clear.
- [110]-[111] Won Big Sal's case: Double Cross finished Big Sal through 10 Block (7 + 7 Paired), then spent Case File + Snoop for the ledger's 3 lens/book. Relic Matchbook.
- Pick at [86] Cross-Reference over Jimmy and Fire Escape; at [73] Double Cross over Needle Beer and Black Coffee.

## Days 9-10 (log 112-154)
- [112]-[119] The Paddy Wagon (lens/boot lead): Matchbook gave 2 Block per Paired draw; very sticky block. Won at [119] with two Ducks spent for key steps (key fills boot/key). Clean.
- [113]-[118] Shoe Leather scry: each scry prompt interrupts the batch, and the prompt lists "(N more to reveal)". Fine but I burned several turns' sends on resumed batches.
- [120] Pick Squeeze over Every Angle and Leap of Logic. Squeeze was the only clear Exposed source I had.
- [121]-[154] Twelve Dollars and a Watch (red pencil elite, The Peacoat). Survive step filled on enemy turn (line 126), Peacoat 52 HP. Peacoat intent sequence: Two Swings 7x2 -> Laugh It Off (12 block, 2 grit) -> Two Swings 9x2 -> Two Swings 11x2 (grit stacking). Grit growth is steep; Heat adds grit each enemy turn.
- Observation [137]: "The Peacoat 3's Block stops all 12" then [138] damage: clear.
- Observation [141]-[142]: during a scry prompt every card in hand shows "[cannot play]", including Duck (1 energy) and Rough Up when I had 2 energy. I think this is just the pending scry, but it reads as if the cards were blocked. Wording.
- Observation [139]: Case File played with 0 energy left drew two cards I could not use. My mistake, but the screen let me choose it.
- Observation [150]: "The Peacoat: your Block stops all 8" followed by "you take 8: 5 into Block, 3 off your HP": first hit then second hit. Clear.
- Observation [153]: Stalling appears on the screen for the next turn ("Stalling: you lose 2 HP at the end of the enemy turn (no enemy on the board)") right after the Peacoat died. Expected per rule 153 (no enemy on the board, Heat turns). Clear.
- Pick: Matchbook (relic) from [112] case? No: Matchbook came from the Big Sal case at [111]. Bootlegger's Truck from Twelve Dollars [154]. Pick Flurry next.
