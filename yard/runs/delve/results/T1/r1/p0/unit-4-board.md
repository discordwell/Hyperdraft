# T1 r1 p0, unit-4-board: board sizes, fight and run lengths

Lane: words (`pnpm yard stage where T1 --game delve`). Files written, both under `docs/yard/delve/research/`:
`deckbuilders.md` and `siege-and-space.md`. Nothing else was written but this report and the notes file
`run/notes/T1-r1p0-unit-4-board.md`. Fetches ran on 2026-12-08 (UTC). The browser was used once, under the
stage lock `run/notes/T1-r1-browser.lock`; the pane is closed and the lock is released.

## The unit's Musts

| Must | Result | Where |
|---|---|---|
| Wildfrost's board, and how it grows | Two rows of three places a side; one card a turn from a hand of 6. The board does not grow; the team limit goes from 3 to 4 through a reward bell. A filled enemy place halts reinforcements. | siege 1.15, 3 item 1; deck 2.4 |
| Marvel Snap's slots a location | 4 a side, 12 a side in all; fixed; some location rules close a location | siege 1.14, 3 item 1 |
| Monster Train's floor capacity | 5 a floor at the start, at most 7 units a floor. It grows only through artifacts (+1 every floor, +2 middle, +3 random; one takes 1 from every floor), size-changing upgrades and Covenant 20 (-1 middle). | siege 1.1, 1.0, 3 item 1 |
| Into the Breach's turns a mission | 5; 4 for the train, tidal-wave and cataclysm missions. A run is 11 to 21 missions. | siege 1.2, 2 item 1 |
| Backpack Hero adjacency and combat energy; Backpack Battles adjacency | BH: no single rule. Each item's text names its reach (adjacent, adjacent/diagonal, direction, column); Duct Tape chains. 3 energy a turn, a cost on each use, a paid reorganize, Mouse Wood's energy from empty spaces, CR-8's travelling charge. BB: 63 tiles, 12 to 14 at the start; star and diamond marks; fatigue from 17 s. | deck 2.8 |
| Slice & Dice's enemy targets | Enemies roll first. The game shows which enemy hits which hero, and with what, before the player acts. Back-row enemies are hit only by ranged sides. | deck 2.7 |
| How Inscryption's opponent is scripted | Each encounter is a written turn plan: the cards for each turn, with difficulty swaps, random replacements and a difficulty window. The game picks the lanes. | siege 1.12 |
| Fight lengths in turns | Rule-set lengths only: Monster Train lasts at least as many turns as it has waves (4 in Ring 1); Balatro allows at most 4 hands; Into the Breach 5 turns; Snap 6. Inscryption and Wildfrost end on a goal. Backpack Battles has fatigue from 17 s. No measured spread was found. | deck 3.4; siege 1.1, 1.2 |
| Run lengths for Balatro, Inscryption, Wildfrost, Dicey Dungeons, Fights in Tight Spaces | Counted in fights: Balatro 8 to 24 rounds; Inscryption 3 regions and a final boss; Wildfrost 9; Dicey Dungeons at most 15; Fights in Tight Spaces five sections. Fastest verified runs are from speedrun.com, with population. Balatro's typical time, 20 to 30 minutes, comes from a review. | deck 3.4 and each game's Length bullet |

