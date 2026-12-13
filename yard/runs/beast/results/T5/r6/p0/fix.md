# T5 r6 p0: fix

Stage T5 (probes) of `beast`, round 6, a fix round. The runner opened it because round 5's result named an ask and a
failed band on one item (the open dares). I fixed what the gate's one failing band, `content.counts-explained`, finds
in the game, split what waits on the harness into items of their own, and ran the gate again.

The work is in the gameplay lane (`yard-trunk-lanes/harness`, branch `yard/beast/T5`), uncommitted, on `47ecfbf55`.
Scratch, the gate's log and the probe scripts: `yard-trunk-lanes/beast/scratch/T5/r6/p0/fix/` (`gate.log`,
`counts0.log`, `counts1.log`, `diag-counts.ts`, `diag-order.ts`, `diag-leaf.ts`).

## The gate

I ran `pnpm yard check --stage T5 --game beast` in the lane after the last edit to the game, at `47ecfbf55916+dirty`
(32 minutes; `gate.log`, verdicts `gate-T5.json`). **Every gate check passes.** One band fails, on two faults that
wait on the harness (below). The fixes changed the content, so the gate made every lab reading again.

| Check | Verdict | Round 5's gate | Note |
|---|---|---|---|
| content.act-seams, content.board-ways, fights.harder-pays (gates) | pass | pass | |
| fights.every-fight-ends (gate) | pass | pass | 1364 fights, none that cannot end; the first-time player's 30 runs, no soft lock |
| players.wins-through (gate) | pass | pass | the measuring player wins 18 of 200 |
| content.counts-explained (band) | fail | fail | Fright and panic now pass: raised by cards in 152 and 135 fights, by the turn in none (F1). The big noise stands in 24 fights, not 59, and shows in 14 (F2; `T5-noise-order`). Open dares: 13 of 53 (`T5-count-money`) |
| content.dud-census, balance.growth-pays, content.boss-threatens (bands) | untrusted | untrusted | the measuring player is the cause, unchanged (274 of 3149 turns beaten, 8.7%) |
| bold.far-stronger, content.card-words, content.count-twice, fights.safe-wait (bands) | pass | pass | far-stronger 1.04 |
| content.player-cause, players.growth-use (advisory) | pass | pass | |

## Fixed

Each fix has a test that fails on the old code (checked by putting the old hunk back).

| # | Finding | Fix | Where | Test |
|---|---|---|---|---|
| F1 | Fright and panic were raised by the turn in one fight (seed 1000052, fight 46, the first-time player). The Stick of Chalk gave every loose thing 3 Fright at a door shut at the turn's end. Fright's sentence says "my scares and my noise". The Chalk could also take a loose thing past its nerve, and that thing stayed loose, with panic, through the things' turn (promise 3). | A door of two or more now readies the Chalk. Its Fright lands on every loose thing with his next card, before that card's noise, and the run-in follows the card. A door shut in the middle of a card waits for the card after it. The trophy says: "When a door shuts on two or more, your next card also gives every loose thing 3 Fright." The text game says the waiting Fright, and the leaf prices it as it priced the Fright at the door. | `mechanics/types.ts` `CageState.chalk`; `cage/rules.ts` `door`, `applyCardEv` `loud`; `cage/value.ts`; `cage/words.ts` `CageView.chalk`, `cageNarrate`; `content/relics.ts` | `rules.test.ts` "...a door of two or more readies The Stick of Chalk, whose Fright lands with the next card; no turn's end raises Fright"; `cards.test.ts` "Ring Light and The Stick of Chalk: a door slammed on two pays Hype, and the next card gives every loose thing the Chalk's Fright" |
| F2 | The big noise stood in 59 fights and did something in 14. It was shown in any deck that held a reader. Hello, Everybody! raised it on turns with no reader in hand, where it does nothing. | The big noise is shown only while a card in his hand reads it (Air Horn, Wall of Sound), as Last One In's pick is (round 5's F6). | `cage/words.ts` `cageView`; `cage/counts.ts` (comment) | `words.test.ts` "Hype is shown once a card in the deck reads it, the big noise while one in his hand reads it"; `counts.test.ts` "LN232: what each sentence says raises and lowers its count does so in play" |

