# A4 r2 p0, fixer: the face that says what the fight does

Reading round 2 against its judges found three faults, each mended at its cause with a regression test that fails
before the mend:

1. The chip on the seam's face (how much ore a card there digs) and the face's soft mark ran a dig rule of their own,
   not the fight's. On 142 of 360 cases (every digger, two tiers, five leads, with and without Keld's Stamp, three
   seams) they said something the fight does not do.
2. A tier a card keeps for the rest of a fight (Hone, Keld's Mark, Keld's Heirloom), and the tier Keld's Stamp gives a
   Pick, showed on no card in the hand. The hand showed tier 1, and the card fired at tier 2.
3. Keld's bench offered its cards at the starter's stone in every act, while every other offer arrives at the act's
   tier (LN439, LN440).

Every gate read here passes except `content.act-seams`, which waits on the owner. The judges LN442, LN444, LN445,
LN449, LN319 and LN325 hold over the round as it stands.

## What was done

### The face's dig is the fight's dig (LN446, LN457)

The integrator's open item 6 named this from author-act-three's report. The client's `digFires` and `faceSoft`
(`yard/games/delve/client/table.tsx`) replayed the dig by rules of their own. They missed these cases:

- Keld's Stamp: a Pick digs no more, but the chip still showed it digging.
- The Auger digs any metal, but the face called it too soft.
- Dowsing adds ore, and Hammer and Gad and Follow the Vein take ore first. The chip sized the dig without them.

The mend puts the dig in the one function the preview and the fight share. `preview` (`mechanics/course/forecast.ts`)
now records the seam's ore each fire digs (`Preview.dug`), read from the course's own count as the Work runs. The turn
carries it (`client/turn.tsx` `dugOf`, `client/shape.tsx` `CourseTurn.dug`). `digFires` reads only that. `faceSoft`
reads the card as the Work lays it (`keepsakes.ts` `keptData`, `ops/dig.ts` `canDig`), and is never soft when the
preview shows the card digging.

The same read found three places where the words and the face disagreed (LN443, LN448):

- The face's words named "A Pick or a Mattock" under Keld's Stamp. They now name only the starter's cards that dig
  under the keepsakes held (`faceDiggers`), "A Mattock" under the Stamp.
- `digWords` said "digs 4 of its 2" when Dowsing's ore made the dig larger than the seam's count. It now drops the
  share in that case.
- A Pick under the Stamp showed the seam glyph on its face while its words said it hits. Mended with item 2 below.

Test: `yard/games/delve/client/test/face-dig.test.tsx`. It runs the real step over 360 cases and compares the face's
dig chip, its hits, its soft mark and its words' share with the fight's dug events. At the head, 142 cases are wrong
and the words test fails. With the mend, all pass.

### A kept tier is on the card's face (LN449, LN450)

LN449 says no edge carries a mark the player cannot see. Hone, Keld's Mark and Keld's Heirloom keep a card a tier
higher for the rest of the fight (`CourseState.kept`). The card went back to the hand with its deck tier on its face.

- The course view now carries `kept`, the tiers each card keeps (`mechanics/course/index.ts`, `words.ts`
  `CourseView.kept`). The view's fixture in `test/probes-r9.test.ts` gained the field.
- `faceOf` (`client/table.tsx`) faces a card at its own tier, plus Keld's Stamp's tiers (`faceTiers`), plus the tiers
  it keeps. It uses the held keepsakes' data (`heldFace`), so the Stamp's Pick shows no seam glyph. Its words say
  "It fires a tier higher for the rest of this fight." when the tier is kept.
- Only a card in the run's deck reads a kept tier. An offer never does, though its uid can match. The forge's peek
  (`client/peek.tsx`) shows the card the forge would make, without the fight's tiers.

Test: `yard/games/delve/client/test/kept-tier.test.tsx` covers a plain Pick, Hone, Keld's Mark, Keld's Heirloom and
the Stamp's Pick. Each Work is run by the real step. The test checks that the tier shown in the hand is the tier the
card fires at next, and it checks the words and the peek. At the head, 4 of 5 fail (shown 1, fired 2). With the mend,
all pass.

### Keld's bench offers at the act's tier (LN439, LN440, LN461)

Author-act-two built LN440's split (`Economy.offerTierByAct`: Act 3 offers tier 3 or 4) for every reward. Keld's bench
is a prize stop. Its stated cards (the choice of three with the Drystone Wall the forge raises, `BENCH`) went through
`rollChoice`'s `prizeCards` branch, which always offered the found tier. In Act 3 the bench offered a stone card
against a deck near tier 4. That is the case LN439 names.

The mend is in core (`yard/packages/core/src/run/rewards.ts`). `actTier` is the by-act roll, taken out of `offerTier`.
`prizeTier` rolls each stated card's tier with it, on a key of its own (`rng-keys.ts` `prize(act, stop, "cards")`). The
key is saved on the roll (`state.ts`). A save made before the change has no key, and its cards come at the found tier.
A game without `offerTierByAct` is unchanged. Only delve states the split, and no other game's prize stop lists cards.

Test: `yard/games/delve/test/late-offers.test.ts`, "LN439: Keld's bench offers its cards at the act's tier, as a reward
does". It plays to the bench in each act over many seeds. Act 1 gives the starter's stone. Acts 2 and 3 give the act's
tier or one above, about half each. At the head, Acts 2 and 3 fail (every card tier 1).

### The judges, read against the round

