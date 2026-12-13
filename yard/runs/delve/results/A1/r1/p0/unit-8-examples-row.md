# A1 r1 p0: unit-8-examples-row

This is unit examples-row of the architect's plan (A1, delve, round 1). Lane: gameplay, `yard-trunk-lanes/gameplay`. My
one path is `yard/games/delve/examples/row.ts`. It is uncommitted.

## What was done

- `examples/row.ts` holds the row's 20 examples, the ids in its header and nothing else. Each one is a core
  `ModuleExample` that plays a fight of the pack (`content/fights.ts`) through the real `step`, at the pack's numbers.
- Each foe move that a check reads is either a stated pick or part of a repeating pattern. Each shuffle that a check
  reads is stated.
- All 20 examples pass through core `runExample`. They also pass in `test/examples.test.ts`, the rules unit's file
  (48 of 48 tests green: every example in the pack, plus the test that ids are unique).
- I changed each of the 130 expect checks in turn (scratch `mutate.ts`). All 130 changed checks fail, so no check
  passes without being read.
- I also set nine of the course's tuning switches away from the rule, one at a time (scratch `plants.ts`). Each one
  fails the examples that play its rule:
  - `firstHand` 0 fails first-hand and first-hand-shuffle.
  - `wallFlat` "flat" fails wall-falls and guard-first.
  - `wallsFirst` fails work-order and guard-first.
  - `drawOver` 3 fails both draw examples and both first-hand examples.
  - `lampFree` off fails beside.
  - `digReach` 2 fails face-too-soft.
  - `batter` 3 fails guard-first.
  - Stone M 6 fails 11 examples.
  - `magnitudePast` 5 fails tier-stacks.
- `tsc -p games/delve` reports no errors in `row.ts`. Its one error is at `examples/spikes.ts:313`, which is unit 9's
  file.
- The text game plays the examples: `pnpm play --game delve --example snap-walled`.
- The text game prints a title as "Example <title>, with its stated rolls". So each title is one plain sentence
  (WORDS.md rules 4 and 7, LN34). No title has an id, a label or the word "promise".

## Promise, rule, example, test

Every example runs in `test/examples.test.ts`. That file titles each example with its rules and promises from
`bible/rules.json`.

| Example | Rule | Promise | Fight | What it plays |
|---|---|---|---|---|
| work-order | course.work-order | 1 | 7, the Great Tor | A wall from the last Work fires in block 1 and mends from 6 to 11. Then PickA fires, WallB is built and fires, and BraceA fires, in block order (`events`). |
| width | course.width | 2 | 4, the Bear | Energy is 0 and no card can be played alone. A Mattock, a Pick and a Brace fill 4 blocks (2+1+1). A Mattock that would run off the course is refused. |
| next-empty | course.next | 3 | 4 | Read the Grain lifts both cards to its right. The Chisel's lift into an empty block is `nothing:1`. A Read the Grain on the last block is `alone:0`. |
| tier-stacks | course.tier (stacks, twice) | 4, 32 | 16, the Mender | Two roots-metal Picks: one lift fires at 5 (34), two lifts fire at 6 (44), past roots-metal. In the next Work both fire at their own 4 (24). |
| stands | course.stands | 5 | 4 | A Hone is built after the Pick to its left fires. It stays in the exhausted pile, keeps block 2, and fires again in the next Work. |
| beside | course.stands | 5 | 3, the Diggers | A Lampstone leaves block 2 after its Work and its block is free. It fires from beside the course (`@-1`) as the next Work starts. It lights the Digger behind the front: `lit` turns true and the intent "Two Blows 6x2" shows. |
| full-course | course.full | 26 | 2, the Risen Stone | Two walls and a Hone stand, and Frost Grind freezes block 4. Block 4 is refused as frozen. A Pick over WallA is taken: WallA is `cleared` as the Work starts, goes to the discard pile, and is dealt by the next shuffle. |
| wall-falls | course.wall-flat | 18 | 4 | The Maul breaks a wall of 10 (`broke`). Its block is free, and the wall comes back in the next hand. |
| fold-flat | course.wall-flat | 18 | 4 | The Fold lies flat and keeps its block. It stands again with 5 (`stood:5`). The Swipe's second 9 passes it whole (health 59 to 50). |
| guard-first | course.guard-first | 6 | 14, the Mason | The reach of 14 x2 passes both walls and meets Guard. The Watch's 14 meets Guard 6, then 8 on the nearer wall. The Break of 34 meets Guard, then batters the nearer wall (17), then the other (25), then Wren. |
| face-dig | course.face | 7, 16 | 4 | A stone Pick on the meadow's face digs 2 bluesilver in place of its hit. The dig holds through the foes' turn. The fight is won and `carried` ore.2 is 2. |
| face-too-soft | course.face | 7 | 9, the Shell-Beast | On the lake-iron seam a stone Pick is too soft and hits for 5. A Hone to its left lifts it to bluesilver, and it digs 3. |
| face-covered | course.face-covered | 19 | 4 | A Hone on block 4 covers the face. The face is gone, the seam is untouched, and a Pick on block 4 is refused. |
| draw | course.draw | 13 | 4 | 6 cards on 4 blocks. A Set a Prop makes 5 blocks, and the next hand is 7. |
| draw-shuffle | course.draw (pile, across a shuffle) | 13 | 4 | 4 cards are left in the draw pile against a draw of 6. The 4 come first, then 2 from the stated second shuffle of the discard pile. |
| first-hand | course.first-hand | 20 | 4 | The Fold and the wall it counts come first. Then the shuffle's order follows, with the Hone and the Lampstone where it put them. |
| first-hand-shuffle | course.first-hand (pile, across a shuffle) | 20 | 4 | 2 worked edges against 1 wall, so Temper comes first. The Lampstone is passed over against one foe, so the Hone is second. The second shuffle deals in its own order and leaves the Hone low. |
| used-up | course.used-up | (none) | 4 | Set a Prop fires, widens the course and goes to the exhausted pile. The next shuffle does not deal it. |
| snap | course.snaps | 24 | 1, Wolves at the Door | A wolf in the dark snaps into Guard. A wolf felled by a lake-iron Pick does not snap. Rise 2 does not add to a snap of 6. |
| snap-walled | course.snaps | 24 | 1 | Pick, Wall, Pick: the first Pick draws a snap and the second draws none. |

