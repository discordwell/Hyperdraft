# T5 r4 p0: looker-rules

Stage T5 (probes) of `beast`, round 4, the look through the rules and the owner's rows. I read the decided rules
(`docs/yard/beast/mechanic/synthesis.md`), the plan's promises (`bible/plan.ts`), the pack and the pen's leaf in the
gameplay lane (`yard-trunk-lanes/harness`, branch `yard/beast/T5`, head `ba1375752`, nothing uncommitted), and held
round 3's fixes and LN42's round against them. I trusted no builder's test: each finding was seen on the real pack with
a probe of my own. The probes and their outputs are in my scratch folder,
`yard-trunk-lanes/beast/scratch/T5/r4/p0/looker-rules/`. Each runs as `node <file> <args>` from there, under the
worker lock, on dev seeds, on hard, from full health. `decks.ts <act> <seeds> <set.json> [decks] [bps] [wide|plays]`
plays the eight measured fights; `set17.json`, `set24.json` and `set11.json` hold the decks named below. "Wide" is the
reference player's turn search with a beam of 40 and 600 nodes (its defaults are 10 and 120).

Five findings for the fixer, worst first. One item is the band check's own fault and is under "Open".

## Findings

### 1. No route deck gives anything the strongest plain decks do not (worst 3)

- **Rows.** LN42 (this round's work: read the route decks a strong player builds against the strongest plain decks
  of their size, and retune until each route gives something those decks do not), LN37 (3), LN32, LN13; section 7.1
  ("what a route gives that plain cards do not").
- **Seen at Act 2's size**, decks of seventeen, 20 dev seeds (160 fights, the boss 20 times). A row is fights won,
  bosses won and health lost a fight (a loss counts 70). Every deck is the starter's ten and the seven finds named. `r17a.out`, `r17b.out`,
  `r17w*.out`.

  | Deck | Its seven finds | Reference player | Wide |
  |---|---|---|---|
  | Strongest plain: draw | Found You!, Steel Bars ×2, Take Cover, Read Me the Rules ×2, Hold the Door | 159, 20, 9.90 | 160, 20, 9.51 |
  | Strongest plain: steel | Found You! ×2, Steel Bars ×3, Take Cover, Read Me the Rules | 158, 19, 9.90 | 158, 19, 9.61 |
  | The forks' plain | Surprise!, Put Up Bars, Duck, Found You!, Steel Bars, Take Cover, Lean on It | 145, 5, 12.81 | 150, 10, 12.69 |
  | Pot, the forks' | Raise the Stakes ×2, You Haven't Heard the Prize!, A Prize ×2, Steel Bars, Take Cover | 151, 14, 14.54 | 156, 16, 12.44 |
  | Pot, built (`pot-a`) | Raise the Stakes, You Haven't Heard the Prize!, A Prize ×2, Steel Bars ×2, Read Me the Rules | 158, 19, 15.42 | |
  | Pot (`pot-b`) | Raise the Stakes ×2, You Haven't Heard the Prize!, A Prize ×2, Steel Bars, Read Me the Rules | 151, 13, 16.61 | |
  | Days, the forks' | Jump Cut ×2, Day One Hundred, A Week Goes By ×2, Steel Bars, Take Cover | 156, 16, 15.64 | 157, 17, 14.93 |
  | Days, built (`days-b`) | Jump Cut, Day One Hundred, A Week Goes By ×2, Steel Bars, Take Cover, Read Me the Rules | 158, 19, 11.30 | 158, 19, 10.52 |
  | Days (`days-a`) | Jump Cut, Day One Hundred, A Week Goes By ×2, Steel Bars ×2, Read Me the Rules | 156, 16, 18.23 | |
  | Hype, the forks' | Megaphone, The Unboxing, Crowd Barrier, Wait For It ×2, Steel Bars, Take Cover | 154, 14, 13.51 | 155, 15, 13.03 |
  | Hype (`hype-a`) | Megaphone, The Unboxing, Crowd Barrier, Wait For It ×2, Steel Bars, Read Me the Rules | 146, 11, 17.92 | 146, 12, 17.65 |
  | Hype (`hype-b`) | Megaphone, The Unboxing, Crowd Barrier, Wait For It, Steel Bars ×2, Read Me the Rules | 145, 6, 19.41 | |

