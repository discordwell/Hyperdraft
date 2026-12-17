# A3 r2, judge-sameness: the pool as built, one thing under two names

Seat `judge-sameness`, stage A3 (the pool) of `delve`, round 2, part 0. Lens: cards, keepsakes and statuses that do
one thing under two names. Read: the gameplay lane at `deec99cd6`, `yard/games/delve/content/` and the engine it runs
on, with the gate's verdicts (`run/verdicts/A3.json`) beside it. Nothing in the lane changed. Notes:
`run/notes/A3-r2p0-judge-sameness.md`. The pool was read from the engine itself, not from a report: every card's data
and rendered words at tiers 1 and 3, every keepsake's words, the status table. The scripts and their output (`dump.ts`,
`pool.json`, `cards.txt`, `keepsakes.txt`, `sig.py`, `sig.txt`) are in this seat's scratch folder.

## 1. Verdict

One pool, so nothing to rank but its clusters. The built pool holds 156 items (102 card kinds, 6 of them the
starter's; 47 keepsakes offered and 7 held; 5 statuses of the game's own). It has **6 merges, 1 pair of road scalers
with one structure and 1 pair of counts**. The r1 drafts had 20, 21 and 31 clusters at the same size. r1's merges held:
none of the 66 names r1 sent away is back.

Ranked by what each costs the game, worst first:

| Rank | Finding | Section | Why it ranks here |
|---|---|---|---|
| 1 | Light the Room is Temper's structure with lights as the count | 4 | Two of the six road scalers peak the same way. LN44 asks that two strong decks not look alike |
| 2 | Staggered Stones is part of Double Shift | 3, M1 | Same width, same noise, and Double Shift does all of it in every deck |
| 3 | Quarryman's Bar is part of Brittle Ground | 3, M2 | Brittle Ground does all of it in every deck |
| 4 | Hail of Stones is Hammer as a move | 3, M3 | Same act; the edge tag only adds readers |
| 5 | Read the Stones is Capstone for one card | 3, M4 | One count, one op, two homes; the file's own comment says so |
| 6 | Ore Cart and Mother Lode are one card with two places for the ore | 3, M5 | Its ore is read by no count, though the road lists it as a partner; the dud census (untrusted at this gate) calls it a dud |
| 7 | Sap and Find the Grain put Undermined on by a move | 3, M6 | One act at two spreads |
| 8 | Two counts of ore dug this fight | 6 | LN174: one count does the other's job |

## 2. The test

r1's test, unchanged: two items are one when, with every number, size and width removed, they have the same kind
(edge, move, stands, spike; keeps its block or leaves), the same ops with the same selectors, and read or put on the
same thing. r1's three near-ones still merge: same act, one spends; a payload's op with another selector (one count,
two homes); a card and a keepsake with the same trigger and act.

One near-one is added this round, **dominance**: two items with the same act where one item's selector is part of the
other's (edges of every card, walls of every block), or one item's kind only adds readers (an edge against a move), and
nothing else pays for the difference. One of them is the other in every deck and less in some. M1, M2 and M3 are this
rule.

Not merged, as r1 decided: `next` against `right`; a move against a thing that stands (the block is the price,
LN147); a rider that is the reason to take a card. Not merged this round either: **one op with each road's own count**
(Pen Them In and Bright as Day, the Guard-by-count cards). The reference game has such pairs (the Defect's Blizzard and
Thunder Strike), and each road needs payers of its own (LN190). Section 5 lists these templates.

## 3. Merges (the first-named lives)

