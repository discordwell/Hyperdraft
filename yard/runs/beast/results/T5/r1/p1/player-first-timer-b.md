# T5 r1 p1: player-first-timer-b

Seat: a first-timer who has read only the front page. Game `beast` ("Everybody Back In"), Hard, dev seeds 3 and 7.

## What I played

- **Front page.** There is no wiki yet, so the front page is the manual's first part (`pnpm wiki:manual --game beast`): "Before you start", "Pen" and "Dare", rules 1 to 22. I did not read Cards, Relics, Act 1 enemies or the Glossary before playing.
- **Order.** Run 1 was played blind: front page only. After it I read `bible/forks.json` and the job's numbers, then played run 2 to test what run 1 left unclear (the pot, a burst).
- **Arm.** Only the as-decided arm of each fork. `session new --tuning` errors with "the game has no named tunings", so no other arm can be played in the text game (ask `T5-armplay`). For each other arm I say what it would have done to my lines.
- **Runs.** Run 1 (seed 3): won, 8 fights, lowest health 53/70, ended 63/70 with 79 gold. Run 2 (seed 7): won, 7 fights, lowest 35/70 (after a burst I allowed on purpose), ended 63/70 with 55 gold. The pack is one act: "The run is won." after the Act 1 boss.
- **Turn log.** Every turn, with what I did and why: `run/notes/T5-r1p1-player-first-timer-b.md`. Session logs are in my scratch folder (`run1/`, `run2/`).

## Mechanic actions used (both runs, 15 fights)

| Action | Run 1 | Run 2 |
|---|---|---|
| End turn: hold the door | 10 (8 with something in the pen) | 9 (4 with something in the pen) |
| End turn: shut the door | 8 | 7 |
| Bars cards (Put Up Bars, Lean on It, Room for One More, Hold the Door, Steel Bars, Last to Leave, Mixed Company, Squeeze In, A Week Goes By) | 59 plays | 46 plays |
| Aimed Fright (Surprise!, Room for One More) | 21 | 14 |
| Loud alone (Hello, Everybody!) | 4 | 5 |
| Dare cards (I Bet I Can, Last to Leave) | 5 played of 5 in hand | 3 of 3 |
| Pot (A Prize Nobody Asked For, Raise the Stakes) | 1 | 8 |
| Hype (Wait For It) | 4 | 0 |
| Bursts | 0 | 1 (on purpose) |

- I held the door on 8 of 16 turn ends that had something in the pen (run 1) and 4 of 11 (run 2).
- I kept a playable card in hand because playing it would burst the pen or push a thing past its nerve on 11 of 18 turns (run 1) and 9 of 16 (run 2).
- All 15 fights ended on their first shut. I never shut twice in one fight.

## Where the game surprised me

1. Fright is logged as Bleeding: "Hall Moth loses 5 to Bleeding." The front page says Fright. The glossary's Bleeding is a poison status, which nothing in the game puts on.
2. After a burst, the Fright drop is logged as healing: "Hall Moth 1 mends 4, to 4."
3. Relics have no words. The offer read "The Old Padlock: " and "Stunt Mat: ", and the stores read "Mixed Bag: ". I chose blind. Mixed Bag then paid "+18 gold" for a cell of three where I expected 9.
4. Internal labels on screen: "Side by Side, loose ahead: the Hard fight beast_pair was walked past, and its thing is loose ahead (story 6.2)". This appeared three times in two runs. No loose thing ever turned up ahead.
5. Nan: "I've kept these for sixty years. Take one." No choice followed.
6. "+0 gold, 29 in all." appears after every fight, with no reason given.
7. Squeeze In ("Put up 5 bars for each thing in the pen") and Mixed Company put up 0 bars on the turn things enter. Things run in only at the press, so the pen is empty while I play.
8. Room for One More could not be played once every loose thing stood at its nerve ("Hand (it needs a target, and none can be aimed at now)"). Its bars are locked behind a target.
9. A held thing showed an attack. "Drain Hands: ... intends Pull Under 10 (counts its Riled 5 by then)" appeared while it was in the pen, though rule 11 says a held door costs it its move. This was the burst forecast; the screen did not say so.
10. A Rest and the Guard post happened with no click ("You heal 17, to 70."), because each was the only path.
11. The Read offered I Bet I Can+, which reads exactly the same as I Bet I Can.
12. The run ended after one act, though the screen says "Act 1".

