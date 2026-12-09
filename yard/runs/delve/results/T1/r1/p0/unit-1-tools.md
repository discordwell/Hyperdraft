# T1 r1 p0, unit-1-tools: the tag and reference tools

Unit `tools` of the architect's contract (shape C). Lane: words. Every path below is from the lane's root.

## What was done

Four files in `docs/yard/delve/research/tools/`, Python 3 standard library only:

| File | What it is |
|---|---|
| `tags.py` | `python3 tools/tags.py FILE.md ...`: lists untagged blocks and unresolved citations; exits 0 or 1 |
| `refs.py` | `python3 tools/refs.py new` and `check` (`--dir DIR` for another folder); `check` exits 1 on any miss |
| `readers.py` | The parsing both share: blocks, captions, reference tables, the merged list, citations |
| `test_tools.py` | 15 stdlib unittest cases on a planted folder; `python3 tools/test_tools.py` passes |

The tests cover the six named in the contract (a planted untagged bullet is listed; a table under a tagged
caption is not; a citation to a missing row is unresolved; a new address gets the next number; two rows with one
normalised address give one entry; an address already in the list gives no new entry) and the verifier's
removed-row break. Each rule in "Where the tools go past shape C" that the code enforces has a fixture line that
fails without it. I broke each such rule in a copy of the tools, and the suite failed every time.

## The gate, part by part

The gate's words: every claim tagged read, counted, inferred or judged; 40 references with no stops.

- **Every claim tagged.** `tags.py` is the count. On research.md sections 1 to 8 it splits 278 blocks and lists
  3, all three round 0's: line 82 "Strongest first.", line 769 (section 3's caption) and line 944 (section 5's
  caption). No citation in research.md is unresolved (302 ids checked). Round 0 said the same: 278 blocks, 3
  listed. The count does not differ. On the nine reader files it lists 276 untagged blocks and no unresolved
  citation (below).
- **40 references.** That count is `refs`'s unit. `refs.py check` keeps the list behind the gate's reference
  count honest: today it fails on 13 rows (below).

## The listings, at trunk `90876505`, 2026-12-08T02:44Z

Other units were editing reader files while I ran these, so line numbers move. Rerun the tools to get the current
listing.

**`tags.py research.md`** (exit 1):

```
research.md:82: untagged: Strongest first.
research.md:769: untagged: From `what-binds.md` unless marked.
research.md:944: untagged: Each item says who holds what and what would settle it.
```

**`tags.py` on the nine reader files** (exit 1). Blocks split, then listed:

| File | Blocks | Untagged | What the listed blocks are |
|---|---|---|---|
| genre.md | 212 | 35 | preamble and tag legend 2; section 1's games table, no caption, 15 rows; the forks' caption and 8 fork bullets; "Could not reach" 8; one paragraph |
| deckbuilders.md | 139 | 18 | preamble and legend 2; section captions 3; forks 1 to 5; "Could not reach" 6; two bullets |
| craft-build-dig.md | 154 | 22 | preamble 1; a caption 1; forks 1 to 6; Counts bullets 7; "Not reached" 7 |
| siege-and-space.md | 172 | 40 | preamble and legend 2; the summary table, 20 rows, and its untagged note; "Computer play" and "Degenerate line" not-found bullets 8; one paragraph; "Not reached" 8 |
| look.md | 202 | 46 | preamble 1; "The references, looked at": 17 rows not covered (below); directions' References and Line bullets 6; forks 5; Counts 7; "Not reached" 10 |
| story-sources.md | 175 | 62 | frames A to D, 40 numbered items; the genre stories table, 12 rows; "Not reached" 4; preamble, summary and captions 6 |
| what-binds.md | 319 | 12 | preamble and legends 5; one bullet; "Not reached" 6 |
| engine-costs.md | 80 | 12 | preamble 3; the forks table, 3 rows; "Not reached" 4; two paragraphs |
| check.md | 108 | 29 | its verdict bullets and its numbered fix list: round 0's check, which no unit writes |

The full listing is in the appendix.

**`refs.py new`** prints no entry. On stderr it says that 13 reader rows join entries already in the list:

```
refs.py: 0 new entries (0 outside, 0 repository)
refs.py: entry 441 holds en.wikipedia.org/wiki/Spelunky: add "genre R72" to its bracket
refs.py: entry 443 holds en.wikipedia.org/wiki/Noita_(video_game): add "genre R73" to its bracket
refs.py: entry 451 holds core-keeper.fandom.com/wiki/Biomes: add "genre R74" to its bracket
refs.py: entry 449 holds minecraft.wiki/w/Minecraft:_Builders_%26_Biomes_Junior: add "craft R56" to its bracket
refs.py: entry 450 holds minecraft.wiki/w/Minecraft:_Roll_for_Adventure:_The_Temple_of_the_Charged_Creeper: add "craft R57" to its bracket
refs.py: entry 453 holds yard/packages/core/src/engine/forecast.ts: add "engine R58" to its bracket
refs.py: entry 454 holds yard/packages/core/src/plan.ts: add "engine R59" to its bracket
refs.py: entry 455 holds yard/packages/content-noir/src/relics/boss.ts: add "engine R60" to its bracket
refs.py: entry 456 holds yard/packages/content-noir/test/vocab-text.test.ts: add "engine R61" to its bracket
refs.py: entry 459 holds yard/packages/core/src/text/render.ts: add "engine R62" to its bracket
refs.py: entry 457 holds yard/packages/core/src/run: add "engine R63" to its bracket
refs.py: entry 458 holds yard/packages/client/src/shared/ui: add "engine R64" to its bracket
refs.py: entry 452 holds docs/yard/delve/research/check.md: add "engine R65" to its bracket
```

