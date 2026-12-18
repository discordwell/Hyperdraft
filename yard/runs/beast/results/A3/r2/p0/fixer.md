# A3 r2 p0: fixer

Seat `fixer`, stage A3 (the pool) of `beast`, round 2 (critics and a revision), part 0, shape `several`. Lane: the
gameplay lane of beast, branch `yard/beast/A3`, base `000dfe21d`, with the revise seat's work uncommitted beside mine.
Notes: `run/notes/A3-r2p0-fixer.md`. Scratch: `pnpm yard stage scratch A3 --game beast --round r2 --part p0 --seat
fixer` (each check's output, the fire census, both readings of the client suite).

Every path is from the lane's root unless it starts `run/`. The work stands uncommitted in the lane for the stage's end.

## 1. In short

- **The referee's six findings of the gate's own words (G1 to G6) are each mended at their cause.** Five have a
  regression test that fails without the mend. G5 is a design list, and G6 is two asks, so neither has a test.
- **G1:** dare faces now print the whole-run stakes the run's trophies set. Core's `cardOp.text` takes the game and the
  relics held.
- **G2:** the Giveaway gets its first trophy that makes the used-up count: **Everything Must Go**, a new rare. Its port
  verb is `useUpTop`. The referee's premise was half wrong. `content.core-share` counts a trophy that pays as "making
  or spending", so the band waits only on the probe (ask `A3-share-heard`). Section 2.2 gives the detail.
- **G3:** Thumbnail Face reads Hype as Block, not Fright, so it no longer holds The Unboxing's act. My first mend made it
  read the On Camera on its thing. That broke On Camera's counts reading, so I replaced it (section 2.3).
- **G4:** the big noise's sentence names every trophy that carries the noise, from the pack. The carry rule reads the
  same list.
- **G5:** the three new caps are named and kept, each with its reason, in the code and in section 3.
- **G6:** the client suite, read on the final pool, has 19 red tests of 450. They are the same tests the asks name; the
  revise's count of 18 was off by one. Both asks are corrected, and the art ask for the new trophy is filed.
- **Open:** `bold.routes` and `bold.spike-proved` will read `routes.json` as stale. The revise's routes measure is still
  running on the content from before this seat (section 7).

## 2. The referee's findings, one by one

### 2.1 G1: dare faces print base stakes under three trophies (L52)

The cause: the cage words a dare's bet through core's `Mechanic.cardOp.text(ev, n, said)`, which takes no run. The
dare's `betText` read the decided numbers, `DARE_TUNING`.

- `yard/packages/core/src/mechanic.ts`: a new optional fourth argument for `cardOp.text`, `at?: CardOpTextAt`. It
  holds the game and the relics the run holds, as `cardText` is given them. `mechCardOpText` passes it, and so does the
  mech op's text (`yard/packages/core/src/ops/mech.ts`), with the run's relics where the text is read for a run. A
  module that ignores the argument is unchanged.
- `mechanics/cage/words.ts` `otherClause`: it hands the relics held to the other module's clause.
- `mechanics/dare/index.ts`:
  - `betText` says the game's tuning (`dareTuning`).
  - The forfeit comes from `forfeitAt`: halved under the Stunt Mat, with Prize Budget's price on top.
  - The pay comes from `payTimes`: twice under Double or Nothing.
  - `forfeitFor` and `pay` read the same two functions, so the face and the rule cannot part.
  - The step for each dare already open stays the hand's dry play (ask `A3-dare-stakes`).
- Test: `games/beast/test/words.test.ts` "a dare face says the stakes the run's trophies set: half the forfeit, Prize
  Budget's price, twice the pay". It covers Last to Leave with none held, the Stunt Mat (3), Prize Budget (9), both
  (5) and Double or Nothing (20 prize money), and Triple Dog Dare under Double or Nothing (40).

### 2.2 G2: no trophy makes or spends cards used up (LN177)

The referee's premise was half wrong. In `content.core-share`, a trophy is "making or spending" when it either makes or
pays (`harness/checks/content/core-share.check.ts`, `relicsMake`). The A3 verdict shows this: "trophies 31 of 56, 31
making or spending it". So the band fails only because the probe sees none of the four paying trophies (ask
`A3-share-heard`). With that ask answered, they pass the band alone.

I built the maker anyway (judge-buildable 7.7). It is the route's only trophy that raises its count. It is also the one
trophy the probe as built can see, because holding it raises the count.

