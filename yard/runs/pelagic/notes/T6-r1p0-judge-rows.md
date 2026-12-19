# T6 r1 p0 judge-rows: notes

Seat: judge of the style stage through the owner's rows and the stage's checks. Writes only this file and
`run/results/T6/r1/p0/judge-rows.md`.

## 2026-12-19, start

- Late notes read: 47 rows, LN2047 last.
- Lane: the graphics lane of `pelagic`. Drafts' code is under `yard/games/pelagic/art/look/<draft>/`, renders under
  `art-runs/yard-pelagic/style/<draft>/`, documents under `docs/yard/pelagic/style/<draft>.md`.
- Three reports read: draft-1 (A, lime mat), draft-2 (E, engraved grey with one lime glow), draft-codex (rose
  mother-of-pearl).
- Plan: open every composed screen at both sizes, then run the art check on each draft's folders, then the gate, then
  rank by the rows: L13-style, L57, L58, L61, P13, P17, B5.27, B5.25, B5.26, LN2002, LN2018.

## Screens opened (every composed screen, both sizes)

Late notes re-read at this append: 47 rows, LN2047 last.

- draft-1 (12 screens: fights in the Blue, the Sparks, the Bottom, the boss, the run page, the home; 2560x1440 and
  1024x768). Lime light on a pale mat, deep green beyond. Three grounds that differ: green rock and sun, plum canyon,
  grey-lilac plain with chimneys. Cast keeps its own colours (Maren rose, Whisk yellow, Bosun grey-green, squid pale
  lilac). A table: Sources row, followers with Attacking and Blocking chips, Follower and Trick cards, Mana cup, End
  turn. Run page is the slope with ledges, the way taken dotted, open ways lit and named, shut ways dark. Home shows a
  large grey shark-like figure centre right (Hollis?) and a small whale below.
- draft-2 (13 screens, one extra at 1920x1080). Grey engraving, lime glow only. Blue fight holds a school of about 60
  glowing fish across the band behind the figures. Sparks holds about 150 lime sparks. No mana count on the fight,
  only Sources. End turn is a shell roundel. Foes carry no names. Run page is a rock face with about 30 stops. Home's
  whale swims.
- draft-codex (10 screens: three fights, the run page, the Gang page; no boss screen, no title screen). Flat cartoon,
  rose octopus, maroon panels top and bottom. One foe a fight, one follower. Hand in a bottom bar, End turn right,
  deck and discard counts under it, one intent badge over the foe. Run page is teal to navy with pink fans. The Gang
  page shows the Balance mana button with its one line.

## Measures run (the art check's own code, in the lane)

Late notes re-read at this append: 47 rows, LN2047 last.

- `pnpm yard art check` on the three `screens` folders (fallback references, no line recorded, so every batch is
  undecided on screens and outline and fails scenes for want of a line; none of that is a draft's fault).
  - draft-1: lime leads all 12. Strong colour: the Blue 60 to 61%, the Sparks 14%, the Bottom 13 to 14%, boss 14 to
    15%, home 72%, run 79 to 84%. Chroma 12.8 to 29.6. Figure band on fights 8.2 to 12.8%. Weakest outline 23.0
    (fights), 17.8 (home at 1024).
  - draft-2: lime is 82 to 97% of the strong colour on all 13. Strong colour: fights 6.7 to 8.8%, home 1.0 to 1.1%,
    run 2.1 to 2.2%. Chroma 4.9 to 11.1. Hues held 1.2 to 1.7. Figure band: fights 7.8 to 11.6%, home 11.9 to 14.3%.
    Weakest outline 16.4 (boss and bottom at 1024).
  - draft-codex: rose leads 8 of 10 (36 to 67% of strong colour), violet the two Sparks (49 to 51%). Strong colour 33
    to 84%. Chroma 19.7 to 30.5. Figure band: fights 10.7 to 12.7%, the Gang page 13.2 to 13.9%. Weakest outline 29.9.
- The same check on the casts: all three pass hue spread (red plus orange 1.3%, 0.5%, 4.2% against the references'
  5.5%). Dominant hues: draft-1 rose 6.0%, draft-2 lime 13.0%, draft-codex rose 21.5%. The check prints "the candidate
  styles' dominant hues: rose, lime, rose: they do not all differ". Chroma 15.8, 10.8, 21.9, all inside the
  references' band as printed. Advisory (mean plus the margin): draft-1 rose and magenta just over, draft-2 lime
  13.0% over 5.9%, draft-codex rose 21.5% over 5.3%.
- The gate in the lane: `art.public-paths` pass, 93 examined. `art.hue-spread` and `art.vibrancy-and-busyness`
  examine nothing: no art block in `yard/games/pelagic/game.json` until the synthesis.
- My own reading with `measure.py`'s `colour_pixels` and `colour`, the bars and hand cropped off (fights rows 7.5% to
  70%, run pages below the bar and left of the key). Script and output in my scratch.
  - draft-1: no cyan to violet anywhere but 3% on the Sparks. The Sparks and the Bottom hold 12% saturated pixels,
    chroma 10 to 13; the Blue 70%, chroma 29.
  - draft-2: 9 to 13% saturated on fights, 3% on the run page, lime 80 to 97% of it.
  - draft-codex: the Blue emerald 42%, cyan 22%; the Sparks violet 70%, blue 13 to 15%, cyan to violet 85 to 86% of
    its saturated pixels; the run page 13% near-black, cyan to violet 33%; the Bottom yellow 56%, rose 33 to 36%.
    look.md section 5: the yard's composed looks hold cyan to violet at 60 to 86%.
- The yard's other looks are not on disk in this lane (only `art-runs/yard-pelagic`). The eye's comparison with them
  rests on look.md section 5's words and table Y. The ask `T1-yard-looks` (open, to harness) is about that gap.

## Rank

1. draft-1. 2. draft-codex. 3. draft-2. Second and third are close: draft-2 wins LN2018, L58 and B5.25; draft-codex
wins L57 on both halves, the row with this stage's band and the owner's own words.

## Finish

Late notes re-read before finishing: 47 rows, LN2047 last.

- Report written: `run/results/T6/r1/p0/judge-rows.md`.
- No browser or server started. Nothing written in the lane. Scratch holds the check's output and one script.
- Left: the yard's other looks not opened (not on disk in this lane; ask `T1-yard-looks` is open); figures alone,
  cards and scenes not opened one by one.
