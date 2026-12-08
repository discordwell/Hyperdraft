# Delve research: what the readers found, and the forks it opens

Stage T1 (research) for the second YARD game, working id `delve`, 2026-12-07
and 2026-12-08. This is the stage's one document. It merges the eight readers'
files in this folder, the founder's parity table and the measured visual
references. Research informs and does not decide: the title, the world and
the mechanic belong to later stages.

| Short name | File | Subject |
|---|---|---|
| genre | `genre.md` | The block-world genre as players live it |
| deck | `deckbuilders.md` | Deckbuilders whose turns are not Slay the Spire's |
| craft | `craft-build-dig.md` | Crafting, building and digging as rules |
| siege | `siege-and-space.md` | Fights with a place in them and fights with a clock |
| look | `look.md` | How a block world can look without looking like one game |
| story | `story-sources.md` | What a block-world story can be made from |
| binds | `what-binds.md` | What binds a second YARD game |
| engine | `engine-costs.md`, `engine/` | What the engine carries and what each mechanic costs; the search probe |
| parity | `parity.md`, `parity.json` | The founder's screens, each with the need it serves, for T2 and G2 to mark beside Spire's |
| references | `references/` | The 43 visual references: the list (`sources.json`), its measures (`references.json`) and `measure_refs.py` |
| tools | `tools/` | `tags.py` (the gate's tag count) and `refs.py` (this file's reference list against the readers' tables) |
| check | `check.md` | The independent check of this file and the eight readers |
| added | this file, references 440 to 459 | Reading done after the check to close its gaps |

## The gate

The T1 gate, as `graph.ts` states it: every claim tagged read, counted,
inferred or judged; 40 references with no stops. Line by line, with the rest
of the T1 row of DESIGN 2.2.

1. **Every claim tagged read, counted, inferred or judged. Met.** `tools/tags.py`
   splits a file into bullets, paragraphs, table rows and bold headlines and
   lists each block with no tag and no tagging caption, and each citation
   whose reader row does not exist. On sections 1 to 8 of this file it splits
   309 blocks and lists 3: "Strongest first." and the one-line captions of
   sections 3 and 5, none a claim. On the eight reader files and `parity.md`
   it splits 1,730 blocks and lists 19: each file's scope line, tag legend or
   a caption over tagged lines, none a claim. A tag quoted in code, as a legend
   quotes `[read Rn]`, does not count. It finds no unresolved citation in any
   of them (434 checked here) [counted: `python3 tools/tags.py` on each file].
   `check.md`, round 0's independent check, lists 30: its verdicts and
   numbered fixes, the checker's own judgments, left as it wrote them
   [counted: the same; judged]. The 19 finding headlines restate their
   bullets, by the rule under Tags.
2. **40 references. Met.** 600 unique references: 485 outside sources and
   115 repository documents and code. Every one of the 669 rows in the eight
   readers' reference tables is named by an entry [counted: `python3
   tools/refs.py check`, which also checks that the entries run 1 to 600,
   that each entry's address is the address of a row it names, and that
   every citation in this file resolves]. The visual references the T1
   row asks for are 43, measured (finding 18).
3. **Research informs and does not decide; it ends with what the findings
   mean for later stages and the forks they open, each with what settles it.
   Met.** Section 6 gives the stages; section 7 lists 40 forks, each with its
   measure and owner, none a win rate [counted: section 7's table].

The rest of DESIGN 2.2's T1 row is met. "40 real references as a source list
with their hue, chroma and edge measures": 43, from the list
`references/sources.json`, measured into `references/references.json`, 253
pictures with none failed (finding 18). The parity table for the theme's
second reference game: the founder's, 17 screens in `parity.json` and
`parity.md` (finding 19). "Every reference figure carries its population":
each visual reference's in `sources.json`, and each figure this file carries
names its own, among them the founder's funnel (two achievement sites'
members, with archive dates), the HowLongToBeat lengths (submissions and the
read date) and the search probe (820 decisions, its seeds, difficulty and
commit) [read: DESIGN 2.2, T1 row; inferred: findings 3, 7, 11, 15, 16, 18].
Two things wait on the harness: recording the measures where the art check
reads them, and a check that reads a game's own parity table (section 8).

**Tags.** Every claim carries one. **read**: a reader read it at the source.
The citation names the reader's file and that file's own reference id, as
[read: genre R32]; the References list at the end gives every such id one
merged number.
**counted**: a reader counted it (the method is in that file), or I counted it
here (the method is given). **inferred**: it follows from the named claims.
**judged**: an opinion, the reader's or mine, labelled with whose.
A finding's headline restates its bullets and takes their tags; it adds no
claim of its own. A table or a section with a caption tag gives that tag to
every row or bullet under it, unless one carries its own. A size (S, M, L) is
the engine reader's estimate and is always inferred.

For this synthesis I also read BRIEF 5.4, 5.10, 5.11, 5.14 and 5.16, the T1
row of `graph.ts`, the T1 row of DESIGN 2.2, and the header of the art
measure. All are in the list.

**Corrections after the check.** `check.md` found four read claims their
sources do not say, one wrong inference about the search cap, owner rulings
in 5.10, 5.11 and 5.14 misread, four neighbouring games not read, and a kind
of mechanic missing [read: check §1.3, §3, §4; added A13]. Each is corrected
where it stands, here and in the reader file that made it; in
`engine-costs.md` that includes the run layer's line count and the card
face's path [read: added A18, A19]. The new reading is cited as [read: added
An]; its sources are references 440 to 459.

**Reference count.** 600 unique references: 485 outside sources and 115
repository documents and code. Entries 1 to 439 merge 499 table rows from the
eight readers' files; 39 of those are cited by more than one file [counted: a
script that parses the eight reference tables and merges rows by normalised
address]. Entries 440 to 459 are the added reading [counted: the list].
Entries 460 to 593 hold the rows the readers added on 2026-12-08, merged by
`tools/refs.py new`; 20 more of their rows name entries already in the list.
Entries 594 to 600 are seven outside pages first reached on 2026-12-08 for
the gaps of section 8 [counted: `tools/refs.py`]. The gate asks for 40.

## 1. Findings that should change what later stages do

Strongest first.

**1. A recipe filled with typed inputs is Four Dollars' mechanic again, and
all seven licensed tabletop products that craft do it that way.**
- The founder has eleven licensed tabletop products: six board games, four
  card products and a role-playing game [read: craft R52]. Seven craft; chess,
  Labyrinth, Uno and the playing cards do not [inferred: from what each is].
  All seven were read, and all seven craft by paying a printed list of typed
  inputs: three fill it across turns, four pay it at once [read: craft R47,
  R49, R51, R42, R45, R58; added A10]. In the junior game a barn takes the
  wood, sand or stone printed on its animal card, mined from the cube with a
  pickaxe in one turn [read: added A10]. The role-playing game's workshop pays
  its list at once: an iron sword costs 1 wood and 2 iron, iron armour 4 iron
  [read: craft R58, the publisher's preview of the book's first 19 pages]. A
  typed list filled by matching pieces is the symbols-fill-steps shape and
  falls; paying it in one go "falls, nearly" [inferred: craft, "Close to Four
  Dollars"]. The deck reader reached the same line on its own [inferred: deck
  §4].
- The licensed card game is the failure case: its reviewer found decisions
  "usually pretty obvious" [read: craft R46].
- Crafting is a decision when an input has a rival use, when the output takes
  a scarce place, when the act costs tempo or risk, or when the output's value
  depends on the state [inferred: craft, from R1, R2, R8, R19, R20, R23, R38,
  R49].
- A softer risk: a deck whose every card is "play it, or spend it for its
  block type" would feel like Four Dollars' dual-use cards even without steps
  [judged: craft, from R55 L18].
- For later stages: T3's glossary check (tripwire 18) asks two questions. Does
  any rule complete a typed list? Is every card play-or-spend? [inferred]

**2. A turn reads as new only when it changes what is scarce, and the run
around it can still carry the comparison.**
- Reviewers call a game different when its turn changes what is scarce: floor
  space, plays a round, one card a turn, position, one action a turn, no direct
  control [inferred: deck §3.3, from R4, R14, R19, R24, R36, R46].
- Energy and shown intents kept under a new layer read as familiar. Cobalt
  Core is "familiar" and set apart only by movement; Griftlands' battles are
  "conventional" [read: deck R24, R42]. Slice & Dice shows who hits whom, and
  with what, before the player acts, as Spire does; what differs is the
  resource, rolled faces instead of energy [read: deck R65, R66; inferred:
  deck R27].
- The nearest shipped model of a row of slots whose pieces act on their
  neighbours is Backpack Hero. Each item names its own reach (adjacent,
  diagonal, to the right, its column), the robot hero's charge runs through
  placed items in a line, and Mouse Wood pays energy for empty spaces [read:
  deck R68, R69]. So a slot-and-neighbour draft is copy-checked against it as
  well as against the two reference turns [inferred: deck R68, R69, LN10].
- Monster Train was called "so similar" to Slay the Spire for its relics and
  difficulty ladder, though its fight differs [read: deck R4]. The layout
  alone (heroes left, enemies right, cards along the bottom) reads as samey
  [read: deck R59].
- For later stages: T3 names the scarce thing in one sentence. T2's run layer
  and T7's screen are checked for the comparison as well [inferred].

**3. The engine makes some candidates cheap, and the form the readers praise
most is the dearest.**
- Cheap for the engine and the bots: a resource (S to M), wear (S to M), a
  clock as Scene content (S), waves (S), depth as a dial (M). Each has little
  branching and public information [inferred: engine §3].
- A row of places is M. A grid is L [inferred: engine §3]: the side-view
  stage is a chassis choice and a grid needs a new stage [read: engine R6
  §A.6, R54].
- Structures with their own health are M to L in a fight and L through a run
  [inferred: engine §3]. Damage, statuses, events and the forecast assume
  player or enemy, and an enemy attack always hits the player [read: engine
  R20, R22, R27, R32].
- The craft reader found that a built thing matters three turns later when it
  persists, acts without a new card, and can be worn down or hit [inferred:
  craft, from R8, R28, R34, R36, R41, R49]. That is the structures row
  [inferred].
- A card that stays in play with triggers exists already (Habits) [read:
  engine R24, R9].
- Today's search is measured. Over 820 search decisions of 10 Hard runs of the
  first game on dev seeds, it makes a median 27 expansions and values a median
  47 leaves (p90 159). Plans run 3 or 4 plays deep, the cap of 120 never bound,
  and the beam dropped nodes in 72% of searches [counted: engine finding 10,
  R77].
- For later stages: each T3 draft carries its size from engine §3 beside its
  design [inferred].

**4. Every run layer on offer carries a cost or a sameness risk.**
- The lead board under new words is the cheapest: the generic design says the
  board can carry a new world that way [read: engine R6 §A.6]. A run layer
  behind an interface is L [inferred: engine §6]: 1,624 lines of
  `core/src/run` at `yard-join` [counted: `wc -l` of its ten files, added
  A18], about 300 of board features, and the client's run screens [read:
  engine R7 §12.3]. The audit's 1,528 was counted on an older main [read:
  check claim 8].
- Kept, the lead board reads as a reskin. Its hints read the symbols (rule
  113) and its fiction is leads that go cold [judged: binds §4, from NB].
- A branching map like Spire's carries the Spire comparison (finding 2)
  [inferred].
- The owner's genre premise, "a world map, movement through it", has no
  ledger row [counted: binds, no row's quote holds "world map"].
- The theme offers three shapes. One descent through layers: SteamWorld Dig's
  three worlds down, Spelunky's four areas, each harder and richer than the
  last, and Noita's eight biomes stacked one on another with a safe place
  between each [read: genre R56; added A2, A4]. A world spread outward from a
  centre: Core Keeper's biomes lie "farther from The Core", each in a compass
  direction the Core names, as Valheim's rungs go by distance [read: added
  A12; genre R40]. Three places: the founder and Terraria [read: genre R1,
  R15]. The founder's own map is an item the player crafts and fills by
  walking, and it shows the surface only [read: genre R88]; the parity table
  gives it a line of its own.
- For later stages: T2 decides. If going deeper is a choice made between
  fights, the run-layer interface lands before A4 [read: engine §7, "The run
  structure"].

**5. Delve's theme phase builds harness units the first game never needed.**
- The mechanic contract (X4) is built at delve's T3, because delve takes the
  rehearsal's place [inferred: binds finding 4; engine §4, from BU 6 and B
  5.16]. `mechanic.ts` does not exist [read: binds LS1; engine finding 4].
- The first game's mechanic is not a module. Its state, action payload and
  view live in core [read: engine R9, R10, R26].
- X1 (a game argument) and Y1 are built, and `yard new` started delve. Every
  sim command, both gameplay loops, the wiki, the text game and the harness's
  commands take `--game`, and a command that needs a part the game lacks
  refuses [read: engine R66]. Still not built: X3 (words and statuses as
  data), X4 (`mechanic.ts`) and E3 (`checkGame`); `packages/lint` holds only
  the story checks [read: engine finding 4, R66]. A status beyond the four is
  an engine change today [read: engine R15].
- The first game's shape still lives in shared code. Tier 0's event fold holds
  first-game fields (`augie`, Drunk, the beats, the held symbols) [read:
  engine R72]. The forecast counts hits only on the player [read: engine R73,
  line 199]. The deck lab's usage masks are energy cost, Spent text and
  symbols [read: engine R70]. The first game's about 25 authoring lints are
  tests in its own package, and lint 22 conflicts with L125's default, pending
  on E3 [read: engine R71; binds LNT].
- The T2 story gates are registered, but they cannot read delve's telling yet:
  13 story checks are registered at T2, 3 of them gates [counted: binds RGL],
  and their table of telling and word folders names only four-dollars and
  anchor [read: binds SR]. Ask `T1-story-table` puts this to the harness.
- Without X3, the model players at T5 read the first game's words [inferred:
  engine §6]. Model players with tools (Q6) are not built [read: binds §3].
- Act 1 waits on the go line (Q4b, not built); the theme phase can run [read:
  binds D 4.4].
- For later stages: the build plan puts X3's tables and X4's engine half
  before T4, and X5 before T7 [inferred: engine §5]. The story checks need a
  row for delve before T2's gate [inferred: binds SR].

**6. "Nights to survive" meets the no-clock default, and the design names
this exact case.**
- L75: nothing counts down, no rule fires on an announced turn, and arrivals
  come "around" a turn with a tell [read: engine R5 L75]. It is a Four Dollars
  instruction, carried to a new game as a chassis default a theme may change
  with a reason [read: binds §2a; engine R3 §6.3].
- DESIGN 1.5: a theme about a countdown against the no-clock default is "a
  logged reading with both variants kept" [read: binds D 1.5].
- The readers disagree on how far the rule reaches [read: section 5, D1].
- Under L75 as written, a per-unit countdown like Wildfrost's and a fixed turn
  count like Into the Breach's both fail [inferred: from L75, deck R16 and
  siege R18].
- The engine carries the passing form today: waves with a tell (rules 176 to
  182) and a Scene that cycles, with a night grade on the picture [read:
  engine R19, R13]. Both are S [inferred: engine §3].
- A neighbour ships the passing form. Don't Starve's hounds attack in packs
  every few days on a random interval, heralded by growling that starts soft
  and grows louder, "usually ... at least twice" before they come [read: added
  A7]. The attacks escalate: the warning shrinks from 120 seconds to 30, packs
  grow from 2 to 5 to 7, and the chance of a harder hound rises from 0 to 50%
  by day 77 [read: added A7]. An arrival around a time, with a tell, that
  grows with time survived meets L75 as written [inferred: L75, added A7].
- The genre's own defaults hide the clock. Dome Keeper's countdown bar is an
  upgrade bought for 2 iron, a beep comes with it, and a further upgrade moves
  the beep earlier [read: craft R64, R65]. The founder puts no clock on
  screen: the time is read from the sky or from a clock held as an item [read:
  genre R77, R84].
- A fight that resolves by itself still needs an end. Backpack Battles'
  fatigue starts at 17 seconds, "to prevent the battles from going on
  indefinitely" [read: deck R72]. The owner's answer for Four Dollars was
  harder enemies around turn 5, not a timer [read: BRIEF 5.4].
- For later stages: T3 drafts both variants; T5 measures the share of fights
  in which night changed the player's line; the owner picks at stop 1
  [judged: binds fork 2].

**7. A block world drifts to orange on black, and so does its genre.**
- Wooden toy blocks put 75% of their saturated pixels in the orange band,
  Teardown 80%, Papetura 99%, Core Keeper 63%. In the wood, earth and paper
  references, 76% to 97% of that orange is brown or tan [counted: look].
  Digging and nights add near-black: Core Keeper 73%, Dome Keeper 72%,
  Terraria 66%, SteamWorld Dig 2 58% [counted: look]. The founder's own base
  game, in its store's five screenshots, is orange-led and 43% near-black,
  and 77% of its orange is brown or tan [counted: look; read: look R75].
  Population: each game's first six store or site pictures as listed on
  2026-12-08, at full size (five for the three games that list five); each
  Commons set's pictures as named in `references/sources.json`; pictures
  weighed alike within a reference [read: look, Method].
- 22 of 37 games measured are led by red or orange, and 14 are 44.5% or more
  near-black, 10 of them warm-led. All 7 roguelike card or tactics games are
  warm-led, and 6 of the 7 are 44.5% or more near-black; Stacklands, the
  eighth card game measured and no roguelike, is green-led [counted: look].
- The owner: "all of your designs are primarily orange/black" [read: look R1
  5.1]. The theme's own materials reproduce it [inferred: look].
- Cool block worlds get their colour from sky, water, fog or glow, not from
  their earth [inferred: look, from R13, R14, R17, R21, R24, R31, R32, R34].
  Lamplight on coal pulls the same way as torches [inferred: story §12].
- For later stages: T2 names materials and light sources other than raw wood,
  earth and flame, and gives each place a ground colour around the wheel. T6
  reads each treatment against its own references and prints brown, tan and
  vivid orange beside red plus orange [inferred: look].

**8. A board or base that persists brings a death spiral; shipped games carry
one number and rebuild the rest.**
- In Isle of Arrows a move can doom a run long before it ends [read: siege
  R64].
- Monster Train carries only Pyre damage. Into the Breach carries grid power
  and repairs mechs. Thronefall rebuilds every building free each morning. A
  PvZ lawn mower forgives one breach per lane. Kingdom carries walls and lets
  them decay [read: siege R2, R15, R18, R36, R25, R35]. Into the Breach's
  makers began with unit damage that carried between missions, and cut it
  along with the strategy layer [read: siege R79].
- A run lost several fights before its end breaks "luck does not gate"
  [inferred: siege §2, from I1 5.11]. One unlucky ordinary fight must not end
  a healthy run (L7) [read: binds §1.1].
- For later stages: T5 runs a death-spiral probe: the share of lost runs
  already lost three or more fights before the end. A6 keeps that reading
  [judged: siege §5, fork 2].

**9. Danger fades once the player is safe, unless the threat carries its own
answer.**
- With a secure base, Shamus Young wrote "I'd won", and nights became "a
  shooting gallery" [read: genre R20]. Terraria's red night waits for 120
  health; 7 Days to Die's horde follows the player's game stage [read: genre
  R28, R51]. Danger not keyed to power fades [inferred: genre §5].
- The answers seen: kinds made to pass a defence (PvZ's vaulter, digger,
  bungee), forced contact (Monster Train's bosses), spawns that grow with kills
  (Into the Breach), threat scaled by what the player holds (Dome Keeper's run
  weight, 7 Days to Die's game stage), decay (Kingdom), and fixed slots that
  forbid walling a spawn (Thronefall) [read: siege R28, R29, R30, R1, R14, R42,
  R46, R35, R36].
- With none of them the defence is solved: PvZ's endless mode has builds at
  5,000 flags [read: siege R26]. 7 Days to Die answers turtle bases with
  patches against named exploits, one at a time, not with a rule [read and
  counted: siege R92, its latest 400 announcements].
- Dome Keeper's weight is exact. Each iron taken adds 0.6 to the next wave, a
  water 1.2 and a cobalt 2.2, on top of a cycle term; on Normal, 20 iron weigh
  as much as one more cycle [counted: craft, the code the wiki quotes, R61].
  Its two wiki pages disagree on when a piece counts: "regardless of
  depositing", or once processed in the dome [read: craft R62, R61].
- One more answer: a pursuer that comes for whoever lingers. Spelunky's ghost
  arrives after 2 minutes 30 seconds on a level, after the warning "A terrible
  chill runs up your spine!", kills on touch and cannot be beaten; it "exists
  to prevent loitering by greedy treasure hunters, and 'turtling'" [read:
  added A3]. It also turns loose jewels it passes over into diamonds, so
  running ahead of it pays [read: added A3]. Its clock is a fixed time, so a
  turn game would bring it around a turn, with a tell, to meet L75 [inferred:
  L75].
- For later stages: A4 pairs each turtle with an enemy kind that passes it,
  each with its own picture. A5's discovery player tries the turtle, the
  one-spot stack, spawn blocking, the stall, the hoard and the loop, and the
  ablation shows which answer holds each [inferred: siege §5].

**10. Depth, or light, is a risk dial only with a wide live window and a
partial bill, and L62 limits what the bill can take.**
- Quacks' starting bag cannot explode below a white total of 5; pressing to 7
  explodes 39% of the time [counted: craft, 200,000 shuffles]. Mystic Vale's
  first push spoils 45% of the time [counted: craft, exact enumeration]. A dial
  that is either safe or a coin flip has little middle [inferred: craft].
- Incan Gold is the wide window. Each hazard kind on the table raises the next
  card's chance to end the round, to 2s/r. A lone explorer's fixed stops from
  four to seven cards all bank within 12% of the best (six cards, 16.8), and
  reading the hazards adds 3.5% [counted: craft F11; population: Diamant's
  printed deck, round 1, no artifact, one explorer, exact enumeration, and
  200,000 shuffles with seed 7 for the policy figure]. That is the opposite of
  Quacks: many close choices [inferred: craft].
- What is dug can raise what comes, without taking the haul. Dome Keeper
  weighs each wave by the resources taken (finding 9). In the Deep Rock
  Galactic board game, a wall dug into a hidden cave reveals its creatures,
  and a taken egg rolls for new ones at every open tunnel [read: craft R61,
  R62, R66]. Both bill later and never take the haul back, the shape L62
  allows [inferred: craft, from R55], and the shape of an ore seam whose noise
  brings arrivals [inferred: LN10].
- Partial failure keeps pushing attractive: Loop Hero loses 70% on death, 40%
  on a retreat away from camp, nothing at camp [read: craft R33, R35]. The
  founder's drops vanish after a while; its maker added that rule in January
  2010, partly for the frame rate and "to encourage picking stuff up", with
  chests as the safe store [read: genre R108].
- L62 forbids a drawback that takes progress already made on the defining
  mechanic [read: craft R55]. A bust that takes the haul fails if the haul is
  that progress. Clank's noise, billed at a later random draw against health,
  passes [inferred: craft, from R3].
- The genre's designers name the full haul as a moment: Dome Keeper's "carry
  20 resources home in one trip" is held by 24.8% of the game's Steam players,
  all difficulties pooled [read: genre R60; population: genre's Steam note].
  Its 30.3% achievement, cobalt found with none stored and the dome under 10%,
  is a near-death find, not greed at depth [read: genre R60; judged: check].
- A dial can be wide with no bust. Darkest Dungeon's light starts at 100 and
  falls 1 a known segment and 6 a new one; the party may lower it in steps of
  25 at will and raises it with a torch on its own turn [read: added A1].
  Lower light gives more loot and critical hits, and more stress, enemy
  accuracy and damage, and surprise; across five bands a won battle's chance
  of a bonus item runs 0%, 25%, 50%, 75%, then 75% for two [read: added A1].
  Light changes numbers, not what the screen shows, and nothing is lost at
  once: the bill is a rising cost, the shape this finding asks for [inferred:
  added A1].
- Risk is one of the least used main decisions in 18 deckbuilders read: 3 of
  18, with the clock [counted: deck §3.2].
- For later stages: T3's risk module bills at a later turn's start. T5 reports
  the share of push choices whose two options are close in value [inferred:
  craft forks 4, 5].

**11. The genre's tool ladder is a key ring, a multiplier and a spike in one.**
- A block drops nothing unless the pickaxe's level is high enough; stone opens
  iron and iron opens the gem tier [read: genre R7, R8].
- Durability rises about 2.2, 1.9, 6.2 and 1.3 times a step. The jump to the
  gem tier is nearly three times the next largest [counted: genre, ratios of
  R7's figures].
- A better pick brings more ore a trip, which buys the next pick sooner: the
  genre snowballs [inferred: genre §4]. That is the owner's reading of
  roguelikes [read: genre I1 5.11].
- A gate is a cap with a job, so it passes 5.10's rule on caps [judged:
  genre]. The gem tier's jump has the spike's shape [inferred: genre §10].
- The ladder's top step upgrades the gem-tier item and keeps its
  enchantments, and its template is found only in the worse place [read:
  genre R93, R94]. The founder's tracked players fall most after the first
  diamonds, at the worse place: on Xbox from 60% to 40% of first-log players,
  on PS4 from 73% to 55% [counted: genre R98, R99; population: members of two
  achievement sites, 707,020 tracked on Xbox (archived 2025-10-05) and 165,400
  on PS4 (archived 2026-02-13)].
- Hard gates and soft gates both ship. Dome Keeper's tiles harden with depth
  and pattern; any tile can be damaged, slowly, and bedrock yields to one tool
  only [read: craft R62]. The licensed role-playing game gates by key item
  (torch, bucket, boat) and by the diamond pickaxe for obsidian [read: craft
  R58].
- The readers disagree on whether the ladder's order is generic [read:
  section 5, D8].
- For later stages: A3 takes tiers as archetype axes. A5 switches the gates
  off to see whether the strong player's paths and picks change [inferred:
  genre F7].

**12. A fight screen holds about four lanes or twelve slots, and on a board
the turn search's beam, not its node cap, decides which lines it sees.**
- Shipped boards: three floors, four lanes, two lanes of four, three
  locations [read: siege R1, R52, R70, R53]. One grid team found 8x8 too large
  [read: siege R19].
- Counted in places a side: Monster Train 15 (three floors of 5 capacity, at
  most 7 units a floor), Marvel Snap 12 (4 a location), TES: Legends 8,
  Wildfrost 6 (two rows of three), Inscryption 4 [read: siege R74, R4, R85,
  R88, R70, R52]. Only Monster Train's grows in a run, by capacity artifacts
  won after bosses and events [read: siege R75]; in Wildfrost no source names
  anything that adds places, and only the team limit grows [inferred: siege,
  from R57, R88]. A board that grows as a reward is shipped; a board that
  starts small and grows is LN10's bench [inferred].
- Exact play on a grid is dear even in C++. A published Into the Breach
  solver, with a transposition table, takes a median 13 s on 8 threads to
  prove a turn on 8x8 with three mechs, and proves 76.7% of sampled boards
  within 2 minutes [read: siege R82].
- If the board takes about 420 px of a 768 px frame, three lanes get 140 px
  each, four 105, eight 52. A figure with an intent glyph, a number and a
  status row needs about 100 px [counted, on stated assumptions; judged:
  siege §3]. So up to four lanes or about twelve slots fit [inferred: siege].
- End states of a five-card, three-energy turn: 376 with no board, 346 with
  three slots, 480 with four, 1,216 with eight, 23,194 and up with 45
  [counted: siege §4.2].
- The turn search keeps a beam of 10 and stops after 120 expansions [read:
  engine R40]. The cap counts nodes expanded, not children: each node at a
  depth is expanded once and all its plays are valued, then the best 10 go on
  [read: `sim/src/turn-search.ts`, lines 475 to 528, engine R40].
- Five cards on nine cells: 1 expansion and 45 leaves at depth 1, then 10
  expansions and about 360 leaves at depth 2. A two-play turn takes 11
  expansions and about 405 leaf evaluations, against about 90 for today's
  hand of about 10 plays (10 + 10 x 8) [counted: on that rule; check §3.4].
  The cap binds only after about twelve depths of ten [inferred]. So a board
  costs about four times the leaf evaluations, and the beam drops lines: the
  code records a beam of 10 dropping a set-up play and losing the fight
  [read: `turn-search.ts`, lines 426 to 429].
- Measured on the first game (finding 3's population): plans run 3 or 4 plays
  deep, so the search expands about 2.5 times the nodes that arithmetic
  assumed and values fewer leaves at the median. At 16 to 29 plays at the root
  (31 searches) it valued median 212 leaves in 41 expansions, in 12.6 ms. The
  cap never bound [counted: engine finding 10, R77].
- Beam 10's best plan was worse than beam 50's (cap 600) on the same samples
  in 8.8% of searches, 3.5% of those with no chance play, rising with the
  plays at the root to about a fifth at 9 to 15 plays. A search's time goes to
  chance plays: median 21.8 ms with one, 2.1 ms without [counted: engine
  finding 10, R77]. `engine/probe-search.ts --wide 50 --game <draft>` gives
  these numbers for any pack a manifest names [read: engine R77].
- For later stages: T3 picks the board by running the enumerator and the
  search on its draft cards, and by a 1024x768 fixture against the 30-word
  budget. The search measure is the share of turns where beam 10's best line
  is worse than beam 50's on the same cards, and leaf evaluations a decision
  [inferred: siege fork 3; engine §7; check §4 item 9].

**13. Draw the world in code, generate only what has a face, and keep the
creatures off the box.**
- The image tool keeps a figure across poses with a model sheet and the full
  text block (60 of 60 features) [read: look R8]. Its maker lists
  "structured or layout-sensitive compositions" among its limits [read: look
  R63]. Counting and position are hard for image models in general: in
  GenEval (2023), IF-XL, the open model rated best overall, scored 0.66 on
  counting and 0.13 on position [read: look R65]. GenEval tested open models
  only; the owner's image tool was not tested there, and newer tools do
  better [read: look R65, R64; check claim 17]. A wall of repeated cubes asks
  for counting and placement [inferred: look].
- Generic prompts return franchise characters [read: look R67]. "Blocky" and
  "voxel" prompts are the words most likely to pull the founder's look
  [inferred: look, from R67, R68].
- Box-built creatures are the founder's signature [judged: look, from R33,
  R34]. Dragon Quest Builders 2, Terraria and Core Keeper put organic creatures
  in block worlds [read: look R13, R14, R18]. Veloren builds its figures from
  voxels, Hytale gives its people box heads with painted faces, and Luanti's
  default figure is a square-headed man close to the founder's: the open
  clone copies the signature [read: look R71, R69, R72; judged: look].
- Games are called the founder's clones for "superficial visual similarity",
  and one game's low-resolution pixel art "too closely resembled" the
  founder's [read: look R49].
- With the world, places and item icons in code, the plan is about 445 to 515
  pictures with redos; with them generated, about 530 to 600 [inferred: look,
  Counts].
- A stronger recoloured creature is a new enemy and gets its own picture
  [judged: binds §5 item 19, from B5.14-skin].
- For later stages: T6 draws terrain in code in every treatment. G1 and G3
  describe creatures by silhouette, not cube counts. A4 counts the plan from
  the tables [inferred: look].

**14. The colliery is spent; a bargain with the deep is not.**
- Four Dollars' Act 2 is a colliery: scrip, a union, special police, a flood,
  and a deep shift that comes up wrong. 46 lines of its story name scrip,
  colliery, flood or union [read: story R2 §3, §5; counted: story, grep of
  STORY.md].
- Of nine mine spirits read, 7 want payment or respect, 6 lead to ore or give
  it, 5 warn of danger and 4 dress as miners; the two that ask nothing are
  omens of a death [counted: story F9, scored only on what the cited sources
  say]. The bluecap's due is exact: a putter's wage, no more and no less
  [read: story R8]. At Ransom Mine a father kept a bargain to leave the
  knockers a tenth of the best ore; his son cheated them, the lode failed and
  he died a beggar [read: story R82].
- A villain who took the deep's due for himself gives every act a reason for
  things to go wrong below [judged: story F10].
- The Popol Vuh's underworld is beaten by terms, not destroyed. Xibalba's
  lords summon two brothers because their ball game overhead is noisy and
  shows "neither honor nor respect" [read: story R89]. Of the five houses of
  trial the twins pass, two are passed by giving the house a new due and one
  by a light that only looks spent [counted: story F50]. At the end
  Xibalba's offerings are cut to croton sap and worn-out pots, and it may take
  only the guilty [read: story R89].
- Noise below is the old offence. Five of ten sources that forbid noise or
  bad speech below name whistling, in Kentucky, Cornwall and Poland [counted:
  story F15]; in Poland the skarbnik punishes it, and one whistler brings the
  punishment on the whole crew [read: story R83, R84].
- The folk sources carry their own plain covers: knocking is settling timber
  or water moving loose stones; the Seven Whistlers are birds or escaping
  gas; the skarbnik's knock is answered by "set your props well" [read: story
  R79, R81, R84, R87]. In Grass Valley the tommyknocker tale covered stolen
  ore milled in cellars [read: story R80].
- Living devotions (El Tío, Saint Barbara, the mountain gods, and Xibalba's
  lords, still named in K'iche' belief and prayer) are not to be monsters or
  villains by name or likeness [read: story R89; judged: story F11]. One
  recorded origin of the knockers, as ghosts of Jews sent to the mines, is not
  to be used [judged: story F11].
- "A precious metal dug too deep wakes a demon" is the form of two works,
  Tolkien's Moria and Dwarf Fortress. The motif of a deep that holds something
  is public [inferred: story F37].
- For later stages: T2 leaves out coal labour, scrip, unions and floods, or
  counts the nouns a draft shares with STORY.md's Act 2 [inferred: story fork
  2].

**15. The genre gives places and moments, not a story, so delve writes its
story whole.**
- 2 of 12 genre games show their villain at the start. The founder's only long
  narrative text is a poem of about 1,500 words after the last boss [counted:
  story F42; read: story R64].
- Reviewers found the founder's rare-material chase and dragon fight
  "undercooked" next to building and survival [read: genre R1]. Its maker's
  first survival notes asked "Does this mode need a goal?" [read: genre R3].
  In June 2009 he floated a score or a big evil mob, and the first survival
  test scored kills and gave one life [read: genre R104, R105, R97]. Today
  half its tracked players reach 100 in-game days, and a quarter to a third
  beat the last boss [counted: genre R98, R99, achievement-site members].
- No screen of the founder's but the goals screen points to a goal, and that
  screen sets no order; the closing text returns the player to the same world
  [read: genre R76, R85, R95].
- The moments players name: the first night (in one thread read whole, 13
  of 30 first-night stories end in death and 15 hide the night out, most in
  a hole or a hut they made; the journalist who quoted it picked 12, 10 of
  them deaths), the
  first rare find, losing everything to lava (6 of 14 self-told deaths on one
  forum page; modded play), the cave that opens into a vast room, the base
  that grew [counted: genre, from R112, R19, R71; read: genre R1, R21, R22,
  R3].
- 6 of 12 genre games open with an arrival into an empty or ruined place
  [counted: story F43].
- For later stages: T2 writes a whole story with one villain and a recurring
  cast. A4 stages the named moments (near-death, greed at depth, the full pack
  carried home) as encounters [inferred: genre §7, §10].

**16. Enemies gain health by act on Spire's shape; the theme's neighbours add
fronts and kinds on top, over acts of about a dozen nights that end on the
hardest wave.**
- The base is the owner's: "Slay the Slayer enemies gain significantly in
  health over each act. The enemies here don't" [read: BRIEF 5.10]. The
  maintainer's reading: "Enemies grow by act, on Spire's shape", sized for the
  bold build [read: same]. L123's lint holds each act's median enemy health
  and damage within the reference ratio, plus or minus 20%, of the act before
  [read: owner-ledger L123]. The engine scales only Hard's elites and bosses,
  so growth by act is authored content [read: engine R30].
- Thronefall's Nordfels has 13 nights, The Last Spell's maps 7, 10 and 12
  among others that run 7 to 14, Monster Train's run 8 battles [read: siege
  R37, R41, R1; check claim 21]. Monster Train's battles grow from 4 waves to
  10 [counted: siege, R7 to R10].
- On top of health, new kinds and new fronts drive the rise: ogres from night
  9 and catapults on 13; fronts from 1 to 3 [read: siege R37, R41]. A hold
  ends on its last, hardest wave, not on a turn count [read: siege R1, R37,
  R44]. A quiet turn comes before the big wave [read: siege R1, R32].
- The genre's funnels drop most between the first night and the first boss,
  and again at the mid-game gate (Terraria 77.1% to 51.8%, then 49.6% to
  39.3%). A quarter to two-fifths of starters reach the last boss in five games
  [counted: genre, from R32, R37, R47, R57, R64]. Each figure is a share of
  that game's Steam players, all difficulties pooled; Steam does not state the
  base, which includes players who stopped early [read: genre's Steam note].
  The founder's figure is for achievement-site members only: 26% of
  first-log players on Xbox and 33% on PS4 beat its last boss, and the same
  kind of site overstates Terraria's far end by about 1.24 times, so among all
  its players it is likely near a fifth and a quarter [counted: genre R98,
  R99, R100, R32; inferred: genre §3].
- A YARD run compresses the genre's main arc 35 to 65 times [counted: genre,
  52 to 65 hours against 60 to 90 minutes]. The genre's games fall into three
  lengths: open survival and building worlds take 26 to 65 hours to their
  main end, roguelikes 21 to 29, and short dig-and-return and card games 5 to
  6.5 [counted: genre §3's table, from HowLongToBeat, R25, R101; population:
  self-selected players who log a time, read 2026-12-08].
- Fights that fix their length fix it small, and runs that state a count run
  8 to 24 fights. Balatro allows at most 4 hands a round, Into the Breach
  missions last 5 turns, Marvel Snap matches 6, and a Monster Train battle at
  least as many turns as it has waves (4 in Ring 1) [read: deck R13; siege
  R16, R53; inferred: deck R2, R64]. Balatro runs 8 to 24 rounds, Monster
  Train 8 battles, Wildfrost 9 fights, Dicey Dungeons at most 15, Slice &
  Dice 21 [counted: deck §3.4]. Fights with no turn count end on a goal
  [inferred: deck §3.4]. No source gives a spread of turns a fight as played
  [read: deck, "Not reached"].
- An arrival schedule can be data. Inscryption's opponent does not choose its
  plays: each encounter is a written turn plan, with difficulty swaps and
  random replacements [read: siege R84].
- The last fight need not be the last risk: once Dome Keeper's relic is home,
  a fallen dome still wins the run [read: craft R62].
- For later stages: A4 gives each act's enemies more health and damage on the
  reference's curve, then adds fronts and kinds; each fight gets an arrival
  schedule with a quiet turn and a last hard wave, written as a turn plan
  [inferred: siege R84]. A5 and A6 check luck gating at the genre's two drop
  points [inferred: B 5.10, L123; siege §5; genre §10].

**17. The second game's own instruction is in the ledger, one of its rows has
the wrong scope, and motion has no check.**
- B 5.16 entered the ledger at T0 as five delve rows, LN1 to LN5, dated
  2026-12-08 [counted: binds, the `scope` and `date` fields of rows.json].
  LN1 waits on T0, LN2 and LN3 on T3, LN4 on T1, each for a check not yet
  written; LN5 is held by the direction default [read: binds R]. No T1 unit
  writes `harness/checks`, so LN4 stays pending after T1 [inferred: binds R;
  this stage's split].
- LN5 is scoped to delve, but its rule and the owner's words are about Four
  Dollars' figures ("the detective game") [read: binds R LN5].
- The nearest holder of "plays differently" is still tripwire 18, the
  mechanic judged against every earlier game's glossary at T3 [read: binds D
  10].
- Motion: "Not measured in the first build"; L39 keeps paper dolls with a few
  poses [read: binds D 7.4, R L39]. The kickoff's "fully illustrated and
  animated games" (L13) gives motion an every-game basis [read: binds OL
  L13]. The client's catalog gives each enemy idle, attack and hit poses, but
  the art check's list for a game whose art table is its content asks one idle
  picture an enemy [read: engine R69, R68; binds AG].
- For later stages: the harness scopes LN5 to Four Dollars and rebinds LN4
  (asks `T1-ln5-scope`, `T1-ln4-holder`). Delve's pose list has idle, hit and
  attack from the start, and the art check counts all three (ask
  `T1-art-poses`) [judged: binds §5 items 11, 12].

**18. T1's 43 visual references set a chroma band, and they are busier than
the first game's plates.**
- DESIGN 2.2's T1 row owes "40 real references as a source list with their
  hue, chroma and edge measures" [read: DESIGN 2.2, T1 row; list 348].
- 43 references are measured: round 0's 35 again at full size, plus Hytale,
  Vintage Story, Veloren, Luanti, Paper Mario: The Thousand-Year Door,
  SteamWorld Dig 2 (Tearaway's substitute), the founder's base game and six
  photographs of paper models. 253 pictures were fetched and read, and none
  failed [counted: look; `references/references.json`]. The list is
  `references/sources.json`, written by hand, each reference with its
  pictures and its population; `references/measure_refs.py` regenerates the
  measures from it with the harness's own measure, unchanged [read: look,
  Method].
- Round 0's 35 give round 0's numbers again at its sizes, and at full size no
  dominant band changes and no red plus orange or near-black moves more than
  1 point [counted: look, `measure_refs.py compare --control`].
- Mean chroma runs 11.0 to 28.7 (p10 to p90) around a mean of 20.6; the first
  game's kept cast measured 20.8 [counted: look; read: look R11]. In the band
  where figures stand, the edge share runs 6.4% to 22.1%, mean 14.1%; the
  first game's accepted plates are at most 6.55% there, and five references
  are at or under it [counted: look; read: look R11]. A screenshot carries
  figures and an interface, so these edges bound a screen, not a plate
  [judged: look].
- Each set of references gives a hue-gate line, its mean red plus orange: all
  43, 15.7%; direction A 17.5%, B 14.2%, C 8.2%, D 18.3%, E 7.3%. The first
  game's discarded batch (62%) and its kept cast (26%) both fail every line,
  so a line from these references is stricter than the one the first game
  passed [counted: look, fork 5; read: look R11; inferred].
- Every reference figure carries its population (DESIGN 3.4): each
  reference's in `sources.json` (source, pictures, date listed, size), and
  each figure this file carries names its own [read: DESIGN 2.2, T1 row;
  `references/sources.json`; inferred: findings 7, 10, 11, 15, 16].
- Only `four-dollars.json` exists under the art check's references folder
  [read: binds RF]. T6's checks read `references/<game>.json` [read: binds §3
  T6].
- For later stages: the harness records delve's measures under the art
  check's references before T6's gate, and lets a source be a store
  screenshot (ask `T1-refs`) [inferred].

**19. The founder's screens show a price before the player spends.**
- `parity.json` holds 17 of the founder's screens, read on its wiki through
  `api.php` for Java Edition 26.3, survival at Normal, on 2026-12-08: the ten
  a survival player meets in its first hours, the three its material ladder
  reaches (enchanting, the anvil, trading), and four more (first-time hints,
  smithing, the closing text and credits, pause and statistics). Each row
  names what the player can do there, the words at rest, the need it serves,
  its sources and how it was checked [read: parity.md; genre R75 to R95].
- Three screens let the player look before spending: the recipe book shows a
  recipe red when materials are missing, the anvil shows the result and its
  cost before taking, and the enchanting table shows each offer's price and
  one of its enchantments [read: genre R80, R90, R89].
- The rows name what the player can do and the need behind it, never the
  founder's look [judged: parity.md, LN7]. They were read on the wiki, not
  seen in play, and three rows (the inventory, the crafting table, smithing)
  say the source does not state all their words at rest [read: parity.md].
- For later stages: T2 and G2 mark the 17 rows beside Spire's 15 (DESIGN
  6.6), present or absent with a reason; until a check reads a game's own
  table, they are marked by hand (ask `T1-parity`) [inferred: binds §3 T2].

## 2. The space of defining mechanics

The readers' typology of turn decisions is deck §3.1's: sequence, position,
timing, commitment, risk, building that stays, a clock, and assignment. Three
more kinds come from the theme: access (what a tool can break), light, and
gravity (what a dig does to what stands around it) [inferred: genre §9; siege
fork 7; check §3.2]. Gravity is §2.12, after the readers' combinations.
Nothing here picks one.

**The two copy checks.** A kind copies Slay the Spire's turn when "play cards
for energy against shown intents" stays the main decision and the kind is a
layer on it. A kind copies Four Dollars' symbols when a rule completes a typed
list by matching cards [inferred: deck §1; craft "Close to Four Dollars"]. A
kind built on slots whose pieces act on their neighbours is also read against
Backpack Hero, its nearest shipped model (finding 2) [inferred: deck R68,
R69].

Main-decision counts over 18 deckbuilders read: position 10, building that
stays 8, commitment 6, sequence 4, risk 3, clock 3, timing 2, assignment 2
[counted: deck §3.2, marks judged by the reader].

### 2.1 Position: where a card or figure stands

- **The decision.** Which place a play goes to, when the same card is worth
  different amounts in different places [judged: deck §3.1]. In the theme,
  digging is moving through blocks [judged: deck §4].
- **Closest games.** Monster Train's floors, Cobalt Core's alignment, Fights in
  Tight Spaces' pushes, Shogun Showdown's track, Inscryption's lanes, As We
  Descend's zones [read: deck R2, R21, R34, R36, R6, R54]. Backpack Hero's
  items, each naming its own reach, and Backpack Battles' star and diamond
  marks on a grid of 63 tiles, 12 to 14 open at the start [read: deck R69,
  R71].
- **Pitfalls.** The most crowded kind (10 of 18) [counted: deck §3.2]. Small
  decks loop and fixed bosses lack surprise in Cobalt Core [read: deck R23,
  R20]. "Too much control in the fight space" makes it too easy [read: siege
  R19].
- **Engine.** A row of spots is M; a grid is L [inferred: engine §3], with a
  new stage [read: engine R6 §A.6]. Plays today aim only at enemies [read:
  engine R55]. On nine cells a two-play turn costs about four times today's
  leaf evaluations, and the beam of 10 drops lines (finding 12).
- **Copy check.** Not ruled out. It reads as Spire's turn when energy and
  intents stay central and position is a layer [read: deck R24; inferred].

### 2.2 Building something that stays

- **The decision.** A piece placed now that works every turn after [judged:
  deck §3.1]: a wall, a torch, a furnace placed in the fight.
- **Closest games.** Monster Train's units, Isle of Arrows' tiles, Loop Hero's
  tiles, Into the Restless Ruins, Dome Keeper's dome (attacked, repaired with
  cobalt), Portal Dash's items (break after one use, return by repair),
  Thronefall [read: deck R2, R39, R46, R56; craft R28, R31, R49; siege R36].
- **Pitfalls.** The death spiral after one bad placement [read: deck R40]. A
  board that does the work makes the player passive [read: deck R46, R57]; the
  idle night [read: siege R36]; the turtle (finding 9). A combo planned from
  the start, and runs abandoned without the key piece [read: deck R4].
- **Engine.** A card that stays with triggers exists (Habits) [read: engine
  R24]. A structure with health and a target is M to L in a fight and L
  through a run. Wear alone is S to M [inferred: engine §3].
- **Copy check.** Not ruled out. A Spire power has no place and no wear; a
  built thing with a place, durability and a target differs [judged: craft].

### 2.3 Commitment: what is given up for good

- **The decision.** What to destroy or spend to get something; the hand is
  both fuel and payload [judged: deck §3.1]. In the theme, crafting that
  consumes its inputs, or crafting that arranges them.
- **Closest games.** Inscryption's sacrifice and card surgery, Vault of the
  Void's purge, Trials of Fire's willpower from discards, Dominion's Mine and
  Remodel, Caverna's ore into a weapon, Stacklands and Card Survival [read:
  deck R7, R43, R44; craft R1, R20, R41, R13, R53]. Noita's wands are crafting
  by order: between biomes, in the safe Holy Mountains, the player puts
  spells into a wand, and where each sits decides what it does (§2.7) [read:
  added A4, A5].
- **Pitfalls.** The typed recipe (finding 1). A slow upgrade of one card loses
  to a power that changes every turn: late in a game Mine "is little more than
  a Copper" [read: craft R2]. Two decks punish the weaker [read: deck R42].
  Sorting cards by hand stays fiddly on a screen [read: craft R17].
- **Engine.** Making a card in a fight is S; changing one in a fight is M;
  crafting between fights is M, a new screen [inferred: engine §3]. The op
  exists but is not allowed on cards today [read: engine R14]. The choice sits
  outside the search's tree [read: engine R40].
- **Copy check.** The typed-list form is ruled out. Sacrifice, quantity,
  geometry and order forms are not [inferred: craft table; §2.7].

### 2.4 Risk at depth: dig on, or bank

- **The decision.** Push one more for a richer find, or stop and keep it. Dome
  Keeper's pitch: "do you risk delving deeper into the mine? Or return to
  base" [read: genre R59].
- **Closest games.** Dome Keeper's carry slowdown, Clank's noise bag, Deep Sea
  Adventure's shared air, Incan Gold, Quacks, Mystic Vale's push, Inscryption's
  campfire, Loop Hero's retreat [read: craft R32, R3, R25, R27, R5, R8, R19,
  R33].
- **Pitfalls.** Solved early when the live window is narrow or a coin flip;
  Incan Gold's window is wide (finding 10). Luck gating is a common review
  complaint (3 of 13) [counted: deck §3.3], and L134 forbids it [read: binds
  §1.3]. L62 limits the bill.
- **Engine.** Depth as a dial set before a fight is M [inferred: engine §3];
  it generalises souring and a split lead's route [read: engine R30, R10]. A
  random push in a fight adds chance plays valued on 3 samples [read: engine
  R40]. A carried stock is M [inferred: engine §3].
- **Copy check.** Not ruled out [judged: craft table]. Thinly used: 3 of 18
  [counted: deck §3.2].

### 2.5 Clock: spending a fixed budget of time

- **The decision.** How to use a set budget of turns or plays before a threat
  lands [judged: deck §3.1]: nights, a torch's fuel, hunger.
- **Closest games.** Dome Keeper and Drill Core (dig until the wave), Stacklands'
  moons, Balatro's four hands, Loop Hero's boss meter, The Last Spell,
  Thronefall [read: deck R50, R51, R52, R14, R45; siege R39, R36]. Don't
  Starve's hound attacks: a random interval, a growl heard at least twice
  before, packs that grow with days survived [read: added A7]. Spelunky's
  ghost, which comes for whoever stays too long on a level [read: added A3].
- **Pitfalls.** L75 (finding 6). Dome Keeper's own default shows no countdown
  bar until one is bought [read: craft R64, R65]. Dig-then-defend grows
  predictable and repetitive [read: deck R50, R51; craft R29]. One critic
  found mining and defence competing for attention [read: craft R28].
- **Engine.** As Scene content, S. A phase that changes rules, M. Waves on a
  schedule, S; a schedule made by rule, S to M [inferred: engine §3]. The leaf
  needs "turns until the phase turns" [read: engine R41].
- **Copy check.** Neither reference turn [judged]. Its countdown forms fail the
  no-clock default unless the theme changes it with a reason [inferred: binds
  D 1.5]. The hound form, an arrival around a time with a tell, passes it
  (finding 6).

### 2.6 Timing: when a thing acts against when enemies act

- **The decision.** Trading tempo, not energy [judged: deck §3.1]: night
  creatures that act on counters.
- **Closest games.** Wildfrost: every unit counts down and acts at zero, one
  card a turn, Snow freezes a counter [read: deck R16, R17; siege R55].
- **Pitfalls.** Luck sometimes plays too large a role, and variety runs thin
  [read: deck R15, R19]. Snow is "hugely valuable for stalling" [read: siege
  R55]. A shown per-unit countdown fails L75 as written [inferred].
- **Engine.** Not costed in engine-costs. The nearest parts are intents shown
  a turn ahead and the Scene's cycle [read: engine R13; inferred].
- **Copy check.** Neither reference turn; the countdown display meets the
  no-clock default [inferred].

### 2.7 Sequence: the order actions resolve

- **The decision.** Order more than which card [judged: deck §3.1]; a recipe
  has steps [judged: deck §4]. In the theme, a tool built by arranging its
  parts, where each part changes the next.
- **Closest games.** Shogun Showdown's queue of up to three tiles on a track of
  5 to 9 spaces; Cobalt Core; Fights in Tight Spaces [read: deck R35, R36;
  deck §3.2]. Noita's wands: "At its heart, Noita's wand-building system is a
  card game" [read: added A6]. A wand holds its spells in a deck in the order
  the player set; a cast draws from the top, a modifier such as Damage Plus
  draws the next spell and changes it, and Double Spell casts the two after
  it [read: added A6, A4]. A wand that shuffles loses that order, and "No is
  preferable in almost all circumstances" [read: added A5]. Wands are edited
  only in the safe places between biomes [read: added A4, A5].
- **Pitfalls.** It can feel rhythm-like [read: deck R35]. Typed inputs produced
  in a set order is Four Dollars' case [inferred: deck §1]. Noita's system has
  "many unexpected synergies" and pays off "once they have a deep
  understanding of it" [read: added A4]: a depth that may not fit a short run
  [judged].
- **Engine.** Not costed in engine-costs. A queue would be module state behind
  X4 [inferred: engine §3]. An ordered build between fights is the crafting
  screen's M plus an order the fight reads; the pile already keeps order, so a
  fixed draw order is a module rule, not a new pile [inferred: engine §3, R21].
- **Copy check.** Ordered typed recipes are ruled out. An ordered queue of
  actions in space is not, and neither is an ordered build where each piece
  changes the next: no step fills by matching a type [inferred: finding 1].

### 2.8 Assignment: which value goes into which slot

- **The decision.** The resource has a shape, not only a count [judged: deck
  §3.1]: workers or materials to stations.
- **Closest games.** Dicey Dungeons (dice into slots that take odd, even, high
  or low), Slice & Dice, Drill Core's crew, Orléans' places [read: deck R25,
  R27, R51; craft R7].
- **Pitfalls.** Dicey's bosses offer little challenge [read: deck R26]. Drill
  Core's players lack direct control [read: deck R51]. Orléans' places are
  typed slots filled over rounds, the Four Dollars shape [inferred: craft].
- **Engine.** A resource gathered in a fight is S to M [inferred: engine §3].
  A card cost in ore touches play checks, cost text and the card face, since a
  cost is one number of energy today [read: engine R13].
- **Copy check.** Slots that demand named kinds over turns fall. Slots that
  constrain by value and fill at once sit near the line; tripwire 18 decides
  [inferred].

### 2.9 Access: what a tool can break, and what can be reached

- **The decision.** Which block, wall or armour this tool breaks, and what can
  be reached from where you stand [inferred: genre §4, §9; craft F17].
- **Closest games.** The founder's mining levels, Terraria's pickaxe power (35
  to 225, with an ore minimum each), Core Keeper's walls too tough to mine,
  and a dig cube where only exposed blocks may be taken (its exact rule is
  Ravensburger's) [read: genre R7, R30, R36; craft R42]. Dome Keeper's tiles
  harden with depth and pattern, and any tile can be damaged, slowly: a soft
  gate, though bedrock yields to one tool only. The licensed role-playing
  game's gates are hard: key items and the diamond pickaxe [read: craft R62,
  R58]. In the Deep Rock Galactic board game one pickaxe
  roll gives hits for a mineral, a wall, a stalagmite, a token or 1 damage, in
  any mix, within a turn of 3 actions: a turn-game precedent for digging in
  the fight [read: craft R66; inferred].
- **Pitfalls.** Gates that change no path when switched off do no job
  [inferred: genre F7]. One reviewer of the cube game found "no actual mining
  and no actual crafting"; another found the mining felt like the video game
  [read: craft R43, R44]. Portal Dash's reviewer feared every game runs the
  same arc [read: craft R50].
- **Engine.** Tool wear is S to M. A dig grid in the fight is L as a grid, M
  as a row [inferred: engine §3]. Tier gates on enemies are not costed
  [inferred].
- **Copy check.** Access by geometry has no checklist and does not fall
  [judged: craft table].

### 2.10 Light: what is lit is known, or safe, or spent for reward

- **The decision.** Where to spend on light, when darkness hides threats or
  makes them [inferred: genre F3; siege fork 7]. In the founder, hostile
  creatures need complete darkness and a torch stops them within its light
  [read: genre R6, R11; siege R72]. A second form: how far to let the light
  run down, when darkness pays more and costs more (finding 10) [inferred:
  added A1].
- **Closest games.** Don't Starve's darkness that attacks, Vintage Story's
  stability, SteamWorld Dig's coal for light, Core Keeper's lightless start
  [read: genre R54, R43, R55, R36]. Darkest Dungeon's light meter: a turn-based
  party game where light from 100 down to 0 raises loot, critical hits,
  stress, enemy accuracy and damage, and the chance of surprise, band by band
  [read: added A1]. The deckbuilder typology has no such kind [read: deck
  §3.1].
- **Pitfalls.** Hidden intents go against the telegraph defaults: intents
  shown (L8), arrivals that show intent first (L117), patterns on hover
  (B5.15) [read: binds §1.1, §2a]. Light as a risk dial hides nothing, so it
  keeps those defaults [inferred: added A1]. Dread from sound in the dark does
  not carry to a card screen [judged: genre §9].
- **Engine.** Hiding intents exists already. A static `hideIntents` is read by
  the observation, the forecast, the public sample, the plan and the run
  policy, and the first game ships a boss relic that uses it: "Gain 1 more
  energy each turn. You cannot see enemy intents." [read: engine R14, R26,
  R25, R44; added A14 to A17, A20]. Hiding every intent is content, S;
  hiding an unlit enemy's only extends the same path per enemy, S to M
  [inferred: check §3.4]. Light run down for reward is a resource with
  statics by band, S to M (§2.8's row) [inferred: engine §3]. Night as a
  picture grade exists [read: engine R13].
- **Copy check.** Not ruled out. Hiding intents changes a default, logged; the
  first game's relic shows the chassis already does it [inferred: added A16].

### 2.11 Combinations the readers proposed

- **siege.** Commit cards to places before a threat that shows where and when
  it lands (position, building that stays, waves) [judged: siege §5].
- **craft.** (a) Dig a shown grid in the fight, access by exposure. (b) Push
  deeper card by card, with crafting that moves the odds. (c) Build things into
  the fight that persist, wear, act and can be hit. (d) Noise billed later as
  arrivals, as the risk module. (e) Carry weight against the way back
  [inferred: craft, later stages].
- **deck.** A built piece that scales with what is next to it, times a deck
  that feeds it, as the growth shape [inferred: deck §5, from R4, R31, R46].
- **genre.** The first night as a fight where more arrive and a shelter or
  light made during it pays off; a starter of bare-hand cards crafted into
  tools [judged: genre §9, F9].
- **story** (hints, not mechanics). Deadwork against productive work, damps
  building up, the canary's silence as a warning, an exact payment like the
  bluecap's wage, a descent that takes something at each gate [judged: story
  §12].

### 2.12 Gravity and collapse: what a dig does to what stands around it

- **The decision.** Which block to take when taking it moves others: a roof
  that comes in, a stone that falls on whoever is below, a cut that floods
  [inferred: check §3.2]. §2.9's access is what a tool may break and §2.1's
  position is where a card goes; neither is what a dig does to its neighbours
  [inferred]. The story reader already names "the roof came in" as a reason
  for a fight and "pillars robbed, roof let down" as an act [read: story §9,
  "A reason every fight happens"; story §10, frame B, Act 2].
- **Closest games.** Boulder Dash: boulders "remain fixed until the dirt
  beneath them is removed, then they fall and become a hazard", and its
  puzzles are built on how objects interact [read: added A8]. Dig Dug: a rock
  falls a moment after the tile beneath it is dug and the digger moves away,
  crushes what is below, the digger included, and scores more for more
  enemies crushed at once [read: added A9]. Noita: every pixel is simulated;
  wood burns to smoke, lava and water make rock [read: added A4]. The junior
  tabletop game: blocks knocked off the cube into the lava are lost [read:
  added A10]. Those four are real time or physical. Turn games with falls:
  Snakebird's birds move on a grid "with gravity along the y-axis"; Jelly no
  Puzzle's jellies fall off ledges and merge by colour; Baba Is You's FALL
  moves an object down "instantly" until it lands, one object at a time,
  after all movement and again after status changes; Puzzle Quest is a
  turn-based fight on a grid where "all tiles above them fall" and new tiles
  appear at random [read: craft R69, R70, R67, R68, R71].
- **Pitfalls.** A fall reads as the player's own result when it resolves
  inside the move that caused it, in a stated order, with nothing random, as
  in the three puzzles [inferred: craft F24 to F27]. A falling stack lands in
  update order, so an engine needs a stated order [read: craft R67]. A random
  refill on a shared board can hand the other side a match and an extra turn
  (Puzzle Quest) [inferred: craft R71]. In a fight a fall must be shown
  before it lands, as intents and arrivals are (L8, L117) [inferred: binds
  §1.1, §2a]. A dexterity bill does not carry to a screen [judged].
- **Engine.** Not costed in engine-costs. It needs places with something
  above or beside: on a grid, L; on a row, M, with a "falls on" selector
  [judged: check §4 item 14; inferred: engine §3].
- **Copy check.** Neither reference turn: no energy against intents as the main
  choice, and no step filled by a type [inferred: finding 1, §2 copy
  checks].

## 3. What binds, on one page

From `what-binds.md` unless marked.

- **Counts.** 202 ledger rows at the trunk's head `90876505`: 116 hold for
  every game, 81 are Four Dollars' and 5 are delve's (LN1 to LN5). Of the 116,
  7 are held by a registered check, 8 by graph edges, 27 by defaults in
  place, 5 by stop-page parts, 11 by prose or nothing, and 58 wait on units
  not built. 61 of the 81 Four Dollars rows reach delve as defaults, checks
  or a clause for a new game in their own holder (L130); 20 stay [counted:
  binds findings 1, 2]. `yard ledger check` passes at that head and writes
  nothing [read: binds LCK].
- **Held today on any game.** Gates: intents a glyph and a number, statuses a
  chip under the owner (L74); a pending choice never hides the hand (L100); no
  control clipped (L140); resizing never pops (B5.13); 30 words at rest on a
  fight screen. Art bands: hue spread, vibrancy and busyness. Graph edges:
  T0>T1, T1>T2, T2>T3, T6>T3, T3>T4, T5>A1, A4>A6, A4>G3 [read: binds §1, §3].
- **Owner rulings for every game, binding though not yet enforced.** Health
  persists, and one unlucky fight does not end a healthy run (L7). Text says
  what the game does and what is true now (L52, L102). Several complementary
  growth systems (L9). A spike in every deck with no narrow condition (L124);
  no cap kept only for safety (L125); scaling from systems that multiply
  (L122, read as every game). Enemies grow by act on Spire's shape: they gain
  health each act, sized for the bold build (L123, B 5.10). Tune on Hard
  against optimal play; Hard at its best wins about 25%; Regular is derived
  from Hard (L131, L53, L132). Snowballing stays, and luck does not gate: a
  strong deck earns more risk and more power (B 5.11, which decides L133;
  L134). Skill pays (L49). An act is judged by the build that leaves it; the
  risky route pays (L67, L69). The story outline and the picked style exist
  before the mechanic (L13). Every enemy and person has a picture of its own;
  pieces read as intended in any combination (B5.14). A boss offers rares; the
  rare chance rises until one is seen; rarity shows on every face (B5.14). A
  manual and wiki with exact mechanics and no strategy (L51). Three default
  stops (L137). Images on the owner's ChatGPT plan; paper dolls with a few
  poses (L37, L39). Death restarts the run (L42) [read: binds §1, §2a; BRIEF
  5.10, 5.11].
- **From B 5.14, binding any YARD game by this stage's brief.** A written
  story with one villain and a recurring cast with wants and voices.
  Cutscenes between acts that close one act and open the next, with a full or
  near-full heal and no forced fight after a boss. An optional step always
  pays something small, and no text says a thing has no effect [read: BRIEF
  5.14; binds TB, list 388]. DESIGN 6.2 still lists the villain, the cast, the
  cutscenes and the paying step as defaults of method a theme may drop, and
  its default 10 allows "a step that does nothing and does not say so"; that
  contradicts B 5.14, where the owner said "I'd like it if you had a small
  benefit from all of them" [read: DESIGN 6.2; BRIEF 5.14; check §3.3]. The
  owner called a step left to the player an aesthetic choice, and an
  objective something that must pay [inferred: from BRIEF 5.14].
- **Defaults a theme may change with a reason,** logged under "Decided in your
  seat" [read: binds D 6.3]. A card reward of 3 or 4 (L6). Offers exceed what a
  run can take (L22, a gate). Upgrade, heal and shop are scarce, four an act
  first tried (L24). No timer (L75). Lingering earns nothing (L76). The scene
  makes sense (L78). An arrival shows its intent and acts a turn later (L117).
  Any card shows its upgraded face on a peek (L118). A scarce action can be
  opened and left (L119). A run opens with an introduction (L109). A
  collectible that makes the path the right one. Sound synthesized, music CC0
  (L47). Two builds, `base` and `bold-1` [read: binds §2a].
- **Stays with Four Dollars.** The noir premise (L16), the symbol mechanic and
  dual-use cards (L18, L41), lead hints (L20), breadth-breaking relics (L21),
  the drinking table (L72), the turn-five example (L75-turn), cracking as the
  easier way (L115), the Grit card and the owner's deck as tests of the
  harness (L120, L130), the act beats and the flood [read: binds §2b].
- **Each theme stage's hand-over** [read: binds §3]. T2: `story.ts`, gated on
  6.2's five story rules, all 15 parity screens marked (and the founder's 17,
  finding 19), no contradicted owner row. T6: three or four style packets as
  composed screens, gated on 7.3's art checks with treatments that differ in
  dominant hue; needs `references/delve.json`. T3: `plan.ts` (the mechanic,
  promises, forks, growth systems, risk resource, statuses, archetype tags, `secondWay`), gated
  on the contract fitting, growth systems, and a risk module that writes none
  of the defining state and bills later; tripwire 18 compares glossaries. T4:
  the module and a 25-card probe pack in text. T5: each fork settled or kept
  as a named variant, by a measure that is never win rate, at most two open.
  T7: one encounter in the browser, 7.4's screen checks. T8: stop 1's page.
- **Not built, and delve needs it** [read: binds §3; engine §4]. The contract
  (X4), words and statuses as data (X3), the game check (E3), the client
  shell (X5), model players with tools (Q6), the go line (Q4b), the play copy
  (N4b), D1's content checks, Z1 and Z2's balance bands. Q4a is built on no
  branch, and no ledger row waits on it [read: engine §4]. X1 (a game
  argument), Y1 (`yard new`) and D2's story checks are merged [read: binds
  WN; engine R66].
- **Readings of the conflicts** [judged: binds §5, as corrected by check
  §3.3]. One villain, a recurring cast, cutscenes at the seams and a paying
  optional step bind delve; the conflict with DESIGN 6.2 is DESIGN's to fix.
  Rarity shown is a gate. At least two growth systems, a third
  advisory. `plan.ts` lists growth systems and damage channels apart. Systems
  that multiply hold for every game. No clock: both variants, the owner picks.
  The busyness anchor comes from the genre's measured references until the
  owner accepts a delve screen. The named style is the block-world genre's
  look measured across games, no one game's textures. Keep 30 words. The 25%
  floor binds; Hard's centre waits for a person's verdict. Intake adds rows
  for B 5.16. Motion is "not judged" until measured. The genre premise binds
  every game. Delve does the rehearsal's job first. Act 1 waits on Q4b. An
  enemy that plays cards still shows a glyph and a number. Delve uses its own
  words and the wiki maps the familiar ones. A stronger recolour is a new
  enemy. Counts are re-derived from delve's run layer.

## 4. Story frames and look directions

### 4.1 Four story frames

From story §10; every line is the story reader's [judged], with sources there.

- **A. Warm: "The Quiet Seam."** A mountain village gets through its first
  hard winter and makes things right with the deep, where the knockers have
  stopped knocking. The villain is the jolly innkeeper at the shaft head who
  takes the miners' offerings "down for them" and keeps them; acts are the
  claim, the old workings, a midnight mass at the bottom. Collectible: dues
  (bread, tallow, a coin, a song); flagged risk: the inn-and-offerings debt
  echoes the Ragman's book.
- **B. Eerie: "The Board."** A mining town's check board still holds the brass
  tags of a shift that never came up, and on the first night one is gone. The
  villain is the Deputy who signed that district safe the morning it fell;
  acts are the shallow workings, the goaf, the district. Collectible: the lost
  men's checks; flagged risk: a deep shift that comes up wrong echoes Four
  Dollars' Act 2, so it leaves out coal, water and a company.
- **C. Comic: "Deadwork."** The player is a made worker; the Maker shaped
  workers from clay so he would never dig. Each boss is one of his remedies in
  Atrahasis' order: a pest, a drought, starting over. Collectible: grievances
  of made things; flagged risk: a comic tone in a game whose fights must hurt.
- **D. Grand: "The Roots of the Earth."** This world is the third one made;
  the two before were judged and buried below it. The Warden of the Gates
  opens the gates downward; the bosses are gatekeepers he wakes. Collectible:
  core samples set in order of depth, so any three or four read as intended.

Two structures from other readers. Three places (the surface and first
nights, the deep and the rare metal, a worse place and the last boss) map one
to one onto the founder's three worlds, so places, names and the villain's
reason must be delve's own [judged: genre §10]. One held place an act, the
villain whoever sends the nights, each boss the place's last night [judged:
siege §5].

**What chooses.** The owner at the theme stop, from one painted panel and a
ten-line pitch a frame. Before that, T2's judges score each frame against
DESIGN 6.2's story gates [judged: story fork 1]. A count of nouns shared with
STORY.md's Act 2 decides whether coal stays [judged: story fork 2]. Rule 4's
graph check rules out a force as villain; rule 6's dealing simulation tests the
collectible [judged: story forks 3, 4].

### 4.2 Five look directions

From look's five directions; the hue figures are targets, not measures
[judged: look].

- **A. Painted tabletop.** Sea-glass teal and cyan lead on lilac-grey stone
  and sage, no raw wood, under soft overcast light, with blur at the frame's
  edges in code. Creatures are painted wooden toys (pegs, turned heads), not
  box-built; intents are tokens on stands, statuses stacks of discs. Easy to
  produce [judged: look].
- **B. Prussian print.** Prussian blue and azure on cool white paper, no cast
  light, one deep-indigo keyline and eight or nine inks. Bold flat organic
  creatures; blank cartouches and square stamps for intents. Easiest to hold
  one palette; prints invite writing in cartouches [judged: look; read: look
  R6].
- **C. Cold-glow deep.** Violet and azure lead, with lime and cyan from
  glowing ore and fungus and no flame; darks are indigo and plum, never
  near-black. Fungal and crystalline creatures; glowing linework frames.
  Middling: its references are 53% to 73% near-black, and dark subjects fail
  [counted: look; read: look R7].
- **D. Folded paper at noon.** Leaf and sage green with sky blue under hard
  noon sun; creases and tabs instead of outlines. Folded paper creatures; cards
  as cut slips, intents as flags on pins. Middling: folds are counted structure
  across poses, and paper invites printed words [inferred: look].
- **E. The cross-section.** The screen is a vertical slice whose ground colour
  changes by act: green and azure on the surface, teal and cyan in the caves,
  violet and magenta in the deep. It is a staging idea as much as a palette
  and can carry A, B or D. The world is cheap in code; the deep acts share C's
  dark risk [judged: look].

The look reader ranks B and A first, E next, D and C last for 300 to 500
pictures [judged: look]. Each direction's own references give it a
hue-gate line (finding 18); the woodblock prints are the busiest set measured,
31% and 33% edges in the figure band, so B keeps its lines on figures and the
edges of things, not on the ground [counted: look; inferred: look]. D's
references now include six photographs of paper models [read: look R76].
The story reader's subject colours (malachite green, firedamp blue, cobalt
blue, canary yellow, gossan red, brass) lean cool except the last three
[read: story §12; inferred].

**What chooses.** T6's hue check, with treatments that differ in dominant hue;
a blind panel; a looker asked "which existing game does this look like?" with
the founder's two spin-offs as positive controls; the picture count at A4; the
owner at stop 1 [judged: look forks 1 to 4]. Staging waits on T3 saying
whether position matters in a fight [judged: look fork 1].

## 5. Where readers disagree

Each item says who holds what and what would settle it.

- **D1. How far the no-clock rule reaches.** story and craft treat it as
  binding on delve: nights arrive as people in the room, never a countdown
  [read: story F46; craft finding 6]. genre says a day count on the map is not
  covered by the row [judged: genre F4]. deck calls it open [judged: deck fork
  3] and lists the clock as natural to the theme [judged: deck §4]. binds and
  engine read it as a default a theme may change with a reason, with both
  variants kept [read: binds D 1.5; engine R3 §6.3]. *Settles it:* DESIGN 1.5's
  rule (both variants built and logged), the ledger check of T3's draft
  against L75, and the owner at stop 1.
- **D2. Three growth systems: gate or advisory.** engine treats "three or
  more" as T3's gate [read: engine §6, from R5 L9]; deck and craft plan for
  three [read: deck §5; craft, later stages]. binds finds the target
  classed `invented`, the registry refusing a gate on it, and the owner's word
  "a couple" [read: binds T, REG, H2]. *Settles it:* the target's class in
  `targets.ts` when T3's gate runs. If it is still invented, two is the floor
  and the third is advisory.
- **D3. Which run layer is cheap enough and new enough.** engine: the lead
  board can carry a new world under new words, and a depth map behind an
  interface is L [read: engine R6, R7]. binds: kept, the board reads as a
  reskin [judged: binds §4]. deck: Spire's map, relics and ladder carry the
  Spire comparison by themselves [read: deck R4]. *Settles it:* T2's world,
  then T5's measure of whether the choice of place changes a one-archetype
  deck's route (L23) and whether offers exceed what can be taken (L22); the
  owner at stop 1 if both are built.
- **D4. Crafting in the hand.** genre judges "crafting as deckbuilding" to carry
  well and offers crafting in a fight and bare hands crafted into tools
  [judged: genre §9, F6, F9]. craft and deck find a recipe filled by typed
  inputs is Four Dollars' symbols [inferred: craft; deck §4]. *Settles it:*
  tripwire 18's question "does any rule complete a typed list?", and craft's
  probe count of craft choices with one plainly best answer.
- **D5. What a lost fight or retreat takes.** genre offers nothing, a share, or
  all of the carried pack [judged: genre F2]. craft finds that taking the haul
  fails L62 when the haul is progress on the defining mechanic [inferred:
  craft]. L7 and L134 also stand against losing a healthy run to one fight
  [read: binds §1]. *Settles it:* L62's lint at T3, once T3 says whether the
  haul is defining state.
- **D6. Darkness that hides intents.** genre proposes showing only the lit
  intents [judged: genre §9, F3]. The defaults show intents (L8), show an
  arrival's intent first (L117) and show every pattern on hover (B5.15) [read:
  binds §1.1, §2a]. The chassis already hides every intent under a static the
  first game's boss relic uses [read: added A16, A17]. A third form keeps
  intents shown: light run down for more loot and more danger, as in Darkest
  Dungeon [read: added A1; inferred: §2.10]. *Settles it:* T3 changes L8 with
  a reason or does not; genre F3's probe (light bought when unlit intents
  threaten lethal damage against when they do not); for the dial form, the
  share of fights where the light level chosen moves with the deck's
  strength; first-timers reading a dark intent by eye.
- **D7. How rarity shows.** genre offers rarity by material (stone, metal, gem)
  [judged: genre F8]. look asks for a frame colour or ladder clear of the
  founder's ore colours [judged: look]. The owner said "there are conventions,
  like a card border or however Slay the Spire does it. But a card border is
  like the Magic way. It should be pretty obvious"; "a convention players
  know" is the maintainer's reading of it [read: BRIEF 5.14; list 346].
  *Settles it:* look fork 9's test: a first-look reader orders three cards by
  rarity with no words.
- **D8. Whether the tool ladder is generic.** genre lists the tiers (wood,
  stone, copper, iron, gold, gems, a late metal) as ours to use, with only the
  late metal's name and the cyan gem's look owned [judged: genre §8]. craft,
  engine and look name the ladder wood, stone, iron, gold, diamond, late metal
  in that order, with its colours, as the founder's signature [judged: craft,
  engine, look]. *Settles it:* T2's naming pass and A3's pool, with the
  "which game is this" looker on a row of tool cards.
- **D9. Undead night creatures.** genre: a walking corpse, a bone archer and a
  big spider are folklore and fantasy stock, and only each game's look is
  owned [judged: genre §8]. siege lists zombie and skeleton as the founder's
  night mobs, to replace with our own [judged: siege]. *Settles it:* the naming
  pass (story fork 6) and the T6 looker on each such creature.
- **D10. A home at the centre restored by relics.** genre: generic as a
  structure; only Core Keeper's speaking Core and its names are owned [judged:
  genre §8]. story: no core-at-the-start [judged: story]. *Settles it:* T2's
  judges, with the structure compared against Core Keeper's in the glossary
  check.
- **D11. A creature that bursts.** genre, deck and engine allow one with its
  own look and tell [judged]. story says no sneaking exploder [judged]. The two
  agree once the burster shows a tell: the silent stalker is the signature
  [judged: genre §8]. Intents are telegraphed by default anyway (L8) [read:
  binds §1.1].
- **Measured differently, not a disagreement.** siege counts end states of a
  whole turn: 376 with no board [counted: siege §4.2]. engine counts plays at
  depth 1 [inferred: engine §3]. The search's cap counts expansions, not end
  states, and a beam of 10 expands at most ten nodes a depth, so a turn of two
  or three plays uses 11 to 21 of the 120 [read: engine R40; counted: 1 + 10,
  1 + 10 + 10]. Neither count meets the cap; both measure how many lines the
  beam must drop (finding 12) [inferred: check §3.4].

## 6. What the findings mean for the later stages

- **T0, intake.** Done: delve's instruction is in the ledger as LN1 to LN5.
  The harness scopes LN5 to Four Dollars and rebinds LN4 (asks
  `T1-ln5-scope`, `T1-ln4-holder`) [inferred: finding 17].
- **T2, story, cast and world.** Write the story whole, with one villain, a
  recurring cast, cutscenes at the seams, an optional step that always pays,
  and a reason for every fight [inferred: findings 14, 15; §3, B 5.14].
  Choose the run layer, a descent, a world outward from a centre or three
  places, and say why it is neither a reskinned lead board nor Spire's map
  [inferred: finding 4]. Name materials and lights other than raw wood,
  earth and flame [inferred: finding 7]. Keep the colliery out or count its
  overlap [inferred: finding 14]. A deep beaten by terms, and noise above as
  the offence, are open to it [inferred: finding 14]. Mark all 15 parity
  screens, the map and consumables included [read: binds §3], and the
  founder's 17 beside them [inferred: finding 19]. The story checks need a
  row for delve before the gate (ask `T1-story-table`) [inferred: finding 5].
- **T6, style.** Read each treatment against the 43 measured references and
  its direction's own line; the harness records them as the art check's
  `references/delve.json` (ask `T1-refs`) [inferred: finding 18]. Draw the
  world in code; organic or non-box creatures; treatments read against their
  own references; a "which game is this" looker [inferred: findings 7, 13].
  Each figure gets idle, attack and hit poses (ask `T1-art-poses`)
  [inferred: finding 17].
- **T3, mechanic.** Name the scarce thing [inferred: finding 2]. Run the two
  copy checks of section 2, and read a slot-and-neighbour draft against
  Backpack Hero too [inferred: findings 1, 2]. Carry engine sizes beside each
  draft [inferred: finding 3]. Build X4 here [inferred: finding 5]. Draft both
  night variants; the hound form (an arrival around a time, with a tell)
  passes L75 as written [inferred: finding 6]. If depth or light is the risk,
  bill later and never take defining progress; a seam's noise that raises
  what comes is the shape that passes [inferred: finding 10]. Pick the board
  within four lanes or about twelve slots, and measure what beam 10 drops on
  it with `engine/probe-search.ts --wide 50` on each throwaway draft
  [inferred: finding 12].
- **T4.** X3's tables first, or the text game prints the first game's words
  [inferred: finding 5].
- **T5, probes.** Each fork in section 7 has its measure, none a win rate. Add
  the death-spiral reading and the share of close push choices [inferred:
  findings 8, 10].
- **A3 to A6.** The ladder as archetype axes and spike, its top step an
  upgrade behind the worse place [inferred: finding 11]. Each turtle answered
  by an enemy kind or a pursuer that comes for whoever lingers [inferred:
  finding 9]. Enemies gain health and damage by act on the reference's curve
  (L123), with fronts and kinds added on top; acts of about a dozen fights,
  each ending on its hardest wave, with arrival schedules written as turn
  plans; luck gating checked at the genre's drop points [inferred: finding
  16]. The art plan counted from the tables [inferred: finding 13].

## 7. Forks left open

Each with what would settle it and the stage that owns it. No measure is a
win rate. The parentheses name the reader and its fork number; "added" marks
what the reading after the check changed. The readers' later reading is folded
into the rows it changed. Every row is [judged: the readers'
forks and mine; the sources are in each reader's fork list and in sections 1
and 2].

| # | Fork | Options | Settled by | Owner |
|---|---|---|---|---|
| K1 | Run layer (genre F1; binds 1; engine; added) | Lead board renamed; branching map; one descent through layers (SteamWorld Dig, Spelunky, Noita); a world outward from a centre (Core Keeper, Valheim); three places | T2's world and the map lines of both parity tables (the founder's map is an item crafted and filled by walking, the surface only); T5 measures whether place choice changes a one-archetype deck's route (L23) and offers exceed what can be taken (L22), and how often depth changes the pilot's next node pick; owner at stop 1 if both built | T2, then T5 |
| K2 | Tone and frame (story 1) | Warm, eerie, comic, grand | One painted panel and a ten-line pitch a frame at the theme stop; T2 judges against DESIGN 6.2 | T2, stop 1 |
| K3 | The mine's material (story 2) | Coal; hard rock, salt, clay | Nouns a draft shares with STORY.md's Act 2 | T2 |
| K4 | Who the villain is (story 3; binds 9) | A person; a force that a person serves and speaks for. One villain and a recurring cast are bound (B 5.14), not options | Rule 4's graph check: every boss has an edge to the villain, so a bare force with no edges fails | T2 |
| K5 | The collectible (story 4) | Checks, dues, strata samples, grievances | Rule 6's dealing simulation; the finale names kinds, not sources | T2 |
| K6 | Descent or emergence (story 5) | Down; up through worlds | Descent stands unless T2 argues otherwise in writing | T2 |
| K7 | Folklore names (story 6) | Folk names; invented names | Each name searched in the genre games' wikis and beyond them (novels, series, other games), dropped if a signature there; a translator's English wording counts as the translator's | T2 |
| K8 | Consumables (binds 4) | A system; the risk resource; absent with a reason | T2's parity line; T3's plan; A5 lab value against a relic | T2, T3 |
| K9 | What decides a turn (binds 3; deck 1) | Place; time; another kind of section 2 | Three T3 drafts state the decision in one sentence; tripwire 18; T5 counts distinct good options a turn and whether the best line differs from energy against intents; model players' reports counted; A5 ablation of the board | T3, T5 |
| K10 | Where digging happens (craft 1; deck 5) | In the fight; between fights; both; in the fight as one use of an action's hits, split between digging and fighting (the Deep Rock Galactic board game) | T5 share of turns whose best play depends on the dig state; in-fight digging must multiply with damage | T3, T5 |
| K11 | Crafting (craft 2; genre F6; deck 4; added) | In the fight or between; consumes geometry, quantity, a card, or risk; or arranges parts in an order where each changes the next (Noita's wands) | Tripwire 18 typed-list check; count of craft choices with one plainly best answer; combine rate moves with enemy state; turn time; for the ordered form, the share of builds whose best order differs from a naive one; A2 test that the pilot crafts when plainly right; the deck lab needs a usage mask and a finding kind for a module's own use of a card (placing, crafting) before A2 can test it | T3, T5, A2 |
| K12 | What stays and for how long (craft 3; deck 2; genre F5; engine) | Layers on cards; structures in the fight; a placed kit; for a fight, a run, or until destroyed | Share of things built at turn t that change the result at t+3; death-spiral rate; fight length and share won by walling in; first-look reader on one frame each | T3, T5 |
| K13 | Board shape (siege 3; engine) | None; a row; a row that starts small and grows (the bench; Monster Train's capacity, grown as a reward, is the nearest shipped model); up to ~12 slots; a grid | `engine/probe-search.ts --wide 50 --game <draft>` on draft cards: plays a turn, leaf evaluations a decision, decision time, and the share of turns where beam 10's best line is worse than beam 50's (the first game's baseline: 8.8%, 3.5% with no chance play; median 47 leaves; median 5.8 ms); 1024x768 fixture against 30 words; whether the side-view stage stays | T3, T7 |
| K14 | Night and the clock (genre F4; siege 1; deck 3; binds 2; story 7) | Arrivals in a fight; day and night nodes on the map; both; a visible cycle | Both variants built and logged; T5 share of fights where night changed the line; whether routes change as night nears; whether a darkening sky reads as a timer; owner at stop 1; the founder shows no clock (time read from the sky or a held clock), and Dome Keeper's bar is a bought upgrade | T3, T5, stop 1 |
| K15 | Who acts at night (siege 4; deck 7) | The player plays on; the layout resolves | Decisions per fight against Spire's 3-turn median; expert-versus-greedy gap; decisions per minute; a layout that resolves by itself still needs an end (Backpack Battles' fatigue), and the owner's is harder arrivals, not a clock | T5 |
| K16 | How much threat shows (siege 5; genre F3; added) | Two turns ahead by place; this turn only; kinds only; darkness hides intents (the `hideIntents` path the first game's boss relic uses: S for all, S to M per enemy); light spent down for reward, every intent shown (Darkest Dungeon) | Expert-versus-greedy gap; share of losses the expert could not foresee; light bought when unlit intents threaten lethal damage; first-timers read a dark intent | T3, T5 |
| K17 | What stays between fights (siege 2) | One number; one place rebuilt each morning; a place carried and decaying; carried unit damage cut, as Into the Breach's makers cut it | Death-spiral probe over 12 to 15 fights with greedy and expert bots: share of lost runs lost 3 or more fights early; cost spread a fight | T5, A6 |
| K18 | The answer to the turtle (siege 6; added) | Bypass kinds, forced contact, threat scaled by holdings, decay, pay for sallies, fixed slots, a pursuer that comes for whoever lingers (Spelunky's ghost; under L75 it arrives around a turn, after a warning) | A5's discovery player finds the turtle; the ablation removes each answer and reads whether the turtle wins on Hard; 7 Days to Die patches named exploits one at a time, so the answer is built into the threat, not patched | A5 |
| K19 | A risk resource and its bill (binds 5; craft 4, 5; genre F2; added) | None; one; the haul lost, or noise billed later; light spent down for reward, billed as rising danger; a blind bag or shown odds; a take that makes the next arrivals heavier, scaled by what was dug (Dome Keeper's wave weight, Deep Rock Galactic's eggs), never by taking the haul; a blind draw with a public, stepped risk (Incan Gold). The founder's haul lost rests on vanishing drops and a chest at home | L62 lint; chosen depth rises with deck strength; a safe line still wins on Hard; share of push choices within a small margin; bank rate moves with the game state | T3, T5 |
| K20 | A second way through (binds 6) | `secondWay` declared or not | T3 declares; if declared, the ways-through gate and A5's ablation | T3 |
| K21 | The ladder as gates (genre F7) | Armour tiers only a matching tool breaks; tiers as numbers; soft gates (Dome Keeper's hardness, any tile slowly) or hard ones (key items, a top tool); the top tier as an upgrade of the gem tier, its template behind the worse place | A5 ablation with gates off: do paths and picks change | A5 |
| K22 | Bare hands into tools (genre F9) | A starter crafted into tools; a plain starter | A5: does the strong player craft early or skip it | A5 |
| K23 | Upgrades (binds 7) | A study-style upgrade; a recipe | A5 value of an upgrade against a relic | T3, A5 |
| K24 | One deck or two (deck 6) | One deck; fight and explore decks | Whether the best builds invest in both | T3, T5 |
| K25 | A carried stock (engine) | Gold only; a new run stock | Whether the stock buys what gold cannot | T3 |
| K26 | What acts add on top of health (siege 8; B 5.10) | Health and damage grow by act on the reference's curve in every option (L123); on top, more fronts, new kinds that pass old defences, or both | L123's lint: each act's median enemy within the reference ratio, plus or minus 20%, of the act before; A6's growth-by-act band: turns to kill and cost a fight do not fall from act to act for the built deck | A4, A6 |
| K27 | Hard's rules (binds 8) | Which of delve's skills Hard taxes | Hard widens the expert's lead over greedy play | A1 |
| K28 | X4 in full or halves; the first game behind it now (engine) | Engine and client together; engine half first; move the case track and drinking in the same wave or later | X4's check split into text and browser without losing what it proves; Four Dollars' behaviour digest unchanged | Build plan, before T4 |
| K29 | Staging (look 1) | Tabletop at a slant; cross-section; flat stage line | T3 on position; one composed fight screen each through the screen checks and the blind panel | T6 |
| K30 | Creatures (look 2) | Built from blocks; organic | Two creatures, four poses each, both ways: features kept, likeness, the "which game" looker | T6 |
| K31 | World in code or generated plates (look 3) | Code; generated | One place both ways: hue and busyness, blind rank, picture count | T6, A4 |
| K32 | Which hue leads (look 4) | A to E | Hue check, blind panel, hue distance from the first game, owner at stop 1 | T6 |
| K33 | The hue gate's references (look 5) | All 43; each direction's own subset (lines: all 43, 15.7%; A 17.5%; B 14.2%; C 8.2%; D 18.3%; E 7.3%) | Run the hue spread with each against the first game's discarded orange batch; keep the set that fails it | T6 |
| K34 | Brown and the orange limit (look 6) | Counts; judged apart | Split the discarded batch by brown, tan, vivid; the owner rules at stop 1 | T6 |
| K35 | A status as a stack or a chip with a number (look 7) | Stack; chip | First-look reader at counts 1, 5 and 12 | T7 |
| K36 | How night looks (look 8) | Per treatment | T2 says what night is; one night place a treatment; near-black within its references' range | T6 |
| K37 | The rarity convention (look 9; genre F8) | Material code; frame colour; border | First-look reader orders three cards by rarity with no words; not the founder's cyan gem | T6 |
| K38 | The busyness anchor (binds 10) | The genre's references; Four Dollars' accepted screens | Both lines measured; the owner's acceptance of a delve screen at stop 1 | T6 |
| K39 | What a dig does to its neighbours (added; check §3.2) | Nothing; what stands above falls on what is below, inside the move, in a stated order (the turn puzzles); a random refill that can serve the enemy (Puzzle Quest); a cut floods or lets something in; each shown a turn ahead | T5 share of turns whose best play depends on what would fall; first-timers read a coming fall from the picture; it needs a board, so it waits on K13; a count of falls the player could not foresee from the screen | T3, T5 |
| K40 | The ending (story 9) | The deep cleared; the deep given new terms (the Popol Vuh's own ending) | T2's outline: whether the villain's defeat leaves the deep in play, read in its last cutscene and in rule 4's graph | T2 |

## 8. What the readers could not reach

Each reader's bullet is [read: that reader's "Not reached" or "Could not
reach" section, which says for each item what was tried: the page, the site's
own API or the Wayback Machine, then the browser]; the last bullet is this
file's own. Only what is still not reached is listed.

- **genre.** The founder's funnel among all its players: it is measured for
  two achievement sites' members only, the live sites and their API answer
  403 or a bot check, and the platforms' own rates show only to a signed-in
  account. HowLongToBeat for Infiniminer and Luanti (no id on Wikidata) and
  for four games with fewer than 20 submissions. A count of deaths by cause:
  the one page with percentages, read in the browser, links to no data. The
  founder's screens were read on the wiki, not seen in play. No survey of
  long-held memories exists.
- **deck.** No source gives a spread of turns a fight as played, for any game
  read; only rule-set lengths. Wildfrost's turns between waves (its wiki.gg
  answers 401 to the API and the browser). Typical run times for Inscryption,
  Wildfrost, Dicey Dungeons and Fights in Tight Spaces; ordinary battles a
  region in Inscryption; fights a section in Fights in Tight Spaces. Whether
  Slice & Dice's enemies pick targets by rule or at random. Backpack Hero's
  base energy a turn is read only in a review. Steam's review endpoint still
  redirects. GamesRadar's page, whose address and subject round 0 did not
  keep.
- **craft.** The DominionStrategy wiki (its API and archived copies return a
  bot check that the site says keeps automated readers out). The role-playing
  game's Mining Table, past the publisher's 19-page preview. Incan Gold's own
  printed card values (Diamant's are used). The Deep Rock Galactic board
  game's pickaxe die faces. Dome Keeper's wave change after damage taken,
  only in a hidden wiki comment.
- **siege.** The words of Into the Breach's 2019 talk (free to watch; its
  caption track came back empty and the browser's transcript did not load).
  The Thronefall podcast (audio, no transcript). A designer statement
  on Monster Train's infinite combos. A bot for Monster Train, The Last Spell
  or any kingdom or miner game. A statement on bots in Marvel Snap's
  matchmaking. Don't Starve's hound figures were not checked in play.
- **look.** Tearaway (its store lists no screenshot; SteamWorld Dig 2 stands
  in). Froebel's gifts (two pictures on Commons, too few for a set). A
  diorama exhibition. Isometric pixel illustration beyond the Commons
  samples. A published measure of image tools on cube grids or voxel
  creatures. No picture was generated. Every look is the publisher's or a
  photographer's pick, not a session of play.
- **story.** James's 1992 article past its first page (JSTOR asks for a
  library login). Nash's and Tedlock's books whole (read through archive.org's
  full-text passages; borrowing needs an account). Podgórscy's lexicon (no
  online text; Google's book search answered with a bot check). Culture.pl's
  own skarbnik entry.
- **binds.** No web, by its brief. Holders marked "default (file exists)"
  were checked for the file, not the behaviour. `yard check` was not run,
  because it writes the run's verdicts, which are the harness's.
- **engine.** The search on a board: no board exists yet, so the probe
  measured the first game's search only; the beam test on a board waits for
  T3's throwaway drafts (LN10), and the probe is ready for them. The probe's
  times are from a shared machine under load, so they are proportions, not a
  budget. The client's input specs, the wiki package, the art tools and most
  of the deck lab were read by header, listing and count, not line by line.
- **This synthesis.** `check.md`, round 0's independent check, is not
  re-run on this file's later folds; its verdict bullets and its fix list
  carry no tags (the gate's line 1). The art check reads none of delve's
  measures until the harness records them (ask `T1-refs`), and no check reads
  a game's own parity table yet (ask `T1-parity`) [judged].

## References

Every reference the eight readers cite, merged into one numbered list:
entries 1 to 439, 345 outside sources and 94 of this repository's documents
and code [counted: rows parsed from the eight reference tables, merged by
normalised address; 499 rows in all]. Entries 440 to 459 are the reading
done after the check, 12 outside and 8 in the repository, cited as [read:
added An]. Entries 460 to 593 are the rows the readers added on 2026-12-08,
121 outside and 13 in the repository, merged by `tools/refs.py new`; it joins
rows with one normalised address. Entries 594 to 600 are seven outside pages
read on 2026-12-08 for the gaps of section 8. 600 in all: 485 outside, 115
repository [counted:
the list; `tools/refs.py check` passes]. Each entry ends with the files and
ids that cite it, so a citation such as [read: genre R32] is found by its
bracket. Where a reader wrote only a site or a store record, its words are
kept as written.

**Outside sources**

1. Minecraft. en.wikipedia.org/wiki/Minecraft. Used for: Sales, survival mode, hunger, the Nether and End, reception of the first night and of the boss; Day length, night spawns, bars, music, renderers; Reference only: story, night, signatures, Herobrine. [genre R1, look R49, story R64]
2. Marsh Davies, "Blockbuster: The Making of Minecraft", page 2. pcgamer.com/the-making-of-minecraft/2/. Used for: The founder's origins in Dwarf Fortress, Dungeon Keeper and Infiniminer; survival as the goal. [genre R2]
3. "The first moments of Minecraft". pcgamer.com/the-first-moments-of-minecraft/. Used for: First shared build in 49 minutes; the founder's first survival notes and "Does this mode need a goal?". [genre R3]
4. Infiniminer. en.wikipedia.org/wiki/Infiniminer. Used for: The precursor; players turned it to building. [genre R4]
5. Daylight cycle. minecraft.wiki/w/Daylight_cycle. Used for: Day and night lengths, spawn ticks; the genre's day length. [genre R5, siege R71]
6. Tutorial: Beginner's guide. minecraft.wiki/w/Tutorial:Beginner's_guide. Used for: The first day and night, step by step. [genre R6]
7. Tiers. minecraft.wiki/w/Tiers. Used for: Durability, efficiency and mining level by tier. [genre R7]
8. Ore. minecraft.wiki/w/Ore. Used for: Pickaxe needed per ore, diamond depth and rarity. [genre R8]
9. Cave. minecraft.wiki/w/Cave. Used for: Cave types, lava below layer −54. [genre R9]
10. Lava. minecraft.wiki/w/Lava. Used for: Damage, items destroyed. [genre R10]
11. Light. minecraft.wiki/w/Light. Used for: Light levels and spawning. [genre R11]
12. Death. minecraft.wiki/w/Death. Used for: Drops vanish after five minutes, experience lost. [genre R12]
13. Hardcore. minecraft.wiki/w/Hardcore. Used for: No respawn. [genre R13]
14. Food (hunger). minecraft.wiki/w/Food. Used for: Hunger spent by healing and hard actions. [genre R14]
15. Nether portal. minecraft.wiki/w/Nether_portal. Used for: Portal frame, 1 to 8 travel. [genre R15]
16. Ender Dragon. minecraft.wiki/w/Ender_Dragon. Used for: The last boss and its healing crystals. [genre R16]
17. Creeper. minecraft.wiki/w/Creeper. Used for: The exploding stalker's silence, fuse and origin. [genre R17]
18. Tom Francis, "The Minecraft Experiment, day 2: The Dark". pcgamer.com/the-minecraft-experiment-day-2-the-dark/. Used for: A first night in a two-block hole; a self-imposed permadeath rule. [genre R18]
19. Melanie Ehrenkranz, "Gamers Share Their 'Minecraft' Survival Mode Stories", 2016-07-25. mic.com/articles/149716. Used for: 12 first-night stories, coded. [genre R19]
20. Shamus Young, "Minecraft – Creepier Creepers". shamusyoung.com/twentysidedtale/?p=10470. Used for: The first day; causes of death; "I'd won". [genre R20]
21. Adrian Alvarez, "Minecraft And The Cave Of Origination", 2011-01-30. gamedeveloper.com/design/minecraft-and-the-cave-of-origination. Used for: The dark cave as imagination. [genre R21]
22. Lauren Morton, "Minecraft 1.18 finally resurrects the experimental feel I loved 11 years ago", 2021. pcgamer.com/minecraft-118-finally-resurrects-the-experimental-feel-i-loved-11-years-ago/. Used for: Vast caves, wonder, falling. [genre R22]
23. Erick Verran, "Minecraft's Atom", Press Start 10(1), 2024. press-start.gla.ac.uk. Used for: The block as the world's countable unit. [genre R23]
24. "What's your first memory of Minecraft?". manacube.com forum thread 48835. Used for: 11 first memories, coded. [genre R24]
25. HowLongToBeat, Minecraft (6064) and Terraria (9705). howlongtobeat.com/game/6064, /9705. Used for: Hours and submission counts. [genre R25]
26. Terraria. en.wikipedia.org/wiki/Terraria. Used for: The neighbour's shape and sales; Reference only: boss ladder, signatures. [genre R26, story R67]
27. Day and night cycle. terraria.wiki.gg/wiki/Day_and_night_cycle. Used for: Day and night lengths, first-day start. [genre R27]
28. Blood Moon. terraria.wiki.gg/wiki/Blood_Moon. Used for: The red night's odds and its 120-health condition. [genre R28]
29. Difficulty. terraria.wiki.gg/wiki/Difficulty. Used for: Death penalties by character tier. [genre R29]
30. Pickaxe power. terraria.wiki.gg/wiki/Pickaxe_power. Used for: The pickaxe ladder and ore gates. [genre R30]
31. Hardmode. terraria.wiki.gg/wiki/Hardmode. Used for: The world that turns harder. [genre R31]
32. Steam global achievements, Terraria (app 105600). Steam public stats endpoint and steamcommunity.com/stats/105600/achievements. Used for: The Terraria funnel; enshrined moments. [genre R32]
33. Core Keeper. en.wikipedia.org/wiki/Core_Keeper. Used for: The cave game's shape; Reference only: premise, tone. [genre R33, story R72]
34. Death. core-keeper.fandom.com/wiki/Death. Used for: Death by character type. [genre R34]
35. The Core. core-keeper.fandom.com/wiki/The_Core. Used for: Three relics restore the centre. [genre R35]
36. Guides/Getting started. core-keeper.fandom.com/wiki/Guides/Getting_started. Used for: First steps; mining gates; return in stages. [genre R36]
37. Steam global achievements, Core Keeper (1621690). as R32. Used for: Boss funnel. [genre R37]
38. Valheim. en.wikipedia.org/wiki/Valheim. Used for: Eight bosses, food, falls; Reference only: premise. [genre R38, story R71]
39. Death. valheim.fandom.com/wiki/Death. Used for: The grave and skill loss. [genre R39]
40. Biomes. valheim.fandom.com/wiki/Biomes. Used for: Rungs by distance. [genre R40]
41. Steam global achievements, Valheim (892970). as R32. Used for: Boss funnel. [genre R41]
42. Vintage Story. en.wikipedia.org/wiki/Vintage_Story. Used for: Metal ages, origin as a mod. [genre R42]
43. Temporal stability. wiki.vintagestory.at/Temporal_stability. Used for: The meter that drains with depth. [genre R43]
44. Temporal storm. wiki.vintagestory.at/Temporal_storm. Used for: Scheduled, escalating storms with warnings. [genre R44]
45. Dragon Quest Builders. en.wikipedia.org/wiki/Dragon_Quest_Builders. Used for: Block building joined to a story; Reference only: premise villain. [genre R45, story R75]
46. Dragon Quest Builders 2. en.wikipedia.org/wiki/Dragon_Quest_Builders_2. Used for: Story with a companion and chapters by island; Character artist credited. [genre R46, look R53]
47. Steam global achievements, Dragon Quest Builders 2 (1072420). as R32. Used for: Story funnel. [genre R47]
48. Starbound. en.wikipedia.org/wiki/Starbound. Used for: Side-on world with a story. [genre R48]
49. Steam global achievements, Starbound (211820). as R32. Used for: Opening and ship-repair shares. [genre R49]
50. 7 Days to Die. en.wikipedia.org/wiki/7_Days_to_Die. Used for: Harsher voxel survival; zombies by day and night. [genre R50]
51. Blood Moon Horde. 7daystodie.fandom.com/wiki/Blood_Moon_Horde. Used for: The seventh-night horde and its warnings; horde clock, warnings, horde knows position. [genre R51, siege R45]
52. Steam global achievements, 7 Days to Die (251570). as R32. Used for: Early steps; leg breaks. [genre R52]
53. Darkness. dontstarve.fandom.com/wiki/Darkness. Used for: Day length and phases. [genre R53]
54. Charlie. dontstarve.fandom.com/wiki/Charlie. Used for: Darkness as an attacker. [genre R54]
55. SteamWorld Dig. en.wikipedia.org/wiki/SteamWorld_Dig. Used for: Light from coal, selling, death fee; Reference only: premise. [genre R55, story R73]
56. SteamWorld Dig. steamworld.fandom.com/wiki/SteamWorld_Dig. Used for: Three worlds and a final boss. [genre R56]
57. Steam global achievements, SteamWorld Dig (252410). as R32. Used for: World funnel. [genre R57]
58. Dome Keeper. en.wikipedia.org/wiki/Dome_Keeper. Used for: Mine between waves, return before the wave; dig until the wave, reviews; Loop, wave timer, relic mode, reception; Reference only: the wave timer. [genre R58, deck R50, craft R28, story R74]
59. Dome Keeper. store.steampowered.com/app/1637320. Used for: "Risk delving deeper ... or return to base"; Dig, deliver, upgrade, return; Measured; looked at. [genre R59, craft R30, look R19]
60. Steam global achievements, Dome Keeper (1637320). as R32. Used for: Enshrined moments of greed and near-death. [genre R60]
61. Deep Rock Galactic. en.wikipedia.org/wiki/Deep_Rock_Galactic. Used for: Extraction back to the pod; optional objectives pay; Reference only: premise, signatures. [genre R61, story R70]
62. Stacklands. en.wikipedia.org/wiki/Stacklands. Used for: Cards stacked to craft; stacking to craft, moons; Stacking rule, Moon feeding, reception. [genre R62, deck R52, craft R10]
63. Moon. stacklands.fandom.com/wiki/Moon. Used for: The feeding cycle and its scheduled portals; Moon lengths and starvation. [genre R63, craft R12]
64. Steam global achievements, Stacklands (1948280). as R32. Used for: Final-boss share. [genre R64]
65. Card Survival: Tropical Island. store.steampowered.com/app/1694420. Used for: Survival in cards; needs tracked; crafting by combining cards; Crafting by combining cards. [genre R65, deck R53, craft R53]
66. Steam global achievements, Card Survival (1694420). as R32. Used for: Days survived; flint to copper. [genre R66]
67. Loop Hero. en.wikipedia.org/wiki/Loop_Hero. Used for: What is kept on death or retreat; tiles, boss meter, retreat; Phases, tile effects, 70% and 40% losses, reception. [genre R67, deck R45, craft R33]
68. Luanti. en.wikipedia.org/wiki/Luanti. Used for: Mechanics re-made as an engine. [genre R68]
69. Hytale. en.wikipedia.org/wiki/Hytale. Used for: A block game with zones that grow harder; origin. [genre R69]
70. Survival game. en.wikipedia.org/wiki/Survival_game. Used for: The genre's definition. [genre R70]
71. "Minecraft Darwin Awards 2014", page 1. forum.feed-the-beast.com thread. Used for: 14 self-told deaths, coded; the diamonds-into-lava story. [genre R71]
72. Monster Train. https://en.wikipedia.org/wiki/Monster_Train. Used for: four floors, release dates, Monster Train 2. [deck R1]
73. Battle. https://monster-train.fandom.com/wiki/Battle (api.php wikitext). Used for: floors, climbing, Pyre, 8 battles, trials; floors, turn order, Pyre, Relentless, freezing, respite, previews, trials, collector, 8 battles. [deck R2, siege R1]
74. Monster Train review. https://www.rpgfan.com/review/monster-train/. Used for: capacity, run about an hour, repetition. [deck R3]
75. Monster Train review (2020-06-03). https://www.pcgamer.com/monster-train-review/. Used for: Spire comparison, combo shape, lean decks, abandoned runs. [deck R4]
76. Monster Train 2 review. https://www.gameinformer.com/review/monster-train-2/engine-ingenuity. Used for: equipment and room cards. [deck R5]
77. Inscryption. https://en.wikipedia.org/wiki/Inscryption. Used for: lanes, scale, Act 1 structure, reviews; Base rules and reception; The scale with teeth. [deck R6, craft R18, look R56]
78. Blood. https://inscryption.fandom.com/wiki/Blood (api.php). Used for: sacrifice cost, bones. [deck R7]
79. Kaycee's Mod. https://inscryption.fandom.com/wiki/Kaycee%27s_Mod (api.php). Used for: repeatable roguelike mode; challenges, anti reset-scum. [deck R8, siege R51]
80. Campfire. https://inscryption.fandom.com/wiki/Campfire (api.php). Used for: buff and loss odds; Buff risk percentages, poison exploit. [deck R9, craft R19]
81. Ouroboros. https://inscryption.fandom.com/wiki/Ouroboros (api.php). Used for: permanent growth. [deck R10]
82. Balatro. https://en.wikipedia.org/wiki/Balatro. Used for: structure, scaling, reviews, sales. [deck R11]
83. Blinds and Antes. https://balatrowiki.org/w/Blinds_and_Antes (api.php). Used for: score targets by ante and stake. [deck R12]
84. Hand size. https://balatrowiki.org/w/Hand_size (api.php). Used for: 8-card hand. [deck R13]
85. Balatro review (2024-02-19). https://www.pcgamer.com/balatro-review/. Used for: 4 hands, 3 discards, jokers, boss spikes. [deck R14]
86. Wildfrost. https://en.wikipedia.org/wiki/Wildfrost. Used for: structure, luck criticism. [deck R15]
87. Counter. https://wildfrostwiki.com/Counter. Used for: counters, Snow; per-unit countdown, Snow stall; The countdown on each unit. [deck R16, siege R55, look R58]
88. Wildfrost review. https://www.pluggedin.com/game-reviews/wildfrost/. Used for: one card per turn. [deck R17]
89. Wildfrost review. https://www.thesixthaxis.com/?p=439275. Used for: bell, difficulty. [deck R18]
90. Wildfrost review (2023-03-31). https://www.pcgamer.com/wildfrost-review/. Used for: lanes, free actions, 12 hours, variety. [deck R19]
91. Cobalt Core. https://en.wikipedia.org/wiki/Cobalt_Core. Used for: 3 AP, 5 cards, intents, boss criticism. [deck R20]
92. Mechanics. https://cobaltcore.wiki.gg/wiki/Mechanics (api.php). Used for: rows, alignment, evade; three rows, evade, squaring up. [deck R21, siege R66]
93. Status. https://cobaltcore.wiki.gg/wiki/Status (api.php). Used for: Heat, Overdrive. [deck R22]
94. Guide to Infinite Loops. https://cobaltcore.wiki.gg/wiki/Guide_to_Infinite_Loops (api.php). Used for: loops, self-redraw; loops, infinite evade, tedium. [deck R23, siege R67]
95. Cobalt Core review (2024-01-19). https://www.pcgamer.com/cobalt-core-review/. Used for: movement, run length, Spire comparison. [deck R24]
96. Dicey Dungeons. https://en.wikipedia.org/wiki/Dicey_Dungeons. Used for: dice into slots, levels. [deck R25]
97. Dicey Dungeons review (2019-08-20). https://www.pcgamer.com/dicey-dungeons-review/. Used for: visible luck, weak bosses. [deck R26]
98. Slice & Dice. https://store.steampowered.com/app/1775490/Slice__Dice/. Used for: dice party, 20 fights, reviews. [deck R27]
99. Backpack Hero. https://en.wikipedia.org/wiki/Backpack_Hero. Used for: reviews, combat criticism; Reception of inventory and combat. [deck R28, craft R39]
100. Backpack Hero. https://store.steampowered.com/app/1970580/Backpack_Hero/. Used for: placement and power; Placement drives power. [deck R29, craft R40]
101. Backpack Hero Wiki: main page, Purse, Tote. https://backpackhero.wiki.gg/ (api.php). Used for: everything takes space; carvings. [deck R30]
102. Here's a whole roguelike about inventory management (2022-08-15). https://www.pcgamer.com/heres-a-whole-roguelike-about-inventory-management/. Used for: 3 energy, deck on display, adjacency combos. [deck R31]
103. Backpack Battles. https://store.steampowered.com/app/2427700/Backpack_Battles/. Used for: autobattler form. [deck R32]
104. Fights in Tight Spaces. https://en.wikipedia.org/wiki/Fights_in_Tight_Spaces. Used for: cards, intents, structure; turn, intents, between fights. [deck R33, siege R21]
105. Fights in Tight Spaces review (2021-12-02). https://www.pcgamer.com/fights-in-tight-spaces-review/. Used for: pushing, momentum, luck in objectives. [deck R34]
106. Shogun Showdown. https://en.wikipedia.org/wiki/Shogun_Showdown. Used for: track, actions, reviews. [deck R35]
107. Shogun Showdown review (2024-09-13). https://www.pcgamer.com/games/roguelike/shogun-showdown-review/. Used for: queue, one action a turn, 30-minute runs. [deck R36]
108. Ratropolis. https://store.steampowered.com/app/1108370/Ratropolis/. Used for: real time, 500+ cards. [deck R37]
109. Ratropolis review. https://www.gameinformer.com/review/ratropolis/ratropolis-review-real-time-rategy. Used for: 30 waves, repetition. [deck R38]
110. Isle of Arrows. https://store.steampowered.com/app/1946970/Isle_of_Arrows/. Used for: tile draw and placement; tile draw, guarantees, waves on demand. [deck R39, siege R63]
111. Isle of Arrows review. https://www.148apps.com/reviews/isle-of-arrows-tower-defense-review/. Used for: death spiral; the death spiral. [deck R40, siege R64]
112. Griftlands. https://en.wikipedia.org/wiki/Griftlands. Used for: two decks, negotiation. [deck R41]
113. Griftlands review (2021-06-17). https://www.pcgamer.com/griftlands-review/. Used for: negotiation vs battle, punished split. [deck R42]
114. Vault of the Void. https://store.steampowered.com/app/1135810/Vault_of_the_Void/. Used for: purge for energy, previews. [deck R43]
115. Trials of Fire. https://en.wikipedia.org/wiki/Trials_of_Fire. Used for: willpower from discards, fatigue cards. [deck R44]
116. Loop Hero review (2021-03-04). https://www.pcgamer.com/loop-hero-review/. Used for: indirect play, loop scaling, idle kin. [deck R46, craft R74]
117. Slay the Spire 2. https://store.steampowered.com/app/2868840/Slay_the_Spire_2/. Used for: early access date, co-op. [deck R47]
118. Slay the Spire 2 review, part 2. https://www.dawn.com/news/2022520. Used for: Regent, Necrobinder, alternate acts. [deck R48]
119. After 894 hours in Slay the Spire 2 (2026-09-18). https://www.pcgamer.com/games/card-games/slay-the-spire-2-opinions/. Used for: Act 1 health check, snowball, sly. [deck R49]
120. Drill Core review. https://spritesanddice.com/reviews/drill-core-review-mining-missiles-and-management/. Used for: day mining, night defence, repetition. [deck R51]
121. As We Descend. https://store.steampowered.com/app/1769830/As_We_Descend/ (store API). Used for: descent, zones, city layer. [deck R54]
122. As We Descend review. https://cardgamer.com/reviews/as-we-descend-review/. Used for: depths of four cycles, criticisms. [deck R55]
123. Into the Restless Ruins. https://store.steampowered.com/app/2877770/Into_the_Restless_Ruins/ (store API). Used for: build the dungeon, then crawl it. [deck R56]
124. Into the Restless Ruins review. https://www.pushsquare.com/reviews/ps5/into-the-restless-ruins. Used for: layout decision, auto-combat criticism. [deck R57]
125. Shroom and Gloom. https://store.steampowered.com/app/3271280/Shroom_and_Gloom/ (store API). Used for: combat and explore decks. [deck R58]
126. These 5 upcoming roguelike deckbuilders (2025-05-14). https://www.pcgamer.com/games/roguelike/these-5-upcoming-roguelike-deckbuilders-caught-my-eye-because-they-have-big-twists-on-the-usual-formula. Used for: "samey" layout; twists of Restless Ruins, As We Descend, Shroom and Gloom. [deck R59]
127. Dominion, second edition rulebook (Rio Grande Games). https://www.riograndegames.com/wp-content/uploads/2016/09/Dominion2E.pdf. Used for: Mine, Remodel, Chapel wording; trash rules. [craft R1]
128. "Dominion: Mine" (DominionStrategy, 2012). https://dominionstrategy.com/2012/07/09/dominion-mine/. Used for: When Mine is weak or strong; its speed. [craft R2]
129. Clank! rulebook (Dire Wolf). https://cdn.shopify.com/s/files/1/2546/6116/files/rules-clank.pdf. Used for: Noise bag, rage, artifact values, escape and knock-out. [craft R3]
130. Clank! review (Board Game Quest). https://www.boardgamequest.com/clank-review/. Used for: Endgame wait criticism. [craft R4]
131. The Quacks of Quedlinburg English rules v1. https://gusandco.net/wp-content/uploads/2018/10/Quacksalber_Rules_English_v1.pdf. Used for: Explosion threshold, starting bag, burst payout. [craft R5]
132. Quacks review "Walla Walla Bing Bang" (Meeple Mountain). https://www.meeplemountain.com/reviews/the-quacks-of-quedlinburg-review-walla-walla-bing-bang/. Used for: Push decision, rats as catch-up, luck. [craft R6]
133. Orléans rules (RulesPal). https://rulespal.com/orleans/rulebook. Used for: Bag draws, places filled by type, technology tile. [craft R7]
134. Mystic Vale Essential Edition rulebook (AEG). https://www.alderac.com/wp-content/uploads/2022/03/MV_EssentialEdition_EN_1P_Rulebook.pdf. Used for: Sleeving rule, push and spoil, starting deck. [craft R8]
135. Dale Yu: Review of Mystic Vale (Opinionated Gamers, 2016). https://opinionatedgamers.com/2016/09/20/dale-yu-review-of-mystic-vale/. Used for: Spoil severity, counting the deck, shuffling. [craft R9]
136. Stacklands wiki: Stacklands. https://stacklands.fandom.com/wiki/Stacklands. Used for: Idea cards, packs, card counts. [craft R11]
137. Stacklands wiki: House. https://stacklands.fandom.com/wiki/House. Used for: A recipe with inputs and time. [craft R13]
138. Stacklands wiki: Villager. https://stacklands.fandom.com/wiki/Villager. Used for: Equipment slots set profession. [craft R14]
139. Stacklands wiki: Food. https://stacklands.fandom.com/wiki/Food. Used for: Food values and sources. [craft R15]
140. "How Stacklands uses simplicity..." (Game Developer, 2023). https://www.gamedeveloper.com/road-to-igf-2023/how-stacklands-uses-simplicity-to-create-a-compelling-card-based-village-builder. Used for: Designer on hidden vs open recipes, packs. [craft R16]
141. Stacklands Switch review (Nintendo World Report). https://www.nintendoworldreport.com/review/67820/stacklands-switch-review. Used for: Sorting and clutter criticism. [craft R17]
142. Inscryption wiki: Events. https://inscryption.fandom.com/wiki/Events. Used for: Mysterious stones, Mycologists, Bone altar. [craft R20]
143. Inscryption wiki: Mycologist's Hut. https://inscryption.fandom.com/wiki/Mycologist%27s_Hut. Used for: Fusion of two cards. [craft R21]
144. Monster Train wiki: Upgrades. https://monster-train.fandom.com/wiki/Upgrades. Used for: Upgrade stones and Capacity. [craft R22, siege R76]
145. Monster Train wiki: Lightstone Casing. https://monster-train.fandom.com/wiki/Lightstone_Casing. Used for: Spell upgrade slots (2, or 3). [craft R23]
146. Monster Train wiki: Merchants. https://monster-train.fandom.com/wiki/Merchants. Used for: Upgrade prices, removal, rerolls. [craft R24]
147. Deep Sea Adventure rules (boardgame-rules summary). https://lehi-innovation.github.io/boardgame-rules/rules/deep-sea-adventure/. Used for: Air, movement, tiers, turning back. [craft R25]
148. "I Wanna Sink to the Bottom With You" (Space-Biff!, 2015). https://spacebiff.com/2015/07/27/deep-sea-adventure/. Used for: Greed decision; low player counts. [craft R26]
149. Incan Gold rules (RulesPal). https://rulespal.com/incan-gold/rulebook. Used for: Stay or leave, hazards, artifacts. [craft R27]
150. Dome Keeper review (Shacknews). https://www.shacknews.com/article/132448/dome-keeper-review. Used for: Time pressure; restrictive upgrades. [craft R29]
151. Dome Keeper wiki: Resources. https://domekeeper.wiki.gg/wiki/Resources. Used for: Resource uses; deeper yields more. [craft R31]
152. Dome Keeper wiki: Engineer. https://domekeeper.wiki.gg/wiki/Engineer. Used for: Carry slowdown formula and upgrades. [craft R32]
153. Loop Hero wiki: Cards. https://loophero.fandom.com/wiki/Cards. Used for: Placement types, hand limit; cards place tiles. [craft R34, siege R62]
154. Loop Hero wiki: Campfire (tile). https://loophero.fandom.com/wiki/Campfire_(tile). Used for: Retreat rule, loop level, boss spawn; loop counter, boss gauge, retreat. [craft R35, siege R59]
155. Loop Hero wiki: Synergy. https://loophero.fandom.com/wiki/Synergy. Used for: Neighbour transformations. [craft R36]
156. Loop Hero wiki: The Lich. https://loophero.fandom.com/wiki/The_Lich. Used for: Tiles placed summon the boss; tiles fill the gauge. [craft R37, siege R60]
157. Backpack Battles (Wikipedia). https://en.wikipedia.org/wiki/Backpack_Battles. Used for: Grid, adjacency, recipe combines, reception. [craft R38]
158. Caverna rulebook (Lookout Games, English; public library copy). https://www.dover.nh.gov/Assets/government/city-operations/library/borrow/library-of-things/Caverna_Rules.pdf. Used for: Tunnels, caverns, mines, weapon strength. [craft R41]
159. Minecraft: Builders & Biomes rules (Ravensburger). https://cdn.shopify.com/s/files/1/0024/8617/3749/files/RB26132-1.pdf. Used for: Cube, exposure rule, building, layer scoring. [craft R42]
160. Builders & Biomes review (Tabletop Gaming). https://www.tabletopgaming.co.uk/reviews/minecraft-builders-biomes. Used for: "No actual mining and no actual crafting". [craft R43]
161. Builders & Biomes review (Geeky Hobbies). https://www.geekyhobbies.com/minecraft-builders-biomes-board-game-review-and-rules/. Used for: Mining feel; combat as afterthought. [craft R44]
162. Minecraft Card Game? instruction sheet DJY41 (Mattel, 2015). https://service.mattel.com/instruction_sheets/DJY41-Eng.pdf. Used for: Mine, craft, reserve; components. [craft R45]
163. Minecraft Card Game? review (Geeky Hobbies). https://www.geekyhobbies.com/minecraft-card-game-card-game-review-and-rules/. Used for: Obvious decisions, luck, TNT. [craft R46]
164. Minecraft: Heroes of the Village (Minecraft Wiki). https://minecraft.wiki/w/Minecraft:_Heroes_of_the_Village. Used for: Pouch, building recipes, darkness blocks. [craft R47]
165. Review of Heroes of the Village (Co-op Gestalt, 2022). https://coopgestalt.com/2022/11/19/a-review-of-minecraft-heroes-of-the-village-a-cooperative-family-game/. Used for: Bag decisions; randomness. [craft R48]
166. Minecraft: Portal Dash (Minecraft Wiki). https://minecraft.wiki/w/Minecraft:_Portal_Dash. Used for: Block powers, tasks, item wear, layer loss. [craft R49]
167. Review of Portal Dash, Part I (Co-op Gestalt, 2022). https://coopgestalt.com/2022/10/17/a-review-of-minecraft-portal-dash-a-cooperative-game-part-i-unboxing-solo-play-and-first-impressions/. Used for: Cube, dual use, repair, sameness. [craft R50]
168. Minecraft: Explorers (Minecraft Wiki). https://minecraft.wiki/w/Minecraft:_Explorers. Used for: Hunger actions, chests, night card. [craft R51]
169. Tabletop games (Minecraft Wiki). https://minecraft.wiki/w/Tabletop_games. Used for: The list of official adaptations. [craft R52]
170. Monster Train Wiki: Pyre. monster-train.fandom.com/wiki/Pyre. Used for: Pyre health and what carries over. [siege R2]
171. Monster Train Wiki: Status Effects (via Relentless). monster-train.fandom.com/wiki/Relentless. Used for: Haste, combat previews. [siege R3]
172. Monster Train Wiki: Floor Overstacking. monster-train.fandom.com/wiki/Floor_Overstacking. Used for: the stacked-floor line. [siege R4]
173. Monster Train Wiki: Covenant Ranks. monster-train.fandom.com/wiki/Covenant_Ranks. Used for: difficulty growth, capacity cut. [siege R5]
174. Monster Train Wiki: Ember. monster-train.fandom.com/wiki/Ember. Used for: energy per turn. [siege R6]
175. Monster Train Wiki: The First Defense. monster-train.fandom.com/wiki/The_First_Defense. Used for: waves counted, Ring 1. [siege R7, deck R64]
176. Monster Train Wiki: Penitent Prayers. monster-train.fandom.com/wiki/Penitent_Prayers. Used for: waves counted, Ring 2. [siege R8]
177. Monster Train Wiki: Clipped Guard. monster-train.fandom.com/wiki/Clipped_Guard. Used for: waves counted, Ring 4. [siege R9]
178. Monster Train Wiki: The Last Divinity: Divine Intervention. monster-train.fandom.com/wiki/The_Last_Divinity:_Divine_Intervention. Used for: waves counted, final battle. [siege R10]
179. Developer Q&A: Monster Train (Mark Cooke), Digitally Downloaded, 2020-02. digitallydownloaded.net/2020/02/developer-q-a-monster-train-a-deckbuilding-roguelike-with-a-hellish-theme.html. Used for: "deterministic"; floors from the prototype. [siege R11]
180. Monster Train 2 Interview (Mark Cooke), GamingBolt, 2025-04-09. gamingbolt.com/monster-train-2-interview-improvements-new-card-types-random-encounters-and-more. Used for: room cards. [siege R12]
181. Into the Breach dev on UI design, Game Developer (Justin Ma via Rock Paper Shotgun), 2018-03-05. gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-. Used for: clarity over cool, animated tooltips. [siege R13]
182. Into the Breach AI (the game's programmer). docs.google.com/document/d/1OPRNzAVQNgPtP35HzhV2ZzEqE1eCdXbWA7lEZXDdMHQ. Used for: enemy AI scoring, adaptive spawns, 3 actions. [siege R14]
183. Into the Breach Wiki: Power Grid. intothebreach.fandom.com/wiki/Power_Grid. Used for: grid power carry-over, reset fishing. [siege R15]
184. Into the Breach Wiki: Missions. intothebreach.fandom.com/wiki/Missions. Used for: bonus objectives, spawn blocking. [siege R16]
185. Into the Breach Wiki: Tips and tricks. intothebreach.fandom.com/wiki/Tips_and_tricks. Used for: turn order display, over-blocking. [siege R17]
186. Into the Breach, Wikipedia. en.wikipedia.org/wiki/Into_the_Breach. Used for: 8x8, fixed turns, telegraphs, repairs. [siege R18]
187. Fights in Tight Spaces preview (James Parker), Film Stories, 2020-08-14. filmstories.co.uk/gaming/fights-in-tight-spaces-fights-in-spaces-which-are-tight/. Used for: 8x8 too large, too much control. [siege R19]
188. How Fights in Tight Spaces survived Early Access, Game Developer, 2022-01-14. gamedeveloper.com/game-platforms/familiarity-novelty-and-communication-how-fights-in-tight-spaces-survived-early-access. Used for: resources, positioning. [siege R20]
189. McKenney and Ruml, General-Purpose Planning Algorithms in the Card Game Duelyst II, IEEE CoG 2023. cs.unh.edu/~ruml/papers/duelyst-cog-23.pdf. Used for: grid branching, search cost, starter AI. [siege R22]
190. Bergdahl, Sestini and Gisslén, RL for High-Level Strategic Control in Tower Defense Games, CoG 2024. arxiv.org/abs/2406.07980. Used for: PvZ agent results. [siege R23]
191. Zhang, Monte Carlo Tree Search Applied to Plants vs. Zombies, Stanford AA228, 2020. web.stanford.edu/class/aa228/reports/2020/final66.pdf. Used for: 5x9 board, hidden lanes, MCTS results. [siege R24]
192. Plants vs. Zombies Wiki: Lawn Mower. plantsvszombies.fandom.com/wiki/Lawn_Mower. Used for: last line per lane, payout. [siege R25]
193. Plants vs. Zombies Wiki: Survival: Endless. plantsvszombies.fandom.com/wiki/Survival:_Endless. Used for: solved endless, growing budgets, seed screen. [siege R26]
194. Plants vs. Zombies Wiki: Wave Points. plantsvszombies.fandom.com/wiki/Wave_Points_(Plants_vs_Zombies). Used for: point cost per enemy. [siege R27]
195. Plants vs. Zombies Wiki: Pole Vaulting Zombie. plantsvszombies.fandom.com/wiki/Pole_Vaulting_Zombie. Used for: bypass by jump. [siege R28]
196. Plants vs. Zombies Wiki: Digger Zombie. plantsvszombies.fandom.com/wiki/Digger_Zombie. Used for: bypass from behind. [siege R29]
197. Plants vs. Zombies Wiki: Bungee Zombie. plantsvszombies.fandom.com/wiki/Bungee_Zombie. Used for: removal from above. [siege R30]
198. Avery, Togelius, Alistar and van Leeuwen, Computational intelligence and tower defence games, IEEE CEC 2011 (abstract). api.openalex.org/works/doi:10.1109/CEC.2011.5949738. Used for: towers games as a test bed. [siege R31]
199. Kingdom Wiki: Blood Moon. kingdomthegame.fandom.com/wiki/Blood_Moon. Used for: night schedule, recovery day. [siege R32]
200. Kingdom Wiki: Walls. kingdomthegame.fandom.com/wiki/Walls. Used for: walls as border and block. [siege R33]
201. Kingdom Wiki: Waves. kingdomthegame.fandom.com/wiki/Waves. Used for: wave kinds and directions. [siege R34]
202. Kingdom Wiki: Decay. kingdomthegame.fandom.com/wiki/Decay. Used for: walls decay between visits. [siege R35]
203. Mastering minimalism and layering complexity with Thronefall, Game Developer, 2023-07-13. gamedeveloper.com/design/mastering-minimalism-and-layering-complexity-with-strategy-game-thronefall. Used for: free morning respawn, fixed slots, Kingdom's idle night, silhouettes. [siege R36]
204. Thronefall community wiki: Nordfels. throne-fall.github.io/game-content/maps/nordfels. Used for: 13 nights, new kinds, 28 slots. [siege R37]
205. Steam discussion on Thronefall's enemy preview, with developer reply. steamcommunity.com/app/2239150/discussions/0/4357869046588439698. Used for: preview before a level, wanted in play. [siege R38]
206. The Last Spell Wiki: Game Phases. thelastspell.fandom.com/wiki/Game_Phases. Used for: day, dusk, night, panic, undo. [siege R39]
207. The Last Spell Wiki: Apocalypse. thelastspell.fandom.com/wiki/Apocalypse. Used for: difficulty modifiers. [siege R40]
208. The Last Spell Wiki: Maps. thelastspell.fandom.com/wiki/Maps. Used for: nights per map, fronts per night. [siege R41]
209. Dome Keeper Wiki: Cycle. domekeeper.wiki.gg/wiki/Cycle. Used for: cycle, run weight formulas. [siege R42]
210. Dome Keeper Wiki: General Upgrades. domekeeper.wiki.gg/wiki/Adaptive_Wave_Warner. Used for: bought warning HUD. [siege R43]
211. Dome Keeper Wiki: Relic Hunt. domekeeper.wiki.gg/wiki/Final_wave. Used for: relic at depth, final wave. [siege R44]
212. 7 Days to Die Wiki: Game Stage. 7daystodie.fandom.com/wiki/Game_Stage. Used for: horde size formula, death rubber band. [siege R46]
213. 7 Days to Die Wiki: Defense Tactics. 7daystodie.fandom.com/wiki/Defense_Tactics. Used for: bases built against pathing. [siege R47]
214. Zombie AI and base building, 7 Days to Die forums, page 2, 2018-12-10. community.7daystodie.com/threads/zombie-ai-and-base-building.9421/page-2. Used for: staff and moderator posts. [siege R48]
215. Inscryption Wiki: Card Battle. inscryption.fandom.com/wiki/Card_Battle. Used for: lanes, attack order, scales. [siege R49]
216. Inscryption Wiki: Many Lives. inscryption.fandom.com/wiki/Many_Lives. Used for: space as a cost. [siege R50]
217. Inscryption Wiki: Kaycee's Mod tips. inscryption.fandom.com/wiki/Kaycee%27s_Mod_tips. Used for: four lanes. [siege R52]
218. Designers don't sleep on Marvel Snap's simultaneous turns, Game Developer, 2022-10-20. gamedeveloper.com/game-platforms/designers-don-t-sleep-on-marvel-snap-s-simultaneous-turns. Used for: three locations, six rounds, round length. [siege R53]
219. Behind the Design: MARVEL SNAP, Apple Developer, 2023-06-05. developer.apple.com/news/?id=sosm2p7q. Used for: depth of chosen complexity. [siege R54]
220. Wildfrost Wiki: Companions. wildfrostwiki.com/Companions. Used for: units that stay, recall. [siege R56]
221. Wildfrost Wiki: Bells. wildfrostwiki.com/Bells. Used for: team size, hand size, redraw. [siege R57]
222. Wildfrost Wiki: Stats. wildfrostwiki.com/Stats. Used for: leader death ends the run. [siege R58]
223. Loop Hero Wiki: Enemies. loophero.fandom.com/wiki/Enemies. Used for: scaling formula, tile spawns. [siege R61]
224. Cataclismo, Steam store page. store.steampowered.com/app/1422440/Cataclismo. Used for: walls of pieces, night horde. [siege R65]
225. Spirit Island rules: Invader phase overview, Dized. rules.dized.com/game/zuxKPAGpQWaqnMZgld8YBg/22A8fIgdTVmtA8objoRHhA/invader-phase-overview. Used for: the invader steps. [siege R68]
226. Spirit Island rules: Advance Invader Cards, Dized. rules.dized.com/game/zuxKPAGpQWaqnMZgld8YBg/M_Cp8hh-TTuekDtXVvpgxA/advance-invader-cards. Used for: two turns of threat shown. [siege R69]
227. UESP: Legends:Lanes. en.uesp.net/wiki/Legends:Lanes. Used for: two lanes of four, lane rules. [siege R70]
228. Minecraft Wiki: Mob spawning. minecraft.wiki/w/Mob_spawning. Used for: light decides spawns. [siege R72]
229. Minecraft Wiki: Raid. minecraft.wiki/w/Raid. Used for: waves, horn direction, raid bar. [siege R73]
230. Terraria (Re-Logic). Store app 105600; six screenshots. Used for: Measured; looked at. [look R13]
231. Dragon Quest Builders 2 (Square Enix, Koei Tecmo). Store app 1072420. Used for: Measured; "block-building RPG". [look R14]
232. Teardown (Tuxedo Labs). Store app 1167630. Used for: Measured; looked at. [look R15]
233. Cube World (Picroma). Store app 1128000. Used for: Measured; world "made up entirely of cubes". [look R16]
234. Trove (gamigo). Store app 304050. Used for: Measured; looked at. [look R17]
235. Core Keeper (Pugstorm). Store app 1621690. Used for: Measured; "mining sandbox". [look R18]
236. Don't Starve Together (Klei). Store app 322330. Used for: Measured; looked at. [look R20]
237. Monument Valley (ustwo games). Store app 1927720. Used for: Measured; one hue a level. [look R21]
238. Townscaper (Oskar Stålberg). Store app 1291340. Used for: Measured; looked at. [look R22]
239. Dorfromantik (Toukana Interactive). Store app 1455840. Used for: Measured; tile stack as interface. [look R23]
240. Islanders (GrizzlyGames). Store app 1046030. Used for: Measured; looked at. [look R24]
241. Astroneer (System Era). Store app 361420. Used for: Measured; a hue a planet. [look R25]
242. LEGO Builder's Journey (Light Brick Studio). Store app 1544360. Used for: Measured; one ground a scene. [look R26]
243. Into the Breach (Subset Games). Store app 590380. Used for: Measured; tiles marked on the board. [look R27]
244. Inscryption (Daniel Mullins Games). Store app 1092790. Used for: Measured; interface as objects. [look R28]
245. Wildfrost (Deadpan Games, Gaziter). Store app 1811990. Used for: Measured; units as cards. [look R29]
246. Stacklands (Sokpop Collective). Store app 1948280. Used for: Measured; the green exception. [look R30]
247. Tiny Glade (Pounce Light). Store app 2198150. Used for: Measured; "small diorama builder". [look R31]
248. Cloudpunk (ION LANDS). Store app 746850. Used for: Measured; voxel night city. [look R32]
249. Minecraft Dungeons (Mojang Studios, Double Eleven). Store app 1672970. Used for: The founder's look, measured. [look R33]
250. Minecraft Legends (Mojang Studios, Blackbird). Store app 1928870. Used for: The founder's look and interface, measured. [look R34]
251. Shogun Showdown (Roboatino). Store app 2084000. Used for: Measured; intent tiles over heads. [look R35]
252. Lil Gator Game (MegaWobble). Store app 1586800. Used for: Measured; cardboard enemies, notebook interface. [look R36]
253. Papetura (Petums). Store app 593640. Used for: Measured; paper under warm light. [look R37]
254. Okami HD (Capcom). Store app 587620. Used for: Measured; "Sumi-e ink art style". [look R38]
255. A Short Hike (adamgryu). Store app 1055540. Used for: Measured; looked at. [look R39]
256. Slay the Spire (Mega Crit). Store app 646570. Used for: Measured; looked at. [look R40]
257. Loop Hero (Four Quarters). Store app 1282730. Used for: Measured; cards become terrain. [look R41]
258. Monster Train (Shiny Shoe). Store app 1102190. Used for: Measured; stacked floors. [look R42]
259. Six tilt-shift "miniature fake" photographs. Wikimedia Commons; CC BY 2.0, BY 3.0, BY-SA 2.0, BY-SA 3.0. Used for: Measured; miniature cues. File names in look.md, "The 28 photographs by file name". [look R43]
260. Hokusai, Thirty-six Views of Mount Fuji (Great Wave, four copies; Red Fuji, two). Wikimedia Commons; public domain. Used for: Measured; print look. File names in look.md. [look R44]
261. Hiroshige, One Hundred Famous Views of Edo, six impressions. Wikimedia Commons, The Met; CC0. Used for: Measured; aged paper reads orange. File names in look.md. [look R45]
262. Four brick-toy exhibition layouts (Maastricht 2022, Terrassa 2015, Brighton 2009, Kyiv). Wikimedia Commons; CC BY 2.0, BY-SA 4.0, CC0. Used for: Measured; brick toys. File names in look.md. [look R46]
263. Six photographs of wooden toy blocks. Wikimedia Commons; CC BY 2.0, BY 4.0, BY-SA 3.0, BY-SA 4.0, CC0. Used for: Measured; raw wood reads orange. File names in look.md. [look R47]
264. Isometric pixel art samples ("Pixel Art Isometric Example" 1 to 3). Wikimedia Commons. Used for: The 2:1 step. [look R48]
265. Texture. Minecraft Wiki. Used for: 16×16 block textures. [look R50]
266. Teardown. Wikipedia. Used for: Voxel engine, 8-bit material palette, ray tracing. [look R51]
267. Cube World. Wikipedia. Used for: Voxel world, procedural generation. [look R52]
268. Monument Valley. Wikipedia. Used for: Japanese prints, minimalist sculpture, colour as cue. [look R54]
269. Townscaper. Wikipedia. Used for: Distorted grid, rule-made blocks. [look R55]
270. Intent. Slay the Spire wiki (Fandom), read through its API. Used for: Seven damage-band icons. [look R57]
271. Road to the IGF: Subset Games' Into the Breach. Game Developer, Joel Couture, 2018-02-23. Used for: Why telegraphing. [look R59]
272. Miniature faking. Wikipedia. Used for: What makes a scene read as a model. [look R60]
273. The Great Wave off Kanagawa. Wikipedia. Used for: Prussian blue; seven blocks. [look R61]
274. Froebel gifts. Wikipedia. Used for: Wooden cubes; Bauhaus; Wright. [look R62]
275. Image generation guide, Limitations. OpenAI developer documentation. Used for: Placement, characters, text. [look R63]
276. Introducing 4o image generation. OpenAI, 2025-03-25. Used for: 10 to 20 objects; listed limits. [look R64]
277. GenEval (Ghosh, Hajishirzi, Schmidt). arXiv 2310.11513, 2023. Used for: Counting 0.66, position 0.13, both IF-XL's, an open model; GenEval tested open models only (Tables 2 and 3, re-read by the check). [look R65, check R22]
278. How to Tame Your AI Pixel Art (Smirnov). DEV Community, 2025-07-30. Used for: Fake pixel grids. [look R66]
279. Generative AI Has a Visual Plagiarism Problem (Marcus, Southen). IEEE Spectrum, 2024-01-06. Used for: Generic prompts give franchise characters. [look R67]
280. MineDojo (Fan et al.). arXiv 2206.08853, 2022. Used for: The founder's web corpus. [look R68]
281. Knocker (folklore). en.wikipedia.org/wiki/Knocker_(folklore). Used for: Knockers, pasty offering, the 1956 petition. [story R5]
282. Robert Hunt, *Popular Romances of the West of England*, Second Series (1865). gutenberg.org/ebooks/59033. Used for: Knockers, miners' superstitions, Christmas Eve in the mines, Cornish terms. [story R6]
283. Coblyn. en.wikipedia.org/wiki/Coblyn. Used for: Welsh mine spirits. [story R7]
284. Bluecap. en.wikipedia.org/wiki/Bluecap. Used for: The blue flame, the exact wage, Cutty Soams. [story R8]
285. Kobold. en.wikipedia.org/wiki/Kobold. Used for: Kobel and Bergmännlein; Agricola's terms. [story R9]
286. Cobalt. en.wikipedia.org/wiki/Cobalt. Used for: Etymology from kobelt. [story R10]
287. Nickel. en.wikipedia.org/wiki/Nickel. Used for: Etymology from Kupfernickel. [story R11]
288. Gnome. en.wikipedia.org/wiki/Gnome. Used for: Paracelsus's coinage, 1566. [story R12]
289. Georgius Agricola, *De Re Metallica* (1556), tr. H. C. and L. H. Hoover (1912). gutenberg.org/ebooks/38015. Used for: The seven reasons a pit is abandoned; gentle spirits; cobalt note. [story R13]
290. Skarbnik (demon). pl.wikipedia.org/wiki/Skarbnik_(demon). Used for: The Polish mine spirit (cites Podgórscy 2005). [story R14]
291. El Tío. en.wikipedia.org/wiki/El_Tío. Used for: Bolivian mine devotion and taboos. [story R15]
292. The Mistress of the Copper Mountain. en.wikipedia.org/wiki/The_Mistress_of_the_Copper_Mountain. Used for: The Ural mine spirit and her taboos. [story R16]
293. Saint Barbara. en.wikipedia.org/wiki/Saint_Barbara. Used for: Patron of miners; customs. [story R17]
294. Glück auf. en.wikipedia.org/wiki/Glück_auf. Used for: The miners' greeting and its origin. [story R18]
295. Seven Whistlers. en.wikipedia.org/wiki/Seven_Whistlers. Used for: Whistling omen and miners. [story R19]
296. Mountain God. en.wikipedia.org/wiki/Mountain_God. Used for: Mountain gods; Sansin's depiction. [story R20]
297. D. L. and L. B. Thomas, *Kentucky Superstitions*, "Mine Superstitions". chestofbooks.com/fairy-tale/Kentucky-Superstitions/Mine-Superstitions.html. Used for: Taboos counted, nos. 3094 to 3110. [story R21]
298. Coal mining. en.wikipedia.org/wiki/Coal_mining. Used for: The damps; room and pillar; longwall. [story R22]
299. Firedamp. en.wikipedia.org/wiki/Firedamp. Used for: Firedamp and the other damps. [story R23]
300. Davy lamp. en.wikipedia.org/wiki/Davy_lamp. Used for: Blue cap test; the 1835 committee; lamps bought by miners. [story R24]
301. Sentinel species. en.wikipedia.org/wiki/Sentinel_species. Used for: Canaries: Haldane 1895, use from 1896. [story R25]
302. BBC On This Day, 30 December 1986, "Coal mine canaries made redundant". news.bbc.co.uk/onthisday (30 December). Used for: British canaries 1911 to the late 1980s; miners whistled to them. [story R26]
303. Glossary of coal mining terminology. en.wikipedia.org/wiki/Glossary_of_coal_mining_terminology. Used for: Face, goaf, cage, banksman, onsetter, lampman, deputy, trades, snap, contraband. [story R27]
304. Pennsylvania DEP, Bureau of Mine Safety, "Glossary: Mining Terms". pa.gov (DEP, mine safety training, mining terms). Used for: Adit, drift, crosscut, raise, pillar, gob, brattice. [story R28]
305. Ceri Thompson, "Colliery checks and tokens", Amgueddfa Cymru – Museum Wales (2013). museum.wales/articles/1072/Colliery-checks-and-tokens/. Used for: The check system. [story R29]
306. Stoping. en.wikipedia.org/wiki/Stoping. Used for: Stope, deadwork, flashes. [story R30]
307. Tailings. en.wikipedia.org/wiki/Tailings. Used for: Tailings, overburden, gangue. [story R31]
308. Headframe. en.wikipedia.org/wiki/Headframe. Used for: The tower's names. [story R32]
309. Man engine. en.wikipedia.org/wiki/Man_engine. Used for: Stepping rods; Harz and Cornwall. [story R33]
310. Law of superposition. en.wikipedia.org/wiki/Law_of_superposition. Used for: Oldest strata lowest. [story R34]
311. Gossan. en.wikipedia.org/wiki/Gossan. Used for: The iron hat over ore. [story R35]
312. Kimberlite. en.wikipedia.org/wiki/Kimberlite. Used for: Diamond pipes from great depth. [story R36]
313. Kola Superdeep Borehole. en.wikipedia.org/wiki/Kola_Superdeep_Borehole. Used for: The deepest hole; heat; findings. [story R37]
314. Well to Hell. en.wikipedia.org/wiki/Well_to_Hell. Used for: The legend and how it was made. [story R38]
315. Golem. en.wikipedia.org/wiki/Golem. Used for: Clay servants; emet and met; the Prague story's date. [story R39]
316. Popol Vuh. en.wikipedia.org/wiki/Popol_Vuh. Used for: The three tries at people. [story R40]
317. Lewis Spence, *The Popol Vuh* (1908). gutenberg.org/ebooks/56550. Used for: The wooden people's tools and animals turn on them. [story R41]
318. Nüwa. en.wikipedia.org/wiki/Nüwa. Used for: People of yellow earth and mud; mending the sky. [story R42]
319. Khnum. en.wikipedia.org/wiki/Khnum. Used for: The potter-god. [story R43]
320. Atra-Hasis. en.wikipedia.org/wiki/Atra-Hasis. Used for: Gods' strike; clay and blood; plague, drought, flood. [story R44]
321. Talos. en.wikipedia.org/wiki/Talos. Used for: The bronze guard with one vein. [story R45]
322. Dwarf (folklore). en.wikipedia.org/wiki/Dwarf_(folklore). Used for: Dwarfs from earth and Ymir; smiths; stone at daybreak. [story R46]
323. Ilmarinen. en.wikipedia.org/wiki/Ilmarinen. Used for: Forging the sky; iron's broken oath; the golden maiden. [story R47]
324. Demiurge. en.wikipedia.org/wiki/Demiurge. Used for: "Craftsman". [story R48]
325. Creation myth. en.wikipedia.org/wiki/Creation_myth. Used for: Earth-diver and emergence types. [story R49]
326. R.U.R.. en.wikipedia.org/wiki/R.U.R.. Used for: *Robota*, forced labour. [story R50]
327. Tartarus. en.wikipedia.org/wiki/Tartarus. Used for: The prison of the Titans. [story R51]
328. Hesiod, *Theogony*, tr. H. G. Evelyn-White. gutenberg.org/ebooks/348. Used for: The anvil's fall; bronze gates; warders. [story R52]
329. Yomi. en.wikipedia.org/wiki/Yomi. Used for: The sealed land of the dead. [story R53]
330. Descent of Inanna into the Underworld. en.wikipedia.org/wiki/Descent_of_Inanna_into_the_Underworld. Used for: Seven gates, a garment at each. [story R54]
331. King asleep in the mountain. en.wikipedia.org/wiki/King_asleep_in_the_mountain. Used for: The sleeper and the ravens. [story R55]
332. Homestead Acts. en.wikipedia.org/wiki/Homestead_Acts. Used for: 160 acres; five years; reversion. [story R56]
333. General Mining Act of 1872. en.wikipedia.org/wiki/General_Mining_Act_of_1872. Used for: Discovery, staking, claim size, abandonment. [story R57]
334. Klondike Gold Rush. en.wikipedia.org/wiki/Klondike_Gold_Rush. Used for: A year's supply; relays; the ice steps. [story R58]
335. The Long Winter (novel). en.wikipedia.org/wiki/The_Long_Winter_(novel). Used for: The winter of 1880–81. [story R59]
336. Giants in the Earth (novel). en.wikipedia.org/wiki/Giants_in_the_Earth_(novel). Used for: Settlers' hardships. [story R60]
337. Starving Time. en.wikipedia.org/wiki/Starving_Time. Used for: Jamestown's first winter losses. [story R61]
338. Company store. en.wikipedia.org/wiki/Company_store. Used for: Scrip and debt. [story R62]
339. Sixteen Tons. en.wikipedia.org/wiki/Sixteen_Tons. Used for: The song and the truck system. [story R63]
340. Minecraft Dungeons. en.wikipedia.org/wiki/Minecraft_Dungeons. Used for: Reference only: villain at the start. [story R65]
341. Minecraft: Story Mode. en.wikipedia.org/wiki/Minecraft:_Story_Mode. Used for: Reference only: tone, signatures. [story R66]
342. Don't Starve. en.wikipedia.org/wiki/Don't_Starve. Used for: Reference only: antagonist, darkness. [story R68]
343. Dwarf Fortress. en.wikipedia.org/wiki/Dwarf_Fortress. Used for: Reference only: tone; deep adamantine. [story R69]
344. Moria, Middle-earth. en.wikipedia.org/wiki/Moria,_Middle-earth. Used for: Reference only: "too greedily and too deep". [story R76]
345. Journey to the Centre of the Earth. en.wikipedia.org/wiki/Journey_to_the_Centre_of_the_Earth. Used for: Descent as a journey back in time. [story R77]

**This repository's documents and code**

346. HYPERDRAFT YARD brief. docs/yard/BRIEF.md. Used for: every owner ruling; 5.4, 5.10, 5.11, 5.14, 5.16; the maintainer's readings. [genre I1, deck I1, craft R54, siege I1, look R1, story R1, binds B, engine R1]
347. The stage graph. yard/harness/graph.ts (yard-trunk). Used for: stage order, gates and edges, the T1 gate. [genre I2, look R3, story R4, binds G, engine R4]
348. The YARD harness design. docs/yard/harness/DESIGN.md (yard-trunk). Used for: stage hand-overs and gates, the contract, chassis defaults, art and screen checks, tripwires; 6.2's defaults of method and default 10, and the T1 row's population ask, read for the check's corrections. [genre I2, craft R55, siege I2, look R2, story R4, binds D, engine R3]
349. Spire economy. docs/yard/research/spire-economy.md. Used for: Spire and Monster Train energy and draw. [deck I2]
350. The owner ledger. docs/yard/harness/owner-ledger.md (yard-trunk). Used for: rows L9, L18, L62, L75, L117, L119 and source marks; L123's growth-by-act lint (read for the check's corrections). [craft R55, binds OL, engine R5]
351. What a turn-search bot costs per decision. docs/yard/research/gap-search-bot-cost.md. Used for: step cost, hash merging, scry horizon. [siege I3]
352. The design checked against the ledger. docs/yard/harness/DESIGN-check-ledger.md (yard-trunk). Used for: row L58 (builder's references carry its bias); the 30-word anchor. [look R4, binds CL]
353. Pipeline design, T6 row. `docs/yard/harness/design-pipeline.md` on the trunk. Used for: Hue distance from earlier games. [look R5]
354. Art generation and animation. `docs/yard/research/art-pipeline.md`. Used for: Ink style easiest to palette-lock; tool limits. [look R6]
355. Art pipeline lessons. `docs/yard/research/art-lessons-local.md`. Used for: Sheet failures, drift, drawn text, dark subjects. [look R7]
356. Art route probe. `docs/yard/noir/style/PROBE.md`. Used for: Recipe, identity 60/60, transparency, throughput. [look R8]
357. Style B packet. `docs/yard/noir/style/packet-B.md`. Used for: Pulp colour rules, placement miss, pilot pass rate, ground per place. [look R9]
358. Art check measure. `yard/tools/art/check/measure.py` on the trunk. Used for: The colour method used here. [look R10]
359. Four Dollars' reference measures. `yard/tools/art/check/references/four-dollars.json` on the trunk. Used for: 40 covers; discarded and kept batches. [look R11]
360. Art check rules. yard/tools/art/check/rules.ts (yard-trunk). Used for: how the hue gate reads red plus orange; fields of a game's references file. [look R12, binds AR]
361. Four Dollars: the story. `docs/yard/noir/story-v2/STORY.md`. Used for: The first game's method; cast count; the colliery overlap. [story R2]
362. Writing a roguelike's story so it survives the next game. `docs/yard/noir/story-v2/for-the-harness.md`. Used for: The twelve story rules and their checks. [story R3, binds FH]
363. The build plan. docs/yard/harness/BUILD.md (yard-trunk). Used for: units X1, X3, X4, X5, M2, Y1, the rehearsal. [binds BU, engine R2]
364. The harness from the code outward (generic design). docs/yard/harness/design-generic.md (yard-trunk). Used for: the mechanic contract; what stays tied to the first game. [binds DG, engine R6]
365. The ledger as data. `yard/harness/ledger/rows.json` (yard-trunk). Used for: Every row's mark, binding, scope, holder. [binds R]
366. The row type. `yard/harness/ledger/schema.ts` (yard-trunk). Used for: Holder kinds, marks. [binds SC]
367. The ledger check. `yard/harness/ledger/check.ts` (yard-trunk). Used for: How pending rows are read. [binds LC]
368. H2's notes. `yard/harness/ledger/H2.notes.md` (yard-trunk). Used for: The growth-systems refusal, the hard-centre split. [binds H2]
369. Targets. `yard/harness/targets.ts` (yard-trunk). Used for: Source class of each target; growth systems, reward size, word budget. [binds T]
370. The check registry. `yard/harness/checks/registry.ts` (yard-trunk). Used for: What a gate may rest on. [binds REG, binds RGL]
371. The guarded list. `yard/harness/check-files.txt` (yard-trunk). Used for: Which files hold checks. [binds CF]
372. The story check runner. `yard/harness/checks/story/run.ts` (yard-trunk). Used for: Gate or advisory by rule kind. [binds SR]
373. The spine check. `yard/harness/checks/story/spine-must.check.ts` (yard-trunk). Used for: Rule 2's row and stages. [binds SM]
374. The fight-screen word check. `yard/harness/checks/screen/words-at-rest-fight.check.ts` (yard-trunk). Used for: The 30-word gate on any game. [binds WF]
375. The vibrancy and busyness check. `yard/harness/checks/art/vibrancy-and-busyness.check.ts` (yard-trunk). Used for: The T6 band and its anchors. [binds VB]
376. All check files. `yard/harness/checks/**` (yard-trunk) (29 files). Used for: Ids, classes, stages, rows. [binds CK]
377. All plant files. `yard/harness/plants/**` (yard-trunk). Used for: Which checks have plants. [binds PL]
378. Art references folder. `yard/tools/art/check/references/` (yard-trunk). Used for: Only Four Dollars has a file. [binds RF]
379. The parity data. `yard/harness/reference/parity.json` (yard-trunk). Used for: 15 screens to mark at T2. [binds PJ]
380. The parity table. `docs/yard/research/reference-parity.md`, section 5. Used for: The reference's screens: map, merchant, potions. [binds RP]
381. Four Dollars' mechanics bible. `docs/yard/noir/bible/01-mechanics.md`, 1, 2.8 to 2.14, 3.1, 3.2. Used for: Four Dollars' structures. [binds NB]
382. The genre glossary. `yard/packages/core/src/wiki.ts` (yard-trunk). Used for: Familiar names; the only "potion" in source. [binds WK]
383. D2's notes. `yard/notes/harness-D2.notes.md` (yard-trunk). Used for: The story checks' state and split. [binds D2N]
384. Trunk history. `git log` of the trunk worktree at `de8dadf0`. Used for: Which units landed. [binds LOG]
385. Trunk status. `git status` of the trunk worktree. Used for: D2's uncommitted files. [binds ST]
386. Missing files. `yard/harness/cmd/` (yard-trunk) and `yard/packages/core/src/` listings. Used for: No `new.ts`, no `mechanic.ts`. [binds LS1]
387. Source search. `yard/packages/core/src` (yard-trunk) and `content-noir/src`, searched for "potion" and "consumable". Used for: Four Dollars has no consumables. [binds GP]
388. This stage's brief. Given to stage T1 by the workflow, not a repository file. Used for: The maintainer's binding reading of B 5.16 and its list of what binds any game. [binds TB]
389. Audit of the tools, §10.3, 11, 12. `docs/yard/harness/audit-tools.md` (yard-trunk). Used for: Couplings; mechanics hard-wired; the size scale; the run layer's cost. [engine R7]
390. Wave 3c's integration record. `yard/notes/harness-wave-3c.md` (yard-join). Used for: X1 still to come; Y1 not built; pending rows. [engine R8]
391. Game state. `yard/packages/core/src/state.ts`. Used for: Encounter, run and screen shapes; schema 12; card instances; choices. [engine R9]
392. Actions. `yard/packages/core/src/actions.ts`. Used for: The closed action union; `endTurn`'s spend; `follow`'s route. [engine R10]
393. The step function. `yard/packages/core/src/engine/step.ts`. Used for: Routing by screen; legal actions; plays times targets. [engine R11]
394. Rules and slots. `yard/packages/core/src/rules.ts`. Used for: The two named slots; the op registry. [engine R12]
395. The content schema. `yard/packages/core/src/content.ts`. Used for: Cards, enemies, Scene, cases, waves, staging marks, `Place.dark`, economy, tuning. [engine R13]
396. The effect vocabulary. `yard/packages/core/src/ops.ts`. Used for: Ops, triggers, statics, counts, conditions; where each op is allowed. [engine R14]
397. Statuses. `yard/packages/core/src/statuses.ts`. Used for: The closed set of four. [engine R15]
398. Symbols. `yard/packages/core/src/symbols.ts`. Used for: The five symbols. [engine R16]
399. The player's turn. `yard/packages/core/src/engine/turn.ts`. Used for: Turn start and end; where the case track and Drunk are called; spend sets. [engine R17]
400. Encounters and plays. `yard/packages/core/src/engine/encounter.ts`. Used for: Start and finish; play checks and costs; arrivals. [engine R18]
401. Waves. `yard/packages/core/src/engine/waves.ts`. Used for: Rules 176 to 182. [engine R19]
402. Damage. `yard/packages/core/src/engine/damage.ts`. Used for: The one damage function; player or enemy only. [engine R20]
403. Card zones. `yard/packages/core/src/engine/zones.ts`. Used for: The draw, tied to Drunk's marks and pairs. [engine R21]
404. Status engine. `yard/packages/core/src/engine/statuses.ts`. Used for: Status application by unit. [engine R22]
405. The interpreter. `yard/packages/core/src/engine/interpreter.ts`. Used for: Frame stack; pausing. [engine R23]
406. Triggers and statics. `yard/packages/core/src/engine/triggers.ts`. Used for: Habits and relics in order. [engine R24]
407. The public sample. `yard/packages/core/src/engine/public-sample.ts`. Used for: What is hidden, and the one place to hide more. [engine R25]
408. Observation. `yard/packages/core/src/observe.ts`. Used for: The encounter view's first-game fields; `incoming`. [engine R26]
409. Events. `yard/packages/core/src/events.ts`. Used for: 45 event kinds; `UnitRef`. [engine R27]
410. The calendar. `yard/packages/core/src/run/days.ts`. Used for: The run layer's shape. [engine R28]
411. A new run. `yard/packages/core/src/run/new-run.ts`. Used for: Run setup. [engine R29]
412. Difficulty and souring. `yard/packages/core/src/run/difficulty.ts`. Used for: `enemyMaxHp`; `effectiveCase`. [engine R30]
413. Summon. `yard/packages/core/src/ops/summon.ts`. Used for: Arrivals mid-fight. [engine R31]
414. Attack. `yard/packages/core/src/ops/attack.ts`. Used for: Enemy attacks always hit the player. [engine R32]
415. Executable examples. `yard/packages/core/src/examples/types.ts`. Used for: The example format names symbols and statuses. [engine R33]
416. Mechanics entry. `yard/packages/mechanics/src/index.ts`. Used for: How the two mechanics plug in. [engine R34]
417. The case track. `yard/packages/mechanics/src/case/index.ts`, `case/progress.ts`. Used for: The slot's surface; progress. [engine R35]
418. Drinking. `yard/packages/mechanics/src/drink/index.ts`, `drink/drunk.ts`. Used for: A resource counter's template. [engine R36]
419. The probe pack. `yard/packages/content-probe/src/index.ts`. Used for: A pack on today's engine; its size. [engine R37]
420. The plant pack. `yard/packages/content-plant/src/index.ts`. Used for: A second pack on the same rules. [engine R38]
421. The anchor pack. `yard/packages/content-anchor/src/index.ts`. Used for: The first game kept whole on the same core. [engine R39]
422. The turn search. `yard/packages/sim/src/turn-search.ts`. Used for: Beam, node cap, chance samples, choices outside the tree; that the cap counts expansions (lines 475 to 528) and the note of a beam of 10 dropping a set-up play (lines 426 to 429), read for the check's corrections. [engine R40, check R17]
423. The leaf. `yard/packages/sim/src/eval.ts`. Used for: First-game terms; `drunkCost`; `waves`; `caseTurnsLeft`. [engine R41]
424. The forward model. `yard/packages/sim/src/model.ts`. Used for: Public keys; samples. [engine R42]
425. The bots. `yard/packages/sim/src/bots.ts`, `lookahead.ts` exports. Used for: The ladder; the lookahead bot. [engine R43]
426. The run policy. `yard/packages/sim/src/policy.ts`. Used for: Card features keyed to the first game. [engine R44]
427. Tier 0. `yard/packages/sim/test/tier0.test.ts`. Used for: Hard-wired to the first game. [engine R45]
428. The deck lab's pilot. `yard/packages/discover/src/pilot.ts`. Used for: The leaf's numbers refit on strong builds. [engine R46]
429. The text game's renderer. `yard/packages/protocol/src/text.ts`. Used for: Renders the first game's fields. [engine R47]
430. Action names. `yard/packages/protocol/src/names.ts`. Used for: Spend and scry names. [engine R48]
431. The text game's bin. `yard/packages/protocol/bin/play.ts`. Used for: Imports the first game. [engine R49]
432. The players' session. `yard/packages/players/bin/session.ts`. Used for: Its game table holds one game. [engine R50]
433. The client's README. `yard/packages/client/README.md`. Used for: The client's layout and loops. [engine R51]
434. The stage's scene. `yard/packages/client/src/stage/scene.ts`. Used for: Hero at a step's spot; enemies in slots. [engine R52]
435. Stage figures. `yard/packages/client/src/stage/actors.ts`. Used for: Pose sprites per figure. [engine R53]
436. The fight layout. `yard/packages/client/src/shared/layout/encounter.ts`. Used for: A row of figures over a painted plate. [engine R54]
437. Targeting. `yard/packages/client/src/encounter/targeting.ts`. Used for: Plays target enemy uids. [engine R55]
438. The gameplay loop. `yard/loops/game.ts`. Used for: `pnpm game`'s steps, packages named. [engine R56]
439. The workspace scripts. `yard/package.json`. Used for: Commands and the typecheck list. [engine R57]

**Added after the check** (outside sources read 2026-12-07; wiki pages read
as wikitext through each wiki's `api.php`; code read at `yard-join`)

440. Light Meter (Darkest Dungeon wiki). darkestdungeon.fandom.com/wiki/Light_Meter. Used for: Light from 100 to 0, its drain a segment, torches, and five bands of loot, critical hits, stress, enemy accuracy and damage, and surprise. [added A1, check R40]
441. Spelunky. en.wikipedia.org/wiki/Spelunky. Used for: Four areas, each harder, the later ones richer. [added A2, check R42, genre R72]
442. Ghost (HD) (Spelunky wiki). spelunky.fandom.com/wiki/Ghost_(HD). Used for: Arrival at 2:30 after a warning; death on touch; made against loitering and turtling; jewels it passes turn to diamonds. [added A3, check R41]
443. Noita (video game). en.wikipedia.org/wiki/Noita_(video_game). Used for: Eight biomes stacked downward with Holy Mountains between; wand editing; spells that cast the spells after them; every pixel simulated. [added A4, check R43, genre R73]
444. Wands (Noita wiki). noita.wiki.gg/wiki/Wands. Used for: Editing only in Holy Mountains; a shuffled wand against a fixed order. [added A5]
445. Expert Guide: Draw (Noita wiki). noita.wiki.gg/wiki/Expert_Guide:_Draw. Used for: The wand as a card game of deck, hand and discard; a modifier draws the next spell. [added A6]
446. Hound (Don't Starve wiki). dontstarve.fandom.com/wiki/Hound. Used for: Pack attacks every few days, growls heard at least twice, warning time and pack size by day survived. [added A7]
447. Boulder Dash (video game). en.wikipedia.org/wiki/Boulder_Dash_(video_game). Used for: Boulders that fall once the dirt beneath is gone. [added A8]
448. Dig Dug. en.wikipedia.org/wiki/Dig_Dug. Used for: Rocks that fall after the tile beneath is dug; crushing, with a bonus for several at once. [added A9]
449. Minecraft: Builders & Biomes Junior (Minecraft Wiki). minecraft.wiki/w/Minecraft:_Builders_%26_Biomes_Junior. Used for: Barns built from the typed blocks printed on an animal card; blocks knocked into the lava are lost. [added A10, craft R56]
450. Minecraft: Roll for Adventure: The Temple of the Charged Creeper (Minecraft Wiki). minecraft.wiki/w/Minecraft:_Roll_for_Adventure:_The_Temple_of_the_Charged_Creeper. Used for: It promises crafting; the page gives no rule. [added A11, craft R57]
451. Biomes (Core Keeper wiki). core-keeper.fandom.com/wiki/Biomes. Used for: Biomes farther from the Core, each in a direction the Core names; Cavelings. [added A12, check R39, genre R74]
452. The independent check. `docs/yard/delve/research/check.md`. Used for: Every correction in this file. [added A13, engine R65]
453. The forecast. `yard/packages/core/src/engine/forecast.ts` (yard-join). Used for: Hidden intents do nothing on the forecast's copy (`hideIntents`, line 160). [added A14, check R19, engine R58, engine R73]
454. The plan. `yard/packages/core/src/plan.ts` (yard-join). Used for: `hideIntents` read at line 170. [added A15, engine R59, engine R74]
455. The first game's boss relics. `yard/packages/content-noir/src/relics/boss.ts` (yard-join). Used for: A boss relic that grants one more energy and carries `hideIntents`. [added A16, check R19, engine R60]
456. The first game's vocabulary text test. `yard/packages/content-noir/test/vocab-text.test.ts` (yard-join). Used for: That relic's text, "Gain 1 more energy each turn. You cannot see enemy intents." [added A17, engine R61]
457. The run layer. `yard/packages/core/src/run/`, ten files (yard-join). Used for: 1,624 lines by `wc -l`. [added A18, check R16, engine R63]
458. The shared interface folder. `yard/packages/client/src/shared/ui/` (listing, yard-join). Used for: `CardFace.tsx` sits there, not under `card/`. [added A19, check R21, engine R64]
459. The text renderer. `yard/packages/core/src/text/render.ts` (yard-join). Used for: The `hideIntents` static has player-facing text (line 302). [added A20, engine R62]

**Added from the readers' files** (rows the readers added on 2026-12-08; merged by
`tools/refs.py new`, which joins rows with one normalised address: entries 460
to 580 outside sources, 581 to 593 this repository's)

460. Create New World, wikitext through api.php, revision 3910834. minecraft.wiki/w/Create_New_World. Used for: Parity: starting a world. [genre R75]
461. Tutorial hints, revision 3844285. minecraft.wiki/w/Tutorial_hints. Used for: Parity: the first-time hints. [genre R76]
462. Heads-up display, revision 3911259. minecraft.wiki/w/Heads-up_display. Used for: Parity: the bar and meters. [genre R77]
463. Inventory, revision 3911258. minecraft.wiki/w/Inventory. Used for: Parity: the inventory and its small grid. [genre R78]
464. Crafting Table, revision 3910726. minecraft.wiki/w/Crafting_Table. Used for: Parity: the crafting table. [genre R79]
465. Recipe book, revision 3903295. minecraft.wiki/w/Recipe_book. Used for: Parity: the recipe book and recipe unlocking. [genre R80]
466. Furnace, revision 3931730. minecraft.wiki/w/Furnace. Used for: Parity: the furnace and its fuel rule. [genre R81]
467. Chest, revision 3909538. minecraft.wiki/w/Chest. Used for: Parity: the chest. [genre R82]
468. Bed, revision 3933029. minecraft.wiki/w/Bed. Used for: Parity: sleeping and the night; the first tick a bed works. [genre R83]
469. Clock, revision 3916122. minecraft.wiki/w/Clock. Used for: Parity: time read from a held item. [genre R84]
470. Advancement, revision 3933039. minecraft.wiki/w/Advancement. Used for: Parity: the goals screen. [genre R85]
471. Game Menu, revision 3872455. minecraft.wiki/w/Game_Menu. Used for: Parity: the pause menu. [genre R86]
472. Statistics, revision 3883979. minecraft.wiki/w/Statistics. Used for: Parity: the statistics screen. [genre R87]
473. Map, revision 3916466. minecraft.wiki/w/Map. Used for: Parity: the map. [genre R88]
474. Enchanting Table, revision 3921560. minecraft.wiki/w/Enchanting_Table. Used for: Parity: enchanting and its partial preview. [genre R89]
475. Anvil, revision 3931699. minecraft.wiki/w/Anvil. Used for: Parity: the anvil. [genre R90]
476. Anvil mechanics, revision 3921312. minecraft.wiki/w/Anvil_mechanics. Used for: Parity: the anvil's costs and its refusal. [genre R91]
477. Trading, revision 3932989. minecraft.wiki/w/Trading. Used for: Parity: trading, ranks and prices. [genre R92]
478. Smithing Table, revision 3882723. minecraft.wiki/w/Smithing_Table. Used for: Parity: the ladder's top step. [genre R93]
479. Netherite Upgrade, revision 3898259. minecraft.wiki/w/Netherite_Upgrade. Used for: Parity: where the top step's template is found. [genre R94]
480. End Poem, revision 3846559. minecraft.wiki/w/End_Poem. Used for: Parity: the closing text and credits. [genre R95]
481. Template:Version, expanded through api.php on 2026-12-08. minecraft.wiki/w/Template:Version. Used for: The current editions: Java 26.3, Bedrock 26.66. [genre R96]
482. Java Edition Survival Test, revision 3737294. minecraft.wiki/w/Java_Edition_Survival_Test. Used for: The first survival release: one life, points for kills. [genre R97]
483. TrueAchievements, Minecraft (Xbox) achievements, archived 2025-10-05. web.archive.org/web/20251005023643/https://www.trueachievements.com/game/Minecraft/achievements. Used for: The founder's funnel on Xbox: 707,020 tracked holders. [genre R98]
484. TrueTrophies, Minecraft (PS4) trophies, archived 2026-02-13. web.archive.org/web/20260213175652/https://www.truetrophies.com/game/Minecraft-PS4/trophies. Used for: The founder's funnel on PS4: 165,400 tracked holders. [genre R99]
485. TrueSteamAchievements, Terraria achievements, archived 2026-10-13. web.archive.org/web/20261013043005/https://truesteamachievements.com/game/Terraria/achievements. Used for: Calibration of tracked members against all Steam players. [genre R100]
486. HowLongToBeat, seventeen more of the genre's games, read 2026-12-08. howlongtobeat.com/game/12740, /104760, /39386, /64365, /92093, /13500, /87873, /47169, /2675, /106758, /115311, /86112, /109776, /65013, /9149, /8932, /67295. Used for: Hours and submission counts. [genre R101]
487. Wikidata, property P2816 (HowLongToBeat ID), queried 2026-12-08. wikidata.org/wiki/Property:P2816. Used for: Each game's HowLongToBeat id. [genre R102]
488. Markus Persson, "Health and Food", The Word of Notch, 2009-05-20. web.archive.org/web/20090529032508/http://notch.tumblr.com/post/110459630/health-and-food. Used for: Health only from food, in the first plan. [genre R103]
489. Markus Persson, "My vision for survival", 2009-06-14. web.archive.org/web/20090622125511/http://notch.tumblr.com/post/123343045/my-vision-for-survival. Used for: Cliché fantasy, a hard game, the open question of a goal. [genre R104]
490. Markus Persson, "So what will be in the Survival Mode test?", 2009-08-28. web.archive.org/web/20090831215530/http://notch.tumblr.com/post/173896125/so-what-will-be-in-the-survival-mode-test. Used for: A goal to compare with others; no crafting yet. [genre R105]
491. Markus Persson, "Survival Mode test released!", 2009-09-01. web.archive.org/web/20110302153025/http://notch.tumblr.com/post/177210159/survival-mode-test-released. Used for: No crafting in the first test. [genre R106]
492. Markus Persson, "About the inventory screen", 2009-10-23. web.archive.org/web/20110302153313/http://notch.tumblr.com/post/220369246/about-the-inventory-screen. Used for: The inventory kept for the kit, crafting kept out of it. [genre R107]
493. Markus Persson, "Revised the plan about picking up items", 2010-01-03. web.archive.org/web/20101210103243/http://notch.tumblr.com/post/314617900/revised-the-plan-about-picking-up-items. Used for: Why dropped items vanish; chests as the answer. [genre R108]
494. Wayback Machine CDX listing of the blog's posts. web.archive.org/cdx/search/cdx?url=notch.tumblr.com/post/*. Used for: Finding the 2009 posts. [genre R109]
495. Dragon Quest Builders 2 (Dragon Quest Wiki), wikitext through /w/api.php. dragon-quest.org/wiki/Dragon_Quest_Builders_2. Used for: A cult that hates building as the reason for fights. [genre R110]
496. TerraFirmaCraft Field Guide (v4.2.13), Introduction and "Ores, Metal, and Casting". terrafirmacraft.github.io/Field-Guide/en_us/getting_started/. Used for: A harsher ladder's first steps; surface finds that mark a vein. [genre R111]
497. Wildfrost Wiki: Getting Started. https://wildfrostwiki.com/Getting_Started (api.php). Used for: hand of 6, one card a turn, redraw after 4 turns, wave bell, act order; two rows of three, act order, one card a turn, the wave bell. [deck R60, siege R88]
498. Wildfrost Wiki: Map. https://wildfrostwiki.com/Map (api.php). Used for: 9 fights, bosses at 3, 6, 8 and 9; 9 fights, the bosses. [deck R61, siege R91]
499. Wildfrost Wiki: The Snowbo Squad. https://wildfrostwiki.com/The_Snowbo_Squad (api.php). Used for: three waves, miniboss last. [deck R62]
500. Wildfrost review (Ruth Cassidy, Rock Paper Shotgun, 2023-03-30). https://www.rockpapershotgun.com/wildfrost-review (Wayback snapshot 2026-06-19). Used for: luck, random leaders, two short paths, no look-ahead. [deck R63]
501. Slice and Dice - You'll just keep rollin' (Matt Fuller, Thinky Games, 2022-06-04). https://thinkygames.com/reviews/slice-and-dice-youll-just-keep-rollin/ (Wayback snapshot 2026-08-31). Used for: enemies roll first and target; luck; early spikes. [deck R65]
502. Slice & Dice (buriedtreasure, 2021-07-13). https://buried-treasure.org/2021/07/slice-dice/. Used for: who attacks whom shown before the round; 20 levels. [deck R66]
503. Slice & Dice Wiki: Back-row. https://slice-and-dice.fandom.com/wiki/Back-row (api.php). Used for: back-row enemies. [deck R67]
504. Backpack Hero Wiki: Satchel, CR-8, Bestiary. https://backpackhero.wiki.gg/wiki/Satchel (api.php; CR-8 and Bestiary under the same path). Used for: levels grow the bag; four-square pieces in 5 by 11; pockets; reach of two; energy charges. [deck R68]
505. Backpack Hero Wiki: item pages. https://backpackhero.wiki.gg/wiki/Duct_Tape (api.php; Scimitar, Fish Sword, Ethereal Arrow, Archer's Wand, Mouse Wood, Organized List, Meal, Steak under the same path). Used for: reach vocabulary, energy a use, reorganize cost, energy from empty space. [deck R69]
506. Backpack Hero Wiki: Game Modes. https://backpackhero.wiki.gg/wiki/Game_Modes (api.php). Used for: 7-wide cap, difficulty modes. [deck R70]
507. Backpack Battles Wiki: Game Mechanics. https://backpackbattles.wiki.gg/wiki/Game_Mechanics (api.php). Used for: 63 tiles, 12 to 14 at start, stars and diamonds, rounds. [deck R71]
508. Backpack Battles Wiki: Fatigue. https://backpackbattles.wiki.gg/wiki/Fatigue (api.php). Used for: fatigue from 17 s, its reason. [deck R72]
509. Backpack Battles Wiki: Patch 0.3.5. https://backpackbattles.wiki.gg/wiki/Patch_0.3.5 (api.php). Used for: survival after 10 wins. [deck R73]
510. Inscryption Wiki: Act I. https://inscryption.fandom.com/wiki/Act_I (api.php). Used for: regions and their bosses. [deck R74]
511. Balatro review (Rhys Wood, TechRadar, 2024-02-28). https://www.techradar.com/gaming/balatro-review. Used for: runs of 20 to 30 minutes. [deck R75]
512. Balatro review (God is a Geek, 2024-03-18). https://godisageek.com/reviews/balatro-review/ (Wayback snapshot 2026-11-06). Used for: one missed target ends the run. [deck R76]
513. Balatro review (Softpedia). https://www.softpedia.com/reviews/games/pc/balatro-review-537494.shtml (Wayback snapshot 2025-09-23). Used for: luck in every run. [deck R77]
514. Dicey Dungeons Wiki: The Warrior's Welcome. https://diceydungeons.fandom.com/wiki/The_Warrior%27s_Welcome (api.php). Used for: floors, enemies a floor, the boss. [deck R78]
515. Dicey Dungeons Wiki: The Elimination Round: Warrior. https://diceydungeons.fandom.com/wiki/The_Elimination_Round:_Warrior (api.php). Used for: health and dice by level. [deck R79]
516. Beginner's Guide to Fights in Tight Spaces (iwantpie, Big Boss Battle, 2022-01-04). https://bigbossbattle.com/?p=75250. Used for: five sections, four rooms, five bosses. [deck R80]
517. How to Successfully Fight in Tight Spaces (Hapaxed, speedrun.com, updated 2021-04-14). https://www.speedrun.com/fights_in_tight_spaces/guides/s4j6e (read in the browser). Used for: mission objectives. [deck R81]
518. speedrun.com leaderboards, through its API. https://www.speedrun.com/api/v1/leaderboards. Used for: fastest verified run times. [deck R82]
519. Steam store pages, review summaries. https://store.steampowered.com/app/ (one page a game, by app id). Used for: review counts and shares. [deck R83, siege R94]
520. Minecraft: Roll for Adventure: The Temple of the Charged Creeper, the publisher's preview of the book's first 19 pages (Penguin Random House, 2025). https://www.penguinrandomhouse.com/books/742643/minecraft-roll-for-adventure-the-temple-of-the-charged-creeper-by-matt-and-marty-forbeck/ (Look Inside). Used for: Workshop crafting, recipe tables, carry limit, pickaxe dice, key items, combat dice, restart. [craft R58]
521. Diamant rulebook, English (Iello). https://iellogames.com/wp-content/uploads/2016/10/Diamant_Rulebook_EN_V1_Light.pdf. Used for: Treasure values, trap kinds, relic values; the designers. [craft R59]
522. Incan Gold game help (Board Game Arena), wikitext through api.php. https://en.doc.boardgamearena.com/Gamehelpincangold. Used for: The online deck's 14 treasures. [craft R60]
523. Dome Keeper wiki: Technical Terms, wikitext through api.php. https://domekeeper.wiki.gg/wiki/Technical_Terms. Used for: Cycle phases and length; wave weight from cycle and resources mined; the wave generator. [craft R61]
524. Dome Keeper wiki: Relic Hunt, wikitext through api.php. https://domekeeper.wiki.gg/wiki/Relic_Hunt. Used for: Relic chamber and nodes; final wave cannot lose the run; tile hardness by depth; bedrock. [craft R62]
525. Dome Keeper wiki: Minerals, wikitext through api.php. https://domekeeper.wiki.gg/wiki/Minerals. Used for: Drops per vein, deeper is more. [craft R63]
526. Dome Keeper wiki: General Upgrades, wikitext through api.php. https://domekeeper.wiki.gg/wiki/General_Upgrades. Used for: The countdown bar, the warning beep and the health meter as bought upgrades; cobalt repair. [craft R64]
527. Jon Bailes: Dome Keeper review (PC Gamer, 2022). https://www.pcgamer.com/dome-keeper-review/. Used for: Countdown and integrity as purchases; depth against carry; run lengths; staleness at ten hours. [craft R65]
528. Deep Rock Galactic: The Board Game rulebook (RulesPal). https://rulespal.com/deep-rock-galactic/rulebook. Used for: Turn of 3 actions and an event; pickaxe hits; hidden caves; eggs; drop pod; campaign carry-over. [craft R66]
529. Baba Is You wiki: FALL, wikitext through api.php. https://babaiswiki.fandom.com/wiki/FALL. Used for: Instant fall to a solid object; one object at a time. [craft R67]
530. Baba Is You wiki: Order of Operations, wikitext through api.php. https://babaiswiki.fandom.com/wiki/Order_of_Operations. Used for: Falls resolve within the turn, after movement and again after status. [craft R68]
531. Snakebird (video game) (Wikipedia). https://en.wikipedia.org/wiki/Snakebird_(video_game). Used for: Grid movement with gravity; 53 levels; reception; influence on Baba Is You. [craft R69]
532. Dora: Jelly no Puzzle (JayIsGames, 2013). https://games.jayisgames.com/review/jelly-no-puzzle.php. Used for: One space a click; falling and merging jellies; undo. [craft R70]
533. Puzzle Quest: Challenge of the Warlords (Wikipedia). https://en.wikipedia.org/wiki/Puzzle_Quest:_Challenge_of_the_Warlords. Used for: Turn-based match-three fight; tiles fall and refill; extra turns. [craft R71]
534. Orléans Big Box rules, English (dlp games, 2025), base game. https://cdn02.plentyone.com/9gjbo7zbn9p8/frontend/Spiele/Orleans_BigBox/OrleansBB_Regeln_EN_WEB_klein_2026_2.pdf. Used for: Follower draw, places filled over rounds, return to the bag, gear wheels. [craft R72]
535. Card Survival Wiki: Blueprints & Improvements, wikitext through api.php. https://cardsurvival.fandom.com/wiki/Blueprints_%26_Improvements. Used for: Staged blueprints, Time Points, tool wear, unlocks. [craft R73]
536. Baba Is You (Wikipedia). https://en.wikipedia.org/wiki/Baba_Is_You. Used for: Maker and year; rules as pushed word tiles; no outright failure, undo and restart. [craft R75]
537. The Reactor Core: Monster Train, 2020-06-04. the-reactor-core.netlify.app/posts/6-Monster-Train. Used for: 5 capacity a floor at the start, unit width. [siege R74]
538. Monster Train Wiki: Artifacts. monster-train.fandom.com/wiki/Artifacts. Used for: capacity artifacts and where they come from. [siege R75]
539. Into the Breach Wiki: Islands. intothebreach.fandom.com/wiki/Islands. Used for: eight regions, four missions then the headquarters, the final island after two. [siege R77]
540. Into the Breach Wiki: Volcanic Hive. intothebreach.fandom.com/wiki/Volcanic_Hive. Used for: the final mission in two phases. [siege R78]
541. Into the Breach originally had city-building and tech trees (Samuel Horti), PC Gamer, 2019-03-23. pcgamer.com/into-the-breach-originally-had-city-building-and-tech-trees-creators-reveal (Wayback snapshot 2026-06-14). Used for: what was cut, and why. [siege R79]
542. GDC 2019 Talks: Into the Breach and Dead Cells (notes on the talks), 2019-04-11. stevelilleyschool.blogspot.com/2019/04/gdc-2019-talks-into-breach-and-dead.html. Used for: the postmortem's points. [siege R80]
543. 'Into the Breach' Design Postmortem (Matthew Davis, GDC 2019), recording. youtube.com/watch?v=s_I07Iq_2XM (also gdcvault.com/play/1025772, marked free). Used for: that it is free; chapter titles. [siege R81]
544. Into the Breach solver, README, 2026-10-20. github.com/ancientastronauttheorist/into-the-breach-solver. Used for: proven-optimal turns, their cost, Unfair runs. [siege R82]
545. Into the Breach Solver (itbs). github.com/WielkiZielonyMelon/itbs. Used for: a second solver. [siege R83]
546. Inscryption Modding API wiki: Custom Maps and Encounters. github.com/InscryptionModding/InscryptionAPI/blob/main/docs/wiki/map.md. Used for: turn plans, replacements, difficulty windows. [siege R84]
547. Marvel Snap Wiki: Locations. marvelsnap.fandom.com/wiki/Locations. Used for: 4 slots a side, reveal turns, location rules. [siege R85]
548. marvel-snap-bot. github.com/AdriaGual/marvel-snap-bot. Used for: a computer-vision bot. [siege R86]
549. marvel-snap (simulator). github.com/utilForever/marvel-snap. Used for: a simulator with reinforcement learning. [siege R87]
550. Wildfrost Wiki: Mobile Campfire. wildfrostwiki.com/Mobile_Campfire. Used for: a row holds 3. [siege R89]
551. Wildfrost Wiki: Leech. wildfrostwiki.com/Leech. Used for: a filled enemy place halts reinforcements. [siege R90]
552. 7 Days to Die announcements and patch notes, read through Steam's news API. store.steampowered.com/news/app/251570. Used for: exploit fixes, 2020 and 2022. [siege R92]
553. Cataclismo review (Tom Sykes), PC Gamer, 2025-03-18. pcgamer.com/games/strategy/cataclismo-review (Wayback snapshot 2026-07-14). Used for: height and stairs, the idle first night. [siege R93]
554. Hytale (Hypixel Studios). hytale.com/media, the Screenshots gallery. Used for: Measured; looked at. [look R69]
555. Vintage Story (Anego Studios). vintagestory.at/media.html. Used for: Measured; looked at. [look R70]
556. Veloren (its contributors). Wikimedia Commons, Category:Screenshots of Veloren; CC0, GPLv3. Used for: Measured; voxel figures. [look R71]
557. Luanti, formerly Minetest (its contributors). Wikimedia Commons, the Minetest 5.3.0 screenshots; CC BY-SA 4.0. Used for: Measured; the clone's square-headed figure. [look R72]
558. Paper Mario: The Thousand-Year Door (Intelligent Systems, Nintendo), 2024. Nintendo store product page, its gallery (nintendo.com). Used for: Measured; the stage battle. [look R73]
559. SteamWorld Dig 2 (Image & Form). Store app 571310. Used for: Measured; Tearaway's substitute. [look R74]
560. Minecraft for Windows (Mojang Studios). Microsoft Store product 9NBLGGH2JHXJ (apps.microsoft.com), through its public catalogue API. Used for: The founder's base game, measured. [look R75]
561. Six photographs of paper models. Wikimedia Commons; CC0, CC BY 2.0, BY 3.0, BY-SA 3.0, BY-SA 4.0. Used for: Measured; printed card. [look R76]
562. Lego clone. Wikipedia. Used for: The brick's shape refused as a trademark (EU, 2010); the minifigure's shape mark upheld (2015). [look R77]
563. June Nash, *We Eat the Mines and the Mines Eat Us* (1979; 1993 edition), read through archive.org's full-text search passages. archive.org/details/weeatminesminese0000nash. Used for: El Tío as Huari, owner of the hills; the two offerings; the plea not to eat workers; the Oruro plagues. [story R78]
564. Ronald M. James, "Knockers, Tommyknockers and the Question of Ghosts", University of Exeter, Institute of Cornish Studies (after September 2023). exeter.ac.uk/research/centres/ics/research/cornish-diaspora/knockerstommyknockersandthequestionofghosts/. Used for: Settling timbers; from guiding to warning; tommyknockers; clay images and crusts of bread. [story R79]
565. Ronald M. James, "Knockers, Knackers, and Ghosts: Immigrant Folklore in the Western Mines", *Western Folklore* 51:2 (1992), 153–177; page 153 only. jstor.org/stable/1499362 (JSTOR's preview). Used for: Grass Valley's cellar mills explained to children as tommyknockers. [story R80]
566. Wirt Sikes, *British Goblins* (1880). gutenberg.org/ebooks/34704. Used for: Coblynau; Wichtlein and kobolds; basilisks; the fairy coal mine; the Heldenbuch's dwarfs; knocking explained. [story R81]
567. Katharine Briggs, *An Encyclopedia of Fairies* (1976; 1978 printing). archive.org/details/an-encyclopedia-of-fairies-hobgoblins-brownies-bogies-and-ot. Used for: Blue-cap; Cutty Soams; Coblynau; Knockers (Ransom Mine, Barker's knee, Captain Mathy, Wright's taboos); mine goblins. [story R82]
568. Barbara Piaskowska, "Dyskoteka Kopalnia Soli Bochnia", VisitMałopolska, the Małopolska region's tourism portal. visitmalopolska.pl/-/kopalnia-soli-w-bochni-dyskoteka. Used for: The skarbnik at Bochnia salt mine: his rules, his help, whistling, the long wandering. [story R83]
569. Jacek Okoń, "Powieść 'Krety' Artura Gruszeckiego jako monografia środowiska górniczego w Zagłębiu Dąbrowskim u schyłku XIX wieku", *Górnik Polski* (Zeszyty Naukowe MGW w Zabrzu) 8–9. archive.org/details/powiesc_krety_artura_gruszeckiego_jako_monografia_srodowiska_gorniczego_w_zagleb. Used for: The skarbnik in the novel *Krety* (1897): warnings, taboos, pardon, shapes, origin. [story R84]
570. *Świat Młodych*, 4 December 1982, no. 120, read through archive.org's full-text search passages. archive.org/details/swiat-mlodych-1982-12-04-nr-120. Used for: "One must not whistle below" for the skarbnik. [story R85]
571. "Beneath the Surface: The Occult Inspirations of Poland's Legendary Naive Artist Coal Miners", Culture.pl, read at the Wayback Machine (capture of 2024-12-14). culture.pl/en/article/beneath-the-surface-the-occult-inspirations-of-polands-legendary-naive-artist-coal-miners. Used for: Silesian miners on demons, Saint Barbara and the skarbnik. [story R86]
572. Eilís Phillips, "Ghosts, Angels & Death Omens: The Seven Whistlers in Mining Folklore", Folklore Thursday, 18 May 2017, read at the Wayback Machine (capture of 2026-10-24). folklorethursday.com/halloween/ghosts-angels-death-omens-seven-whistlers-mining-folklore/. Used for: The 1853 origin story; the sound; the plain explanations; who feared it. [story R87]
573. Kat Eschner, "The Story of the Real Canary in the Coal Mine", *Smithsonian Magazine*, 30 December 2016, read at the Wayback Machine (capture of 2024-03-05). smithsonianmag.com/smart-news/story-real-canary-coal-mine-180961570/. Used for: The reviving cage; why canaries; the electronic nose. [story R88]
574. Allen J. Christenson, *Popol Vuh: Sacred Book of the Quiché Maya People* (Mesoweb, 2007; electronic edition of the 2003 translation). mesoweb.com/publications/Christenson/PopolVuh.pdf. Used for: Xibalba's lords, road, houses and terms; the wooden people; K'iche' belief today. [story R89]
575. Dennis Tedlock, *Popol Vuh: The Mayan Book of the Dawn of Life* (1986 printing), read through archive.org's full-text search passages. archive.org/details/popolvuhmayanboo00tedl. Used for: Tedlock's first names for the lords and houses. [story R90]
576. Dennis Tedlock, *Popol Vuh: The Mayan Book of the Dawn of Life* (revised edition, 1996), read through archive.org's full-text search passages. archive.org/details/popolvuhmayanboo0000unse. Used for: Tedlock's revised names; *ajal mes*; the snatch-bats. [story R91]
577. Stephen Stratton, *Tomb Raider: Underworld*, Prima Games guide (2008), read through archive.org's full-text search passages. archive.org/details/tombraiderunderw0000stra. Used for: Reference only: Xibalba as a level; the Rattling House key. [story R92]
578. J&P Voelkel, *The Jaguar Stones: Middleworld* (2010 edition), read through archive.org's full-text search passages. archive.org/details/middleworld00voel. Used for: Reference only: Tedlock's 1996 lord names in a novel series. [story R93]
579. Camazotz. en.wikipedia.org/wiki/Camazotz. Used for: The name's K'iche' parts; its uses in a novel, a role-playing game and a television series. [story R94]
580. Maya Hero Twins. en.wikipedia.org/wiki/Maya_Hero_Twins. Used for: Reference only: the twins in three games. [story R95]
581. The ledger check, run. `pnpm yard ledger check` in `yard` (yard-trunk) at 90876505. Used for: 202 rows; holders and pending units; it writes nothing. [binds LCK]
582. The run's late notes. `yard/runs/delve/late-notes.md` (yard-trunk). Used for: LN6 to LN10, the maintainer's rows. [binds RN]
583. The new wave's integration record. `yard/notes/harness-wave-new.md` (trunk 90876505). Used for: X1, Y1, D2 and L1 merged; what `--game` reaches; rows rebound; nine rows still pending on Y1. [engine R66, binds WN]
584. The wiki package. `yard/packages/wiki/src/game.ts`, `src/cases.ts`, `bin/which-game.ts`, the headers of `src/*.ts` (trunk 90876505). Used for: The wiki reads Four Dollars' data; refuses a game with no wiki. [engine R67]
585. The art tools. `yard/tools/art/*.ts` headers; `check/game.ts`, `check/record.ts` (trunk 90876505). Used for: M2's subject: image jobs from the first game's bible; the art check's list for a content game, one idle an enemy; only the first game's references recorded. [engine R68, binds AG]
586. The client's art catalog. `yard/packages/client/src/shared/assets/catalog.ts` (trunk 90876505). Used for: Three poses an enemy: idle, attack, hit. [engine R69, binds EP]
587. The deck lab. `yard/packages/discover/src/` (`types.ts`, `tags.ts`, `shape.ts`, `discover.ts`, `lab.ts`, `later.ts`, `pilot.ts`; headers of the rest) (trunk 90876505). Used for: Schema, not content; the first game's usage masks and the "spend" finding. [engine R70]
588. The first game's content lints. `yard/packages/content-noir/test/lints.test.ts`, `test/encounter-lints.ts` (trunk 90876505). Used for: About 25 numbered lints as the game's own tests; lint 22. [engine R71, binds LNT]
589. The view and the event fold. `yard/packages/core/src/view.ts` (trunk 90876505). Used for: Tier 0's fold and its first-game fields. [engine R72]
590. The client's input specs. `yard/packages/client/gfx/input/` (trunk 90876505). Used for: 24 spec files and 106 tests on the first game's frames; the rows they hold. [engine R75, binds IN]
591. Delve's scaffold pack. `yard/games/delve/content/index.ts` (trunk 90876505). Used for: The stand-in pack: five plain cards, a junk card, one enemy. [engine R76]
592. The search probe. `docs/yard/delve/research/engine/probe-search.ts`, `probe-search.json`, `probe-search.test.ts`. Used for: Finding 10's measures and their population. [engine R77]
593. T0's result. `yard/runs/delve/results/T0/r1/p0.json` (trunk 90876505). Used for: The pack compiles, plays in the text game and passes `pnpm game --game delve`; the rows intake wrote. [engine R78, binds T0R]

**Added for the gaps** (pages the readers had not reached, read on 2026-12-08 through the Wayback
Machine, a site's own API or the browser; merged by `tools/refs.py new`)

594. "What was your first day/night in Minecraft like?", r/Minecraft, 2016-07-22, 41 comments; the old.reddit page as the Wayback Machine kept it on 2023-06-06. web.archive.org/web/20230606135849/https://old.reddit.com/r/Minecraft/comments/4u3ygg/what_was_your_first_daynight_in_minecraft_like/. Used for: 30 first-day and first-night stories, coded; the thread R19 quotes. [genre R112]
595. Slice & Dice: strategic monster-battling roguelike with tons of variety (Verity Townsend, Automaton, 2024-03-26). https://automaton-media.com/en/news/slice-dice-strategic-monster-battling-roguelike-with-tons-of-variety/ (read through the site's WordPress API). Used for: rerolls a turn, and why. [deck R84]
596. Oliver Brandt: Stacklands review (Sports Illustrated, 2024-04-11, Switch), the Wayback Machine's copy of 2024-08-15. https://web.archive.org/web/20240815162314/https://videogames.si.com/reviews/stacklands-review. Used for: Clutter as part of the fun; recipes worked out alone; no recipe pinned. [craft R76]
597. Nicole Clark: Stacklands review (Polygon, dated 2022-12-01, PC), the Wayback Machine's copy of 2023-04-08. https://web.archive.org/web/20230408174057/https://www.polygon.com/reviews/23485121/stacklands-review-roguelite-management-sim-deck-builder. Used for: Finding recipes as fun; piles scattered; the late game's battle planning. [craft R77]
598. "Going Rogue: Monster Train" (Gwen C. Katz, Nightwell Games), Medium, 2023-11-27. medium.com/p/de73fde50fea (refused, and its JSON too; read through the Wayback Machine's copy of 2024-12-12). Used for: the floors as three axes; sums past mental arithmetic; the runaway victory; run length. [siege R95]
599. "Going Rogue: Fights in Tight Spaces" (Gwen C. Katz, Nightwell Games), Medium, 2024-05-31. medium.com/p/220fae60d477 (refused; read through the Wayback Machine's copy of 2025-01-19). Used for: small cluttered arenas; facing and fixed intents; linear combos; run length. [siege R96]
600. "How Fights in Tight Spaces blends turn-based tactics with the action of John Wick" (Shaan Joshi), Epic Games Store, 2024-02-28. store.epicgames.com/news/how-fights-in-tight-spaces-blends-turn-based-tactics-with-the-action-of-john-wick (refused; read through the store's content API). Used for: cards as the hero's improvisation; space control over damage. [siege R97]

## Belongs to one game

Merged from the eight files' lists. Names, creatures, characters, looks and
terms that are one game's or one work's property or signature. None appears in
delve; the right column is the generic word to use. Rows the readers disagree
on are marked and discussed in section 5 (D8 to D11). Folk words (knocker,
kobold, golem, gnome) and the plain word "delve" are public [read: story §12;
genre §8].

A word that predates a game or runs across the genre is generic: only that
game's exact use and look of it are owned, and the row says which use [judged:
check §2.2]. Rows marked "(added)" come from the check and the reading after
it. Those for Darkest Dungeon, Spelunky, Noita, Don't Starve's hounds,
Boulder Dash, Dig Dug, the junior cube game and Core Keeper's Cavelings are
[read: added A1 to A5, A7 to A10, A12]. A row or cell that ends in a bracket
was read, or judged, by the reader it names. The rest are [judged: general
knowledge, not read; T2's naming pass checks each against the game's wiki].

One hazard is the chassis's own word, not a game's: the engine calls shield
points `block` and `gainBlock`, and in a world of blocks "Block 5" on a card
names the wrong thing [read: check §2.1, from `core/src/ops.ts`; judged]. X3's
word table is where delve renames it [inferred].

### The founder (the block-world game the owner named) and its spin-offs

| Not ours | Use instead |
|---|---|
| Minecraft, Mojang; the name, logo and title lettering | the block-world genre; delve's own title (T2) |
| Steve, Alex; the square-headed box figure | the player, the miner; delve's own cast and figure |
| Creeper: the silent green four-legged stalker that hisses, then bursts; its hiss | a creature that bursts, with its own look and a shown tell, never a silent stalker (D11) |
| Enderman: the tall black teleporter angered by a look | no generic; an original creature |
| Ender Dragon on an island of pillars with healing crystals; the End; the End Poem; eye of ender; ender pearl; the stronghold portal of twelve frames | the last boss; the far place; an ending scene; a guide-stone; a thrown token |
| The Nether; the Overworld; a rectangular dark-stone portal frame lit by fire | the surface; the deep or underworld; a gate |
| Ghast, Blaze, Piglin, Hoglin, Wither, Wither Skeleton, Magma Cube, Wildfire, Silverfish, Warden, Sculk, the Deep Dark, Iron Golem | original creatures, each its own picture |
| Zombie and skeleton as its night creatures (siege); genre holds a walking corpse, a bone archer and a big spider to be folklore stock (D9) | creatures of our own look |
| Illager, Pillager, raids, Bad Omen, Raid Omen, the raid bell | raiders, a raid in delve's words, a warning |
| Villagers with large noses trading for emeralds | a trader, townsfolk, coin |
| Netherite | an original rare metal |
| Deepslate and its other coined deep-stone names | deep stone |
| Redstone, red conductive dust | wire, signal, circuit |
| Elytra, Totem of Undying | items of our own |
| The tool ladder wood, stone, iron, gold, diamond, netherite in that order and colours; the cyan diamond pickaxe (genre holds the tier kinds generic, D8) | an original material ladder in our own colours; a gem tier not drawn cyan |
| The 3x3 crafting grid where recipe shape matters; the nine-slot hotbar; heart and drumstick rows; green experience orbs | a workbench and recipes; our own glyphs and panels; health and food as icons; experience |
| 16-pixel block textures; the grass block's green top on dirt sides; box creatures with pixel faces | blocks drawn in code in our own treatment; organic creatures or another construction |
| The red striped explosive block with a white label | a charge |
| Numbered light levels as the spawn rule; the 20-minute day; the bed that skips the night | darkness, lit and unlit; our own day rule |
| C418's and Lena Raine's music, "Sweden", "Wet Hands" | CC0 music and synthesized sounds of our own |
| "Vibrant Visuals" and path-traced realistic block light as a look (also Teardown's) | stylised light |
| Herobrine, the Far Lands (fan lore) | not used; no ghost-double of the player |
| "Punch a tree" as a phrase | gather wood by hand |
| Minecraft Dungeons: Arch-Illager, Orb of Dominance, Heart of Ender | the villain, a cursed object |
| Minecraft: Story Mode: Order of the Stone, Wither Storm | none |
| Ravensburger's licensed line: the 4x4x4 wooden block cube and its top-plus-two-sides rule; (added) the junior game's 3x3x3 cube over lava | a dig grid of our own design |
| (added) A struck figure tinted red and knocked back; death by tipping onto its side, then a puff of white smoke; the short hurt grunt | delve's own hit reaction (recoil, squash, a flash in the treatment's palette) and its own death |
| (added) The ten-step crack overlay on a block being mined; a drop as a small spinning, bobbing cube; the black outline on the aimed block | delve's own dig mark and pickup |
| (added) The enchantment glint (a purple shimmer on an item); the enchanting table's three offers with lapis and runic glyphs; the anvil | delve's own upgrade mark |
| (added) The square sun and square moon | a sun and moon in delve's treatment |
| (added) Its pixel lettering; yellow tilted splash text on the title; grey bevelled inventory slots; the furnace's flame-and-arrow progress; the armour-icon row; "You died!" over a Respawn button | delve's own type, panels and death screen |
| (added) Slime as a green cube that splits; Phantom (the night flyer that hunts a player who has not slept); Creaking (the tree creature that freezes while watched); Shulker, Guardian, Drowned, Husk, Stray; the pumpkin-headed snow golem; the spider jockey | original creatures, each its own picture |
| (added) Netherrack, glowstone, soul sand, end stone, prismarine | deep stone, glow stone, in our own words |
| (added) Minecraft Legends: the Host, allays, the Firsts (of Stone, Oak, Brick, Diorite), the Great Hog, the Well of Fate, the named hordes | raiders, helpers and builders of our own |
| Its achievement and advancement names (Taking Inventory, Getting Wood, Benchmarking, Acquire Hardware, DIAMONDS!, Into Fire, The End?, Cover me in debris); the notices "Advancement Made!", "Goal Reached!", "Challenge Complete!" [read: genre R98, R99, R85] | goals and notices in our own words |
| Trader rank badges of stone, iron, gold, emerald and diamond [read: genre R92] | ranks shown in our own way |
| The licensed role-playing game's adventure, The Temple of the Charged Creeper [judged: craft] | a ruin of our own |

### The genre's other games

| Not ours | Whose | Use instead |
|---|---|---|
| Terraria; the Guide; Eye of Cthulhu, Wall of Flesh, Moon Lord, Plantera, Skeletron | Terraria | a guide figure; bosses of our own |
| (added) King Slime, Eater of Worlds, Demon Eye; Life Crystal (+20 health); the housing rule (a lit room with a table, a chair and a door, and a townsperson moves in); the event nights Goblin Army, Pumpkin Moon, Frost Moon, Solar Eclipse, Slime Rain | Terraria | our own bosses, nights and arrival rule |
| Hardmode; the Hallow, the Corruption, the Crimson; "Pickaxe power"; "Ooo! Shiny!" | Terraria | the world turns harder; blighted ground; tool tier; a first-ore moment |
| Blood Moon as Terraria's event (its rules, its look) and 7 Days to Die's Blood Moon Horde; Game Stage; a horde every seventh night. The name "blood moon" itself is folk and astronomical, used across the genre | Terraria, Kingdom, 7 Days to Die | a worse night or the long night, named our own way; threat level |
| The speaking Core in a central chamber, the Great Wall, Glurch, Ghorm, Malugaz, the Titans; (added) Cavelings | Core Keeper | the centre, relics, bosses of our own; cave folk of our own; story allows no core-at-the-start (D10) |
| The Forsaken, Eikthyr, Bonemass, Moder, Yagluth; Hugin and Munin as tutor ravens | Valheim | bosses of our own; a guide |
| Temporal stability, temporal storms, drifters, the Rust World, seraph | Vintage Story | a stability meter, a storm, creatures of our own |
| The Builder as a chosen title, Malroth, Hargon, Alefgard, the Dragonlord, the Children of Hargon [read: genre R110]; Toriyama's designs; the blue drop-shaped slime | Dragon Quest Builders | a builder hero, a companion, a villain of our own; original designs |
| The Ruin, the Protectorate, Esther | Starbound | our own |
| Charlie, the Night Monster; Maxwell, Maxwell's Door, Wilson; gothic scratchy cut-outs; the brain sanity meter; (added) hound attacks heralded by growling, Hound Mounds, Varg, red and blue hounds | Don't Starve | darkness that attacks, by our own rule and look; the villain; a door; a raid with a tell of our own |
| (added) The light meter and its torch as a party resource; its bands Radiant, Dim, Shadowy, Dark and Black as Pitch; the Shambler | Darkest Dungeon | light in delve's own rule, look and words |
| (added) The ghost that comes for loiterers, "A terrible chill runs up your spine!", ghostrunning; Kali's altars; the damsel | Spelunky | a pursuer of our own, with its own warning |
| (added) Holy Mountains; wands of ordered spells and their stats (Spells/Cast, Cast Delay, Shuffle); the Sampo, Kolmisilmä, minä; enemies named from Finnish myth (Hiisi, Iku-Turso) | Noita | a safe place between depths; a tool built in order, in our own terms |
| (added) Rockford; the amoeba, butterflies and fireflies of its caves | Boulder Dash | a digger and cave creatures of our own |
| (added) Dig Dug (Taizo Hori), Pookas, Fygars; the air pump that inflates an enemy until it bursts | Dig Dug | a digger, creatures and a tool of our own |
| The grue, "eaten by a grue" | Zork | darkness that attacks |
| Rusty, Tumbleton, Steambots; a steam robot who inherits a mine; steam-powered robot miners and the town El Machino (SteamWorld Dig 2) [read: look R74] | SteamWorld Dig | a mining town, a miner, an inherited claim |
| The Dome, the Keeper, the Engineer, Relic Hunt, Drillbert; iron, water and cobalt as the three resources; a glass dome defended between digs; the Hostile Proximity Meter [read: craft R64] | Dome Keeper | a shelter, the digger, the deep prize, the shaft head |
| "Rock and Stone", Hoxxes, Glyphids, Dreadnoughts, dwarf miners of a space company; (added) Molly (the mule that carries the haul to the pod), Bosco, Morkite, Nitra, the Lootbug, the Bulk Detonator, the call to extraction; Aquarq, the M.U.L.E. [read: craft R66] | Deep Rock Galactic | miners, a cave world, burrowing beasts; a pack beast, a drone, ores of our own |
| Orbis, the Kweebec, the Trork; the Gaia temple and portal [read: look R69] | Hytale | peoples and places of our own |
| "Losing is fun"; deep adamantine columns over the underworld; Forgotten Beasts | Dwarf Fortress | a deep metal; deep beasts |
| Moria, mithril, the Balrog, dwarves who "dug too greedily and too deep" | Tolkien | a deep metal; what waits below (the folk form) |
| Knockermen | Pratchett's Discworld | knockers |
| *The Tommyknockers* (a buried ship) | Stephen King | knockers |
| The Underdark | Dungeons & Dragons | the deep |
| Xibalba as a level; a "Rattling House" key [read: story R92] | *Tomb Raider: Underworld* | the deep; a house of trial named our own way |
| Xbalanque as a playable character; the Hero Twins as heroes [read: story R95] | *Smite*, *Genshin Impact*; *Civilization VI* | twins of our own, if any |
| Camazotz as a dark planet ruled by IT; as a realm's name [read: story R94] | *A Wrinkle in Time*; *Stranger Things* | a death bat of our own, not named after the myth |
| Tedlock's English names for Xibalba's lords, reused by the *Jaguar Stones* novels; Christenson's English names for the lords and houses [read: story R90, R91, R93, R89] | the translators; *The Jaguar Stones* | lords and houses named our own way |
| Voxel neon delivery city in the rain | Cloudpunk | a city of our own |

### Card, board, tactics and puzzle games

| Not ours | Whose | Use instead |
|---|---|---|
| Slay the Spire, the Spire, the Heart; Neow, Ancients; Ascension; Ironclad, Silent, Defect, Watcher, Regent, Necrobinder, Osty; Stars, Sly, Doom; Demon Form, Adrenaline, Twin Strike; Burning Blood, Singing Bowl, Frozen Eye | Slay the Spire 1 and 2 | the reference game; the run's opening choice; a difficulty tier (Hard); heroes and cards of our own; a lasting power that grows each turn; an always-welcome card; a multi-hit card; a relic |
| Strength, Dexterity, Vulnerable, Weak, Frail, Poison as a set of names; the sword intent icons that grow with damage | Slay the Spire | delve's own status words (the wiki maps them); our own intent glyphs |
| Energy spent on cards against shown intents, as the defining choice | Slay the Spire | not delve's defining mechanic (B 5.16) |
| (added) The rest site's campfire with Rest and Smith; the "?" event room; elite and boss marks on a parchment branching map; the potion belt | Slay the Spire | our own rest, upgrade, map marks and consumables |
| (added) The screen itself: hero left, enemies right, the hand along the bottom, energy left of it, End Turn bottom right (the chassis carries it today; finding 2 reads it as samey) | Slay the Spire | a staging of delve's own (K29) |
| Pyre, Ember, Covenant, Clan, Champion, Boneshaker, Hellhorned, Umbra; the train of floors as a frame; Relentless, Haste; A Brief Respite; the Collector; Merchant of Steel; upgrade stones; Capacity; Light of Seraph, Railforger's Hammer, Mine Jacks [read: siege R75] | Monster Train | the hearth, energy, difficulty levels, faction, leader; no train; a quiet turn; a runner; upgrade, slot |
| Leshy, P03, Grimora, Magnificus, Kaycee; sigils; the scale with teeth tipping at five; Ouroboros; blood and bones as the cost pair; Mycologists, Scrybes, Mysterious stones, Bone Lord, pelts; candles as lives; the squirrel side deck; Many Lives; the cabin; the Prospector, the Angler, the Trapper and the Trader as region bosses ("prospector" is too close for a mining game), the Woodlands, Wetlands and Snow Line [judged: deck] | Inscryption | the opponent; keywords or marks; our own health glyph; a reborn creature; upkeep, salvage; fuse |
| Joker, Blind, Ante, Chips x Mult, Planet card, Tarot card, Jimbo, Stake | Balatro | charm, round, tier, score and multiplier, level-up, modifier |
| Counter as the name of a unit's turns-until-act, its snowflake look; Snow; the Redraw Bell, Sun Bells; Snowdwell, Frost Guardian; Charm as Wildfrost's name for a card upgrade (the word is generic); Clunker; the Wave Bell, Eye of the Storm, Heart of the Storm; Leech as an enemy-side blocker [read: deck R60, R61; siege R90] | Wildfrost | turns-until-act in our own drawing; freeze; a redraw; a home village; a final boss; an enchantment; a construct |
| Evade as Cobalt Core's currency for moving, Heat as its overheat meter (both words are generic), Overdrive, Powerdrive, midrow, squaring up, Artemis | Cobalt Core | step, strain, a damage bonus, the middle row, a ship |
| Lady Luck, the game-show frame | Dicey Dungeons | a host |
| Purse, Tote, Pochette, Satchel, CR-8, carvings; Hero Sword, Hero Longsword, Whetstone; Mrs. Struggles; Mouse Wood, the Core and its energy charges; Goobert, Fatigue at nightfall, the star and diamond marks [read: deck R68, R69, R71, R72] | Backpack Hero, Backpack Battles | the hero, tokens, a pack, a kit; a pulse; late-fight damage; link marks |
| Momentum as its combat meter, its combo meter (the words are generic) | Fights in Tight Spaces | flow, a chain |
| General, mana orbs on the board | Duelyst | leader, pickups |
| Glimour, the Harvest Maiden, the Warden | Into the Restless Ruins | essence, patron, final boss |
| Resolve, Composure, Mettle, Sal, Rook, Smith | Griftlands | will, guard, upgrade points |
| Void Stones; Purge as its card-removal step (the word is generic) | Vault of the Void | runes, burn |
| Willpower as a shared party pool | Trials of Fire | drive |
| The Lich as Loop Hero's last boss (a lich is fantasy stock), the loop as a road, the campfire retreat, the boss meter, Oblivion, Memory Fragment, Vampire Mansion, Count's Land | Loop Hero | a final boss, a path, a camp, threat, a tile |
| The Moon as the feeding cycle, Idea cards, the Strange Portal, the card-pack look | Stacklands | a season or night, recipes, a pack |
| Terrabors | Drill Core | burrowers |
| The Lantern, the Vault-City | As We Descend | the beacon, the last city |
| The Gloom | Shroom and Gloom | the dark |
| Clank as the noise name, the Dragon Bag, the Rage Track, Mastery tokens | Clank! | noise, alarm, threat |
| Card Crafting System, Advancement, Spoil, Decay, Growth, Vale cards, Cursed Land, Fertile Soil, on-deck | Mystic Vale | layer, overlay, rot, bust |
| Mine and Remodel as Dominion's cards (to mine is the theme's own verb), Chapel, Trash as the zone, Province | Dominion | upgrade, remove |
| Cherry bombs, the exploding pot, rat tails, flask, fortune teller | The Quacks of Quedlinburg | overload, bust |
| Shared air on a submarine track | Deep Sea Adventure | air, breath |
| Torch and Camp as Incan Gold's card names and art (torches and camps are generic); the temple hazards; Tacora Cave (Diamant) [read: craft R59] | Incan Gold | stay, leave |
| Rubies as the many-use gem; dwarfs furnishing caverns | Caverna | a rare resource |
| The technology tile; the gear wheel as technology [read: craft R72]; its follower types as bag tokens | Orléans | a permanent fitting |
| Vek, Psion, Time Pod, its named mech squads (mechs are generic), Grid Power, Grid Defense; the Volcanic Hive, The Last Stand [read: siege R78] | Into the Breach | enemy names of our own; the hold's health; a danger mark of our own |
| Sun as currency, seed packets, the lawn mower as the last line of a lane, the huge wave, flags as wave counters; Wall-nut, Peashooter, Cob Cannon, Gargantuar; the Pole Vaulting, Digger and Bungee Zombies (a sapper that tunnels, a vaulter and a drop from above are generic ideas) | Plants vs. Zombies | a resource of our own; a one-use trap a lane; the big wave; kinds of our own that pass a defence |
| The Greed, Kingdom's masked creatures (greed as a design word is ours), the Monarch, the Crown, portals that spawn Greed | Kingdom | raiders, the leader |
| Magic Circle, the Panic meter, Omens, Apocalypse levels | The Last Spell | the hearth, fear, run modifiers, difficulty levels |
| Horrors from the mist | Cataclismo | enemy names of our own |
| Shadow lane, Cover | TES: Legends | a covered lane |
| Snap, cubes as its ranked stake (cubes are the theme's own noun), Locations, "Escaped" | Marvel Snap | places, retreat |
| Time Points; the Blueprint menu [read: craft R73] | Card Survival | hours, plans |
| The snake-bird that falls [read: craft R69] | Snakebird | a creature of our own |
| Rules made of word tiles pushed into lines, X IS Y; Baba [read: craft R75] | Baba Is You | rule text of our own |
| Jellies that merge by colour [read: craft R70] | Jelly no Puzzle | a material of our own |
| Skull tiles that strike; coloured gems that pay for spells on a match-three grid [read: craft R71] | Puzzle Quest | a fall rule of our own |
| Ravage, Build and Explore as the track; Dahan; Blight as Spirit Island's island-damage card and pieces (the word is generic); Fear as its card track | Spirit Island | the arrival track; locals; ruin; dread |

### Looks owned by one work

| Not ours | Whose | Use instead |
|---|---|---|
| A studded brick with a brand on the stud; the minifigure shape, an EU shape mark upheld in 2015 (the 8-stud brick's shape was refused one in 2010) [read: look R77] | LEGO | unbranded painted cubes and pegs |
| Mario, Bowser and the series' cast; paper-thin figures; a battle on a theatre stage before an audience; the ring of action icons [read: look R73] | Paper Mario | our own figures, stage and menus |
| The distorted-grid seaside toy town | Townscaper | our own diorama treatment |
| The hex tile stack with a count | Dorfromantik | our own deck or pile object |
| The sumi-e brush wolf, the celestial brush | Okami | our own ink treatment |
| Ida, the cone-hatted figure, impossible Escher stairs | Monument Valley | original figures and geometry |
| The Great Wave's composition; Red Fuji | Hokusai (public domain, but one famous work) | print technique, not those pictures |

### Our own first game

| Not ours | Use instead |
|---|---|
| Four Dollars (the title); Augie, Dot, Ida Pruitt, the Ragman, the Mayor | delve's own title and cast |
| Harrow and its five districts; Augie's office; the Athenaeum; the Fence; Study | the home; the map; a place; the shop; upgrade |
| The case, steps, beats, cracking the case, held symbols, Hunch, the Floor, the spend, the rival meter; a case whose steps fill when cards with the matching symbol are played | none: not delve's defining mechanic (B 5.16) |
| The symbols boot, lens (the magnifying glass), lips, key, book; wild; Paired, Both, Pocket | none |
| Leads, going cold, souring, the red pencil, walking the beat, off duty | a choice on the map |
| Drunk, drinks, Hangover, refusing at ten, a miss, dead symbols | a risk resource of delve's own, if any |
| Grit, Spit on Your Hands, Mean Drunk, Exposed, Shaken, Bleeding | strength, takes more, deals less, damage over time, in delve's words |
| Habit, Junk, Bruise, Chalked Palm | power and curse in the wiki's glossary; delve's own card names |
| The ritual at the mirror, the burned notebook, the occult turn | delve's own collectible and turn, if any |
| Pulp-cover gouache (style B); the rain | delve's own style and weather |