**Everything Must Go** (rare, the Giveaway's): "Each time you use up a card from your hand or by playing it, the next
card you would draw that is not Put Up Bars, Duck or Hello, Everybody! is used up too."

- It never takes a kept card, because Duck is the means LN153 asks every deck to hold.
- It takes from below the cards put back, as a draw does (`drawBelowPutBack`). So "it waits for your next hand" stays
  true.
- It takes no card of its own. The cards it takes are heard at once by Gift Bag, The Prize Wheel and Biggest Giveaway
  Ever.
- Clearance Sale's price is not charged for them, because its words say "from your hand".
- It acts inside a card's play, so the used-up count's claim "raised by a card" stays true.
- The number is a draft, set high: one more card for each (`GIVEAWAY_TROPHIES.must_go.more`). Its price is the deck it
  takes (P1).

Where:
- `mechanics/types.ts`: `CagePort.useUpTop`, and the key `must_go`.
- `mechanics/cage/port.ts`: the real port and the dry port (`nextDrawn`, `isKept`).
- `test/helpers/fake-room.ts` and the stand-in port in `test/words.test.ts`.
- `mechanics/cage/ops/giveaway.ts`: `hear`, the rule, its words, its worth and its line, and Biggest Giveaway Ever's
  value at a leaf.
- `content/relics.ts`: 12 rares. `content/pool/skeleton.ts`: the trophy, and the Giveaway's spike trophies.
- `bible/plan.ts`: 62 decided trophies, 58 in the pack.
- The name passes `titles.py check`, and the list lints (10,425 titles; LN30).

Tests, in `games/beast/test/pool/giveaway.test.ts`:
- "Everything Must Go: each card used up takes one more from the draw pile, Gift Bag hears both, and it takes none of
  its own"
- "Everything Must Go with Clearance Sale: the cards it takes from the draw pile cost no health, the card given from the
  hand does"
- "Everything Must Go takes the next card a draw would take, passing a kept card and the cards put back", through the
  real port in a fixture fight
- Its words and its worth have entries in the existing words and worth tests.

### 2.3 G3: Thumbnail Face holds The Unboxing's whole act

**First mend, reverted.** A new word, `scareByCamera`: Fright for each On Camera on the thing, the referee's second
mend. On the lane, `content.counts-explained` then failed On Camera, which "showed what it does in 8 of 55 fights"
against 24 runs. The referee's run had passed it.

The cause: Hype is shown only in a deck that holds a Hype reader (`mechanics/cage/words.ts` `HYPE_EVS`). The reading's
deck of On Camera's makers held none once Thumbnail Face stopped reading Hype. So On Camera's Hype moved nothing the
reading could see.

**The mend kept: the referee's first mend.** A new show word, `blockByHype` ("Gain 1 Block for each Hype"). The Hype is
kept. No Show card holds this shape; Cool Down spends the Hype.

- Thumbnail Face: "Frighten a thing 5. Gain 1 Block for each Hype. Put it On Camera: ... Loud 1." Its better face
  frightens 7.
- Its floor is a point above the revise's 4 and 6, for the Fright it no longer reads.
- Where: `mechanics/types.ts` (`POOL_WORDS.show`); `mechanics/cage/ops/show.ts` (act, words, worth, `grows`,
  `hypeWorth`); `mechanics/cage/words.ts` (`HYPE_EVS`, and Second Camera's twice); `mechanics/cage/pool/show.ts`;
  `content/pool/skeleton.ts`.
- On Camera's claims now say what play shows. In the lane, on the final code, On Camera showed what it does in 46 fights
  of 55. The move play showed most was Block in 13, and a foe's health in none. The claims became count and Block, and
  the sentence ends "turn it into Fright or Block".
- Tests, in `games/beast/test/pool/show.test.ts`:
  - "no card of the pool holds a reader's whole act, numbers removed: Thumbnail Face no longer holds The Unboxing's".
    It covers every kind at both faces.
  - "Thumbnail Face gains 1 Block for each Hype, the Hype kept, the Hype its own scare is paid in it".
  - The face's words, and On Camera's sentence and claims.

T2 (whether it starts by itself) is A6's. It still feeds Hype through On Camera and reads it, now as Block.

### 2.4 G4: the big noise's sentence is false under Feedback Loop

- `content/relics.ts`: `NOISE_CARRIERS` is every trophy whose numbers give a `carryBps`, read from the pack.
- `mechanics/cage/counts.ts`: the sentence names each carrier. It now ends "It is gone when the turn ends, but for what
  Echo Chamber and Feedback Loop carry over."
- `mechanics/cage/trophies.ts` `noiseCarrier`: the carry rule, its line and its leaf value read the same list, and the
  biggest share held carries. A new carrier is therefore named and acts together.
- Tests, in `games/beast/test/pool/trophies.test.ts`:
  - "the big noise's sentence names every trophy that carries it, Feedback Loop among them"
  - A held-together case in the Feedback Loop test

### 2.5 G5: the caps list misses three spellings

Each is kept, with its reason written where it is built (section 3).

### 2.6 G6: two asks give a cause the build took out

I read the client suite on the final pool (`vitest --config games/beast/client/vitest.config.ts`): 19 red of 450, in 8
files. They are the same tests, before and after this seat's last change. They are exactly the ten tests
`A3-r2-client-moved` names, its "not this round's" Hype test, and the eight of `A3-client-reds`. The revise's 18 was a
miscount.

The Starstruck test fails because Starstruck stacks since A3 r1 (B6). `content/index.ts` `statusCounts` no longer says it
"none", and the cause is not a push. In `run/asks.jsonl`:
- `A3-r2-client-moved`: the count is now 19, item (2)'s cause is corrected, and Everything Must Go joins item (3)'s pool.
- `A3-held-falls-walks`: the clause "a Starstruck thing pushes less" is removed.

## 3. Caps (G5), kept with their reasons

| Where | The cap | Why it stays |
|---|---|---|
| Studio Audience (`mechanics/cage/trophies.ts` `init`) | It reads only the block's biggest cell, a top over cells. | B17: it pays a run that built one big door with no threshold. Every cell's heads would pay what every deck makes as it cages (LN297). |
| Foam Finger (`trophies.ts` `ran`) | Each turn's first run-in pays nothing. | Judge-sameness 1.4: it parts the trophy from The Crowd Goes Wild's count, because every thing a won fight cages runs in once. The chain after it pays with no ceiling. |
| Feedback Loop over Echo Chamber (`trophies.ts` `noiseCarrier`) | Held together, the bigger share carries, so Echo Chamber's half is never read. | No share past the whole can be said. Echo Chamber is the rare tier's carry, and Feedback Loop the boss tier's go-all-in (L21, P1). Whether both stay is the owner's reading O5. |

Everything Must Go adds no cap. The constant `more` is the number of cards it takes for each card, and no ceiling
applies.

## 4. What I ran, in the lane, on the final code

- `games/beast/test` (fast, sweep left out): 1,219 pass and 1 expected fail.
- `tsc`: `packages/core`, `packages/sim`, `packages/discover`, `games/beast`, `games/beast/client` and
  `tsconfig.test.json` are clean.
- The client's test typecheck is red at `cage.test.tsx` 552, as before (`A3-r2-client-moved`).
- `games/beast/audio` passes. `games/beast/art` is red on `beast_cardboard_box`, as at the base (`A3-client-reds` item
  5).
- Checks:
  - Pass: `content.card-words` (246), `engine.text-from-data` (189), `engine.player-text-words` (563),
    `content.owner-numbers`, `mechanic.contract`, `engine.promise-examples` (25), `content.count-twice` (15).
  - `content.counts-explained` fails on one fault only: the big noise's turn claim (`A3-noise-turn-makers`), as at the
    referee's reading. On Camera holds, showing what it does in 46 fights of 55.
  - `content.core-share` fails on one fault only: "used up: 1 trophies act on it (beast_must_go)", where the band
    wants three. Before this seat the count was 0 (`A3-share-heard`).
- The fire census (`pnpm sim:coverage --game beast --workers 4`, written to `run/lab/coverage.json`): 3,000 encounters
  and 300 runs for each of random and greedy, and 500 T2 runs drafted by `players/run-policy.json` (492 won); 0
  problems. No card is never played. Eleven relics never fired, the same eleven the plan names in `unfired`: the ten
  boss trophies and Double or Nothing. Everything Must Go fires in whole runs. `content.fire-census` passes (181).
- The art handoff (`pnpm art:handoff --game beast`, to `run/`): 1 added, `relic.beast_must_go`. Nothing was dropped or
  renamed. Its picture is asked (`A3-card-must-go`).

## 5. Asks

- Filed: `A3-card-must-go` (graphics), the new trophy's picture and stand-in.
- Corrected: `A3-r2-client-moved` and `A3-held-falls-walks` (G6).
- Thumbnail Face's picture ask (`A3-card-thumbnail`) stands. Its subject, a scare that puts the thing on camera, is
  unchanged.

## 6. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| G2's maker doubles the count from the draw pile, inside a card's play, never a kept card | A turn-start give-away from the hand | The turn search gives only junk from the hand (`A3-give-choice`). A turn-start rise would make the used-up count's claim "raised by a card" false. The draw pile below cards put back is where a draw takes from. | `GIVEAWAY_TROPHIES.must_go.more`, or its rarity in `content/relics.ts` |
| Build G2 though the band passes without it once the probe is mended | Leave G2 to `A3-share-heard` | The check counts pays as making or spending. The route had no trophy that raises its count. | Remove `must_go` from `POOL_TROPHY_KEYS` |
| G3: Block for each Hype on Thumbnail Face | Fright for each On Camera on its thing (built first) | That shape dropped On Camera's counts reading from passing to 8 of 55 fights. Block keeps a Hype reader in its makers' deck: 46 of 55. | Swap `blockByHype` in `mechanics/cage/pool/show.ts` |
| G1 through core's `cardOp.text` with the run | The cage words the dare's stakes itself | The bet's words stay the dare's, and one function prices both the face and the rule | Revert `CardOpTextAt` |
| G6: edit the two asks' lines in place | Append correcting lines | An id appears once in the file | Restore the lines from git |

## 7. Open, worst first

1. **`bold.routes` and `bold.spike-proved` will read `run/lab/routes.json` as stale (`bold.stale-routes`).** The
   revise's routes measure started at 13:36Z on content `00197ce90cae214f` and is still running (3,040 of a growing
   3,124 at 15:30Z). This seat changed the content hash (Thumbnail Face, the new trophy). The measure must be run again on the
   final pool, niced, at most two workers. Its cache keys on the content, so it starts over.
2. **`content.core-share` on "used up"** waits on `A3-share-heard`. The probe as built sees one trophy, the new maker,
   where the band wants three. With the ask answered, the four paying trophies count too.
3. **`content.counts-explained`'s big noise turn claim** waits on `A3-noise-turn-makers`, as before.
4. **The beast client suite (19 red) and its test typecheck** wait on graphics (`A3-r2-client-moved`, `A3-client-reds`,
   `A3-card-must-go`).
5. The referee's tuning items T1 to T5 are A6's. Readings O1 to O8 are the owner's. None was taken here (LN385).

## 8. Left

- No routes measure, census, growth, pool census or fight-ends reading was made. The gate makes each, or they belong to
  another stage.
- No tracked source file shrank by half.

## 9. Late notes

135 rows at my last read (LN6 to LN432, S1-Q1, S1-Q2). I read the file at the start, at each append to my notes, and
before this report. None came while I worked. The result lists every row. Those taken:

- **LN10, LN12, LN412:** the new trophy's name, Everything Must Go, is a closing-down shop's sign, sending up giveaway
  videos. It names no real video, product or brand.
- **LN14:** `blockByHype` states what it grows with (`grows`: your Hype), and the plan's words for that count read its
  face.
- **LN30:** the new name passes `titles.py check`, and the list lints.
- **LN124, LN356:** the dare face says "prize money", and the trophy says "used up".
- **LN153, LN154:** Everything Must Go never takes Put Up Bars, Duck or Hello, Everybody!, so every deck keeps its means
  to calm and to cage (with a test).
- **LN172, LN229, LN232:** the big noise's sentence names its carriers. On Camera's claims say what play shows (46 of 55
  fights). The used-up count's claims stay true.
- **LN174:** `content.count-twice` passes on the final code.
- **LN176, LN183:** a trophy that makes the Giveaway's count, and a Hype reader of a new shape on the Show's maker.
- **LN177, LN189:** the Giveaway's count gets the maker trophy the band asked for; the probe's half is `A3-share-heard`.
- **LN247:** the new trophy is there for how it works with Gift Bag, The Prize Wheel, Biggest Giveaway Ever and the
  readers, and no card names that.
- **LN384, LN385, LN432:** this is the one fix round. The revise's work is kept, every gate finding is taken, and what is
  open is carried with its owner.

Every other row is placed at another stage, or answers another stage's question, and this round's gate findings do not
bear on it. LN256 and LN364, placed here, are the referee's tuning carried to A6 and the opening's draw, which this seat
did not change.