**`refs.py check`** (exit 1). The same 13 rows, and nothing else: every bracket id has its row, every added id is
named once, every citation resolves, and the entries run 1 to 459.

```
genre.md:682: genre R72 is named by no entry
genre.md:683: genre R73 is named by no entry
genre.md:684: genre R74 is named by no entry
craft-build-dig.md:606: craft R56 is named by no entry
craft-build-dig.md:607: craft R57 is named by no entry
engine-costs.md:366 to 373: engine R58 to R65, each named by no entry
```

The readers added these rows after the check, for the reading research.md cites as added A2, A4, A12, A10, A11,
A14 to A20 and A13. The list cites them only as "added", so their reader rows were never named. Adding each to the
bracket that stderr names makes `check` pass, with no new entry.

## Where the tools go past shape C, and why

Each rule below was forced by today's files. Without it, the tools list a false fault or miss a real one.

- **Every table under References, not the first.** siege-and-space.md keeps I1 to I3 in a second table, and
  research.md names them. Read first-only, `check` reports three ids with no row.
- **A row named by two entries is not a fault.** genre I2, story R4, craft R55 and check R19 each name two
  documents. Round 0 split each across two entries.
- **A note is dropped only after a space.** "Noita_(video_game)" and "Ghost_(HD)" are addresses. Dropping the
  parenthesis gives a wrong address.
- **A non-address merges with nothing.** Some reader rows give only "Wikipedia", "as R32" or "Store app 1637320"
  as the address. Merged, two such rows that name different pages would become one entry.
- **A reader's name changes the cited file only at the start of a segment, or just before an id.** genre.md's
  "[counted, every story quoted in R19]" cites genre R19, and engine-costs.md's "[read R2 §6 X4 check; R6 §A.2]"
  cites engine R6. Read anywhere, these resolve against the wrong file.
- **A<n> is an id only after "added".** Stage names such as A5 are not ids.
- **A wrapped line that starts "113) " is text, not an ordered item.** Without this, research.md shows 280
  blocks and 2 extra untagged bullets (lines 155 and 202).
- **Two more caption forms.** A paragraph that opens with a tag bracket, right below a table, captions that table:
  story-sources.md F9's "[counted: one row per spirit ...]". A paragraph that opens "Caption for every table in
  this section" captions every table in its section: what-binds.md section 1. Without these two forms, 8 rows in
  story-sources.md and 115 in what-binds.md are listed, though each file's own caption covers them.
- **`check` also checks** that the entries run 1 to N, and that no added id is named twice. Either fault breaks
  the count the gate states.
- **parity.md's bare ids cite genre.md.** The contract says parity.md cites genre.md's reference ids. Any other
  file with a References table cites its own table.

## For the units and the join

- **The join** adds the 13 rows to the brackets that `refs.py new` names, then runs `refs.py check`.
- **`refs`.** look.md's "The references, looked at" captions its subsection tables in words ("Each row: ...
  unless tagged otherwise"), which the tool does not read as a caption. Open that paragraph with "Caption for
  every table in this section", or caption each table. That clears 17 rows.
- **Each reader unit.** A table with no caption right above it lists every row. Most of the listing is tables
  like that, plus "Not reached" and fork lists. A caption tag clears each one.
- **The verifier.** A bullet planted directly below a tagged paragraph is covered, because the contract makes that
  paragraph a caption. To test the listing, plant the bullet inside a list.

## Hand-off to the join

### Section 8: closed
none

### Section 8: still open
none

### Findings
none

### Forks
none

### Belongs to one game
none

### New references
none

## What was done and what is open

**Done:** `tags.py`, `refs.py`, `readers.py` and `test_tools.py`. The 15 tests pass. Both tools were run on
today's research.md and the nine reader files, and the listings are above and in the appendix. research.md's count
is the same as round 0's: 278 blocks, 3 untagged.

**Open:**
- `refs.py check` fails until the join names the 13 rows that the reader files added after the check.
- 276 untagged blocks in the reader files. Each reader unit owns its own file's blocks. check.md's 29 belong to no
  unit, so the join either names them as non-claims or leaves check.md out of the count.

## Appendix: the reader files' listing

`python3 tools/tags.py genre.md deckbuilders.md craft-build-dig.md siege-and-space.md look.md story-sources.md
what-binds.md engine-costs.md check.md`, at 2026-12-08T02:44Z:

