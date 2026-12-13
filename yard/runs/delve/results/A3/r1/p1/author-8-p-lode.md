# A3 r1 p1: author-8-p-lode, the part P-lode

Seat `author-8-p-lode`, stage A3 (the pool) of `delve`, round 1, part 1, shape `author`. Lane `yard-trunk-lanes/gameplay`,
uncommitted (the stage's end commits). Notes: `run/notes/A3-r1p1-author-8-p-lode.md`. Scratch:
`yard-trunk-lanes/delve/scratch/A3/r1/p1/author-8-p-lode/` (the probes `probe.ts`, `probe-term.ts`, their outputs).

## 1. Done

The four paths of the part, and nothing else:

- `yard/games/delve/content/pool/lode.ts`: the 15 lode cards, each its skeleton's (the contract test finds none off).
  Burst the Vein reads `oreBeyond` at M a count (LN167 R5, cap 6); Struck Lode and Muffle as built (LN80 dated).
- `yard/games/delve/mechanics/course/ops/dig.ts`: the dig and the five ops S25 to S29 (`faceAt`, `digAll`, `seamAdd`,
  `oreExtra`, `oreTwice`), `deep` (S30), `faceOps` for `onFace` (S31), the ore's books, the keepsake points `dig` (Pick
  Strap) and `digs` (Keld's Stamp), and the lode's leaf term `lodeTerm`.
- `yard/games/delve/client/ops/dig.tsx`: the five ops' lines (no stub).
- `yard/games/delve/test/pool/lode.test.ts`: 40 tests; 39 pass. S31 fails until the Work fires `faceOps` (join 1).

`tsc` is clean on my files in the game's and the client's projects.

## 2. The ore's books

Every dig goes through one function (`take`), so a count reads one number:

| Field | Holds | Paid | Read by |
|---|---|---|---|
| `dug` | the seam's ore dug, Dowsing's with it | yes | `progress`, `oreDug` |
| `loose` | ore shaken loose (Struck Lode, Shake Loose, Pick Strap) | yes | `oreDug`, `oreBeyond` |
| `beyond` | loose ore; all of Hammer and Gad's dig; all of a dig along Follow the Vein; any other dig past what the seam held as the fight opened (Dowsing's); one count more a seam ore for each Mother Lode standing | no | `oreBeyond` (Burst) |
| `extra` | Ore Cart's ore | yes at the close (P-rules); the leaf's `orePaid` not yet (P-roads) | none |

