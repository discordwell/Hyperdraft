# T5 r1 p1 fixer notes

- Started 2026-12-14. Read worker.md, brief, late notes (53 rows, LN257..LN373), triage report.
- Lane: yard-trunk-lanes/only-skating/gameplay. Scratch: yard-trunk-lanes/only-skating/scratch/T5/r1/p1/fixer.
- Triage: 18 findings, 9 failing tests in yard/games/only-skating/test/probes-t5.test.ts. Fork letoff-when open.
- Fixed (tests pass, all 468 fast tests green): F2 seams (map.ts SEAM_SCENES from story.seams; heal between acts from the story's seam, Hard 0.9); F6 Grip's Hold dropped when its Bailiff stands (LineState.gripHold, line turn start); F7 spill to the right then round (landing.ts spillOrder; rule words + promise 6); F8 Hook Bearings reads every Bailiff on the board (state.ts bailiffsOnBoard); F9 Unbending turn hits 5/7; F10 offer names the debt's cost (hub.ts debtCost); F11 held count cut, Hang On reads ridden (1 energy, +3, 6/turn ridden), hold-reader fork removed from forks.json/job/populations/measures; F5 weighing reads fights left (perFight 0.14) and letoff-when standing (Bailiff always comes).
- Late notes re-read: 53 rows, unchanged.
- Balance probes (bare starter census, 60 runs, strongest): base 0/60; heal90 0; hp.75 0; h75t75 4/60; h50 35/60. sim:runs per-case: Cook 42 HP lost 69% death; Larder 31; Gap (3 front troopers) 21; a3_lost 100% death; masks 28; oath 36; lord 55.
- Balance (finding 1), measured with tools/measure.sh (bare census 200 strongest; drafted letoff-when owes 200 with the triage's lift table):
  r5 (bosses 120/130, act3 cut hard) bare 26, drafted ~165; r7 (act3 plain as built, bosses 135/145) bare 1, drafted ~135;
  r9 (r7 + bosses 120/125) bare 3; r10 (+ act2 Larder/Gap softened) bare 4; r11 (+ act3 plain ~90% hp, hits -1/-2) bare 18, drafted weighed 162 never 169 always 6; act3 plain 5.3 for drafted vs act1 3.04. Census bare deaths are in act 2 PLAIN fights (fights 3-5 of act 2), not the Cook.
  Rest heal 40% barely moved bare (1->2): reverted to 30%.
- F12: a Hold spent keeps the line through the rest of their turn (LineState.holding); test finding 12 (fails without fix: checked).
- F13: counts-explained down to 1 fault (ridden shows in 19 of 61 fights); Hold and cracks claims/sentences rewritten.
- F15: core HubAt (mechanic.ts, rewards.ts, observe.ts): a hub menu now knows the screen; the stash's offer stands on the stash's screen and the board, not the first card screen. Test finding 15 (fails without fix: checked).
- F16: plan.ts FORKS: ten closed, letoff-when open (variant standing). After finding 5, letoff owes: weighed 163 never 170 always 6; standing: 163/166/1.
- F14(b): weighing prices one more debt at what it adds to all Bailiffs at the boss (allBailiffs, Bailiff's own perOwed 0.5; weigh.perOwed removed). Test in weigh.test.ts. Drafted offer arms unchanged (weighed 163, never 170): F4 stays open (ceiling ~82%).
- F17: "a 900" etc. Test finding 17.
- pnpm game: 35 of 36 steps pass; harness tests fail at base on live-games lint vs harness/test/machine/away-runs.test.ts -> ask T5-away-runs-live filed.
- r12 (current): bare census 18/200; fork reference drafted 163-170; p4+lift drafted 68/100 (bosses: Cook 11% deaths, Lord 19%).
- fights.every-fight-ends: base and r12 both had first-timer "soft locks" (lost boss positions) read from "the line" as work undone; line count now `empties: "turn-end"`; sim:ends again: 0 cannot end, 166 slow, 0 soft locks. Cheap checks: 3 gates pass; counts-explained 1 fault (ridden).
- Report written: run/results/T5/r1/p1/fixer.md. Late notes at last read: 53 rows, unchanged.
