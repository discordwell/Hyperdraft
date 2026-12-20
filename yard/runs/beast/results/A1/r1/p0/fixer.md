# A1 r1 p0: fixer

Stage A1 (rules and engine) of `beast`, round 1, shape `build`. Lane: the gameplay lane of `beast`, branch
`yard/beast/A1`, on the integrator's checkpoint 644655730. Paths are from the lane's root. I committed nothing: the
stage's end commits the round.

**In one line.** Seven of the verifier's eight findings are mended at their cause, six with a regression test that
fails without its mend (finding 6 is a sentence of the rules file, with no behaviour to test). The eighth, the Unknown
rooms' optional steps, is the acts' work and goes to A4 as an ask. Every gate check of A1, `mechanic.contract`, the fast
suite and the typechecks pass. The client suite is green except one test, which also times out on the base.

## What changed, by finding

| # | Finding | Mend | Regression test |
|---|---|---|---|
| 1 | `cage.picks`' edge said a used-up card that would do nothing is refused; Go Viral's better face played at no Hype and was used up for nothing | `yard/games/beast/mechanics/cage/index.ts` `canPlay` refuses a used-up, quiet face whose only act is to double the Hype while there is none (`doublesNothing`), with "you have no Hype to double" (`words.ts` `REFUSED.hypeNone`). The base face, Loud 1, still plays for its noise. The edge names Go Viral. | `yard/games/beast/test/refused.test.ts` "Go Viral's quiet better face is refused at no Hype, with the reason" |
| 2 | The put-back's draw rule was said only in the rules | `mechanics/cage/words.ts` `cageCardText`: a card that puts back says so on its face: "Put a card from your hand on top of your draw pile, where it waits for your next hand." | `test/words.test.ts` "core's operations on a card ...; a card put back says it waits for the next hand" |
| 3 | Three ways out said the things got away (ask T7-close-true answered in part) | `bible/story.ts`: *The Drain* "One of them found my ankle. They're all shut in now, and I've put the grate back on."; *The Showers* "The hands are shut in, and I've turned the taps off."; *One Wish* "It has to give me what I wished for. It's back in a cell, hands and all." `docs/yard/beast/story/synthesis.md` and `docs/yard/beast/words/VOICE.md` quote the new lines. | `test/story.test.ts` "is true however the fight is won: ..., nothing got away" (the pattern now catches a claim that a thing got away) |
| 4 | Half of each A1 narration mend had no test | none needed; the tests were missing | `test/end-said.test.ts` "a forfeit due in the run's last fight, on a short cage whose held door clears its room ..." and "a held door over a cage with no bars up says nothing of the bars". Each fails under the verifier's break (checked). |
| 5 | A burst's rounding was untested and unsaid | `cage.short` says "half its nerve, rounded down" (`words.ts` `CAGE_RULES`). New example `burst-odd` (`examples/door.ts`): the Drains' Rat Swarm, nerve 19, bursts out at 9. Listed under `cage.short` and promise 7. | `test/examples.test.ts` "burst-odd" (fails with the burst rounding up; checked) |
| 6 | `cage.kept`'s example does not play its rule | `bible/rules.json` `cage.kept` edge: no example plays Nan's take-out, because an example is a fight; `test/pack.test.ts` "promise 14" holds it, and `kept-alone` plays why the three are kept | none: a statement in the file, no behaviour |
| 7 | The dare's rules said "he", "him", "his"; `dare.lost` named a forfeit of 7 that a stepped dare does not cost | `mechanics/dare/index.ts` `RULES` speak to "you". `dare.lost`: "Lost, its forfeit of health lands on you at the start of the next turn." `dare.step`: "A dare's forfeit is 7 health, and 3 more for each dare still open when you take it." (both numbers from `DARE_TUNING`) | `test/rules-file.test.ts` "speaks to the player as you, and says the forfeit's size in dare.step alone" |
| 8 | The Unknown rooms' optional steps are unbuilt, and `content/fights.ts` called them A1's | The header now says they are not built, that no page offers one, and that they are A4's. Ask `A1-optional-steps` (gameplay, stage A4) carries LN325's terms: each behind a hard fight, or one of two. | none: no control is drawn for them |

`bible/rules.json` was written again by `node games/beast/bible/sync-rules.ts` after the module sentences moved.

