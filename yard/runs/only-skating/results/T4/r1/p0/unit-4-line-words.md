# T4 r1 p0 unit-4-line-words: the cards' and parts' words, and what they grow with

Lane `yard-trunk-lanes/only-skating/gameplay`. Paths, all under `yard/games/only-skating/`: `mechanics/line/words.ts`,
`mechanics/line/scales.ts`, `test/words.test.ts`, `test/scales.test.ts`. Nothing committed.

## What I built

- **`lineCardText`** words every card that carries `mech.line`, at both tiers, from its line data and its face's
  operations in order. A trick opens "+N to the line" (N is its operation's number). A reader adds ", and P more"
  with its count in the plan's `scalesSaid` words. A kinded trick then says its kind as its own sentence: "A flip.",
  "A grind.", "A spin of two half turns.", "A grab with 1 Hold." A plain trick says no kind. The card acts and `owe`
  use section 8's words. Rattle and Slow read "Rattle a foe." and "Slow a foe." Block, energy and a draw use core's
  own words, so Boneless's Block reads like Brace's. An Exhaust keyword uses the game's word for it. The longest card
  is Scout the Spot at tier 1, with 24 words.
- **`lineScales`** and **`readerAt`**. `readerAt` is the one reading of a reader under the game's tuning: the count as
  `scales` states it, the words that say it, and the step at a tier. The seven readers state their count. Every other
  card states nothing.
- **The words follow the fork switches.** On hold-reader's other arm, Hang On reads and states "grabs in the line". On
  quick-line's `seven` arm, Roll Away reads 7 a flip. On scout-twice's other arm, the second Scout "also draws 1 card".
- **`partWords`**: the twelve parts' `says`, with every number taken from the line's and the debt's tuning. Bell-Metal
  Bearings follows `line.bellMetal`. The pack's `parts.ts` already calls it.
- **`lineRules`** / **`rulesAt`**: 17 rules, plus one each for ride-pays' and draw-grows' other arms. The spin rule
  states the landing's own multipliers (line-turn's `spinTimes`), so it holds on both arms of step-720. No rule
  contains a workshop word (`workshopFaults`).

## Tests (on line-turn's fixture game; 22, 21 pass)

- `words.test.ts` (13): section 8's words for all 29 worded cards at both tiers, plus Brace and Lockdown as the
  chassis words them; every trick opens "+N to the line" with its face's number; the words follow the card's data and
  the fork switches; `content.card-words` passes as the gate reads it; `page.look-alike` passes, read both by
  `wordsAlike` and by the real check playing each card; the parts' words follow the tuning; the rules follow the
  tuning and the arms.
- `scales.test.ts` (9): the seven scalers and nothing else, counted against `plan.counts.scalers`; `SAID` equals
  `plan.scalesSaid`; `mechanic.scales` and `mechanic.scales-said` pass on the 29 carried cards; **promise 5**'s scales
  half; the hold-reader arm agrees with its own words. Each reader's words match the number the landing counts for it
  (Roll Away, Pop Out, Mixtape, Late Flip, Hang On on the grabs arm, Everybody Falls, Owe It).
