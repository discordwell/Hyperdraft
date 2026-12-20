# A3 r2 p0: judge-true-text

Seat `judge-true-text`, stage A3 (the pool) of `delve`, round 2. Lens: every card does what its text says, read from
its effects. Lane read: `yard-trunk-lanes/gameplay` at `deec99cd6`; `games/delve` and `packages/core` are unchanged
since the gate's commit `fec324f68`. No lane file was changed. Notes: `run/notes/A3-r2p0-judge-true-text.md`. Scratch
(rendered faces, rules, probes): the seat's scratch folder, `yard-trunk-lanes/delve/scratch/A3/r2/p0/judge-true-text/`.

What I ran:

- Every card's face at tiers 1 to 4 through core `cardTextAt`: 103 kinds, 412 faces (`texts.txt`).
- Every course and noise rule's text (`rules.txt`).
- 13 probes of the Work on the pack's own test kit and fake fight (`test/pool/kit.ts`, `test/helpers/fake-port.ts`;
  `tools/probe.ts`, `tools/probe2.ts`, output `probe.txt`, `probe2.txt`). Each finding below names its probe.
- The keepsakes' words (`mechanics/course/keepsakes.ts` `KEEPSAKE_WORDS`, `mechanics/noise/keepsakes.ts`) against the
  points that read them (`atPoint`, `keptData`, `openFace`).
- The keyword lines a face marks (`client/index.tsx` `keywords`) and the status notes (`content/statuses.ts`).

Targets read in `yard/harness/targets.ts`: `cards.words` (band) and `text.rule-sentence` (advisory).

This is a fix round with no drafts. The subject is the pool as built, so there is nothing to rank. Every finding
below is one edit, on the card or in the op, with the test that holds it.

## 1. The gate's text checks (run/verdicts/A3.json)

| Check | State | Reading |
|---|---|---|
| `content.card-words` | pass | 412 faces. The longest is 40 words: Struck Lode. Next are Landslide 38, Raise the Fold 38, Temper 37 and Drive Home 36. Struck Lode has no room left. |
| `text.rule-sentence` | under the line | The longest card sentence is 33 words (Tinker's Kit). |
| `engine.text-from-data` | pass | 167 read. Its 47 keepsakes are built from the `KEEP` constants the module reads (ask `A3-relic-words`, closed). |
| `engine.player-text-words` | pass | 559 strings. |
| `page.every-card-renders` | pass | 45041 pages. |
| `page.says-true` | **fail (gate)** | 508638 claims were read and none is false. 67 frames fail because the Lift control claims nothing (section 5). |
| `page.look-alike` | fail (advisory) | 235 pairs: 75 are false readings, 1 is a real words pair, 155 are real glyph pairs and 4 are not a fate the cards differ in (section 5). |

## 2. Cards whose words promise what the Work does not do

Worst first. "Words" means an edit in `mechanics/course/words.ts` or its family's `words`. "Op" means an edit in the
Work. Both are the gameplay lane's.

**C1. Cast the Light: "Whatever the next card does to a foe, it does to every foe."** This is false when the next card
is Topple: probe 1 has two foes, and Topple hits only the front one. It is also false for a wall laid under the Fold:
in probe 9 the new wall's strike lands on the front foe alone. The cause is in `work.ts`. Both `topple` and
`wallFires` strike `foesOf(...)`, which never reads the Work's `spread`. Every other hit uses the fire's
`fx.foes(...)`, which does. *Op:* have Topple and a wall's strikes (fresh and mended) name their foes through the
firing block's spread, as `fx.foes` does. Test: after Cast the Light, Topple hits every foe for the walls' health; a
wall laid after Cast the Light under the Fold strikes every foe.

**C2. Brittle Ground: "Each hit a card to its right lands gives its foe 5 Cracks."** Three kinds of hit to its right
give no Cracks:

- Topple (probe 3).
- Walls striking under the Fold (probe 8: three wall hits and no Cracks).
- Struck Lode's ore hits (probe 10).

The cause: `strike()` is called with no `block` for Topple (`work.ts` `topple`), for a wall (`wallFires`) and for an
ore hit (`ops/dig.ts` `take`). `statusOnHits` then reads the block as -1. *Op:* pass `{ block }` on each strike:
Topple's `b`, the wall's `w.at` and the lode's `lode.at`. Test: with Brittle Ground left of a Fold and two walls, the
front foe gains Cracks for each wall hit; with Brittle Ground left of Topple, it gains Cracks once.

**C3. One hit said as many: Lamp in the Eyes, Burst the Vein, Struck Lode's ore line.** Each face reads as several
hits:

- Lamp in the Eyes: "For each light set this fight, hit the front foe for 5."
- Burst the Vein: "For each ore dug beyond the seam's own this fight, hit every foe for 5."
- Struck Lode: "Ore dug from the seam also hits every foe for 3."

Each one makes one hit of count × size. Probes 2, 7 and 10 show it, and the pack's own test calls Lamp in the Eyes
"hits the front foe once". The difference matters now that the pool reads each hit:

- Brittle Ground gives Cracks once (probe 2: 15 dealt, 5 Cracks, not 15).
- Rise (Spit on Your Hands, Heavy Gloves, Trophy Tooth) adds 1 a hit.

*Words* (`hitPer` and `oreHits`). This keeps the numbers, and LN80 keeps Struck Lode as it is:

- Lamp in the Eyes: "Hit the front foe once, for 5 for each light standing. Width 1." (13 words)
- Burst the Vein: "Hit every foe once, for 5 for each ore dug beyond the seam's own this fight. Width 1." (18)
- Struck Lode, with C5's noise folded in: "Stays on its block. It hits every foe for 3, 3 more each fire. It shakes 1 ore loose
  each fire, which makes 1 noise. Each dig from the seam hits every foe once, for 3 an ore. Width 1." (40, at the
  line)

