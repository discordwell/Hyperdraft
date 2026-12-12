# A3 r1 p0: judge-true-text

Seat `judge-true-text`, stage A3 (the pool) of `delve`, round 1. Lens: every card does what its text says, read from
its effects. Lane read: `yard-trunk-lanes/gameplay` at `f364e58e6`. No file in a lane was changed. Notes:
`run/notes/A3-r1p0-judge-true-text.md`. Scratch (verdicts, rendered texts, counted faces): the seat's scratch folder,
`yard-trunk-lanes/delve/scratch/A3/r1/p0/judge-true-text/`.

What I ran on the pool as built: `yard check --check` for `content.card-words`, `engine.text-from-data`,
`page.look-alike` and `engine.player-text-words`, and every card's text at tiers 1 to 4 through core `cardTextAt`
(`texts.txt`). The drafts' cards are not built, so their words are faces I wrote in the renderer's own phrasing and
counted with the check's own word rule (`faces.tsv`). Those counts are estimates of what the renderer would print.

Targets read: `cards.words` (a card's face, band) and `text.rule-sentence` (one sentence, advisory), both in
`yard/harness/targets.ts`.

## 1. Ranking

1. **draft-2.** Its cards are the plainest: most are one or two ops with no condition, and one card says outright
   that it is one hit (Bring the Seam Down). It renamed cards so their openings differ (line 415), and it alone
   says every new op needs its line in the client's `opLine` or the page goes blank (line 454). It loses points for
   its Raise the Fold words (lines 58 to 61), for three "lit foe" conditions that are always true, and for nine
   keepsakes that make a card's face false.
2. **draft-codex.** It is the only draft whose text plan is all from data. Keepsakes are typed data through the same
   renderer, with no line written by hand (line 269). Kind rules go to a glossary backed by glyphs (line 380). Each
   light gets its own glyph (line 381). Its cards are the wordiest and most conditional. Temper keeps its setting-Work
   step, which puts it at 47 words. It adds new counts a player cannot see (footings, flashes), and Light the Room
   reads two different ways (lines 208 and 390).
3. **draft-1.** Its cards are nearly as plain as draft-2's. But it plans its keepsakes' words as `RelicDef.says`
   "written by the authors" (line 282): 46 of its 54 keepsakes get hand-written lines that no gate reads. It also has
   the most keepsakes that contradict a card's face (ten), and its Light the Room promises more than its op does.

All three drafts share one misreading. As built, Drive Home is **one** hit of (1 + rise(c)) × M, not that many hits
(`work.ts` `hitStanding`: `strike(..., f => times * each(f))`; `test/work.test.ts:423-425` holds two Cairns as the
single amount `[4 * M]`). Drafts 1 and 2 sell Heft as Drive Home's multiplier (draft-1 line 70, draft-2 lines 67 and
153). The codex draft says Drive Home's hits retarget between strikes (line 110). With Heft in the pool and Drive Home
as it is, Heft adds 1 to Drive Home, not 11.

## 2. Rules any synthesis must hold

These hold whichever draft is the base. Each is one edit.

**T1. Kind rules go to keywords, and the fate stays on the face.** As the course renders text today, a light that
keeps its block takes 34 words before its own effect: "Stays on its block and fires at every Work." is 9 words, the
light's two sentences are 23, and "Width 1." is 2. A digger's face rule is 22 words and a wall's is 26. No draft fits
`cards.words` unless `course/words.ts` prints these as short keywords with the full sentence in the tooltip. The
keywords are "Stays.", "Leaves its block after its Work.", "Light.", "Digs N.", "Wall N, +M a fire.", "Noise N.",
"Gone after it fires." and "Counts as a Cairn" (or a wall, or a light). What stays or leaves must remain a word on the
face, never only a tooltip (B5.29-look-alike, LN87, LN101). Every draft says a kind's rule goes to its keyword
(draft-1 line 514, draft-2 line 508, codex line 380). Only the codex draft says how: a glossary backed by glyphs,
taught on the first card that carries the keyword.

