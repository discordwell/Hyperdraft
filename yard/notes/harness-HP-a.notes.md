# HP-A notes (the run on a map and the routes measure)

Progress log. Newest at the bottom.

## 2026-12-10, start

- Base: yard-hp-a at 75c425f2b (HO merged into the trunk).
- Read: harness-HO.md, harness-HO-check.md, harness-HO-c.md; beast's ask T2-plan-settled; synthesis.md 6 and 7.1.
- Open asks to the harness: beast T2-plan-settled (mine), T6-scene-line, T6-video-bar (not mine). delve: none.

## Item 1, the data shapes (decided before code)

(a) A scene on reaching a row.
- Content: `MapRules.scenes?: readonly RowScene[]`; `RowScene = { id, act, row, panels: EndingSlot[] }`. `row` counts from 0
  as `MapSpacing` does (the map shows it as row+1, the run's day). It plays as the run comes to the row: when the
  row's day starts, before its stops are chosen, whatever stop is then taken. Several at one row play in their order.
  Pictures chosen by flags as an act's cutscenes are (`panelsOf`).
- Event: `{ e: "mapScene", act, row, scene, panels }`, emitted in `startDay` on a map run after the day's calendar flags.
- State: `MapState.scenes?: readonly string[]`, the ids showing until the next board action (a travel, a module's act).
  Optional, so a map run with no scenes and every board run hash and save as before. A save taken on it carries it.
- Observation: `MapView.scenes?: { id, panels }[]` while it shows.
- Text game: the board prints showing scenes above the map; narration prints a scene only when the step left it behind
  (one way on, so the run went straight on), so a scene is printed once either way.
- Players: nothing new to choose (no screen with one choice, WORDS rule 8): the board's ways on pass it.
- Set aside: a pass action ("go on") and a screen of its own. A new observation view breaks the first game's client
  (`screenOf`, closed list, not ours to edit), and a page whose one action is "go on" is WORDS rule 8's screen with
  one choice. Set aside too: flags set by a scene (the act's `calendar` already sets flags by row on a map).

(b) A stop's kind as data from the core's actions.
- `StopDoes` gains `{ does: "prize", gold?, relics?, card? }`: no fight; gold at once, then a choice of `relics` relics
  (common to rare) that may be left, then a card offer at a tier's odds (may be skipped). The game words it and sets
  its pay in its own content. The other actions keep their pay from the game's economy (tier gold, rest heal, study
  upgrades, the Fence's stock): the game's own numbers.
- State: `RewardChoice` / `RewardRoll` gain `prizeRelic`; Action gains `{ t: "leaveRelic" }` (the trophy left).
- View: `RewardView.choice` relic kinds gain `prizeRelic`.

## Item 1, done so far (7551f8f71)

- (a) scene by row, (b) prize kind, the spine kind of weight 0 (a defect: the generator threw; regression test in
  core map.test.ts, red before). Worked example and tests: games/stub-map/content/plan.ts, test/plan.test.ts.
- Changed course on the event: a new GameEvent kind breaks the first game's client (its cue tables are keyed by every
  event kind: packages/client cues.ts, durations.ts, cue-rows.ts, audio cues). So the scenes ride on the row's `day`
  event (`scenes?`), which the client's tables already take. And "until the player acts on the map" became "until the
  player's next action" (cleared at the top of `step`): a row of one stop goes straight on into a fight, and the new
  run's first row plays inside `newRun`, which logs nothing; both now show the scene on the screen the step left.
- Gaps of the beast's whole plan still open (synthesis 6.2, 7): cases dealt on entry (Fight and Unknown rooms), a
  case's lowest row, a follow-up dealt only after its first piece, how many hard rooms a floor marks. To close after
  items 2 to 4 if time allows; else named in the report.

## Item 2 (content.map-made)

- harness/checks/content/map-made.check.ts, gate, data level, stages T4 A1 A3 A4 F1 F6; plants
  content.map-cannot-be-met (width [1,1]) and content.map-kind-never-met (a kind of weight 0 with no row).
- LIMITS map.seeds 500, map.kind-met 0.5 (most runs). Measured: stub-map every kind on 96-100% of runs; the plan
  82-100%. 500 runs of a 1-act game in about 0.5 s.
- Ledger row B5.27-map-made appended by a script through parseRows and holderRefusal (scratch add-row.ts); `yard
  ledger check` ok. `yard note` needs a run of a game, and `yard check` writes runs/<game>/verdicts: use --runs scratch.

## Item 3 (routes measure), decided and built (c1067f851, 66c25a8cd)

- Decided: filler read over many hands, hand by hand, with the share of hands that take a scaler over the line beside
  the hands pooled; the verdict reads both. Set aside: filler of cards that do not touch the count (unknowable for a
  module's count: the second game's module states what a card reads, not what feeds it; and it hides the owner's own
  complaint, a scaler the pool's common cards feed); both readings side by side as two filler sets (the same reason).
- Verdicts: self-starting = the starter and it alone clear (by its count); pool-fed = not alone, but the hands pooled
  clear the line (not without it), or the share of hands is not shown under bold.spike-proved's value (0.2: the high
  end of the 90% Wilson interval). A hand counts only when the deck without the scaler stays under the line (fixed after
  the first lane run: the starter's Drive Home, fed by a hand, was counted to Burst and Topple).
- Shape: 24 hands at first, +24 while undecided, up to 96; each on the quick fights; cost reads 4 hands.
- Fixture: a model lab (packages/discover/test/routes-hands.test.ts): same verdicts at 20 seeds; one draw of four
  hands pooled turns. Plant bold.starts-on-some-hands. Stale: a result with no `hands`.
- Lane runs (scratch, yard-hp-scratch/a/lane = my tree + the lane's games/delve; lane-old = HEAD's measure): old at
  seeds 1-6 and new at 1-6, 2 workers, one at a time. First old run, seed 3: Drive Home self-starting (filler 3.61).

## Item 4 (content.route-gain), built (57ed81a9a)

- Band at A6, F3; target map.route-gain (owner, value 0: shown above nothing, wins or health); LIMITS map.route-seeds
  100; row B5.27-route-matters; plant content.route-idle. sim:route-gain writes runs/<game>/lab/route-gain.json.
- Test plays the sim's measure in-process: hurt fixture passes, stub-map as it is fails (100% vs 100%, gain 0).

## Item 1, the dealing gaps closed (c17ed3eda)

- StopKindDef.dealt "entered", MapRules.caseRows and follows, MapState.dealt. Still missing: a count of a kind per
  floor (hard rooms "three an act"): named in the report with what would close it.

## Merge of the trunk (753bfcbe2)

- rows.json conflict: both sides appended; the trunk's rows whole, mine (B5.27-map-made, B5.27-route-matters) after.
- After it, `pnpm typecheck` fails in games/delve/client (table.tsx names the course op `follow`, which delve's T4 r3
  removed): the trunk's own, my diff to games/delve against the trunk is empty.

## The lane's reading (seeds 1-6, new measure, after the hand attribution fix)

- Drive Home pool-fed at every seed (alone 2.01-2.12; hands pooled 2.33-2.65; 9 of 24 to 23 of 96 hands); the four
  spikes self-starting at every seed; Topple dead; Burst rides or dead by its multiplies reading (not filler).
- Old measure on the same tree: seed 1 2.20 arranged, seed 2 1.56 arranged, seed 3 3.61 self-starting.
