# T3 r4 p0 judge-buildable: notes

- Start 2026-12-12. Late notes read: LN6 to LN200, 86 rows.
- Lane prints `yard-trunk-lanes/harness`, branch `yard/beast/T3`; drafts are uncommitted there (five files modified).
- Read: worker.md, brief, late-notes, the five reports, X4-contract.md.
- Next: each draft's rules and contract sections against the contract's members; then the checks that would prove each.

## Read (late notes read again: 86 rows, LN6 to LN200, none new)

- All five drafts' rules, routes, contract and simulation sections read in the lane.
- Core facts read from source (trunk), no code run:
  - `runBeforeBlock` (core mechanic.ts) clamps `pass` to at most the hit: a module cannot raise a hit there. Draft-1 line 604 does not fit. v0.5's Riled (pen/port.ts `rile`, a `hitBonus` status of part of the shown hit) is the built path.
  - `defeatEnemies` (core engine/encounter.ts) has no phase guard; it settles once, next wave after the batch. Mid-turn caging from `cardOp.apply` is the same path a card's kill takes. Draft-4's path 1 holds by reading.
  - `addEnemy` in the enemy phase waits for rule 53; `loseHp(es, player, n, by)` is loss Block does not stop. Draft-4's paths 2 and 3 hold.
  - `aimable` is a module member (mechanic.ts); default for `stays` is no aim at a foe at 0.
  - No exported verb writes energy for a module (draft-codex's Chalk latch needs one).
  - The routes measure's shape for `stays` (discover shape.ts): own health, room refilled when cleared, REFILLS times. Only draft-3 read it. Ask T3-refill-line is open (asks.jsonl line 164).
  - Ask T5-search-order is open: the reference player's beam drops lines whose prefixes read as a burst. Binds drafts 2 and 3.
  - `progress` must never fall: drafts 1 (line 610) and 4 (line 595) divide by things met or held so far; an arrival lowers it.
- Sim order: 2, 4, 1, 3, codex. Lens order: 4, 1, 3, 2, codex. Final: 4, 1, 2, 3, codex.
- Next: write the report; read late notes once more; return the result.

## Done (late notes read again: 86 rows, none new)

- Report written: `run/results/T3/r4/p0/judge-buildable.md`. No ask filed (T3-refill-line and T5-search-order stand open). No code run or changed.
