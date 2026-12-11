# T4 r1 p0 unit-7-forks: T5's measuring job

The lane is `yard-trunk-lanes/harness` (branch `yard/beast/T4`). Nothing is committed. Every path below is from the
lane's root.

## What I wrote

| Path | What it is |
|---|---|
| `yard/games/beast/players/forks.ts` | The chunk command `forks.json` names. It reads the forks, applies an arm's `sets` (core `applyOverrides`, a path that does not exist refused, a value of another kind refused) and its `size`, builds the fork's population, plays it on `--workers` threads under the worker lock, and writes `{ fork, arm, seeds, n, population, measures, seconds }`. |
| `yard/games/beast/players/decks.ts` | The decks of sim.py and beside.py in the pack's kinds: the starter, the plain deck and each route's at 17 and 24, the dare deck and its control. A route's deck is the plain deck of its size with five finds swapped in place, so decks of one size shuffle alike. Also the plays-everything player (`PlaysEverything`): every card it can play, in hand order, at the loose thing nearest its nerve, then the better door by the reference leaf. |
| `yard/games/beast/players/sizes.ts` | Act sizes (10.5, sim.py `GROWN`): nerve and strain ×3 and ×4, hits ×1.25 and ×1.5 rounded up; fork strain's `size` in bps on top. The Porter is not sized. |
| `yard/games/beast/players/record.ts` | Plays a fight, an act or a whole run through `step` and records each turn: the draw, cards played and kept, the door, the press's pen events (ran, burst, locked, shut, held), the highest class behind the door, days by rattle, forfeits, dare cards played and kept, dares judged and lost, intents shown and hidden, hiders found and acting, and fork hundred-days' tally probe. |
| `yard/games/beast/players/measures.ts` | One pure function per fork over the records, as `forks.json` words each measure. They report and judge nothing. |
| `yard/games/beast/bible/forks.json` | `job` only: `chunkThreadSeconds` 130, `workers` 4. |
| `yard/games/beast/test/forks.test.ts` | 38 tests, under a second: every measure on made-up records; the decks against sim.py; the sizes; the job parsed as T5 reads it; arms applied and bad paths refused; the populations' counts and seed pairing; and fights, an act, a stressed fight and whole runs of the pack played with the greedy player. |

## How each fork is measured

- **hundred-days.** The days deck of 17, eight fights, Act 1, 2 and 3 sizes, reference player. Each turn's end is
  stepped again under the game with the tally off: as given, `hundred` set to a billion, so no door locks; count-up,
  `countUpEvery` set to a billion, so no day-bars. The tally changed the line on a turn when that copy bursts where the
  real one did not, or keeps fewer bars. Reported by act size, beside fights won, bosses and health lost in a won fight.
- **burst.** Five decks of 10 or 17 cards (starter, plain, three routes), an act at Act 1's size with health and run
  state carried, reference and greedy. Reported: acts cleared, health left, the gap, and fights that burst twice running.
- **strain.** Each deck faces the act it would meet next: the starter at Act 1 (the baseline), the 17-card decks at
  Act 2, the 24-card decks at Act 3. Reference and plays-everything play the eight fights; greedy and plays-everything
  play the act. Reported: kept in hand, acts cleared by the two cheap players, wins and turns by size, and the plain
  deck against each route deck on the same shuffles.
- **rattle.** Five decks, eight fights, Act 1 and Act 2 sizes. Reported: the door held of the turns the pen holds
  someone (a burst counts as neither held nor shut), split by the highest class, deck and size; the spread between
  classes; and days by rattle a fight.
- **dare.** Whole runs on the Site's plan, the dare deck against its control, reference player and its run policy.
  Reported: dare cards played (by card and by turn), dares won, forfeits a fight (with owed forfeits that land as the
  next fight starts), prize money gained, what the hatch took, and the end health and cards against the control.
