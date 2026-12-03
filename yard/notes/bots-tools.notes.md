# bots-tools notes

Task: the measuring tools the Act 1 retuning leans on, before any bot changes.
1. `pnpm sim:fights` (fight-by-fight tool, paired mode)
2. Reeling knob (`reelMisses`, default "first")
3. Incoming lint: worst incoming when steps fill at the earliest turn
4. `--skill <name>` presets table

## Progress

- 2026-12-03: started. No prior notes file. Reading the diagnosis.
- 16:49 `--skill` presets committed (4b51c456): one table SKILLS in packages/sim/src/cli.ts; `--skill X` is spelled out in place, so later flags win; describeSpec names the skill and "(provisional)" for the newcomer. Test packages/sim/test/skills.test.ts.
- Scratch tools of the sim diagnosis found intact in this session's scratchpad `a1/` (drive.ts, work.ts as in the notes' appendix, an.py, elite.py, probe.py, match.py, players.py, cardarms.py, relics.py, reel.py, econ.py, arch.py, picks.py; out/ rows of every batch).
- 17:04 `pnpm sim:fights` committed (b1ca2640): src/fight-log.ts (a step observer reading events, as harness.ts does), src/fight-table.ts (per case/kind, per run, paired), bin/fights.ts, job kind `fightLog`. Tests packages/sim/test/fight-log.test.ts (11): agrees with the harness's encounter books (played, deaths, HP, turns, zero-progress), sources sum to HP lost, step fills in order, off-duty counts, self-pair gives zero, bill counts equal the screen's (Reeling, Blurred, "Miss." plays), each enemy's hits equal the intent the screen showed (every case, no Heat, idle play), all damage equals Incoming, no-symbol turns equal the screen's current step, Heat equals the engine's counterfactual (a copy with no Heat Grit) plain and with Shaken enemies, pairing arithmetic on built rows.
  - Mutations: Heat part 0, Heat Grit untracked, no-symbol turns never, actor = first on board, smallest base only (Shaken): each fails a test. The Shaken test found a real bug in my first base search (bound amount+1 missed bases above the amount under 3/4).
  - Cold open: newRun starts the first encounter with no step, so the log opens it from the state at the first step (as the harness does); without that the first fight was missing (caught by the harness test).
- Cost (measured, load 38-40, one thread, dev[0..8)): T2 1.98 s a run with the log, 2.05 s plain sim:runs. Under 2.5 s.

## The tool against the diagnosis (measured, 17:07-17:11, load 40-50, --workers 4)

