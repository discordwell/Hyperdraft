# T3 r1 p0 referee: notes

- Started 2026-12-10. Lane: `pnpm yard stage where` prints the gameplay lane's folder (branch yard/beast/T3; the mechanic's files are untracked there). Scratch: the seat's own folder.
- Late notes read at start: LN6 to LN30. Placed at T3: LN12, LN13. LN14 is T4's.
- Read so far: worker.md, the brief, the synthesis report and notes, the mechanic document (all 23 sections), the gate's words in graph.ts.
- Next: the ledger's rows (the bold rows among them), the story's built things, the contract, the two other games' turns, the judges, then run the simulation myself.
- Late notes read again before this append: LN6 to LN30, none new.
- Read: the ledger's rows this brief names and the bold rows (L114, L122, L123, L124, B5.24-routes, B5.16-own-turn); the three judges; the story's 5.5, 6 and 12; the contract page and core's mechanic.ts and ops.ts; the style packet's fight parts; the asks; harness-HO.md.
- The simulation was run by me in my scratch: dev and confirm results are byte-equal to the kept files, and so is the example fight. Every number of sections 7.2, 14.2 and 14.5 I held against the result files matches. The seven comparison arms are running again (rerun-cmp.sh in my scratch).
- Findings so far:
  1. Contract: `endTurn.forecast` returns card fires (`PayloadFire`), and the pen's press fires no card; the fit is `endTurnPlan`'s `mech` events. `endTurn.cards` is not stated.
  2. Contract: Megaphone (promise 15), a hider found by an aimed card (promise 14), and the two readers that frighten one chosen thing need the card's target; `MechOp` has none and ask T3-card-mech does not ask for it. The event list of 11.1 lacks The Unboxing's and Mixed Company's readers.
  3. LN21 on the trunk (HO, merged 12:34) says T3 settles the map's kinds, rows and spacing; the mechanic has no run-layer section. Its brief was made before HO.
  4. L123 (enemies grow by act) is not in the document.
  5. Section 13 says nothing is weakened; 2.1's Shaken weakens a thing at half its nerve.
  6. The style's caged figure is one picture of one thing in its own cage and the pen holds several; whether a shut cell stays on the stage and whether the cage is seen arriving (T6-cage-stays waits on T3) is not said.
  7. sim.py keeps two targets' numbers as fallbacks.
- Late notes read again before this append: LN6 to LN30, none new.
- The seven comparison arms ran again: every kept line is in my rerun but two lines each of cmp-megaany and cmp-echopress, all four of them "random" arms. Cause: a mid-turn reshuffle draws from a process-wide generator (`_rng`), so those arms depend on which parts ran before them. The claims of 14.4 do not rest on them.
- 14.4's Safe-free row: a rule that can only help the player (a Safe thing held rattles nothing) costs the searching player 24 boss fights of 40. That is the leaf's fault, not the rule's. The decision stands on the hold share and the judges; the row's last clause is not evidence.
- The full-house reading: the count read was 1 on every play in the long room (reads 1, 1), on both counts. It could not tell them apart.
- The days route's long-room reading is Day One Hundred's, not the lock's: 2.90 with the lock taken out against 2.89. Days ran past a hundred there (mean 178 at a play).
- My probe (probe_grown.py, probe_grown_confirm.py in my scratch; the synthesis's sim and searching player, read where they lie): every thing's nerve and strain times 1.5 and 2, hits as written, 320 fights a deck, dev then confirm. Bosses won with two Take Cover added, dev (confirm): the hundred days 100% and 80% (92.5, 87.5); the full house 95% and 70% (95, 65); Hype 27.5% and 20% (30, 25); the pot 25% and 7.5% (32.5, 5); the bare starter 25% and 12.5% (37.5, 25). With hits grown too (dev only) every deck loses every boss at 2 times, and the pot wins the most fights because its fights are the shortest.
  So the long room ranks the routes pot, Hype, days, and the fights of grown things rank them days, full house, then Hype and the pot at or under the starter.
- Two Take Cover added to the starter at written size: bosses 26 of 40 against 40 of 40. A find costs this deck.
- Contract, more: 11.1 sets Shaken at the turn's start only; the sim reads it as the thing acts, so the press must set it too.
- Names: both tools exit 0 on the document, sim.py and the synthesis report, and each catches a name I planted. Held by script against a T2 seat's saved titles (10,388 rows): no hit but the three already changed.
- Next: write the report, run the names tools on it, return.
- Late notes read again before finishing: LN6 to LN30, 25 rows, none new.
- Written: `run/results/T3/r1/p0/referee.md`. No row contradicted; seven partly; nine readings; nine findings, the worst a 4 (the routes' ranking in the long room against fights of bigger things). Both names tools exit 0 on the report and these notes. Nothing in the lane was written; my files are in my scratch folder (the reruns, rerun-cmp.sh, probe_grown.py, probe_grown_confirm.py and their outputs).
