# A1 r2 p0: verifier

Stage A1 (rules and engine) of `beast`, round 2, a fix round. Lane: the gameplay lane of `beast`, branch
`yard/beast/A1`, at 8de16b18b, with the fix's one uncommitted file. I changed nothing in the lane. Paths are from the
lane's root.

**In one line.** The round's mend holds. The client's typecheck and suite take 16 s, and every gate check passes. The
new sample test catches four breaks of the sweep that the old one missed, and it misses nothing the old one caught. The
r1 fixer's mends had not been checked by a verifier. All 13 of my breaks of them were caught. I found four defects, all
worst 1. None stops a player. The one that matters most: `cage.picks` still says a used-up card that would do nothing is
refused, and three room states still spend such a card for nothing.

## What I ran

| What | Result |
|---|---|
| The client step as the stage end runs it (`tsc` on `games/beast/client` and its `test`, then `vitest run --config games/beast/client/vitest.config.ts`), in the lane | 295 of 295. 16 s wall, 83 s of CPU, at load 7 to 8 on 16 cores. The slowest file is `frame-claims.test.tsx` at 15 s. The sample's sweeps run at import. |
| `pnpm yard check --stage A1 --game beast`, in the lane at this head | every check passes: `content.board-ways` (290), `content.map-made` (500), `content.owner-numbers` (0), `engine.player-text-words` (328), `engine.promise-examples` (25), `engine.text-from-data` (77), `fights.every-fight-ends` (1,611), `page.every-card-renders` (25,731), `page.says-true` (59,398); both advisories pass. 185 s. |
| `pnpm yard check --check mechanic.contract --game beast` | passes (6 examined) |
| beast's fast tests (`vitest --project game games/beast/test`), on a copy of the lane in my scratch folder | 581 of 581, 3 s |
| `pnpm play --game beast --example burst-odd` | plays, and each card's words are rendered from its effects |

The trunk merge since r1 (b6d7600e8 to 8de16b18b) changed only the run's records. So the code is r1's checkpoint plus
`yard/games/beast/client/test/sweep-sample.test.tsx`. I did not run `pnpm game --game beast`, because the brief leaves the
whole-game loop to the integrator. The stage's end runs it.

## The round's change

