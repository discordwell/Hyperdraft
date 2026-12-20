# A3 r1 p1: P-build, the Build written

Seat `author-8-p-build`, stage A3 (the pool) of `beast`, round 1, part 1, shape `author`, part P-build of the contract
(`run/results/A3/r1/p1/contract.md`). Lane: the gameplay lane of beast (branch `yard/beast/A3`, base `be1a998f6`),
uncommitted for the stage's end. Notes: `run/notes/A3-r1p1-author-8-p-build.md`.

## 1. Done

Three files, all mine by the split:

- `yard/games/beast/mechanics/cage/pool/build.ts`: the Build's 11 cards at the skeleton's shape, with the synthesis's
  draft numbers as the fixer amended them. The probe's five are rewritten: Double Up gets a floor of 3/6 bars, Check
  the Locks a floor of one card (F2), Scaffolding moves from rare to uncommon, and all five move to group and route
  `build`. Six are new: Measure Twice, Brace Yourself, Not You, Carry the Set, Cage Match, Deluxe Cage. Solid Gold Bars
  waits on `A3-spend-money`.
- `yard/games/beast/mechanics/cage/ops/build.ts`: the family's seven words, with each word's act, words, worth and
  growth count. It also holds the fight state (`spare`, `cheap`, `up`), the points it acts at (`turnStart`,
  `barsLeft`, `holdPrice`), Deluxe Cage's leaf value and the family's event lines.
- `yard/games/beast/test/pool/build.test.ts`: 58 tests, 57 passing. They cover each card at its shape, each word played
  and worded, the route's spike, and every rule on a fake room. Each new card is also played through the engine at both
  faces. The one test that fails waits on the integrator (section 3, item 1).

| Word | What it does |
|---|---|
| `spareTurn` (Measure Twice) | For the rest of this turn, a door that shuts (one at the turn's end or one in the middle) leaves standing the bars it did not need (`barsLeft`). A held door keeps nothing. |
| `cheapHold` n (Brace Yourself) | This turn, a held door costs n a bar short (`holdPrice`). It scales the price the cage set, so a boss trophy's own price (Clown Car's twice) still applies. |
| `releaseOne` (Not You, F7) | The thing in the cage that pushes least goes back out at half its nerve (the first one in wins a tie), with its panic gone. It is not Cornered, gains no escape, makes no burst mark and hears no burst point. On an empty cage nothing goes out and its bars still go up. |
| `blockToBars` n (Carry the Set, F2) | n% of his Block comes off and goes up as bars (LN141). With no Block it says so. |
| `aimRattle` n (Cage Match) | n% of the bars land on its thing as Fright. At 100 or more every bar comes down, so the better face is every bar for 1.5 times as much Fright. With no bars up it does nothing and says why. |
| `barsUp` n (Deluxe Cage, power) | Each copy adds its percent (F4). A card's bars go up by that percent more once the point in section 3, item 1 is wired. |
| `holdNow` (Final Round, 9.12) | Shuts the door now, a door in the middle of the turn that the dare judges. A short cage is held at `holdPrice` (Spare Key and Brace Yourself apply), told as the turn's end tells a hold, and the families' `held` point runs (Late Checkout). It does nothing, and says why, on an empty cage, when the door cannot be held under the tuning, or when the price would end the run. |

