# T5 r7 p0: fixer

Stage T5 (probes) of `beast`, round 7, a look-fix round. I took the three lookers' findings (looker-rules 1 to 8,
looker-screen S1 to S11, looker-first-timer F1 to F15) and the late notes placed at T5 (LN37, LN41, LN42, LN250 to
LN255, LN354). I also read fork `gate` again on the trusted player and closed it on another arm. Each defect I fixed
has a test that fails on the lane's head.

- Lane: `yard-trunk-lanes/harness`, branch `yard/beast/T5`, on `a56ded4aa`. The work is uncommitted.
- Scratch: `yard-trunk-lanes/beast/scratch/T5/r7/p0/fixer/`. It holds the probes and their outputs. `old-run.sh` runs a
  test file against the head's game code and then puts the working copies back.

## The gate

I did not run the whole gate. The machine stood at load 60 to 156 through the round, and the worker lock gave my census
probe one slot of eight. That probe read three cards and took 43 minutes. The gate's census plays 102 arms. The stage's
end runs the gate. I ran, alone and in the lane, every check the fixes could move:

| Check | Verdict on the lane | Note |
|---|---|---|
| content.card-words, content.count-twice, bold.far-stronger (bands) | pass | |
| content.act-seams, content.board-ways, fights.harder-pays (gates) | pass | |
| content.counts-explained (band) | fail | The dares' fault is gone: their claims now say they pay. The big noise shows in 19 of the 32 fights it stands in, and the line is 24. At the head it read 15 of 31. |
| content.dud-census (band), read for the changed cards | Rattle the Bars pays; Double Dare is a dud by a hair | See the census probes below |

The beast suites pass: 21 fast files, 468 tests, and the soak file, 6 tests. `tsc -p games/beast` is clean.

## Fixed

| # | Finding | Fix | Where | Test |
|---|---|---|---|---|
| 1 | LN354: the dares' claims did not say a won dare pays money, so the counts band failed | The claims gain `{ move: "pays", when: "turn-end" }` | `mechanics/dare/index.ts` | `dare.test.ts`, the claims (updated) |
| 2 | LN354: the cage's value priced a hand and a cage the turn's end had not judged, and no leaf reads those | Three terms are gone: the door the turn's end would shut, the Fright the hand could land, and the noise and Megaphone by the readers in hand. The dare drops its half forfeit for a cage that holds the bet, which is the same class | `cage/value.ts`, `dare/index.ts` | `value.test.ts` "LN354: the value reads no card in hand..."; `dare.test.ts` "an open dare costs its forfeit whole..." |
| 3 | LN354: the push states `empties` | The push and the panic state `empties: "turn-end"`. The bars do not (decision 1) | `cage/counts.ts` | `counts.test.ts` "LN354: the push and the panic state..." |
| 4 | LN354, the big noise: it stood beside a reader the cage could not afford | Air Horn is quiet, so its Fright reaches only loose things. The noise is drawn only while a reader in hand can use it: Air Horn with a loose thing, Wall of Sound with an empty or short cage or a door that keeps bars | `cage/cards.ts`, `cage/words.ts` `noiseUsable` | `words.test.ts` Air Horn; `rules.test.ts` promise 17 |
| 5 | Dud census: Double Dare lost its bet on three in rooms of one to three | It bets on two | `cage/cards.ts` | `words.test.ts`; the census probes |
| 6 | Dud census: Rattle the Bars | Its share of the bars comes down, and every loose thing takes that much Fright, as Behind the Bars turns its share into Block | `cage/rules.ts`, `cage/words.ts` | `cards.test.ts` Rattle; promise 17 |
| 7 | looker-rules 7: promise 17 was false on four readers, and its example never played them at no count | The promise names the four (decision 3). The example plays every route reader at no count | `bible/plan.ts`, `test/rules.test.ts` | promise 17 |
| 8 | looker-rules 6: no trophy stated its worth, so the run policy scored all fifteen 0 | Each of the fifteen states its worth in health a fight, from its rule and the probe's fight | `cage/value.ts` `cageRelicWorth`, `dare/index.ts` `dareRelicWorth` | `probes-r7.test.ts` "finding 6" |
| 9 | looker-rules 1: the forks' reference was T2 at its defaults | It is the gate's trusted beam (probes, distinct), with the boss searched four turns ahead (LN293) | `players/forks.ts` | `probes-r7.test.ts` "finding 1" |
| S1 | A typed bare "End turn" burst a short cage that also offered a hold | The bare form is refused where the control offers two ends, and the refusal names both | `cage/index.ts` `BARE`, `words.ts` `REFUSED.bare` | `probes-r7.test.ts` S1; `cage.test.ts` |
| S2, F3 | A Hype total was told and no screen showed it, and the Tin's Hype was never told | With no reader in the deck, the line says "No card in your deck reads Hype yet." and gives no total. The Tin's Hype is told as the first turn starts | `rules.ts`, `words.ts` `cageSay` | S2 |
| S3 | A trophy changed a number and no line named it | The Bullhorn, Indoor Voice, Confetti Cannon, Crowd Pleaser, Ring Light, Party Popper and the Tin each name themselves where the number changes | `rules.ts`, `words.ts` | S3 |
| S4 | A hold's price was told twice, the loss first | "You hold the door." comes first, then the chassis's "You lose 6 health." | `rules.ts` `endOfTurn` | S4 |
| S5, F6 | The cage's lines dropped a twin's number once the other twin was shut in | `thingName` counts the things shut in, as core's `foeName` does | `words.ts` | S5 |
| S6 | The end of the turn did not say which dares its door would lose | Each open dare says what the door at this turn's end does to it | `dare/index.ts` `dareEnd` | S6 |
| S7, F7 | A Hard fight's trophy could not be left | `leaveRelics: "any"` | `content/index.ts` | S7 |
| S8 | A caged hider kept a hint no control can follow | In the cage, its mark says its intent stays hidden | `words.ts` | S8 |
| S9 | A card that did nothing said nothing | An `idle` line says what there is none of | `rules.ts`, `words.ts` `IDLE_SAID` | S9 |
| S11 | "cells 1, of two"; one refusal began with a capital | "1 cell, of two things". A card's refusal is lower case | `words.ts` | `words.test.ts` |
| F1 | A door took every bar and no line said so | The forecast says what bars the cell takes, and so does a line as it shuts | `rules.ts` `door`, `words.ts` | F1 |
| F2 | Cells paid prize money with no reason given | "Your cells pay 9 prize money: each pays the square of its head count." | `cage/index.ts` `run.close` | F2 |
| F5 | No line said why the hold was gone | The forecast says what holding would cost: the last of his health | `words.ts` `doorForecast` | `words.test.ts` |
| F8 | The Rest stop's "read" did not say it makes a card better | "read: make a card better" | `content/index.ts` | F8 |
| F9 | "panic" and "class" were card words no screen used | A thing's line says "panic 3" and "(class Safe)" | `words.ts` | `words.test.ts` |
| F11 | "pushes 2 harder in the cage" came before "runs into the cage" | "takes 2 Fright past its nerve: 2 panic." | `words.ts` | F11 |
| F12 | Starstruck's words said "its next hit" | "its next attack is a quarter softer" | `words.ts`, `content/statuses.ts` | `words.test.ts` |
| F15 | The burst's cost was said only after it happened | The forecast says the things get out at half their nerve, Cornered | `words.ts` | `words.test.ts` |

