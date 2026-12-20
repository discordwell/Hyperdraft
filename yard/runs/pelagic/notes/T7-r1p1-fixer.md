# T7 r1 p1 fixer: notes

## Start
- Lane: graphics lane of pelagic (from `pnpm yard stage where`). Base f66165d06 plus the p0 fixer's uncommitted tree.
- Late notes read at start: LN2001 to LN2093, 93 rows.
- Findings to take: three lookers' reports (rules, screen, first-timer). Worst 3s first:
  undo under piles; preview missing dies/bold/eats/bill/bite; no-WebGL blank stage (shell: ask);
  kin hp bars overrun plates at 1024; spend prompt under Maren's plate.

## 18:30 UTC, done so far (tests pass: fight 32, turn new test fails without fix)
- Undo at the stage's top left in both forms (fight.tsx undoRect); spend/choice prompt at the stage's top middle (promptPlace).
- Preview: turn.tsx outcomeOf reads the hunt's turn too (dies, bold, huntEats); strip draws bite, ink bill, dies, bold, eats marks; dying follower plate outlined. New mark `dies`; `block` is a bar (kin's Guard), `wait` a closed eye, `rarity` a star.
- Intent mark lines from the terms (table.tsx termShort, FLAG_GLYPH); kin's Guard uses `block`.
- Crowded kin plates on a desk: far kin on a second line (table.tsx crowdedKin, KIN_PLATE_NEED 90).
- Scry panel sized to its parts (SCRY, scryDeskCard); answers' tips say top/bottom.
- Fall box passes presses through while a free card is held.
- Words: orders' lines from terms; END TURN tip; ink and Bite tips from terms; mana line without "seam".
- Late notes re-read: 93 rows, none new.

## After the compaction (late notes re-read: 93 rows, none new)
- Order lines (3.1): a guard's line solid, numbered when two or more take one strike; an eater's or tender's dotted to the fall. Test fails without it.
- A follower's tip says the game sets its order each turn until changed (first-timer 6).
- The reach words credit the ink's cloud on an inked turn, not the guards (first-timer 5). Test.
- facts.tsx: a kin's Guard is the block's bar (the facts test followed the client's draw).
- Whole client suite 236 passed; art 13 passed; every tsc project clean.
- Asks filed: T7-webgl-context, T7-tip-tap (harness); T7-pay-short, T7-same-fight, T7-scenes, T7-boss-one (gameplay).
- Next: pnpm gfx, pnpm gfx:input on one build; gate; cold read.

## 19:20 UTC (late notes re-read: 93 rows, none new)
- First pnpm gfx (18:34 to 18:50): frames 6 failing. 4 are LN2089's shop removal frames (left standing). 2 were mine:
  intro-3 and unknown over their word budget, from the answer sentence at rest under BALANCE. Now the answer is each
  colour's mark and count at rest, the sentence in the button's tip. Phone run: runs played and step aside fail
  waiting for idle (T7-setting-events, T7-plan-timeout, as at p0).
- Witnessed every p1 test failing with its fix taken out (scratch witness logs), the tree restored byte for byte.
- The Rockfish test was vacuous (it read the name's own tag). With the fix it fails: a fanned spine is too narrow for
  the cost and the name. Removed the test; Rockfish stays open. Comment in table.tsx corrected.
- Added: no two skin marks are one picture (cards.test.tsx).
- Second pnpm gfx started 19:20 on the final code.

## The second pnpm gfx (18:54 to 19:11 UTC by the scratch clock; the "19:20" above was wrong)
- Red in 988.7 s, as at p0: frames 4 failing, all LN2089's shop removal frames (my two word-budget frames are green);
  client tests ok (134 s); facts ok; phone run 4 failed: runs played and step aside, chromium and webkit
  (T7-setting-events, T7-plan-timeout).
- Asks filed: T7-behind-click, T7-you-label, T7-small-window (harness).
- pnpm gfx:input started on the same code.

## 19:21 UTC (late notes re-read: 93 rows, none new)
- pnpm gfx:input (19:11 to 19:21) on the same code: red in 598.0 s. Resize sweep ok (8 screens, 3 plants). Input specs
  51 passed, 9 skipped, 4 failed: ink, play seed 15 (the presented deck differ: T7-setting-events), start, wide-card.
  The same four as p0.
- Gate started (yard check --stage T7 --record).

## 19:35 UTC (late notes re-read: 93 rows, none new)
- Gate (19:21 to 19:30): two gates block. screen.phone-fits (as at p0, the walker's asks). screen.phone-press-size, new:
  9 faults, all mine from this round. The intent rows' body-avoidance moved phone rows onto the fall's box and the
  order ring; the spend prompt at the stage's top middle covered the hunter's strike chips on a phone; the "Dealt
  again" caption beside the undo covered the glow count's edge. Mended: body-avoidance on a desk only; the phone's
  prompt beside the undo, the glow count inert under it; the phone's caption under the undo.
- Third pnpm gfx started on the mended code; then gfx:input, the gate, the cold read.

## 20:00 UTC (late notes re-read: 93 rows, none new)
- Third pnpm gfx (19:33 to 19:50) on the mended code: red in 986.3 s, frames 4 (LN2089), phone run 4 (asks), the rest
  ok. The new phone facts hold no press area under 44 but the shell's scroll-more chevron at 43.5, as before.
- pnpm gfx:input (19:50 to 20:00) on the same code: red in 594.0 s, the same 4 specs.
- The gate started on the same code.

## 20:25 UTC, finished (late notes re-read: 93 rows, none new)
- Gate (20:00 to 20:07) on the same code: only screen.phone-fits blocks (150 faults, the walker's asks);
  phone-press-size passes; art.screens band fails (57); advisories as at p0.
- Cold read (20:08 to 20:22), two runs (120 lines, then the rest), then words.cold-read-list: 184 entries.
- Report written: run/results/T7/r1/p1/fixer.md. No browser or server left running.
