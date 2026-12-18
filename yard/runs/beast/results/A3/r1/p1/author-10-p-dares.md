# A3 r1 p1: author-10-p-dares, the dares and the dare's trophies

Part P-dares of the contract (`run/results/A3/r1/p1/contract.md`), stage A3 (the pool) of `beast`, round 1. Lane: the
gameplay lane of beast (branch `yard/beast/A3`), uncommitted for the stage's end. Notes:
`run/notes/A3-r1p1-author-10-p-dares.md`. Every number is the synthesis's draft number
(`run/results/A3/r1/p0/synthesis.md` 5.10 and 6, as its fixer amended it).

## 1. Done

**The seven dares** (`yard/games/beast/mechanics/cage/pool/dares.ts`), each at the skeleton's shape: the cage's `dared`
first, then the bet, then the act, its Loud last; each used up, each opening "Dare:".

| Card | Rarity | Base / better | Loud |
|---|---|---|---|
| Last to Leave | common | bet 2, bars 14 / 21 | quiet |
| Don't Flinch (new) | common | bet 2, Block 12 / 18 | quiet |
| I Bet I Can | uncommon | bet 3, every loose thing 5 / 8 Fright | 4 |
| Double Dare | uncommon | bet 2, Hype 6 / 9 | 2 |
| Bet You Can't (new, aimed) | uncommon | bet 2, a thing 14 / 21 Fright | 2 |
| Winner Takes All (new) | uncommon | bet 3, every loose thing Creeped Out 3 / 5 (P-dread's word) | 1 |
| Triple Dog Dare (new) | rare | bet 4, draw 3 / 4, put one back | 2 |

**The trophies.**

- Stunt Mat, with no first (synthesis 2, item 12): each dare's forfeit is halved, rounded down, as the dare is taken
  (`yard/games/beast/mechanics/dare/index.ts` `forfeitFor`). The once-a-fight state, its `mat` event and its two lines
  are gone. Every forfeit the screen shows, books, owes or lands is the one that lands.
- Double or Nothing: as built. It is now worded from data.
- Poker Chip: 5 bars for each dare taken, at the cage's `dared` point, told "Poker Chip: you put up 5 bars."
  (`yard/games/beast/mechanics/dare/cage-side.ts`).
- Prize Budget: each prize that takes a move draws a card, at the `prized` point, told "Prize Budget: you draw a card.".
  Its price, every dare taken forfeits 2 more health, is the dare's (`budgetPrice` in
  `yard/games/beast/mechanics/dare/tuning.ts`).