Test: each face says "once", and the Work makes one hit.

**C4. Leave a Gap: "The first card past an empty block to its right fires twice, a tier higher for each empty block
before it."** It works only when the block right next to it is empty. Probe 11 lays Leave a Gap, a Pick, an empty
block and a Pick: nothing fires twice. The Work then says "nothing is to its right for it to change", which is also
false, because a Pick is there. *Words:* "If the block to its right is empty, the first card past the empty blocks fires
twice, a tier higher for each of them. Width 2." (26). Give the `alone` event a line of its own for "the block to its
right is not empty". *Or op:* read the first gap anywhere to its right and keep the words. Test: the row in probe 11
and its narration.

**C5. Shake Loose and Pick Strap ring a noise their words do not name.** Loose ore rings 1 noise a fire (probe 5:
`loosed 2`, `rang 1`; `work.ts` `loose` and `ops/dig.ts` `dig` with `lodeHeard`). Rule noise.heard says "A card that
says it makes noise rings", and Shake Loose says nothing of noise. *Words:* the `loose` op says ", which makes 1 noise"
while `lodeHeard` holds, and Struck Lode's separate ring sentence goes, so it does not say it twice (C3's face). Shake
Loose: "It shakes 2 ore loose each fire, which makes 1 noise. Width 1." (13). Pick Strap: "Each dig on the face also
shakes 1 ore loose, which makes 1 noise." Test: the face names the noise that the Work's `rang` events add.

