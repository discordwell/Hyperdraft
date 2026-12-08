# hub-join notes

Task: merge the art tool's rows (hyperdraft-yard-design-64a80661) and yard-acts' tray fix into yard-hub; swap the hub stand-ins for paintings; hotspots from manifest.hub; gfx green; look at screens at 1440x900 and 1024x768.

## Progress
- 2026-12-06 start. Uncommitted audio manifest/CREDITS diffs on yard-hub are only "checked" dates from a regen; left alone.
- Merged hyperdraft-yard-design-64a80661 (clean) and yard-acts (known.ts conflict: kept HEAD's (823|835), the superset).
- catalog.ts parses manifest `hub` (map, office, shops); HUB_FIGURES person/doc|ida|vendor rows; HUB_ART + office/prop/dollars.
- run/hub/city.ts: harrow() = noirCity with the painted map's polygons/pins when map/harrow is real; officeNow() =
  hotspots, window box, door glass, wall map, props from the manifest when office/base is real, else the stand-in's.
- Office: window view drawn behind the picture (stand-in now leaves its panes clear), door glass visitor + reversed
  lettering in code, arrival props at their spots, Act 1 dollars prop. Map: darkened per act, lights laid normal.
- Looked at every hub screen at 1440x900 and 1024x768 (shots via gfx run.ts --tag screen:*). Fixed: district doors
  were inline spans (no size, no arch) once wrapped; stations now stand on one line with tags under the slot and the
  contact's painted figure beside the doorway (bust where none is painted; Doc, Sorkin, Rosa at their buildings);
  4:3 letterbox filled with the picture's own blurred colours and the picture placed under the run bar; pins clamped
  to the picture; rain 35% -> 16%, fog 40% -> 26%; walk-the-beat door lit; passage page top-aligned, moved left of a
  ringing phone; phone no longer drops a note prop; close card's words as tall as the bust, 840 wide.
- 7df1781e committed. Running full gfx + gfx:input.
- Not done: the shop's host standing behind the counter (manifest host/counter/top/removal parsed, Fence layout
  unchanged: the wares row would cover a standing host at x 0.79).
- First full gfx: frames 0 failing, drawn green; controls.test.ts timed out (185 s beside the four frame browsers, 90 s
  alone, 120 s limit; heavy before this change too). Raised to 360 s. Second full gfx: green in 765 s.
  gfx:input green (74 passed). game:frames ok (662 s) after the merges.
- Pins kept 12 px in from the picture's sides (a long day row runs wider than the 136 px box); re-shot, tag whole at 1024.

## Look fixes (2026-12-06, hub-look.md defects)
- Code done, not yet verified: TipLayer in App (3); office plaques at rest, cot/lamp/signs ask first via store.ask +
  DayOffAskCard in Hub, Esc closes (1, 2); calendar pad numeral + paper sheet + Esc (6); notebook drawer of told
  passages, N key (4); walk home at map grade, chalk route, case pin + OFFICE sign, 1.6 s (5); close card types how
  then what, keeps layout, hugs words, day-off line not said twice (sceneSaid in journal.ts) (9, 10); case card big
  type = followed lead's title, case name under (8); map news: soured not struck, pins avoid the box (13); district
  quiet line, bust beside door, keeper once (7 partly, 11); Fence relics on counter tags, solid dim, picker even (12);
  prologue near-black, freeze caption only without bubble (14); phone crop face, lead pics 5:4, hooks first person,
  idle cot (15). Tests updated: controls.test (ask), e2e/drive (ask).
- Painted voices (brakeman, desk sergeant, housekeeper, motorman, super) had figures in final/B but no catalog row:
  added to HUB_FIGURES (defect 11's coin bust). Art asks written to big-fluffy yard/notes/art-hub-asks.md (district
  plates' flat lower band, defect 7). Close card: TypedLines lays the untyped rest out hidden so the card holds its size.
- gfx:input hub.spec.ts: 9 green (7 new checks: plaques at rest by touch, cot asks, calendar Esc, pin tooltip by hover
  and long-press, notebook, walk marks, close typing; case card title in the old test). pnpm game ok (186 s).
- e2e/drive: the hub loop stops where the day off's asking place shows (map sign in Acts 2-3), then asks. With
  YARD_ART_OUT=final/B: pnpm game ok (314 s), pnpm gfx green (385 frames, 0 failing), pnpm gfx:input green (80).
- Left: the Fence host as a bust, not behind the counter; district plates' flat lower band (art ask); the 1024 fight
  teaching note over the landlady's bubble and END TURN at 5 HP facing 15 (outside the hub, not dug into).
