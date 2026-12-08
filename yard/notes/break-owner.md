# Breaking Act 1 with the owner's deck (Hard, loose and extra loose)

Plan: the owner's winning deck (draw-heavy, Grit with Spit on Your Hands spent for it, multi-hits, big Block), then
whatever the new pool adds. Four whole Act 1 runs on Hard, played by hand with the text game
(`pnpm play:session`), every choice my own: two on loose (L1, L2), two on extra loose (X1, X2). Branch `yard-core2` at
96032629. No code changed. The sessions (seed, log, every hash) are in my scratchpad (`runs/L1`, `L2`, `X1`, `X2`);
`pnpm play:session replay --dir <dir>` rebuilds any of them. No forced-build tool was needed for the runs: every piece
came from offers, the Fence or an optional step. The sim was used only for the last two tables.

## Verdict

- All four runs won Act 1. Three of the four builds broke the boss: the Ragman fell after acting only 2 or 3 times
  (fight turn 4 to 6). The fourth (L1) never found a Grit engine and scraped by in 8 turns for 31 HP.
- It felt like breaking the game a little, not like solving it, in the boss fights: each break came from a different
  engine (Dutch Courage after three drinks; Method fed by Hunch; On the Payroll keeping a ten-card hand Paired for
  Jimmy), and each still asked for sequencing (the order that keeps Jimmy's Paired count high, when to fill Read the
  debts, what to exhaust into Throw the Book). The ordinary cases came closer to solved: once you have a fourth spend
  (Skeleton Key, Double Shift, Case Board), spending four kinds for a Hunch closes most steps, and fighting barely
  matters.
- Extra loose is the more fun of the two and still asks a lot on Hard. Its multipliers come online sooner and hit
  harder (Jimmy for 9 or 10 hits, Throw the Book at Him+ reusable), and its enemies punish a deck with no multiplier
  much harder. X2 fought the Professor with a draw-only deck: 9 turns and 58 HP. It was down to 11 HP at the end of
  the boss.
- No true infinite, no turn that would not end, and no card or relic that did other than its words. There is one
  display nit, described below.

## The runs

| Run | Tuning | Dev seed | Result | Elites taken | Boss: Ragman killed / case closed | Boss HP lost | Rests |
|---|---|---|---|---|---|---|---|
| L1 | loose | 1003503 | won, 64/70 after the heal | Professor, Big Sal | turn 8 / turn 10 | 31 (43 -> 12) | 1 |
| L2 | loose | 1003510 | won, 65/70 | Big Sal | turn 5 / turn 9 | 22 (44 -> 22) | 2 |
| X1 | extra loose | 1003517 | won, 66/70 | Professor, Big Sal, Peacoat | turn 4 / turn 5 | 16 (48 -> 32) | 1 |
| X2 | extra loose | 1003524 | won, 64/70 | Professor, Big Sal | turn 6 / turn 7 | 30 (41 -> 11) | 2 |

