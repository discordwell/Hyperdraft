# A3 r1, judge-sameness: the three pools, one thing under two names

Seat `judge-sameness`, stage A3 (the pool) of `delve`, round 1, part 0. Lens: cards, keepsakes and statuses that do
one thing under two names. Lane read at `f364e58e6`; nothing in it changed. Notes:
`run/notes/A3-r1p0-judge-sameness.md`. Scripts and their output are in this seat's scratch folder,
`yard-trunk-lanes/delve/scratch/A3/r1/p0/judge-sameness/` (`extract.py`, `near.py`, `rows.tsv`, `clusters.txt`,
`near.txt`, `collisions.txt`).

## 1. Ranking

| Rank | Draft | Items read | Clusters | Items that go | Cards that gain Guard beside another main op | Cards whose op is "the next card fires again" |
|---|---|---|---|---|---|---|
| 1 | draft-1 | 156 (95 cards, 54 keepsakes, 7 statuses) | 20 | 24 | 2 of 95 | 3 |
| 2 | draft-2 | 156 (98, 52, 6) | 21 | 23 | 8 of 98 | 6 |
| 3 | draft-codex | 158 (100, 52, 6) | 31 | 46 | 36 of 100 | 10, 8 of them on a road's keyword |

- **draft-1 first.** Few clusters for its size, almost no stapled riders, six partner sets that do not overlap, and the
  one status in any draft with a rule of its own (Cracks never falls, line 67). Its clusters are mostly keepsake pairs
  and one wall status that copies a card (Mortar).
- **draft-2 second.** It writes the right test at line 264 and breaks it a dozen times: Scree is Drive Home's op on
  every foe at half size, Bramble Hedge and Gate Hurdle are the same wall with the same numbers, Get a Grip and Steady
  Hands give the same M/5 Heft.
- **draft-codex last.** A Brace is stapled to 36 of its 100 cards. "The next card fires twice" appears under ten names,
  eight with a road's keyword as the condition (L35: a keyword is not a mechanic). Five keepsakes are one keepsake
  (about 5 Guard once a fight). Spoil Heap is Struck Lode under another name, Bright File is a second Temper, and Ram
  the Wedge is the Mattock.

The two measured columns come from a hand-checked list over `rows.tsv`. The Guard column counts a card that gains
Guard for Wren beside an op that is its reason to be taken; it does not count a card whose only act is Guard, or a card
that strips a foe's Guard.

## 2. The test

Two items are one when, with every number, size and width removed, they have the same kind (edge, move, stands,
spike; keeps its block or leaves), the same ops with the same selectors, and read or put on the same thing. A
status's name counts as a number when its behaviour and its ticks are the same.

Three near-ones also merge:

- **Same act, one spends.** Two cards that pay the same count to the same foes, one keeping the count and one spending
  it. The choice between them is "keep or spend", which the spending card alone already gives beside the road's
  scaler.
- **A scaler's op with another selector.** A card that is a road's scaler or payload with `every` for `front`. It
  gives one count two homes.
- **A card and a keepsake with the same trigger and act.**

