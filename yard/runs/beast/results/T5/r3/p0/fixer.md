# T5 r3 p0: fixer

Stage T5 (probes) of `beast`, round 3, a look-fix round. I fixed the three lookers' findings at their causes, worst
first, each with a theory written and tested (LN85, LN86), read every route beside the strongest plain decks of its size
and beside its own deck with the scalers swapped back (LN37, LN41), read Tally in the starter and beside the days deck,
and filed the chassis lines and the later stages' content as asks (LN41). All work is in the gameplay lane
(`yard-trunk-lanes/harness`, branch `yard/beast/T5`), uncommitted, on `4b1fba001`. Probes and outputs are in my scratch
folder (`yard-trunk-lanes/beast/scratch/T5/r3/p0/fixer/`); the `*.ts` there run as `node <file> [args]`, under the
worker lock, on dev seeds, hard.

Tests: every fast test of the lane passes (288 files, 4,792 tests, 2 expected fail; `fast-2.txt`). `tsc` is clean for
core, protocol, sim, players, wiki and the game. The regression tests are in `games/beast/test/probes-r3.test.ts`
(19 tests); each fails with its fixed file put back to `4b1fba001` (`swap.sh`, outputs in `swap/`).

## The gate

`pnpm yard check --stage T5 --game beast` in the lane with this work (`gate.txt`; verdict in the game's scratch,
`checks/beast/verdicts/T5.json`): `bold.far-stronger` reads **untrusted** at 1.3, for round 2's cause: no card of the
starter is credited with any of its work (open item 1, ask `T5-credit-fright`). On the measure itself no card carries a
deck: in the starter Steel Bars leads at 1.3 times the next (bound 0.6), in random drafts at 1.3 (bound 1.1). Tally
reads -4.4 in the starter (-6.5 at round 2), the median there a card that adds +3.1. The gate again wrote its measure
into the lane's `yard/runs/beast/lab/`; I moved it to my scratch (`gate-lab/`) and put the tracked files back from
the head (ask `T5-strength-out`, open). The beast soak test passes (4 tests).

## The findings, each fixed at its cause