**T2. "Edge" is a word on every edge's face.** Temper's words name the edges one by one (`words.ts` `edgeNames`:
"Pick, Mattock, Sledge or Chisel"), because no card is called an edge on any screen (T5 r4 S31). The client writes
the same four names by hand (`client/course.tsx:369`, `idleWords`). Each draft adds 7 to 16 edges, so the list cannot
fit on Temper. Every edge wears "Edge" and the edge glyph, and only edges do. That includes the moves that hit: Drive
Home is the chassis type `attack` but the course kind `move`, so Temper does not lift it, while LN138's own wording
counts it among the attack cards Temper lifts. Drop the hand-written list in `idleWords`. Draft-1's line 498 says the
starter "teaches ... edge"; that is false until the face says "Edge".

**T3. "Worked" is a taught word, or the cards say the metal.** Temper says "bluesilver or better". Quench and Keld's
Mark (draft-1), Set the Edge and Edge on Edge (draft-2), and Draw the Edge and Bright File (codex) say "worked", which
no screen shows.

**T4. The counted kind's word matches every card that feeds it.** Today the Fold counts "drystone walls" and Topple
throws "every drystone wall to the left". New walls with other names feed the count: Turf Wall, Palisade and Rampart
in draft-1; Buttress, Tumbledown Wall, Bramble Hedge, Overhang, Rampart, Gate Hurdle, Lantern Wall and Boundary Stones
in draft-2; Footing Wall, Loose Stack and Sloping Wall in the codex draft. For each, the Fold's word lies. Topple
throws every standing card with wall data except the Fold (`work.ts` `topple`). That set includes walls the Fold does
not count: draft-1's Tailings Heap and the codex draft's Stone Buckler. One fix: make the counted word "wall"; on each
wall that does not count, say "Not counted as a wall"; on Topple, say "every wall to its left, but not Raise the Fold".
Cairns work the same way. Waymark, Leaning Stack and Standing Stone (draft-1), Shelter Stones, Guide Stone, Boundary
Stones and Capstone (draft-2) and Sightline Stone and Dry Arch (codex) each say "Counts as a Cairn"; draft-2's
Capstone says "two Cairns". Draft-1's Capstone, which is not a Cairn, says "Not a Cairn".

