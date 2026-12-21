# T4 r4 p0 unit-6-line-words: the cards', parts' and rules' words

Unit `line-words` of the architect's plan (`run/results/T4/r4/p0/architect.md`), in the gameplay lane at `16dda6b27`.
Paths below are from the lane's root; a bare path is under `yard/games/only-skating/`. Nothing is committed.

## What I wrote

| Path | What it is |
|---|---|
| `mechanics/line/words.ts` | Every card the line fires, at both tiers; the fourteen parts (`partWords`, `lineRelicText`); the card operation's clause (`trickOpWords`, wired by line-bar's `cardop.ts`); the line's rules by tuning (`rulesAt`, `lineRules`); the small words the screens read (`numberWord`, `KIND_WORD`, `kindCount`, `symbolWords`, `shareWord`, `GOD_TRICK_NAME`). |
| `mechanics/line/scales.ts` | `lineScales`: a reader states its count in `SCALE_COUNTS`' words, every other card nothing. `SAID` and `saidIn`: the words each count is said with, which the cards and the statement both read. |
| `test/fixtures/words-bench.ts` (new) | The words' bench: the scaffold's chassis with 25 cards of every shape the pack words (a plain card, a fix that prints a symbol, each kind, two-kind tricks, a reader of all nine counts, each card act, Block, a draw, energy, Exhaust, Pocket). It tested the words before the pool and the parser landed. |
| `test/words.test.ts` | Rewritten. 24 tests and a todo. |
| `test/scales.test.ts` | Rewritten. 10 tests. |
| `test/fixtures/no-client/` | Kept unchanged. page.look-alike reads the engine alone through it (ask T7-lookalike-fixture, closed in T5 r4). |

## The words

- **A card** is its face in order. First comes its points, "+9 to the line.". Next come its symbols, own kind first: "A
  flip and a grind.", "Two spins.", "A Hands.". A reader that pays points says its count after the points: "+3 to the
  line, plus 3 for each other spin on the bar.". A reader that pays Block says its count after the symbols: "Gain 3
  Block for each other grind on the bar.". Lean On It says "Add half the Block you hold to the line.". Core's own words
  follow for Block, a draw, Scry and energy. A card act comes after those, for example "Your Block does not fall at the
  start of your next turn.". Exhaust and Pocket come first.
- **LN495.** No card explains a rule. A test holds every sentence of every card the line words to one of the line's own
  forms or to core's words for an operation on that card's face. It runs on the bench and on the pack.
- **LN450, LN637.** "The line" means points and "the bar" means symbols. "+N" and "adds" are points, "puts" is symbols,
  and "Gain" is Block. No card, part, rule or blessing says Hold, a half turn, a bail or a gift. No blessing is named
  Grip or Speed. That test reads debt-hub's `blessingsOf` in both arms and passes.
- **LN494.** No sentence of a card, part or rule stacks clauses with ", and". The same scan over the pack's 682 player
  strings found none.
- **The counts' words** are the plan's `scalesSaid`. `scales.test.ts` holds each count's words to the plan's words in
  both arms. The session arm says "for each blessing awake" and the codex arm says "for each blessing you hold". No
  count's words say another count.
- **The parts** come from the tuning, by arm. I checked each one's words against the code that plays it (`bar.ts`,
  `cardop.ts`, `landing.ts`, `payload.ts`, `ride.ts`, `state.ts`). Marble Bearings pays for each Ultimate, so it says
  so. Trench Wheels in the codex arm doubles the length rule's pay for the ride. The words replace those ask
  T7-part-words faulted: no bail, Hold or gift, Shrine Nose says "to the line", and Bell-Metal says "first".
- **The rules** are 26 entries in the session arm and 29 in the codex arm. They cover the trick, the turn's end, the
  landing, spin's figures (read from `spinTimes`), the codex arm's length rule, the Ultimate, the signature line, the
  closing-in hit, Grip, the wipe-out, decay, the lead and the three riding god tricks, the codex arm's rules, the spots
  one by one, the Ultimate bonus, her marks, the hidden intent, Velvet's floor, a first-turn win, no countdown and the
  fight's end. Each switch has its own words: `bargain`, `godTricks` (lead, oneshot, off), `signature`, `spinOn` and
  `closing`.
- **Promise 18, the scales half**, is in `scales.test.ts`. A reader states its count. The starter prints no symbol at
  either tier, so it feeds no symbol count. Each symbol count's words say "other".
- **Words follow play.** A test plays seven readers in a planted fight of the pack: Carve, Darkslide, Showboat, Hold
  Tight, Dig In, Late Grab and Lean On It. For each, what it adds to the line and to her Block equals what its words
  say with that count.

