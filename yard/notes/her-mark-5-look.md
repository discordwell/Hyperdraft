# Her Mark 5, the tuning wave: a look by play

Run: 2026-12-12, branch `yard-her-acts` at 86213ac7d (the wave's final report, `her-mark-5.md`). I changed no code and
moved no record. Log: `her-mark-5.look.notes.md`. My tools, saves, states and photographs are in
`yard-hm-scratch/tune/look/` (`driver.ts`, the small scripts beside it, `findboss.ts`, `saves/`, `states/`, `shots/`).

## Verdict

**Hard reads as hard and fair. Act 1 once known is easy, as the owner said it should be.**

- **Blind run, Hard, by hand: lost in Act 2, day 9, at Coyle's Furnace** (the act's forced elite), on its fourth turn.
  Four attackers with Grit (Coyle's Sermon gives every enemy +2) hit for 52 against my 32 HP. I knew why. The tell had
  shown the two Torpedos coming a turn ahead, and I had spent the turn before on damage, not Block. Act 1 nearly ended
  me at Big Sal (4 HP left, 9 turns). Every heavy turn was on screen a turn ahead, and the heart tag's "ending the turn
  now leaves N" was exact each time I checked it (21, 4, −35, −27, "It will not live to act").
- **Second run, Hard, by hand, with what the first taught me: Act 1 cleared at 40 HP.** Big Sal fell in 4 turns for
  18 HP, where blind he took 9 turns and 56 HP. The cases cost 0 to 14 HP. The second elite (the Peacoat) was a real
  fight (28 HP). The Ragman lasted four of his turns. I stopped at the 1-2 seam to keep room for the boss looks.
- **Every boss threatened a deck that met him hurt.** At 27 HP, Hale's turn 2 forecast was −46. The house's scene alone
  takes 11 a turn (the Mirror's 7 and 4 Bleeding), so a deck that arrives at 27 HP is dead by turn 4. A built deck
  shrugs off Ashworth himself (he hit 6, 14 and 7). Its danger is attrition, which matches the wave's 22.6%.
- **What I would show the owner first** (worst first, below): Bad Temper is the scaler that needs nothing beside it,
  and it won every boss board I won. The optional step's FIRST toggle is easy to miss, and a missed one drops its
  symbol silently. Back Alley Rules pays on a flee at the turn's end, where its energy is wasted.

No tuned number broke the screen. I found no wrong forecast, no harder fight whose pay was hidden, and no death I could
not have seen coming.

## How I looked

`pnpm wiki:build` (375 pages), then `client:build` with the frozen art. `yard-wb` is gone and both worktrees hold LFS
pointers only, so I copied the 713 pictures of `B-frozen-words3` from the shared LFS cache into scratch (773 keys:
676 real, 97 drawn; content 20155c758bc85603, as the wave's). I served a copy of `dist` on 4961 from one Chromium
at 1440x900, with my commands on 4962. Every play, spend band, END TURN, lead, reward and rest was a mouse press on
the real control. Spends in hands of eight or more cards went through the page's own staging (`y.stage`), because a
band's visible strip moves when the card lifts. I read fights from the screen's own labels.

| Route | Start | What it covered |
|---|---|---|
| Blind | NEW RUN, Hard, fresh profile | The intro; Act 1 whole (12 days, two rests, Big Sal, the Vault); the 1-2 seam; Act 2 to day 9 (Section Four, the Steward's Report, the Fence, Rosa, Pour Night the hot tip, the Hill Account, Coyle's Furnace). Lost |
| Second | AGAIN, FROM THE TOP, Hard | Act 1 whole (Night Court cold open, three cases with FIRST, the Floor, Big Sal, Twelve Dollars, the Cart, the Jungle, the Vault) |
| Bosses | States from `findboss.ts`: the expert plays a Hard seed headless and saves turn 1 of Sluice Gate Nine, the Mirrors and the house; the page loads them with `y.loadSave` | Hale twice (1063003 at 27 HP; 1063052 at 70 HP), Graves (1063010 at 50 HP), the house bell, candle, chant (1063052 at 70 HP) and bell, candle, chalk (1063066 at 27 HP), all by hand |

No console or page error showed. I closed the browser and both servers.

## The blind run, as I met it

- **Act 1** (won at 14 of 70 HP). Six cases cost 0 to 10 HP each. A spent card's symbols fill the open step and spill
  into the next one. The log says when a symbol is lost, so the rule teaches itself. A Wedding Band's 3-book step
  against my 2 book cards filled on the second shuffle. I killed the Butler on turn 1 and got Mr. Ashworth's letter,
  which the wave's reference never carried to Act 3 (0 of 40). Big Sal took 9 turns. His Count the Money (+10 Block, +4 Grit) and the
  Mugger's +2 Grit a turn outgrew my damage, and one exact Jab won it at 4 HP. Two rests (+21 each). Day 9 refused a
  third day off in a row, on screen. The Vault: the Ragman (242 HP) came in after the tickets. His "Interest due in
  5" chip counted down to +2 Grit a turn. The Long Con's Bleeding (to 32 a turn) beat him at 11 HP. I left Act 1 with
  349 gold unspent: every day had gone to a lead or a rest.
- **Act 2** (lost on day 9). Section Four (the rockfall) 6 HP, the Steward's Report 9, the Fence (I bought two cards
  and removed a Jab; the Hangover shows greyed, "This card cannot be removed."). Rosa 2 HP. I filled Rosa's tip, and
  next day's Pour Night (the hot tip, Gus 88 HP) cost 27 HP and paid a relic and four cards. The Hill Account
  (the letter put 1 on the deposit books) 14. Then Coyle, as above.

## Findings, worst first

1. **Bad Temper is a scaler that needs nothing beside it, and it carried every boss board I won.** "At the start of
   your turn, gain 3 Grit" (Bad Temper+: 4), at cost 2. The expert's decks hold one to three copies. Every boss board
   I won had it in play: the second run's Vault (Grit 15: Sucker Punch 27 x 3), Hale on 1063052 (Grit 16: Haymaker+
   116), the Mirrors (two copies, Grit 66 by the end), and the house on 1063052 (three copies, Grit 38: Haymaker+
   264). Each time the boss died within four of his turns after the Grit passed about 15. BRIEF 5.24 names this shape
   a fault ("a scaler that reaches its height with any cards beside it"). 5.10 and 5.19 want the spike kept, and say
   Grit that scales is the thing to dial. Measured on 4 boards, all with the expert's own picks. Inferred: it is the
   run's one late route. The blind run's Act 1 route (The Long Con, Airtight Case) won the Vault, but nothing I played
   reached a boss in Acts 2 or 3 without Bad Temper. Cheapest probe for a cause: `sim:ab` with Bad Temper out of the
   pool on paired dev seeds, reading Act 3 survival, and `discover:strength` on it alone against its partners.
2. **The optional step's FIRST toggle is easy to miss, and a missed one drops its symbol without a word.** Rule 42:
   the optional step takes symbols only if you choose it first. The control is a small arrow-to-bar glyph beside the
   tile ("OPTIONAL STEP FIRST / Your symbols go here first this turn."). Blind, I missed it twice: the Ashworth
   Study's cufflink (10 gold) and the Brakeman's notebook (3 HP). Each time I spent the one symbol it asked for in the
   spend that closed the case. The book was dropped with no "lost" line, though other turns print "1 spent symbol lost:
   no step could take it." Once I knew it, it worked every time (the Jungle's card, Rosa's tip, the notebook's +3 on
   the receipt). This is a screen and log fix, not a tuning one. Owner's rule: every optional step pays, so the player
   should see when he is about to throw its pay away.
