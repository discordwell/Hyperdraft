# bots-leaf notes (blind spots 1-3: the fight search and its evaluation)

Owner of this file: the bots-leaf run. Appended as work goes; continue from here.

Task: (1) a Habit in play has value; (2) Stalling and arrivals: the search sees what an empty board and an unfilled step cost over the turns ahead; (3) statuses, draw and the bill measured and refit only where off. Then the whole picture against 954bee49 at expert, mid and newcomer.

## 2026-12-03 17:28 start

- Branch yard-bots at c1f32253 (the tools step done). Load 18-37.
- Read: worker.md, poteto SKILL.md, act1-diagnosis-sim.md (all), act1-diagnosis-content.md (s1-3), balance-bots.notes.md, fixes-check.md, bots-tools.notes.md, the main line's act1-diagnosis.notes.md (Batch 2: ja/jb/wav are Stalling artifacts).

## 17:30-17:50 setup, reproduction, first root causes

- Base for every comparison: c1f32253 (this branch's head before my work) exported with `git archive` to scratch `leaf/basec1/yard` (node_modules linked to yard-bots'). It plays as 954bee49 does: the only bot-path change since 954bee49 is planKey's `r${missesLeft ?? ""}`, which reads "r" under the default reelMisses (bots-tools: 20 of 20 identical fight rows). Scratch tools in `leaf/` (fights.sh, runs.sh, trace.ts, habitfix.ts, arms.json = the refuter's Batch 2 overrides, copied from scratch m1/arms-b2.json).
- Mistake, mine, recorded: I first exported into the shared scratch `base/` (an old copy from 08:53, not mine) and overwrote its tracked files; and my `ln -s` there hit a pre-existing self-link `node_modules/node_modules` in the main line's node_modules, which I then deleted by mistake and restored at once (same target). Nothing else in the main line was touched.
- Base batch (chain-b1, base code): ja/jb/wav at three skills dev[0..100), habits prefer-all at T2 and mid dev[0..300), dev[0..500) and confirm[0..200) at expert/mid/newcomer.
- Reproduced ja at T2 (measured, base): the Jungle 32 deaths of 100, Stalling 26.9 HP a fight (refuter: 30 of 100).
- Root cause of the Jungle stall (trace, dev index 4 under ja): T2 placed 1 of Dot's bedroll's 2 and ended every turn spending nothing; filling brings a Yard Bull (16 HP) and a Goon (14 HP), which the leaf priced at -(0.6 HP + 4) each = -26 the moment they arrive, against +14 for the step. Not foresight: the leaf priced enemies the case will certainly bring at zero until they came.
- Root cause of T2's boss deaths (trace, dev index 14, Sorkin's Vault, base): from turn 9 the Ragman stood at 6 HP with "Defeat the Ragman" current, and T2 never killed him. He carried Shaken 27, Exposed 7, Grit 5: the leaf's flat status weights (+2 a stack of Exposed or Shaken) held +60 on him, so the Jab that killed him scored 37 below the best plan (105.3 against 142.2 on turn 12). T2 kept stacking Sweet Talk and Get Under His Skin on him. This is blind spot 3 (statuses over-valued), not Stalling foresight: the diagnosis's inference ("the leaf will not empty the board") was wrong about the cause. Rules 74-76: Exposed and Shaken change a hit by a factor whatever their stacks and lose one a turn, so stacks past the enemy's life do nothing.
- Fixes written (packages/sim/src/eval.ts, turn-search.ts):
  - a pace read from the deck and the rules (damage a turn = mean card damage x draw x 0.6 played; symbols a turn = spend limit x 1.25), and caseTurnsLeft (each step's soonest way at that pace);
  - enemy Exposed, Shaken and Bleeding count only up to the enemy's life at that pace;
  - an unfilled step's on-fill summons count as enemies on the board;
  - a Habit in hand at the root is tried by a probe (end the turn, then G1 plays the next turn twice from one draw, with and without it, on 3 samples) and is worth its case-progress difference over the turns symbols count for plus the rest over every turn left; a loss elsewhere that buys case progress (Old Partner holding an energy) is paid only on symbol turns. Passed to every leaf of the search as a LeafContext.
- First readings (fixtures, measured): Big Sal turn 1, the starter deck plus a Habit: Filing System 37.6 (4 a turn over 9.4 turns), Con Artist 25.1, Double Dealing 13.0, the Long Con 15.7, Old Partner 4.4, Mind Palace 5.6, Night Shift -0.7, Mean Drunk / Bad Temper / Master Plan / Eureka / Train of Thought 0 (nothing in a starter deck feeds them). Ninth Street (2 turns left): every Habit 0-2.7. T2 now plays Con Artist, Filing System (after Snoop) and Double Dealing on Big Sal's turn 1. ja trace: fills Dot's bedroll on turn 2, wins at 70 HP; the boss trace (dev 14) is won.