```
genre.md:3: untagged: Stage T1 (research) for the second YARD game, working id `delve`, 2026-12-07. Su
genre.md:8: untagged: Tags. **read**: a source says it; the reference number follows (R1 to R71 are ou
genre.md:23: untagged: | Minecraft | The founder: first-person 3D block world | The loop, the ladder, t
genre.md:24: untagged: | Infiniminer | The precursor: team mining for ore | Players turned a mining con
genre.md:25: untagged: | Terraria | Side-on digging world | Boss ladder, a world that turns harder mid-
genre.md:26: untagged: | Starbound | Side-on, planets and a story | Tutorial, quests, a story spine | R
genre.md:27: untagged: | SteamWorld Dig | Side-on digging with a town above | Light as fuel, sell-and-u
genre.md:28: untagged: | Core Keeper | Top-down cave game | A home at the centre restored by boss relic
genre.md:29: untagged: | Dragon Quest Builders 1 and 2 | Block builders with a story | Chapters, a comp
genre.md:30: untagged: | Vintage Story | Harsher block survival | A stability meter that drains with de
genre.md:31: untagged: | 7 Days to Die | Harsher voxel survival | A horde every seventh night, announce
genre.md:32: untagged: | Valheim | Survival-crafting, low-poly | Biomes as rungs by distance from the s
genre.md:33: untagged: | Hytale, Luanti | Block games and engines | The genre's mechanics re-made many 
genre.md:34: untagged: | Deep Rock Galactic | Cave mining shooter | The walk back out with what you car
genre.md:35: untagged: | Don't Starve | Survival, not blocks | Darkness as an enemy | R53, R54 |
genre.md:36: untagged: | Stacklands, Card Survival, Loop Hero | Card games of survival and crafting | H
genre.md:37: untagged: | Dome Keeper | Roguelike mining between waves | "Dig deeper or go home" as the 
genre.md:333: untagged: No survey of long-held memories was reachable (section 12). The evidence is revi
genre.md:537: untagged: Each fork lists what would settle it. No measure is a win rate.
genre.md:549: untagged: - **F2. The pack at risk.** Whether finds are carried until banked at a camp or 
genre.md:555: untagged: - **F3. What darkness does.** Hides enemy intents until lit, or deals damage on 
genre.md:560: untagged: - **F4. Night on the map.** A day count with actions and a night wave between fi
genre.md:565: untagged: - **F5. Blocks that stay.** Walls built in a fight that persist between turns un
genre.md:570: untagged: - **F6. Crafting in hand.** Combine material cards into tools during a fight, or
genre.md:574: untagged: - **F7. The ladder as gates.** Enemy armour tiers that only a tool of equal tier
genre.md:578: untagged: - **F8. Rarity by material.** Show card rarity with the material code (stone, me
genre.md:581: untagged: - **F9. Bare hands into tools.** A starter deck of bare-hand cards that are craf
genre.md:588: untagged: - Reddit refused automated reading (403). The first-night stories come through a
genre.md:590: untagged: - The founder is not on Steam. Achievement-rarity sites for its console editions
genre.md:594: untagged: - HowLongToBeat refused search. Figures exist here only for the founder and Terr
genre.md:596: untagged: - The Dragon Quest wiki refused its API; Wikipedia and Steam stand in.
genre.md:597: untagged: - Two list pages of lava deaths and one help-board thread returned nothing reada
genre.md:600: untagged: - The founder's 2009 blog posts on survival were not found; R3 quotes his first 
genre.md:602: untagged: - TerraFirmaCraft was not read; Vintage Story and 7 Days to Die cover the harshe
genre.md:604: untagged: - No survey asks players which moments they remember years later. Section 7 uses
deckbuilders.md:3: untagged: Stage T1 (research) for the second YARD game, working id `delve`, 2026-12-07. Su
deckbuilders.md:8: untagged: Tags. **read**: a source says it; the reference number follows (R1 to R59 are ou
deckbuilders.md:28: untagged: Each entry: the decision in one turn, the mechanic in two sentences, what scales
deckbuilders.md:142: untagged: - **Length.** Not found.
deckbuilders.md:341: untagged: Theme games read for this section: Dome Keeper (R50), Drill Core (R51), Stacklan
deckbuilders.md:356: untagged: Three findings carry the most weight for the theme:
deckbuilders.md:392: untagged: - **T5 (probes).** Probe the pitfalls the near games show: death spiral after on
deckbuilders.md:408: untagged: 1. **Is the main decision about place, or about time?** Position and building (M
deckbuilders.md:413: untagged: 2. **What stays, and for how long?** Within a fight (Monster Train's units), wit
deckbuilders.md:417: untagged: 3. **Is night a phase with a count, or arrivals with no count?** 5.4 removed the
deckbuilders.md:422: untagged: 4. **Does crafting happen in the fight or between fights?** In the fight it adds
deckbuilders.md:426: untagged: 5. **Is digging a move inside the fight, or the map between fights?** In-fight d
deckbuilders.md:440: untagged: - Rock Paper Shotgun (fetch refused), Thinky Games, God is a Geek, Softpedia and
deckbuilders.md:442: untagged: - Wildfrost's wiki.gg API (not authorised); its standalone wiki had the counter 
deckbuilders.md:444: untagged: - A Wikipedia article for Slice & Dice or Card Survival (none); Automaton's and 
deckbuilders.md:446: untagged: - Steam's review-count endpoint (redirected), so review counts are only those th
deckbuilders.md:448: untagged: - Run lengths for Balatro, Inscryption, Wildfrost, Dicey Dungeons and Fights in 
deckbuilders.md:450: untagged: - Whether Slice & Dice shows enemy targets, and Backpack Hero's adjacency rules:
craft-build-dig.md:3: untagged: 2026-12-07. Stage T1 (research) of the second YARD game, working id `delve`. Sub
craft-build-dig.md:52: untagged: Each entry: the rule in two sentences, the decision it creates, where it gets fi
craft-build-dig.md:488: untagged: 1. **Where the digging happens.** In the fight (a shown grid each encounter), be
craft-build-dig.md:492: untagged: 2. **What crafting consumes.** Geometry (what you can reach), quantity (how much
craft-build-dig.md:497: untagged: 3. **Where built things live.** As layers on cards (deck), as structures in the 
craft-build-dig.md:501: untagged: 4. **How depth bills (L62).** Lose the carried haul, or noise drawn later as arr
craft-build-dig.md:506: untagged: 5. **Blind draw or shown odds.** A Quacks-style bag, or a visible state like Dom
craft-build-dig.md:511: untagged: 6. **Which module is defining.** Digging defining and depth the risk, or buildin
craft-build-dig.md:519: untagged: - Mystic Vale: all C(20,9) = 167,960 placements of 9 decay cards in a 20-card de
craft-build-dig.md:522: untagged: - Quacks: 200,000 shuffles of the 9-chip starting bag; policies "stop at white t
craft-build-dig.md:524: untagged: - Deep Sea Adventure: the 9 outcomes of 2d3, move = max(0, roll - load).
craft-build-dig.md:525: untagged: - Dome Keeper: speed = 1 - 0.01 x loss x N(N+1)/2 with the read loss values 5.7,
craft-build-dig.md:527: untagged: - Inscryption: survival = 1 x 0.775 x 0.55 x 0.325 = 0.139.
craft-build-dig.md:528: untagged: - Mattel card game: 24+9+8+7+6 typed, 11 wild, 5+5 hazard = 75.
craft-build-dig.md:529: untagged: - Portal Dash tasks: 6+7+5 = 18 and 3+6+4 = 13.
craft-build-dig.md:533: untagged: - The DominionStrategy wiki and its API answer with a bot check; the strategy bl
craft-build-dig.md:535: untagged: - wiki.gg's API refused automated reading for Backpack Battles, Backpack Hero an
craft-build-dig.md:538: untagged: - Polygon's Stacklands piece and PC Gamer's Loop Hero and Dome Keeper reviews ca
craft-build-dig.md:541: untagged: - The Orléans rulebook PDF was refused; a rules summary was used (R7).
craft-build-dig.md:542: untagged: - Deep Rock Galactic: The Board Game's digging rules: only search snippets, not 
craft-build-dig.md:544: untagged: - Incan Gold's deck composition, so no bust odds were counted for it.
craft-build-dig.md:545: untagged: - Card Survival's rule text beyond the store page.
siege-and-space.md:3: untagged: Stage T1 (research) for the second YARD game, working id `delve`, 2026-12-07. Su
siege-and-space.md:11: untagged: Tags. **read**: a source says it; the reference number follows (R1 to R73 are ou
siege-and-space.md:42: untagged: | Monster Train | train with floors | 3 floors + the Pyre room | units on floors
siege-and-space.md:43: untagged: | Into the Breach | grid, no cards | 8x8 | buildings, terrain, units | grid powe
siege-and-space.md:44: untagged: | Fights in Tight Spaces | grid with cards | small grid | positions | deck, mone
siege-and-space.md:45: untagged: | Duelyst II | grid with cards | 9x5 | units | (PvP) | the board | several actio
siege-and-space.md:46: untagged: | Plants vs. Zombies | lane defence, seed cards | 5x9, 5 lanes | plants, mowers 
siege-and-space.md:47: untagged: | Kingdom Two Crowns | kingdom, night attack | a line, two sides | walls, towers
siege-and-space.md:48: untagged: | Thronefall | kingdom, night attack | fixed slots | (respawn free each morning)
siege-and-space.md:49: untagged: | The Last Spell | kingdom, turn-based night | grid map with walls | buildings, 
siege-and-space.md:50: untagged: | Cataclismo | walls of blocks, night horde | free build | walls | (map) | the n
siege-and-space.md:51: untagged: | Dome Keeper | wave-defence miner | dome over a mine | the dug mine, upgrades (
siege-and-space.md:52: untagged: | 7 Days to Die | voxel horde nights | open world | the base (inferred) | the ba
siege-and-space.md:53: untagged: | Inscryption | lane fighter | 4 lanes, back row | cards in lanes | deck | the o
siege-and-space.md:54: untagged: | TES: Legends | lane fighter | 2 lanes of 4 | creatures | (PvP) | lane rule ico
siege-and-space.md:55: untagged: | Marvel Snap | lane fighter | 3 locations | cards at locations | (PvP) | locati
siege-and-space.md:56: untagged: | Wildfrost | rows with counters | small field | companions | companions as card
siege-and-space.md:57: untagged: | Loop Hero | placed tiles | a loop and its sides | every tile | (expedition) | 
siege-and-space.md:58: untagged: | Isle of Arrows | card-driven TD | growing island | every tile | (run) | the pa
siege-and-space.md:59: untagged: | Cobalt Core | rows with movement | 3 one-row tracks | ship positions | ship, d
siege-and-space.md:60: untagged: | Spirit Island | board-game defence | island lands | invaders on lands | (game)
siege-and-space.md:61: untagged: | Block-world reference | the theme's genre | voxel world | the built world (inf
siege-and-space.md:63: untagged: Each row is filled from the sections below, where every claim carries its tag; a
siege-and-space.md:157: untagged: - **Computer play.** Not found (section 7).
siege-and-space.md:211: untagged: - **Computer play.** Not found (section 7).
siege-and-space.md:233: untagged: - **Computer play.** Not found (section 7).
siege-and-space.md:254: untagged: - **Computer play.** Not found (section 7).
siege-and-space.md:261: untagged: - Degenerate line, answer and computer play: not found.
siege-and-space.md:281: untagged: - **Computer play.** Not found (section 7).
siege-and-space.md:312: untagged: - **Computer play.** Not found (section 7).
siege-and-space.md:327: untagged: - Degenerate line and computer play: outside this subject (PvP); bot reports are
siege-and-space.md:388: untagged: Read as a reference only (the theme's names stay out; see the last list).
siege-and-space.md:639: untagged: - Two Medium design essays ("Going Rogue" on Monster Train and on Fights in Tigh
siege-and-space.md:642: untagged: - The GDC 2019 Into the Breach design postmortem is members-only. A PC Gamer pie
siege-and-space.md:644: untagged: - PC Gamer's Cataclismo review came back without a body.
siege-and-space.md:645: untagged: - The Thronefall podcast with Jonas Tyroller (audio) was not heard.
siege-and-space.md:646: untagged: - No designer statement found on infinite combos in Monster Train, no published 
siege-and-space.md:649: untagged: - No developer statement found on changes to 7 Days to Die's pathing against hor
siege-and-space.md:651: untagged: - Marvel Snap's bots: press reports conflict and no developer statement was foun
siege-and-space.md:653: untagged: - Not read at a source, so not used: Wildfrost's board dimensions, slots per Sna
look.md:3: untagged: 2026-12-07. Stage T1 (research) of the second YARD game, working id `delve`. Sub
look.md:187: untagged: | Terraria [R13] | Flat sprites lit tile by tile; unexplored rock stays black; c
look.md:191: untagged: | Trove [R17] | Saturated, glowing effects and bloom; teal caves, magenta neon |
look.md:192: untagged: | Cloudpunk [R32] | Night, neon signs and rain; 53% near-black | Voxel city | Vo
look.md:193: untagged: | LEGO Builder's Journey [R26] | Soft studio light, shallow focus; each scene on
look.md:199: untagged: | Core Keeper [R18] | A small lit circle in a black cave; torch and lava orange;
look.md:201: untagged: | Don't Starve Together [R20] | Night is dark except near fire; the day is desat
look.md:202: untagged: | Astroneer [R25] | Bright, gradient skies; each planet its own hue (magenta, bl
look.md:226: untagged: | Dorfromantik [R23] | Even daylight; pastel ground behind the board (pink, peac
look.md:227: untagged: | Islanders [R24] | Bright, cyan sea, clean flat shading | Low-poly, no outline 
look.md:230: untagged: | A Short Hike [R39] | Bright autumn day | Low-poly rendered at low resolution, 
look.md:231: untagged: | Tilt-shift photographs [R43] | Real daylight, raised contrast | Photographs | 
look.md:232: untagged: | Brick-toy layouts [R46] | Exhibition hall light | Studded bricks on grey basep
look.md:243: untagged: | Lil Gator Game [R36] | Bright, pastel daylight | Flat-shaded low-poly with out
look.md:245: untagged: | Hokusai prints [R44] | No cast light; flat colour and graded skies | Woodblock
look.md:246: untagged: | Hiroshige prints [R45] | No cast light; graded bands of blue at top and bottom
look.md:247: untagged: | Wooden toy blocks [R47] | Room light | Raw wood with painted letters | None | 
look.md:264: untagged: | Shogun Showdown [R35] | A tile over each enemy with an arrow and a number | Pi
look.md:360: untagged: - **Line:** none; painted cubes with rounded, light-catching edges.
look.md:369: untagged: - **References:** Townscaper, Islanders, LEGO Builder's Journey, Tiny Glade, Dor
look.md:392: untagged: - **References:** Hokusai, Hiroshige, Monument Valley's print influence, Okami f
look.md:413: untagged: - **References:** Terraria's glowing caves, Core Keeper's blue and violet caves,
look.md:434: untagged: - **References:** Lil Gator Game's cardboard enemies and notebook interface, Sta
look.md:455: untagged: - **References:** Terraria's side view, Dome Keeper's shafts, Monster Train's st
look.md:524: untagged: 3. **World in code, or generated plates.** *Settles it:* the slice with both for
look.md:533: untagged: 6. **Whether brown counts against the orange limit.** *Settles it:* split the di
look.md:537: untagged: 7. **A status as a stack or as a chip with a number.** *Settles it:* T7's frame 
look.md:540: untagged: 8. **How night looks.** *Settles it:* T2 says what night is in the rules; T6 pai
look.md:543: untagged: 9. **The rarity convention.** *Settles it:* a T6 composed row of three cards; a 
look.md:548: untagged: - **Pictures measured.** 30 games x 6 screenshots, less one each for two games =
look.md:553: untagged: - **Warm-led.** Dominant band red or orange: 18 of 30 games (Astroneer, Core Kee
look.md:558: untagged: - **Dark.** Near-black 44.5% or more: 12 of 30 (Cloudpunk, Core Keeper, Dome Kee
look.md:562: untagged: - **Card and tactics.** Slay the Spire, Inscryption, Monster Train, Loop Hero, S
look.md:565: untagged: - **One ground a picture.** Per-picture median spread and the number of differen
look.md:575: untagged: - World, places and relics drawn in code: 180 + 100 + 15 + 80 + 15 + 30 = 420 be
look.md:582: untagged: - So 300 to 500 holds only with the world and items in code and the redo rate ne
look.md:587: untagged: - **Commons.** Anonymous API requests were rate-limited twice (HTTP 429). Search
look.md:592: untagged: - **The founder's base game** is not on the store measured, so only its two spin
look.md:595: untagged: - **Other block games** with their own look (Hytale, Vintage Story, Veloren, Lua
look.md:597: untagged: - **Isometric pixel illustration** beyond the Commons samples was not read.
look.md:598: untagged: - **Into the Breach's 2019 design postmortem**: only its announcement was reache
look.md:600: untagged: - **Inscryption's wiki page on the scale**: no such title; Wikipedia was used.
look.md:601: untagged: - **MineDojo's corpus sizes** are not in the abstract.
look.md:602: untagged: - **A published measure of image tools on cube grids, isometric geometry or voxe
look.md:605: untagged: - **No picture was generated** (this stage builds nothing). Every claim about ho
look.md:608: untagged: - **Whether the brick and the minifigure shapes are registered trademarks**: not
story-sources.md:3: untagged: Stage T1 (research) for the second YARD game, working id `delve`. The subject is
story-sources.md:14: untagged: - **Four frames are offered: warm, eerie, comic and grand.** None is chosen.
story-sources.md:34: untagged: **F9. What the spirits do, counted.** Seven spirits from F1 to F7, scored only o
story-sources.md:67: untagged: Terms that belong to this subject, each with its meaning at source and a judged 
story-sources.md:155: untagged: Twelve block-world, digging or survival-crafting games, read as references only.
story-sources.md:159: untagged: | Minecraft (R64) | Almost none. A ~1,500-word poem after the dragon is its only
story-sources.md:160: untagged: | Minecraft Dungeons (R65) | Opening cutscene tells the villain's story; forgive
story-sources.md:161: untagged: | Minecraft: Story Mode (R66) | Episodic adventure with legendary heroes | not r
story-sources.md:162: untagged: | Terraria (R67) | A boss ladder; a guide character teaches | no | not read | gr
story-sources.md:163: untagged: | Don't Starve (R68) | Named antagonist, reached by a door; darkness attacks | n
story-sources.md:164: untagged: | Dwarf Fortress (R69) | Emergent; "often hilarious, occasionally tragic" | no |
story-sources.md:165: untagged: | Deep Rock Galactic (R70) | Miners for a corporation; missions | no | not read 
story-sources.md:166: untagged: | Valheim (R71) | A slain warrior must defeat the evils of a world | no | not re
story-sources.md:167: untagged: | Core Keeper (R72) | Underground from a central chamber; "darker, atmospheric c
story-sources.md:168: untagged: | SteamWorld Dig (R73) | A robot inherits an uncle's mine deed in a western town
story-sources.md:169: untagged: | Dome Keeper (R74) | Crash-landed; defend a dome between dig trips; a wave time
story-sources.md:170: untagged: | Dragon Quest Builders (R75) | A builder rebuilds a world the villain won | yes
story-sources.md:184: untagged: From the owner's rulings and the first game's method. The second column turns ea
story-sources.md:206: untagged: 1. **Tone.** Warm. A village under a mountain gets through its first hard winter
story-sources.md:207: untagged: 2. **World.** The knockers have stopped knocking. The lodes are giving out, and 
story-sources.md:208: untagged: 3. **Villain.** The Collector, the jolly keeper of the inn at the shaft head. He
story-sources.md:209: untagged: 4. **His tie to each act.** Act 1's boss is a claim-jumper he grubstakes. Act 2'
story-sources.md:210: untagged: 5. **Act 1, The Claim.** Autumn on the mountainside. Stake the claim, raise the 
story-sources.md:211: untagged: 6. **Act 2, The Old Workings.** The first snow closes the pass. Go down the man 
story-sources.md:212: untagged: 7. **Act 3, The Midnight Mass.** At the bottom of the deepest mine on the longes
story-sources.md:213: untagged: 8. **Cast (8).** The lampman; the widow who keeps the boarding house; an old tri
story-sources.md:214: untagged: 9. **Fights and the collectible.** Fights happen because the hungry deep sends t
story-sources.md:215: untagged: 10. **Seams and the turn.** Act 1 closes with the first snow, Act 2 with the kno
story-sources.md:219: untagged: 1. **Tone.** Eerie. A mining town keeps a check board for a shift that never cam
story-sources.md:220: untagged: 2. **World.** Years ago a district fell in. Its brass checks still hang on the b
story-sources.md:221: untagged: 3. **Villain.** The Deputy. He signed that district safe the morning it fell, an
story-sources.md:222: untagged: 4. **His tie to each act.** Act 1's boss is the overman of the shallow workings,
story-sources.md:223: untagged: 5. **Act 1, Grass.** The pit village and the shallow workings. The canaries go q
story-sources.md:224: untagged: 6. **Act 2, The Goaf.** The sealed district: pillars robbed, roof let down, a ma
story-sources.md:225: untagged: 7. **Act 3, The District.** The bottom, where the lost shift works on by blue li
story-sources.md:226: untagged: 8. **Cast (8).** The lampman who keeps the board; the banksman; a widow whose hu
story-sources.md:227: untagged: 9. **Fights and the collectible.** Fights happen because the lost come up at nig
story-sources.md:228: untagged: 10. **Seams and the turn.** Act 1 closes when the player's own check is found on
story-sources.md:232: untagged: 1. **Tone.** Comic, with heart. The player is a made worker who finds out who di
story-sources.md:233: untagged: 2. **World.** A Maker shaped workers from clay so he would never have to dig. Th
story-sources.md:234: untagged: 3. **Villain.** The Maker, pompous and idle, met in the first panel signing the 
story-sources.md:235: untagged: 4. **His tie to each act.** Each act's boss is one of his remedies, in Atrahasis
story-sources.md:236: untagged: 5. **Act 1, The Pit.** The work site. Noise complaints arrive by night, and pest
story-sources.md:237: untagged: 6. **Act 2, The Dry.** The Maker stops the water. Canals to dig, and a foreman m
story-sources.md:238: untagged: 7. **Act 3, The Workshop.** At the bottom are the earlier drafts the Maker put a
story-sources.md:239: untagged: 8. **Cast (8).** A grinding stone with grievances; a dog that was not fed; the s
story-sources.md:240: untagged: 9. **Fights and the collectible.** Fights happen because made things turn on who
story-sources.md:241: untagged: 10. **Seams and the turn.** Act 1 closes with the Maker's first complaint letter
story-sources.md:245: untagged: 1. **Tone.** Grand. This world is the third one made, and the earlier two were p
story-sources.md:246: untagged: 2. **World.** The Maker's first people, of mud, and second, of wood, were judged
story-sources.md:247: untagged: 3. **Villain.** The Warden of the Gates, who put the earlier worlds away and jud
story-sources.md:248: untagged: 4. **His tie to each act.** Each boss is a gatekeeper he wakes: a sleeper in the
story-sources.md:249: untagged: 5. **Act 1, Topsoil.** The living world. At nightfall the wooden people come up 
story-sources.md:250: untagged: 6. **Act 2, The Wooden Age.** A layer of the second world. Its grinding stones a
story-sources.md:251: untagged: 7. **Act 3, The Clay Age and the Gate.** The first people, who crumbled, and the
story-sources.md:252: untagged: 8. **Cast (8).** A smith who forged the first tools; a surveyor who reads the st
story-sources.md:253: untagged: 9. **Fights and the collectible.** Fights happen because the dig breaks into an 
story-sources.md:254: untagged: 10. **Seams and the turn.** Act 1 closes when the first gate shows in the bedroc
story-sources.md:286: untagged: - The scholarly sources behind several Wikipedia pages: Ronald M. James, "Knocke
story-sources.md:287: untagged: - Culture.pl's entry on the skarbnik and the Smithsonian's canary article refuse
story-sources.md:288: untagged: - The Tedlock and Christenson translations of the Popol Vuh. Spence's 1908 trans
story-sources.md:289: untagged: - The hue, chroma and edge measures the T1 row asks of visual references (R4 2.2
what-binds.md:3: untagged: Stage T1, research, for the second game (working id `delve`). 2026-12-07. Subjec
what-binds.md:7: untagged: **Tags.** Every claim carries one.
what-binds.md:16: untagged: A table's caption gives the tag for every cell in it, unless a cell carries its 
what-binds.md:62: untagged: These are the ledger's every-game rows, one line each. Columns: the row id; its 
what-binds.md:68: untagged: "Enforced today" reads: **yes** for a registered check or a graph edge that `led
what-binds.md:369: untagged: - **In the gate's terms.**
what-binds.md:719: untagged: - No web reading; the subject was the repository only.
what-binds.md:720: untagged: - `noir/story-v2/for-the-harness.md` (the twelve story rules) was not read; D 6.
what-binds.md:722: untagged: - `owner-ledger.md` was read for its source marks and the structure of its rows,
what-binds.md:724: untagged: - For "default (file exists)" I checked the file exists, not that it does what t
what-binds.md:726: untagged: - `yard ledger check` and `yard check` were not run, because this stage builds n
what-binds.md:728: untagged: - The 2.8 grade's text was read only where D 5.2 and D 4.4 quote it.
engine-costs.md:3: untagged: 2026-12-07. Stage T1 (research) of the second YARD game, working id `delve`. Sub
engine-costs.md:8: untagged: Code read at the `yard-join` branch, commit ab36434d (the newest code). Harness 
engine-costs.md:12: untagged: **Corrected after the independent check** (`check.md` §3.4), read at `yard-join`
engine-costs.md:156: untagged: Notes on the table.
engine-costs.md:190: untagged: "Compiles, plays in text, passes the gameplay loop" [the kickoff].
engine-costs.md:260: untagged: | The run structure | The lead board under new words; a depth map behind an inte
engine-costs.md:262: untagged: | Structures | Through a fight; through a run; none | Whether T3 counts them as 
engine-costs.md:264: untagged: | The crafting choice and the search | Outside the tree with its own chooser; ex
engine-costs.md:268: untagged: - Nothing was run. Branching and expansion figures in §3 are arithmetic from the
engine-costs.md:270: untagged: - Q4a's state at ab36434d: no record found.
engine-costs.md:271: untagged: - Not read: the client's input specs (`client/gfx/input`), the wiki package, `to
engine-costs.md:276: untagged: - No web reading, by this file's brief.
check.md:3: untagged: Stage T1 (research) for the second YARD game, working id `delve`, 2026-12-07. Th
check.md:22: untagged: - **Tagging: fails as written, closes with small edits.** Most claims are tagged
check.md:26: untagged: - **Two read claims are wrong and one inference is wrong, and the last one steer
check.md:46: untagged: - **The 18 finding headlines.** Most restate their bullets. Finding 1's does not
check.md:51: untagged: - **The fork table, section 7, 38 rows.** No caption tags it. Each row's options
check.md:54: untagged: - **Section 8, 8 bullets.** Each says what a reader could not reach. They are re
check.md:68: untagged: Chosen from the findings that steer later stages. Twenty-six claims; a verdict o
check.md:105: untagged: - F13's GenEval scores as the image tool's (claim 17).
check.md:106: untagged: - F4's Core Keeper as a descent (claim 9): R35 says relics restore a centre.
check.md:107: untagged: - F1's "all five" and "every official tabletop version" (claim 1): R52 lists ele
check.md:215: untagged: - **Light as a dial**, above. §2.10 has light only as what is known or safe.
check.md:219: untagged: Read against BRIEF 5.10, 5.11, 5.14 and 5.16.
check.md:283: untagged: 3. **The run layer's line count is stale:** 1,624, not 1,528 (claim 8). L either
check.md:307: untagged: 3. **Tabletop "all five" (claim 1).** Write "the five that were read, of eleven 
check.md:310: untagged: 4. **Core Keeper as descent (claim 9).** In finding 4, K1 and genre F1, move Cor
check.md:313: untagged: 5. **GenEval (claim 17).** In finding 13, restore look.md's wording: the best op
check.md:316: untagged: 6. **Dome Keeper (claim 15).** Call the 30.3% a near-death find, not greed.
check.md:317: untagged: 7. **Population (claim 25).** Add the population to each figure carried from Ste
check.md:320: untagged: 8. **Photographs (1.4).** Record the Commons file names of the 28 photographs in
check.md:322: untagged: 9. **The cap (3.4.1).** Strike "past the cap" in engine §3, finding 12 and §5. I
check.md:326: untagged: 10. **Hidden intents (3.4.2).** Add a light row to engine §3 that reuses `hideIn
check.md:329: untagged: 11. **Light as a dial (3.1, 3.2).** Read Darkest Dungeon's light meter (done her
check.md:331: untagged: 12. **The turtle (3.1).** Add "a pursuer that comes for whoever lingers" (Spelun
check.md:333: untagged: 13. **Sequence crafting (3.1).** Read Noita's wand rules (its wiki refused a scr
check.md:338: untagged: 15. **5.14 defaults (3.3.1).** Move cutscenes at the seams, an optional step tha
check.md:343: untagged: 16. **Snowballing (3.3.2).** Add "Snowballing stays, luck does not gate (B 5.11;
check.md:345: untagged: 17. **Growth by act (3.3.3).** In finding 16 and K26, make health growth by act 
check.md:348: untagged: 18. **The list (2.1, 2.2).** Add the 2.1 rows; mark the 2.2 words generic in the
check.md:350: untagged: 19. **Stale count and path (3.4.3, 3.4.4).** Write 1,624 and the right path.
```
