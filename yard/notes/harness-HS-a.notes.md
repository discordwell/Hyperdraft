# harness HS-a, the players: notes

Branch `yard-hs-a`. Owns packages core, sim, players, mechanics, protocol, lock (and the strength files for item 7).
Scratch: `yard-hs-scratch/a/`.

## Plan (the brief's order)

1. The search lays a card anywhere (ask 1, LN90): contract + generic planted check + fixture worked example + docs.
2. A measure says when its player is the cause (ask 1's check, LN86, LN90): types first (pushed), then the reading.
3. The measuring player uses the run's growth (ask 2).
4. A selective drafter and a random drafter (ask 5's player); the lift table's shape agreed with B in the types commit.
5. A stall is not a loss (ask 10).
6. The --card tier fault (ask 11).
7. Lost health names its card (HQ not-built 3).
8. If time: the starter's-work reading for each reward card (HQ not-built 1).

## Progress

- 2026-12-11: read WHY.md, the patches, HQ and HR reports, X4-contract, turn-search, bots, run-policy, harness, lab.
- Item 1 done, 1cafb493d: growUnderBeam factored out of leafValue unchanged; grow-order.ts plants both halves; fixture
  cairn grows in every order. Delve on the trunk already grows by insertion (grownInto): 0 faults; with `grown`
  (rightward, as the owner played) 1 fault, 444 pairs missed. Her Mark's case module has no grow: nothing to prune.

## Item 2 theory, before running (sim:cause, delve, the shipped expert t2 beam 10, ore at the module's price, Hard)

- Runs won: the expert wins 0 to 3 in 100 (WHY: 0 of 500 as built; insertion is on the trunk now, which may lift it a
  little). The wider (beam 50) wins about as few: ore at 1 caps it (WHY: the strong player at ore 1 won 3.0%). So the
  runs-won headline will not move beyond its interval.
- Turns: rows of a 7-card hand on 4 to 6 blocks are thousands of payloads; beam 10 keeps ten a round. I expect 5 to 15%
  of turns beaten by more than 1 HP at beam 50, so the verdict is "player" on the turns reading alone.
- Her Mark (expert, regular): plays and chance nodes, no payload growth. I expect 1 to 4% beaten, partly chance-sample
  noise (a chance play's samples are salted by the plan count, which differs between the two widths).

## Item 2 result (delve, 200 runs): 869 of 7021 turns beaten (12.4%, inside my 5-15%); fights won a run 9.275 to
9.955, +0.680 [+0.447, +0.913]. Where I was wrong: I said the headline would not move; on runs won it may not, but on
fights won the wider player gains, and the worst turns are a narrow beam laying no card where a wider one survives
(a loss plateau: every short row loses, so the beam keeps ties and drops the prefix of the one row that lives).

## Item 3 theory, before running (sim:growth, delve, Hard, the shipped expert, people = the owner's 5 runs)

- The owner: 2 of 5 won (WHY), forge raises (mech) about 16 a run over the five (21, 12, 21, 24, 4), cards taken
  about 7.6. The expert: 0 to 3 won in 100; raises about 5 a run (WHY's 4.74 for the strong player at ore 1); cards
  taken 0 (delve's cards have no face for the run policy). Verdict: player, on both lines.
- With runWorth 3 (the content tuning, the same share the lane's strong player wraps in by hand): raises about 15
  a run; runs won up to a few in 100 at beam 10 (the strong player at beam 60 won 61% and 88.5% with insertion).
  The rate line may still fail at beam 10; the growth line should pass (15 + 0 against half of about 24).

## Item 3 result: as the theory said. Delve's expert 0 of 200, 3.0 forge raises and 0 cards a run against the owner's
2 of 5, 16.4 and 7.6 (I guessed about 5 raises; it was 3). `--tuning runWorth=3` alone changed nothing: delve's course
`value` ignores the new third argument, so the game must pass it through. A scratch delve whose course passes it, at 3:
beam 10, 11 of 200 won, 10.4 raises; beam 60, 18 of 200, 10.7 raises. Still "player": it takes no card (taken 0 against
7.6). Where I was wrong: I expected about 15 raises at 3; the current build (T4 r4) gives about 10.

## Done since (commits): 3fbbf26fd stall, b9363c0ac card tier, 60723f205 growth, b7e5c11ca drafters, c55625db1 lost
health names its card, bde290160 strength --cause and reward work. Typecheck clean but games/delve/client (the trunk's).
Her Mark's sim:cause (20 runs, --every 5) running in the background: output in yard-hs-scratch/a/cause-fd-20.log.

## Finishing (2026-12-11)

- Her Mark's sim:cause on 20 runs (--every 5) ran 80 minutes and exited with an empty log and no JSON (no error
  printed; not run again at that size). The wide search at five times the beam on a game with plays is the cost.
- pnpm game --game four-dollars --workers 2, first pass: 2 of 38 steps failed. (1) harness mechanic-scales and
  scales-said count the herd fixture's module cards: my Prod card in the shared herd.ts made five; moved Prod into
  strength-credit.test.ts (93aaaeb9c). (2) discover no-ids: "Bleeding" in a strength.ts comment; reworded.
- Built besides the items: greedy grows payloads at beam 1 (delve T3-greedy-turn), the leaf reads a missing status as
  0 (beast T4-leaf-statuses), 94b3187ed.
- Trunk merged at 67faad914 (b5dfd577c, the clone of turnState.out).
- Trace gate: first read 40 of 101 changed (row.growth and stats.stalled in the run digest, same results and actions);
  d0907ad6c leaves both out of the digest; then 101 identical. pnpm game four-dollars: 38 of 38 ok.
- Her Mark's sim:cause (20 runs, every 5) did finish (exit 0) after its log file was deleted by me: the JSON read 44 of
  448 beaten (9.8%), runs won 0.70 both ways; worst turns cut at a draw; 195dc59be leaves such turns unjudged.
- Drafter arms on the scratch delve (course passes runWorth, at 3; t2 beam 10; Hard; dev 0 to 199). Theory: none 11 of
  200 (as measured), first offer 0 to 2 (WHY: every first offer collapses the run), random at a half between.
  Result: none 11/200 (10.56 fights, 10.38 raises); first 2/200 (7.82 fights, 7.81 taken, 7.18 raises, 1 stall);
  random 14/200 (9.40 fights, 3.91 taken). Wrong about random: it read as none, not between.
- pnpm game stub, stub-map, stub-frame: ok; harness dryrun suite: 33 of 33.