- **megaphone.** The Hype and pot decks of 17, eight fights, Act 2's size: bursts and wins. The route reading uses
  discover's own `shaped`, `playOut` and `readingOf` on the same fights: rooms refill, the Beast's health is multiplied
  by the stress, play stops at the late window's end, and the result is read against the plain 17-card deck's early
  window, with a 90% interval.
- **hidden.** The cases that hold a hider. A hider is found the turn a card is first aimed at it. It acts the first
  turn it runs in the things' turn, read from a dry run.

## Timing

Each of the 19 arms ran one chunk at one dev seed on one thread, 89.6 s in all, about 4.7 s a chunk. Two forks also
ran at 20 seeds on 4 threads: strain took 64.5 s wall and dare 50.7 s. Under the machine's load that is about 1.35
times the one-seed sum. So `chunkThreadSeconds` is 130 (4.7 × 20 × 1.35 = 127). `pnpm yard job T5 --game beast --bill`
prints 0.7 thread-hours and about 0.2 h of wall time. A chunk gives the same measures on 1 thread and on 3 (rattle/flat,
2 seeds). Outputs are in my scratch folder
(`yard-trunk-lanes/beast/scratch/T4/r1/p0/unit-7-forks/*.json`).

`pnpm yard check --stage T4 --game beast` in the lane passes all five gates at the end of this seat (with the siblings'
work as it stood).

## Regression tests

- **A stressed fight of the route reading.** The fight's player searched the game without the stress shape. That game
  has no refill waves, so the first room it cleared threw "no wave 0". The test passes the fix and fails without it.
- **A forfeit owed between fights.** It lands as the next fight starts, outside any turn's end, and was not counted. The
  test passes the fix and fails without it.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| An act follows sim.py `ACT`: moths, chairs, drain, guards, drains, eyes, a rest, the boss. The Hall Monitor's fight is left out. | All eight fights | 14.1 ("seven of them in order... a rest of three tenths before the boss"); the synthesis's act readings are sim.py's | `ACT_ORDER` in players/forks.ts |
| The rest before the boss heals the content's `economy.restHeal` (3000 bps, sim.py's 0.3) | A constant in the runner | The pack's Rest room heals that much | `playUnit`'s act case |
| Strain: each deck faces the act it would meet next (17 at Act 2, 24 at Act 3, the starter at Act 1 as the line) | Every deck at both sizes, as the population line lists | The measure: "with the deck an act leaves (seventeen cards against Act 2's things, twenty-four against Act 3's)"; half the cost | `SIZES_BY_DECK` |
| Strain's acts are played by greedy and plays-everything only | The reference player too | The measure compares those two; the reference's acts are fork burst's | `POPULATIONS.strain.units` |
| A card is "kept" when it is still in hand at the turn's end and has a legal play | Any card left in hand (sim.py) | Core's `aimable` refuses a thing at its nerve, so an aimed card can be left with nowhere to go; the player did not choose to keep it | `keptTurn`, `TurnRecord.kept` |
| "The tally changed the line" is read by stepping each turn's end again with the tally off | Reading bars against the push | The press emits no bars-against-push number; the copy reads the rule as the pen plays it | `tallyOff`, `TallyProbe` |
| The route reading is discover's measure, against the plain deck of 17's early window | The synthesis stand-in's work (Fright landed plus strain shut in) | forks.json: "as the routes measure reads it"; ask T3-routes-size's own-size base | `routeReading` |
| Arms are applied as content paths by core `applyOverrides`, with a kind check | `applyTuning` (a variant file) | Fork rattle's arms set a record, which `tuningFaults` refuses | `applySets` |
| Seeds pair by deck size: same seed, case and size means same shuffles, whatever the arm, player or act size | Pairing by deck name | Plain and route decks of one size then differ only in what the swapped slots hold | `fightSeed`, `pairOf` |
| A hider is read from its thing's `hides` or from its case's list. "Found" means a card was aimed at it. | The pen's own `found` | The map writes hiders on the case, the pen reads them on the thing (Open 1); the measure's words are "a card aimed at them" | `hidersIn`, `decide` |
| `job.workers` 4 | 1 | A chunk splits its units over threads with the same result; 4 of the machine's 8 slots | `bible/forks.json` `job.workers` |

