# A3 r2 p0: confirm

Seat `confirm`, stage A3 (the pool) of `beast`, round 2 (critics and a revision), part 0, shape `several`. Lane: the
gameplay lane of beast, branch `yard/beast/A3`, base `000dfe21d`, with the revise's and the fixer's work uncommitted.
This seat changed no file in the lane. Notes: `run/notes/A3-r2p0-confirm.md`. Scratch: `pnpm yard stage scratch A3
--game beast --round r2 --part p0 --seat confirm` (each test and check output).

Every path is from the lane's root unless it starts `run/`.

## 1. In short

- The referee gave six findings of the gate's own words, G1 to G6, each marked `of: "gate"`. The fixer mended all six,
  and each holds on the lane as it stands.
- G1 to G4 each have a named test, and all four pass. For each, the code before the mend gives the old words or lacks
  the trophy, so the test fails without the mend.
- G5 is a design list and G6 is two asks, so neither has a test. G5's reasons are in the code. G6's count of 19 red
  client tests was read here again, and it matches.
- Nothing goes back for a look round.

## 2. The gate's findings, one by one

| Finding (worst) | Verdict | Where | The test that holds it |
|---|---|---|---|
| G1. Dare faces print base stakes under Stunt Mat, Prize Budget and Double or Nothing (2) | **Mended** | `yard/packages/core/src/mechanic.ts`: `cardOp.text` takes `CardOpTextAt` (the game and the relics held). `mechCardOpText` and `ops/mech.ts` pass the run's relics. `yard/games/beast/mechanics/cage/words.ts` `otherClause` passes `held`. In `yard/games/beast/mechanics/dare/index.ts`, `betText` reads `dareTuning(game)`, `forfeitAt` and `payTimes`, and `forfeitFor` and `pay` read the same two functions. The hand (`packages/core/src/text/hand.ts`) and the offer (`observe.ts`) pass the run's relics. | `yard/games/beast/test/words.test.ts` "a dare face says the stakes the run's trophies set: half the forfeit, Prize Budget's price, twice the pay": Stunt Mat gives 3, Prize Budget 9, both 5, and Double or Nothing 20 (40 on Triple Dog Dare). It passes. |
| G2. No trophy makes or spends cards used up (2) | **Mended** (the pool's half) | Everything Must Go, a new rare: `content/relics.ts`, `content/pool/skeleton.ts`, and `mechanics/cage/ops/giveaway.ts` (`hear`, rule, words, worth). Its port verb `CagePort.useUpTop` is in `mechanics/types.ts`, the real and dry ports in `mechanics/cage/port.ts`, and `test/helpers/fake-room.ts`. It names the card it uses up (the next one a draw would take) and never takes a kept card. | `yard/games/beast/test/pool/giveaway.test.ts`: "Everything Must Go: each card used up takes one more from the draw pile...", "...with Clearance Sale...", and "...takes the next card a draw would take, passing a kept card and the cards put back". All three pass. |
| G3. Thumbnail Face holds The Unboxing's whole act (1) | **Mended** | `mechanics/cage/pool/show.ts`: Thumbnail Face is now `scare`, `blockByHype`, `onCamera`, and The Unboxing stays `scare`, `scareByHype`. `blockByHype` is in `mechanics/types.ts` and `mechanics/cage/ops/show.ts`, and in `HYPE_EVS` in `words.ts`. | `yard/games/beast/test/pool/show.test.ts` "no card of the pool holds a reader's whole act, numbers removed: Thumbnail Face no longer holds The Unboxing's" (every kind, both faces) and "Thumbnail Face gains 1 Block for each Hype...". Both pass. The two checks the referee asked to read again: `content.count-twice` passes (15). `content.counts-explained` fails only on the big noise's turn claim, the open ask `A3-noise-turn-makers`, and On Camera holds. |
| G4. The big noise's sentence is false under Feedback Loop (1) | **Mended** | `content/relics.ts` `NOISE_CARRIERS` lists every trophy that gives a `carryBps`, read from the pack. `mechanics/cage/counts.ts` builds the sentence from that list: "...but for what Echo Chamber and Feedback Loop carry over." `mechanics/cage/trophies.ts` `noiseCarrier` reads the same list. The client's chip tip (`games/beast/client/cage.tsx` `COUNT_SAYS`) comes from `cageCounts()`, so the client shows the new sentence. | `yard/games/beast/test/pool/trophies.test.ts` "the big noise's sentence names every trophy that carries it, Feedback Loop among them". It passes. |
| G5. The caps list misses three spellings this round made (1) | **Mended** | Each of the three is named as a kept cap, with its reason, where it is built in `mechanics/cage/trophies.ts`: `noiseCarrier` (Feedback Loop over Echo Chamber), Studio Audience's `init` (the biggest cell) and Foam Finger's `ran` (each turn's first run-in). The fixer's report has the same three in its caps table (`run/results/A3/r2/p0/fixer.md` section 3). | None: a design list. |
| G6. Two asks give a cause the build took out (1) | **Mended** | In `run/asks.jsonl`, `A3-r2-client-moved` now says 19 red of 450, and item (2) gives the cause as Starstruck stacking, not a push. `A3-held-falls-walks` no longer has the Starstruck clause. I read the client suite here again (`vitest --config games/beast/client/vitest.config.ts`): 19 failed of 450, in 8 files, the same tests the ask lists. | None: asks. |

### What the fixer's report claims, held against the lane

- **G2's premise.** The fixer says `content.core-share` counts a trophy that pays as one that makes or spends. That is
  true: `harness/checks/content/core-share.check.ts` builds `relicsMake` from roles `makes` or `pays`.
- **The `content.core-share` band.** It still fails, on one fault: "used up: 1 trophies act on it (beast_must_go), 1
  of them making or spending it; at least 3". The probe sees only the new maker. The four paying trophies wait on the
  harness's ask `A3-share-heard`. That is the referee's own open item about the probe, not G2.
- **The three word and text checks**, read here: `engine.text-from-data` passes (189), `engine.player-text-words`
  passes (563) and `content.card-words` passes (246).
- **The beast suite**, read here (soak left out): 1,213 pass and 1 expected fail, in 42 files.

## 3. Open

Nothing. Every finding of the gate's own words is mended. The open items the referee and fixer carry stay theirs and
are routed as they gave them: the routes measure on stale content, `A3-share-heard`, `A3-noise-turn-makers`,
`A3-trap-race`, the client reds with graphics, T1 to T5 to A6, and O1 to O8 to the owner.

## 4. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| G2 is mended though `content.core-share` still fails | Return G2 in `open` | G2's mend was "a trophy that makes or spends the count". Everything Must Go makes it, and the band's only fault now names the probe's half, which the referee gave to `A3-share-heard` | Return G2 for a look round |
| Each test was judged to fail without its mend by reading the diff, not by reverting the lane | Revert each mend in a copy and run the test | This seat writes no lane file. Before the mends, `betText` read `DARE_TUNING` with no relics (7 health under Stunt Mat), Thumbnail Face held `scareByHype`, the sentence named only Echo Chamber, and `must_go` did not exist | Revert in a scratch copy and run the four tests |

## 5. Late notes

At my last read the file held 135 rows (LN6 to LN432, with S1-Q1 and S1-Q2), and none came while I worked. The result
lists every row. Taken:
- LN432 and LN385: each gate finding of this one fix round is confirmed mended.
- LN384: the round's work is kept, and this seat wrote no lane file.
- LN124, LN153, LN154, LN172, LN174 and LN177: each is read in the test or check that holds G1 to G4.

Every other row is placed at another stage, or is no finding of the gate's own words.

## 6. Done and open

**Done.** I held G1 to G6 against the lane as it stands. All six are mended, and four have passing regression tests.
I read the client suite again (19 red, matching the ask). I ran six checks in the lane: three word and text checks,
`content.count-twice`, `content.counts-explained` and `content.core-share`. I ran the beast suite.

**Open.** Nothing from this seat. No card, trophy, foe or place was added, renamed or dropped by this seat, so no art
handoff was written. The fixer wrote the round's handoff, with `relic.beast_must_go` added.
