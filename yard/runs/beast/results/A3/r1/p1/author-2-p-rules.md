# A3 r1 p1: P-rules, the probe's words and trophies as the pool changes them

Seat `author-2-p-rules`, stage A3 (the pool) of `beast`, round 1, part 1, shape `author`, part P-rules of the contract
(`run/results/A3/r1/p1/contract.md`, section 2). Lane: the gameplay lane of beast (branch `yard/beast/A3`), uncommitted
for the stage's end, beside the other nine parts' work in the same tree. Notes: `run/notes/A3-r1p1-author-2-p-rules.md`.

Every path below is under `yard/games/beast/`.

## 1. What is built

**The probe's powers and this turn's switches count their copies** (synthesis 3, the fixer's F4), in
`mechanics/cage/rules.ts`:

- B2 Make Some Noise!: a big card's landed Loud is times 1 + the copies down this fight.
- B3 Louder!: landed Loud times 2 for each copy played this turn, its own card's Loud among them.
- B4 Megaphone: an aimed card frightens its target his Hype once for each copy played this turn.
- B5 Scaffolding: each copy past the first puts up `scaffoldBars` (4) bars at a door that keeps its surplus.
- B7 Spooked: each Loud lands on a thing once more for each Spooked on it, in the cage too.
- B6 Starstruck: the port adds a stack each time (`port.ts`); the status itself never ticks and has no cap (P-marks).

**The probe's trophies lose every "first"** (synthesis 2, the fixer's F1 and F10):

- B8 Party Popper draws on every card of Loud 3 or more.
- B14 The Bullhorn lifts every card of Loud 3 or more as printed by 2, and a card aimed after one this turn by 1. Both
  lifts can land on one card, as its two sentences say.
- The Old Padlock leaves half of every door's surplus standing.
- The Padded Cage lets every burst out at three quarters of the nerve, and every burst still Corners, so a burst again
  costs more each time (B5.29-fights-end, LN152, LN154).
- The Stick of Chalk gives its Fright once for each head past the first.
- Mixed Bag pays a cell once more for each class past the first (`value.ts` `cellPay`, read by the cage's close).
- Ring Light's Hype is 2 (synthesis 6.1).

**The shares and the words** (synthesis 9 and 10):

- B12: an echo of 33 is exactly a third (`rules.ts` `shareFloor`), said "a third" (`words.ts` `shareOf`).
- TT-0.1: Louder! and Megaphone say "for the rest of this turn".
- TT-0.2: panic's sentence names both of its sources (`counts.ts`).
- TT-0.3: the cage words the probe's thirteen trophies from their numbers (`words.ts` `cageTrophyText`, read by
  `index.ts` `relicText`); P-trophies dropped every `says` from `content/relics.ts`.
- TT-0.4: Never Seen This Before's words and its rule read one list (`rules.ts` `STATUS_LIST`); the big noise's rule
  and sentence say "the cards that name it read it"; Confetti Cannon says "a card that spends all your Hype".
- 9.2: Head Count reads "heads in the cage" and says "for each head in the cage".
- The F2 floors are said with their readers ("draw a card, and 1 more for each head in the cage").
- Squeeze In's floor of bars is joined to its share of the push in one clause.
- A card that stays in hand says "Stays in your hand." (core `pocket`; synthesis 9.6).
- `cage.count` no longer says the count "never comes down" (Lose Count lowers it).
- Fright's sentence names Creeped Out's tick. Cornered's sentence and claims say a card takes it off (There, There).

**The new marks' chips in the view** (synthesis 7, TT-0.6):

- `CageThing.family` carries every family count that stands on a thing (Creeped Out, Special Guest, Jittery, On
  Camera), each with its number and the hover words its family exports.
- Spooked's chip carries its number (`ThingMark.n`), and Spooked is a count of its own (`counts.ts`, id `spooked`).
- Asks to graphics: `A3-family-chips`, `A3-spooked-count`. Each mark's glyph is its own part's ask.

**Offers and rarity** (synthesis 12.4; `content/index.ts`):

- A fight offers 55, 38 and 7 in a hundred, and a Hard room 35, 45 and 20.
- The rare pity starts at the stated odds and rises a point for each common offered (`content.rare-pity` passes).
- A boss offers rares only. Core already draws a boss's reward from rare slots; a test holds it.
- The opening is The Biscuit Tin, Old Boombox and Toolbox, three of Nan's ten (P-trophies' `NAN_THREE`), until ask
  `A3-nan-draw` lands.
- Starstruck's count is said, because it stacks.

**Other parts of this round's work:**

