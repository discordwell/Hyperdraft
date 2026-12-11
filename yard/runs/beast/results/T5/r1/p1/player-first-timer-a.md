# T5 r1 p1: player-first-timer-a

Seat: a first-timer who has read only the front page. Game: beast (Everybody Back In), the draft pack, Hard, through `pnpm play:session` in the gameplay lane (`yard-trunk-lanes/harness`, branch `yard/beast/T5`). I changed no code.

## What was played

| Run | Seed (dev pool) | End | Lines | Nerve lost |
|---|---|---|---|---|
| 1 | 1004903 (index 700) | won: Act 1's boss caged on turn 5 | 175 | 41 (29/70 at the end) |
| 2 | 1004910 (index 701) | won: Act 1's boss caged on turn 3 | 162 | 54, two rests healed 42 (58/70 at the end) |

The draft pack is Act 1 alone: caging The Counting Man ends the run ("The run is won.").

- **Turn log:** every turn, with what I sent and why, is in `run/notes/T5-r1p1-player-first-timer-a.md`. Line numbers below are the driver's `[N]`, written R1[N] and R2[N].
- **Session folders:** `yard-trunk-lanes/beast/scratch/T5/r1/p1/player-first-timer-a/run-1004903/` and `.../run-1004910/`.
- **Replay:** neither log replays. See defect 1. The counts below come from the logs' own lines, through `count.py` and `kept.py` in the same scratch folder.
- **Model runs:** none. I played every turn myself.
- **Lens:** I played R1's first fight blind, from the front page and the screens alone. Then I read the job's numbers and `forks.json`. Between the runs I read synthesis section 15, which describes the forks' arms. Every surprise below counts only what the screens told me.

## The front page

No wiki is named in `game.json`. Until a wiki exists, A7.md defines the front page as the manual's first page. `pnpm wiki:manual --game beast` builds the manual, and its first page, "Before you start", has 45 words: the starting nerve, gold and cards, and Dead Air on Hard. It says nothing about the pen, the door, Fright, nerve, push, bars, Loud, rattles, days, the pot, Hype or dares. A new player learns all of these from the fight screen.

Where a first-timer gets lost, in the order I met it:

1. **Over-scaring.** Every Fright past a thing's nerve adds to its push and Riles it. The fourth action of the game burst my pen (R1[3]-[6]). No card or screen says this until the forecast shows "pushes 11".
2. **The rattle.** A held thing's rattle at the start of a turn frightens every loose thing by 1. In R2 this pushed two Drain Hands onto their nerve, so they were forced into a pen my hand could not hold. Before I held, the forecast showed only that turn's press. The burst cost 23 nerve (R2[7]-[9]).
3. **The pot.** "Pot: 0" sits on every screen from the first fight. Its rule appears only once it applies: "comes in at the press for the prize, taking 4". In R1 it pulled the boss in 4 short of its nerve, into a pen I had kept short on purpose, and the pen burst (R1[152]-[153], 20 nerve).
4. **Relics.** All four relic offers, naming six relics, had no words ("Stunt Mat: ", "Crowd Pleaser: ", "The Old Padlock: "), and so did `show --all`. Their effects showed only as fight lines, or only in numbers that changed.

## Mechanic actions used, and how often

| | Run 1 | Run 2 |
|---|---|---|
| Fights won | 10 | 8 |
| Turns that did not end a fight | 13 | 15 |
| Door shut (of those, a burst) | 13 (1) | 12 (1) |
| Door held (of those, a burst) | 10 (1) | 11 (0) |
| Held with something in the pen or running in, against shuts | 7 of 20 | 6 of 18 |
| Held empty to pile bars | 3 | 5 |
| Pen bursts | 2 | 1 |
| Dares won / lost | 9 / 1 | 14 / 0 |
| "Comes in for the prize" | 2 | 0 |
| Turns ended with a playable card kept in hand (turns that did not end a fight) | 10 of 13 | 12 of 15 |
| Most days ever on the door | 3 | 7 |
| Most Hype | 6 | 10 |

Cards played, run 1: Put Up Bars 26, Lean on It 24, Surprise! 20, Duck 10, Steel Bars 9, Last to Leave 8, Hello, Everybody! 6, Read Me the Rules 6, Lights Out 5, Everybody Back In 4, Squeeze In 3, A Prize Nobody Asked For 3, Turn It Up 3, I Bet I Can 2, Megaphone 1, Found You! 1.

Cards played, run 2: Lean on It 24, Put Up Bars 20, Surprise! 19, Last to Leave 14, Duck 11, Hello 7, Hold the Door 5, A Week Goes By 5, Megaphone 4, Found You! 4, Jump Cut 2, Day One Hundred 1, Hype Man 1.

