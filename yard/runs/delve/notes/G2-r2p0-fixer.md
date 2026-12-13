# G2 r2 p0 fixer notes

Lane: yard-trunk-lanes/words (branch yard/delve/G2), head be5a05be4 at start.
Scratch: yard-trunk-lanes/delve/scratch/G2/r2/p0/fixer

## Start (late notes read: LN1..LN191, G2 rows LN121 LN158 LN168 LN191)

Findings to take (from the three lookers):
- S1 blank page Names on at e.g. 1440x790 (worst 4)
- S2 Work press: foes jump smaller, plates blink (ahead counted from newest page)
- S3/R2/F4 Names-on pictures cut at 1024/1280 (LN191 2)
- S4 Raise the Fold words past face Names on (LN191 1)
- S5 live fight 34 words at rest Names on
- S6 fight peek hops on resize; S7 hand peek covers plate
- S8 "Seam" name contrast; S9/F1 forge heading/short tile metal wrong
- S10 trader unreachable stock full ink + "Buy it" tip; R1/F7 sold card looks like stock
- S11 run page Tier/Ore names over budget
- R3 arrival hover lacks pattern; R4 after-scene picture (content: ask); R5 death page names fight not foe
- R6 rest drawn deep in rock; R7 opening title colon (content: ask)
- F2 reload loses won ending (shell: ask); F3 "Last fight:"; F5 Mattock picture = ore glyph
- F6 Wall and Fold same forge picture; F8 raised face on unraisable cards; F9 stand-in scene pictures (art)
- F10 reward drops pay after raise, tiles reorder; F11 Settings tip after Escape (shell: ask)

## S1 blank page: cause found (15:30)
- Shell Card.tsx fitText measures step 3 with the window's marginBottom of the state it is in: 6 at art<4, 0 at art 4.
  A face whose words need between B3 and B3+6 flips 3<->4 forever -> React #185 -> blank. Trace: Drive Home art 3<->4
  at 1440x790 (base), Temper at 1024 after a first face mend. Shell's; ask to harness (G2-fit-rest).
- Base sweep (names-faces, hall-8, hall-8-row, fight, tor; 93 sizes 1024..1440 x 768..900): 116 blanks.
- Face mend (table.tsx faceFor): Names on writes width and tier as "Width N" "tier N" (keywords), not marks with
  names. Alone it blanked names-faces and hall-8-row at 1024x768 (grid) -> not enough.
- Plus Names on: hand card at its widest (112x157) at every size (fightLayout card.w). Hand cards are laid out at
  l.card and scaled to their slot, laid cards at >= hand width: so every fight face is laid out at one size with
  Names on, and the fit no longer depends on the window. names-faces at 1024: all whole but Temper (art 1), Fold (art 2).
- Next: sweep all 60 fight frames; trader removal row (SMALL 96x134) still at risk with Temper/Fold.

## 16:10
- Sweep after face mend + widest Names-on hand: 0 blanks over 60 fight frames x 43 sizes (out/sweep-v3-fights.log).
- Trader removal row: Names on lays small cards out at 112x157 and scales to 96x134 (views.tsx smallLayout/SmallCard).
- Done with tests: trader sold/short (map-run), Work press line-up (fight.test "the press of Work", red without fix),
  forge metal nearest in reach + line names no price a tile does not take (between), raised tile keeps its place +
  reward gains kept over reload (rendered "after a raise on its page").
- F10's lost marks came from the looker's reload between batches (s05/s06), the tile jump is real.
- Remaining: F3 R5 R6 R3 F5 F6 F8 S5 S6 S7 S8 S11; asks F2 F11 R4 R7 G2-fit-rest.
- NOTE: copy dist to scratch before a sweep; never rebuild while one runs.

## 16:45
- Asks filed: G2-fit-rest, G2-won-reload, G2-tip-escape, G2-fence-buy (harness); G2-after-scene, G2-opening-colon (gameplay).
- Fixed with tests: F3 boss "Next:" + Boss tag; R5 foe that took Wren (engine.tsx tookOf via enemyAct block; state.took);
  R6 rest = house glyph; R3 waiting foe pattern (movesOfKind); F5/F6 new glyphs mattock/sledge/dazzle/fold; F8 peek only
  when a tier up changes the card (raisesTo); R7 colon dropped on page; R4 after-scene casts (waits on G2-after-scene).
- Remaining: S5 (Names-on live fight 34 words), S6/S7 peek, S8 seam label contrast, S11 run page Tier/Ore names. Then
  build, gfx, gfx:input, gate.

## 17:20
- All looker findings have code + tests except F9 (scene stand-ins don't show the lines' events: G3 paints scenes).
- S5: mark names once per stage (fight.tsx namedFirst), lost glyph "Skips". S11: forge tile marks named on first tile.
  S8: seam chip on a tip plate with Names on. S6: peek kept place -> nearest fitting place. S7: plates/marks/heads in
  IN_THE_WAY.
- Next: pnpm gfx, gfx:input, gate; Names-on sweep on final build (copy dist first); fails-without-fix check.

## 17:45
- gfx-1: frames 97/0 failing, facts ok, client tests 553 pass / 1 fail (intro heading test expected the colon) -> fixed.
- Without-fix check: reverted client source (scratch src.patch), 25 new/changed tests all red (scratch without-fix.log),
  source restored identical (cmp of full diffs).
- Running gfx-2, then gfx:input, gate, final Names-on sweep on a copy of dist.

## 18:05
- gfx-2 green (555 tests, 97 frames 0 failing). input-1: fill.spec passed; names.spec failed at 1024 only: width's name on
  Set a Prop on hall-8 7.85 px < 8 (ten cards of 80 px laid out at 112). Fixed: table.tsx handFull/NAMES_LEAST (from
  targets' text floor and NAME_PX), test in fight.test "at its widest".
- Running gfx-3 -> input-2 -> gate-1 in the background.

## 18:50
- gfx-3 green; input-2 green (40 specs: fill.spec and names.spec at all 5 sizes pass; resize 8 screens ok).
- gate-1: 19/21; screen.clipping on ending-lost (my 44 px portrait pushed Back to the title down) and screen.text-size
  on trader+names (my SmallCard scaled the 152 px stock cards to 96). Both mine, fixed (portrait 30 px; scale only small
  cards). Rerunning gfx-4 -> input-3 -> gate-2.

## 19:35
- gate-2: 20/21, text-size passes; clipping on ending-lost: the foe's picture (shell Art) drew at its own size with no
  sized box. Fixed: a 64 px box (views.tsx TOOK_PX). Photographed at 1024 and 1280: panel whole.
- Running gfx-5 -> input-4 -> gate-3 (final). Then: Names-on sweep + pictures table on a copy of dist; report; result.

## 20:15
- FINAL loops on one build: gfx-5 green (97 frames 0 failing, client suite green); input-4 green (40 specs, resize 8
  screens ok); gate-3: 21 of 21 pass (scratch checks/delve/verdicts/G2.json).
- Running final Names-on sweeps on build-final (copy): fights and other pages at 43 sizes. Then pictures table, report.

## 20:45 (end)
- Final: gate-3 21/21 after gfx-5 and input-4 green on one build. Names-on sweep on build-final: 0 blanks over 60 fight
  and 30 other frames x 43 sizes. Pictures with Names on at 1024/1280: 55 of 60 kinds whole; Chisel, Cairn, Set a Prop
  laid and Temper 3/4, Raise the Fold 1/2.
- Report written: run/results/G2/r2/p0/fixer.md. Late notes at last read: 146 rows (LN1..LN191).
