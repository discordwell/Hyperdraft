# A3 r1 p1: author-9-p-quarry (part P-quarry)

Seat `author-9-p-quarry`, stage A3 (the pool) of `delve`, round 1, part 1, shape `author`, part `P-quarry` of
`results/A3/r1/p1/contract.md`. Lane: `yard-trunk-lanes/gameplay` at `f364e58e6`, uncommitted (the stage's end commits).
Notes: `run/notes/A3-r1p1-author-9-p-quarry.md`. Scratch: `yard-trunk-lanes/delve/scratch/A3/r1/p1/author-9-p-quarry/`.

## 1. Done

All five of the part's paths, and no other path:

- **`content/statuses.ts`: the five statuses' table.** Rise and Ravenous as before. Cracks (`cracks`): core's
  `overTime`, ticks `never`. Its foe loses its Cracks in health as its turn starts, Guard does not stop it, and it never
  falls by itself (L122). Undermined is core's `exposed` and Blinded is core's `shaken`, each `sideEnd` with
  `sparesFresh` (L116). `STATUS_ID` maps a card's status word to its id. Each note opens with its status's name, and the
  factor words come from core's `RULE_FACTORS` ("half again as much", "a third less"). A test holds them to the game's
  tuning. The classic Grit and Bleeding stay after the five because `sim/damage-census.ts` reads them by key.
- **`mechanics/course/ops/status.ts`: S1 to S8.** Each op has its Work, words, leaf price and scales:
  - S1 `status`, S2 `statusPer`, S4 `double`, S5 `copyStatus`.
  - S3 `tick`, which credits the card through `loseHp`'s `by`.
  - S6 `hitStatus`, which spends the stacks before its hit.
  - S7 `hitPerStatuses`: separate hits.
  - S8: `strip`, `hitGuard`, and the riders `statusOnHits` (a hit to its right, at the tier its own block fires) and
    `carryStatus` (Fault Line).
  - The real port's verbs: `status` (core `applyStatus`, with the card as source), `stacks`, `statuses`, `lose`
    (`loseHp`), `strip` (`changeStacks`) and `wrenGuard`. Taking Guard throws with ask `A3-block-strip` in the message.
  - `statusAtLeaf(es)`: what the foes' Cracks (never more than each foe's health) and Wren's Rise are worth at the
    leaf. Section 2 says where it must be joined.
- **`content/pool/quarry.ts`: the ten quarry cards** at draft numbers. Every stack is sized by M (B9, the referee's
  finding 1).
  - Feather and Plug: `double(every, cracks)`, `noise(3)`.
  - Wedge: Cracks M on the front foe.
  - Plug Drill: hit M, digs 1, and `onFace` Cracks M on every foe.
  - Quarryman's Bar: Cracks M per edge hit to its right.
  - Brittle Ground: Cracks M per hit to its right.
  - Split the Stone, Shatter (twice the Cracks, spent), Run the Crack.
  - Hold the Split: Guard 1 a Crack.
  - Fault Line.
- **`client/ops/status.tsx`: each op's face line.** A status is drawn by its id's glyph, the same glyph its chip on a
  foe wears. Examples: Wedge `{cracks}5`, Feather and Plug `{cracks}×2 all`, Shatter `{hit}2×{cracks} {cracks}0`.
