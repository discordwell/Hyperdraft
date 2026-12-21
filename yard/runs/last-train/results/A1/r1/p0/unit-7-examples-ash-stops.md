# A1 r1 p0: unit-7-examples-ash-stops

Stage A1 (rules and engine) of `last-train`, round 1, the architect's unit 7. Paths written:
`yard/games/last-train/examples/ash.ts` and `yard/games/last-train/examples/stops.ts`. Nothing is committed.

## Done

The 11 owed examples are written. Each is a core `ModuleExample` played through the real `step` at the pack's numbers.

| Example | Rule | Promise | What it plays |
|---|---|---|---|
| cinders-on-top | ash.throw | 10 | The Yard Bull. A highball runs 3 Braces past Drag 2, so 3 Cinders are owed at the whistle. They land on top of the draw pile before turn 3's draw: the hand is 3 Cinders, H6 and H7, and H8 stays on the draw pile. |
| cinders-shuffle | ash.throw (`shuffle`) | none | The same highball with the draw pile spent. The 3 Cinders land on the empty pile and are drawn first. The discard pile is then shuffled for the last 2 cards, so the new draw pile holds no Cinder. |
| cinder-burns | ash.burn | 10 | 2 Cinders land. One is laid on flatcar 3 as a dead car and the other is held. At the next start only the held one burns, for 2 health. |
| cinders-gone | ash.gone | 10 | 3 Rivet Guns and a highball. The Bull falls with 4 Cinders in the fight: 3 thrown, and 1 that was in the deck as the fight began. After the fight that Cinder is out of the deck, and the other cards stay. |
| ash-apart | ash.apart | 11 | 3 Braces and a played Coal Shovel (Heat 3). 3 Cinders land, then 3 burn and 3 more land. Through both bills the Heat stays at 3, the Drag is only the Bull's, and the cars stay where they were laid. |
| pick-up | train.cars | 22 | After the fight won, the `stop` action enters a Pick-up. Event `pickUp:4`; the run carries 4 flatcars, up from 3. |
| pick-up-cap | train.pick-up-cap | 22 | The same stop at 8 flatcars: still 8, and gold goes from 15 to 30. |
| back-car-taken | train.back-car | 23 | The `scene` action plays a1-late. The back car is carried as taken, and the run still counts 3 flatcars. |
| back-car-home | train.back-car | 23 | The Hangman Express's fight with the back car taken. It starts with 2 flatcars free, and flatcar 3 is missing. The engine falls on turn 1 and the Hook Car on turn 2. Then the back car is home and the run has 3 flatcars. |
| offer-pays | train.offer | 24 | Act 2's The Offer lists each card once by name and tier, best first, and entering takes nothing. Firebox Blast+ is sold for 75: it leaves the deck, the second copy stays, and nothing more is offered. |
| offer-left | train.offer | none | The same Offer is left by travelling on to a Pick-up. The Offer's list is gone and can no longer be taken. No card left the deck and no scrip was paid. |

The stop examples win their fight on turn 1, or turn 2 for the Hook Car, with one deck: Bellows+ (6 Heat), Runaway
Boiler+ (doubles the Heat, free) and Firebox Blast+ (4 damage per Heat spent).

## Checks run

- Each example passes in scratch through core `runExample`, and in the rules unit's `test/examples.test.ts` (46 of 46
  pass, these 11 among them).
- `tsc -p yard/games/last-train/tsconfig.json`: no error in either file. The one error left is in
  `test/rules-file.test.ts` (unit rules' file, still being written).
- `pnpm play --game last-train --example cinders-on-top` opens on the example's stated hand.
- Each example fails when its rule is broken. These are scratch plants on copies of the game:

  | Break | Examples that fail |
  |---|---|
  | burn 3 | cinder-burns, ash-apart |
  | Cinders stay in hand (`cinders: "stay"`) | cinder-burns, ash-apart |
  | riders' fare 20 | pick-up-cap |
  | cap 3 | pick-up, offer-left |
  | back car kept (`backCar: "none"`) | back-car-taken, back-car-home |
  | card prices doubled | offer-pays |
  | the Cinder leaves at the act's end | cinders-gone |
  | Cinders put under the draw pile | cinders-on-top, cinders-gone, ash-apart |

  The last break leaves cinders-shuffle green. On an empty draw pile, top and bottom are the same place, and
  cinders-on-top catches that break.

## Measures

The three measures belong to unit rules. One fact for its sibling-edges table: Cinders that land on an empty draw pile
are drawn before the reshuffle (cinders-shuffle), so they never enter the shuffled pile.

## Decisions

- **cinders-gone deals one Cinder with the deck, labelled Ash.** The `inDeck` check reads a card by its label, and only a
  card dealt with the deck has one. The 3 thrown Cinders are the same card with the same fight-long lifetime.
  - The alternative: core `inDeck` names a card the fight made by its uid ("#14"), as the `events` check already does.
    Then the example checks the thrown ones too.
  - To overrule: make that core change and check #14 to #16 out of the deck.
- **offer-left travels on through a second `stop`.** The run moves to the first Pick-up on the act's map. No example
  form travels to a chosen stop, and the board's travel action is not an example action.
  - The alternative: a `travel` form in core `MechAction`, so the example leaves The Offer for a stop of the next row.
  - To overrule: add that form and replace the second `stop`.
- **The stop examples win their fight with a quick deck.** Those examples are about the stop, not the fight. To
  overrule: play the starter deck through the fight.
- **cinder-burns adds a laid Cinder beside the held one.** This shows the rule's "still in your hand", not only the burn.
  To overrule: hold both and check 4 health.
- **The Offer's names come from `mechanics/train/words.ts` `offerOffer`.** So the example follows the words unit's
  wording. To overrule: write the names as literals.

## Open

None of my own.

## Left

- `inDeck` cannot name a card made in the fight, so the 3 thrown Cinders in cinders-gone are not checked by name.
  The first decision above says how to close it.
- The stop examples check gold of 15 after a plain fight, because a plain fight's pay is flat today. Once LN540's range
  lands, the gold checks in `GATE_WON`, `GANG_WON`, pick-up-cap and offer-pays must change with it.
- `rules.json`, the sync and the final promise table belong to unit rules. My ids match the skeleton's 11.
- No card, fitting, foe or place was added, renamed or dropped, so the art handoff was not rewritten.
