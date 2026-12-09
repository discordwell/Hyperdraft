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