**T5. How many hits there are is a rule once a status reads it per hit.** Heft (drafts 1 and 2), Sure Hand (codex),
Brittle Ground (draft-1 line 227) and Parting Comb (codex) each read every hit. These are each one hit of count ×
size: Drive Home, Burst the Vein ("For each ore dug this fight, hit every foe for 1"), Struck Lode's ore ("every ore
dug from the seam also hits every foe for 3"), draft-2's Scree, Ore Shower and Cairnfall, and draft-1's Landslide.
Choose one of two. Either the words say one hit ("Hit the front foe once for 55"; "Hit every foe once for 1 for each
ore dug"), or the op makes that many hits and the words say so ("11 hits of 5", and where a hit goes once its foe
falls). Then sell Heft only with cards that hit several times (draft-1's Hail of Stones and Two-hand Hammer, draft-2's
Hammer, the codex draft's Forked Edge).

**T6. A standing lifter says what it does in the Work it is laid.** The Work fires left to right and builds a thing
only when it reaches it, so a lifter cannot lift the cards to its left in that Work. Cards that promise "every card
laid this Work" or "every hit while it stands" must say "to its right, the Work you lay it", or the op must start at
the next Work. This applies to draft-1's Capstone (line 127) and Light the Room (line 183) and to draft-2's Lens Stone
(line 200). Temper had the same trap; its as-built words spend 17 words on it. Drafts 1 and 2 remove that sentence by
having Temper stay and lift only to its right. Drop the tuning's `temperSet` with it.

**T7. A "lit foe" condition on a card that is a light is always true.** Any light standing lights every foe
(`work.ts` `litFoe`), and on the meadow the front foe is always lit. Draft-1's Light the Room ("every hit on a lit
foe"), draft-2's Light the Room ("every lit foe gains Crumble"), Lens Stone and Hanging Lamp all light the room
themselves. Their condition never fails, so the words read as a limit that is not there. Say "every foe". Also,
"every hit ... fires a tier higher" promises more than a tier lift does. Only a card's sized hits read a tier: wall
strikes under the Fold, Topple, Struck Lode, and Cracks, Crumble and Stonebite ticks do not. Say "every card fires
N tiers higher".

**T8. A number that comes from another card or from the fight cannot be printed at this card's tier.** This applies
to draft-1's Stone Rain ("each Cairn ... for its own M", line 129), draft-1's Tailings Heap (health 2 × ore dug, line
209) and the codex draft's Long Swing (a tier floor taken from an edge to its left, line 188). The words give the rule
("for each ore dug this fight") and the forecast gives the number. The forge only offers a raise to a card whose
words change a tier up (`forge.ts` `raisable`), so these cards are never raised. That is true to their effect, so no
deck list may forge them.

**T9. A keepsake must not make a card's face false.** `Mechanic.cardText(game, card, tier)` gets no run, so no held
keepsake can change a card's words. A keepsake that adds to a card ("a Lampstone also Blinds") leaves the face true.
A keepsake that contradicts the face leaves it false: a fate ("goes to the discard pile"), a printed number ("digs 2
ore"), a printed condition ("no more than one metal softer"), or a count ("from the second"). Section 7 lists each by
draft. For each one, reword it as an addition, drop it, or have the landing seat ask the harness for `cardText` with
the run's keepsakes.

**T10. Keepsake words come from the data the module reads.** `RelicDef.says` is shown instead of rendered passives
(`packages/core/src/text/render.ts` `relicText`). `engine.text-from-data` reads `text`, `description`, `rules`,
`rulesText`, `body` and `tooltip`, not `says`. A hand-written `says` therefore passes L52's gate and goes stale the
day its number moves. Build each course-read keepsake's `says` from the same tuning constant the module reads, as
beast's relics do (`${PEN_TUNING.indoorLast}`). Hold each with a test that plays the keepsake and reads its words. The
codex draft's typed data through one renderer (line 269) is the full answer and needs `RelicDef.mech` and a module
`relicText`, which is a harness ask.

**T11. A status note says the amount, when it falls, and whether Guard stops it, from the tuning.** Notes are
hand-written (`content/statuses.ts` `note`). Core's factors are 15000 and 6667 basis points unless the tuning sets
`exposedBps` and `shakenBps`. "Half again" and "a third less" are true only at those defaults. The codex draft's
Unsteady at 0.65× (line 262) needs "about a third less" or a note built from the number. Draft-1's Cracks needs "never
falls". The Crumble and Stonebite notes need "then loses one".

**T12. Lights that stay and lights that leave do not look alike.** Draft-1 has Waymark and Moonstone (stay) beside
the Lampstone, Glowworm Jar and Light the Room (leave). Draft-2 has Glow Jar, Hanging Lamp, Lamp Niche, Lens Stone,
Sighting Cairn, Lantern Wall and Seam Lamp (stay) beside the Lampstone and Light the Room (leave). Walls repeat the
pattern: draft-1's Turf Wall lies flat and stays while the Drystone Wall leaves. Each pair needs a different glyph
once laid and a different first word (LN101, LN108, B5.29-look-alike). The codex draft asks for this (line 381).

**T13. No workshop word reaches a card.** Words to avoid: "move", "stands" and "spike" (draft-1's Tinker's Kit, line
242; the codex draft's Corner Tap, Alternating Course, Heel Cut, Lampside Step and Clear a Place, lines 131, 138,
177, 205 and 250), "road's kind" (draft-2's Tinker's Trick, line 240) and "structure" (codex). The noise module keeps
"mark" off every screen; the screen says "The dark heard you." (`mechanics/noise/index.ts:158`). Cards that count
marks say "each time the dark hears you": draft-1's Deep Echo, Bell Pit, Hush, Echo Stone, Felt Boots, Loud Hammer
and Cracked Bell (lines 210, 211, 213, 341, 289, 316 and 317); draft-2's Roused, Hush and Echo Stone (lines 224, 256
and 326); the codex draft's Pack Frame. The codex draft also names three cards "Mark" or "Marl's Line", so the word
has a third meaning.

**T14. A digger that also acts on the face says so on its own face.** The dig keyword says the card digs "instead".
Draft-1's Plug Drill (line 225) and draft-2's Wedge (line 180) do both on the face, and the codex draft's Double Bit
keepsake makes every digger do both. Each card's words come from its data, never from the shared keyword.

**T15. The `stone` op's words belong to False Dawn.** It renders "stops still, as it would at dawn, for a turn ... and
takes N". Reused for draft-1's Cave-In (line 258) and the codex draft's Turn Them Back (line 245), it would say "as it
would at dawn" and "takes 0". Give the op words that do not carry False Dawn's image, and print no "takes 0".

**T16. Names.** Draft-2's Glare (line 204) brings back a word round 2 retired because it meant two things (the
mechanic's synthesis, line 738: "The card Glare is Dazzle"). Rename it.

## 3. The pool as built (every draft keeps these cards)

Measured on the lane at `f364e58e6`:

| Check | State | What it read |
|---|---|---|
| `content.card-words` | fail (band) | 92 faces; 20 over 40. Temper 96 words at tier 1, Raise the Fold 95, Light the Room 67, Struck Lode 63, the Lampstone 43. Temper and the Fold have grown since LN159's reading (78 and 79): A1 added a sentence to each (the setting Work; the fresh strike) |
| `page.look-alike` | fail (advisory) | The Drystone Wall and the Fold open alike and differ on what stays. The Cairn and the Hone each open like Struck Lode. Mattock and Burst the Vein each wear Struck Lode's ore glyph |
| `engine.text-from-data` | pass | 40 cards, relics and foes; none written by hand |
| `engine.player-text-words` | pass | 252 strings |

Faces for the five over the line, using T1's keywords, with every number kept as built (LN80, LN140). Counted with
the check's word rule:

| Card | Face | Words |
|---|---|---|
| Raise the Fold | Stays. Wall 10, +5 a fire, flat at 0. While it stands, each wall hits the front foe for what it gains, and gains 5 more with two other drystone walls, 15 with three, 30 with four. Noise. Width 1. | 40 |
| Light the Room | Light. Leaves its block after its Work. Hits every foe for 5, then 10, then 15: 5 more each time it fires. Noise 1 a fire. Width 1. | 28 |
| Struck Lode | Stays. Each fire it hits every foe for 3, then 6, then 9, and shakes 1 ore loose (1 noise). While it stands, each dig hits every foe for 3 an ore. Width 1. | 34 |
| Lampstone | Light. Leaves its block after its Work and shines on beside the course. Width 1. | 15 |
| Temper, as built | No face fits. With keywords it is 59 words, because it leaves its block and has a setting-Work step. Under drafts 1 and 2 (it stays and lifts only to its right): "Stays. Edges to its right fire 1 tier up with one worked edge to its right, 3 with two, 6 with three, and more after. Noise 1 as laid and each Work it lifts. Width 1." | 36 |

The Fold fits only if its fresh strike ("A drystone wall you lay while it stands hits at once") goes to rule
`course.fold-strike` and the tooltip, where the rule about a second Fold already lives. That undoes part of A1 r1
verifier finding 11, so the synthesis decides.

Three more faults in the pool as built:

- **Topple and the Fold.** The Fold says "two other drystone walls", so it reads as one. Topple says "throw down every
  drystone wall to the left". It does not throw the Fold (`test/work.test.ts:758` holds that it spares it). Topple's
  face: "Throw down every drystone wall to its left, but not Raise the Fold: hit the front foe for their health. They
  go to the discard pile and their blocks are free. Width 1." (33 words).
- **Set a Prop at the cap.** Its words say "the course gains a block". The Work adds min(widen, cap − length), with the
  cap at 8 (`work.ts`, after the Work). The Old Country's course is 6, so a third prop adds nothing and the card still
  says a block. Draft-1's Surveyor's Chain (line 348) and draft-2's Prop Beam and Sturdy Prop (lines 339 and 322) make
  this common. Say "a block, up to 8", or take the codex draft's removal of the cap (line 100).
- **Hit count (T5).** Burst the Vein and Struck Lode read as several hits. That is harmless today and false the day a
  per-hit status lands.

## 4. draft-2: take and drop

Take:
- Line 46: Temper stands and lifts only to its right, with no setting-Work wait. This cuts its face to about 34 words
  and removes the setting-Work sentence (T6).
- Line 216: Bring the Seam Down says "one hit". Use the same wording for every count × size op (T5).
- Lines 413 to 417: names changed so openings differ (Shine Dust, Wake the Lights, Tumbledown Wall).
- Lines 453 to 455: every new op gets its `opLine` (LN107, B5.29-renders).
- Line 264: "what one card means", a rule a reader of the words can apply.

Drop or mend:
- Lines 58 to 61, the Fold's new words. "Mends M more for each step of the walls from the second" is not said the way a
  person says it. It drops the at-tier numbers ("each says its numbers", LN159). It drops the fate (lies flat, stays),
  which puts back the look-alike with the Drystone Wall (T12). It changes the game's word "gains" to "mends". Use the
  40-word face in section 3.
- Lines 47 and 196, Light the Room: "every lit foe" is always every foe (T7). Its face with keywords is 34 words:
  "Light. Leaves its block after its Work. At each Work every foe gains 5 Crumble with two other lights, 15 with three,
  30 with four, and more after. Noise 1 a fire. Width 1." Its claim of "about 30" (line 508) holds only under T1.
- Line 200, Lens Stone: its condition is always true (T7); "every hit" promises more than the tier lift does (T7);
  it has the setting-Work trap (T6).
- Line 198, Hanging Lamp: its "lit" is redundant (T7).
- Lines 67, 152 and 153: Heft "read by" Drive Home, and Get a Grip and Lean on the Stones sold to the cairn road on
  Drive Home's many hits. Drive Home is one hit (section 1). Either the words or the op changes (T5).
- Line 204, Glare: a retired word (T16).
- Line 240, Tinker's Trick: "road's kind" is a workshop word (T13).
- Line 180, Wedge: "digs D and hits" on the face contradicts the dig keyword's "instead" (T14).
- Line 148, Cairnfall: say whether it makes one hit or rise(n) hits (T5), and whether it throws down Boundary Stones,
  which is also a wall (T4).
- Lines 189 and 284, Keld's Heirloom: "each forge act raises it two tiers" and "rises two tiers an act" are two
  rules. Pick one, then word it.
- Lines 142 to 147, 160 to 171, 197 to 200, 208 and 227: the staying lights beside the leaving ones (T12), and the
  Cairn and wall count words (T4).
- Lines 224, 256 and 326: "mark" (T13).
- Lines 330 and 331, Cornerstone and Sheepfold: a Cairn or a wall with no card behind it. The page's facts name what
  stands by its card (LN114), so these need a way to be drawn and named before they are built.
- Keepsakes that contradict a face (T9): see section 7.

## 5. draft-codex: take and drop

Take:
- Line 269: keepsakes are typed data through the card renderer, with no line written by hand (T10).
- Line 380: the text plan. One parsed value feeds the Work, the face, the tooltips and the examples; kind rules go
  to a glossary backed by glyphs; every dealt card is read at every reachable tier; "No handwritten per-card rule
  line" (T1).
- Line 381: a separate glyph for the Lampstone and for Light the Room, and both lights' fate read from the Work (T12,
  LN106, LN108).
