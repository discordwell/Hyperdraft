# A3 r1 p1: author-10-p-neutral, the part P-neutral

Seat `author-10-p-neutral`, stage A3 (the pool) of `delve`, round 1, part 1, shape `author`. Lane: `yard-trunk-lanes/gameplay`
at `f364e58e6`, uncommitted (the stage's end commits). Notes: `run/notes/A3-r1p1-author-10-p-neutral.md`. Scratch:
`yard-trunk-lanes/delve/scratch/A3/r1/p1/author-10-p-neutral/` (the fire probe `fires.ts`, the words count `words.ts`, every
log, the narrow strength reading `strength.md`).

## 1. In short

- **Family `row` is built** (`mechanics/course/ops/row.ts`): all 16 ops (S32 to S34, S37, S39's pull, S40, S41, S45) with
  their Work, words, leaf worth and scales, the real port's 11 verbs over core, and Long Shift's second fire.
- **25 of the 29 neutral cards are in the pack** (`content/pool/neutral.ts`). Four wait on harness asks and are held out:
  Dig In (new ask `A3-guard-stays`), Counterweight and Break Guard (`A3-block-strip`), Hook (`A3-move-foe`).
- **Every row op has its face line** (`client/ops/row.tsx`); the client's `pool-lines` test passes.
- **37 tests pass** in `test/pool/neutral.test.ts`: the contract's ten, the ops at their edges, the real port on a fight
  of the course's fixture, the course reading the row's marks, the cards' words, and two regressions.
- **Two cards retuned on measured causes** (Tinker's Kit, Double Shift), and **three cards no player lays** traced to the
  leaf, with the cause tested by a probe (section 4).

## 2. What was built, and how each op works

- **Long Shift (`again`).** After the Work, everything standing fires once more, as one more Work with no row: beside the
  course first, then block by block. A Cairn lifts what stands to its right, walls mend, spikes grow and ring. No card is
  laid in it, so nothing draws a snap. Each fire of Long Shift adds one such Work.
- **Leave a Gap (`acrossGap`).** The first card past one or more empty blocks to its right fires twice, a tier higher
  for each empty block. A frozen block counts as empty. With no gap, it does nothing and the Work says so (`alone`).
- **Second Wind, Counting Stones, Glowworm Jar (`drawNext`, `drawPer`).** Core's delayed draw for the next turn, after the
  turn's own draw.
- **Set Aside (`keep`).** After the Work, the first cards left in the hand that were not laid and are not Rubble stay for
  next turn. There is no chooser: the hand's order decides. Kept cards go on top of the draw pile with one extra draw
  each, so next turn's hand holds them beside its whole draw.
- **Wheelbarrow (`returnNext`).** After the Work, the next card comes back to the hand next turn instead of the discard
  pile. A thing that stands keeps its block, and a used-up card stays gone: a used-up card coming back every turn would
  make Keld's Commission and Crust of Bread a loop that a stalled fight farms.
- **Hail of Stones (`hits`).** Separate hits, each on the foe in front as it lands, so a hit that fells passes the next one
  on. Rise adds to each hit. The foes each fire fells are noted for `oreOnFall`.
- **Lucky Find (`oreOnFall`).** For each foe its hits fell, 1 ore of the seam's metal goes to `CourseState.extra`.
- **Salt the Blocks (`thaw`).** Frozen blocks thaw, and no block freezes before the next Work (section 4 says why).
- **Get Behind the Wall (`reachToWalls`), Dig In (`guardStays`).** Marks on the course's fight state until Wren's next
  turn starts (`RowMarks`). The course reads `reachMeetsWalls` in `beforeBlock`. Dig In's mark waits on core.
- **Keld's Commission (`forgeFree`).** Writes forge.ts `withFree` to the run state; P-rules's forge spends it.
- **Pay Dirt (`spendOre`).** Spends the pack's ore, softest metal first, then fires its `then`; with too little, nothing.
  `then` may hold a hit, Guard, a hit for a count, or a row op. Any other op throws, naming itself.
- **Crust of Bread (`mend`).** Core `healPlayer`, never above Wren's health; the course says what she mended.
- **Clear the Rubble (`exhaustJunk`).** Every Rubble in the hand leaves the fight, and Wren draws that many more next turn.
- **Hook (`pull`).** Built and tested on the fake fight. The real port refuses and names `A3-move-foe`.

What the family keeps beyond the contract's fields:

- The after-Work step reuses `WorkScratch.again`. Long Shift, Wheelbarrow and Set Aside each set it and note what they want
  in a WeakMap keyed by the Work's scratch, and `againAfterWork` does it all. The scratch's comment still names only Long
  Shift.
- `RowMarks` live on `CourseState` as `row` (salted, reach, guard). `types.ts` has no field for them. `rowTurnStart` clears
  them. P-rules has already joined `saltedNow`, `reachMeetsWalls` and `rowTurnStart` into `index.ts`.

## 3. Changes from the skeleton, each on its evidence

| Card | Skeleton | Built | Why |
|---|---|---|---|
| Tinker's Kit | `tierPer(right, kinds, 1)` | `from: 3` | The starter alone lays or keeps three of the five kinds (an edge, its Drystone Wall, its Lampstone), so the card lifted every card to its right three tiers with nothing arranged. In the probe it won 22 of 24 fights, against 14 for Read the Grain and 10 for a Brace. Counted from the third kind, it wins 11 alone, and 23 with a Cairn and a Wedge added (Read the Grain 19, a Brace 16). The fix is a count the player arranges, not a cap (B5.24-routes, LN70). |
| Double Shift | `noise(3)` | `noise(1)` | At three rings no player laid it: 7% of the turns it was held with the starter and 2% with a Cairn and Read the Grain, winning 10 and 19 of 24 (a Brace: 10 and 20). At one ring: 34% and 16%, winning 12 and 21 (Swing Through: 13 and 21). The ring stays its own bill (P1). |
| Salt the Blocks | `thaw` | thaw, and no block freezes before the next Work | As decided it does nothing. Rime set by the foes lasts through Wren's turn and is replaced or cleared before it matters again, so a thaw in the Work frees no block a later row can use. The salt answers the foes' rime of the turn after. |
| Lucky Find | `hit(front, M), oreOnFall(1)` | `hits(front, M, 1), oreOnFall(1)` | Nothing in a card's fire tells its ops which foes its plain `hit` felled. `hits` notes them. The contract test flags the shape (section 6, item 5). |
| Set a Prop | `widen(1), noise(1)`, noise may drop | `widen(1)` | Its ring stays off until it is measured with the course's top removed (the referee's finding 10, the skeleton's `may`). |
| Sap, Find the Grain | Undermined 3, 1 | flat 3, 1 | Undermined counts turns (the referee's finding 1, the contract's decision). |

## 4. What the players do with the cards (the fire probe)

The probe is `scratch/.../fires.ts`. Each card is added to the starter and played by the lab's pilot (`t2`) on Hard, in
fights 1, 3, 5, 8, 10, 11, 15 and 17, on seeds 1000001 to 1000003: 24 fights a card. It counts the turns a card was in hand
at the row's end, and the turns it was laid. The baseline is the starter with a Brace added: 10 of 24 fights won. The log
is `fires-1.log`.

- **Laid often:** Kit (now 41%), Hail 81%, Swing 78%, Read the Grain 79%, Shim 78%, Brace the Door 60%, Second Wind 61%,
  Wheelbarrow 61%, Set Aside 60%, Leave a Gap 52%, Find the Grain 48%, Cave-In 45%, Crust of Bread 43%, Sap 43%, Double
  Shift (now 34%), Lucky Find 31%, Every Weak Spot 29%, Spit on Your Hands 25% (won 16 of 24, the most of any common),
  Long Shift 22%.
- **Answers, laid where their problem is:** Take Down a Peg 9% (few foes carry Rise here). Get Behind the Wall: 5% in
  fights 11 and 12. Clear the Rubble: 33% with two Rubble in the deck.
- **Leave a Gap depends on the course's length.** It was laid in 13% of turns on the meadow's 4 blocks, 61% in the
  caves' 5, and 78% in the Old Country's 6. Its two blocks and a gap leave one card to lift on a short course. It is the
  long course's card (Set a Prop, Stone Annex), so it stays as decided.
- **Never laid, because the leaf prices nothing they buy** (LN90: a player that misses the play is not trusted):
  - Set a Prop: 0%. The leaf prices no block added to the course (`value.ts` `opYield` gives `widen` 0).
  - Keld's Commission: 0%. The leaf prices no free raise.
  - Salt the Blocks: 0% in the Ice Cave. The leaf prices no frozen block.

  Theory test: three terms were planted on the course's `value` in the probe (`LEAF=1`): a block more, worth a card's
  hit for 3 turns; a frozen block, costing a card's hit; and a free raise, worth its forge price at the leaf's price of
  ore. With them, Set a Prop is laid in 100% of the turns it is held and wins 17 of 24 fights (10 before). Keld's
  Commission is laid in 100%. Salt the Blocks is laid in 37% and wins 2 of 3 Ice Caves (0 before).
- **Pay Dirt** (P-lode's card, through `spendOre`): with 6 ore in the pack it was laid in 96% of turns and won 23 of 24,
  because the leaf prices none of the pack's ore. With the pack's ore priced (`PACK=1`): laid 33%, won 17 of 24.

Narrow strength measure (`discover:strength --cards` on 8 of these cards, 20 fights, 4 drafts; `strength.md`): no card
carries a deck with nothing arranged. Excess in the starter as dealt: Cave-In +4.9, Spit on Your Hands +2.3, Hail of
Stones +2.2. The gate's own reading over every card is the integrator's.

## 5. Tests and checks

- `test/pool/neutral.test.ts`: 37 pass. They cover the contract's ten op tests (Lucky Find's on `hits`, see section 3),
  the edges of each op, the real port on a fixture fight, Salt the Blocks and Get Behind the Wall through the course
  module, every card's words at stone, and the two regressions: Tinker's Kit with only the starter's kinds lifts one
  tier, and Double Shift's bill is one ring.
- `client/test/pool-lines.test.tsx`: passes.
- `tsc`: clean on the game, the client and the client tests, apart from `test/pool/roads.test.ts`'s `--jsx` error, which
  is P-roads's file.
- Checks run in the lane: `engine.player-text-words`, `engine.text-from-data` and `mechanic.contract` pass.
  `content.card-words` fails on Tinker's Kit (48 words) and one more card, Cave-In (46). Both causes are in other parts'
  words (section 6).
- `test/pool/contract.test.ts`: my part fails two tests. The four held-out cards are unwritten, and Lucky Find's shape is
  `hits`. The other failures in the lane's pool, course and words tests are in other parts' files.

## 6. Open, worst first

1. **Set a Prop, Keld's Commission and Salt the Blocks are never laid** by the searching player. The leaf (`value.ts`,
   P-roads's file) prices no block added to the course, no free raise and no frozen block (section 4, with the theory
   test). Until it does, the fire census and the dud census read three working cards as unfired.
2. **Pay Dirt is spent for free**: the leaf prices none of the pack's ore, so the player spends it whenever it can (96%,
   23 of 24). A term at the leaf's price of ore for the pack's ore fixes the reading (33%, 17 of 24).
3. **Tinker's Kit's words, 48** (over the `cards.words` line). P-counts's `countWords("kinds")` names every edge
   ("a Pick, Mattock, Sledge, Chisel, Adze, ..."). Saying "an edge" (T2) brings it under.
4. **Cave-In's words, 46.** The `stone` op's words (P-roads's `words.ts`) are False Dawn's and end in "takes 0" (T15).
   Without them Cave-In is about 28 words.
5. **Lucky Find's shape** fails the contract test (`hits` against the skeleton's `hit`). The integrator either sets the
   skeleton to `["hits", "oreOnFall"]`, or has `work.ts` `strike` note each card's fells in the Work's scratch for
   `oreOnFall` to read. The second lets any hit pay.
6. **Dig In waits on `A3-guard-stays`** (filed). Core drops Wren's Guard as her turn starts, before any module hook. The
   op, the mark and its reader (`guardKept`) are built. When the ask lands, Dig In goes into `neutral.ts` and the
   skeleton's `digin` gains `waits`.
7. **Hook, Counterweight and Break Guard wait** on `A3-move-foe` and `A3-block-strip`, as the skeleton says. `plan.ts`
   `unfired` names them, or its counts wait (the referee's finding 16; the integrator's).

## 7. Left

- The gate's measures on the joined pool: the fire census into `run/lab/coverage.json`, the routes, the dud census, the
  growth measure and the strength measure. The lane's own `sim:coverage` here counts no laid card as played (it lists
  the Pick never played), and LN164 says the trunk mends that count.