## Turns where one choice was plainly the only one

- **Run 1, fight 1, turn 1.** I played every card. Nothing costs anything, and Loud is free Fright; the only choice was the Surprise's target.
- **Run 1, fight 1, turn 4.** Put Up Bars alone: Loud 1 put both Drain Hands at exactly 10, giving 24 bars against a push of 24.
- **Run 1, fight 2, turn 3.** Put Up Bars alone: 23 against 23.
- **Run 2, fight 2, turn 3.** Lean on It was the only card that kept the pen (22 against 21). I let it burst instead, as a probe.
- **Rewards.** A bars card was the plain pick whenever one was offered (Room for One More, Steel Bars, Last to Leave). Bars were the limit every fight.
- **Row 11 at full health.** Read over Rest.

## Rules I read twice, and where the first-timer was lost

- **Rule 6, "Loud by its number".** This is the "Loud N" on the card.
- **Rule 8, "At the press" and "the pot".** The front page never says the press is the end of the turn, or what fills the pot. I learned both from the screen ("At the press: one runs in…") and from a reward. Rule 7's "less what it took of the prize" only made sense when I saw "comes in at the press for the prize, taking 6".
- **Rule 11, "A shut door".** No rule says how to shut one. The end-turn choice does.
- **Nerve means two things.** It is the Beast's health ("Nerve 70/70") and a thing's limit. The enemies list counts it down ("nerve 1/8") while the pen list counts Fright up ("Fright 7 of nerve 8").
- **Shaken numbers.** At turn start an intent already counts Shaken, with no note ("Dive at the Light 5" is 7 softened). After a card it reads "(counts its Shaken 1 by then)". I took the first form for an unsoftened hit until I checked the content.
- **Riled** appears in intents ("counts its Riled 3 by then"). The front page never names it. It is the burst forecast.
- **Hype** is on the screen from turn 1 ("Pot: 0. Hype: 0.") and in rewards. The front page never mentions it. I gained 4 Hype in run 1, and it did nothing I could see. I was lost here for both runs.

## The forks

The job's numbers are from `run/jobs/T5/r1/p0/` (reference player, dev seeds 0 to 19). "My play" covers the as-decided arm only.