Two more tests hold the new parts: `value.test.ts` "The Stick of Chalk ready for his next card is worth its Fright on
each loose thing", and `words.test.ts` "The Stick of Chalk's Fright waiting for his next card is said while it waits".

Suites: beast's 21 test files pass (458, and 1 expected fail), and so does its soak file. `tsc -p games/beast` is
clean. No file of core, the sim or the protocol changed.

## What the band still reads, and why

After the fixes, `content.counts-explained` reads two faults (`counts1.log`). Neither is the game's.

- **The big noise shows what it does in 14 of the 24 fights it stands in** (line 24). The counts reading plays the
  greedy player (G1, one play at a time). On the 12 runs with Air Horn and Wall of Sound in the deck, it played Air
  Horn at a big noise of 0 in 66 of 67 plays, 19 of them with Hello, Everybody! in the same hand. A person plays the
  reader after the cards it reads (LN90). At a single play, Air Horn alone (5 Fright on everything loose) outscores
  Hello alone (4), so G1 never holds it. Ask `T5-noise-order`, to the harness (the reading's player is chosen in
  `harness/checks/content/counts-read.ts`; G1 is every game's).
- **Open dares show what they do in 13 of 53 fights.** A won dare pays prize money, and the reading has no move for
  money. Only a lost dare's forfeit shows. Ask `T5-count-money` (round 5's). The move would be a new core `CountMove`,
  and the check's `MOVE_SAID` record is typed over every move, so adding one in this lane breaks the harness's types.

## The measuring player, and a finding for it