## The promises: rule, example, test

Every example runs in `yard/games/beast/test/examples.test.ts` under a title that names its rules and promises.
`test/rules-file.test.ts` holds the file to the pack, the plan and the modules.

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
| 14 | none (the shop) | none | pack.test.ts "promise 14" |
| 15 | cage.hider | hider-found | examples.test.ts |
| 16 | cage.hype | hype-holds, megaphone-turn | examples.test.ts |
| 17 | none (the whole pool) | none | rules.test.ts "promise 17" |
| 18 | cage.picks | hundred-days, hundred-empty, last-one-in | examples.test.ts; refused.test.ts |
| 19 | dare.bet, dare.door, dare.burst, dare.won, dare.lost, dare.cleared | dare-met, dare-held, dare-burst, dare-empty, dare-slam, dare-after-slam, dare-hundred, dare-slam-empty, dare-clears-met, dare-clears-owed, dare-slam-clears, dare-owed-lands, dare-last-fight | examples.test.ts; end-said.test.ts |
| 20 | dare.step, dare.bet | dare-three, dare-used-up | examples.test.ts |
| 21 | none (every dare member the engine calls) | none | pair.test.ts "promise 21" |
| 22 | cage.win | cells-pay | examples.test.ts |
| 23 | none (no example check reads `progress`) | none | cage.test.ts "promise 23" |
| 24 | none (every fight) | none | game.soak.test.ts "promise 24" |
| 25 | none (the whole pack) | none | cage-check.test.ts "promise 25" |

27 rules, 25 promises, 57 examples. No promise is dropped.

## The three measures

**Two operations on one zone, at its edge.** The integrator's table stands, with one row changed:

| Zone | At its edge | Same? |
|---|---|---|
| The draw pile | The turn's draw takes the cards put back first; a card's draw takes them last. Both shuffle the discard in beneath. | Differs, and `cage.put-back`'s edge says why. The card that puts back now says so too. |
| The cage, empty | A Hundred Days and Squeeze In are refused; Slam the Door plays for its Loud; the turn's end keeps the bars. | Differs, and `cage.picks`' edge says why. |
| The bars, none | Double Up, Rattle the Bars, Behind the Bars and Check the Locks play and do nothing, each with its line. | Same. |
| Hype, none | Every reader plays; The Unboxing and Crowd Barrier land their floor; Go Viral's base face plays for its Loud 1. Go Viral's quiet better face is now refused, as Squeeze In is on an empty cage. | Same within the zone, and the one refusal is the edge's rule. Before: Go Viral's better face was used up for nothing. |
| The big noise, none | Air Horn and Wall of Sound land their floor. | Same. |