- The census route decks (the fixer's F8): the six route decks in `players/census.ts`, held by
  `test/census-routes.test.ts`.
- The starter: unchanged, at the skeleton's shape.
- What the leaf and the run policy are worth (`value.ts`):
  - Each power copy is priced.
  - Party Popper and The Bullhorn are priced by the big cards a hand holds.
  - The Padlock, the Padded Cage, the Chalk and Mixed Bag are priced on their new rules.
- `REFUSED.powerDown` is removed: since F4 a second copy of a power always counts, so it is never refused.

**One defect, found by P-giveaway's test** (`test/pool/giveaway.test.ts`, "Empty the Warehouse uses up the hand but its
kept cards"):

- Fault: `port.useUpHand` called core's `removeFromHand` while the card that gave the hand away was still resolving,
  and core refuses that.
- Fix: it now calls `toExhausted`, which moves a card from wherever it is.

## 2. Tests

- **New** (`test/pool/rules.test.ts`, 16, all pass):
  - The contract's eight: the starter's shape, B2, B3, B4, B7, B8, F4 and TT-0.3.
  - B6 (stacks, and the words "until it is caged").
  - F4 on all four counts.
  - Mixed Bag by class.
  - TT-0.2 (a scare of 12 on a nerve of 8, and the panic sentence).
  - TT-0.4 (one list).
  - 12.4 (odds, pity, a boss's all-rare offer on five seeds).
  - The opening's three.
  - The family chips and Spooked's number in the view.
- **New** (`test/rules.test.ts`):
  - B12 (a third of 30 is 10, not 9).
  - TT-0.1 (Encore then Louder! leaves the big noise at 3).
  - The Bullhorn's two lifts.
  - The Padlock's half at every door.
  - The Padded Cage at three quarters, Cornered each time.
  - The Chalk for each head past the first.
  - Scaffolding's second copy.
  - Spooked stacking.
- **Promise 17's example** (`test/rules.test.ts` `promise17`): plays every reader of the pack at no count and reads its
  floor, and plays every converter at a count it reads and reads the spend. It names the promise by its new words'
  opening, which both the old and the new words share.
- **Rebased, each claim kept**:
  - Files: `rules`, `cards`, `cage-check`, `counts`, `scales`, `words`, `pack`, `probes-r5`, `r7`, `r8`, `r9`,
    `refused`, `end-said`, `forks`, `pilot`, `value` and `census-routes`, and the examples in `examples/`.
  - Where the old claim was a probe card's number, the test now reads the number from the card, or plays the probe's
    faces as test data. So it holds while the parts rewrite the pack's cards.
  - The pilot's Make Some Noise! cases are re-made. The card is now big itself and draws a card, so the old "plainly
    wrong" case was no longer wrong: with the draw it wins that fight by a hold. Both pilots make the new plain plays.
- **The game suite** (`vitest --project game games/beast/test`): 1175 pass and 8 fail. Baseline: 678 pass and 162
  fail. None of the 8 fails on this part's rules:
  - `probes-r7` "finding 6": `snack_bag` states no worth. Its rule is a core passive, P-trophies'.
  - `rules-file` (2): `bible/rules.json` is out of sync with the two rule sentences changed here. The integrator's
    `bible/sync-rules.ts` rewrites it.
  - `words` (2), page.look-alike on the probe's cards: The Crowd Goes Wild and Superfan open "Gain # Hype." as the plain
    makers do, and are used up. The skeleton now orders their rule first, and P-show follows.
  - `pool/build`, `pool/contract` and `pool/show`: other parts' work in progress.
- **The client:**
  - The client and client-test tsconfigs typecheck clean.
  - The client suite: 289 pass and 8 fail. One is this part's: `test/engine.test.tsx`'s Old Padlock case expects the
    old surplus (ask `A3-trophy-client-words`, which also names `cage.tsx`'s now-false Padded Cage and Padlock words).
  - The other seven fail on the pool's new cards and trophies (frames, stand-ins, the marks' terms), which the parts'
    asks name.
- **Checks in the lane:**
  - Pass: `mechanic.contract`, `engine.text-from-data`, `engine.player-text-words`, `content.card-words`,
    `engine.promise-examples`, `mechanic.scales`, `content.owner-numbers` and `content.rare-pity`.
  - `mechanic.scales-said` fails on six of the parts' cards: Going Live, Live Stream, Superfan, Ringing Ears, Contagious
    and Domino Effect. Each one's words and `plan.scalesSaid` disagree.
  - `page.look-alike` (advisory) lists the parts' faces that open with a floor.

The art handoff is not written again: this part added, renamed or dropped no card, trophy, foe or place.

## 3. For the integrator: changes in paths not this part's

1. **`mechanics/types.ts`:**
   - Move `CAGE_POOL`'s three numbers (`mechanics/cage/tuning.ts`: `scaffoldBars` 4, `bullhornAimed` 1, `paddedBps`
     7500) under `CageTuning`, so the pack states them under `tuning.mech.cage`.
   - Drop `popperNth` and `CageState.popperCount`. Promise 25 forbids a rule that fires on a count reaching a number,
     and B8 needs neither.
   - Drop `CageState.spent`. No trophy is once a fight now.
   - Comments that are now false: `CagePort.star` says "one move", `CageState.spooked` says "twice", and `Powers` says
     "held at one copy's act".
2. **A family point for the marks on a thing**, and a member for a mark's hover words:
   - Without the point, Never Seen This Before and Prop Box count the probe's four statuses alone (`STATUS_LIST`). With
     it, they also count Creeped Out, Special Guest, Jittery and On Camera, as TT-0.4 lists them.
   - `words.ts` `familyMarks` takes three families' exported tips by id until that member exists.
3. **`bible/plan.ts`:**
   - Promise 17's words become "A converter spends what it reads, and a route's reader has a floor." Its example
     already plays that.
   - `scalesSaid["statuses on it"]` becomes "for each of these on it", so the list can grow without the phrase changing.
   - "things in the cage" has no reader left, now that Head Count reads heads.
4. **`bible/rules.json`:** write it again with `bible/sync-rules.ts`. `cage.count` and `cage.big-noise` changed, and so
   did several example titles, which now carry the card numbers the examples read.
5. **`T5-second-route`:** left open for the integrator's reading of the built pool, as the contract and the synthesis
   said. The census decks it reads are in.
6. **LN323's run-policy order:** The Old Padlock was priced over Party Popper on a reading of the old rules. Under B8 and
   the Padlock's no-first rule the order turns (worth 3.4 against 3.8). The test now holds what stands of the finding,
   and the census reads both again.

## 4. Decided in this seat

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The three numbers with no `CageTuning` key are constants in `tuning.ts` (`CAGE_POOL`) | Read them off the cards' `n`, or cast extra keys into `CageTuning` | `types.ts` is the contract's; the cards are other parts' | Fold them into `CageTuning` (section 3, item 1) |
| The Bullhorn's two lifts add on one card (an aimed big card after a big card) | One lift a card | Its two sentences each hold for such a card | Make the second sentence "every other aimed card" and test it |
| Indoor Voice reads the Loud a card lands with, after The Bullhorn | Read the printed Loud | The trophies say a card "is Loud N more" | Move the Indoor check before the lift |
| The Padded Cage still Corners | Keep "leaves nothing Cornered" with no first | F10: the escalation keeps a burst again from being free | Restore the old act at once a fight |
| The rare pity starts at the stated odds (0), +1 point a common | The reference's start of 5 points under | 12.4 states a fight's rare at 7; a 5-point start would put it at 2 | Set `rarePity.start` to -500 |
| `REFUSED.powerDown` removed | Keep it | Unreachable since F4 | None: a power that can be spent for nothing again needs it back |
| The family chips read every family count on a foe, generically | Hand-wire four marks | A part's count shows on the screen with no edit here | Give `Family` a marks member (section 3, item 2) |
| Rules tests play the probe's faces as test data, not the pack's kinds | Track each part's numbers | Ten parts rewrite the cards at once; a rule's test must not fail on a card's number | Play the pack's kinds again once the pool is frozen |
| Pilot's Make Some Noise! cases re-made | Keep the old "plainly wrong" | The pool's card (big, draws) wins that fight by a hold: the old case is not wrong now | Restore if Make Some Noise! loses its draw |
| Starstruck's count is said with its number | Keep "none" | It stacks (B6), and Short Circuit reads the stacks | Put `STARSTRUCK: "none"` back in `words.statusCounts` |

## 5. Open, worst first

1. The probe's cards that open with a floor or a plain gain and are used up read alike (page.look-alike, advisory):
   The Crowd Goes Wild, Superfan, Packed House and Bars on the House. The skeleton's reordering and P-show's and
   P-crowd's faces fix them.
2. `bible/rules.json` waits on the integrator's sync (section 3, item 4).
3. Never Seen This Before counts four of the eight marks until the family point lands (section 3, item 2).
4. The client's Padded Cage and Padlock words, its test, and the chips wait on graphics (`A3-trophy-client-words`,
   `A3-family-chips`, `A3-spooked-count`).