`probes-r7.test.ts` holds 15 tests: S1 to S9, F1, F2, F8, F11, finding 1 and finding 6. Run against the head
`a56ded4aa` with `old-run.sh`, all 15 fail. Each name gives its reason.

## The readings, and what they say now

**The census probes.** Strongest player, 200 Hard runs an arm, dev seeds, each card against a card that is never
played. They are in the scratch folder as `census-v1.md` and `census-v2.md`.

| Card | The gate at the head | Probe v1 (head, one card changed) | Probe v2 (the lane, trophy worths stated) |
|---|---|---|---|
| Double Dare | -0.16 [-0.27, -0.05], dud | bets on two: +0.16 [+0.04, +0.29], pays | -0.01 [-0.13, +0.11], dud |
| Rattle the Bars | -0.18 [-0.29, -0.06], dud | one for one: -0.45 [-0.61, -0.28], worse | half the bars into Fright: +0.08 [-0.04, +0.20], pays (runs won +9.5) |
| Air Horn | +0.81 | | quiet: +0.37 [+0.20, +0.55], pays |

- **Rattle the Bars.** Synthesis 8.3 gave its cause as its rate: twenty bars bought less Fright than one Jump Scare.
  Probe v1 refuted that: at one for one the card read worse. The cause it shows instead is that the card took every bar
  down at once. Its Fright then sent things into a cage with no bars, and the cage burst. Now it takes down half the
  bars, the other half stands for what runs in, and it pays.
- **Double Dare.** Betting on two took away its lost bets: +0.16 on the head's player. On the lane it reads level with a
  dead card, because the run policy now weighs trophies and every run takes Party Popper where it took The Biscuit Tin
  (decision 6). The theory left: its Hype 4 has no reader in the decks the census grows, since the drafter cannot see a
  card's cage words (`T5-run-blind`). It is the band round's, with this theory.
- **Air Horn.** Quiet, it lost the 2 Fright its Loud gave every loose thing in a plain deck, and it still pays.