**1. hundred-days** (the owner's fork; it stays open)
- **Job.** The tally changes the line in 1.3%, 11.9% and 5.6% of the days deck's fights (Acts 1, 2 and 3) as given. Under count-up it changes 18%, 38% and 29%.
- **My play.** The door's days peaked at 9 and 11, both in boss fights, and were 0 to 7 elsewhere. Neither arm changed any of my 15 lines; count-up would have given at most one bar.
- **Routes.** As given keeps the days route's break: a lock that catches whatever the push. It asks the player to hold the door with something behind it and to stack A Week Goes By and Jump Cut. Count-up turns the days into a trickle of bars, so the days route has no peak. As given has the larger swing.

**2. burst** (my play favours `stays`; inferred)
- **Job.** The gap between greedy and reference health is 3.08 as decided (bursts twice running: 0), 5.64 under stays (1.05%) and 3.47 under braver (0). The direction picks the widest gap under one in twenty, which is stays.
- **My play.** One burst cost 18 health, 20 bars and the Moths' Fright (11/8/8 fell to 4/4/4), and turned a turn-3 win into a turn-6 win (run 2, fight 2). The forecast line ("the push will be 21 against 17 bars: it bursts") let me avoid every other burst.
- **Stays in my probe.** The three would have stayed at their nerve and run straight back in at the next press against 0 bars. My next hand had 14 bars against 21. A careless player bursts twice; a careful one who reads the forecast does not. So the gap widens, and stays is never softer.
- **Routes.** Stays costs the days route most (the job: days deck cleared 1.0 under as-decided, 0.7 under stays), because it holds the door longest. It asks every route to keep bars ahead of the push after a burst.

**3. strain** (my play favours as-decided)
- **Job.** As decided: a card is kept in hand on 0.74 of turns; the plays-everything player clears 0 acts against greedy's 0.51. Strain-lower: 0.66, with 0.06 against 0.86. Strain-higher: 0.82, outside the band, with greedy at 0.19.
- **My play.** I kept a card for a reason on 56% to 61% of turns. My exact lines would all break under strain-higher (+25% strain: run 1 fight 1 needs 29 against 24 bars). They were 24 against 24, 23 against 23 and 12 against 12. Under strain-lower each line would have 3 to 5 bars of slack, and landing things exactly would stop mattering, which shrinks what a turn can do.
- **Size.** It cannot be played: the pack is one act. My Act 1 fights took 1 to 4 turns (mean 2.3; 6 of 15 were won on turn 1), against 4.8 for the reference starter.
- **Routes.** Under as-decided all three routes stay. At Act 2 the plain deck loses only 1 fight in 160 that a route deck wins (the job).

**4. rattle** (my play favours as-decided; inferred)
- **Job.** Held share is 0.107, 0.103 (safe-free) and 0.112 (flat). All are under a fifth. The reference player holds the door only with the days deck (0.44) and never with the starter, plain, pot or hype decks.
- **My play.** I held on 50% (run 1) and 36% (run 2) of the turns I could, inside the band. Counted by turn, I held Safe things 9 times and Euclid things 3 times.
- **Arms on my lines.** Rattle cost 1 to 2 bars a turn, and Hold the Door cancelled it. Under flat, run 1 fight 1's line ends 22 against 24 and bursts. Under safe-free, holding Moths and Chairs is free, and the days route loses its feed from small things.
- **Measure.** The job cannot separate the arms, because its player seldom holds the door (see LN90 below).

**5. dare** (my play favours as-decided)
- **Job.** As decided: dare cards played 0.48, dares won 95%, forfeits 0.6 a fight; against plain finds, health −0.8 and cards +0.15. Two-for-cards: won 59%, forfeits 3.8 a fight, health −17.7.
- **My play.** I played 8 of the 8 dare cards I held, which is above the band's four fifths. I won 6. The 2 losses were my choice to hold the boss's door for bars. Forfeits cost 14 health over 15 fights; dares paid 50 gold.
- **Why I always played them.** I Bet I Can's Loud 6 is the biggest Loud number, and Last to Leave's 10 quiet bars are the best bars in the game. The bet is nearly free when every fight ends on a shut of two or more.
- **Two-for-cards in my play.** It would have won the same dares (all my shuts were on 2 or more) and paid cards instead of gold. The dare is not a route; it feeds the shop.

**6. megaphone** (no evidence from play)
- **My play.** Megaphone was never offered in two runs. Hype adders were offered four times and other Hype cards twice (Crowd Barrier, The Unboxing). I took Wait For It once: Hype reached 4 and did nothing.
- **Job.** Nearest reads 0.18 of plain and bursts 1.2 a fight. As decided reads 0.77 of plain [0.71, 0.83] and bursts 0.05 a fight, against the pot deck's 0.075. Neither arm reads above the plain deck, so neither meets the direction. If a fork stays open, this is the one.

**7. hidden** (my play favours as-decided)
- **Job.** 26% of intents are hidden; hiders are found before they act 35% of the time, under the direction's half.
- **My play.** I met one hider in 15 fights: the Office Chair in run 1's Coat Rack. Elsewhere it showed its intent. I did not find it before it acted. On turn 1, after Hello, any aimed card would have put it past nerve against 2 bars. I chose Shaken on all three instead and kept Block for "what the hidden intents bring". It hit for 4, blocked. I found it on turn 2 with the Surprise that penned it.
- **Theory.** On small hiders, finding costs the Fright an aimed card adds before the bars are up. Found You! adds 9 plus Loud 2, so cutting its Loud would not raise the found share. A card that aims for little Fright would.
- **Arms.** As decided puts a real turn-1 choice on the table (Shaken on all, or find one); none takes it away.

## Findings for the fixer (each with a theory to test)

1. **The boss never threatens (LN74).** The Counting Man dealt 8, then 7, in both runs; Block met both, and I caught him on turn 3 both times. Health lost in boss fights came only from my own dare forfeits. Theory: his moves stay flat at 7 to 10 while a held pair of Moths gives the Beast two free turns of Block. Test: his damage per turn against the Block a 17-card deck makes per turn.
2. **Relics show no words** on any screen or in the manual ("The Old Padlock: "), so a first-timer chooses blind. Content holds the words (`content/relics.ts` `says`), but core renders only passives. This waits on ask `T4-relic-words`.
3. **Hype is never explained.** The front page does not name it, and its adders (Turn It Up, Hype Man, Wait For It) do nothing visible without Megaphone, The Unboxing or Crowd Barrier. With no scaler, Wait For It is 4 Block.
4. **Fright is logged as "Bleeding"**, and the drop after a burst as "mends".
5. **Internal labels reach the screen.** The "loose ahead" flag prints its `meaning` (`content/fights.ts:157`: "beast_eyes … (story 6.2)"), and no loose thing appeared ahead.
6. **Last to Leave is far stronger than any other bars card (LN70).** It gives 10 bars with no Loud. Put Up Bars gives 6 with Loud 1, Hold the Door 5, Steel Bars 10 with Loud 2. Its dare on one is met by any shut, so its price is only paid by a player who holds the door past it. Test: its win share against Put Up Bars in the same slot, and its dares lost.
7. **The reference player may miss the held-door line (LN90; inferred).** It holds 0% with four of five decks; I held on 36% to 50%. Holding was the plain play whenever the bars in hand could not cover the next press: the bars stay, and each held thing frightens the loose ones by 1 a turn. Test: a hold-aware player on the starter's Act 1, where the reference clears 0.65. Trust the burst, rattle and strain readings only after that.
8. **Dare cards are auto-plays** (8 of 8), outside the dare fork's band. This is the same cause as 6: the bet costs nothing when fights end on a shut of two or more.
9. **The front page leaves out the press, what fills the pot, Riled, and that intents already count Shaken.**
10. **Fights never need a second cell.** All 15 ended on the first shut, so the square-of-head-count pay, the new pen and The Old Padlock never came up. Theory: a shut resets bars to 0 and the starter's bars cards are Loud, so one big catch dominates at Act 1 sizes.
11. **Nerve is the Beast's health and a thing's limit,** counted down in one list and up in the other.
12. **Small things:**
    - Nan's "Take one." offers no choice.
    - "+0 gold" appears after every fight.
    - I Bet I Can+ is "same text".
    - Room for One More's bars cannot be played when nothing can be aimed at.

## What felt strong, what felt flat

- **Strong.** Landing every thing exactly on its nerve with the bars just enough: 24 against 24, 12 against 12. The pot: a Moth walked in with 0 push against 0 bars, and the boss walked in at 61 of 75 Fright, taking 14 of the prize and pushing 24 of 38. Holding a pair of Moths to frighten the boss each turn. Mixed Company with two kinds in the pen (12 bars).
- **Flat.**
  - The boss.
  - Hype, which I never saw work.
  - The days: 11 at most.
  - Relics I could not read.
  - Fights that end on turn 1: 6 of 15.

## The lines this stage carries

- **LN70.** Last to Leave (finding 6).
- **LN74.** The boss (finding 1).
- **LN75.** It never came up; I added no second copy that did less.
- **LN79.** No card I met lowered my deck. The weakest were Wait For It without a Hype scaler, and Day One Hundred at 0 to 11 days.
- **LN81.** None seen.
- **LN85 and LN86.** Each weak or strong card above has its theory and a test.
- **LN88.** A place costs little here. A hand is half the deck and no card costs anything, so a weak card costs half a card a turn. That blunts removal (15 gold) and deck thinning (inferred).
- **LN90.** Finding 7.

## The gate, by its words

- **"Each fork has a named measure and direction."** All seven forks have one in `yard/games/beast/bible/forks.json`, written before the job. Above, each fork has the job's reading, my play on the as-decided arm, and the arm my play favours.
- **"At most two forks stay open."** I recommend two: hundred-days (the owner's, open by design) and megaphone (neither arm reads above the plain deck, and play gave no evidence). Burst goes to stays. Strain, rattle, dare and hidden go to as-decided. Closing them is the referee's call.

## Done and open

- **Done.** Two whole runs on Hard on the as-decided arm, both won. Each fork read against the job and my lines. Twelve findings. Ask `T5-armplay` filed.
- **Open.** No arm except as-decided was played (waits on `T5-armplay`). The relic words wait on `T4-relic-words`. The strain fork's size axis and Act 2/3 cannot be played until the pack has more than one act. I never met Megaphone, Found You! or Jump Cut.
