# HG-B notes: the shell, the template and the contract

Running log. The report is `harness-HG-b.md`.

## Start, 2026-12-09

- Branch `yard-hg-b`, cut from `origin/yard-hf` at `a31eba243`; origin/yard-trunk `c80f80a88` is already in it.
- Read: worker.md, poteto-mode SKILL.md, harness-HF.md, harness-X4c.md, harness-X4c-check.md, delve's open asks to
  harness, and T7 r1 p0's verifier, fixer and integrator reports (read-only, in yard-trunk).
- Items: 1 card-name-ink, 2 unread-chip, 3 plate-guard, 4 template-beats, 5 mech-about, 6 forecast-member,
  7 contract-members + found-tier, 8 chassis-text (+ X4c nit and gate-reach gap), 9 wiki-hint.

## Core and the contract (items 5, 6, 7, 8's gate reach)

- `a5ae7b685`: mech event `about` (core events.ts, mechanic.ts `MechAbout`, `emitMech(..., say?, about?)`); an event
  given none is logged as before (no key). `EndTurnPayloads.forecast` + `PayloadFire`; runner `payloadForecast(es, p)` in
  engine/forecast.ts (public copy: cloneState + redrawPiles(SCREEN_SEED), log off; null when `problem` refuses;
  undefined with no member). The core already had `forecastTurn` (the enemy turn's), hence the other name. Fixture's
  cairn: `workStack` shared by turnEnd and forecast; HG 1, HG 2 in contract.test.ts.
- `9dbe9ac82`: gate holds (notFunctions: hitWords, run.carried, endTurn.read/forecast; hit-words, words.eliteLead,
  hub-offer words, carried, read round trip via protocol parseCommand, forecast shape/twice); fifth walk `loudly`;
  `clearedFault` at each leaf. HG 3 (run layer + found tier + why) on the fixture. X4-contract.md "What HG added".
- Plants (`notes/hg-b-tools/plants.py`, plants.json): 20 so far, 19 caught; the loud walk is GREEN on the fixture (its
  random walks already reach the echo's owed at the leaf).
- Gate reach on delve (`notes/hg-b-tools/gate-delve.ts`, COUNT_ONLY=1 counts the noise say's calls with something told
  or owed over the whole probe): base probe 11 of 631; no loud walk 20 of 681; no leaf fell 15 of 640; HG 27 of 694. The
  planted say (writes course state only while told/owed) fails L62 at every variant on today's delve, which reaches a
  told state at the base too (the X4c check measured 0 of 103 on X4c's delve, before delve's T5). delve passes the gate
  as it stands with the new holds.
- Baseline text digest for the first game, base a31eba243 in scratchpad/base (git archive + node_modules links),
  running in background as pid 64637 (zsh wrapper), started 10:40.

## The chassis's text, the wiki, the shell (items 8, 9, 1 to 4)

- `11e59fbc7` (item 8): `Mechanic.coming` + `mechComing`; fightThrough carries `coming` only when > 0; text "Beat the N
  standing to win the fight before the one told comes in." Words: `actorLead` ("kind" noir / "name" chassis),
  `totals` ("brackets" noir / "to" chassis), `hesitates` (absent = noir's). noir's words state actorLead/totals (its
  text unchanged). unusedParts adds "scene" when no case's Scene has a pattern (noir: 21 of 65 act; delve 0 of 20).
  Raised card with a tier word: "X is raised to <word>." A hit a module takes whole: "you take nothing of 4: ..., 0 off
  your HP." (kept "N off your HP" so delve's probes-r2 F5 regex still matches). mend text capped by the one target's
  missing HP. HG 4 tests; gate holds `coming`.
- delve's text sample at the head (x4c typed.ts, runs 1,2, fights 1,8,13,20) before item 8: "The last of them are in"
  61 lines, "X: X n has" 18, "Guard (N)" 20, "Scene: ... does nothing" 110, "Flags set: none" 159 (players' package),
  "Exhausted:" 220, "intends Hesitate" 4, "is upgraded" 8.
- `7abaeae6a` (item 9): wiki CaseFacts.hint = caseHint (null: no Hint row); examples' elite tag by Words.eliteLead
  (the first game's red pencil ring kept). hints.test.ts.
- `f2cb36093`, `635db4c29` (items 1 to 4). Item 1 measured in Chromium: Rockwell's fontBoundingBoxAscent is rounded
  (7 at 11 px, 10 at 14/15, 12 at 18) and its caps' ink rises 0.75 em; Chrome floors the half-leading, so at line
  height 1 the ink stood 0.5 to 1.5 px above the line box at every size 11 to 18, and at 1.15 still up to 1.23 px (11
  px). The walker's formula (rect top + rounded ascent - ink ascent) matched pixel scans within 0.3 px. Fix: line box
  1.15 + room 0.15 em above and below inside the clipping box; the last step holds three lines. The ink check found a
  real pre-existing cut on the stub ("Scaffold Brace", Study and Fence, third line hidden); fixed; `pnpm gfx --game
  stub` green, 0 runs cut.
- Scratchpad dirs are shared with other sessions: my `base` snapshot vanished mid-unit. Later dirs are `hgb-*`.
- First game: text digest (x4c text-shard, item 1063010 skipped) at 11e59fbc7 equals the base a31eba243, 100 items
  (base 18m45s, head 20m10s, 1 worker each). Wiki built at base and head: 365 files, byte for byte the same.

## The end

- Merged origin/yard-hf (`5454f8c97`) and origin/yard-trunk (`7be0fcdf0`) at `dca1d341e`: clean; they brought the HF
  check's report and a resize fix in packages/shell/gfx/resize.ts and loops/resize.ts, nothing of mine.
- `pnpm typecheck` clean. Shell 235, harness 228, screen 142, ink.spec 3.
- Trace (x4c trace-shard, one process, at the 11e59fbc7 snapshot): 100 same, 0 differ, 1063010 not recorded.
- `pnpm game --game four-dollars --workers 2`: first run 37 of 38 (art check tests read LFS pointers); after
  `git lfs pull --include="art-runs/yard-noir/review/b-quiet/img/**"` the art check passes (47) and a second whole run
  is ok in 252.1 s (fast tests 4003, harness 228, screen 142, briefs 68, wiki 360 pages, ledger ok).
- A one-worker run of core/protocol/contract/players/wiki/probe/mechanics/discover/delve tests sat over 20 minutes in a
  discover test; I stopped it (my own pid) as `pnpm game`'s fast tests cover those packages.
- Plants: 49, 48 caught; the loud walk green on the fixture (named).