The measuring player is still the cause (the wide search beats 274 of 3149 turns, 8.7%, at this gate as at round 5's). So the census,
the growth measure and the boss reading stay untrusted, and no card moves on them. Round 5's asks stand:
`T5-end-turn-full-hand` and `T5-search-order`.

One more cause, filed as `T5-leaf-after-end`: the turn search reads every leaf after the turn's end and the things'
turn. In 142 leaves of greedy play the hand and the cage were empty every time (`diag-leaf.ts`). So the parts of
beast's leaf value that price a mid-turn state never apply: the door as the turn's end will leave it, a short door
falling a little for each bar short, the bars a hand can still use, and the big noise by the readers in hand. A line
whose first plays bring things in before its bars reads as a burst, and the beam drops it. That is the class of the
two asks above.

## The job's readings

- **Strength:** no card carries a deck (`bold.far-stronger`). Nothing to do.
- **Dud census:** untrusted. Rattle the Bars and Double Dare keep their numbers, with round 5's theories as the next
  round's data. Rattle the Bars takes every bar down on the turn the cage needs them, so it pays only on a slow line
  that piles bars. Double Dare bets on a cell of three in rooms of one to three, and its Hype needs a reader that Act
  1 decks seldom hold.
- **Player cause:** the player is the cause (above). No beam reads trusted, so no `players/search.json`.
- **Growth:** random taking beats taking none (+0.26 [+0.05, +0.47]); the reading is untrusted.
- **Boss:** the Counting Man threatens on every turn after set-up.
- **Fight ends:** no fight cannot end.
- **Forks:** all seven were settled in round 5. Neither fix moves a fork's arm.

## Late notes placed at T5

- LN37, LN250 to LN253: tuning data. It waits on a trusted player. I moved no number.
- LN41: every open item below waits on a filed ask, and none is a chassis line left as the stage's.
- LN254: `fights.safe-wait` reads it at the gate.
- LN255: round 5's F11 stands.

## Asks filed

- `T5-noise-order` (to harness): the counts reading's plain player plays a reader before the cards it reads.
- `T5-leaf-after-end` (to harness): the turn search's leaf never sees a hand or a mid-turn cage.
- `T5-growth-table` (to harness): at a gate the growth measure is made before the census, so its table arm reads the
  census of the old content ("table: none") at r5 and at r6.
- `T5-chalk-shown` (to graphics): the fight screen draws the Chalk's waiting Fright (`CageView.chalk`); the speaker's
  big noise is now null while no reader is in hand.

## Documents amended

`docs/yard/beast/mechanic/synthesis.md`: section 2.9 (the big noise is drawn while a reader is in hand) and section
3.1 (The Stick of Chalk), each made false by a fix here.

## Decisions the owner may overrule

- **The Stick of Chalk lands with his next card.** The other ways: keep it at the door and add "the turn" to the
  claims of Fright and panic, which fails every reading where no run holds the Chalk; or fire it only on a door in the
  middle of a turn, which most fights never shut. Its Fright is the same 3 on every loose thing; it now lands with a
  card, so a thing it brings to its nerve runs in after that card, as promise 3 says. To overrule: put
  `frightenLoose(s, port, ctx.t.chalk)` back in `door` (`cage/rules.ts`) and the old words in `content/relics.ts`.
- **The big noise shows while a reader is in hand.** The other ways: show it in any deck with a reader (round 5), or
  take it off the screen and show what each reader in hand would do ("Air Horn would frighten every loose thing 19").
  Either way it showed what it does in 14 fights. To overrule: `deck.has` for `hand.has` in `cageView`.
- **G1 is not changed, and no card is moved for the noise reading.** The other ways: give the greedy player one play
  of lookahead, which changes every game's plain player; or lower Air Horn's floor so a greedy player holds it, which
  moves a card on a reading whose player misses the play (LN90). To overrule: answer `T5-noise-order` either way.

## Open, worst first

| Worst | Item | Waits on |
|---|---|---|
| 2 | No route carries Act 2: the Show clears 5 acts of 40 and the Volume 0. Read again once the measuring player is trusted, and on A3's pool. | `T5-end-turn-full-hand`, `T5-search-order` |
| 2 | content.dud-census is untrusted. Rattle the Bars (-0.19) and Double Dare (-0.29) keep their numbers and their theories. | the same two asks; band `content.dud-census` |
| 2 | balance.growth-pays is untrusted. | the same two asks; band `balance.growth-pays` |
| 2 | content.boss-threatens is untrusted. | the same two asks; band `content.boss-threatens` |
| 2 | The elites are read in the lab only; no run policy buys or weighs a trophy. | `T5-relic-value` |
| 1 | Open dares show what they do in 13 of 53 fights: the counts reading has no move for money. | `T5-count-money` |
| 1 | The big noise shows what it does in 14 of 24 fights: the counts reading's player plays its readers first. | `T5-noise-order` |
| 1 | A Hundred Days is worth less than Steel Bars at a boss; the probe waits on a trusted player. | `T5-end-turn-full-hand` |
| 1 | The fight screen does not draw the Chalk's waiting Fright. The text game says it. | `T5-chalk-shown` |
| 1 | The growth measure's table arm reads the census of the old content at a gate. | `T5-growth-table` |
| 1 | beast's leaf value prices a mid-turn state the search's leaf never shows it. | `T5-leaf-after-end` |
| 1 | The shell's shop page does not draw the kept line. The text game does. | `T5-kept-page` |

## Done, and what is open

Done: the cause of the band's Fright and panic faults (F1) and the big noise shown on turns it could do nothing (F2)
are fixed, each with failing-then-passing tests. The round-5 item that named an ask and a failed band is now an item
that waits on its ask. Four asks are filed. Two sentences of the synthesis are amended. The gate is shown above.

Open: the items above. Each waits on an ask: the harness's reading of money and of a turn's order, its measuring
player, and the graphics lane's screen.
