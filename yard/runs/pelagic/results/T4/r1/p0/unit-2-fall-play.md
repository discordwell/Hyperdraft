# T4 round 1, part 0: unit fall-play

The fall's card play, mana, floor, hand, opening and data, built to the architect's contract
(`run/results/T4/r1/p0/architect.md`), with the tests' fixture game and the tests for promises 1, 2, 3, 4, 6, 12, 19,
22, 26, 28, 29 and 31.

## What I built

| Path | What it holds |
|---|---|
| `yard/games/pelagic/mechanics/fall/data.ts` | `cardOf`, `faceAt`/`faceOfTier` (F10 both arms), `foeOf`, `caseOf`, `keepsakeOf`, `fallKeepsakes`, `cardDefOf`, `idOf`, `fallCheck` (codes `fall.card-data`, `fall.pocket`, `fall.stands`, `fall.play-op`, `fall.energy`, `fall.data`, `fall.clause`, `fall.keyword`, `fall.keepsake`) |
| `yard/games/pelagic/mechanics/fall/mana.ts` | `manaFromSources`, `refillMana`, `costOf` (F8 both arms), `payProblem` ("1 Heat short"), `pay` (seams chosen for the whole cost) |
| `yard/games/pelagic/mechanics/fall/floor.ts` | power, toughness and size read now; picks by size; `join` (new unless `ready`; full floor refuses, kit waits); `putIn`/`takeOut`; `followerDies` (sinks or swallowed); `foeSinks`; `sinkTheDead`; `fleeIfFallen`; `fallStanding`; `setAway` |
| `yard/games/pelagic/mechanics/fall/cardop.ts` | `fallCardOp` (PLAY, `then:`, `late:`), `doClauses`, `fireTriggers`, `sinkNow`, `fallCanPlay`, `fallAimable` |
| `yard/games/pelagic/mechanics/fall/hand.ts` | `fallDraw`, `handLimit`, `spendExtra`, `openingIsBad`, `dealAgain`, `openingSize` |
| `yard/games/pelagic/mechanics/fall/state.ts` | `initFall`: the case's fall, the kit up to the floor, Comb of Light, `known`, the redeal |
| `yard/games/pelagic/mechanics/fall/index.ts` | `aimable: fallAimable` wired (core-asks gave `aimable` the card); `rules` and `counts` stay getters (fall-words and fall-value are unbuilt) |
| `yard/games/pelagic/test/helpers/fixture.ts` | The fixture game, plus `deal`, `ids`, `withFall`, `withFallModule`, `failsItsCheck` for the tests |
| `yard/games/pelagic/test/{data,floor,mana,cardop,hand}.test.ts` | 47 tests |

Fall-round already calls `doClauses`, `sinkNow`, `triggersOf`, `fireTriggers`, `refillMana`, `setAway`, `join`,
`followerDies`, `spendExtra` and the floor's readers. Fall-round's 19 tests pass on these.

## Promises and breaks

Each promise is a function of the game or reader it tests. Each break runs that same function on a planted copy.
`failsItsCheck` makes a break pass only when the example fails one of its own `expect`s. If the copy throws before
its checks, the break fails.

| Promise | Test file | Break |
|---|---|---|
| 1 | mana | a second source laid in a turn (the planted fall forgets `laid`) |
| 2 | mana | a pip paid by another colour (the planted fall pools every colour as `any`) |
| 3 | hand | |
| 4 | floor | |
| 6 | floor | |
| 12 | floor | a source's card dealt again from an empty deck (the planted Drift Source has no `exhaust`) |
| 19 | hand | |
| 22 | cardop | |
| 26 | cardop | |
| 28 | data | a card without pocket, caught by `fallCheck` (`fall.pocket`) |
| 29 | floor | |
| 31 | floor | Lantern Shark stamped at join, and the Pelican Eel stamped at join (a reader that marks a follower only by the rules standing when it joined) |

## Defects found

- My `kinSizeOf` counted a kin's bite twice. The hunt adds each bite to the kin's Grown and to its health, and I
  added Grown again on top of the health. Fall-hunt's test "a kin's bites count once in its size" found it. I fixed it
  and added a regression test in `floor.test.ts` ("a kin's size counts each bite once").
- **The contract's keys are not content ids.** Core's ids take only `a-z`, `0-9` and `_` (core `ids.ts`
  `isContentId`), so `cardId("source-glow")` throws. This hits every key in `content/keys.ts` and `content/cards.ts`
  that has a hyphen: cards, keepsakes and kit pieces. I worked to the contract with `idOf` in `data.ts`, which turns
  each hyphen into an underscore wherever the fall makes an id from a key. Tests pass `ids(keys)`. Fall-hunt's tests
  already use `idOf`. The test "every contract key the fall makes an id from is a content id once idOf has it" checks
  it.

## Contract changes needed (the integrator's)

