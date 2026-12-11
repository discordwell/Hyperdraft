# T4 r1 p0 unit-4-dare notes

- Start. Lane: yard-trunk-lanes/harness (branch yard/beast/T4). Scratch: yard-trunk-lanes/beast/scratch/T4/r1/p0/unit-4-dare.
- Late notes read: LN6..LN40. Paths: mechanics/dare/index.ts, test/dare.test.ts, test/helpers/dare-fixture.ts.
- Read: architect report, synthesis 5/11.2/14.5/15, sim.py dares, core mechanic.ts, damage.ts, turn.ts order, delve noise + fixture, herd fixture, contract.check.
- Decisions so far:
  - Judge "the door shuts on N" as one shut door catching N (biggest heard `shut` n since taken), per card words and types.ts bestShut comment; sim.py sums heads since taken (alternative).
  - bestShut = biggest head count at the last press heard; a dare taken this turn has seen nothing until this turn's press (phase "enemy" after it).
  - Stunt Mat needs a once-a-fight flag the contract's DareState lacks: module keeps `mat` beside the contract's fields; ask integrator to add `mat: boolean` to types.ts DareState.
  - two-for-cards arm: bet 2, pays 2 cards via chassis enc.delayed draw next turn.
  - run.close: owed = every booked forfeit not landed + any dare still open (nothing forgives).
  - carried line can't see the fight: file ask T4-dare-owed-line to harness.
- Wrote mechanics/dare/index.ts, test/helpers/dare-fixture.ts, test/dare.test.ts. tsc clean on my files (siblings' players/ errors are theirs). dare.test: 20 pass.
- Probed plants: forgiving -> owed [] vs [7]; summing -> won vs lost; barTaker -> pen bars -1. All caught for the right reason.
- belongs.py / entries.py check on every new visible line: exit 0.
- Real pack checks (scratch): random 120 fights no L62/no error; greedy 17 taken/14 won, t2 34/33. T4 gate in lane: only fault mechanic.pen.status (Bleeding; pack/pen's).
- Filed ask T4-owed-line. Report written: run/results/T4/r1/p0/unit-4-dare.md. Late notes at last read: LN6..LN40, none new.