**The routes and fork `gate`** (finding 1, LN13, LN42, LN250). Each arm ran on 40 dev seeds, at Act 2's size, with
decks of seventeen and health carried, on the lane's cards. The player is the new reference. The outputs are
`gate-r7.json`, `fork-gate-*.json` and `nodraw.json`.

| Deck | as-decided | boss-as-rooms | count-one |
|---|---|---|---|
| The Show | 6 of 40 | 13 | 15 |
| The Volume | 0 | 5 | 1 |
| The best of the seven plain decks | 0 | 2 (plain-fright) | 2 (plain-scares) |
| The best plain deck over the Show, and over the Volume (lower is better) | 0, and no route at the floor | 0.15 and 0.4 | 0.13 and 2.0 |
| The Show without Turn It Up (LN250) | 1 | | |
| The Volume without Encore | 0 | | |

- **I closed fork `gate` on boss-as-rooms.** The fork's direction asks that at least one route clear three acts in ten.
  As decided, none does. Both smaller bosses reach that floor. Of the two, boss-as-rooms leaves two routes clearing acts
  (the Show 13 and the Volume 5); count-one leaves the Show alone. Their Shows differ by 2 acts, which is under the
  measure's noise of five.
  - The routes each arm leaves: as-decided, the Show alone and under the floor; boss-as-rooms, the Show and the Volume;
    count-one, the Show alone.
  - The Show asks him to arrange Turn It Up and Hype Man ahead of The Unboxing and Crowd Barrier. The Volume asks for
    Encore and the big cards ahead of Air Horn and Wall of Sound.
  - The decision is written into `bible/forks.json` (`settled`, with the round 5 arm under `was`), `bible/plan.ts`,
    `players/sizes.ts` (the boss grows as his rooms: 1.5 and 1.7 times) and synthesis 12.5. No promise changes.
- **LN250.** The Show's lead rests on its card that draws. With Turn It Up it clears 6 acts, and without it 1.
- **The second route.** The Volume clears no act at the head's size. Synthesis 25, open item 2 says what follows from
  that: "A3 owes a second route". I filed it as `T5-second-route`, with these numbers and the theory below.
  - The big cards that make the noise also frighten everything into a cage its bars already hold.
  - So the readers have nothing left to act on: on 14 of the 34 turns the noise was drawn, its reader stayed in hand
    (`diag-noise.ts`).
- **The other six forks.** Their arms were not read again on the new reference (see Left).

**The big noise** (counts band). It shows in 19 of the 32 fights it stands in, against a line of 24. On the turns its
reader is held, the player is right to hold it:

- Duck and plain bars had already made the cage hold, so Wall of Sound's bars would go with the cell.
- Air Horn's Fright would send things into a cage its bars do not hold.

Both are the Volume's shape, and the band round takes this item with that theory.

**The other rows placed here.**

- **LN251.** In the trusted census, A Hundred Days and Steel Bars read level: +0.81 [+0.67, +0.96] and +0.84 [+0.68,
  +0.99]. Their lifts are -0.10 and -0.08. Over whole runs there is no cause left to find. No one has read the boss on
  its own.
- **LN252, LN77.** Most cards of the bars' and the crowd's families pay above a dead card. Every one of them but
  Scaffolding lowers the starter once a place's cost (+0.91) is counted. That is LN77's finding: 37 of 49 offered cards
  are worse than the starter's. The theory is that the ordinary fight lasts two to three turns at five cards a turn, so a
  fight sees about the starter's ten and a card taken displaces one of their draws. I filed `T5-larger-deck` to A2 with
  the three theories. The families' pool belongs to A3 (LN256). I moved no number for it.
- **LN253.** Take Cover is the fourth card by pay (+1.40), and Lean on It the first (+1.53). `bold.far-stronger` passes,
  at 1.04 on the head. The theory: health carries through the act, and every loose thing hits each turn of a short
  fight, so a point of Block is a point of the act's currency, priced by its place alone. There is no cap.
- **LN254.** `fights.safe-wait` passes on normal fights. Its boss tier is unread, so I filed `T5-wait-boss-tier`
  (finding 8).
- **LN255.** Round 5's F11 stands.

**The trophies.** With their worths stated, the measuring player takes Party Popper (9 a fight) from Nan's three in
every run, over The Old Padlock (1.5) and The Biscuit Tin (1.3). LN323 reads a player that always takes one offer as a
fault of the player or of the offer. LN364, placed at A3, already asks the opening to draw from a longer list.

## Decisions the owner may overrule

1. **The bars do not state `empties`.** LN354 named them with the push. An empty cage keeps its bars (promise 5), so the
   bars are not back where they began each turn whatever he did. Had they stated it, the fight-ends reading would stop
   seeing bars piled over turns and then cut by a guard, which is the undoing LN154 asks it to find. To overrule, add
   `empties: "turn-end"` to the bars' count in `cage/counts.ts`.
