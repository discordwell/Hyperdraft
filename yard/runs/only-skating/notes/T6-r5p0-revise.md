# T6 r5 p0 revise: notes

- Start. Read worker.md, the brief, `run/late-notes.md` (207 rows, LN257 to LN635), `run/results/T6/r4/p0/fixer.md`,
  `run/results/T2/r4/p0/synthesis.md`, `fixer.md`, `run/results/T2/r5/p0/revise.md`, `run/verdicts/T6.json`,
  `run/results/T6/r4/stage-end.log`.
- The lane: graphics, branch `yard/only-skating/T6`, head the r4 checkpoint. It holds T2 r3's story; T2 r4 and r5 are on
  the trunk. No file is changed on both sides, and the trunk merges clean (`git merge-tree`).
- The verdict's fault is `run.stage-end` alone. Two parts: (1) `lane.dirty`, 57 files under
  `yard/games/only-skating/look/` (round 3's three drafts, untracked, outside the lane's paths; ask `T6-look-paths`
  open); (2) `kept.changed`, 8 files changed from the trunk with no `Kept:` line.
- A game names a part it made in `game.json` `lanes` (harness `lanesAtEnd`): the mend for (1) is one line there.
- The shape's result carries `shrinks` to the round's checkpoint and no `kept`: the session states the `Kept:` lines
  (the runner holds with no round for stated faults). The lines go in the report.
- Late notes re-read: 207 rows, no new row.
- What T2 r4 and r5 change for the look (story synthesis 3.2, 3.3, 5.2, 6.5, 7.4, 7.5 and "To T6 and G1, the look"):
  four named gods, a blessing on her body and a debt in her board in its god's sign, the offer in long hands from the
  dark, Act 4's two places, Velvet as the last fight's foe, the Receiver, drop ships, Velvet's shadow, three glances
  (LN553), eight blessings (LN612), the act's feat on the screen (LN611, LN615), Skate with her.
- LN630: the lane's `art/tables.ts` already writes Scuff and Velvet as women (T6 r3 and r4; the referee read the
  trunk's copy). Mended here: the two comments it names, `client/standins.tsx` and `client/views.tsx`.
- Mine, done: `game.json` `lanes.graphics` gains `yard/games/only-skating/look/**`, so the round's checkpoint commits
  the three drafts (LN526 (1)); harness `declaredPaths` confirms the path is T6's.
- Mine, done (data, no drawing): `client/skin/ui.ts` `FightState` (act 4, `debts` by god, `feat`, `also`), `godNames`,
  `actGods`, `lastPark`; `client/skin/render/page.ts` (Velvet's fight poses, the Receiver, two places, two proofs,
  screens 9 to 11); `keep.py` (the kept screens by number, two proofs); `style/poses.json` (`hang`).
- Tests first: 15 new cases in `client/test/vigil.test.tsx` (describe "the look as the story of T2 r5 has it"), and
  two of r4's moved to the new data shape with their assertions kept. At the base 16 of 46 fail, each for its reason.
- The lane holds T2 r3's bible. Tests that hold the look's words to the bible's (`gods`, `feat/...`, `fight/redeem`,
  the offers) read them where the bible has them, so they bind at the gate's merged head.
- Late notes re-read: 207 rows, no new row.
- Codex round r5a launched 04:56 UTC on a fresh thread (gpt-6.3-astra, xhigh), brief `codex/brief-r5a.md` in my scratch,
  wall limit 150 min; render service up in my scratch (render.ts pinned, hash 6059335764cc). 12 items: the changes on
  her body, the offer from the dark and the four gods' shapes, debts in their gods' signs, eight blessings in the bar,
  the bar on every screen, Act 4's two places and its fight, the act's feat, Velvet's fight poses and the Receiver, the
  Bailiff's sign, Velvet's shadow at the home, drop ships.
- While it draws, mine: the packet (round 5's paragraph, On one page, the gods' row, places, cast, the fight screen, the
  home and the offer, poses, belongs rows grimdark-18, xenos-89, chaos-27, chaos-44, chaos-63, the glances of LN553),
  `refs.mts` words for screens 9 and 10.
- Ask filed: `T6-kept-result` (harness): a result carries `shrinks` to the round's checkpoint and no `kept`.
- Late notes re-read: 207 rows, no new row.
- Codex r5a: 39 min, exit 0; 21.4 M input tokens (21.1 M cached), 54 k output; all 12 items; 119 shots and 22 masks.
  Audit: writes only in client/skin (11 files changed, 6 new: changes.ts, collection.ts, gods.ts, offer.ts,
  receiver.ts, signs.ts); render.ts hash unchanged; the test, page.ts, poses.json and game.json untouched (their
  times are before its start); no git change. Its tests: 45 of 46 (the packet case is mine).
