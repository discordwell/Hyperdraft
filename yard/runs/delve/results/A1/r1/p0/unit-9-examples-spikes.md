# A1 r1 p0: unit-9-examples-spikes

Unit examples-spikes of stage A1 (rules and engine) of `delve`. Lane: gameplay (`yard-trunk-lanes/gameplay`). One path
written: `yard/games/delve/examples/spikes.ts`, uncommitted.

## What was done

`examples/spikes.ts` holds the 16 examples its header owes, each a core `ModuleExample` played through the real `step`.
Every one passes in core's `runExample` (unit examples-core's) and in `test/examples.test.ts` (48 of 48 on the lane).
A second, independent runner in my scratch folder agrees. Changing any one of the 103 checks by one fails its example.

| Example | Rule | Promise | What it plays |
|---|---|---|---|
| spike-grows | course.spike (twice) | 12 | Struck Lode strikes every foe for 3, then 6 at a Work with nothing laid; its number 1, then 2; one ring each Work |
| drive-home | course.count | 25 | One Cairn to its left: 2 hits at bluesilver (16); the Cairn laid to its right counts only next Work: 4 hits at lake-iron (48) |
| count-rises | course.count (twice) | 32 | One, two, three Cairns: 2, 4, 7 hits (16, 48, 168) |
| fold-strike | course.fold-strike | 28 | Walls built under the Fold hit 5, 10, 20; next Work each wall and the Fold gain and hit 20, and a fourth wall hits 35 |
| fold-two | course.fold-strike | 28 | A bluesilver Fold and a stone Fold: walls gain 8 a step, not 13; the smaller Fold never rings |
| temper-row | course.temper-row | 29 | Beside the course: one worked edge lifts every edge 2 tiers (the stone Pick too), two lift 6; a Pick on the face digs and counts |
| temper-set | course.temper-row | 29 | In the Work it is laid: only edges to its right, one step fewer (2 for two, 6 for three, by forecast); the edge to its left fires at its own tier |
| temper-forecast | course.temper-row | 30 | The forecast shows 4, then 8 when a second worked edge is added; the Work fires them at 8 (128 lost) |
| light-room | course.stands, course.spike | 33 | Leaves its block after its Work, lights the foe behind, strikes every foe 5, then 10 from beside the course |
| lode-ore | noise.heard | 22 | Loose ore is not the seam's (seam 4, dug 0, loose 1); its ring is heard as ore, so a Muffle to its left quiets it |
| unlit-strike | light.fell | 14, 21 | The Digger behind the front shows no intent; its hits pass Guard 12 (Wren 60), then meet a wall of 16; a Lampstone shows its intent |
| shy-once | light.fell-shy | 21 | The wolf behind shies as the light falls; the wolf that comes in at turn 2 shies as it comes; neither shies again |
| shy-lit-already | light.fell-shy | 21 | A second Lampstone shies no one, and all three wolves bite |
| ravenous | light.salt | 14 | Lake Eels at Ravenous 3 bite 15; a light laid settles them before they act, and they bite 12 |
| hall-dark | light.hall | 14 | Every intent, the front one's too, reads none until a Lampstone stands |
| moves-order | light.order | 27 | An unread Mender opens on its first move and goes on in order; a light then shows its third move as next |

The stacking rules, each played twice with the second use beside the first (`stack.second-use` asks the second to be
worth at least the first):

| Example | First use | Second use | Third |
|---|---|---|---|
| spike-grows | 3 to each foe | 6 | |
| count-rises | 16 (2 hits) | 48 (4 hits) | 168 (7 hits) |
| fold-strike | 5 (no step) | 10 (one step) | 20 (three steps) |
| temper-row | 2 tiers (36 lost) | 6 tiers (64 lost and 6 ore dug) | |

Verification on the lane: `tsc -p games/delve` clean; `vitest run games/delve/test/examples.test.ts` 48 passed; the text
game plays `--example temper-forecast`.

## Filed

- **A1-forecast-bounds** (to harness). `mechanic.contract` fails on the lane. Its forecast clause refuses a fire at -1,
  which is a thing beside the course, and a tier over the top tier, which delve's tiers allow since they have no top.
  The course's new `endTurn.forecast` makes both, and temper-forecast and temper-set check both. The stage bar needs
  that check to pass.

## Decisions

- **count-rises plays the Cairn road with one, two and three Cairns.** The Fold's count rising is played in fold-strike
  (one counted wall, then two, in one row) and Temper's in temper-row (one worked edge, then two). The alternative was one
  example holding all three roads, but in one fight their standing cards lift each other and the numbers stop reading.
  To overrule: the rules unit adds fold-strike and temper-row to promise 32's examples, or a later round splits
  count-rises by road.
- **moves-order is set in the Old Country's dark.** Its last clause ("a foe that loses a move skips it, and its order runs
  on") is not played. In this content only False Dawn and a shy make a foe lose a move. They reach night things only, and
  the night things that repeat their moves (the Woken Bear, the Great Tor, the Shell-Beast) always stand where they are
  lit. The alternative was the Bear and a False Dawn on the meadow, which plays the skip lit and drops the dark half,
  promise 27's own sentence. To overrule: add an example id for the skip (the Bear, False Dawn, Swipe on turn 2).
- **The roads' fights are the Mason's (fight 14).** His first two moves strike past walls and call a watch in behind him,
  so no Guard and no fallen wall moves a road's numbers in three Works.

## Open

- `mechanic.contract` fails on the course's forecast until ask A1-forecast-bounds is answered or the course changes its
  forecast. If the course drops the -1 fire instead, temper-forecast's two forecasts lose their first entry.
- `test/rules.test.ts` is red on sentence sync and length. Those are the rules unit's to fix, and none of the reds is on
  these 16 ids.
- The Temper and Cairn examples use the tuning as it stands. A3's retune (LN138, LN147) will move their numbers.

## What is not done

- moves-order does not play the skip clause of light.order (see Decisions).
- promise 12's half "Raise the Fold and Temper read a count and never grow" is played by temper-row and fold-strike, not
  by spike-grows. The promise table lists only spike-grows.