2. **The big noise stays a count on the screen, drawn only while a reader in hand can use it.** The other ways were to
   take it off the screen, which round 4's referee had put back, or to show what each reader in hand would do. The
   second waits on `T5-card-now`. To overrule, put `hand.has` back in place of `noiseUsable` in `cageView`.
3. **Promise 17 names the four floorless readers in place of flooring them.** Synthesis 8.0 and 17 already name them a
   boss's cards for A3 to floor or price, and each pays over a dead card in the trusted census. To overrule, give each a
   floor as The Unboxing has one, and take the exception out of the promise.
4. **Rattle the Bars takes down half the bars, as Behind the Bars does.** One for one read worse. To overrule, set the
   `rattle` case in `cage/rules.ts` back to taking every bar down.
5. **Air Horn is quiet, and Double Dare bets on two.** The looker said not to move Double Dare's number before
   `T5-run-blind` is answered, because its money reads as worth nothing. I moved its bet, not its pay, because the cause
   measured was the lost bets: on the head's player it went from -0.16 to +0.16. To overrule, put back Loud 2 or the
   bet on three in `cage/cards.ts`.
6. **The trophy worths are sized from each rule on the probe's fight** (`A_FIGHT` in `cage/value.ts`), never fitted. To
   overrule, change `A_FIGHT` or the table.
7. **Fork `gate` closes on boss-as-rooms.** The numbers are above. To overrule, set the arm back in `bible/forks.json`
   and put the boss's growth back to 20,000 and 22,000 in `players/sizes.ts`.

## Asks filed

- `T5-boss-map-pay` (harness): S10, the map promises a card at the boss that ends the run.
- `T5-used-up-pile` (harness): the pile line says "Exhausted", and the cards say "Used up".
- `T5-shop-remove-ends` (harness): a removal at the shop ends the visit, and nothing says so.
- `T5-wait-boss-tier` (harness): finding 8, the safe-wait reading's boss tier is unread.
- `T5-block-job` (gameplay, A4): F4, the run line's block has no job.
- `T5-second-route` (gameplay, A3): finding 1, the Volume clears no act.
- `T5-larger-deck` (gameplay, A2): finding 4, LN77.

## Open, worst first

| Worst | Item | Waits on |
|---|---|---|
| 3 | No second route clears Act 2 at the head's size: the Volume 0 of 40 | `T5-second-route` |
| 2 | content.counts-explained: the big noise shows in 19 of 32 fights, against a line of 24 | band `content.counts-explained` |
| 2 | content.dud-census: Double Dare reads -0.01 with the trophy worths stated | band `content.dud-census` |
| 2 | Most offered cards lower the starter (LN77, LN252) | `T5-larger-deck` |
| 2 | The measuring player's run choices are blind to beast's cards | `T5-run-blind` |
| 1 | The boss tier of `fights.safe-wait` is unread | `T5-wait-boss-tier` |
| 1 | The map says the boss pays a card | `T5-boss-map-pay` |
| 1 | The pile line says "Exhausted" | `T5-used-up-pile` |
| 1 | A removal ends the shop visit with no warning | `T5-shop-remove-ends` |
| 1 | The run line's block has no job | `T5-block-job` |
| 1 | S11, F10, F13, F14 (below) | none |

The last row covers four small points:

- A prize is told after the move it takes (S11).
- One count is told three ways: Fright, nerve and nerve left (S11, F10).
- Cornered's number moves with no event (F14).
- Slam the Door's better face only lowers its Loud (F13).

Round 5 kept these as data, since the first-timers explained them.

## Left

- The whole gate. The stage's end runs it.
- The other six forks. I read only fork `gate` again on the new reference; door-price, cell-bars, hype-rule, push, left
  and draw-back keep round 5's arms.
- A census of every card with the trophy worths. The stage's gate makes it.

## Done, and what is open

Done:

- LN354's four parts;
- the dud census's two cards, each from a cause with its test (Rattle the Bars now pays);
- 18 screen and first-timer defects, with 15 tests that fail on the head;
- promise 17 made true and its example widened;
- a worth for each of the fifteen trophies;
- the forks' reference set to the trusted player;
- fork `gate` read again on its three arms and closed on boss-as-rooms;
- LN250's test run;
- seven asks filed;
- the synthesis amended where these fixes made a sentence false: 3.2's table, the card table's Selfie, Air Horn,
  Double Dare and Rattle the Bars rows, 8.3, 8.5's Starstruck, 12.5's sizes, the run line, 13.1's `value`, and 20.2's
  row 17.

Open: the items above.
