# T4 r1 p0 unit-1-press: the pen's rules as pure functions

The lane is `yard-trunk-lanes/harness` (branch `yard/beast/T4`). Paths below are from its root. Nothing is committed.

## What I built

| Path | What it is |
|---|---|
| `yard/games/beast/mechanics/pen/fright.ts` | `frighten` (nerve through `port.loseNerve`, the rest into `pen.past`; a held thing and the Porter take nothing), `panicOf`, `pushOf` (strain at `strainBps`, less the prize taken under `not-pushed`, plus panic under `on`), `pushInside`, `shaken`. |
| `yard/games/beast/mechanics/pen/press.ts` | `press` in 2.4's four steps, `rattle`, `scarecrow`, `shakeAll`, `emptyPen`. Also exported: `holdsOf` (the bars, plus the count-up variant's day bars), `runners` and `Runner` (who runs at the press, in order), `burstPen` (one burst, for the press and for the Porter's *After you*). |
| `yard/games/beast/mechanics/pen/hand.ts` | `handSize`: half the deck by count, the bigger half on odd turns, never under `handLeast`; the chassis's number under `"five"`. |
| `yard/games/beast/test/helpers/fake-room.ts` | `fakeRoom`: a `PressPort` over a few things, with a log of what the press did. `tuning`, `penWith`. |
| `yard/games/beast/test/press.test.ts` | Promises 3, 4, 5, 6, 7, 8, 9, 24, 25 and 21's press part, eight breaks, and the other rules: the chain, the pot's two arms, the burst's three arms, the events, Hold the Door, the count-up rattle, the three trophies. |
| `yard/games/beast/test/hand.test.ts` | Promise 22, with L26 in its example (two cards that draw show 10 cards on turn 1 where one shows 8; the next hands stay half the deck), and its break. |

The signatures are the architect's. Nothing in a contract file changed.

## The events the press emits

Units 2, 3 and 4 read these. The comment at the head of `press.ts` holds the list, and `words.ts` already words them.

- `ran`: about a thing; n is what it pushes with as it goes in. `lured`: about a thing; n is what it took of the pot.
- `locked`: n is the heads behind the door at a hundred days.
- `shut`: n is the cell's heads. One event a cell, emitted on a lock too, so the dare reads `shut` alone.
- `burst`: n is the things let out. `held`: about a thing; n is 1.
- `rattled`: about a thing; n is the bars it took. `chalked`: n is the days on the door after the chalk ("Day forty.").

## Verification

- `vitest run --project game games/beast/test/press.test.ts games/beast/test/hand.test.ts`: 36 tests pass in 0.2 s.
- Each break fails at the line its promise names. A scratch run printed each caught message. For example, the pot that stays whole fails "the pot reads 0", and the burst that leaves things at their nerve reads `[8, 10]` where the promise says `[4, 5]`.
- `tsc -p games/beast` reports nothing in my files. The errors left are in sibling units' files that are still being written.
- `pnpm yard check --stage T4 --game beast` in the lane: `engine.promise-examples` finds an example for every promise of mine. The 12 it still misses are units 2's and 4's: 1, 2, 10, 12 to 17, 19, 20, 23. `mechanic.contract` fails on the scaffold's Bleeding, which is unit 5's pack.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Runners go in one sort by nerve less Fright: the most panicked first, then the pot nearest first. The pot stops at the first thing it cannot cover. | Board order | sim.py `bolters` and `endTurn`. Under the chain the order decides who gains panic. | `runners` in `press.ts` |
| A burst under `braver` takes a thing to a quarter of its nerve, so it is three quarters from running again. | Raise its nerve by a quarter, as sim.py does | `PressPort` cannot raise a nerve. Running again takes the same distance either way: 6 against 6 for a nerve of 8, 22 against 23 for 29. | Add a nerve-raising verb to the port |
| The pot lowers a lured thing's last nerve as it comes in, so after a burst the thing falls to half its nerve | sim.py leaves a lured thing's Fright where it was | Synthesis 11.1 ("a thing's last nerve as the pot takes it in") and 2.4 ("each falls to half its nerve"). The two rules differ only for a thing lured from under half its nerve. | `runIn` in `press.ts` |
| The High Ceiling: every thing in a short pen rattles double. When the rattle takes the last bar, everything walks out with its Fright and panic. It is not riled, and its share of the prize is spent. No event is emitted. | Double only the shortfall | Section 7.3's words. `PenEvent` has no walk-out event (see Open). | `rattle` in `press.ts` |
| The Old Padlock and the Tally Stick apply to a lock's cell too. The Tally's days land after the cell records its own days. | Only a door the player shuts | A lock is a door shut. "Leaves days on the next door." | `press` step 4 |
| `Cell.kinds` holds distinct enemy ids | One id a head | `heads` already counts heads. Mixed Bag reads `kinds.length`. | `press` step 4 |
| `frighten` refuses a held thing and the Porter itself | Leave that to every caller | One place keeps the rule, for the cards, the chain, the scarecrow and Megaphone alike | `fright.ts` |
| The press sets Shaken itself at its end. Unit 2's second call does nothing more. | Only the module sets it | The `shakeAll` stub's comment says the press does. Promise 10 holds without the module's call. | Drop the last line of `press` |
| Breaks are planted as function copies (the real function wrapped with one defect), not as file copies | Delve's `plantedCopy`, which writes files under the OS temp folder | No test writes a file. Each plant is caught at its promise's own line. | `press.test.ts` |

## Late notes

As `late-notes.md` stood at my last read, it held LN6 to LN40. No row came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN6 | not mine | T1's. |
| LN7 | taken | The lock reads `t.hundred`, whose dated comment stays in `tuning.ts`. Promise 8's example is built as given, and no number moved. |
| LN8 | not mine | T2's. |
| LN9 | not mine | T1's. |
| LN10 | not mine | My files write no word a player sees. |
| LN11 | not mine | T2's. |
| LN12 | taken | (3): the press removes a thing only through `port.cage`, one batch a cell, and never kills. My files hold no content key. My comments do not name the title. |
| LN13 | not mine | The routes are the plan's, and their measure is A3's. |
| LN14 | not mine | `scales` is unit 3's. |
| LN15 | not mine | T2's. |
| LN16 | not mine | T6's. My scratch files are in my seat's own folder. |
| LN17 | not mine | T6's. |
| LN18 | not mine | T2's. |
| LN19 | not mine | T2's. |
| LN20 | not mine | The harness's. |
| LN21 | not mine | The map is unit 6's. |
| LN22 | not mine | T6's. |
| LN23 | not mine | T6's. |
| LN24 | not mine | The door's name is unit 3's `doorName`. |
| LN25 | not mine | T6's. |
| LN26 | not mine | T7's. |
| LN27 | not mine | T7's. |
| LN28 | not mine | T7's. |
| LN29 | not mine | T7's. |
| LN30 | not mine | A3's. |
| LN31 | not mine | T3's round 2. |
| LN32 | not mine | T3's round 3. |
| LN33 | not mine | T3's, and unit 6's map. |
| LN34 | not mine | T7's. |
| LN35 | not mine | Withdrawn by LN36. |
| LN36 | taken | `frighten` lowers nerve through `port.loseNerve` and keeps the rest as panic in `pen.past`. `pushOf` pushes with it. Promise 24's example runs on the fake room, and its break (strain alone) is caught. |
| LN37 | not mine | T5's. |
| LN38 | taken | My part: things at their nerve stay on the board until the press, and the press makes one `port.cage(cell)` a press (core `defeatEnemies` caged, in unit 2's port). |
| LN39 | not mine | A1's, and unit 6's map. |
| LN40 | not mine | T7's. |

## Done

- Built `fright.ts`, `press.ts` and `hand.ts` to their stubs' comments and the architect's unit 1, with sim.py's choices where the words leave a case open.
- Wrote the fake room and the examples of promises 3 to 9, 21's press part, 22, 24 and 25, each with the deliberate break the architect named, caught.
- Exported `burstPen`, `holdsOf`, `runners` and `Runner` for the sibling units. `words.ts` already uses `holdsOf` and `press`.

## Open, worst first

1. **Unit 2's `burstNow`** (`mechanics/pen/index.ts`, the Porter's *After you*) copies the press's burst. It treats `braver` as `half`, so the fork's `braver` arm differs between a burst at the press and the Porter's. The integrator can make it call `burstPen(pen, port, t)` from `press.ts`.
2. **No event for the High Ceiling's walk-out.** `PenEvent` (`types.ts`, a contract file) has none, so the narration and the screen are not told when things walk out of a pen with no bars. The contract change I ask for is to add `"walked"` to `PenEvent` and `PEN_EVENTS`. `rattle` would then emit it with n the things that walked.