**C6. Cards that wear "Wall N" and are not counted as walls.** Raise the Fold ("Wall 10") and Tailings Heap ("Wall 5
for each ore dug") are walls on their faces. Three cards treat them differently:

- Pen Them In says "for each wall standing on the course" and counts neither. Probe 4: the Fold and two walls give
  Blinded 2.
- Topple says "every wall to the left but Raise the Fold" and leaves Tailings Heap standing.
- Buttress, Raise a Course, Staggered Stones, Behind the Wall and Rebuild reach both.

*Op:* Topple throws down every wall to its left but the Fold, Tailings Heap included. Pen Them In counts every wall
standing, as Buttress reaches them: a count of its own, not the Fold's `wall`. Then only the Fold's own count leaves
anything out, and both faces say what: the Fold's "other walls" and Tailings Heap's line. *Or words:* name the
exceptions on Topple and Pen Them In. Test: Pen Them In with the Fold and two walls gives Blinded 3; Topple throws
down a Tailings Heap.

**C7. Every edge, with no face that says it is one.** Temper, Quarryman's Bar, Keld's Mark, Draw the Edge, Edge on
Edge, Hone and Tinker's Kit all read "edge". No face says which cards are edges. The keyword's tooltip says "A card
that hits", which is false for 14 cards (section 4, W1). Drive Home is a move, so Temper never lifts it, though the
owner counted it among the attack cards Temper lifts (LN138). *Words:* every card of kind `edge` opens "Edge." That is
11 cards, one word each; the longest becomes Keld's Heirloom at 32. Test: every edge's face says "Edge", and no other
card's face does.

**C8. Crowbar: "What it deals past that foe's health hits the next foe."** It carries what is past health and Guard
(`port.ts` `toFell` = hp + block), and it goes on past the next foe. *Words:* "Edge. Hit the front foe for 15. What
it deals past that foe's health and Guard hits the next foe, and so on. Width 2." (25). Test: a foe with Guard.

**C9. Rubble: "nothing removes it."** Clear the Rubble's face says "Every Rubble in your hand leaves the fight". The r1
report raised this, and it is still as built. *Words* (`junkText`): "...and nothing removes it from your deck." (21).

**C10. The light count says "set this fight" and reads lights standing.** `ops/counts.ts` `countOf` reads lights on
the course or beside it. A Waymark that Landslide throws down, or a light laid over on a full course, stops counting
though it was set this fight. This affects Light the Room, Lamp in the Eyes and Bright as Day. *Words* (`countNouns`
light): "light standing" and "lights standing". This also shortens each face by two words (Light the Room 32 → 30).
*Or op:* keep a tally of the lights set. Test: Landslide on a Waymark lowers Light the Room's lift.

**C11. Cave-In opens like Sledge ("Hit every foe for #.") and is gone once it fires.** This is the one real words pair
in `page.look-alike` (B5.29-look-alike). *Words:* a used-up card's fate opens its face: "Once it fires, it is gone
for the rest of the fight. Hit every foe for 25. ..." The face keeps its 32 words, and the same change applies to Set
a Prop, False Dawn, Long Shift, Keld's Commission and Crust of Bread. Test: `page.look-alike` names no words pair.

**C12. Nits.**

- Edge on Edge's "this one too" reads as Edge on Edge itself, which is no edge. Say "itself included" (23 words).
- Fault Line's "the new front foe": the front foe gains the Cracks even when a back foe fell. Say "the front foe".

## 3. Keepsakes

**K1. Three keepsakes make a card's face false.** `Mechanic.cardText(game, card, tier)` gets no run, so a held
keepsake never reaches a face:

- Mason's Plumb ("Raise the Fold counts from the first wall") falsifies every number on the Fold's face.
- Keld's Stamp ("Your Picks are worked and no longer dig") falsifies the Pick's "On the seam's face it digs 2 ore
  instead".
- Dovetail Gauge ("Set the Foot counts as two Cairns") falsifies Set the Foot's "counts as a Cairn".

All three are in the pack (`content/keepsakes/index.ts`, not `WAITING`). *Op:* core passes the run's relics from
`TextCtx` to `Mechanic.cardText`, and delve renders `keptData(held, data, card)` with the footing's weight. Core is
the gameplay lane's (`harness/run/lanes.ts`), so this needs no ask. Holding Mason's Plumb, the Fold's face then reads
"gain 5 more with one other wall, 15 with two, 30 with three" (38 words). Test: each of the three faces, held and not
held.

**K2. Mossy Cairn ("A Cairn on the last block leaves the face open") does nothing a player can use.** Probe 2 sets a
Cairn on block 4 with the keepsake held. `openFace` gives block 4, but block 4 is not free, so no card can be laid
there and nothing digs. The course line (`index.ts` `observe`, `data.ts` `rowView`) also reads `faceOf`, not
`openFace`, so it says the Cairn covers the face. *Op and words:* make the block before a Cairn on the last block dig
the seam ("A Cairn on the last block does not cover the face: a digger on the block before it digs"). Have the course
line read `openFace` with the run's keepsakes. Or take the keepsake out. Test: under Mossy Cairn a Pick digs beside
the Cairn, and the course line names it.

**K3. Pick Strap's noise** is in C5.

**K4. Heavy Hammer: "The forge's prices are half again."** It has no "as high". Say "The forge's prices are half again
as high." (`halves`).

**K5. Steps and levels.** Listening Stick ("a step lighter") and Toll Jar ("each step heavier") say "step", while rule
noise.level, Bottomless Sack and Night's Bargain say "level" for the same thing. Use "level" on both.

## 4. The words beside the cards

**W1 to W4. Keyword lines** (`client/index.tsx`, the graphics lane's; ask `A3-keyword-words`):

- **edge** says "A card that hits, like a Pick, a Mattock or a Chisel". Fourteen cards hit and are no edge: Drive
  Home, Landslide, Hail of Stones, Lamp in the Eyes, Burst the Vein, Every Weak Spot, Lucky Find, Ambush, Shatter, Pay
  Dirt, Cave-In, Dazzle, False Dawn and Topple. Temper lifts none of them.
- **Cairn** says "At every Work, every card to its right gains a tier". That is the Cairn card's own lift, and the
  line shows on Waymark, Standing Stone, Guide Stone and Heaped Cairn, which lift nothing to their right.
- **worked** says "or made worked by a card for its Work". Hone works an edge for the fight, Keld's Heirloom always,
  and Keld's Stamp the Picks.
- **lit** says only "the dark doesn't help it". LN376 asks that it say a foe in the dark gets past Guard. Rule
  light.fell and the course line say so; this line does not. Not done.

**W5. The Rise note says "this foe", and it shows on Wren's chip** (`client/table.tsx` `heroPlate` → `statusChips`).
She holds Rise from Spit on Your Hands, Heavy Gloves and Trophy Tooth. *Words* (`content/statuses.ts`): "Rise: each
point adds 1 to every hit its holder makes, for the rest of the fight." No foe gives Wren another status, so Rise is
the one note that needs this. Test: the note names no foe.

**W6. Rule course.count was written for three roads.** It says "the count rises: one is 1, two is 3", but Capstone,
Read the Stones, Lamp in the Eyes, Pen Them In and Counting Stones count one for one. It also says "a thing beside the
course ... is no road's", but Light the Room counts the lights beside the course. *Words:* "Each scaler counts its
own kind, and its card says its numbers. A card that counts what stands reads the course as it fires: a thing built
to its left this Work counts, one laid to its right does not yet, and a thing lying flat or gone counts for nothing.
Lights count beside the course too; Cairns and walls count only on it. Drive Home's hits are separate: ..." (89
words; longest sentence 39, under 45).

**W7. Rule course.next: "No card changes a card to its left."** Topple and Landslide throw down things to their left,
Keld's Mark works the edges on either side, and Long Shift fires everything standing. *Words:* "No card changes a card
to its left unless its words say so."

**W8. Rule light.fell: "A lampstone lights every foe."** Every light does. Say "A light lights every foe".

## 5. The page

**P1. `page.says-true` fails the gate on the Lift control** (ask `A3-lift-says`, to graphics). Lifting a laid card
back before the Work changes the free blocks, the card's place and the forecast, and no claim on the page names it.
There are 67 frames: Lift Pick 28, Chisel 9, Drystone Wall 8, Lampstone 6, Mattock 6, Brace 4, Drive Home 3, Swing
Through 2 and Cairn 1. The control is in `games/delve/client`, which is the graphics lane's. Every claim the page does
make is true.

**P2. `page.look-alike` (advisory) reads 235 pairs:**

- 75 are the check's misreading (ask `A3-alike-standing`, to harness). Its fate pattern (`look-alike.check.ts` line
  59) reads "standing" in a count as a card's fate. Examples: Buttress's "each wall standing to its right", Capstone's
  "each Cairn standing" and Mirror Stone's "two of these standing", each set beside a Cairn or a Temper. All of these
  cards stay.
