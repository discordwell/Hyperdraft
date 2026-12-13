# Harness unit HU, builder B: progress log

Goal: hold a game's content and rules at the earliest stage that can mend them, so the screen stage never meets a
content fault first; a day with one way goes on; the golden rule on a game with no map; long fights from recorded
runs; untrusted numbers where nobody wins; the open asks in B's files.

## Log

- 2026-12-11: started. Read worker.md, poteto-mode SKILL.md, harness-HT.md, harness-HT-check.md.

## Probe 1 (before any change): one way on a board (scratch tools/oneway.ts, greedy with health topped up)

Theory: the first game meets a forced day with one way (a midpoint lead of one case) on runs that reach day 11.
Read, 4 seeds x 2 difficulties each:
- four-dollars: 232 boards, 46 offer one way (41 of them beside days off), 5 one way and nothing else, all 5 forced
  (rule 120 twice, rule 132 three times). So the first game's forced days DO reach a one-way board: a core change that
  goes straight on for every game moves its trace. The rule must be the game's to state, absent = the page (its play).
- stub: 32 boards, 16 one way and nothing else, none forced (walkBeat alone / one lead and no day off).
- delve: 66 boards, 16 one way, 15 forced, 0 alone (the forge's raises always listed beside).
- stub-map, beast: the map path already goes straight on (days.ts startDay, no hub offers).
Right on the first game; I did not expect the stub's 16 unforced ones.

## Plan

1. Item 2 first (core): Content.oneWay "on" (absent: the page), startDay goes straight on, event `wentOn`.
2. Item 1: fights.harder-pays at T5; content.board-ways (engine walk: a board with one way and nothing else; a harder
   way never offered beside a plain one); content.card-words (T7-card-words-budget); harder-way names them.
3. Item 3: RunView.ahead for a lead-board run; map-shows-ahead reads a declared ahead; examined 0 on a game that
   travels fails; scene-shown on an act's end.
4. Item 4: fight-ends reads recorded runs (runlogs, lookers' runs). FightOut.cut.
5. Item 5: untrusted where nobody wins; growth as a check.
6. Item 6: asks.

## Item 1: the history (theory, then the run)

Theory: on delve's content before T7 r10 (trunk 7c811562e^, identical in content and mechanics to T5 r10's end,
385dee731), fights.harder-pays fails the Ice Cave and the Thing in the Lake (the premise's P2: no word for either) and
content.board-ways fails one way on forced days, rules 120 and 132 (P3).
Read (scratch tools/t5-replay.ts, the content copied to games/zdelve-r9, untracked, removed after):
- fights.harder-pays: fail, 3 of 3 elites, the Shield-bearer too (it out-pays 1 of 4 plain fights: A Mender at the
  Wall also hands out a named thing). Wrong on the third.
- content.board-ways: fail, 222 boards of 20 walked runs: 7 one-way days by rule 120 (first: regular run 4, act 1 day
  5, Bear in the Hill), 4 by rule 132 (hard run 7, act 1 day 4, the Ice Cave). Right.
First walk (fights by greedy at full foe health) read 86 boards: runs stalled in fights before the cap. The walk now
sets every foe to 1 health, as the premise's P3 did.

## Progress, 2026-12-11 evening

Committed: 26af19550 + f332d9583 (item 2, core straight on; leadGone.straightOn, no new event kind: the first game's
client tables every event kind), 40c195467 (item 1: board-ways, harder-pays at T5, harder-way names them),
0a4601119 (card-words, map kind word), 1173473b8 (item 3: AheadView, map-shows-ahead on the lead board, act seams).

Readings so far (theory first, then the run):
- content.board-ways. Theory: noir fails one-way (forced days), delve fails one-way, beast passes (map), stub fails
  both, stub-map passes. Read: noir fail (80 lone boards of 580: 57 by rule 120, 23 by 132), delve fail (4 of 222),
  beast pass (316 map choices, 27 harder beside plain), stub fail both, stub-map pass. Right; beast first walked to
  no board (greedy cannot finish its fights), so a map is read from its maps.
- fights.harder-pays today: noir pass 9/9, delve pass 3/3 (its ore, Mechanic.pays), beast pass 3/3, stub-map pass.
- content.card-words. Theory: noir and beast pass, delve fails about a dozen cards. Read: noir 21, beast 25, delve
  fails 6 cards (24 faces), Raise the Fold 140. Wrong on the count.
- content.act-seams: noir pass (2 seams shown), delve fail (2 seams bare), beast one act (nothing yet).
- The first game's board (v1 facts in yard-her-acts' cache, read only): "Day 5 of 12", each lead pinned on the map of
  districts with its words; no boss by name, no day the midpoint must be followed by. Under the rule it fails
  screen.ahead-undeclared (its own client declares nothing).

## Progress, later

Committed: bb9e3f371 (item 5: nobodyWins, players.wins-through, sim:growth same build, players.growth-use),
c17cf3b7d (item 6 core asks: HERO, JunkCardDef.says, EndTurnPayloads.name(fight), map cold open dealt first),
9717a1862 (T4-owed-line: carried told the fight), and item 4 (fight-ends reads recorded runs; FightOut.cut).
- The sound census fixture had every arm lose (base 10, a win at 12 or more): under the new rule it read untrusted.
  Raised to 12 (the starter wins about half); the 28 census and growth tests pass as before.
- T4-map-act-leads not built: ActDef's midpoint, elites and street are read by the wiki, the story lint, the scaffold's
  client, tools/words and delve's client and record; an optional field breaks other builders' typechecks.
- Cell Nine reading running (scratch tools/cell-nine.ts, 1 slot); the trace gate waits for it (2 workers at most).

## Readings, the long ones

- Cell Nine (theory: fails as the game's, named by the looker's walk): the walk run-hard-1001515 by the expert, HT's
  fence (10), one slot, 2,783 s: 7 fights, Cell Nine its fight 7, both players still going at turn 100, the board at
  turn 84 the board at turn 82; the gate's fault names the walk. Right.
- The probe's risk walks on beast (theory: they take dares where the old walks took none): plain greedy 0 dare cards
  played; with the dare cards in the deck, greedy 7 taken, 2 lost; the empty payload each turn 4 taken, 3 lost, 2
  forfeits landed; pen bursts 3. A throw planted in the dare's card op: passed before, fails now. The planted leaky
  progress (beast's it.fails for T4-probe-held) still passes: bursts are reached, a held pen read across one is not.
- The trunk moved while I worked (delve's A1 began; BRIEF 5.30; ledger rows LN135 to LN142): merged 04de54fec, rows.json
  auto-merged, ledger check ok.
- Suites after the merge: typecheck 37 clean; harness/test 511 (one red: probe-risk read a live game; rewritten on the
  fixture, 43 green with live-games and mechanic-contract); screen 241; dry run 38; my packages 1318.
- T3-wave-leaf built with a switch (tuning roomWaves): first try of its test read 0 (the root context's due overrode
  the leaf's), then 38 against my hand count of 32 (the wave's health was not 14 + 26); the test reads the content now.

## Finish

- Trace gate: 101 items, 0 differ, identical (1 worker, 4,048 s). pnpm game four-dollars ok (472 s), stub ok, stub-map
  ok. Merged the trunk twice (04de54fec, 0125c1249); typecheck 37 clean after both; delve's client tests 372 green on
  this core. Report: yard/notes/harness-HU-b.md.
