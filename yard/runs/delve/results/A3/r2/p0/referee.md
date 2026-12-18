# A3 r2 p0: referee, the revised pool held to the owner's rows

Seat `referee`, stage A3 (the pool) of `delve`, round 2 (a critics' revision), part 0. Lane: the gameplay lane at
`deec99cd6`, with the revise seat's uncommitted changes (64 paths). This seat changed no code. Notes:
`run/notes/A3-r2p0-referee.md`. Scratch: this seat's scratch folder (`pnpm yard stage scratch A3 --game delve --round r2
--part p0 --seat referee`): `pool.json` (every card, keepsake and face dumped from the engine), `cards.txt`, `sig.py` and
`sig.txt` (every card's structure with its numbers removed), `loop-probe.ts` with `loop-probe.txt` and
`loop-probe-noecho.txt`.

The decided pool is the lane's content as revise left it: `yard/games/delve/content/`, its two modules and
`yard/games/delve/bible/plan.ts`. A path that does not start with `yard/` or `run/` is from `yard/games/delve/`. Revise's report is `run/results/A3/r2/p0/revise.md`. Every check below was read from
the pool, the lab files in `run/lab/` and the revise seat's own measure files, not from the report's summary.

## 1. In short

- Revise built most of the critics' lists. The bold list is taken, with one item taken back (R13), one card held
  (Hook) and two parts left (R2's partners and best deck, R8's scale word).
- **Temper at step 2 is unmeasured, and the smith's route is unshown.** The arm revise reads as "Temper arranged
  wins more" (55 of 100) took Raise the Fold in 90 of those 100 runs. The arm ran before the Anvil existed, and it took a
  maker of worked edges in few runs. The routes measure searched 98 partners for Temper, the four makers among them,
  and took none. LN167 R1's three conditions for step 2 were not read (F1).
- **The loop that R13 was taken back for is still in the pool.** Deep Echo, Read the Grain, Dowsing and a Pick on the
  face, laid every Work, double the dark's marks and the ore dug each Work. A step then takes 14.8 s by the 25th Work
  (F4).
- Gate checks at this head: `content.fire-census` fails (18 cards and Lucky Coin), `page.says-true` fails on the
  client's Lift control, and `fights.every-fight-ends` was not read again after revise changed its reading.
- Three of the six roads show no arranged route at this head: the smith's, the lode's and the quarry's. `bold.routes`
  passes on four routes, and one of the four is a neutral card, Every Weak Spot.
- Two late notes are not done: LN291 (a wall that outgrows every foe) and LN245 (fifteen unstated synergies). LN362's
  boss keepsakes are still 10, where the note reads 11 as the least.
- Other checks:
  - No card carries hand-written text. Three keepsakes make a card's face false, and Mossy Cairn's words promise
    nothing a player can use.
  - No two dealt cards share an effect structure once numbers are removed. Four look-alike pairs remain (section 5,
    O2).
  - The plan's counts are the pool's.
  - No id carries the title or the hook.

## 2. The checks, from the pool itself

### 2.1 Routes (`bold.spike-proved`)

Scaler, count and partners are from `content/pool/skeleton.ts` `ROAD_POOL`. Best decks are from
`players/decks.ts` `BEST_DECKS`. The verdict at this head is from `run/lab/routes.json`, read on this head's content
(contentHash 917b24a8): the starter's tier, Hard, 48 fights an arm and the line 2.5.

| Road | Scaler | Count | Partners named | Best deck | Verdict at this head | Asks something |
|---|---|---|---|---|---|---|
| cairn | Drive Home | Cairns standing | Cairn, Waymark, Standing Stone, Heaped Cairn, Guide Stone, Set the Foot | 18 cards | Drive Home rides (27.65 with Heaped Cairn, Spit on Your Hands, Guide Stone; 9.09 without it); the road's arranged route is Capstone + Landslide (7.27, 10.62) | yes |
| mason | Raise the Fold | walls standing, from the second | Drystone Wall, Turf Wall, Gate Hurdle, Rampart | 19 | arranged, 9.15 with Rampart and Turf Wall; Raise a Course arranged beside it | yes |
| edge | Temper | worked edges to its right | Hone, Keld's Mark, Draw the Edge, Edge on Edge, Keld's Heirloom. **The Anvil is not named.** | 15, **no Anvil** | dead: alone 0.83, partners 0.83; the search had 98 candidates and took none | yes: alone it wins 9 of 100 Hard runs |
| lamplight | Light the Room | lights standing, from the second | Lampstone, Glowworm Jar, Moonstone, Lamp Niche, Waymark | 18 | arranged, 44.28 with Glowworm Jar, Mirror Stone, Moonstone | yes |
| lode | Burst the Vein | ore beyond the seam's own | Follow the Vein, Hammer and Gad, Dowsing, Shake Loose, Struck Lode, Ore Cart, Mother Lode | 19 | rides: 0.83 with no partner; it clears the line only beside Struck Lode, which starts by itself (kept, LN80) | yes, but only through Struck Lode |
| quarry | Feather and Plug | Cracks on the front foe | Wedge, Plug Drill, Quarryman's Bar, Brittle Ground | 19 | dead: 0.83 with no partner, 98 candidates; Quarryman's Bar and Brittle Ground ride the Wedge (13.95, 13.86; a Wedge alone 2.95) | yes |

`bold.routes` counts four separate arranged routes: Capstone + Landslide, Raise the Fold + Raise a Course, Light the
Room, and Every Weak Spot (neutral, 2.81 with Moonstone and Sap). `bold.spike-proved` passes, with Struck Lode read
apart by `plan.kept`. Of the six roads, three have an arranged route and three do not (F1, F5).

Two partner listings are wrong for the pool as revised (F11):
- The Anvil, bold R2's maker, is in neither `ROAD_POOL.edge.partners` nor the smith's best deck. So
  `players/census.ts` reads the edge road without it.
- Ore Cart is named a partner of Burst the Vein, yet its ore "does not count as dug" and feeds no count Burst reads
  (`mechanics/course/ops/dig.ts` `riders`, `take`).

### 2.2 Caps, in every spelling

The caps list is the bold critic's (`run/results/A3/r2/p0/judge-bold.md` section 3). I searched the cards, the keepsakes
(`mechanics/course/keepsakes.ts` `KEEPSAKE_WORDS`), the tuning (`mechanics/course/tuning.ts`, `content/index.ts`) and
every `Math.min` in the rules for each spelling.

| Spelling | Found | Verdict |
|---|---|---|
| A condition that stops growth above a size | The seam bounds Burst the Vein's count: a dig takes at most the ore left (`ops/dig.ts` `dig`), and the count grows past the seam's own only through Dowsing, Shake Loose, Follow the Vein, Hammer and Gad and Mother Lode. Tinker's Kit (five kinds), Every Weak Spot and Tinker's Box (the statuses there are). The forge's top tier and its metal. | Listed. Each stays as the list says. The seam's bound is why the lode shows no arranged route once R13 was taken back (F5). |
| Once a fight on a scaling source | Set a Prop is used up. Long Shift no longer is (R11). Felt Boots is once a fight, on a cost. | Listed. Set a Prop stays by LN298. |
| A carry limit | **Dig In: Guard stays to the next turn only. Set Aside: two cards a play.** | **Not listed.** Both stay: Dig In's one turn is what keeps a held Guard from being a safe place to wait (LN291, LN154), and Set Aside is no scaling source. |
| A small flat number among scaling peers | Hold the Split (Guard 1 a Crack), the Blinded and Undermined appliers (stacks count turns): listed. **Plumb Line (the card on block 1, a tier) and Double Hook (block 1 fires once more): not listed.** | Each stays. Both keepsakes are flat lifts on one block. Their peers that scale (Echo Stone, Tinker's Box, Night's Bargain) are rarer or cost noise. |

Copies add everywhere I looked: Mirror Stone doubles again, every Mother Lode adds (`riders`: `again += 1`), and every
Temper and every Fold counts. No cap was added this round. Long Shift's once a fight is lifted. The list misses only the
four rows marked above (F17).

### 2.3 The bold list, item by item

| Item | Built | Verdict |
|---|---|---|
| R1 Temper counts the edges a card works, at step 2 | `temperBar: "card"`, `temperPer: 2` | Taken, but its test is unread: the item makes step 2 hold only where three readings pass, and none was read (F1) |
| R2 a standing maker | the Anvil (`content/pool/edge.ts`, `worked` at `right`) | Partly: no road names it a partner, the smith's best deck does not hold it, and no fitted player takes it (never fired) (F11, F2) |
| R3 three of six on the first morning | `content/seeds.ts` `OPENING`, `OPENING_DRAW` 3 | Taken |
| R4 Struck Lode in `kept` | `plan.kept` | Taken |
| R5 the quarry's appliers need a cracked foe | `statusOnHits` `from: 1`, 2M, with a scale word | Taken |
| R6 ticks credited | `tickCredit: "stacks"` | Taken |
| R7 the census reads each road's deck | `players/census.ts` | Taken; the edge deck lacks the Anvil (F11) |
| R8 Guard kept and spent | Dig In, Counterweight, Break Guard in; Hook held | Partly. Hook is held out because core's `moveEnemy` emits no event: a reason other than strength. `hitGuard` still states no scale word, and no reason is given (F15). |
| R9 Ore Cart beside the course | `beside: true` | Taken |
| R10 Moonstone counts two lights | `feeds: "light"`, `feedsAs: 2` | Taken |
| R11 Long Shift not used up, two rings | `noise` 2 | Taken |
| R12 the course grows with the deck's breadth | `widthPerFound`, built at 0 | Taken as the item says. LN303's measure is now read and supports it, so the setting is the open step (F12). |
| R13 Mother Lode fills the seam at every Work | built, then taken back | The reason is a loop that overflowed the engine, not strength. But the same loop runs without R13 (F4), so the reason does not separate R13 from the pool as it stands. |

### 2.4 Hand-written text

No card carries a `text` field (`pool.json`: none of 106 kinds). Every face is written by `Mechanic.cardText` from the
card's ops. The keepsakes' `says` are module templates over the `KEEP` constants (`KEEPSAKE_WORDS`), so their numbers
are the data's. But no check holds them (the buildable critic's B5, left).

Two faults stand against L52 (F8):
- Three held keepsakes make a card's face false, since `Mechanic.cardText` gets no run: Mason's Plumb (Raise the
  Fold's numbers), Keld's Stamp (the Pick's dig line) and Dovetail Gauge (Set the Foot's count).
- Mossy Cairn leaves the face open where no card can be laid, so its words promise nothing a player can use.

Pick Strap's "which makes 1 noise" carries a literal 1 that no constant holds.

### 2.5 Shared structures

I read every card's data from the engine and removed every number, size and width. I kept the kind (edge, move, a
thing that stands, a spike), each flag (`beside`, `usedUp`, `deep`, `worked`, `overflow`, `clear`), what it feeds and
every op's selectors (`sig.py`, `sig.txt`). Only one pair matches: **Pick and Mattock**, both starter kinds. That is the
base's, and LN77 asks for starter attacks that are plain.

Pairs that differ by one selector only:

| Pair | Differs by | Note |
|---|---|---|
| Quarryman's Bar, Brittle Ground | `by`: edge or hit | Same op, same 2M, same `from: 1`. Brittle Ground is the Bar in every deck, and more. The Bar never fires. (O2) |
| Sap, Find the Grain | `who`: front for 3, every foe for 1 | Sap never fires (O2) |
| Read the Grain, Shim | `at`: right or next | r1 kept `next` against `right` |
| Pen Them In, Bright as Day | `count`: walls or lights | Each road's own count (LN190) |
| Hold the Split, Brace the Door | `count`: Cracks or foes | as above |
| Wedge, Sap | `status` | different statuses |
| Sledge, Hatchet | `who`: every or farthest | — |
| Dazzle, Ambush | `who`: lit or arrived | — |

Two pairs fall outside this test, because their ops are named apart:
- Staggered Stones (`refire` walls to its right) is Double Shift (`twice`, every card to its right) narrowed to walls.
  It has the same width and the same noise.
- Read the Stones is Capstone's count for one card.

Both critics' merges were declined for breadth (O2).

### 2.6 The counts in plan.ts

| Count | Plan | Pool |
|---|---|---|
| archetypes, roads | 6, 6 | 6 roads in `ROAD_POOL`, 6 best decks |
| spikes | 4 | Temper, Raise the Fold, Light the Room, Struck Lode |
| seeds | 3 | `OPENING_DRAW` 3 of 6 |
| cards | 101 | 100 dealt reward kinds and Hook held out, as the skeleton counts (39 common, 41 uncommon, 21 rare) |
| relics | 54 | 47 dealt and 7 waiting |
| statuses | 5 | Rise, Ravenous, Cracks, Undermined, Blinded |

The counts hold. Three of the plan's words do not (F18):
- The comment on `cards: 101` says the four held cards are in, but Hook is held out.
- `growth`'s fourth line names "the lights set" and "the ore dug for Burst the Vein". The counts are now the lights
  standing and the ore beyond the seam's own.
- `scalesSaid` no longer matches the faces. Drive Home, Raise the Fold, Temper, Topple and Struck Lode do not say their
  plan words, and the newer counts have none. Only T4's `mechanic.scales-said` reads it, so this is a problem the base
  already had (F19).

### 2.7 Ids and the title or hook

The title is The King Below. The hook is a house that something keeps sending monsters to blow up, and digging deep. No
card, keepsake or status id holds "king", "below", "house", "night" or "monster". `delve_digin` holds "dig", the theme's
own verb, which changing the hook would leave standing. Night Eyes and Night's Bargain hold "night" in their names
only. Their ids are `delve_eyes` and `delve_bargain`.

## 3. Revise's riskiest claims, derived again

**Temper "arranged wins more than before" (revise section 3).** The revise seat's arm files
(`arm-temper-card2.json`, `arm-temper-head.json`, in its scratch) hold each card's offers and picks:

| Arm | Runs won | Raise the Fold picked | Hone | Keld's Heirloom | Keld's Mark | the Anvil |
|---|---|---|---|---|---|---|
| head (metal bar, step 1), drafting | 32 | 84 of 86 offers | 21 | 10 | 6 | not in the pool |
| card bar, step 2, drafting | 55 | 90 of 92 offers | 25 | 15 | 6 | not in the pool |

The arms ran on a snapshot whose first morning still offered Drive Home, Raise the Fold and Temper. So nearly every
drafted run held Temper beside Raise the Fold. 55 of 100 is a reading of that pair and of the drafter's other picks. It
is not a reading of the smith's route. Without drafting, Temper wins 9 of 100 against the bare starter's 7%. That part
holds: Temper alone carries nothing.

**"Temper reads dead here, as the measure reads every card at the starter's tier, where no card in its hands works an
edge."** Under the card bar, tier no longer works an edge. A Temper scaler's partners are searched among the whole pool
(`yard/packages/discover/bin/routes.ts` `candidates`, `yard/packages/discover/src/routes.ts`), and `run/lab/routes.json` records 98 candidates for
Temper. The Anvil, Keld's Mark, Keld's Heirloom and Hone were among them, and none gained on the quick fights. Revise's
own test shows the Anvil working: `test/pool/revise-r2.test.ts`, "an edge laid to the right of a standing Anvil is
worked, and Temper lifts it". So the cause of the dead reading is elsewhere: the pilot, the quick fights, or how rarely
Temper, a maker and edges meet in one hand. It is unfound.

**The loop through Dowsing (revise open item 10, "not reproduced").** `loop-probe.ts` lays Deep Echo, Read the Grain,
Dowsing and a Pick on the face. It plays from a deck of those four cards in `delve_fight_5`, every Work, on the lane's
content:

| Work | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| the dark's marks after it | 1 | 2 | 4 | 9 | 18 | 36 | 73 | 146 | 292 | 585 |

The ore dug doubles with the marks. Without Deep Echo the marks rise by one a Work (`loop-probe-noecho.txt`).
- At 999 health the noise's arrivals kill the player at Work 11.
- With health raised, one step takes 0.8 s at Work 21, 3.3 s at Work 23 and 14.8 s at Work 25.

Deep Echo reads the marks that its own repeats raise. A person would rarely live that long in one fight. But the
growth has no top, and the step's run time grows with it.

## 4. The owner's rows, one by one

Answered means the pool does it, and where. Partly means something is missing. Contradicted means the pool goes
against the row. Read another way: see section 5. "The last gate" is `run/verdicts/A3.json`, read before this round's
changes. "This head" is the lane with revise's changes.

### 4.1 The rows this brief names for the stage

| Row | Verdict | Where, or what is missing |
|---|---|---|
| L52 | partly | Card faces come from op data. Three keepsakes make a face false, and Mossy Cairn promises nothing usable (F8). |
| L102 | answered | `engine.player-text-words` passed at revise (574). |
| L122 | answered | Cracks never fall. Ticks are credited to their cards (`tickCredit`). A Wedge's Cracks alone clear the growth line (2.95). |
| L124 | partly | Six scalers, each with a count. The smith's, the lode's and the quarry's have no arranged route at this head (F1, F5). |
| P6 | contradicted | `content.fire-census` fails: 18 cards and Lucky Coin never fired (F2). |
| P8 | answered | `content.owner-numbers` passed at revise. |
| B5.14-rarity-boss | answered | `bossRaresOnly` and `rarePity` (`RUN_POOL`); promise 40. |
| B5.24-routes | partly | The quarry's appliers now need a cracked foe. Three roads have no arranged route (F1, F5). |
| LN70 | partly | `bold.far-stronger` passed at the last gate, at step 1. At step 2 and at the tiers a run reaches it is unread (F1). |
| B5.27-map-made | answered | The pool leaves the map alone. `content.map-made` passed at the last gate. |
| L52-examples | answered | `engine.promise-examples` passed at revise (41). Promises 29, 31 and 36 were rewritten with their tests. |
| LN73 | partly | The mason's route is arranged (9.15). The smith's route is unshown under the card bar (F1). |
| LN75 | answered | Nothing asks copies of a road's own kind to lift it (promise 34). |
| LN77 | partly | The starter is plain, and the found-card draw lessens a large deck's cost. `balance.growth-pays` was untrusted at the last gate and is unread at this head. |
| LN78 | partly | Light the Room is arranged at 44.28 in its deck. The fitted drafter weighs it alone at -50.1 (ask A3-fit-partner). |
| LN79 | partly | Each road's route deck is in `players/census.ts`. The census at this head is the gate's to make. The edge deck lacks the Anvil (F11). |
| LN80 | answered | Struck Lode as built, in `plan.kept`. |
| LN81 | answered | The census counts what a resource buys. Struck Lode and Pay Dirt are "ahead" cards. |
| LN85 | partly | Ore Cart and Moonstone are retuned from the census's cause. Muffle, Night Eyes, Sap, Clear the Rubble and Counterweight never fire, and none is retuned or explained (F2). |
| LN86 | partly | Theories are written for Temper, Set a Prop, Ore Cart and Moonstone. Temper's was tested on an arm that is Raise the Fold's (F1). |
| LN87 | answered | Light the Room leaves its block after its Work (`beside`); promise 33. |
| LN88 | partly | Ore Cart now stands beside the course, and Moonstone counts two lights. The never-fired cards that hold a block (Standing Stone, Lamp Niche, Quarryman's Bar, Fault Line, the Anvil) are unread in the census at this head. |
| LN89 | answered | `content.player-cause` passed at the last gate. The first hand counts the makers under the card bar. |
| LN90 | answered | As LN89. |
| LN106 | partly | `page.says-true` fails on the Lift control (ask A3-lift-says, graphics). Every claim the page makes is true (F10). |
| LN107 | partly | `page.every-card-renders` passed at the last gate. The four new cards wait on pictures (A3-art-*). The client suite is red on 7 tests (F10). |
| B5.29-page-says | partly | As LN106. |
| B5.29-renders | partly | The client typecheck is clean. The suite has 550 passes and 7 failures on this round's content, waiting on graphics asks (F10). |
| B5.29-look-alike | partly | Cave-In no longer opens like Sledge. The glyph pairs wait on A3-alike-glyphs, and the "standing" misread on A3-alike-standing. |
| B5.29-fights-end | partly | The gate's reading was changed in `yard/packages/sim/src/fight-ends-read.ts` and not read again (F9). LN291's wall is unmended (F3). A four-card loop doubles the marks every Work (F4). |
| B5.21-card-words | answered | The longest face is 40 words (Struck Lode), at `cards.words`. |
| B5.29-wins-through | partly | Passed at the last gate on the census before this round; unread at this head. |
| B5.29-growth-use | open | Advisory, untrusted at the last gate. |
| LN154 | partly | As B5.29-fights-end. |
| LN172 | partly | Four counts are declared. `content.counts-explained` fails the Cairns (ask A3-share-laid) and the noise toward the next mark, which is the noise's own fault (F14). |
| LN174 | read another way | O3. The ore beyond the seam's own is shown on Burst's tooltip but is not declared, so `content.count-twice` cannot read the pair (F14). |
| LN177 | open | `content.core-share` reads every card "never playable on a probe" (ask A3-share-laid). |
| LN233 | partly | 100 dealt cards and 47 keepsakes. LN245's synergies and the winning decks by kind are not reported (F6). |
| LN234 | answered | The pool is wider than the builds he played: four cards added this round, none dropped. |
| LN235 | read another way | O2. The first morning now draws three of six. The winning runs by kind are unread (F6). |
| LN240 | answered | Four cards added, eight retuned and twelve faces reworded this round. |
| LN296 | partly | Temper alone wins 9 of 100 against the bare starter's 7%, so it is no cruise. The census for every other card is unread at this head. |
| LN323 | answered | `content.players-weigh-an-offer-census` passed at the last gate. |
| LN324 | answered | `balance.taking-everything-loses` passed at the last gate. |
| LN332 | partly | The opening draws three of six. The bench still names Cairn, Drystone Wall and Lampstone (ask A3-bench-draw), and the boss keepsakes are 10 (F7). |
| LN334 | partly | As LN332. |
| LN335 | partly | As LN332. |
| LN340 | partly | 10 boss keepsakes, where LN362 reads 11 as the least (F7). |
| LN380 | answered | No card wins alone. Temper alone wins 9%. Brittle Ground and Quarryman's Bar no longer start alone (0.60). Struck Lode is kept (LN80). |

### 4.2 The lines this stage carries

| Row | Verdict | Where, or what is missing |
|---|---|---|
| L2 | partly | Core's `keepsBlock` and `loseBlock` are used. Hook's event and K1's run-aware face are core changes on the gameplay lane's own path (`yard/harness/run/lanes.ts`), sent to the harness or left (F8). |
| L21 | answered | Mason's Plumb, Keld's Stamp, Bottomless Sack, Stone Annex, Keld's Old Apron. |
| L25 | answered | Six roads. |
| L27 | partly | Undermined has no reader but the two variety counters (the sameness critic's M6, declined). |
| L28 | answered | Tinker's Kit, Every Weak Spot, Tinker's Box, Every Colour of Stone. |
| L34 | open | `balance.always-picks` is not built, and the fit weighs each card alone. |
| L116 | answered | Undermined and Blinded last their stacks in turns. |
| L133 | answered | Long Shift's once a fight is lifted, and no cap is added. |
| P1 | answered | Temper keeps step 2 and pays a block, a maker and a ring. Feather and Plug pays 3 noise, Long Shift 2. |
| P17 | answered | Revise's report ends with what is done and open. |
| B5.13-weak-caller | not the pool's | Foes, A4. |
| B5.14-rarity-guidelines | answered | Rares are always-welcome cards. |
| B1.4-risk-relics | answered | Felt Boots, Listening Stick, Sacking Cloth, Loud Hammer, Cracked Bell, Rope and Bell, Toll Jar, Night's Bargain, Bottomless Sack. |
| LN136 | partly | Five Cairn kinds, a footing, Landslide's cash-in, Counting Stones and Stand Behind the Stones are in the pool. Four of the cairn's cards never fire (Standing Stone, Set the Foot, Counting Stones, Read the Stones), so its late decisions are not shown in play. |
| LN137 | partly | As LN136. The lode's choices rest on Struck Lode since R13 was taken back. |
| LN138 | read another way | O1. |
| LN139 | partly | Temper keeps a place and needs a maker. Spit on Your Hands keeps none; the bold critic leaves it under `strength.times`. |
| LN140 | answered | Raise the Fold is arranged at 9.15 with Rampart and Turf Wall. Its numbers are unchanged. |
| LN141 | partly | Counterweight spends the Guard it reads. Rampart's Guard on each mend, beside the Fold's strike, is unmeasured. |
| LN146 | read another way | O1. |
| LN147 | answered | Temper keeps its block for the fight. |
| LN237 | partly | The Anvil, Dig In, Counterweight and Break Guard were added for their partners. No pair is measured, and the Anvil and Counterweight never fire (F2, F6). |
| LN238 | partly | Swing Through with the Mattock, Brittle Ground with separate hits, and Dig In with Counterweight are unstated pairs. LN245's list is not made (F6). |
| LN239 | answered | Swing Through and the Mattock, as built. |
| LN295 | read another way | O1, and F1. |
| LN297 | answered | Temper counts the edges a card works. No metal works an edge (`temperBar: "card"`). |
| LN298 | answered | Set a Prop is untouched, and its cause is measured (LN303). |
| LN306 | partly | The trunk is merged into the lane (`deec99cd6`). The client suite is red on 7 tests, and the join's Lift control fails `page.says-true` (F10). |
| LN319 | answered | No always-taken thing is put as a choice this round. |
| LN325 | answered | The elite's keepsake follows a hard fight, and the boss keepsakes follow the boss. |
| LN333 | answered | LN362's shares by rarity, in `balance.pool-seen`. |

### 4.3 The late notes placed at this stage

| Row | Verdict | Where, or what is missing |
|---|---|---|
| LN30 | partly | Arrivals go to A4 by ask A3-arrivals-long (LN167). The Hall's first turn, the Fell's cost, night things marked, the Hall's dig and the first minute's lines were not read again this round. |
| LN44 | partly | Drive Home's count is Cairns, which the player builds. Four arranged routes. The smith's, the lode's and the quarry's roads show none (F1, F5). |
| LN51 | partly | Two drafted decks that beat the bare starter: unread at this head (`balance.growth-pays` untrusted at the last gate). |
| LN58 | partly | Temper was read in whole runs, but on an arm that is Raise the Fold's (F1). |
| LN63 | open | Drive Home at the tool's seeds 2 to 12 is unread. At seed 1 it rides (F16). |
| LN113 | answered | No card moved on it alone. |
| LN135 | answered | The course and its rules stand. |
| LN136, LN143, LN144 | partly | 4.2, LN136. |
| LN138, LN145, LN149 | read another way | O1. |
| LN140 | answered | 4.2. |
| LN146 | read another way | O1. |
| LN147, LN150 | answered | Temper keeps its block. The Cairn is unchanged, and its place is its price. |
| LN159 | answered | 40 words at most. |
| LN166 | partly | (1) The fit is partial: 612 of 828 labels, made at Temper's step 1 with Hook dealt. (2) Ask A3-fit-partner. (3) Temper is weighed at -2.66, read at step 1. (4) Measured with p4 and the boss search. |
| LN167 | contradicted | R1: step 2 was set with none of its three conditions read (F1). R2 and R5 are answered. |
| LN190 | partly | The Anvil is added, but no road's floors are stated. By the pool's data the edge road holds 7 cards that make or pay worked edges, under the floor of 8 (F13). |
| LN226 | partly | Four counts are declared, and `kept` names Struck Lode (F14). |
| LN233, LN241 | partly | 4.1, LN233. |
| LN234 | answered | 4.1. |
| LN235 | read another way | O2. |
| LN239, LN240 | answered | 4.1, 4.2. |
| LN242, LN243, LN244 | not this game's | They name the Moth game's and Her Mark's pools. |
| LN245 | not done | F6. |
| LN291 | not done | F3. |
| LN292 | answered | Revise's arms used p4 with the boss search. |
| LN295 | read another way | O1, and F1. |
| LN298 | answered | 4.2. |
| LN302 | partly | Theory written and the bar forked. The Temper route's Hard win rate against the other first choices is unread, and the arm read is Raise the Fold's (F1). |
| LN303 | partly | Measured, and the theory holds (revise section 3). The mend, `widthPerFound`, is built at 0 and not set (F12). |
| LN306 | partly | 4.2. |
| LN335, LN339 | partly | 4.1, LN332. |
| LN362 | partly | The opening is done. The bench waits on ask A3-bench-draw. The boss keepsakes are 10, with no reason (F7). |
| LN365 | partly | The trunk is merged. RELEASED for this round's content hash waits on ask A3-released-hash (F10). |
| LN376 | partly | `yard/packages/sim/src/coverage.ts` no longer imports `node:fs`. `drafter.ts` and `growth.ts` still do (harness commits). The event sounds and the lit line wait on graphics asks. |

## 5. Readings the owner should see before they are built

**O1. Temper keeps its height and lifts only edges a card works** (LN138, LN145, LN146, LN149, LN295).
- A worked edge is now one that Keld's Heirloom, Keld's Mark, the Anvil, Hone or Keld's Stamp works. No metal works
  one, and the step is back to 2 (2, 6, 12, 20 tiers).
- Until the player holds a maker, the run's own Picks and Mattock gain nothing. LN146's "power-up for the attack cards
  the run starts with" becomes "once a maker works them".
- *Defensible* by LN297 (count what the deck goes out of its way for), P1 and B5.24-routes.
- How strong Temper is in a run is unread: the 55 of 100 is Raise the Fold's (F1).
- *Overrule*: `temperPer` 1 in `mechanics/course/tuning.ts`; or `temperBar` "place" (a kept tier works an edge); or
  give the starter's edges their lift unconditionally and keep the block as the price.

**O2. Four look-alike pairs kept for breadth** (LN233 to LN240 against LN235).
- The pairs:
  - Quarryman's Bar is Brittle Ground on edges only, with the same op, size and threshold.
  - Staggered Stones is Double Shift narrowed to walls, with the same width and noise.
  - Read the Stones is Capstone's count for one card.
  - Temper and Light the Room peak the same way: tiers to the right by a count.
- Revise declined the sameness critic's M1, M2, M4 and M6 and its finding 4. Its reasons: breadth, released saves
  holding the ids, and Sap's remake needing a design.
- Four of the five cards a merge would retire never fire (Staggered Stones, Quarryman's Bar, Read the Stones, Sap).
  LN235 says a pool whose runs feel alike is worse than a small one.
- *Defensible* only as breadth on paper. *Overrule*: remake each lesser card on its own id with an act the pool lacks.
  A remake keeps a released save.

**O3. Two counts of ore** (LN174). The ore dug this fight (the fight's pay and Tailings Heap) and the ore beyond the
seam's own (Burst the Vein) stay apart. *Defensible*: each asks its own decision. *Overrule*: Tailings Heap reads the
ore beyond, and the ore dug leaves `Count`.

## 6. Findings for a fixer, worst first

1. **F1, Temper at step 2 and the smith's route are unread** (gate, 3; LN167 R1, LN302, LN295, LN73).
   - The LN302 arm read 55 of 100 drafted runs. Those runs took Raise the Fold on 90 of 92 offers, and the Anvil did
     not exist yet (section 3).
   - The routes measure took no partner for Temper among 98 candidates, the four makers included, so revise's stated
     cause does not hold.
   - Read the smith's best deck with the Anvil in whole Hard runs against the cairn's and the mason's.
   - Read `bold.far-stronger` at the tiers a run reaches, and fit again at step 2.
   - Find why the routes search takes no maker.
   - Where a condition fails, step to 1 (LN167 R1). Report each arm.
2. **F2, `content.fire-census` fails** (gate, 3; P6, LN85, LN86).
   - 18 cards and Lucky Coin never fired.
   - Thirteen are partners that the fit prices alone (ask A3-fit-partner).
   - Muffle, Night Eyes, Sap, Clear the Rubble and Counterweight are the pool's to retune or to explain, each with a
     tested theory.
   - The fit itself is partial and was labelled on older content (LN166 (1)).
3. **F3, LN291 is not done** (gate, 3; LN154, B5.29-fights-end). A drystone wall still mends at every Work with no top
   and no bill. Find why no Hall foe answers it, mend it in the rules, and hold it with a test.
4. **F4, the Deep Echo loop is in the pool** (gate, 2; B5.29-fights-end, R13).
   - Deep Echo, Read the Grain, Dowsing and a digger on the face double the marks every Work, and the step's run time
     doubles with them (section 3).
   - This is the loop that R13 was taken back for. Decide whether it is a route or a defect:
     - A route: R13's reason falls and R13 comes back.
     - A defect: mend Deep Echo's self-feeding count and hold it with a regression test built from `loop-probe.ts`.
5. **F5, the lode and the quarry show no arranged route** (gate, 2; B5.24-routes, LN44).
   - Burst the Vein clears the line only beside Struck Lode.
   - Feather and Plug reads dead with 98 candidates. The quarry's appliers ride the Wedge.
   - Give each road a route it arranges, or have the plan say why it has none.
6. **F6, LN245 is not done** (gate, 2; LN233, LN237, LN238). The report must list at least fifteen unstated synergies
   with their measurements, and the winning runs' decks by kind with the share of each.
7. **F7, the boss keepsakes are 10** (gate, 2; LN362, LN340). LN362 reads 11 as the least. No keepsake was added, and
   no reason is given.
8. **F8, keepsake words are false** (gate, 2; L52, L2).
   - Mason's Plumb, Keld's Stamp and Dovetail Gauge make a card's face false.
   - Mossy Cairn opens a face that no card can be laid on.
   - Core is the gameplay lane's path, so passing the run to `Mechanic.cardText` needs no ask.
9. **F9, `fights.every-fight-ends` is unread at this head** (gate, 2). Revise changed the gate's own reading
   (`yard/packages/sim/src/fight-ends-read.ts` `stallWhy`), with a test. A second reader confirms that the four seeds
   (1000003, 1000087, 1000017, 1000164) are lost positions, and then the gate reads again.
10. **F10, the client is red** (gate, 2; B5.29-renders, LN106; asks A3-released-hash, A3-client-temper-bar,
    A3-client-rise-note, A3-lift-says).
    - The suite fails 7 tests on this round's content.
    - `page.says-true` fails on the Lift control.
    - Both wait on the graphics lane.
11. **F11, the partner listings** (gate, 2; R2, LN79).
    - Name the Anvil in `ROAD_POOL.edge.partners` and in the smith's best deck, so `players/census.ts` reads the edge
      road with it.
    - Take Ore Cart out of `ROAD_POOL.lode.partners`, or make its ore count.
12. **F12, LN303's mend is unset** (gate, 2). `widthPerFound` is 0. Read the paired arm (4 against 0, whole Hard runs)
    and set it.
13. **F13, LN190's floors are unstated** (gate, 1). State the floors each road meets. By the pool's data the edge road
    is one short: 4 cards make worked edges and 3 pay them, against a floor of 8.
14. **F14, the counts** (gate, 1; LN172, LN174, LN226).
    - The noise toward the next mark fails `content.counts-explained`, and revise names that fault its own.
    - The ore beyond the seam's own is shown but not declared, so `content.count-twice` cannot read it beside the ore
      dug.
15. **F15, `hitGuard` states no scale word** (gate, 1; bold R8). Counterweight's growth with Wren's Guard is invisible
    to the routes measure. No reason is given.
16. **F16, Drive Home at seeds 2 to 12 is unread** (gate, 1; LN63).
17. **F17, the caps list misses four limits** (gate, 1): Dig In's one-turn carry, Set Aside's two cards, and Plumb Line's
    and Double Hook's lift on block 1. Each stays (2.2). List them with why.
18. **F18, the plan's words** (gate, 1). Fix the comment on `cards: 101` (Hook is held out) and `growth`'s fourth line
    (the lights standing, the ore beyond).
19. **F19, `plan.scalesSaid` is stale against the faces** (tuning, 1, T4). The base already had this. Only T4's
    `mechanic.scales-said` reads it.

## 7. Done and open

**Done.**
- Read the pool from the engine: 106 kinds, 47 keepsakes and 7 waiting.
- Ran the structure test with numbers removed.
- Searched the pool for every spelling of a cap.
- Held the bold list item by item.
- Checked the plan's counts, the ids and the text.
- Read the routes reading and revise's arm files.
- Reproduced revise's open loop with a probe.
- Held every row this brief names and every late note placed at this stage.

**Open.**
- I did not run the gate. It writes its verdicts outside this seat's scratch. The census, growth, pool-seen and
  fight-ends readings at this head are the gate's to make.
- I did not read Temper's route in whole runs, and I did not find why the routes search takes no maker.

Late notes: 192 rows, LN1 to LN376, unchanged from my first read to my last.
