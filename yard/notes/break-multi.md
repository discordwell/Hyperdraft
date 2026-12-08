# Breaking Act 1 on Hard: multi-hits times Grit (break-multi)

2026-12-07. One player chasing the most broken Act 1 run on the owner's own line (multi-hits times Grit, with every
multiplier the pool offered): four whole Act 1 runs on Hard, my own choices, played through the text game's engine
(`step`, `observe`, the session driver's batch rules) at commit 96032629 of `yard-core2`. No code changed.

Labels: **measured** (counted from my runs or a bench), **inferred** (read from measured numbers), **guess**. Benches
use the T2 search bot (the expert preset's fight player) on fixed decks, not my own play, and say so. "Line N" is
the Nth action of that run, numbered as the session driver numbers its log; the scratch driver, the bench and the
four action logs were not kept in the repository.

## The four runs

| Run | Tuning | Seed | Start | Result | HP lost in fights (act) | Rests | Built around |
|---|---|---|---|---|---|---|---|
| 1 | loose | 7 | natural | won, 67/70 | 52 | 0 | Exposed (Swizzle Stick on drinks) x Bleeding (The Long Con) x Twist the Knife+ |
| 2 | loose | 11 | forced: Flurry, Spit on Your Hands, Knuckle Up added | won, 67/70 | 45 | 0 | Mean Drunk+ x three Rotguts x Needle Beer+, Knuckle Up+, Flurry+ |
| 3 | extra loose | 7 | natural | won, 67/70 | 63 | 1 (day 10, at 35/70) | Throw the Book at Him+ (no Exhaust) x Burned Bridges, Airtight Case+, Dead to Rights, Old Partner |
| 4 | extra loose | 11 | forced, as run 2 | won, 67/70 | 44 | 0 | as run 2, under extra loose's numbers |

Forcing (runs 2 and 4): seed 7 offered no Grit or multi-hit card in the whole act on loose, and seed 11 none before
day 4, so I added the three bruiser commons a strong drafter takes first (the sim's `--card`, here `newRun`'s deck
option in a scratch driver). Everything after that was offered and chosen in the run. Runs 1/3 and 2/4 are the same
seed under the two tunings, and I made the same day choices where the offers allowed, so each pair reads as one game
under two tunings (measured).

Every run followed one day plan: a lead on day 2, Study on day 3, a lead on day 4, the Fence on day 5, all three
Hard elites (Big Sal, the Professor, the Peacoat) with a Study between, then the midpoint on day 11.

## Biggest single turn, and how

| Run | Fight, turn | Damage in the turn | How (quoted from the log) |
|---|---|---|---|
| 1 | Ragman, turn 4 | 81 raw (his last 77 HP) | `Twist the Knife+ → The Ragman 2: has 12 Bleeding; takes 61`, then two Jabs for 10. 12 Bleeding (three turns of The Long Con plus Twist's 3), 5 Exposed (Swizzle Stick on Rye) |
| 2 | Ragman, turn 4 | 99 | Jab 19, then `Needle Beer+ → The Ragman 2: takes 16` five times: Grit 7 (Mean Drunk+ on Rye, Rotgut and Needle Beer, then Knuckle Up+), Drunk 3 for 5 hits, Exposed |
| 3 | Ragman, turn 5 | 176 (+9 from Airtight Case as the turn started) | `Throw the Book at Him+: exh Hangover, Duck, Gumshoe, Jab → takes 16` six times (96), `Burned Bridges → takes 40`, `Haymaker → takes 40`. Five cards Exhausted this encounter fed both; Grit 3 from Dead to Rights; Exposed 8 |
| 4 | Ragman, turn 4 | 120 from one 0-cost card | `Needle Beer+ → The Ragman 2: takes 24` five times: Grit 11, Drunk 3, Exposed. Turn 2 of the same fight: 6 hits of 15 = 90 |

The owner's line does multiply, but through Drunk. Needle Beer's hit count is 2 plus Drunk, Mean Drunk turns the
same drinks into Grit, and Swizzle Stick or Calling Card adds the x1.5. Flurry and Sucker Punch times Grit were real
but smaller: Flurry+ hit the Professor 4 times for 12 (48, run 4) (inferred from the logs). That fits the late notes'
"+0.4 to +1.2", which measured pairs of cards: the multiplying needs three systems at once and arrives on day 9 or
later.

## Turns to kill each elite and the boss

Enemy dead on turn / case closed on turn / HP lost, Hard (measured, my play):

| Run | Big Sal | The Professor | The Peacoat | The Ragman |
|---|---|---|---|---|
| 1 loose | 4 / 4 / 6 | 4 / 4 / 14 | 2 / 3 / 5 | 4 / 6 / 16 |
| 2 loose | 3 / 4 / 0 | 3 / 3 / 10 | 3 / 5 / 9 | 4 / 6 / 18 |
| 3 extra loose (Sal 80, Professor 99, Peacoat 77, Ragman 242 HP) | 3 / 5 / 6 | 4 / 4 / 18 | 2 / 4 / 8 | 5 / 6 / 13 |
| 4 extra loose | 3 / 5 / 1 | 3 / 3 / 10 | 3 / 5 / 9 | 4 / 6 / 16 |

The rulings set elites at 5 to 6 turns and 10 to 18 HP, and the boss at 8 to 10 turns and 15 to 22 HP. My HP lost is
on target or under; my length is far under. A built deck kills an elite in 2 to 4 turns and the Ragman in 4 to 5.
The boss case still closed on turn 6 in all four runs, because its 12 symbols set the floor, not the Ragman's HP.
After the kill the case is 1 to 2 turns of spending while Ragpickers come back each time the room clears (rule 182)
(measured, 4 of 4).

The same boss decks with T2's fight play, 30 shuffles each, Hard (measured, bench):

| Deck | Tuning | Won | Case turns | HP lost | Best turn (mean / max) |
|---|---|---|---|---|---|
| run 1's (Long Con, Twist), HP 55 | loose | 30/30 | 6.6 | 20.9 | 81 / 125 |
| | extra loose | 30/30 | 6.6 | 18.3 | 113 / 167 |
| run 2's = run 4's (Mean Drunk, Needle Beer), HP 60 | loose | 30/30 | 7.5 | 16.8 | 79 / 123 |
| | extra loose | 30/30 | 7.7 | 14.2 | 125 / 227 |
| run 3's (Throw the Book, Airtight), HP 59 | loose | 30/30 | 7.9 | 28.0 | 56 / 103 |
| | extra loose | 30/30 | 7.5 | 27.0 | 84 / 139 |

Paired by shuffle, extra loose minus loose (measured, n = 30):

- Run 1's deck: turns +0.0 [-0.3, 0.3], HP -2.6 [-5.1, -0.1], best turn +32 [22, 42].
- Run 2's deck: turns +0.2 [-0.2, 0.7], HP -2.6 [-4.6, -0.5], best turn +46 [33, 58].

T2 plays run 3's deck far worse than I did (27 HP against my 13). It does not keep 1 energy for Old Partner's Fill,
and it does not order the Exhausts for Throw the Book (inferred; the late notes already name T2 as a limit).

## When it started to feel broken

- Run 1: day 9, the Peacoat, turn 2. Rye through Swizzle Stick and Rotgut put 2 Exposed on him. Then Rough Up+ hit
  for 16, Haymaker for 22 and Throw the Book at Him+ for 2 x 10: 58 in one turn, and the elite died before his
  second action. The run's real spike came on day 12 from The Long Con, which the Jungle's optional step gave on day
  11.
- Run 2: day 12, boss turn 2. Mean Drunk+ (offered day 9) went down for 0 energy. Rye and Rotgut made Grit 5 and
  Drunk 4, and Needle Beer+ hit six times for 10. Until that turn the deck played like any other.
- Run 3: day 6, Big Sal, turn 3. Throw the Book at Him+ (under extra loose, Study removes its Exhaust) hit 6 x 8 = 48
  and killed an 80-HP Sal. Then on day 9, the Peacoat, turn 2: 79 in one turn on a 77-HP elite.
- Run 4: day 7, the Professor, turn 2. Knuckle Up+ (no Exhaust, +4 Grit), then Sucker Punch 3 x 10 and Flurry+
  4 x 12: 78 of his 99 HP in one turn.

So the build broke Act 1 on the elites between day 6 and day 9, through one card or a pair of cards that grow:
Mean Drunk, Throw the Book+, The Long Con, Knuckle Up+.

## Breaking the game a little, or solving it

Breaking a little, in the elites and the boss, on both tunings (my judgement, from four runs). The spike turns give
the owner's "demon form" feeling: one turn erases most of a 77 to 242 HP enemy, and the deck that got there was
drafted, not given. These kept it from being solved:

- Drinking costs something real. Runs 2 and 4, boss turn 3, the turn after the 90-damage Needle Beer: `Jab and
  Flurry+ miss this turn`, `Jab has dead symbols this turn: it cannot be spent`. The engine's fuel is the next turn's
  misses, so every turn asks how many drinks to take before the big card.
- Clearing the room calls the next wave, and a kill on your turn brings it in "just in" (rule 54, which worked on
  every arrival). Which enemy to leave alive mattered, and so did when to fill a step whose on-fill calls a wave. In
  run 1 I filled Big Sal's Talk terms early and his collectors came a turn sooner. From run 2 on I let Sal's death
  fill it.
- Run 3 on extra loose had to Rest at 35/70 on day 10, after the Professor (18 HP) and the Peacoat.

The ordinary cases felt solved. All 16 ordinary fights cracked by spending in 3 or 4 turns for 0 to 10 HP, and the
build barely touched them (measured). The boss's last 1 to 2 turns after the kill are chores against Ragpickers that
keep coming back. That is where the build stops mattering: it erases the Ragman but not his case.

## Infinites, turns that would not end, text against mechanic

- No true infinite, and no turn that would not end. The most plays in one turn was 7 (run 3, the Peacoat, turn 2). Under extra loose, the upgraded
  Throw the Book at Him+ and Knuckle Up+ lose Exhaust and repeat once per shuffle each. Throw the Book Exhausts the
  hand it is played from, so it stops itself (measured over 4 runs; inferred for the general case).
- **Rule 43 does not match the reward it governs.** Rule 43: "When an optional step fills, its printed reward happens
  at once." The Jungle's optional step reads "Reward: gives a card and sets *tuesday_taught*". Run 1 line 131 shows
  `Learn the marks is filled. Flag set: *tuesday_taught*` and no card. The card came as a second "Choose a card"
  after the case closed (line 144). The engine holds card and relic grants until the case closes
  (`packages/core/src/ops/reward.ts`, `enc.bonusRewards`, paid in `run/rewards.ts closeCase`). Heals and gold do come
  at once (the water tower's "heals 3", run 1 line 40). Rule 43 or the printed reward should say the card comes when
  the case closes. Text defect (measured).
- **Dead to Rights misses a scry that reveals nothing.** "Whenever you scry, gain 2 Grit" gave nothing when Coffee
  Royale's Scry 3 met an empty draw pile (run 3 line 174: `The discard pile is shuffled into a new draw pile of 10.
  You draw Jab.`, and Grit stayed 3). The engine fires the scry hook only when a scry revealed a card
  (`packages/core/src/engine/scry.ts placeScried`, "V24"). Rule 90 says only that such a scry "reveals what is there
  and does not shuffle". No numbered sentence tells the player that a scry which reveals nothing does not count, and
  the card's words say it does. Text defect at an edge (measured).
- Prize Belt fires on enemies that flee because of your own spend, after the spending is over: `Prize Belt triggers.
  Spend limit +1 this turn.` with nothing left to spend (run 1 line 131, run 3 line 164). It does what its words say,
  and the message has no use. Not a defect.
- Everything else did what its text says. Exposed kept its first stack through the enemy turn every time ("none lost
  this enemy turn"). Enemies that arrived on my turn never acted in the enemy turn after it. The Hard boss heal paid
  90% of the missing HP (rule 133). Throw the Book counted the cards it Exhausted but not itself. Needle Beer counted
  Drunk before its own drink.

## What a deck that never built faced

The starter deck (with Hangover), T2's fight play, Hard (measured, bench, same shuffles on both tunings):

| Fight | Loose | Extra loose |
|---|---|---|
| Big Sal, full HP, 20 shuffles | won 11/20, 60.6 HP lost | won 1/20, 68.3 HP lost |
| The Professor, full HP | won 13/20, 63.3 HP lost | won 1/20, 70.0 |
| The Peacoat, full HP | won 8/20, 64.0 HP lost | won 0/20, 70.0 |
| The Ragman, at the HP my runs started him at (55 / 60), 10 shuffles | won 0/10 and 1/10 | won 0/10 |

Its best turn is about 20, against my builds' 80 to 176. A deck that never builds falls behind on loose and dies on
extra loose, which is what the brief asks of enemy growth (inferred).

## Loose against extra loose

Extra loose is more fun to break (my judgement). The same deck's best boss turn is 40 to 60% bigger (+32 and +46,
paired, above). The fights last as long and cost the same HP or slightly less (-2.6 in both paired benches). So the
build pays off louder, and the act does not get easier. Two changes made a deck feel different to drive, not just
bigger: Throw the Book at Him+ and Knuckle Up+ without Exhaust.

Extra loose still asks something on Hard, more of a natural run than of a forced one (measured, one pair each). On
seed 7 the natural extra-loose run lost 63 HP in fights against loose's 52 and needed a Rest at 35/70. On seed 11,
with the bruiser pieces forced, the two tunings lost the same HP (44 and 45). Extra loose puts its risk early: the
elites have about a third more HP, so the turns before the engine exists cost more, and an unbuilt deck has no answer
(1 elite won in 60 bench fights). A natural extra-loose run with poor early offers is probably where Hard's "lost
close at the final boss" lives (guess).

## Notes for whoever tunes this

- For any built deck, the boss's length is bounded by its case, not its HP (4 of 4 runs; benches 6.6 to 7.9 turns).
  More Ragman HP changes the kill turn, not the fight's length. A bold build will keep killing him on turn 4 or 5 and
  then spend two turns on steps. If the boss should be the act's hardest fight for a broken deck, his threat has to
  land in the turns before the kill (inferred).
- Bad Temper, the bruiser's power, was never offered before the boss in four runs (once, as a boss rare in run 2).
  The Long Con came once (run 1, day 11). The spikes the brief measured with forced builds arrive late or not at all
  in a natural Act 1, and Mean Drunk did the bruiser's work instead (measured, 4 runs, a small sample).
- Hangover is the best fodder Throw the Book has: Hard's Junk card becomes a hit (inferred; a happy accident).

## How the game state is written below

You asked for the game state each turn: the options, the choice and the status. Each fight below is one block:

```
Day <d>: <case> — HP <hp>/70, deck <n>, relics <...>        (state as the fight starts)
T<turn> | HP <hp> B<block> E<energy> <statuses: Gri Exp Sha Ble> Drunk<n> SL<spend limit> | habits: <in play>
   case: <open steps with progress, ✓ filled> (+n locked beats)
   foes: <name>#<uid> <hp>/<max> [statuses] → <intent as it will land> | incoming <total before Block>
   hand: <the turn's options>   ᴾ Paired, (miss) marked to miss, (dead) dead symbols
   do: <what I did, in order>   scry→wN puts a scried card N deep in the window; exh = Exhausted
   → dealt <HP taken off enemies on my turn> (raw <hits incl. overkill and Block>), enemy Bleeding <n>; took <HP I lost>
   END: <how the case closed> on turn <t>; HP lost; best turn
   reward (<kind>): [<options>] → <pick>
```

Every elite and boss fight of the four runs follows, turn by turn. The ordinary fights appear only as totals:

- Cold open: 3 turns, 0 to 1 HP.
- Ninth Street: 3 to 4 turns, 3 to 10 HP.
- Chalk on the Water Tower: 3 turns, 1 to 8 HP.
- Rats in the Coal Cellar: 3 turns, 4 HP.
- The Jungle (the midpoint): 3 to 4 turns, 0 HP every time. Two lips on "Not a bull" make all three of its people
  flee.

The days off, in all runs: Study on day 3, the Fence on day 5 (Haymaker and Bluff on seed 7, Needle Beer and Squeeze
on seed 11), Study between the elites, and Study on day 10 (Rest in run 3).

## Appendix: every elite and boss fight, turn by turn

### Run 1 (loose, seed 7, natural)

```
Day 6: Big Sal's Back Office — HP 68/70, deck 16, relics none
T1 | HP 68 B0 E3  SL2
   case: Talk terms 0/2 (+1 beat)
   foes: Goon#1 18/18 → Punch 7 | incoming 7
   hand: Coffee Royale, Jab, Throw the Book at Him, Snoop, Duck
   do: Coffee Royale · scry→w0 · scry→w1 · scry→w2 · Rough Up+→Goon 1 · Jab→Goon 1 · Snoop · scry→w1 · scry→w1 · scry→w4 · spend Duck + Gumshoe (1 step filled)
   → dealt 18 (raw 20); took 0
T2 | HP 68 B0 E3  SL2
   case: The ledger 1/4; Defeat Big Sal Defeat Big Sal
   foes: Big Sal#2 55/55 → Shakedown 8; Goon#3 18/18 → Grab: 3 damage and 2 Exposed on you; Mugger#4 32/32 → Swing: 4 damage and gains 2 Grit | incoming 15
   hand: Shot of Ryeᴾ, Sweet Talkᴾ, Jab, Bluff, Case File
   do: Shot of Rye · Bluff→Big Sal 2 · Sweet Talk→Mugger 4 · Jab→Goon 3 · spend Case File
   → dealt 6; took 6
T3 | HP 62 B0 E3 Exp2 SL2
   case: The ledger 3/4; Defeat Big Sal Defeat Big Sal
   foes: Big Sal#2 55/55 → Call the Boys: 1 Goon arrives, up to 1 Goon; Goon#3 12/18 → Punch 10; Mugger#4 32/32 [Gri2 Sha1] → Swing: 5 damage and gains 2 Grit | incoming 15
   hand: Haymaker, Duckᴾ, Throw Him Out+ᴾ, Hangover, Case File
   do: Throw Him Out+→Goon 3 · Duck · spend Case File + Haymaker
   → dealt 32 (raw 36); took 0
T4 | HP 62 B0 E3 Gri1 Exp1 SL2
   case: The ledger ✓; Defeat Big Sal Defeat Big Sal
   foes: Big Sal#2 45/55 → Count the Money: gains 10 Block and 2 Grit; Mugger#4 22/32 [Gri4] → Swing: 7 damage and gains 2 Grit; Goon#5 18/18 → Punch 7 | incoming 14
   hand: Duck, Throw the Book at Him, Coffee Royale, Jab, Gumshoe
   do: Coffee Royale · scry→w0 · scry→w1 · scry→w2 · Rough Up+→Big Sal 2 · Throw the Book at Him→Big Sal 2 · exh Duck · exh Gumshoe
   → dealt 45 (raw 48)
   END: victory (cracked) on turn 4; HP 68, lost 6 in the fight, 65 after its heals; best turn T4 45 dealt (raw 48)
   reward (eliteRelic): [Swizzle Stick | Mouthguard] → take Swizzle Stick
   reward (card): [Rotgut (common) | Canvass (common) | Make the Connection (common)] → take Rotgut

```

```
Day 8: The School on Cable Street — HP 65/70, deck 17, relics Swizzle Stick
T1 | HP 65 B0 E3  SL2
   case: Past the lookouts 0/3 (+1 beat)
   foes: Stanley Kowalczyk#1 18/18 → Jostle 5; Pickpocket#2 18/18 → Jostle 5; Pickpocket#3 18/18 → Jostle 5 | incoming 15
   hand: Throw Him Out+ᴾ, Haymakerᴾ, Shot of Rye, Throw the Book at Him+ᴾ, Case File+ᴾ
   do: Shot of Rye · Case File+ · Throw Him Out+→Pickpocket 2 · Throw the Book at Him+→Stanley Kowalczyk 1 · Snoop · scry→w0 · scry→w1 · scry→w0 · spend Duck + Haymaker
   → dealt 51 (raw 64); took 5
T2 | HP 60 B0 E3 Gri1 SL2
   case: Past the lookouts 2/3 (+1 beat)
   foes: Pickpocket#3 3/18 [Exp1] → Duck Away: gains 6 Block; The Professor#4 69/69 → Rap the Knuckles: 8 damage and 2 Shaken on you | incoming 8
   hand: Rough Up+ᴾ, Rotgutᴾ, Jabᴾ, Jabᴾ, Gumshoe
   do: Rotgut · Rough Up+→The Professor 4 · Jab→The Professor 4 · Jab→The Professor 4 · spend Gumshoe (2 steps filled)
   → dealt 38; took 8
T3 | HP 52 B0 E3 Gri1 Sha2 Drunk1 SL2
   case: Talk Stanley out ✓; Defeat the Professor Defeat the Professor
   foes: Pickpocket#3 3/18 B6 [Exp2] → Jostle 5; The Professor#4 31/69 [Exp3] → Hold Forth: gains 12 Block and 2 Grit | incoming 5
   hand: Bluff, Hangover, Coffee Royale, Duckᴾ, Gumshoeᴾ
   do: Coffee Royale · scry→w0 · scry→w1 · scry→w2 · Bluff→The Professor 4 · Throw Him Out+→The Professor 4 · Gumshoe→The Professor 4 · end turn
   → dealt 22; took 1
T4 | HP 51 B0 E3 Gri1 Sha1 Drunk1 SL2
   case: Talk Stanley out ✓; Defeat the Professor Defeat the Professor
   foes: Pickpocket#3 3/18 [Exp3] → Duck Away: gains 6 Block; The Professor#4 9/69 [Exp4] → Class Is in Session: 1 Pickpocket arrives, up to 1 Pickpocket | incoming 0
   hand: Rotgutᴾ, Haymakerᴾ, Sweet Talk, Jab, Case File+
   do: Haymaker→The Professor 4
   → dealt 9 (raw 18)
   END: victory (cracked) on turn 4; HP 65, lost 14 in the fight, 54 after its heals; best turn T1 51 dealt (raw 64)
   reward (eliteRelic): [Prize Belt | Union Card] → take Prize Belt
   reward (card): [Mark (uncommon) | Ace in the Hole (uncommon) | Burned Bridges (uncommon)] → take Burned Bridges

```

```
Day 9: Twelve Dollars and a Watch — HP 54/70, deck 18, relics Swizzle Stick, Prize Belt
T1 | HP 54 B0 E3  SL2
   case: Through the payday crowd 0/3 (+1 beat)
   foes: Pickpocket#1 18/18 → Jostle 5; Pickpocket#2 18/18 → Jostle 5 | incoming 10
   hand: Throw Him Out+ᴾ, Sweet Talkᴾ, Jab, Duckᴾ, Gumshoeᴾ
   do: Jab→Pickpocket 1 · Throw Him Out+→Pickpocket 1 · spend Duck + Sweet Talk + Gumshoe (1 step filled)
   → dealt 28 (raw 32); took 5
T2 | HP 49 B0 E3  SL2
   case: Who paid him 1/4; Defeat the Peacoat Defeat the Peacoat
   foes: Pickpocket#2 8/18 → Duck Away: gains 6 Block; The Peacoat#3 53/53 → Two Swings 5x2 | incoming 10
   hand: Duck, Case File+ᴾ, Coffee Royaleᴾ, Hangover, Throw the Book at Him+
   do: Coffee Royale · scry→w0 · scry→w1 · scry→w0 · Rotgut · Case File+ · Rough Up+→The Peacoat 3 · Haymaker→The Peacoat 3 · Throw the Book at Him+→The Peacoat 3 · exh Hangover · end turn
   → dealt 53 (raw 58); took 0
T3 | HP 49 B0 E3  Drunk2 SL2
   case: Who paid him 1/4; Defeat the Peacoat ✓
   foes: Pickpocket#2 8/18 B6 [Exp2] → Jostle 5 | incoming 5
   hand: Bluff, Burned Bridges, Shot of Rye, Snoop, Jab
   do: spend Jab + Bluff (1 step filled)
   → dealt 0
   END: victory (cracked) on turn 3; HP 54, lost 5 in the fight, 52 after its heals; best turn T2 53 dealt (raw 58)
   reward (eliteRelic): [Rap Sheet | Union Card] → take Union Card
   reward (card): [Twist the Knife (uncommon) | Stack the Deck (uncommon) | Iron Jaw (uncommon)] → take Twist the Knife

```

```
Day 12: The Ledger Cage — HP 55/70, deck 21, relics Swizzle Stick, Prize Belt, Union Card
T1 | HP 55 B0 E3  SL2
   case: Read the debts 0/3 (+3 beats)
   foes: Stanley Kowalczyk#1 8/8 → Shove 3; The Ragman#2 198/198 → Open the Ledger: 1 Debtor arrives | incoming 3
   hand: Gumshoe, Twist the Knife+ᴾ, Rotgutᴾ, Coffee Royaleᴾ, Case File+ᴾ
   do: Coffee Royale · scry→w0 · scry→w1 · scry→discard · The Long Con · Twist the Knife+→The Ragman 2 · Case File+ · Jab→Stanley Kowalczyk 1 · Gumshoe→The Ragman 2 · spend Rotgut + Burned Bridges
   → dealt 33 (raw 34), enemy Bleeding 3; took 0
T2 | HP 55 B0 E3  SL2 | habits: The Long Con
   case: Read the debts 2/3 (+3 beats)
   foes: The Ragman#2 170/198 [Exp1 Ble5] → Hooked Pole 10; a yard man#3 8/8 [Ble3] → Shove 3 | incoming 13
   hand: Duckᴾ, Duckᴾ, Throw Him Out+ᴾ, Snoopᴾ, Shot of Rye
   do: Shot of Rye · Throw Him Out+→a yard man 3 · Snoop · scry→w0 · scry→w1 · scry→w0 · Duck · spend Duck + Haymaker+ (1 step filled)
   → dealt 23 (raw 39), enemy Bleeding 5; took 5
T3 | HP 50 B0 E3 Gri1 SL2 | habits: The Long Con
   case: Dot's page 0/5; Defeat the Ragman Defeat the Ragman (+1 beat)
   foes: The Ragman#2 150/198 [Exp2 Ble7] → Hooked Pole 10 | incoming 10
   hand: Sweet Talk, Throw the Book at Him+, Bluffᴾ, Get Under His Skinᴾ, Rough Up+
   do: Rough Up+→The Ragman 2 · Throw the Book at Him+→The Ragman 2 · exh Sweet Talk · exh Bluff · exh Get Under His Skin · end turn
   → dealt 66, enemy Bleeding 7; took 10
T4 | HP 40 B0 E3 Gri1 SL2 | habits: The Long Con
   case: Dot's page 0/5; Defeat the Ragman Defeat the Ragman (+1 beat)
   foes: The Ragman#2 77/198 [Exp4 Ble9] → Count It Twice: 7 damage twice and gains 1 Grit | incoming 14
   hand: Jab, Snoop, Jabᴾ, Twist the Knife+ᴾ, Shot of Rye
   do: Shot of Rye · Twist the Knife+→The Ragman 2 · Jab→The Ragman 2 · Jab→The Ragman 2 · Snoop · scry→w0 · scry→w0 · scry→w2 · spend Rotgut
   → dealt 77 (raw 81); took 0
T5 | HP 40 B0 E3 Gri1 SL2 | habits: The Long Con
   case: Dot's page 1/5; Defeat the Ragman ✓ (+1 beat)
   foes: Ragpicker#4 18/18 [Ble3] → Hook 6; Ragpicker#5 18/18 [Ble3] → Hook 6 | incoming 12
   hand: Duck, Rough Up+ᴾ, Haymaker+ᴾ, Burned Bridges, Hangover
   do: Haymaker+→Ragpicker 4 · Duck · spend Burned Bridges
   → dealt 18 (raw 25), enemy Bleeding 3; took 1
T6 | HP 39 B0 E3 Gri1 SL2 | habits: The Long Con
   case: Dot's page 2/5; Defeat the Ragman ✓ (+1 beat)
   foes: Ragpicker#5 15/18 [Ble5] → Rags: adds a Bruise to your discard pile | incoming 0
   hand: Case File+ᴾ, Throw Him Out+ᴾ, Duckᴾ, Coffee Royaleᴾ, Gumshoeᴾ
   do: Throw Him Out+→Ragpicker 5 · spend Duck + Case File+ + Gumshoe (2 steps filled)
   → dealt 37 (raw 39)
   END: victory (cracked) on turn 6; HP 55, lost 16 in the fight, 67 after its heals; best turn T4 77 dealt (raw 81)
   reward (bossRelic): [Desk Sergeant's Ledger | Smoked Glasses | Four Dollars] → take Smoked Glasses
   reward (card): [Back Alley Rules (rare) | Dutch Courage (rare) | On the Payroll (rare)] → take Dutch Courage

```

### Run 2 (loose, seed 11, forced start)

```
Day 6: Big Sal's Back Office — HP 69/70, deck 19, relics none
T1 | HP 69 B0 E3  SL2
   case: Talk terms 0/2 (+1 beat)
   foes: Goon#1 18/18 → Punch 7 | incoming 7
   hand: Knuckle Up+, Squeezeᴾ, Flurry+ᴾ, Snoopᴾ, Sucker Punchᴾ
   do: Knuckle Up+ · Flurry+→Goon 1 · Squeeze→Big Sal 2 · spend Snoop + Sucker Punch
   → dealt 18 (raw 21); took 0
T2 | HP 69 B0 E3 Gri3 SL2
   case: Talk terms 1/2 (+1 beat)
   foes: Big Sal#2 55/55 [Exp2 Sha1] → Shakedown 5 | incoming 5
   hand: Duck, Needle Beer, Gumshoeᴾ, Filing Systemᴾ, Duckᴾ
   do: Needle Beer→Big Sal 2 · Gumshoe→Big Sal 2 · Filing System · Duck · end turn
   → dealt 28; took 0
T3 | HP 69 B0 E3 Gri3 SL2 | habits: Filing System
   case: Talk terms 1/2 (+1 beat)
   foes: Big Sal#2 27/55 [Exp1] → Call the Boys: 1 Goon arrives | incoming 0
   hand: Hangover, Jab, Case File, Sweet Talkᴾ, Shot of Ryeᴾ
   do: Shot of Rye · Case File · Rough Up→Big Sal 2 · Jab→Big Sal 2 · spend Jab + Sweet Talk
   → dealt 27 (raw 31); took 0
T4 | HP 69 B0 E3 Gri3 SL2 | habits: Filing System
   case: The ledger 1/4; Defeat Big Sal ✓
   foes: Goon#3 18/18 → Punch 7; Mugger#4 32/32 → Swing: 3 damage and gains 2 Grit | incoming 10
   hand: Rotgutᴾ, Spit on Your Handsᴾ, Duckᴾ, Gumshoeᴾ, Case Fileᴾ
   do: spend Case File + Gumshoe (1 step filled)
   → dealt 0
   END: victory (cracked) on turn 4; HP 69, lost 0 in the fight, 70 after its heals; best turn T2 28 dealt (raw 28)
   reward (eliteRelic): [Union Card | Bootlegger's Truck] → take Union Card
   reward (card): [Under the Table (uncommon) | Get Under His Skin (common) | Rotgut (common)] → take Rotgut

```

```
Day 7: The School on Cable Street — HP 70/70, deck 20, relics Union Card
T1 | HP 70 B0 E3  SL2
   case: Past the lookouts 0/3 (+1 beat)
   foes: Stanley Kowalczyk#1 18/18 → Jostle 5; Pickpocket#2 18/18 → Jostle 5; Pickpocket#3 18/18 → Jostle 5 | incoming 15
   hand: Jab, Snoop, Filing Systemᴾ, Rotgutᴾ, Sweet Talkᴾ, Jab
   do: Rotgut · Filing System · Snoop · scry→w0 · scry→w0 · scry→w0 · Rough Up→Stanley Kowalczyk 1 · Jab→Stanley Kowalczyk 1 · spend Jab + Sweet Talk
   → dealt 18; took 6
T2 | HP 64 B0 E3  Drunk1 SL2 | habits: Filing System
   case: Past the lookouts 1/3 (+1 beat)
   foes: Pickpocket#2 18/18 → Duck Away: gains 6 Block; Pickpocket#3 18/18 → Duck Away: gains 6 Block; The Professor#4 69/69 → Rap the Knuckles: 8 damage and 2 Shaken on you | incoming 8
   hand: Spit on Your Hands, Case File, Shot of Rye, Gumshoeᴾ, Sucker Punchᴾ, Knuckle Up+ᴾ
   do: Shot of Rye · Knuckle Up+ · Case File · Sucker Punch→The Professor 4 · Flurry+→The Professor 4 · spend Gumshoe + Spit on Your Hands (2 steps filled)
   → dealt 48; took 4
T3 | HP 60 B0 E3 Gri4 Sha2 Drunk1 SL2 | habits: Filing System
   case: Talk Stanley out ✓; Defeat the Professor Defeat the Professor
   foes: Pickpocket#2 18/18 B6 → Jostle 5; Pickpocket#3 18/18 B6 → Jostle 5; The Professor#4 21/69 [Exp1] → Hold Forth: gains 12 Block and 2 Grit | incoming 10
   hand: Duck, Hangover, Rotgutᴾ, Needle Beerᴾ, Duckᴾ, Spit on Your Handsᴾ
   do: Rotgut · Needle Beer→The Professor 4
   → dealt 21
   END: victory (cracked) on turn 3; HP 70, lost 10 in the fight, 63 after its heals; best turn T2 48 dealt (raw 48)
   reward (eliteRelic): [Bellboy's Tip | Bootlegger's Truck] → take Bellboy's Tip
   reward (card): [Night Owl (uncommon) | Double Shift (rare) | Canvass (common)] → take Night Owl

```

```
Day 9: Twelve Dollars and a Watch — HP 63/70, deck 21, relics Union Card, Bellboy's Tip
T1 | HP 63 B0 E3  SL2
   case: Through the payday crowd 0/3 (+1 beat)
   foes: Pickpocket#1 18/18 → Jostle 5; Pickpocket#2 18/18 → Jostle 5 | incoming 10
   hand: Rough Upᴾ, Sucker Punch+ᴾ, Flurry+ᴾ, Duckᴾ, Hangover, Sweet Talk, Spit on Your Hands
   do: Sucker Punch+→Pickpocket 1 · Flurry+→Pickpocket 1 · Sweet Talk→Pickpocket 2 · spend Duck + Spit on Your Hands
   → dealt 18 (raw 20); took 3
T2 | HP 60 B0 E3 Gri1 SL2
   case: Through the payday crowd 2/3 (+1 beat)
   foes: Pickpocket#2 18/18 [Sha1] → Duck Away: gains 6 Block; The Peacoat#3 53/53 → Two Swings 5x2 | incoming 10
   hand: Jab, Squeezeᴾ, Rotgutᴾ, Gumshoeᴾ, Knuckle Up+
   do: Rotgut · Knuckle Up+ · Squeeze→The Peacoat 3 · Jab→The Peacoat 3 · spend Gumshoe (1 step filled)
   → dealt 15; took 6
T3 | HP 54 B0 E3 Gri4 Drunk1 SL2
   case: Who paid him 0/4; Defeat the Peacoat Defeat the Peacoat
   foes: Pickpocket#2 18/18 B6 → Jostle 5; The Peacoat#3 38/53 [Exp2 Sha1] → Laugh It Off: gains 12 Block and 1 Grit | incoming 5
   hand: Rotgutᴾ, Jabᴾ, Duckᴾ, Filing Systemᴾ, Needle Beer+
   do: Needle Beer+→The Peacoat 3 · Jab→The Peacoat 3 · Filing System · Duck · spend Rotgut
   → dealt 38 (raw 51); took 0
T4 | HP 54 B0 E3 Gri4 Drunk1 SL2 | habits: Filing System
   case: Who paid him 1/4; Defeat the Peacoat ✓
   foes: Pickpocket#2 18/18 → Duck Away: gains 6 Block; Goon#4 18/18 → Punch 7; Goon#5 18/18 → Punch 7 | incoming 14
   hand: Night Owlᴾ, Snoopᴾ, Case Fileᴾ, Shot of Rye, Hangover, Needle Beer+
   do: Needle Beer+→Goon 4 · Case File · Flurry+→Goon 5 · spend Shot of Rye + Night Owl
   → dealt 36 (raw 48); took 0
T5 | HP 54 B0 E4 Gri4 Drunk1 SL2 | habits: Filing System
   case: Who paid him 3/4; Defeat the Peacoat ✓
   foes: Pickpocket#2 18/18 B6 → Jostle 5 | incoming 5
   hand: Duckᴾ, Spit on Your Handsᴾ, Sweet Talk, Jab, Gumshoe
   do: spend Jab (1 step filled)
   → dealt 0
   END: victory (cracked) on turn 5; HP 63, lost 9 in the fight, 57 after its heals; best turn T3 38 dealt (raw 51)
   reward (eliteRelic): [Telephone Slug | Calling Card] → take Calling Card
   reward (card): [Mean Drunk (uncommon) | Loose Lips (uncommon) | Canvass (common)] → take Mean Drunk

```

```
Day 12: The Ledger Cage — HP 60/70, deck 23, relics Union Card, Bellboy's Tip, Calling Card
T1 | HP 60 B0 E3  SL2
   case: Read the debts 0/3 (+3 beats)
   foes: Stanley Kowalczyk#1 8/8 [Exp1] → Shove 3; The Ragman#2 198/198 [Exp1] → Open the Ledger: 1 Debtor arrives | incoming 3
   hand: Filing Systemᴾ, Rotgutᴾ, Sucker Punch+ᴾ, Case Fileᴾ, Night Owlᴾ, Rotgutᴾ, Gumshoeᴾ
   do: Night Owl · Case File · Rotgut · Filing System · Rough Up→The Ragman 2 · Sucker Punch+→The Ragman 2 · spend Spit on Your Hands+ + Squeeze
   → dealt 21; took 0
T2 | HP 60 B0 E3 Gri1 Drunk1 SL2 | habits: Filing System
   case: Read the debts 1/3 (+3 beats)
   foes: Stanley Kowalczyk#1 8/8 [Exp1] → Shove 3; The Ragman#2 177/198 [Exp4] → Hooked Pole 10; a yard man#3 8/8 → Shove 3 | incoming 16
   hand: Hangover, Snoopᴾ, Rotgutᴾ, Duckᴾ, Mean Drunk+ᴾ, Shot of Ryeᴾ
   do: Mean Drunk+ · Shot of Rye · Rotgut · Snoop · scry→w0 · scry→w1 · scry→w2 · Needle Beer+→The Ragman 2 · Duck · end turn
   → dealt 60; took 11
T3 | HP 49 B0 E3 Gri4 Drunk4 SL2 | habits: Filing System, Mean Drunk
   case: Read the debts 1/3 (+3 beats)
   foes: Stanley Kowalczyk#1 8/8 → Shove 3; The Ragman#2 117/198 [Exp3] → Foreclose 4x2; a yard man#3 8/8 → Shove 3 | incoming 14
   hand: Sweet Talk, Jabᴾ(miss), Knuckle Up+ᴾ, Jab(dead), Flurry+ᴾ(miss), Duckᴾ
   do: Knuckle Up+ · Jab→The Ragman 2 · Duck · spend Sweet Talk + Flurry+
   → dealt 19; took 5
T4 | HP 44 B0 E3 Gri7 Drunk3 SL2 | habits: Filing System, Mean Drunk
   case: Read the debts 2/3 (+3 beats)
   foes: Stanley Kowalczyk#1 8/8 → Shove 3; The Ragman#2 98/198 [Exp2] → Call in a Debt: no Debtors arrive and gains 1 Grit; a yard man#3 8/8 → Shove 3 | incoming 6
   hand: Needle Beer+, Hangover, Duck(dead), Snoopᴾ, Case Fileᴾ, Jab
   do: Jab→The Ragman 2 · Needle Beer+→The Ragman 2 · Duck · Snoop · scry→w0 · scry→w1 · scry→w2 · spend Case File + Flurry+ (3 steps filled)
   → dealt 98 (raw 99); took 0
T5 | HP 44 B0 E3 Gri8 Drunk3 SL2 | habits: Filing System, Mean Drunk
   case: Dot's page 2/5; Defeat the Ragman ✓ (+1 beat)
   foes: Ragpicker#4 18/18 → Hook 6; Ragpicker#5 18/18 → Hook 6 | incoming 12
   hand: Rough Up, Shot of Ryeᴾ, Rotgutᴾ, Spit on Your Hands+ᴾ, Sucker Punch+ᴾ
   do: Rough Up→Ragpicker 4 · Spit on Your Hands+→Ragpicker 4 · spend Sucker Punch+ + Rotgut
   → dealt 18 (raw 41); took 2
T6 | HP 42 B0 E3 Gri8 Drunk2 SL2 | habits: Filing System, Mean Drunk
   case: Dot's page 4/5; Defeat the Ragman ✓ (+1 beat)
   foes: Ragpicker#5 18/18 → Rags: adds a Bruise to your discard pile | incoming 0
   hand: Gumshoeᴾ(miss), Squeezeᴾ, Sweet Talkᴾ, Duckᴾ, Rotgutᴾ
   do: spend Gumshoe + Rotgut (2 steps filled)
   → dealt 0
   END: victory (cracked) on turn 6; HP 60, lost 18 in the fight, 67 after its heals; best turn T4 98 dealt (raw 99)
   reward (bossRelic): [Late Hours | Smoked Glasses | Lamp Pin] → take Late Hours
   reward (card): [Double Shift (rare) | Bad Temper (rare) | Eureka (rare)] → take Bad Temper

```

### Run 3 (extra loose, seed 7, natural)

```
Day 6: Big Sal's Back Office — HP 58/70, deck 16, relics none
T1 | HP 58 B0 E3  SL2
   case: Talk terms 0/2 (+1 beat)
   foes: Goon#1 18/18 → Punch 7 | incoming 7
   hand: Coffee Royale, Jab, Throw the Book at Him+, Snoop, Duck
   do: Coffee Royale · scry→w0 · scry→w1 · scry→w2 · Rough Up+→Goon 1 · Jab→Goon 1 · Throw the Book at Him+→Big Sal 2 · exh Duck · exh Snoop · end turn
   → dealt 42 (raw 47); took 0
T2 | HP 58 B0 E3  SL2
   case: Talk terms 0/2 (+1 beat)
   foes: Big Sal#2 56/80 → Shakedown 8 | incoming 8
   hand: Gumshoe, Jab, Airtight Case, Sweet Talkᴾ, Shot of Ryeᴾ
   do: Shot of Rye · Airtight Case · Jab→Big Sal 2 · Gumshoe→Big Sal 2 · end turn
   → dealt 13; took 4
T3 | HP 54 B0 E3  SL2 | habits: Airtight Case
   case: Talk terms 0/2 (+1 beat)
   foes: Big Sal#2 43/80 → Call the Boys: 1 Goon arrives | incoming 0
   hand: Bluff, Case File, Haymaker, Duck, Hangover
   do: Case File · Throw the Book at Him+→Big Sal 2 · exh Bluff · exh Duck · exh Hangover · Coffee Royale · scry→w0 · scry→w0 · scry→w1 · Haymaker→Goon 3 · spend Gumshoe
   → dealt 70 (raw 81); took 0
T4 | HP 54 B0 E3  SL2 | habits: Airtight Case
   case: The ledger 1/4; Defeat Big Sal ✓
   foes: Mugger#4 23/32 → Swing: 3 damage and gains 2 Grit | incoming 3
   hand: Rough Up+ᴾ, Jabᴾ, Jabᴾ, Shot of Ryeᴾ, Sweet Talkᴾ
   do: Rough Up+→Mugger 4 · Sweet Talk→Mugger 4 · spend Jab + Jab
   → dealt 23; took 2
T5 | HP 52 B0 E3  SL2 | habits: Airtight Case
   case: The ledger 2/4; Defeat Big Sal ✓
   foes: Goon#5 18/18 (just in) → Grab: 3 damage and 2 Exposed on you; Mugger#6 32/32 (just in) → Swing: 3 damage and gains 2 Grit | incoming 0
   hand: Jab, Gumshoeᴾ, Case Fileᴾ, Throw the Book at Him+ᴾ, Shot of Rye
   do: spend Case File (1 step filled)
   → dealt 0
   END: victory (cracked) on turn 5; HP 58, lost 6 in the fight, 55 after its heals; best turn T3 70 dealt (raw 81)
   reward (eliteRelic): [Swizzle Stick | Mouthguard] → take Swizzle Stick
   reward (card): [Rotgut (common) | Canvass (common) | Make the Connection (common)] → take Rotgut

```

```
Day 8: The School on Cable Street — HP 55/70, deck 17, relics Swizzle Stick
T1 | HP 55 B0 E3  SL2
   case: Past the lookouts 0/3 (+1 beat)
   foes: Stanley Kowalczyk#1 18/18 → Jostle 5; Pickpocket#2 18/18 → Jostle 5; Pickpocket#3 18/18 → Jostle 5 | incoming 15
   hand: Haymaker, Shot of Rye, Throw the Book at Him+ᴾ, Case File+ᴾ, Sweet Talk
   do: Shot of Rye · Case File+ · Airtight Case+ · Haymaker→Stanley Kowalczyk 1 · Throw the Book at Him+→Pickpocket 2 · exh Snoop · spend Rough Up+ + Sweet Talk
   → dealt 42 (raw 52); took 5
T2 | HP 50 B0 E3  SL2 | habits: Airtight Case
   case: Past the lookouts 1/3 (+1 beat)
   foes: Pickpocket#3 15/18 [Exp1] → Duck Away: gains 6 Block; The Professor#4 96/99 → Rap the Knuckles: 8 damage and 2 Shaken on you | incoming 8
   hand: Rotgutᴾ, Duckᴾ, Jabᴾ, Jabᴾ, Gumshoe
   do: Rotgut · Jab→The Professor 4 · Jab→The Professor 4 · spend Duck + Gumshoe (2 steps filled)
   → dealt 30 (raw 36); took 8
T3 | HP 42 B0 E3 Sha2 Drunk1 SL2 | habits: Airtight Case
   case: Talk Stanley out ✓; Defeat the Professor Defeat the Professor
   foes: Pickpocket#3 12/18 [Exp2] → Jostle 5; The Professor#4 69/99 [Exp1] → Hold Forth: gains 12 Block and 4 Grit | incoming 5
   hand: Bluff, Hangover, Coffee Royale, Duckᴾ, Gumshoeᴾ
   do: Bluff→The Professor 4 · Coffee Royale · scry→w0 · scry→w1 · scry→w2 · Throw the Book at Him+→The Professor 4 · exh Hangover · exh Duck · exh Gumshoe · end turn
   → dealt 66; took 5
T4 | HP 37 B0 E3 Sha1 Drunk1 SL2 | habits: Airtight Case
   case: Talk Stanley out ✓; Defeat the Professor Defeat the Professor
   foes: Pickpocket#3 3/18 [Exp3] → Duck Away: gains 6 Block; The Professor#4 12/99 [Exp2] → Class Is in Session: 1 Pickpocket arrives, up to 1 Pickpocket | incoming 0
   hand: Rotgutᴾ, Haymakerᴾ, Sweet Talk, Jab, Case File+
   do: Haymaker→The Professor 4
   → dealt 12 (raw 15)
   END: victory (cracked) on turn 4; HP 55, lost 18 in the fight, 40 after its heals; best turn T3 66 dealt (raw 66)
   reward (eliteRelic): [Prize Belt | Union Card] → take Prize Belt
   reward (card): [Mark (uncommon) | Ace in the Hole (uncommon) | Burned Bridges (uncommon)] → take Burned Bridges

```

```
Day 9: Twelve Dollars and a Watch — HP 40/70, deck 18, relics Swizzle Stick, Prize Belt
T1 | HP 40 B0 E3  SL2
   case: Through the payday crowd 0/3 (+1 beat)
   foes: Pickpocket#1 18/18 → Jostle 5; Pickpocket#2 18/18 → Jostle 5 | incoming 10
   hand: Sweet Talk, Jab, Duckᴾ, Gumshoeᴾ, Duckᴾ
   do: Duck · Sweet Talk→Pickpocket 2 · Jab→Pickpocket 1 · spend Duck + Gumshoe (1 step filled)
   → dealt 6; took 3
T2 | HP 37 B0 E3  SL2
   case: Who paid him 0/4; Defeat the Peacoat Defeat the Peacoat
   foes: Pickpocket#1 12/18 → Duck Away: gains 6 Block; Pickpocket#2 18/18 [Sha1] → Duck Away: gains 6 Block; The Peacoat#3 77/77 → Two Swings 5x2 | incoming 10
   hand: Case File+ᴾ, Coffee Royaleᴾ, Hangover, Airtight Case+ᴾ, Throw the Book at Him+ᴾ
   do: Coffee Royale · scry→w0 · scry→w1 · scry→w0 · Rotgut · Case File+ · Airtight Case+ · Rough Up+→The Peacoat 3 · Haymaker→The Peacoat 3 · Throw the Book at Him+→The Peacoat 3 · exh Hangover · exh Bluff · end turn
   → dealt 83 (raw 97); took 0
T3 | HP 37 B0 E3  Drunk2 SL2 | habits: Airtight Case
   case: Who paid him 0/4; Defeat the Peacoat ✓
   foes: Pickpocket#1 9/18 [Exp2] → Jostle 5; Pickpocket#2 15/18 [Exp2] → Jostle 5 | incoming 10
   hand: Burned Bridges, Shot of Rye, Snoop, Jabᴾ, Rough Up+ᴾ
   do: Burned Bridges→Pickpocket 1 · spend Jab + Rough Up+ + Shot of Rye
   → dealt 18 (raw 27); took 5
T4 | HP 32 B0 E3  Drunk1 SL2 | habits: Airtight Case
   case: Who paid him 3/4; Defeat the Peacoat ✓
   foes: Pickpocket#2 6/18 [Exp1] → Duck Away: gains 6 Block | incoming 0
   hand: Case File+, Duckᴾ, Duckᴾ, Haymakerᴾ, Rotgutᴾ
   do: spend Haymaker (1 step filled)
   → dealt 0
   END: victory (cracked) on turn 4; HP 40, lost 8 in the fight, 35 after its heals; best turn T2 83 dealt (raw 97)
   reward (eliteRelic): [Rap Sheet | Union Card] → take Union Card
   reward (card): [Dead to Rights (uncommon) | Stack the Deck (uncommon) | Iron Jaw (uncommon)] → take Dead to Rights

```

```
Day 12: The Ledger Cage — HP 59/70, deck 21, relics Swizzle Stick, Prize Belt, Union Card
T1 | HP 59 B0 E3  SL2
   case: Read the debts 0/3 (+3 beats)
   foes: Stanley Kowalczyk#1 8/8 → Shove 3; The Ragman#2 242/242 → Open the Ledger: 1 Debtor arrives | incoming 3
   hand: Gumshoeᴾ, Rotgutᴾ, Coffee Royaleᴾ, Case File+ᴾ, Jab
   do: Coffee Royale · scry→discard · scry→w0 · scry→w1 · Case File+ · Rotgut · Old Partner · Jab→The Ragman 2 · Gumshoe→The Ragman 2 · Duck · spend Duck + Burned Bridges
   → dealt 15; took 0
T2 | HP 59 B0 E3  Drunk2 SL2 | habits: Old Partner
   case: Read the debts 2/3 (+3 beats)
   foes: Stanley Kowalczyk#1 8/8 [Exp2] → Shove 3; The Ragman#2 227/242 [Exp2] → Hooked Pole 10; a yard man#3 8/8 → Shove 3 | incoming 10
   hand: Snoop, Shot of Ryeᴾ, Sweet Talkᴾ, Airtight Case+, Dead to Rights, Throw the Book at Him+
   do: Shot of Rye · Dead to Rights · Airtight Case+ · Snoop · scry→w0 · scry→w1 · scry→w2 · spend Sweet Talk + Haymaker (2 steps filled)
   → dealt 9; took 10
T3 | HP 49 B0 E3 Gri3 Drunk2 SL2 | habits: Old Partner, Dead to Rights, Airtight Case
   case: Dot's page 0/5; Defeat the Ragman Defeat the Ragman (+1 beat)
   foes: The Ragman#2 218/242 [Exp3] → Hooked Pole 10 | incoming 10
   hand: Bluffᴾ, Get Under His Skinᴾ, Rough Up+ᴾ, Jabᴾ, Snoop
   do: Bluff→The Ragman 2 · Rough Up+→The Ragman 2 · spend Snoop
   → dealt 34; took 0
T4 | HP 49 B0 E3 Gri3 Drunk1 SL2 | habits: Old Partner, Dead to Rights, Airtight Case
   case: Dot's page 1/5; Defeat the Ragman Defeat the Ragman (+1 beat)
   foes: The Ragman#2 184/242 [Exp6] → Count It Twice: 7 damage twice and gains 2 Grit | incoming 14
   hand: Sweet Talk, Jab, Shot of Rye, Duckᴾ, Rotgutᴾ
   do: Shot of Rye · Jab→The Ragman 2 · Sweet Talk→The Ragman 2 · Duck · spend Rotgut
   → dealt 22; took 3
T5 | HP 46 B0 E3 Gri3 Drunk1 SL2 | habits: Old Partner, Dead to Rights, Airtight Case
   case: Dot's page 3/5; Defeat the Ragman Defeat the Ragman (+1 beat)
   foes: The Ragman#2 162/242 [Gri2 Exp7 Sha1] → Hooked Pole 8 | incoming 8
   hand: Haymaker, Throw the Book at Him+ᴾ, Burned Bridgesᴾ, Hangover, Case File+
   do: Case File+ · Coffee Royale · Throw the Book at Him+→The Ragman 2 · exh Hangover · exh Duck · exh Gumshoe · exh Jab · Burned Bridges→The Ragman 2 · Haymaker→The Ragman 2 · end turn
   → dealt 186 (raw 200); took 0
T6 | HP 46 B0 E3 Gri3 Drunk1 SL2 | habits: Old Partner, Dead to Rights, Airtight Case
   case: Dot's page 3/5; Defeat the Ragman ✓ (+1 beat)
   foes: Ragpicker#4 6/18 → Hook 6; Ragpicker#5 6/18 → Hook 6 | incoming 12
   hand: Snoop, Rough Up+, Duck, Jabᴾ, Rotgutᴾ
   do: Jab→Ragpicker 4 · spend Duck + Snoop + Rotgut (2 steps filled)
   → dealt 6 (raw 9)
   END: victory (cracked) on turn 6; HP 59, lost 13 in the fight, 67 after its heals; best turn T5 186 dealt (raw 200)
   reward (bossRelic): [Desk Sergeant's Ledger | Smoked Glasses | Four Dollars] → take Smoked Glasses
   reward (card): [Back Alley Rules (rare) | Dutch Courage (rare) | Everybody Freeze (rare)] → take Dutch Courage

```

### Run 4 (extra loose, seed 11, forced start)

```
Day 6: Big Sal's Back Office — HP 69/70, deck 19, relics none
T1 | HP 69 B0 E3  SL2
   case: Talk terms 0/2 (+1 beat)
   foes: Goon#1 18/18 → Punch 7 | incoming 7
   hand: Knuckle Up+, Squeezeᴾ, Flurry+ᴾ, Snoopᴾ, Sucker Punchᴾ
   do: Knuckle Up+ · Sucker Punch→Goon 1 · Flurry+→Big Sal 2 · end turn
   → dealt 50 (raw 52); took 0
T2 | HP 69 B0 E3 Gri4 SL2
   case: Talk terms 0/2 (+1 beat)
   foes: Big Sal#2 48/80 → Shakedown 8 | incoming 8
   hand: Duck, Needle Beer, Gumshoeᴾ, Filing Systemᴾ, Duckᴾ
   do: Needle Beer→Big Sal 2 · Gumshoe→Big Sal 2 · Filing System · Duck · end turn
   → dealt 24; took 0
T3 | HP 69 B0 E3 Gri4 SL2 | habits: Filing System
   case: Talk terms 0/2 (+1 beat)
   foes: Big Sal#2 24/80 → Call the Boys: 1 Goon arrives | incoming 0
   hand: Hangover, Jab, Case File, Sweet Talkᴾ, Shot of Ryeᴾ
   do: Shot of Rye · Case File · Rough Up→Big Sal 2 · Jab→Big Sal 2 · spend Jab + Sweet Talk
   → dealt 24 (raw 28); took 0
T4 | HP 69 B0 E3 Gri4 SL2 | habits: Filing System
   case: The ledger 1/4; Defeat Big Sal ✓
   foes: Goon#3 18/18 → Punch 7; Mugger#4 32/32 → Swing: 3 damage and gains 2 Grit | incoming 10
   hand: Rotgutᴾ, Spit on Your Handsᴾ, Duckᴾ, Gumshoeᴾ, Knuckle Up+
   do: Knuckle Up+ · Spit on Your Hands→Goon 3 · Duck · spend Gumshoe + Rotgut
   → dealt 15; took 1
T5 | HP 68 B0 E3 Gri8 SL2 | habits: Filing System
   case: The ledger 3/4; Defeat Big Sal ✓
   foes: Goon#3 3/18 → Grab: 3 damage and 2 Exposed on you; Mugger#4 32/32 [Gri2] → Swing: 7 damage and gains 2 Grit | incoming 10
   hand: Case File, Jabᴾ, Rough Upᴾ, Sweet Talkᴾ, Squeezeᴾ
   do: spend Case File (1 step filled)
   → dealt 0
   END: victory (cracked) on turn 5; HP 69, lost 1 in the fight, 70 after its heals; best turn T1 50 dealt (raw 52)
   reward (eliteRelic): [Union Card | Bootlegger's Truck] → take Union Card
   reward (card): [Under the Table (uncommon) | Get Under His Skin (common) | Rotgut (common)] → take Rotgut

```

```
Day 7: The School on Cable Street — HP 70/70, deck 20, relics Union Card
T1 | HP 70 B0 E3  SL2
   case: Past the lookouts 0/3 (+1 beat)
   foes: Stanley Kowalczyk#1 18/18 → Jostle 5; Pickpocket#2 18/18 → Jostle 5; Pickpocket#3 18/18 → Jostle 5 | incoming 15
   hand: Jab, Snoop, Filing Systemᴾ, Rotgutᴾ, Sweet Talkᴾ, Jab
   do: Rotgut · Filing System · Snoop · scry→w0 · scry→w0 · scry→w0 · Rough Up→Stanley Kowalczyk 1 · Jab→Stanley Kowalczyk 1 · spend Jab + Sweet Talk
   → dealt 18; took 6
T2 | HP 64 B0 E3  Drunk1 SL2 | habits: Filing System
   case: Past the lookouts 1/3 (+1 beat)
   foes: Pickpocket#2 18/18 → Duck Away: gains 6 Block; Pickpocket#3 18/18 → Duck Away: gains 6 Block; The Professor#4 99/99 → Rap the Knuckles: 8 damage and 2 Shaken on you | incoming 8
   hand: Spit on Your Hands, Case File, Shot of Rye, Gumshoeᴾ, Sucker Punchᴾ, Knuckle Up+ᴾ
   do: Shot of Rye · Knuckle Up+ · Case File · Sucker Punch→The Professor 4 · Flurry+→The Professor 4 · spend Gumshoe + Spit on Your Hands (2 steps filled)
   → dealt 78; took 4
T3 | HP 60 B0 E3 Gri5 Sha2 Drunk1 SL2 | habits: Filing System
   case: Talk Stanley out ✓; Defeat the Professor Defeat the Professor
   foes: Pickpocket#2 18/18 B6 → Jostle 5; Pickpocket#3 18/18 B6 → Jostle 5; The Professor#4 21/99 [Exp1] → Hold Forth: gains 12 Block and 4 Grit | incoming 10
   hand: Duck, Hangover, Rotgutᴾ, Needle Beerᴾ, Duckᴾ, Spit on Your Handsᴾ
   do: Rotgut · Needle Beer→The Professor 4
   → dealt 21 (raw 27)
   END: victory (cracked) on turn 3; HP 70, lost 10 in the fight, 63 after its heals; best turn T2 78 dealt (raw 78)
   reward (eliteRelic): [Bellboy's Tip | Bootlegger's Truck] → take Bellboy's Tip
   reward (card): [Night Owl (uncommon) | Double Shift (rare) | Canvass (common)] → take Night Owl

```

```
Day 9: Twelve Dollars and a Watch — HP 63/70, deck 21, relics Union Card, Bellboy's Tip
T1 | HP 63 B0 E3  SL2
   case: Through the payday crowd 0/3 (+1 beat)
   foes: Pickpocket#1 18/18 → Jostle 5; Pickpocket#2 18/18 → Jostle 5 | incoming 10
   hand: Rough Upᴾ, Sucker Punch+ᴾ, Flurry+ᴾ, Duckᴾ, Hangover, Sweet Talk, Spit on Your Hands
   do: Sucker Punch+→Pickpocket 1 · Flurry+→Pickpocket 1 · Sweet Talk→Pickpocket 2 · spend Duck + Spit on Your Hands
   → dealt 18; took 3
T2 | HP 60 B0 E3 Gri1 SL2
   case: Through the payday crowd 2/3 (+1 beat)
   foes: Pickpocket#2 18/18 [Sha1] → Duck Away: gains 6 Block; The Peacoat#3 77/77 → Two Swings 5x2 | incoming 10
   hand: Jab, Squeezeᴾ, Rotgutᴾ, Gumshoeᴾ, Knuckle Up+
   do: Rotgut · Knuckle Up+ · Squeeze→The Peacoat 3 · Jab→The Peacoat 3 · spend Gumshoe (1 step filled)
   → dealt 16; took 6
T3 | HP 54 B0 E3 Gri5 Drunk1 SL2
   case: Who paid him 0/4; Defeat the Peacoat Defeat the Peacoat
   foes: Pickpocket#2 18/18 B6 → Jostle 5; The Peacoat#3 61/77 [Exp2 Sha1] → Laugh It Off: gains 12 Block and 3 Grit | incoming 5
   hand: Rotgutᴾ, Jabᴾ, Duckᴾ, Filing Systemᴾ, Needle Beer+
   do: Rotgut · Needle Beer+→The Peacoat 3 · Filing System · Duck · spend Jab
   → dealt 61 (raw 75); took 0
T4 | HP 54 B0 E3 Gri5 Drunk3 SL2 | habits: Filing System
   case: Who paid him 1/4; Defeat the Peacoat ✓
   foes: Pickpocket#2 18/18 → Duck Away: gains 6 Block; Goon#4 18/18 → Punch 7; Goon#5 18/18 → Punch 7 | incoming 14
   hand: Night Owl, Snoop(dead), Case File, Shot of Rye, Hangover, Needle Beer+
   do: Needle Beer+→Goon 4 · Case File · Flurry+→Goon 5 · Knuckle Up+ · spend Shot of Rye + Night Owl
   → dealt 36 (raw 38); took 0
T5 | HP 54 B0 E4 Gri9 Drunk3 SL2 | habits: Filing System
   case: Who paid him 3/4; Defeat the Peacoat ✓
   foes: Pickpocket#2 18/18 B6 → Jostle 5 | incoming 5
   hand: Sucker Punch+, Duckᴾ, Spit on Your Handsᴾ, Sweet Talk, Jab
   do: spend Jab (1 step filled)
   → dealt 0
   END: victory (cracked) on turn 5; HP 63, lost 9 in the fight, 57 after its heals; best turn T3 61 dealt (raw 75)
   reward (eliteRelic): [Telephone Slug | Calling Card] → take Calling Card
   reward (card): [Mean Drunk (uncommon) | Airtight Case (uncommon) | Canvass (common)] → take Mean Drunk

```

```
Day 12: The Ledger Cage — HP 60/70, deck 23, relics Union Card, Bellboy's Tip, Calling Card
T1 | HP 60 B0 E3  SL2
   case: Read the debts 0/3 (+3 beats)
   foes: Stanley Kowalczyk#1 8/8 [Exp2] → Shove 3; The Ragman#2 242/242 [Exp2] → Open the Ledger: 1 Debtor arrives | incoming 3
   hand: Filing Systemᴾ, Rotgutᴾ, Sucker Punch+ᴾ, Case Fileᴾ, Night Owlᴾ, Rotgutᴾ, Gumshoeᴾ
   do: Night Owl · Case File · Rotgut · Filing System · Rough Up→The Ragman 2 · Sucker Punch+→The Ragman 2 · spend Spit on Your Hands+ + Squeeze
   → dealt 25; took 0
T2 | HP 60 B0 E3 Gri1 Drunk1 SL2 | habits: Filing System
   case: Read the debts 1/3 (+3 beats)
   foes: Stanley Kowalczyk#1 8/8 [Exp2] → Shove 3; The Ragman#2 217/242 [Exp5] → Hooked Pole 10; a yard man#3 8/8 → Shove 3 | incoming 16
   hand: Hangover, Snoopᴾ, Rotgutᴾ, Duckᴾ, Mean Drunk+ᴾ, Shot of Ryeᴾ
   do: Mean Drunk+ · Shot of Rye · Rotgut · Snoop · scry→w0 · scry→w1 · scry→w2 · Needle Beer+→The Ragman 2 · Duck · end turn
   → dealt 90; took 11
T3 | HP 49 B0 E3 Gri7 Drunk4 SL2 | habits: Filing System, Mean Drunk
   case: Read the debts 1/3 (+3 beats)
   foes: Stanley Kowalczyk#1 8/8 [Exp1] → Shove 3; The Ragman#2 127/242 [Exp4] → Foreclose 4x2; a yard man#3 8/8 → Shove 3 | incoming 14
   hand: Sweet Talk, Jabᴾ(miss), Knuckle Up+ᴾ, Jab(dead), Flurry+ᴾ(miss), Duckᴾ
   do: Knuckle Up+ · Jab→The Ragman 2 · Duck · spend Sweet Talk + Flurry+
   → dealt 25; took 5
T4 | HP 44 B0 E3 Gri11 Drunk3 SL2 | habits: Filing System, Mean Drunk
   case: Read the debts 2/3 (+3 beats)
   foes: Stanley Kowalczyk#1 8/8 → Shove 3; The Ragman#2 102/242 [Exp3] → Call in a Debt: no Debtors arrive and gains 2 Grit; a yard man#3 8/8 → Shove 3 | incoming 6
   hand: Needle Beer+, Hangover, Duck(dead), Snoopᴾ, Case Fileᴾ, Jab
   do: Needle Beer+→The Ragman 2 · Duck · Snoop · scry→w0 · scry→w0 · scry→w2 · spend Case File + Flurry+ (3 steps filled)
   → dealt 102 (raw 120); took 0
T5 | HP 44 B0 E3 Gri13 Drunk3 SL2 | habits: Filing System, Mean Drunk
   case: Dot's page 2/5; Defeat the Ragman ✓ (+1 beat)
   foes: Ragpicker#4 18/18 → Hook 6; Ragpicker#5 18/18 → Hook 6 | incoming 12
   hand: Knuckle Up+ᴾ, Rough Upᴾ, Shot of Ryeᴾ, Rotgutᴾ, Spit on Your Hands+ᴾ
   do: Rough Up→Ragpicker 4 · Spit on Your Hands+→Ragpicker 5 · spend Rotgut
   → dealt 36 (raw 45); took 0
T6 | HP 44 B0 E3 Gri13 Drunk2 SL2 | habits: Filing System, Mean Drunk
   case: Dot's page 3/5; Defeat the Ragman ✓ (+1 beat)
   foes: Ragpicker#6 18/18 → Hook 6; Ragpicker#7 18/18 → Hook 6 | incoming 12
   hand: Sucker Punch+ᴾ(miss), Gumshoeᴾ, Squeezeᴾ, Sweet Talkᴾ, Duck
   do: spend Gumshoe + Sucker Punch+ (2 steps filled)
   → dealt 0
   END: victory (cracked) on turn 6; HP 60, lost 16 in the fight, 67 after its heals; best turn T4 102 dealt (raw 120)
   reward (bossRelic): [Late Hours | Smoked Glasses | Lamp Pin] → take Late Hours
   reward (card): [Double Shift (rare) | Eureka (rare) | Master Plan (rare)] → take Master Plan

```

