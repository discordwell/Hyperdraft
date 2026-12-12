# A3 r1 p1: author-3-p-counts, part P-counts

Lane `yard-trunk-lanes/gameplay`, uncommitted. Notes: `run/notes/A3-r1p1-author-3-p-counts.md`. Scratch:
`yard-trunk-lanes/delve/scratch/A3/r1/p1/author-3-p-counts/` (`joins.txt`, `lines.test.ts`, the suite's output).

## 1. What is built

Paths: `mechanics/course/ops/counts.ts`, `client/ops/counts.tsx`, `test/pool/counts.test.ts`.

- **Every count** (`countOf` in a Work, `fedCount` and `countAtLeaf` outside one). No count throws.
  - `cairn`, `wall`, `light`: each thing by its weight (`feedsAs`, S10), times 2 for each `countDouble` of the kind
    standing (S12). A light is a thing whose ops hold `light`, counted on the course and beside it. In a Work, footings
    laid to the reader's left add one each before the doubling (S14).
  - `worked`: the edges laid this Work that edges.ts `workedEdge` calls worked (P-edge's rule; Edge on Edge reads it).
  - `oreDug`, `oreBeyond`: the dig family's books (dig.ts `oreDugOf`, `oreBeyondOf`; P-lode's ruling, LN167 R5).
  - `marks`, `foes`, `statuses`, `cracksFront`: through the port. `kinds`: the five kinds of L28 among the cards laid
    this Work and the things standing.
- **The ops** `tierPer` (S11), `countDouble` (S12), `guardPer` and `guardRise` (S13): Work, words, leaf worth, scales.
- **Words**: `countNouns`/`countWords` give each count one phrase, and no count's phrase holds another's.
  `fieldWords` says what a card counts as (`feeds` on a non-wall, `feedsAs`, `footing`).
- **Client**: each op's line in glyphs and numbers, in the hand and laid; `countGlyph` for every count; `fieldLine`.

## 2. Tests

`test/pool/counts.test.ts`: 29 tests, 28 pass. The one red is the contract's "S14 footing ... Drive Home". It waits on
join 1 below. The same rule passes through `countOf` for Capstone: a footing counts to its right, and not to its left.

Added: footing left and right, and gone the next Work; Waymark is a Cairn and a light; flat or beside-the-course
cases; a second Mirror gives x4; a doubler doubles a footing; the five kinds counted once each; `worked` across the
row; `oreDug` from the dig's books; no Guard at a count of zero; every count read on one fight; leaf prices (Capstone,
lights doubled, Guard capped by threat, Mirror 0); each op's words; distinct count phrases; field words; `SCALE_OF`
equals `SCALES`; no stub. The line tests run in scratch (`lines.test.ts`, 1 of 1 pass), because the game's tsconfig
cannot import a `.tsx`. `tsc` is clean on the game and on the client.

The other red tests in `test/pool` and the rest of the suite belong to parts still writing. None has a stack in
counts.ts (`suite-1-full.txt` in scratch).

## 3. Joins the integrator makes (exact text in scratch `joins.txt`)

1. work.ts `hitStanding`: `op.base + rise(x.count(op.count, { built: self, end }))` in place of `driveTimes`, so a
   footing counts for Drive Home. Turns the contract's S14 test and P-cairn's Set the Foot test green.
2. words.ts `courseText`: push `fieldWords(data)`, so Waymark, Standing Stone, Guide Stone, Heaped Cairn and Set the Foot
   say what they count as. Turns P-cairn's words test green (L52).
3. table.tsx `faceLine`: push `fieldLine(data)`.
4. shape.tsx and glyphs.tsx: glyphs for Cracks, statuses, kinds and foes. `countGlyph` uses `front`, `front`, `card` and
   `fight` until those exist.
5. Keepsake point `count` (Dovetail Gauge, Mason's Plumb, Stonemason's Gloves): `atPoint` needs an EncSim, and the
   Work has none. It needs a port verb or a WorkRules member, which are the contract's types.
6. plan.ts `scalesSaid` for the new counts, listed in `joins.txt` (for example `[SCALES.light]: /lights? set this fight/`).

## 4. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A second Mirror Stone doubles again: x4, then x8 | copies add (x3), or one counts | referee finding 9 calls "doubles again" the no-cap answer; R3, L125 | `doubling`: `1 + mirrors`, and its words |
| Footings count before the doubling, only for readers to their right | outside the doubling | "counts as one of its kind standing" (S14) | move `footings` out of the product in `countOf` |
| `oreDug` is `oreDugOf` (seam's own plus all beyond, Mother Lode included) | `dug + loose` (the contract's) | types.ts: Mother Lode counts twice toward `oreDug`; P-lode owns the books | return `c.dug + c.loose` |
| Mirror Stone's leaf worth is 0 and it states no scale | price it, or state `light` | `fedCount` doubles at the leaf, so its partners carry its worth; stated, the routes measure would read it as a scaler that is dead alone | `scales: [SCALE_OF[count]]` |
| At the leaf, `marks`, `statuses`, `cracksFront` and `worked` read 0 | carry them in `Reading` | no card that stands reads one; the leaf has no port | value.ts passes them |
| A Cracks card is one whose ops put Cracks on or double it, or a wall whose bite is Cracks | any op naming Cracks | Tinker's Kit counts cards that give it | `givesCracks` |
| `fieldWords` also says `feeds` on a non-wall ("it counts as a Cairn") | only `feedsAs` and `footing` | P-cairn's test and suggestion; L52 | drop the first line of `fieldWords` |
| Rising words end "and so on" | "and more with each one after" | card-words, 40 words (LN159); Light the Room's tierPer sentence is 23 words | the two strings in counts.ts |

## 5. Open, worst first

1. Drive Home does not count a footing until join 1 lands. The contract's S14 test is red.
2. Feeders, Heaped Cairn and Set the Foot do not say what they count as until join 2 lands. Set the Foot's words are
   "." (L52, `engine.text-from-data`).
3. The three count keepsakes cannot change a count until join 5 lands.
4. `mechanic.scales-said` cannot read the new counts until the plan has their words (join 6).
5. Statuses, Cracks and kinds use borrowed glyphs (join 4).

## 6. Left

- The measures of the joined pool are the integrator's: fire census, routes, census and growth, card words.
  This includes LN44, LN63 and LN167's readings, and Light the Room's reading for `T5-lightroom-want`.
- Asks `T5-first-minute` and `T5-lightroom-want` are neither answered nor declined. Both want a reading of the built
  pool, which is the integrator's.
- The integrator names the plan's promises. Examples are in counts.test.ts: "a light beside the course is counted"
  (S10 light tests), and "a footing counts for its Work and a thing that counts two counts two" (S14, S10 feedsAs).
- Run `pnpm sim:fit` again before any measure of a new card (LN166). This is the integrator's.

## 7. Late notes

144 rows, LN1 to LN168, read at the start, at each append to the notes, and before this report. No row came in while
working. Taken: LN167 (R5 through the dig's books; R3, so a second Mirror and every footing count), LN159 (short count
words), LN44, LN63 and LN136 (in part: every count a road reads is laid by the player, read in one place). The result
lists every row.
