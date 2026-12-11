# T5 r3 p0: looker-rules

Stage T5 (probes) of `beast`, round 3, the look through the rules and the owner's rows. I read the decided rules
(`docs/yard/beast/mechanic/synthesis.md`), the plan's promises (`bible/plan.ts`), the pack and the two modules in the
gameplay lane (`yard-trunk-lanes/harness`, branch `yard/beast/T5`, head `4b1fba001`, nothing uncommitted), and held
round 2's fixes against them. I trusted no builder's test: each finding was seen on the real pack with a probe of my
own. The probes and their outputs are in my scratch folder, `yard-trunk-lanes/beast/scratch/T5/r3/p0/looker-rules/`;
each runs as `node <file> [seeds]` from there, under the worker lock, on dev seeds, on hard unless a line says so.

Eight findings for the fixer, worst first. One more item is the band check's own fault and is under "Open".

## Findings

### 1. The burst loop still decides fights for the reference player (worst 3)

- **Rows.** LN90 (a measure taken by a player who misses the plain play is not trusted until the play is mended),
  LN37 (2), LN86.
- **Seen.** `days.ts`: at Act 3's size the days deck of twenty-four loses 8 of 20 Hall Moths fights; the plain deck of
  twenty-four loses none. With its two Jump Cuts swapped back for plain cards it loses none; with Day One Hundred
  swapped back it still loses 7. `moths-trace.ts` prints the first one (dev seed 1000017): on turn 4 the pen holds one
  moth (push 29) behind 58 bars, and the other two stand at 31 of 32. He plays A Week Goes By, then Jump Cut. Its Loud
  1 puts both at their nerve, the push is 79 against 58, and the pen bursts. From then on all three run in at every
  press with a push of 79, which no hand of the deck can meet, and he dies four turns later (health 70, 38, 23, 4, 1).
- **Cause.** The leaf prices a burst that loops as the whole fight only when the shortfall is bigger than a turn of the
  deck's bars (`mechanics/pen/value.ts` line 216: `short > deck.barsTurn` first, then `loops(need)`). Here the shortfall
  is 21 and a turn of the deck's bars is 27 (54 bars in the deck), so the burst is priced as a small mend
  (6 + 0.4 x 21), while the push of 79 is over the deck's 54 and loops. The days the Jump Cut doubles (16 to 32) were
  worth more to the leaf than that. A burst sends the bars to 0, so the whole push, not the shortfall, is what the next
  turn must meet.
- **Fix's shape.** Read `loops(need)` whenever the press bursts, whatever the shortfall; then read the days route
  again (finding 3).

### 2. Round 2's boss is unbeatable at the forks' Act 2 size (worst 3)

- **Rows.** LN74 (a boss that threatens, and a very strong deck may still fell him). The forks' populations (decks of
  seventeen against Act 2's things, twenty-four against Act 3's) read every fork and route against this boss.
- **Seen.** `boss-size.ts` (reference player, 20 dev seeds, from full health): at Act 2's size the Counting Man is beaten
  0 of 20 times by the plain, days and Hype decks of seventeen and 1 to 2 times by the pot deck, on regular and on
  hard. At Act 3's size: plain 4 to 10 of 20, pot 12 to 15, Hype 4 to 7, days 0. `boss-r1.ts` holds everything else at
  this head and puts back round 1's moves (20, 10, 6 twice, 8): he is then beaten 20 of 20 (plain, Act 2), 19 of 20
  (days, Act 2) and 18 of 20 (plain, Act 3); with round 2's moves 0, 0 and 10.
- **Cause.** Round 2's L2 (moves 18, 21, 12 twice and 16, each counting on by 3 for good) was read at Act 1's size
  only. Act 2 makes him three times the nerve and strain (204 and 114) with hits a quarter harder, and his count grows
  as the long fight goes on.
- **What held at Act 1's size** (`boss.ts`, 20 dev seeds): he moves on every turn he is on the board with each of
  seven decks, and his damage rises from his first turn to his third. The starter alone beats him 0 of 20 times; the
  starter and three plain finds 20 of 20. No deck won on the first turn.

### 3. No route deck beats the plain deck of its size, and the days route's scalers make its deck worse (worst 3)

