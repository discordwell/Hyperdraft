# T3 r1 p0 draft-3 notes

- Started 2026-12-10. Lane folder: yard-trunk-lanes/harness (branch yard/beast/T3). Scratch: yard-trunk-lanes/beast/scratch/T3/r1/p0/draft-3.
- Late notes read at start: LN6..LN25 (20 rows).
- Output: docs/yard/beast/mechanic/draft-3.md (lane), report run/results/T3/r1/p0/draft-3.md.
- Read: research.md (findings, 2.3 copy checks, 5, 7, 8), engine-costs.md, what-binds.md, capture.md 3-7, format.md 1-3, story synthesis (on one page, 3-6, 12), T6 synthesis head, X4-contract.md, harness-HJ.md, targets routes.*, delve draft-3 for shape.
- Gate (graph.ts T3): contract fits (X4); 3+ growth systems (L9); risk module writes none of defining state (L62).
- Design committed: "quiet" — no energy, no damage. Every card is loud (noise to every loose thing) plus its own act. Fright vs nerve; broken things run at turn end: open door -> escape; else cage room -> caged; else cornered (double hit). Doors open at fight start (the Porter's night). Classes: Safe held at catch; Euclid gets out of its cage through an open door until the room is held; Keter same and held for good at a hundred days (LN7 as given: 25 days a locked turn), L75 variant: held at room clear. Risk module `loose`: escapees come back next fight, tougher.
- Routes: Loud (Hype -> Big Reveal), Shut-in (Lock-In reads turns every door shut), Pile-in (Everybody Back In reads catches this fight). Product: noise x counts.
- Next: write sim in scratch (python, single process), then the doc.
- Late notes re-read (LN6..LN25, no new rows).
- Sim iterations (scratch sim.py): (1) fright halving each turn made big things uncatchable -> dropped; (2) escapes that ended fights let a 1-turn searcher "win" by letting things out -> escapes now come back next turn (Cage's corridor), bowl him over on the way out, a quarter braver; (3) Scooby-Doo returns as a stun made greedy = search -> returns are not dazed; (4) the risk is now prizes (bait): a prize lets a broken thing into the cage past an open door; something comes for each prize a turn later; (5) every-card-noisy + no settle locked the search up (things at nerve-1, doors open) -> Lean on It is quiet, and a thing left alone a turn settles by a quarter; (6) routes: Lock-In counts only behind chalked doors; Megaphone (push one thing by Hype per card) is loud's scaler; echo 1 x caught.
- Results (20 seeds, dev and confirm): search 100/99.8% won, greedy 97.6%, random 35-37%; act runs with health carried: search 100/90/70 (dev), greedy 70/0/0. Search holds a card back in 2 turns of 3. Hundred days vs no-clock: Keter break-outs 0.157 vs 0.193 a Keter fight (dev).
- Routes running (20 seeds, crowd 1 and 2) in the background.
- Late notes re-read: LN26, LN27, LN28 added (all placed T7): not mine.
- Draft written: docs/yard/beast/mechanic/draft-3.md (lane). Report: run/results/T3/r1/p0/draft-3.md.
- Cards renamed in the sim to the draft's names (Last to Leave, The Biggest Cage, Hit the Deck, Jump Cut, Every Tenth Day); fights rerun (identical numbers), routes rerunning (the filler draw seeds change with the scaler's name). First route read kept in scratch first-pass/.
- Open: confirm route table to fill; final late-notes read; StructuredOutput.
- Confirm routes in; doc and report updated (shut-in among random: 2.46 dev / 2.55 confirm in the crowd shape, at the line). Final late-notes read: LN6..LN28. Done.