- 1 is a real words pair: Cave-In and Sledge (C11).
- 155 are real glyph pairs (ask `A3-alike-glyphs`, to graphics). Lights that stay wear the same lamp as lights that
  go beside. Guide Stone (stays) wears Swing Through's twice glyph. Temper (stays) wears the spike glyph of Burst the
  Vein and Lamp in the Eyes. Struck Lode wears Shake Loose's ore glyph. Crust of Bread, Keld's Commission and Long
  Shift (gone once they fire) wear every move's hit glyph. This is r1's T12 and LN108, still open.
- 4 set Gate Hurdle, read in the hand, against walls read on their block. Gate Hurdle breaks as the Drystone Wall
  does, so these four are not a fate the cards differ in.

The same ask covers the hand's compact line, which writes Drive Home's separate hits and Lamp in the Eyes's one hit
alike ("hit 5 × ...").

## 6. Cards read and found true

At tiers 1 to 4 these faces say what their ops do:

- Pick, Mattock, Sledge, Chisel, Drive Home (1, 2, 4, 7, 11 separate hits; probe 6), Brace, Swing Through, Read the
  Grain and Set a Prop (no top since cap 0; a block is a card more).
- Drystone Wall, Lampstone, Cairn, Hone, Topple (but C6), Dazzle, False Dawn, Muffle, Temper (1, 3, 6 at `temperPer`
  1), Raise the Fold (5, 15, 30; but K1) and Light the Room (rise from the second light; but C10).