Not merged, because the course already uses each as a real difference: `next` against `right` (Chisel and Read the
Grain as built); a move against a thing that stands (the block it holds is the game's price); and a road's count
members that differ by a rider that answers a different foe (a wall with thorns, a wall that lies flat).

## 3. Found in every draft

**3.1 Heft and Sure Hand are Rise.** Heft (draft-1 line 70, draft-2 line 67) and Sure Hand (draft-codex line 260) are
`hitBonus`, `never`, on Wren. Rise is `hitBonus`, `never`, on foes. Core already gives the player Rise: `gainGrit` gives
the first `hitBonus` status in the table (`yard/packages/core/src/statuses.ts`, `hitBonusStatus`), and delve's first is
Rise. **Rise lives.** Its note says "its owner" in place of "this foe". Every card or keepsake that gave Heft or Sure
Hand gives Rise (core's `gainGrit`, or `applyStatus` to the player with Rise). This removes a status, its chip, its tip
and its leaf key in each draft. A draft that keeps a separate player status cannot use `gainGrit`, because `gainGrit`
gives Rise.

**3.2 The other three statuses are the reference game's set under new names.** Each draft maps core's classic
behaviours one to one: `takesMore` (Undermined, Cleft, Fissured), `dealsLess` (Blinded, Cowed, Unsteady), `overTime`
(Cracks, Crumble, Stonebite). draft-2's Crumble (line 68) and draft-codex's Stonebite (line 263) also take its tick
rule (deal n, lose one). draft-1's Cracks (line 67) never falls, so it is the only status in any draft with a rule of its
own (LN2). This is not a merge; it is why draft-1's status table ranks first.

**3.3 Ravenous and Rise** (as built, `yard/games/delve/content/statuses.ts`) add to hits the same way, but Ravenous
leaves when the foe is lit, so its end differs. Not merged. No draft adds a third.

**3.4 As built, Light the Room is Struck Lode with a light.** `kinds.ts` line 73: a spike that grows by one each Work
and hits every foe per its count, the same op as Struck Lode (line 76), with a light where the ore is. This is the
sameness behind LN78. draft-1 (line 183, a tier lift on lit foes) and draft-2 (line 196, Crumble by the lights) give it
a structure of its own. draft-codex (line 208) keeps Struck Lode's op and its multiplier, `hitPer(all, count, 3)`, with
flashes as the count, and the same reading is in Chalk Glass and Full Beam (cluster C-11).

## 4. draft-1

### 4.1 Clusters (the first-named lives)

| # | Lives | Goes | What they share once numbers are removed | Why this one lives |
|---|---|---|---|---|
| D1-1 | Buttress (150) | Mortar Up (155), the status Mortar (71), keepsake Lime Mortar (294) | every wall mends M more when it fires | Buttress keeps a block and lifts only to its right; Mortar Up lifts every wall for the fight and keeps no place, which is LN139's pattern. Also removes core's `moduleRead` need (line 570) |
| D1-2 | Topple (152) | Throw the Coping (156) | walls' health thrown at the front foe, the health spent | Topple is built and is the full course's way out |
| D1-3 | Landslide (130) | Stone Rain (129) | every foe hit by the count of Cairns standing; one spends | same act, one spends; spending is the late choice LN136 asks for |
| D1-4 | Cairn (122) | Leaning Stack (124) | stands, feeds cairn, `tier(right)`; a larger lift with a drawback | a number and a cost are not a second card |
| D1-5 | Drystone Wall (starter, the bench) | Rampart (149) | `wall(4M, 2M)`, weight 2, width 2 is two Drystone Walls side by side | numbers only |
| D1-6 | Keld's Mark (174) | Quench (166), keepsake Quenching Pail (335) | edges count as worked this Work (every one, the next, the first) | its ring is its price |
| D1-7 | Bright as Noon (189) | Foxfire (190) | every foe Blinded; in a lamplight deck every foe is lit | it reads the lights |
| D1-8 | Run the Crack (230) | Hairline (223) | Cracks on every foe | it spreads what the front foe was given, so it is arranged |
| D1-9 | Plug Drill (225) | Cleave Line (224) | an edge that digs and cracks the foes it does not hit | one block, and the crack rides the dig |
| D1-10 | Follow the Vein (204) | Gad (203) | dig where the face is not | it is positional |
| D1-11 | Keld's Commission (261) | Ore in the Pocket (260) | a used-up move that pays the forge as the fight closes | it pays the raise that the ore buys |
| D1-12 | Tinker's Kit (242) | keepsake Tinker's Pack (342) | a tier for each kind in play; names alike too | the card is positional |
| D1-13 | Cairn-Builder's Mallet (333) | Pocket Cairn (298) | a Cairn on the first Work | |
| D1-14 | Ever-Lit Stone (336) | Glass Lens (337), Spare Lampstone (297) | one light more for the lights count from the start | it also lights the dark |
| D1-15 | Bottomless Sack (353) | Dowsing Rod (338) | seams hold more ore | its price is its own (P1) |
| D1-16 | Sacking Cloth (313) | Quiet Pack (315) | one source adds nothing to the act's count | |
| D1-17 | Pack Saddle (320) | Bone Dice (305) | one card more shown | every offer, not one stop |
| D1-18 | Keld's File (302) | Ore Scales (314) | a raise costs less | a road's own |
| D1-19 | Glass of Glowworms (318) | Lampstone Dust (362) | every foe Blinded 1 | needs no starter card |
| D1-20 | Rise | Heft (70) | section 3.1 | |

### 4.2 Starter kinds offered under new names (ask `T5-pool-copies`, LN77)

The draft takes the starter's kinds out of the offers (line 31), then offers some back with one number changed or one
rider stapled on. **Edge Guard (170)**, a Pick without its dig and a Brace in one card, goes. **Spare Pick (361)**, a
Pick at Tansy's counter, goes. Rampart is D1-5. Glowworm Jar (184, the Lampstone and a draw) and Hatchet (169, the
Chisel's hit without its tier) stay, because each is its road's only offered member of that shape.

### 4.3 Take and drop

- **Take:** the status table (line 63 onward) without Heft and Mortar, with Cracks that never falls; the six partner
  sets that share nothing but Waymark (line 381); Waymark and Standing Stone as Cairns with acts of their own;
  Landslide; Keld's Mark; Run the Crack; Bright as Noon; Capstone (line 127), which reads the Cairns for every laid
  card and is no Cairn.
- **Drop:** the 24 items under "Goes" above, and Edge Guard and Spare Pick.
- **Decks:** the cairn and lamplight best decks share Light the Room, Waymark and Swing Through (lines 386 and 400),
  through the bridge the draft names. The other four share only Swing Through.

## 5. draft-2

### 5.1 Clusters (the first-named lives)

| # | Lives | Goes | What they share once numbers are removed | Why this one lives |
|---|---|---|---|---|
| D2-1 | Cairnfall (148) | Scree (150) | rise(c) hits on every foe by the Cairns standing; Cairnfall spends them | same act, one spends; Scree is also Drive Home's op with `every` |
| D2-2 | Gate Hurdle (171) | Bramble Hedge (162) | the same wall, `{M+2, M}`, that bites the foe whose hit it takes | under the Fold every wall already strikes; Cowed is what no other wall gives |
| D2-3 | Mortar (166) | Shoulder Stones (169) | every wall fires its mend again; one mends, one strikes without mending at twice the width | one block, and under the Fold it does both |
| D2-4 | Topple (167) | Knock Through (168) | `topple`, front or every | built; the full course's way out |
| D2-5 | Get a Grip (152), giving Rise | Steady Hands (257) | gain Heft M/5, at least 1, with a rider | the same number; see D2-11 for its tier |
| D2-6 | Glare (204) | Bruise (249) | Cowed 2 on a foe (every lit foe, or the front with Guard) | `lit` is the light's selector |
| D2-7 | Grey Light (209) | Rub Dirt In (251) | a hit and Crumble on the same foes | `night` is the game's own; the draft names Rub Dirt In as the first to merge (line 267) |
| D2-8 | Crack Their Shell (248) | Pry Bar (181) | strip the front foe's Guard, then one more act | two answers to one strategy; the one-block common is the draft's own answer rule |
| D2-9 | Burst the Vein (217), as the lode's seed | Bring the Seam Down (216) | damage by the ore dug this fight, one hit on the front or per ore on every foe | a scaler's op with another selector; Burst is built |
| D2-10 | Shake Loose (222) | Pocket the Nugget (255) | two ore paid as the fight closes | heard and counted as dug, so it feeds the lode and has a price |
| D2-11 | Shim (239) | Duck Down (242), Mark the Spot (260); Get a Grip drops its `tier(next, 1)` | a small act, then the next card a tier higher | the plain form; without its tier Duck Down is a Brace and Mark the Spot a fourth Cleft 1 applier |
| D2-12 | Plumb Bob (307) | Chalk Line (306) | one block's card fires a tier higher | the first place; Chalk Line pays laying last, the pattern LN44 named |
| D2-13 | Spare Lampstone (312) | Glow Moss (316), Hanging Hook (333) | one light more for the lights count from the start | it also lights the dark (LN53) |
| D2-14 | Keld's Tongs (315) | Keld's Scale (319) | the forge costs less | the smith's own |
| D2-15 | Ore Sack (325) | Tally Stick (308) | two ore more at the close, on a condition | the harder fight already pays ore through `Mechanic.pays` (LN118) |
| D2-16 | Hobnail Boots (309) | Deep Pockets (320) | one card more drawn | aimed at the first Work (LN52) |
| D2-17 | Keep It Close (241) | Saddlebag (345) | a card in hand stays into the next turn | the card asks a block |
| D2-18 | Hunker (244) | Leather Apron (328) | Guard kept into the next turn | the card asks a block |
| D2-19 | Keen Eye (298) | Tansy's Ledger (347) | one card more shown | every offer |
| D2-20 | Sun-Stone (344) | Brow Lamp (329) | foes lit in every fight | its price is its own |
| D2-21 | Rise | Heft (67) | section 3.1 | |

### 5.2 Starter kinds offered under new names

**Spade (188)**, a Pick with a Brace's Guard, goes. **Plug and Feathers (220)**, the Mattock in one block that digs
three, goes. Eyes Open (245) has the Brace's exact Guard but its rider answers the dark: it stays.

### 5.3 Take and drop

- **Take:** the test at line 264, applied as in section 2; the rares with shapes of their own (lines 270 to 273: Guide
  Stone, Cairnfall, Edge on Edge, Lens Stone, Daybreak, Cast the Light, Wake the Lights, Long Shift); five partner sets
  that share only Auger (lines 374 to 378).
- **Drop:** the 23 items under "Goes", and Spade and Plug and Feathers.
- **Watch:** the template "a road's kind member plus Guard at each Work" is Shelter Stones (142) and Glow Jar (197),
  and "a kind member plus a tier to the next" is Lamp Niche and Capstone. Each is one per road and stays, but a sixth
  road built the same way would be a cluster.

## 6. draft-codex

### 6.1 The Guard staple

36 of 100 cards gain Guard beside an op that is their reason to be taken: Set the Foot, Mark the Face, Sightline Stone,
Chalk Join, Carry the Corner, Dry Arch, Leave a Gap, Footing Wall, Loose Stack, Mortar Board, Door Bar, Low Sill, Cut a
Drain, Tie the Wall, Dress the Joints, Shore the Face, Heel Cut, Hold the Tongs, Glass Seat, Clean the Glass, Shutter,
Night Glass, Tallow Spoon, Lampside Step, Open the Shutters, Sound the Face, Sift the Chips, Stone Dust, Bag the Chips,
Spoil Heap, Mind the Rime, Peg the Door, Back Step, Clear a Place, Second Shift, Survey the Room. Most open with
"guard M" on their face. Eleven of them go in section 6.2. Low Sill and Loose Stack keep their Guard: it is their body,
and the other op shapes that defence. **Edit:** the other 23 drop their Guard: Set the Foot, Sightline Stone, Carry
the Corner, Dry Arch, Leave a Gap, Footing Wall, Cut a Drain, Tie the Wall, Shore the Face, Heel Cut, Hold the Tongs,
Glass Seat, Night Glass, Tallow Spoon, Open the Shutters, Sound the Face, Sift the Chips, Stone Dust, Mind the Rime,
Back Step, Clear a Place, Second Shift, Survey the Room.

### 6.2 Clusters (the first-named lives)

| # | Lives | Goes | What they share once numbers are removed | Why this one lives |
|---|---|---|---|---|
| C-1 | Swing Through (139) | Alternating Course (138), Lampside Step (205), Turn the Edge (183); Clear a Place (250) drops its `twice` | the next card fires twice, on a road's condition | the plain form; the conditions are each road's keyword (L35) |
| C-2 | Draw the Edge (172) | Double Bevel (184) | the next edge a tier higher, and twice if it is worked | one block; the draft's first-reward plan uses it |
| C-3 | Staggered Stones (161) | Door Bar (153) | walls fire again (every wall to its right, or the next one) | its ring is its price |
| C-4 | Temper (186) | Bright File (181) | stands; the edges to its right fire higher, keyed to worked edges | a second Temper-shaped lift is LN138's complaint twice |
| C-5 | Sound the Face (217) | Mark the Face (135), keepsakes Chalk Pouch (283) and Plumb Bob (292) | the card on the face fires higher | it is positional |
| C-6 | Carry the Corner (141) | Clean the Glass (198) | the next card a tier higher, and Guard if it builds | a light stands, so it covers Clean the Glass |
| C-7 | Set the Foot (129) | Chalk Join (140) | Guard and a footing | the footing's plain form |
| C-8 | Tie the Wall (158) | Mortar Board (152), Dress the Joints (160) | Guard and a mend bonus to walls | it reaches every wall to its right |
| C-9 | Topple (156) | Spring the Lintel (165) | walls' health thrown as damage and spent | built; the full course's way out |
| C-10 | Shelve the Blow (154) | Shutter (199), Peg the Door (241) | Unsteady on the foe whose intent matters, with Guard or a hit | it finds the largest revealed attack itself |
| C-11 | Full Beam (209) | Angled Glass (203), Chalk Glass (206) | width 2, a hit by this Work's flashes | it reads the count |
| C-12 | Hold Fast (239) | Wick Pin (194), Cross Course (133), Shore Up (244) | Guard, and more Guard if a condition holds | neutral; Wick Pin is also the Brace's exact Guard |
| C-13 | Mattock (starter) | Ram the Wedge (225) | width 2 edge, `hit(front, 2M+2)`, digs; one dig more and a ring | the same op and the same number |
| C-14 | Dustfall (231) | Wash the Ore (228) | Stonebite on every foe, two for each ore | the draft's lode scaler |
| C-15 | Struck Lode (230) | Spoil Heap (226) | stands, shakes one ore loose at each Work | LN80; the draft's lode proof "must work without it" (line 340), and Spoil Heap is how |
| C-16 | Stone Rake (219) | Save the Point (185) | edge, `hit M+2`, Stonebite on a condition | its condition reads the seam |
| C-17 | Wedge the Seam (223) | Fill the Hod (221), keepsake Digger's Cord (278) | draw when the dig pays | its condition is its own dig |
| C-18 | Set a Prop (243) | Cut a New Face (229) | used up, widen 1 | built |
| C-19 | Marl's Line (132) | Cut the Rope (246), Hew Through (179), keepsake Dark Lens (306); Leave the Lamp Out (210) drops its strip | strip a foe's Guard, with a hit | the one-block answer |
| C-20 | Muffle (216) | Bag the Chips (222) | quiet the dig beside it | built |
| C-21 | Drive Home (136) | Take the Line (143) | `hitStanding` by the Cairns to its left, front or every | a scaler's op with another selector |
| C-22 | Burst the Vein (224), edited | (none) | the same count (loose ore this fight), the same foes and ×2 as Dustfall, as a hit | **edit:** Burst the Vein reads every ore dug this fight, as built, so the seam digger and the loose-ore deck each have a payoff |
| C-23 | Door Wedge (273) | Wide Apron (275), Keld's Rag (276), Tin Hood (277), Corner Square (286) | about 5 Guard once a fight | the plain form; each trigger is met in nearly every fight |
| C-24 | Coat Pin (304) | Loose Hasp (282) | mend after a fight | it pays the harder fight (LN45 (3)) |
| C-25 | Bread Tin (305) | Dried Pear (290) | more mended at a rest | |
| C-26 | Fair Weights (317) | Tansy's Measure (288) | one card more shown | every offer |
| C-27 | Split Handle (291), giving Rise | Steady Grip (285) | Sure Hand when edges fire | it reads worked edges |
| C-28 | Keld's Spare Jaw (309) | Salt Tray (301) | a raise costs less, once | |
| C-29 | Stone Annex (319) | Rope Ladder (307) | the course wider from the start | its price is its own |
| C-30 | Night Trestle (323) | Sand Glass (313) | a flash source fires again, one ring | |
| C-31 | Claim Bell (324) | Pack Frame (315) | more run ore from a loud dig | its price is its own |
| C-32 | Rise | Sure Hand (260) | section 3.1 | |

C-22 is an edit, not a merge, so the draft has 31 clusters that merge.

### 6.3 Starter kinds offered under new names

The draft takes the Chisel's tier out of the starter (line 86) and offers it back as **Corner Tap (131)**, an edge that
hits and gives the next move a tier. **Corner Tap goes; the Chisel keeps its tier as LN109 built it.** Ram the Wedge is
C-13 and Wick Pin is C-12. Keld's Stroke (182) is the Mattock with a second hit on the farthest foe; it stays, since the
second target is its reason.

### 6.4 Decks

Glass Seat and Light the Room are in three of the five best decks: the cairn deck (line 334), the edge deck (line 336)
and the lamplight deck (line 337). LN44 asks that two strong decks do not look alike. **Edit:** drop both from the cairn
and edge lists; the draft's own line 334 says the cairn proof does not need Light the Room.

### 6.5 Take and drop

- **Take:** the cluster survivors in 6.2; the footing (Set the Foot) and the flash as counts of their own; Leave a Gap
  (144), Made to Fit (187), Shore the Face (162), Survey the Room (252) and Recessed Shelf (318), which share their
  structure with nothing.
- **Drop:** the 46 items under "Goes", Corner Tap, the Guard on the 23 cards 6.1 names, and the shared lamplight pair
  in the cairn and edge decks.

## 7. Across drafts, for a synthesis that grafts

**Same act, two names.** A synthesis that takes cards from two drafts takes one name for each of these:

| draft-1 | draft-2 | draft-codex | The act |
|---|---|---|---|
| Standing Stone | Shelter Stones | | a Cairn that guards M at each Work |
| Waymark | Sighting Cairn | | a Cairn that is a light |
| Buttress | Corner Post | | walls to its right mend M more |
| Raise a Course | Mortar | | every wall mends now |
| Landslide | Cairnfall | | every Cairn thrown down for rise(c) on every foe |
| Palisade | Bramble Hedge | | a wall that strikes the foe whose hit it takes |
| Quench | Set the Edge | | the next edge counts as worked |
| Follow the Vein | Tap the Seam | | the next card digs as on the face |
| Dowsing | Follow the Vein | | the seam gains ore |
| Hook | Rope and Pulley | | the farthest foe comes to the front |
| Crowbar | Splitting Maul | | a hit whose overkill goes on |
| Crust of Bread | Bite of Bread | | Wren mends, used up |
| Every Weak Spot | Find Every Crack | Survey the Room | a hit for each different status |
| Take Down a Peg | Knock the Wind Out | Long Hook | a foe loses its Rise |
| Salt the Blocks | Thaw-stone | Mind the Rime | rime leaves the blocks |
| Cairn-Builder's Mallet | Cornerstone | | a Cairn on block 1 as each fight opens |
| Shepherd's Crook | Sheepfold | | a wall on block 1 as each fight opens |
| Mason's Plumb | Shepherd's Crook | | two Folds add up |
| Sacking Cloth | Wool in the Ears | | a spike's ring is not carried to the act's count |
| Salt Pouch | Warm Mittens | | rime freezes one block fewer |
| Plumb Line | Plumb Bob | | the card on block 1 fires a tier higher |
| Knapsack | Deep Pockets | | one card more each turn |
| Pack Saddle | Keen Eye | Fair Weights | one card more in each offer |
| Heavy Gloves | Leather Grips | | Wren starts with the hit bonus |
| Rope and Bell | Lucky Nugget | | a felled arrival pays one ore |
| Ore Sack | Tally Stick | | a harder fight pays two ore more |
| Tansy's Ledger | Tansy's Favour | | one free removal an act |
| Bread Crock | Heel of Bread | | Wren mends 4 after a fight |

**Same name, two acts.** `collisions.txt` lists 18 names that mean different things in different drafts: Adze,
Bottomless Sack, Buttress, Capstone, Cracked Bell, Echo Stone, Follow the Vein, Hone, Keld's Tongs, Leather Apron, Lime
Mortar, Ore Sack, Plumb Bob, Rampart, Shepherd's Crook, Spoil Heap, Tansy's Ledger and Wedge. A synthesis that takes
both acts renames one.

## 8. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Heft and Sure Hand merge into Rise | keep a player status apart, for whose chip it is | core `hitBonusStatus`: `gainGrit` already gives the player Rise | keep the id, and add an op that gives it, since `gainGrit` gives Rise |
| `next` and `right` are not merged | merge them as selector pairs | the course as built has both pairs (Chisel and Hone `next`, Read the Grain and Cairn `right`) as different cards | read `next` and `right` as numbers and merge, for example, Swing Through and Double Shift |
| A move and a thing that stands are not merged | merge them, for example Hanging Lamp and Dazzle | the block a standing thing holds is the game's price (LN147) | read the kind as a number |
| "Same act, one spends" merges, and the spending card lives | keep both as the cairn road's late choice (LN136) | both read the Cairns and hit every foe; "keep or spend" is already the choice between Drive Home and the spender | keep the keeping card and give it a count of its own |
| Starter kinds under new names are listed apart and only the plainest go | merge each into its starter kind | a rider that is the reason to take the card makes it a card of its own; the dud census reads the rest | add Glowworm Jar, Hatchet, Eyes Open and Keld's Stroke to the "go" lists |
| The four asks this stage must close are not answered here | answer each from this report | a judge lands no pool; the synthesis answers each with what it builds | answer them with `pnpm yard ask --answer` naming this report |

## 9. Done and open

**Done.** Every card, keepsake and status of the three drafts read and grouped; 20, 21 and 31 clusters named, each
with the one that lives; the Guard staple and the fires-again family counted; starter kinds under new names listed;
deck overlap read; the cross-draft name table written for a synthesis that grafts.

**Open.** None of this seat's own. No check in this gate reads sameness: L35's `content.sameness` is pending (unit D1),
so the built pool is not read for clusters by any check. Running `extract.py` and `near.py` over the synthesis's report
would read it again by hand. The four asks (`T5-pool-copies`, `T5-first-minute`, `T5-lightroom-want`, `T5-p34-kind`)
are the synthesis's to answer; section 4.2, 5.2 and 6.3 bear on `T5-pool-copies`.
