# A1 r1 p0: unit-6-rules

Stage A1 (rules and engine) of `beast`, round 1, unit `rules` of the architect's plan. Lane: the gameplay lane of
`beast` (branch `yard/beast/A1`). Paths are from the lane's root. Nothing is committed.

## What was done

- **The lever.** `syncRules(file, game, promises)` and `rulesJson(file)` are in
  `yard/packages/core/src/examples/rules-file.ts`. `syncRules` reads each module's rules as the game's tuning plays them
  (`rulesOf`), as `rulesFileFaults` does. Tests: `yard/packages/core/test/examples/rules-file.test.ts` (11 pass). Beast's
  `yard/games/beast/bible/sync-rules.ts` is a thin script over them (`--check` writes nothing). Delve keeps its own copy
  until a delve stage moves it.
- **The rule words** (`yard/games/beast/mechanics/cage/words.ts` `CAGE_RULES`):
  - `cage.kept`: "Nan never takes the last Put Up Bars, Duck or Hello, Everybody! out of your deck: every cage needs
    bars, a calm and a noise." This is said the way Nan's page says why (`keptWhy`).
  - `cage.first-hand` is built from the tuning's `firstHandBlock` switch.
  - `cage.put-back` says what the mended draw does (below).
  - `cage.count`: "A thing that counts raises its count after each of its moves, a move a prize takes too. Each of its
    hits lands harder by its count, which never comes down."
  - `cage.picks`: "A card you aim can go on any loose thing. A card that says which thing it takes picks that thing
    itself, and it cannot be played while no thing fits."
  - `cage.push`: "Once in the cage, a thing pushes the bars with its own push, shown on it. Keter things push hardest."
    "Its class sets it" was false: Drain Hands (Euclid) push 4, the same as a Hall Moth (Safe).
  - `cage.hand` keeps the architect's split.
  - `yard/games/beast/test/words.test.ts` now reads the kept cards in `cage.kept`.
- **The file and its tests.**
  - `yard/games/beast/bible/rules.json` has 27 rules, 25 promises and 56 examples, synced with the modules and the plan.
  - `yard/games/beast/test/rules-file.test.ts` checks that the file parses and that `rulesFileFaults` is empty. It also
    checks that each test-held promise names a test that is there, that every exported example plays a rule, that the
    file is as the sync writes it, and that no sentence runs over `text.rule-sentence` or holds workshop words.
  - `yard/games/beast/test/examples.test.ts` runs every example through the real `step`. Each test's title names its
    rules and promises. All 57 tests pass, and `rules-file.test.ts` passes 6 of 6.

## Module defects mended, each with a regression test

