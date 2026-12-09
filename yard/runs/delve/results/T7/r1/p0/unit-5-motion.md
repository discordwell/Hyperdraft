# T7 r1 p0: unit-5-motion (the unit "motion")

Stage T7 (the slice) of `delve`, round 1. Lane: graphics (`yard-trunk-lanes/graphics`). My changes are uncommitted.
Paths are from the lane's `yard/` folder.

## What was done

- **`games/delve/client/beats.tsx`**: `cues: CueTable<Shape>`, built to the architect's contract (`shape.tsx`).
  It imports only `shape.tsx`, the pack, the course's ids, core and the shell. It does not import another unit's
  file.
- **`games/delve/client/test/beats.test.tsx`**: 10 tests. They run the pack's real first Work (seed 1, Wolves at
  the Fold, Regular) through the shell's own replay timeline (`packages/shell/src/stage/timeline.ts`
  `layoutReplay`). Some rules are tested on small logs made by hand.
- `node_modules/.bin/tsc -p games/delve/client` reports nothing for either file.
  `node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/beats.test.tsx`: 10 of 10 pass.

### What each cue does

| Event | Beats |
|---|---|
| `RowEvent` (a lay or a lift) | `card` from the hand to `block:<at>`, or back. The row cleared (`card: null`): none |
| course `fired` | A hold of 280 ms while the block lights. When the fire hits a foe, Wren's `attack` goes on this cue: swing `raise`, every foe the fire strikes, as many hits as it lands, weight `medium`. She winds up while the block lights, and her blow lands on the hit's cue |
| `hit` | `by: null`, so the replay gives it its attack's weight. `amount` is what reached health. `blocked` when Guard and walls took the whole hit |
| course `snapped` | The struck foe's `attack` on Wren (the foe is found from the hit just before it). Its blow lands on the snap's hit |
| `enemyAct` start | `turn` to the foe, and its `attack` on Wren with as many hits as the act lands. An act that only guards, rises or calls gets an attack with no hits (a step into the light). A foe that lost its move gets only the turn |
| course `dug` / `quiet` (dug by the card on the face) | Wren's `contact` pose and a 320 ms hold |
| course `walled`, `rang`; noise `told` | Holds of 200, 220 and 360 ms |
| course `stoned`, `shied` | A `status` stamp on the foe (glyph `stone`, glyph `lit`) and the shell's jolt, when the log names the foe |
| `cardMoved` of a laid card from the hand | Flies from `block:<at>` to its pile. A used-up card flies to `exhausted`. A card that stands does not fly: it stays as the built thing |
| other `cardMoved` | The template's zones. `resolving` is drawn nowhere |
| `block` +, `status`, `hp` heal, `arrived`, `defeated`, `turnStarted`, cuts | The template's beats. Each weight comes from the foe's role: boss is `boss`, elite is `heavy`, any other role is `medium` |

A foe's swing is `bite` when every move of its that hits is a bite (wolves, the bear, the Shell-Beast, the
Road-Crawlers). Every other foe uses `blow`. `panels` is empty.

### The replay, read back

This is the first Work of seed 1 (Cairn, Pick, Chisel), at Normal, with the stage's reach set to 180 ms:

- The Cairn's block lights for 280 ms.
- The Pick's block lights, and Wren winds up at the same moment. Her blow lands 280 ms later.
- She walks home. The wolf winds up on the snap's cue and bites 280 ms later.
- The Chisel's fire does the same against the far wolf.
- The laid cards fly from their blocks to the discard pile.
- The howling wolf steps into the light. The biting wolf winds up, and its bite lands after the wall's hold. That bite
  shows as blocked when the wall takes all of it.
- The third wolf arrives, and the draws fly to the hand.

The whole replay is about 6 s.

## Defects fixed, each with a test that fails without its fix

I proved each one by changing `beats.tsx` back to the template's rule, running the tests, and restoring the file.

1. **No wind-up.** The template set an attack on its hit's own cue. The director then lays the wind-up and, at the
   same time, clears it to strike, so no figure ever wound up.
   - Test: `winds Wren up on her fire's cue and lands the blow on the hit's, and a snap the same way`, at motion
     `off`, `light` and `lively`.
2. **`blocked` never held.** The template's `blocked` was `amount === 0 && absorbed > 0`, which can never be true. A
   hit that Guard or the walls took whole popped its full number.
   - Test: `pops what reached health, and marks a hit that Guard and walls took whole as blocked`.
3. **A boss fell like a man.** The template read the newest observation, which is the step's last, so a boss felled
   by the blow that ends its fight got a man's fall. The replay then cut to the reward while the stage still played
   the boss's 800 ms fall.
   - Test: `gives a boss felled by the Work that ends its fight a boss's fall`.

