# T5 r5 p1: player-first-timer-a

Seat: a first-timer who has read only the front page. Game: beast (Everybody Back In), the draft pack, on Hard, through `pnpm play:session` in the gameplay lane (`yard-trunk-lanes/harness`, branch `yard/beast/T5`). Notes: `run/notes/T5-r5p1-player-first-timer-a.md`. Session folders: the seat's scratch, `yard-trunk-lanes/beast/scratch/T5/r5/p1/player-first-timer-a/run-*`.

## What I read and how I played

- The front page is the manual's first page, because `game.json` names no wiki (A7.md: "the manual's first page until there is a wiki"). I built it with `pnpm wiki:manual --game beast --out <scratch>` and read only "Before you start": "You play the Beast. You start with: 70 nerve left (also your maximum), 20 gold and 10 cards: 4 Surprise!, 3 Put Up Bars, 2 Duck, Hello, Everybody!. On Hard the deck also holds Buffering." It names no rule of the cage, Fright, bars, Loud, Hype or dares.
- The tools were `new`, `act` and `show` only. I did not use forecast, sim or the model-player runner (0 model runs).
- The first run was blind. After it I read `forks.json` and the job's chunks (`run/jobs/T5/r5/p0`), but not the synthesis. I then played two fork arms.
- I used dev seeds, pool indices 750 to 752.

| Run | Seed | Arm | Result | Fights | Turns | Health lost |
|---|---|---|---|---|---|---|
| 1 | 1005253 | defaults | won | 9 (2 hard) | 23 | 70 to 8 |
| 2 | 1005260 | left:cornered-quarter | won | 7 (0 hard) | 21 | 70 to 12 (three rests) |
| 3 | 1005267 | cell-bars:needed | won | 10 (1 hard) | 23 | 70 to 31 (one rest) |

## Mechanic actions, and how often

| | Run 1 | Run 2 | Run 3 |
|---|---|---|---|
| Cards played | 93 | 85 | 106 |
| Scare cards (aimed ones, and Bump in the Night) | 32 | 25 | 39 |
| Loud cards with no target (Hello, Lights Out, Encore, I Bet I Can) | 15 | 11 | 14 |
| Bar cards | 23 | 29 | 29 |
| Block or calm cards (Duck, Take Cover, Hold Still, Wait For It) | 19 | 20 | 24 |
| Doors shut on one / two / three | 7 / 2 / 1 | 8 / 2 / 1 | 8 / 4 / 1 |
| A Hundred Days (a cell of its own) | 4 | 0 | 0 |
| Door held for health | 2 (took 2, 12) | 1 (took 12) | 3 (took 8, 2, 4) |
| Bursts | 0 | 0 | 0 |
| Turns ending with an empty cage (bars and Block only) | 9 of 23 | 9 of 21 | 7 of 23 |
| Dares | 2 (1 won for 15, 1 at the boss, see F1) | 0 | 0 |

The loop is the same each fight. Put bars up while the cage is empty, because they stay. Scare every thing to its nerve on one turn so that one door holds them all. Calm with Duck when something goes past its nerve. Hold the door when it is one or two bars short. I never let the cage burst.

## Counts after three runs (LN172, LN185 (3))

I wrote these readings before I read any rule, with the screen words that told me each one.

- **Bars:** they hold the cage against the push. Bar cards raise them. They stay while the cage is empty. A shut door takes them. Short bars cost 2 health a bar, or the cage bursts. Clear. Told by "pushing 16 against 18 bars" and "hold the door (take 10), or the cage bursts (1 gets out)".
- **Fright:** at its nerve a thing runs into the cage, and past the nerve it pushes harder. Clear. Told by "takes 2 Fright past its nerve, and pushes 2 harder in the cage". The screen shows it two ways: "nerve left 2/8" on the enemy line and "Fright 6 of nerve 8" on the cage line. I read that twice.
- **Hype:** a number that some cards add to and some cards read. I never held a card that reads it, so for me it did nothing. In run 2 the Biscuit Tin gave Hype 3 every fight, and none of it was ever used. No screen line says what Hype is for. Only the offers of The Unboxing and Crowd Barrier showed me what it means.
- **The pot:** never seen. No card, trophy or line named it in three runs. The module's counts are fright, panic, push, bars, hype, cornered and noise.
- **The days on the door:** A Hundred Days says "with 100 days on its door". I played it four times, and no day count, mark or line ever appeared. I cannot say what the days do or why I would want more of them. That is the owner's LN171, still true in the card's words (F4).
- **Prize money from cells:** a door pays its head count squared (a cell of three pays 9, three cells of one pay 3). I worked this out from the numbers. No line says it.