- Line 265: status tips from the table's data (T11).
- Lines 362 and 409: the repeat-move surcharge is shown as a part of the foe's intent before the Work, so the screen
  says it before it lands.
- Line 100: the eight-block cap goes, so Set a Prop's words hold.

Drop or mend:
- Lines 115 and 186, Temper: "Its setting Work uses tri(k−1)" keeps the setting-Work clause, which puts it at 47 words
  even with keywords. Drop it as drafts 1 and 2 do (T6).
- Line 110: "Repeated attacks retarget ... as Drive Home does" is false (section 1).
- Line 136, Drive Home: its count becomes "Cairns to its left plus footings this Work". The words "harder with each
  Cairn standing on the course" then lie, so they must say "to its left" and name the footings. The footings, which
  Set the Foot, Chalk Join and Dry Arch make, need a count the course draws; the Cairn chip (`client/course.tsx`
  `ScaleChip`) reads only Cairns.
- Lines 208 and 390, Light the Room: the table says it hits for the flashes made "in fight" (a count that never
  falls), but the promise example speaks of a "banked count" spent by a pulse. Its words cannot be written until one
  of the two is chosen. "Flash" also needs a count on the screen.
- Lines 131, 138, 177, 205 and 250: "move" and "structure" (T13). Lines 132, 135 and 247: three cards named "Mark"
  or "Marl's Line" beside the noise's own marks (T13).
