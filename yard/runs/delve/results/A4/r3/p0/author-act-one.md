# A4 r3, act one: later arrivals and a common that hits and cracks

The act-one author's result for round 3. LN482 gave this seat three things: read Act 1 once against the rows, the
fight-opening effects that must reach a later arrival (LN466, LN476), and the commons that start Cracks (LN465,
LN478). All three are done in the gameplay lane. My tests pass. The files only this seat wrote are checkpointed
(8144bbbf2, be7f4f834). Four files I share with the other seats are not checkpointed; they are listed below for the
integrator's join.

## Carried and dropped

- Round 2's work is carried whole, as LN482 asks. Nothing it built is taken out.
- Act 1 is unchanged. I read `yard/games/delve/content/act1` once against the round 3 rows. None of its lines is
  about a keepsake that marks every foe, about a later arrival, or about which cards start Cracks.
  `yard/games/delve/test/act1.test.ts` passes (13 tests).
- Nothing is dropped.

## Later arrivals (LN466, LN476)

The owner's report: "Artifact that makes everything cracked doesn't fire on new entrants." It is a real fault, and
it was not Bag of Wedges alone.

What I found at the lane's head (4306f935f): four keepsakes give every foe something only through core's
`encounterStart` trigger. These are Bag of Wedges (Cracks 4), Cold Chisel (Undermined 1), Glass of Glowworms
(Blinded 1) and Sun-Stone (Rise 1). A foe that comes in later goes through core's `addEnemy`
(`yard/packages/core/src/engine/encounter.ts`). The noise's arrivals, the waves a cleared room brings, summons and
plan.ts's copy all enter this way, and none of them got the gift. Core had no hook for an arrival. Sun-Stone's light
was already right: the fight is lit for the whole fight (`litAlways`), so a later foe is lit. Its Rise was missing.
Pocket Mirror reads the first turn's moves, not the foes, so it is correct as it is. No card's words give every foe
something as a fight opens.

The mend:

- **Core.** There is a new trigger, `enemyArrived` (`yard/packages/core/src/ops.ts`, rule 54). It fires once for
  each foe that comes in after the encounter started, with that foe as its subject. It does not fire for the foes the
  encounter starts with. `addEnemy` fires it and resolves it at once through `runPushed`
  (`yard/packages/core/src/engine/interpreter.ts`), before the foe shows its intent. The intent is shown only if the
  foe is still standing. `yard/packages/core/src/text/render.ts` renders the trigger as "Whenever an enemy arrives,
  ...". The core test fake interpreter got the same `runPushed`.
- **Delve.** `everyFoe(status, stacks)` in `yard/games/delve/content/keepsakes/core.ts` pairs the opening gift with
  the same gift on `enemyArrived`. The four keepsakes use it.
- **Words** (`yard/games/delve/mechanics/course/keepsakes.ts`, dated): "Every foe gains Cracks 4 as it comes into a
  fight." The other three use the same form. Sun-Stone: "Every fight starts with a light lit for the fight, so every
  foe is lit. Every foe gains Rise 1 as it comes into a fight."

The regression test is `yard/games/delve/test/late-arrival.test.ts` (6 tests). It covers the noise's arrival on a
later turn with each keepsake held, the arrival's move staying visible, a second wave, a summon of two, the opening
foes gaining each gift once only, a census over the pack's keepsakes (any `encounterStart` gift to every foe needs
an `enemyArrived` twin), and the words. At HEAD 4306f935f, 5 of the 6 tests fail. With the mend, all 6 pass.

## The commons that start Cracks (LN465, LN478)