Mays done: the Into the Breach 2019 talk is free on YouTube and GDC Vault (chapters and a listener's notes read).
A published Into the Breach solver was found, with its measured turn cost. Two Marvel Snap bots were found. GitHub
search found no bot for Monster Train, the kingdom games or the miner games. Steam review counts were read from
the store pages, because `appreviews` still redirects. The refused review pages were read through the Wayback
Machine. 7 Days to Die's exploit fixes were found in its patch notes.

## The gate, part by part

The gate's words in `graph.ts` cover two things: every claim tagged, and 40 references.

- **Every claim tagged.** I ran `python3 tools/tags.py deckbuilders.md siege-and-space.md`. On the files as the
  lane's HEAD holds them, it lists 18 untagged lines in deckbuilders and 40 in siege. It now lists 7, none of them
  a claim, and no unresolved citation:
  - `deckbuilders.md:3` and `siege-and-space.md:3`: the stage line.
  - `deckbuilders.md:8` and `siege-and-space.md:11`: the tag legend.
  - `deckbuilders.md:28`: the legend for each entry.
  - `deckbuilders.md:487`: the list of theme games read for section 4.
  - `siege-and-space.md:486`: the scope note for the block-world reference.

  The fixes: I moved siege's summary-table caption above the table as a tag line. Each "Not reached" list gets a
  tagged caption. Deck's forks get a judged caption. Each "Computer play: not found" line now gives the search
  it rests on.
- **40 references.** These belong to `refs`, not to this unit.
- **Population (3.4).** Every new figure says what it was read on. Wiki rule-set figures name the page and the
  reading date. Speedrun figures give the category, run count, run dates and "fastest players", in deck 3.4's
  caption. Review counts are English or all-language as the page showed them on 2026-12-08. The Into the Breach
  solver's figures name its 469 recorded turns and the measuring dates. The Balatro run time names its reviewer,
  platform and date.
- **Reasons (L80).** Where a number goes toward T3 or A6, I wrote the reason with it: Monster Train's grace turn
  and its capacity as a per-unit cost and a run reward; Balatro's hands as the round's clock; Snap's fixed board
  and fixed match length; Into the Breach's cut strategy layer; Inscryption's script as hand-tunable data;
  Backpack Battles' fatigue.

## Hand-off to the join

### Section 8: closed
- "deck: Rock Paper Shotgun, Thinky Games, God is a Geek, Softpedia refused": read through the Wayback Machine [read: deck R63, R65, R76, R77].
- "deck: Run lengths for Balatro, Inscryption, Wildfrost, Dicey Dungeons and Fights in Tight Spaces": counted in fights from wiki rule sets; fastest verified times from speedrun.com; Balatro's typical time from a review [read and counted: deck R61, R74, R75, R78, R80, R82].
- "deck: fight lengths in turns": rule-set lengths only (see still open) [read: deck R2, R13, R64, R72; siege R16, R53].
- "deck: Slice & Dice's enemy targets and Backpack Hero's adjacency rules seen only in snippets": read at sources [read: deck R65, R66, R67, R68, R69].
- "craft: Backpack Hero's combat energy rule was not read": read on the wiki's item pages, through its API with a plain user agent; 3 energy a turn is from deck R31 [read: deck R69, R31].
- "siege: Not read at a source: Wildfrost's board size, slots a Snap location, Monster Train's floor capacity, Into the Breach's turns a mission, Inscryption's opponent scripting": all read [read: siege R88, R89, R85, R74, R75, R4, R16, R84].
- "siege: The GDC 2019 Into the Breach postmortem is members-only": corrected. It is free on YouTube and on GDC Vault; its chapters and a listener's notes were read [read: siege R80, R81].
- "siege: Two PC Gamer pieces came back empty": read through the Wayback Machine [read: siege R79, R93].
- "siege: no Into the Breach solver": a published solver with measured results [read: siege R82, R83].
- "siege: No developer statement on 7 Days to Die's pathing changes": patch notes fix named exploits one at a time; no general change found in the latest 400 announcements [read and counted: siege R92].

### Section 8: still open
- "Fight length in turns as played (a spread)": tried wikis through api.php and reviews; no source gives one.
- "Wildfrost's turns between waves": tried wildfrostwiki.com's API (no wave-bell page) and wildfrost.wiki.gg (401 from the API and in the browser).
- "Typical run time for Inscryption, Wildfrost, Dicey Dungeons, Fights in Tight Spaces": tried reviews and web search; only speedrun floors found.
- "Ordinary battles a region in Inscryption; fights a section in Fights in Tight Spaces": tried the Inscryption wiki API (Act I, Kaycee's Mod pages). Tried the Fights in Tight Spaces wiki API (no pages), the speedrun guide (page 403, no Wayback snapshot, opened in the browser: not stated) and a beginner's guide.
- "Steam's review-count endpoint": `appreviews` with explicit parameters, all filters "all", still returns 302 to the store front page; counts come from store pages.
- "Into the Breach talk's words": tried the page (chapters only), YouTube's caption endpoint (empty body) and the browser (the transcript panel did not load).
- "Monster Train designer statement on infinite combos": tried web search and the sequel interview (siege R12): none.
- "Marvel Snap developer statement on bots": not found; press reports conflict.
- "Medium essays, Epic Games Store pages, Automaton and GamesRadar": round 0 did not keep their addresses, so they were not tried again.
- "Thronefall podcast": audio, no transcript found.
- "Don't Starve's hound figures in play": left open by the brief.

### Findings
- finding 12: the shipped boards, counted in places a side, are as follows [read: siege R74, R4, R85, R88, R70, R52]:
  - Monster Train: 15 (three floors of 5 capacity, at most 7 units a floor).
  - Snap: 12.
  - Legends: 8.
  - Wildfrost: 6.
  - Inscryption: 4.

  Only Monster Train's grows in a run, as a reward after bosses and events [read: siege R75]. Into the Breach's
  published C++ solver, with a transposition table, takes a median 13 s on 8 threads to prove a turn on 8x8 with
  three mechs, and proves 76.7% of sampled boards within 2 minutes [read: siege R82]. That is about 800 times a
  three-slot turn at Python speed [counted: siege §4.2].
- finding on persistence and death spirals (siege §2 item 7): Into the Breach's makers began with unit damage
  that carried between missions, and cut it with the strategy layer [read: siege R79].
- new: Fights that fix their length fix it small, and runs that state a count are 8 to 24 fights.
  - Balatro allows at most 4 hands a round [read: deck R13].
  - A Monster Train battle lasts at least as many turns as it has waves, 4 in Ring 1 [inferred: deck R2, R64].
  - Into the Breach missions last 5 turns [read: siege R16].
  - Marvel Snap matches last 6 turns [read: siege R53].
  - Run lengths: Balatro 8 to 24 rounds, Monster Train 8 battles, Wildfrost 9 fights, Dicey Dungeons at most 15,
    Slice & Dice 21 [counted: deck §3.4].
  - Fights without a turn count end on a goal [inferred: deck §3.4].
- new: Backpack Hero is the bench's nearest read model, so the bench's copy check runs against it as well.
  - Each item names its own reach (adjacent, diagonal, to the right, its column) [read: deck R69].
  - The robot hero's energy charge runs through placed items in a line, using each one [read: deck R68].
  - Mouse Wood pays energy for empty spaces [read: deck R69].
  - The copy check must include Backpack Hero [inferred: deck R68, R69, LN10].
- new: Inscryption's opponent does not choose its plays.
  - Each encounter is a written turn plan with difficulty swaps and random replacements [read: siege R84].
  - Delve's arrival schedules can be data of the same kind [inferred: siege R84].
- new: A fight that resolves by itself still ends on a clock in Backpack Battles. Fatigue starts at 17 s, "to
  prevent the battles from going on indefinitely" [read: deck R72].
- new: Slice & Dice shows its intents as Spire does. What differs is the resource, rolled faces instead of
  energy [read: deck R65, R66; inferred: deck R27].

### Forks
- K13: Add the option "a row that starts small and grows" (LN10's bench). Monster Train's capacity, which grows
  as a reward, is its nearest shipped model [read: siege R75]. A grid's exact turn costs seconds even in C++
  [read: siege R82].
- K17: Into the Breach's cut of carried unit damage is a shipped answer for "one number carries, the rest
  resets" [read: siege R79].
- K15: Backpack Battles shows that a night which resolves by itself still needs an end. The owner's end is a
  last wave, not a clock [read: deck R72; I1 5.4].
- K18: 7 Days to Die answers turtle bases with patches against named exploits, not with a rule. That is evidence
  for building an answer into the threat itself [read: siege R92].

### Belongs to one game
- The Prospector, the Angler, the Trapper and the Trader as region bosses; the Woodlands, Wetlands and Snow Line (Inscryption) | own boss names; "prospector" is too close for a mining game | judged
- Wave Bell, Eye of the Storm, Heart of the Storm (Wildfrost) | arrival marker, last fights | read: deck R60, R61
- Leech as an enemy-side blocker (Wildfrost) | own names | read: siege R90
- Mouse Wood, the Core and its energy charges (Backpack Hero) | own item names, a pulse | read: deck R68, R69
- Goobert, Fatigue at nightfall, star and diamond marks (Backpack Battles) | own names, late-fight damage, link marks | read: deck R71, R72
- Light of Seraph, Railforger's Hammer, Mine Jacks (Monster Train) | own reward names | read: siege R75
- The Volcanic Hive, The Last Stand (Into the Breach) | the last place, the last fight | read: siege R78

### New references
- deck R60: Wildfrost Wiki: Getting Started. https://wildfrostwiki.com/Getting_Started
- deck R61: Wildfrost Wiki: Map. https://wildfrostwiki.com/Map
- deck R62: Wildfrost Wiki: The Snowbo Squad. https://wildfrostwiki.com/The_Snowbo_Squad
- deck R63: Wildfrost review, Rock Paper Shotgun, 2023-03-30. https://www.rockpapershotgun.com/wildfrost-review
- deck R64: Monster Train Wiki: The First Defense. https://monster-train.fandom.com/wiki/The_First_Defense
- deck R65: Slice and Dice review, Thinky Games, 2022-06-04. https://thinkygames.com/reviews/slice-and-dice-youll-just-keep-rollin/
- deck R66: Slice & Dice, buriedtreasure, 2021-07-13. https://buried-treasure.org/2021/07/slice-dice/
- deck R67: Slice & Dice Wiki: Back-row. https://slice-and-dice.fandom.com/wiki/Back-row
- deck R68: Backpack Hero Wiki: Satchel, CR-8, Bestiary. https://backpackhero.wiki.gg/wiki/Satchel
- deck R69: Backpack Hero Wiki: item pages. https://backpackhero.wiki.gg/wiki/Duct_Tape
- deck R70: Backpack Hero Wiki: Game Modes. https://backpackhero.wiki.gg/wiki/Game_Modes
- deck R71: Backpack Battles Wiki: Game Mechanics. https://backpackbattles.wiki.gg/wiki/Game_Mechanics
- deck R72: Backpack Battles Wiki: Fatigue. https://backpackbattles.wiki.gg/wiki/Fatigue
- deck R73: Backpack Battles Wiki: Patch 0.3.5. https://backpackbattles.wiki.gg/wiki/Patch_0.3.5
- deck R74: Inscryption Wiki: Act I. https://inscryption.fandom.com/wiki/Act_I
- deck R75: Balatro review, TechRadar, 2024-02-28. https://www.techradar.com/gaming/balatro-review
- deck R76: Balatro review, God is a Geek, 2024-03-18. https://godisageek.com/reviews/balatro-review/
- deck R77: Balatro review, Softpedia. https://www.softpedia.com/reviews/games/pc/balatro-review-537494.shtml
- deck R78: Dicey Dungeons Wiki: The Warrior's Welcome. https://diceydungeons.fandom.com/wiki/The_Warrior%27s_Welcome
- deck R79: Dicey Dungeons Wiki: The Elimination Round: Warrior. https://diceydungeons.fandom.com/wiki/The_Elimination_Round:_Warrior
- deck R80: Beginner's Guide to Fights in Tight Spaces, Big Boss Battle, 2022-01-04. https://bigbossbattle.com/?p=75250
- deck R81: How to Successfully Fight in Tight Spaces, speedrun.com guide. https://www.speedrun.com/fights_in_tight_spaces/guides/s4j6e
- deck R82: speedrun.com leaderboards API. https://www.speedrun.com/api/v1/leaderboards
- deck R83: Steam store pages, review summaries. https://store.steampowered.com/app/
- siege R74: The Reactor Core: Monster Train, 2020-06-04. the-reactor-core.netlify.app/posts/6-Monster-Train
- siege R75: Monster Train Wiki: Artifacts. monster-train.fandom.com/wiki/Artifacts
- siege R76: Monster Train Wiki: Upgrades. monster-train.fandom.com/wiki/Upgrades
- siege R77: Into the Breach Wiki: Islands. intothebreach.fandom.com/wiki/Islands
- siege R78: Into the Breach Wiki: Volcanic Hive. intothebreach.fandom.com/wiki/Volcanic_Hive
- siege R79: Into the Breach originally had city-building and tech trees, PC Gamer, 2019-03-23. pcgamer.com/into-the-breach-originally-had-city-building-and-tech-trees-creators-reveal
- siege R80: GDC 2019 Talks: Into the Breach and Dead Cells (notes), 2019-04-11. stevelilleyschool.blogspot.com/2019/04/gdc-2019-talks-into-breach-and-dead.html
- siege R81: 'Into the Breach' Design Postmortem, GDC 2019, recording. youtube.com/watch?v=s_I07Iq_2XM
- siege R82: Into the Breach solver. github.com/ancientastronauttheorist/into-the-breach-solver
- siege R83: Into the Breach Solver (itbs). github.com/WielkiZielonyMelon/itbs
- siege R84: Inscryption Modding API wiki: Custom Maps and Encounters. github.com/InscryptionModding/InscryptionAPI/blob/main/docs/wiki/map.md
- siege R85: Marvel Snap Wiki: Locations. marvelsnap.fandom.com/wiki/Locations
- siege R86: marvel-snap-bot. github.com/AdriaGual/marvel-snap-bot
- siege R87: marvel-snap simulator. github.com/utilForever/marvel-snap
- siege R88: Wildfrost Wiki: Getting Started. wildfrostwiki.com/Getting_Started
- siege R89: Wildfrost Wiki: Mobile Campfire. wildfrostwiki.com/Mobile_Campfire
- siege R90: Wildfrost Wiki: Leech. wildfrostwiki.com/Leech
- siege R91: Wildfrost Wiki: Map. wildfrostwiki.com/Map
- siege R92: 7 Days to Die announcements and patch notes. store.steampowered.com/news/app/251570
- siege R93: Cataclismo review, PC Gamer, 2025-03-18. pcgamer.com/games/strategy/cataclismo-review
- siege R94: Steam store pages, review summaries. store.steampowered.com/app/

`python3 tools/refs.py new` reads all of these rows. Rows with one normalised address merge, as the tool intends:
deck R60 with siege R88, deck R61 with siege R91, and deck R83 with siege R94.

## What was done and what is open

**Done.** Every Must of the `board` unit is read at a source and folded into the two files. Each file's "Not
reached" list now holds only what is still missing, and says what was tried. All new figures carry their
population. The tags tool lists no claim in either file.

**Open.**
- No source gives a spread of turns a fight for any game read. Only rule-set lengths exist.
- Wildfrost's turns between waves. Typical run times for four of the five games. Battles a region in
  Inscryption. Fights a section in Fights in Tight Spaces.
- The words of the Into the Breach talk.
- A Monster Train designer statement on infinite combos. A Marvel Snap statement on bots.