## Surprises (expected one thing, got another)

1. Nothing puts a thing into the cage. It runs in by itself at its nerve ("Hall Moth runs into the cage."). I looked for an action that does it.
2. Loud reaches things already in the cage ("Hall Moth 2 takes 4 Fright past its nerve").
3. The door always shuts at the turn's end on whatever is in the cage, and it takes every bar ("Cage: empty, 0 bars up." after a door on one moth with 24 bars up).
4. "hold the door (take 10)" appears only once a thing is in and the bars are short. Block does not cover it: "You lose 2 nerve." then "You hold the door, and lose 2 health." (2 in all, which reads as 4).
5. After Indoor Voice, Surprise! stopped drawing from Party Popper. The hand still says "Loud 1".
6. "Dare lost as the room clears: a forfeit of 7 health is owed at the next fight." then "The run is won." The boss's dare cost nothing.
7. A Hundred Days+ reads word for word the same as A Hundred Days.
8. Story lines name people I never met: "That was the Porter at your door" (both runs), "Ruth! You came back.", "Gus is back in his locker", "This man's been in his cell for eleven years" over a Hall Moth, "Ruth: The Counting Man. Do not hide from it." at Cell Nine with no Counting Man in it, and "They're shut in together, and they seem happier." after I shut the two rat swarms in two cells.
9. The map says "Ahead: Fight, 0 prize money and a card", and every fight paid prize money.

## Turns with one plain choice

- Every single-thing room (The Tenant x3, The Padded Cell) was a one-turn win with no choice.
- The last thing in a room: run 1 Drain T3 and Swarm T3, run 3 Eyes T3. Play every scare and every bar.
- The bars-only wait turns: run 2 Hall Moths T1 (Duck only) and run 3 Cell Nine T2 (no bars and no Block in hand: take 19).
- Row 11 offered four identical Rest stops in runs 1 and 2, and three in run 3: a choice with one answer.

## Rules I read twice

- "nerve left 2/8" against "Fright 6 of nerve 8".
- "for each point of big noise this turn" (Wall of Sound, Air Horn). No screen says what big noise is.
- "with 100 days on its door".
- "Nan never takes it out" (Buffering): who Nan is comes only after the first fight.
- Under fork left's arm: "Cornered: it got out of your cage, and each of its hits lands half again as hard", on things that were never caged.
- "read" at a Rest means make a card better.

## Where a first-timer was lost

- What a cell pays (inferred from +9 and +3).
- That a shut door takes every bar (learned when the count went to 0).
- Why Put Up Bars, Duck and Hello, Everybody! are not on the shop's remove list (LN255). The shop says nothing.
- What Hype is for, until a Hype reader was offered.
- What the days do. Still lost.

## Findings

