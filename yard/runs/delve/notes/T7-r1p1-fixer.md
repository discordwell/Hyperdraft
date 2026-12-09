# T7 r1 p1 fixer: notes

## 2026-12-09, start

- Lane: yard-trunk-lanes/graphics at 7737df31d, with the p0 fixer's client changes uncommitted.
- Late notes read: LN1 to LN36. T7's rows: LN25, LN31, LN33, LN34.
- No ask to graphics is open.
- Work list (lookers' findings, worst first): forecast gone after first Work (R1/F1); heads overlap at 1024 (S1);
  dig chip under the laid card and noise price far off (R3/F2); titles cut (R7/S4/F3); shied = stone/Hesitate (R2/F4);
  marks in intent row not under owner (R8/S6/F5); nothing-next not shown (R4); no stands mark (R5); laid card shows
  own tier (R9/F6); glyph/number split (S3); small numbers (S5); wolf doubles in size (F7); card pictures alike (F8);
  keyline double (S2, shell); CONTINUE after loss (F9, shell); and the worst-1 items.

## 11:40, the forecast, the marks, the pack

- Late notes re-read: LN1 to LN36, no new row.
- Forecast after a Work (R1/F1): engine.tsx fold ends the fire count on the Work's closing row event; differ compares
  `fired` too. Tests: rendered.test "the forecast, turn after turn" (two, through the shell's own createReplayer; both
  failed before); engine.test "a Work's fires..." now checks the peak count and the end at 0.
- Marks (S1/S6/R8/F5): FoeHead holds the intent only; FoeLine in fight.tsx draws statuses then marks in the plate's
  status line at lineScale (table.tsx statusLine, chipWidth, lineScale). Tests: fight.test "keeps a foe's intent inside
  its place..." (5 sizes), rendered.test "draws each foe's marks inside its plate".
- Pack (F7): fightLayout's `pack` (table.tsx packOf: case foes + waves); test fight.test "keeps a foe's size when the
  others fall".

## 12:20, the course's marks, the words, the slab

- Late notes: unchanged (LN36 last).
- R3/F2: FaceMark over a covered face (course.tsx RowMarks/FaceMark); test rendered "says over the seam's face...".
- R4: turn.tsx idleOf from forecastWork's `nothing`/`alone`; CourseTurn.idle; idle chip over the block. Test rendered
  "says over a block when its card's word for the next block finds nothing there".
- R9/F6: faceOf(..., firesAt) and LaidCard reads its fires' tier; said line "This Work raises it to X." + cardText.
  Test rendered "draws a laid card the row raises at the tier it fires at".
- R5: stands glyph in faceLine and windowGlyph; R2/F4: lost glyph, LOST_LINE; S3: held() joins groups (WJ, NBSP).
  Tests fight.test "breaks a line only between its groups", "marks a card that stands", "shows a foe that loses...".
- R6: blockWords carries the standing card's text. S10: gesture table's claim corrected (keycaps show after a key).
  S15: after tag "Once your row fires ... The foes act after that."
- F3/S4/R7/S14: skin SLAB (Delve Slab: local Rockwell, ascent 0.86, descent 0.14); metrics measured in Chromium
  (Rockwell ascent .68, descent .32, cap .748). Test look "draws its display in a face whose capitals...".
- Next: build, look in the browser, then S5, F8, F11, R10, S12, S13, asks.

## 13:05, browser look, the glyph break, stand-ins, forge, select

- Late notes: unchanged.
- Built and photographed (fx1/shots1): marks sit in plates; titles whole; raised faces read tier 2; dig chip over
  the face. A line still breaks after an inline glyph: browsers break around atomic inlines whatever the character
  (WJ/NBSP do not hold). Kept NBSP inside groups; glyph-number holding is the shell's RulesText: ask T7-glyph-break.
- After tag moved into the foe's status line (it stood over the marks).
- F8: windowGlyph by what a card does (test "gives each card of the starter a stand-in picture of its own").
- F11: forge keeps its row with a RaisedTile (slice Local.raised); fight region user-select none. Tests in rendered.

## 13:50, loops, gate, asks, unfix

- Late notes: unchanged.
- gfx: 49 frames, 0 failing; facts red only on the 10 pending-choice plants (T7-plants-no-choice, as before).
- gfx:input: resize sweep and 10 specs pass; play.spec fails at the OFF step (T7-play-off-still, as before).
- screens written; gate: every gate and advisory passes; art.screens band: after framed marks 13 of 20 out; marks
  drawn without frames (MarkView) -> 11 of 20 (p0: 10). Salt 1440/1920 and Hall-6 sit a little over the line.
- Asks filed (harness): T7-glyph-break, T7-card-text-fill, T7-card-name-ink-2, T7-keyline-walk, T7-drag-resize,
  T7-settings-tip, T7-title-pages.
- Unfix (fx1/tools/unfix.py, scratch copy fx1/repo): all 18 fixes, taken back alone, fail their tests.
- Also: figure hovers (R10), hand fan z (S13), far hit thrown (S8), blockWords test (R6).

## 14:20, the last build, the report

- Late notes re-read: 36 rows, unchanged.
- Face noise chip (F2) and figure hover words; test for a Mattock dig that wakes; unfix 19 of 19 fail.
- Mouse script (fx1/tools/turn2.ts) at 1440 and 1024: after tags show on turns 1, 2 and 3; no page error.
- Final build: gfx 49 frames 0 failing (plants red as before); gfx:input 10 of 11 (play.spec OFF step, as before);
  screens written; gate all gates and advisories pass; art.screens 11 of 20 out.
- Client tests 132 pass; tsc client and client/test clean.
- Report: run/results/T7/r1/p1/fixer.md.
