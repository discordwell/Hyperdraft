# HZ check: the independent check of harness unit HZ, and its merge (2026-12-14)

The owner (BRIEF 5.46, rows LN377 to LN382): "I want to have production results that aren't being held back by endless
rounds of gating and measuring." This seat built none of HZ-a or HZ-b. It merged them on `yard-hz-a`, made the lines
each builder left for the other's files, fixed the one defect it found (with a test, red before and green after), and
tried to refute each claim on plants of its own: the fixture games, the dry run's scratch repository, the census's own
command on the probe pack, the second machine, and copies of the four live runs' records (read only on the trunk's
checkout). The unit's report: `yard/notes/harness-HZ.md`. The log, each theory before its run:
`yard/notes/harness-HZ-check.notes.md`. The session's commands: `yard/notes/harness-HZ.commands.sh`. Scratch: the
`hz-a/check/` folder in the scratch folder beside the checkouts.

## The merge

- `origin/yard-hz-b` (`22dd21f8d`) into `yard-hz-a` (`7f96eb61d`): no conflict, at `bf9fa14a6`. B held the trunk's
  `5be829035` (unit HY merged); `yard-hy-a`, `yard-hy-b` and `yard-hy-c` hold nothing the trunk does not. Fetched again
  at the end: nothing new on any of them.
- The lines each builder left for the checker:
  - B's: `screen.harder-way` holds `B5.21-one-way-board` and `LN379` (its `rows`, the one-way fault's row), and both
    rows are bound to it; its fault no longer sends the content to another way (one way on is fine), and tells a lead
    board to state `oneWay: "on"` so the page goes straight on. `T4.md` line 13, `A3.revise.md`, `DESIGN.md` (the
    rule table and the far stronger section) and the scaffold's comment say one way on is fine and a far stronger card
    is a reading. `T4.md` stays at 599 words.
  - A's: `causeChunk` and `endsChunk` carry `full: true` (sim:cause and sim:ends take `--full` now), so a stage's first
    measure asks every measure in full and the player's reading says it was made in full. `toldOf` was left as it is:
    it reads the same fields as B's `makingOf`, and replacing it moves nothing.
- `pnpm yard ledger check`: ok after each step.

## The defect found

1. **A map's one stop ahead was read as a page with one choice** (`screen.one-way`, `harder-way.check.ts`). LN379: "One
   way on is fine. Look at the Slay the Spire maps." A map page whose next row has one stop draws that stop on the map,
   as the game the owner named does; the check faulted it at every size, so a map game whose content B's change now lets
   have one way on would fail its slice for it. Plant (`checks/screen/test/map-checks.test.ts`, "on a map with one way
   on"): the stub map's first row taken, the last fight the one stop ahead; red before (5 `screen.one-way` faults, one
   a size), green after. A single way drawn alone as a choice off a map still fails (`harder-way.test.ts`). `7893ec282`.

## The claims, tried

## Suites

## What the ruling asks that is still not held

## Each live game at the merge