- **Seen at Act 3's size.** Decks of seventeen, an act behind (7.2's second table), 12 dev seeds (96 fights,
  `r17at3.out`): the boss is beaten 0 of 12 times by every deck but the forks' pot (3 of 12). Health lost a fight:
  steel 18.42, draw 18.66, plain 20.75, Hype 22.66, pot 24.97, pot built 26.27, Hype built 26.67, days 28.83, days
  built 32.25. Decks of twenty-four (`r24.out`): every deck wins 94 to 96 of 96 and the boss 10 to 12 of 12; health lost
  a fight steel 2.94, Hype built 3.28, plain 3.73, pot built 4.09, days built 4.59, pot 5.03, Hype 5.82, days 6.03
  (the built decks there are the route's five with three Steel Bars, two Read Me the Rules, Found You!, two Take
  Cover and Hold the Door).
- **What it says.** At Act 2's size the best pot and days decks a strong player builds come level with the strongest
  plain decks on fights and bosses, and lose 1.4 to 5.5 more health a fight. Hype is best as the forks build it and
  worse with Steel Bars or Read Me the Rules at seventeen cards. At Act 3's size no route deck reaches what plain decks
  do not: with seventeen cards only the forks' pot beats the boss, 3 times in 12, and with twenty-four every deck does,
  the built Hype deck nearest the steel deck (3.28 against 2.94 a fight). Section 7.1's line "each breaks the game a little when arranged" is not seen anywhere in the eight fights.
- **Theories, each tested.**
  1. *The forks' route decks are built badly.* Partly true. Swapping in the strongest plain decks' cards lifts the pot
     and days decks to the strongest plain decks' fights and bosses, never their health. It lowers Hype.
  2. *A route pays at a height Act 2's fights do not reach.* Disproved. At Act 3's size, decks of seventeen, no route
     deck beats the boss but the forks' pot (3 of 12), and every route deck loses more health than steel or plain.
  3. *The reference search reads an arranged deck worse than a plain one.* Partly true. The wide search lifts the forks'
     pot by 2.1 health a fight, its days and Hype decks by 0.7 and 0.5, and the steel deck by 0.3. The pot stays 2.8
     under steel, and the built days deck, the nearest, 0.9.
