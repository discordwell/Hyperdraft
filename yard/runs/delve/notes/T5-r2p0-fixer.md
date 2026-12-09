# T5 r2 p0 fixer: notes

## 2026-12-09 start
- Read worker.md, brief, late-notes LN1..LN31 (LN27 is this round's work; LN28..LN31 placed on A1, A2, A3, T7).
- Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/gameplay at b53f57e11, clean.
- Read lookers' reports (rules F1-F7, first-timer F1-F12, screen S1-S15), triage r1, fixer r1.
- Plan: (1) fix fell-turn (b) count (rules F1) first; baseline; (2) drafts of starter + Fell first foes, measure with runner on 20 dev seeds under the worker lock; (3) lead text (LN27 (2)); (4) other findings at their cause.

## Drafts measured (scratch probe = fork fell-turn's own population and runner functions, 20 dev seeds, worker lock 1 slot)
- Probe: scratchpad/probe/fell.ts (+ e1..e5 patches); outputs scratchpad/runs/*.json
- F1 fixed in record.ts courseFacts (beside-lamp not on the course). Baseline: (a) 17.9 (b) 22.9, won 97.9, hp 15.7; fight1 starter (a) 17.1 (b) 9.1.
- Existing vocab: swing2 18.9/24.5; hone 19.3/25.7; grain2 19.2/24.8; wall2 16.7/8.5 (hp 11.2). Buffs grain+2,chisel+2,swing x3: 31.5/17.8. Extreme: ~30.
- New: Drive Home (follow) 30.9/25.1; Long Haft (depth) 29.5/27.5; drive+wall2 31.6/12.7; snapping wolves (6) on base: 19.9/22.2 (fight1 35.0).
- Drafts w/ snap6: A drive 34.3/24.0; B haft 32.9/26.8; C drive+wall2 34.1/11.4 (hp 7.6); D wall2 18.8/8.2.
- value.ts: tier/twice reach read from the thing's own place (baseline unchanged to 0.1).
- Cairn (stands, every card to right +tier) as kind: V1 cairn 26.8/1.9 hp 11.6; V3 cairn+drive (no Brace) 46.7/3.3 hp 8.3 won 100; nosnap 45.0/4.8; snap4 46.2/3.1; snap8 46.9/3.2; cairn+haft 44.9/4.4; cairn+drive+brace (1 pick) 41.8/3.5.
- Sensitivity (not shipped): V3 with every Fell foe hp x1.5 hits x1.3: 46.5/2.1, won 97.0, hp 20.9; x1.8/1.4: 46.6/1.3 won 89.3 hp 29.1.
- Pick: V3 + wolves snap 6. Next: finalize code (drop haft/depth), tests, words, lead text, then re-run all forks before/after.

## Built (lane, uncommitted)
- kinds: Cairn (stands; every card to the right gains a tier), Drive Home (follow op); STARTER = 2 pick, mattock, chisel, swing, grain, cairn, drive, wall, lamp. Long Haft/depth dropped.
- foes: wolf snaps 6 (CourseFoeData.snaps; port.snaps/snap; work.ts strike; stoned foes don't snap; rule course.snaps).
- value.ts: tier/twice reach read from the thing's place (regression test).
- record.ts F1 fix. acts.ts lead text names foes (LN27 (2)).
- words: broke event for a leaving wall; DARK.fell pass Guard; rime words; Rings words; seam causes; Foes line (front/lit/night/snaps); S8 rimed face; status notes; noise.bill text.
- forecast.ts (dry-run Work recording fires) + test.
- work.test promise 18 on the Fold (F6).
- Tests: first-minute.test.ts, first-minute.soak.test.ts, probes-r2.test.ts; each checked failing without its fix.
- Forks re-read before/after (scratchpad/runs/forks-before.json, forks-after.json): no closed pick flips. fell-turn as-decided 46.8/3.4 (five-blocks 48.9/2.8, +2.1 within interval). fell-light: no arm meets direction before or after (lowerThanBrace +2.05 before, +3.71 after) -> A2. seam-pay none 39.8->53.1. spike-bill pick deck clears 100% Fell acts (was 5%). dig-price Fell all policies clear 100%.
- Next: plan.ts/forks.json/synthesis.md write-back, asks, full suites, report.
- Also: plan.ts promises 24, 25 + growth line; forks.json settled notes (fell-turn, fell-light, seam-pay); synthesis.md write-back (F4) + starter; asks T5-course-screen-r3 (graphics), T5-forecast-member (harness); S2 Incoming under full hiding (protocol text.ts) + test; S15 taken block wording (row.ts) + row.test wording.
- delve suite 299 pass + 1 todo; protocol + sim contract 277 pass. Package suites (core/players/sim/mechanics/lint) running in background.
- Late notes re-read: LN1..LN31, no new rows.
- Added Words.takenAfterBlock (core) + narrate.ts (F5(2)); delve words "taken by your walls"; test in probes-r2.
- Report written: results/T5/r2/p0/fixer.md. delve suite 300 + 1 todo; typecheck passes; protocol + contract 277.
- Waiting on core/players/mechanics/lint/sim suites (scratchpad/runs/pkg-tests.log).
- Fast tests core/players/mechanics/lint/sim/protocol: 769 pass. delve soak (whole runs, first minute) pass. First-game soak "drinking" timed out at 60 s under load ~50, alone too; not reached by my changes. Trace soak waited on worker slots.
- Done. Final late-notes read: LN1..LN31.
