# Turns designer: progress notes (2026-12-13)

Scratch: `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/moth/turns/`
(`tools/` scripts, `runs/` specs and outputs). No game file is changed.

- Read the map whole, cards.ts, index.ts, wick.ts. Read the core: compare takes atLeast or atMost (not both); Amount can
  be negative per ("minus 6 for each"), damage is floored at 0; draw/gainEnergy/gainGrit/block take an Amount; Block soaks
  a card's self-damage (Singe: Block 6 -> 2, health kept); a self-damage card typed skill is no attack (no Grit, no
  Exposed); 1 self-Exposed drops before the enemy acts (so a self-Exposed cost needs 2); temporary Flashbulbs count as
  played and exhausted; Habit statics (endOfTurnKeep all, energyCarry 1) work; the defining module's cardText can word
  any card (a game-local override).
- Built tools: `tools/pool.ts` (proposed cards and relics as data), `tools/game.ts` (the game plus the pool, and a scratch
  wick copy that fires turnEnd triggers and does a `blockHit` cardOp, what a wick.ts change would do), `tools/texts.ts`
  (renderer words for every proposal + fight checks), `tools/lab.ts` (fixed deck x fixed fight, every build on the same
  seeds, expert or c3), `tools/decks.ts` (starter, act2, and four real winning decks), `tools/read.py` (per build, paired
  HP saved, paired 2x2 interaction).
- Lab speed: about 0.4 s a fight with the expert at 1 process on the loaded machine.
- Screen S1 started: every proposal x2 into the act2 deck, Act 2 boss and elite, 40 paired samples, 2 processes.
- Loop finder on the game + pool (tools/loops.ts, 20000 trials): Tide Mark as a 0-cost non-exhaust looped in thin decks
  (draw 2, put 1 back: endless plays for Afterglow/Arc), and a 0-cost Skim did too. Tide Mark now exhausts; the 0-cost
  Skim idea is dropped. After that: 0 loops.
- Screen S1 done (act2 deck into the Act 2 boss and elite, +2 copies, 40 paired samples, expert): almost every 1- and
  2-cost attack added costs 4 to 10 HP at the boss; 0-cost and defensive adds help (Fog Bank +9.9, Gutter +4.0, Night
  Watch +3.4, Driftwood +3.0); relics: Sounding Line +6.0, Slow Match in place of Twin Flint +5.5, Glass Case +4.0,
  Wax Seal +2.0. Tide Clock (+2 energy, -2 draw) in place of North Star: 27 of 40 die; Heron (-1 energy, +3 draw): 40 of
  40 die; Star Chart in place of North Star: 17 of 40 die. The act2 deck is held by energy and cards together.
- Queued: six 2x2 pair specs (p1..p6, 100 paired samples), then a calibration screen of existing cards in act2
  (screen3) and the whole pool in the winning "core" deck against the Act 3 boss and elite (screen4).
