# T7 r3 p0 fixer: notes

Scratch: /private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/fx3/ (fx3/ below).
Lane: yard-trunk-lanes/graphics at bee566043 (clean at start).

## Start
- Read late notes LN1..LN36 (no change since launch). T7 rows: LN25, LN31, LN33, LN34; LN36 (1)(2) A1's.
- Read r2 fixer, r3 lookers (rules, screen, first-timer), verdict T7 (art.screens band out 11/20, all gates pass).

## Findings to fix (merged)
- A arrival pops in, foes jump (LS1, w3)
- B intent nothing:"falls" shows Hit 0 (LR3, FT1, w3)
- C Light the Room name clipped on course at 1024 (FT2, w3)
- D Names on: marks spill under plate (LS2, FT4, w2)
- E forecast misses light/stone effect on next hits (LR1, w2)
- F unfired blocks right of winning blow unmarked; face promises dig (LR2, w2)
- G act seam unmarked (LR4, w2)
- H night-thing mark on front foe promises shy (FT3, w2)
- I two told arrivals overlap (FT5, w2)
- J written wave unannounced (FT6, w2)
- K click-lay on full block lifts card (FT7, w2)
- L rime words one turn too many (LR5, w1)
- M flat Fold stand not forecast (LR6, w1)
- N opening tell no reason (LR7, w1)
- O forge raise moves run page (LS3, w1)
- P two-line title centred in button (LS4, w1)
- Q Hall lantern behind intent (LS5, w1)
- R words FT8, pictures FT9, small FT10 (w1)
- art.screens band 11/20
- 14:55 fixed + tested: B nothing (lost chip + reason), H night words lit, C laid card laid out at hand width & scaled, P card title left in buttons, A roster union + group centre + waiting gone + exit margin + glide (FoeParts/Told useGlide), I told step + chip stagger, J wave tell at rim, N carried reason, won-row told words. unfix: fx3/tools/unfix.json (13 entries, all fail without fix).
- 15:10 fixed + tested: K refusal over a laid card while one is held; F unfired idle + face words; E after-hit forecast (Salt light). LN37/LN38 appeared (read): LN37 needs the trunk (HG) in the lane; LN38 A1's.
- 15:35 fixed + tested: D Names (plate +26 with Names, names counted in line scale, short mark names); G act opening card (Local.opening from actStarted; boss name too, F10). Late notes re-read: LN1..LN38.
- 15:55 fixed + tested: L rime words, M flat Fold forecast, O forge keeps its box, Q Hall sun moved, R words (noise, forge, tier marks, Wren's snaps), N carried reason, won-row told words. 206 client tests pass; tsc clean. Next: loops.
- 16:25 caught my own glide bug (a new fight's foe of the same uid glided from the last fight's place; frames photographed mid-glide); glide now keyed on the fight and off when frozen/instant/motion off. Arrival sampled live at 1440 and 1024 (fx3/arrival/): e4 walks in ~1 s before rest, nothing moves after rest, plates with figures. screens.ts: 13/20 out (fell-1024 new from the wave figure at the rim). unfix: all pass-as-fail (fx3/unfix.log). Late notes LN1..LN38.
- 16:50 Names live check found two defects in my own D fix (names' width under-estimated, 3 rows on narrow plates) and one more of the base (a status chip's name in the page's pale ink on the plate): NAMES_ROOM 52, names counted with the mark's padding, the line in the plate's ink. names.ts over 6 frames x 5 sizes: 0 out, 0 over, 0 past. Asks filed: T7-presence-walk, T7-undo-said.
- 17:10 report written: results/T7/r3/p0/fixer.md. Gate: all gates + advisories pass (fx3/gate-2.log); art.screens 13/20. Late notes LN1..LN38 at last read.
