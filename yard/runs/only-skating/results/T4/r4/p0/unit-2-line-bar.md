# T4 r4 p0 unit-2-line-bar: tricks, the bar and the landing

Unit `line-bar` of the architect's plan (`run/results/T4/r4/p0/architect.md`), in the gameplay lane. Every path is
under `yard/games/only-skating/`. Nothing is committed.

## What I built

| Path | What it does |
|---|---|
| `mechanics/line/data.ts` | Parses a card's, foe's and case's `mech.line` at the boundary, cached per definition. `symbolsAt`, `isPlain`, `pointsAt`. `lineCheck` reports data that does not parse, a face that disagrees with its data (the trick op once, its `n`, the acts), a starter card that prints at the starting tier (promise 18), a case whose `kinds[0]` is not its shape's, and a Last Park without all four kinds. The pack passes it with 0 faults. |
| `mechanics/line/state.ts` | `initLine`: an empty line at the case's spot and kinds, the Ultimate bonus by arm, closing at 0, Slate Tape's Grip. `freshLine`: empties cards, points, bar, Wind Ups, paid rides, held, sand, the mark and the ride's god trick, and sets closing to 0. Grip stays in the session arm and goes in the codex arm; Scab Over's kept Block stays. `lockPlayed` and the unlock carry the codex arm's lock. |
| `mechanics/line/bar.ts` | `printOf`: the card's print, a waiting Wind Up, Bell-Metal Bearings, Again and the Ultimate bonus. `putOnBar`: 1 Grip a Hands symbol, a grind spot's 3 Block a grind, Organ Trucks, Brass Kicktail, the turn's tricks by kind. `spinTimes` uses the owner's curve and its spot curve by arm. `signatureFifths` covers the fork's three arms. `rideTrickOf` gives the lead kind's god trick, never the 720's. `decayOf` is pure: session flips are spent spin, grind, Hands first; codex flips are held and save one kind each. It counts flip spot, Folded Deck, Afterglow, `noSaves`, Four Under and Edge. `applyDecay` applies it. |
| `mechanics/line/landing.ts` | `landingOf` is the one reckoning, item by item. Trick points times spin, plain after (`spinOn: "all"` multiplies both), then the codex length rule or Trench Wheels. The signature line, Blood In and the Wheels follow as shares, rounded once, then the mark and sand. It gives the foes felled in carry order and `heldLands`, which is 0 when the landing ends the fight. `deal` deals that same landing through core's `dealHit`, carrying through Block to the right and then round from the left. Velvet stops at her floor and nothing carries past her. It records `landedOn` and `mostTaken`; Blood In takes 1 health. `carryOrder`, `landingShares`, `isVelvet`. |
| `mechanics/line/cardop.ts` | `trick`: a reader reads first, from the bar before its own print. Trick points or plain points follow by print, and a reader's adds are trick points. Shrine Nose and Cracked Deck apply on tricks, the print goes on the bar, and the codex arm locks. `windUp`, `scabOver`, `deathGrip`. `text` is from `words.ts`. `lineCanPlay` refuses a card that prints a grind while she is Roped. `lineDraw` holds locked tricks out and gives Night Wheels' card after a ride. `lineAfterDraw` takes the wipe-out's energy once and gives Afterglow's after a ride. `readerCount`, `readerPays`, `readerNow`. |
| `test/helpers/fixture.ts` | The fixture game: the real `line` and `debt` and 37 cards of its own at the pack's keys and 6.3's numbers. That covers a trick of each kind, two-kind tricks, plain cards, a reader of every count (`fx_mix` reads kinds) and each card act. Foes cover 7.1 to 7.3, a Bailiff of each god with his flag and `mech.debt.god`, and the Last Park's Velvet, rails' Bailiff and Receiver. Fights stand at a rail, ledges, a floor, a gap, a bowl, a ramp, stairs and the park. `plantFight` and `playIn` give a planted fight that has the defining module's own members and no hook, for one-function tests. The other helpers are kept (`withLine`, `withTuning`, `withContent`, `plantHand`, `handUid`, `foesOn`, `failsAsExample`), and `lineState` is added. |

## Promises shown, and breaks

All pass. The tests are `test/bar.test.ts` (20), `test/landing.test.ts` (19), `test/cardop.test.ts` (12) and
`test/data.test.ts` (12).

