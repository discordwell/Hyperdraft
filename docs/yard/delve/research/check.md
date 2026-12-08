# Delve research: the independent check

Stage T1 (research) for the second YARD game, working id `delve`, 2026-12-07.
This file checks `research.md` and its eight reader files. I wrote none of
them. It changes nothing in them; it says what is wrong and the smallest
correction or reading that closes each fault.

**Tags.** Every claim carries one. **[read: X]**: I read it at source X (the
list at the end). **[counted: how]**: I counted it, with the method.
**[inferred]**: it follows from the named claims. **[judged]**: my opinion.

**Code.** Read at the `yard-join` branch, head `0f26eb3f`. Core, sim and
mechanics have no change since `ab36434d`, the commit `engine-costs.md` read
[counted: `git diff --stat ab36434d HEAD` over those three packages is empty].
Harness documents at the `yard-trunk` branch, head `de8dadf0`.

## Verdict

- **References: pass.** 439 numbered entries, 345 outside sources and 94
  repository files [counted: the numbered list, lines 962 to 1403]. The gate
  asks for 40.
- **Tagging: fails as written, closes with small edits.** Most claims are
  tagged. Three areas carry claims with no tag, and about ten read tags sit on
  estimates. Three read claims cite a source that does not say them (section
  1.3).
- **Two read claims are wrong and one inference is wrong, and the last one
  steers a fork.** The GenEval scores are not the image tool's. Core Keeper is
  not a descent. The 120-node cap counts expansions, so it does not bind on a
  two-play turn (section 3.4).
- **What DESIGN's T1 row owes beyond the gate is short.** The 40 measured
  references (research.md says so, finding 18), a population on every
  reference figure (not mentioned anywhere), and the parity table (left open)
  [read: DESIGN 2.2, T1 row].

## 1. The gate

### 1.1 Is every claim tagged?

- In sections 1 to 8 there are 297 tags: read 127, inferred 84, judged 60,
  counted 26 [counted: a regex for `[read`, `[inferred`, `[judged`,
  `[counted` over lines 37 to 948].
