# Her Mark, stage 4, wave a: the office part

Run: 2026-12-09, branch `yard-story` (worktree `yard-story`), from 886c1922 (the split). Units: R3 with K3, R8, then
C11's story text. The split is `her-mark-4a.split.md`; my paths are its section 5's "office".

## Progress

- [ ] R3 with K3: Study and Rest in the office, every act
- [ ] R8: a day's office passage
- [ ] C11: Act 3's call on the window
- [ ] Checks and the report

## Asks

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