- Words from data (TT-0.3): the dare's `relicText` words the Stunt Mat and Double or Nothing. The cage half's family
  words Poker Chip and Prize Budget whole. Each states its worth a fight, and the two modules' worths add to more than
  nothing (Prize Budget's price is the dare's, below zero; its draw is the cage half's).

**The bet's words** (`betText`): "Dare: next door catches two or more. Won: 10 prize money. Lost: 7 health." That is 14
words, so Triple Dog Dare, the longest dare, says itself in 40 at both faces (`cards.words`). The step stays in the
rule `dare.step` and on the open dare's chip.

**The view** gains `next`: the forfeit a dare card played now takes and what its printed pay is multiplied by, read
from the engine's own step, for the hand to draw (ask `A3-dare-stakes`).

**Fire.** The turn search (T2, Hard, the moths, the chairs and the guards, 12 seeds each, the starter plus one dare in the
first hand) plays every dare on turn 1. Don't Flinch is played 18 times of 20, I Bet I Can 14 of 14, Triple Dog Dare 14
of 14, Bet You Can't 13 of 14, Winner Takes All 11 of 14 and Double Dare 8 of 14. Last to Leave is played 3 of 14:
on turn 1 no door can shut on two, so its forfeit is near certain, and the search keeps it for a later turn.

## 2. Tests

- `yard/games/beast/test/dare.test.ts` (45 pass). Promises 19, 20 and 21 and their breaks are kept, with their
  examples moved off the old faces (two Steel Bars hold three where I Bet I Can's bars did). New tests:
  - the Stunt Mat halves the second forfeit of a fight too, with a break that puts its cap back;
  - the order the step, the mat's half and Prize Budget's price stack in;
  - Prize Budget's price is the tuning's;
  - the view's `next` equals the stakes the next dare takes, under every mix of the three trophies;
  - no line names the Stunt Mat taking or spending a forfeit;
  - the trophies' words and worths, and `dare.check` on `budgetPrice`.
- `yard/games/beast/test/pool/dares.test.ts` (23 pass). It holds:
  - the contract's three checks, and every card of the part is this file's;
  - each dare opens with its stakes at both faces, within `cards.words`;
  - a played example of each dare at both faces through the real engine on the pack;
  - Poker Chip's bars and line, one dare and two;
  - Prize Budget's draw, and no draw on a thing whose move is gone;
  - each forfeit under the mat and the budget;
  - each trophy's words through core's `moduleRelicText`;
  - each trophy's worth.
- `yard/games/beast/test/helpers/dare-fixture.ts`: Prize Budget is among its relics.

Checks run in the lane on the joined pool:

- Pass: `mechanic.contract`, `engine.text-from-data`, `engine.player-text-words`, `engine.promise-examples`,
  `content.owner-numbers` and `mechanic.scales`.
- `content.card-words` fails on Bury the Tape alone (P-giveaway's).
- `mechanic.scales-said` fails on six Show, Volume and Dread cards. None is a dare.
- `page.look-alike` throws in the port's `useUpHand`, "card 7 is still resolving" (P-rules' and P-giveaway's).
- `tsc` on the game, the client and the client's tests: nothing of this part's. The game's three errors are
  `test/pack.test.ts` against the relics' dropped `says`.

**Art handoff**, written again in the lane (`yard/runs/beast/art-handoff.md`). Against the trunk's handoff, this
part adds:

- `card.beast_dont_flinch`, `card.beast_bet_cant`, `card.beast_winner_takes` and `card.beast_triple_dog`;
- `relic.beast_poker_chip` and `relic.beast_prize_budget`.

## 3. For the integrator: paths not mine that this part's numbers break

Each test fails because it was built on the probe's faces or on the Stunt Mat's cap. The synthesis changed both:

- `yard/games/beast/test/cards.test.ts` `EXAMPLES`:
  - I Bet I Can's example reads bars, and the card now frightens the room;
  - Don't Flinch, Bet You Can't, Winner Takes All and Triple Dog Dare have no example. Their played examples are in
    `test/pool/dares.test.ts`.
- `yard/games/beast/examples/dare.ts`: `dare-held`, `dare-empty`, `dare-after-slam`, `dare-last-fight`, `dare-three`
  and `forfeit-bars` are written on Last to Leave's 10 bars and I Bet I Can's 8. Last to Leave now puts up 14 bars and
  I Bet I Can puts up none (`test/examples.test.ts`).
- `yard/games/beast/test/end-said.test.ts`, "the dare lost in the middle of the turn says where its forfeit lands":
  Last to Leave's 14 bars now cover the cage, so no hold is offered.
- `yard/games/beast/test/words.test.ts`:
  - "the pack words every card ... opens with its stakes" matches the old clause. Now:
    `/^Dare: next door catches \w+ or more\. Won: \d+ prize money\. Lost: \d+ health\./`;
  - its break "a dare card that opens Put up 10 bars." now needs `14`.
- `yard/games/beast/test/probes-r9.test.ts` F5, "a spent Stunt Mat says so": the cap is gone. Its regression now
  lives in `test/dare.test.ts`: no line names the Stunt Mat taking or spending a forfeit.
- `yard/games/beast/mechanics/types.ts`:
  - `DareState.mat` is no longer read. `init` still writes it for the type.
  - `DareTuning` can take `budgetPrice` from `DareNumbers` (`mechanics/dare/tuning.ts`).
- `yard/games/beast/bible/plan.ts` `unfired`: Prize Budget is a boss trophy, offered once A4 writes the acts.

## 4. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The Stunt Mat halves a dare's forfeit as it is taken | Halve it as it lands, so a debt owed from before the mat was taken halves too | One number then stands everywhere: the chip, the booked forfeit, the run's debt and the hit are the same. Halving at landing needs every screen to read the run's relics again (the client's owed bar already does this wrong, ask `A3-mat-halves`) | Move the half from `forfeitFor` into `turnStart` and `landLast` |
| Rounded down: 7, 10, 13 become 3, 5, 6 | Rounded up | Tune down from strong; the words say "rounded down" | `Math.ceil` in `forfeitFor` and the words |
| Prize Budget's price comes after the mat's half | Before it, so the mat halves the price too | A price is the whole of the trophy's cost, and its words say "2 more" | Swap the two in `forfeitFor` |
| The bet's clause is 14 words, the step is off the card, and "catches" replaces "shuts on" | Keep the 23-word clause and let Triple Dog Dare say 49 words (a `content.card-words` fault), or drop its put-back (a skeleton change) | `cards.words` is 40, and Triple Dog Dare's draw, put-back, "Used up." and Loud say 26. judge-true-text 6 asked that a dare face hold within it. The check's own fix sends a rule every card follows to the rules | `betText` |
| Poker Chip's 5 and Prize Budget's 1 are constants in `cage-side.ts`; the price is the dare's tuning | Keys in `CageTuning` and `DareTuning` | A point is given no game, and types.ts is the contract's | The integrator folds them into the tunings |
| Poker Chip writes its bars itself and names itself, as Crowd Pleaser does | `kit.addBars` | A trophy names itself where it changes a number (T5 r7, S3); Deluxe Cage lifts cards, not trophies | `kit.addBars` in `cage-side.ts` |
| The view keeps `mat`, always null, and gains `next` | Drop `mat` now | The client reads `mat`, so dropping it breaks the client's typecheck | Drop it once `A3-mat-halves` lands |
| `T5-second-route` is left for the integrator | Answer or decline it here | Dares are a lean of the risk module, not a route (synthesis 8.3); the ask reads the built pool | The integrator answers it |

## 5. Asks filed

All to graphics:

- `A3-card-dont-flinch`, `A3-card-bet-cant`, `A3-card-winner-takes` and `A3-card-triple-dog`: a picture and an
  animation for each new dare.
- `A3-card-bet-i-can`: an animation for its new act.
- `A3-dare-trophies`: pictures of Poker Chip and Prize Budget.
- `A3-mat-halves`: the client's three Stunt Mat lines are false now.
- `A3-dare-stakes`: the hand draws a dare's stakes in play from the view's `next`.

## 6. Open, worst first

1. Eleven tests outside this part's paths fail on the new faces and on the Stunt Mat, and `cards.test.ts`'s coverage
   test lacks the four new dares. Section 3 lists them.
2. The client's Stunt Mat lines are false. In particular, the owed bar takes the first forfeit off a sum that is
   already halved (ask `A3-mat-halves`).
3. A dare card's face prints the base stakes. The forfeit in play moves with the step, the Stunt Mat and Prize Budget,
   and the pay doubles under Double or Nothing (ask `A3-dare-stakes`, from the view's `next`).
4. Prize Budget is not offered until A4 writes the acts, so the fire census cannot fire it. It belongs in
   `plan.unfired`.

## 7. Left

- The fire census, the routes, the dud census and the pool census on the joined pool: the integrator's.
- `types.ts` and the tunings' new keys, and the section 3 tests and examples: the integrator's.
- The four new cards' and two trophies' pictures and animations: graphics' (asks above).

## 8. Late notes

131 rows (LN6 to LN416, S1-Q1, S1-Q2), read at the start, at each append to the notes and before this report. No
row came while this seat worked.

- Taken here:
  - LN10: the dares are challenge formats, Last to Leave, I Bet I Can, Triple Dog Dare and Bet You Can't, each a
    format's name.
  - LN12, LN412: no real name is used.
  - LN176, LN183, LN247: four new dares and two new trophies, acting on the bars, Block, Fright, Hype and Creeped Out.
  - LN248, LN249: promise 19's nine fights and the empty or short Slam the Door still pass.
  - LN354: the dare's count claims are kept.
  - LN172, LN174: the cage half keeps no count.
  - LN152, LN154, LN180: the dare adds no wait; the halved forfeit still costs.
  - B1.4: Stunt Mat, Double or Nothing, Poker Chip and Prize Budget.
- Every other row belongs to another stage or another part. The result lists each one.