`oreDugOf(c) = dug + loose` and `oreBeyondOf(c) = beyond` are exported; P-counts' `countOf` reads both. A Pick on the
face feeds `beyond` nothing (LN167 R5). Copies add: each Mother Lode and each Ore Cart standing adds its own (R3; the
referee's finding 9).

## 3. Joins for P-roads or the integrator

Each is one call into dig.ts, in a file this part does not write:

1. `work.ts` `fire`: after `dig(...)`, fire `faceOps(s.data)` as the card's ops. Plug Drill's Cracks and S31 wait on it.
2. `words.ts` `courseText`: say the dig as `digWords(data, data.digs * digAt(t, tier), digCondition(t), (o) => opText(o, tier, t, say))`.
   Until then the Auger's face says "no more than one metal softer than the seam", which is false for a deep digger.
3. `value.ts` `courseValue`: add `leaf.lodeTerm * lodeTerm(c, t, data, b, drawShare(es, c, t, (cd) => cd.ops.some((o) => o.op === "hitPer" && o.count === "oreBeyond")), horizon)` outside the mend's cap, with `LEAF.lodeTerm` 0.25.
   Without it the measuring player cannot see the count, never lays Mother Lode, and rarely lays Follow the Vein (section 5).
4. `types.ts` `WorkRules` gains `held?: readonly string[]`, filled from the run's relics where the rules are built.
   `heldBy` reads it already; until then Pick Strap and Keld's Stamp do nothing in a fight.
5. The row's view and the text game decide whether a hand card digs with `canDig(data, tier, t, metal, digsOf(card, data, held))`.
   This covers the Auger's any metal and Keld's Stamp.

## 4. Tests in other parts' files that my change breaks

Burst the Vein now reads `oreBeyond` at M (LN167 R5, cap 6). These tests still expect the old count of 1 for each ore dug:

- `test/work.test.ts` promise 22, "Burst the Vein counts its ore": expects [3, 3]. It is now 3 loose × M = [15, 15].
- `test/scales.test.ts` "the pack's 22 course cards": expects `burst: [SCALES.oreDug]`. It is now `SCALES.oreBeyond`.
- `test/course.test.ts:1292`: Burst's words.
- `client/test/rendered.test.tsx` F4: it sets `dug: 3` and expects a count of 3. Set `beyond: 3` instead.
- `players/decks.ts` lode decks (P-rules): Burst reads 0 there. Take one of `motherlode`, `gad`, `shake` with it.

## 5. The probe: does the strong player fire the cards

This is the strong player (beam 60, ore at 3) on the meadow's first fight, Hard, 30 seeds, with the starter plus the
named cards. Whole runs cannot play until every part's ops are built. It is a fire check, not the stage's measure.

| Deck adds | Won | Lode cards laid | Burst dealt |
|---|---|---|---|
| none | 30 | none | 0 |
| Burst | 30 | Burst 0 (its count is 0: arranged) | 0 |
| Burst, Shake Loose | 30 | 45, 39 | 1284 |
| Burst, Dowsing | 30 | 33, 28 | 917 |
| Burst, Struck Lode | 30 | 30, 26 | 311 (Lode 611) |
| Ambush / Hush / Deep Echo / Auger / Tailings Heap | 30 each | 30 / 11 / 50 / 50 / 32 | none |
| Mother Lode alone (its own worth) | 24 | 8 | none |
| Ore Cart alone | 24 | 8 | none |
| Shake Loose alone | 26 | 112 | none |

With the lode term on the player's leaf (`probe-term.ts`, the term added to the course's value):

| Deck adds | Weight 0 | Weight 0.25 | Weight 1 |
|---|---|---|---|
| Mother Lode alone | 30 won, never laid | 30, never laid | 30, never laid |
| Burst, Mother Lode | Burst 0 dealt | 20 and 20 laid, Burst 908, 30 won | 23, 1079, 30 won |
| Burst, Follow the Vein | Follow 2 laid | Follow 19, Burst 773, 30 won | 28 won |
| Burst, Hammer and Gad | 11 laid, 465 | 21, 952, 30 won | 30 won |
| Burst, Dowsing | 33, 917 | 47, 1486, 30 won | 25 won |
| the lode deck (2 Bursts, Mother Lode, Gad, Dowsing, Follow, Cart) | 27 won | 29 won, Burst 1342 | 25 won |

Readings, each with its theory:

- **Follow the Vein was weak.** As first built it fired in 1 to 4 of 30 fights in every deck. A dig off the face was
  worth no more than one on it, so the card cost a block and a card for a second dig in one Work, which a 4-ore seam
  rarely needs. Retuned: the ore it follows counts as beyond the seam's own, so it feeds Burst directly. With the lode
  term it fires in 19 of 30.
- **Mother Lode alone, and Ore Cart alone, cost the first fight 6 times in 30.**
  - Mother Lode: a thing standing for the fight takes a quarter of the meadow's 4-block course. Its worth assumed a
    Burst that the leaf cannot see, because the `Reading` holds no deck. Its worth is now 0, and the deck-aware term
    prices it: with the term, it is never laid alone.
  - Ore Cart: its ore is real, but at the ore price of 3 the player trades a first fight for ore. Shake Loose (26 of 30)
    and Dowsing (29 of 30) show the same trade. This is the player's price of ore (LN112), not a card. Following LN90,
    the census should treat the ore cards' readings as untrusted until that trade is read.
- **Burst with Shake Loose is the lode's strongest pair.** Each Shake Loose adds 2 to the count for the rest of the fight
  and 2 ore. Both are lode cards, so the pair is arranged. `bold.far-stronger` reads Burst alone as 0.

