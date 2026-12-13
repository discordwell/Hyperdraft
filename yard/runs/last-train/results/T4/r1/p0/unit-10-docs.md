# T4 r1 p0 unit-10-docs: the mechanic document as built

The lane is `yard-trunk-lanes/last-train/gameplay` (branch `yard/last-train/T4`). I wrote one path there:
`docs/yard/last-train/mechanic/synthesis.md`. Nothing is committed: the integrator commits.

## What changed

The page now opens with a head note: T4 changed it only where the build made a sentence untrue, or where LN284 to
LN286 ask it to say more. Each changed section opens with an "As built (T4)" note. No number of a card, a foe or a rule
moved. I checked every card of `mechanics/train/cards.ts` against section 4, and both tunings against sections 3 and
8.3. They agree.

| Section | What it says now |
|---|---|
| 3.3 | The run is core's `hooks.afterDraw` (`runAfterDraw`, after rule 13's energy and the draw). The train counts its own draws, so `T3-drawn-this-turn` is not needed. The rule under Again is fork `chain`'s built arm |
| 5, 6.2 | `writes`: the train's own state plus seven chassis parts; the ash's own state plus `piles` and `health` (the T3 referee's finding 13). The ash hears `throw` as well as `highball` |
| 6.1 | The table member by member as the module's header states it: `afterDraw` and `turnStart` rows; `check`, `hub`; `init` puts each Berth's card on top of the draw pile; `turnEnd` settles the foes first (a felled Town's models sent off, LN284); `cardOp` is every card's one `play` operation, and the train does its acts; `enemyOp` is `drag`, `board:<car>`, `hook`, `pull`, `town`; the counts add LN286's three |
| 6.3 | `T3-run-after-draw` built in core (its harness page waits on `T4-after-draw`); `T3-drawn-this-turn` not needed; T4's one core change is `afterDraw` (S) |
| 6.4 | Both checks settled: the Berth is in the second form, so its car runs on turn 1; `afterDraw`'s events are heard by no one |
| 8.3, 8.4 | The Berth row in LN284's form; Scalded is not in the probe (A3 adds it) |
| 10.1, 10.2 | The hook takes what stands at the back (the referee's finding 13); the Town's move is one intent worded both ways, and its fall sends its models off |
| 11 | One note with LN286's three rules (a Pick-up at the cap, the back car, The Offer's price), each a promise and a pure function in `runstate.ts` |
| 12.1 | `growth` as the plan phrases it; the hub is the cab, where a Berth's card is chosen |
| 12.2 | 24 promises in the plan's words, promise 2 reworded, 20 to 24 added, each with its test; owner words held by `OWNER_WORDS` |
| 12.3 | Twelve forks by id (F1 to F7 kept as names), LN285's five new rows, F2's two other arms, F3's other arm a Berth a boss; every arm reports LN280's four numbers |
| 12.4 | LN286's three counts added, with their sentences and claims from `counts.ts` |
| 12.5 | 15 fittings, 16 enemies, 14 encounters, 6 statuses, 24 promises, 12 forks |
| 12.6 | `scalesSaid`'s seven keys in `scales`'s own words; "your Heat" covers a double; one burned Cinder and a fixed 5 Block state nothing; nine scalers |
| 12.7 | The plan, forks, shapes and cards came first; nothing stood in for `afterDraw` |
| 14 | Decisions 9 and 10 stand as built; decision 1's overrule is the train's `afterDraw`, not a `runsAt` switch |
| 15 | Items 7 and 8 as built |

Verification: every table on the page keeps its column count, and every prose line I wrote is within the page's width. No
check reads this page at T4 (`harness/` names it only in T3's brief and a stage test). I ran no gate: the page changes
nothing a check reads.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Changed sections past the architect's list (5, 6.2, 8.3, 8.4, 10.1, 10.2, 12.1, 12.4, 12.7, 15, and decision 1's cell) | Only the listed ones | The brief's rule is "only what T4's build makes untrue": each of these states something `writes`, the Berth, Scalded, the hook, the Town, the hub, the counts or `runsAt` that the build contradicts | Revert that section's note and edit |
| 10.1 reads "what stands at the back" for "what is coupled last" | Leave the sentence | The hook takes the rearmost car (`foes.ts`), and the player picks the flatcar (the referee's finding 13) | Restore the sentence |
| "T5 closes all but two" kept, scoped to the first seven forks | Drop it, or restate it for twelve | It was T3's estimate of its seven; nobody has estimated twelve | Edit 12.3's last line |

## Late notes

As `late-notes.md` stood at my last read: LN209 to LN225 and LN275 to LN290, 30 rows, none added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN209 | not mine | The session's: who builds the game |
| LN210 | not mine | T1's and T2's: the hero and the plot |
| LN211 | not mine | The page adds no player-visible name |
| LN212 | taken | 12.3 records the twelve forks with their measures and directions, and that every arm reports LN280's four numbers |
| LN213 | not mine | Heat that stays, the Pick-up's flatcar and the highball are unchanged and still true on the page |
| LN214 | taken | 6.1 records every card as one `play` operation; 12.2 records promise 2 reworded (a lay rides the payload) |
| LN215 | taken | 3.3, 6.1 and 6.3 record the run as core's `afterDraw`, from flatcar 1 to the last |
| LN216 | taken | 12.2 records promise 14's words as `OWNER_WORDS` in `cards.ts` |
| LN217 | taken | 12.2's promise 14; section 14 records decision 9 (Coupling Rod, "destroyed") as built |
| LN218 | not mine | Promise 4 and 3.2 stay true as built; no sentence needed changing |
| LN219 | taken | 6.1's `enemyOp` and 12.5 record the foes' acts as built, the Devil's Reach (`pull`) included |
| LN220 | taken | 12.5 records the three bosses in the probe; 10.2 records the Town's one intent |
| LN221 | not mine | T6's look |
| LN222 | not mine | T6's and T7's drawn train |
| LN223 | taken | 12.3 records fork plays-itself's other arm (a Berth a boss); 6.4 and 8.3 the Berth's form |
| LN224 | not mine | No sentence on it was made untrue; its measure stands in 12.3's plays-itself row |
| LN225 | not mine | The owner's verdict |
| LN275 | not mine | T7's: Act 1's story pieces |
| LN276 | not mine | T7's: the slice's words |
| LN277 | not mine | 3.7's race sentence and 10.4 stay true; the pack unit builds the races |
| LN278 | not mine | A4's: Act 3's pun names |
| LN279 | not mine | T7's: the style's faults |
| LN280 | taken | 12.3's note: every fork arm reports the four numbers |
| LN284 | taken | 6.1, 6.4, 8.3, 10.2, 12.2 (promises 20, 21) and 15 record the Town's fall and the Berth's form |
| LN285 | taken | 12.3's six forks (five new rows, F4 the sixth); 3.3 names fork `chain` |
| LN286 | taken | Section 11's note on the three rules; 12.2's promises 22 to 24; 12.4's three counts |
| LN287 | not mine | T5's reading; the page records that every arm reports the four numbers |
| LN288 | not mine | T5's |
| LN289 | not mine | T5's |
| LN290 | not mine | T7's |

## Done

- Read the brief, `worker.md`, the late notes, the architect's report, the whole synthesis, the plan, the forks file,
  the shapes, both tunings, the cards, the ids, every stub's header, core's `afterDraw` change, the asks and the T3
  referee's findings 1, 2, 12 and 13.
- Edited `docs/yard/last-train/mechanic/synthesis.md`: a head note and 20 "As built (T4)" notes, with the tables of
  5, 6.1, 6.2, 6.3, 8.3, 12.2 to 12.6 and 14 edited in place.

## Open, worst first

1. **The page describes the build as its contract and headers state it.** The bodies were stubs when I wrote it. If a
   unit's body departs from its header, or the integrator changes a contract file, the page's notes must follow.
2. **`T3-drawn-this-turn` is still open in `run/asks.jsonl`** although the build does not need it. Nobody has filed
   its decline (`pnpm yard ask --decline`). The harness, or the integrator for the asking lane, closes it.