- promise 1: a card played deals nothing and joins the line; the landing deals it. Shown on a planted fight and through the engine's steps.
- promise 5: the carry to the right and round from the left, through Block. Break: a landing that stops at its foe.
- promise 9: Grip from Hands symbols, and decay never takes Grip.
- promise 11: the owner's 96 and 102, not 120, plus 7.1's "10 × 4 + 6 = 46" played. Break: spin on plain points (`spinOn: "all"`).
- promise 12: the 720's jump in each arm, and the owner's `seven20` of 4.
- promise 17: the signature line, on the bar and on 7.1's 67. Break: a signature line that pays an even mix.
- promise 18: readers never count their own print or a plain card, every reader adds what it said in hand, and the starter prints nothing. Breaks: a reader that counts its own symbol; a reader that counts a plain card; an Ollie that prints a spin.
- promise 29: spin's step at a spot, a grind spot's Block, the Ultimate bonus. Flip spot saves are also tested in decay.
- promise 30: Velvet stops at 1 and nothing carries past her, at 1 too. Shown on a planted fight and through the engine. Break: a landing that carries past Velvet.
- promise 52: the codex length rule, on 7.2's 94 and 462.
- 7.2 on the fixture (session): 60, then 140 after a ride. 7.3's 31.
- `mechanic.contract` on the fixture passes now that the sibling members have landed.

## Tests carried and dropped

- Carried: the carry from the foe named round the row; the lord's sand; the rope; the parts read as a trick is played
  (Shrine Nose, Organ Trucks, Brass Kicktail, Cracked Deck); Slate Tape on a new fight; the check's data faults;
  `mechanic.contract` on the fixture; a planted copy's break through `failsAsExample`.
- Dropped, rule gone: Rattled on a landing; half turns and `step720`'s curve arm; Air and Patchwork Deck as landing
  shares (Patchwork is Block at a landing now, line-ride's); Scout, Bail Out and Crooked Grind as line acts; Hold; the
  forks draw-grows and ride-pays; promise 5's and 19's old readings (a reader never of its own kind; the starter's
  kind, spin and Hold), replaced by promise 18. The test that `mechanic.contract` catches an `endTurn.none` the line
  refuses goes with its member to line-ride.

## Gate, run in the lane

`pnpm yard check --stage T4 --game only-skating`: every gate passes except `engine.promise-examples`. Its unshown
promises are 3, 4 and 40 (line-view) and 24, 47 and 49 (debt-hub). None is this unit's. `page.look-alike` (advisory)
belongs to line-words.

## Decisions

| What | The alternative | Evidence | To overrule |
|---|---|---|---|
| Edge counts one more spin on any landing, and three spins with Edge make a 720 | count only when the bar holds a spin, or keep it from the jump | its words, "Your landing counts 1 more spin" (attempts/session/rules.json) | `landing.ts` `landingOf`'s `spins` |
| A part's or blessing's flat points (Trench Wheels) add after spin; a card's own adds (Shrine Nose, Cracked Deck) are its trick points | spin multiplies part points too | 2.3: trick points are cards' and readers' points | `landingOf`, the `part` item |
| Velvet is never dealt below her floor, at 1 too; the Receiver is line-ride's, read from the landing reaching her | a hit at 1 takes her to 0 | core settles a foe at 0 as killed and ends a cleared fight before any module can bring the Receiver | `onFoe` in `landing.ts` |
| "After a ride" (Night Wheels, Afterglow's energy) is the closing-in count above 0 at the draw | a flag line-ride sets and clears | only a landing sets the count back and a fight opens at 0 (promise 7); no flag shared across units | `lineDraw`, `lineAfterDraw` |
| Blood In's 1 health comes after the hits, so a landing that wins costs none | before the hits | core takes no health once a fight is won; a landing that kills her before it lands would be odd | `deal` |
| The Ultimate bonus pays exactly the second trick of each kind a card prints, once a turn; Again doubles the card's print with its Wind Up and Bearings before it | every trick after the first | 2.9 "the second trick of a kind"; codex rules "once per kind" | `printOf` |
| The marks: the Bought's fifth, then sand | sand first | 2.3 says only "last" | `landingOf` |
| Codex flips save kinds in the order spin, grind, Hands, flip | the player picks | the codex rules say "choose"; the arm waits on its asks | `decayOf` |
| The mark's fifth is a constant, `MARK_TAKES` | a `LineTuning` key | the contract's tuning has none | the integrator adds it to `LineTuning` |

## Open

1. The codex arm's lock holds a played trick out at the next draw. A shuffle in the turn it was played could bring it
   into the draw pile; core's `playedStaysOut` would close that if the codex variant sets it.

## Left

- The codex arm's own Wheels (energy on a fight's first turn) and its line blessings (Echo, Thorns) are not built: the
  arm waits on its asks and the checks read the session arm.
- `test/hub.test.ts` and `test/value.test.ts` still name the old fixture's `FX.twins`; their units rewrite them (the
  fixture's floor fight is 7.3's now).

## Late notes

230 rows, LN257 to LN658, read at the start, at each append to the notes and before finishing; none was added.