**The second use against the first** (`stack.second-use`: "at least its value once", no lab value set). Unchanged by
this round's fixes, read from the examples' card counts: `put-back-twice` (2 drawn and 1 set, then 2 drawn and 1 more
set on top: yes), `big-noise-twice` (9 bars, then 18: yes), `cornered-twice` (+3 each, a cost to the player),
`dare-three` (forfeit 7, 10, 13: each open dare raises the next one's price, as promise 20 says). No promise uses the
word "stacks"; the rules file marks four rules `stacks`.

**The fizzle census** (`fizzle.share`, no value set). No tool counts it. I did not count again: no mend of this round
changes what an operation does when it resolves. The counts stand as the rules unit made them (100 Hard runs, dev seeds
from 0) and the verifier repeated them (100 more, dev seeds from 100): each play's operations stepped again on a copy,
a resolution counted as nothing when neither module's state, the things, the player, the piles, his health nor his
prize money changed. The share is highest for the readers played before their count is made: Never Seen Anything Like
It 100% (9 plays), Air Horn 100% (1), Wall of Sound 92% (12), Slam the Door 89% (9, an empty cage), The Unboxing 68%
(79), Crowd Barrier 62% (63), Turn It Up 61% (119), Duck and Hold Still 49% (1,033). Go Viral's double did not fizzle in
either count; at no Hype its quiet face is now refused, so it cannot.

## Checks

| What | Result |
|---|---|
| beast's fast tests (`vitest --project 'game*'`, sweeps skipped) | 581 of 581, 29 files |
| `tsc` on `games/beast`, `games/beast/client`, `games/beast/client/test` | clean |
| the client suite (`games/beast/client/vitest.config.ts`) | 291 of 292. `test/sweep-sample.test.tsx` timed out at its 300 s limit, and again run alone (314 s real, 317 s of CPU). The base already has this problem: the verifier timed it at 317 s of CPU at 644655730. It is T7's test, and this round does not touch it. |
| `pnpm yard check --check mechanic.contract --game beast` | pass (examined 6) |
| `engine.player-text-words`, `engine.promise-examples`, `engine.text-from-data`, `content.owner-numbers`, `content.board-ways`, `content.map-made` | pass (328, 25, 77, 0, 290, 500) |
| `page.every-card-renders`, `page.says-true` | pass (25,731, 59,398) |
| `fights.every-fight-ends` | pass (1,521 fights), on a reading the check made again on this code: 0 fights the game's that cannot end, 49 that end slowly (the Counting Man, 8 to 9 turns, won or lost by both players), 1 the player's; the first-time player's 30 runs: 0 soft locks |
| `pnpm play --game beast --example put-back-twice` | Read Me the Rules reads "Draw 2 cards. Put a card from your hand on top of your draw pile, where it waits for your next hand. Quiet." |

I did not run the whole-game loop (`pnpm game --game beast`): the stage's end runs it on the merged head.

## Asks

- **T7-close-true** was closed by unit-2-story before the verifier found three closes still false. They are now true,
  and the ask's answer holds as written. `pnpm yard ask --answer` keeps the first answer on a closed ask, so the new
  lines are said here and in `test/story.test.ts`.
- **T7-tenant-moth, T7-ruth-cold, T7-cell-nine-line** stay closed as answered.
- **Filed:** `A1-optional-steps` (gameplay, assigned to A4): build the rooms' optional steps the bible names, or take
  them out of the bible, each behind a hard fight or one of two (LN325).
- **Open, filed by the integrator:** `A1-loops-press` (harness), `A1-map-tries` (harness), `A1-nine-crowd` (graphics).

## Documents amended

`docs/yard/beast/story/synthesis.md` (section 7.1's three closes) and `docs/yard/beast/words/VOICE.md` (its right line
and the wrong line beside it quoted *The Drain*'s old close). Both paths already carry an `Amends:` line in this stage's
commits for the same finding (a3b2865d3: T7-close-true; 644655730: the voice page's quoted way in), so the stage's end
reads them as named.

## LN325

The one place this round touches it is the optional steps: each is a free heal, card, prize money or tip, which LN325
says is not handed over as take-or-leave. The ask to A4 says so. Nothing this round offers the player anything new.

## Decisions

- **Go Viral's quiet face is refused at no Hype, not reworded.** The rule the edge states (a used-up card that would do
  nothing is refused) already holds for Squeeze In; one rule for both. To overrule: drop `doublesNothing` from
  `canPlay` and say in `cage.picks`' edge that Go Viral differs.
- **The put-back is said on the card, not on the pile line.** The pile line is the protocol's, the harness's to
  change; the card's words are the cage's. To overrule: take the clause out of `cageCardText` and ask the harness for
  a pile line that counts the cards put back.
- **The forfeit's size is said in `dare.step` alone.** `dare.lost` says where a forfeit lands; `dare.step` what it
  costs. To overrule: put "of 7 health, 3 more for each dare open" back into `dare.lost`.
- **The optional steps go to A4.** They are encounter content and story, A4's gate (the encounter and story checks).
  To overrule: build them in A1 behind a hard fight each, or strike them from `bible/story.ts`.

## Open

- `A1-optional-steps` (A4): the rooms' optional steps are unbuilt. Nothing draws them, so no control is dead.
- `A1-loops-press` (harness): `pnpm sim:loops --game beast` cannot read beast, so the pile rules have no loop reading.
- `A1-map-tries` (harness): the map check's header names forty tries where core now has `MAP_ATTEMPTS`.
- `A1-nine-crowd` (graphics): Cell Nine's picture shows no thing until it is painted.

## What is not done

- No `pnpm sim:loops` reading (waits on `A1-loops-press`).
- No lab reading of `stack.second-use`, and no new fizzle count.
- The Tenant's way in still names a man ("This man's been reading the paper..."), who is the room's tenant and not
  a thing the fight deals; the next cold reading should read it.