## Breaks, each caught

| Break | Caught by |
|---|---|
| A reader's statement dropped | `mechanic.scales-said` (`mechanic.scales-missed`) |
| A statement of another count | `mechanic.scales-said` (missed and stray) |
| A card whose words say a count it does not read | `mechanic.scales-said` (`mechanic.scales-missed`) |
| A card past the budget | `content.card-words` (its path) |
| A card that exhausts said last, opening alike with flips that stay | `page.look-alike`'s reader `wordsAlike` |

## Tests carried and dropped

- **Carried:** look-alike read through the no-client root; the card-words budget read by the gate; the scales-said
  agreement read as the gate reads it; the breaks; the words following the data; the parts' numbers following the
  tuning; the rules following the switches; a reader's words matching what the play adds.
- **Dropped, each with its rule gone (synthesis 17):** half turns and "A spin of two half turns", Hold, the bail and
  Marble's "first bail", the gifts, Scout's fork `scoutTwice`, and the forks `quick-line`, `step-720`, `unwind`,
  `ride-pays` and `draw-grows` (none is in `LineTuning` now). The twelve old parts are dropped too.

## Verification

- `npx vitest run games/only-skating/test/words.test.ts games/only-skating/test/scales.test.ts`: 33 pass, 1 fails and 1
  is a todo. The failure is the pack's look-alike sweep. It plays the game through `observe`, which still throws
  "not built (T4 unit debt-hub)".
- `npx tsc -p games/only-skating`: no error in my paths.
- `pnpm yard check --stage T4 --game only-skating` in the lane:
  - pass: `content.card-words` (120 faces, longest 24 words), `mechanic.scales` (55), `mechanic.scales-said` (55),
    `content.board-ways`, `content.map-made`, `research.names-list`.
  - fail: `engine.promise-examples` and `mechanic.contract`, both on siblings' parts.
  - `page.look-alike` threw on debt-hub's stub.

## Decisions

| What | The alternative | Evidence | To overrule |
|---|---|---|---|
| Exhaust and Pocket are said first on a line card | core's order, which puts Exhaust last | the bench's exhausting flip opened "A flip." beside flips that stay, and `wordsAlike` listed it | in `words.ts` `dataWords`, move `leaves` after `out` |
| A card act is said after core's operations ("Gain 6 Block. Your Block does not fall ...") | the face's own order | it reads as a person says it, and no act reads what the others did | in `dataWords`, push the act where it stands |
| Symbols use article words ("A spin and a flip.", "Two Hands.") | numerals ("Spin 1") | synthesis 2.4 and 7.3 say "a spin", "a Hands" | `kindCount` |
| Skate with her is not in the rules | a rule for the secret ending | LN613 calls it secret, and the control names itself when it shows | add an entry to `rulesAt` |
| The codex Dark God's Wheels says 2 energy from a constant | wait for a tuning key | synthesis 3 gives 2, and `LineTuning.parts` has no key for it | add `parts.wheelsEnergy` to the contract and read it |

## Open

1. Sign Here belongs to unit debt-fight (`mechanics/debt/fight.ts`). The chassis words it with Exhaust last, so "Draw 2
   cards." opens alike with Scout's words while the one card exhausts. `page.look-alike` will list the pair once it
   runs. To fix it, put its debt clause first or say Exhaust first. `words.test.ts` holds it as a todo.
2. The root "hold" has two meanings. The plan's `scalesSaid` says "the Block you hold" and "you hold a Grip for", which
   is having. Dead Hang's count is `held` (synthesis 11.5), which is a hit put off. LN450 asks one meaning for a root.
   Both words are the architect's (`bible/plan.ts`, synthesis 11.5). Renaming the held count would clear it.
3. The codex arm's Dark God's Wheels (2 energy on a fight's first turn) is worded but not played. `landing.ts` reads
   the Wheels in the session arm only, and no tuning key holds the energy.

## Asks: answer lines for the integrator

- `T7-part-words`, the parts' half: "the fourteen parts are worded from the line's tuning in the new rules' words (no
  bail, Hold or gift; 'to the line' says what Shrine Nose and Cracked Deck add); mechanics/line/words.ts partWords,
  test/words.test.ts". Its other half, the gifts' words, is debt-hub's blessings.
- `T7-cold-words`, part (3), the parts' words, has the same answer as above. Parts (1), the foes' acts, belong to
  line-foes; (2), the statuses, to the pack; (4), the control names, to the client; and (5), the bible's lines, to the
  story.

## Left

- The pack's look-alike sweep test runs once debt-hub's `observe` lands.
- The whole-pack look-alike reading is a todo until Sign Here's words change.