The card kept in hand most often was Surprise!: its +6 lands past a nerve as often as on it.

## Surprises: what I expected, and what the rules gave

The target is `front-page.surprises` in `yard/harness/targets.ts`. With a 45-word front page, I met 33 surprises. These 16 changed a decision or cost nerve:

1. A scare is narrated as "Hall Moth 1 loses 5 to Bleeding." (R1[1] and every scare after it.)
2. A scare past the nerve raises the push and Riles the thing: "Fright 13 of nerve 8, 5 past it; pushes 11", and Batter went from 3 to 6 (R1[3]).
3. A burst empties the bars. Each thing in the pen "mends" half its nerve and hits harder by half its nerve that turn: "has 5 Riled", "you take 10", "you take 10", "you take 8" (R2[9]).
4. Bars stay in a held empty pen. No line says so (R1[14]).
5. A rattle chalks a day per bar and frightens the loose things. The only line is "Drain Hands loses 2 to Bleeding." (R1[17], R1[37], R2[7]).
6. Loud skips things already in the pen (R1[18]).
7. The hand is half the deck: 6 cards at 11, 7 at 13, 8 at 15. There is no energy. The limit is the pen, not a cost.
8. The turn's draw stops when the draw pile runs out and does not shuffle the discard in, so short hands come up (R1[6], R2[7], R2[14], R2[37]). Read Me the Rules does shuffle in the middle of its draw.
9. The pot pulls in a thing whose gap to its nerve is no more than the pot, and that thing pushes less by what it takes (R1[152]).
10. A dare's "the door shuts on one by the end of my next turn" is met by any shut, on the turn it is played or the next. "A forfeit of 7" names no unit.
11. A second Everybody Back In adds nothing. The "For now" line keeps only one of them (R1[152]).
12. Hype does nothing by itself; only the Megaphone reads it. Hype Man's "Gain 5 Hype" gave Hype 10, and no line said why (R2[148]).
13. The second Read Me the Rules card, drawn after the shuffle, is not narrated (R1[154]).
14. Day One Hundred at 0 days does nothing and prints nothing (R2[127]).
15. Crowd Pleaser frightened by 2, then 1, then 2, with no words saying what it counts (R2[68], [84], [105]).
16. In run 1 a shut emptied the pen's bars. In run 2 one shut left 43 bars, probably from The Old Padlock, which has no words (R2[155]).

These others did not change a decision:

- "+0 gold" after every fight, and "Fight, 0 gold and a card" on the map, while fights paid 1, 4, 5 or 9.
- "I Bet I Can+" reads the same as "I Bet I Can".
- "3 stops are unknown until reached" when no unknown stop was left ahead (R1[125]).
- The Tenant's scene shows a man in his cell, and the fight is a moth.
- "Night Guard 3" on the pen line, "Night Guard" on the enemy line.
- The enemy line reads "nerve 2/8" while the pen line reads "Fright 6 of nerve 8" for the same number.
- The run ends after Act 1, and no screen says so.

## Turns where one choice was plainly the only one

- R1[6], R1[153], R2[9]: the forecast said "it bursts" and no card in hand could change it. Hold and shut gave the same burst.
- The screens after R1[37], R1[55] and R1[123]: every loose thing was already running in. Each aimed card read "[cannot play: it needs a target, and none can be aimed at now]".
- Every relic offer (R1[91], R2[53], R2[92], R2[113]; four offers naming six relics): with no words, the choice was blind.
- R2[155]: two dares were due that turn, so the shut on two moths was the only play that did not cost 17 nerve. That was the dare's price working.

## Rules I had to read twice

- "pushes 11" next to "5 past it": push is the class's base plus the Fright past the nerve.
- "Door: 2 days chalked; at 100 it locks by itself": a day is one rattled bar, not a turn.
- Hold the Door's "Nothing rattles this turn" covers the rattles at the start of the next turn (R2[126]).
- A dare's "next turn" reads "this turn" on the screen one turn later.
- Shaken's "at half its nerve or more": its Fright at half its nerve or more.
- "Shut this fight: one cell, 1 caught." Pay is the square of each cell's count (1 + 4 = 5 at R1[20]).

## The forks: which arm my play favours

I could play only the arm as decided. The text game has no way to play a fork's arm: beast has no named tunings, and ask T5-armplay, from another T5 seat, is open. Each verdict below holds what the as-decided arm did in my turns against what the other arms change.