- **Rows.** LN32 and LN37 (3) (each route deck beats the plain deck of its size; each route read beside its own deck
  with the scalers swapped for plain cards), LN41 (this round's own), section 7.1 ("what a route gives that plain cards
  do not").
- **Seen.** `routes.ts` (reference player, 20 dev seeds, 160 fights a deck, from full health; a loss counts 70; the
  boss of finding 2 is in every row). "Unscaled" is the route's own deck with its three scalers swapped back for the
  plain cards they replaced, its two adders kept.

  | Size | Deck | Won | Health lost a fight | In a won fight | Unscaled: won | Unscaled: lost a fight | Unscaled: in a won fight |
  |---|---|---|---|---|---|---|---|
  | 17, Act 2 | plain | 139 | 13.29 | 4.73 | | | |
  | 17, Act 2 | pot | 139 | 15.38 | 7.13 | 139 | 14.23 | 5.81 |
  | 17, Act 2 | days | 136 | 19.04 | 10.05 | 140 | 13.29 | 5.19 |
  | 17, Act 2 | Hype | 139 | 14.68 | 6.32 | 138 | 14.10 | 5.19 |
  | 24, Act 3 | plain | 144 | 9.61 | 2.90 | | | |
  | 24, Act 3 | pot | 150 | 11.91 | 8.03 | 138 | 11.39 | 2.04 |
  | 24, Act 3 | days | 132 | 14.70 | 2.97 | 140 | 9.86 | 1.26 |
  | 24, Act 3 | Hype | 145 | 10.41 | 4.25 | 140 | 9.86 | 1.27 |

- **What it says.** At Act 2's size every route loses more health than the plain deck, and each route's scalers cost
  its own deck. At Act 3's size the pot and Hype scalers win the boss more often (pot 150 against 138 unscaled, Hype
  145 against 140), which is what 7.1 says a route gives, paid in health in the other fights. The days scalers give
  nothing at either size: Jump Cut (finding 1) costs the most at Act 3, Day One Hundred more at Act 2
  (`days.out`: 16.86 with the Jump Cuts swapped back, 15.32 with Day One Hundred swapped back, 19.04 with both in).
- **Theory to test.** Findings 1 and 2 decide much of this table: the loop is the days deck's Act 3 cost, and a boss
  no deck of seventeen beats leaves Act 2 nothing to read a route by. Read it again once both are mended. I read only
  the forks' plain deck; "the strongest plain decks of its size" (LN37) asks for more than one.

### 4. A trophy on sale or offered shows no words (worst 3)

- **Rule.** Synthesis 6 and 10.2: prize money "which Nan turns into cards and trophies". Round 2 (R5) made the hatch
  sell two trophies a visit.
- **Seen.** `shop.ts` prints the text game's screens (`shop.out`): `Stunt Mat, 30 gold: ` and
  `The Tally Stick, 30 gold: ` at the shop, `The Biscuit Tin: ` on a reward screen. A player buys a trophy blind.
- **Cause.** Core renders a relic's words from its passives alone (`packages/core/src/observe.ts` `relicView`, line
  1148, `relicText`), and the trophies carry no passives: the modules read them by id. Their words are in
  `content/relics.ts` (`TROPHIES[k].says`) and nothing reads them. Ask `T4-relic-words` (to harness) is open. Round 2
  built ask `T4-hero-health`'s member in core, which is the gameplay lane's path; this one can be built the same way.

### 5. No run buys a trophy, so prize money still buys little (worst 2)

- **Rows.** LN81 (a card whose worth is a resource is sound when the resource buys something). Round 2 opened the
  trophies at the hatch for this cause.