Before this round, the commons that put Cracks on a foe that has none were Wedge (the front foe), Scoring Iron
(round 2: it hits the farthest foe and cracks it) and Plug Drill (every foe, but only from the card's face). LN478
counts round 2's starters toward the row, so Scoring Iron already counts as the hit-and-crack common.

I added one common: **Spalling Hammer**, an edge of the quarry road
(`yard/games/delve/content/pool/quarry.ts`). It hits the front foe for M and gives it M Cracks. At stone its words
are "Edge. Hit the front foe for 5. The front foe gains 5 Cracks." It is drawn from the client/skin models
(`["fell","hammer",copper,"spike"]` in `client/skin/cards.ts`), with no picture file, as LN491 asks.

The numbers come from measurement (scratch snapshot of HEAD plus the card; t2 bot, Hard, 120 dev seeds, paired, one
card added to the starter):

| arm | encounters vs base 4.91 | health after 3 fights |
|---|---|---|
| Wedge | +2.83 | +13.5 |
| Scoring Iron | +2.82 | +14.9 |
| Spalling Hammer | +2.81 | +14.7 (each ±3.8) |
| Bar + Spalling / Bar + Scoring | +3.58 / +3.79 | |

`sim:fights`, paired per fight: Spalling against Scoring Iron is equal (Act 1 damage taken -0.0 [-0.7, 0.7], Act 2
+0.6 [-1.0, 2.1]). Spalling against Wedge takes 4.5 less damage in Act 1 [-6.4, -2.6] and plain fights last 5 turns
instead of 6, so the hit counts. Spalling is no stronger than its common peers, so the numbers stay at M/M.

Tests in `yard/games/delve/test/pool/quarry.test.ts`:

- the card at stone and at bluesilver;
- a hit that fells the front foe leaves the Cracks on the new front foe (LN447);
- a Bar to its right feeds on it;
- its words;
- the LN465 census: at least 3 commons start Cracks through their ops, and one of them hits the foe it cracks. This
  census fails at HEAD, where the count is 2.

## For the integrator's join (shared files, not checkpointed)

- `yard/games/delve/content/pool/skeleton.ts`: the `spalling` POOL entry after `freezethaw`, `spalling` in Cracks'
  `appliedBy.cards`, and `spalling` in the quarry road's partners. Act-two's Lamp Niche and Wedge Cairn are in the
  same file.
- `yard/games/delve/bible/plan.ts`: the card count. I set it to 105, and act-two made it 106.
- `yard/games/delve/test/pool/contract.test.ts`: 41 commons. Act-two's 43 uncommons are in the same file.
- `yard/games/delve/client/skin/cards.ts`: the `spalling` recipe. Act-two's `wedgecairn` is beside it.
- Art handoff change list: `card.delve_spalling` added. LN482 gives writing the handoff to the integrator.

## Checks

- Typecheck: core and delve are clean.
- In the lane: `games/delve/test` and `packages/core/test` give 1932 passed and 1 failed (below).
- `node games/delve/bible/sync-rules.ts --check` is in step.
- Gate checks on the lane, written to scratch: `engine.player-text-words` passed (825 examined) and
  `story.no-text-says-no-effect` passed (1618 examined).
- I did not run the full stage check. It waited on the worker lock behind another game's stage end, and I stopped
  it. In its first results, `content.act-seams` failed; that check belongs to the owner's ask A4-seam-scenes, not
  this seat.
- `yard/games/delve/test/room-waves.test.ts`, the test "the strongest rung's Crawlers on run seed 1000773 ends
  before the cap", times out in the lane (209 s against its 180 s cap). Under the same load it passes in 66 s with
  only my work and in 71 s at the lane's committed head be7f4f834, which holds every seat's checkpoints. The extra
  time comes from other seats' work that is not yet checkpointed. The integrator should look at this at the join.

## Done and open

Done: LN466 and LN476, with a core `enemyArrived` hook, four keepsakes mended, their words, and a regression test
that fails before the mend. LN465 and LN478, with Spalling Hammer as a measured common, its tests, a census, and its
drawing from models. Act 1 was read and is unchanged.

Open:

- The integrator's join of the four shared files above.
- The room-waves timing above.
- The run policy has no fitted weight for Spalling Hammer. Scoring Iron and round 3's other new cards have none
  either. Each gets one when `pnpm sim:fit` runs again (LN166), in the whole-game loop or in A6.
