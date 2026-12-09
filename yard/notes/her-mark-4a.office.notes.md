# Her Mark, stage 4, wave a: the office part

Run: 2026-12-09, branch `yard-story` (worktree `yard-story`), from 886c1922 (the split). Units: R3 with K3, R8, then
C11's story text. The split is `her-mark-4a.split.md`; my paths are its section 5's "office".

## Progress

- [x] R3 with K3: Study and Rest in the office, every act (e6a4bde0; Rest's window, see the log)
- [x] R8: a day's office passage (6fced3d6)
- [x] C11: Act 3's call on the window (acd0d8dc)
- [x] Checks and the report (below)

## Asks

0. Asks of office, read before each commit:
   - **pays 2, the tip's pin marked today only**: `CityMap.tsx` `TipMark` (the `tip` glyph, tone spot, the lead
     card's words "Hot tip, today only" / "Followed, it is that elite; let go, that elite is lost for the act.",
     `data-hot-tip`) beside the days on a map pin, and on a district's station (`District.tsx`); bible §3.3. Test:
     `client/test/run/hub-city.test.ts` renders the map and the Flats with a tip lead and a plain one (fails with the
     mark taken out). It reads pays' `OpenLead.tip`, `LeadView.tip` and `SYMBOLS.tip`, so it is committed after pays'
     R7 commit lands. **done de6835c4.**
   - **seam 5, hub.spec's notebook test** (no Act 1 office on day 2 in the 2026-12-09 record): the spec makes Act 1's
     office on day 9 the morning after a day off from any Act 1 office frame, so its first page is the day's own
     passage (Tuesday's chalk, R8) and the notebook keeps it; the made states start from a board frame. **done
     46a5f1c5.**

(Asks I make of the other parts, and asks of me with `done <sha>`.)

1. **To seam: frame targets for R3/K3** (`loops/frames.ts`, `loops/README.md`). After the line
   `for (const a of content.acts) targets.push({ name: \`screen:shop act:${a.act}\`, ... })` (frames.ts:146), add:

   ```ts
   // R3 (story v3 10.1): Rest and Study are the office's cot and desk lamp in every act; each act's Study and Rest on screen.
   for (const a of content.acts) targets.push({ name: `screen:study act:${a.act}`, need: false, test: (t) => has(t, "screen:study", `act:${a.act}`) });
   for (const a of content.acts) targets.push({ name: `screen:rest act:${a.act}`, need: false, test: (t) => has(t, "screen:rest", `act:${a.act}`) });
   ```

   and in `loops/README.md`'s covering set (the `pnpm game:frames` paragraph, "... the office with 2 to 5 leads;"),
   after "the office with 2 to 5 leads;" add "each act's office, Fence, Study and Rest where real play shows them;"
   (the per-act office and Fence targets are already in frames.ts and not yet in the README). The Act 2 and 3 office
   with the cot and the lamp is `screen:office act:2|3` (already a target), and the map with no day-off sign at the
   morgue, the library or the Athenaeum is the map `placeFrames` draws from each act's office.
   **done b246d062** (seam: both targets and the README's covering set, word for word).

2. **To seam: an act card that outlives a load** (seen in `pnpm gfx` at 96d6b826, port 4893, 2 workers). 28 of the 133
   frames the frames pass photographs in skin A (`gfx/run.ts`) show ACT TWO · BLACK WATER over a stage instead of their
   own state (e.g. `gfx/out/shots/ex__a-full-board__start-A@1440x900.png` and `ex__rest-and-walk-the-beat__1-A@1440x900.png`,
   an Act 1 office and an Act 1 board), while others in the same skin draw right (`ref__v2-boss-A`) and the same frames
   in skin B pass. A worker's page loads frame after frame by `__yard.loadSave`, so an act card from an earlier seam
   frame seems to survive the load (`store.ts` `load` and the seam's beats). Those 28 hold 131 of the run's 166
   findings ("contrast ... 1.00 to 1"). Not office's files; listed with the evidence.

## Log

- **R3 with K3.** `city/types.ts`: `ActCity.rest` is `"cot"` and `.study` `"desk"` (the type, so no act can send them
  out again); `harrow.ts` Acts 2 and 3 follow; `dayOffBuilding` is the office for Rest and Study, the act's Fence for
  the Fence. Story v3 10.1's four lines in `story/act2.ts` and `act3.ts`, Augie's, knowing nothing, no hands, no
  `lineWhen`; Doc's hand-on and Act 3's *rent_roll_read* variant go. Client: `Rest.tsx` draws the office zoomed to
  the cot in every act (the morgue and Doc's bust branch gone); `Study.tsx`'s `STUDY_ROOM` is `duty/study`;
  `places.ts`' `dayOffPlace` names the cot, the desk lamp or the act's Fence. `CityMap.tsx`, `District.tsx` and
  `dayoff.tsx` needed no change: they draw `buildingsOf(act)`, which now holds the office and the Fence alone, so the
  morgue, the library and the Athenaeum carry no sign; `KEEPER` keeps Doc at the morgue. `Office.tsx` and
  `e2e/drive.ts` unchanged, as expected.
- **A word budget.** Story v3 10.1's Act 2 Rest is 16 words; the per-field lint (bible §12.1) said 15 for a day-off
  line. The line is built word for word and the limit is 16 in `story.test.ts` and §12.1: the Rest screen's 20 (run
  bar 4 and the line) still holds.
- **A name.** "Trust" (Act 3 Study) is allowed in Act 3 only in the names test: Act 2's closing names it first.
- **The bible.** office-and-city.md §1.1 (and §1.3's two rows), §1.5, §2, §5, §5.1, §10.2, §12.3, §13's row, §14;
  02-story.md §7's Doc line. The art tool's portrait of Doc reads that line: its prompt is the same before and after
  (checked: "60. Morgue attendant. Round, rubber apron. Prop: a flask he calls formaldehyde.").
- **The frames.** The recorded frames (`loops/frames.jsonl`) are from b1f83bd6; the worktree's content hash moves with
  seam's and pays' edits, and the client's fixture loader refuses a save from other content
  (`client/test/run/her-mark.test.ts` fails 2 on it now, seam's file and not this part's). The new R3 spec builds its
  state from each act's office frame, stamped with this build's content hash, so it runs while the frames are stale.
- **R3 committed** e6a4bde0.
- **R8.** `story/types.ts`: `DayPassage` and `ActStory.days`, as the contract. `tell` gains `day` and takes a null
  `did` (a day no case or day off told: no scene). On its day the office holds the passage once, after the act's call
  (day 1 only, so never together) and ahead of the arrivals, as `{ where: "office", speaker: <channel>, lines: <words>,
  leads: [] }`, no joint. `telling.ts`: `arrivalsOnly` is gone, the cause of the filter the split named
  (`p.leads.length > 0` threw out every leadless passage, the call and now a day's passage alike); `toldOf` and
  `toldFromState` call `tell` with the null `did` and the day, signatures kept. `joins.ts` prints each day's passage
  (label `day <n> <channel>`), telling the rest on day 1, which holds none. The three passages: Act 1 day 9 `chalk`,
  Act 2 day 7 `phone` (single quotes for the voice, as stage 1 ruled), Act 3 day 9 `cobbler`.
- **R8's test** (`story.test.ts`, "a day's passage (R8)"): the three as written; each ≤45 words, after day 1, its
  channel with a joint in its act; told on its day only, once, first in the office, its printed text its words alone,
  after nothing, a day off or the beat; on a real engine step (Act 1's board on day 8, Rest, day 9) through `toldOf`,
  and from that save through `toldFromState`, but not on day 10; every act's from a save of its day, after a day off
  and after a day nothing told (the path `arrivalsOnly`'s filter cut); the joins print it as its words. Every old
  `tell` call takes a day (6, which holds no passage; the calls' tests on day 1). Two of the passages open with their
  channel's joint word for word ("The telephone. A voice that gave no name:", "Feld the cobbler, up the stairs with a
  message:"): the test reads the printed text, so a joint added in front would fail it either way. "Chalk" is a known
  word in the names test.
- **The bible** office-and-city.md §11.1, §11.3, §11.4 (with the days' table), §12.1 (a day's passage 45; a day-off
  line 16; Rest's 20).
- **R8 committed** 6fced3d6.
- **C11's story text.** Act 3's call is the window's: "The lamp outside my window lit itself at dusk. Nobody climbed
  the pole." (13 words; Act 3's window joint exists, "Through the window, from under the new lamp:", and the call
  prints its own words, no joint, as every call does). Its test: the call as written, ≤25 words, told by the act's
  start on day 1 as the office's one passage. Act 3's caption, the walk's line, Act 1's call, the black line and the
  intro stay. The day passages are R8's above; Act 3's Rest and Study are R3's. Bible §12.3's Act 3 row.
- **The built contradiction** (split ruling 10): the Ball's opening (`story/act3.ts:28`, C8's) still names "A Treasury
  man's subpoena for Mayor Hale", which the old call set up. Left for C8.
- **C11 committed** acd0d8dc.
- **The loops in a clean checkout.** The shared tree holds seam's and pays' unfinished edits, and its recorded frames
  (`loops/frames.jsonl`, b1f83bd6) are older than the trunk's one tuning: the content at my head is 4212ffca (my units
  move no content). So I made a clean detached checkout of acd0d8dc in my scratchpad (`office4a/clean`, art LFS not
  smudged, the client's art from `B-frozen-story3` by `YARD_ART_OUT`, served on port 4893) and record its frames there
  (`pnpm game:frames --workers 2`, under `her-mark-4a.frames.lock`), with seam's two asked targets added in that
  checkout only, so Acts 2 and 3's Study and Rest are recorded for the eye. Nothing from it is committed.
- **R3's spec passes there**, 3 of 3, and fails on the code before R3 (Acts 2 and 3: no cot to press), checked by
  putting the base's `harrow.ts`, `types.ts`, `Rest.tsx`, `Study.tsx`, `places.ts` in the scratch checkout.
- **A defect R3 spreads, fixed.** Seen by eye on the spec's shots: Rest's scene drew `office/base` alone, and the
  painting's window glass is clear (the office draws the act's view behind it), so the pane over the cot was the page's
  flat ink, in Act 1 already and now in every act. `Rest.tsx` now lays the office over the screen in its 16:10 box
  (container units, no frame needed) with the act's `office/window.N` behind the glass at the layout's window box, as
  `Office.tsx` does. The R3 spec checks the view is there and not a sliver.
- **A slip of mine, mended.** While another part held the browser lock, my command's `mkdir` of the lock failed, and
  the `rmdir` after it ran anyway and removed their lock. I made the lock again within seconds; it is theirs to remove.
  Since then my browser runs wait in a loop for `mkdir` to succeed and remove only a lock they made.
- **Rest's window committed** 64b84685.
- **The R3 spec's states** (ee890ea7): the recorded frames are schema 12, so the spec reads each through core's
  `migrateSave` (cards get their tiers); on the raw saves Study's look listed no upgrade at all, which hid nothing of
  R3's but made the look's shot empty. The spec now also finds a card to upgrade on Study's look in every act.
- **The page's own checks** (`checks.ts`, as the frames pass runs them; a scratch spec in the clean checkout, not
  committed): the office, Rest's look, Study's look, the map, the Fence's district and the rest beat, in Acts 1, 2 and
  3, at 1440 and 1024: every check ok, no console error. Words at rest: office 18 to 29, Rest's look 24 to 35, map 17
  to 20, district 18 to 44.
- **The tip's mark committed** de6835c4 (pays' ask 2).
- **The clean checkout's frames** ran six rounds (5,993 s on 2 workers, every needed item but `drunk:10`, which the
  default needs) and were ended by a SIGTERM at 08:12 that was not mine; a frames record started in the shared tree a
  few seconds later under `her-mark-4a.frames.lock`. One record at a time, so mine is not resumed: the shared tree's
  frames are the branch head's, which is what the loops should read.

## Report

**What each unit changed.**

| Unit | Commits | What a player meets |
|---|---|---|
| R3 with K3 | e6a4bde0, 64b84685, ee890ea7 | Rest is the cot and Study the desk lamp, in the office, in every act; the Fence stays in the city (Sorkin's, then the Gilded Bell). Acts 2 and 3's Rest and Study lines are story v3 10.1's, Augie's, handing nothing on. Rest shows the office at the cot with the act's view through the window (Act 2's rain, Act 3's lamp), Study the desk lamp. The map and the districts show a day-off sign at the Fence alone; Doc stays the morgue's keeper. |
| R8 | 6fced3d6 | A day may bring its own office passage, once, on its day, with no joint before it: Act 1 day 9 (Tuesday's chalk), Act 2 day 7 (the telephone: 'The Hill remembers its witnesses, Mr. Sloane.'), Act 3 day 9 (Feld the cobbler, the League lamp on the landing). |
| C11 (story text) | acd0d8dc | Act 3's call: "The lamp outside my window lit itself at dusk. Nobody climbed the pole." on the window's channel. |
| pays' ask 2 | de6835c4 | The hot tip's elite carries the tip's glyph beside its one day on its map pin and its district station, "Hot tip, today only". |
| seam's ask 5 | 46a5f1c5 | (test only) the notebook spec makes Act 1's office on day 9, whose first page is Tuesday's chalk. |

**Checks, as the documents word them.**

| Check | Result |
|---|---|
| R3: `content-noir/test/city.test.ts`, every act's Rest and Study are the office's and the Fence is in the city | passed |
| R3/K3: `client/gfx/input/hub.spec.ts`, the cot and the lamp open Rest and Study in every act | passed, 3 of 3 (clean checkout of acd0d8dc with my later files, port 4893); fails on the code before R3 (Acts 2 and 3 have no cot) |
| K3 frames: `screen:study` and `screen:rest` in Acts 1 to 3; the Act 2 and 3 office with the cot and the lamp; the map with no day-off sign at the morgue, the library or the Athenaeum | targets in `loops/frames.ts` (seam, b246d062); looked at by eye on the spec's shots (Rest, Study and the map in each act, 1440, and the rest beat and Study at 1024); the page's own checks ok on each (log above). The branch head's record (09:46) holds them all (`screen:study act:1..3`: expert regular 1056003/36 and /228, newcomer regular 1056059/435; `screen:rest act:1..3`: newcomer regular 1056003/124 and /265, 1056094/582; the offices of Acts 2 and 3 and their maps), and the frames pass passes on each |
| R8: `story.test.ts`, each passage 45 words or fewer, its channel has a joint in its act, it plays on its day only and once (toldOf on the step, toldFromState on a save of that day, not the day after), no joint before it; the joins print it | passed |
| C11: `story.test.ts`, the call 25 words or fewer | passed (13 words) |
| `pnpm game --workers 2` | clean checkout (my units on the trunk's content): 37 of 38, the one failure the art check's screens, which reads `art-runs/yard-noir/review/b-quiet/img/*.jpg`, LFS pointers in these checkouts. Shared tree at de6835c4: 35 of 38; besides that one, the anchor's the-boss example and the behaviour and text digests (records then in flight, pays' and seam's) and the harness story test that expected the trunk's "never needs" tooltip (pays' list); none in office's paths |
| `pnpm gfx` (96d6b826, the branch head's frames recorded 09:46 at content aad4d23c, port 4893, 2 workers) | failed, none on a place between cases: the frames pass's 22 skin-B pictures are the fight stage's known classes (chips over faces, rows touching, by-then marks, small statuses, IN PLAY's contrast, words on a ten-card hand; one-tuning.notes.md lists them), and 28 skin-A pictures stand under a stale act card (seam's ask 2 above); drawn fails 4 rarity sheets (two rarity marks in `smoking_gun`'s cell, not office's); typecheck, client unit tests and facts (362 frames at 5 sizes, 0 mismatches, 14 of 14 plants) pass. Each act's Study and Rest frame and the Act 2 and 3 offices pass, and were looked at by eye |
| `pnpm gfx:input` | its resize sweep fails on the scry screen's labels jumping on a resize (the trunk's known class, her-mark-1.md), which stops the lane; the input specs run straight at 291a4aa8: 226 passed, 3 skipped, 0 failed (hub.spec's R3 and notebook tests among them) |

**Lines for the maintainer.**

- A day off's line is 16 words now (was 15): story v3 10.1's Act 2 Rest is 16 words; the Rest screen's 20 holds.
- `dayoff/library` is drawn by no screen now (story v3 10.1 frees it); its art row stays (art tables, hands off).
  `buildings.library` and `.athenaeum` hold no day off; kept as the painted map's measured places. Doc's `KEEPER` entry
  is kept as asked, though the morgue now stands on no station.
- The Ball's opening (C8's) still names the subpoena for Mayor Hale that the old Act 3 call set up (split ruling 10).
- office-and-city.md §2 and §12.2 still say "Four dollars on the blotter" and the old intro lines: S4's sweep, not this
  wave's.

**Numbers for the tuning wave.** None: no unit here moves a number.

**Pictures drawn as stand-ins.** None: Rest's window uses the painted `office/window.1` to `.3`.
