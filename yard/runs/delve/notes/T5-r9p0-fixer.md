# T5 r9 p0 fixer: notes

## 2026-12-11 start
- Read worker.md, brief, late-notes (LN1..LN110), r8 fixer report, r9 lookers (rules R1-R8, screen V1-V8, first-timer F1-F9).
- Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/gameplay at c50265e35, clean.
- Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/delve/scratch/T5/r9/p0/fixer
- New late note since r8: LN110 (placed T5): first-minute lines read on second-fight deck; asks to A2/A3 for smith p34 and LtR.

## Baseline at lane head c50265e35 (snap0; Hard, strong player, 200 dev seeds; runs.ts)
- cairn 81.5? (see base/runs.json), cairngrain 88.0, mason 80.0, mason2fold 6.0, masontemper 58.0, smith(cap2) 7.5, smithall 97.5 (boss first Work 11/6/0).
## Edits so far (lane, uncommitted)
- words: hits name their foe (F6), spike rings "each time it fires" (R7) + rule noise.heard, Temper shorter + ring wording (F5), ladder past top (F5a), forge "as high as the ore's own metal" (F8a), seam "yours when the fight is won" (F8b), no meadow dark line with no foe behind (F8c).
- refusals: wide card takes the block (F7), "X is on block N. Lay Y on free blocks (..)" (V7).
- standing.ts temperTiers comment (R8).
- init first hand (R2, F3): spike only when fed, the one whose kind the deck holds most; Fold + a wall; no second of the road; no light where it lights nothing.
- value.ts: road scaler paid once (R2); WALL_HOLD 0.01 on health past own tier, outside cap (R1 Grain).
- search grow: liftedFirst swaps (R1).
- Tests updated: course/probes-r2/r4/r6/r8/row/kit/value; promise 20 tests rewritten with R2/F3 regressions.

## Asks (filed T5 r9)
- harness: T5-first-morning (F1), T5-client-loop (V2), T5-frames-reload (V5), T5-offscreen-marks (V6), T5-status-zero (F9), T5-census-smith (R5).
- graphics: T5-frames-starter (V1 + tor-stood from the new first hand), T5-beside-marks (V4), T5-loosed-beat (V8).
- gameplay->A4: T5-king-idles (R4), assigned.
- Declined T4-lr-keeps (V3, R8); corrected T5-lightroom-leaves (no Guard) and T5-strength-tier (6/12; F2 numbers) (R6).
- Still to file after numbers: LN110 smith (A2), LtR (A3), first-minute (A3) if under line, pool copies F4 (A3).
## Tests: probes-r9.test.ts (R1 x2 + breaks with fixtures r9-fold-first/r9-grain-first; R2 leaf; R7; F5; F6; F8 a,b,c).
- first hand: unfed Fold stands as a wall; unfed Temper as any card (frames' spikes moment, ask).
- snap2 = current tree; fix2 runs + batch2 (first minute LN110 decks, forks mason-blow/temper-step/light-room) queued.

## fix2 (snap2 = final rules) vs base, 200 dev Hard, paired
- cairn 81.5->92.0 (+10.5 [+6,+15]; 27/6); cairngrain 88.0->91.5 (+3.5); mason 80.0->78.0 (-2.0 [-5,+1]); mason2fold 6.0->21.5; masontemper 58.0->61.5; smith 7.5->10.0; smithall 97.5->98.0 (first Work 9/4/0).
## LN110 first minute (snap2, fm.ts): dev20 fight1 Hard ALL 35.4/9.2; whole Fell Hard 29.0/12.2, Reg 28.1/11.4; confirm 100-299 Hard 28.2/12.8 (cairn 30.3/0.3, mason 29.5/2.0, smith 25.5/30.7; bare 22.2/23.6).
- Tests rewritten (first-minute + soak) as it.fails on SECOND_FIGHT_DECKS; + plain test budget 0 for cairn/mason at fight 1.
- Asks filed: T5-first-minute (A3), T5-smith-forge (A2), T5-pool-copies (A3).
- Regression checks: words, first hand, road term, refusals all fail on reverted code (snapchk).
- Queued: b2 forks (mason-blow x2, temper-step, light-room), b3 census lamp/hone/LtR snap2+snap0, b4 lifters probe, b5 ablations (fh/swap/hold), b6 mason2fold rows.

## Forks re-read on snap2 (mended player)
- mason-blow as-decided(base): a 79.0 b 28.07 c -13 (cairn 92); strike-whole: 90.0 / 30.87 / -2. Neither holds (a). Wrote back strike-whole (tuning foldFresh whole, plan 28, forks.json arm rename + chunks + settled, tests). Suite green 287 files.
- temper-step as-decided: smith 98.0, first Work 4.5/2.0/0 -> holds.
- light-room: cairn -5.0 (92->87), mason +3.5 (78->81.5), smith -2.5; b 70.8/64.7/47.2; c 7.4/15.5/20.7.
- Census (b3) stopped: machine busy (beast T5 holds ~5 workers). Left.
- snap3 = final tree; b7 final runs + light-room queued; gate running.

## Gate (final tree, after strike-whole): pass bold.far-stronger 1.2, examined 22 (LtR +15.5, Cairn +12.9; starter Pick 33/29, Mattock 47/43, Chisel 20/28). Lab moved to scratch gate1-lab.
## Lifters probe (b4, snap2): Fold right of wall 120 of 1672 lifter Works (was 123/1650), swap better by forecast 81 (was 93); Grain 74 (was 246), swap better 22 (was 186).
- Theory tested on 3 captured states (cap-fold2.json): swap IS in grow; leaf scores it 15-18 lower because the wall laid right of the Fold stands nearest the foes, takes the hits and breaks (wall@0:h10 fold@1:h1 vs fold@0:h11 alone). Not a misplay: the looker's forecast ignores the wall lost.
- Machine busy: killed b3 census, b5/b6/b7; relaunched single-worker: ablations (fh/swap/hold, cairn+mason) and light-room on snap3 (b8).

## Final
- Ablations (revert one from fixed tree): first hand -> cairn -5.0, mason +1.5; wall-hold 0 -> cairn -5.0; swaps -> 0 change.
- light-room on final (strike-whole): cairn -5.0, mason +2.5, smith -2.5. Ask T5-lightroom-want (A3) filed; forks.json temper-step/light-room why appended.
- mason2fold on final (60 seeds): 50% vs 90%; two Folds stand 11.6% of Works.
- Suite: 287 files green; soak first-minute green (3 expected fail). Report written: results/T5/r9/p0/fixer.md. Late notes LN1..LN110 at last read.