| Fork | My play favours | Turns that show it |
|---|---|---|
| hundred-days | Neither: the owner picks (LN7, L75) | Days peaked at 3 (R1) and 7 (R2). The lock never came near, and count-up's bar per ten days would have given 0 bars |
| burst | As decided over stays; flat against braver | R1[153], R2[9] |
| strain | As decided | R2[7]-[51]; kept in hand on 10 of 13 and 12 of 15 turns |
| rattle | As decided | R1[37], R1[66], R2[7]-[9] |
| dare | As decided, with Last to Leave too generous | 23 of 24 dares won; R2[155] the one real cost |
| megaphone | As decided (aimed only) | R2[148]-[152]: boss 11 to 70 in a turn, stopped 5 short by choice |
| hidden | Flat | R1[94] found before it acted; R2 Coat Rack never found, all hits blocked |

- **hundred-days.** The measure is the share of fights where the tally changes the line. That share was 0 in my 18 fights. Days come only from rattles and from days cards played while someone is behind the door. Day One Hundred needs days on the door, and played at 0 it did nothing (R2[127]).
  - What each arm leaves: as given leaves a days route that needs a pen held across turns, with A Week Goes By, Jump Cut and Day One Hundred in the hands of that hold. Count-up turns the same days into a few bars.
  - What each asks: both ask the player to hold.
- **burst.** As decided (half its nerve, and a harder hit that turn) was the game's main threat: 5, 20 and 23 nerve in single turns. The fights stayed winnable.
  - Stays keeps a burst thing at its nerve. In R2's first fight, two Drain Hands at nerve against 7 bars and a hand with 8 more would have burst again at the next press.
  - Braver: my play has no evidence. The job reads braver 0.4 points wider than as decided, with no burst twice on either arm.
  - What each arm leaves: as decided and braver leave every route alive. Stays punishes a short hand twice and hits the days route hardest; the job read 5.6% of its fights bursting twice running.
- **strain.** On as decided, I ended 10 of 13 and 12 of 15 turns with a card in hand, near the top of the band. The usual reason was a Surprise!, Hello or Found You! that would overshoot. Playing every card worked only when the Louds summed exactly to the nerves (R1[23]-[28]). With the starter on Hard, bars were the limit: 16 bars a cycle, only 4 of them quiet. R2's first and third fights took 6 and 5 turns.
  - Strain-lower would shorten those fights and let more turns play everything.
  - Strain-higher would lengthen them.
  - Size: not played, because the pack has only Act 1.
- **rattle.** On as decided (Safe 1, Euclid 2, Keter 4), I held on about a third of the presses with something in the pen: 7 of 20 and 6 of 18. The job's reference player held on 11%. The rattle's Fright on loose things mattered more than the bars it took off:
  - It finished fights. Two rattles took the Night Guard to exactly 14 (R1[37]), and two took the Lockers' Drain Hands 2 nearer (R1[66]).
  - It also forced the burst at R2[9].

  Safe-free would remove both the help and the trap that moths give. Flat would double the moth's rattle. Class changed my hold choice only through bar counts, and I never held a Keter: it always went in last.
- **dare.** I played every Last to Leave I drew, above the band's four-fifths top. I won 23 of 24 dares. The one loss came from a burst, and the Stunt Mat took its forfeit. The one real cost was R2[155]: two dares fell due, so I shut on two moths rather than hold for a cell of three.
  - Two-for-cards would pay in cards and ask for two shut in. Most of my shuts held two or more, but the job reads 3.8 forfeits a fight and 17.7 health lost on that arm.
  - What each arm leaves: as decided leaves the dare as a free extra on bars and money.
- **megaphone.** With aimed-only Hype, every aimed card took +3, +6 or +10 on its target. That let me park the boss exactly where I wanted it (R1[143], R2[148]-[152]).
  - "Nearest" would put Hype from every Loud card on the loose thing nearest its nerve, which is the thing I was keeping short. The job reads 1.2 bursts a fight on that arm.
  - What each arm leaves: as decided leaves Hype a precise tool that needs the Megaphone, Hype cards and aimed cards together. That is the arranged route the owner asks for. Nearest turns it into a bursting engine.
- **hidden.** I met two hiders. Neither changed my line, and every hidden hit was blocked. Finding one costs Fright on it: an aimed card lands 6 to 11, so I aim at a hider only when I want it near its nerve. A find that costs less Fright would find more hiders. The job's 35% found before acting points the same way.

Routes I met, and what each asks the player to arrange:

