# Harness unit HZ: what changed (2026-12-14)

The owner (BRIEF 5.46, rows LN377 to LN382): gates and measures must not hold a playable game back. What the harness
does now that it did not this morning:
- The screen no longer waits on the probes. The slice (T7) starts once the mechanic in text (T4) and the style (T6)
  have passed, beside the probes (T5). The first stop needs the slice; Act 1 still needs the probes. A tuned or new
  card reaches the screen as content. A step back to the mechanic, or a T4 round that changes the plan's promises or a
  module's members, sends the slice round and says what changed.
- A measured gate measures in full once. The first round's measures are asked `--full`; one fix round follows, measured
  as changed only. After it, a check that blocks play still holds the stage; every band or advisory still failing is
  carried as a late note to the tuning stage that owns it (A6, or F3), named on STATUS.md and the stop page, and the
  stage passes.
- A measure after a fix round makes only what the round changed. Each census, growth and strength reading is kept by
  what it rests on (its own cards, what every run meets, the engine, the players). A change every run meets is decided
  by a small paired sample, on each reading's pay and its runs won; moved, the measure is made whole. A kept reading says which content it was read on. An engine or players change makes all
  again and says why.
- One way on is fine. A day or a stretch of a map with one way on fails nothing; a harder fight never offered beside a
  plain one still fails; a page that draws a single option as if it were a choice still fails the screen check. A map
  page's one stop ahead is the map's, not such a page.
- A card far stronger than the rest is a reading for tuning, not a fault. A card that wins a run by itself still fails
  `balance.no-cruise`.
- STATUS.md says on its first line whether the game can be played now and how. A stage end that changes the game's
  files builds the newest play copy again where its lane can.

Still not held: when the sample moves, the whole census is made again; the whole-content measures (the player's reading, fight ends, the boss, pool-seen) are made whole on
any content change (delve's player reading took about two hours); a board with no way on at all is read by the
engine's own invariant in every simulated run, not by `content.board-ways`; a trophy that wins a run by itself is read
by no check (beast's open ask T5-trophy-strength); the slice's contract is read only at T4's end.

## Who built what

- Builder A (`yard-hz-a`, `harness-HZ-a.md`): the stage graph, the gate's rounds and the carry, the contract stamp, the
  play copy and STATUS.md's first line.
- Builder B (`yard-hz-b`, `harness-HZ-b.md`): changed-only measures, one way on, the far stronger card as a reading.
- The check (`harness-HZ-check.md`): the merge, the lines each builder left for the other's files, two defects (a map
  page's one stop ahead read as a page with one choice; the paired sample weighing pay alone, so a foe change kept a
  card's runs won at +50 where the new content reads +5), the plants, the commands file mended for the trunk as it
  stands.

## What the session runs at the merge

`bash yard/notes/harness-HZ.commands.sh` from the trunk's `yard/`: four row bindings, a note for last-train's slice,
one advance a game. Each live game goes on without a measure started again:
- delve: A3's running job is its full measure; one fix round, then carry.
- beast: T5 round 9 launches (held for this unit), past its full measure; T7 round 10 launches beside it.
- last-train: T5 round 1's finished job is read as its full measure; T7 round 1 launches now, starting from the early
  slice branch by the note.
- only-skating: T5 round 3 launches (held for this unit), past its full measure; T7 round 1 launches beside it.
