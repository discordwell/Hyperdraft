# T4 r1 p0 unit-5-rival: F1's deck foe

The work is in the gameplay lane. Every path below is from the lane's root, and a bare path is under
`yard/games/pelagic/`. Nothing is committed: the integrator commits.

## What I built

| Path | What it does |
|---|---|
| `mechanics/fall/rival.ts` | The deck foe, F1's `rival` arm. `rivalIntents(es, s, hunter)` (the architect's signature) is the play fall-hunt's `drawHunt` shows as the hunter's intent as each of her turns starts. `rivalHand(es, s, hunter)` is the hand's names in play order, for the screen. Also exported: `rivalPlay` (the same turn with what the hunter can pay given, the seam the break plants), `rivalMana`, `rivalCost`, `rivalDeck`, `rivalOf`, `RivalState`, `RIVAL` and `RIVAL_RULES`. |
| `test/rival.test.ts` | The rule's example and its break, the rule in play under F1's arm, and the deck, hand, draw, costs, play and screen (16 tests). |

## The deck foe as built

- **The deck** is what the case names: its hunter's plays, as the hunter's pattern lists them (its opener, then its
  cycle or its picks), each twice (`RIVAL.copies`). Every case of the pack can be played under the arm with no new
  content, which F1's job needs.
- **The hand** holds three cards face up (`RIVAL.hand`), drawn as the fight opens. The hunter draws one more as each of
  her turns starts from turn 2, after its last play is spent. An empty deck takes the spent cards.
- **What it can pay** is the times Bold has risen this fight (`s.bold`), and nothing else (LN2081). It starts at 0.
- **A card's cost:** a strike costs one for each smaller strike in its deck, so its smallest strike costs 0. A Grow N
  costs N. An Eat, a Call and every other play cost 0. So a hunter's bigger strikes and its Grow wait on Bold.
- **Its play:** an Eat while the fall holds food (the one that takes the most). Otherwise the dearest card it can pay
  for, the first drawn on a tie. It never plays an Eat over an empty fall, so `drawHunt`'s Eat skip never moves the
  hunter off its hand. With nothing it can play, it strikes its smallest strike and keeps its cards.
- **Nothing hidden reaches a search.** The deck is saved sorted, with no order. Each draw is rolled as it is made, from
  the run's seed under the key `rival/<encounter>/draw`. Core's `publicSample` gives a sample a seed of its own, so a
  searching player reads the hand and never the next draw (synthesis 10, draft-codex K6).
- **A dark hunter's strikes** show no number in its hand until the floor glows, as in its intent (promise 24).
- **Its rules**, one a sentence, are `RIVAL_RULES`. fall-words already prints them under the arm (`words.ts`).
- A play is the hunter's pattern action, returned as its `effect`, so `showRivalPlay` finds it. On Hard, core then plays
  the action's `hardEffect`.

## What I ran

- All 16 tests pass on a scratch copy of fall-play's fixture with what is still unbuilt held out: no risk module, and
  the fall's run members, words and worth stubbed. The copy is in my seat's scratch folder and is not committed.
- On the lane's fixture all 16 throw before my code runs: `not built: fallRunInit` (fall-run), then the ink's. They
  need nothing else of mine.
