# T7 r5 p0: unit-3-fight

Stage T7 (the slice) of `only-skating`, round 5, the architect's unit "fight", 2026-12-20. Graphics lane. Paths are from
the lane's root or the run folder. Nothing committed: the integrator commits.

## What was done

- **The fight on its set** (`yard/games/only-skating/client/table.tsx`). `layoutOf(box, foes, place)` stands Scuff on her
  rail at `SET[place].hero`. Each foe stands on the floor or on a perch, at the set's shares, so the 2D stage and the
  Theatre stand figures on the same levels. Feet are the contact lowered by `FEET_DROP` of the drawn height. Height is
  the drawn height over `DRAWN_SHARE`. Each figure is the size the composed screens give it (packet section 4: Scuff
  0.279 of the stage, a trooper 0.358, an Unbending 0.615; `heights` in `client/skin/pictures.ts`). Every figure shrinks
  together when a fight is too wide or too tall, and grows together when its tallest is under the least a fight reads at.
  A perch takes a foe when the rooms fit around it, no plate gets narrower than the floor leaves it, and the head and
  intent stay under the stage's top. Ties go to a boss, then a hard fight's lead, then a Bailiff. The plates stand on one
  row. `saidRect` keeps clear of the first foe (the Last Park's perch is nearer her). `sceneOf` uses the place's plate,
  Scuff's art `heroArt(gods held)`, and `phoneLayoutOf` on a phone box (`layoutFor`).
- **The play gesture** (LN503, LN508; `client/fight.tsx`, `client/gestures.tsx`). A click plays a card that takes no
  foe. A drag onto the stage still works. A card that takes a foe is picked up by a click or a drag. It stands raised by
  `RAISED`. Every foe it can go to is ringed at its plate and at its feet (`data-aim-ring`). A click on that foe plays
  it. A click on the card again, a click off any foe or control, or Escape puts it back. A finger's tap on a fanned
  spine shows the card first and never plays it (the shell's `hand.spec.ts`). A click that ends a drag plays nothing.
  The decisions are pure functions (`clickOnCard`, `clickPlay`, `putsBack`). The gesture table is now: a no-foe play is
  a click on the card; an aimed play is a drag onto the foe; a landing is the line dragged onto the foe; a ride is the
  kicktail; the skate is Skate with her.
- **The terms on the line** (LN496, LN606; `client/line.tsx`). `useTermTip` anchors a thing to its `TERM` id. Its
  tooltip carries the term's page as `more`, a mouse's click opens the page, and a drag that started on it opens
  nothing. Each kind on the bar anchors its term. Its words open with what the kind is for (the term's short, else
  `KIND_FOR`). Grip, the closing-in hit, Dead Hang's hold and the line's points anchor their terms. The counter anchors
  the feat it counts toward (`featTerm` by act; the 8x4 at the Last Park), and its words mark their rule words (the
  shell's `Words`). Four pips sit under each kind's count (packet section 6). They take no width in the row.
- **`upgradesOf`** (LN528; `client/turn.tsx`). It returns each tier above the card's own, up to `topTier`, as the face
  it becomes. The next tier is core's printed `upgrade.to`; later tiers come from `cardTextAt`. Junk, unknown cards and
  cards at the top tier give none.
- **The beats** (LN620; `client/beats.tsx`). When a landing stops Velvet at 1, she shows `hang` (`HANG_POSE`) and the
  stage holds. Hit again, she gets the gods' crack stamped on her, the stage holds `HOLD.receiver`, and she goes down
  into her shadow (`fall`, no longer `flee`). The Receiver arrives. The card-slug poses (LN331), the Bailiff's coming,
  the Grip spent, the wipe-out and the Ultimate stamp are carried as they were.
- `client/engine.tsx` and `client/slice.tsx` needed no change.

## Defects found, each with its regression test

1. The Last Park drew the Deep End. `placeOfFight` compares the case id with `PARK` ("a4-park"), but a case id uses
   underscores ("a4_park"), and the park is dealt in act 3. `table.tsx` `placeIn` works round it. Test: `fight.test.tsx`
   "stands the Last Park's fight on the Last Park's set and plate". Asked of the integrator: `T7-park-place`.
2. The skate's gesture clicked the kicktail, which carries the ride. Test: `fight.test.tsx` "Skate with her ... stands
   beside Velvet's landing", which now also checks the gesture.
3. A click on a card with no foe (Pressure Flip) did nothing. Test: `fight.test.tsx` "plays Pressure Flip by a click on
   it and by a drag onto the stage".
4. Once click-to-play went in, a drag let go over the card's own slot would have played it. Test: `fight.test.tsx`
   "plays nothing on a click that ends a drag".
5. Velvet at 1 got a plain hold, and the Receiver's coming showed her walking off as a foe that flees. Tests:
   `beats.test.tsx` "the Last Park" (two).

## Tests

- `client/test/fight.test.tsx`: the set on each of the four places at every grid size (rail, floor or perch, one plate
  row, heads under the bar, tallest over `FIGURE_LEAST`); four foes and ten cards at 1024 x 768 on every set; the said
  line clear on every set; party sizes per the packet; the park's set and plate; Scuff's gods in her art; every legal
  action of the first fight and a boss fight has its gesture's target drawn; Pressure Flip by click and drag; the click
  rules; the line's terms; the pips; `featTerm`; the skate gesture.
- `client/test/hand.test.tsx`: the aim tests on a copy of the pack where Carve takes a foe, which run and are not
  skipped. They check the aim control and its Enter key, the card raised, rings at plate and feet, a play from the plate
  or the figure, rings while dragged, drops, and Escape. They replace the old `AIMING`-skipped block in
  `fight.test.tsx`.
- `client/test/engine.test.tsx`: `upgradesOf` on a card with a tier, at the top tier, and on Junk; every card's upgrade
  changes its words or its cost.
- `client/test/seen.test.tsx`: boss sizes per the packet; the home's plate checked by its key, not by the retired dark
  veil (the look unit drops `darkKey`).
- Run alone: my five files pass, 101 tests. The whole client suite passes: 25 files, 351 tests, 1 skipped (that skip is
  in `looked.test.tsx`, the pages unit's file). `tsc` is clean on `client/` and `client/test/`. Logs are in my scratch
  folder.

## Carried, dropped

- Carried: the line, the landing marks and their claims, the sticker, the plates and intents, the hand's fan and its
  peek, the beats, the priced ends.
- Dropped: the old one-line ground and the scale where a big foe stood 1.5 times Scuff. Both are replaced by the set's
  levels and the packet's sizes. Also dropped: `look.backdrop` as the scene's backdrop (it is now `PLATE[place]`, which
  the contract says it equals), and the "Press" wording on aim tooltips.

## For other units and the integrator

- **Integrator:** `T7-park-place` (shape.tsx `placeOfFight`, `ART.plate`).
- **Pages:** `looked.test.tsx` (about line 314, skipped while no card in the pool takes a foe) expects "Press to play "
  on a ringed plate. The plate now says "Click to play ...". `PLAY_LINE` changed its words. The test reads the constant.
- **Phone:** the desk `Fight` never plays a card on a tap on a spine (the shell's rule). `PhoneFight` must play by a tap,
  because the gesture for a no-foe play is now a click (a tap on a phone).
- **Look:** foes are sized by the packet's heights. A rig built at another scale shows as a mismatch on the Theatre.

## Asks filed

- `T7-rise-in-place` (to harness): an arrive beat that stands a figure up where another stands. The Receiver comes out of
  Velvet's shadow. Until then he walks in from the right.
- `T7-park-place` (to the graphics integrator).

## Open

1. The Receiver walks in from the right edge instead of rising out of Velvet (ask `T7-rise-in-place`).

## Left

- The drawing and input loops, the composed screens, the stage sample and the gate. These are the integrator's.
- Tap-to-play in the phone's fight, which is the phone unit's.
- Decay has no anchor of its own on the line. It is marked only inside the ride's words.
