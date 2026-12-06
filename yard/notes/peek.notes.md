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