- Line 232, Salt the Chippings: about 41 words with keywords. Line 210, Leave the Lamp Out, about 38, and line 142,
  Dry Arch, about 35, are at the edge. Cut each to one rule.
- Line 239, Hold Fast: "if incompletely protected" is not said the way a person says it. Say "If the next hit gets
  past your Guard, gain Guard 5 after it."
- Line 251, Second Shift: "the leftmost two other cards still in hand" depends on how the hand is laid out on screen.
  Name the cards by a choice or by an order the player sets.
- Line 245, Turn Them Back: False Dawn's words (T15).
- Line 262, Unsteady at 0.65×: the note follows the number (T11).
- Line 188, Long Swing: its floor comes from another card (T8).
- Line 162, Shore the Face: it moves a wall onto the face. What stands on the face is a claim the page makes
  (`Outcome.onFace`, LN106), so that claim must read the move.
- Lines 166 and 150 to 160: Stone Buckler ("no wall feed") and the new walls (T4).
- Line 100: the draw grows by one for each four different cards found. No card or screen says so, so name the rule
  where the hand size is shown.
- Line 362: holding the same foe twice in a row costs a reach hit. The hesitation cards (False Dawn, Turn Them Back,
  Pull the Screen, Go Through) do not say so. The intent shows it after the fact, so the forecast must show it before
  the Work.