- **Tests, `test/pool/quarry.test.ts`: 37 pass, 1 todo** (Guard strip, ask `A3-block-strip`).
  - Each S op once (the contract's).
  - Each pack card on a fake fight, as its words say. The Bar counts only edges to its right. A felled foe gains none.
    A rider's tier comes from Read the Grain to its left. Brittle Ground counts each hit of a card fired twice.
  - The words of each card, at two tiers.
  - The table against the skeleton.
  - The real engine: a Wedge's Cracks take the wolf's health at its turn start and stay, then stack again. Split the
    Stone's tick names the card in the `hp` event.
  - The real port's verbs on a real fight, including a fallen foe.
  - `statusAtLeaf` and each standing op's price, and the dry run (`tierAt`) firing every quarry card.
- **Regression (a defect found while building):** a foe that Split the Stone's tick fells gave Fault Line nothing,
  because a fall to no hit passes no rider of the Work's strike. Now the tick calls the carriers itself. The test is
  "Fault Line: a foe that Split the Stone's tick fells gives the new front foe its Cracks too".

Checks in the lane, run on the joined tree when it loaded:
- `engine.player-text-words` passes.
- `engine.text-from-data` passes.
- `content.card-words` fails only on Cave-In (P-neutral). The quarry cards say themselves in 8 to 21 words. With
  Plug Drill's face words joined, its face is about 36 words.

`tsc` is clean on my files for the game, its client and the client tests. The remaining errors are other parts'
half-written files. `client/test/pool-lines.test.tsx` passes. In the contract test, no failure names a quarry card. The
whole delve suite has 132 failing tests while the parts write, none from this part. For example, `scales.test.ts`'s
`disagreements` knows only the ops from before the pool and flags every part's pool cards. That test is P-roads's file.

## 2. For the integrator: joins in other parts' files

1. **The leaf must price Cracks.** In `value.ts` `courseValue`, add `statusAtLeaf(es)` to `paid`, before the early
   return when nothing stands. Without it the search sees a Wedge as worth nothing and Feather and Plug's noise as all
   cost, so the quarry dies at the AI level (`/card-fire-debug` step 3).
2. **The client needs a `cracks` glyph.** Add it to `client/shape.tsx` `GLYPHS` and `client/glyphs.tsx`. A foe's chip
   wears its status id, so Cracks draw the shell's missing mark until then. Also retitle `exposed` to "Undermined" and
   `shaken` to "Blinded" in `glyphs.tsx`: their chips' titles still read "Exposed" and "Shaken".
3. **Plug Drill's text must say its face Cracks.** Join P-lode's `digWords` and `faceOps` into `words.ts` `courseText`
   and `work.ts`. Until then Plug Drill's face Cracks are unsaid, which is false against L52.
4. **A keepsake that reads a status put on in the Work acts late.** It fires through core's `statusApplied` trigger
   (Every Colour of Stone, `content/keepsakes/core.ts`), and core drives those frames only at Wren's next turn start.
5. **Hold the Split's words read "Guard 1 for each Cracks".** The count's noun is P-counts's (`countNouns`).

## 3. Open, worst first

1. The leaf does not price Cracks until join 1 lands, so no quarry measure can be trusted (LN90).
2. The routes and strength measures read the quarry's damage as nobody's, because the turn-start tick credits no
   source: ask `A3-tick-credit`, band `bold.spike-proved`.
3. Feather and Plug is worth only beside its appliers, and the fit prices each card alone: ask `A3-fit-partner`, band
   `content.dud-census`.
4. The status chips draw a missing glyph for Cracks until join 2 lands.

## 4. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Plug Drill's face Cracks are M | the decided "Cracks D" | a Size is m×M+plus and cannot say D's ladder; B9 sizes every stack by M | `onFace` stacks `s(0, 2)`, or a D field on Size |
| Hold the Split gives Guard 1 a Crack, a flat size | M a Crack (the skeleton's "sized by M") | its count is already M-sized by each applier; M a Crack gives Guard 50 at stone behind ten Cracks; m 0.2 gives fractional Guard | set its size in quarry.ts |
| Bar and Brittle Ground both give M; the Bar counts edges, Brittle Ground any hit (rare above uncommon) | a smaller Brittle Ground | the referee's finding 1: size it by M | change either size |
| `statusOnHits` gives its stacks per hit | per foe struck per Work (the synthesis table's words) | the contract's type: "each hit landed this Work" | change `onHit` |
| Shatter spends the Cracks before its hit, so a foe it fells carries none through Fault Line | hit first, then clear | "its Cracks go": spent; clearing a fallen foe would throw in core | swap the order in `hitStatus` |
| Fault Line carries only falls in the Work, and its words say so ("When your Work fells") | carry a foe felled at its own turn start too | no course hook sees an enemy fall in the enemies' turn; that hook would sit in course/index.ts (P-rules) | add a hook and change the words |
| A card says "gains N Undermined/Blinded"; the note gives the turns | "for N turns" | under `sparesFresh`, Blinded 1 meets two of the foe's turns and Undermined 1 one of Wren's Works, so a turn count on the face is false for one of them | reword the S1 words |
| `tick` on a status that does no damage over time does nothing | refuse it in the parser | the fields are the contract's; no card has one | parse-time refusal in family.ts |
| The table keeps classic Grit and Bleeding after the five | drop them | `sim/damage-census.ts` reads `.grit` and `.bleeding` by key | drop them and mend that reader |
| Leaf prices: a Crack ticks 3 turns, a Rise point 3 hits a Work (draft) | read the leaf's own horizon | value.ts keeps its horizon private; P-roads may join one | change `CRACK_TICKS` and `RISE_HITS` |

## 5. Left

- The measures on the joined pool (fire census, routes, dud census, growth, lab), with `pnpm sim:fit` run again first
  (LN166 (1)): the integrator's.
- The stage's asks `T5-first-minute` and `T5-lightroom-want`: not this part's. The contract left them to the integrator,
  and LN167 R2 gives Light the Room's measure to P-lamplight.
- The cards that wait on `A3-block-strip` (Break Guard, Counterweight) are P-neutral's. Their ops' Work is built here,
  and the port refuses until the ask lands.
- Near pair (the referee's finding 8): Hold the Split (the front foe's Cracks) against Brace the Door (the foes
  standing). They read different counts, so both stay.

## 6. Late notes

144 rows, LN1 to LN168, read at the start, at each append to the notes and before this report; no row came in while
working. Taken: LN34 (plain card words), LN135 (no rule outside the part changed), LN137 (the quarry decides when to
double, cash and spread), LN167 (findings 1, 9, 12 at this part's cards). Every other row is another stage's or another
part's; the result lists each.