- **Cause, as far as I traced it.** A route's count starts at zero each fight, is fed by two adders and doubled by at
  most two cards, and does not grow with the act. The things grow three and four times. `trace-pot3.out` (the boss at
  Act 3's size): the pot reaches 30 to 37 by turn 4, his nerve is 272, so it never covers his gap and lures the moths
  instead, and he kills the Beast on turn 5. `trace-days3.out`: the day cards are played on turns 1 and 2 with nobody
  behind the door, which chalks nothing; the first thing is held on turn 3, the days stand at 0 or 1, and he kills the
  Beast on turn 4 (health 70, 53, 25, 10, 0). A plain card does its work on the turn it is played. The one place a
  route paid in round 3 was the boss at Act 2's size, and the strongest plain decks now beat him 19 or 20 times in 20
  with three Steel Bars or a draw. LN42 forbids a cap on a plain card, so the route's count is what must reach the
  height: a count that grows with what it faces, or a payoff a plain deck cannot buy at any size.
- **What the fixer must take.** LN42's own work. Read the routes with the wide player beside the reference player
  (theory 3, and finding 3), and read each route's built deck, not only the forks' deck.

### 2. The leaf prices owning a day card or a held-door card, so the player holds a door a person would shut (worst 3)

- **Rows.** LN90 (the harness's players make the plain play; a measure by a player who misses it is not trusted),
  LN37 (2) (any card played worse than no card is mended before a route is read), LN32 (a card that draws is worth
  more than a card that does nothing), LN79, LN88.
- **Seen.** `r11.out`, Act 1's size, 20 dev seeds (160 fights). The starter with one card added, against the starter
  with Day One Hundred (quiet, and with no days it does nothing: a dead card) on the same shuffles:

  | The eleventh card | Fights won | Bosses | Health lost a fight |
  |---|---|---|---|
  | Day One Hundred (dead) | 150 | 10 | 15.60 |
  | Head Count (draws for each thing in the pen) | 143 | 5 | 16.36 |
  | Everybody Back In | 140 | 0 | 15.97 |
  | Jump Cut | 142 | 2 | 14.69 |
  | Found You! | 151 | 11 | 14.49 |

  Head Count reads below a dead card on all three counts, Everybody Back In and Jump Cut on fights and bosses.
- **How to see it.** `pair-trace.ts 1 boss pile_in` and `pair-trace.ts 1 boss jump_cut` (dev seed 1000003, the boss
  fight). On turn 2 both moths run in. With the dead card the player shuts them and wins with 11 health. With
  Everybody Back In or Jump Cut in the deck the player holds them with the Counting Man loose, keeps them three or four
  turns (it never plays Everybody Back In; Jump Cut doubles 4 days to 8 and 12 to 24), shuts at last on turn 5 or 6
  and throws 26 or 34 bars down the stair, and dies on turn 7.
- **Cause.** `mechanics/pen/value.ts` adds `HELD_CARD × deck.heldCards` for each held thing (line 200) and
  `HOLD_PRICE × deck.dayAdd` for holding at all (line 201), counted over every card the deck owns (`deckOf`, lines
  93 to 97), and Jump Cut counts as both a day reader and a day adder, so one Jump Cut with no other day card meets
  "a deck that also reads days" and prices each day at 0.13 (line 266). The leaf pays for owning the card, not for
  what it can do in this fight.
- **The cause, tested.** `value.var.ts` is the lane's `value.ts` with the two prices read from the environment; at
  the lane's numbers it reproduces the lane exactly (dead 150, 10, 15.60; Head Count 143, 5, 16.36). With both at 0
  (`r11-var0.out`): Head Count 150, 12, 15.84; Jump Cut 151, 11, 14.20; Everybody Back In 146, 6, 15.64. The days
  decks of seventeen at Act 2's size barely move (`r17-var0.out`: 15.64 to 15.41; the built one 11.30 to 11.23), so the
  price misleads the player where the card has no partners: the starter, a plain deck, the lab's starter reading, and
  a run that drafts a scaler before its partners. Everybody Back In keeps a smaller gap (6 bosses against 10) from its
  own play.

### 3. LN42's premise holds, and the search is short for the plain deck too (worst 2)

- **Rows.** LN42 (the pot deck's bursts are the search's fault, filed as an ask to the harness with the seeds), LN90.
- **Seen.** `beam.ts 20 pot 2 40 600` (`beam-pot2.out`), the forks' pot deck at Act 2's size on the same shuffles:
  the reference player bursts in 4 fights, 40 bursts in all, losing 3; the wide player in 2 fights, 2 bursts, losing
  none of them. Fights won 151 to 156, bosses 14 to 16, health lost a fight 14.54 to 12.44.
- **The seeds** (reference bursts, then wide): Hall Monitor, dev seed 1000038: 5, lost; 0, won. The Thing with a
  Thousand Eyes, dev seed 1000059: 6, lost; 1, won. The same, dev seed 1000115: 8, lost; 0, won. Drain, dev seed
  1000129: 21, won; 0, won. One fight burst under the wide player alone. The fight's seed is
  `mix(seed, mixString(case), mixString("cards-17"))`, as the forks pair them.
- **And beyond the pot.** The wide search also lifts the forks' plain deck from 145 to 150 fights and from 5 to 10
  bosses (`r17w.out`), and the steel deck by 0.3 health a fight. The reference search's shortfall at the boss is every
  deck's, so the ask should name the plain deck's boss as well, and the route reading should not rest on the
  reference player alone (finding 1, theory 3).

### 4. A card that draws leads the player into a burst at every press (worst 2)

- **Rows.** LN90, LN32, LN86.
- **Seen.** `r11.out`: with Read Me the Rules the starter bursts 0.23 times a fight, with Tally 0.26, with the dead
  card 0. Tally wins 143 fights against the dead card's 150, losing 13 the dead card wins; Read Me wins 150 and loses 6
  the dead card wins. On health both still beat it (14.67 and 11.37 against 15.60), so LN32 holds on health and fails
  on fights for Tally.
- **How to see it.** `pair-trace.ts 1 drain read_rules` (dev seed 1000024): on turn 1 the line puts both Drain Hands
  at 9 of 10 and shuts the moth, taking 8 bars down the stair; every loud card after sends both in (push 14) against
  at most 12 bars, the pen bursts at every press from turn 4, and he dies on turn 10. `pair-trace.ts 1 monitor tally`
  (dev seed 1000010): on turn 4 the player sends the Hall Monitor in with three Surprise! while the guard is held, 28
  bars against a push of 32, plays Tally last, bursts, bursts at every press after, and dies on turn 6. The dead deck
  shuts the guard first and builds again for the Monitor.
- **Theories, each tested.** *The search bets the press on the card a draw brings:* disproved. With 12 chance samples
  in place of 3 (`r11-chance.out`) Tally bursts 0.24 and Read Me 0.35; with the wide search (`r11-wide.out`) 0.49 and
  0.43, worse. A wider search finds more of these lines and keeps them, so the leaf, not the search, ranks them high.
  *The leaf meets each loose thing's coming push alone:* partly true. Its "frightened before the pen" term
  (`value.ts` lines 239 to 247) takes the worst single thing, while one loud card brings every thing near its nerve
  in at once. With a joint term added (`value.var.ts`, `JOINT=1`, `r11-joint.out`) Read Me's bursts halve (0.23 to
  0.11) and Found You! lifts (151 to 156 fights, 11 to 16 bosses); Tally's do not (0.33). Tally's cause is not found.

### 5. The rules still say each route breaks the game at Act 3's size, which the pack does not do (worst 2)

- **Rule.** Section 7.1: "Each breaks the game a little when arranged. The pot makes a boss walk into no bars at all."
  Section 7.2 and "On one page": at Act 3's size with decks of seventeen the routes beat the boss 31, 39 and 22 times
  of 40 against the plain deck's 13. Section 25, row 1b, repeats it. These are `sim.py`'s numbers; no "As built" note
  says what the pack does.
- **Seen.** Finding 1's second reading: the pack's decks of seventeen at Act 3's size beat the boss 0 of 12 times but
  the pot (3 of 12), and each route deck loses more health than the plain deck. A3 and A4 build the pool and the acts
  from these sections.

## What held

- **R1, the burst loop** (`r24.out`): the days deck of twenty-four at Act 3's size lost 1 Hall Moths fight of 12 (8
  of 20 before round 3).