| # | Lives | Goes | What they share once numbers are removed | Evidence | What the slot becomes |
|---|---|---|---|---|---|
| M1 | Double Shift (`content/pool/neutral.ts:31`) | Staggered Stones (`content/pool/mason.ts:53`) | a width-2 move, 1 noise, the blocks to its right fire once more | `twice` adds one fire to every block to its right (`mechanics/course/work.ts:490`); `refire` adds one to each block to its right that holds a wall (`mechanics/course/ops/walls.ts:143`). Both are width 2 and 1 noise. Under the Fold, Double Shift refires the walls and every Cairn and edge beside them | goes. The mason keeps Raise a Course as its one-shot wall lift. The fire census never saw Staggered Stones played |
| M2 | Brittle Ground (`content/pool/quarry.ts:36`) | Quarryman's Bar (`content/pool/quarry.ts:35`) | stands; each hit a card to its right lands gives its foe Cracks M | `statusOnHits` with `by: "edge"` skips a hit that is not an edge's, and `by: "hit"` takes every hit (`mechanics/course/ops/status.ts`, `onHit`). Same size, same width | **remade, not dropped**: LN190 counted the quarry one short of its wide floor, so the quarry keeps the slot. The quarry has no thing that stands and pays its Cracks (Split the Stone, Shatter and Hold the Split are moves): that is the gap the slot can fill |
| M3 | Hammer (`content/pool/edge.ts:39`) | Hail of Stones (`content/pool/neutral.ts:47`) | two hits of M on the front foe, each finding the foe in front as it lands, each lifted by Rise; uncommon, width 1 | Hammer is an edge with no dig, so the face never turns its hit into a dig. Every reader of the edge kind adds to it (Temper, Keld's Mark, Edge on Edge, Draw the Edge, Quarryman's Bar, Heavy Hammer, Tinker's Kit's kinds). Nothing in the pool reads a move that an edge lacks | goes. Its words ("Hit the front foe for 5, twice") are Hammer's ("Hit the front foe for 5. Hit the front foe for 5.") |
| M4 | Capstone (`content/pool/cairn.ts:39`) | Read the Stones (`content/pool/cairn.ts:47`) | `tierPer` by the Cairns standing: every card to the right (Capstone, stands) or the next card (Read the Stones, a move) | The file's own line 46: "Capstone's lift for one card, with no block kept". r1's near-one: one count, two homes | goes. The cairn road keeps a reader of each other kind: hits (Drive Home, Landslide), Guard (Stand Behind the Stones), draw (Counting Stones), tiers (Capstone). Never fired in the census |
| M5 | Mother Lode (`content/pool/lode.ts:29`) | Ore Cart (`content/pool/lode.ts:28`) | stands; each seam ore dug while it stands yields one more: to the count (Mother Lode) or to the pack (Ore Cart) | Ore Cart's ore goes to `extra`, which no count reads (`mechanics/course/ops/dig.ts`, the books at its top), yet `ROAD_POOL.lode` lists it as a partner of Burst the Vein (`content/pool/skeleton.ts:341`). Pick Strap (a common keepsake) already gives ore to both the pack and the count at each dig, and Struck Lode and Shake Loose give loose ore. The dud census reads Ore Cart at -1.45 fights a run [-2.32, -0.59]; this gate holds that census untrusted, so the structure is the evidence here | goes, and leaves `ROAD_POOL.lode`. The run's ore stays with Struck Lode (LN80), Shake Loose and Pick Strap |
| M6 | Find the Grain (`content/pool/neutral.ts:52`) | Sap (`content/pool/neutral.ts:51`) | a move that puts Undermined on: every foe for one turn, or the front foe for three | r1 merged appliers that differ by who they hit (D1-7, D1-8, D2-6). Undermined's stacks count turns, so the choice is a number. Find the Grain fired in the census; Sap never did | Sap's slot becomes Undermined's own reader. No card reads Undermined except the two variety counters (Every Weak Spot, Tinker's Box), and L27 asks that each status have cards that read it |