- Keepsakes that contradict a face (T9): see section 7.

## 6. draft-1: take and drop

Take:
- Line 165: Temper stands and lifts only to its right (T6). Say that `temperSet` goes; the draft is silent on it.
- Line 192: Night Eyes, a plain answer to a hidden intent with one clear rule.
- Line 70's status design, once Drive Home is read as one hit (T5). Cracks, Undermined and Blinded each last past the
  turn, and each note can say so plainly (T11).

Drop or mend:
- Line 282: "Words come from `RelicDef.says`, written by the authors". 46 of its 54 keepsakes, the ones the modules
  read by id, would carry hand-written words that no gate reads (T10). Build them from the module's tuning, or take
  the codex draft's line 269.
- Line 183, Light the Room: its condition is always true and "every hit" promises more than its op does (T7). It has
  the setting-Work trap (T6). With keywords and every number spelled out, its face is 35 words: "Light. Leaves
  its block after its Work. Every card fires 1 tier higher with one other light set this fight, 3 with two, 6 with
  three, and more after. Noise 1 a fire. Width 1."
- Line 127, Capstone: "every card laid this Work" fails in the Work it is laid (T6). Add "Not a Cairn" (T4).
- Line 129, Stone Rain, and line 209, Tailings Heap: a number from other cards or from the fight (T8). Tailings Heap
  is also thrown by Topple without being "drystone" (T4).
- Line 70: Heft "read by" Drive Home's hits (section 1, T5). Line 227: Brittle Ground's "multi-hit cards become
  appliers" needs T5's choice.
- Line 242, Tinker's Kit: "edge, move, stands, spike" are workshop words (T13).
- Line 225, Plug Drill: it acts on the face as well as digging (T14).
- Line 258, Cave-In: False Dawn's words (T15).
- Line 263, Clear the Rubble: Rubble's face says "nothing removes it". Make it "nothing removes it from your deck" so
  that Clear the Rubble, which takes Rubble out for the fight, is not read as impossible.
- Line 167, Hone: "keeps it for the rest of the fight". The hand must draw the card at its tier for the fight, or the
  face shows the old number.
- Lines 123, 185, 184 and 147: Waymark and Moonstone (stay) beside the Glowworm Jar (leaves), and the Turf Wall (stays
  flat) beside the Drystone Wall (leaves) (T12).
- Lines 123 to 125 and 147 to 149: the Cairn and wall count words (T4).
- Lines 126, 333 and 334: Lay a Stone, the Cairn-Builder's Mallet and the Shepherd's Crook build things with no card.
  This is the same page problem as draft-2's Cornerstone.
- Lines 210, 211, 213, 289, 316, 317 and 341: "mark" (T13).
- Line 498: "the starter teaches ... edge" is false until the face says "Edge" (T2).
- Line 450 with line 348: the eight-block cap with Surveyor's Chain makes Set a Prop's words false at 8 (section 3).
- Keepsakes that contradict a face (T9): see below.

## 7. Keepsakes that make a card's face false (T9)

Each row says what the face prints and what the keepsake makes true. "Adds" means the face stays true; it is listed
only where the line is close.