- Breaks, each shown caught by the gate's own reading:
  - `break: a reader's statement dropped` (Pop Out) is caught by `mechanic.scales-missed`.
  - `break: a statement of another count` (Roll Away states grinds) is caught by `scales-missed` and `scales-stray`.
  - `break: two cards opening alike that differ in what stays` (Heelflip made to exhaust, opening "A flip." like
    Kickflip) is caught by `page.look-alike`, real check run.
  - `break: a card past the budget` (Scout's words three times over) is caught by `content.card-words`.

**The one red test is a real defect, and its fix is not in my paths.** On fork quick-line's `seven` arm, the words
say Roll Away gives 7 a flip, but the landing counts 6. Roll Away after two flips lands 15 where its words say 17.
`landing.ts` `trickWorth` reads the card's own `reader.per` and never reads `quickLine`, so that arm plays exactly
like the built one, and T5 would measure it as six. In a scratch copy of the lane, this one-line change in
`landing.ts` `trickWorth` turns all 22 green:

```ts
const per = readerAt(lineTuning(es.game), data!, t.tier)!.per; // import { readerAt } from "./scales.ts"
```

`value.ts` lines 103 and 147 also read `r.per` directly, and should read the same step.

## For the integrator

1. Apply the `landing.ts` line above. It belongs to line-turn's path. The test
   `on fork quick-line's seven arm, ...` stays red until the change is in.
2. `bible/plan.ts` `scalesSaid`: add `"grabs in the line": "for each grab in the line"` (`scales.ts` `GRABS`), with
   its key type widened. On the built arm this changes nothing. On hold-reader's other arm, `mechanic.scales-said`
   fails Hang On as stray until the entry is there.
3. I did not run the gate on the whole pack: the pack is mid-build, and it fails to load (`invalid CaseId: "a1-knees"`
   from `content/map.ts`). My three checks (`mechanic.scales-said`, `content.card-words`, `page.look-alike`) run in
   my tests on the fixture, which has the same 31 cards and the same tunings.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A kinded trick says its kind as a sentence after "+N to the line" | Section 8's words column, with no kind | Readers count kinds, and the face shows no glyph for a kind (`symbols: []`), so only the words can tell a player that Kickflip is a flip. A trick must open "+N to the line" (2.2) | Drop `kindWords` from `opWords` in `words.ts` |
| Block, energy and a draw use core's words ("Gain 4 Block.", "Draw 1 card.") | Section 8's cells ("4 Block", "Draw 1") | They read the same as Brace and Lockdown, which the chassis words | Word those operations in `opWords` |
| Bail Out, Wind Up and Crooked Grind state nothing | State "the line" or "ridden" | Section 13.5 and 13.7 name seven scalers. Every trick feeds the line, so stating it would make Bail Out the scaler of every deck | Add the count to `SCALE_COUNTS`, `scalesSaid` and `dataScales` |
| The words follow the fork switches (hold-reader, quick-line `seven`, scout-twice) | The built arm's words on every arm | On an arm, a card says what it does. Hold-reader and scout-twice already match play | Remove the switch reads from `readerAt` and `actWords` |
| Trench Wheels: "if the line has ridden"; Organ-Pipe Trucks: "Every grind that gives Block gives 2 more" | Section 8's "while the line is riding" and "grinds give 2 more Block" | `cardop.ts` applies them under exactly those conditions (`ridden > 0`; a grind whose face has Block; Crooked Grind has none) | Edit `partWords` |
| The rules also state Grabbed, Roped and Whistled, and how Scout picks "the best" (rarest, then the one that costs most) | Only the listed promises | A wiki reader needs the marks, and `cardop.ts`'s pick has a rule a person can say. Promise 23 (`progress`) is the search's fact, so no rule states it | Edit `rulesAt` |
| quick-line's `freeFlip` arm reads as built | Invent its words | Neither the page nor the play defines "a free flip that draws" | Define the arm in `cardop.ts`/`landing.ts` and word it in `readerAt` |

## Late notes

As `late-notes.md` stood at my last read: 50 rows, LN257 to LN361. None came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN257 | not mine | T0's. |
| LN258 | taken | The words are skating's: tricks, flips, grinds, grabs, spin, the line, a landing, a ride, a bail. |
| LN259 | not mine | The Levy's acts are line-foes' and the acts unit's; no card or part names a party. |
| LN260 | not mine | As LN259, the brutes. |
| LN261 | not mine | As LN259, the collector. |
| LN262 | taken | A card that opens a debt says so plainly ("You owe one more debt."). The offer's words are debt-hub's. |
| LN263 | taken | The spin rule names the 720 at the tuning's `seven20` and its ×4. Its let-off is the debt's rule. |
| LN264 | not mine | The gods' line is debt-fight's `tell`. |
| LN265 | not mine | The owner's verdict. |
| LN266 | taken | No word I wrote takes a name, figure or text from the setting. I added no name, so `names.py` had nothing new to search. |
| LN267 | not mine | T6's finish. |
| LN268 | taken | No copyright notice anywhere in the words. |
| LN269 | not mine | The parties' designs. |
| LN270 | taken | No word of mine names the collector or any of the cast. |
| LN271 | not mine | T6's style candidate. |
| LN272 | not mine | T6's style candidate. |
| LN273 | not mine | The parties are the foes' and acts' units. |
| LN274 | taken | The words use only the game's own terms. |
| LN281 | not mine | T6's. |
| LN282 | not mine | T7's. |
| LN283 | not mine | A4's. |
| LN314 | not mine | T7's. |
| LN315 | not mine | The forks unit's measures. |
| LN316 | taken | Rule `line.hits`: a hit grows only when its intent says so, or with a riding line (promise 30). The rest of the row belongs to other units. |
| LN317 | not mine | debt-hub's offer. |
| LN318 | not mine | debt-hub's `unasked` arm. |
| LN319 | not mine | A judge row for the offer; my words make no offer. |
| LN320 | not mine | The offer's arms. |
| LN321 | not mine | The offer. |
| LN322 | not mine | The offer's measure. |
| LN323 | not mine | The players' weighing. |
| LN326 | not mine | The hub's Walk on. |
| LN324 | not mine | The offer's direction. |
| LN325 | not mine | How a part is reached is the pack's map. The part's words say only what it does. |
| LN327 | not mine | As LN325. |
| LN329 | not mine | T7's. |
| LN331 | not mine | T7's. |
| LN343 | not mine | T7's. |
| LN344 | not mine | debt-fight's Speed. |
| LN345 | not mine | debt-hub's. |
| LN346 | taken | Bell-Metal Bearings' words follow `line.bellMetal` ("second", built; "first" on the switch), so the part says which spin trick it turns on either setting. The measure is T5's. |
| LN347 | not mine | T5's. |
| LN348 | not mine | T5's. |
| LN349 | not mine | T5's. |
| LN350 | not mine | T5's. |
| LN351 | not mine | T5's. |
| LN352 | not mine | T5's. |
| LN353 | not mine | T5's. |
| LN358 | taken | I added no player-visible name: card and part names are the architect's and the pack's. |
| LN361 | not mine | The pack's and acts' fight marks. |

## Done

- The words for all 29 line cards at both tiers, the twelve parts' `says`, and the line's rules, all built from data
  and tuning. The statement of what each card grows with, through one reader reading shared with the words.
- 22 tests on the fixture; 21 pass. The four breaks the architect named are shown caught by the gate's own checks.
- `tsc -p games/only-skating` is clean for my files. The one error it reports is in `test/pack.test.ts`, the pack
  unit's, which is mid-build.

## Open, worst first

1. On fork quick-line's `seven` arm, the landing counts Roll Away's built step, so its words overstate it by 1 a flip
   (my red test). The fix is the `landing.ts` line above.
2. `plan.scalesSaid` has no words for the hold-reader arm's "grabs in the line". `mechanic.scales-said` would fail Hang
   On on that arm.
3. quick-line's `freeFlip` arm has no rule, in words or in play.