- **Bars and the chain.** Everybody Back In first, then a first thing in, so the chain takes the rest. Squeeze In scales with how many are in the pen (R1[30]-[40]).
- **Hype and the Megaphone.** The Megaphone, Hype cards (and The Bullhorn), and aimed cards in the same fight (R2[148]-[152]).
- **The pot.** A Prize Nobody Asked For, with the thing parked within the pot of its nerve (R1[168]-[175]).
- **Dares.** Last to Leave on a shutting turn.
- **Days.** Never came together.

## The gate, part by part

The gate's words are "each fork has a named measure and direction; at most two forks stay open". This report covers my part, as a player:

- **Named measure and direction:** each of the seven forks has both in `yard/games/beast/bible/forks.json`, written before anything was measured. I read them there and held my play against each.
- **What play shows for each fork:** my favoured arm and its turns are in the table above.
- **At most two forks open:** the referee's call, not mine. My play gives a reason to close five on as decided: burst, strain, rattle, megaphone and dare (dare with Last to Leave retuned). Hundred-days is the owner's and stays open to stop 1. Hidden is flat in my play.

## What felt strong, what felt flat, and why

Strong:

- **Last to Leave:** 10 quiet bars and a near-free bet. In a game whose limit is quiet bars, it is the best common.
- **Megaphone with Hype:** the arranged spike the owner asks for.
- **Everybody Back In:** but only when it is played before anything runs in.
- **The pot as a pull:** once known.
- **The Old Padlock:** probably what kept the bars after a shut.

Flat:

- **Day One Hundred:** a dud without days, and days need a long hold.
- **A Week Goes By:** its days need someone behind the door at play time.
- **I Bet I Can and Hello, Everybody!:** Loud 6 and Loud 4 overshoot something in every fight with three things.
- **Turn It Up and Hype Man without the Megaphone:** they do nothing but Loud.

The theory under all of these: this game pays exactness. A card is strong when it adds bars without Loud, or adds Fright to one chosen thing. A card is weak when it adds Fright to everything at once, and when it needs a second card that comes to hand rarely.

## Defects (each a finding)

1. **No beast run replays.** Core `step` changes the state it is given under `playedStaysOut`: `turnState.out` is pushed in place (engine/encounter.ts:323), and clone.ts:89 does not copy it. `replay`, `summary`, `turns` and `check` stop with "REPLAY FAILED: line 2" on both my runs. A two-call delve run replays clean. Ask T5-out-shared, filed by another T5 seat, is open.
2. **Relics have no words anywhere:** reward, Stores, shop and `show --all`. Ask T4-relic-words is open.
3. **An internal line leaks onto the player's screen:** "A Thousand Eyes, loose ahead: the Hard fight beast_eyes was walked past, and its thing is loose ahead (story 6.2)" (R1[104], R2[95]). It comes from beast's `content/fights.ts:157`, the flag's `meaning`. The thing "loose ahead" was never met in either run.
4. **The hold's forecast does not show the next turn's rattle.** It cannot warn that a hold will force loose things onto their nerve (R2[7]-[9], 23 nerve).
5. **The pot's pull is told only once it applies.** No card or line explains it before (R1[152]-[153], 20 nerve).
6. **Fright is narrated as Bleeding.** Ask T4-fright-say is open.
7. **"+0 gold" and "Fight, 0 gold and a card."** Ask T4-money-words is open.
8. **Day One Hundred at 0 days is silent and does nothing** (R2[127]).
9. **The turn's draw leaves short hands without a shuffle,** while a card's draw shuffles. Read Me the Rules' second card is not narrated.
10. **Small ones:** "3 stops are unknown" with none ahead; I Bet I Can+ reads the same as I Bet I Can; the Tenant's scene does not match its moth; a second Everybody Back In silently adds nothing.

## Late notes

Rows LN6 to LN40, 35 rows; the file stood the same at each read. My result lists each one as taken or not mine. The rows this report answers:

- **LN37** (T5's): I read routes and weak cards with a theory of their cause; the strain and dare readings are above.
- **LN32/LN35:** a deck of quiet bars and Block was not available to me; Lean on It's 2 quiet bars were the starter's only ones.
- **LN85/LN86/LN90:** weak cards are reported as data with a theory, and I played Everybody Back In first.

## Done, and open

Done:

- Two whole runs on Hard, both won, with turn logs and the counts above.
- 33 first-timer surprises.
- A verdict from play on each of the seven forks.
- A probe that locates the replay defect in core's clone.

Open:

- The replay defect waits on T5-out-shared.
- Relic words wait on T4-relic-words.
- The leaked flag line and the unmet "loose ahead" are beast's to mend.
- The two forecast gaps (the rattle and the pot) are beast's module text.
- Fork arms other than as decided were not played, waiting on T5-armplay.
- Act 2 and Act 3 sizes were not played: the pack has only Act 1.
