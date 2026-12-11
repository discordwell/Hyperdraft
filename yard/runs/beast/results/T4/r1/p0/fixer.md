# T4 r1 p0 fixer: the verifier's findings, fixed

The lane is `yard-trunk-lanes/harness`, branch `yard/beast/T4`, base `bb63807ae`. Paths below are from its root. The
work is uncommitted in the lane, for the stage's end.

## What changed

Findings are the verifier's (`results/T4/r1/p0/verifier.md`), by number.

1. **A shut the Hall Monitor forced is on the screen.**
   - The pen's view carries `forcedShut` and `caughtAtPress` (`pen/words.ts`). The text game's line reads "it holds,
     and the door is shut on one whatever you choose".
   - The play control offers the shut alone while a thing has shut the door and anyone would be caught
     (`pen/index.ts` `endTurn.menu`). It says "End turn: shut the door", which is what the press does. A typed "hold"
     is still taken and shuts the same.
2. **Promise 9's example covers the doubler.** Jump Cut on an empty pen after a shut door leaves 7 days. With a moth
   behind the door it makes 14 (`pen.test.ts`).
3. **The pool's card words are played through their cards** (`test/cards.test.ts`, new). This covers Everybody Back
   In, Hold the Door, You Haven't Heard the Prize!, Head Count's cap, Mixed Company's kinds, Squeeze In, Day One
   Hundred, The Unboxing, Never Seen Anything Like It, Raise the Stakes, Megaphone, and Megaphone once a card under
   fork arm `nearest`. Both faces are played where the raised face changes a number. The fixture gains a fight
   `crowd` (four moths and the eyes).
4. **Indoor Voice's price is built** (7.3: "his last is one louder").
   - `PressRules.louder` holds the price, and `PenTuning.indoorLast` is 1. On a turn he played a card, every loose
     thing takes that Fright as the press begins, before the run.
   - The screen's forecast runs the same press, so the view and `endTurnPlan` show it. Promise 11's walks gain a fight
     with the trophy.
   - The text game says "your last card is one louder". The trophy's words now name the price.
5. **A lured thing's last nerve is tested.**
   - On the fake room, promise 3 and promise 25 read the lured thing at its nerve.
   - Through the engine, the eyes the pot brings in show one `hp` event of -12 (`pen.test.ts`).
6. **The Biscuit Tin, the Bullhorn and Indoor Voice are tested.** Each is checked for "only the first", "not at all"
   and "every card" (`cards.test.ts`).
7. **A burst of a thing whose panic is half its nerve or more** is tested through the real port. A moth at Fright 14
   of 8 bursts out at 4, its panic gone, and does not run straight back in (`pen.test.ts`).
10. **The turn's start order is tested.** Under the High Ceiling, a moth that walked out is not counted by the
    scarecrow (`pen.test.ts`).
11. **`value`'s burst price is tested.** The same burst with a moth showing Dive (7) in place of Flutter (5) is worth 3
    less, half again the 2 more it hits (`value.test.ts`).
12. **The dare states `scales`.** It states nothing for every card. The merged statement equals the pen's
    (`scales.test.ts`).
13. **`plan.counts.encounters` is 25**: the pack's 21 plain, 3 hard and 1 boss cases, with the simulation's eight
    fights among them. The comment says so.

The synthesis carries "As built (T4)" notes for 4 (section 7.3), and for 1 and 12 (section 11).

## Verification

- 29 breaks were planted in a copy-on-write clone in my scratch folder. Each was run against the tests named for it, and
  **all 29 are caught**. The breaks cover the verifier's breaks for findings 2, 3, 5, 6, 7, 10 and 11, the revert of
  each fix for 1, 4 and 12, and two more for Indoor Voice. The list is `scratch/T4/r1/p0/fixer/muts.json`, the runner
  `mutate.py` and the results `muts.tsv`.
- `vitest --project game games/beast/test`: 16 files, 271 passed, 2 expected fail (`T3-map-rules`, `T4-probe-held`).
- The soak, `game.soak.test.ts`: 4 passed. `tsc -p games/beast --noEmit`: clean.
- `pnpm yard check --stage T4 --game beast`: all five gates pass (`content.map-made` 500, `engine.promise-examples` 25,
  `mechanic.contract` 6, `mechanic.scales` 32, `mechanic.scales-said` 32). Both advisories pass.