## The three measures, as far as my examples read them

These are the rules unit's to report. Here is what my examples show:

- **Sibling edges.**
  - course.next: "next" with nothing there is `nothing:1@2/Chisel`. "To the right" with nothing there is
    `alone:0@3/Grain`. Each says so in its own event, as the rule's `edge` says.
  - course.full: with blocks free, a card is not laid over a thing that stands. face-covered's refusal says so ("Hone
    is on block 4, so lay Pick on block 1, 2 or 3"). With none free, full-course lays a card over a thing that stands.
- **Second use against first** (`stack.second-use`, tier-stacks): at roots-metal the first lift adds 10 (24 to 34) and
  the second adds 10 (34 to 44). At stone the same row adds 3, then 4. The second is at least the first.
- **Fizzle.** I made no census. In my 20 examples, the resolutions that did nothing are the Chisel's lift into an empty
  block, a Read the Grain on the last block, and a Hone whose next block is empty or off the course. The course says
  each one in its own event.

## Findings for others

- **The battered-wall event carries no `about`.** This is the course unit's path, `mechanics/course/index.ts`,
  `strikeWalls`. A battering hit emits `walled` through `emitMech` with no `about`. Every other wall event passes its
  `about` through `emitAbout` (LN38). So a screen cannot tell which wall took a batter. guard-first checks the events
  as the engine makes them now: `walled:17` and `walled:25`. If the branch gains its `about`, those two become
  `walled:17@1/WallB` and `walled:25@0/WallA`.
- **course.first-hand has more clauses than two examples can show.** The first hand holds only two cards, so with a
  counting spike and its wall in the deck no other clause can show. first-hand plays the Fold with its wall.
  first-hand-shuffle plays "the kind the deck holds more of" and the light passed over. Three clauses are left to
  `test/course.test.ts`: of two alike the higher tier, no second of the first's kind, and the growing spikes dealt as
  any other card.
- **The refusal words are the course module's as of my last run.** The course unit is still changing them
  (T7-refusal-fit): width (a Mattock off the course), full-course (block 4 frozen) and face-covered (Hone on block 4).
  If the words change, those three `refused` checks change with them.

## Decisions

- **guard-first plays the Mason over four Works.** That is the one fight where a reach (turn 1), a plain strike (the
  Watch he calls, turn 3) and a batter (turn 4) all meet standing walls. The alternative is two Works at Watch on the
  Shelf, which shows Guard, the nearer wall and the reach but not the batter. To overrule: play fight 11 for two
  Works and leave the batter to `test/course.test.ts`.
- **first-hand-shuffle has its own deck.** It shows Temper over the Fold, the light passed over, and a second shuffle.
  The alternative is first-hand's deck in another order, which shows only the shuffle's order again, because the Fold
  and its wall fill both places. To overrule: give it first-hand's deck and another `shuffles[0]`.
- **A deck smaller than the draw is drawn whole each turn.** Only the shuffles a check reads are stated. The
  alternative is one long stated order per example, as examples-noise does. To overrule: state every shuffle.

## Open

Nothing of my own.

## Not done

- The battered-wall event's `about` is the course unit's to add (above).
- The rules sync and `test/rules.test.ts` are the rules unit's. Today 3 of its 7 tests fail on sentences the course and
  noise units split. None of the failures names a row example.