| # | Worst | Cause | Fix | Test (probes-r3) |
|---|---|---|---|---|
| R1 | 3 | Not the line the looker named. The leaf counted the next turn's bars as half the deck's, though the draw pile says what the next hand holds, and never priced a burst at the next press of a pen that held now. In the trace (days deck of 24, Hall Moths, Act 3, seed 1000017) the scarecrow put two moths at their nerve as turn 4 began, and the 25 bars left to draw were loud cards that add panic to things at their nerve. A second cause: a thing the scarecrow brings within the pot's reach was read as staying loose | `value.ts`: `barsNext` reads the next hand's bars from the draw pile, net of the panic its noise adds; a burst at the next press is priced, as the fight when it loops; `coming` runs the press's own run on the board the scarecrow leaves, the pot included | "R1 ..." (three) |
| R2 | 3 | The Counting Man's count adds its step to every hit after it, so what it adds grows with the square of a fight's length, and a fight at Act 2's size lasts about twice Act 1's turns. With round 2's base and no count, the plain deck of seventeen beat him 14 of 20 at Act 2; with a count of 1, 3; of 3, 0 | Moves 14, 17, 8 twice and 13, counting 2 a move (`content/things.ts`) | "R2 ..."; `pack.test.ts` pins; F3's sample 6 seeds to 20 |
| R3 | 3 | Read in full below. The days route's count never rose: the leaf called a pen unsafe beside the biggest loose thing, the Counting Man at Fright 19 of 225, so every moth behind the door was a fifth less than caught and was shut at once (LN90) | `value.ts`: only a thing a turn can bring to its nerve (the deck's noise and aimed Fright, and the scarecrow) makes a held door unsafe | "R3 ..."; `value.test.ts` moves the eyes within reach |
| R4 | 3 | core rendered a relic's words from its passives alone (ask T4-relic-words) | core `RelicDef.says`, read by `relicText` before the passives; every trophy carries its words. Built in core, a gameplay lane path, as round 2 built T4-hero-health's member | "R4 ..." |
| R5 | 2 | The run policy prices a relic by its passives alone (`sim/policy.ts` `relicFeatures`); a trophy has none, so it scores 0 and is never bought (0 in 20 runs, 12 to 45 prize money left) | Ask `T5-relic-value` (open) | none: waits on the ask |
| R6 | 2 | The synthesis kept round 3's numbers | "As built" notes in synthesis 2.1, 3 and 10.4 | none (text) |
| R7 | 1 | Read below (Tally) | none needed | none |
| R8 | 1 | The press line never said a short pen walks out | The line says the rattle takes the last bar and everything walks out | "R8 ..." |
| S15, N4 | 2 | The scarecrow frightened with no event and no forecast | Event `scared` before the Fright; "At the start of next turn, if the door is held, every loose thing takes 1 Fright from what is in the pen." | "S15 and N4 ..." |
| S7 | 2 | protocol `whyNot` matched a card only by "Name #uid" | A card typed by its name alone is played when one copy is in hand; two copies are named with their numbers; an aimed card asks for its target; a target on an untargeted card is refused | "S7 ..." |
| N2 | 3 | Indoor Voice zeroed the first card's noise with no event, and the screen said nothing until a card was played | Event `hushed`; "This turn: Indoor Voice makes your first card quiet, and your last one louder." | "N2 ..." |
| N1, N8 | 3 | No screen said a burst keeps Fright, or why shut left the list | "it bursts, so the door cannot be shut", and a note: what bursts out runs straight back in, against no bars | "N1 and N8 ..." |
| N3, S17 | 2 | `whereLine` credited any Fright at the press to "the chain"; the row mixed two moments | The line names Indoor Voice's last card or the others running in; a runner's push follows its run ("runs in at the press at Fright 8, once Indoor Voice's last card has frightened it, pushing 6"); a loose thing shows its Fright at the press | "N3 and S17 ..." |
| N5 | 2 | The pot and Hype showed only above 0 | Shown at 0 once the deck holds a card that names them; the reward screen's half is ask `T5-offer-gloss` | "N5 ..." |
| N6 | 2 | A hider found pushed `pen.found` with no event | Event `found` ("Office Chair is found, and its intent shows."), and a note under a hidden intent | "N6 ..." |
| S18 | 1 | Chalk was told by its days alone under count-up | The Door line and the chalk say the bars the days make | "S18 ..." |
| S19 | 1 | A lock emitted `locked` and `shut`; the Door line read "at 100" past 100 | A lock is `locked` alone (the dare hears it as a shut); past the hundred the Door line says it locks at the press | "S19 ..."; `press.test.ts` |
| S20 | 1 | The Stunt Mat's line showed while the mat was unspent | Only while a dare is open or a forfeit due | "S20 ..." |
| S13, N10 | 1 | Riled ticked at its side's end; the draw list joined "Hello, Everybody!" with commas; dare cards said "my next turn" | Riled never ticks (the pen takes it off whole); semicolons when a drawn name holds a comma (the first game's names hold none, its digest is unmoved); "by the end of next turn" | "S13 and N10 ...", "S13: a drawn card ..."; `dare.test.ts` |
| S14 | 1 | The forfeit was told twice ("lands: 10 health", then "You take 10") | The dare's line is "The forfeit lands." | `dare.test.ts` |

## Theories, each tested (LN85, LN86)

- **R1, the burst loop.** Theory: the leaf did not see a burst coming at the next press. Traced: on turn 3 the pen held
  one moth behind 57 bars with two at 31 of 32; the scarecrow brought both to their nerve, and the hand to come held
  loud bars only. Mended, the same seed shuts on turn 3, waits behind quiet bars and catches both on turn 10, losing
  nothing. The days deck of 24 at Act 3's size burst 0.24 times a fight and lost 8 of 20 Hall Moths fights; now 0.03 and
  1. The pot deck of 17 bursts in 4 of its 140 ordinary fights (3 lost) where the old leaf burst in 2 (`find-burst.ts`):
  the pot brings a thing into a pen the hand cannot yet hold, and the turn search's beam drops the lines that put the
  bars up first, whose leaves look bursting until their last card (open item 3).