- `T5-first-minute` and `T5-lightroom-want` stay open. Both want a reading on the joined pool, which the contract left to
  the integrator. This part neither answers nor declines them.
- The fit (`pnpm sim:fit`, LN166 (1)) for the new cards is P-rules's. The probes here use the lab's pilot in fights, not
  the fitted run policy.
- `WorkScratch.again`'s comment in `family.ts` still names only Long Shift. The step it calls is now the row family's
  whole after-Work step (the contract's file).

## 8. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Hold Dig In out of the pack and file `A3-guard-stays` | write it, its Guard not staying | rule 13 drops Block before any module hook; its words would be false | add it to `neutral.ts` with a module-side keep (track Block through `beforeBlock`, re-add it at `turnStart`) |
| Salt the Blocks also stops rime until the next Work | thaw alone, as decided | a thaw in the Work frees no block a later row uses (section 3) | drop the salt in `ops/row.ts` `thaw`; the card does nothing |
| Wheelbarrow returns neither a thing that stands nor a used-up card | return any card | a used-up card returned every turn is a loop a stalled fight farms (Commission, Crust of Bread) | drop the `usedUp` test in `returnNext` |
| Set Aside keeps the first cards left in the hand, with no chooser; kept and returned cards go on top of the draw pile with one extra draw each | a chooser; or the top of the draw pile with no extra draw | the row has no way to name cards to keep; core keeps cards only by statics or on top of the draw pile | name the cards in the row's payload (a contract change) |
| Long Shift's second fire is one more Work with no row, one for each fire | refire only the things standing on blocks | the Work's own order and rules, with no copy of them | fire only `c.built` with `at >= 0` |
| Lucky Find uses `hits` once | keep `hit` and wait for a fell ledger in `work.ts` | a fire tells its ops nothing of a plain hit's fells | the skeleton keeps `hit` and the integrator adds the ledger |
| Tinker's Kit counts from the third kind | as drafted, from the first | 22 of 24 fights with nothing arranged (section 3) | remove `from: 3` |
| Double Shift rings once | three rings | no player lays it at three (section 3) | set `noise` back to 3 |
| Set a Prop's ring stays off | add `noise(1)` | the skeleton's `may`; the referee's finding 10 | add the op |
| Pay Dirt's `then` fires only a hit, Guard, a hit for a count, or a row op | fire any op | the Work's own fire is not on `FireCtx`; importing the registry here risks a load cycle | expose a `fireOp` on `FireCtx` (the contract's) |
| The real `pull` throws, naming `A3-move-foe` | a silent no-op | Hook is not in the pack; a quiet no-op would hide a written Hook | make it a no-op |