F1 (worst 2, gameplay's own). **A dare in the last fight costs nothing.** On the boss I played I Bet I Can for its 8 bars and Loud 4, though its dare could not be met. The door shut on the Counting Man alone, by A Hundred Days and again by the plain door on a copy. The log reads "Dare lost as the room clears: a forfeit of 7 health is owed at the next fight." / "The run is won.", and the header reads "owes a forfeit: 7". Run 1 seed 1005253, log lines 136 to 137. Because the forfeit waits for a next fight, a dare's price is zero wherever no fight follows. A regression test plays a dare in the act's last fight and reads the forfeit.

F2 (worst 2, gameplay's own, only under fork left's cornered arms). **The Cornered words are false under the arm.** A loose thing at half its nerve or more is Cornered at the turn's end. The screen still says "Note: Cornered: it got out of your cage, and each of its hits lands half again as hard for each time" (it never was in the cage, and the quarter arm is a quarter, not half). It also says "It got out once." / "twice" / "3 times" of things that were never caged. Nothing warns of the rule before it bites. The only sign is the intent number "(counts its Cornered +1 by then)". Run 2, Hall Moths T2 and the boss T4 to T6.

F3 (worst 2, tuning, fork left; LN179, LN180, LN254). **The cornered arms punish partial scaring, not waiting.** A thing kept under half its nerve is never cornered. The arms therefore push toward the line the owner named: bars and Block first, then one big caging turn. I held scares back for that reason in run 2 (Coat Rack T1 and T2, took 8 and 12; Lockers T1, two Surprise! on one moth to keep the others under half). Encore's Loud 3 put a whole room over half in one card. At the boss (nerve 75), no hand takes him from under half to his nerve, so he was cornered for four turns: his hits went 13, 19, 28 with Cornered 4 and Counted 5. Run 2 boss: 67 to 12 in 7 turns. This matches the job: the reference player's Act 1 falls from 17/40 to 0/40 under every non-nothing arm, mostly at the boss and the Eyes, and slow.rise is negative under every arm (-2.60, -2.18, -1.42, -2.27). Theory: the arm reads a thing's Fright, which is the player's progress, and not the turns a fight has run, which is the wait. So it taxes the fast line and spares the slow one. The test: an arm keyed on the turns a fight has run with something loose, read by the slow player's slope.

F4 (worst 2, gameplay's own; LN171, LN181, LN172). **The days survive only as words.** A Hundred Days says "with 100 days on its door". No count, mark or line shows a day, and no count of the module keeps one. In four plays the only effects I saw were "shut in a cell of its own" and "The bars stay up". A first-timer reads a promise the fight does not keep. Its upgrade reads the same as the base, so the "read" choice cannot show what it buys. The test: the card's words name only what the module does, and the upgraded text differs from the base.

F5 (worst 2, tuning, census band; LN85, LN86). **Rattle the Bars** ("Take down every bar: every loose thing takes Fright equal to half of them"). The census calls it a dud for both players, and my play agrees. Theory from play: it empties the bars that the caging turn needs. Its only safe turn is one where nothing goes in, and then half the bars as Fright rarely brings a thing to its nerve. It pays only on the slow line that piles bars across turns. That is LN180's line, so it rewards waiting. The test: the census with Rattle reading "half your bars" (it keeps the rest), and with it played only after the door this turn.

F6 (worst 2, tuning; LN81, LN189 (1)). **The Biscuit Tin as Nan's first pick does nothing for the deck you have.** No starter card reads Hype. In run 2 I had Hype 3 in every fight and used none of it. In three runs I was offered Hype readers three times (The Unboxing, Crowd Barrier, The Big Reveal). A first-timer who takes the Tin for its curiosity gets nothing. That is a third of the first choice.

F7 (worst 1, gameplay's own). **The cage line names a card that is not in hand.** "A Hundred Days would shut Drain Hands in a cell of its own." showed with A Hundred Days used up (run 1, Eyes T2) and with it in the draw pile (run 1, Crates T2).

F8 (worst 1). **A trophy changes the card but not its face.** Under Indoor Voice the hand still prints "Loud 1", and Party Popper stops drawing on those cards. No line says so. This is the class of ask T5-card-now.

F9 (worst 1, map content). **Row 11 is a chooser with one answer:** four (or three) identical Rest stops.

F10 (worst 1, observation, not a gate fault). **A Hard fight pays less prize money than a plain one** (A Thousand Eyes +2 and Side by Side +2 against the Coat Rack's +9), because prize money follows the head count. The trophy is the harder pay. In run 1 A Thousand Eyes cost 0 health, and Side by Side cost 9, as much as the first plain fight.

F11 (worst 1, fork cell-bars). **Under the arm needed, The Old Padlock is dead.** Nan offers it, and the shop sells it for 50.

Already filed and still open (I filed nothing new for these): the intro the text game never plays, which explains the Porter and Ruth (T5-text-intro); Gus before he is met (T5-gus-early); rooms whose story names what the fight does not hold (T5-room-story, T7-tenant-moth, T7-room-lines; the class takes "Ruth: The Counting Man" at Cell Nine and "They're shut in together"); Ruth's cold scene (T7-ruth-cold); "0 prize money" on the map (T4-zero-pay); the hero's "nerve" and "health" in one hold line (T4-hero-lost); the big-noise count drawn (T3-noise-count).

## What felt strong, what felt flat

- **Strong:** a cell of three. Bump in the Night or Hello, Everybody! taking a whole room to its nerve at once, with the 9 prize money and the dare's 15, is the best turn the game has. Double Take with a calm behind it caged the boss from 68 Fright in one card: 136, 61 past, then Duck back to 23. A calm makes any overshoot free. Earplugs took the past-nerve risk away. Party Popper drew on almost every turn.
- **Strong but quiet:** A Hundred Days as a bar-free cage. Its best turn was keeping the bars up for the next thing (run 1 Side by Side T2, 16 bars kept).
- **Flat:** the hard fights on the defaults (Eyes 0 health, Rats 9). Rattle the Bars. Peer Pressure (half the push, so 2 to 6 Fright). The Biscuit Tin with no reader. Every room with one thing.
- **Boss:** he threatens (LN74). Counted rises every turn: 6, 9, 12, 17 on the defaults, and up to 28 with Cornered under the arm. Every boss fight was the run's costliest.

## Forks: the arm my play favours

- **door-price: two-a-bar** (all three runs). Each hold was a real choice, priced against a prize. Cell Nine's three-cage plus dare paid 24 for 12 health. A moth short by one cost 2. At one a bar, the 12 becomes 6 and the choice goes away. Routes: the multi-cage and dare line is arranged (it asks for a room brought to its nerve on one turn). The single-cage line stays open. The job agrees on the careless player (2/40 against 20/40), at the reference player's cost (17 against 34). That is the measure's to weigh, not my play's.
- **cell-bars: every**, with a line the screen lacks. Under needed (run 3) the bars carried between doors, piling them was pure gain, and a wait with bars got cheaper. That is the direction LN180 rules out. Under every (runs 1 and 2) a door on one thing threw away 20 to 30 bars, which pressed me to cage a room in one door. That is the decision the game is about. The first-timer cost: nothing says "a shut door takes every bar" until the count drops. The bars' count sentence says it ("A cell takes them all"), but the screen does not. Turns: run 2 Coat Rack T3 (24 bars for one moth), run 2 boss T3 (30 for one), run 3 Drain Hands T1 (8 bars kept and used on T2).
- **left: nothing**, until an arm prices the wait itself (F3). Every cornered arm taxed progress and spared waiting, and turned the boss into the run's wall. I did not play bite.
- **hype-rule, push, draw-back, gate:** no reading from my play. I never built Hype past 3, never held Read Me the Rules, and the text game is one act, so Act 2's boss is not reached.

## Late notes placed at T5, taken as data

- **LN251 (A Hundred Days worth less than Steel Bars at a boss).** Theory from play: A Hundred Days is unplayable until the cage holds something ("The cage is empty: there is nothing to shut in a cell of its own."). Against a 75-nerve boss it sat dead in hand on run 1 boss T3, Fright 22, and was discarded. Steel Bars is always playable, and its bars stay while the cage is empty. A Hundred Days pays only on the one turn the boss reaches his nerve, and only if it is in hand then.
- **LN250 (the route's lead is a draw card).** Encore is a draw and Loud 3 on every thing. With Party Popper it drew two cards for one play (run 2 Cell Nine T1; run 3 the room at 5d, T1, and the boss, T1). It is two cards and a room-wide scare for one place.
- **LN253 (Take Cover).** On the defaults the empty cage keeps its bars, so a fight's only cost while waiting is the loose things' hits. Block is what buys the wait: Take Cover zeroed the Eyes' Stare 8 (run 1 Eyes T1).
- **LN254 (slow line).** Measured by hand: a wait costs what the hand lacks in Block, 3 to 19 a turn in ordinary rooms and steady. At the boss it rises with Counted.
- **LN255 (kept by kind).** Confirmed. The shop lists only Surprise! and taken cards for removal, and says nothing about why.

## Done and open

Done: three whole runs on Hard (one blind, two on fork arms), the count readings before and after, and findings F1 to F11 with turns and seeds. Open: F1 to F11 for the fixer and referee, and the filed asks named above. I did not run the stage's gate (the closing seat runs it), and I did not play the bite, door-price, hype-rule, push, draw-back or gate arms.
