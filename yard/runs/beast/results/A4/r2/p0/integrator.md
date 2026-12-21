# A4 r2 p0, the integrator: the fix seat's work joined

This band round had one unit, the fix seat's. It is committed in the lane. The loop found a type error in one of its tests, which this seat mended and committed separately. At the head (7fa39182c), `pnpm game --game beast` is green, and every gate and every band of the stage passes, the two bands the last gate failed included. Every whole run of the random and greedy players ends, on both settings. Two advisories still fail, and each waits on an ask to the harness.

## Checkpoints

| Commit | Unit | What |
|---|---|---|
| cff71ecab | the fix seat: the share reading and two count sentences | `yard/packages/sim/src/share.ts` reads a trophy that acts as a count rises, and reads a card with the run's trophies held and set aside; `yard/packages/sim/test/share-trophies.test.ts` (new); Used up's sentence and claims (`yard/games/beast/mechanics/cage/ops/giveaway.ts`); On Camera's claims (`yard/games/beast/mechanics/cage/ops/show.ts`); their tests in `yard/games/beast/test/pool/` |
| 7fa39182c | the Spool test's count claims a source the type holds | `yard/packages/sim/test/share-trophies.test.ts`: the fixture count claimed `raisedBy: ["relic"]`, and `CountSource` is `"card" \| "turn"` |

## The loop

`pnpm game --game beast` at cff71ecab: 41 of 42 steps green, in 1278 s, beside another game's loop. Every step that timed out under that load passed when the loop ran it again alone. The audio test that A4 r1 left red (`yard/games/beast/audio/audio.test.ts`, ask A4-audio-bosses) is green now: 22 of 22.

The one red step was this round's:

```
---- tsc tsconfig.test.json failed: node_modules/.bin/tsc -p tsconfig.test.json
packages/sim/test/share-trophies.test.ts(96,26): error TS2322: Type '"relic"' is not assignable to type 'CountSource'.
```

The Spool fixture's count now says `raisedBy: ["turn"]`. The share probe never reads a count's claims, so the test's meaning is unchanged (7fa39182c).

`pnpm game --game beast` at 7fa39182c: **ok in 1557 s**, 42 of 42 steps. Five steps timed out under the machine's load and passed when the loop ran them again alone: the fast tests' `runlog-read.test.ts`, the harness tests, intake, the screen check tests and the story check tests.

## Whole runs

`node packages/sim/bin/sim-runs.ts --game beast --bot <bot> --runs 40 --seeds dev [--hard] --workers 4`, at 7fa39182c. Every run ended. None was capped.

| Player | Setting | Won | Ended in Act 1 / 2 / 3 | Reached a boss |
|---|---|---|---|---|
| random | Regular | 0 of 40 | 40 / 0 / 0 | 0 |
| random | Hard | 0 of 40 | 40 / 0 / 0 | 0 |
| greedy | Regular | 0 of 40 | 3 / 33 / 4 | 39 |
| greedy | Hard | 0 of 40 | 15 / 25 / 0 | 36 |

The Director (`beast_a2_boss`) killed 82% of the greedy runs that fought her on Regular and all 9 on Hard. As at r1, no tested player wins a run. That is A6's tuning (L92).

## The gate

`pnpm yard check --stage A4 --game beast` ran the stage's 33 checks in the lane at 7fa39182c. It made the boss reading, the player-cause reading and the fight-ends reading fresh. Every gate and every band passes:

| Class | Checks |
|---|---|
| gate, pass | `content.act-seams` (2), `content.board-ways` (876), `content.map-made` (1500 maps), `content.owner-numbers`, `engine.player-text-words` (902), `fights.boss-acts` (3), `fights.every-fight-ends` (3739 fights), `fights.harder-pays` (9), `story.dates-agree`, `story.no-text-says-no-effect` (2066), `story.pieces-read-as-intended` (137), `story.spine-must` (27) |
| band, pass | `content.boss-threatens` (12), `content.core-share` (122), `content.count-twice` (15), `content.counts-explained` (15), `fights.safe-wait` (170) |
| advisory, pass | `content.rare-pity`, `content.summons-census`, `fights.first-turn`, `research.entries-list`, `research.names-list`, `story.boss-reason-felt`, `story.cast-wants`, `story.collectible`, `story.hook-object`, `story.optional-step-pays`, `story.refrains`, `story.turn-on-spine`, `story.turn-teased`, `story.villain-graph` |
| advisory, fail | `story.seams`, `words.cold-read-list` |

