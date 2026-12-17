# A1 r2 p0: fixer

Stage A1 (rules and engine) of `beast`, round 2, a fix round. Lane: the gameplay lane of `beast`, branch
`yard/beast/A1`, at 8de16b18b, with the fix seat's `client/test/sweep-sample.test.tsx` and this seat's changes, none
committed. Paths are from the lane's root.

**In one line.** The verifier's four findings are mended at their causes, each with a regression test that fails
without its mend. A used-up card is now refused by what it would do, not by its printed words. A card put back always
waits for the next hand. The burst's rounding is said from the burst itself. The sweep sample holds that each named
place is drawn. Every gate check passes in the lane, and the client's typecheck and suite take 17 s.

## The findings and their mends

| # | Finding | Cause | Mend | Regression test |
|---|---|---|---|---|
| 1 | `cage.picks`' edge was false in three states: Make Some Noise! with its power already down (quiet face, or Loud 1 under Indoor Voice), and Go Viral's Loud 1 face at no Hype under Indoor Voice. Each was spent for nothing. | `canPlay` matched one face's printed operations (`doublesNothing`: Go Viral's quiet face). It never read what the operations do in the room. | `yard/games/beast/mechanics/cage/index.ts` `spentForNothing`. It plays a used-up face's cage operations in order, on a copy of the cage, through `port.ts` `dryPort`. That port reads the board and changes nothing. If neither the copy nor the board would change, the card is refused. Its Loud is played too, so a noise that lands, or The Stick of Chalk's Fright waiting, counts as something done. An aimed face is never refused here. The reason names the card's own act (`REFUSED.hypeNone`, `powerDown`, `nothing`) and adds ", and its noise would frighten nothing" for a card with a Loud. The `cage.picks` edge in `bible/rules.json` names the states. | `yard/games/beast/test/refused.test.ts`, "a used-up card is refused by what it would do, not by its printed words": the three states above. All three fail on the old `canPlay`. Two more tests hold what must still play: The Stick of Chalk's Fright waiting, and an aimed card. |
| 2 | Read Me the Rules says "Put a card from your hand on top of your draw pile, where it waits for your next hand". On a thin pile, another card's draw took that card back. | `port.ts` `drawBelowPutBack` fell back to the cards put back when nothing was below them. | The rule changed, not the card's words. A card's draw never takes the cards put back. With nothing below them, it draws fewer. The card's words are now always true. `cage.put-back`'s sentence and edge say so. The idle line reads "There is no card left to draw this turn." because cards put back can still be on the pile. | `yard/games/beast/test/put-back.test.ts`, "with nothing below them, a card's draw takes nothing, and the cards put back wait for the next hand". It fails on the old draw and passes now. |
| 3 | `cage.short`'s "rounded down" was held by no test. Dropping it from the module and writing `rules.json` again left the suite green. | The words wrote "rounded down" by hand. The burst rounded with its own `Math.floor`, and nothing tied the two together. | `rules.ts` `burstFright` is now the one rounding, used by the burst. `words.ts` `burstRounding` reads the sentence's rounding from it. | `yard/games/beast/test/words.test.ts`, "cage.short says how a burst rounds an odd nerve, as the burst rounds it". It fails under the verifier's break M11 (the rounding dropped and `rules.json` synced) and passes now. |
| 4 | The sweep sample tested how many places were counted, not whether they were drawn. Under break S7 (only the first place drawn, two reported) it passed. | No reading compared one named place against two. | `yard/games/beast/client/test/sweep-sample.test.tsx` reads one kind in the first named place alone. It holds that the two named places draw more pages than that. Under S7 the two-place reading draws exactly the one-place pages, so the test fails. | The same file, "reads the places named as named, and every size of them when whole" (`named.pages` greater than `one.pages`). |

The rule change for finding 2 broke one test: `test/cage.test.ts` "promise 12: three Read Me the Rules played with
the draw pile run out". It put back a Read Me the Rules, and under the new rule that card waits on the pile, so the
third could not be played. The test now puts back a Take Cover. It still holds its promise: no played card comes back
through a shuffle in its own turn.

## Checks