- **LN442, LN444** (the light): these hold. Light the Room is a light: it stays lit beside the course, and its words
  say so. There is one count, `lightsLit`, and every card that makes or reads a light uses it. Wren's plate shows the
  count. The meadow's lamp on the front foe is a rule of that place, not a second count.
- **LN445, LN449** (no "worked"): these hold. No string a player reads says "worked". The word is left only in design
  drafts under `docs/yard/delve/`, in code comments, and in the graphics lane's style packet (ask `A4-edge-mark`). Item
  2 above was the part of LN449 that did not hold.
- **LN439** (late offers): this did not hold at Keld's bench (item 3). The rewards and the Trader follow the split.
- **LN319, LN325** (choices): these hold. The bench is a choice of three or none, and each kit piece is still given as
  its fight closes.

### Not changed

- `client/turn.tsx` `scalesOf` runs the Work on a copy through the same `work()` and the same rules, so its counts are
  the fight's. No mismatch was found. It still keeps part of the fight's state of its own. Ask `T7-temper-counts`
  stays open as the graphics lane filed it.
- A thing standing from an earlier Work still shows its hits on no card's face. The foes' after-marks carry the totals.
  It stays author-act-three's open item, with ask `A4-preview` to the harness.

## Measures

- New tests: `client/test/face-dig.test.tsx` (3), `client/test/kept-tier.test.tsx` (5), `test/late-offers.test.ts`
  (3 more). Each fails on the head's sources and passes on the mend. The head's sources were put back and the tests
  run, then the mend was restored and the diff checked as identical.
- Whole client suite (`games/delve/client`), at the last edit: 27 files, 583 pass, 2 expected fail.
- Gameplay and core tests (`games/delve/test`, `packages/core/test`): 119 files, 1,871 pass, 5 expected fail.
- Typecheck clean: `games/delve`, `games/delve/client`, `games/delve/client/test`, `packages/core`. `rules.json` is in
  step (`bible/sync-rules.ts --check`).
- Gate checks read one by one at the working tree. These pass: `engine.player-text-words` (819),
  `content.owner-numbers`, `story.no-text-says-no-effect` (1,612), `content.board-ways` (390), `content.map-made`
  (1,500), `story.pieces-read-as-intended` (121), `story.spine-must` (17), `story.dates-agree`, `fights.harder-pays`
  (6) and `fights.boss-acts` (3). `content.act-seams` fails; it is the owner's.
- Not read again: `fights.every-fight-ends` (over two hours). The fights' rules are unchanged, and only the bench's
  tiers rise. The stage's end reads it. The bands were not read either; they are A6's.

## The integrator's open items

- Item 6 (the face's dig): mended above. The standing things' hits stay open. `scalesOf` was read and found to agree.
- Items 1 to 5 and 7 belong to the owner, A6, the harness, graphics or round 3. They are carried below as they stand.

## Decisions made in the owner's place

1. **A kept tier is shown on the card's face, with the words "It fires a tier higher for the rest of this fight."** The
   alternative was a separate mark beside the card. LN449 asks for no mark the player cannot see, and the face is
   where a tier is read. To overrule, drop the `kept` term in `faceOf` (`client/table.tsx`). `kept-tier.test.tsx` then
   fails.
2. **The forge's peek leaves out the fight's kept tiers.** The forge makes a lasting card, and the kept tier ends with
   the fight. To overrule, pass `keeps` true in `peek.tsx` `nextFace`.
3. **Keld's bench rolls its cards' tiers as rewards do, in core, for every game that states `offerTierByAct`.** The
   alternative was a delve-only stop kind. The bench's cards are offers, and LN439 names offers. To overrule, have
   `prizeTier` return `foundTier(game)` in `packages/core/src/run/rewards.ts`. The bench test then fails.
4. **The face's words name only the starter's cards that dig under the keepsakes held.** The alternative was to keep
   naming the Pick and add the Stamp's exception. That is a longer sentence about a card that does not dig there.
5. **`digWords` drops "of its N" when the dig is larger than the seam's ore.** The sentence "digs 4 of its 2" cannot be
   true.

No owner number moved, so `changes.tsv` has no row. Nothing is committed: the stage's end commits.

## Open

1. `content.act-seams` (gate) fails until the owner answers `A4-seam-scenes` (LN370). `story.seams` (advisory) fails
   with it.
2. The run policy has no weight for Scoring Iron, Drill the Line and Freeze and Thaw. The fit was worse on held-out
   runs and is not installed (the integrator's).
3. `content.core-share` (band; ask `A3-share-laid`) and `content.counts-explained` (band, `noise.toward`; LN463) are
   A6's.
4. `content.boss-threatens` reads untrusted, because the measuring player is the cause.
5. Temper's opening, the Hard wins the late offers raise (18.0% to 30.5% on dev; the bench's tiers add to this,
   unmeasured), the first-hand rule and the routes' bands are A6's. Ask `A4-edge-mark` (graphics) is open.
6. Ask `T7-temper-counts` (graphics) is open: `scalesOf` keeps part of the fight's state of its own.
7. A thing standing from an earlier Work shows its hits on no face (author-act-three's; ask `A4-preview`, harness).
8. Fight-opening gifts that miss a later arrival (LN466, LN476) and `words.cold-read-list` (LN490) are round 3's.

## Left

- `fights.every-fight-ends` and the bands were not read after these mends.
- How much the bench's higher tiers raise Hard wins in Acts 2 and 3 was not measured. A6's tuning reads it with the
  rest of the late offers.