| Draft | Keepsake (line) | The face it makes false |
|---|---|---|
| draft-1 | Pick Strap (299) | Every digger: "digs 2 ore" |
| draft-1 | Mason's Level (327) | Every wall: "Wall 10" |
| draft-1 | Glass Lens (337), Ever-Lit Stone (336), Deep Lamp (350) | Light the Room's light count and its numbers |
| draft-1 | Splitting Wedges (339) | The Cracks note: when it strikes |
| draft-1 | Heavy Head (340) | Every card that says "gain Heft N" |
| draft-1 | Bottomless Sack (353), Cart Rails (326) | Struck Lode: "The ore it shakes loose makes 1 noise" |
| draft-1 | Mason's Plumb (352) | Rule `course.fold-strike` (two Folds do not add up) |
| draft-1 | Echo Stone (341), Felt Boots (289) | Adds, but says "mark" (T13) |
| draft-1 | Lampstone Dust (362) | Adds; the face stays true |
| draft-2 | Lime Mortar K19 (314) | The Drystone Wall: "breaks and goes to the discard pile". A fate, the B5.29 class |
| draft-2 | Deep Bit K22 (317) | Every digger: "no more than one metal softer than the seam" |
| draft-2 | Sturdy Prop K27 (322) | Set a Prop: "gains a block" |
| draft-2 | Keld's Stamp K37 (332) | Temper: "if one ... is bluesilver or better" |
| draft-2 | Hanging Hook K38 (333), Glow Moss K21 (316) | Light the Room's count and its numbers |
| draft-2 | Double Bit K41 (336) | Every digger: "instead" (T14) |
| draft-2 | Shepherd's Crook K42 (337) | Rule `course.fold-strike` |
| draft-2 | Lamp Glass K15 (310) | The Lampstone: "On the meadow, a night thing ..." |
| codex | Cable Hook (294) | The Drystone Wall: "goes to the discard pile". A fate |
| codex | Recessed Shelf (318) | The Cairn: "Stays", and Drive Home's count |
| codex | Undersill (321) | A wall's width, the card's only cost |
| codex | Open-Ended Rule (308) | Set a Prop: "a block" |
| codex | Dovetail Gauge (310) | Set the Foot's footing |
| codex | Wellspring Mortar (312) | A wall's "+M a fire" |

## 8. Late notes, asks, decisions

Late notes: 142 rows, LN1 to LN166, unchanged between my first read and my last. Each row is in the result, `taken`
or `not mine`.

The four asks this stage must close (`T5-pool-copies`, `T5-first-minute`, `T5-lightroom-want`, `T5-p34-kind`) are
not answered by a true-text judgment. Every draft leaves them to the seat that lands the pool, and so do I.

Decisions:
- **I ranked draft-2 first and the codex draft second.** The codex draft's text plan is the best, but my lens is the
  cards. Draft-2's cards are the truest as written, and the codex draft's plan can be grafted onto any base. To
  overrule, rank by text plan, and the codex draft goes first.
- **The fate stays on the face as a keyword (T1).** The alternative is moving it wholly into the tooltip. LN87, LN101
  and B5.29-look-alike each come from a fate a player could not see. To overrule, drop the fate words and lean on the
  glyphs alone.
- **Topple names its exception; the Fold keeps "other".** The alternative is dropping "other", which T5 r10 F3 shows
  makes a newcomer count the Fold as a wall. To overrule, drop "other" and let Topple's face stay as it is.
- **The Fold's fresh strike goes to the rule.** This is the only way its face fits 40 words with its numbers kept
  (LN140). The alternative keeps the strike and fails `cards.words` at 47 words. To overrule, keep the sentence and
  accept the band's fail for one card.
- **I filed no harness asks** for `cardText` with the run's keepsakes, or for `RelicDef.mech` with a module
  `relicText`. No keepsake exists in the pool yet, and the need depends on which keepsakes the synthesis keeps. Every
  draft made the same call. To overrule, file both now under the landing seat's name.

Open, worst first:
1. `content.card-words` fails on the pool as built: five cards over 40 (section 3). Band `content.card-words`.
2. Topple's words say "every drystone wall" while the Fold, which calls the other walls "other drystone walls",
   stays standing (section 3).
3. Set a Prop says "gains a block" at the eight-block cap, where it gains none (section 3).
4. `page.look-alike` fails (advisory) on the pool as built: five pairs (section 3).

Left:
- The drafts' words are estimates in the renderer's phrasing, not rendered. Run `content.card-words`,
  `page.says-true` and `page.look-alike` on the built pool.
- No regression test written: this seat changes no code. Each open item above needs one when it is mended. For
  Topple: a Fold to its left keeps standing and Topple's face names that. For Set a Prop: at the cap, its words and
  its Work agree.
- The four T5 asks stay open for the landing seat.
