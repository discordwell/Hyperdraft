# T4 r4 p0 fixer: the verifier's findings, fixed

The lane is the gameplay lane of `only-skating`, from the integrator's head `b868ad39d`. Paths below are from the
lane's root; a bare path is under `yard/games/only-skating/`. I did not commit: the stage's end does. Every regression
test below was run against its break (the fix undone in place, then put back) and fails without the fix.

## Result

- **The gate** (`pnpm yard check --stage T4 --game only-skating`, on the lane's tree with these changes): all 10 checks
  pass (6 gates, the band `content.card-words`, 3 advisories).
- **The game's fast tests:** 40 files, 691 pass (7 more than at the head), 4 named todos, 1 skipped.
- **The soak file** `test/game.soak.test.ts`: 11 of 11 pass.
- **The client:** the game's and the client's typechecks are clean; the client suite passes, 22 files, 253 tests, 10
  skipped.
- **The verifier's findings:** 2 to 9 are fixed, each with a regression test. Finding 1 is the level and goes to T5.

## The findings

1. **The run policy takes no blessing, so promise 24's sweep fails.** Not fixed here: routed to T5 by name. The
   weighing is right for the decks it is given. The run policy skips most trick cards because the starter alone wins
   at this level, and setting each act's level on the reference player is T5's work. The sweep stays as it is, in the
   soak tier, so it reads true again once the level is set. Open item 1.
2. **Promise 32's session half had no example.** `test/velvet.test.ts` "promise 32: in the session arm skate with her
   is listed while the 8x4 itself wakes the last two blessings; with three asleep it is not". Eight blessings, two
   asleep with their Bailiffs standing: the 8x4 lists *Skate with her*; with three asleep it does not.
3. **Lean On It counted the starter's Block.** It read the Block she held, which Brace, Boneless and Bail Out give,
   against promise 18 and page 5.2 (LN297). It now reads the Block printed on the grind tricks in the line: each card
   in the line that put a grind, the Block its face gives at its tier (`mechanics/line/cardop.ts` `grindBlockOf`; the
   count `grindBlock` in `mechanics/types.ts`). Its words: "Add half the Block of your grind tricks to the line." The
   card still turns defence into points while the Block protects her (LN141), now through the grinds (LN607). The plan's
   `scalesSaid`, the words, the scales, the card's worth and the census route moved with it (the route's Bail Out and
   Pivot are now Nosegrind and Long Rail). Regression: promise 18's example (`test/cardop.test.ts`) plays Lean On It
   after Brace and Boneless (adds 0) and after Brace and Fifty-Fifty (adds 2).
4. **The tricks this turn were on the screen with no count declared.** `mechanics/line/counts.ts` declares `tricks`
   ("tricks this turn"): raised by a card, none as each turn starts, costing her in the foes' turn (the Sisters'
   penance) and moving a count as a card is played (Shrine Nose, Again). It states `empties: "turn-end"`, as the third
   game's push does, so the reading of fights that cannot end does not read it as her work undone. Regression:
   `test/counts.test.ts` "every number the text game shows on its own line of the fight's screen is a declared count,
   by the name the screen says it"; the claims are shown in play like every other count's.
5. **Polish left extra symbols on the bar.** A card in the line now records what it put on the bar as played
   (`LineCard.put`: its print with a Wind Up, Bell-Metal Bearings, Again and the Ultimate bonus), and polish takes that
   back (`mechanics/line/foes.ts`). Regression: `test/foes.test.ts` "polish takes back all a trick put on the bar, a
   Wind Up's extra spin with it, so no symbol stays with no card that put it".
6. **Skating with her letting the debts go had no test.** `test/velvet.test.ts` "promise 32: skating with her lands
   the line's feats for the gods, so the 8x4 lets the last two debts go and their blessings wake", in both arms.
7. **The cost floor had no test.** `test/debt.test.ts` "promise 43: Up the Sleeve never makes a card cost less than
   nothing: a free first card costs 0 and gives no energy".
