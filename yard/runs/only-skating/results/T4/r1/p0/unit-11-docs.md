# T4 r1 p0 unit-11-docs: the mechanic page as built

The unit `docs` of the architect's plan. Lane `yard-trunk-lanes/only-skating/gameplay` at `e6b091188`. My one path is
`docs/yard/only-skating/mechanic/synthesis.md`. Nothing is committed: the integrator commits.

## What changed on the page

I changed only what T4's build makes untrue. Each change has an **As built (T4)** note at the head of its section,
and the preface has one line that says so. No number or rule moved. I read each fact from the contract files
(`mechanics/types.ts`, both tunings, `mechanics/line/cards.ts`, `content/keys.ts`, `bible/plan.ts`,
`bible/forks.json`, both member maps, the `weigh.ts` header) and from `sim7.py`'s `weigh`.

| Section | As built |
|---|---|
| Preface | One line: T4 marks each change with an As built (T4) note and moves no number or rule. |
| What round 2 changed | The LN318 row says the unasked arm is not built. Round 2 left it that way; T4 builds it as an arm. |
| 2.5 | `debt.weigh.fightCost` as a table by act and tier, with the rule that reads it (LN345): fights before the boss from the run's map; the boss; each later act as its row plus `laterPlain` 4 plain fights. `debt.offer` has `unasked` (LN318, dated comment, not the default). |
| 5 | `debt` writes its own `draw` and puts Speed's energy in its `hooks.afterDraw` (LN344). |
| 8 | Fixed, Wind Up, Ask Them, Scout the Spot and Bail Out each draw one card more (`drawOnFix`). A reader's fix adds both, +3 to the trick and +1 to the step. The cover fix goes to Brace and Lockdown. |
| 11.1 | `writes` lists every chassis part the line reaches. Two members are new: `draw` (fork `draw-grows`) and `hooks.afterDraw` (fork `ride-pays`'s other arm). |
| 11.2 | No `energy` member: Speed is `hooks.afterDraw`. `writes` adds the hand, energy and arrivals. The `hub` row has `unasked`. |
| 11.3 | Item 1 now says no new member is needed (LN344). T4 changes nothing in core. |
| 12 | No core member. |
| 13.3 | Eleven forks (`counts.forks`: 11), with an `offer` row. `gift-size` gets its third arm, `round1-flat` (LN349). `bible/forks.json` holds what T5 runs. |
| 13.5 | Three acts. 27 foes by act, keyed by role. 44 encounters: the story's 41 and three bosses, counted by act and tier. `forks` 11. |
| 14 | Step 6 is Speed in `afterDraw`. Promise 29's test plays the lookahead too (LN345). |
| 15 | Every whole-run number was played with the first-trick Bell-Metal Bearings (LN346; T3 r2 referee's T1). With the part on the second trick, the weighing player won 10 and 20, not 26 and 31. The switch is `line.bellMetal`. |
| 15.1 | "Given unasked is not built" now reads "is not the default". |
| 16, 17 | The history tables are kept. Their notes correct the energy finding and the core member, and add `unasked`. |
| 18 | The LN317 to LN327 row says unasked is built as an arm. |

I compared these with the build and they already match: 2.3's dated comment, character for character; 2.5's Bailiff,
gift sizes and weighing numbers; section 8's 31 cards and 12 parts; 13.1; the 30 promises of 13.2, which match
`PROMISES` exactly; 13.4; 13.7.

## Verification

- I checked by script that the page's 30 promises equal `plan.ts` `PROMISES`, and that the counts of foes and fights
  match `content/keys.ts`. Foes are 11, 9 and 6 by act, plus the Bailiff. Fights are 18, 14 and 12. The forks and
  arms match `forks.json`.
- Prose lines stay within the page's 120 columns.
- I ran `pnpm yard check --stage T4 --game only-skating` in the lane. The result is the same as the architect's
  run. `engine.promise-examples` and `mechanic.contract` fail on inputs that other units write. The other eight
  pass. The log is in my scratch folder, at `check.log`.

## Decisions

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| I edited the live sections' text and left the history tables of 16 and 17 as they were, with a note above each | Rewrite the record | Those tables record what round 2 decided. Rewriting them would change history, not the build. | Edit the rows themselves |
| I put the `fightCost` table on the page with the rule that reads it, and I took `laterPlain`'s meaning from `sim7.py` (`+ 4 * plain` for each later act) | State only the rule | LN345 accepts either. A table gives the numbers T4 will size again. | Drop the table and keep the rule |
| I went past the architect's list: 5, 11.1, 11.2, 12, 14, 15.1, 16 to 18, and "What round 2 changed" | Only the listed six | Each one is a sentence the build makes untrue: the energy member, `writes`, `unasked`, and promise 29's players | Revert any note |

## Late notes

The file held 50 rows, LN257 to LN361, at my last read. No row was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN257 | not mine | T0's. |
| LN258 | not mine | The turn is the line units' to build. The page is unchanged on it. |
| LN259, LN260, LN261 | not mine | The parties' acts belong to the units. I added no party words. |
| LN262 | taken | 2.5 states the `unasked` arm and the offer's arms, where the power is still chosen and still costs. |
| LN263 | not mine | The 720 is unchanged. 2.3's dated comment matches `seven20: 4`. |
| LN264 | not mine | The owner's line is unchanged on the page. |
| LN265 | not mine | The owner's verdict. |
| LN266 | taken | I added no name, figure or text from the setting. 13.5 names foes by keys and the story's parties. |
| LN267, LN271, LN272, LN281, LN314 | not mine | T6's or T7's style. |
| LN268 | taken | I wrote no copyright notice. |
| LN269, LN273, LN274 | not mine | The parties' design. 13.5 lists all fifteen parties' foes by role. |
| LN270 | taken | No such name is on the page. The collector is still Lord Alabaster. |
| LN282, LN283 | not mine | Story mends (T7, A4). |
| LN315, LN316 | not mine | The forks unit and T5 do the measuring. |
| LN317 | not mine | Unchanged: any number of the gifts shown. |
| LN318 | taken | 2.5, 11.2, 13.3, 15.1 and 18 state the `unasked` arm as built, with its dated comment, and say it is not the default. |
| LN319 | taken | 13.3's `offer` row carries its test: the arm is the game's if a searching player takes the gift nearly every time. |
| LN320, LN322 | taken | 13.3's `offer` measures the arms, and the refusing share is read in every act. |
| LN321, LN324 | taken | The `offer` row's direction: weighed over never over always. |
| LN323 | taken | The `offer` row reads both players (LN345). |
| LN325, LN327 | not mine | Section 6 is unchanged. |
| LN326 | not mine | Walk on is the debt-hub unit's to build. 11.2 already says it. |
| LN329, LN331, LN343 | not mine | T7's 3D stage. |
| LN344 | taken | 5, 11.2, 11.3, 12, 14, 16 and 17: Speed is `debt.hooks.afterDraw`, and core gets no member. |
| LN345 | taken | 2.5 shows the `fightCost` table and the rule that reads it. 14 and 13.3 have promise 29 play the lookahead. |
| LN346 | taken | Section 15's note says every whole-run number was played with the first-trick part, and names `line.bellMetal`. |
| LN347, LN350 to LN353 | not mine | T5's measures. |
| LN348 | taken | 13.3's `offer` row has the direction: the three arms separate in order. |
| LN349 | taken | 13.3 adds `gift-size`'s `round1-flat` arm. |
| LN358 | taken | I added no player-visible name, so there was nothing to search. |
| LN361 | not mine | The pack and acts units set the marks. |

## Done

- The page tells the truth about the build in every place the build changed it, and each change has its note.

## Open, worst first

1. 2.5's weighing reads as `weigh.ts`'s header says. `sim7.py` also does two things the page does not say. It scales
   breath's term by (1 - p/2). It counts the boss among the fights left. If the debt-hub unit builds the
   simulation's form, the integrator should give the sentence those two words.
2. I wrote section 10 (the map) and 13.5's foe lines before `content/map.ts`, `act2.ts` and `act3.ts` were built.
   They follow `keys.ts` and the architect's plan. Read them again after the pack and acts units join.
