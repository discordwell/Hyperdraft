# T3 r1 p0 draft-3 notes

- Lane: yard-trunk-lanes/last-train/gameplay. Scratch: yard-trunk-lanes/last-train/scratch/T3/r1/p0/draft-3.
- Draft goes to lane docs/yard/last-train/mechanic/draft-3.md; report to run/results/T3/r1/p0/draft-3.md.
- Late notes read at start: LN209-LN225, LN275-LN280 (LN280 added after launch: four sim numbers on the searching player).
- Read: worker.md, brief, late notes, research.md (findings, 8.2 questions, copy checks), engine-costs.md (K1-K14, firing-point fork), X4-contract.md, story synthesis (chart kinds, rows 0-13, marks Ahead/Alongside/Aboard, herd count, back car, bosses, "To T3").
- Gate words (graph.ts T3): contract fits (X4); 3+ growth systems (L9); risk module writes none of defining state (L62).
- Next: T6 packet (train size), reference-mechanic-share floors, earlier games' turns (avoid copy), beast/delve T3 draft format.
- Late notes re-read at this append: LN209-LN225, LN275-LN280; no new rows.
- DESIGN CHOSEN (committed): "One fire" (working name The Steam Line). Heat is the only cost (chassis energy with energyCarry; economy energy 0).
  Turn: scald bill -> THE RUN at turnStart before the draw (firebox +3, each car from the locomotive back pays its card's cost in Heat and acts; short = cold) -> draw 5 -> hand plays from what's left -> end turn payload couples hand cards (1 Heat each) at the rear + sets the mark (the foe the cars hit) -> scald = 1 per 5 Heat left, billed next turn start (risk module) -> foes act on Daisy and on cars.
  Car hit: Block first; any that passes knocks the car loose (card to discard). Pull = 3 + herd//2. Caboose fixed (herd's car).
  Core mechanics: Heat (makers/readers) and the Line (cars acting on cars). Routes: Boiler, Shift, Hand. Risk module: Scald.
  Asks to file: draw count/hook (Dining Car), deck card taken for the run (Hangman hook), herd count (T2-herd-count exists).
- Next: write sim.py in scratch; experiments: players x fights; routes 3 ways; LN280 four numbers; safe wait; rules the other way.
- Late notes re-read: no rows past LN280.
- Sim built (scratch sim.py, lease.ts runs each job under one worker slot). Changes made on evidence while building:
  * car hits also hurt Daisy (else coupling junk soaks hits for 1 Heat);
  * couple ANYWHERE (rear-only: the search could never put a set-up ahead of its pay-off; Shift partners read 1.43);
  * Heat priced at what the hand buys (2.5/Heat up to 5) in the leaf; train priced by projecting one run on a copy;
  * starter is 5 Kick + 5 Brace (Coal Shovel in the starter made the starter self-growing);
  * Bellows (Heat per car) read self-starting (4 of 6 clearing filler hands) -> replaced by Mixed Freight (Heat per job, L28);
  * Hand route (Rhythm) never cleared with partners (1.0-2.2) -> third route becomes Iron (Cowcatcher reads Block; Boiler Plate keeps half Block).
- Late notes re-read: no rows past LN280.
- More changes on evidence: Open Her Up as a car skipped itself (bug: it fired itself 12 deep); Coal Shovel cost 1 (cost 0 read self-starting in filler);
  Mixed Freight cost 2; Blow Off scalds 1 per 5 Heat it spends (P1 cost); routes now Boiler (Blow Off: Shovel, Runaway, Stoke), Shift (Piston: DS x2, Shovel),
  Long Train (Express 2/car ahead: Dining, Tender, DS). Iron (Cowcatcher/Boiler Plate) rejected: partners 1.45-1.66, arranged by hand 0.85.
  Hand route (Rhythm) rejected: 1.0-2.2 with partners. Bosses and hard fights ramp 1; Act 2/3 foes x0.85/x0.8; run has Water after each hard fight and before the boss.
- Final runs launched (runall.sh dev 30, confirm 20) in background; writing the draft now.
- Final runs done (out-dev 30 seeds, out-confirm 20). Draft written: lane docs/yard/last-train/mechanic/draft-3.md (907 lines).
  Report written: run/results/T3/r1/p0/draft-3.md.
- Key readings: routes Boiler 3.23/3.47, Long 3.13/3.26 clear; Shift 2.48/2.22 under; filler 10%. Empty-turn win 23%/25% of run
  fights, 5%/4% by turn 2; after it 83%/94% of turns still play. Full vs half -9..+9.5; none vs half +11..+34.
  Devil wait free in middle fight on dev (open). No asks filed (decision: T4 files for the design taken).
- Late notes re-read before finishing: LN209-LN225, LN275-LN280; none added.