## Late notes

As `late-notes.md` stood at my last read, it held LN6 to LN40. No row came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN6 | not mine | T1's. |
| LN7 | taken | Fork hundred-days measures both arms and changes no number. The tally's share is shown beside fights won, bosses and health lost for each arm, so the owner can pick at stop 1. |
| LN8 | not mine | The story's. |
| LN9 | not mine | T1's. |
| LN10 | not mine | The cards' names are the architect's and A3's. I add no player-visible word. |
| LN11 | not mine | The story's. |
| LN12 | taken | My files add no content key and no player-visible word. The runner's deck names are not content. |
| LN13 | not mine | T3's. Fork megaphone's route reading uses discover's own measure. |
| LN14 | not mine | The words unit's `scales`. |
| LN15 | not mine | T2's. |
| LN16 | not mine | T6's. Every scratch file of mine is in my seat's own folder. |
| LN17 | not mine | T6's. |
| LN18 | not mine | T2's. |
| LN19 | not mine | T2's. |
| LN20 | not mine | The harness's. |
| LN21 | taken | Fork dare plays whole runs on the Site's plan, the content's `map`, through core `newRun` and the reference player's run policy. |
| LN22 | not mine | T6's. |
| LN23 | not mine | T6's. |
| LN24 | not mine | The words unit's `doorName`. |
| LN25 | not mine | T6's. |
| LN26 | not mine | T7's. |
| LN27 | not mine | T7's. |
| LN28 | not mine | T7's. |
| LN29 | not mine | T7's. |
| LN30 | not mine | A3's. |
| LN31 | not mine | T3's round 2. |
| LN32 | not mine | T3's round 3. Its readings are what fork strain's populations repeat on the engine. |
| LN33 | not mine | The map unit's. |
| LN34 | not mine | T7's. |
| LN35 | not mine | Withdrawn by LN36. |
| LN36 | not mine | The press and pen units'. |
| LN37 | not mine | T5's. The job supplies the plays-everything player and the plain deck against each route deck of its size, but the findings are T5's rounds. |
| LN38 | not mine | The pen unit's `value`. The reference player reads it at its leaf. |
| LN39 | not mine | The map unit's. |
| LN40 | not mine | T7's. |

## Done

- Wrote the runner, the decks and the plays-everything player, the act sizes, the recorder, the measures, the job's
  cost and the tests.
- Ran every arm's chunk at one dev seed, and strain and dare at 20. Checked that a chunk's measures do not depend on its
  thread count. Printed the job's bill.
- `tsc -p games/beast` is green. `test/forks.test.ts` passes 38 tests in under a second. The T4 gate passes in the lane.

## Open, worst first

1. **Fork hidden finds no hidden intent.** The pen hides a thing only by its own data (`ThingData.hides`; pen/index.ts
   `intentHidden` and `aimed`). The map marks its hiders on the case (`content/fights.ts`, `mech.pen.hides`, a list of
   enemy ids). None of the eight things carries `hides`, so nothing hides in play. At dev seed 0 the coat rack and the
   crates show 0 hidden intents. Promise 14 and fork hidden need one place for it: types.ts puts it on the thing. This is
   for the integrator. The runner already reads either place.

Readings for T5, not defects:

- **The plays-everything player is kinder than sim.py's.** Core refuses to aim a card at a thing at its nerve
  (architect, open item 2), so this player can never overshoot with an aimed scare. At 20 dev seeds it wins 26% of
  Act 1's fights with the starter. The synthesis's player won 5.3%. It still clears no act.
- **The route reading has a different base from the synthesis.** The harness's measure counts health lost only.
  The synthesis's stand-in also counted strain shut in. At one dev seed, Hype's late window reads 0.70 of the plain
  deck of 17's early window, with a 90% interval of 0.52 to 0.88. The stand-in read 2.05.