The two bands the last gate failed now pass on the fix seat's work:

- `content.core-share`: Used up has 3 trophies of 58, all 3 making or spending it (it had 1). Its strict share is 32 of 122 card kinds.
- `content.counts-explained`: all 15 counts pass, Hype, On Camera and Used up among them.

What else the readings say:

- `fights.every-fight-ends`: 200 Hard runs of the strongest player, 3739 fights. None cannot end, 34 end slowly, and 3 are the player's. The first-time player's 30 runs, each played on from its second turn by the strongest player and one five times as wide: 0 soft locks.
- `fights.safe-wait`: waiting 4 turns costs health in every tier: 20.0 in the middle normal fight, 18.0 in the middle elite fight, 90.0 in the middle boss fight.
- `run.client-suite` is a stage-gate step, not a `yard check` check. In `pnpm game`, the client's typecheck is clean and its suite is 461 of 461 green.

The two advisories that fail:

- `story.seams`: the same 6 entries as at r1. Each seam "starts with no safe place before its first case", and each next act's first two rooms read as "a forced fight between act N's boss and the next safe place". The check passes the content reader no safe place. The bible's seams name one, the Beast's own block, after the heal and the opening. This waits on ask A4-seams-safe (to harness).
- `words.cold-read-list`: nothing examined, because there are no frame facts for beast. The lane's Playwright (1.65) wants Chromium build 1254, and the machine has build 1260. This waits on ask A4-gate-browser (to harness). Installing a browser is machine set-up, so this seat did not do it.

The verdicts are in the game's scratch (`checks/beast/verdicts/A4.json`). The run's gate verdicts, `run/verdicts/A4.json`, are the stage end's to write.

## Asks

- No ask was filed or answered by this seat. The fix seat marked G2-hype-says answered.
- A4-audio-bosses (to graphics) is still open on the ledger, and its test is green now. Graphics can close it.
- A4-seams-safe and A4-gate-browser (to harness) are still open. They hold the two advisories `story.seams` and `words.cold-read-list`.

## The art handoff

No card, trophy, foe or place was added, renamed or dropped this round, so the handoff was not run again. `run/art-handoff.md` stands as A4 r1 left it.

## Tests added or changed for defects

- `yard/packages/sim/test/share-trophies.test.ts` (the fix seat's, typed by this seat): four tests on the share probe's reading of trophies and cards.
- `yard/games/beast/test/pool/giveaway.test.ts`: Used up's sentence claims what taking it away shows.
- `yard/games/beast/test/pool/show.test.ts`: On Camera's claims, and one test for each claimed move.

## Decisions

- The Spool fixture's count claims `"turn"`, not a new `"relic"` source in core's `CountSource`. The count stands in a test only, and nothing reads its claims. To overrule it, add `"relic"` to `CountSource` (`yard/packages/core/src/mechanic.ts`) and teach `sim/src/counts.ts` to tell a trophy's raise from a turn's.

## Open

1. No tested player wins a run (worst 3). The greedy player reaches the Director in most runs, and she kills 82% of them on Regular. This is A6's tuning (L92), as at r1.
2. `story.seams` (advisory) reads no safe place at either seam (ask A4-seams-safe, to harness).
3. `words.cold-read-list` (advisory) examined nothing: the gate's browser build is missing (ask A4-gate-browser, to harness).
4. The optional steps are still not built (A1-optional-steps, declined to this lane at r1). This is as A4 r1 left it.

## Left

- Tuning the Director and the front gate so a strong player can win (A6).
- A1-optional-steps: the judge, the page's line, the pay and the bots' use.
- The art: three kept figures move to the pool's ids, and the client's stand-ins for the new things (graphics, A4-act1-cast and A4-act3-cast).
- A4-audio-bosses: the test is green. The ask is still open on the ledger for graphics to close.
