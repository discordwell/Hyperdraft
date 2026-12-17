# A1 r1 p0: unit-4-examples-cards

Stage A1 (rules and engine) of `beast`, round 1, unit "examples-cards" of the architect's plan. Lane: the gameplay lane
of `beast`, branch `yard/beast/A1`. All of it is uncommitted in the lane. Paths under `yard/games/beast/` are
shortened to `examples/`, `mechanics/`, `test/` and `bible/`.

**In one line.** The 19 card examples are written and pass through the real `step`. Synthesis section 11 is printed
again from the pack, and the ask `T7-example-stale` is closed.

## What I wrote

- `yard/games/beast/examples/cards.ts`: `CARD_EXAMPLES`, the 19 ids in the file's header, no more and no fewer.
  - Each example plays a room of the pack on Regular, at the pack's numbers.
  - Every shuffle an example reaches is stated.
  - Titles are plain player sentences, with no ids and no document names (`docs/yard/harness/WORDS.md` rule 7).
- `docs/yard/beast/mechanic/synthesis.md` section 11: the boss fight printed again from the example `worked-example`,
  marked "A1 r1, 2026-12-17; ask T7-example-stale".

## The examples

Each one runs in `test/examples.test.ts` (the rules unit's file), titled with its rules and promises from
`bible/rules.json`.

| Example | Rule | Promise | What it plays |
|---|---|---|---|
| hand-five | cage.hand | 2, 12 | A hand of five, energy 0, all five played, a played card refused, five again next turn |
| played-stays-out | cage.hand (shuffle) | 12 | Read Me the Rules empties the draw pile mid-turn: the shuffle takes only earlier turns' cards |
| kept-alone | cage.kept | (14 is test-held) | A deck of only the three kept cards cages a Drain Hands: noise, bars, calm |
| first-hand | cage.first-hand | 13 | No Duck in the top five: the first Duck below moves up to be the fifth card |
| first-hand-shuffle | cage.first-hand (shuffle) | | The third turn's hand, from the next shuffle, is left with no Duck |
| put-back | cage.put-back | 12 | Six cards, the choice pending (plays refused), Hello put back, the next hand opens on it |
| put-back-twice | cage.put-back (twice) | | Each Read Me the Rules draws two new cards; the second put-back sits on the first; the next hand opens on both |
| hype-holds | cage.hype | 16 | Hype 4 holds over two of the things' turns; Surprise! reads none of it |
| megaphone-turn | cage.hype | 16 | Megaphone adds Hype 4 to an aimed card only, ends with the turn, and goes to the discard pile |
| reveal-spends | cage.hype | | The Big Reveal spends 4 Hype for 12 on each loose thing; Hype 0 stays 0 |
| unboxing-floor | cage.hype | | The Unboxing frightens 6 at Hype 0 and says it read none; 18 at Hype 4, which it keeps |
| big-noise | cage.big-noise | | Loud 1 adds nothing, Jump Scare adds 3, Wall of Sound reads it, and it is 0 next turn |
| big-noise-twice | cage.big-noise (twice) | | Jump Scare then Hype Man: noise 3, then 6; the Walls after them read 9, then 18 |
| hundred-days | cage.picks | 18 | The guard (push 16) is shut alone for a hundred days in a cage 26 short; the 6 bars stay |
| hundred-empty | cage.picks | 18 | A Hundred Days is refused on an empty cage and taken once a guard runs in |
| last-one-in | cage.picks | 18 | Surprise! is legal on every loose thing; Last One In is refused until one is at half nerve, then takes the one with most nerve |
| hider-found | cage.hider | 15 | Surprise!'s Loud does not find the coat rack; Selfie aimed at it does, and its intent stays shown |
| count-prize | cage.count | 9 | A prize takes the Counting Man's first move; his count is 1, then 2 (Seek 9, then Peek 6 twice) |
| worked-example | cage.door | | Synthesis 11's fight, as below |

## The worked example and section 11

The fight is the reference player's: the expert, T2 with a boss by C3 4,6,4. It plays synthesis 11's room and deck on the
pack, on dev seed 1,000,024 (the seed section 11 has always used), on Regular. The example states that seed's three
shuffles and checks every number section 11 prints.

The fight runs five turns and ends at 33 of 70, with a cell of two on turn 2 and a cell of one on turn 5. Round 5's
fight on the same seed also ran five turns and ended at 32. `pnpm play --game beast --example worked-example` deals the
fight in the text game.

## The measures, from these examples

- **The second use against the first (`stack.second-use`):**
  - **cage.put-back.** Each Read Me the Rules draws two new cards, so the second use matches the first, and the next hand
    opens on both cards put back. Before the rules unit's mend (`mechanics/cage/port.ts` `drawBelowPutBack`, regression
    `test/put-back.test.ts`), the second one drew the first's put-back: one new card, and the first put-back undone. I
    met this while writing the example; the rules unit had already mended it, so put-back-twice plays the mended draw.
  - **cage.big-noise.** Each big card adds its Loud of 3, so the second is worth what the first is. A Wall of Sound after
    one big card reads 9 bars, and one after both reads 18.
- **Edges and do-nothing plays these examples meet** (for the rules unit's two measures):
  - A Hundred Days and Last One In are refused when nothing fits.
  - The Unboxing at Hype 0 frightens its floor and says it read no Hype (`idle` noHype).
  - Turn It Up at Hype 3 draws nothing and says so (`idle` fewHype; worked example, turn 2).

## Checks run

- `test/examples.test.ts` and `test/rules-file.test.ts`: green with all three example files in, 63 tests.
- `tsc` on beast: clean on my file. The neighbour's half-written `test/end-said.test.ts` has errors.
- The text game deals `worked-example`.
- No card, relic, foe or place was added, so the art handoff is unchanged.

## Decisions

- **The worked example is on Regular, on section 11's own seed.** This keeps the doc's table (the Counting Man's nerve
  68) and lets the rounds be compared. On Hard the same seed plays the same five turns against nerve 75. To overrule:
  state `difficulty: "hard"` and print section 11 at 75.
- **kept-alone shows what the kept cards make sure of: a deck of only those three cages a thing.** No encounter example
  reaches Nan's shop, so her refusal to take the last copy stays held by `test/pack.test.ts` "promise 14". To overrule:
  build a run-level example form for module games that reaches the shop.

## Done and open

- Done: the 19 examples, section 11, and the closed ask `T7-example-stale`.
- Open: nothing of my own.