| What | Result |
|---|---|
| `pnpm yard check --stage A1 --game beast`, in the lane, after every change but the last comment reflow | every gate check passes: `content.board-ways` (290), `content.map-made` (500), `content.owner-numbers` (0), `engine.player-text-words` (328), `engine.promise-examples` (25), `engine.text-from-data` (77), `fights.every-fight-ends` (1,611), `page.every-card-renders` (25,731), `page.says-true` (58,998). Both advisories pass. |
| `pnpm yard check --check mechanic.contract --game beast` | pass (6 examined) |
| beast's tests, `vitest --project 'game*' games/beast/test`, after the last change | 587 of 587, 29 files |
| beast's soak (`vitest --project soak games/beast`) | 6 of 6 |
| `tsc -p games/beast` | clean |
| The client step as the stage end runs it (`tsc` on `games/beast/client` and its `test`, then `vitest run --config games/beast/client/vitest.config.ts`) | clean, then 295 of 295. 16.7 s wall, 87 s of CPU |
| `node games/beast/bible/sync-rules.ts --check` | in step with the modules and the plan |
| `pnpm play --game beast --example put-back` | Read Me the Rules reads "Draw 2 cards. Put a card from your hand on top of your draw pile, where it waits for your next hand. Quiet." Its words are rendered from its effects. |

I did not run `pnpm game --game beast`, because the brief leaves the whole-game loop to the integrator. The stage's end
runs it.

## The promises: rule, example, test

No promise, rule id or example id changed. The table is the verifier's, which matches `bible/rules.json`.

| # | Rules | Examples | Test |
|---|---|---|---|
| 1 | cage.nerve, cage.door | past-nerve | examples.test.ts |
| 2 | cage.hand, cage.loud | hand-five, loud-everything | examples.test.ts |
| 3 | cage.run-in | run-in | examples.test.ts |
| 4 | cage.push, cage.panic | push-by-class, panic-duck | examples.test.ts |
| 5 | cage.door | door-shuts, empty-keeps | examples.test.ts |
| 6 | cage.short | hold-door, hold-not-offered | examples.test.ts |
| 7 | cage.short, cage.cornered | burst, burst-odd, tenant-burst | examples.test.ts; words.test.ts (the rounding said) |
| 8 | cage.cornered | cornered-twice | examples.test.ts |
| 9 | cage.their-turn, cage.count | their-turn, prize-move, count-prize | examples.test.ts |
| 10 | cage.door, cage.short | forecast-shut, forecast-hold, forecast-burst | examples.test.ts; end-said.test.ts |
| 11 | cage.win | last-bursts, last-shut | examples.test.ts |
| 12 | cage.hand, cage.put-back | hand-five, played-stays-out, put-back | examples.test.ts; put-back.test.ts; cage.test.ts |
| 13 | cage.first-hand | first-hand | examples.test.ts |
| 14 | none (the shop) | none | pack.test.ts "promise 14" |
| 15 | cage.hider | hider-found | examples.test.ts |
| 16 | cage.hype | hype-holds, megaphone-turn | examples.test.ts |
| 17 | none (the whole pool) | none | rules.test.ts "promise 17" |
| 18 | cage.picks | hundred-days, hundred-empty, last-one-in | examples.test.ts; refused.test.ts |
| 19 | dare.bet, dare.door, dare.burst, dare.won, dare.lost, dare.cleared | the 13 dare examples, dare-met to dare-last-fight | examples.test.ts; end-said.test.ts |
| 20 | dare.step, dare.bet | dare-three, dare-used-up | examples.test.ts |
| 21 | none (every dare member the engine calls) | none | pair.test.ts "promise 21" |
| 22 | cage.win | cells-pay | examples.test.ts |
| 23 | none (no example check reads `progress`) | none | cage.test.ts "promise 23" |
| 24 | none (every fight) | none | game.soak.test.ts "promise 24" |
| 25 | none (the whole pack) | none | cage-check.test.ts "promise 25" |

## The three measures

**Two operations on one zone, at its edge.**
- The draw pile: the turn's draw takes the cards put back first. A card's draw now never takes them. `cage.put-back`'s
  edge says why: a card put back waits for the next hand.
- The powers: Everybody Back In and The Crowd Goes Wild add to their count. Scaffolding and Make Some Noise! set a flag,
  so a second copy does nothing but its other acts. Scaffolding still plays for its bars. Make Some Noise! is refused
  when its flag is all it would set and its noise would frighten nothing, and `cage.picks`' edge names it.
- Go Viral's Loud 1 face at no Hype under Indoor Voice is refused the same way.

