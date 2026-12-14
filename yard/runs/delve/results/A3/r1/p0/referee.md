# A3 r1 p0: referee, the decided pool held to the owner's rows

Seat `referee`, stage A3 (the pool) of `delve`, round 1, part 0, shape `several`. Lane: `yard-trunk-lanes/gameplay` at
`f364e58e6`, with the synthesis's uncommitted change to `yard/games/delve/bible/plan.ts`. This seat changed no code.
Notes: `run/notes/A3-r1p0-referee.md`. Scratch: `yard-trunk-lanes/delve/scratch/A3/r1/p0/referee/` (`cards.tsv`, the
pool's 100 cards and 54 keepsakes parsed from the synthesis; `structure.txt`, every card's effect with its numbers
removed; `vitest-plan.log`).

The decided pool is `run/results/A3/r1/p0/synthesis.md`. It is unbuilt: every effect is a typed shape and every number
is a draft. So this seat checked the pool's own tables and the lane's code they rest on, and ran no measure. The plan
tests in the lane pass on the synthesis's `plan.ts` (`promises`, `story`, `scales`: 18 of 18).

## 1. In short

- Every archetype has a route, a scaler, partners and a best deck. Five of the six counts are ones the player lays.
  The lode's count, ore dug this fight, is fed by the starter's Picks on the face. Its fix is left until a measure.
- The pool's counts are the plan's: 100 cards, 54 keepsakes, 5 statuses, 6 archetypes, 6 roads, 4 spikes.
- No card carries hand-written text. The keepsakes' words stay hand-built strings until ask `A3-relic-words`.
- No two of the 100 cards share an effect structure once numbers are removed. Keld's Heirloom is the starter's Pick
  with one number changed.
- No pool name carries the title (The King Below) or the hook's king.
- The bold list is taken, with one clause of B9 left out and no reason given. The synthesis's own cap 6 claims the
  clause is done.
- The caps list misses some bounded counts and flat numbers (2.2).
- Six findings fail the stage's own words, four of them at weight 2 (section 5). Seven readings go against an owner
  row or a measure, and the owner may want to overrule them before they are built (section 4).

## 2. The checks, from the pool itself

### 2.1 Routes (bold.spike-proved)

| Road | Scaler | Count | Partners named | Best deck | Asks something of the player |
|---|---|---|---|---|---|
| cairn | Drive Home | Cairns standing; footings this Work | 6 of its kind, 5 outside, a keepsake | 18 cards, all in the pool | Yes. The starter holds no Cairn (`kinds.ts` STARTER), so filler gives one hit of M. |
| mason | Raise the Fold | walls standing, from the second | 4 of its kind, 5 outside, a keepsake | 18 | Yes. The starter's one wall gives no step. |
| edge | Temper | worked edges to its right | forged edges; 4 outside, 2 keepsakes | 15 | At stone, yes. At the tiers a run reaches, the starter's own forged Picks, Mattock and Chisel make the whole partner set. "With filler: nothing" holds only at stone. LN146 keeps this idea, and the block is its price (4, R1). |
| lamplight | Light the Room | other lights set this fight, from the second | 5 of its kind, 4 outside, a keepsake | 17 | Yes. The starter's one Lampstone gives 0. |
| lode | Burst the Vein | ore dug this fight | diggers, 6 of its kind, 4 outside, a keepsake | 18 | Partly. The starter's Picks dig on the face, and the synthesis prices filler at "the seam's ore × M: 20 to every foe on the meadow". Its fix waits on a routes reading (10.1). |
| quarry | Feather and Plug | Cracks on foes | 4 appliers, 5 outside, a keepsake | 18 | Yes. The starter puts no Cracks on, so Feather and Plug alone doubles nothing. The table's "with filler: M Cracks a Work" is wrong but harmless. |

Each best deck was parsed: its stated size is its card count, every card and keepsake it names is in the pool, and the
starter's kept and removed cards add up to the starter. The extra Drystone Walls and Lampstones come from the bench.
Each deck leans on 4 to 7 removals at the door, and the price of a removal rises 25 a step (`content/index.ts` removal
base 75, step 25). No deck says it can be reached in a run (finding 15).

### 2.2 Caps: the list against the pool

The synthesis lists ten caps removed and six limits that stay (its section 2). This seat searched the pool's cards and
keepsakes for each spelling of a cap. The search found these, which neither list names:

- **A condition that stops growth above a size.** Tinker's Kit (a tier for each of five kinds), Tinker's Box and Every
  Weak Spot (a tier or a hit for each status on the front foe) top out at the number of kinds or statuses. As L28's
  variety payoffs this is defensible, but it should be listed as a limit that stays.
- **Two copies that may not add.** Mirror Stone ("every light counts twice") and Mother Lode ("each seam ore counts
  twice") do not say whether a second copy doubles again. If it does not, this is the copy cap that caps 4 and 5 removed
  from the Fold and Temper.
- **A small flat number among scaling peers.** Cap 6 says "every flat status stack a card gives" is sized by M (bold
  B9). The cards do not follow it:
  - Brittle Ground puts on Cracks 1 a hit. It is the only magnitude stack in the list.
  - Adze, Sap and Find the Grain put on Undermined 1, 3 and 1.
  - Moonstone, Gate Hurdle, Pen Them In and Bright as Noon put on Blinded 1, or 1 a count.

  Undermined and Blinded stacks count turns, so flat stacks are defensible for them, but the synthesis gives no reason
  (finding 1). Hold the Split gives Guard 1 a Crack, where its peers Brace the Door and Stand Behind the Stones give M.
- **For completeness, not a cap.** A lifter's tier does not read its own tier (`work.ts` line 362: `gain[x] += op.n`),
  so the forge never raises a Cairn, Capstone, Read the Stones, Shim, Lamp Niche, Heaped Cairn, Draw the Edge, Hone or
  Tinker's Kit. This was true before the pool and is the same for every lifter.

No once-a-fight rule sits on a scaling source. The once-a-fight keepsakes kept (Felt Boots, Pocket Mirror) soften a
cost, as B13 allows. The hand's and the course's tops are removed. The carry limit Set Aside `keep(2)` is a card's own
number.

### 2.3 The bold list (judge-bold section 3)

| Item | In the pool | Verdict |
|---|---|---|
| B1 Temper | stands on its block for the fight, lifts to its right, no wait; arms per 2 and per 1 | taken |
| B2 Drive Home | separate hits on the front foe as it stands | taken |
| B3 Light the Room | stands, counts the other lights from the second | taken |
| B4 Lens Stone | not taken: one shape with B3, which is the item's own condition | left out, reason not strength |
| B5 Lamp in the Eyes | `hitPer(front, lights, M)` | taken |
| B6 standing Cracks appliers | Quarryman's Bar, Brittle Ground as written | taken |
| B7 every count read | a `course:` word and a leaf term for each new count (12.2) | taken, to be built |
| B8 no eight-block cap | cap 1; the client's `table.tsx` is in the gameplay lane (`game.json` lanes) | taken |
| B9 size by M | Burst the Vein and False Dawn by M; "every status a card puts on is sized by M" not done on 8 cards | partly, no reason (finding 1) |
| B10 every scaler can be found | asks `A3-seeds`, `A3-offer-lean`; three fixed seeds until then | taken through asks |
| B11 one keepsake a road lifts its rule, with a price | six keepsakes. The Cairn-Builder's Mallet's only price is holding block 1, where a Cairn goes anyway (LN89). | taken; one price weak (finding 11) |
| B12 distinct-reward draw | the course's draw | taken |
| B13 once a fight on a scaling source | no such keepsake | taken |
| B14 the Chisel keeps its tier | as built | taken |
| B15 every Cairn standing counts | as built, plus footings | taken |

Two items from the bold judge's own tables (outside B1 to B15) go another way:
- "Two do not add up" was kept as the default in its 2.1. The synthesis removed it for both scalers (R3).
- "Price Set a Prop only once B8 lands and it reads strong" is in its 4.2. The synthesis gave Set a Prop a ring (`noise(1)`) on top of
  "used up", while the card reads −1.9 with nothing arranged (finding 10).

### 2.4 Hand-written text

Every card is op data: the course's `cardText` writes its words, as `kinds.ts` does for today's cards. Each new shape
in 12.2 carries words. Keepsakes carry `RelicDef.says`, which stays a hand-built string read from the tuning constant
and pinned by a test, until ask `A3-relic-words` lets the module render it. This is no card's text, but L52 holds
keepsakes too: partly.

### 2.5 Shared structures

With numbers and sizes removed (`structure.txt`), no two of the 100 cards match, with stays or moves counted as part of a
card's structure. Against the starter, **Keld's Heirloom** (edge, digs 1, `hit(front, M)`, `forgeStep: 2`) is the Pick
(edge, digs 1, `hit(front, M)`) with one number changed. This is a starter kind under a new name, which ask
`T5-pool-copies` was closed on saying none is (finding 2).

Near pairs, where only the counted noun differs:
- Pen Them In and Bright as Noon: both are `statusPer(every, blinded, N)`, each a 1-wide uncommon move; one counts
  walls, the other lights.
- Hold the Split and Brace the Door: `guardPer(count, N)`.
- Capstone (stands) and Tinker's Kit (a move): `tierPer(right, count, 1)`.

Each pair came from two drafts that the sameness judge read apart. They pass the rule as written (finding 8).

### 2.6 The counts in plan.ts

Parsed from the synthesis's tables:
- cards: 100 (common 39, uncommon 40, rare 21; cairn 12, mason 12, edge 11, lamplight 11, lode 15, quarry 10, neutral 29);
- keepsakes: 54 (common 17, uncommon 16, rare 9, boss 10, Tansy 2);
- statuses: 5; spikes: 4; archetypes and roads: 6 each; seeds: 3, fixed.

`plan.ts` says the same. Its list by kind (8 edges, 4 spikes, 21 that stay, 67 moves) adds to 100. The counts include 3
cards and 5 keepsakes that wait on harness asks (`A3-block-strip`, `A3-move-foe`, `A3-run-keepsakes`, `A1-bread`). If
the build skips them, `plan.ts` must say so, or `unfired` must name them (finding 16). The plan's counts also set the
least of `art.coverage` (G3 and later), which the built pool meets.

### 2.7 Ids and the title or hook

The title is The King Below. The hook is the king under the ground who sends his things up every night (`game.json`).
No card, keepsake or status name holds "king", "below" or "house". Night Eyes and Night's Bargain hold "night", which
is the theme's word as well as the hook's. Ids are not chosen yet: the authors give those two keys that do not carry
it, as `kinds.ts` keyed False Dawn `pail`.

## 3. The owner's rows, one by one

Answered = the pool does it, with where. Partly = what is missing. Read another way = see section 4.

| Row | Verdict | Where, or what is missing |
|---|---|---|
| L52 | partly | Cards: words from op data (8; 11 T10). Keepsakes: `says` by hand until `A3-relic-words` (9). |
| L102 | answered, as a rule | 11 (T1 to T16; T13 no workshop words). No words are written yet. |
| L122 | answered | Seven growth systems (plan.ts `growth`). Cracks never fall and carry the quarry (5, 8.6). Unread until `A3-tick-credit`. |
| L124 | answered | Six scalers, each with a count (10.1). No narrow condition (cap 10). |
| P6 | partly | The fire census waits on the build and `pnpm sim:fit` (17). Items waiting on asks are not in `unfired`. |
| P8 | answered | Struck Lode kept (LN80). The plan's change carries a dated comment. No new owner number. |
| B5.14-rarity-boss | answered | 6: a boss offers rares only; `rarePity` +100 a common shown, back to 0 on a rare. |
| B5.24-routes | partly | Five roads read a count the player lays. The lode's count is fed by the starter, and its fix is conditional (R5, finding 4). |
| LN70 | partly | Four cards named for `bold.far-stronger` (10.4). Spit on Your Hands and Hone are LN139's shape and unpriced (finding 13). |
| B5.27-map-made | not the pool's | A1's map. The pool changes only the bench (6). No contradiction. |
| L52-examples | partly | 12.4 lists 8 promises to rewrite and 7 to add. It misses promise 32, false for the lode, and promise 4, false for Hone (findings 3, 9). |
| LN73 | answered | Six rival routes (10.1). |
| LN75 | answered | No measure asks that copies lift a road. |
| LN77 | partly | LN109's starter; starter kinds never offered; the distinct-reward draw (B12). Keld's Heirloom is a Pick (finding 2). |
| LN78, LN82 | read another way | R2: only a deck of lights wants Light the Room. |
| LN79 | answered, by design | Each card names the decks it is for ("For"). The census runs on the build. |
| LN80 | answered | Struck Lode as built (8.5; limits that stay). |
| LN81 | answered | Struck Lode and Pay Dirt are "for: a player ahead". |
| LN85 | partly | No card retuned from a measured cause in this round. All numbers are draft. |
| LN86 | partly | Theories given (B1, B3, the asks). None is tested. |
| LN87, LN91 | partly | Light the Room now keeps its block for the fight, so "did not go away" cannot recur. Outside a deck of lights it still does nothing for its place. |
| LN88 | partly | Standing partners that do nothing alone (Light the Room under two lights, Capstone with no Cairn, Mirror Stone, Fault Line, Gatepost) are weighed only by the later census. |
| LN89 | answered, as player work | B7's leaf terms. Temper, Capstone, Light the Room, Quarryman's Bar, Brittle Ground, Buttress and Gatepost now compete with the Cairn for block 1. |
| LN90 | answered, as player work | B7. `EDGES_A_WORK` becomes the course's length (cap 8). |
| LN106 | answered, as a rule | T12 and the page's `onFace` stay. The new lights that stay (Lamp Niche, Waymark, Moonstone) take the same treatment. |
| LN107 | answered, as a rule | Every new shape gets its client line and glyph (12.2): 45 shapes. |
| B5.29-page-says | answered, as a rule | 12.2: a forecast for each shape through the dry-run port. T1: what stays or leaves stays a word. |
| B5.29-renders | answered, as a rule | 12.2, 12.3: `opLine` becomes a dispatch. |
| B5.29-look-alike | partly | T12 sets Light the Room and Moonstone against the Lampstone and Glowworm Jar, and Turf Wall against the Drystone Wall. It does not name Lamp Niche and Waymark, or the Fold's flat fall beside Turf Wall's. |
| B5.29-fights-end | partly | Names Turf Wall, Rampart, Dig In and Set Aside for the check. It removes three tops and adds sustain, with no rule-side mend named should a fight stall (finding 14). |
| B5.21-card-words | partly | The Fold's strike goes to a rule (11). The new faces of Temper and Light the Room (LN159 read 78 and 67 words) and the long new faces carry no count (finding 12). |
| B5.29-wins-through | open | A build measure. LN164: the job's pilot won 0 of 100. |
| B5.29-growth-use | open | A build measure (advisory). |
| L2 | answered | Core verbs asked of the harness (14). |
| L21 | answered | B11's keepsakes, Stone Annex, Keld's Old Apron. |
| L25 | answered | Six archetypes. |
| L27 | answered | Five statuses, each with appliers and readers (5). |
| L28 | answered | Tinker's Kit, Every Weak Spot, Tinker's Box, Every Colour of Stone; keepsakes that push one status. |
| L34 | partly | Temper's every-offer take (LN166 (3)) goes to B1's arms. Spit on Your Hands, Dig In and Hone are commons any deck takes, and nothing reads them yet. |
| L116 | answered | Undermined and Blinded last their stacks in turns and spare a fresh stack (5). |
| L133 | answered | No cap; broken lines listed (10.4). |
| P1 | answered | Temper kept at per 2 with a block as its price; each road's own cost (10.1). |
| P17 | answered | Section 17. |
| B5.13-weak-caller | not the pool's | Foes, A4. |
| B5.14-rarity-guidelines | answered | 6. |
| B1.4-risk-relics | answered | Ten noise keepsakes (9). |
| LN135 | partly | The course and its rules stand. The synthesis does not say what made the slice fun or how tuning keeps it. |
| LN136, LN143 | answered, by design | Five Cairn kinds, a footing, three payloads, a cash-in (Landslide), choices late (10.2). |
| LN144 | answered, by design | B2: the hits move on as foes fall; a choice of payload beside it. |
| LN137 | partly | Five roads list two or more choices. The lode lists one (10.2). Temper's "where it stands" is always block 1 (finding 4). |
| LN138, LN145, LN149 | read another way | R1. |
| LN139 | partly | Temper gets a place. Spit on Your Hands and Hone keep none, and lift every hit or any card for the fight. |
| LN140 | answered | The Fold's numbers are unchanged. Every Fold now counts, a rule change from LN111's dead second Fold (R3). |
| LN141 | answered | Rampart and Behind the Wall tagged; line 6 of 10.4. |
| LN146 | answered | Temper's idea is kept. |
| LN147, LN150 | answered | Temper keeps a block for the fight. The Cairn's place is unchanged. |
| LN30 | partly | The synthesis lists LN30 as taken but names no item and measures none: arrivals outgrowing long fights, the Hall's first turn, the Hall's dig being right in 4 to 5% of turns, and the first minute's lines (ask `T5-first-minute`). Some are closed elsewhere: night things are now marked on the page (`client/fight.tsx`), the content shows each foe's first move (`firstMoveShown`, LN94), and LN43 overrules the Fell walkover. The rest still need the pool's own reading (finding 5). |
| LN44 | answered, by design | Six counts the player lays (10.1). The proof with partners waits on the build. |
| LN51, LN58 | partly | Best decks by hand (10.3). No whole runs yet, so no decks beat the bare starter and no scaler shares are read. |
| LN63 | partly | Four more routes are designed. The seeds 1 to 12 reading waits on the build. |
| LN113 | answered | No card moved from it. The Fold keeps its numbers. |
| LN159 | partly | Kind rules go to keywords (T1) and the Fold's strike to a rule. No word count for the new faces. |
| LN166 | partly | (1), (2) and (3) are carried (17, `A3-fit-partner`, B1). (4), measure with `measuringRung`, is not (finding 13). |

## 4. Readings the owner should see before they are built

Each of these reads an owner row or a measure in a way the owner may want to overrule.

**R1. Temper: the price, not the size** (LN138, LN145, LN149). LN138 asks that its gain come down or that it pay a cost.
The synthesis keeps per 2 and adds a block for the fight, as LN147 names. It also removes the wait and lets every Temper
add, so the card the owner called far too strong gains two lifts before any measure. At the tiers a run reaches, the
starter's forged edges are its whole partner set. *Defensible*: LN146 keeps the idea and LN147 names the place as the
price. *Overrule*: make per 1 (arm 2) the default, or keep two Tempers from adding.

**R2. Light the Room: a deck of lights wants it** (LN78, LN82, LN87, LN88; ask `T5-lightroom-want`). It goes back on its
block for the fight, the cost T5 r8 measured (every road 9 to 25 points lower) and moved off. It becomes the lamplight
road's own scaler, which does nothing with fewer than two other lights. The ask wanted a card that the cairn road and
the smith want. The integrator's planned test, "the edge deck beside two Picks", reads zero by this design, because the
edge's best deck holds no light. *Defensible* for LN78's words, and only if the lamplight deck wins. Not for the ask's.
*Overrule*: keep it beside the course after its Work, with a count that needs no block.

**R3. Copies add** (caps 4 and 5). Every Fold and every Temper counts. The bold critic kept "two do not add up" as the
default and gave the lift to a keepsake. *Defensible*: LN111 found a second Fold was a dead block, and L125 forbids a cap
that exists only to keep a card safe. *Overrule*: the synthesis's decision 6.

**R4. Six roads, three of them new.** LN44 asked for at least two more routes beside Drive Home and Temper, and LN73 asks no
further count. *Defensible*. The cost is find rate: the lamplight and quarry scalers are rares and not seeds until ask
`A3-seeds` lands.

**R5. The lode's count stays starter-fed until measured.** "Ore dug this fight" is fed by the Picks on the face. The fix,
ore beyond the seam's own, waits on a routes reading. B5.24 asks for an arranged count, and the bold critic already read
the lode as having none. *Defensible* only as a draft. *Overrule*: take the fix now.

**R6. Two asks closed on design** (`T5-p34-kind`, `T5-pool-copies`). Each gives a theory that is not yet tested (LN86).
The p34 answer's partners Capstone and Read the Stones read Cairns, so the road still needs its own kind. Only Spit on
Your Hands and Rise lift Drive Home without a Cairn. *Defensible*: both asks wanted a design.

**R7. LN30's "each with its measure" is left to the build.** The arrivals that outgrow long fights belong to the noise
(A1, A4), and the synthesis keeps "one arrival a Work" as a limit that stays. It does not say which stage takes them.

## 5. Findings for a fixer, worst first

1. **B9's status clause is not taken, and cap 6 says it is** (gate, 2). The cards are Brittle Ground (Cracks 1 a hit),
   Adze, Sap and Find the Grain (Undermined), and Moonstone, Gate Hurdle, Pen Them In and Bright as Noon (Blinded).
   Size Brittle Ground's Cracks by M. For Undermined and Blinded, write in cap 6 that their stacks count turns, and list
   them as limits that stay.
2. **Keld's Heirloom is the Pick once numbers are removed** (gate, 2). `forgeStep: 2` is a number, so this is a starter
   kind under a new name against ask `T5-pool-copies`. Give it an act of its own or cut it.
3. **Promise 32 is false for the lode** (gate, 2). It says every road's count rises, so the second adds more than the
   first. Burst the Vein deals M for each ore, a straight line. The promise's test names only the cairn, mason and smith
   (`test/work.test.ts` line 722). 12.4 does not list promise 32. Rewrite it, or give the lode a rising count, and widen
   its example to the six roads.
4. **The lode's route** (tuning, 2). Its count is fed by the starter, and 10.2 gives it one choice (LN137). Decide its
   count now (2.1, R5), and name a second choice and a late one. Temper's "where it stands" is always block 1, so the
   smith's choices rest on Hone and the forge.
5. **LN30's items are not named** (gate, 2). The synthesis lists LN30 as taken, but no item is measured or named. Name
   the pool's answer to each item still open, with its measure. The cards that answer them exist: Night Eyes and Pocket
   Mirror for hidden moves; Follow the Vein, Auger and Dowsing for the Hall's dig; Ambush and Hush for arrivals. Route
   the arrivals' rule to its stage.
6. **`T5-lightroom-want`'s planned smith test reads zero by design** (tuning, 2). Measure the smith with lights, or say
   that the smith is not one of its decks (R2).
7. **Two cards lack a promise rewrite** (gate, 1). Promise 4 says "gains a tier" lasts this Work, but Hone keeps its tier
   for the fight, and 12.4 does not list promise 4.
8. **Near pairs** (tuning, 1): Pen Them In and Bright as Noon; Hold the Split and Brace the Door (2.5).
9. **The caps list is incomplete** (gate, 1). It misses the bounded variety counts, the unsaid stacking of the doublers,
   and Hold the Split's flat Guard (2.2).
10. **Set a Prop** (tuning, 1). Its ring comes before any measure, against the bold critic's 4.2.
11. **The Cairn-Builder's Mallet has no real price** (tuning, 1). B11 asks for one.
12. **Card words** (tuning, 1). Count the new faces against `cards.words`: Temper, Light the Room, Landslide, Leave a
    Gap, Tinker's Kit, Turf Wall, Fault Line.
13. **Unpriced power-ups and a missing measure rule** (tuning, 1). Spit on Your Hands (Rise M for the fight) and Hone (a
    tier for the fight) keep no place and lift any deck's hits (LN139, LN70, L34). LN166 (4) is not carried.
14. **No mend for a stalled fight** (tuning, 1). If `fights.every-fight-ends` finds a stall on the new sustain, it needs a
    rule-side mend, "what repeats costs more".
15. **Best decks may be unreachable** (tuning, 1). Each leans on 4 to 7 removals at a door whose price rises 25 a step.
16. **The plan's counts include items that wait on asks** (tuning, 1). That is 3 cards and 5 keepsakes (2.6).

## 6. Asks

- `T5-pool-copies` and `T5-p34-kind` were closed by the synthesis (R6, finding 2).
- `T5-first-minute` and `T5-lightroom-want` stay open. Their answers are measures on the built pool, which the
  synthesis gave to the integrator. This seat neither answers nor declines them.
- This seat filed no ask.

## 7. Late notes

The file holds 142 rows, LN1 to LN166, read at the start, at each append to the notes, and before this report. The
rows placed at A3, the rows this brief names and their "fix the instance" rows are held in section 3. The rest are
another stage's. The result lists each row.

## 8. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The starter's kinds are compared with the 100 cards for shared structure (Keld's Heirloom) | compare the 100 alone | `T5-pool-copies`; `forgeStep` is a number | say the forge step is structure |
| A counted noun (walls, lights) is structure, so near pairs pass and are listed | treat them as one structure | the rule says "numbers removed" | merge the pairs |
| Missing promise rewrites, B9's clause, LN30 and the caps list are gate findings. The lode and Light the Room are tuning. | all tuning | the stage's own words and `engine.promise-examples` | relabel |
| The two open T5 asks are left for the integrator | decline them to a later stage | both want a measured reading | answer or decline them |
| No measure was run | probe the pool now | the pool is unbuilt | run one on the build |

## 9. Done, open, left

**Done.** The pool was checked from its own tables against the lane's code, on the seven points of the brief, and held
to every owner row and A3 late note, one by one. Sixteen findings and seven readings are listed.

**Open.** These bands cannot be read until their asks land:
- The smith at the tiers a run reaches: `T3-routes-tier`, for `bold.routes`.
- The quarry's ticks: `A3-tick-credit`.
- Cards worth a partner in the census and the growth measure: `A3-fit-partner`, `T5-census-smith`.

**Left.**
- The pool is unbuilt, and no measure has been run.
- `T5-first-minute` and `T5-lightroom-want` wait on the integrator.
- The new faces' words and their counts are not written.