1. Write every key in `content/keys.ts` and `content/cards.ts` with underscores. `idOf` then changes nothing and can be
   deleted.
2. Followers and sources carry core's `exhaust` keyword on both faces. The architect wrote `toExhausted` mid-play, but
   core's `finishCardPlay` throws when a card op moves the card being resolved. `fallCheck` enforces the keyword
   (`fall.stands`).
3. A kit piece is a content card keyed by its `KIT` key, with a follower's `mech.fall`. `faceOfFollower` reads it
   there, and the pack has no such cards yet. This is the hunts and pack's part.
4. Timing of a look. Inside a frame (a card's play, a stored effect), a look is core's scry and pauses. The clauses
   after it wait as one `then:` operation. Outside a frame (a turn-end trigger such as Whisk practised's eat), the look
   waits as a stored effect until the next turn's start.
5. Black Water practised deals for the inks it can see now. A stored `late:` effect deals for inks made since, as her
   next turn starts, because the ink runs after the fall's turn end.

## Decisions

| What | Instead of | Why | To overrule |
|---|---|---|---|
| `exhaust` on follower and source faces | `toExhausted` mid-play | core's `finishCardPlay` throws on a moved resolving card | a core change that lets a card op send the resolving card |
| A seam rests when spent; the turn start unrests every source (`refillMana`, which fall-round calls) | A seam's mana in the pool | one seam cannot pay two colours at once | put the seam in `ManaPool` |
| F8 `scalerPips` 1: a colour with 2 or more pips becomes 1 pip, and the generic part grows to keep the mana value | other readings of "scaler" | 14.3 F8 asks for one pip with the same mana value | `costOf` |
| F10 `numbers`: a follower's power +1; a trick's first number +1 | other numbers | 11.6's "round 1" form | `oneNumberRaised` |
| F11 `seven`: an opening of 7 plus the turn-one draw, hand limit 7 | 7 including the draw | the arm's name | `openingSize`, `handLimit` |
| Cards a look lets go go to the bottom of the deck, the window's too | core's spent pile | the card words say "bottom" | `toBottom` |
| A dead foe's enemy is read from `enc.arrived`; its printed toughness is its `EnemyDef.hp` | a field of the fall's | core removes it at 0 | keep the dead in `known` with their ids |
| `canPlay` never sinks the dead | sinking in `canPlay` | listing legal actions stays read-only | |
| The kit stands ready on turn one | the kit new on turn one | the T3 sim played it ready; LN2071 leaves this to T5 | `initFall`: drop `isNew = false` |
| Away is set as the fall's flag and as a status together (`setAway`) | the flag alone | the screen reads the status | |
| `foesCheck` alone checks for one hunter a hunt | both checks | each fault is reported once | |
| Fixture statuses: Grown and Bold are `hitBonus`; the rest are `takesMore` at a factor of 1 (`exposedBps` and `shakenBps` 10000) | the classic four | core needs a behaviour for every status | the pack's own table |
| The fixture's "Scrap of Glim's Light" and other keepsake names are the synthesis's | new names | none is new | |

## Left

- 35 of my 47 tests start a fight. In the lane they throw at fall-run's `fallRunInit`, which is unbuilt. After that
  they need fall-value's `fallTell` (each mech event), the ink's `inkInit`, `inkTurnStart`, `inkTurnEnd`,
  `inkBeforeBlock`, `inkDraw` and `inkRefused`, and ink's `inkTell`. In a scratch copy of the lane, with plain
  stand-ins for those stubs (no kit, no ink, no words), all 47 pass. So do fall-round's 19.
- `rules` and `counts` in `index.ts` stay getters until fall-words and fall-value land.
- The 12 that need no fight pass in the lane: `fallCheck`, `cardDefOf`, F8, F10, `idOf`, the pay plans and promise 28's
  break.

## Verification

- `npx tsc -p games/pelagic` (in the lane's `yard/`): clean.
- The architect's tests (`mechanic`, `mechanic-contract`, `mechanic-words`, `pack`, `story`): 104 pass in the lane.
- `pnpm yard check --stage T4 --game pelagic` fails two gates, and neither is from this unit:
  - `engine.promise-examples`: promises 15 to 18, 21 and 27 have no tests. They belong to ink, run, lean and pool.
  - `mechanic.contract`: the pack's `content/index.ts` still loads the scaffold's modules.

  Every promise of this unit is named in a test.

## Late notes

| Row | Status | How |
|---|---|---|
| LN2001 | not mine | the title (T2) |
| LN2002 | not mine | the theme (T1) |
| LN2003 | taken | one source a turn, colours, pips paid by their colour, followers that stay and new the turn they join (mana.ts, floor.ts) |
| LN2004 | taken | the fixture's starter deck is `STARTER` |
| LN2005 | not mine | basics between fights: core-asks and fall-run |
| LN2006 | not mine | the button's unit |
| LN2007 | not mine | T1's research |
| LN2008 | not mine | the lean: core-asks and lean.ts |
| LN2009 | not mine | T7's phone build |
| LN2010 | not mine | T7's wiki |
| LN2011 | not mine | terms: fall-words |
| LN2012 | not mine | W1's tutorial |
| LN2013 | not mine | the pool's makers: pool unit |
| LN2019 | not mine | The King Below's (LN2022) |
| LN2014 | not mine | bridges: pool unit |
| LN2015 | not mine | Unknown ways: core-asks and the pack |
| LN2016 | not mine | T7's screen |
| LN2017 | taken | promise 31: Lantern Shark, the Pelican Eel, keepsakes and Glowing read where used (floor.ts); tests and two breaks in floor.test.ts |
| LN2020 | not mine | The King Below's (LN2022) |
| LN2018 | not mine | T6's look |
| LN2021 | not mine | The King Below's (LN2022) |
| LN2022 | taken | LN2019, LN2020 and LN2021 listed as not mine |
| LN2023 | not mine | T1's brief |
| LN2024 | not mine | T1's research |
| LN2025 | not mine | T1's references |
| LN2026 | not mine | T1's list |
| LN2027 | taken | the fall's own colours Glow, Drift and Heat in mana and refusal words ("1 Heat short") |
| LN2028 | taken | sources and spells in one deck, colours, creatures that stay (mana.ts, floor.ts, cardop.ts) |
| LN2029 | not mine | F1: rival and hunt units |
| LN2030 | not mine | basics and the button: core-asks and fall-run |
| LN2031 | not mine | the lean's weights |
| LN2032 | not mine | terms: fall-words |
| LN2033 | not mine | T6's pictures |
| LN2034 | not mine | T6's comparison |
| LN2035 | not mine | T7's look in code |
| LN2036 | not mine | Codex seats |
| LN2037 | not mine | T6's way of running |
| LN2038 | not mine | T7's stage |
| LN2039 | not mine | terms: fall-words |
| LN2040 | not mine | T6's folders |
| LN2041 | not mine | T3's; T5 measures it |
| LN2042 | not mine | deeds: fall-run |
| LN2043 | not mine | Unknowns: the pack |
| LN2044 | not mine | T6's pictures |
| LN2045 | not mine | T7's screens |
| LN2046 | not mine | terms: fall-words |
| LN2047 | not mine | T6's seats |
| LN2048 | not mine | T7's frame time |
| LN2049 | not mine | T7's flat stage |
| LN2050 | not mine | G1's hues |
| LN2051 | not mine | G1's models |
| LN2052 | not mine | T7's cost marks; `ManaCost` and `costOf` give the data |
| LN2053 | not mine | ask `T4-snow-word` (architect) |
| LN2054 | not mine | T7's mark |
| LN2055 | not mine | T7's browser |
| LN2056 | not mine | T7's readings |
| LN2057 | not mine | T3's reading |
| LN2058 | not mine | T5's probes |
| LN2059 | not mine | T3's |
| LN2060 | not mine | words: fall-words and fall-value |
| LN2061 | not mine | T7's text |
| LN2062 | taken | F10's two arms played by `faceOfTier`; F8's by `costOf` |
| LN2063 | taken | (c) both tiers played from the card's data (`faceAt`); the rest is the pool unit's |
| LN2064 | not mine | T7's slice |
| LN2065 | not mine | T5's probe |
| LN2066 | not mine | core-asks' unit; `aimable` with the card, its item, is wired in index.ts |
| LN2067 | taken | a follower joins new and strikes from turn 2 (`join`, promise 4's test), matching `strikesFrom: 2` |
| LN2068 | not mine | catch and shelves: core and fall-run |
| LN2069 | not mine | T5's |
| LN2070 | not mine | T5's |
| LN2071 | not mine | T5's; the kit stands ready on turn one until T5 reads it (a decision above) |
| LN2072 | not mine | T5's |
| LN2073 | not mine | forks |
| LN2074 | not mine | T5's |
| LN2075 | taken | Vent pays the tuning's 4 a food (`vent`); promise 22's tests read it from the tuning |
| LN2076 | not mine | T5's |
| LN2077 | not mine | T5's; the Eel's arms in `biteWorth` |
| LN2078 | not mine | counts: fall-value |
| LN2079 | not mine | the pool unit |
| LN2080 | taken | Feather Star's and Pick Through's looks as core's scry (cardop.ts), tested beside the turn's first look |
| LN2081 | not mine | rival.ts |
| LN2082 | not mine | A3's |
| LN2083 | taken | the floor's 6: a full floor refuses a follower and a fry (`fallCanPlay`, `join`), promise 4's test |
| LN2084 | taken | the fixture plays 80 health and 60 gold; Black Water's kill sends the kin off at once (promise 12's test); Jet aims at any foe (cardop.test.ts); the hand is kept by `pocket` alone (promise 28) |
| LN2085 | not mine | T5's |
