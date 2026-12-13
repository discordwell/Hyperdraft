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
- Pairs round 1 (act2 deck, Act 2 boss, 100 paired samples; interaction (AB-B)-(A-base) in HP lost, negative = pair
  better): Match+Spark -6.9 (se 1.4), Last Drop+Spark -4.9 (1.4), Match+Tern -5.4 (1.3), Kindling+Live Ember -9.1 (1.4),
  Shatter+Live Ember -8.7 (1.7), Bank+Moth Swarm -4.2 (1.3), Bank+Glass Float -1.8 (1.3, not read), Singe+Swarm -2.0
  (1.6, not read), Singe+Mist Veil +0.7 (1.9: Singe does not feed the wall), Tide Clock(-2 draw)+heavy -11.3 (1.4) but
  Tide Clock -2 draw kills 67 of 100, Backdraft+Gull Peck -4.0 (1.3), Gull Peck+Echo(times) -3.8 (1.3). At the elite
  (3.4 turns) no pair reads: Grit and the exhaust count pay in long fights.
- Calibration (existing cards x2 into act2, Act 2 boss): Lens +11.1, Bell +10.4, Fog Horn +6.9, Foam +6.7, Cinder +6.7,
  Echo +6.5, Mist +6.2, Salt +5.0; Spark -8.9, Searchlight -10.8, Prism -7.7, Skim -7.5, First Light -7.0. Echo
  reworked to "4 damage once per card played" -4.8 (worse than today's Echo: keep Echo's effect, fix only its words).
  Searchlight as an opener (1 cost, 1 Exposed to all, 6 to all) -7.6. Boss relic in place of North Star: Tide Clock
  with -1 draw +5.3 (se 1.7); Coral Crown -15.6; Coral Crown as 1 Grit every turn -18.0; Storm Glass -10.7.
- Core deck (winning medoid 1000668) into the Act 3 boss, 40 samples: Fog Bank +16.8, Slow Match for Twin Flint +8.1,
  Kindling +7.6, Kingfisher +5.0, Sounding Line +4.7, Tide Mark +4.5, Gull Peck +4.1; Lighthouse -8.8, Shell Burst -6.7,
  Kaleidoscope -5.4, Glass Rain -5.0, Tern -4.4, Into the Flame -4.3. Refs: Bell +12.4, Lens +11.0, Mist +7.5, Spark -5.2.
- Round 2: Sounding Line+Spark -3.1 (1.3); Wax Seal+Last Drop -4.0 (1.2), the pair +7.5 HP against base; Last
  Drop+Tern -3.5 (1.4); Pyre+Spark -8.7 (1.5); Kindling+Pyre -5.8 (1.4).
- Found: Salt Charm as "whenever a status is applied to you, gain 1 Grit" re-fires on its own Grit (Grit is a status)
  and runs the process out of memory. Fixed in the proposal by `by: "enemy"`. The engine has no guard against a
  trigger that re-fires itself; noted for implementers (no shipped content does this).
- Round 2 rest: Undertow+Salt -10.5 (1.6), pair +13.6; Kaleidoscope+Fog Horn -0.2 (cut Kaleidoscope); wall deck Act 3
  boss: Cinder Coat with Exhaust -8.6 (1.3), Ember Pot +3.7 and 1.3 fewer turns, Shell Burst 0.9 fewer turns, -1.2;
  Slow Match for Twin Flint costs 1.3/2.4 HP in normal fights; Tide Clock -1 draw +5.8 (1.1), with heavy -4.0 (1.6);
  Still Water pairs not readable; Into the Flame -7.1/-8.0 (cut); Salt Charm (enemy only) +1.0 (cut).
- c3 cross-check (100 samples, Act 2 boss): Match+Spark -6.2 (1.4) against the expert's -6.9; Gutter +4.7, Fog Bank
  +10.7, Last Drop -0.1: same verdicts.
- Second numbers: Strike the Match at 0 +4.8 (was -5.5 at 1); Moth Swarm at 0 +9.3; Dawn Chorus at 0 +3.5; Match0+Plumb
  -10.5, +Bellows -8.2, +Spark 4x3 -9.4, +Tern -5.9. Keep the Light played in 3% of fights: Habits unmeasurable.
- Third round: Lamp Oil (2 energy) +3.9, Glass Float at 0 +5.0, Still Flame at 0 +1.0, Sea Fret +8.4, Fish Hook -6.2 but
  +Undertow -10.9 (1.7), Lamp Oil+Dawn Chorus -4.2 (1.5) pair +11.6, Bell Rope looped (made Exhaust) then -5.7 (cut).
- Final: 31 cards, 7 relics + Coral Crown change, 4 changes to the 23. Written to moth-pool-design-turns.md with the data
  in moth-pool-design-turns.final.json. Loop finder on the whole pool: 0 loops in 20000 trials.
- 2026-12-13 03:10 finished.