1. **The put-back did not stack (L26; the brief's first trap).** Core's draw takes the cards put back first. So the
   second Read Me the Rules in a turn drew the card the first had put back. The first put-back was undone, and two
   put-backs left one card chosen for the next hand. I probed this on the pack before any example was written.
   - **Mend:** `yard/games/beast/mechanics/cage/port.ts` `drawBelowPutBack`. A card's draw takes the cards below the
     ones put back first. The discard is shuffled in beneath them when the pile runs out. It takes the put-back cards
     only when nothing is below them. The turn's own draw is core's, unchanged.
   - **Regression:** `yard/games/beast/test/put-back.test.ts` has 3 tests: the twice case, the case with nothing below,
     and the case across a shuffle. The first fails at the old draw.
   - put-back-twice (unit examples-cards) now plays the architect's shape: the second put-back sits on the first, and
     the next hand opens on both.
2. **The hold's end-of-turn line left out the bars.** This was a finding of examples-door (forecast-hold). A held door
   shuts with the bars short, so its cell takes every bar. The text game said only "hold the door (take 6)".
   - **Mend:** `cageNarrate` in `words.ts` now adds ", and the cell takes every bar". The client already said it
     (`client/cage.tsx` `endLine`).
   - **Regression:** `yard/games/beast/test/end-said.test.ts`.
3. **The dare said where a forfeit lands for one end only.** This was a finding of examples-dare. Take a dare lost in
   the middle of a turn, then a short cage whose held door would clear the room. The line said "lands at the start of
   next turn". Holding makes the forfeit owed at the next fight.
   - **Mend:** `yard/games/beast/mechanics/dare/index.ts` `landsNow` returns `heldFight` or `heldNow` there, and the
     line names both ends.
   - **Regression:** `yard/games/beast/test/end-said.test.ts`, on The Mirror, where both ends are played.

## The promises: rule, example, test

Each example runs in `test/examples.test.ts`, under a title that names its rules and its promises.

| # | Rules | Examples | Test |
|---|---|---|---|
| 1 | cage.nerve, cage.door | past-nerve | examples.test.ts |
| 2 | cage.hand, cage.loud | hand-five, loud-everything | examples.test.ts |
| 3 | cage.run-in | run-in | examples.test.ts |
| 4 | cage.push, cage.panic | push-by-class, panic-duck | examples.test.ts |
| 5 | cage.door | door-shuts, empty-keeps | examples.test.ts |
| 6 | cage.short | hold-door, hold-not-offered | examples.test.ts |
| 7 | cage.short, cage.cornered | burst, tenant-burst | examples.test.ts |
| 8 | cage.cornered | cornered-twice | examples.test.ts |
| 9 | cage.their-turn, cage.count | their-turn, prize-move, count-prize | examples.test.ts |
| 10 | cage.door, cage.short | forecast-shut, forecast-hold, forecast-burst | examples.test.ts; end-said.test.ts |
| 11 | cage.win | last-bursts, last-shut | examples.test.ts |
| 12 | cage.hand, cage.put-back | hand-five, played-stays-out, put-back | examples.test.ts; put-back.test.ts |
| 13 | cage.first-hand | first-hand | examples.test.ts |
| 14 | none | none | pack.test.ts "promise 14" (cage.kept's example is kept-alone) |
| 15 | cage.hider | hider-found | examples.test.ts |
| 16 | cage.hype | hype-holds, megaphone-turn | examples.test.ts |
| 17 | none | none | rules.test.ts "promise 17" |
| 18 | cage.picks | hundred-days, hundred-empty, last-one-in | examples.test.ts |
| 19 | dare.bet, dare.door, dare.burst, dare.won, dare.lost, dare.cleared | dare-met, dare-held, dare-burst, dare-empty, dare-slam, dare-after-slam, dare-hundred, dare-slam-empty, dare-clears-met, dare-clears-owed, dare-slam-clears, dare-owed-lands, dare-last-fight | examples.test.ts; end-said.test.ts |
| 20 | dare.step, dare.bet | dare-three, dare-used-up | examples.test.ts |
| 21 | none | none | pair.test.ts "promise 21" |
| 22 | cage.win | cells-pay | examples.test.ts |
| 23 | none | none | cage.test.ts "promise 23" |
| 24 | none | none | game.soak.test.ts "promise 24" |
| 25 | none | none | cage-check.test.ts "promise 25" |

No promise is dropped. The six promises held by a test are the architect's, for his reasons.

## The three measures

### Two operations on one zone, at its edge

| Zone | At its edge | Same? |
|---|---|---|
| The draw pile | The turn's draw takes the cards put back first. A card's draw takes them last. Both shuffle the discard in when the pile is empty, leaving out the cards played this turn. | Differs. `edge` on `cage.put-back`: a card put back waits for the next hand, or a second put-back would only reorder the first. |
| The cage, empty | A Hundred Days and Squeeze In are refused. Slam the Door plays and lands only its Loud. Peer Pressure, Head Count, Mixed Company and Reaction Shot play and do nothing. The turn's end shuts nothing and keeps the bars. | Differs. `edge` on `cage.picks`: a card that is used up and would do nothing at all is refused, so it is not spent for nothing. |
| The bars, none | Double Up, Rattle the Bars, Behind the Bars and Check the Locks play and do nothing, each with its `idle` line. A guard's cut takes nothing. | Same. |
| Hype, none | Every reader plays. The Unboxing and Crowd Barrier land their floor. The Big Reveal, Cool Down, Turn It Up and Go Viral do nothing but their Loud. | Same within the zone. Across zones, Go Viral breaks the cage's rule: it is used up, and a quiet (upgraded) Go Viral at no Hype is spent for nothing where Squeeze In would be refused. It is left open for A3. |
| The big noise, none | Air Horn and Wall of Sound land their floor, and their reader does nothing. | Same. |

### The second use against the first (`stack.second-use`)

The target's value is null ("at least its value once"), so each row compares the second use with the first.

| Stacks rule | Example | First use | Second use | Second ≥ first |
|---|---|---|---|---|
| cage.put-back | put-back-twice | 2 new cards drawn, 1 card of the next hand chosen | 2 new cards drawn, 1 more card of the next hand chosen, on top of the first | yes (before the mend: 1 new card, and the first put-back undone, so no) |
| cage.big-noise | big-noise-twice | big noise 3: Wall of Sound reads 9 bars | big noise 6: the next Wall of Sound reads 18 | yes, +9 each |
| cage.cornered | cornered-twice | the moth's hits half again as hard (Dive 6 to 9) | twice as hard (Dive 6 to 12) | yes, +3 each; a cost to the player |
| dare.step | dare-three | forfeit 7 | forfeit 10 beside it, then 13 | no, by design: each open dare raises the next one's price (promise 20), and the pay does not rise |

### The fizzle census

**How it was counted.** I wrote a scratch tool, since none existed.

- **Runs.** 100 whole runs on Hard, on dev seeds from 0, by the measuring player the ladder states for beast: the
  search rung with `--bot p4 --policy prior` and the run search. Beast has no fitted run policy, so it has no
  reference rung. The runs ended 53 won and 47 lost.
- **Steps.** Each real step that played or answered a card was stepped again on a copy of the game. In that copy,
  each module's `cardOp.apply` was wrapped. The search's own trial steps were not counted.
- **What counts as nothing.** A resolution did nothing when both modules' state, the things, the player, the piles,
  his health and his prize money were the same after it as before it.
- **What was left out.** `aimed` (the lead word of an aimed card) and a quiet card's `loud 0`. Neither is an
  operation that a card's words name.
- **Core's operations.** `block` always adds. `topdeck` was counted as nothing when the hand was empty after the
  card's draw.
- **Total.** 6,619 plays.

`fizzle.share` has no value yet, so this lists every operation that did nothing at least once, with the state most
often met:

| Operation (cards) | Nothing / resolutions | Share | Most often in |
|---|---|---|---|
| scareByStatuses (Never Seen Anything Like It) | 9 / 9 | 100% | a thing with no status on it |
| scareByNoise (Air Horn) | 1 / 1 | 100% | no big noise |
| barsByNoise (Wall of Sound) | 11 / 12 | 92% | no big noise; its floor of 6 bars lands |
| scareByHype (The Unboxing) | 54 / 79 | 68% | Hype 0; its floor of 6 Fright lands |
| barsByHype (Crowd Barrier) | 39 / 63 | 62% | Hype 0; its floor of 6 bars lands |
| drawByHype (Turn It Up) | 73 / 119 | 61% | Hype 1 to 3, under its 4 |
| calm (Duck 496 of 1,017, Hold Still 7 of 16) | 503 / 1,033 | 49% | an empty cage; Duck's Block always lands |
| double (Double Up) | 1 / 4 | 25% | no bars |
| spook (Creepy Mask) | 5 / 54 | 9% | the thing already Spooked |
| amp (Make Some Noise!) | 2 / 33 | 6% | already on this fight |
| prize, prizeAll | 3 / 123, 1 / 42 | 2% | a thing already holding a prize |
| loud | 78 / 3,638 | 2% | Loud 1 under the Indoor Voice trophy, which is that trophy's purpose |

Every other operation did something every time, among them `scare` (2,618), `bars` (1,743), `draw` (92), `topdeck`
(40), `runNow`, `lockOne`, `dare.bet` and the powers. The readers of the Show and the Volume do nothing most often when
played before their count is made. That is the pool's and the player's to read (A3), not a rule that is wrong.

## Other checks

- **The loop finder** (`pnpm sim:loops --game beast`) cannot read beast. Its policy ends a turn only on the empty
  payload, and the cage's plain payload is `press`. It throws "no way to end the turn" on its first deck. I filed ask
  `A1-loops-press` to the harness. No loop can be built as the rules stand: no card is played twice in a turn
  (`playedStaysOut`), so a turn plays at most the deck.
- **The text game.** `pnpm play --game beast --example put-back` plays the example: Read Me the Rules, its put-back
  choice, and the pile after it. A Hard run on seed 3 reads the cards' words, each rendered from its effects, and the
  push as "in the cage it would push 4". These match the new `cage.push`.
- **The checks I ran pass.** These are `mechanic.contract` (examined 6), `engine.text-from-data` (77),
  `engine.player-text-words` (328), `engine.promise-examples` (25 of 25), `content.owner-numbers`,
  `page.says-true` (59,923) and `page.every-card-renders` (25,931). `tsc` is clean on core, beast and beast's client.
- **The loop** (`pnpm game --game beast`, run after all six units had reported): 38 of 40 steps pass, among them the
  fast tests (6,715) and core's.
  - The 2 red steps fail only where the lane lacks the art: the beast art tests (3), and in the client suite
    `look.test.tsx` plus 3 `fight.test.tsx` cases (the fallen, the painted caged pose). The lane's sparse checkout
    has no `art-runs/`, and the base has the same failures.
  - `sweep-sample.test.tsx` timed out under load. Run again alone, it passes in 235 s.
  - An intake test timed out under load, and the loop's own run alone passed it.
- **Fights end under the mended draw.** In the fizzle census, all 100 Hard runs ended won or lost. None was capped or
  stalled.
- **Art.** No card, relic, foe or place was added or renamed, so the art handoff is unchanged.

## Decisions

- **A card's draw takes from below the cards put back.**
  - The alternatives were to word the rule as the old engine played it (a second put-back undoes the first) or to keep
    the put-back card in hand. The first is the trap the brief names, and the second changes the size of the hand.
  - Evidence: the probe above, and put-back-twice.
  - To overrule: put `draw: (n) => drawCards(es, n)` back in `port.ts`, and word `cage.put-back` and put-back-twice
    to match.
- **When nothing is below the cards put back, a card's draw takes them.** The alternative was a draw that does
  nothing. To overrule: drop the second `drawCards` in `drawBelowPutBack`.
- **The fizzle census reads the measuring rung.** Beast has no reference rung. To overrule: fit
  `games/beast/players/run-policy.json` and run the scratch tool again with `--bot t2 --policy <it>`.
- **Go Viral at no Hype is reported, not refused.** Its base face still lands Loud 1. Refusing only the quiet face is a
  rule for the pool (A3).

## Open

- Go Viral, upgraded and quiet, is used up for nothing at no Hype, where the cage refuses Squeeze In and A Hundred
  Days in the same case. This is the pool's (A3).

## Not done

- `pnpm sim:loops` on the pile rules waits on ask `A1-loops-press` (harness).
- Delve's `bible/sync-rules.ts` still holds its own copy. Moving it onto core's `syncRules` is a delve stage's work.