8. **A wave still to come was untested in the Land button's words.** `test/godtricks.test.ts` "promise 14: a landing
   that fells every foe on the board with a wave still to come does not end the fight, so the held lands, and the Land
   button says so", on a fight of the file's own whose wave only the cleared room brings.
9. **The root "hold" meant two things (LN450).** Dead Hang's put-off hit is now "hanging" wherever a player reads it:
   the buttons ("Dead Hang: 4 more hanging, 6 in all.", "The 2 hanging lands on you."), the text game ("Hanging: 2."),
   its rule, the count's name and the client's tooltip and glyph title. "Hold" is left for what she has (a Grip, a
   blessing). Lean On It no longer says "the Block you hold". Ids (`held`, `LINE_EV.held`) are unchanged.

The page (`docs/yard/only-skating/mechanic/synthesis.md`) says each change: 5.2, 6.3, 11.5, 11.6 and 20.

## What I carried and dropped

I changed only what the findings name. Everything else at the integrator's head is carried as it was. The plan's
promises are unchanged, word for word.

## Decisions

| What | The alternative | Evidence | To overrule |
|---|---|---|---|
| Lean On It reads the Block printed on the grind tricks in the line | reword promise 18 for symbol readers and keep the Block she holds | page 5.2 says no scaler counts what a deck starts with (LN297); LN607 asks for Block through grinds; with only the promise reworded, the starter still feeds it | `mechanics/line/cards.ts` `lean_on_it`: `reads("grindBlock", ...)` back to a Block-held count, and reword promise 18 |
| The count is the Block on the cards' faces, not every Block a grind gave | count a grind spot's, Organ Trucks' and Dig In's Block too | the face's number is what a player reads on the cards in the line; the others need a hidden count the screen does not show (LN450) | `grindBlockOf` in `mechanics/line/cardop.ts` |
| Dead Hang's count is said "hanging" | turn every "you hold" into "you have" | the rule term is the count, and "hold" is said of what she has in about ten places; "put off" would reuse "put", which says what a card puts on the bar | `counts.ts` `held`'s name and `observe.ts` `godTrickWords` |
| The tricks this turn state `empties: "turn-end"` though they go to none as her turn starts | state nothing | the Sisters read them in the foes' turn; the third game's push and panic, none as each turn starts, state it (beast `counts.test.ts`, LN354) | drop `empties` on `tricks` in `counts.ts` |
| Finding 1 goes to T5 | level the acts here until tricks are taken | LN640 places the level at T5 on the reference player; the run policy's draft is shared sim code; the verifier marked it tuning | level now and rerun the sweep |

## Done

- Fixed findings 2 to 9, each with a regression test run against its break.
- Ran the gate, the game's fast tests, the soak file, both typechecks and the client suite on the changed tree.
- Amended the mechanic page where these fixes made a sentence false.
- Late notes at my last read: 238 rows, last LN666.

## Open

1. Finding 1: the run policy takes no blessing over 20 dev seeds, so promise 24's sweep fails. The starter alone wins
   at this level, so the policy takes few tricks and the weighing rightly refuses every blessing. Setting each act's
   level on the reference player is T5's work.
2. Carried, waiting on asks: Act 4 dealt by the map (`T2-fourth-act`); the codex arm's Bailiff line, Rest service and
   kind each act (`T3-judge-line`, `T3-rest-service`, `T3-reward-first`); which arm a check reads (`T3-arm-read`); each
   fight's way in and optional trick (`T3-line-goal`) and the tip by reach (`T2-tip`); Act 3's second hard fight and
   the Lantern Men (`T3-page-adds`); the click to the wiki (`T4-game-terms`); the cards' poses (`T4-card-poses`).
3. Carried from the integrator: `decayed` reads like a decay when a flip saves a symbol (T5's
   `content.counts-explained` may read flip's claim at the wrong time); the smaller items of the integrator's item 8.
4. Long Way Round's count (rides paid for) and Lean On It's (the Block of the grind tricks in the line) show on the
   screen only as the card's "(N now)" in her hand (LN450's second clause).
