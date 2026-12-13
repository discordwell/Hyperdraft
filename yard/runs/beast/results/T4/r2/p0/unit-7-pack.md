# T4 r2 p0 unit-7-pack: the cage's probe pack and the whole game

The lane is `yard-trunk-lanes/harness` (branch `yard/beast/T4`). Every path below is from its root. Nothing is
committed: the integrator commits.

## What I wrote

| Path | What it is |
|---|---|
| `yard/games/beast/content/index.ts` | The pack `beast-probe`: the 53 kinds (`cardDefOf`, unchanged), the junk card Buffering (`hardJunk`, with `says`), `STARTER`, the eight things, the fifteen trophies, unit 8's cases, flags, people and `PLAN`, one act, the economy, `BeastTuning` (`mech: { cage, dare }`), the statuses, the words, Nan's three things as `firstChoice` at `firstFight`, and `rules.mechanics: { defining: cage, risk: dare }`. |
| `yard/games/beast/content/things.ts` | The eight things at `sim.py` `FOES` round 5: nerve as `hp`, `mech.cage` push and class, hits in order, cycling. The guard's second move cuts 2 bars. The Counting Man carries `counts: 1` and no count operation (LN249). |
| `yard/games/beast/content/statuses.ts` | Cornered (`hitBonus`, never ticks), Starstruck (`dealsLess`, `sideEnd`, cap 1), the count (`hitBonus` under `grit`). Notes take their numbers from the tuning. |
| `yard/games/beast/content/relics.ts` | The fifteen trophies: names, words with the tuning's numbers, draft rarities, no passives. `NAN_THREE`. |
| `yard/games/beast/variants/index.ts`, `as-decided.ts` | As decided only. `count-up.ts` deleted. |
| `test/pack.test.ts` | The pack held to `sim.py` and the document; Nan's first choice offered in play under its line; whole text runs on both difficulties through the map; promise 14 played to a shop, its break, and the kept deck caging three moths. |
| `test/game.test.ts` | Tier 0 on the eight fights; the event-fold regression; promise 15 on the pack's case hider; greedy and t2 finish the eight; `mechanic.contract` on the pack and three breaks. |
| `test/pair.test.ts` | Promise 21 on the real pair over fights that take, win and lose dares and clear a room with one open; the L62 plant. |
| `test/plan.test.ts` | New. `plan.counts` (cards, enemies, encounters, relics, archetypes, scalers, growth, promises, forks) equal the pack's. |
| `test/game.soak.test.ts` | Whole runs (t2, greedy policy) on both difficulties; promise 24 on the eight fights under a player that plays every loud card (door pressed, door held) and with the three kept cards alone. |
| `test/variants.test.ts` | As decided only; open and closed forks against `forks.json`; draft numbers played. |
| `test/promises.test.ts`, `test/story.test.ts` | Kept unchanged. Both still hold. |

## Kept from round 1, and why

The economy (prices at a fifth, no tier pay, hand cap 40), the act and its three stand-in leads, round 1's words, and
the test drivers. Each still fits the cage, and nothing in this round's document changes them. The event-fold
regression and the hider regression stay because the cage orders its first hand and reads case hiders, the same
paths round 1's defects were in.

## Checked

- `tsc -p games/beast`: no error in my files.
- With the siblings' modules: `pack`, `pair`, `plan`, `variants` and `story` pass (59 tests across my 7 fast files).
  The soak passes 6 of 6 in 5 s. t2 runs go 7 to 8 fights.
- `pnpm yard check --stage T4 --game beast` in the lane: `content.board-ways`, `content.card-words` (longest 31),
  `content.map-made`, `mechanic.scales`, `mechanic.scales-said` and every advisory pass. `mechanic.contract` and
  `engine.promise-examples` fail (Open, 1 and 2).
- `titles.py`, `belongs.py` and `entries.py check` on every new name. Three round 1 names hit SCP Wiki entry titles
  and are renamed (Decided).
- The break of promise 14 fails on the kept card itself (`toThrow(/put_up_bars/)` in scratch).

## Asks filed (`run/asks.jsonl`, to the harness)

- `T4-hero-lost`: `lostWord` reads `healthLost` for the hero too. A held door reads "You lose 8 nerve." in play.
- `T4-zero-pay`: the map's Ahead line says "Fight, 0 prize money and a card" (`paySays` drops only "0 gold").
- `T4-row-counts`: the text game's enemy row prints "Counted 1" and ignores `Words.statusCounts`.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Starstruck caps at 1 | No cap, the port sets 1 | A second Selfie cannot make it last two moves (promise 25) | Drop `cap` in `statuses.ts` |
| No classic Exposed or Bleeding in the status table | Round 1's stand-ins | `T4-leaf-statuses` is closed; the leaf reads a missing key as 0; greedy and t2 win all eight starter fights | Add them back to `STATUSES` |
| Renamed Ram to Swivel, Ready or Not to Here I Come, Dead Air to Buffering (`beast_buffering`) | Keep round 1's | `titles.py check`: SCP-9809, SCP-1629, SCP-3370; `research.names` gates them at the integration | `things.ts`, `BUFFERING` in `index.ts` |
| The Hall Monitor's Shut the Door is Detention | Keep it | No move of his touches the cage's door, beside the card Slam the Door | `things.ts` |
| `healthLost` "nerve" | Unset | LN229 asks for it; its fault on the hero is the harness's (`T4-hero-lost`) | Drop it from `words` |
| `runWorth` left at 1 | Set it | X4 contract: sized by a person's recorded runs, and the cage has none | `tuning.runWorth` |
| No `oneWay` | `oneWay: "on"` | A map run goes on by its own rule; `content.board-ways` passes | `content.oneWay` |
| `unknownHolds` "a fight"; `opening` "Nan has kept these for sixty years. Take one:"; `hardJunk` "Hard puts it in your deck, and Nan never takes it out." | Other words | Every Unknown room of the probe deals a fight; Nan's own scene line | `words` in `index.ts` |
| Nan's three also stand in the trophy pool | Offered only first | Stores and Hard rooms draw from the whole pool | `relicPool` exclusion, A1 |
| Trophy rarities as drafted | A3's | None read yet | `TROPHIES` |
| Promise 21 is read over the fights a dare deck plays on 8 seeds, together | One fight that shows all four | Dares are used up now, and every member call is checked either way | `fights()` in `pair.test.ts` |

## Late notes

As `late-notes.md` stood at my last read: LN6 to LN256, 109 rows. None came while I worked. The result lists each row.

## Done

- Replaced the pen's pack with the cage's, as the architect's unit 7 gives it.
- Wrote the seven test files. They found three harness defects in the text game, each filed.
- Answered ask `T5-nan-take` (Nan's three as `firstChoice`). The integrator closes it.

## Open, worst first

1. `mechanic.contract` fails `mechanic.cleared` on the pack. The probe fells a room by health 0, which `atZero: "stays"`
   never clears. Unit 6's ask `T4-cleared-stays` names it. `game.test`'s pass test and two probe breaks fail until it is
   answered, or the dare's `cleared` is taken out. Without it the check passes clean.
2. `promises.test` and `engine.promise-examples` wait on units 3 and 6: promises 1, 10 to 13, 19, 20, 22 and 23.
3. The three text asks above.
4. Promise 14's page half (Nan's page says why) is T7's client.
5. `research.names-list` lists `content/fights.ts` `HOST` `{ by: "augie" }`, the first game's hero, in unit 8's path.
