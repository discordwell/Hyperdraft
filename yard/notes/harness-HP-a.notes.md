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