- **Seen.** `runs.ts` (the starter, the reference player's run policy, 10 dev seeds, hard and regular, `runs.out`): 17
  of 20 runs won; prize money gained 25 to 52 a run; trophies bought 0 of 20 runs; 28 left unspent at the end of a run
  on average. A trophy costs 30, 50 or 60 (`economy.relicPrice`), a common card 10.
- **Theory to test.** A trophy costs about a whole run's prize money, and with no words (finding 4) the run policy has
  nothing to score it by. Read with words shown, and with the dare deck, whose bets pay more.

### 6. The decided rules state numbers the pack no longer has (worst 2)

- **Section 3's table** gives Found You! 9, Steel Bars 10, Take Cover 9 and Never Seen Anything Like It 4 a status. The
  pack has had 12, 13, 12 and 6 since T5 r1 (F10, F11; LN37 (5)), and no "as built" note says so. A3 writes the pool
  from section 3.
- **Section 2.1's "As built (T4)"** box says no card can be aimed at a thing at its nerve (core `aimable`). Round 2's L1
  made the pen aim at any thing not behind its door.

### 7. Tally reads about a card that does nothing in the starter, not below it (worst 1)

- **Rows.** LN32 (a card that draws is worth more than a card that does nothing), LN41 (Tally's reading in the starter).
- **Seen.** `tally-draw.ts` (reference player, Act 1's eight fights, 20 dev seeds, 160 fights each): health lost a fight
  with the starter 16.39; with Day One Hundred added (quiet and does nothing on a starter's pen) 16.21; with Tally as
  built 15.94; with Tally's draw alone 15.94; with its days alone 16.22; with Read Me the Rules 14.43. Bursts: 0, 6, 36,
  37, 6, 57. The lab's -6.5 is not seen on these fights.
- **What it says.** Tally's days do nothing in the starter, as the rules say; its draw is all of it. The drawn card
  adds about one burst in five fights (30 more in 160), and nets about nothing. In the lab's starter table the five Loud 1
  cards that do nothing there (Jump Cut, Raise the Stakes, Turn It Up, The Unboxing, Crowd Barrier) read the same
  row, +3.3, which is the median; a quiet card that does nothing reads +0.0 (Day One Hundred). The median is a
  Loud-1 card, not "no card". Tally's days deck is not read here.

### 8. Under the High Ceiling the screen does not say a short pen with no bars walks out (worst 1)

- **Rule.** Promise 11 and the trophy's words: when its last bar is gone, everything in it walks out at its nerve.
- **Seen.** `ceiling-screen.ts`: with no bars up the screen says "the push will be 50 against 0 bars: it is short, so
  the door cannot be shut, what is in it keeps its move, and it rattles twice as hard". The press is `short`, then
  `walked` as the things' turn ends. Nothing on the screen says they walk out.

## What held

- **R1** (`ceiling-real.ts`): under the Ceiling a pen with no bars no longer holds the boss. Everything runs in, keeps
  its move and walks out; his health went 70, 51, 23.
- **R4** (`pleaser.ts`): Crowd Pleaser's Fright is the pen's scare. A moth at 7 of 8 takes 2, ends at 9 of 8 with 1
  panic, told as `cheered` and `panicked`.
- **R6:** I Bet I Can's face (8 bars, a bet on two, Loud 4) matches section 5 and section 3's row.
- **LN74 at Act 1's size** (finding 2's last part).
- **LN70:** the lab names no card that carries a deck. In the starter Put Up Bars reads +9.2 against the next card's
  +3.8, 2.4 times, but the bound is 1, under the line's 1.2. In random drafts Steel Bars leads at 1.5 times (bound 1.1).

## Open

- **bold.far-stronger reads the starter's work as untrusted** (band `bold.far-stronger`, ask `T5-credit-fright`). The
  gate at this head (`run/verdicts/T5.json`, 4b1fba001) reads 2.44, untrusted: "100% of the health it takes off foes is
  put on no card of the starter". The pen lowers nerve through core `loseHp` with cause `bleeding`, and the balance
  read's crediting puts that on no card. LN70's check cannot fail this game until the ask is answered.

## Done, and open

Done: round 2's fixes held against the rules (R1, R4, R6 hold; R5 opened a shop whose trophies show no words and
that no run buys from); eight findings, each with a probe and, where I found one, its cause; LN74 read at Act 1's and
the forks' grown sizes; LN32's route reading taken at both sizes beside the plain deck and each route's own unscaled
deck; Tally read in the starter.

Open: the band item above. Not done by me: Tally in its days deck, the strongest plain decks beyond the forks' one,
whole runs with route decks, and the text game played by hand.
