# A4 r2 p0 author-act-two

Seat: author, lens act two, round 2. Parts from LN462: act two read once against the rows; the smith's road without the
word "worked" (LN449, LN445, LN450, LN451, LN456); the late offers (LN439, LN440, LN461).

Checkpoints of unit `author-act-two`: c02839283 (60 files), 18b47970e (7 files), bf5e7ce51 (5 files) and 38f207b74
(`test/room-waves.test.ts`). Shared files went in whole, with the other seats' edits as they stood:
`mechanics/course/index.ts`, `keepsakes.ts`, `words.ts`, `content/pool/skeleton.ts`, `ops/counts.ts`, `bible/plan.ts`,
`examples/spikes.ts`, and the client's `course.tsx`, `table.tsx`, `turn.tsx`, `shape.tsx` and `index.tsx`.

## Done

### The smith's road without "worked" (LN449, LN445, LN450, LN451, LN456)

No card, rule, keepsake, keyword, tooltip or glyph title says "worked" now, and no edge carries a mark. The code has no
`worked` field, op, count, keepsake point or keyword. Each smith card does something the row shows, inside the Work, so
the damage preview (act-three's `preview`, LN446) shows it.

| Card | Now | Before |
|---|---|---|
| Temper | "Each edge to its right gains 2 tiers for each edge there." Counts every edge to its right, whatever its metal. | Lifted by the count of worked edges (2, 6, 12) |
| Anvil | "Stays on its block. Every edge to its right fires two tiers higher." | Made every edge to its right worked |
| Keld's Mark | "Every edge to its right fires a tier higher for the rest of the fight. It makes 2 noise as it fires." | Made the edges of its Work worked |
| Draw the Edge | "If the next card is an edge, it fires twice." | Read a worked edge and gave it a tier too |
| Edge on Edge | "The next card, if it is an edge, fires once more for each edge you lay this Work." | Counted worked edges |
| Keld's Heirloom (rare) | "Each time it fires, it fires a tier higher for the rest of the fight. The forge raises it two tiers a time." | Was worked by its card |
| Hone | Unchanged: "The next card fires a tier higher for the rest of the fight." | Its kept tier also made the edge worked |
| Keld's Stamp (keepsake) | "Your Picks fire a tier higher and no longer dig." The face shows the tier. | Made the Picks worked |
| Bellows Chain (keepsake) | "Each edge a Temper lifts fires once more, and rings each time." | Followed worked edges |

Two other meanings of "work" in player words went too (LN450, "Work keeps one meaning"): the keyword "Leaves its block"
said a card "keeps working" (now "it fires at every Work"), and the keepsake offer said "It works for the rest of the
run" (now "You keep it for the rest of the run."). Both carry a dated comment. The bible's Temper promise and its
scale words say the new count (`yard/games/delve/bible/plan.ts`, `rules.json` regenerated).

#### Which count, on measurement (LN456)

LN456 offered two counts: every edge to the right, or the edges raised at the forge (above the starter's stone). Both
are built as a tuning switch, `temperBar` "every" | "raised" | "place" in `yard/games/delve/mechanics/course/tuning.ts`,
and the steps as `temperPer` with `temperShape` "rising" | "flat".

Why metal was ruled out before (LN297, LN301, LN302, A3 r2): the forge's raises of the starter's own Picks, Chisel and
Mattock fed Temper for free, and the run became a cruise. The arms show the same shape under "raised".

200 Hard runs an arm, the reference player (`games/delve/players/run-policy.json`), dev seeds 0 to 199, Temper added at
the start. "take" drafts as the policy does; "none" takes no card after.

| Arm | Won (take) | Losses by act 1/2/3 (take) | Won (none) |
|---|---|---|---|
| Bare starter | 20.0% | 70/58/32 | 1.0% |
| + Drive Home | 16.0% | 75/57/36 | |
| + Raise the Fold | 15.0% | 75/52/43 | |
| Card bar, step 2 (A3 as shipped) | 12.5% | 81/61/33 | 2.0% |
| Raised, rising 1 | 6.5% | 139/35/13 | 9.5% |
| Raised, rising 2 | 21.5% | 84/20/53 | 36.0% |
| Every, rising 1 | 12.0% | 64/73/39 | 20.5% |
| Every, rising 2 (2, 6, 12) | 32.0% | 13/33/90 | 47.5% |
| Every, flat 1 (1, 2, 3) | 2.0% | 151/32/13 | 5.5% |
| Every, flat 2 (2, 4, 6), chosen | 18.5% | 27/58/78 | 22.0% |

Confirm seeds (200, Hard): every flat 2 17.5% (37/52/76); every rising 2 29.0% (19/29/94); A3's card bar 18.0%
(81/42/41); the bare starter 23.0%. Paired against A3's card bar, every flat 2 wins -0.5 [-7.4, +6.4] points: the count
changed and the strength did not. Its runs lost in Act 1 differ by -22.0 [-30.8, -13.2] points.

Chosen: every edge, flat 2 (2, 4, 6).
- "Raised" brings back the cruise LN297 named. Act 1 is hard (84 losses), then Act 2 loses only 20, and with no draft
  it wins 36%.
- "Every" needs no word but "edge", so the card says what the row shows (LN450). It also fits LN146: Temper powers up
  the attack cards the run starts with.
- Rising 2 is strong (32%, and 47.5% with no draft). Flat 2 is the step down from strong that sits with the other seeds.
  Flat 1 is so weak that the player lays it as a trap.

#### Temper's opening (LN438)

Every edge counts from the first Work, so Temper lifts the starter's own Picks, Chisel and Mattock at once. The
opening is easier with Temper than with the other seeds. 200 Hard runs each, dev seeds 0 to 199, on the lane's
economy (Act 1's offers at stone):

| Seed | Won | Losses by act 1/2/3 |
|---|---|---|
| None (the bare starter) | 30.5% | 67/43/29 |
| Drive Home | 28.0% | 72/40/32 |
| Raise the Fold | 27.5% | 72/41/32 |
| Temper, lifting in the Work it is laid (`temperSet` "whole", shipped) | 29.5% | 26/40/75 |
| Temper, one step less in that Work ("fewer") | 27.0% | 47/41/58 |
| Temper, nothing in that Work ("waits") | 18.0% | 52/52/60 |

Paired on the same seeds against Drive Home, Temper "whole" wins +1.5 [-6.5, +9.5] points, and its runs lost in Act 1
differ by -23.0 [-31.3, -14.7] points. "Fewer" against "whole" loses +10.5 [+5.8, +15.2] points more runs in Act 1,
and its wins differ by -2.5 [-7.8, +2.8] points.

Kept: "whole". LN167 R1 ruled that Temper keeps its lifts while it is no stronger than the other roads, and that
`temperPer` steps down before any lift is taken away. "Whole" sits with the other seeds overall. Flat 1 is the next
`temperPer` step, and the player lays it as a trap. "Fewer" would also add a clause to the card ("In the Work you lay
it, it lifts one step less"), the kind of word LN445 asked to cut. Temper's shape (an easy opening, a hard Act 3)
against LN438 goes to A6 as an open item, with these arms.

### The late offers (LN439, LN440, LN461)

- Core: an optional `Economy.offerTierByAct` (`yard/packages/core/src/content.ts`): a tier for each act and the share
  that arrives one tier below. `offerTier` in `yard/packages/core/src/run/rewards.ts` reads it, rares included, and
  never goes below the found tier. The Trader uses it too (`run/fence.ts`). A game without it keeps rule 125 as it was.
- Delve (`yard/games/delve/content/index.ts`): the act's tier is its seam metal (bluesilver, lake-iron, roots-metal:
  tiers 2, 3, 4), what the forge raises a card to there. LN440's split was built first as given, half at the act's tier
  and half one below, with a dated comment quoting it. So Act 3's offers are tier 3 or 4.
- Moved on measurement (LN461), Act 1 only: its share one below went from 5000 to 10000, so an Act 1 offer is stone, as
  before. Acts 2 and 3 stay as given. The dated comment says why, and `run/changes.tsv` holds the row.

| Offers (bare starter, Hard, reference player) | Dev won | Dev losses 1/2/3 | Confirm won | Confirm losses 1/2/3 |
|---|---|---|---|---|
| Rule 125 as it was (Act 2 a quarter up, Act 3 half) | 18.0% | 67/59/38 | 26.5% | 71/42/34 |
| LN440 as given | 34.5% | 53/43/35 | 41.5% | 55/29/33 |
| LN440 with Act 1 at stone (shipped) | 30.5% | 67/43/29 | 38.5% | 71/24/28 |

Paired on the confirm seeds: from the old rule to the shipped offers, +12.0 [+6.9, +17.1] points of runs won. From
as given to the shipped offers, +8.0 [+4.2, +11.8] points more runs lost in Act 1, and -3.0 [-7.6, +1.6] points won.
As given, the Act 1 offers at bluesilver cut the opening's losses from 67 to 53 (dev) and from 71 to 55 (confirm).
That goes against LN438's tricky opening. LN439 is about late offers, and in Act 1 the deck stands at stone until its first forge. With
Act 1 kept, the opening loses the same 67 runs as before, and Acts 2 and 3 get the late offers.

Old saves still open: no card or relic is added, renamed or dropped, and an offer already rolled is kept in the save.

`run/changes.tsv` holds the offers' row (target `hard.beatable`, +12.0 [+6.9, +17.1] points won, confirm, paired).
Temper's count has no row there: it is the design LN456 set, not a tuning move toward a band, and its wins did not move
on confirm. Its arms are in this report and in the dated comments of `mechanics/course/tuning.ts`.

### Act two, read against the rows

No change. No row since LN438 names act two. Its words have no "work" (LN449). Its foes' and fights' numbers are A6's
to tune (LN438). Act two is carried whole from round 1: `yard/games/delve/content/act2/` and
`yard/games/delve/test/act2.test.ts`, which passes.

### What my cards need of act-three's preview function (LN446, LN457)

Nothing more than its one rule. The Anvil's lift, the kept tiers (Keld's Mark, Keld's Heirloom, Hone), Keld's Stamp's
tier at the Work's start and Bellows Chain's extra fires all happen inside `work()`, so `preview` sees them, and their
hits go through the port's `hit`. Draw the Edge's `twiceIf` and Edge on Edge's `timesPer` are in its later-fires list.
Act-three's `client/test/preview-is-the-fight.test.tsx` passes on the lane with these cards.

## Tests

- `yard/games/delve/test/pool/edge.test.ts`, rewritten. It covers each count (every, raised, place), that a kept tier
  is no mark, each smith card's act on a row and its words, and `edgeBarWords`. Its census is the regression test for
  LN449 and LN451: no card, rule, keepsake or relic says "worked", and "work" appears only as the Work. It fails on the
  lane's head before this round (f4e18c714) and passes after.
- `yard/games/delve/client/test/words.test.tsx`: no keyword or glyph title says "work" for anything but the Work.
- `yard/games/delve/test/late-offers.test.ts`, new: Act 1's offers are stone, and Acts 2 and 3 offer the act's tier or
  one below, about half each. This holds for rewards and the Trader, and for a boss's rares. It fails before the change.
- `yard/packages/core/test/run/rewards.test.ts`: rule 125 under `offerTierByAct`.
- Changed to the new cards: `test/pool/{keepsakes,counts,revise-r2,roads,contract,fixer-r2,rules}.test.ts`,
  `test/{scales,course-check,course,work,runs,forks,value,probes-r8,probes-r10,pack,first-minute,pilot}.test.ts`,
  `test/helpers/fake-port.ts` (its fixture's bar is "raised", the old metal arithmetic), and
  `client/test/{engine,fight}.test.tsx`.
- Words and comments that still said "worked": an example's title (`examples/row.ts`, first-hand-shuffle),
  `content/seeds.ts`, the fork descriptions in `players/forks.ts` ("raised at the forge") and `mechanics/types.ts`.
- `test/pool/lode.test.ts`: Keld's Stamp's Pick hits a tier higher. `test/helpers/fake-port.ts` keeps its fixture on
  the old rising steps (1, 3, 6), which the unit tests' numbers were written on.
- The whole delve gameplay folder on the lane (`games/delve/test`, 61 files), before the last fixes: 1,287 pass, 3 fail.
  - `game.test.ts` timed out under the machine's load and passes alone.
  - `room-waves.test.ts`, first arm: it timed out. The run on its seed now goes two fights further (12 fights in 48 s
    alone, where it was 10 in 19 s before my checkpoints), so both arms now have 180 s, with a dated comment. It passes.
  - `room-waves.test.ts`, planted break: without `roomWaves` the Crawlers fight still ends at 7 turns, not at the cap.
    It fails the same way on the lane before my checkpoints (69fd90f2d, in a scratch copy), so it is not mine. Its
    premise no longer holds on that seed; the integrator's (A4 r1) to repoint.
- On the lane: the gameplay tests above and `examples`, `act2`, `late-offers` and core `rewards` pass. Client
  `words`, `engine`, `fight` and `preview-is-the-fight` pass: 182, plus 2 expected fails. `tsc` is clean for
  `games/delve`, `games/delve/client`, `games/delve/client/test` and `packages/core`.

## Carried, dropped

- Carried from r1: act two whole (foes, fights, scenes, the act and its test), as r1 wrote it and the integrator joined it.
- Dropped:
  - The "worked" mark: the `markWorked` op, the count "worked", the field `worked`, the keepsake point "worked" and the
    keyword "worked".
  - Temper's bar "card" (A3 r2's). Under it a card made an edge count, which is the mark LN449 removes.
  - Draw the Edge's tier gift, and the `revise-r2` tests of the card bar and of the Anvil as a maker of worked edges.
  - Delve no longer reads `upgradedOfferByAct`. `offerTierByAct` takes its place, and the old value stays as core's
    fallback.

## Open

Worst first.

1. Temper's opening against LN438. With every edge counting, a Temper run loses 26 of 200 Hard runs in Act 1, where
   Drive Home and Raise the Fold lose 72. It loses 75 in Act 3, where they lose 32. Overall it sits with them (29.5%
   against 28.0% and 27.5%). The arms with Temper lifting less in the Work it is laid are above. A6 tunes against
   LN438.
2. The late offers raise the reference player's Hard wins. The bare starter goes from 18.0% to 30.5% (dev) and from
   26.5% to 38.5% (confirm), mostly from fewer losses in Acts 2 and 3. LN438 asks that the later acts still ask
   something once a run is rolling, so A6 tunes the later acts against this build.
3. The reference player's drafting thins a Temper deck. With no card taken after Temper, it wins 22.0%; drafting, it
   wins 18.5% (at rising 2, 47.5% against 32.0%). The run policy (`games/delve/players/run-policy.json`) does not value
   the edges Temper counts.
4. The first-hand rule deals Temper before Raise the Fold when the deck holds more edges than walls. The starter's
   Picks, Chisel and Mattock now count, so a deck that holds both opens on Temper almost always. Not measured.
5. The routes and spike-proved bands (A6's LN420) have not read Temper's new count. Temper now starts on the
   starter's own edges.
6. `test/room-waves.test.ts`'s planted break no longer catches anything on its seed: without `roomWaves` the Crawlers
   fight ends at 7 turns. It failed so before my checkpoints too. The integrator's test (A4 r1).
7. Ask `A4-edge-mark` (to graphics): the style packet (`yard/games/delve/style/packet-voxel.md`) still calls the
   smith road's mark "a worked edge". Its words only; no picture changes.

No card, relic, foe or place was added, renamed or dropped, so the art handoff was not rerun.
