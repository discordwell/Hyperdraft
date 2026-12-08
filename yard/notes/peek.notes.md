# Peek: the upgrade preview and a day off looked at first (owner, 2026-12-06, BRIEF 5.9)

## Design (chosen)
- Core, additive: `CardFaceView.upgrade` = `{ from, to }` printed cost+text, null when upgraded already or Junk.
  `lookOffDuty(game, state, what)` = observe(step(state, offDuty what)) on core's own clone: what entering shows,
  by construction; the run is untouched, so the Fence's roll (act, visit; rule 129) is the same on re-entry.
  No new action, no rule change in the engine: bots and the trace unaffected.
- Client: a day off's place opens its look (Study / the Fence drawn from the look observation, Rest's scene with the
  heal); BACK and Esc leave it unspent; the first upgrade, purchase or removal sends offDuty then that action.
  After it the real screen shows the day as taken.
- Peek: one PeekLayer + usePeek hook; right-click (held: closes on release), long-press on touch, hold U on a
  hovered/focused card; Esc or any click closes. Replaces the encounter's card inspect panel (definitions + wiki kept).

## Log
- core: observe.ts `upgrade` (cached per game and def), run/look.ts `lookOffDuty`, test/run/look.test.ts. Fixtures in
  protocol and sim tests gained `upgrade: null`. Rule 110 reworded in the bible with zero net words: the manual sits at
  11,999 of the owner's 12,000 (quoted twice: rule list and glossary), so any added word fails manual.test.ts.
- `pnpm game` took 8 min under a load average of 200 to 400 (other runs); protocol truth/properties.test.ts times out at
  5 s with or without the `upgrade` field (measured both ways): the machine, not this change.
- client: shared/ui/Peek.tsx (store, usePeek, PeekLayer), Card/CardFace spread it; HandCard/WindowList/InPlayRail call
  peekByMouse/peekByTouch; the encounter's card Inspect panel folded into the peek. Button.tsx LookRouteContext:
  under a look a control carries `data-look-key` and presses store.takeDayOff (offDuty, finish its replay, clear
  inert, then the key). hub/dayoff.tsx DayOffLook (Study/Fence from session.lookDayOff; Rest's scene with BACK/REST),
  DayMark LOOKING / DAY TAKEN, LookBack. The DayOffAskCard is gone.
- tests: gfx/input/peek.spec.ts; hub.spec, run-screens.spec, seams.spec, controls.test.ts, e2e drive/policy/act1
  moved to the look. Remember: export YARD_ART_OUT in the same shell as `pnpm gfx:input` or the build has no
  manifest and every console check fails on a 404.
- Rest's heal number was spot-on-ink on the paper line (invisible); now ink, with a contrast check in peek.spec.
- Green at 13f07b42+: `pnpm game` 11 of 12 steps, its one failure protocol truth/properties.test.ts's 5 s timeout under
  a load average near 300 (passes alone, 2 of 2; fails the same with `upgrade` stubbed out); trace gate 101 items,
  identical; `pnpm game:frames` re-recorded; `pnpm gfx` green (385 frames, 733 pictures, 0 failing; 16 drawn);
  `pnpm gfx:input` green, 89 passed. Shots in packages/client/shots/peek/ (gitignored).
- Not done: the e2e act1 run (`pnpm full`) is adapted (drive.performLook, policy rests where a look has nothing to
  do) but not run; it is the final integration's.

## Fixing the peek look (notes/peek-look.md), 2026-12-06
- db1dd132 core: combatCardView's upgrade reads the card as this view reads it, before and after (hand: handCardText on
  a copy with only the deck entry upgraded; piles and Habits: their combat TextCtx). observe +10-15% per call
  (0.23 to 0.26 ms, 286 encounter states). protocol truth/upgrade-face.test.ts (fails on the old code: Theory's before
  read the rule, not "Deal 9 damage."). lookClosedOffDuty: Study/Fence on a closed day, from a copy with offDutyLeft >= 1.
- f8ec8ab3 client: Peek.tsx usePeekPress(faceAt) (mouse: right only by contextmenu; finger/pen: long-press, then the
  click swallowed); usePeek(face|null); withPeek merges a tooltip's handlers. HandCard spreads it (defects 2, 3, 6);
  Habits, window chips (4); the scry veil reads the hand card under the point (4). keyTarget: focus-visible first, then
  the mouse's card. Tips.takePress (10). .paper/.ink/.plate set --cut (8). Peek: was beside up, scaled by transform to
  min(1.9, (h-230)/212) (9); old cost a slashed disc before the new (9). Study: slots in deck order, done ticked in
  place, grid scroll kept per act|day (5); TipLayer closes a tip whose anchor's scroller scrolls. Rest look: RunBar,
  LOOKING, data-rest-hp/after, no past-tense line (7). Closed Study lamp and Study/Fence signs open a read-only look
  (LookRoute.closed; DayMark CLOSED) (11). Unit tests in test/run/read-by-eye.test.ts (5, 7, 11).
- Next: gfx:input regressions in peek.spec.ts for 2, 3, 4, 6, 8, 9, 10, 5's scroll; then pnpm game, gfx, gfx:input.
- 16aca6f7 gfx:input regressions in peek.spec.ts (14 pass). U: keyTarget reads data-input (the page's last input), since
  U's own keydown makes any focus :focus-visible. The old finger test's closing tap moved off the (now larger) peek.
- Test hook load({newRun}) rejects an unknown difficulty.
- Green at this head: `pnpm game` 12 of 12 (fast tests 147 files, 3,075 tests); trace gate 101 items, identical;
  `pnpm gfx` 385 frames, 733 pictures, 0 failing, 16 drawn; `pnpm gfx:input` 95 passed. Shots in shots/peek/.
- Left: Study's third row cut at 900 px with no scroll cue; the office's tags below their hotspots; the "Days off are
  earned" note clipped at 1024 (seen in passing, not this change's). The engine still allows offDuty then leaveFence
  (a day spent to reroll the Fence); the client never sends it.