Each card's words, read through core's `cardTextAt` (the text game's renderer), match its act. Not You reads in F7's
words: "The thing in the cage that pushes least goes back out at half its nerve. Put up 4 bars. Quiet." The scalers say
their counts as `plan.scalesSaid` asks: Cage Match "take down every bar", Carry the Set "half your Block", Deluxe Cage
"every card that puts up bars". No other Build card's words match any count's phrase. Every Build card is worth
something in a play at both faces (`cageCardWorth`).

Checks run in the lane on the pack as it stands: `mechanic.scales`, `engine.text-from-data` and
`engine.player-text-words` pass. `mechanic.contract`, `mechanic.scales-said`, `content.card-words` and `page.look-alike`
fail, but no fault names a Build card: each is another part's unbuilt word or wording.

Art: the art handoff was run again in the lane. It lists the six new card keys (`card.beast_measure`,
`card.beast_brace`, `card.beast_not_you`, `card.beast_carry_set`, `card.beast_cage_match`,
`card.beast_deluxe_cage`), each with "no brief yet". One ask to graphics a card: `A3-card-measure`, `A3-card-brace`,
`A3-card-not-you`, `A3-card-carry-set`, `A3-card-cage-match`, `A3-card-deluxe-cage` (LN193, LN200: no new flat picture).

No trophy has P-build as its builder: Toolbox, Hard Hat, Folding Chairs, Gaffer Tape and Late Checkout are
P-trophies'. Final Round's card is P-marks' (`pool/marks.ts`); only its word is mine.

## 2. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Deluxe Cage's lift is the exported rule `barsPut`, waiting on a point. | Lift by the bars' net change between the card's start and its Loud step. | A net change mixes in a door shut in the middle of the card (Packed House) and puts the lift after that door, so the words would be false (L52). | Wire the point (section 3, item 1). |
| Brace Yourself scales the incoming price by n over the cage's price a bar. | Set the price to the bars short times n. | Clown Car's twice is a boss trophy's steep price (P1); setting the price would let a common card erase it. | Return `short * n` in `points.holdPrice`. |
| Measure Twice keeps the bars on every door this turn, middle-of-turn doors included. | Keep them on the turn's end door only. | The brief removes caps by default. A door in the middle of the turn takes bars the same way. | Add `!mid` in `points.barsLeft`. |
| Not You lets a thing out at a fixed half of its nerve. | The burst's tuned share (`burstBps`). | F7: "half its nerve", and the release is no burst, so The Padded Cage does not move it. | Use `burstFright` in `release`. |
| Deluxe Cage lifts any bars that a port made for a card puts up, a trophy's at that card included (Whistle, Poker Chip). | Lift only the card's own printed `bars`. | The words say "every card that puts up bars". | Filter by the card's operations in `barsPut`. |
| Final Round's refusal mirrors `canHold` (the door held under the tuning, a price under his health) plus an empty cage. Bars that hold shut the door as Slam the Door does. | Refuse whenever the bars hold. | Synthesis 9.12 refuses only an empty cage and a price that would end the run. | Edit `holdNowRefusal`. |
| The family's own events and lines (`build:released`, `build:noneOut`, `build:noBlock`, `build:holdOff`, ...). | Reuse the cage's idle reasons. | `emptyCage` says "nothing in it to read", which is false for Not You. | Map them to idle reasons in `apply`. |
| `BAR` and `FOE_HP` are restated in the file, and a small fight model sits beside `CardFight`. | Import them from value.ts. | value.ts loads port.ts and words.ts, and words.ts reads the rules while they are still loading, so the import threw "burstFright is not a function". | Move the constants to a module that loads nothing. |

## 3. Open, for the integrator (paths that are not P-build's)

1. **Deluxe Cage is dead in play until a point exists.** No point of `ops/family.ts` is called where a card's bars go
   up. The edit: `Points.barsPut?: (p: FoldCtx & { card: CardInfo | null; n: number }) => number`; in `ops/index.ts`,
   `barsPut: fold("barsPut", "n")`; in `rules.ts` `addBars`, for a port with `port.card() !== null`,
   `n = at.barsPut({ s, ctx, card }, n)` (addBars needs `ctx`); and in `ops/build.ts`, add to `points`:
   `barsPut: ({ s, card, n }) => barsPut({ s, card, n })`. The test "Deluxe Cage lifts every card's bars in play" then
   passes.
2. **Final Round is never refused at play.** `index.ts` `canPlay` should return `holdNowRefusal(st, cagePort(es, null),
   ruleCtx(es))` for a face with `holdNow`. Until then, the word does nothing on an empty cage or at a price that would
   end the run, and says why.
3. **The Build's lasting effects are not on the fight screen.** `words.ts` `cageView` lists only the probe's powers, so
   the screen does not show Deluxe Cage down, Measure Twice this turn or Brace Yourself this turn. Scaffolding and
   Louder! are shown. A family member that lists its powers and its this-turn effects would close this. It is a
   contract change.
4. **Three tests in P-rules' files read the probe's faces and need their numbers moved with the skeleton.**
   - `test/cards.test.ts` `double_up`: 14/20 becomes 20/26.
   - `test/cards.test.ts` `check_locks`: one card more, for the floor.
   - `test/rules.test.ts` "the cards that read the cage": hand 2 + 4 becomes 7, `drawn` 6 becomes 7, and bars 72
     become 78.
5. **A load-order trap.** `ops/volume.ts` and `dare/cage-side.ts` import value.ts as they load. A test file whose first
   import is `rules.ts` then throws "burstFright is not a function" before any test runs. The contract's own
   `build.test.ts` did this, and it now loads the pack first.

## 4. Left

- The Build's measures (the routes measure, the dud census, growth, `bold.spike-proved` on its scalers) are read on the
  joined pool by the integrator. None was run here: other parts' words still throw "not built".
- Solid Gold Bars waits on `A3-spend-money`.
- `T5-second-route` is the integrator's (contract section 4).
- Pictures for the six new cards: the graphics asks above.

## 5. Late notes

131 rows (LN6 to LN416, S1-Q1, S1-Q2), read at the start, at each append to the notes and before this report. None
came while this seat worked. Of the rows placed at A3, these are taken:

- LN176 and LN183: six new cards that act on the bars and the door, plus Final Round's word.
- LN247: the Build's eleven cards are written.
- LN256: the Build has makers, multipliers, converters and a reader, each with a floor or a spend. Whether a Build deck
  clears acts is the integrator's measure.

LN30 and LN364 are other seats' (the titles list, the pool census). The result lists every row.