- The new player-facing lines pass `belongs.py check` and `entries.py check`.
- I did not run `pnpm game --game beast`: only an integrator runs the whole-game loop.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Indoor Voice's price lands as the press begins, on any turn he played a card. A turn of one card is quiet, then one louder | Only on a turn of two cards or more | 7.3 gives both halves to every turn. The last card's noise and the turn's end fall at the same moment for every rule that reads Fright | `indoorLast: 0`, or `played > 1` in `pressRules` |
| Under a forced shut the control offers the shut alone | Keep hold and shut, and say it in the pen's line only | LN24: the control says what it does. "End turn: hold the door" shut the door | Return `["hold", "shut"]` in `endTurn.menu` |
| `plan.counts.encounters` is 25, the pack's cases | 8, the simulation's fights | Synthesis 20: T4 writes the pack's sizes as it builds it. No check reads the number today | Set it back to 8 with its comment |
| The dare states `scales` as nothing for every card | Leave it absent | LN38 names `scales` on both modules. The pen states every dare card's pen operations | Remove `dare.scales` |
| A fixture fight `crowd` of four moths and the eyes | Push extra uids into the pen by hand | Head Count's cap and Mixed Company's kinds need more heads than kinds, on real things | Drop the fight and its two tests |

## Late notes

As `late-notes.md` stood at my last read, it held LN6 to LN40. No row came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN6, LN9 | not mine | T1's. |
| LN7 | taken | The hundred is untouched, with its dated comment. No owner number moved. |
| LN8, LN11, LN15, LN18, LN19 | not mine | T2's. |
| LN10 | taken | The new words pass the research lists. No name changed. |
| LN12 | taken | (3) A cage is still the only way out of a fight. (1) No real name is in the new words. "Will not live to act" is ask `T4-cage-words`. |
| LN13 | taken | The routes are unchanged. The dare's empty statement leaves the pen's scalers standing. |
| LN14 | taken | `mechanic.scales` and `mechanic.scales-said` pass, and the dare now states `scales` too. |
| LN16 | not mine | T6's. My scratch stayed in my seat's folder. |
| LN17, LN22, LN23, LN25 | not mine | T6's. |
| LN20 | not mine | The harness's. |
| LN21 | taken | The map is unchanged. `content.map-made` passes on 500 maps. |
| LN24 | taken | Under a forced shut, the control says "End turn: shut the door" and the pen's line says it shuts whatever he chooses. |
| LN26, LN27, LN28, LN29, LN34, LN40 | not mine | T7's. |
| LN30 | not mine | A3's. |
| LN31, LN32 | not mine | T3's rounds 2 and 3. |
| LN33 | taken | `from: { hard: 6 }` is unchanged. The gate passes. |
| LN35 | not mine | Withdrawn by LN36. |
| LN36 | taken | Indoor Voice's price frightens through the pen's own `frighten` (`loseHp`, panic kept). A burst of a panicked thing is tested through the real port. |
| LN37 | not mine | T5's. |
| LN38 | taken | The dare states `scales`. `value`'s burst price is tested. The cage-over-room price is unchanged and passes. |
| LN39 | taken | The hard-room count is unchanged. The gate passes. |

## Done

- Fixed findings 1, 4, 12 and 13 in the code, the plan and the trophy's words.
- Added the tests for findings 2, 3, 5, 6, 7, 10 and 11, and showed each catches its break.
- Added the synthesis notes. Ran the beast tests, the soak, `tsc`, the gate and the research checks.

## Open, worst first

1. `T4-probe-dares` (the harness's): the gate's L62 probe never plays a dare card. Promise 18's tests catch the break.
2. `T4-cage-words` (the harness's): the text game says a thing about to be caged "will not live to act".
3. `T4-door-heads` (the harness's): the control cannot say how many the door shuts on. It now says "shut the door"
   under a forced shut, but not "on one".
4. The integrator's other open asks stand unchanged: `T4-probe-held`, `T4-leaf-statuses`, `T4-fright-say`,
   `T4-owed-line`, `T4-relic-words`, `T4-hero-health`, `T4-money-words`, `T4-map-act-leads`, `T4-hero-speaker` and
   `T3-map-rules`.
