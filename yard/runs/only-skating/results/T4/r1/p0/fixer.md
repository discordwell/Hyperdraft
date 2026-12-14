# T4 r1 p0 fixer: the verifier's 22 findings, fixed or placed

The lane is `yard-trunk-lanes/only-skating/gameplay`, from `eeee640f0`, uncommitted (the stage's end commits).
Paths below are under `yard/games/only-skating/` unless they start with `yard/` or `docs/`. Scratch: this seat's folder
(`pnpm yard stage scratch T4 --game only-skating --round r1 --part p0 --seat fixer`): `probes/`, `mutate.py`,
`breaks.py`, `breaks/`, `soak.log`, `sweep.log`.

## Result

- Gate, in the lane on the changed tree: 10 of 10 pass.
- The game's fast tests: 27 files, 442 pass and 1 skipped (the offer sweep), from 26 files and 420. Core's map and hub tests pass, and so do the
  fast tests of core, stub-map, beast, delve, the wiki, sim and protocol (one sim test timed out under a load of 48 and
  passed alone). `tsc` is clean for core, sim, protocol, wiki, discover, players, client, shell, the game and the tests.
- `test/game.soak.test.ts`: 10 of 10 on two workers. Promise 29's offer sweep (both players, all acts together) passes.
- 29 breaks of the changed code, each run against the game's tests (and core's for a core break): every one is caught
  (`breaks.py`, `mutate.py`; the verifier's 19 survivors among them, by its ids).

## What changed, by finding

| # | Fix | Regression test |
|---|---|---|
| 1 | Core `MapRules.once` (opt-in): a stop bound as the map is made takes a case no road to it holds, and `mapFaults` names a road that meets one twice, so `makeMap` tries again. `dealOnEntry` deals no case the road has met (dealt or bound on a stop taken) nor holds ahead while one fits. `content/map.ts` sets `once`. Roads that meet a fight twice: 49.7% to 0.8% (dev seeds 1 to 200, every road of every act); the rest is where the act's pieces at that row run out. beast, delve and stub-map make the same maps as before. | `test/map.test.ts` "meets each fight once on a road"; `yard/packages/core/test/run/map.test.ts` "MapRules.once" (3) |
| 2 | Not fixed in the weighing; see Open 1. Measured and written on the page (2.5). | none |
| 3 | Test only: Speed's energy without the gift and with its Bailiff standing. | `test/edges.test.ts` "promise 15: Speed's energy comes with the gift alone" |
| 4 | Test only: penance and Shrine Nose across two turns. | edges "promise 30: the Sisters' penance counts the tricks of the turn just ended" |
| 5 | Promise 22's debt half: a Bailiff standing, Winded every turn, an empty energy every turn, each played out. | `test/foes.test.ts` "promise 22: each driven state of the debt" |
| 6 | Owe It and Cracked Deck count every gift held, a gift whose Bailiff stands among them (`landing.ts` `giftsYouHold`), as their words and the page say. | edges "Owe It and Cracked Deck count every gift she holds" |
| 7 | Test only: Everybody Falls with a bail. | edges "Everybody Falls reads a bail of this fight" |
| 8 | Test only: a felled Wright gives the trick back mid-fight. | edges "a Wright felled mid-fight gives back the trick he seized" |
| 9 | Test only: Scout across turns. | edges "promise 27: a Scout last turn does not make this turn's first Scout take all three" |
| 10 | Test only: the Owing reads this turn's landings; a landing stopped by a standing foe reaches no one past it. | edges "the Owing's push reads this turn's landings only" |
| 11 | Test only: a Bailiff who comes in while the line rides wears its Ridden (the chip; the intents already count the ride). | edges "promise 8: a Bailiff who comes in at her turn's start" |
| 12 | Tests only: a hit equal to Block does not bail; the net takes a line of exactly its mark. | edges "promise 9: a hit equal to the Block"; "the net falls on a riding line of exactly its mark" |
| 13 | Test only: three rides, then a landing of all four tricks. | edges "promise 8: a line rides three turns" |
| 14 | Tests only: every order of four spin tricks winds and adds what their words say; a polish that empties the line takes its Ridden for the rest of their turn. | edges "promise 3, the words' half"; "a polish that takes the last trick" |
| 15 | Test only: Bailiff's Receipt. | edges "Bailiff's Receipt brings a Bailiff in at half his health" |
| 16 | Tests pin the prices from above: an open line is worth less than the same line landed; a free gift is worth something; no boss is counted while standing on it; a second gift is weighed with the first owed. | edges "an open line is worth less at the leaf"; "a gift a 720 let off is worth what it saves"; `test/weigh.test.ts` (W05 in "prices the health ahead", W11 in "takes a second gift") |
| 17 | Kept as built; see Decided. | none |
| 18 | A landing on a felled grabber carries what is left to the next foe (promise 6, rule `line.landing`); she still names only the grabber. `line.marks` says so. `test/landing.test.ts` and `test/observe.test.ts` held the old rule and now hold this one. | edges "promise 6: a landing that fells the foe who grabbed her carries what is left on" |
| 19 | Core `HubOffer.forced`: while one is listed the board offers only the forced acts. The `unasked` gift is forced, so no way on walks past it. | `test/hub.test.ts` "LN318, LN319: under the unasked arm the board offers nothing but the gods' gift"; `yard/packages/core/test/run/one-way-steps.test.ts` "a module's act the game gives" (2) |
| 20 | Core `Mechanic.rulesAt` and `rulesOf`; core's rules-file check reads it. Both modules state their rules by the game's tuning; the debt's rules word the unasked arm and the Bailiff at `bailiff.scale`. The wiki's `packBook` is the words lane's: ask `T4-wiki-rules-at`. | edges "say a fork arm's own rule beside cards worded for it" |
| 21 | `sand` is a declared count (`counts.ts`: raised and lowered by the turn, objective at turn-end). The net's mark is read off the foes standing (`foes.ts` `netMark`) and kept in no state. | `test/counts.test.ts` (six counts, sand on the screen, its sources and its move) |
| 22 | `tricksLastTurn` removed. | none needed |

The page (`docs/yard/only-skating/mechanic/synthesis.md`) has as-built notes for each sentence these made untrue:
the opening, 2.5, 3, 10, 11.2, 11.3, 12, 13.6 and 17. No number moved, so `run/changes.tsv` has no row.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The weighing is kept, not resized to the page's share | Resize `debt.weigh` until the run policy leaves between none and all in every act | Its terms hold for that player: on the starter's Act 1 fights a free gift saves Nerve 0.37 of a fight, Luck 0.17, Speed 0.12, Air 0.08, Grip 0 (the table: 0.3, 0.2, 0.2, 0.1, 0.2); a bare debt costs under a health a fight (table 0.5). Its decks hold no spin over 10 runs, and the lookahead's rollouts refuse 99% too | Set the `debt.weigh` numbers in `mechanics/debt/tuning.ts` |
| Owe It and Cracked Deck count every gift held | Word the cards "that works" | 2.5, 7 and 11.1 say "hold", and 2.5 keeps a gift held while its Bailiff stands | `landing.ts` `giftsYouHold` |
| A landing carries on past a felled grabber | Word promise 6 and `line.landing` to stop at the grabber | Promise 6 and the rules' text say what is left goes on | `landing.ts` `land`, the `order` line |
| Marble Bearings saves a cue bail (finding 17) | Only Hold saves a cue (the page's first 4.1) | The part's words, "the first bail each fight does not happen", and 7.1 say so; a cue bail is a bail | `ride.ts` `lineStep`: skip Marble for a `cue` hit |
| The net's mark is no count | Keep it in the state and declare it | It is the foe's word's number; nothing in play sets it, so taken away it changes nothing and would read as unexplained | Put `net` back in `LineState` and declare a `CountDef` |
| `MapRules.once` is opt-in | Make every map bind this way | delve's maps meet a case twice on a road in 481 of 600 and stub-map's in 199 of 200; their maps and tests are their lanes' | Make `once` core's default |
| The unasked gift is a forced hub act | Give it at the next fight's start | A hub act is optional; forced keeps the gift on its own stop's screen and blocks the way on only there | `debt/hub.ts` `menuOf`, case `unasked` |
| `Mechanic.rulesAt` beside `rules` | Make `rules` a function of the game | Every reader in every package types `rules` as a list | Core `mechanic.ts` |

## Late notes

As `late-notes.md` stood at my last read, it held 51 rows, LN257 to LN369. None came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN257 | not mine | T0's |
| LN258 | taken | The line plays as built; every fix keeps its tests passing |
| LN259 | taken | The loot word and the strongbox unchanged; their tests pass |
| LN260 | taken | A landing that fells the grabber carries on (finding 18) |
| LN261 | taken | The lord's sand is a declared count; a polish that empties the line takes its Ridden (tested) |
| LN262 | taken | The offer keeps Walk on; the unasked gift is now given, not passed (finding 19) |
| LN263 | taken | `seven20: 4` and its dated comment unchanged |
| LN264 | taken | The owner's line unchanged; its test passes |
| LN265 | not mine | The owner's verdict |
| LN266 | not mine | This seat added no name |
| LN267 | not mine | T6's |
| LN268 | not mine | T2's; nothing written here carries such a notice |
| LN269 | not mine | T1's |
| LN270 | not mine | T1's |
| LN271 | not mine | T6's |
| LN272 | not mine | T6's |
| LN273 | taken | No party's fight comes twice on a road now (finding 1); `acts.test.ts` passes |
| LN274 | not mine | This seat added no name |
| LN281 | not mine | T6's |
| LN282 | not mine | T7's |
| LN283 | not mine | A4's |
| LN314 | not mine | T7's |
| LN315 | not mine | T5's readings |
| LN316 | taken | Owe It counts every gift held (finding 6); two gifts at a Rest and no unseen growth unchanged |
| LN317 | taken | Both gifts at a Rest can still be taken (promise 29's test) |
| LN318 | taken | The unasked arm gives its gift: the board offers nothing else until she has it |
| LN319 | taken | Judged: the unasked arm is now given, not offered; the weighed offer stays a choice the players mostly refuse (Open 1) |
| LN320 | not mine | T3's measure; fork `offer` holds the arms |
| LN321 | taken | Walk on stays an act beside the gifts |
| LN322 | taken | The refusing share read by act, 92%, 98%, 100%, with its cause on the page (Open 1) |
| LN323 | taken | Judged: the players refuse rather than take everything; why, measured (Open 1) |
| LN326 | taken | Walk on is a hub act the run policy takes in the weighing's order (unchanged) |
| LN324 | taken | Taking everything is not what the players do |
| LN325 | taken | Unchanged |
| LN327 | taken | As LN325 |
| LN329 | not mine | T7's |
| LN331 | not mine | T7's |
| LN343 | not mine | T7's |
| LN344 | taken | Speed stays `hooks.afterDraw`; a test now holds it to the gift (finding 3) |
| LN345 | taken | The sweep plays both players; the page states the share by act and why |
| LN346 | not mine | T5's |
| LN347 | not mine | T5's; this seat's decks probe shows the run policy drafts no spin, written on the page |
| LN348 | not mine | T5's (sizing the gifts and the Bailiff); Open 1 hands it the measures |
| LN349 | not mine | T5's |
| LN350 | not mine | T5's |
| LN351 | not mine | T5's |
| LN352 | not mine | T5's |
| LN353 | not mine | T5's; a bare debt costs under a health a fight on the starter (the gifts probe) |
| LN358 | not mine | This seat added no name |
| LN361 | not mine | A1's; the map change binds cases and leaves each stop's marks as they were |
| LN369 | not mine | T7's |

## Open, worst first

1. **The weighed offer is refused nearly always** (finding 2; LN322). The run policy leaves 92%, 98% and 100% of the
   gifts shown in Acts 1 to 3 (dev 1000 to 1019). The weighing is right for that player (Decided, first row): its decks
   hold no spin, so every gift's Bailiff comes, and a gift taken at the last Rest, where every road passes, gives
   nothing; by Act 2 most runs owe foes' bare debts, each of which makes the next Bailiff dearer. With a 540, a 360
   and a Wind Up in the deck it leaves 77%, 98% and 94%. What would move it: the selective drafter's population (ask
   `T4-forks-lift`) and the gifts and the Bailiff sized at T5 (LN348).
2. **A road can still meet a fight twice where the act's pieces run out** (finding 1's rest): 0.8% of roads, mostly
   Act 3 roads with seven or eight fights, where a follow-up's stop finds every piece that may stand at its row met or
   ahead.
3. **Scout the Spot takes "the best" by a stated rule** (the integrator's; ask `T4-pick-shown`).
4. **A follow-up's stop shows no party or spot until reached** (the integrator's; ask `T4-follow-marks`).
5. **`ridden` and `held` read too little in T5's counts reading** (the integrator's; ask `T4-counts-payers`).
6. **The wiki's rule book reads `rules`, not `rulesOf`** (ask `T4-wiki-rules-at`, to words).

## Not done

- The whole-game loop (`pnpm game`): the integrator's.
- The refusing share was read by act for the run policy only; the lookahead's (99% in all, the integrator's) was not
  read again by act.