- **R2, the boss.** Above. Act 1's size, hard, 20 dev seeds: the starter and three plain finds beat him 19 times,
  losing 16.5 health (round 2: 20, losing 32); a deck of 17 is hurt in 14 of 20; the starter alone wins 8 of 20, losing
  61 (round 2: 0). Act 2's size:
  plain 5, pot 14, days 16, Hype 14 of 20 (round 2: 0, 1, 0, 0). He moves every turn from the first, and each move of
  his first round lands no softer than his first once he is Shaken (round 2's L2 test still holds). Heavier openers
  (20 or 22 first) dropped Act 2 to 0 to 2 for plain and Hype.
- **R3, the days route.** Theory 1: its scalers read a count that rarely rises. Tested (`usage.ts`, days deck of 17, Act
  2, 80 fights): Jump Cut played 365 times, 315 to no effect; A Week Goes By 396 times, 318 chalking nothing; Day One
  Hundred played 19 times and left in hand 230. Theory 2: the player does not value a held door enough. Disproved:
  tripling the leaf's price of a held door with day cards, or a day's worth, read no better (19.59 and 17.63 health lost
  a fight against 17.89). Theory 3: the player shuts every moth at once because a far-off boss makes the pen "unsafe".
  Traced: days 0 all fight, each moth shut the turn it ran in. Mended (above): the same fight holds both moths, chalks 97
  days, and Day One Hundred lands 97 on the boss; the days deck beats him 16 of 20 (0 before). Retunes tried and not
  taken: Day One Hundred +4 (16.10 against 17.89 before theory 3's mend), Jump Cut quiet (no change), Jump Cut on any
  pen (no change).
- **R5, trophies.** Read in the code (above); whole runs buy none. What a trophy is worth waits on ask `T5-relic-value`.
- **R7, Tally.** Below.

## The routes (LN32, LN37, LN41)

The reference player, hard, the eight fights from full health, dev seeds, decks of one size paired on the same shuffles
(`decks.ts`, `routeset.ts`; `final17.out`, `final24.out`). "Unscaled" is the route's deck with its three scalers put
back to the plain cards they replaced. The strongest plain decks are the best two of four tried at Act 2's size
(`plains.out`): "draw" (Found You!, two Steel Bars, Take Cover, two Read Me the Rules, Hold the Door) and "steel"
(two Found You!, three Steel Bars, Take Cover, Read Me the Rules), and the same picks doubled at Act 3's.

At Act 2's size, decks of seventeen, 20 seeds (160 fights; won, health lost a fight with a loss counted 70, the boss
won):

| Deck | Won | Lost a fight | Boss | Unscaled: won | Lost a fight | Boss |
|---|---|---|---|---|---|---|
| The forks' plain | 145 | 12.81 | 5 | | | |
| Strongest plain: draw | 159 | 9.90 | 20 | | | |
| Strongest plain: steel | 158 | 9.90 | 19 | | | |
| Pot | 151 | 14.54 | 14 | 142 | 14.44 | 3 |
| Days | 156 | 15.64 | 16 | 140 | 13.34 | 0 |
| Hype | 154 | 13.51 | 14 | 140 | 13.73 | 0 |

At Act 3's size, decks of twenty-four, 12 seeds (96 fights): every deck wins 94 to 96 and the boss 10 to 12 of 12.
Health lost a fight: plain 3.73, steel 2.94, draw 6.15; pot 5.03 (unscaled 5.51), days 6.03 (4.10), Hype 5.82 (4.01).

What each route gives that plain cards do not, read here: at Act 2's size, the boss. Each route's three scalers turn
a deck that never beats him (0 to 3 of 20 unscaled) into one that beats him 14 to 16 times, the count each reads
meeting his nerve (the pot's prize, the days' Day One Hundred landing 97 at once, Hype's aimed Fright). In the
ordinary fights the scalers buy nothing: the route decks lose as much or more health there. Against the strongest plain
decks no route deck wins: they beat the boss as often, with Steel Bars and Read Me the Rules, and lose 4 to 6 less
health a fight. At Act 3's size the boss falls to every deck, and the scalers cost a little health. So LN32 holds
against the forks' plain deck by fights won and fails against the strongest plain decks (open item 2). No route was
read down for more copies of its own cards (LN75): every comparison is at one size, on the same shuffles.

## Tally (LN32, LN41)

In the starter (Act 1's eight fights, 160 fights, hard; `tally-a.out`): the starter loses 16.03 health a fight; with a
dead card (Day One Hundred, no days) 15.02; with Tally 14.74, its draw all of it (draw alone 14.74, days alone 15.03);
with Read Me the Rules 12.80. A card that draws is worth more than one that does nothing. The lab's -6.5 reads Tally
against a median card that is a Loud-1 card, not against no card (looker-rules finding 7). Beside the days deck, in
place of its Take Cover: the days deck loses 23.18 a fight (15.64 as built): Take Cover is the Block a deck that
holds a door needs while the room hits. In place of a Surprise! (`tally-days.out`): 14.46 a fight and the boss 19 of 20, against
15.64 and 16 with the Surprise!; a Duck there reads 12.74, Read Me the Rules 11.00. In its own deck Tally lifts the deck
over a fourth Surprise!, and a card of Block or a draw of two lifts it more.

## The forks

All seven keep T5 r1's closing, burst on stays (r2's re-read); one stays open (`hundred-days`, the owner's, as the
variant count-up). No fork changed arm this round, so the plan's promises keep their arms. The leaf's mends (R1, R3)
read the stays arm's loops at their true price; under stays the player must still bring a thing whose push passes the
bars his next hand holds to its nerve only with those bars up. Routes each arm leaves are as round 2 wrote them; the
route readings above are under the decided arms.

The strength measure (`run/lab/strength.md`) names no card that carries a deck or does the starter's work; its starter
reading is untrusted (open item 1).

## Promises the plan made that play broke

1. LN74, the boss threatens and can be felled: round 2's boss could not be felled at Act 2's size. Fixed (R2).
2. LN32, each route deck beats the plain deck of its size: it does by fights won against the forks' plain deck, not by
   health, and no route deck beats the strongest plain decks (open item 2).
3. Section 7.1, what the days route gives: its count never rose under the reference player. Fixed (R3).
4. LN81, prize money buys something: no run buys a trophy (open item 4).

## Open, worst first

1. **bold.far-stronger reads the starter's work as untrusted** (band `bold.far-stronger`; ask `T5-credit-fright`).
   The balance read credits health lost with cause "bleeding" to Bleeding, and the pen lowers nerve through core
   `loseHp` inside the card's play, so no card is credited.
2. **No route deck beats the strongest plain decks of its size.** At Act 2's size the draw and steel decks win 158 and
   159 of 160 fights, the boss 19 and 20 of 20, losing 9.9 a fight; the route decks 151 to 156, losing 13.5 to 15.6.
   Each route's scalers win the boss its unscaled deck does not, so the scalers work; what the strongest plain decks
   have and the route decks lack is Steel Bars and Read Me the Rules. Theory to test next: bars and cards are the
   scarce resources, and a route deck as the forks build it keeps one Steel Bars and no draw. A route deck with Read Me
   the Rules for its Take Cover read worse (19.5 and 21.5, before the leaf's mends), so the next round reads the route
   decks a strong player would build, and retunes the plain finds or the routes on that reading. Own; no ask.
3. **The pot deck of seventeen bursts in 4 ordinary fights of 140** (3 lost; 2 under round 2's leaf). Its cause is
   the turn search's beam (`packages/sim/src/turn-search.ts`): a line that needs three bars cards before the pen holds
   has a bursting leaf at each of its first steps, so the beam keeps the lines of Fright instead. Own; no ask.
4. **No run buys a trophy** (ask `T5-relic-value`): the run policy prices a relic by its passives alone.
5. **Chassis lines** (each an ask to `harness`, LN41): the way-in line's lower case (`T5-wayin-case`); "Clear the room"
   beside "The last of them are in" (`T5-clear-line`); "Shaken 1", "counts its Shaken 1 by then" and Riled's count
   (`T5-status-count`); a Hard fight's relic offer with no leave (`T5-trophy-leave`); a thing's name changing in a
   fight and the menu's numbers (`T5-foe-names`); one hit told two ways (`T5-hit-forms`); a close line with no speaker
   (`T5-close-speaker`); a card's count never shown in hand (`T5-card-now`); a reward naming the pot or Hype unglossed
   (`T5-offer-gloss`); the Fright told as Bleeding (`T4-fright-say`).
6. **Later content** (each an ask to `gameplay` for A4, LN41): Nan's "Take one." (`T5-nan-take`); a walked-past Hard
   room's flag (`T5-walked-hard`); Gus named before he is met (`T5-gus-early`); the Barricade's close
   (`T5-barricade-close`); a room's story naming someone its fight does not hold (`T5-room-story`).

## Lines this stage carries

- **L11**: the boss's ramp was read in seven move sets before one was taken; the days route in five answers.
- **LN70**: the gate's reading is above; no card carries a deck by the last measure.
- **LN74**: R2. He acts from his first turn and ramps for good; a strong deck may still fell him.
- **LN75**: no route was failed for more copies of its own cards, and every comparison is at one deck size.
- **LN79, LN81**: no card is called a dud here; prize money's trophies wait on `T5-relic-value`.
- **LN85, LN86**: each weak card and route has its theory written and tested (above); no round was thrown out.
- **LN88**: Day One Hundred held a place and did nothing in the days deck; it now lands its count (R3).
- **LN90**: the reference player's leaf mended three times (the next hand's bars, the scarecrow's reach, a held door
  beside a far-off thing), each a play a person sees at once, before the routes were read.
- **P17**: below.

## Late notes

LN6 to LN41 (36 rows), read at the start, at each append to my notes and before finishing. No row was added while I
worked. LN37 and LN41 are this round's: taken (the routes, Tally, S13, the chassis and later-content asks).

## Done, and open

Done: the rules looker's R1 to R4, R6 and R8 fixed at their causes; R5 caused and asked; R7 read; the screen looker's
S7, S13's own words, S15 and S17 to S20 fixed, S14 and S16 asked; the first-timer's N1 to N6, N8 and N10 fixed, N7,
N9 and N11 to N13 asked, N14 shown by the trophies' words; every route read beside the strongest plain decks and its
unscaled deck at both sizes; Tally read in the starter and beside the days deck; 15 asks filed.

Open: items 1 to 6 above.
