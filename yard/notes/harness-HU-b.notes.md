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