- Waymark, Standing Stone, Heaped Cairn, Guide Stone, Set the Foot (but K1), Capstone, Landslide, Stand Behind the
  Stones (10, 20, 35), Counting Stones and Read the Stones.
- Turf Wall, Gate Hurdle, Rampart, Buttress, Gatepost, Rebuild, Raise a Course, Behind the Wall and Staggered Stones.
- Keld's Mark, Draw the Edge, Adze, Hatchet, Hammer and Keld's Heirloom.
- Glowworm Jar, Moonstone, Lamp Niche, Mirror Stone, Bright as Day (but C10) and Night Eyes.
- Auger, Follow the Vein, Hammer and Gad, Dowsing, Ore Cart, Mother Lode, Deep Echo, Ambush, Hush and Pay Dirt.
- Feather and Plug, Wedge, Plug Drill, Quarryman's Bar, Split the Stone, Shatter, Run the Crack and Hold the Split.
- Shim, Double Shift, Long Shift, Tinker's Kit, Wheelbarrow, Set Aside, Second Wind, Spit on Your Hands, Hail of
  Stones, Get Behind the Wall, Sand the Blocks, Take Down a Peg, Sap, Find the Grain, Every Weak Spot, Brace the Door,
  Lucky Find, Keld's Commission, Crust of Bread and Clear the Rubble.

The other keepsakes' words match their points: Bread Crock, Sheepskin Vest, Bag of Wedges, Heavy Gloves, Cold Chisel,
Glass of Glowworms, Pack Saddle, Trophy Tooth (fires only on the player's phase), Lucky Coin, Hobnail Boots, Every
Colour of Stone, Hard Hat, Salt Pouch, Ore Sack, Keld's File, Leather Apron, Pocket Mirror, Plumb Line, Cairn-Builder's
Mallet, Shepherd's Crook, Ever-Lit Stone, Splitting Wedges, Echo Stone, Tinker's Box, Stonemason's Gloves, Keld's Old
Apron, Heavy Pack, Bottomless Sack, Night's Bargain, Sun-Stone, Stone Annex, Bellows Chain and Double Hook.

Status notes for Cracks, Undermined and Blinded match core's factors, since delve sets no `exposedBps` or `shakenBps`.

## 7. Asks filed

| Id | To | What |
|---|---|---|
| `A3-lift-says` | graphics | The Lift control declares what it does (gate `page.says-true`). |
| `A3-keyword-words` | graphics | The edge, Cairn, worked and lit keyword lines (W1 to W4, LN376). |
| `A3-alike-glyphs` | graphics | The real glyph look-alike pairs, and the compact line's one hit against many. |
| `A3-alike-standing` | harness | `page.look-alike` reads "standing" in a count as a fate. |

## 8. Late notes, decisions

Late notes: 192 rows, LN1 to LN376, unchanged between my first and last reads. Each row is in the result. This lens
takes:

- LN87, LN91, LN101, LN106, LN107, LN108 and LN114: Light the Room's and the Lampstone's fate words, the page's claims
  and every card rendering.
- LN159: card words.
- LN376: item 4, the lit line.

The other rows belong to other lenses, seats or stages.

Decisions are in the result's `decisions`.