- 75 of 263 blocks carry no tag [counted: a script that splits sections 1 to
  8 into bullets, paragraphs and table rows]. Most are harmless: connective
  lines, and the four story frames, which sit under a caption ("every line is
  the story reader's [judged]"). Three groups are claims:
  - **The 18 finding headlines.** Most restate their bullets. Finding 1's does
    not: "every official tabletop version of the block-world game crafts that
    way" says more than its bullets (section 1.2, claim 1). Finding 12's
    "the turn search holds fewer plays than that" rests on the wrong cap
    inference (section 3.4).
  - **The fork table, section 7, 38 rows.** No caption tags it. Each row's
    options and "settled by" are proposals, so they are judged, but the
    document does not say so.
  - **Section 8, 8 bullets.** Each says what a reader could not reach. They
    are read from the readers' "Not reached" sections; the document does not
    say so.
- 29 read tags cite a reader's section (`[read: engine §3]`, `[read: binds
  §1.1]`) instead of a source [counted: read tags whose body matches
  "<reader> §"]. Most point at a reader's table of ledger rows and can be
  traced. About ten put the engine reader's sizes (S, M, L) under "read". The
  engine file tags every size `[inferred]` [read: engine-costs.md §1 findings
  7 to 9, §3 table]. Examples: finding 3, "A row of places is M. A grid is L"
  [read: engine R6 §A.6, R54]; the "Engine" lines of §2.2, 2.3, 2.4, 2.5, 2.8
  and 2.9. A size is an estimate, not something a page says.

### 1.2 Read claims re-read at the source

Chosen from the findings that steer later stages. Twenty-six claims; a
verdict on each.

| # | Claim in research.md | Its source | Verdict |
|---|---|---|---|
| 1 | F1: "All five official tabletop adaptations" craft by a printed list of typed inputs; headline: "every official tabletop version" | craft R47, R49, R51, R42, R45; list R52 | **Overstated.** The wiki's list holds eleven licensed tabletop products: six board games, four card products, one role-playing game [read: Minecraft Wiki, Tabletop games, via api.php]. Five were read. The other crafting ones (Builders & Biomes Junior, the role-playing game) were not; chess, Labyrinth, Uno and playing cards do not craft [inferred]. The craft reader wrote "Five were read" [read: craft-build-dig.md, F16 heading]; the synthesis dropped it. |
| 2 | F1: the licensed card game's decisions are "usually pretty obvious" | craft R46 | **Holds.** "Your decisions on any given turn are usually pretty obvious" [read: Geeky Hobbies review]. |
| 3 | F2: Cobalt Core is "familiar" and set apart by movement | deck R24 | **Holds, framing slightly overstated.** "This'll all feel familiar to anyone who's lost a lifetime or two to Slay the Spire"; "What sets Cobalt apart is the focus on movement" [read: PC Gamer review]. The same review's verdict says it builds on the formula "instead of merely imitating it" (87) [read: same]. It is weak evidence that a layer reads as a clone [judged]. |
| 4 | F2: Griftlands' battles are "conventional" | deck R42 | **Holds.** "Overall, they're fun but conventional"; negotiation decks are punished in forced fights [read: PC Gamer review]. |
| 5 | F2: Monster Train called "so similar" for relics and ladder | deck R4 | **Holds.** "a deckbuilder so similar to Slay the Spire"; artifacts with the same abilities as relics; ascensions renamed covenants [read: PC Gamer review]. "So similar" is said of the whole game beneath the floors, which supports finding 2 more strongly [inferred]. |
| 6 | F2: the layout alone reads as samey | deck R59 | **Holds.** "heroes on the left, enemies on the right, row of cards at the bottom" [read: PC Gamer, upcoming deckbuilders]. |
| 7 | F3, F8: damage, statuses and events know only player or enemy; an enemy attack always hits the player | engine R20, R22, R27, R32 | **Holds.** `UnitRef` is player or enemy; `attack` deals every hit to `{ unit: "player" }` [read: `core/src/events.ts`, `core/src/ops/attack.ts`]. |
| 8 | F4: a run layer behind an interface is L, "1,528 lines of `core/src/run`" | engine R7 §12.3 | **Holds as a reading of the audit, stale as a fact.** The audit says 1,528 "on main" [read: audit-tools.md, line 437]. `core/src/run` is 1,624 lines at `yard-join` and 1,611 at the trunk [counted: `wc -l` of the ten files]. The size stays L [inferred]. |
| 9 | F4, K1: "one descent through layers (Core Keeper, SteamWorld Dig) or three places (the founder, Terraria)" | genre R1, R15, R35, R56 | **Wrong for Core Keeper.** Its biomes lie "farther from The Core", each in a compass direction the Core names [read: Core Keeper wiki, Biomes, via api.php]. The world spreads outward from a centre, as Valheim's rungs do by distance (genre R40). R35 says only that three relics restore the centre. SteamWorld Dig's "three worlds down" holds [read: genre.md §3, from R56]. |
| 10 | F5: `mechanic.ts` does not exist; a status beyond the four is an engine change | binds LS1; engine R15 | **Holds.** No `mechanic.ts` in `core/src`; "a new status is an engine change, not content" [read: `core/src/statuses.ts`, listing of `core/src`]. |
| 11 | F6: L75's text, and DESIGN 1.5's "a logged reading with both variants kept" | engine R5; binds D | **Holds** [read: owner-ledger.md row L75; DESIGN.md 1.5, line 363]. |
| 12 | F9: Shamus Young, "I'd won" and nights as "a shooting gallery" | genre R20 | **Holds.** A strong, lit, stocked base left nothing to do; "the night attacks turn into a shooting gallery" [read: Twenty Sided post]. |
| 13 | F9: Terraria's Blood Moon waits for 120 health | genre R28 | **Holds.** A player with more than 120 health, not a new moon, about 1 in 9 nights [read: Terraria wiki, Blood Moon]. |
| 14 | F10: Loop Hero loses 70% on death, 40% on a retreat away from camp, nothing at camp | craft R33, R35 | **Holds.** 70% and 40% are stated; "nothing at camp" is implied by "if the hero is distant from the campfire" [read: Wikipedia, Loop Hero]. |
| 15 | F10: designers name greed at depth: 24.8% carry 20 home, 30.3% find cobalt with none stored and the dome under 10% | genre R60 | **Figures hold; framing overstated for the second.** Shopping Bag Conundrum 24.8%; My Savior 30.3%, a hidden achievement [read: Steam global achievement stats, app 1637320]. The second is a clutch find near death, not greed at depth [judged]. |
| 16 | F12: the turn search keeps a beam of 10 and expands at most 120 nodes | engine R40 | **Holds as read** (`T2_DEFAULTS`) [read: `sim/src/turn-search.ts`, line 53]. The inference built on it is wrong; section 3.4. |
| 17 | F13: "The image tool ... is weak at counting (0.66) and position (0.13) in GenEval 2023" | look R65 | **Wrong.** 0.66 and 0.13 are DeepFloyd IF-XL's scores in GenEval's Table 2; the paper tests open-source models only [read: GenEval, arXiv 2310.11513, Tables 2 and 3]. look.md says it correctly, "the best 2023 model", and adds that newer tools do better [read: look.md finding 7]. The synthesis moved the scores onto the owner's image tool. |
| 18 | F14: the bluecap's due is a putter's wage exactly | story R8 | **Holds** [read: Wikipedia, Bluecap]. |
| 19 | F15: the founder's only long text is an end poem of about 1,500 words | story R64 | **Holds.** "a roughly 1,500-word text" [read: Wikipedia, Minecraft]. |
| 20 | F16: Nordfels has 13 nights, ogres from night 9, catapults on 13 | siege R37 | **Holds** [read: Thronefall community wiki, Nordfels]. |
| 21 | F16: The Last Spell's maps run 7, 10 and 12 nights, fronts 1 to 3 | siege R41 | **Holds, selected.** Gildenberg 7, Glenwald 10, Lakeburg 12, but also Elderlicht 14, Runenberg 8, Glintfein 7; Gildenberg's fronts go 1 to 3 [read: The Last Spell wiki, Maps, via api.php]. "About a dozen nights" is a judgment over a range of 7 to 14 [inferred]. |
| 22 | F17: no ledger row is dated 2026-12-07; 197 rows, 116 every game, 81 Four Dollars | binds R | **Holds** [counted: `date` and `scope` of `rows.json`]. |
| 23 | §2.1: Fights in Tight Spaces found 8x8 too large and "too much control" too easy | siege R19 | **Holds** [read: Film Stories preview]. |
| 24 | F8: in Isle of Arrows a move can doom a run long before it ends | siege R64 | **Holds** [read: 148Apps review]. |
| 25 | F18: DESIGN's T1 row owes 40 references with hue, chroma and edge | DESIGN 2.2 | **Holds, incomplete.** The same row also owes "Every reference figure carries its population (3.4)" [read: DESIGN.md line 470]. research.md does not mention it. |
| 26 | F7: 18 of 30 games are led by red or orange; "All 7 card and tactics games are" | look | **First half holds** [counted: look.md's measures table, 18 of 30]. **Second half misworded.** look's card-and-tactics family has 8 rows, Stacklands green-led; look.md wrote "seven roguelike card or tactics games" [read: look.md finding 2]. |

Tally: 19 hold (5 of them with a framing or staleness note), 3 overstated,
2 wrong, 1 wrong inference on a sound read, 1 misworded [counted: the table].

### 1.3 Read tags whose source does not say the claim

- F13's GenEval scores as the image tool's (claim 17).
- F4's Core Keeper as a descent (claim 9): R35 says relics restore a centre.
- F1's "all five" and "every official tabletop version" (claim 1): R52
  lists eleven.
- D7: "The owner asked for 'a convention players know'" [read: BRIEF 5.14].
  That phrase is the maintainer's reading. The owner said "there are
  conventions, like a card border or however Slay the Spire does it. But a
  card border is like the Magic way" [read: BRIEF 5.14]. Minor.

### 1.4 References

- 439 entries. About 21 of look's entries give only a site name, not an
  address [counted: entries with no address-like string, less the Steam
  entries that give an app number].
- The five photograph sets (entries 259 to 263) name no files. look.md took
  them from "Wikimedia Commons searches" [read: look.md, Method]. So the 28
  photographs cannot be fetched again, and finding 18's fix (measure all 40
  again for chroma and edge) cannot reuse them [inferred].

## 2. The "belongs to one game" list

### 2.1 Missing, and likely to come in by habit

Each item is one game's property or signature. The likeliest route in is
named, because delve's stages will reach it [judged unless marked].

| Not ours | Whose | Route in | Use instead |
|---|---|---|---|
| A struck figure tinted red with a knockback; death by tipping onto its side, then a puff of white smoke; the short hurt grunt | Minecraft | The motion ask (B 5.16) puts hit reactions in delve's pose list from the start [read: research.md finding 17] | delve's own hit reaction (recoil, squash, a flash in the treatment's palette) and its own death |
| The ten-step crack overlay on a block being mined; a drop as a small spinning, bobbing cube; the black outline on the aimed block | Minecraft | Any dig progress or loot shown in a fight | delve's own dig mark and pickup |
| The enchantment glint (a purple shimmer on an item); the enchanting table's three offers with lapis cost and runic glyphs; the anvil | Minecraft | The upgraded face every card shows on a peek (L118) | delve's own upgrade mark |
| The square sun and square moon | Minecraft | Any day and night sky (K14, K36) | a sun and moon in delve's treatment |
| Pixel lettering; yellow tilted splash text on the title; grey bevelled inventory slots; the furnace's flame-and-arrow progress; an armour-icon row; "You died!" over a Respawn button | Minecraft | Fonts, the title, a crafting screen (K11), the death screen | delve's own type, panels and death screen |
| Slime as a green cube that splits into smaller cubes | Minecraft | A block world's jelly enemy | a creature of our own look |
| Phantom (a night flyer that hunts a player who has not slept); Creaking (a tree creature that freezes while watched); Shulker; Guardian; Drowned, Husk, Stray; the pumpkin-headed snow golem; the spider jockey | Minecraft | Night creatures (K14, D9) | original creatures, each its own picture |
| Netherrack, glowstone, soul sand, end stone, prismarine | Minecraft | Naming deep materials (T2's naming pass) | deep stone, glow stone in our own words |
| The Host, allays, the Firsts (of Stone, Oak, Brick, Diorite), the Great Hog, the Well of Fate, the named hordes | Minecraft Legends | A siege or raid layer (findings 8, 9, 16) | our own raiders, helpers and builders |
| King Slime; Eater of Worlds; Demon Eye; Life Crystal (+20 health); the housing rule (build a lit room with a table, chair and door and a townsperson moves in); the event nights Goblin Army, Pumpkin Moon, Frost Moon, Solar Eclipse, Slime Rain | Terraria | Special nights and a home that grows | our own bosses, nights and arrival rule |
| Cavelings | Core Keeper [read: Core Keeper wiki, Biomes] | Cave folk as a people | our own cave people |
| Molly (the mule that carries the haul to the pod), Bosco, Morkite, Nitra, the Lootbug, the Bulk Detonator, the call to extraction | Deep Rock Galactic | Carrying the haul home (finding 10, K19) | a pack beast, a drone, our own ores |
| The rest site's campfire with Rest and Smith; the "?" event room; elite and boss marks on a parchment branching map; the potion belt | Slay the Spire | A branching map (K1) or consumables (K8) | our own rest, upgrade and map marks |
| The screen itself: hero left, enemies right, the hand along the bottom, energy left of it, End Turn bottom right | Slay the Spire, carried by the chassis | Finding 2 names it samey [read: deck R59]; the list does not | a staging of delve's own (K29) |

One term hazard is no game's property but the chassis's: **Block.** The engine
calls shield points `block` and `gainBlock` [read: `core/src/ops.ts`], and the
wiki glossary maps the genre's words [read: what-binds.md §5 item 18]. In a
world of blocks, "Block 5" on a card names the wrong thing [judged]. X3's word
table is where delve renames it [inferred].

### 2.2 Listed, but generic

The test: does the word or idea predate the game, or appear across the genre?
If so, only the game's look or exact use is owned [judged].

| Listed as not ours | Why it is generic | And the list contradicts itself |
|---|---|---|
| Torch and Camp (Incan Gold) | Torches are the block world's first light; camps are everywhere | |
| Mine (Dominion) | The theme's own verb | |
| Cubes (Marvel Snap's rank currency) | The theme's own noun | |
| Digger, pole vaulter (Plants vs. Zombies) | A sapper that tunnels is an old idea; only PvZ's zombie is owned | The Dome Keeper row offers "the digger" as the generic word |
| Charm (Wildfrost) | A common game word | The Balatro row offers "charm" for Joker |
| Blight (Spirit Island) | A common word | The Terraria row offers "blighted ground" |
| Blood Moon (Terraria, Kingdom, 7 Days to Die) | A folk and astronomical name used across the genre | |
| Counter (Wildfrost), Heat and Evade (Cobalt Core), Momentum (Fights in Tight Spaces), Purge (Vault of the Void), Greed (Kingdom), the Lich (Loop Hero), the mechs (Into the Breach) | Common game or fantasy words; "greed" is research.md's own design term | |

Keep each as owned in its exact use: Wildfrost's counter as a snowflake
countdown, Kingdom's masked Greed creatures, PvZ's zombies [judged].

## 3. What is missing

### 3.1 Neighbouring games nobody read

- **Darkest Dungeon.** Its light meter starts at 100, drains as the party
  explores (1 a known segment, 6 a new one) and is raised by a torch. Low light
  gives more loot and more critical hits, and more stress, surprise and enemy
  boons [read: Darkest Dungeon wiki, Light Meter, via api.php]. That is light
  as a risk dial in a turn-based fight, with nothing hidden. **It changes
  §2.10, D6 and K16.** research.md frames light mainly as hiding intents,
  which runs into the telegraph defaults. This form keeps intents shown and
  pairs light with finding 10's dial [inferred].
- **Spelunky.** Four areas of rising difficulty, deeper ones richer [read:
  Wikipedia, Spelunky]. A ghost comes at 2:30 into a level and kills on
  touch. It "exists to prevent loitering by greedy treasure hunters, and
  turtling" [read: Spelunky wiki, Ghost (HD)]. **It changes finding 9 and
  K18:** a pursuer that comes for whoever lingers is an answer to the turtle
  the list lacks. It also bears on finding 6: the ghost fires on a fixed time,
  so in a turn game it would need to arrive "around" a turn with a tell to
  pass L75 [inferred]. It is also the canonical descent roguelike for K1
  [judged].
- **Noita.** A descent through biomes, each stronger; between them, safe
  Holy Mountains where the player edits wands; every pixel is simulated
  [read: Wikipedia, Noita]. Ordering spells inside a wand is a crafting that
  is neither a typed list nor a quantity [judged: general knowledge, not read
  here]. **It changes §2.3, §2.7 and K11,** whose only sequence game is Shogun
  Showdown.
- Don't Starve's hound attacks come on a schedule and are heralded by growling
  [judged: general knowledge, not read]. The genre reader read only its
  darkness. It is a passing form for finding 6's "around a turn, with a tell".

### 3.2 A kind of mechanic the map leaves out

- **Gravity and collapse.** What removing a block does to what stands around
  it: a roof that comes in, a stone that falls on whoever is below, a cut that
  floods. The map's "access" (§2.9) is what a tool may break; "position"
  (§2.1) is where a card goes. Neither is what a dig does to its neighbours
  [inferred]. The story reader already names "the roof came in" as a reason
  for a fight and "pillars robbed, roof let down" as an act [read:
  story-sources.md, lines 191 and 224]. Noita simulates it [read: Wikipedia,
  Noita]. The engine has a near part: the first game's flood is a room effect
  that hurts every enemy [read: BRIEF 5.14].
- **Light as a dial**, above. §2.10 has light only as what is known or safe.

### 3.3 Owner rulings that what-binds.md misreads

Read against BRIEF 5.10, 5.11, 5.14 and 5.16.

1. **5.14: cutscenes, an optional step that pays, one villain and a recurring
   cast are treated as droppable.** what-binds lists cutscenes at the seams
   and an optional step that pays among DESIGN 6.2's method defaults, "each
   taken or dropped with a reason" [read: what-binds.md §3, T2], and offers
   "dropped with a reason" for the villain and cast [read: what-binds.md fork
   9]. research.md carries all four under "Defaults a theme may change" and
   offers "defaults dropped" in K4 [read: research.md §3, §7]. This stage's
   brief lists all four as binding any YARD game. what-binds noticed the
   conflict for the villain and cast only [read: what-binds.md §5 item 1]. On
   the optional step the owner was flat: "I'd like it if you had a small
   benefit from all of them" [read: BRIEF 5.14]; the maintainer wrote "An
   optional step always pays something small" [read: same]. DESIGN's check
   still allows "a step that does nothing and does not say so" [read:
   DESIGN.md line 1373]. The owner said that of a step left to the player, not
   of an objective [inferred: from BRIEF 5.14].
2. **5.11: snowballing.** what-binds keeps L133, "whether to correct that is
   the maintainer's call", as a loose guideline [read: what-binds.md §1.3].
   The maintainer made the call in the same section: "Snowballing stays, luck
   does not gate" [read: BRIEF 5.11]. This stage's brief binds it.
   research.md §3 leaves it out of the every-game rulings [read: research.md
   §3].
3. **5.10: enemies grow by act "on Spire's shape".** The owner's point was
   health: "Slay the Slayer enemies gain significantly in health over each
   act. The enemies here don't" [read: BRIEF 5.10]. Finding 16 has acts rise
   "by fronts and kinds", and K26 lists "more health" as one option of three
   [read: research.md finding 16, K26]. Fronts and kinds on top of health
   growth keeps the ruling; instead of it does not [inferred]. The engine
   scales only Hard's elites and bosses, so health growth by act is authored
   content [read: `core/src/run/difficulty.ts`, `enemyMaxHp`].

No misread found on 5.16: the original-world reading, the motion ask and the
rehearsal's place are all carried [read: what-binds.md §1 "Rulings with no
ledger row yet", §5 items 11, 12, 14].

### 3.4 Costs in engine-costs.md the code does not support

1. **The 120-node cap does not bind on a two-play turn.** `maxNodes` counts
   expanded nodes, and `expanded` rises once a node, not once a child. The
   beam keeps 10 nodes a depth [read: `sim/src/turn-search.ts`, lines 475 to
   528]. A turn reaches the cap only after about twelve depths of ten
   [inferred]. Five cards on nine cells: 1 expansion and 45 children at depth
   1, 10 expansions and about 360 children at depth 2 [counted: 45 + 10 x 36
   leaves; 11 expansions]. Today's hand of about 10 plays costs about
   10 + 10 x 8 [counted, on the same rule]. So a nine-cell board costs about
   four times the leaf evaluations, and the beam, not the cap, drops lines. The
   code notes that failure: a beam of 10 dropped a set-up play and lost [read:
   same file, lines 426 to 429]. This breaks engine §3's "a two-play turn is
   past the cap", research.md finding 12's last bullet, §5's "Measured
   differently" note ("the cap binds before the board does"), and K13's
   measure "share hitting the 120-node cap", which would read about zero
   [inferred].
2. **Hidden intents exist already.** A static `hideIntents` is handled by the
   observation, the forecast, the public sample, the plan and the run policy,
   and a Four Dollars boss relic uses it [read: `core/src/ops.ts` line 380;
   `observe.ts` 810; `engine/forecast.ts` 160; `engine/public-sample.ts` 61;
   `sim/src/policy.ts` 262; `content-noir/src/relics/boss.ts` 25]. engine-costs
   does not cost darkness, and research.md §2.10 says "Not costed as a row"
   and quotes "hidden here or nowhere" as if the field were new. Hiding every
   intent is content (S); hiding an unlit enemy's only is an extension of the
   same path (S to M) [inferred]. Since the first game already ships a relic
   that hides intents, a theme that hides some is not new to the chassis
   [inferred].
3. **The run layer's line count is stale:** 1,624, not 1,528 (claim 8). L
   either way.
4. **A wrong path:** the card face is `client/src/shared/ui/CardFace.tsx`, not
   `shared/ui/card/CardFace.tsx` [read: listing of `client/src/shared/ui`].

Checked and sound [read, each file named]: 34 ops, 17 triggers, 17 statics, 15
counts, 8 conditions [counted: union members in `core/src/ops.ts`]; 45 event
kinds [counted: `GameEvent` in `core/src/events.ts`]; `addCard` missing from
the card slot's list [read: `OPS_ALLOWED_IN`]; `CardFace.cost` one number and
`upgraded: boolean`; `SCHEMA` 12; the Scene's opener and cycle; `Place.dark`;
waves as rules 176 to 182; `enemyMaxHp` on Hard's elites and bosses only; 48
lines of the sim naming `NOIR`; content-noir imported by 50, 8, 5, 8, 11 and
90 files; `content-probe` 251 lines with symbol-free cards; 30 status-name
lines in the text code [counted: grep]. The client count is 153 of 198 by the
same grep, not 151 [counted]; it is an upper bound either way.

## 4. Each fault and the smallest thing that closes it

1. **Tagging (1.1).** Add a caption to §7 ("[judged: the readers' forks;
   sources in each reader's fork list]") and to §8 ("[read: each reader's Not
   reached]"). Say in the Tags paragraph that a headline restates its
   bullets, then fix the two headlines that do not (finding 1, finding 12).
2. **Sizes tagged read (1.1).** Change about ten `[read: engine §3 ...]` on
   S, M and L to `[inferred: engine §3]`.
3. **Tabletop "all five" (claim 1).** Write "the five that were read, of eleven
   licensed tabletop products". Read Builders & Biomes Junior's rules to close
   it.
4. **Core Keeper as descent (claim 9).** In finding 4, K1 and genre F1, move
   Core Keeper to "outward from a centre", with Valheim. One descent:
   SteamWorld Dig, and Spelunky once read.
5. **GenEval (claim 17).** In finding 13, restore look.md's wording: the best
   open model of 2023 scored 0.66 and 0.13; the owner's tool was not tested
   there.
6. **Dome Keeper (claim 15).** Call the 30.3% a near-death find, not greed.
7. **Population (claim 25).** Add the population to each figure carried from
   Steam: "of the game's Steam players, all difficulties" (genre.md line 13
   already states it).
8. **Photographs (1.4).** Record the Commons file names of the 28
   photographs in look.md's references, or measure a new named set at T6.
9. **The cap (3.4.1).** Strike "past the cap" in engine §3, finding 12 and
   §5. In K13, replace "share hitting the 120-node cap" with "share of turns
   where beam 10's best line is worse than beam 50's on the same draft
   cards", plus leaf evaluations a decision.
10. **Hidden intents (3.4.2).** Add a light row to engine §3 that reuses
    `hideIntents`; in §2.10 and K16, cost it S to M and note the first game's
    relic.
11. **Light as a dial (3.1, 3.2).** Read Darkest Dungeon's light meter (done
    here) into §2.10 and add "light spent down for reward" to K16 and K19.
12. **The turtle (3.1).** Add "a pursuer that comes for whoever lingers"
    (Spelunky's ghost) to finding 9 and K18.
13. **Sequence crafting (3.1).** Read Noita's wand rules (its wiki refused a
    script; try the browser) and add ordered crafting to §2.3, §2.7 and K11.
14. **Gravity and collapse (3.2).** Add a §2.11 kind with Boulder Dash or
    Dig Dug and Noita as the closest games; engine cost: a grid's L, or a row's
    M with a "falls on" selector [judged].
15. **5.14 defaults (3.3.1).** Move cutscenes at the seams, an optional step
    that pays, one villain and a recurring cast from "Defaults a theme may
    change" to the every-game rulings in §3; strike "defaults dropped" from
    K4; note that DESIGN 6.2 default 10's "a step that does nothing" check
    contradicts B 5.14.
16. **Snowballing (3.3.2).** Add "Snowballing stays, luck does not gate (B
    5.11; L133 decided)" to §3's every-game rulings.
17. **Growth by act (3.3.3).** In finding 16 and K26, make health growth by
    act the base (L123, "as the reference game's do") and fronts and kinds an
    addition.
18. **The list (2.1, 2.2).** Add the 2.1 rows; mark the 2.2 words generic in
    their exact use; settle the three contradictions (digger, charm, blight).
19. **Stale count and path (3.4.3, 3.4.4).** Write 1,624 and the right
    path.

## References

| # | Title | Where | Used for |
|---|---|---|---|
| 1 | Delve research, the stage document | `docs/yard/delve/research/research.md` | Everything checked |
| 2 | The eight reader files | `docs/yard/delve/research/{genre,deckbuilders,craft-build-dig,siege-and-space,look,story-sources,what-binds,engine-costs}.md` | Tracing each citation; the readers' own wording |
| 3 | The YARD brief, 5, 5.4, 5.10, 5.11, 5.14, 5.16 | `docs/yard/BRIEF.md` | Owner rulings, the maintainer's readings |
| 4 | The harness design, 1.5, 2.2, 3.4, 6.2 | `docs/yard/harness/DESIGN.md` (yard-trunk) | The T1 row; the conflict rule; story defaults |
| 5 | The stage graph | `yard/harness/graph.ts` (yard-trunk) | The T1 gate |
| 6 | The ledger as data | `yard/harness/ledger/rows.json` (yard-trunk) | Row dates and scopes |
| 7 | The owner ledger | `docs/yard/harness/owner-ledger.md` (yard-trunk) | L9's quote, L75 |
| 8 | Audit of the tools | `docs/yard/harness/audit-tools.md` (yard-trunk) | The 1,528 figure |
| 9 | The generic design, A.6 | `docs/yard/harness/design-generic.md` (yard-trunk) | Side-view stage, run layer |
| 10 | The build plan | `docs/yard/harness/BUILD.md` (yard-trunk) | Sizes of X1 and X3 |
| 11 | Effect vocabulary | `yard/packages/core/src/ops.ts` (yard-join) | Union counts, `OPS_ALLOWED_IN`, `hideIntents`, `block` |
| 12 | Events | `yard/packages/core/src/events.ts` | `UnitRef`, 45 kinds |
| 13 | The attack op | `yard/packages/core/src/ops/attack.ts` | Attacks hit the player |
| 14 | Statuses | `yard/packages/core/src/statuses.ts` | The closed four |
| 15 | Game state and content | `yard/packages/core/src/state.ts`, `content.ts` | Schema, screens, cost, `dark`, Scene |
| 16 | The run layer | `yard/packages/core/src/run/*.ts` | Line count; `enemyMaxHp` |
| 17 | The turn search | `yard/packages/sim/src/turn-search.ts` | Defaults, what the cap counts, the beam note |
| 18 | The step function | `yard/packages/core/src/engine/step.ts` | `playActionsOf` |
| 19 | Hidden intents in use | `core/src/observe.ts`, `engine/forecast.ts`, `engine/public-sample.ts`, `sim/src/policy.ts`, `content-noir/src/relics/boss.ts` | The existing path |
| 20 | Hand-choice ops | `core/src/ops/{exhaustFromHand,topdeck,addCard}.ts`, `engine/choose.ts` | Size of making a card in a fight |
| 21 | Client files | `yard/packages/client/src/{encounter,run,stage,shared/ui}/` listings | Paths named in engine §3 |
| 22 | GenEval (Ghosh, Hajishirzi, Schmidt), HTML | https://arxiv.org/html/2310.11513 | Tables 2 and 3 |
| 23 | Minecraft Card Game? review | https://www.geekyhobbies.com/minecraft-card-game-card-game-review-and-rules/ | "usually pretty obvious" |
| 24 | Cobalt Core review | https://www.pcgamer.com/cobalt-core-review/ | "familiar", movement, verdict |
| 25 | Monster Train review | https://www.pcgamer.com/monster-train-review/ | "so similar" |
| 26 | Griftlands review | https://www.pcgamer.com/griftlands-review/ | "fun but conventional" |
| 27 | Upcoming roguelike deckbuilders | https://www.pcgamer.com/games/roguelike/these-5-upcoming-roguelike-deckbuilders-caught-my-eye-because-they-have-big-twists-on-the-usual-formula | The samey layout |
| 28 | Shamus Young, "Minecraft – Creepier Creepers" | https://www.shamusyoung.com/twentysidedtale/?p=10470 | "I'd won", "shooting gallery" |
| 29 | Blood Moon | https://terraria.wiki.gg/wiki/Blood_Moon | 120 health |
| 30 | Loop Hero | https://en.wikipedia.org/wiki/Loop_Hero | 70% and 40% |
| 31 | Dome Keeper global achievements | https://steamcommunity.com/stats/1637320/achievements and the public Steam stats endpoint | 24.8% and 30.3% |
| 32 | Nordfels | https://throne-fall.github.io/game-content/maps/nordfels | 13 nights, ogres, catapults |
| 33 | Maps (The Last Spell wiki), wikitext | https://thelastspell.fandom.com/api.php?action=parse&page=Maps&prop=wikitext | Nights per map, fronts |
| 34 | Bluecap | https://en.wikipedia.org/wiki/Bluecap | The exact wage |
| 35 | Minecraft | https://en.wikipedia.org/wiki/Minecraft | The end poem's length |
| 36 | Tabletop games (Minecraft Wiki), wikitext | https://minecraft.wiki/w/Tabletop_games | Eleven licensed products |
| 37 | Fights in Tight Spaces preview | https://filmstories.co.uk/gaming/fights-in-tight-spaces-fights-in-spaces-which-are-tight/ | 8x8, too much control |
| 38 | Isle of Arrows review | https://www.148apps.com/reviews/isle-of-arrows-tower-defense-review/ | The death spiral |
| 39 | Biomes (Core Keeper wiki), wikitext | https://core-keeper.fandom.com/wiki/Biomes | Biomes outward from the Core; Cavelings |
| 40 | Light Meter (Darkest Dungeon wiki), wikitext | https://darkestdungeon.fandom.com/wiki/Light_Meter | Light as a risk dial |
| 41 | Ghost (HD) (Spelunky wiki), wikitext | https://spelunky.fandom.com/wiki/Ghost_(HD) | The anti-loitering ghost |
| 42 | Spelunky | https://en.wikipedia.org/wiki/Spelunky | Four areas, deeper is richer |
| 43 | Noita (video game) | https://en.wikipedia.org/wiki/Noita_(video_game) | Biomes, Holy Mountains, wand editing, simulated pixels |

## Belongs to one game

The additions this check proposes to research.md's list. Everything already
on that list stands except the generic words in section 2.2. Caption: rows
for Core Keeper, Darkest Dungeon, Spelunky and Noita [read: references 39 to
43]; the rest [judged: general knowledge, not read here; T2's naming pass
checks each against the game's wiki].

| Not ours | Whose | Use instead |
|---|---|---|
| The red hit tint with knockback; the sideways fall and white puff on death; the hurt grunt | Minecraft | delve's own hit reaction and death |
| The block-crack overlay; the spinning mini-cube drop; the aimed-block outline | Minecraft | delve's own dig mark and pickup |
| The enchantment glint; the enchanting table, lapis and its glyphs; the anvil | Minecraft | delve's own upgrade mark |
| The square sun and moon | Minecraft | delve's own sky |
| Its pixel lettering, splash text, bevelled slots, furnace progress, armour row, "You died!" and Respawn | Minecraft | delve's own type and panels |
| Slime, Phantom, Creaking, Shulker, Guardian, Drowned, Husk, Stray, the snow golem, the spider jockey | Minecraft | original creatures |
| Netherrack, glowstone, soul sand, end stone, prismarine | Minecraft | deep stone, glow stone |
| The Host, allays, the Firsts, the Great Hog, the Well of Fate | Minecraft Legends | raiders, helpers, builders of our own |
| King Slime, Eater of Worlds, Demon Eye, Life Crystal, the housing rule, Goblin Army, Pumpkin Moon, Frost Moon, Solar Eclipse, Slime Rain | Terraria | our own bosses, nights and rules |
| Cavelings | Core Keeper | cave folk of our own |
| Molly, Bosco, Morkite, Nitra, Lootbug, Bulk Detonator, extraction | Deep Rock Galactic | a pack beast, a drone, ores of our own |
| The campfire with Rest and Smith; the "?" room; the map's elite and boss marks; the potion belt; the hand-along-the-bottom layout | Slay the Spire | delve's own rest, upgrade, map and staging |
| The light meter and its torch | Darkest Dungeon | light in delve's own rule and look |
| The ghost that comes for loiterers | Spelunky | a pursuer of our own |
| Holy Mountains; wands of ordered spells | Noita | a safe place; a tool of our own |
| Hound attacks heralded by growling | Don't Starve | a raid with a tell of our own |
