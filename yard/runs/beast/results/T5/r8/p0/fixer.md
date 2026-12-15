# T5 r8 p0: fixer

Stage T5 (probes) of `beast`, round 8, a look-fix round. I took the three lookers' findings (looker-rules 1 to 12,
looker-screen S1 to S11, looker-first-timer F1 to F8) and the late notes placed at T5 (LN37, LN41, LN42, LN250 to
LN255, LN354). Each defect I fixed has a test that fails on the lane's head.

- Lane: `yard-trunk-lanes/harness`, branch `yard/beast/T5`, head `bd7a3607b`. The work is uncommitted.
- Scratch: `yard-trunk-lanes/beast/scratch/T5/r8/p0/fixer/`. It holds every probe, its output and `old-run.sh`, which
  runs a test file against the head's game code and puts the working copies back. `snap/` and `snap2/` are copies of
  the lane's code that the long sims ran from, so edits in the lane never reached a run under way.
- Players: unless named, "the strongest player" is the census's (`--bot p4 --policy prior --la-kinds hub --la-beam 4
  --la-samples 2 --la-horizon 0 --probes 1 --distinct 1`), 200 Hard runs an arm on dev seeds, paired by seed; "the
  reference" is the forks' (`players/forks.ts` REFERENCE), 40 dev seeds.

## The gate

I did not run the whole gate. The worker lock gave my sims two or three slots of eight all round. I ran, in the lane,
the checks the fixes could move that need no census:

| Check | Verdict on the lane |
|---|---|
| content.card-words, content.count-twice (bands) | pass |
| content.act-seams, content.board-ways, fights.harder-pays (gates) | pass |
| mechanic.scales-said, mechanic.scales, mechanic.contract (T4's gates) | pass |

The census, growth, strength, boss, fight-ends and pool readings are stale for this content. The stage's end makes them.

The beast suites pass: 22 fast files, 484 tests, and the soak file, 6 tests. `tsc -p games/beast` is clean.

One problem the base already has: content.map-made (A1's gate) finds 2 maps of 500 where a route meets 3 forks, fewer
than 4. It reads the same with Stores at one trophy or two, so it is not this round's change.

## Fixed

| # | Finding | Fix | Where | Test (`probes-r8.test.ts` unless named) |
|---|---|---|---|---|
| R2 | The cage and the dare stated no card's worth, so the run policy scored a card by the length of its list of operations (Take Cover every time, Encore never) | `cardWorth` on both modules. The cage prices each operation from its rules on the fight the pack's own numbers give (a regular thing's nerve and push; the starter's Loud, bars and big card a hand; the Tin's Hype), as `cageRelicWorth` prices a trophy. The dare prices a bet's pay against its forfeit (decision 2) | `cage/value.ts` `cageCardWorth`, `dare/index.ts` `dareCardWorth` | finding 2 |
| R1 | Party Popper drew at the first loud card of any size, so the starter's own Surprise! drew a card nearly every turn (LN139, LN297) | It draws at the first card each turn whose Loud lands at 3 or more, the Volume's big cards (decision 1) | `cage/rules.ts` `noise`, `tuning.ts` `popperLoud`/`popperNth`, `content/relics.ts`, `cage/value.ts` `popperTurns` | finding 1; `rules.test.ts` the noise |
| R5 | LN250: the Show's lead was Turn It Up's flat draw | Its draw reads Hype: "Gain 3 Hype. Draw a card for every 4 Hype." (decision 3) | `cage/cards.ts`, new card word `drawByHype` in `types.ts`, `rules.ts`, `words.ts`, `scales.ts`, `value.ts`, `bible/plan.ts` | finding 5; `cards.test.ts`, `scales.test.ts` |
| R10, S7, F4 | The pile line said "Exhausted" beside "Used up." | `words.exhaust: "Used up"` (LN356) | `content/index.ts` | S7 |
| S2 | The text game opened on the first fight: the pack stated no intro | The pack's `intro`: the bible's first two scenes as three pictures, each line by its speaker, so Ruth, the Porter and the Counting Man are named before Nan speaks of them | `content/intro.ts`, `content/index.ts` | S2 |
| S1 | A dare a held door would lose too said only that the burst loses it, and a player held to keep it | "The turn's end loses it either way: a held door shuts on too few, and a burst loses it too." | `dare/index.ts` `dareEnd` | S1 |
| S3 | A dare lost in the middle of a turn said its forfeit lands next turn, though the turn's end cleared the room | Where the door at the turn's end clears the room, a lost dare's forfeit "is owed at the next fight", or lands as the run's last fight closes | `dare/index.ts` `landsNow`, `dareNarrate` | S3 |
| S4 | Mixed Bag doubled a cell's pay and the line's reason did not add up | "..., and Mixed Bag doubles a cell of two classes or more." | `cage/index.ts` `run.close`, `words.ts` | S4 |
| S5 | Slam the Door on a short or empty cage shut nothing and said nothing | "The bars are short, so the door stays open." / "The cage is empty, so the door stays open." | `cage/rules.ts`, `words.ts` `IDLE_SAID` | S5 |
| S11 | One step said "No card in your deck reads Hype yet." twice | Said at the fight's first Hype only: with no reader, Hype never falls back to none | `words.ts` `cageSay` | S11 |
| F1 | A burst took every bar and no line said so | The forecast adds "and every bar goes", and the burst says "Every bar goes with it: 6 bars." | `cage/rules.ts` `burst`, `words.ts` | F1; `words.test.ts` (updated) |
| F3 | Peer Pressure on an empty cage, and The Unboxing at no Hype, said nothing | Each says why, as round 7's idle cards do | `cage/rules.ts` | F3 |
| F5 | "Prize: it holds a prize: it loses its next move." | The tip is "It loses its next move." | `words.ts` `MARKS` | F5 |
| F6 | A Stores room offered one trophy at no cost, which no player leaves (LN319) | A choice of two, one taken or both left | `content/map.ts`, synthesis 12.6's table | F6; `map.test.ts` (updated) |
| F7 | One card's panic on one thing was told twice in the same words | The line gives the running total: "...: panic 2." | `words.ts` `cageSay` | F7; `probes-r7.test.ts` F11 (updated) |
| F8 | "status" was a word no screen used | Never Seen Anything Like It names the four: "for each of these on it: Cornered, Spooked, Starstruck, a prize" | `words.ts`, `bible/plan.ts` `scalesSaid` | F8 |

`probes-r8.test.ts` holds 16 tests. Run against the head `bd7a3607b` with `old-run.sh`, all 16 fail.

## The readings, and what they say now

**Nan's three (finding 1, LN323).** Strongest player, each trophy forced, the cards' worths stated:

| Arm | Runs won of 200 |
|---|---|
| Party Popper as built (any loud card) | 153 |
| Party Popper at the first card of Loud 3 or more | 126 |
| Party Popper at the second such card | 104 |
| The Old Padlock | 123 |
| The Biscuit Tin | 106 |
| The Biscuit Tin at 5 Hype | 107 |

- Paired: the new Popper over the Padlock +1.5 [90%: -4.4, +7.4], over the Tin +10.0 [+4.2, +15.8]; the Padlock over the
  Tin +8.5 [+3.7, +13.3]. As built, Popper led the Padlock by +15.0 [+9.4, +20.6].
- The Tin at 5 Hype reads +0.5 [-3.5, +4.5] over the Tin at 3, so the amount is not its cause. The theory left: what a
  reader makes of Hype stops at a regular thing's nerve, so Hype past what one card can spend does nothing. I moved no
  number for it.
- Left to its own choice, the strongest player still takes Popper in 200 runs of 200: its worth reads 6.0 a fight
  against the Padlock's 1.5, though the two win alike. LN323 reads that as the player's fault or the offer's. The
  Padlock's worth is sized on the bars past one door's push at half a bar, which the forced arms say is too low. It is
  open below.

**The cards' worths (finding 2).** The same player's draft follows what a card does. Over the natural arm's 200 runs:
Take Cover is taken 71% of the times it is offered (round 7: every time), Jump Scare 97%, You Won a House! 100%, Air Horn
77%, The Unboxing 87%, Encore 18%. Trophies are now bought: the Tin 14 times, The Stick of Chalk 14, Ring Light 11. With
the worths, the starter with Popper as built won 153 runs, against the looker's 144 without them.

**LN250, the Show and the Volume** (finding 5). Fork gate's closed arm (boss-as-rooms), decks of seventeen at Act 2's
size with health carried, the reference:

| The Show's Turn It Up | Acts of 40 |
|---|---|
| As built: Hype 3, draw a card, Loud 1 | 13 |
| A Found You! in its place | 4 |
| Hype 3, no draw | 2 |
| Hype 4, no draw | 3 |
| Hype 3, draw a card, Loud 3 | 9 |
| Hype 3, a card for every 3 Hype | 18 |
| Hype 3, a card for every 4 Hype (taken) | 12 |

- The flat draw was the Show's lead. Reading Hype, the draw is paid by the Show's own count: at no Hype it draws
  nothing, and the Show keeps its 12. At every 3 Hype its own gain always draws, so it is the old card and more.
- The Volume clears 5 acts with Encore and 1 with a Found You! in its place. Encore drawing a card for every 3 points of
  big noise cleared 2. The Volume has no lead of its own to carry it, which is `T5-second-route` (A3). Encore keeps
  its face, and the trial card word was taken out again.

**LN253, Block** (finding 4). Theory, from round 7: health carries through the act, so a point of Block is a point of
the act's currency. Strongest player, each card in the starter against Buffering, a card nothing plays:

| Card in the starter | Runs won of 200 | Over Buffering, paired | Health lost a fight, health carried | Healed after every fight: runs won, health lost a fight |
|---|---|---|---|---|
| Buffering | 92 | | 8.51 | 198, 14.07 |
| Take Cover | 136 | +22.0 [+16.2, +27.8] | 6.87 | 200, 12.08 |
| Jump Scare | 128 | +18.0 [+12.4, +23.6] | 7.49 | 200, 12.88 |

- Take Cover against Jump Scare, paired: +4.0 points of runs won [-1.2, +9.2], +0.20 fights won a run [+0.02,
  +0.37], 0.61 less health lost a fight [0.26, 0.97], and 0.80 less with every fight healed [0.38, 1.21].
- What this says of the theory. A Block card's saving in a fight is about the same whether health carries or not (2.0 a
  fight healed, 1.6 carried, against Jump Scare's 1.2 and 1.0), so it is no bigger for being carried. Healed, a run is
  won with a dead card 198 times of 200, so no card can lift runs there: the act's carried health is the only way a
  fight's saving becomes runs won, for Block and for a scare alike. Take Cover's lead is the 0.6 to 0.8 health a fight
  it saves over the best plain scare, and over whole runs the two read level within the noise.
- So Block is not priced by its place alone any more than a scare is: with the cards' worths stated, Take Cover no
  longer carries the draft (taken 71% of the times offered) or the run. I moved no number. Round 5's referee read
  "17 acts of 40 with a second Take Cover" on the player round 7 replaced; `bold.far-stronger` will read it again at
  the stage's end.

**LN251, A Hundred Days at a boss** (finding 12). The Counting Man alone at Act 1's size, from 50 health (what runs
bring him), the reference, 40 dev seeds: A Hundred Days won 33, Steel Bars 35, Buffering 25. The two read level. Where
A Hundred Days falls short, the cause is where it is spent: of its 31 plays, 8 shut the boss and 23 a thing he called
in, the first thing in the cage. No number moved.

**Findings 3 and 9** (the floorless readers, Double Dare). Strongest player, the opening trophy forced in both arms:

| Opening trophy | Card | Runs won (dead card) | Over Buffering, paired: runs won | Fights won a run |
|---|---|---|---|---|
| Party Popper | The Big Reveal | 102 (90) | +6.0 [+2.0, +10.0] | +0.07 [-0.00, +0.15] |
| Party Popper | Cool Down | 101 (90) | +5.5 [+1.4, +9.6] | +0.09 [-0.01, +0.18] |
| The Biscuit Tin | The Big Reveal | 93 (73) | +10.0 [+4.8, +15.2] | +0.41 [+0.24, +0.57] |
| The Biscuit Tin | Cool Down | 111 (73) | +19.0 [+14.4, +23.6] | +0.71 [+0.57, +0.85] |
| Party Popper | Double Dare | 107 (90) | +8.5 [+2.9, +14.1] | +0.18 [+0.03, +0.33] |

- Double Dare (finding 9) pays above the census's line once the draft can see what cards do: its Hype now meets
  readers the draft takes. No number moved.
- The sign change is gone: with the cards' worths stated, both players' drafts take makers, and both readers pay over
  a dead card under either trophy. The looker's explanation holds in size: they pay what Hype at the fight's start gives
  them, so under Popper they sit at the census's line of 0.1 fights a run. Promise 17 names them a boss's floorless
  readers for A3 to floor or price, so I moved no number. The dud census at the stage's end reads them on this player.

**The forks** (finding 6). The six round 5 closed on `t2` at its defaults, read again on `players/forks.ts` as the lane
stood before the Turn It Up change (`snap/`), the reference, 40 dev seeds an arm. Outputs: `forks/*.json`.

| Fork | Arms | The measure, read again | Settled |
|---|---|---|---|
| door-price | two-a-bar, one-a-bar, no-held-door | careless acts 2, 20, 0; the reference's 28, 40, 40; no fight capped | **open** as No Holding the Door (below) |
| cell-bars | every, needed | careless acts 2, 16; the reference's health lost a won fight 13.36, 11.68 | every stands, on round 5's reasons: needed misses the direction by 14 acts |
| left | nothing, cornered-quarter, cornered-half, bite | the slow player's rise -2.60, -2.16, -1.42, -2.27; the reference's acts 28, 11, 1, 12 | nothing stands: no arm meets the direction, and every other drops the reference past the noise |
| hype-rule | named, aimed | the makers alone over the Show: 0 of 13 (0); 3 of 8 (0.375) | named stands |
| draw-back | put-back, free | draw3 over the better route: 0 of 13 (0); 14 of 20 (0.70) | put-back stands |
| push | third, half | the Show 13 and the Volume 5 over the best plain 2 (6.5, 2.5); every deck 0 at half | third stands |

- **Door-price is open.** As decided, the held door lowers the reference by 12 acts, past the noise of five. But
  with no held door the same reference never leaves a cage short (0 bursts a fight) and ends the act at 17.7 health:
  at two-a-bar it holds 0.53 doors a fight it did not need, pays 3.9 health a fight for them, and falls 12 times at
  the boss. That is the player missing a play (LN90), so the fork waits as a named variant,
  `variants/no-held-door.ts`, with `T5-held-door-search`. What settles it is in `bible/forks.json`.
- Each closed fork's re-read is written under its `settled.reread`. One fork is open, gate's closure stands.
- Hype-rule, push and draw-back read the Show with round 7's Turn It Up; with the new one the Show clears 12 of 40,
  inside the measure's noise.

## Decisions the owner may overrule

1. **Party Popper draws at the first card each turn whose Loud lands at 3 or more.** The alternatives measured: any
   loud card (153, far over the Padlock's 123) and the second such card (104, under it). To overrule, set
   `popperLoud` and `popperNth` in `cage/tuning.ts`.
2. **The cards' worths are priced from the rules on the pack's own fight**, never fitted to a census. Each operation's
   price is a line in `cage/value.ts` `opWorth`. To overrule, change a line there or the fight in `cardFight`.
3. **Turn It Up draws a card for every 4 Hype.** Every 3 read stronger (18 against 13) but is the flat draw and more.
   To overrule, set its `drawByHype` in `cage/cards.ts` to 3, or back to `draw 1`.
4. **The Biscuit Tin stays at 3 Hype.** At 5 it read the same.
5. **A Stores room offers two trophies.** One at no cost was a choice no player leaves (LN319). To overrule, set
   `relics: 1` in `content/map.ts`.
6. **The intro's lines are the bible's, all of them**, Ruth's "Morning. Same rules as always." among them, which round
   1's client had left for her own page. With it the text game names Ruth before her scene. To overrule, change the
   ranges in `content/intro.ts`.
7. **Fork door-price is open as No Holding the Door** (`variants/no-held-door.ts`). To overrule, close it on
   two-a-bar in `bible/forks.json` and remove the variant.
8. **S6 is an ask, not a game fix.** The bare form's payload is the cage's, but the echo is the text game's and core's
   `read` is given no fight. To overrule, map the bare form to `press` in `cage/index.ts` `endTurn.read`, which brings
   back round 7's S1 (a bare "End turn" bursting a cage that offered a hold).

## Asks filed

- `T5-typed-end-name` (harness): S6, a typed end turn is echoed and logged by its key ("endTurn:end").
- `T5-shop-text-ends` (harness): S8, the text game's shop does not say a buy or removal ends the visit.
- `T5-twin-numbers` (harness): S9, twins are numbered by uid ("Hall Moth 2", "Hall Moth 3", no 1).
- `T5-chassis-words` (harness): S10, "Surprise!.", "Choose a trophy:" on a leavable offer, the Read page's "upgrade"
  words, `show --all`'s "Relics:" and "Exhausted:".
- `T5-hard-route` (harness): F2, 18 of 300 maps leave no route without a Hard fight.
- `T5-held-door-search` (harness): fork door-price, the reference takes holds it does not need.

## Open, worst first

| Worst | Item | Waits on |
|---|---|---|
| 3 | The Volume has no lead of its own: 5 acts of 40 at the closed gate arm, 1 without Encore, 2 with Encore's draw read from the big noise | `T5-second-route` (A3) |
| 2 | Fork door-price is open: the reference takes held doors it does not need | `T5-held-door-search` |
| 2 | The strongest player takes Party Popper in 200 runs of 200 though the Padlock wins as often (LN323). Theory: the Padlock's worth reads only the bars it leaves standing, not the holds and bursts they spare | none: the game's |
| 2 | The Biscuit Tin wins 8.5 to 10 points of runs under the other two of Nan's three, and 5 Hype read as 3 (LN323). Theory: a reader's pay stops at one thing's nerve, so Hype past what one card spends does nothing | none: the game's; LN364 (A3) asks the opening for a longer list |
| 2 | content.counts-explained: the big noise shows in 19 of the 32 fights it stands in, against a line of 24 (LN354) | band `content.counts-explained` |
| 2 | content.dud-census, read on the round 7 player: Double Dare. This round's probe reads it paying | band `content.dud-census` |
| 2 | The Big Reveal and Cool Down sit at the census's line under Party Popper (+0.07 and +0.09 fights a run): promise 17's floorless readers, A3's to floor or price | none: A3 (synthesis 8.0) |
| 2 | Most offered cards lower the starter (LN77, LN252) | `T5-larger-deck` (A2) |
| 2 | On 18 maps of 300 every route meets a Hard fight (F2) | `T5-hard-route` |
| 1 | The boss tier of `fights.safe-wait` is unread (LN254) | `T5-wait-boss-read` |
| 1 | No check reads a trophy against its rivals | `T5-trophy-strength` |
| 1 | A typed bare "End turn" is echoed by its key (S6) | `T5-typed-end-name` |
| 1 | The text game's shop does not say a buy or a removal ends the visit (S8) | `T5-shop-text-ends` |
| 1 | Twins numbered by uid (S9) | `T5-twin-numbers` |
| 1 | The chassis's words (S10) | `T5-chassis-words` |
| 1 | The map says the boss pays a card | `T5-boss-map-pay` |
| 1 | The run line's block has no job | `T5-block-job` (A4) |
| 1 | Scalers still count kept starter cards: the big noise counts Hello, Everybody!, Double Up and Check the Locks the kept Put Up Bars (finding 11). None reads too strong today | none: the cards' pricing, A3 |
| 1 | Round 7's four small points: a prize told after the move it takes; one count told three ways; Cornered's number moves with a line that does not say why; two better faces only lower their Loud | none: kept as data, as rounds 5 and 7 kept them |

## Left

- The whole gate. The stage's end runs it; the census, growth, strength, boss, fight-ends and pool readings are stale
  for this content.
- A census of every card on the new player. I read seven cards with the opening trophy fixed.
- The forks read with the new Turn It Up. Hype-rule, push and draw-back read the Show at 13; with the new card it
  clears 12 at the closed gate arm.
- A price for Block. The theory was tested and no price was moved (LN253).

## Late notes

I read `run/late-notes.md` at the start, at each append to my notes and before finishing: 114 rows, LN6 to LN367, none
added while I worked. The rows placed at T5:

- LN37, LN42: the routes read beside plain decks (LN250's table) and weak cards read with tested causes (the Tin, A
  Hundred Days, Popper, Turn It Up).
- LN41: every chassis line is an ask to the harness, named in its open item; every item of this stage's own is done or
  open with its cause.
- LN250: done (finding 5). LN251: done (finding 12). LN253: finding 4. LN254: waits on `T5-wait-boss-read`.
- LN252: left with `T5-larger-deck` (A2) and the families' pool with A3 (LN256). LN255 stands from round 5.
- LN354: the dares' claims, the empties and the value terms stand from round 7; the big noise is the counts band's.
- LN356 (placed at T7): its words half is done here (`exhaust: "Used up"`).

## Done, and what is open

Done:

- Party Popper reshaped from a measured cause, with Nan's three read forced on six arms.
- `cardWorth` for every cage and dare card, so the measuring player drafts by what a card does.
- LN250: the Show and the Volume read without their draw cards, and Turn It Up's draw made the Show's own.
- LN251 and LN253 read with their theories tested; findings 3 and 9 read again with the trophy fixed.
- The six forks round 5 closed read again on the trusted player: five stand, door-price open as a named variant.
- 16 screen, rules and first-timer defects fixed, each with a test that fails on the head; the pack's intro.
- Six asks filed to the harness.
- The synthesis amended where these fixes made a sentence false: 2.9's big noise, 3.1's Party Popper, the Show's
  makers table and the card table's Turn It Up, the round 5 note on Turn It Up, Never Seen Anything Like It's row and
  `scalesSaid`, 12.6's Stores row, and 13.1's `cardWorth`.

Open: the items above.