The template is the harness's, so I filed its version of these faults as ask `T7-template-beats`.

## Asks for the contract (shape.tsx), for the architect or the integrator

- **`DelveView.foes: Readonly<Record<number, string>>`** (each foe's content id by uid).
  - The fold adds an entry on `arrived` and never drops one. `differ` ignores it, as it ignores `fired`.
  - With it, a foe the step felled keeps its weight and swing. Today the cue table guesses one of them: the
    first-come foe felled by the step that ends a boss's fight is the boss. That guess fails when Maren falls before
    her Watch, and when a wolf snaps and is felled by the same Work (its snap is then a plain `bite`).
  - The shell's own stage fixture keeps weights on its view the same way (`test/stage/fixture.ts`).

## Findings for the other units of this lane

1. **A laid card can come back to its block (engine and fight units).** A laid card that is discarded as the Work
   ends and drawn again as the next turn starts is still in `shown.row`, and it is back in the presented hand.
   - "Shown.row's cards still in the presented hand" therefore draws it on its block again until the replay settles.
     The draw's flight finds no card in the hand zone.
   - Evidence: seed 1, Wolves at the Fold, row Cairn@0, Pick@1. The Pick (uid 1) flies from `block:1` to the discard
     pile at 3388 ms of the replay. It is drawn back at 5776 ms. The clearing `RowEvent` comes last.
   - Fix, either of:
     - the fight draws a laid card on its block only while the presented turn is the Work's turn
       (`view.inner.encounter.turn`);
     - the engine puts the clearing row block right after the pack's `endTurn` block.
2. **The tell's hold has nothing to show.** A tell past the light holds 360 ms. The waiting figure comes from the
   observation, so nothing new shows until the step settles. If sceneOf draws told figures from `m.obs`, they show
   before the Work plays.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Every card hit on a foe is Wren's swing, including hits by things that stand (a Struck Lode, a Fold's mend, Topple) | Only laid edges swing; a built thing's hit lands with no attacker | No event says which card hit. The fire's card is in `Model.shown`'s `turn.fires`, and the cue table cannot read that | In `wrensBlow`, skip fires whose block holds a built thing, once the view carries it |
| One attack for each fire, naming every foe that fire strikes (swing `raise`) | One attack for each hit, as the template does | The shell's Strikes and timeline take one attack with several hits; a Sledge swings once | Emit one attack for each hit |
| A foe whose every hitting move is a bite swings `bite`; all others `blow`; a snap by a foe gone from the newest observation is a `bite` | Every foe `blow`, as the template does | `ActionDef.how` is in the pack. The first game's director chose the swing from `how` in the same way | Return `"blow"` in `swingOfDef` |
| Shy and stone show as a status stamp (`lit`, `stone`) with the shell's jolt | The foe's hit pose, or nothing until the intent turns at settle | L74: combat is read by eye, symbol first | Return `[]` for both |
| A dig shows Wren's `contact` pose as well as a hold | Only a hold (the architect's line) | The dig is the theme's first verb. Without the pose, nothing on the stage moves when the seam is dug | Drop the pose in `mechBeats` |
| A hit's popped number is what reached health, and a hit taken whole pops 0 | The full hit, as the template does | The plate's health and Guard change by those amounts. A pop of 8 beside a loss of 2 does not match them | Set `amount: e.amount` in `hitBeat` |
| Hold lengths (ms at Normal): fire 280, wall 200, dig 320, ring 220, tell 360 | Other lengths | A first Work replays in about 6 s at Normal | `HOLD` in `beats.tsx` |

## Late notes

Read at the start, at each append to my notes, and before finishing: LN1 to LN35, with no new rows.

- **LN5** (taken): attacks wind up and step in, hits react, foes and Wren alike. The idle comes from the stage figures'
  weights, which come from sceneOf.
- **LN34** (taken): the cue table holds no word a player reads.
- **LN9** and **LN25** are other units' parts of this stage. The rest are other stages' rows.

## Asks filed

- `T7-template-beats` (to harness): the template's same-cue attack, its `blocked`, and its weight for a fallen foe.
- `T7-mech-about` (to harness): core's `mech` event names nothing it is about, so a shy in a Work names no foe, a
  broken wall cannot fly from its block, and the course's numbers wait for the step to settle.

## Open

- A shy during a Work stamps no foe until `T7-mech-about` lands. A shy as a turn starts is stamped.
- A fallen foe's weight and swing are guessed until `DelveView.foes` lands.
- Finding 1 above: a laid card that is discarded and then drawn in the same Work comes back to its block.

## Left

- Wiring `cues` into `index.tsx` (the words unit), and the integrator's drawing and input loops on one build, where
  the stage plays these beats.
- The beats are tested on the replay's timeline, not watched on the stage. The lookers judge them at the three motion
  levels.