5. `T5-second-route` waits on the integrator's reading (section 3, item 5).

## 6. Left

- No measure was run (routes, census, pool-seen, ends, loops): only the integrator runs the whole-game loop on the joined
  pool.
- The `CageTuning` keys, the types' clean-up and promise 17's words (section 3).

## 7. Late notes

131 rows (LN6 to LN416, S1-Q1, S1-Q2), read at the start, at each append to the notes and before this report. No row was
added while this seat worked. This part's work bears on the following rows, and the result lists every row:

| Rows | How |
|---|---|
| LN176, LN183 | The cage's own powers and marks now stack (Spooked, Starstruck, the four powers), and the probe's trophies lose every "first". |
| LN256 | The Build's and the Crowd's census decks. |
| LN364 | The opening's three (Tin, Boombox, Toolbox); a draw from Nan's ten waits on `A3-nan-draw`. |
| LN172, LN174, LN229, LN232 | Spooked is a count with its sentence; the Fright, panic, Cornered and big noise sentences say what play shows; the family marks are on the view. |
| LN152, LN154 | The Padded Cage keeps the Cornered, so every burst again costs more. |
| LN153 | A give-away never takes Duck (`useUpHand`). |
| LN384, LN385, LN412 | Nothing is thrown away; one round; no name rule. |
