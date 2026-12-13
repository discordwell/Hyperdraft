# T4 r2 p0 unit-5-words: the cage's words and its statement of growth

Lane `yard-trunk-lanes/harness`. Nothing committed. My paths only:

- `yard/games/beast/mechanics/cage/words.ts`
- `yard/games/beast/mechanics/cage/scales.ts`
- `yard/games/beast/test/words.test.ts` (round 1's replaced)
- `yard/games/beast/test/scales.test.ts` (round 1's replaced)

## What I built

- **`cageCardText`** words every card at both tiers from its face, one operation at a time. A dare card opens with the
  dare's own bet text. Then the card's operations come in order, so a power's rule leads its face. A reader and its
  floor make one clause ("Frighten a thing 6, and 3 more for each Hype."). Then "Used up." where the face exhausts, then
  "Loud N." or "Quiet." last. Core's `block` and `topdeck` are said in core's words, and the bet in the dare's
  (`cardOp.text`). The cage's clauses come from one table that `cageOpText` (`cardOp.text`) also uses. The first aimed
  word says "a thing" and the words after it say "it". Starstruck's "a quarter softer" comes from the game's deals-less
  factor, and A Hundred Days' "100 days" from `cageTuning(game).hundred` (LN7). Junk, and any card with no cage word,
  return null and go to the chassis.
- **`cageScales`**: read from each face's cage operations through one table (`GROWS_WITH`), in `SCALES_COUNTS` order.
  It names 21 scalers. Junk and the dare's bet name none.
- **`CAGE_RULES`**: 14 rules from section 2, one per entry, with ids `cage.*`. Each number in them comes from
  `CAGE_TUNING`: the door's price, the burst's half, Cornered's half again, and the big noise's Loud 3. LN249's rules
  are on the cards: "The bars stay up.", "If the bars hold, shut the door now", and Last One In's pick.
- **The control**: `payloadName` reads the fight through the rules (`doorForecast`: heads, short, `canHold`,
  `holdPrice`). It gives "End turn", "End turn: shut the door on two", "End turn: hold the door (take 8)" and
  "End turn: the cage bursts (1 gets out)". `REFUSED` holds the words for each refusal.
- **The narration**: `cageLine`/`cageTell` gives a line for every `CAGE_EVENTS`. The `n` each line uses is the one
  rules.ts emits as built. `cageSay` names the thing and gives a count's new total, for the port's `say`.
- **The view**: `cageObserve` → `cageView`. It holds the bars, the push, the door's forecast, and each thing's Fright,
  panic, push, in-cage flag, times out and marks. The marks are Spooked, Prize and Hiding, each with its hover words
  (ask T4-cage-marks). Hype shows once a card in the deck names it or he has some. The big noise shows only in a deck
  that holds a card that reads it (T3-noise-count). The view also holds the powers down for the fight and this turn's,
  each in its card's words; the Old Padlock and Padded Cage while unspent; and the thing Last One In and A Hundred Days
  would take now (T3-noise-count (3)). `cageNarrate` gives the text game's lines.
- **`carriedText`** ("cells 3, the biggest of four") and **`enemyOpText`** ("cuts 2 bars off the cage"). `open` and
  `forget` are worded so an intent never shows a code. A4 builds both.

words.ts imports rules.ts, port.ts, data.ts and tuning.ts, and never index.ts. index.ts reads `CAGE_RULES` as it loads,
so a cycle through index.ts would read the rules before they exist. It builds the rules' context the same way
`ruleCtx` does.

## What I kept from round 1, and why

Kept: `numberWord`, the name list, `thingName` (Words.foeNumbers twins), and a raised count told with its total. Also
round 1's approach that a card's words come from its operations (engine.text-from-data). The tests keep their shape: the
kinds on the scaffold's chassis with a stand-in for the dare, planted copies for breaks, and the gate's own readers.
They still apply to the cage, and round 1's verifier passed them. I dropped everything about the pen: the pot, the days,
the press view, Indoor Voice's hush and the scarecrow.

## Tests and gate readings

- `test/words.test.ts`: 40 tests, all passing. `test/scales.test.ts`: 13 tests, all passing.
- **Card words**: every kind has words at both tiers, in whole sentences, with Loud or Quiet once and last. "Used up."
  comes just before the Loud and only on used-up faces. The starter reads as section 4 says. A number moved on a face
  moves in the words. Core ops are said in core's words. Every card is within `TARGETS["cards.words"]`, read by
  content.card-words' own `cardWords`. The longest is I Bet I Can, at 31 words with the dare's stakes.
- **Openings**: dares open "Dare:" and Scaffolding opens with its rule. The four powers each open with a sentence of
  their own. The gate's own `wordsAlike` finds no pair at either tier, on the test game and on the pack.
- **Scales**: the 21 scalers state their counts and the other 32 kinds state none. Every scaler's words say its count
  at both tiers, and no adder's words say a count. One gap is below. The gate's `mechanic.scales` and
  `mechanic.scales-said` pass on the 53 kinds.
- **Through the engine on the pack**: a moth frightened into an empty cage. The observation's `endTurnNames` equal
  `payloadName`, and say the burst and the held door's price. `mechLines` opens with the cage line. Every cage event in
  the log is told as a sentence.
- **Breaks, each shown caught**:
  - Peer Pressure's statement dropped: caught by the agreement example and by `mechanic.scales-said`
    (`scales-missed`).
  - Hype Man worded "for each Hype": caught by both (`scales-missed`).
  - Head Count worded as an adder: caught by both (`scales-stray`).
  - The statement gone: caught by `mechanic.scales` (`scales-unstated`).
  - Last to Leave opening "Put up 10 bars.": caught by the look-alike reading beside Steel Bars.
- **The four checks run on the pack** (scratch script): `mechanic.scales-said` pass (53), `mechanic.scales` pass (53),
  `content.card-words` pass (108 faces, longest 31), `page.look-alike` pass. Read look-alike's pass with the ask below.
- **Research lists**: every card's words at both tiers and every string in words.ts pass `belongs.py check` and
  `entries.py check`. The new names (Hiding, Spooked, Prize, Big noise, Used up, Starstruck, Cornered) pass
  `titles.py check`. A probe with a listed name fails each tool, so the tools do read.
- The whole beast test folder, read once: 289 pass and 4 fail, none of them in my files. game.test fails three times on
  `mechanic.cleared`, which is ask T4-cleared-stays. promises.test fails on a promise not yet named (unit 7). cards.test
  and value.test do not compile yet.

## For the integrator

1. **Contract change asked (bible/plan.ts, `SCALES_SAID["your bars"])`.** Behind the Bars' better face takes down 75%
   (cards.ts `up(50)`), and its words say "Take down three quarters of your bars". The plan's pattern reads only "every
   bar" and "half your bars". The gate still passes, because it reads a count said at any tier, but tier 1 says no count
   the plan knows. Replace the pattern with:
   `/\bdouble your bars\b|\btake (?:down )?(?:every bar|half your bars|(?:a quarter|three quarters|\d+%) of your bars)\b|\bfor every \d+ bars\b/i`.
   On all 106 faces it matches the four bar scalers at both tiers and nothing else. `scales.test.ts` reads the plan:
   until the change it holds this one face as the known gap, and after the change it holds every face strictly, with no
   edit.
2. **Optional, port.ts (unit 3's)**: the log tells "A thing runs into the cage." because `tell` cannot see the board.
   Passing `() => cageSay(es, cageOf(es.enc.mech![CAGE]!), ev, n, foe)` as `emitMech`'s `say` in `cagePort`'s `emit`
   names the thing ("Hall Moth 1 runs into the cage.") and gives the new totals ("You put up 6 bars, to 12."). The cycle
   port.ts → words.ts → port.ts is safe: neither reads the other at load.

## Asks

- Filed **T4-look-alike-fate** (to harness). page.look-alike ends the turn only with payload "", and the cage lists
  "press" and "hold" only, so it reads no card's fate on beast (0 of 54). Its FATE words have no "used up". So on this
  game the advisory cannot see a pair that differs only in being used up. My test reads the pairs with each kind's fate
  from its data in the meantime.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Behind the Bars' better face says "three quarters of your bars", and I ask for the plan's pattern | Words bent to the pattern ("every bar but a quarter of them") | The words say what the card does; the gate passes either way | Keep the plan as it is and change `shareOfBars` in words.ts |
| The dare card carries its whole stakes in the dare's own words (30 to 31 words) | The cage words a short "Dare: the next door shuts on two or more." | v0.5's lesson: the stakes are on the card before it is played; under the 40 budget | Word the bet in `otherClause` and drop the dare's `cardOp.text` |
| An aimed card says "a thing" once, then "it"; nothing says "Pick a thing." on its own | Round 1's "Pick a thing. Frighten it 5." | Fewer words, and "Pick a thing." would open 13 cards alike, one of them used up (look-alike) | `clauseOf`'s `who` |
| Hype shows in the view once the deck names it or he has some; the big noise only with a reader of it | Always shown | 2.9 and T3-noise-count | `cageView` |
| A thing's line says "Fright 8 of nerve 8", the cage's word, not the chassis's "nerve left" | `Words.health` | The pack's `health` is "nerve left", which read "Fright 0 of nerve left 8" | `thingLine` |
| The rules say "Fright falls only when the cage is calmed or bursts" | 2.1's "except when a cage bursts" | Duck and Reaction Shot calm the cage, which takes Fright past the nerve off | The `cage.nerve` rule |

## Late notes

The file held LN6 to LN256 (109 rows) at every read, and no row was added while I worked. The result lists each row.

## Done

- Read the brief, worker.md, the late notes, the architect's report, the contract files, core's text and mechanic
  members, the three checks that read my words, and synthesis sections 2, 3, 4, 8, 9 and 13.
- Built words.ts and scales.ts to the architect's signatures, and tests for both.
- Checked my words against the gate's own readers, on the test game and on the pack, and against the research lists.
- Filed one ask, and wrote down one contract change and one port change for the integrator.

## Open, worst first

1. Behind the Bars' better face says no count the plan knows until the plan's pattern changes (above). This holds no
   gate.
2. page.look-alike reads no fate on this game until T4-look-alike-fate is answered (advisory).
3. Log lines say "A thing" until the port passes `cageSay` (above).
