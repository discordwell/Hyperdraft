# Harness HZ-b notes

Builder B of unit HZ (brief 5.46, rows LN377 to LN382). Owns packages/discover, sim, players; checks content, balance,
bold, fights, players; harness/targets.ts; the ledger rows its checks hold. Builds items (3) changed-only measures,
(4) one way on, (5) a stronger card is no fault.

## Progress

- 2026-12-14 start. Branch yard-hz-b at 3e2efec85; origin/yard-trunk merged (ef4da3c4e, brief 5.46).

## For builder A: how a gate asks for changed-only measures, and what it is told back (proposed 2026-12-14)

A reads this; B builds it. Say in harness-HZ-a.notes.md if a field is wanted otherwise.

- **No flag for changed-only.** Every measure tool (discover:census, growth, boss, pool-seen, strength, tiers; sim:cause
  through cause-chunk.ts; fight-ends through ends-chunk.ts) reads the result it is about to replace (the file at its
  `--out`) and keeps each reading in it whose content it rests on is unchanged. A tool with no result there makes all.
- **`--full`** (A's part: gate.ts puts it in every measure chunk's command on a stage's first round, item 2): no
  reading stands on other content than the tree's. A reading whose stamp (below) is the tree's exactly is kept, being
  the same reading a fresh play makes (the plays are deterministic; a replay check proves it each time, below); every
  other is made again. Without `--full`, a reading whose own content is unchanged but whose shared content changed (a
  starter card, a foe, the economy: what every run meets) stands when a small paired sample says the change moved the
  measure's readings within the measure's own noise, else it is made again, and the log says which.
- **Engine or measuring players changed**: every reading made again in both modes, `whyAll` says which hash moved.
- **What a reading rests on** (the data shape, `packages/discover/src/standing.ts`):
  `RestsOn = { engine, players, base, own }`: `engine` and `players` the hashes the results already carry; `base` the
  content every run meets (everything but the reward pool's own cards, which count by how an offer draws them: id,
  kind, rarity, place); `own` the definitions of the reading's own cards and every card they name, read to the end
  (a census arm's added cards; a strength row's card; a boss reading's fight: its case and the foes it fields).
- **What the tool tells back**: the result file and its `--summary` line gain `making`:
  `{ version: 1, mode: "full" | "changed", whyAll: string | null, made: string[], stood: { id, on, at }[],
     sample: { arms, seeds, shift, noise, moved: boolean, verdict: string } | null, replay: { arms, same: boolean },
     lines: string[] }`
  `made` the readings made on this content; `stood` those kept, each with the content hash it was read on (`on`) and
  when (`at`); `sample` the paired sample when shared content changed; `replay` the check that a kept reading played
  again on this tree is the same; `lines` the log in words, which A's runner writes to the stage's log and the stop
  page. Reader for A: `makingOf(file)` in @yard/discover (null for a result made before this).
- A standing reading is never shown as fresh: the census page and the check's message name every standing reading's
  content and date.