`pnpm sim:fights --skill expert|newcomer|mid` on the diagnosis's seeds (T2 dev[0..300), N4 dev[0..200), f10 dev[0..300)), compared with the diagnosis's scratch rows (a1/out/A/t2, B/n4, A/f10) by scratch `bt/cmp.py`. Unpaired 95% intervals: the per-seed games differ since the fix run (rule 129's keyed shuffles and pool draws changed deals and offers), so pairing by seed buys nothing.
- T2 agrees within noise: won 97.7 -> 98.3% (+0.7 +-2.2); HP at the boss 68.7 -> 69.2 (+0.5 +-0.5); act damage 27.1 -> 24.9 (-2.2 +-2.5); Study/Rest/Fence 3.90/0.09/0 -> 3.95/0.05/0; normal 0.5 -> 0.5 HP; Big Sal 7.9 -> 7.8 (median turns 7 -> 6); boss 6.8 -> 6.0 (deaths 6 -> 5 of 300); every normal case within its interval. One cell outside: Twelve Dollars 12.1 -> 10.8 (-1.3 +-1.2), about what 1 in 30 cells gives by chance.
- N4 (the provisional newcomer) is easier now, as fixes-check said of the dial: won 85.5 -> 89.0% (+3.5 +-6.5, inside); Big Sal 33.1 -> 28.7 HP (-4.4 +-3.8), median turns 12 -> 10, deaths 22 -> 14 of 200; Twelve and the boss unchanged (23.2 -> 22.5, 8.3 -> 9.3).
- f10 is easier too: won 89.3 -> 94.0% (+4.7 +-4.4), act damage 59.6 -> 55.0 (-4.5 +-3.8), Twelve Dollars 29.9 -> 25.8 (-4.1 +-2.8) with deaths 18 -> 5 of ~260; Big Sal and the boss inside.
- Damage by source matches once Heat is split out (the scratch tool left Heat inside each intent): T2 Big Sal Shakedown 4.5 -> 3.7 + Heat 0.3, Goons 3.2 -> 3.4; N4 Big Sal Shakedown 21.1 -> 14.2 with Heat 4.8 apart; the boss's Hooked Pole 5.5 -> 4.8 (T2), 7.1 -> 7.5 (N4).
- Limits: unpaired; one realization of each code; 300/200/300 runs. Turn medians are integers, so a 1-turn move is the smallest visible.
- Wall: T2 214 s for 300 runs on 4 threads (2.85 s a run a thread at load 40-50); single thread the log adds nothing measurable (1.98 vs 2.05 s at load 38-40).

## Lint 8 with fast fills (committed a548af46)

packages/content-noir/test/incoming.ts holds both readings over any Game (so a probe can pass sim's applyOverrides content); lints.test.ts keeps lint 8 and adds the fast reading. Fast pace from the starter: 4 wilds a turn (Case File + Gumshoe spent), 27 damage a turn to a Defeat step's enemies (Shot of Rye, Rough Up, two Jabs on the Exposed one).
- Today (measured, 120 seeds, every case version): no case is over its band under fast fills. Several read lower than lint 8 (Fulton Street, Ninth Street, Shell Game 8 -> 4; the Jungle 7 -> 0) because the case closes before the later turns' hits.
- Probes (measured, scratch bt/probe-incoming.ts, the merge agent's Batch 2 overrides): lint 8 passes every wave (7-8) while the fast reading flags them: ja (Bull + Goon on Dot's bedroll) Jungle 19; two bulls on Dot's bedroll 16; wav: Room 10, Anchor 21, Water Tower 16. j1 and jb stay at 8 (in band).
- A test builds the two-bull Jungle and checks lint 8 passes it while the fast reading does not; with fills off (n 0) that test fails.

## The Reeling knob (committed f0a413a0)

`tuning.reelMisses`: "first" (default, rule 170 as written; noir states it so an override can name it), "bill" (the first N Attack cards miss, N the bill the turn started with), "all" (every Attack card while Reeling). Core: bill.ts reelMissesOf / rollReeling(…, bill) sets turnState.missesLeft under "bill" / afterMiss / stopReeling (mechanics' endReeling calls it) / missesShown. Observation: BillView.misses (number | "all", 0 when not Reeling) and BillView.reelMisses. Protocol: the Reeling line and the narration say the reading's words; under the default they are word for word as before. Sim: planKey carries misses left.
- Tests (protocol/test/truth/bill.test.ts, "rule 170 read three ways"): three Jabs at Drunk 4 (bill 2) and 3 (bill 1) under each reading; before each play the screen's count, the Reeling line and every Attack card's "Miss." match what that play does, and the narration names each miss; Hair of the Dog still ends Reeling under "bill" and "all"; leaving the knob out reads "first". Mutations caught: a miss always ending Reeling, the count always 1, the text ignoring the reading. Two mutations are equivalent (narration's within-step decrement: one play per step; missesLeft left after an effect ends Reeling: every read is gated on `reeling`).
- Default unchanged (measured): T2 on dev[0..20) gives 20 of 20 identical fight rows before and after the knob; the bill suites, the hidden-state tests and core/mechanics/protocol pass (1,205 tests).
- Bible: the tuning paragraph under Fork 3 names `reelMisses`; rule 170's sentence is unchanged; wiki:check passes (174 rules).
- Smoke (measured, 24 paired runs, boot deck, every point of Drunk a bill and 100% Reeling a point): "all" against "first": misses 104 -> 92, enemy HP lost to misses a Reeling turn 3.6 -> 3.2. The search sees the misses and plays fewer Attacks; the bots' bill price (eval.ts) still prices a Reeling turn as one miss whatever the reading (left for the bot step).

## Defeat-step turns (committed 28fd8f00)

sim:fights now gives both "Defeat step" (a step with a Defeat way and no symbol way, as the merge agent counted) and "no-symbol step" (Defeat or Survive), and the median turn deaths came on. Confirm[0..100) (measured): T2 Big Sal 61% Defeat-step turns, Twelve 41%; N4 Big Sal 75%, Twelve 48% (the merge agent's scratch tool, pre-fix code, same pool: T2 54/39, N4 69/46; its exact definition is not written down, so Big Sal's 6-7 point gap is unexplained; Twelve agrees). N4 deaths at Big Sal came at median turn 18 (the diagnosis: 16-18). T2 1.82 s a run a thread on 4 workers here.

## Suite (measured)

- After the knob: `pnpm test --maxWorkers=4` at load 45-56: 2,707 passed, 2 expected fail (rule 129 F1/F2), 1 failed: fork-meter "finds no Paired card with pairs off" timed out at 5 s (7.0 s); rerun alone at load 45: 7 of 7 pass. `pnpm typecheck` ok, `pnpm lint` 20 passed, `pnpm wiki:check` all ok.

## Left out of sim:fights (the scratch tools had them)

- Per-run card offers (options, pick or skip), Fence buys and removals, Study upgrades, relic gains with how; per-card drawn/played/spent per run. The card-arm method (seeds where a forced arm can differ) needs the offers; sim:runs keeps only aggregate card and relic tables.
- The per-turn log of elite and boss fights (turn, HP, current step, enemies alive, enemy HP).
- `--salt N` for the fallible roll and an explicit seed list (the players' seeds 101-104): the newcomer calibration needs both.
- The fork meter's counters in the same rows (`--meter`), the Reeling turns' attack histogram, drinks played.
- Resuming from rows already written, and many arms in one call (drive.ts's arms.json).
- The players' log parser (players.py) and the analysis scripts (match, probe, econ, arch, relics, cardarms, reel).
- Final head (28fd8f00), measured at load 60-90: `pnpm test --maxWorkers=4` 148 files, 2,708 passed, 2 expected fail (F1, F2), none failed; `pnpm typecheck` ok; `pnpm lint` 20 passed; `pnpm wiki:check` all ok (after the knob's bible line; nothing the wiki reads changed since).