- **LN74, the boss threatens** (`boss1.out` at Act 1's size, `boss2.out` at Act 2's, 20 dev seeds, eleven decks in
  all): he moves on every turn he is on the board with every deck, his damage rises from his first turn to his third,
  dips on his fourth and fifth (One, Two and Ready or Not again, each smaller than Peek's two hits) and rises again
  after. No deck won on the
  first turn. At Act 1's size the starter beats him 9 of 20 times and the starter with three plain finds 20 of 20; at
  Act 2's the forks' decks 9 to 16 of 20; the strongest plain decks 19 and 20 of 20. Section 10.4's "As built" numbers
  match. At Act 3's size with decks of twenty-four he still takes 21 health off the plain deck.
- **R4, the trophies' words** (`shop.out`): the shop shows "Stunt Mat, 30 gold: The first forfeit each fight costs
  nothing." and the Tally Stick's words; a reward shows the Biscuit Tin's.
- **LN32, the player who plays every card loses** (`r17p.out`, Act 2's size): plain 0 of 160, Hype 1, pot 19, days
  34, the strongest plain decks 53 and 30, the built pot 55. The most is 34%, under section 7.2's 40.3%.
- **LN70:** the lab names no card that carries a deck (Steel Bars 1.3 times the next in the starter, bound 0.6; 1.3
  in random drafts, bound 1.1). Its starter reading is untrusted (Open). Added alone to the starter (`r11.out`), Steel
  Bars wins 160 of 160 and loses 7.03 a fight against the dead card's 15.60; Read Me the Rules, the next of the cards I
  read, 11.37.

## Open

- **bold.far-stronger reads the starter's work as untrusted** (band `bold.far-stronger`, ask `T5-credit-fright`). The
  gate at this head (`run/verdicts/T5.json`, ba1375752) reads 1.3, untrusted: "100% of the health it takes off foes is
  put on no card of the starter". The ask is open, so LN70's check cannot fail this game until it is answered.

## Done, and open

Done: LN42's route reading taken independently at Act 2's and Act 3's sizes, with the forks' decks, decks a strong
player would build and the strongest plain decks, under the reference player and a wider search, with three theories
tested and the routes' counts traced; LN42's premise for the pot deck's bursts tested and its seeds given; the leaf's
price for owning a card found and tested as the cause of three cards reading below a dead card; draw cards' bursts
traced with two theories tested; LN74 read at Act 1's and Act 2's sizes; round 3's R1 and R4 held.

Open: the band item above. Not done by me: the dud census for every pool card in the decks it is meant for (I read
twelve cards in the starter only), Tally's burst cause, and whole runs with route decks.