`client.over-budget` came from the sample test drawing the whole sweep twice. In my probe the readings now draw 594
pages (the unit's), 103 (named) and 125 (whole). The gate still reads 25,731. The beast pack has 25 cases on 25
pictures.

I made deliberate breaks of the sweep (`yard/harness/checks/page/sweep.tsx`) in my copy and ran the sample against each.
To compare, I read the old test's assertions.

| Break | New test | Old test |
|---|---|---|
| S1 named places ignored unless whole | caught | caught |
| S2 the whole reading at one size | caught | missed: its whole still drew more pages than the unit |
| S3 the unit reading at both sizes | caught | missed |
| S4 `placesOf` ignores the places named | caught | caught |
| S5 the unit reading samples every other kind | caught | missed: it compared unit to whole, both sampled |
| S6 whole with no place named reads the first only | caught | missed |
| S7 the loop visits the first place and reports them all | **passes** | missed |
| S8 `placesOf` keeps every case, not one per picture | passes | missed. It cannot change beast: 25 cases, 25 pictures |
| S9 the hand's claims are not read | **passes** | missed |
| S10 the upgraded face is not drawn | **passes** | missed |

The whole client suite also passes under S7, S9 and S10. The page guard works. A named reading of every kind (1,107
pages) fails it, and so does a whole reading of one kind in every place (631), each against the unit's 594. A file that
throws at import is read as red (`yard/harness/run/client-suite.ts` `failedTests`), so moving the sweeps to import time
loses nothing.

## The r1 fixer's mends

No verifier read r1's fixes. I broke each one in my copy and ran beast's fast suite:

| Break | Caught by |
|---|---|
| M1 Go Viral's quiet face plays at no Hype | `test/refused.test.ts` |
| M2 the put-back's clause dropped from the card's words | `test/words.test.ts` |
| M3 to M5 *The Drain*, *The Showers* and *One Wish* close on the old lines | `test/story.test.ts` |
| M6 `landsNow` says `heldFight` in the run's last fight | `test/end-said.test.ts` |
| M7 a held door with no bars says the cell takes every bar | `test/end-said.test.ts` |
| M8 a burst rounds half the nerve up | `burst-odd`, `test/examples.test.ts` |
| M9, M10 the dare's rules say "he", or `dare.lost` names a forfeit of 7 | `test/rules-file.test.ts`, also with `rules.json` written again |
| M12 Go Viral refused at any Hype; M13 its base face refused too | `test/refused.test.ts` |
| M11 `cage.short` without "rounded down", with `rules.json` written again | **passes** (finding 3) |

## Findings

1. **`cage.picks`' edge is still false in three states** (worst 1). The edge says: "A card that is used up and would do
   nothing at all is refused, so it is not spent for nothing." My probes play each of these through `step`. Each card
   is used up, and only the piles and the turn's count of cards played change:
   - Make Some Noise!, better face (Loud 0), with its power already down. Its power is a flag (`powers.amp = true`).
   - Make Some Noise!, base face (Loud 1), with its power down, under Indoor Voice ("Cards of Loud 1 make no noise").
   - Go Viral, base face (Loud 1), at no Hype, under Indoor Voice.

   r1's mend (`yard/games/beast/mechanics/cage/index.ts` `doublesNothing`) reads the face's printed Loud, not the noise
   the relics leave it, and no check reads a power that is already down. A second copy can be reached: card offers do
   not leave out cards already owned (`yard/packages/core/src/run/rewards.ts` `rollOffer`). Fix one of two: refuse these
   by the room, or narrow the edge to the cases it holds and say why the others differ. Worst 1 and not r1's 2: each
   state needs a relic or a second rare.
2. **The put-back card's words overclaim when the pile is thin** (worst 1). The card says "Put a card from your hand on
   top of your draw pile, where it waits for your next hand" (`mechanics/cage/words.ts` `cageCardText`). `cage.put-back`
   says a card's draw takes from below it "while it can". `test/put-back.test.ts` "with nothing below them, a card's
   draw takes the cards put back" plays a put-back card drawn back in the same turn. The card's words leave out that
   condition, which L52 and L102 ask for.
3. **`cage.short`'s "rounded down" is not tested** (worst 1). Break M11 drops the words from the module and writes
   `rules.json` again, and the suite passes. `burst-odd` tests the rounding itself, but nothing tests the sentence that
   says it.
4. **The sample tests the number of places, not the reading** (worst 1). Under S7 the sweep visits only the first place
   and still reports two, and the sample and the whole client suite pass. S9 and S10 fall outside the sample's claims,
   and nothing in the client suite holds them. The old test held none of the three, so this round made nothing worse.
   In beast's copy, the fix is to check that two named places draw more pages than one. The template's copy belongs to
   the harness (ask `A1-sample-template`).

## The three measures

**Two operations on one zone, at its edge.** r1's table holds, with one addition. The powers differ at "already down":
Everybody Back In and The Crowd Goes Wild add to their count. Scaffolding and Make Some Noise! set a flag, so a second
one does nothing beyond its other acts. No sentence says why (finding 1). The Hype row also needs a note: Go Viral's base
face at no Hype under Indoor Voice does nothing.

**The second use against the first.** Unchanged: no rule or example moved since r1. `put-back-twice`, `big-noise-twice`,
`cornered-twice` and `dare-three` each hold the second use at least at the first, read from the examples' counts.
`stack.second-use` has no value set, so I made no lab reading.

**The fizzle share.** `fizzle.share` has no value set, and no tool counts it. I did not count again, because no
operation changed since r1's two counts of 100 Hard runs each. Those counts stepped each play's operations again on a
copy and called a resolution a fizzle when no state changed. My probes add three states with a fizzle share of 100%:
`amp` with its power down, and both of finding 1's Indoor Voice states.

## The promises: rule, example, test

I checked it against `bible/rules.json` (27 rules, 25 promises) and the examples. It matches the fixer's table.

| # | Rules | Examples | Test |
|---|---|---|---|
| 1 | cage.nerve, cage.door | past-nerve | examples.test.ts |
| 2 | cage.hand, cage.loud | hand-five, loud-everything | examples.test.ts |
| 3 | cage.run-in | run-in | examples.test.ts |
| 4 | cage.push, cage.panic | push-by-class, panic-duck | examples.test.ts |
| 5 | cage.door | door-shuts, empty-keeps | examples.test.ts |
| 6 | cage.short | hold-door, hold-not-offered | examples.test.ts |
| 7 | cage.short, cage.cornered | burst, burst-odd, tenant-burst | examples.test.ts |
| 8 | cage.cornered | cornered-twice | examples.test.ts |
| 9 | cage.their-turn, cage.count | their-turn, prize-move, count-prize | examples.test.ts |
| 10 | cage.door, cage.short | forecast-shut, forecast-hold, forecast-burst | examples.test.ts; end-said.test.ts |
| 11 | cage.win | last-bursts, last-shut | examples.test.ts |
| 12 | cage.hand, cage.put-back | hand-five, played-stays-out, put-back | examples.test.ts; put-back.test.ts |
| 13 | cage.first-hand | first-hand | examples.test.ts |
| 14 | none | none | pack.test.ts "promise 14" |
| 15 | cage.hider | hider-found | examples.test.ts |
| 16 | cage.hype | hype-holds, megaphone-turn | examples.test.ts |
| 17 | none | none | rules.test.ts "promise 17" |
| 18 | cage.picks | hundred-days, hundred-empty, last-one-in | examples.test.ts; refused.test.ts |
| 19 | dare.bet, dare.door, dare.burst, dare.won, dare.lost, dare.cleared | 13 dare examples, dare-met to dare-last-fight | examples.test.ts; end-said.test.ts |
| 20 | dare.step, dare.bet | dare-three, dare-used-up | examples.test.ts |
| 21 | none | none | pair.test.ts "promise 21" |
| 22 | cage.win | cells-pay | examples.test.ts |
| 23 | none | none | cage.test.ts "promise 23" |
| 24 | none | none | game.soak.test.ts "promise 24" |
| 25 | none | none | cage-check.test.ts "promise 25" |

## Rows

- **LN415**: the mend holds. The client step takes 16 s, and the sample keeps its claims without drawing every place at
  every size.
- **LN39, LN125**: built (`content/map.ts` counts, `content/index.ts` `firstChoice`), and `content.map-made` passes.
- **LN161, LN152, LN154**: `fights.every-fight-ends` passes on 1,611 fights.
- **LN153, LN179**: `panic-duck` and `their-turn` play, and their breaks were caught in r1. Nothing changed since.
- **LN325**: this round offers the player nothing new.

## Open

- Findings 1 to 4 are for the fixer. By LN385 this was the one fix round, so they go as notes to their owners: the cage
  (A1, or A3 for the pool) for findings 1 to 3, and the harness's ask `A1-sample-template` for the template's half of
  finding 4.
- Asks still open from r1: `A1-optional-steps` (A4), `A1-loops-press` and `A1-map-tries` (harness), `A1-nine-crowd`
  (graphics), and `A1-sample-template` (harness).

## What is not done

- No `pnpm sim:loops` reading. It waits on `A1-loops-press`.
- No lab reading of `stack.second-use`, and no new fizzle count.
- I did not run the whole-game loop. The stage's end runs it.