3. **Back Alley Rules pays on a flee at the turn's end, where its energy is lost.** "Whenever an enemy is defeated on
   your turn, gain 1 energy and draw 1 card." Rule 58 counts a flee as a defeat, so it fires when a spend's on-fill
   makes enemies flee (the Vault's Debtors, the Steward's Report's Miner). That happens at END TURN, so the energy is
   wasted and the drawn card is discarded at once. The card's words do not say a flee counts, and the timing makes it
   look like a misfire. Text and timing only.
4. **Smoked Glasses hides the hits the reference takes.** Two of the three expert decks I loaded hold it (energy; enemy
   intents hidden). Under it the heart tag says "Not known if you end now" and draws "?" chips. Hale hit me for 25
   unseen on turn 2 (1063052), and Graves for 20 (1063010). It is the player's own choice, and the relic says so, so
   it is fair by 5.23's test (the answer is not taking it). I note it because some of the reference's HP loss at Hale
   and Graves comes from hits it cannot see, which a person with the same deck would also not see.
5. **The house asks a built deck little from Ashworth himself.** Bell, candle, chant on a 70-HP deck: the four rites
   in 3 turns, Ashworth (286 HP) hit 6, 14 and 7, and was dead on his fourth turn (finding 1's Grit). The scene's 7 a
   turn and its Bleeding are what kill. The bell, candle, chalk form killed a 27-HP deck by turn 4, and its forecast
   said so. The boss acts on every turn, and a very strong deck winning is "rare but awesome" (5.29). This is not a
   defect. Watch it: the last boss's own threat is small next to his room's.
6. **The Mirrors drag when the player holds a spend-limit relic.** 1063010 holds Lamp Pin (spend limit 1). After Graves
   fell on turn 4, the last two steps (4 and 4 symbols) took 7 turns of a kill and one card each. The fix from HT's
   stall holds: each wave of Faceless Guests had half again the last one's HP (31, 46, 69, 103), and the fight ended on
   turn 11. The screen said why one slot was shut ("Crime Scene went back to your hand: a spend slot closed."). Graves
   killed before his step opened counted: his tile showed its check at once, and the step filled when its beat opened.
7. **Internal ids in the run log.** "Flag set: *tuesday_taught*: Old Tuesday taught you the chalk marks." (the Jungle),
   and the won ending's "[panel.ledger]", "[panel.end.court] ...", "[panel.last_image]". Read from the page's run log
   (`y.log()`); I did not open the Log panel to see them drawn.
8. **Four black tiles in the lost run's account.** YOU LOST draws a tile a day with the case's picture. A Wedding Band,
   The Cook Won't Go Down, Mr. Ashworth's Letter and The Brakeman's Tab show no picture, though their labels are right
   and their fights have backgrounds. A base defect, not this wave's.
9. **Smaller, base:** the HARD tooltip on the new-run screen names two of Hard's eight marks, so the Hangover is met
   cold. The Flashlight (an elite's relic) says "if your window holds 2 or more cards", with no tooltip; the fight
   never uses the word ("The top of your draw pile"), so a blind player skips window cards. In a ten-card hand,
   Tip-Off's ON TOP bands overlap, and a press on a band's middle lands on the next card's.

## What the checklist asked, plainly

- **A fight that asks nothing:** none in Act 1 or 2 for a deck of the right strength. The cold opens and the no-enemy
  scenes (the Fire, the rockfall) cost 3 to 6 HP. They are puzzles more than fights, and short.
- **A boss who does nothing on his turns:** none. The Ragman calls men, then hooks with Grit on a shown clock. Hale's
  Divers shield him 24 a turn, and his Gavel and the Deep Shift hit 19 and 10. Graves hit 20. Ashworth hit every turn
  (finding 5).
- **A fight that drags:** the Mirrors under a spend-limit relic (finding 6). Nothing else ran past 11 turns.
- **A number on screen that is not what happens:** none in fights. The text cases are findings 2 and 3.
- **A harder fight whose pay I could not see first:** none. Every elite's pop says 30 gold, "Hard case: a relic" and
  "Extra pay ... pick one of 5 cards". The hot tip said "today only". Optional steps say their pay on the tile.
- **An exhibit or optional pay I was not shown:** none. The receipt now names the exhibit with the Casebook's folder:
  Sorkin's pawn tickets, Big Sal's ledger page, Mr. Ashworth's letter, Walt Pacek's reports, the special police's pay,
  C. Ashworth's signature. Optional pays show too (+3 twice; a dashed card). The exhibit line is in small type.
- **A card never worth taking / always taken:** always, Bad Temper (finding 1). Never, the window cards for a blind
  player (finding 9), and the spend-limit relics (Violin Case, Lamp Pin), which the expert still took.
- **A death I could not have seen coming:** none. Coyle's 52 came from arrivals shown a turn ahead and a Grit intent
  shown the turn before. The heart tag forecasts only the coming enemy turn, which is enough.
- **A tuned number that broke the screen:** none. "Gavel 19", "Two Swings 11x2", "Two Hooks 2×10" and the meters fit.

## For the maintainer

- **A pointer, not a finding:** the headless expert (`sim.makeBot` with `skillSpec("expert")`, the same spec
  `parseFlags --skill expert` gives, in my own `core.step` loop) won 1 of 12 Hard runs on seeds 1063003 + 7i
  (8%, [1.5, 35]). It met Hale at a mean of 43 HP, Hale killed 3 of 11, and 7 of the 8 runs that reached Act 3 died
  there (four on days 10 and 11). These are not the wave's dev or confirm seeds and not `playMeasuredRun`, so I make no
  claim against its 43.6% [34.7, 53.0]. A `sim:runs` on these 12 seeds would say whether the gap is my loop or the
  range.
- The look tools (`look/driver.ts`, `findboss.ts`) are in scratch. `findboss.ts <seed> hard` writes boss states any
  later look can load.