## 6. The route (B5.24, LN137)

Burst the Vein hits every foe once with M for each ore beyond the seam's own. It reads 0 among filler. Its partners:

- feeders: Shake Loose, Struck Lode, Follow the Vein with a digger, Hammer and Gad, Dowsing after the seam's own is
  dug out;
- the hub: Mother Lode, which counts every seam ore dug once more;
- around them: Deep Echo, which fires the Burst again for each mark; Muffle, which quiets the digs; the Auger, which
  digs any metal.

What arranging costs:

- every dug ore is heard, and Hammer and Gad's whole seam is heard at once;
- Mother Lode and Ore Cart each keep a block for the fight;
- Hammer and Gad is 2 wide;
- the seam runs out.

The decisions, late ones included:

- Mother Lode first or dig now;
- dig or hold against the noise;
- the whole seam at once, or Picks over several Works;
- Dowsing late to reopen a seam dug out;
- Burst now, or after more digging.

## 7. The referee's findings on the lode

- **Finding 3** (promise 32 is false for the lode): Burst is still linear in its count. The count's sources multiply:
  Mother Lode's counts times the digs, and Deep Echo's fires. The promise's rewrite is the integrator's (`plan.ts`).
- **Finding 4**: the count is decided (R5), and the decisions are in section 6.
- **Finding 5**: the lode cards that answer LN30 (Follow the Vein, the Auger, Dowsing, Ambush, Hush) are built and
  fire. The Hall's dig rate waits on whole runs.
- **Finding 9**: a second Mother Lode adds one more count. It does not double again.

## 8. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Dowsing's ore counts as beyond only once the seam's own is dug out (stateless) | count it as Dowsing adds it, or dig it first | the count's name says "dug"; dug-first order needs a field `CourseState` lacks; a seam dug out reopened by Dowsing is a late decision | `take`'s `past` |
| Hammer and Gad's ore is all beyond | the seam's own | synthesis 10.1 lists Hammer and Gad among the count's sources | `digAll`'s `take(..., true)` |
| Follow the Vein's dig is all beyond | the seam's own | fired 1 to 4 of 30 as first built; 19 of 30 with the term | `dig`'s `along` |
| `oreDug` is dug + loose; Mother Lode's second count is beyond's only | count it toward `oreDug` too, as types.ts's doc says | no field holds it apart; its words say only beyond | a `CourseState` field |
| Mother Lode's worth 0, priced by `lodeTerm` | a worth of its own | its own worth: 6 of 30 lost alone; the term: never laid alone | restore the worth |
| Follow the Vein reaches a covered face while the seam holds ore | the face must be open | "as if on the face"; it gives the card a use when a wall covers the last block | `digsHere` |
| Tailings Heap's health is M for each ore dug, with no base | a base of M | the synthesis's draft | `lode.ts` |

## 9. Open, worst first

1. The five joins of section 3. S31, Plug Drill's Cracks on the face, the Auger's words, the term the player needs,
   Pick Strap and Keld's Stamp all wait on them.
2. value.ts `orePaid` (P-roads) leaves out `extra`, so the leaf prices Ore Cart's ore only by its own worth.
3. Shake Loose's face does not say its loose ore makes 1 noise (work.ts rings it). Struck Lode's face says so. The words
   are P-roads's (`words.ts`, the op `loose`).
4. The first fights the measuring player gives up for ore (Ore Cart, Shake Loose): the player's price of ore (LN90).
5. Whole-run measures of the lode (the census, routes at seeds 1 to 12, the Hall's dig rate): the integrator's, on the
   joined pool, after `pnpm sim:fit` (LN166).

## 10. Late notes

144 rows, LN1 to LN168, read at the start, at each append to the notes and before this report; none came in while
working. The result lists every row: 14 taken (LN30, LN44, LN79, LN80, LN81, LN85, LN86, LN88, LN90, LN105, LN135,
LN137, LN159, LN167), the rest another part's or another stage's.