- Opened: screens 1 to 5, 9, 10 and 11 at 1024x768, 9 and 10 at 1280x720, the two proofs, the Receiver and Velvet's
  three new poses, both new places, the lineup, the intro and the front. All 12 are there. Nine faults for r5b: the
  Last Park's signs sit at the frame's corners like interface icons; its far bank is a flat pale card and its rails
  goal frames, and its stage reads L* 36; the long hands are strings of beads; her crust is two boulders and her
  fingers claws; the feat is the dimmest text on its row and a feat reached looks like one far off; the gods' line is
  two faces; the bar touches at 1024 on 9 and 10; the pump room has a sourceless cold bloom and a verdigris bag; the
  Receiver is slight; the drop ships read as airliners.
- Codex r5b launched on the same thread (resume), brief `codex/brief-r5b.md`, ten items.
- Late notes re-read: 207 rows, no new row.
- Codex r5b: 74 min, exit 0; 35.6 M input tokens (34.7 M cached), 89 k output; the ten mends; 119 shots and 22 masks;
  writes in ten files of client/skin only; render.ts, page.ts and the test untouched. Opened: screens 1, 2, 5, 9, 10 and
  11 at 1024x768, 9 and 10 at 1280x720 and 2560x1440, the home's right side at full size, both proofs, the lineup, both
  places, the masks of 9 and 10, the front's ships. The signs are in the park, the hands read as hands and hold the
  pages, the crust is a thin cap, the feat is a plate that lights when reached, the gods speak in the serif, the
  Receiver stands 1.95 of a trooper, the stove is the pump room's one warm point.
- After r5b, kept and measured: keep.py (78 finals, 14 kept screens, 8 beyond, 11 at 1280x720, 4 scenes); refs.mts
  rewrote references.json (cast n 64, strong colour 12.1%, floor 10.8%; screens' strong floor 7.3%, the wide run page
  under its bar; scenes' hues 2.58; outline line 25.2 at 14.9% under 10). Art check, finals: hue, vibrancy, busyness
  (4.7%, trench), consistency pass; coverage fails as for every style sample. Screens: 22 screens and 4 scenes pass;
  outline faults only the eight beyond screens with no mask. Gate: hue-spread pass (64), public-paths pass (200),
  vibrancy-and-busyness pass (70). vigil tests 46 of 46; client tests 253 of 253; tsc clean (client, client/test);
  pnpm gfx green; belongs.py check exit 0.
- Two things for the third and last round (r5c, same thread): the Last Park's blue-white pools with no source (the
  story gives it no light of its own), and screen 1's figure band, which this round moved onto its line (12.06% of
  12.1% at 1024 wide).
- Late notes re-read: 207 rows, no new row.
- Codex r5c (third and last): stopped at its 90 min wall-clock limit (exit 124) before its own last render and
  message. Lesson for the next seat: copy `client/skin/` into the scratch before each turn; this seat had no copy of
  r5b's code to go back to. What it left: tsc clean. The seat ran the full render through the service (119 of 119,
  142 s) and compared checksums with r5b's: 12 pictures differ, `bg.park.last` and screens 1, 6, 9 and 11, as briefed;
  every other picture and every mask is the same. Opened them: the empty park is lit by the four signs alone, the
  figures' pools are violet-white and belong to Velvet's board and the Bailiffs' blades, screen 1 is as it was but for
  a softer plate. Kept. Service stopped, no browser left.
- Final: keep.py --check exit 0 (78 finals, 14 kept screens, 8 beyond, 11 at 1280x720, 4 scenes); refs.mts rewrote
  references.json (cast n 64, strong 12.1%, floor 10.8%; screens' floor 6.9%, the Last Park at 2560 wide; scenes'
  hues 2.58; outline 25.2 at 13.5%). Art check, finals: hue, vibrancy, busyness, consistency pass; coverage fails as
  for every sample. Screens: the 14 kept and the 4 scenes pass; screen 1's band 11.8% and 10.5%; screen 11 (beyond,
  shown only) at 2560 wide 6.8% strong colour, under the kept floor of 6.9% by a tenth: left open, no turn left.
  Gate pass (64, 200, 70). vigil tests 46 of 46; client tests 253 of 253; tsc clean; pnpm gfx green; belongs.py 0.
- The merge, checked in a scratch copy (the lane's head merged with the trunk's by `git merge-tree`, this round's
  files laid over, the lane's modules linked): tsc clean (client, its tests, the game), client tests 254 of 254, the
  game's story and map tests 113 of 113. The copy is removed.
- Packet finished: sections 3, 4 (Act 4's places and the fight's feet), 5, 6, 7, 8, 9, 10 (this round's readings), 11
  (the three turns, what the tool did badly), 14, the belongs rows, the character colours and pose words.
- The ten `Kept:` lines are in the report as one command for the session; ask `T6-kept-result` filed.
- Report written: run/results/T6/r5/p0/revise.md. Late notes re-read before finishing: 207 rows, LN257 to LN635, no
  new row.
