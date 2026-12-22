# T4 r4 p0 unit-3-line-ride: the end of the turn and the ride

The lane is `yard-trunk-lanes/only-skating/gameplay` at `16dda6b27`. Paths are from its root. Nothing is committed.

## What I built

| Path | What it is |
|---|---|
| `yard/games/only-skating/mechanics/line/payload.ts` | The end of the turn. `menu`, `problem`, `name` (the buttons' prices from `observe.ts`), `read`, `none`, `seeds`, `reorder`. `lineTurnEnd`: land, ride, or skate. The Receiver. Dead Hang's bill at a landing. Marble Bearings and Patchwork Deck. `landable`, `rideRefusal`, `skateFor`, `foeLabel`. |
| `yard/games/only-skating/mechanics/line/ride.ts` | The ride. `closingHit`, `rideOn`, `payHeld`, `lineTurnStart` (Grip or the wipe-out, then decay, then the turn's counts), `lineBeforeBlock`, `lineAfterHit`, `lineKeepsBlock`. Wire Pads, Toe Caps, Foresight, Loophole, the Hands spot, Death Grip. |
| `yard/games/only-skating/test/payload.test.ts` | Promises 2 and 39. |
| `yard/games/only-skating/test/ride.test.ts` | Promises 6, 7, 8, 10, 29 (flip spot, Hands spot), 48, 53. |
| `yard/games/only-skating/test/godtricks.test.ts` | Promises 13 to 16, and 7.3 played with its own cards. |
| `yard/games/only-skating/test/velvet.test.ts` | Promises 30 then 31, and 32 by arm. |
| `yard/games/only-skating/test/edges.test.ts` | The classes carried from round 1 that still hold. |

## The rules as built

- **The end of the turn.** A landing is listed on each foe she may land on while the line holds a card: every foe
  standing, or the grabber alone while he stands. The ride is always listed with an empty line. With a card in the
  line it is refused while she is whistled or grabbed. `skate:<Velvet>` is listed where 2.10's fact holds.
- **A landing** reads the bar before it deals. `landed` (the bar packed, the cards' shares) and an `ultimate` for each
  kind at four or more come first, so the damage after them is the landing's. Then `deal`. Then the Receiver if Velvet
  was hit at 1, or `velvet` if this landing put her there. Then Dead Hang's held hit while a foe stands. Then the
  parts' Block. Then `freshLine`.
- **A ride** pays what is held when Hands no longer lead, sets the ride's god trick (`rideTrickOf`, the lead kind's,
  one at most), and deals the closing-in hit or holds it under Dead Hang. The count goes up on every ride, an empty one
  included (LN652). Then the foes' words to a riding line (`foesAtRide`).
- **The closing-in hit** is `first × times^closing`. Loophole subtracts two from the exponent and deals nothing while
  the count is below two. At a Hands spot whose bonus stands, each Grip takes 1 off it. It and the held hit go through
  core's `dealHit` with the line's source. Block stops them in the session arm. In the codex arm they pass Block.
- **Their turn.** `lineAfterHit` notes when a hit took health while a line with a card rode (`tookOnRide`). It sets
  `noSaves` when the Kick's flag got through. When the Catch's flag got through it takes Grip. A hit "gets through"
  when her health fell: the line's step before Block notes her health, and `afterHit` compares it.
  `lineBeforeBlock` also calls line-foes' `foesBeforeBlock`, the loot step.
- **Her next turn's start.** `keepsBlock` reads Last Rail and Scab Over before Block goes. If the ride took health,
  she spends 1 Grip and one Grip covers the whole turn. With no Grip she wipes out: 4 health, and `wipedOut` for
  line-bar's `afterDraw` to take the energy. Death Grip's first wipe-out costs nothing. Then `decayOf` and
  `applyDecay`. Then the turn's counts reset (`printed`, `tricksThisTurn`, `windUps`, `landedOn`), and the ride's god
  trick, `noSaves` and `keepBlock` clear. Wire Pads gives Block on turn 1, Toe Caps every turn, and Foresight 1 Grip.
  Last, `foesAtTurnStart`. `rode` stands until her next turn's end, because the draw and `afterDraw` read it after the
  turn starts.
- **Velvet hit at 1.** The Receiver comes in at full health (`addEnemy`), `receiver` is emitted, and Velvet leaves
  ("fled"). "Hit" means `deal` put her among the foes landed on this turn.
- **Skate with her** (promise 32, worded by arm, LN649). The line must hold the 8x4: eight of each kind, and two
  Grooves by `featsOn`. She must hold eight blessings free and clear after this landing's feats (`settle` on
  `featsInput`, LN632). In the session arm that means all eight awake; in the codex arm, no debt left owed. In the
  session arm Velvet stands above 1 and a landing on her now would take her to 1. In the codex arm she stands at 1.
  Choosing it emits `landed` and its Ultimates, so the debt settles the feats, then `skated`. Every foe then leaves
  ("fled"), and the fight is won.

## Tests (43, all passing)

| Promise | Example | Deliberate break, caught by it |
|---|---|---|
| 2 | one choice, a landing needs a card, an empty line only stays on, no end commits a card | a payload that commits a card; a landing listed on an empty line |
| 39 | a landing is listed under every mark; `none` is always taken | a grab that forbids the landing too |
| 6 | three rides and three wipe-outs keep every card and point; the landing deals them | a ride that loses the line |
| 7 | 2, 4, 8, 16; a landing resets; an empty turn counts; a wipe-out does not reset | a closing-in count that a wipe-out resets |
| 8 | one Grip a turn, the wipe-out's 4 and energy, Block that covers spends nothing | a Grip spent for each hit |
| 10, 29, 48, 53 | decay by kind, flips' saves at a flip spot, Grip off the hit at a Hands spot (and not when eaten), each arm's flips, Block and Grip, the codex lock played | |
| 13 to 16 | Last Rail, Dead Hang held, doubling, paid and not paid, Four Under against decay and polish, one trick by lead | a held hit paid at a winning landing; two riding god tricks at once |
| 14 | 7.3 played with Hang On, Indy, Tail Grab and Madonna: ride for 15 holding 2; ride for 11 holding 6, or land 31 and pay the 2 | |
| 30, 31 | stopped at 1 with `velvet`; hit at 1, or reached through a felled Bailiff, the Receiver at full health | |
| 32 | session and codex, each listed and each not | |

Also checked in the lane: `pnpm yard check --stage T4 --game only-skating` passes all ten checks as the lane stood at
my last run, with siblings still writing. `mechanic.contract` passes. In the game's other tests, line-foes' loot example
passes now that `lineBeforeBlock` calls its step.

## Carried and dropped

- `test/payload.test.ts`, rewritten. Carried: promise 2 and its break, the refusals, grabbed and whistled, a fallen
  grabber, the names read back, `none` in every state (now promise 39), no forecast and no growth. Dropped: the empty
  payload `""`, since an empty line now stays on as `ride`.
- `test/ride.test.ts`, rewritten. Dropped with their rules: half turns unwinding, Ridden's +2, the bail, Hold, Marble
  Bearings' save and Wire Pads' third (both parts are Block now, tested in edges), the example's cost, the cue's bail,
  and their five breaks. The loot class is line-foes' (`test/foes.test.ts`). The grab that holds her went to edges.
- `test/edges.test.ts`, rewritten. Carried: the turn's counts each turn, a hit her Block takes whole, three rides then
  a landing, a landing on the grabber that carries on, a grab that holds while he stands, Whistled and Roped ending
  with her turn. New: the manners the line reads, and the parts and blessings the ride reads. Dropped: the Bought's
  push, Ridden on a late Bailiff, the net's bail, polish taking Ridden (polish under Four Under is in godtricks), half
  turn words, Everybody Falls, Speed, Bailiff's Receipt, round 2's fork arms, and the leaf's prices (line-view's).
  Penance, Shrine Nose, a seized trick, and Owe It and Cracked Deck are line-foes' and line-bar's.
- `test/godtricks.test.ts` and `test/velvet.test.ts` are new.

## For other units and the integrator

- line-view, `observe.ts` `ridePrice`: a refused ride reads "You cannot ride on: You are Whistled: you cannot ride on
  this turn..". My `rideRefusal` gives a whole sentence, because `problem` returns it as is. `observe.test.ts` matches
  `/you cannot ride on/` on my words. Either `quietPrice` drops its prefix, or `rideRefusal` becomes a reason clause and
  that test follows.
- `test/helpers/fight.ts` `endTurn` still defaults to the payload `""`, which the line refuses. Tests pass `ride`.
- Act 4 is still not dealt by the map (ask `T2-fourth-act`). The velvet tests fight a Last Park of their own and are
  played as Act 3's run.

## Done

- `payload.ts` and `ride.ts` built to the architect's signatures. No change to the contract was needed.
- Five test files: every promise of my unit is named, and each break the plan gave this unit is caught.

## Open

- Nothing of my own. The refused-ride wording above is line-view's. Every number is the throwaway's; T5 levels them.
