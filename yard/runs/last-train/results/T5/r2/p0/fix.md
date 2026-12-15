# T5 r2 p0 fix: last-train's probes

The lane is `yard-trunk-lanes/last-train/gameplay`, from `720ca058f` (the gate's commit), uncommitted. The gate
(`run/verdicts/T5.json`) blocked on `players.wins-through`: the measuring player won 0 of 200 census runs on Hard. The
census's base arm is the bare starter: no card taken, no shop card bought, no removal. Two faults were the player's
and five were the pack's. Each is mended at its cause, and the measuring player now wins 20 of 200 of those
runs (the census's own arm runner on its 200 dev seeds, from `0`). The gate needs 5 (`measure.least-wins`).

## The gate's blocker: who loses, where, and why

At `720ca058f` the bare starter died at the Hangman Express in 162 of 200 census runs and at the Company Town in the
other 38. The drafting player (its own run policy) died at the same two bosses. Scratch tool `tools/base-arm.ts` (the
census's `playArms` on its base arm, content overrides from the environment) read every probe below.

| Cause | Whose | Evidence | Mend |
|---|---|---|---|
| The shop was priced as if its removal could take Hard's Ear Tag, junk that never leaves, worth about 20 | the player (sim) | The player took the shop on every day off: Study 0 and Rest 0 a run. In the bare arm the shop sells it nothing. | core `removableAt` (fence.ts) is the one removal rule; sim `fenceFeatures` reads it. Bare runs now Study 1.0 and Rest 1.2 a run. |
| The leaf charged each Company Town model its health as fight still to fight | the player (the game's leaf) | At Town health 88 on Hard, 0 of 50 bare runs felled it; at 22, 45 of 50. The search spent its attacks on models the Town replaces at once, each bigger. | `value.ts` `townModels` gives back a model's health charge while its Town stands (promises 18 and 20). At 88: 30 of 42. |
| The hook gave the Hangman 3 Strength a card held | the pack | Engine health 75 to 60 moved nothing (14 of 80); `hangmanStep` 1: 51 of 80 | `hangmanStep` 1 |
| Two models and the shelling put about 30 a turn on the train | the pack | Town health 132 on Hard: no bare run felled it | Town 75 health, shelling 6; models hit 5 |
| Drag piles with no bound | the pack | A hallway Tie Burner (Drag 3 a Torch) killed 18 of 24 bare runs in 16 to 19 turns: every Headbutt coupled, the train stopped, the hand only Braces, and a highball cost a Cinder a car (dev seed 1000059). At Drag 1: 1 death in 50. | Tie Burner Drag 1, health 56, Fire Brand 12; Drovers Drag 1; Devil Drag 1 |
| Act 3's elite and boss gained 2 Strength a move | the pack | Drovers killed 47 of 57 bare runs that took them; the Devil, 187 health on Hard, felled all 49 bare runs that met him by turn 9 | Drovers ramp 1; Devil ramp 1, health 140 |

Every moved number has its row in `run/changes.tsv`, and a dated comment above it in `content/foes.ts` and
`mechanics/train/tuning.ts`. Every fight still ends by the rules: each foe still ramps, and each Town model is 6
health bigger than the last.

## What the measuring player does now

| Arm | Runs won | Act 1 boss | Act 2 boss | Devil |
|---|---|---|---|---|
| Bare starter, census arm (dev 0-199), before | 0 of 200 | 38 | 0 | 0 |
| Bare starter, census arm (dev 0-199), now | 20 of 200 | 111 | 71 | 20 |
| Its own drafting (sim, dev 0-119), now | 25 of 120 (21%) | 81 of 120 | 55 of 80 | 25 of 43 |

Growing the deck about doubles the share of runs won. A drafting run beats each boss more often than a bare one. The
Act 1 boss is won by about two drafting runs in three. A Hangman step of 2 was read too: 14 of 200 bare runs won, and
the Hangman beaten in 61 of 200. I took 1, so the measuring drafter's Act 1 boss is not a coin flip (decision 1).

## The other faults at the gate

- `bold.far-stronger` (advisory), `bold.strength-hidden`: 11% of the starter's damage was credited to no card. The
  train told a car's fire after its acts, so the log's readers put its hits on no card or on the car before it. A
  quiet `firing` (about the card and flatcar) now comes before a car's acts. `words.ts` tells it as nothing, and
  protocol `narrate.ts` prints no line for an event told as the empty string. This also closes ask `T7-early-firing`,
  answered.
- `bold.far-stronger`, `bold.does-the-work` (Headbutt 86% of the starter's damage): open, carried (below).
- `content.counts-explained` (band): open, carried (below).
- `content.dud-census`: untrusted at the gate, since the player won nothing. No card moves on it this round.

## Tests

Each test was red without its fix and is green with it:

- `packages/sim/test/run-policy.test.ts`, "prices no removal of a card the Fence cannot remove: a junk card that
  never leaves is worth nothing to the Fence, one that leaves is". Without the fix it reads 20, not 0.
- `games/last-train/test/value.test.ts`, "while the Company Town stands, a model's health is not the fight's: the
  leaf reads the same with a model hurt or whole, and more with the Town hurt". Without the fix the two leaves are 7.2
  apart.
- `games/last-train/test/firing.test.ts`, "two Headbutts laid at the whistle fire, and the log credits every point
  they take to Headbutt, none to no card". Without the event, 2 points are credited to no card.

The pack's foe table (`test/pack.test.ts`) carries the new numbers with their date.

Runs: `tsc` is clean on the game, core, sim and protocol. The game's suite ran 412 tests. 7 timed out at 60 s and 1 failed
(the pack test's Town data, now mended). The 4 files that timed out pass 51 of 51 with a long timeout. Core, protocol and the
run policy ran 853 tests: 5 timed out, each a protocol truth test on the first game's random encounters with its own
fixed timeout. No assertion failed.

## Open, carried as notes (LN385)

1. `content.counts-explained` (band; LN172, LN174). At the gate it had 8 faults. Heat showed in 20 of 24 fights, and
   its turn-start claim was not seen. Drag showed in 6 of 28. "A card raises free flatcars" was never seen, because no
   plain run holds Cut Loose or Dead Man's Switch. "Models built" was met in 2 fights. The hardest car's damage was
   never made: no run met the Devil. The harness answered `T4-counts-reading` on the trunk after this lane's last
   merge: makers are read with their reader, and a boss's own count declares `CountDef.standsIn`. The lane's core
   lacks `standsIn`, so the next round declares it on `hardest` once the lane holds the trunk. This round's retune
   brings runs to the Town and the Devil, so the next gate reads those counts. Drag's theory: the plain player couples
   few cars, so Drag usually stops nothing. If the band still fails on Drag, read Drag as the cars it stops now
   (`min(Drag, cars coupled)`), on the count and on the screen alike.
2. `bold.far-stronger`, `bold.does-the-work`. Headbutt does 86% of the starter's damage, and the `firing` mark
   credits its coupled hits to it too. The theory: a starter of one attack and one block gives the attack all the
   damage by its make. The check's mend is to give another starter card its share, for example a coupled Brace that
   hits back, or a third starter kind. That is a change to the starter (A3's pool). LN380: no cap.
3. The dud census, the growth measure and the boss reading were read on a player that won nothing. The gate reads
   them again on the content this round changed (LN378): the Hangman's hook, the Town and its models, the Tie
   Burner, the Drovers, the Devil, and the measuring player's code.
4. The game's tests that play runs time out at 60 s on this machine as it ran this round: a game held the foreground,
   and the sims got a fifth of their speed. Run them again alone on a free machine before calling any a failure; with a long timeout every game test passed.

## Decisions

1. `hangmanStep` 1, not 2. At 2, 14 of 200 bare runs won and the Hangman was beaten in 61 of 200. To overrule, set
   `hangmanStep: 2` in `mechanics/train/tuning.ts`. The gate still passes at 2, by the census reading above.
2. The player's two faults are mended in the player (the sim's shop price, the game's leaf), not by a wider beam in
   `players/search.json`. Each was a play a person sees at once (LN90): rest before a boss at half health, and hit the
   Town. A beam five times as wide lost every run too (`lab/player-cause.json`). To overrule, revert `townModels`
   and the `removableAt` guard. The shop fix is the sim's, so it moves every game whose Hard junk never leaves (the
   first game's Hangover too): their measuring player's stamp changes when their lanes take the trunk.
3. The foes move instead of the starter: LN77 keeps the starter weak, and the walls were the bosses' scaling (the
   hook, Drag, a ramp of 2), not their health. To overrule, put the foes back by `run/changes.tsv` and lift the
   starter.

## Late notes

56 rows at my last read, unchanged since the start. Each row's handling is in the result's `late_notes`.

## Done

- Read the gate, the lab, r1's triage and fixer, the wins-through check, the census's arms and the late notes.
- Found two player faults and five pack faults by probes on the census's own arm, each mended with its cause.
- Mended `bold.strength-hidden` at its cause and answered `T7-early-firing`.
- Wrote 3 regression tests, 5 rows of `run/changes.tsv`, and the new numbers in the pack's test.