Counts after the merges: 96 offered cards fall to 91 (Quarryman's Bar is remade). LN362 measured the 96-card pool
showing a given common, uncommon and rare in 42%, 33% and 43% of runs, against the reference game's 92%, 62% and 50%.
So dropping five names does not make any card one a player can count on, and each run shows fewer second names for
one act (LN235).

## 4. Two road scalers with one structure

| | Temper (`content/pool/edge.ts:28`) | Light the Room (`content/pool/lamplight.ts:34`) |
|---|---|---|
| Kind | spike, grows by nothing, rings at every Work | spike, grows by nothing, rings at every Work |
| Act | the edges to its right gain tiers | every card after it gains tiers |
| Ladder | 1, 3, 6 and on (rise of the count) | 1, 3, 6 and on (rise of the count, from the second light) |
| Count | worked edges to its right | lights set this fight |
| Its block | keeps it | goes beside the course after its Work |
| Face | "Each edge to its right gains a tier with one worked edge there, 3 with two, 6 with three, and more after." | "Every card after it gains a tier with two lights set this fight, 3 with three, 6 with four, and so on." |

Strictly, this is not a merge by section 2's test: the counts differ, and so do the cards each lifts. But it is a
cluster by the brief's own definition, items "that share an effect structure once numbers are removed". The two faces
are one sentence with the noun changed. A turn with either peaks the same way: the lifter first, the cards it lifts
after it. LN44 asks for routes "each needing different partners, so two strong decks do not look alike". These two
decks hold different cards, but their turns look alike.

**Temper lives**: LN146 keeps its idea (a one-time power-up for the starting attacks), and the lift is that idea.
**Light the Room gets a structure no road scaler has.** The six scalers today: hits by a count (Drive Home), walls
that strike as they mend (Raise the Fold), tiers to the right (Temper and Light the Room), a hit on every foe per count
(Burst the Vein), a status doubled (Feather and Plug). No scaler repeats cards. A candidate the engine nearly has:
`{ op: "repeat", at: "right", count: "light", from: 2 }`, "every card after it fires once more for each light set
this fight past the first". This needs `repeat`'s `at` widened to `right` and a `from` field
(`mechanics/course/ops/noise.ts:34`). The reviser and the bold lens choose the structure; the sameness finding is only
that tiers to the right are Temper's. Whatever Temper's count becomes under LN302, the finding stands: it is about the
act, not the count.

## 5. Templates: one op, each road its own count

These are not merges (section 2). Each is listed because a template is what makes runs of different roads feel alike
(LN235). A further member in any of them would be a cluster.

| Template | Members | Note |
|---|---|---|
| Tiers by a count | Temper (worked edges), Light the Room (lights), Capstone (Cairns), Read the Stones (Cairns), Tinker's Kit (kinds); keepsakes Echo Stone (times heard), Tinker's Box (statuses on the front foe) | The core multiplier, so it is wide by design (LN177). After M4 and section 4, five members are left |
| Flat tiers | Read the Grain, Shim, Cairn, Heaped Cairn, Lamp Niche, the Chisel's rider, Draw the Edge's; keepsakes Plumb Line, Night's Bargain, Heavy Hammer | The course's lift; each card's tier is a rider beside its own act, or `next` against `right` |
| Fires again | Swing Through, Guide Stone, Double Shift, Long Shift, Leave a Gap, Draw the Edge (when worked); by a count, Edge on Edge (worked edges) and Deep Echo (times heard); keepsakes Double Hook, Bellows Chain | The course's second lift. After M1, no member is another's part |
| Guard by the board | Stand Behind the Stones (Cairns), Hold the Split (Cracks on the front foe), Brace the Door (foes standing), Behind the Wall (the front wall's health) | Each is a road's defence. Three of the four never fired in the census, which counts weights the players have not fitted (LN166 (1)), so that is no sameness evidence |
| Blinded by a count | Pen Them In (walls), Bright as Day (lights) | Same sentence with the noun changed; two roads |
| Hits by a count | Drive Home (Cairns), Lamp in the Eyes (lights), Burst the Vein (ore beyond), Every Weak Spot (statuses) | A deckbuilder's payoffs; the selectors and ladders differ |
| A status on every foe as each fight opens | Bag of Wedges (Cracks), Cold Chisel (Undermined), Glass of Glowworms (Blinded) | L28: keepsakes push one status each |
| A maker placed as each fight opens | Cairn-Builder's Mallet (a Cairn), Shepherd's Crook (a Drystone Wall), Ever-Lit Stone (a Lampstone) | Each adds a maker. None changes which maker is best (LN190's note, section 6) |
| A won fight pays more | Ore Sack (ore, nothing arrived), Rope and Bell (ore, each woken foe), Toll Jar (gold, each woken foe and its step), Lucky Coin (gold) | Rope and Bell and Toll Jar share the trigger and open alike; they differ by the money they pay |

## 6. Counts and statuses

**Two counts of ore dug (LN174; the lode's count, LN167 R5).** `oreDug` (the seam's ore and the loose) and
`oreBeyond` (the ore past the seam's own) both count the ore dug this fight, and one is part of the other. `oreDug` has
one reader, Tailings Heap (`content/pool/lode.ts:31`); `oreBeyond` has one, Burst the Vein. The starter's Picks on the
face feed `oreDug`, the reason LN167 R5 moved Burst off it. The player is shown both numbers: the seam line says "N
dug this fight", which is `oreDug`'s number (`mechanics/course/words.ts:756`), and Burst's tooltip says "dug N ore
beyond the seam's own" (`client/table.tsx`, `dugSoFar`). **`oreBeyond` lives.** Edit: Tailings
Heap's `healthPer.count` becomes `oreBeyond`, and `oreDug` leaves `Count` (`mechanics/types.ts:103`). The seam line
keeps its "N dug this fight" as the fight's pay, which no card reads.

**Rise and Ravenous** add to a foe's hits the same way. Ravenous leaves when the foe is lit, and Take Down a Peg strips
Rise, so each asks its own decision. Kept, as in r1.

**Cracks, Undermined, Blinded** each have one behaviour no other status has. Cracks keeps its rule of its own (it never
falls, L122). The table also holds core's classic Grit and Bleeding beside Rise and Cracks, with the same behaviours;
nothing in the content puts either on, so a player never sees them.

## 7. Near pairs kept, with what keeps each

| Pair | What they share | What keeps both |
|---|---|---|
| Buttress, Raise a Course | walls gain 2M | stands and lifts its right at every Work, or a move that lifts every wall once |
| Cairn, Read the Grain | every card to the right gains a tier | the Cairn counts as a Cairn and keeps its block |
| Drive Home, Stand Behind the Stones | the Cairns standing, on the same ladder | hits or Guard: the cairn road's choice each turn (LN136) |
| Night's Bargain, Heavy Hammer | +1 tier (to every card, or to edges) | the cost: heavier arrivals, or the forge at half again |
| Split the Stone, Splitting Wedges | every foe takes its Cracks again | a card when laid, or a keepsake at every turn start |
| Shatter, Split the Stone | cash the Cracks | the front foe twice and cleared, or every foe once and kept |
| Run the Crack, Fault Line | Cracks moved to other foes | now to every other foe, or to the next front foe when one falls |
| False Dawn, Cave-In | foes lose a move and take a hit | night things at width 1, or every foe at width 3 with 3 noise, used up |
| Find the Grain, Cold Chisel | Undermined 1 on every foe | when laid, or as each fight opens |
| Keld's Heirloom, Keld's Stamp | worked at any metal | one card that still digs and forges two tiers, or every Pick, which stops digging |
| Pick, and Adze, Plug Drill, Auger, Keld's Heirloom, Lucky Find | the Pick's hit | each adds one rider that bridges to another road |
| Lampstone, Glowworm Jar | a light beside the course | the draw; the Lampstone is offered only at Keld's bench |
| Rope and Bell, Toll Jar | a woken foe pays when the fight is won | ore of the place's metal, or gold by its step |

The four cards held for core verbs (Dig In, Counterweight, Break Guard, Hook), which LN359 now lets in, join no
cluster: Guard kept, a hit for Wren's Guard, a foe's Guard stripped, a foe pulled. The seven keepsakes held (`WAITING`)
join none either. The nearest pair is Tansy's Ledger and Pedlar's Scale, which make the trader cheaper: one removal an
act, or every price.

## 8. Two acts under one name

This is the mirror of the lens. The page.look-alike check reads only the opening words, and these pairs pass it. Each
name below says one thing for two different acts. They belong to the true-text judge; they are listed here because a
player reads them as one card:

- **Behind the Wall** (Guard equal to the front wall's health) and **Get Behind the Wall** (hits that reach past walls
  meet the walls).
- **Read the Grain** (every card to the right gains a tier) and **Find the Grain** (Undermined on every foe).
- **Mossy Cairn** is a keepsake, named as a Cairn card would be.
- Hammer, Heavy Hammer, Loud Hammer, Hammer and Gad; Echo Stone and Deep Echo; Tinker's Kit and Tinker's Box; Wedge,
  Bag of Wedges and Splitting Wedges; Split the Stone and Splitting Wedges; Heavy Gloves and Stonemason's Gloves.

## 9. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Dominance merges (M1, M2, M3) | keep the lesser one as the uncommon step of the rare, or as the neutral form | identical width and noise (M1); `by` edge against `by` hit (M2); no reader of a move that an edge lacks (M3) | keep it, and give it what the other lacks |
| Light the Room takes a new structure; Temper keeps its own | keep both as built (LN167 R2 built Light the Room's shape); or Light the Room keeps the tiers and Temper changes | LN146 keeps Temper's idea; the two faces are one sentence; LN44 | keep `tierPer(right, light, rise, from 2)` |
| One op with each road's own count is not merged (section 5) | merge Pen Them In into Bright as Day, and the Guard-by-count cards into one | the reference game keeps such pairs; LN190's per-road floors | merge each template down to one member |
| Find the Grain lives over Sap | Sap lives (three turns on a boss), and Find the Grain is remade (it is Cold Chisel's act as a card) | r1 merged appliers that differ by who they hit; only Find the Grain fired; it answers arrivals (LN30) | swap the two |
| Losers go, except Quarryman's Bar, which is remade | remake every loser | LN362: the pool's width needs no more cards; LN190: the quarry was short | remake each slot with a structure the pool lacks |
| Tailings Heap reads `oreBeyond`, and `oreDug` goes | keep two ore counts | LN174; LN167 R5's reason (the starter's Picks feed `oreDug`) | keep `oreDug` and give it a job no other count does |
| Rope and Bell and Toll Jar stay apart | merge them, since the trigger and the opening words match | ore pays the forge and gold the trader; section 2 counts what an item puts on | merge them, and Toll Jar lives (it reads the step) |

## 10. Done and open

**Done.** Every card kind, keepsake (offered and held) and status of the built pool was read from the engine. The 66
names r1 merged away were checked as gone. Six merges, one scaler cluster and one count pair were named, each with the
one that lives, its evidence in code and what its slot becomes. Templates, kept near pairs and name collisions were
listed.

**Open.** None of this seat's own. No check reads sameness: L35's `content.sameness` is pending (harness unit D1), so
this list is read by hand. The revise seat lands it, with `ROAD_POOL` (`content/pool/skeleton.ts`) and
`bible/plan.ts` changed alongside: Ore Cart leaves `lode.partners`, and Quarryman's Bar's remake takes its place in
`quarry.partners`.