**The second use against the first.** `put-back-twice`, `big-noise-twice`, `cornered-twice` and `dare-three` play as
before: each second use is worth at least the first, read from the examples' counts. The put-back mend only touches a
pile with nothing below the cards put back, which `put-back-twice` never reaches. `stack.second-use` has no value set,
so I made no lab reading.

**The fizzle share.** `fizzle.share` has no value set, and no tool counts it. I counted the three operations this
round changed. A probe wraps the cage's `cardOp.apply` and `canPlay` on the real pack and reads each resolution before
and after it:
- A draw "did nothing" when no card reached the hand.
- An `amp` "did nothing" when its power was already down.
- A double "did nothing" at no Hype.
- A draw "fell short with cards put back waiting" when it drew fewer than it asked while cards put back sat on the
  pile. These are the only resolutions the put-back mend changes.

On 200 whole Hard runs of T2, dev seeds from 0 (1,558 fights, 94 won), the player played no card that draws, no Make
Some Noise! and no Go Viral. So I also played every regular, Hard and boss case 50 times each, on Hard, dev seeds, with
the greedy policy. The deck was the starter plus two Read Me the Rules, Turn It Up, Encore, Make Some Noise! and Go
Viral. Each case was played with and without Indoor Voice: 2,200 fights.

| Operation | Resolutions | Did nothing | Why |
|---|---|---|---|
| draw (Read Me the Rules, Encore) | 4,563 | 0 | none fell short with cards put back waiting |
| drawByHype (Turn It Up) | 1,615 | 1,320 (82%) | each at under 4 Hype, so it asked for no card. None fell short with cards put back waiting |
| amp (Make Some Noise!) | 1,321 | 0 | one copy a deck |
| doubleHype (Go Viral) | 942 | 437 (46%) | each was the Loud 1 face, played for its noise without Indoor Voice. With Indoor Voice, the room refused it in 13,530 legal-move listings |

Turn It Up's draw is the operation most often idle. It always says why ("Too little Hype to draw a card.").

## Asks

- **Filed:** `A1-sweep-reads` (harness). No test holds that the sweep draws what it counts. beast's sample now holds S7.
  The template's sample should hold S7 too (beside `A1-sample-template`), and the harness's own test of
  `yard/harness/checks/page/sweep.tsx` should hold S9 (the hand's claims read) and S10 (the upgraded face drawn).
- No open ask to gameplay is this stage's to close.

## Decisions

- **Finding 2 is mended by the rule, not by the card's words.** The alternative was to keep "while it can" and qualify
  the card's words. That would make every Read Me the Rules longer to cover a rare thin pile. The edge's own reason
  (a card that drew it back would undo the put-back) applies on a thin pile too. In 2,200 fights with two Read Me the
  Rules, no draw fell short with cards put back waiting, so the change costs no measured play. L26's stacking is kept
  and is now unconditional. To overrule: put back the fallback in `port.ts` `drawBelowPutBack`
  (`return got + drawCards(es, n - got)`), and qualify `cage.put-back` and the topdeck clause in `words.ts`
  `cageCardText`.
- **"Would do nothing" is read by playing the face on a copy, not by a list of cases.** A list was the cause of
  finding 1. The dry port counts a draw of one or more and a prize as something done, whatever the piles and the
  thing's move. So it only refuses a card that surely does nothing. To overrule: narrow `spentForNothing` back to
  named faces, and narrow the `cage.picks` edge to match.
- **A refusal names the card's own act, then its noise.** For example: "it already counts for the rest of the fight,
  and its noise would frighten nothing". The alternative was one plain line for every case, "it would do nothing now",
  which is now kept for a card with neither a Hype nor a power reason. To overrule: change `REFUSED` in `words.ts`.

## Done

- Findings 1 to 4 mended, each with a regression test that fails without its mend.
- `bible/rules.json` synced (`cage.put-back`'s sentence and edge, `cage.picks`' edge).
- Filed ask `A1-sweep-reads`.
- No card, relic, foe or place was added, renamed or dropped, so the art handoff was not written again. No document
  sentence in `docs/yard/beast/` became false. No file shrank.

## Open

Nothing of this stage's own is left open. These asks from earlier rounds still stand: `A1-optional-steps` (A4),
`A1-loops-press` and `A1-map-tries` (harness), `A1-nine-crowd` (graphics) and `A1-sample-template` (harness). This
round filed `A1-sweep-reads` (harness).