- The break: `rivalPlay` with what it can pay read as `turn / 3` (draft-2's one more every third turn) fails the
  example's own `expect` on turn 3 (`failsItsCheck`).
- `npx tsc -p games/pelagic`: clean.
- `pnpm yard check --stage T4 --game pelagic`: fails only on `engine.promise-examples` (promises 15 to 18, 21 and 27,
  other units) and `mechanic.contract` (the pack is still the scaffold's). The other eight pass. No check reads my files
  yet beyond these.
- fall-hunt's `test/foes.test.ts` on the same copy: its deck-foe test passes (it mocks `rivalIntents`). Its six failures
  there are the ink and the searching player's `value`, which the copy holds out.

## For the integrator

1. **Contract change.** `FallState` has no place for the deck foe's state. `rival.ts` keeps it on the fall's state as
   `rival` and reads it only through `rivalOf`. Move `RivalState` from `rival.ts` to `mechanics/types.ts` and add
   `rival?: RivalState` to `FallState` (absent under the built arm and before the first play). Then `rivalOf` becomes
   `s.rival ?? null` and the `WithRival` type in `rival.ts` goes. `initFall` needs no change.
2. **The screen.** `FallView` (`mechanics/fall/observe.ts`, fall-value) carries no hand of the deck foe. Under the arm
   it should carry `rivalHand(...)`, so the text game shows the hand (synthesis 10: the hand stands face up along the top
   of the floor). The bots read the hand from the state already, so F1's probe does not wait on it.
3. **For `as-built.md`** (LN2084), the deck foe differs from synthesis 10 in four ways. Its deck is its hunter's plays,
   twice, and not twelve followers. It has no sources: what it can pay is Bold's rises. It makes one play a turn, the
   one action core's intent holds. Its costs and play rule are the ones above.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| What it can pay is Bold's rises, from 0 | Synthesis 10's own sources laid one a turn; draft-2's mana rising one a turn to four | LN2081 (a ramp rides a deed); the architect's unit line and the `rivalIntents` header ("by Bold's rises so far"). From 0, a typical hunter's bigger strike waits on the first Bold. From 1, nothing would wait. | Change `rivalMana` |
| The deck is its hunter's plays, twice; a hand of three | A deck of twelve named for each case | F1 runs every fight under the arm, and the only deck every case names is its hunter's pattern. `showRivalPlay` shows a pattern action. Twice gives a deck larger than the hand. | `RIVAL`, or a `FallCase` field for a deck |
| Strikes cost by size rank, a Grow its N, the rest 0 | A cost written on each play | A pattern action has no cost field. The smallest strike stays free, so the hunter always has a play. | `rivalCost` |
| Eat while food, else the dearest it can pay for | Draft-2's dearest first alone | The race for the fall (section 4); the hunt's own Eat skip (3.2 step 3) | `playOrder` |
| Its state on the fall's state outside the contract type | No state: a window that drops unplayed cards | A hand must keep cards between turns. The architect's rule is to name the change, which item 1 above does. | The integrator's types.ts change |
| No deck order saved; each draw rolled when made | A shuffled order in the save | `publicSample` re-seeds and does not know the deck foe's state; a saved order would let the search read the next draw | `draw` |

## Late notes

`late-notes.md` held 85 rows at every read, the last before this report included. None came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN2001 | not mine | T2's: the title. |
| LN2002 | not mine | T1's: the theme. |
| LN2003 | taken | The deck foe plays as an opponent with a deck, a hand and costs, rules a Magic player knows. It takes no name or word of Magic's. |
| LN2004 | not mine | The starter: `content/keys.ts`. |
| LN2005 | not mine | Basics between fights: core-asks and fall-run. |
| LN2006 | not mine | The button: fall-run. |
| LN2007 | not mine | T1's research. |
| LN2008 | not mine | The lean: fall-run and core-asks. |
| LN2009 | not mine | T7's phone build. |
| LN2010 | not mine | T7's wiki in the game. |
| LN2011 | taken | `RIVAL_RULES` uses only rule words the game already has (hunter, strike, Grow, Bold, the fall, card, deck, hand). Their terms are fall-words'. |
| LN2012 | not mine | W1's tutorial. |
| LN2013 | not mine | The pool's makers: the pool unit. |
| LN2019 | not mine | The King Below's, per LN2022. |
| LN2014 | not mine | Bridges: the pool unit. |
| LN2015 | not mine | Unknown ways: fall-run. |
| LN2016 | not mine | T7's screen. |
| LN2017 | not mine | No deck foe rule marks everything; statics are fall-play's. |
| LN2020 | not mine | The King Below's, per LN2022. |
| LN2018 | not mine | T6's look. |
| LN2021 | not mine | The King Below's, per LN2022. |
| LN2022 | taken | LN2019, LN2020 and LN2021 are listed as not mine. |
| LN2023 | not mine | T1's brief. |
| LN2024 | not mine | T1's research on the two foes. |
| LN2025 | not mine | T1's references. |
| LN2026 | not mine | T1's list. |
| LN2027 | not mine | Colours, names and cards: the pool unit; I add no name. |
| LN2028 | not mine | T3's reading of LN2003. |
| LN2029 | taken | The deck foe is built far enough for T5 to probe: F1's `rival` arm plays every case. |
| LN2030 | not mine | Basics and the button: fall-run. |
| LN2031 | not mine | The lean: fall-run. |
| LN2032 | not mine | The terms: fall-words. |
| LN2033 | not mine | T6's pictures. |
| LN2034 | not mine | T6's comparison. |
| LN2035 | not mine | T7's look in code. |
| LN2036 | not mine | Codex seats'. |
| LN2037 | not mine | T6's way of running. |
| LN2038 | not mine | T7's stage. |
| LN2039 | not mine | The terms' shape: fall-words. |
| LN2040 | not mine | T6's folders. |
| LN2041 | not mine | T3's; the lean. |
| LN2042 | not mine | Deeds: fall-run. |
| LN2043 | not mine | Unknown stops: the pack. |
| LN2044 | not mine | T6's pictures. |
| LN2045 | not mine | T7's screens. |
| LN2046 | taken | Each of `RIVAL_RULES` is one rule a sentence and names the hunter again (tested). |
| LN2047 | not mine | T6's seats. |
| LN2048 | not mine | T7's frame time. |
| LN2049 | not mine | T7's flat stage. |
| LN2050 | not mine | G1's hues. |
| LN2051 | not mine | G1's models. |
| LN2052 | not mine | T7's cost marks. |
| LN2053 | not mine | The stand-in card's name: ask `T4-snow-word`. |
| LN2054 | not mine | T7's mark. |
| LN2055 | not mine | T7's browser. |
| LN2056 | not mine | T7's readings. |
| LN2057 | not mine | T3's reading. |
| LN2058 | not mine | T5's probes. |
| LN2059 | not mine | T3's; the synthesis took it. |
| LN2060 | taken | (a, b) the rules say what the hunter does in plain words, with no explanation of the mechanic. (c) is the cards'. |
| LN2061 | not mine | T7's screen text. |
| LN2062 | not mine | T3's pool and shop. |
| LN2063 | not mine | The pool and the shop: the pool unit and the architect. |
| LN2064 | not mine | T7's slice. |
| LN2065 | not mine | T5's probe. |
| LN2066 | not mine | core-asks. |
| LN2067 | not mine | `measures`: fall-play. The deck foe leaves `strikesFrom` as it is. |
| LN2068 | not mine | Catch and the reward weight: the architect and core-asks. |
| LN2069 | not mine | T5's reading. |
| LN2070 | not mine | T5's reading. |
| LN2071 | not mine | T5's. |
| LN2072 | not mine | T5's. |
| LN2073 | not mine | F13 and F3: fall-round and the architect. |
| LN2074 | not mine | T5's. |
| LN2075 | not mine | Vent 4 and Hot Plume: fall-value. |
| LN2076 | not mine | T5's. |
| LN2077 | not mine | T5's. |
| LN2078 | not mine | Counts: fall-value. |
| LN2079 | not mine | The pool unit. |
| LN2080 | not mine | The pool unit. |
| LN2081 | taken | What the deck foe can pay is Bold's rises and nothing else (`rivalMana`). Its example shows its dear cards wait on Bold across twelve turns. The break, a ramp on the turn count, fails that example. |
| LN2082 | not mine | A3's keepsake sizes. |
| LN2083 | not mine | Floor 6: the architect's tuning. |
| LN2084 | taken | No rule of the deck foe goes against round 2's. Where it differs from synthesis 10 is listed above for `as-built.md`. |
| LN2085 | not mine | T5's. |

## Done and open

Done: F1's deck foe is built behind `foe: "rival"`. What it can pay rides Bold and never a turn count. Its example and
its break are in `test/rival.test.ts`. fall-words prints its rules.

Open, worst first:

- The deck foe's state is outside the contract's `FallState` until the integrator declares it (item 1 above).
- The lane's fixture cannot run my tests until fall-run and the ink land. They passed on a scratch copy.
- The text game does not show the deck foe's hand until `FallView` carries `rivalHand` (item 2 above).
- In a searching player's sample, core's `publicSample` draws a dark hunter's hidden strike again from its pattern and
  not from its hand. Against a dark hunter under the arm, the search may plan against a play its hand does not hold.
  This affects only F1's probe of the dark hunters.