Ordinary cases (HP lost, turns): L1 2/3, 10/4, 1/4, 1/2, 17/4, 0/4; L2 8/4, 6/4, 20/4, 18/4, 2/3, 0/1;
X1 2/3, 6/4, 2/4, 3/4; X2 7/4, 3/4, 0/4, 13/3, 0/3. Measured, my own play, so 21 fights: about 3 or 4 turns each,
mostly cheap, with a tail of 13 to 20 HP in crowded rooms (word_out's harder men). The one 1-turn close was a
Skeleton Key turn.

## Turns to kill each elite and the boss (my play)

| Fight | L1 (loose) | L2 (loose) | X1 (extra loose) | X2 (extra loose) |
|---|---|---|---|---|
| The Professor | d8: 5 turns, 23 HP | skipped | d6: 5 turns, 23 HP | d5: 9 turns, 58 HP |
| Big Sal | d10: 4 turns, 17 HP | d4: 6 turns, 35 HP | d8: 4 turns, 5 HP | d9: 3 turns, 12 HP |
| The Peacoat | skipped | skipped | d9: 4 turns, 22 HP | skipped |
| The Ragman (fight turn he fell) | 8 (Sorkin's Vault) | 5 | 4 (the Ledger Cage, 242 HP) | 6 |

The elites run from 3 to 9 turns and 5 to 58 HP. The cost depends almost entirely on whether the deck has a
multiplier yet. A day-4 or day-5 elite with two upgrades is the most expensive fight in these runs (L2's Big Sal 35, X2's
Professor 58).

## The biggest single turn

**X1, the Ledger Cage, turn 4: 152 landed (the Ragman's whole remaining HP), 195 on the table.** Grit 4 from Method
(a Hunch on turn 3) and Spit on Your Hands spent. From the log:

- `play Absinthe` (draw 3), then `play Jimmy+ #14 -> The Ragman 2`: 7 hits of 9 = 63;
  `play Jimmy #18 -> The Ragman 2`: 6 hits of 8 = 48 ("The Ragman 2: HP 41/242").
- `play Throw the Book at Him+ #15`, exhausting Hangover, Combination and Sweet Talk (7 exhausted that encounter):
  "The Ragman 2 takes 12." four times, then "The Ragman 2 is defeated." Three more hits of 12 were left unused.

Next biggest:

- **X2, Sorkin's Vault, turn 3: 130.** On the Payroll had just drawn 5 extra cards, every one Paired, and both Jimmys
  read "Deal 4 damage 10 times". Into Rough Up's Exposed they did 6 x 10 = 60 and 6 x 9 = 54, then Flurry 4 x 4 = 16
  (224 -> 94).
- **L2, Sorkin's Vault, turn 4: 107.** Sucker Punch 16 + 16, Gumshoe 18, then Throw the Book at Him after exhausting
  Method: "The Ragman 5 takes 19." three times (113 -> 6). Turn 3 was 85: two Sucker Punches at 16 x 2 and a Jab
  for 21.
- **L1, turn 7: 72.** Applejack for Grit 5 through Mean Drunk, then Double Cross paired for 18 + 18 and Flurry
  12 x 3 into Rough Up's Exposed.

## The moment each build started to feel broken

- **L2: Act 1's boss, turn 1.** I played Coffee Royale, Shot of Rye and Coffee Royale (Drunk 3). Dutch Courage's hand
  text then read "Gain 4 Grit. Double your Grit.", and the log says "You have 4 Grit. / You have 8 Grit." That was
  Grit 8 for the whole fight from one 0-cost card, before the Ragman had even come in. Grit 8 turns every Jab into 14
  and every Sucker Punch hit into 16.
- **X1: the Professor, turn 5.** I had spent Spit on Your Hands with Case File+, four kinds, so Hunch fired with
  Method in play: "Method (Habit) triggers. You have 4 Grit.", then 5 from the spent Spit on Your Hands. Then Case
  File+ drew a hand where Jimmy read "Deal 9 damage 6 times". Jimmy is a common-shaped card, and here it was a 54-damage card. The boss's five-kind Hunch with
  Double Shift (turn 3) made it obvious: Method turns every case step into Grit.
- **X2: the boss, turn 2.** On the Payroll read "At the start of your turn, draw 8 cards" and filled the hand to
  10. Everything was Paired, so Jimmy read "Deal 4 damage 10 times".
- **L1: never.** It had no Grit source but Haymaker's Spent text and Mean Drunk with three drinks. There was no Spit on
  Your Hands, Knuckle Up, Bad Temper, Dutch Courage or Method in 12 card offers and one Fence (measured: this seed's
  offers). It still won, but every elite and the boss were an even trade.

## Breaking a little, or solving it

It felt like breaking a little. Three different engines broke the boss, none needed narrow conditions once it was
in the deck, and each still left real decisions every turn:

- Jimmy counts Paired cards in hand, so card order matters. Play it before the cards it counts, and play the second
  Jimmy after the first.
- On the Sorkin's Vault form, Read the debts turns the Ragman's Foreclose and Call in a Debt into real attacks, so I
  held it at 3 of 4 until the turn he died. That cost me nothing in L2.
- What to exhaust into Throw the Book at Him, and whether to spend Spit on Your Hands, Haymaker or Method for Grit
  or a Hunch instead of playing them.
- Placing scries for this turn's draw against next turn's.
- When to take an elite. Two upgrades into a day-4 elite cost 35 to 58 HP in these runs.

Where it does feel solved: the ordinary case with a fourth spend. With Skeleton Key on turn 1 (or Double Shift, or
Case Board with a window), spending one card of each kind gives a Hunch, and the wilds fill two steps at once. L2's
Jungle turn 1 ("Hunch: 1 wild", two steps filled, "Jungle Buzzard 1 flees ... Pickpocket 3 flees") and L2's Chalk on
the Water Tower ("Case closed on turn 1") needed no fighting at all. With Method in play the same spend is also
+3 Grit (+2 on loose), so the case engine and the damage engine are one engine. This is the strongest line I
found: Method plus a way to a fourth spend, with multi-hits to cash the Grit. The owner's Spit on Your Hands line is
still good but secondary: it gives 1 Grit a spend, where Method gives 3 a Hunch.

## Infinites, turns that would not end, text against behaviour

- No true infinite. On the Payroll plus Paired draws only fills the hand to the rule-18 limit of 10. Throw the Book at
  Him+ on extra loose loses Exhaust and grows with each card exhausted that encounter, but it is bounded by the deck.
  Nothing came near rule 160's 30 plays.
- No turn that would not end.
- Every card, relic and rule I exercised did what its words say:
  - Throw the Book at Him counts the cards it exhausts itself, plus Dutch Courage and Method exhausted earlier.
  - Combination does not count itself (rule 164).
  - Jimmy does not count itself.
  - Field Glasses fires once for each scry, not for each card revealed.
  - Hip Flask makes the first Drink read "Drink 0".
  - Exposed is kept through the first enemy turn after you apply it (rule 76).
  - Optional steps pay as printed: "gives a card" is a second card choice when the case closes, and the chalk mark's
    "heals 3" healed 3.
  - People who came in during my turn did not act in the next enemy turn (rule 54), including waves called by a step
    filled at the end of my turn.
- One display nit (not a mechanic). A paired Double Cross in hand read "Deal 10 damage. Paired: deal 7 damage
  again." when every enemy was an 8-HP Debtor with Exposed (L1 log line 147). The first hit kills any of them, so the
  per-target texts disagree and the second part falls back to the unmodified base, 7. That number matches no target:
  the live ones would take 10, the dead one 0. `text/hand.ts` does this by design (blind text when targets disagree).
  The cost is small, and a "(if it lives)" or no number would read truer.

## What a deck that never built faced in the same fights

Measured with `pnpm sim:damage fight --starter --cases elite,boss --hard --cracking --samples 40 --skill expert`:
the T2 expert pilot, the 11-card Hard starter with Hangover, 70 HP on day 11 with the late flags, cracking allowed,
40 shuffles a case. Wins are out of 120 a tier, or 40 a case.

| Starter deck | Elites won | Elite turns (med) | Elite HP lost (mean) | Boss won | Boss turns (med) | Boss HP lost (mean) | Best turn (med/P90/max) |
|---|---|---|---|---|---|---|---|
| loose | 57/120 (48%) | 12 | 62.6 | 20/120 (17%) | 17 | 69.2 | 18-24 / 24 / 27-28 |
| extra loose | 3/120 (2.5%) | 10 | 69.9 | 0/120 | 15 | 70.0 | 18-22 / 22-27 / 27-31 |

The same fights with my four boss decks, same tool and pilot. Inferred: the T2 pilot is weaker than my own play, so
these are floors.

| My boss deck | Tuning | Elites won | Elite turns / HP | Boss won | Boss turns / HP | Ragman killed (mean turn) | Best turn med/P90/max |
|---|---|---|---|---|---|---|---|
| L1 | loose | 120/120 | 4.9 / 10.4 | 120/120 | 8.0 / 27.1 | 7.4 | 63 / 82 / 114 |
| L2 | loose | 120/120 | 4.4 / 10.9 | 120/120 | 8.1 / 18.9 | 6.3 | 72 / 101 / 123 |
| X1 | extra loose | 120/120 | 4.7 / 13.6 | 120/120 | 7.3 / 26.3 | 7.3 | 83 / 114 / 196 |
| X2 | extra loose | 120/120 | 3.9 / 11.4 | 120/120 | 5.6 / 24.8 | 5.6 | 99 / 129 / 169 |

A deck that never built cannot win Act 1 on either tuning, and on extra loose it cannot win an elite. The owner's
"a deck that never built falls behind" holds strongly. Its best turn tops out near 28. A built deck's median best
turn is 63 to 99.

With my X1 deck the pilot averaged Grit 2.6 by turn 6 and killed the Ragman on turn 7.3. My own play had Grit 4 by
turn 4 and killed him that turn. The pilot does not chase Hunch for Method (inferred from its Grit line: Method
needs a four-kind spend it rarely makes). This repeats the late notes' point 5. "Strongest line" here means my play,
not the bench.

## Loose against extra loose

- **More fun: extra loose.** The engines arrive earlier and their numbers read like breaking the game. Jimmy for
  10 hits, a Method Hunch worth 3 Grit, Throw the Book at Him+ you can play twice. The bigger elites (Professor 99,
  Big Sal 80, Peacoat 77 on Hard) and the 242 Ragman made each break feel earned rather than free. Loose's breaks
  (L2's Grit 8) were just as real but rarer in my two loose runs: L1 never got one.
- **Does extra loose still ask anything on Hard?** Yes, a lot:
  - X2 dropped to 12 HP on day 5 (the Professor, 58 HP, with a draw-only deck) and ended the boss at 11.
  - X1 lost 22 to the Peacoat even with its engine.
  - Sorkin with word_out put 47 incoming on X2's board on turn 3; I closed it one turn before.
  - The starter cannot beat an extra-loose elite (2.5%).
  - What extra loose asks is that you find a multiplier by the first elite, or route around elites until you do.
    That is a real decision, and a strong player can get it wrong.
- **What loose asks.** The same thing, with more slack for a deck that never finds a multiplier. L1 won by grinding,
  and the starter beats a loose elite about half the time. Loose is the safer game. It is also the one where a seed
  can deny you any break (L1).

## Notes for the builders (each labelled)

- **Method plus a fourth spend is the strongest engine I found on both tunings** (my play, four runs). It is also a
  case engine, because the Hunch's wilds fill steps. If the aim is "damage builds end fights first", it already does.
  If one-turn ordinary cases should stay rare (the rulings' 5%), note that Skeleton Key plus a four-kind spend makes
  them routine for the owner of that relic (guess: most turn-1 hands with Skeleton Key hold 4 kinds once the deck
  has a few two-symbol cards).
- **Jimmy is a rare-strength common in a paired deck.** With On the Payroll (extra loose, uncommon) it hit 9 or 10
  times twice in one turn (measured, X2). The owner's "multi-hits times Grit" shows up here more than in Flurry.
  Flurry was my weakest multi-hit at 3 or 4 hits.
- **Grit with multi-hits does multiply once Grit is fed** (measured, from the logs). On X1's boss turn 4, Grit 4
  added 4 x 13 = 52 to two Jimmys' 59 base. On L2's boss turns 3 and 4, Grit 8 on 11 hits into Exposed was worth 132
  of the 192 damage. The late notes' +0.4 to +1.2 reads
  Act 1 as the expert plays it. It does not read a deck built around Method or Dutch Courage.
- **Big Block barely mattered.** I played Iron Jaw a handful of times and Filing System once. Killing ended the
  dangerous fights faster than blocking them (my play). I did not test the late notes' Filing System outlast line.
- **Early elites on Hard are where runs nearly die**, not the boss (measured, four runs). The cheapest elite came with
  a multiplier (X1's Big Sal, 5 HP). The dearest came without one (X2's Professor, 58 HP).

## Progress log

- 2026-12-07: started. Worktree yard-core2 at 96032629. Card texts dumped for both tunings.
- L1 (loose, 1003503): won. Route: cold open, 4 ordinary cases, Study d5 (Case File, Double Cross), Fence d7 (Throw
  Him Out at half price, a second Double Cross), the Professor d8, Rest d9, Big Sal d10 (forced), the Jungle d11
  (forced), the Ragman. Peacoat skipped.
- L2 (loose, 1003510): won. Smoke d2, Study d3 (Case File, Rough Up), Big Sal d4, Sorkin d5, Rest d6, Wine Cellar d7,
  Fence d8 (Filing System, Pick the Lock, Coffee Royale), the Jungle d9 (optional card: Dutch Courage), Rest d10,
  Chalk d11 (closed turn 1), the Ragman. Skeleton Key and Method from Big Sal.
- X1 (extra loose, 1003517): won, every elite. Ninth Street d2, Study d3 (Case File+, Snoop+), Wine Cellar d4, Fence
  d5 (Spit on Your Hands, Method, Jimmy), the Professor d6, Study d7 (Throw the Book at Him+, Jimmy+), Big Sal d8, the
  Peacoat d9, Rest d10, the Jungle d11 (optional card: Double Shift), the Ragman (the Ledger Cage).
- X2 (extra loose, 1003524): won. Smoke d2, Study d3 (Case File+, Snoop+), Chalk d4, the Professor d5, Rest d6, Sorkin
  d7, Fence d8 (Throw the Book at Him, Throw Him Out, Deduce), Big Sal d9, Rest d10, the Jungle d11 (On the Payroll,
  optional card Jimmy), the Ragman (Sorkin's Vault).
- Sim checks run: the starter deck and my four boss decks into every Act 1 elite and boss form, both tunings (the
  tables above).
